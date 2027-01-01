/* =========================================================
   Aether Spire - Bespoke Per-Hero Ultimate Skill VFX Engine
   60fps Full-Screen HTML5 Canvas Animations for All 6 Heroes
   ========================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  class SkillVfxEngine {
    constructor(canvasEl) {
      this.canvas = canvasEl;
      this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
      this.rafId = null;
      this.activeStrikes = [];
      this.strikeRafId = null;
      this.glowSprites = this._buildGlowSprites();
      this._resize();
      window.addEventListener('resize', () => this._resize());
    }

    // Pre-rendered 40x40 additive radial glow sprites (zero per-particle shadowBlur -> silky 60fps!)
    _buildGlowSprites() {
      const specs = {
        water: ['#ffffff', '#bae6fd', '#38bdf8', 'rgba(2, 132, 199, 0)'],
        fire:  ['#fffbeb', '#fde047', '#fb923c', 'rgba(220, 38, 38, 0)'],
        wood:  ['#ffffff', '#d9f99d', '#4ade80', 'rgba(21, 128, 61, 0)'],
        light: ['#ffffff', '#fef08a', '#facc15', 'rgba(217, 119, 6, 0)'],
        dark:  ['#ffffff', '#f5d0fe', '#c084fc', 'rgba(107, 33, 168, 0)'],
        white: ['#ffffff', '#f8fafc', 'rgba(255, 255, 255, 0.4)', 'rgba(255, 255, 255, 0)']
      };
      const out = {};
      if (typeof document === 'undefined') return out;
      Object.keys(specs).forEach((k) => {
        const c = document.createElement('canvas');
        c.width = 40;
        c.height = 40;
        const g = c.getContext('2d');
        const stops = specs[k];
        const rg = g.createRadialGradient(20, 20, 0.5, 20, 20, 20);
        rg.addColorStop(0.0, stops[0]);
        rg.addColorStop(0.28, stops[1]);
        rg.addColorStop(0.62, stops[2]);
        rg.addColorStop(1.0, stops[3]);
        g.fillStyle = rg;
        g.fillRect(0, 0, 40, 40);
        out[k] = c;
      });
      return out;
    }

    _stampGlow(elKey, x, y, radius, alpha = 1) {
      const sp = (this.glowSprites && (this.glowSprites[elKey] || this.glowSprites.white));
      if (!sp || alpha <= 0.01 || radius <= 0.4) return;
      this.ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      this.ctx.drawImage(sp, x - radius, y - radius, radius * 2, radius * 2);
    }

    _resize() {
      if (!this.canvas) return;
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || (window.innerWidth || 999) <= 520;
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.floor(this.w * dpr);
      this.canvas.height = Math.floor(this.h * dpr);
      if (this.ctx) this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    _releaseBackingIfMobile() {
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || (window.innerWidth || 999) <= 520;
      if (isMobile && this.canvas) {
        this.canvas.width = 1;
        this.canvas.height = 1;
        this.w = 0;
        this.h = 0;
      }
    }

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.strikeRafId) {
        cancelAnimationFrame(this.strikeRafId);
        this.strikeRafId = null;
      }
      this.activeStrikes = [];
      if (this.ctx) {
        this.ctx.clearRect(0, 0, this.w, this.h);
      }
      if (this.canvas) {
        this.canvas.classList.remove('active');
      }
      this._releaseBackingIfMobile();
    }

    play(skillType, durationMs = 1200) {
      if (!this.canvas || !this.ctx) return Promise.resolve();
      this.stop();
      this._resize();
      this.canvas.classList.add('active');

      // Resolve modular Series Pack ultPreset (8 zero-shadowBlur templates!)
      let resolvedType = skillType;
      const presetMap = {
        celestial_beam:   'arthur_light_forge',
        blade_storm:      'arthur_light_forge',
        petal_tempest:    'elise_nature_grace',
        dragon_coil:      'asura_inferno_burst',
        frost_nova:       'thor_order_board',
        thunder_judgment: 'thor_order_board',
        void_eclipse:     'fafnir_dragon_roar',
        holy_mandala:     'chronos_time_stop'
      };
      if (NS.SeriesEngine && typeof NS.SeriesEngine.getUltPreset === 'function') {
        const up = NS.SeriesEngine.getUltPreset(skillType);
        if (up && up.preset && presetMap[up.preset]) resolvedType = presetMap[up.preset];
      } else if (presetMap[skillType]) {
        resolvedType = presetMap[skillType];
      }

      const state = this._initSkillParticles(resolvedType);
      const startTs = performance.now();

      return new Promise((resolve) => {
        const frame = (now) => {
          const elapsed = Math.max(0, now - startTs);
          const t = Math.max(0, Math.min(1, elapsed / durationMs));
          this.ctx.clearRect(0, 0, this.w, this.h);

          switch (resolvedType) {
            case 'arthur_light_forge':
              this._drawArthurHolySword(t, state);
              break;
            case 'elise_nature_grace':
              this._drawEliseBlossom(t, state);
              break;
            case 'asura_inferno_burst':
              this._drawAsuraInferno(t, state);
              break;
            case 'thor_order_board':
              this._drawFreyjaThunder(t, state);
              break;
            case 'fafnir_dragon_roar':
              this._drawFafnirDragonRoar(t, state);
              break;
            case 'chronos_time_stop':
              this._drawChronoaTimeStop(t, state);
              break;
            default:
              this._drawArthurHolySword(t, state);
          }

          if (t < 1) {
            this.rafId = requestAnimationFrame(frame);
          } else {
            this.stop();
            resolve();
          }
        };
        this.rafId = requestAnimationFrame(frame);
      });
    }

    _initSkillParticles(skillType) {
      const cx = this.w * 0.5;
      const cy = this.h * 0.5;

      if (skillType === 'arthur_light_forge') {
        const sparkles = Array.from({ length: 48 }, () => ({
          x: Math.random() * this.w,
          y: Math.random() * this.h,
          vx: (Math.random() - 0.5) * 4,
          vy: -1.5 - Math.random() * 4,
          size: 4 + Math.random() * 10,
          phase: Math.random() * Math.PI * 2
        }));
        const pillars = Array.from({ length: 7 }, (_, i) => ({
          x: this.w * (0.24 + i * 0.085),
          w: 22 + Math.random() * 26,
          delay: i * 0.05
        }));
        return { cx, cy, sparkles, pillars };
      }

      if (skillType === 'elise_nature_grace') {
        const petals = Array.from({ length: 65 }, () => ({
          angle: Math.random() * Math.PI * 2,
          radius: 40 + Math.random() * Math.max(this.w, this.h) * 0.45,
          yStart: this.h * (0.55 + Math.random() * 0.55),
          speedY: 160 + Math.random() * 320,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 6,
          size: 7 + Math.random() * 11,
          color: Math.random() < 0.55 ? '#6ee7b7' : Math.random() < 0.8 ? '#fbcfe8' : '#fef08a'
        }));
        return { cx, cy, petals };
      }

      if (skillType === 'asura_inferno_burst') {
        const embers = Array.from({ length: 75 }, () => {
          const ang = Math.random() * Math.PI * 2;
          const spd = 120 + Math.random() * 520;
          return {
            ang,
            spd,
            size: 3 + Math.random() * 9,
            color: Math.random() < 0.4 ? '#fef08a' : Math.random() < 0.75 ? '#fb923c' : '#f43f5e'
          };
        });
        const onibi = Array.from({ length: 8 }, (_, i) => ({
          baseAngle: (Math.PI * 2 * i) / 8,
          rStart: Math.min(this.w, this.h) * 0.48
        }));
        return { cx, cy, embers, onibi };
      }

      if (skillType === 'thor_order_board') {
        const makeBolt = (startX) => {
          const pts = [{ x: startX, y: 0 }];
          let curX = startX;
          const steps = 12;
          for (let i = 1; i <= steps; i++) {
            curX += (Math.random() - 0.5) * 68;
            pts.push({ x: curX, y: (this.h * i) / steps });
          }
          return pts;
        };
        const bolts = [
          makeBolt(this.w * 0.34),
          makeBolt(this.w * 0.5),
          makeBolt(this.w * 0.66),
          makeBolt(this.w * 0.42),
          makeBolt(this.w * 0.58)
        ];
        const sparks = Array.from({ length: 50 }, () => ({
          x: this.w * (0.25 + Math.random() * 0.5),
          y: Math.random() * this.h,
          vx: (Math.random() - 0.5) * 280,
          vy: (Math.random() - 0.5) * 280,
          size: 2 + Math.random() * 5
        }));
        return { cx, cy, bolts, sparks };
      }

      if (skillType === 'fafnir_dragon_roar') {
        const shards = Array.from({ length: 42 }, () => {
          const ang = Math.random() * Math.PI * 2;
          return {
            ang,
            distStart: 20 + Math.random() * 60,
            distEnd: 240 + Math.random() * 420,
            len: 26 + Math.random() * 52,
            width: 5 + Math.random() * 9,
            color: Math.random() < 0.5 ? '#c084fc' : '#f0abfc'
          };
        });
        return { cx, cy, shards };
      }

      if (skillType === 'chronos_time_stop') {
        const stars = Array.from({ length: 60 }, () => ({
          x: Math.random() * this.w,
          y: Math.random() * this.h,
          size: 2 + Math.random() * 6,
          phase: Math.random() * Math.PI * 2
        }));
        return { cx, cy, stars };
      }

      return { cx, cy };
    }

    /* =====================================================================
       1. ARTHUR: Holy Excalibur Diagonal Light-Blade Slash + Light Pillars
       ===================================================================== */
    _drawArthurHolySword(t, s) {
      const ctx = this.ctx;
      const fadeOut = t > 0.78 ? 1 - (t - 0.78) / 0.22 : 1;

      // Golden cathedral light wash
      const bgGrad = ctx.createRadialGradient(s.cx, s.cy, 20, s.cx, s.cy, this.w * 0.65);
      bgGrad.addColorStop(0, `rgba(254, 240, 138, ${0.32 * fadeOut})`);
      bgGrad.addColorStop(0.6, `rgba(217, 119, 6, ${0.14 * fadeOut})`);
      bgGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.w, this.h);

      // Descending Cathedral Light Pillars onto board
      for (const p of s.pillars) {
        const pt = Math.max(0, Math.min(1, (t - p.delay) / 0.55));
        if (pt <= 0) continue;
        const alpha = Math.sin(pt * Math.PI) * 0.48 * fadeOut;
        const grad = ctx.createLinearGradient(p.x, 0, p.x, this.h);
        grad.addColorStop(0, `rgba(254, 249, 195, ${alpha})`);
        grad.addColorStop(0.5, `rgba(251, 191, 36, ${alpha * 0.7})`);
        grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(p.x - p.w / 2, 0, p.w, this.h);
      }

      // Rotating Holy Cross Magic Circle
      ctx.save();
      ctx.translate(s.cx, s.cy);
      ctx.rotate(t * 1.4);
      const r = Math.min(this.w, this.h) * (0.16 + Math.min(t * 2, 1) * 0.14);
      ctx.strokeStyle = `rgba(254, 240, 138, ${0.85 * fadeOut})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      // 8-point Star Crest
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-r * 0.55, -r * 0.55, r * 1.1, r * 1.1);
      }
      ctx.restore();

      // Sweeping Excalibur Diagonal Slash Arc (t: 0.18 -> 0.75)
      if (t >= 0.16 && t <= 0.85) {
        const st = (t - 0.16) / 0.69;
        const slashAlpha = Math.sin(st * Math.PI);
        ctx.save();
        ctx.translate(s.cx, s.cy);
        ctx.rotate(-0.42);
        const halfLen = this.w * 0.68 * Math.min(1, st * 2.2);
        const thickness = 34 * slashAlpha;

        const slashGrad = ctx.createLinearGradient(-halfLen, 0, halfLen, 0);
        slashGrad.addColorStop(0, 'rgba(254, 240, 138, 0)');
        slashGrad.addColorStop(0.5, `rgba(255, 255, 245, ${0.98 * slashAlpha})`);
        slashGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        // Soft outer golden halo (zero shadowBlur!)
        ctx.fillStyle = `rgba(251, 191, 36, ${0.32 * slashAlpha})`;
        ctx.beginPath();
        ctx.moveTo(-halfLen * 1.06, 0);
        ctx.quadraticCurveTo(0, -thickness * 1.65, halfLen * 1.06, 0);
        ctx.quadraticCurveTo(0, thickness * 1.65, -halfLen * 1.06, 0);
        ctx.fill();
        // Crisp bright core blade
        ctx.fillStyle = slashGrad;
        ctx.beginPath();
        ctx.moveTo(-halfLen, 0);
        ctx.quadraticCurveTo(0, -thickness, halfLen, 0);
        ctx.quadraticCurveTo(0, thickness, -halfLen, 0);
        ctx.fill();
        ctx.restore();
      }

      // Cross-shaped Golden Sparkles
      for (const sp of s.sparkles) {
        const x = sp.x + sp.vx * t * 35;
        const y = sp.y + sp.vy * t * 55;
        const pulse = 0.5 + 0.5 * Math.sin(t * 14 + sp.phase);
        this._drawFourPointStar(x, y, sp.size * pulse, `rgba(254, 249, 195, ${0.9 * fadeOut})`);
      }
    }

    /* =====================================================================
       2. ELISE: Emerald Blossom Vortex + Rising Healing Petals & Moonlight
       ===================================================================== */
    _drawEliseBlossom(t, s) {
      const ctx = this.ctx;
      const fadeOut = t > 0.78 ? 1 - (t - 0.78) / 0.22 : 1;

      // Soft emerald-moonlight sanctuary wash
      const grad = ctx.createRadialGradient(s.cx, this.h * 0.75, 20, s.cx, this.h * 0.55, this.w * 0.7);
      grad.addColorStop(0, `rgba(52, 211, 153, ${0.34 * fadeOut})`);
      grad.addColorStop(0.55, `rgba(16, 185, 129, ${0.14 * fadeOut})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.w, this.h);

      // Expanding Lotus Rings
      for (let i = 0; i < 3; i++) {
        const rt = Math.max(0, Math.min(1, t * 1.25 - i * 0.16));
        if (rt <= 0) continue;
        const rad = 40 + rt * Math.min(this.w, this.h) * 0.45;
        ctx.save();
        ctx.translate(s.cx, s.cy);
        ctx.strokeStyle = `rgba(110, 231, 183, ${(1 - rt) * 0.85})`;
        ctx.lineWidth = 4 - i;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Swirling Sakura & Emerald Petals rising across the screen (pre-baked glow stamp, zero shadowBlur!)
      for (const p of s.petals) {
        const ang = p.angle + t * 2.6;
        const rad = p.radius * (1 - t * 0.22);
        const x = s.cx + Math.cos(ang) * rad;
        const y = p.yStart - t * p.speedY * 2.2;
        this._stampGlow(p.color === '#6ee7b7' ? 'wood' : p.color === '#fef08a' ? 'light' : 'white', x, y, p.size * 1.85, 0.36 * fadeOut);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(p.rot + t * p.rotSpeed);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.88 * fadeOut;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.quadraticCurveTo(p.size * 0.75, 0, 0, p.size);
        ctx.quadraticCurveTo(-p.size * 0.75, 0, 0, -p.size);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    /* =====================================================================
       3. ASURA (GUREN): Crimson Soul Lantern Spiral -> Volcanic Shockwave
       ===================================================================== */
    _drawAsuraInferno(t, s) {
      const ctx = this.ctx;
      const fadeOut = t > 0.76 ? 1 - (t - 0.76) / 0.24 : 1;

      if (t < 0.35) {
        // Phase 1: 8 Spectral Crimson Soul Fireballs spiral inward!
        const pt = t / 0.35;
        for (const orb of s.onibi) {
          const ang = orb.baseAngle + pt * Math.PI * 1.4;
          const r = orb.rStart * (1 - pt * 0.92);
          const x = s.cx + Math.cos(ang) * r;
          const y = s.cy + Math.sin(ang) * r;
          const g = ctx.createRadialGradient(x, y, 2, x, y, 28);
          g.addColorStop(0, '#fef08a');
          g.addColorStop(0.45, '#fb7185');
          g.addColorStop(1, 'rgba(225, 29, 72, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, 28, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Phase 2: Massive Crimson-Gold Shockwave Detonation & Blazing Embers!
        const bt = (t - 0.35) / 0.65;
        const maxR = Math.hypot(this.w, this.h) * 0.56;
        const blastR = maxR * Math.pow(bt, 0.55);

        // Fiery center flash
        const flashGrad = ctx.createRadialGradient(s.cx, s.cy, 10, s.cx, s.cy, blastR);
        flashGrad.addColorStop(0, `rgba(254, 240, 138, ${(1 - bt) * 0.78})`);
        flashGrad.addColorStop(0.45, `rgba(244, 63, 94, ${(1 - bt) * 0.5})`);
        flashGrad.addColorStop(1, 'rgba(136, 19, 55, 0)');
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, this.w, this.h);

        // Fiery shockwave ring (double-pass bloom, zero shadowBlur!)
        ctx.save();
        ctx.strokeStyle = `rgba(244, 63, 94, ${(1 - bt) * 0.36})`;
        ctx.lineWidth = (18 * (1 - bt) + 2) * 2.1;
        ctx.beginPath();
        ctx.arc(s.cx, s.cy, blastR * 0.85, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(251, 146, 60, ${(1 - bt) * 0.95})`;
        ctx.lineWidth = 18 * (1 - bt) + 2;
        ctx.stroke();
        ctx.restore();

        // Blazing outward embers
        for (const e of s.embers) {
          const dist = e.spd * bt * 1.15;
          const x = s.cx + Math.cos(e.ang) * dist;
          const y = s.cy + Math.sin(e.ang) * dist;
          ctx.fillStyle = e.color;
          ctx.globalAlpha = (1 - bt * 0.85) * fadeOut;
          ctx.beginPath();
          ctx.arc(x, y, e.size * (1 - bt * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }

    /* =====================================================================
       4. FREYJA (THOR): Azure Lightning Bolts + Geometric Nordic Rune Grid
       ===================================================================== */
    _drawFreyjaThunder(t, s) {
      const ctx = this.ctx;
      const fadeOut = t > 0.78 ? 1 - (t - 0.78) / 0.22 : 1;

      // Deep storm twilight tint + periodic electric flash
      const flash = (t > 0.14 && t < 0.24) || (t > 0.42 && t < 0.52) ? 0.35 : 0.08;
      ctx.fillStyle = `rgba(14, 165, 233, ${flash * fadeOut})`;
      ctx.fillRect(0, 0, this.w, this.h);

      // Luminous Celestial Rune Grid across center
      ctx.save();
      ctx.strokeStyle = `rgba(125, 211, 252, ${0.35 * fadeOut})`;
      ctx.lineWidth = 1.5;
      const gridSize = 64;
      for (let x = this.w * 0.25; x <= this.w * 0.75; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, this.h * 0.1);
        ctx.lineTo(x, this.h * 0.9);
        ctx.stroke();
      }
      ctx.restore();

      // Jagged Azure Lightning Bolts crashing down
      s.bolts.forEach((pts, idx) => {
        const start = idx * 0.08;
        const bt = (t - start) / 0.55;
        if (bt < 0 || bt > 1) return;
        const alpha = Math.sin(bt * Math.PI);
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.beginPath();
        pts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.28 * alpha})`;
        ctx.lineWidth = 18;
        ctx.stroke();
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.92 * alpha})`;
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.strokeStyle = `rgba(240, 249, 255, ${alpha})`;
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.restore();
      });

      // Crackling electric sparks
      for (const sp of s.sparks) {
        const x = sp.x + sp.vx * t * 0.6;
        const y = sp.y + sp.vy * t * 0.6;
        this._drawFourPointStar(x, y, sp.size * (1 - t * 0.5), `rgba(224, 242, 254, ${0.95 * fadeOut})`);
      }
    }

    /* =====================================================================
       5. FAFNIR: Amethyst Dragon Roar Pulse Waves + Crystal Shards Barrage
       ===================================================================== */
    _drawFafnirDragonRoar(t, s) {
      const ctx = this.ctx;
      const fadeOut = t > 0.78 ? 1 - (t - 0.78) / 0.22 : 1;

      // Royal amethyst aura
      const grad = ctx.createRadialGradient(s.cx, s.cy, 20, s.cx, s.cy, this.w * 0.6);
      grad.addColorStop(0, `rgba(192, 132, 252, ${0.38 * fadeOut})`);
      grad.addColorStop(0.55, `rgba(88, 28, 135, ${0.22 * fadeOut})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.w, this.h);

      // 3 Expanding Sonic Dragon Roar Rings
      for (let i = 0; i < 3; i++) {
        const rt = Math.max(0, Math.min(1, t * 1.4 - i * 0.2));
        if (rt <= 0) continue;
        const rad = 24 + rt * Math.min(this.w, this.h) * 0.62;
        ctx.save();
        ctx.beginPath();
        ctx.arc(s.cx, s.cy, rad, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(168, 85, 247, ${(1 - rt) * 0.34})`;
        ctx.lineWidth = (10 * (1 - rt) + 2) * 2.1;
        ctx.stroke();
        ctx.strokeStyle = `rgba(232, 121, 249, ${(1 - rt) * 0.92})`;
        ctx.lineWidth = 10 * (1 - rt) + 2;
        ctx.stroke();
        ctx.restore();
      }

      // Razor Amethyst Crystal Shards streaking outward
      for (const sh of s.shards) {
        const d = sh.distStart + (sh.distEnd - sh.distStart) * Math.pow(t, 0.7);
        const x = s.cx + Math.cos(sh.ang) * d;
        const y = s.cy + Math.sin(sh.ang) * d;
        this._stampGlow('dark', x, y, sh.len * 0.95, 0.42 * fadeOut);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(sh.ang);
        ctx.fillStyle = sh.color;
        ctx.globalAlpha = 0.9 * fadeOut;
        ctx.beginPath();
        ctx.moveTo(sh.len * 0.6, 0);
        ctx.lineTo(0, -sh.width);
        ctx.lineTo(-sh.len * 0.4, 0);
        ctx.lineTo(0, sh.width);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    /* =====================================================================
       6. CHRONOA (CHRONOS): Grand Golden Astrolabe Clockwork Time-Stop!
       ===================================================================== */
    _drawChronoaTimeStop(t, s) {
      const ctx = this.ctx;
      const fadeOut = t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;

      // Celestial midnight-gold chrono wash
      ctx.fillStyle = `rgba(15, 23, 42, ${0.42 * fadeOut})`;
      ctx.fillRect(0, 0, this.w, this.h);

      // Giant Golden Astrolabe Clock Dial in Center
      const dialR = Math.min(this.w, this.h) * 0.34 * Math.min(1, t * 2.6);
      ctx.save();
      ctx.translate(s.cx, s.cy);

      // Outer ornate rings (double-pass bloom, zero shadowBlur!)
      ctx.beginPath();
      ctx.arc(0, 0, dialR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(245, 158, 11, ${0.30 * fadeOut})`;
      ctx.lineWidth = 12;
      ctx.stroke();
      ctx.strokeStyle = `rgba(253, 224, 71, ${0.9 * fadeOut})`;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, dialR * 0.84, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 12 Hour Ticks
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * dialR * 0.88, Math.sin(a) * dialR * 0.88);
        ctx.lineTo(Math.cos(a) * dialR * 0.98, Math.sin(a) * dialR * 0.98);
        ctx.stroke();
      }

      // Clock hands spin backward rapidly, then FREEZE at t = 0.58!
      const spinProgress = Math.min(t / 0.58, 1);
      const easeStop = 1 - Math.pow(1 - spinProgress, 3);
      const minuteAngle = -easeStop * Math.PI * 5;
      const hourAngle = -easeStop * Math.PI * 1.4;

      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(minuteAngle) * dialR * 0.74, Math.sin(minuteAngle) * dialR * 0.74);
      ctx.stroke();

      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(hourAngle) * dialR * 0.48, Math.sin(hourAngle) * dialR * 0.48);
      ctx.stroke();

      // Chrono freeze ripple wave when hands snap to halt!
      if (t >= 0.52) {
        const ft = (t - 0.52) / 0.48;
        ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - ft) * 0.95})`;
        ctx.lineWidth = 10 * (1 - ft) + 2;
        ctx.beginPath();
        ctx.arc(0, 0, dialR + ft * this.w * 0.48, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Twinkling frozen starlight motes
      for (const st of s.stars) {
        const twinkle = 0.4 + 0.6 * Math.sin(t * 10 + st.phase);
        this._drawFourPointStar(st.x, st.y, st.size * twinkle, `rgba(254, 249, 195, ${0.88 * fadeOut})`);
      }
    }

    _drawFourPointStar(x, y, size, color) {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(size * 0.18, -size * 0.18, size, 0);
      ctx.quadraticCurveTo(size * 0.18, size * 0.18, 0, size);
      ctx.quadraticCurveTo(-size * 0.18, size * 0.18, -size, 0);
      ctx.quadraticCurveTo(-size * 0.18, -size * 0.18, 0, -size);
      ctx.fill();
      ctx.restore();
    }

    /* =========================================================================
       NORMAL-ATTACK CHARACTER-SPECIFIC 60FPS CANVAS VFX ENGINE
       10 Distinct Lively Styles:
         'sword_swing'  (🗡 刀劍揮舞連砍)
         'sword_qi'     (⚔ 拔劍揮出劍氣)
         'laser_cannon' (☄ 重型星穹激光炮)
         'laser_gun'    (🔫 高速連發雷射槍)
         'magic_bubble' (🫧 夢幻魔法泡泡)
         'pierce'       (🔱 雷霆戰槍突刺)
         'clock_gear'   (⚙ 時空齒輪星彈)
         'petal_arrow'  (🌸 飛花靈箭連射)
         'flame'        (🔥 烈焰隕石爆擊)
         'claw'         (🐉 魔龍巨爪撕裂)
       ========================================================================= */
    // Deterministic per-hero visual signature so EVERY character has distinct attack flair!
    _buildHeroSignature(heroId = '', element = 'light', heroRace = '', heroName = '') {
      const str = `${heroId}|${heroRace}|${heroName}`;
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      h = h >>> 0;
      const EL_VARIANTS = {
        water: [
          { core: '#f0f9ff', main: '#38bdf8', deep: '#0369a1', spark: '#bae6fd', accent: '#67e8f9' },
          { core: '#ecfeff', main: '#06b6d4', deep: '#155e75', spark: '#a5f3fc', accent: '#e0f2fe' },
          { core: '#eff6ff', main: '#60a5fa', deep: '#1d4ed8', spark: '#c4b5fd', accent: '#7dd3fc' }
        ],
        fire: [
          { core: '#fffbeb', main: '#fb923c', deep: '#b91c1c', spark: '#fde047', accent: '#f87171' },
          { core: '#fff1f2', main: '#f43f5e', deep: '#9f1239', spark: '#fdba74', accent: '#fde047' },
          { core: '#fefce8', main: '#f59e0b', deep: '#9a3412', spark: '#fef08a', accent: '#fb7185' }
        ],
        wood: [
          { core: '#f0fdf4', main: '#4ade80', deep: '#15803d', spark: '#bef264', accent: '#a7f3d0' },
          { core: '#ecfdf5', main: '#10b981', deep: '#047857', spark: '#6ee7b7', accent: '#fde047' },
          { core: '#f7fee7', main: '#84cc16', deep: '#3f6212', spark: '#fbcfe8', accent: '#4ade80' }
        ],
        light: [
          { core: '#ffffff', main: '#facc15', deep: '#b45309', spark: '#fef08a', accent: '#7dd3fc' },
          { core: '#fffbeb', main: '#fbbf24', deep: '#92400e', spark: '#fff7ed', accent: '#f9a8d4' },
          { core: '#f0f9ff', main: '#fde047', deep: '#a16207', spark: '#e0f2fe', accent: '#fef08a' }
        ],
        dark: [
          { core: '#fdf4ff', main: '#c084fc', deep: '#6b21a8', spark: '#f0abfc', accent: '#fb7185' },
          { core: '#eef2ff', main: '#818cf8', deep: '#3730a3', spark: '#c4b5fd', accent: '#e879f9' },
          { core: '#fdf2f8', main: '#e879f9', deep: '#701a75', spark: '#fbcfe8', accent: '#a78bfa' }
        ]
      };
      const variants = EL_VARIANTS[element] || EL_VARIANTS.light;
      const pal = variants[h % variants.length];
      return {
        hash: h,
        pal,
        flip: (h & 4) ? -1 : 1,
        angleTilt: (((h >> 3) % 15) - 7) * 0.055,
        crestSides: [4, 5, 6, 8][(h >> 7) % 4],
        strokeCount: 2 + ((h >> 9) % 2), // 2 or 3
        sparkKind: ['diamond', 'shard', 'star', 'petal', 'bolt'][(h >> 11) % 5],
        curveSign: ((h >> 14) & 1) ? 1 : -1,
        scaleVar: 0.94 + (((h >> 15) % 9) * 0.025)
      };
    }

    // Crisp tapered curved Bezier blade ribbon (zero shadowBlur -> silky 60fps!)
    _drawTaperedSlashRibbon(cx, cy, radius, startA, endA, maxThick, pal, alpha, flip = 1) {
      const ctx = this.ctx;
      const steps = 16;
      const outer = [];
      const inner = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = startA + (endA - startA) * u;
        const taper = Math.sin(u * Math.PI);
        const w = maxThick * Math.pow(taper, 0.72);
        const rOut = radius + w * 0.55;
        const rIn = radius - w * 0.45;
        outer.push([cx + Math.cos(a) * rOut * flip, cy + Math.sin(a) * rOut]);
        inner.push([cx + Math.cos(a) * rIn * flip, cy + Math.sin(a) * rIn]);
      }
      const drawPoly = (scaleW, color, op) => {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * op;
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const a = startA + (endA - startA) * u;
          const w = maxThick * scaleW * Math.pow(Math.sin(u * Math.PI), 0.78);
          const x = cx + Math.cos(a) * (radius + w * 0.55) * flip;
          const y = cy + Math.sin(a) * (radius + w * 0.55);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        for (let i = steps; i >= 0; i--) {
          const u = i / steps;
          const a = startA + (endA - startA) * u;
          const w = maxThick * scaleW * Math.pow(Math.sin(u * Math.PI), 0.78);
          const x = cx + Math.cos(a) * (radius - w * 0.45) * flip;
          const y = cy + Math.sin(a) * (radius - w * 0.45);
          ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      drawPoly(1.55, pal.deep, 0.35);
      drawPoly(1.05, pal.main, 0.72);
      drawPoly(0.42, '#ffffff', 0.98);
      void outer; void inner;
    }

    // Crisp multi-point arcane crest (4/5/6/8 points, unique per hero!)
    _drawArcaneCrest(cx, cy, radius, sides, rot, pal, alpha) {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = pal.spark;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = pal.main;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.76, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        const a2 = ((i + (sides >= 6 ? 2 : 1)) % sides) / sides * Math.PI * 2;
        ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
        ctx.lineTo(Math.cos(a2) * radius, Math.sin(a2) * radius);
      }
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = alpha * 0.68;
      ctx.stroke();
      ctx.restore();
    }

    // Fast glowing line helper (3-pass additive beam, ZERO shadowBlur!)
    _drawGlowLine(x1, y1, x2, y2, width, pal, alpha = 1) {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.globalAlpha = alpha * 0.34;
      ctx.strokeStyle = pal.deep;
      ctx.lineWidth = width * 2.1;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.globalAlpha = alpha * 0.72;
      ctx.strokeStyle = pal.main;
      ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.globalAlpha = alpha * 0.96;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.2, width * 0.36);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.restore();
    }

    // Jagged lightning arc helper (zero shadowBlur!)
    _drawLightningArc(x1, y1, x2, y2, jitter, pal, alpha, seed) {
      const ctx = this.ctx;
      const segs = 7;
      const pts = [[x1, y1]];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;
      for (let i = 1; i < segs; i++) {
        const u = i / segs;
        const j = Math.sin(seed * 17.3 + i * 9.7) * jitter * Math.sin(u * Math.PI);
        pts.push([x1 + dx * u + nx * j, y1 + dy * u + ny * j]);
      }
      pts.push([x2, y2]);
      const strokePath = (color, lw, op) => {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * op;
        ctx.strokeStyle = color;
        ctx.lineWidth = lw;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
        ctx.stroke();
        ctx.restore();
      };
      strokePath(pal.main, 5.2, 0.55);
      strokePath(pal.spark, 2.8, 0.8);
      strokePath('#ffffff', 1.4, 0.98);
    }

    playAttackHit({ style = 'sword_swing', element = 'light', x0, y0, x1, y1, isCrit = false, isAoE = false, heroId = '', heroRace = '', heroName = '' }) {
      if (!this.canvas || !this.ctx || this.rafId) return;
      if (!this.w || !this.h) this._resize();
      this.canvas.classList.add('active');

      // Normalize legacy aliases
      const aliasMap = { slash: 'sword_swing', beam: 'laser_cannon', magic: 'clock_gear' };
      const resolvedStyle = aliasMap[style] || style;
      const elKey = ['water', 'fire', 'wood', 'light', 'dark'].includes(element) ? element : 'light';
      const sig = this._buildHeroSignature(heroId, elKey, heroRace, heroName);
      const pal = sig.pal;

      const durMap = {
        sword_swing: 680,
        sword_qi: 720,
        laser_cannon: 720,
        laser_gun: 680,
        magic_bubble: 760,
        pierce: 660,
        clock_gear: 740,
        petal_arrow: 720,
        flame: 700,
        claw: 660,
        bite: 680
      };
      const dur = durMap[resolvedStyle] || 680;

      const sparkCount = isCrit ? 46 : 34;
      const sparks = Array.from({ length: sparkCount }, () => {
        const ang = Math.random() * Math.PI * 2;
        const spd = 42 + Math.random() * (isCrit ? 86 : 68);
        return {
          ang,
          spd,
          size: 1.2 + Math.random() * 2.5,
          len: 9 + Math.random() * 16,
          delay: Math.random() * 0.16,
          bright: Math.random() > 0.35
        };
      });

      // Rich high-density elemental trail motes flowing hero -> target
      const trailCount = isCrit ? 44 : 36;
      const trailMotes = Array.from({ length: trailCount }, (_, i) => ({
        tOff: (i / trailCount) * 0.52 + Math.random() * 0.04,
        side: (Math.random() - 0.5) * 38,
        driftX: (Math.random() - 0.5) * 24,
        driftY: elKey === 'fire' ? -(18 + Math.random() * 28) : elKey === 'water' ? (10 + Math.random() * 20) : (Math.random() - 0.5) * 20,
        size: 1.6 + Math.random() * 3.4,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 9
      }));

      // Bespoke per-element impact micro-particles (52~68 crisp particles!)
      const impCount = isCrit ? 68 : 52;
      const elParticles = Array.from({ length: impCount }, (_, i) => {
        const ang = (i / impCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const dist = 24 + Math.random() * (isCrit ? 82 : 64);
        return {
          ang,
          dist,
          size: 1.5 + Math.random() * 3.5,
          delay: Math.random() * 0.2,
          spin: (Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 7),
          wobble: (Math.random() - 0.5) * 18,
          phase: Math.random() * Math.PI * 2,
          kind: i % 3
        };
      });

      const bubbles = resolvedStyle === 'magic_bubble'
        ? Array.from({ length: 13 }, (_, i) => ({
            delay: i * 0.04,
            sway: (i % 2 === 0 ? 1 : -1) * (22 + (i * 13) % 42),
            endOffX: ((i % 4) - 1.5) * 28 + (Math.random() - 0.5) * 18,
            endOffY: (Math.floor(i / 4) - 1) * 26 + (Math.random() - 0.5) * 16,
            radius: 10 + (i % 4) * 4.2,
            hueShift: i % 3
          }))
        : null;

      const gunShots = resolvedStyle === 'laser_gun'
        ? Array.from({ length: 5 }, (_, i) => ({
            delay: i * 0.095,
            offX: ((i % 2 === 0 ? -1 : 1) * (16 + i * 6) * sig.flip),
            offY: ((i - 2) * 14)
          }))
        : null;

      const petals = resolvedStyle === 'petal_arrow'
        ? Array.from({ length: 20 }, (_, i) => ({
            delay: (i % 6) * 0.035,
            curve: (i % 2 === 0 ? 1 : -1) * (28 + (i * 15) % 68) * sig.curveSign,
            size: 6 + (i % 4) * 2.8,
            spin: (i % 2 === 0 ? 1 : -1) * (4 + (i % 3) * 2.4),
            pink: i % 3 === 0
          }))
        : null;

      const biteDrops = resolvedStyle === 'bite'
        ? Array.from({ length: 18 }, (_, i) => ({
            ang: (i / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.25,
            spd: 38 + Math.random() * 68,
            size: 2.2 + Math.random() * 3.8
          }))
        : null;

      this.activeStrikes.push({
        style: resolvedStyle,
        element: elKey,
        pal,
        sig,
        x0,
        y0,
        x1,
        y1,
        isCrit,
        isAoE,
        sparks,
        trailMotes,
        elParticles,
        bubbles,
        gunShots,
        petals,
        biteDrops,
        angle: Math.atan2(y1 - y0, x1 - x0),
        startTs: performance.now(),
        duration: dur
      });

      this._ensureStrikeLoop();
    }

    _ensureStrikeLoop() {
      if (this.strikeRafId) return;
      const loop = (now) => {
        if (this.rafId) {
          this.strikeRafId = null;
          this.activeStrikes = [];
          return;
        }
        this.ctx.clearRect(0, 0, this.w, this.h);
        const remaining = [];

        for (const st of this.activeStrikes) {
          const t = (now - st.startTs) / st.duration;
          if (t >= 1) continue;
          remaining.push(st);
          const clamped = Math.max(0, Math.min(1, t));
          if (st.style === 'enemy_shatter') {
            this._drawEnemyCardShatter(st, clamped);
          } else if (st.style.startsWith('boss_')) {
            this._drawBossPartyStrike(st, clamped);
          } else {
            this._drawAttackStrike(st, clamped);
          }
        }

        this.activeStrikes = remaining;
        if (this.activeStrikes.length > 0) {
          this.strikeRafId = requestAnimationFrame(loop);
        } else {
          this.strikeRafId = null;
          this.ctx.clearRect(0, 0, this.w, this.h);
          this.canvas.classList.remove('active');
          this._releaseBackingIfMobile();
        }
      };
      this.strikeRafId = requestAnimationFrame(loop);
    }

    /* =========================================================================
       ENEMY CARD SHATTER FINISHER (敵方完全擊敗：真實立繪貼圖不規則結晶粉碎!)
       Splits the defeated enemy card's actual artwork into 24-40 irregular
       triangular glass-card shards with crack-lines, 3D tumble, radial blast,
       gravity, elemental edge gleam, and sparkling soul dust at 60fps!
       ========================================================================= */
    playEnemyCardShatter({ rect, imgEl = null, element = 'dark', isBoss = false }) {
      if (!this.canvas || !this.ctx || !rect || rect.width < 10 || rect.height < 10) return;
      if (!this.w || !this.h) this._resize();
      this.canvas.classList.add('active');

      const EL_PAL = {
        water: { core: '#e0f2fe', main: '#38bdf8', deep: '#0369a1', spark: '#bae6fd' },
        fire:  { core: '#fff7ed', main: '#fb923c', deep: '#dc2626', spark: '#fde047' },
        wood:  { core: '#ecfdf5', main: '#4ade80', deep: '#15803d', spark: '#bef264' },
        light: { core: '#fffbeb', main: '#facc15', deep: '#d97706', spark: '#fef08a' },
        dark:  { core: '#faf5ff', main: '#c084fc', deep: '#6b21a8', spark: '#f0abfc' }
      };
      const elKey = EL_PAL[element] ? element : 'dark';
      const pal = EL_PAL[elKey];

      const x0 = rect.left;
      const y0 = rect.top;
      const cw = rect.width;
      const ch = rect.height;
      const cx = x0 + cw * 0.5;
      const cy = y0 + ch * 0.5;

      // Sample TRUE opaque body silhouette & colors from the cutout PNG sprite
      const motes = [];
      let sampled = false;
      if (imgEl && imgEl.complete && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
        try {
          const sampleW = isBoss ? 44 : 36;
          const sampleH = Math.max(24, Math.round(sampleW * (ch / Math.max(1, cw))));
          const off = document.createElement('canvas');
          off.width = sampleW;
          off.height = sampleH;
          const octx = off.getContext('2d', { willReadFrequently: true });
          octx.clearRect(0, 0, sampleW, sampleH);
          // Match object-fit: contain; object-position: center bottom
          const iw = imgEl.naturalWidth;
          const ih = imgEl.naturalHeight;
          const scale = Math.min(sampleW / iw, sampleH / ih);
          const dw = iw * scale;
          const dh = ih * scale;
          const dx = (sampleW - dw) * 0.5;
          const dy = sampleH - dh;
          octx.drawImage(imgEl, dx, dy, dw, dh);
          const pixels = octx.getImageData(0, 0, sampleW, sampleH).data;
          const stride = isBoss ? 1 : 1;
          const maxMotes = isBoss ? 560 : 380;
          const candidates = [];
          for (let sy = 0; sy < sampleH; sy += stride) {
            for (let sx = 0; sx < sampleW; sx += stride) {
              const i = (sy * sampleW + sx) * 4;
              const a = pixels[i + 3];
              if (a < 55) continue;
              const r = pixels[i];
              const g = pixels[i + 1];
              const b = pixels[i + 2];
              candidates.push({ sx, sy, r, g, b });
            }
          }
          // Shuffle & cap to smooth high-density mote cloud
          for (let i = candidates.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = candidates[i]; candidates[i] = candidates[j]; candidates[j] = tmp;
          }
          const picked = candidates.slice(0, maxMotes);
          for (const p of picked) {
            const nx = (p.sx + (Math.random() - 0.5) * 0.85) / sampleW;
            const ny = (p.sy + (Math.random() - 0.5) * 0.85) / sampleH;
            // Start dissolving gently from edges & upper body, rippling through the rest
            const edgeFactor = Math.hypot(nx - 0.5, ny - 0.55);
            const delay = Math.min(0.42, Math.max(0, (1 - ny) * 0.16 + Math.random() * 0.22 - edgeFactor * 0.08));
            const windDir = (nx - 0.5) * 58 + (Math.random() - 0.35) * 48;
            motes.push({
              x: x0 + nx * cw,
              y: y0 + ny * ch,
              color: `rgb(${Math.min(255, p.r + 22)},${Math.min(255, p.g + 22)},${Math.min(255, p.b + 28)})`,
              isSpark: Math.random() < 0.24,
              vx: windDir,
              vy: -(34 + Math.random() * (isBoss ? 115 : 88)),
              swayAmp: 6 + Math.random() * 18,
              swayFreq: 2.2 + Math.random() * 3.8,
              phase: Math.random() * Math.PI * 2,
              size: (isBoss ? 1.1 : 0.95) + Math.random() * (isBoss ? 1.6 : 1.3),
              delay
            });
          }
          sampled = motes.length > 24;
        } catch (_e) {
          sampled = false;
        }
      }

      // Fallback mote cloud if image couldn't be pixel-sampled (e.g. CORS)
      if (!sampled) {
        const count = isBoss ? 240 : 160;
        for (let k = 0; k < count; k++) {
          const ang = Math.random() * Math.PI * 2;
          const rad = Math.pow(Math.random(), 0.72);
          const nx = 0.5 + Math.cos(ang) * rad * 0.36;
          const ny = 0.52 + Math.sin(ang) * rad * 0.42;
          motes.push({
            x: x0 + nx * cw,
            y: y0 + ny * ch,
            color: k % 3 === 0 ? pal.core : pal.spark,
            isSpark: k % 3 === 0,
            vx: (nx - 0.5) * 65 + (Math.random() - 0.5) * 38,
            vy: -(40 + Math.random() * 96),
            swayAmp: 7 + Math.random() * 16,
            swayFreq: 2.5 + Math.random() * 3.5,
            phase: Math.random() * Math.PI * 2,
            size: 0.95 + Math.random() * 1.45,
            delay: Math.random() * 0.28
          });
        }
      }

      // Add extra ultra-fine elemental fairy-dust sparks floating high up
      const extraSparks = isBoss ? 72 : 48;
      for (let k = 0; k < extraSparks; k++) {
        motes.push({
          x: cx + (Math.random() - 0.5) * cw * 0.68,
          y: cy + (Math.random() - 0.5) * ch * 0.74,
          color: k % 2 === 0 ? '#ffffff' : pal.spark,
          isSpark: true,
          vx: (Math.random() - 0.45) * 86,
          vy: -(62 + Math.random() * (isBoss ? 132 : 102)),
          swayAmp: 10 + Math.random() * 20,
          swayFreq: 2.0 + Math.random() * 3.2,
          phase: Math.random() * Math.PI * 2,
          size: 0.75 + Math.random() * 1.25,
          delay: Math.random() * 0.34
        });
      }

      this.activeStrikes.push({
        style: 'enemy_shatter',
        element: elKey,
        pal,
        isBoss,
        x0,
        y0,
        cw,
        ch,
        cx,
        cy,
        imgEl: (imgEl && imgEl.complete && imgEl.naturalWidth > 0) ? imgEl : null,
        motes,
        startTs: performance.now(),
        duration: isBoss ? 1480 : 1180
      });

      this._ensureStrikeLoop();
    }

    _drawEnemyCardShatter(st, t) {
      const ctx = this.ctx;
      const { x0, y0, cw, ch, cx, cy, pal, element, imgEl, motes, isBoss } = st;

      // Phase 1 (0.0 -> 0.24): Silhouette briefly shimmers & gently fades out into rising spirit motes
      if (imgEl && t < 0.26) {
        const ft = t / 0.26;
        const iw = imgEl.naturalWidth;
        const ih = imgEl.naturalHeight;
        const sc = Math.min(cw / iw, ch / ih);
        const dw = iw * sc;
        const dh = ih * sc;
        const dx = x0 + (cw - dw) * 0.5;
        const dy = y0 + (ch - dh);

        ctx.save();
        ctx.globalAlpha = Math.max(0, (1 - ft) * (1 - ft));
        ctx.filter = `brightness(${(1 + ft * 1.6).toFixed(2)}) blur(${(ft * 2.2).toFixed(2)}px)`;
        ctx.drawImage(imgEl, dx, dy, dw, dh);
        ctx.restore();
      }

      // Soft ethereal core light bloom at moment of dissolution (no glass ring or shards!)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (t < 0.36) {
        const bt = t / 0.36;
        const bloomAlpha = Math.sin(bt * Math.PI) * (isBoss ? 0.52 : 0.38);
        this._stampGlow(element, cx, cy, Math.max(cw, ch) * (0.34 + bt * 0.28), bloomAlpha);
        this._stampGlow('white', cx, cy, Math.max(cw, ch) * (0.14 + bt * 0.14), bloomAlpha * 0.8);
      }

      // Phase 2 (0.0 -> 1.0): Hundreds of ultra-fine color-sampled luminous dust motes drifting upward!
      const totalSec = st.duration / 1000;
      for (const m of motes) {
        const lt = (t - m.delay) / Math.max(0.28, 1 - m.delay);
        if (lt <= 0 || lt >= 1) continue;

        const curSec = lt * totalSec * (1 - m.delay);
        // Smooth ease-out drift upward with gentle sinusoidal breeze sway
        const breeze = Math.sin(curSec * m.swayFreq + m.phase) * m.swayAmp * lt;
        const px = m.x + m.vx * curSec * 0.65 + breeze;
        const py = m.y + m.vy * curSec * 0.82;
        const twinkle = 0.58 + 0.42 * Math.sin(curSec * 14 + m.phase);
        const fadeIn = Math.min(1, lt / 0.12);
        const fadeOut = lt > 0.42 ? Math.max(0, 1 - (lt - 0.42) / 0.58) : 1;
        const alpha = fadeIn * fadeOut * fadeOut * twinkle;
        if (alpha <= 0.015) continue;

        const r = Math.max(0.55, m.size * (1 - lt * 0.38));

        // Soft micro halo for sparkling soul motes
        if (m.isSpark) {
          ctx.globalAlpha = alpha * 0.5;
          ctx.fillStyle = pal.spark;
          ctx.beginPath();
          ctx.arc(px, py, r * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crisp ultra-fine glowing dust grain (real sampled character pixel color!)
        ctx.globalAlpha = alpha * 0.96;
        ctx.fillStyle = m.isSpark ? '#ffffff' : m.color;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawAttackStrike(st, t) {
      // Layer 1: Fine elemental particle trail gliding from hero -> target (tight & silky 60fps!)
      this._drawElementalTrailParticles(st, t);

      // Layer 2: Hero weapon / magic core strike silhouette
      switch (st.style) {
        case 'sword_swing':  this._drawSwordSwingStrike(st, t); break;
        case 'sword_qi':     this._drawSwordQiStrike(st, t); break;
        case 'laser_cannon': this._drawLaserCannonStrike(st, t); break;
        case 'laser_gun':    this._drawLaserGunStrike(st, t); break;
        case 'magic_bubble': this._drawMagicBubbleStrike(st, t); break;
        case 'pierce':       this._drawPierceStrike(st, t); break;
        case 'clock_gear':   this._drawClockGearStrike(st, t); break;
        case 'petal_arrow':  this._drawPetalArrowStrike(st, t); break;
        case 'flame':        this._drawFlameStrike(st, t); break;
        case 'claw':         this._drawClawStrike(st, t); break;
        case 'bite':         this._drawBiteStrike(st, t); break;
        default:             this._drawSwordSwingStrike(st, t);
      }

      // Layer 3: Bespoke per-element jewel-fine impact particle burst (compact, luminous, never bloated!)
      const impStart = (st.style === 'sword_swing' || st.style === 'claw' || st.style === 'bite') ? 0.20 : 0.30;
      if (t >= impStart) {
        const impT = Math.min(1, (t - impStart) / (1 - impStart));
        this._drawElementalImpactBurst(st, impT);
      }
    }

    _drawElementalTrailParticles(st, t) {
      if (!st.trailMotes || t > 0.85) return;
      const ctx = this.ctx;
      const { x0, y0, x1, y1, angle, element, pal } = st;
      const perpX = -Math.sin(angle);
      const perpY = Math.cos(angle);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const m of st.trailMotes) {
        const lt = (t - m.tOff * 0.45) / 0.48;
        if (lt <= 0 || lt >= 1) continue;
        const ease = 1 - Math.pow(1 - lt, 2);
        const fade = Math.sin(lt * Math.PI);
        const wave = Math.sin(lt * Math.PI * 3 + m.phase) * m.side * (1 - lt * 0.45);
        const px = x0 + (x1 - x0) * ease + perpX * wave + m.driftX * lt;
        const py = y0 + (y1 - y0) * ease + perpY * wave + m.driftY * lt;
        const sz = m.size * (0.45 + 0.55 * fade);

        this._stampGlow(element, px, py, sz * 2.5, fade * 0.82);

        if (element === 'wood' && sz > 2.2) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(lt * m.spin + m.phase);
          ctx.globalAlpha = fade * 0.9;
          ctx.fillStyle = pal.spark;
          ctx.beginPath();
          ctx.ellipse(0, 0, sz * 1.45, sz * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (element === 'light' && sz > 2.3) {
          ctx.globalAlpha = fade * 0.95;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(px, py - sz * 1.8);
          ctx.lineTo(px + sz * 0.55, py);
          ctx.lineTo(px, py + sz * 1.8);
          ctx.lineTo(px - sz * 0.55, py);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.globalAlpha = fade * 0.92;
          ctx.fillStyle = pal.core;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(0.8, sz * 0.52), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    _drawElementalImpactBurst(st, impT) {
      const ctx = this.ctx;
      const { x1, y1, element, pal, isCrit, elParticles } = st;
      if (!elParticles) return;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Compact signature elemental centerpiece (strictly tight radius ~24-52px!)
      const coreFade = Math.max(0, 1 - impT * 1.35);
      if (coreFade > 0.01) {
        this._stampGlow(element, x1, y1, (isCrit ? 40 : 32) * (0.55 + impT * 0.7), coreFade * 0.88);
        this._stampGlow('white', x1, y1, (isCrit ? 22 : 16) * (1 - impT * 0.4), coreFade * 0.92);
      }

      if (element === 'light') {
        // ✦ Light: Delicate rotating celestial rune ring + crisp precision cross-glint
        const rf = Math.max(0, 1 - impT);
        const rad = (isCrit ? 38 : 31) * (0.45 + Math.pow(impT, 0.55) * 0.78);
        ctx.save();
        ctx.translate(x1, y1);
        ctx.rotate(impT * 1.85);
        ctx.globalAlpha = rf * 0.85;
        ctx.strokeStyle = pal.spark;
        ctx.lineWidth = 1.6 * rf + 0.5;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const rIn = k % 2 === 0 ? rad - 6 : rad - 3.5;
          const rOut = k % 2 === 0 ? rad + 7 : rad + 3.5;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
          ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
          ctx.stroke();
        }
        ctx.restore();
      } else if (element === 'water') {
        // 💧 Water: Twin translucent liquid splash ripples
        [0, 0.14].forEach((d, idx) => {
          const rt = Math.max(0, (impT - d) / (1 - d));
          if (rt <= 0 || rt >= 1) return;
          const rf = Math.max(0, 1 - rt);
          ctx.globalAlpha = rf * 0.78;
          ctx.strokeStyle = idx === 0 ? '#ffffff' : pal.spark;
          ctx.lineWidth = (2.2 - idx * 0.6) * rf;
          ctx.beginPath();
          ctx.ellipse(x1, y1 + 4, (14 + rt * 40), (7 + rt * 20), 0, 0, Math.PI * 2);
          ctx.stroke();
        });
      } else if (element === 'dark') {
        // 🌙 Dark: Brief tight abyssal implosion pull -> sharp violet shatter ring
        const pull = impT < 0.25 ? 1 - impT / 0.25 : (impT - 0.25) / 0.75;
        const rad = impT < 0.25 ? 10 + pull * 34 : 12 + pull * 42;
        const df = impT < 0.25 ? impT / 0.25 : Math.max(0, 1 - pull);
        ctx.globalAlpha = df * 0.84;
        ctx.strokeStyle = impT < 0.25 ? '#e879f9' : pal.main;
        ctx.lineWidth = 2.0 * df + 0.5;
        ctx.beginPath();
        ctx.arc(x1, y1, rad, 0, Math.PI * 2);
        ctx.stroke();
      } else if (element === 'fire') {
        // 🔥 Fire: Crisp golden-orange ignition shock ring
        const rf = Math.max(0, 1 - impT);
        ctx.globalAlpha = rf * 0.8;
        ctx.strokeStyle = pal.spark;
        ctx.lineWidth = 2.2 * rf;
        ctx.beginPath();
        ctx.arc(x1, y1, 10 + Math.pow(impT, 0.6) * 44, 0, Math.PI * 2);
        ctx.stroke();
      } else if (element === 'wood') {
        // 🌿 Wood: Spiraling emerald wind-wisp ribbon
        const rf = Math.max(0, 1 - impT);
        ctx.save();
        ctx.translate(x1, y1);
        ctx.rotate(impT * 3.1);
        ctx.globalAlpha = rf * 0.75;
        ctx.strokeStyle = pal.spark;
        ctx.lineWidth = 1.8 * rf;
        ctx.beginPath();
        ctx.arc(0, 0, 14 + impT * 32, 0, Math.PI * 1.35);
        ctx.stroke();
        ctx.restore();
      }

      // 34~44 bespoke elemental micro-particles (zero shadowBlur -> silky 60fps!)
      for (const p of elParticles) {
        const pt = (impT - p.delay) / (1 - p.delay);
        if (pt <= 0 || pt >= 1) continue;
        const ease = 1 - Math.pow(1 - pt, 2.4);
        const fade = pt < 0.14 ? pt / 0.14 : Math.max(0, 1 - (pt - 0.14) / 0.86);
        let px = x1 + Math.cos(p.ang) * p.dist * ease;
        let py = y1 + Math.sin(p.ang) * p.dist * ease;

        // Element-authentic micro-physics!
        if (element === 'fire') {
          // Buoyant embers flickering gently upward!
          px += Math.sin(pt * Math.PI * 3 + p.phase) * p.wobble * 0.45;
          py -= pt * pt * 32;
        } else if (element === 'water') {
          // Realistic water droplet gravity arc!
          py += pt * pt * 44 - pt * 14;
        } else if (element === 'wood') {
          // Swirling breeze vortex + soft air-drag leaf flutter!
          const swirlA = p.ang + pt * 0.85;
          px = x1 + Math.cos(swirlA) * p.dist * ease + Math.sin(pt * 8 + p.phase) * 5;
          py = y1 + Math.sin(swirlA) * p.dist * ease - pt * 10;
        } else if (element === 'dark') {
          // Pull slightly inward first, then snap outward along curved crescent trajectory!
          const snap = pt < 0.18 ? (0.25 - pt) * 18 : p.dist * Math.pow((pt - 0.18) / 0.82, 0.65);
          px = x1 + Math.cos(p.ang + pt * 0.5) * snap;
          py = y1 + Math.sin(p.ang + pt * 0.5) * snap;
        }

        const twinkle = 0.65 + 0.35 * Math.sin(pt * Math.PI * 5 + p.phase);
        const sz = p.size * (0.45 + 0.55 * fade);

        if (p.kind === 1) {
          // Soft luminous dust mote
          this._stampGlow(element, px, py, sz * 2.4, fade * twinkle * 0.85);
        } else if (element === 'wood' && p.kind === 0) {
          // Miniature tumbling emerald/gold leaf-petal!
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(pt * p.spin + p.phase);
          ctx.globalAlpha = fade * 0.92;
          ctx.fillStyle = p.phase > 3.1 ? '#fde047' : pal.spark;
          ctx.beginPath();
          ctx.moveTo(-sz * 1.9, 0);
          ctx.quadraticCurveTo(0, -sz * 1.15, sz * 1.9, 0);
          ctx.quadraticCurveTo(0, sz * 1.15, -sz * 1.9, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (element === 'water' && p.kind === 0) {
          // Glossy teardrop water splash droplet!
          const velAng = Math.atan2(py - y1 + pt * 26, px - x1);
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(velAng);
          ctx.globalAlpha = fade * 0.92;
          ctx.fillStyle = '#e0f2fe';
          ctx.beginPath();
          ctx.ellipse(0, 0, sz * 1.65, sz * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (element === 'light' || p.kind === 2) {
          // Sparkling 4-point celestial micro-star glint!
          this._stampGlow(element, px, py, sz * 1.9, fade * twinkle * 0.72);
          ctx.globalAlpha = fade * twinkle;
          ctx.fillStyle = '#ffffff';
          const rLong = sz * 2.1;
          const rShort = sz * 0.45;
          ctx.beginPath();
          ctx.moveTo(px, py - rLong);
          ctx.lineTo(px + rShort, py - rShort);
          ctx.lineTo(px + rLong, py);
          ctx.lineTo(px + rShort, py + rShort);
          ctx.lineTo(px, py + rLong);
          ctx.lineTo(px - rShort, py + rShort);
          ctx.lineTo(px - rLong, py);
          ctx.lineTo(px - rShort, py - rShort);
          ctx.closePath();
          ctx.fill();
        } else if (element === 'dark' && p.kind === 0) {
          // Razor-fine obsidian / amethyst diamond shard!
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(p.ang + pt * p.spin);
          ctx.globalAlpha = fade * 0.94;
          ctx.fillStyle = p.phase > 3.1 ? '#f5d0fe' : pal.main;
          ctx.beginPath();
          ctx.moveTo(sz * 2.1, 0);
          ctx.lineTo(0, -sz * 0.7);
          ctx.lineTo(-sz * 1.5, 0);
          ctx.lineTo(0, sz * 0.7);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          // 🔥 Fire curling molten ember spark!
          this._stampGlow('fire', px, py, sz * 2.3, fade * twinkle * 0.9);
          ctx.globalAlpha = fade;
          ctx.fillStyle = '#fffbeb';
          ctx.beginPath();
          ctx.arc(px, py, Math.max(0.9, sz * 0.55), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }

    _drawImpactSparks(st, impT, cx, cy) {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (const sp of st.sparks) {
        const pt = (impT - (sp.delay || 0)) / (1 - (sp.delay || 0));
        if (pt <= 0 || pt >= 1) continue;
        const alpha = Math.max(0, 1 - pt);
        const dist = sp.spd * Math.pow(pt, 0.65);
        const sx = cx + Math.cos(sp.ang) * dist;
        const sy = cy + Math.sin(sp.ang) * dist;
        const tailLen = (sp.len || 12) * alpha;

        ctx.globalAlpha = alpha * 0.92;
        ctx.strokeStyle = sp.bright ? st.pal.core : st.pal.spark;
        ctx.lineWidth = Math.max(0.85, sp.size * (1 - pt * 0.55));
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - Math.cos(sp.ang) * tailLen, sy - Math.sin(sp.ang) * tailLen);
        ctx.stroke();

        // Crisp additive glow head (fast sprite stamp, zero shadowBlur!)
        this._stampGlow(st.element || 'white', sx, sy, sp.size * 2.1 * alpha, alpha * 0.75);
      }
      ctx.restore();
    }

    _drawSwordSilhouette(cx, cy, rotAngle, scale, pal, alpha) {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotAngle);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;

      // Soft additive blade halo (zero shadowBlur!)
      this._stampGlow('white', 34, 0, 32, alpha * 0.36);

      // Pommel & Hilt
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-58, -4, 24, 8);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(-60, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Ornate Crossguard
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-36, -19);
      ctx.lineTo(-27, -14);
      ctx.lineTo(-27, 14);
      ctx.lineTo(-36, 19);
      ctx.lineTo(-31, 0);
      ctx.closePath();
      ctx.fill();

      // Broad Metallic Katana / Knight Blade with glowing edge
      const bladeGrad = ctx.createLinearGradient(-30, -8, 102, 8);
      bladeGrad.addColorStop(0, '#cbd5e1');
      bladeGrad.addColorStop(0.5, '#ffffff');
      bladeGrad.addColorStop(1, pal.spark);
      ctx.fillStyle = bladeGrad;
      ctx.beginPath();
      ctx.moveTo(-30, -7.5);
      ctx.lineTo(74, -8.5);
      ctx.lineTo(104, 0);
      ctx.lineTo(72, 6.5);
      ctx.lineTo(-30, 6.5);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = pal.main;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-22, -1);
      ctx.lineTo(84, -1);
      ctx.stroke();

      ctx.restore();
    }

    // 1. 🗡 PHYSICAL SWORD / KATANA TRIPLE TAPERED RIBBON CLEAVE (刀劍揮舞連砍)
    _drawSwordSwingStrike(st, t) {
      const ctx = this.ctx;
      const { x1, y1, pal, isCrit, sig } = st;
      const flip = sig ? sig.flip : 1;
      const tilt = sig ? sig.angleTilt : 0;
      const sc = sig ? sig.scaleVar : 1;
      const strokes = (sig && sig.strokeCount === 3) ? 3 : 2;

      // Stroke 1: Tapered blazing diagonal crescent slash + afterimage ghost!
      if (t < 0.62) {
        const s1 = Math.min(1, t / 0.46);
        const fade1 = s1 < 0.16 ? s1 / 0.16 : Math.max(0, 1 - (s1 - 0.22) / 0.78);
        const startA = -2.35 + tilt;
        const curA = startA + Math.pow(s1, 0.72) * 2.65;
        const px = x1 - 44 * flip;
        const py = y1 + 32;
        this._drawTaperedSlashRibbon(px, py, 86 * sc, startA, curA, (isCrit ? 22 : 17), pal, fade1, flip);
        if (s1 > 0.16 && s1 < 0.78) {
          this._drawTaperedSlashRibbon(px + 8 * flip, py - 6, 74 * sc, Math.max(startA, curA - 1.5), curA - 0.18, 9, { deep: pal.main, main: pal.accent || pal.spark }, fade1 * 0.55, flip);
        }
        if (s1 < 0.82) {
          this._drawSwordSilhouette(px + Math.cos(curA) * 58 * flip, py + Math.sin(curA) * 58, curA * flip + 0.15, (isCrit ? 1.18 : 1.05) * sc, pal, Math.min(1, fade1 * 1.25));
        }
      }

      // Stroke 2: Fierce reverse cross-slash cut!
      if (t >= 0.20 && t < 0.88) {
        const s2 = Math.min(1, (t - 0.20) / 0.58);
        const fade2 = s2 < 0.15 ? s2 / 0.15 : Math.max(0, 1 - (s2 - 0.22) / 0.78);
        const endA = -0.68 - tilt;
        const curA = endA - Math.pow(s2, 0.7) * 2.55;
        const px2 = x1 + 46 * flip;
        const py2 = y1 + 28;
        this._drawTaperedSlashRibbon(px2, py2, 82 * sc, curA, endA, (isCrit ? 21 : 16), pal, fade2, -flip);
        if (s2 < 0.65) {
          this._drawSwordSilhouette(px2 + Math.cos(curA) * 56 * (-flip), py2 + Math.sin(curA) * 56, -curA * flip, (isCrit ? 1.12 : 1.0) * sc, pal, Math.min(1, fade2 * 1.2));
        }
      }

      // Stroke 3 (for 3-stroke heroes!): Horizontal execution bisect!
      if (strokes >= 3 && t >= 0.36) {
        const s3 = (t - 0.36) / 0.64;
        const f3 = s3 < 0.18 ? s3 / 0.18 : Math.max(0, 1 - (s3 - 0.18) / 0.82);
        const len = (isCrit ? 112 : 96) * Math.min(1, s3 * 3.4);
        this._drawGlowLine(x1 - len * flip, y1 - 8, x1 + len * flip, y1 + 10, (isCrit ? 13 : 9.5) * f3, pal, f3);
      }

      // Impact Crest & Cross Flare
      if (t >= 0.28) {
        const ct = (t - 0.28) / 0.72;
        this._drawArcaneCrest(x1, y1, (26 + ct * 38) * sc, sig ? sig.crestSides : 4, ct * 1.6 * flip, pal, (1 - ct) * 0.65);
        this._stampGlow(st.element, x1, y1, 46 * (1 - ct * 0.45), (1 - ct) * 0.78);
        this._drawFourPointStar(x1, y1, (54 + (isCrit ? 18 : 0)) * (1 - ct * 0.65), '#ffffff');
        this._drawImpactSparks(st, ct, x1, y1);
      }
    }

    // 2. ⚔ UNSHEATH & LAUNCH FLYING SWORD QI CRESCENT WAVE (拔劍揮出劍氣)
    _drawSwordQiStrike(st, t) {
      const ctx = this.ctx;
      const { x0, y0, x1, y1, pal, angle, isCrit, sig } = st;
      const sc = sig ? sig.scaleVar : 1;

      // Phase A: Dramatic Unsheath Blade Glint at Hero Card
      if (t < 0.36) {
        const ut = t / 0.36;
        const uFade = ut < 0.32 ? ut / 0.32 : Math.max(0, 1 - (ut - 0.32) / 0.68);
        this._drawSwordSilhouette(x0 - 26 + ut * 50, y0 + 14 - ut * 26, angle - 0.52 + ut * 0.88, 0.96, pal, uFade);
        this._stampGlow(st.element, x0 + 14, y0 - 12, 34 * Math.sin(ut * Math.PI), uFade * 0.9);
        this._drawFourPointStar(x0 + 14, y0 - 12, 52 * Math.sin(ut * Math.PI), '#ffffff');
      }

      // Phase B: 4-Layer Crescent Sword Qi Wave roaring Hero -> Enemy
      if (t >= 0.12) {
        const wt = Math.min(1, (t - 0.12) / 0.46);
        const ease = 1 - Math.pow(1 - wt, 2);
        const overshoot = Math.max(0, (t - 0.58) / 0.42);
        const qx = x0 + (x1 - x0) * ease + Math.cos(angle) * overshoot * 68;
        const qy = y0 + (y1 - y0) * ease + Math.sin(angle) * overshoot * 68;
        const qFade = t < 0.58 ? 1 : Math.max(0, 1 - overshoot);
        const waveScale = (0.58 + ease * 0.84) * (isCrit ? 1.2 : 1.0) * sc;

        ctx.save();
        ctx.translate(qx, qy);
        ctx.rotate(angle);
        ctx.globalCompositeOperation = 'lighter';

        [0, -14, -28, -42].forEach((backX, idx) => {
          const wR = (80 - idx * 14) * waveScale;
          const thick = (28 - idx * 5) * waveScale;
          ctx.fillStyle = idx === 0 ? '#ffffff' : idx === 1 ? pal.core : idx === 2 ? pal.main : pal.deep;
          ctx.globalAlpha = qFade * (1 - idx * 0.22);
          ctx.beginPath();
          ctx.moveTo(backX - thick * 0.45, -wR);
          ctx.quadraticCurveTo(backX + thick * 1.55, 0, backX - thick * 0.45, wR);
          ctx.quadraticCurveTo(backX + thick * 0.22, 0, backX - thick * 0.45, -wR);
          ctx.closePath();
          ctx.fill();
        });

        ctx.strokeStyle = pal.spark;
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = qFade * 0.78;
        [-42, -22, 0, 22, 42].forEach((ly) => {
          ctx.beginPath();
          ctx.moveTo(-22, ly * waveScale * 0.82);
          ctx.lineTo(-108 * waveScale, ly * waveScale * 0.82);
          ctx.stroke();
        });
        ctx.restore();
        this._stampGlow(st.element, qx, qy, 44 * waveScale, qFade * 0.52);
      }

      // Phase C: Bisect Cleave Scar + Expanding Ring on Enemy
      if (t >= 0.44) {
        const it = (t - 0.44) / 0.56;
        const iFade = Math.max(0, 1 - it);
        const half = (84 + it * 52) * sc;
        const perp = angle + Math.PI * 0.5 + (sig ? sig.angleTilt : 0);
        this._drawGlowLine(x1 - Math.cos(perp) * half, y1 - Math.sin(perp) * half, x1 + Math.cos(perp) * half, y1 + Math.sin(perp) * half, 12 * iFade, pal, iFade);
        this._drawArcaneCrest(x1, y1, 22 + it * 46, sig ? sig.crestSides : 4, it * 1.8, pal, iFade * 0.72);
        this._drawImpactSparks(st, it, x1, y1);
      }
    }

    // 3. ☄ HEAVY SCI-FI PLASMA LASER CANNON (重型星穹激光炮)
    _drawLaserCannonStrike(st, t) {
      const ctx = this.ctx;
      const { x0, y0, x1, y1, pal, angle, isCrit, sig } = st;
      const chargeT = Math.min(1, t / 0.22);
      const cannonFade = t < 0.78 ? 1 : Math.max(0, (1 - t) / 0.22);

      // Sleek Plasma Railgun Barrel
      ctx.save();
      ctx.translate(x0, y0);
      ctx.rotate(angle);
      ctx.globalAlpha = cannonFade;
      const recoil = t >= 0.2 && t < 0.46 ? -Math.sin(((t - 0.2) / 0.26) * Math.PI) * 16 : 0;
      ctx.translate(recoil, 0);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = pal.main;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-18, -15, 62, 30, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.spark;
      ctx.fillRect(-6, -9, 40, 3.8);
      ctx.fillRect(-6, 5.2, 40, 3.8);
      ctx.restore();
      this._stampGlow(st.element, x0 + Math.cos(angle) * 44, y0 + Math.sin(angle) * 44, 24 + chargeT * 20, cannonFade * 0.85);

      // Locking Reticle
      if (t < 0.74) {
        const retFade = t < 0.18 ? t / 0.18 : Math.max(0, 1 - (t - 0.18) / 0.56);
        this._drawArcaneCrest(x1, y1, 50 - Math.min(1, t * 3.2) * 14, sig ? sig.crestSides : 6, t * 4.4, pal, retFade * 0.9);
      }

      // Massive Pulsing Multi-Core Plasma Beam + Traveling Rings
      if (t >= 0.18) {
        const bt = (t - 0.18) / 0.82;
        const extend = Math.min(1, bt / 0.14);
        const fade = bt < 0.34 ? 1 : Math.max(0, 1 - (bt - 0.34) / 0.66);
        const mx = x0 + Math.cos(angle) * 44;
        const my = y0 + Math.sin(angle) * 44;
        const bx = mx + (x1 - mx) * extend;
        const by = my + (y1 - my) * extend;
        const beamW = (isCrit ? 28 : 22) * (0.28 + 0.72 * fade) * (0.9 + 0.16 * Math.sin(bt * 48));

        this._drawGlowLine(mx, my, bx, by, beamW, pal, fade);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let r = 0; r < 4; r++) {
          const rf = (bt * 2.4 + r * 0.25) % 1;
          const rx = mx + (x1 - mx) * rf;
          const ry = my + (y1 - my) * rf;
          ctx.save();
          ctx.translate(rx, ry);
          ctx.rotate(angle);
          ctx.globalAlpha = fade * 0.92;
          ctx.strokeStyle = r % 2 === 0 ? '#ffffff' : pal.spark;
          ctx.lineWidth = 2.4 * fade;
          ctx.beginPath();
          ctx.ellipse(0, 0, 7, beamW * 0.92, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        if (bt >= 0.12) {
          const impT = (bt - 0.12) / 0.88;
          this._stampGlow(st.element, x1, y1, 34 + impT * 52, Math.max(0, 1 - impT) * 0.92);
          this._stampGlow('white', x1, y1, 20 + impT * 24, Math.max(0, 1 - impT));
          this._drawImpactSparks(st, impT, x1, y1);
        }
      }
    }

    // 4. 🔫 RAPID-FIRE 5-ROUND LASER GUN (高速連發雷射槍)
    _drawLaserGunStrike(st, t) {
      const ctx = this.ctx;
      const { x0, y0, x1, y1, pal, angle, gunShots } = st;
      const shots = gunShots || [];

      const gunFade = t < 0.72 ? 1 : Math.max(0, (1 - t) / 0.28);
      const kick = Math.abs(Math.sin(t * Math.PI * 10)) * -7;
      ctx.save();
      ctx.translate(x0, y0);
      ctx.rotate(angle);
      ctx.translate(kick, 0);
      ctx.globalAlpha = gunFade;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = pal.spark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-8, -7, 38, 13, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.main;
      ctx.fillRect(0, -3, 26, 5);
      ctx.restore();

      shots.forEach((sh) => {
        const lt = (t - sh.delay) / 0.42;
        if (lt <= 0 || lt >= 1) return;
        const tx = x1 + sh.offX;
        const ty = y1 + sh.offY;
        const sa = Math.atan2(ty - y0, tx - x0);
        const mx = x0 + Math.cos(sa) * 32;
        const my = y0 + Math.sin(sa) * 32;

        if (lt < 0.26) {
          const mf = 1 - lt / 0.26;
          this._stampGlow(st.element, mx, my, 20 * mf, mf * 0.85);
          this._drawFourPointStar(mx, my, 26 * mf, '#ffffff');
        }
        if (lt < 0.56) {
          const bt = Math.min(1, lt / 0.52);
          const hx = mx + (tx - mx) * bt;
          const hy = my + (ty - my) * bt;
          const tf = Math.max(0, bt - 0.36);
          this._drawGlowLine(mx + (tx - mx) * tf, my + (ty - my) * tf, hx, hy, 8.5, pal, 1);
        }
        if (lt >= 0.42) {
          const ht = (lt - 0.42) / 0.58;
          const hf = Math.max(0, 1 - ht);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = hf;
          ctx.strokeStyle = pal.spark;
          ctx.lineWidth = 2.6 * hf;
          ctx.beginPath();
          ctx.arc(tx, ty, 6 + ht * 34, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          this._stampGlow(st.element, tx, ty, 24 * hf, hf * 0.85);
          this._drawFourPointStar(tx, ty, 30 * hf, '#ffffff');
        }
      });
    }

    // 5. 🫧 LIVELY IRIDESCENT MAGIC BUBBLE VOLLEY & POP (夢幻魔法泡泡)
    _drawMagicBubbleStrike(st, t) {
      const ctx = this.ctx;
      const { x0, y0, x1, y1, pal, bubbles } = st;
      (bubbles || []).forEach((b) => {
        const lt = (t - b.delay) / 0.54;
        if (lt <= 0 || lt >= 1) return;
        const tx = x1 + b.endOffX;
        const ty = y1 + b.endOffY;
        if (lt < 0.66) {
          const ft = lt / 0.66;
          const wobble = Math.sin(ft * Math.PI * 2.8) * b.sway * (1 - ft * 0.55);
          const bx = x0 + (tx - x0) * ft + wobble;
          const by = y0 + (ty - y0) * ft - Math.sin(ft * Math.PI) * 28;
          const squash = 1 + Math.sin(ft * Math.PI * 5.2) * 0.11;
          const r = b.radius * (0.48 + Math.min(1, ft * 2.5) * 0.62);

          this._stampGlow(st.element, bx, by, r * 1.9, 0.42);
          ctx.save();
          ctx.translate(bx, by);
          ctx.scale(squash, 2 - squash);
          const bg = ctx.createRadialGradient(-r * 0.28, -r * 0.28, r * 0.08, 0, 0, r);
          bg.addColorStop(0, 'rgba(255,255,255,0.88)');
          bg.addColorStop(0.38, b.hueShift === 0 ? 'rgba(186,230,253,0.34)' : b.hueShift === 1 ? 'rgba(249,168,212,0.38)' : 'rgba(167,243,208,0.36)');
          bg.addColorStop(0.84, pal.main + '99');
          bg.addColorStop(1, '#ffffff');
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = b.hueShift === 1 ? '#f9a8d4' : pal.spark;
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.ellipse(-r * 0.34, -r * 0.34, r * 0.3, r * 0.14, -0.7, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else {
          const pt = (lt - 0.66) / 0.34;
          const pFade = Math.max(0, 1 - pt);
          const popR = b.radius * (1.1 + pt * 2.1);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = pFade;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.4 * pFade;
          ctx.beginPath(); ctx.arc(tx, ty, popR, 0, Math.PI * 2); ctx.stroke();
          for (let d = 0; d < 8; d++) {
            const da = (d / 8) * Math.PI * 2 + b.radius;
            const dd = popR * 1.18;
            ctx.fillStyle = d % 2 === 0 ? '#ffffff' : pal.spark;
            ctx.beginPath();
            ctx.arc(tx + Math.cos(da) * dd, ty + Math.sin(da) * dd, 3.0 * pFade, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      });
    }

    // 6. 🔱 WINGED LIGHTNING SPEAR THRUST & FORKED ARC (雷霆戰槍突刺)
    _drawPierceStrike(st, t) {
      const ctx = this.ctx;
      const { x0, y0, x1, y1, pal, angle, isCrit, sig } = st;
      const travelT = Math.min(1, t / 0.34);
      const ease = 1 - Math.pow(1 - travelT, 2);
      const tipX = x0 + (x1 - x0) * ease + Math.cos(angle) * Math.max(0, t - 0.34) * 72;
      const tipY = y0 + (y1 - y0) * ease + Math.sin(angle) * Math.max(0, t - 0.34) * 72;
      const fade = t < 0.42 ? 1 : Math.max(0, 1 - (t - 0.42) / 0.58);
      const lanceLen = (isCrit ? 196 : 168) * (sig ? sig.scaleVar : 1);

      this._drawGlowLine(tipX - Math.cos(angle) * lanceLen, tipY - Math.sin(angle) * lanceLen, tipX, tipY, 9, pal, fade);
      if (t < 0.72) {
        this._drawLightningArc(x0, y0, tipX, tipY, 22, pal, fade * 0.9, t * 24 + (sig ? sig.hash % 13 : 1));
      }

      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(angle);
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-18, -22); ctx.lineTo(-6, 0); ctx.lineTo(-18, 22); ctx.lineTo(-30, 0); ctx.closePath(); ctx.fill();
      const g = ctx.createLinearGradient(-16, 0, 38, 0);
      g.addColorStop(0, pal.main); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, pal.core);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(38, 0); ctx.lineTo(-14, -13); ctx.lineTo(-6, 0); ctx.lineTo(-14, 13); ctx.closePath(); ctx.fill();
      ctx.restore();

      if (t >= 0.28) {
        const impT = (t - 0.28) / 0.72;
        for (let r = 0; r < 4; r++) {
          const rt = Math.max(0, impT - r * 0.08);
          if (rt <= 0) continue;
          ctx.save();
          ctx.translate(x1, y1);
          ctx.rotate(angle);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = Math.max(0, 1 - rt);
          ctx.strokeStyle = r === 0 ? '#ffffff' : pal.main;
          ctx.lineWidth = (4.2 - r * 0.8) * (1 - rt) + 0.8;
          ctx.beginPath();
          ctx.ellipse(r * 16 - 10, 0, 10 + rt * 18, 22 + rt * 68, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        this._stampGlow(st.element, x1, y1, 48 * (1 - impT * 0.45), (1 - impT) * 0.9);
        this._drawFourPointStar(x1, y1, (54 + (isCrit ? 18 : 0)) * (1 - impT * 0.65), '#ffffff');
        this._drawImpactSparks(st, impT, x1, y1);
      }
    }

    // 7. ⚙ ARCANE CLOCKWORK GEARS & STARLIGHT SIGIL (時空齒輪星彈)
    _drawClockGearStrike(st, t) {
      const ctx = this.ctx;
      const { x0, y0, x1, y1, pal, isCrit, sig } = st;
      const drawGear = (gx, gy, outerR, teeth, rot, color, alpha) => {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(rot);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.6;
        const innerR = outerR * 0.78;
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const a = (i / (teeth * 2)) * Math.PI * 2;
          const r = i % 2 === 0 ? outerR : innerR;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, outerR * 0.44, 0, Math.PI * 2); ctx.stroke();
        for (let s = 0; s < 4; s++) {
          const a = (s / 4) * Math.PI * 2;
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * outerR * 0.16, Math.sin(a) * outerR * 0.16); ctx.lineTo(Math.cos(a) * outerR * 0.74, Math.sin(a) * outerR * 0.74); ctx.stroke();
        }
        ctx.restore();
      };

      if (t < 0.56) {
        const ft = Math.min(1, t / 0.50);
        [-62, 0, 62].forEach((curve, idx) => {
          const lt = Math.max(0, Math.min(1, (ft - idx * 0.06) / 0.88));
          if (lt <= 0) return;
          const mx = (x0 + x1) * 0.5 + curve * (sig ? sig.flip : 1);
          const my = (y0 + y1) * 0.5 - 22;
          const inv = 1 - lt;
          const px = inv * inv * x0 + 2 * inv * lt * mx + lt * lt * x1;
          const py = inv * inv * y0 + 2 * inv * lt * my + lt * lt * y1;
          drawGear(px, py, 16 + idx * 2, 8, lt * 9 * (idx % 2 === 0 ? 1 : -1), idx === 1 ? '#ffffff' : pal.spark, 0.95);
        });
      }

      if (t >= 0.14) {
        const ct = (t - 0.14) / 0.86;
        const fade = ct < 0.2 ? ct / 0.2 : Math.max(0, 1 - (ct - 0.26) / 0.74);
        const rad = (isCrit ? 74 : 62) * (0.45 + 0.55 * Math.min(1, ct * 2.5));
        this._drawArcaneCrest(x1, y1, rad * 1.08, sig ? sig.crestSides : 6, -ct * 1.8, pal, fade * 0.75);
        drawGear(x1, y1, rad, 12, ct * 2.6, pal.main, fade);
        drawGear(x1 + rad * 0.48, y1 - rad * 0.36, rad * 0.44, 8, -ct * 4.4, pal.spark, fade * 0.88);
        ctx.save();
        ctx.translate(x1, y1);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = fade;
        ctx.strokeStyle = '#ffffff';
        ctx.lineCap = 'round';
        ctx.lineWidth = 3.2;
        const hAng = -Math.PI * 0.5 + (1 - Math.min(1, ct * 2.2)) * 1.4;
        const mAng = -Math.PI * 0.5 - (1 - Math.min(1, ct * 2.2)) * 2.8;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hAng) * rad * 0.54, Math.sin(hAng) * rad * 0.54); ctx.stroke();
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(mAng) * rad * 0.76, Math.sin(mAng) * rad * 0.76); ctx.stroke();
        ctx.restore();
        if (ct >= 0.30) {
          const bt = (ct - 0.30) / 0.70;
          this._stampGlow(st.element, x1, y1, 48 * (1 - bt * 0.4), (1 - bt) * 0.85);
          this._drawFourPointStar(x1, y1, (60 + (isCrit ? 18 : 0)) * (1 - bt * 0.6), '#ffffff');
          this._drawImpactSparks(st, bt, x1, y1);
        }
      }
    }

    // 8. 🌸 ELVEN SPIRIT BOW & 20 FLUTTERING PETAL ARROWS (飛花靈箭連射)
    _drawPetalArrowStrike(st, t) {
      const ctx = this.ctx;
      const { x0, y0, x1, y1, pal, angle, petals } = st;

      if (t < 0.42) {
        const bf = t < 0.18 ? t / 0.18 : Math.max(0, 1 - (t - 0.18) / 0.24);
        ctx.save();
        ctx.translate(x0, y0);
        ctx.rotate(angle);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = bf;
        ctx.strokeStyle = pal.spark;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(-8, 0, 36, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(-16 * (1 - t * 2), 0); ctx.lineTo(0, 34); ctx.stroke();
        ctx.restore();
      }

      [-28, 0, 28].forEach((off, idx) => {
        const lt = (t - idx * 0.075) / 0.52;
        if (lt <= 0 || lt >= 1) return;
        const tx = x1 + off;
        const ty = y1 + (idx === 1 ? -8 : 8);
        const aAng = Math.atan2(ty - y0, tx - x0);
        const ft = Math.min(1, lt / 0.54);
        const ax = x0 + (tx - x0) * ft;
        const ay = y0 + (ty - y0) * ft;
        const aFade = lt < 0.54 ? 1 : Math.max(0, 1 - (lt - 0.54) / 0.46);
        this._drawGlowLine(ax - Math.cos(aAng) * 58, ay - Math.sin(aAng) * 58, ax + Math.cos(aAng) * 14, ay + Math.sin(aAng) * 14, 5.2, pal, aFade);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(aAng);
        ctx.globalAlpha = aFade;
        ctx.fillStyle = pal.spark;
        ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(4, -8); ctx.lineTo(8, 0); ctx.lineTo(4, 8); ctx.closePath(); ctx.fill();
        ctx.restore();
        if (lt >= 0.46) {
          const ht = (lt - 0.46) / 0.54;
          this._stampGlow(st.element, tx, ty, 28 * (1 - ht * 0.5), (1 - ht) * 0.8);
          this._drawFourPointStar(tx, ty, 36 * (1 - ht), '#ffffff');
        }
      });

      if (petals) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        petals.forEach((p) => {
          const pt = (t - p.delay) / 0.82;
          if (pt <= 0 || pt >= 1) return;
          const mx = (x0 + x1) * 0.5 + p.curve;
          const my = (y0 + y1) * 0.5 - 26;
          const inv = 1 - pt;
          const px = inv * inv * x0 + 2 * inv * pt * mx + pt * pt * (x1 + p.curve * 0.58);
          const py = inv * inv * y0 + 2 * inv * pt * my + pt * pt * (y1 - 12);
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(pt * p.spin);
          ctx.globalAlpha = Math.sin(pt * Math.PI) * 0.94;
          ctx.fillStyle = p.pink ? '#fbcfe8' : pal.spark;
          ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.46, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
        ctx.restore();
      }
      if (t >= 0.36) {
        this._drawImpactSparks(st, (t - 0.36) / 0.64, x1, y1);
      }
    }

    // 9. 🔥 TWIN SPIRALING FLAME METEORS & SUPERNOVA DETONATION (烈焰隕石爆擊)
    _drawFlameStrike(st, t) {
      const ctx = this.ctx;
      const { x0, y0, x1, y1, pal, isCrit, sig } = st;

      if (t < 0.46) {
        const ft = t / 0.44;
        [-1, 1].forEach((side) => {
          const s = side * (sig ? sig.flip : 1);
          const arcOff = Math.sin(ft * Math.PI) * 38 * s;
          const fx = x0 + (x1 - x0) * ft + arcOff;
          const fy = y0 + (y1 - y0) * ft - Math.sin(ft * Math.PI) * 26;
          const tf = Math.max(0, ft - 0.45);
          const tx = x0 + (x1 - x0) * tf + Math.sin(tf * Math.PI) * 38 * s;
          const ty = y0 + (y1 - y0) * tf - Math.sin(tf * Math.PI) * 26;
          this._drawGlowLine(tx, ty, fx, fy, side === 1 ? 14 : 10, pal, 0.95);
          this._stampGlow(st.element, fx, fy, side === 1 ? 30 : 24, 0.96);
          this._stampGlow('white', fx, fy, 11, 0.92);
        });
      }

      if (t >= 0.32) {
        const exT = (t - 0.32) / 0.68;
        const fade = Math.max(0, 1 - exT);
        const maxR = (isCrit ? 76 : 60) * Math.pow(exT, 0.5);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = fade * 0.92;
        const eg = ctx.createRadialGradient(x1, y1, 3, x1, y1, Math.max(8, maxR));
        eg.addColorStop(0, '#fffbeb');
        eg.addColorStop(0.32, '#fde047');
        eg.addColorStop(0.65, pal.main);
        eg.addColorStop(0.9, pal.deep);
        eg.addColorStop(1, 'transparent');
        ctx.fillStyle = eg;
        ctx.beginPath(); ctx.arc(x1, y1, Math.max(8, maxR), 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3.2 * fade;
        ctx.beginPath(); ctx.arc(x1, y1, 12 + exT * 58, 0, Math.PI * 2); ctx.stroke();

        // Swirling ember vortex tongues
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * Math.PI * 2 + exT * 2.8;
          const r = 14 + exT * 52;
          const ex = x1 + Math.cos(a) * r;
          const ey = y1 + Math.sin(a) * r - exT * 30;
          this._stampGlow('fire', ex, ey, 10 * fade, fade * 0.92);
          ctx.fillStyle = k % 2 === 0 ? '#fffbeb' : '#fde047';
          ctx.beginPath(); ctx.arc(ex, ey, Math.max(0.8, 3.0 * fade), 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        this._drawImpactSparks(st, exT, x1, y1);
      }
    }

    // 10. 🐉 STAGGERED 5-CLAW SAVAGE DRAGON RIP (魔龍巨爪撕裂)
    _drawClawStrike(st, t) {
      const ctx = this.ctx;
      const { x1, y1, pal, isCrit, sig } = st;
      const flip = sig ? sig.flip : 1;
      const baseAngle = -0.58 * flip + (sig ? sig.angleTilt : 0);

      // 5 sequential curved razor claw-marks tearing across the enemy!
      const offsets = [-40, -20, 0, 20, 40];
      offsets.forEach((offY, idx) => {
        const lt = (t - idx * 0.045) / 0.72;
        if (lt <= 0 || lt >= 1) return;
        const fade = lt < 0.16 ? lt / 0.16 : Math.max(0, 1 - (lt - 0.18) / 0.82);
        const reach = Math.min(1, lt * 3.8);
        const halfL = ((idx === 2 ? 108 : (idx === 1 || idx === 3 ? 96 : 78)) * (isCrit ? 1.15 : 1.0)) * reach;

        ctx.save();
        ctx.translate(x1, y1);
        ctx.rotate(baseAngle);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = fade;

        // Outer elemental tear glow
        ctx.fillStyle = pal.deep;
        ctx.beginPath();
        ctx.moveTo(-halfL, offY);
        ctx.quadraticCurveTo(0, offY - 19, halfL, offY + 6);
        ctx.quadraticCurveTo(0, offY + 7, -halfL, offY);
        ctx.closePath();
        ctx.fill();

        // Mid claw energy blade
        ctx.fillStyle = pal.main;
        ctx.beginPath();
        ctx.moveTo(-halfL * 0.94, offY);
        ctx.quadraticCurveTo(0, offY - 13, halfL * 0.96, offY + 4);
        ctx.quadraticCurveTo(0, offY + 3, -halfL * 0.94, offY);
        ctx.closePath();
        ctx.fill();

        // White razor edge core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-halfL * 0.84, offY);
        ctx.quadraticCurveTo(0, offY - 6, halfL * 0.86, offY + 2);
        ctx.quadraticCurveTo(0, offY - 1, -halfL * 0.84, offY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      if (t >= 0.14) {
        const it = (t - 0.14) / 0.86;
        this._stampGlow(st.element, x1, y1, 52 * (1 - it * 0.45), (1 - it) * 0.82);
        this._drawImpactSparks(st, it, x1, y1);
      }
    }

    // 11. 🐺 NEW! SAVAGE FANG JAW BITE CRUNCH (狂獸獠牙撕咬)
    _drawBiteStrike(st, t) {
      const ctx = this.ctx;
      const { x1, y1, pal, isCrit, sig, biteDrops } = st;
      const sc = (isCrit ? 1.18 : 1.0) * (sig ? sig.scaleVar : 1);
      const tilt = (sig ? sig.angleTilt : 0) * 1.6;
      // Phase: Open wide (0->0.26) -> SNAP violently shut (0.26->0.44) -> Hold & dissipate (0.44->1.0)
      const openFrac = t < 0.24 ? Math.sin((t / 0.24) * Math.PI * 0.5)
        : t < 0.40 ? 1 - Math.pow((t - 0.24) / 0.16, 2.2)
        : 0.04;
      const gap = 58 * openFrac * sc;
      const fade = t < 0.22 ? t / 0.22 : Math.max(0, 1 - (t - 0.42) / 0.58);

      const drawJaw = (dir) => {
        ctx.save();
        ctx.translate(x1, y1);
        ctx.rotate(tilt);
        ctx.scale(sc, sc * dir);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = fade;

        // Luminous jaw aura arch
        ctx.strokeStyle = pal.main;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(0, -gap - 24, 58, 0.28 * Math.PI, 0.72 * Math.PI);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();

        // 5 curved razor saber-tooth fangs!
        const xs = [-42, -21, 0, 21, 42];
        const hs = [22, 42, 18, 42, 22];
        xs.forEach((fx, i) => {
          const fh = hs[i];
          const w = (i === 1 || i === 3) ? 10 : 7.5;
          const curve = (fx >= 0 ? -1 : 1) * 4;
          const baseY = -gap - 8;
          // Elemental fang aura
          ctx.fillStyle = pal.main;
          ctx.beginPath();
          ctx.moveTo(fx - w * 1.25, baseY);
          ctx.quadraticCurveTo(fx + curve, baseY + fh * 0.6, fx + curve * 0.7, baseY + fh * 1.15);
          ctx.quadraticCurveTo(fx + w * 0.4, baseY + fh * 0.55, fx + w * 1.25, baseY);
          ctx.closePath();
          ctx.fill();
          // Bone-white sharp inner fang
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(fx - w * 0.7, baseY);
          ctx.quadraticCurveTo(fx + curve, baseY + fh * 0.55, fx + curve * 0.65, baseY + fh);
          ctx.quadraticCurveTo(fx + w * 0.25, baseY + fh * 0.5, fx + w * 0.7, baseY);
          ctx.closePath();
          ctx.fill();
        });
        ctx.restore();
      };

      drawJaw(1);  // Upper jaw biting down
      drawJaw(-1); // Lower jaw biting up

      // Snap impact shockwave + elemental spray droplets!
      if (t >= 0.36) {
        const ct = (t - 0.36) / 0.64;
        const cf = Math.max(0, 1 - ct);
        this._stampGlow(st.element, x1, y1, 56 * (0.6 + ct * 0.6), cf * 0.92);
        this._stampGlow('white', x1, y1, 28 * cf, cf * 0.95);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = cf;
        ctx.strokeStyle = pal.spark;
        ctx.lineWidth = 4 * cf;
        ctx.beginPath();
        ctx.ellipse(x1, y1, 18 + ct * 72, 10 + ct * 38, tilt, 0, Math.PI * 2);
        ctx.stroke();

        // Spraying energy/fang impact droplets!
        (biteDrops || []).forEach((d) => {
          const dist = d.spd * Math.pow(ct, 0.7);
          const dx = x1 + Math.cos(d.ang) * dist;
          const dy = y1 + Math.sin(d.ang) * dist + ct * ct * 28;
          ctx.fillStyle = Math.random() > 0.4 ? pal.spark : '#ffffff';
          ctx.beginPath();
          ctx.arc(dx, dy, Math.max(0.8, d.size * cf), 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
        this._drawImpactSparks(st, ct, x1, y1);
      }
    }

    /* =========================================================================
       7. BOSS DEVASTATING PARTY-WIDE ATTACK VFX (CLAW / SLASH / BEAM / QUAKE / NOVA)
       ========================================================================= */
    playBossPartyStrike(opts) {
      if (!this.canvas || !this.ctx) return;
      this._resize();
      this.canvas.classList.add('active');

      const {
        style = 'claw',
        element = 'dark',
        x0 = this.w * 0.5,
        y0 = this.h * 0.2,
        partyRect = { left: this.w * 0.2, right: this.w * 0.8, top: this.h * 0.42, bottom: this.h * 0.56, width: this.w * 0.6, height: this.h * 0.14 },
        isBoss = true
      } = opts || {};

      const palMap = {
        fire:  { main: '#f97316', core: '#fef08a', spark: '#ef4444', dark: '#7f1d1d' },
        water: { main: '#38bdf8', core: '#e0f2fe', spark: '#0ea5e9', dark: '#0c4a6e' },
        wood:  { main: '#4ade80', core: '#dcfce7', spark: '#10b981', dark: '#064e3b' },
        light: { main: '#facc15', core: '#ffffff', spark: '#fde047', dark: '#78350f' },
        dark:  { main: '#c084fc', core: '#f3e8ff', spark: '#e879f9', dark: '#3b0764' }
      };
      const pal = palMap[element] || palMap.dark;
      const cx = (partyRect.left + partyRect.right) * 0.5;
      const cy = (partyRect.top + partyRect.bottom) * 0.5;

      const sparks = [];
      const sparkCount = isBoss ? 48 : 20;
      for (let i = 0; i < sparkCount; i++) {
        sparks.push({
          x: partyRect.left + Math.random() * partyRect.width,
          y: cy + (Math.random() - 0.5) * partyRect.height * 0.7,
          ang: -Math.PI * 0.92 + Math.random() * Math.PI * 0.84,
          spd: 60 + Math.random() * 190,
          size: 2.5 + Math.random() * 5.5
        });
      }

      // Pre-generate jagged seismic cracks for 'quake' style
      const cracks = [];
      if (style === 'quake') {
        const crackCount = isBoss ? 7 : 4;
        for (let i = 0; i < crackCount; i++) {
          const sx = partyRect.left + (partyRect.width / (crackCount + 1)) * (i + 1);
          const pts = [{ x: sx, y: partyRect.top - 12 }];
          let curX = sx;
          let curY = partyRect.top - 12;
          for (let seg = 0; seg < 6; seg++) {
            curX += (Math.random() - 0.5) * 46;
            curY += 24 + Math.random() * 28;
            pts.push({ x: curX, y: curY });
          }
          cracks.push(pts);
        }
      }

      const strikeObj = {
        style: `boss_${style}`,
        pal,
        x0,
        y0,
        x1: cx,
        y1: cy,
        partyRect,
        isBoss,
        sparks,
        cracks,
        startTs: performance.now(),
        duration: isBoss ? 680 : 420
      };
      this.activeStrikes.push(strikeObj);

      if (!this.strikeRafId) {
        const loop = (now) => {
          if (!this.rafId) this.ctx.clearRect(0, 0, this.w, this.h);
          for (let i = this.activeStrikes.length - 1; i >= 0; i--) {
            const st = this.activeStrikes[i];
            const t = (now - st.startTs) / st.duration;
            if (t >= 1) {
              this.activeStrikes.splice(i, 1);
              continue;
            }
            if (st.style.startsWith('boss_')) {
              this._drawBossPartyStrike(st, t);
            } else {
              this._drawAttackStrike(st, t);
            }
          }
          if (this.activeStrikes.length > 0) {
            this.strikeRafId = requestAnimationFrame(loop);
          } else {
            this.strikeRafId = null;
            if (!this.rafId) {
              this.ctx.clearRect(0, 0, this.w, this.h);
              this.canvas.classList.remove('active');
            }
          }
        };
        this.strikeRafId = requestAnimationFrame(loop);
      }
    }

    _drawBossPartyStrike(st, t) {
      const ctx = this.ctx;
      const { style, pal, x0, y0, x1, y1, partyRect, isBoss, sparks, cracks } = st;
      const fade = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8);
      const spanW = partyRect.width;

      if (style === 'boss_claw') {
        // Colossal triple-claw slash tearing diagonally across ALL 6 hero cards!
        const reach = Math.min(1, t * 2.8);
        ctx.save();
        ctx.translate(x1, y1);
        ctx.rotate(-0.34);
        const offsets = isBoss ? [-44, 0, 44] : [-20, 20];
        offsets.forEach((oy, idx) => {
          const halfLen = (spanW * 0.56) * reach * (idx === 1 ? 1.12 : 0.94);
          // Soft outer bloom layer (zero shadowBlur!)
          ctx.globalAlpha = fade * 0.30;
          ctx.fillStyle = pal.spark;
          ctx.beginPath();
          ctx.moveTo(-halfLen * 1.05, oy - 12);
          ctx.quadraticCurveTo(0, oy - 32, halfLen * 1.05, oy + 14);
          ctx.quadraticCurveTo(0, oy + 16, -halfLen * 1.05, oy - 12);
          ctx.closePath();
          ctx.fill();

          ctx.globalAlpha = fade;
          ctx.fillStyle = pal.main;
          ctx.beginPath();
          ctx.moveTo(-halfLen, oy - 6);
          ctx.quadraticCurveTo(0, oy - 22, halfLen, oy + 8);
          ctx.quadraticCurveTo(0, oy + 8, -halfLen, oy - 6);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = pal.core;
          ctx.beginPath();
          ctx.moveTo(-halfLen * 0.85, oy - 3);
          ctx.quadraticCurveTo(0, oy - 12, halfLen * 0.85, oy + 4);
          ctx.quadraticCurveTo(0, oy + 2, -halfLen * 0.85, oy - 3);
          ctx.closePath();
          ctx.fill();
        });
        ctx.restore();
      } else if (style === 'boss_slash') {
        // Sweeping colossal guillotine crescent blade wave cleaving horizontally across party!
        ctx.save();
        ctx.lineCap = 'round';
        [-18, 18].forEach((dy, idx) => {
          const lt = Math.max(0, Math.min(1, (t - idx * 0.1) * 2.5));
          if (lt <= 0) return;
          const xStart = partyRect.left - 36;
          const xEnd = xStart + (spanW + 72) * lt;
          ctx.beginPath();
          ctx.moveTo(xStart, y1 + dy - 16);
          ctx.quadraticCurveTo(x1, y1 + dy + 28, xEnd, y1 + dy - 12);

          ctx.globalAlpha = fade * 0.30;
          ctx.strokeStyle = pal.main;
          ctx.lineWidth = (isBoss ? 36 : 20) * (1 - t * 0.55);
          ctx.stroke();

          ctx.globalAlpha = fade;
          ctx.strokeStyle = idx === 0 ? pal.main : pal.spark;
          ctx.lineWidth = (isBoss ? 18 : 10) * (1 - t * 0.55);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = (isBoss ? 6 : 3.5) * (1 - t * 0.55);
          ctx.stroke();
        });
        ctx.restore();
      } else if (style === 'boss_beam') {
        // Blinding Boss Destruction Beam firing down from Boss into the 6-Hero Row!
        const beamGrow = Math.min(1, t * 3.4);
        const beamW = (isBoss ? 86 : 42) * (t < 0.3 ? (t / 0.3) : Math.max(0.15, 1 - (t - 0.3) / 0.7));
        const curY = y0 + (y1 - y0) * beamGrow;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, curY);
        // Wide translucent outer halo (zero shadowBlur!)
        ctx.globalAlpha = fade * 0.28;
        ctx.strokeStyle = pal.main;
        ctx.lineWidth = beamW * 1.55;
        ctx.stroke();
        // Main beam
        ctx.globalAlpha = fade;
        ctx.strokeStyle = pal.main;
        ctx.lineWidth = beamW;
        ctx.stroke();
        // White-hot inner core
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = beamW * 0.42;
        ctx.stroke();

        // Blazing impact flare across hero row
        if (beamGrow >= 0.85) {
          const flareR = (isBoss ? 170 : 90) * (0.5 + 0.7 * t);
          const rg = ctx.createRadialGradient(x1, y1, 8, x1, y1, flareR);
          rg.addColorStop(0, '#ffffff');
          rg.addColorStop(0.35, pal.core);
          rg.addColorStop(0.7, pal.main);
          rg.addColorStop(1, 'transparent');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.ellipse(x1, y1, flareR * 1.45, flareR * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (style === 'boss_quake') {
        // Violent Seismic Earthquake Fissures & Shockwave erupting across hero line & board top!
        const crackProg = Math.min(1, t * 2.6);
        ctx.save();
        // Expanding seismic tremor shockwaves (double-pass bloom, zero shadowBlur!)
        [0, 0.14].forEach((d) => {
          if (t < d) return;
          const lt = (t - d) / (1 - d);
          ctx.beginPath();
          ctx.ellipse(x1, y1 + 14, (spanW * 0.55) * lt + 24, 58 * lt + 12, 0, 0, Math.PI * 2);
          ctx.globalAlpha = fade * 0.28;
          ctx.strokeStyle = pal.main;
          ctx.lineWidth = (isBoss ? 15 : 9) * (1 - lt * 0.7);
          ctx.stroke();
          ctx.globalAlpha = fade;
          ctx.strokeStyle = d === 0 ? pal.main : pal.core;
          ctx.lineWidth = (isBoss ? 7 : 4) * (1 - lt * 0.7);
          ctx.stroke();
        });
        // Jagged glowing magma/energy earth cracks
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const pts of cracks) {
          const maxIdx = Math.max(1, Math.floor(pts.length * crackProg));
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let k = 1; k < maxIdx; k++) ctx.lineTo(pts[k].x, pts[k].y);
          ctx.globalAlpha = fade * 0.3;
          ctx.strokeStyle = pal.spark;
          ctx.lineWidth = isBoss ? 14 : 9;
          ctx.stroke();
          ctx.globalAlpha = fade;
          ctx.strokeStyle = pal.main;
          ctx.lineWidth = isBoss ? 6.5 : 4;
          ctx.stroke();
          ctx.strokeStyle = '#fffbeb';
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
        ctx.restore();
      } else {
        // 'boss_nova': Cataclysmic Descending Shockwave Nova Burst!
        const r = (spanW * 0.56) * Math.pow(t, 0.65);
        ctx.save();
        ctx.globalAlpha = fade;
        const rg = ctx.createRadialGradient(x1, y1, 8, x1, y1, Math.max(20, r));
        rg.addColorStop(0, '#ffffff');
        rg.addColorStop(0.35, pal.core);
        rg.addColorStop(0.7, pal.main);
        rg.addColorStop(1, 'transparent');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(x1, y1, Math.max(20, r), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pal.core;
        ctx.lineWidth = 5 * (1 - t * 0.6);
        ctx.stroke();
        ctx.restore();
      }

      // Flying impact sparks & debris across the 6 hero cards (pre-baked glow stamp, zero shadowBlur!)
      if (t >= 0.12) {
        const spT = (t - 0.12) / 0.88;
        const spAlpha = Math.max(0, 1 - spT);
        const spEl = (st.element && this.glowSprites[st.element]) ? st.element : 'fire';
        for (const sp of sparks) {
          const dist = sp.spd * Math.pow(spT, 0.72);
          const sx = sp.x + Math.cos(sp.ang) * dist;
          const sy = sp.y + Math.sin(sp.ang) * dist + spT * spT * 42;
          const sz = Math.max(1.2, sp.size * (1 - spT * 0.55));
          this._stampGlow(spEl, sx, sy, sz * 2.8, spAlpha * 0.65);
          ctx.globalAlpha = spAlpha;
          ctx.fillStyle = sp.size > 5 ? pal.core : pal.main;
          ctx.beginPath();
          ctx.arc(sx, sy, sz, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  NS.SkillVfxEngine = SkillVfxEngine;
})(window.AetherSpire);
