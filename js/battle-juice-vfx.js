/* =====================================================================
   Aether Spire - Mobile-Safe Battle Juice VFX Engine (v=20261228_210)
   - Drag Ribbon Trail (屬性光弧拖曳軌跡 + 星塵)
   - Shield Break Shatter (破盾寶石碎晶爆裂 + 衝擊波環 + Hitstop)
   - Combo Heat Aura (4 階連擊升溫邊框與背景脈衝)
   - Attack Volley Beams (隊員齊射貝茲弧線彈道)
   - Ripple Transform Flashes (波紋式斜向轉珠閃光)
   Strict Mobile/iPhone Guard: DPR=1, pre-rendered glow sprites,
   ZERO shadowBlur on mobile, automatic RAF pause on tab hide,
   controlled by Settings "特效畫質：標準 / 華麗".
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const QUALITY_KEY = 'aether_vfx_quality_v1';
  const IS_MOBILE = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || (window.innerWidth || 999) <= 520;

  const PALETTES = {
    water: { main: '#38bdf8', light: '#e0f2fe', dark: '#0284c7', rgb: '56,189,248' },
    fire:  { main: '#fb923c', light: '#fef08a', dark: '#dc2626', rgb: '249,115,22' },
    wood:  { main: '#4ade80', light: '#dcfce7', dark: '#16a34a', rgb: '74,222,128' },
    light: { main: '#facc15', light: '#fffbeb', dark: '#d97706', rgb: '250,204,21' },
    dark:  { main: '#c084fc', light: '#f3e8ff', dark: '#7e22ce', rgb: '192,132,252' },
    heart: { main: '#f472b6', light: '#fce7f3', dark: '#db2777', rgb: '244,114,182' },
    gold:  { main: '#fde047', light: '#ffffff', dark: '#b45309', rgb: '253,224,71' }
  };

  function loadQuality() {
    try {
      const v = localStorage.getItem(QUALITY_KEY);
      if (v === 'standard' || v === 'ultra') return v;
    } catch {}
    return IS_MOBILE ? 'standard' : 'ultra';
  }

  class BattleJuiceVfx {
    constructor() {
      this.quality = loadQuality();
      this.canvas = null;
      this.ctx = null;
      this.w = 0;
      this.h = 0;
      this.rafId = null;
      this.trail = [];
      this.particles = [];
      this.shards = [];
      this.rings = [];
      this.beams = [];
      this.lastTs = 0;
      this.glowSprites = this._buildGlowSprites();
      this._mount();
    }

    getQuality() {
      return this.quality;
    }

    setQuality(q) {
      this.quality = (q === 'ultra') ? 'ultra' : 'standard';
      try { localStorage.setItem(QUALITY_KEY, this.quality); } catch {}
      document.documentElement.classList.toggle('vfx-quality-ultra', this.quality === 'ultra');
      document.documentElement.classList.toggle('vfx-quality-standard', this.quality !== 'ultra');
      return this.quality;
    }

    _buildGlowSprites() {
      const out = {};
      if (typeof document === 'undefined') return out;
      Object.keys(PALETTES).forEach((k) => {
        const p = PALETTES[k];
        const c = document.createElement('canvas');
        c.width = 48;
        c.height = 48;
        const g = c.getContext('2d');
        const rg = g.createRadialGradient(24, 24, 1, 24, 24, 24);
        rg.addColorStop(0.0, p.light);
        rg.addColorStop(0.32, p.main);
        rg.addColorStop(0.7, `rgba(${p.rgb},0.28)`);
        rg.addColorStop(1.0, `rgba(${p.rgb},0)`);
        g.fillStyle = rg;
        g.fillRect(0, 0, 48, 48);
        out[k] = c;
      });
      return out;
    }

    _mount() {
      if (typeof document === 'undefined') return;
      document.documentElement.classList.toggle('vfx-quality-ultra', this.quality === 'ultra');
      document.documentElement.classList.toggle('vfx-quality-standard', this.quality !== 'ultra');

      let el = document.getElementById('battle-juice-canvas');
      if (!el) {
        el = document.createElement('canvas');
        el.id = 'battle-juice-canvas';
        el.className = 'battle-juice-canvas';
        el.setAttribute('aria-hidden', 'true');
        document.body.appendChild(el);
      }
      this.canvas = el;
      this.ctx = el.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize());
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && this.rafId) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
      });
    }

    resize() {
      if (!this.canvas || !this.ctx) return;
      const dpr = IS_MOBILE ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      this.w = window.innerWidth || 390;
      this.h = window.innerHeight || 844;
      this.canvas.width = Math.floor(this.w * dpr);
      this.canvas.height = Math.floor(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    _cap() {
      return this.quality === 'ultra' ? 92 : 42;
    }

    _ensureLoop() {
      if (this.rafId || document.hidden || !this.ctx) return;
      if (!this.w || !this.h || (this.canvas && this.canvas.width <= 1)) {
        this.resize();
      }
      this.lastTs = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0.008, (now - this.lastTs) / 1000));
        this.lastTs = now;
        this._updateAndDraw(dt);
        if (this.trail.length || this.particles.length || this.shards.length || this.rings.length || this.beams.length) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.ctx.clearRect(0, 0, this.w, this.h);
          this.rafId = null;
          if (IS_MOBILE && this.canvas) {
            this.canvas.width = 1;
            this.canvas.height = 1;
            this.w = 0;
            this.h = 0;
          }
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }

    _stampGlow(elKey, x, y, r, alpha) {
      const sp = this.glowSprites[elKey] || this.glowSprites.gold;
      if (!sp || alpha <= 0.02 || r <= 0.5) return;
      this.ctx.globalAlpha = Math.min(1, alpha);
      this.ctx.drawImage(sp, x - r, y - r, r * 2, r * 2);
    }

    // 1. Drag Ribbon Trail (拖曳光弧軌跡 + 星塵火花)
    pushDragPoint(clientX, clientY, element = 'gold') {
      if (!this.ctx) return;
      const el = PALETTES[element] ? element : 'gold';
      this.trail.push({ x: clientX, y: clientY, el, life: 0.28, maxLife: 0.28 });
      const maxPts = this.quality === 'ultra' ? 22 : 13;
      if (this.trail.length > maxPts) this.trail.splice(0, this.trail.length - maxPts);

      if (this.particles.length < this._cap() && (this.quality === 'ultra' || Math.random() < 0.45)) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 24 + Math.random() * 68;
        this.particles.push({
          x: clientX + (Math.random() - 0.5) * 10,
          y: clientY + (Math.random() - 0.5) * 10,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          r: 4 + Math.random() * (this.quality === 'ultra' ? 7 : 5),
          el,
          life: 0.34 + Math.random() * 0.22,
          maxLife: 0.56
        });
      }
      this._ensureLoop();
    }

    clearTrail() {
      this.trail.length = 0;
    }

    // 2. Shield Break Crystal Shatter (破盾寶石碎晶爆裂 + 金色衝擊環)
    playShieldBreak(targetElOrRect, colorKey = 'gold') {
      if (!this.ctx) return;
      let cx = this.w * 0.5;
      let cy = this.h * 0.25;
      if (targetElOrRect && typeof targetElOrRect.getBoundingClientRect === 'function') {
        const r = targetElOrRect.getBoundingClientRect();
        cx = r.left + r.width * 0.5;
        cy = r.top + r.height * 0.5;
      } else if (targetElOrRect && typeof targetElOrRect.x === 'number') {
        cx = targetElOrRect.x;
        cy = targetElOrRect.y;
      }
      const el = PALETTES[colorKey] ? colorKey : 'gold';
      this.rings.push({ x: cx, y: cy, r: 16, maxR: 135, width: 7, el: 'gold', life: 0.42, maxLife: 0.42 });
      this.rings.push({ x: cx, y: cy, r: 8, maxR: 92, width: 4, el, life: 0.34, maxLife: 0.34 });

      const shardCount = this.quality === 'ultra' ? 14 : 9;
      for (let i = 0; i < shardCount; i++) {
        const ang = (Math.PI * 2 * i) / shardCount + (Math.random() - 0.5) * 0.32;
        const spd = 130 + Math.random() * 210;
        this.shards.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 14,
          size: 7 + Math.random() * 9,
          el: i % 2 === 0 ? 'gold' : el,
          life: 0.58 + Math.random() * 0.22,
          maxLife: 0.8
        });
      }

      // Brief tactile Hitstop + screen micro-shake
      const frame = document.getElementById('stage-frame');
      if (frame) {
        frame.classList.add('stage-hitstop');
        setTimeout(() => frame.classList.remove('stage-hitstop'), 58);
      }
      this._ensureLoop();
    }

    // 3. Ripple Orb Transform Sparkles (技能波紋轉珠閃光)
    playRippleFlash(cells, element = 'light') {
      if (!this.ctx || !Array.isArray(cells)) return;
      const el = PALETTES[element] ? element : 'light';
      cells.forEach((pt, idx) => {
        if (this.particles.length >= this._cap()) return;
        setTimeout(() => {
          this.rings.push({ x: pt.x, y: pt.y, r: 6, maxR: 38, width: 3, el, life: 0.28, maxLife: 0.28 });
          const n = this.quality === 'ultra' ? 3 : 2;
          for (let i = 0; i < n; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 30 + Math.random() * 65;
            this.particles.push({
              x: pt.x,
              y: pt.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              r: 6 + Math.random() * 7,
              el,
              life: 0.3 + Math.random() * 0.14,
              maxLife: 0.44
            });
          }
          this._ensureLoop();
        }, Math.min(260, idx * 14));
      });
    }

    // 4. Party Attack Volley Beam (隊員齊射貝茲弧線彈道)
    fireAttackVolley(fromEl, toEl, element = 'light', isCrit = false) {
      if (!this.ctx || !fromEl || !toEl) return;
      const fr = fromEl.getBoundingClientRect();
      const tr = toEl.getBoundingClientRect();
      if (fr.width <= 0 || tr.width <= 0) return;
      const sx = fr.left + fr.width * 0.5;
      const sy = fr.top + fr.height * 0.3;
      const ex = tr.left + tr.width * (0.35 + Math.random() * 0.3);
      const ey = tr.top + tr.height * (0.38 + Math.random() * 0.24);
      const curveSign = sx < this.w * 0.5 ? -1 : 1;
      const cpx = (sx + ex) * 0.5 + curveSign * (45 + Math.random() * 55);
      const cpy = Math.min(sy, ey) - (35 + Math.random() * 45);
      const el = PALETTES[element] ? element : 'light';
      this.beams.push({
        sx, sy, cpx, cpy, ex, ey,
        el,
        isCrit: !!isCrit,
        t: 0,
        dur: isCrit ? 0.26 : 0.22
      });
      this._ensureLoop();
    }

    // 5. Combo Heat Tier Class (4 階連擊升溫氛圍)
    setComboHeat(combo) {
      const stage = document.getElementById('stage-frame');
      if (!stage) return;
      stage.classList.remove('combo-heat-1', 'combo-heat-2', 'combo-heat-3', 'combo-heat-4');
      const c = Number(combo || 0);
      if (c >= 11) stage.classList.add('combo-heat-4');
      else if (c >= 8) stage.classList.add('combo-heat-3');
      else if (c >= 5) stage.classList.add('combo-heat-2');
      else if (c >= 2) stage.classList.add('combo-heat-1');
    }

    clearComboHeat() {
      const stage = document.getElementById('stage-frame');
      if (!stage) return;
      stage.classList.remove('combo-heat-1', 'combo-heat-2', 'combo-heat-3', 'combo-heat-4');
    }

    _updateAndDraw(dt) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // A. Drag Ribbon Trail
      if (this.trail.length >= 2) {
        for (let i = 1; i < this.trail.length; i++) {
          const a = this.trail[i - 1];
          const b = this.trail[i];
          const ratio = i / this.trail.length;
          const alpha = Math.max(0, (b.life / b.maxLife) * ratio * 0.85);
          const pal = PALETTES[b.el] || PALETTES.gold;
          ctx.strokeStyle = `rgba(${pal.rgb},${alpha.toFixed(3)})`;
          ctx.lineWidth = 2 + ratio * 10;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255,255,255,${(alpha * 0.65).toFixed(3)})`;
          ctx.lineWidth = Math.max(1, ratio * 3.5);
          ctx.stroke();
        }
        const head = this.trail[this.trail.length - 1];
        this._stampGlow(head.el, head.x, head.y, 26, (head.life / head.maxLife) * 0.72);
      }
      for (let i = this.trail.length - 1; i >= 0; i--) {
        this.trail[i].life -= dt;
        if (this.trail[i].life <= 0) this.trail.splice(i, 1);
      }

      // B. Expanding Shockwave Rings
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const rg = this.rings[i];
        rg.life -= dt;
        if (rg.life <= 0) { this.rings.splice(i, 1); continue; }
        const p = 1 - rg.life / rg.maxLife;
        const rad = rg.r + (rg.maxR - rg.r) * (1 - Math.pow(1 - p, 2.5));
        const pal = PALETTES[rg.el] || PALETTES.gold;
        ctx.globalAlpha = (1 - p) * 0.9;
        ctx.strokeStyle = pal.main;
        ctx.lineWidth = Math.max(1, rg.width * (1 - p * 0.75));
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      // C. Attack Volley Beams
      for (let i = this.beams.length - 1; i >= 0; i--) {
        const bm = this.beams[i];
        bm.t += dt / bm.dur;
        const tt = Math.min(1, bm.t);
        const inv = 1 - tt;
        const x = inv * inv * bm.sx + 2 * inv * tt * bm.cpx + tt * tt * bm.ex;
        const y = inv * inv * bm.sy + 2 * inv * tt * bm.cpy + tt * tt * bm.ey;
        const prevT = Math.max(0, tt - 0.14);
        const pinv = 1 - prevT;
        const px = pinv * pinv * bm.sx + 2 * pinv * prevT * bm.cpx + prevT * prevT * bm.ex;
        const py = pinv * pinv * bm.sy + 2 * pinv * prevT * bm.cpy + prevT * prevT * bm.ey;

        const pal = PALETTES[bm.el] || PALETTES.gold;
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = pal.main;
        ctx.lineWidth = bm.isCrit ? 7 : 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = bm.isCrit ? 2.6 : 1.8;
        ctx.stroke();
        this._stampGlow(bm.el, x, y, bm.isCrit ? 24 : 17, 0.92);

        if (bm.t >= 1) {
          this.rings.push({ x: bm.ex, y: bm.ey, r: 6, maxR: bm.isCrit ? 62 : 42, width: bm.isCrit ? 5 : 3, el: bm.el, life: 0.24, maxLife: 0.24 });
          const burstN = this.quality === 'ultra' ? (bm.isCrit ? 7 : 4) : 3;
          for (let k = 0; k < burstN; k++) {
            if (this.particles.length >= this._cap()) break;
            const a = Math.random() * Math.PI * 2;
            const sp = 75 + Math.random() * 140;
            this.particles.push({
              x: bm.ex, y: bm.ey,
              vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
              r: bm.isCrit ? 11 : 8,
              el: bm.el,
              life: 0.26 + Math.random() * 0.14,
              maxLife: 0.4
            });
          }
          this.beams.splice(i, 1);
        }
      }

      // D. Shield Break Crystal Shards
      ctx.globalCompositeOperation = 'source-over';
      for (let i = this.shards.length - 1; i >= 0; i--) {
        const s = this.shards[i];
        s.life -= dt;
        if (s.life <= 0) { this.shards.splice(i, 1); continue; }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 420 * dt;
        s.rot += s.vrot * dt;
        const pal = PALETTES[s.el] || PALETTES.gold;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
        ctx.fillStyle = pal.main;
        ctx.strokeStyle = pal.light;
        ctx.lineWidth = 1.2;
        const sz = s.size;
        ctx.beginPath();
        ctx.moveTo(0, -sz * 1.2);
        ctx.lineTo(sz * 0.65, 0);
        ctx.lineTo(0, sz * 1.1);
        ctx.lineTo(-sz * 0.55, -sz * 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // E. Glow Stardust Particles
      ctx.globalCompositeOperation = 'lighter';
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        if (pt.life <= 0) { this.particles.splice(i, 1); continue; }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.94;
        pt.vy *= 0.94;
        const alpha = Math.max(0, pt.life / pt.maxLife);
        this._stampGlow(pt.el, pt.x, pt.y, pt.r * (0.6 + alpha * 0.5), alpha * 0.9);
      }
      ctx.restore();
    }
  }

  NS.BattleJuiceVfx = BattleJuiceVfx;
})(window.AetherSpire);
