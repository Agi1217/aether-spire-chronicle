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
      // Super Saiyan Phase-2 Boss Fury Aura state (runs inside this SAME single RAF loop!)
      this.rageCanvas = null;
      this.rageCtx = null;
      this.rageW = 0;
      this.rageH = 0;
      this.rageTime = 0;
      this.rageRectCache = null;
      this.rageRectTs = 0;
      this.rageSparks = [];
      this.rageBolts = [];
      this.rageBoltCooldown = 0.12;
      this._initDom();
    }

    _buildSprites() {
      const out = {};
      if (typeof document === 'undefined') return out;
      const extraThemes = {
        ...THEME,
        rageRed:  { c0: '#fffbeb', c1: '#ff3b5c', c2: '#b91c1c' },
        rageGold: { c0: '#ffffff', c1: '#fde047', c2: '#f97316' }
      };
      Object.keys(extraThemes).forEach((k) => {
        const th = extraThemes[k];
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
        this._renderSuperSaiyanBossAura(dt, now);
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
      this._releaseRageCanvas();
    }

    _releaseRageCanvas() {
      if (this.rageCanvas && this.rageCanvas.width > 1) {
        this.rageCanvas.width = 1;
        this.rageCanvas.height = 1;
        this.rageW = 0;
        this.rageH = 0;
      }
      this.rageSparks = [];
      this.rageBolts = [];
      this.rageRectCache = null;
    }

    _ensureRageCanvas() {
      const bf = document.querySelector('#stage-frame .battlefield-stage') || document.querySelector('.battlefield-stage');
      if (!bf) return false;
      if (!this.rageCanvas || !this.rageCanvas.isConnected) {
        let cv = document.getElementById('boss-rage-aura-canvas');
        if (!cv) {
          cv = document.createElement('canvas');
          cv.id = 'boss-rage-aura-canvas';
          cv.className = 'boss-rage-aura-canvas';
          cv.setAttribute('aria-hidden', 'true');
          bf.appendChild(cv);
        }
        this.rageCanvas = cv;
        this.rageCtx = cv.getContext('2d');
      }
      const rect = bf.getBoundingClientRect();
      const nw = Math.max(1, Math.round(rect.width || 390));
      const nh = Math.max(1, Math.round(rect.height || 260));
      if (nw !== this.rageW || nh !== this.rageH || this.rageCanvas.width <= 1) {
        const dpr = IS_MOBILE ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
        this.rageW = nw;
        this.rageH = nh;
        this.rageCanvas.width = Math.floor(nw * dpr);
        this.rageCanvas.height = Math.floor(nh * dpr);
        if (this.rageCtx) this.rageCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      return !!(this.rageCtx && this.rageW > 20 && this.rageH > 20);
    }

    _getPhase2BossBox(nowMs) {
      if (this.rageRectCache && nowMs - this.rageRectTs < 240) {
        if (this.rageRectCache.el && this.rageRectCache.el.isConnected && this.rageRectCache.el.classList.contains('in-phase2')) {
          return this.rageRectCache;
        }
      }
      this.rageRectTs = nowMs;
      const fig = document.querySelector('#enemies-area .enemy-figure.in-phase2');
      if (!fig) {
        this.rageRectCache = null;
        return null;
      }
      const bf = document.querySelector('#stage-frame .battlefield-stage') || document.querySelector('.battlefield-stage');
      if (!bf) {
        this.rageRectCache = null;
        return null;
      }
      const sp = fig.querySelector('.enemy-full-sprite') || fig;
      const br = bf.getBoundingClientRect();
      const sr = sp.getBoundingClientRect();
      if (sr.width < 20 || sr.height < 20) {
        this.rageRectCache = null;
        return null;
      }
      const m = (fig.className || '').match(/\bel-(water|fire|wood|light|dark)\b/);
      this.rageRectCache = {
        el: fig,
        cx: (sr.left + sr.right) * 0.5 - br.left,
        cy: (sr.top + sr.bottom) * 0.5 - br.top,
        bw: sr.width,
        bh: sr.height,
        top: sr.top - br.top,
        bottom: sr.bottom - br.top,
        bossEl: m ? m[1] : 'fire'
      };
      return this.rageRectCache;
    }

    _spawnRageBolt(box) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const startX = box.cx + side * box.bw * (0.12 + Math.random() * 0.34);
      const startY = box.bottom - box.bh * (0.08 + Math.random() * 0.35);
      const segs = 5 + Math.floor(Math.random() * 3);
      const pts = [{ x: startX, y: startY }];
      let x = startX;
      let y = startY;
      for (let i = 0; i < segs; i++) {
        x += (Math.random() - 0.5) * box.bw * 0.28 + side * 6;
        y -= box.bh * (0.10 + Math.random() * 0.14);
        pts.push({ x, y });
      }
      const isHotGold = Math.random() < 0.58;
      this.rageBolts.push({
        pts,
        life: 0,
        maxLife: 0.10 + Math.random() * 0.10,
        color: isHotGold ? '#fef08a' : '#ff4d6d',
        core: '#ffffff'
      });
    }

    _renderSuperSaiyanBossAura(dt, nowMs) {
      const box = this._getPhase2BossBox(nowMs);
      if (!box) {
        if (this.rageCanvas && this.rageCanvas.width > 1) this._releaseRageCanvas();
        return;
      }
      if (!this._ensureRageCanvas()) return;

      this.rageTime += dt;
      const t = this.rageTime;
      const ctx = this.rageCtx;
      const rw = this.rageW;
      const rh = this.rageH;
      ctx.clearRect(0, 0, rw, rh);

      // Rapid anime Super Saiyan flicker pulse (high-frequency chaotic power surge!)
      const flicker = 0.72 + 0.28 * Math.sin(t * 29.0) * Math.cos(t * 17.3);
      const surgeWave = 0.85 + 0.15 * Math.sin(t * 11.5);

      // Accent harmonic color subtly matching Boss element while staying unmistakable Crimson-Gold Rage!
      const accentMap = {
        water: 'rgba(56, 189, 248, 0.34)',
        fire:  'rgba(251, 146, 60, 0.42)',
        wood:  'rgba(192, 132, 252, 0.36)',
        light: 'rgba(253, 224, 71, 0.42)',
        dark:  'rgba(217, 70, 239, 0.38)'
      };
      const accentCol = accentMap[box.bossEl] || accentMap.fire;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1. ROARING SUPER SAIYAN JAGGED KI FLAME TONGUES (translucent around & softly licking over Boss edges!)
      const tongueCount = IS_MOBILE ? 14 : 20;
      const halfW = box.bw * 0.48;
      for (let i = 0; i < tongueCount; i++) {
        const u = (i / (tongueCount - 1)) * 2 - 1; // -1..+1 across boss width
        const isEdge = Math.abs(u) > 0.42;
        const ph = i * 1.93;
        const osc = Math.sin(t * (19 + (i % 5) * 4.2) + ph);
        const osc2 = Math.cos(t * (31 + (i % 3) * 5.5) + ph * 1.4);
        const baseX = box.cx + u * halfW * (0.95 + 0.12 * osc2);
        const baseY = box.bottom - (1 - Math.abs(u)) * box.bh * 0.14 + 6;
        const flameH = box.bh * (isEdge ? (0.64 + 0.34 * Math.abs(osc)) : (0.38 + 0.24 * Math.abs(osc))) * surgeWave;
        const flameW = (isEdge ? 22 : 16) + 10 * Math.abs(osc2);
        const leanX = u * 18 + osc * 11;

        // Outer translucent Scarlet-Crimson Ki Flame
        ctx.globalAlpha = (isEdge ? 0.26 : 0.13) * flicker;
        ctx.fillStyle = (i % 3 === 0) ? accentCol : 'rgba(255, 42, 75, 0.9)';
        ctx.beginPath();
        ctx.moveTo(baseX - flameW, baseY);
        ctx.quadraticCurveTo(baseX - flameW * 0.55 + leanX * 0.4, baseY - flameH * 0.48, baseX + leanX, baseY - flameH);
        ctx.quadraticCurveTo(baseX + flameW * 0.55 + leanX * 0.4, baseY - flameH * 0.48, baseX + flameW, baseY);
        ctx.closePath();
        ctx.fill();

        // Inner White-Gold Super Saiyan Ki Core Tongue
        ctx.globalAlpha = (isEdge ? 0.22 : 0.10) * flicker;
        ctx.fillStyle = 'rgba(254, 240, 138, 0.95)';
        ctx.beginPath();
        ctx.moveTo(baseX - flameW * 0.46, baseY - 2);
        ctx.quadraticCurveTo(baseX - flameW * 0.2 + leanX * 0.45, baseY - flameH * 0.44, baseX + leanX * 0.85, baseY - flameH * 0.78);
        ctx.quadraticCurveTo(baseX + flameW * 0.2 + leanX * 0.45, baseY - flameH * 0.44, baseX + flameW * 0.46, baseY - 2);
        ctx.closePath();
        ctx.fill();
      }

      // 2. TRANSLUCENT UPWARD KI ENERGY WIND STREAKS SWEEPING ACROSS THE BOSS BODY
      const streakCount = IS_MOBILE ? 10 : 15;
      for (let i = 0; i < streakCount; i++) {
        const speed = 1.65 + (i % 4) * 0.45;
        const prog = ((t * speed + i * 0.27) % 1);
        const sx = box.cx + Math.sin(i * 2.4 + Math.floor(t * speed + i * 0.27)) * box.bw * 0.48;
        const sy = box.bottom + 8 - prog * (box.bh * 1.18);
        const slen = 22 + (1 - prog) * 34;
        const alpha = Math.sin(prog * Math.PI) * 0.38 * flicker;
        if (alpha <= 0.02) continue;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = (i % 2 === 0) ? '#fde047' : '#ff5277';
        ctx.lineWidth = (i % 3 === 0) ? 2.2 : 1.3;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.sin(t * 14 + i) * 3, sy - slen);
        ctx.stroke();
      }

      // 3. VIOLENT SUPER SAIYAN BIO-LIGHTNING ARCS CRACKLING ACROSS & AROUND THE BOSS
      this.rageBoltCooldown -= dt;
      if (this.rageBoltCooldown <= 0 && this.rageBolts.length < (IS_MOBILE ? 3 : 5)) {
        this._spawnRageBolt(box);
        this.rageBoltCooldown = 0.14 + Math.random() * 0.22;
      }
      const liveBolts = [];
      for (let i = 0; i < this.rageBolts.length; i++) {
        const b = this.rageBolts[i];
        b.life += dt;
        if (b.life >= b.maxLife) continue;
        liveBolts.push(b);
        const ba = Math.sin((b.life / b.maxLife) * Math.PI) * 0.85;
        // Outer glow stroke (NO shadowBlur!)
        ctx.globalAlpha = ba * 0.42;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        b.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
        // Sharp crackling white-gold core
        ctx.globalAlpha = ba * 0.92;
        ctx.strokeStyle = b.core;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        b.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
      }
      this.rageBolts = liveBolts;

      // 4. RISING MAGIC RAGE PARTICLES & DIAMOND STAR-SPARKS (PRE-RENDERED SPRITES!)
      const maxSparks = IS_MOBILE ? 32 : 48;
      while (this.rageSparks.length < maxSparks) {
        const angle = (Math.random() - 0.5) * 2;
        this.rageSparks.push({
          x: box.cx + angle * box.bw * 0.52,
          y: box.bottom - Math.random() * box.bh * 0.95,
          vx: angle * (12 + Math.random() * 24),
          vy: -(75 + Math.random() * 145),
          r: 2.0 + Math.random() * 3.8,
          life: Math.random() * 0.7,
          maxLife: 0.45 + Math.random() * 0.55,
          gold: Math.random() < 0.45,
          star: Math.random() < 0.35
        });
      }
      const spRed = this.sprites.rageRed;
      const spGold = this.sprites.rageGold;
      const keptSparks = [];
      for (let i = 0; i < this.rageSparks.length; i++) {
        const p = this.rageSparks[i];
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        p.x += (p.vx + Math.sin(t * 18 + i) * 18) * dt;
        p.y += p.vy * dt;
        keptSparks.push(p);
        const fade = Math.sin((p.life / p.maxLife) * Math.PI);
        const sp = p.gold ? spGold : spRed;
        if (sp) {
          const gr = p.r * 3.1;
          ctx.globalAlpha = fade * 0.68 * flicker;
          ctx.drawImage(sp, p.x - gr, p.y - gr, gr * 2, gr * 2);
        }
        if (p.star) {
          const s = p.r * 1.9;
          ctx.globalAlpha = fade * 0.92;
          ctx.fillStyle = '#fffbeb';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - s);
          ctx.lineTo(p.x + s * 0.3, p.y);
          ctx.lineTo(p.x, p.y + s);
          ctx.lineTo(p.x - s * 0.3, p.y);
          ctx.closePath();
          ctx.fill();
        }
      }
      this.rageSparks = keptSparks;

      // 5. PULSING GROUND KI SHOCKWAVE UNDER BOSS FEET (NO RECTANGLE!)
      const ringProg = (t * 1.4) % 1;
      const ringRx = box.bw * (0.28 + ringProg * 0.34);
      const ringRy = 8 + ringProg * 11;
      ctx.globalAlpha = (1 - ringProg) * 0.45 * flicker;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2 * (1 - ringProg * 0.5);
      ctx.beginPath();
      ctx.ellipse(box.cx, box.bottom - 4, ringRx, ringRy, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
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
