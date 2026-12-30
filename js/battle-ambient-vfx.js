/* =====================================================================
   Aether Spire - Mobile-Safe Ambient Battlefield Particle Engine
   Continuous 60fps element-matched atmosphere inside .tos-battle-stage
   with reactive combat surges on combos, hero attacks & boss arrivals.
   Strict iPhone/Safari Guard: DPR=1 on mobile, ZERO shadowBlur,
   pre-rendered radial glow sprites, auto-pause when hidden/off-battle.
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const IS_MOBILE = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || (window.innerWidth || 999) <= 520;

  const THEME = {
    water: { c0: '#e0f2fe', c1: '#38bdf8', c2: '#0284c7', kind: 'bubble', vy: -22, vx: 6 },
    fire:  { c0: '#fffbeb', c1: '#fb923c', c2: '#dc2626', kind: 'ember',  vy: -36, vx: 12 },
    wood:  { c0: '#ecfdf5', c1: '#4ade80', c2: '#15803d', kind: 'petal',  vy: 14,  vx: 18 },
    light: { c0: '#ffffff', c1: '#fde047', c2: '#d97706', kind: 'spark',  vy: -16, vx: 4 },
    dark:  { c0: '#faf5ff', c1: '#c084fc', c2: '#6b21a8', kind: 'wisp',   vy: -14, vx: -8 }
  };

  class BattleAmbientVfx {
    constructor() {
      this.canvas = null;
      this.ctx = null;
      this.w = 0;
      this.h = 0;
      this.element = 'light';
      this.isBoss = false;
      this.active = false;
      this.rafId = null;
      this.lastTs = 0;
      this.surgePower = 0;
      this.particles = [];
      this.sprites = this._buildSprites();
      this._initDom();
    }

    _buildSprites() {
      const out = {};
      if (typeof document === 'undefined') return out;
      Object.keys(THEME).forEach((k) => {
        const th = THEME[k];
        const c = document.createElement('canvas');
        c.width = 36;
        c.height = 36;
        const g = c.getContext('2d');
        const rg = g.createRadialGradient(18, 18, 0.5, 18, 18, 18);
        rg.addColorStop(0.0, th.c0);
        rg.addColorStop(0.35, th.c1);
        rg.addColorStop(0.75, th.c2 + '44');
        rg.addColorStop(1.0, 'rgba(0,0,0,0)');
        g.fillStyle = rg;
        g.fillRect(0, 0, 36, 36);
        out[k] = c;
      });
      return out;
    }

    _initDom() {
      if (typeof document === 'undefined') return;
      const mount = () => {
        const host = document.querySelector('#stage-frame .tos-battle-stage') || document.querySelector('.tos-battle-stage');
        if (!host) return false;
        let cv = document.getElementById('battle-ambient-canvas');
        if (!cv) {
          cv = document.createElement('canvas');
          cv.id = 'battle-ambient-canvas';
          cv.className = 'battle-ambient-canvas';
          cv.setAttribute('aria-hidden', 'true');
          host.insertBefore(cv, host.firstChild);
        }
        this.canvas = cv;
        this.ctx = cv.getContext('2d');
        this.resize();
        return true;
      };
      if (!mount()) {
        document.addEventListener('DOMContentLoaded', () => {
          mount();
          this.setElement(this.element, this.isBoss);
        });
      }
      window.addEventListener('resize', () => this.resize());
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this._stopLoop();
        else if (this._isBattleVisible()) this._startLoop();
      });
      // Observe body class switches cleanly (no wasted RAF on hub/map/gacha!)
      if (typeof MutationObserver !== 'undefined') {
        const obs = new MutationObserver(() => {
          if (this._isBattleVisible()) this._startLoop();
          else this._stopLoop();
        });
        const target = document.body || document.documentElement;
        if (target) obs.observe(target, { attributes: true, attributeFilter: ['class'] });
      }
    }

    _isBattleVisible() {
      if (typeof document === 'undefined' || document.hidden) return false;
      const stage = document.getElementById('stage-frame');
      if (!stage) return false;
      if (stage.classList.contains('hidden')) return false;
      const rect = stage.getBoundingClientRect();
      return rect.width > 40 && rect.height > 40;
    }

    resize() {
      if (!this.canvas || !this.ctx) return;
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const nw = Math.max(1, Math.round(rect.width || window.innerWidth || 390));
      const nh = Math.max(1, Math.round(rect.height || 260));
      if (nw === this.w && nh === this.h) return;
      const dpr = IS_MOBILE ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      this.w = nw;
      this.h = nh;
      this.canvas.width = Math.floor(nw * dpr);
      this.canvas.height = Math.floor(nh * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (this.particles.length === 0) this._seedParticles();
    }

    _seedParticles() {
      const targetCount = IS_MOBILE ? 34 : 52;
      this.particles = [];
      for (let i = 0; i < targetCount; i++) {
        this.particles.push(this._makeParticle(true));
      }
    }

    _makeParticle(randomY = false) {
      const th = THEME[this.element] || THEME.light;
      const w = this.w || 390;
      const h = this.h || 260;
      const isSpark = Math.random() < 0.3;
      const goingUp = th.vy < 0;
      const y = randomY ? Math.random() * h : (goingUp ? h + 8 : -8);
      return {
        x: Math.random() * w,
        y,
        r: isSpark ? (1.1 + Math.random() * 1.9) : (2.2 + Math.random() * 3.8),
        vx: th.vx * (0.4 + Math.random() * 0.9) + (Math.random() - 0.5) * 14,
        vy: th.vy * (0.55 + Math.random() * 0.95),
        phase: Math.random() * Math.PI * 2,
        sway: 10 + Math.random() * 20,
        swayFreq: 0.7 + Math.random() * 1.5,
        spin: (Math.random() - 0.5) * 2.8,
        alpha: 0.25 + Math.random() * 0.55,
        kind: isSpark ? 'spark' : th.kind,
        life: Math.random() * 10
      };
    }

    setElement(el, isBoss = false) {
      if (!this.canvas) {
        const host = document.querySelector('#stage-frame .tos-battle-stage');
        if (host) {
          const cv = document.createElement('canvas');
          cv.id = 'battle-ambient-canvas';
          cv.className = 'battle-ambient-canvas';
          cv.setAttribute('aria-hidden', 'true');
          host.insertBefore(cv, host.firstChild);
          this.canvas = cv;
          this.ctx = cv.getContext('2d');
        }
      }
      this.element = THEME[el] ? el : 'light';
      this.isBoss = !!isBoss;
      this.resize();
      if (this.particles.length === 0) this._seedParticles();
      this.surge(isBoss ? 0.85 : 0.4, this.element);
      if (this._isBattleVisible()) this._startLoop();
    }

    surge(power = 0.6, el = null) {
      if (el && THEME[el]) this.element = el;
      this.surgePower = Math.min(1.6, Math.max(this.surgePower, power));
      // Briefly spawn a handful of lively burst motes during intense combos/attacks!
      if (this.particles.length > 0 && this.w > 20) {
        const cap = IS_MOBILE ? 52 : 78;
        const addN = Math.min(cap - this.particles.length, Math.round(power * 8));
        for (let i = 0; i < addN; i++) {
          const p = this._makeParticle(false);
          p.x = this.w * (0.12 + Math.random() * 0.76);
          p.y = this.h * (0.55 + Math.random() * 0.45);
          p.vy *= 1.85;
          p.alpha = 0.78;
          p.temp = true;
          this.particles.push(p);
        }
      }
      if (this._isBattleVisible()) this._startLoop();
    }

    _startLoop() {
      if (this.rafId || !this.canvas || !this.ctx) return;
      if (!this.w || !this.h || this.canvas.width <= 1) {
        this.resize();
      }
      this.lastTs = performance.now();
      this.active = true;
      const tick = (now) => {
        if (!this._isBattleVisible()) {
          this._stopLoop();
          return;
        }
        const dt = Math.min(0.05, Math.max(0.004, (now - this.lastTs) / 1000));
        this.lastTs = now;
        this._updateAndDraw(dt);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    _stopLoop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.active = false;
      if (this.canvas && this.canvas.width > 1) {
        this.canvas.width = 1;
        this.canvas.height = 1;
        this.w = 0;
        this.h = 0;
      }
    }

    _updateAndDraw(dt) {
      const ctx = this.ctx;
      const w = this.w;
      const h = this.h;
      if (!w || !h) return;

      ctx.clearRect(0, 0, w, h);
      const th = THEME[this.element] || THEME.light;
      const sp = this.sprites[this.element] || this.sprites.light;
      const speedMul = 1 + this.surgePower * 1.45 + (this.isBoss ? 0.25 : 0);
      const baseCount = IS_MOBILE ? 34 : 52;
      this.surgePower = Math.max(0, this.surgePower - dt * 1.15);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Subtle atmospheric bottom glow strip pulsing slightly with boss/surge
      const glowA = 0.06 + this.surgePower * 0.1 + (this.isBoss ? 0.05 : 0);
      const bg = ctx.createLinearGradient(0, h, 0, h * 0.35);
      bg.addColorStop(0, th.c1);
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = Math.min(0.28, glowA);
      ctx.fillStyle = bg;
      ctx.fillRect(0, h * 0.35, w, h * 0.65);

      const kept = [];
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        p.life += dt;
        p.x += (p.vx + Math.sin(p.life * p.swayFreq + p.phase) * p.sway) * dt * (0.7 + speedMul * 0.3);
        p.y += p.vy * dt * speedMul;

        const outOfBounds = p.y < -20 || p.y > h + 20 || p.x < -24 || p.x > w + 24;
        if (outOfBounds) {
          if (p.temp && this.particles.length > baseCount) continue;
          kept.push(this._makeParticle(false));
          continue;
        }
        kept.push(p);

        const twinkle = 0.58 + 0.42 * Math.sin(p.life * 3.8 + p.phase);
        const alpha = Math.min(0.92, p.alpha * twinkle * (0.78 + this.surgePower * 0.45));
        if (alpha <= 0.03) continue;

        const gr = p.r * (p.kind === 'bubble' ? 2.4 : 3.2);
        if (sp) {
          ctx.globalAlpha = alpha * (p.kind === 'ember' ? 0.8 : 0.62);
          ctx.drawImage(sp, p.x - gr, p.y - gr, gr * 2, gr * 2);
        }

        if (p.kind === 'bubble') {
          ctx.globalAlpha = alpha * 0.8;
          ctx.strokeStyle = th.c0;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === 'petal') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.life * p.spin + p.phase);
          ctx.globalAlpha = alpha * 0.88;
          ctx.fillStyle = (i % 4 === 0) ? '#fbcfe8' : th.c0;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.45, p.r * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'spark') {
          const s = p.r * 1.7;
          ctx.globalAlpha = alpha * 0.95;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - s);
          ctx.lineTo(p.x + s * 0.32, p.y);
          ctx.lineTo(p.x, p.y + s);
          ctx.lineTo(p.x - s * 0.32, p.y);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.globalAlpha = alpha * 0.9;
          ctx.fillStyle = th.c0;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.9, p.r * 0.45), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      this.particles = kept;
      ctx.restore();
    }
  }

  NS.battleAmbient = new BattleAmbientVfx();
})(window.AetherSpire);
