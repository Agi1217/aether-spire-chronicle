/* =====================================================================
   Aether Spire - Dedicated Zone-Confined Particle VFX Engine
   (v=20270101_283)
   - Distinct, region-confined animated particle & aura effects for ALL 16
     ToS board hazards & fixed terrains (+ miasma legacy support):
     1. blood (化血)       2. obscure (隱藏)      3. shock (電擊)
     4. weather (風化)     5. freeze (凍結)       6. bomb (引爆)
     7. sticky (黏腐)      8. petrify (石化)      9. weaken (弱化)
    10. burn / burnTile   11. orderStart/End     12. shift (幻界空間)
    13. fog (迷霧)        14. vine (枯藤)        15. bubble (泡沫之護)
    16. hellfire (煉獄之火)
   - Strictly obeys v268 mobile anti-crash rules:
     * Mobile DPR locked to 1 (desktop capped at 1.5)
     * ZERO ctx.shadowBlur / ctx.filter blur()
     * Pre-baked 32x32 radial sprites (glow, mist, slime, hellfire, etc.)
     * Bounded particle cap: 120 mobile / 280 desktop
     * Auto-sleeps rAF loop (0% CPU/GPU) whenever board has no active hazards
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const IS_MOBILE = (() => {
    try {
      return window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
    } catch {
      return false;
    }
  })();

  const MAX_PARTICLES = IS_MOBILE ? 120 : 280;
  const ELEMENT_COLORS = {
    water: '#38bdf8',
    fire: '#fb7185',
    wood: '#4ade80',
    light: '#fde047',
    dark: '#c084fc',
    heart: '#f472b6'
  };

  // Per-emitter spawn interval (seconds) so every active cell stays visibly alive
  const SPAWN_INTERVAL = {
    blood: IS_MOBILE ? 0.24 : 0.14,
    obscure: IS_MOBILE ? 0.26 : 0.15,
    shock: IS_MOBILE ? 0.20 : 0.12,
    weather: IS_MOBILE ? 0.24 : 0.14,
    freeze: IS_MOBILE ? 0.30 : 0.18,
    bomb: IS_MOBILE ? 0.14 : 0.08,
    sticky: IS_MOBILE ? 0.28 : 0.16,
    petrify: IS_MOBILE ? 0.32 : 0.20,
    weaken: IS_MOBILE ? 0.30 : 0.18,
    burn: IS_MOBILE ? 0.14 : 0.08,
    burnTile: IS_MOBILE ? 0.12 : 0.07,
    orderStart: IS_MOBILE ? 0.20 : 0.12,
    orderEnd: IS_MOBILE ? 0.20 : 0.12,
    shift: IS_MOBILE ? 0.20 : 0.12,
    fog: IS_MOBILE ? 0.36 : 0.22,
    vine: IS_MOBILE ? 0.26 : 0.16,
    bubble: IS_MOBILE ? 0.26 : 0.15,
    hellfire: IS_MOBILE ? 0.10 : 0.06,
    miasma: IS_MOBILE ? 0.26 : 0.16
  };

  const ALL_HAZARD_KINDS = [
    'blood', 'obscure', 'shock', 'weather', 'freeze', 'bomb',
    'sticky', 'petrify', 'weaken', 'burn', 'burnTile',
    'orderStart', 'orderEnd', 'shift', 'fog', 'vine',
    'bubble', 'hellfire', 'miasma'
  ];

  // Deterministic pseudo-random helper for stable lightning segments
  function hash01(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  class BoardHazardVfxEngine {
    constructor(boardEl, cols = 6, rows = 5) {
      this.boardEl = boardEl;
      this.cols = cols;
      this.rows = rows;
      this.canvas = null;
      this.ctx = null;
      this.width = 0;
      this.height = 0;
      this.particles = [];
      this.emitters = [];
      this.rafId = null;
      this.lastTs = 0;
      this.elapsed = 0;
      this.paused = false;
      this.glowSprites = this._buildGlowSprites();
      this._ensureCanvas();
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) this.pause();
          else this.resume();
        });
      }
    }

    // Pre-rendered 32x32 radial stamps (0 shadowBlur -> silky 60fps on iPhone!)
    _buildGlowSprites() {
      const specs = {
        water:    ['rgba(255,255,255,1)',   'rgba(186,230,253,0.9)', 'rgba(56,189,248,0.5)',  'rgba(2,132,199,0)'],
        fire:     ['rgba(255,251,235,1)',   'rgba(253,224,71,0.9)',  'rgba(251,146,60,0.55)', 'rgba(220,38,38,0)'],
        wood:     ['rgba(255,255,255,1)',   'rgba(217,249,157,0.9)', 'rgba(74,222,128,0.5)',  'rgba(21,128,61,0)'],
        light:    ['rgba(255,255,255,1)',   'rgba(254,240,138,0.9)', 'rgba(250,204,21,0.5)',  'rgba(217,119,6,0)'],
        dark:     ['rgba(255,255,255,1)',   'rgba(245,208,254,0.9)', 'rgba(192,132,252,0.5)', 'rgba(107,33,168,0)'],
        heart:    ['rgba(255,255,255,1)',   'rgba(251,207,232,0.9)', 'rgba(244,114,182,0.5)', 'rgba(190,24,93,0)'],
        // Hazard-specific aura & puff sprites
        blood:    ['rgba(254,202,202,0.85)','rgba(239,68,68,0.55)',  'rgba(153,27,27,0.3)',   'rgba(69,10,10,0)'],
        obscure:  ['rgba(216,180,254,0.55)','rgba(126,34,206,0.45)', 'rgba(46,16,101,0.35)',  'rgba(15,23,42,0)'],
        sticky:   ['rgba(217,249,157,0.6)', 'rgba(132,204,22,0.4)',  'rgba(107,33,168,0.35)', 'rgba(59,7,100,0)'],
        fog:      ['rgba(241,245,249,0.75)','rgba(203,213,225,0.5)', 'rgba(148,163,184,0.28)','rgba(71,85,105,0)'],
        hellfire: ['rgba(254,240,138,0.95)','rgba(239,68,68,0.75)',  'rgba(88,28,135,0.45)',  'rgba(24,4,24,0)'],
        vine:     ['rgba(217,119,6,0.5)',   'rgba(146,64,14,0.38)',  'rgba(69,26,3,0.2)',     'rgba(28,15,4,0)'],
        bubble:   ['rgba(255,255,255,0.9)', 'rgba(125,211,252,0.4)', 'rgba(249,168,212,0.28)','rgba(56,189,248,0)'],
        petrify:  ['rgba(226,232,240,0.65)','rgba(148,163,184,0.45)','rgba(71,85,105,0.25)',  'rgba(30,41,59,0)'],
        weaken:   ['rgba(148,163,184,0.55)','rgba(100,116,139,0.4)', 'rgba(51,65,85,0.25)',   'rgba(15,23,42,0)'],
        orderStart:['rgba(187,247,208,0.85)','rgba(74,222,128,0.5)', 'rgba(22,163,74,0.25)',  'rgba(20,83,45,0)'],
        orderEnd: ['rgba(254,205,211,0.85)','rgba(251,113,133,0.5)', 'rgba(225,29,72,0.25)',  'rgba(136,19,55,0)']
      };
      const out = {};
      if (typeof document === 'undefined') return out;
      Object.keys(specs).forEach((k) => {
        const c = document.createElement('canvas');
        c.width = 32;
        c.height = 32;
        const g = c.getContext('2d');
        if (!g) return;
        const rg = g.createRadialGradient(16, 16, 0.5, 16, 16, 16);
        rg.addColorStop(0.0, specs[k][0]);
        rg.addColorStop(0.32, specs[k][1]);
        rg.addColorStop(0.68, specs[k][2]);
        rg.addColorStop(1.0, specs[k][3]);
        g.fillStyle = rg;
        g.fillRect(0, 0, 32, 32);
        out[k] = c;
      });
      return out;
    }

    pause() {
      this.paused = true;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    resume() {
      this.paused = false;
      if (this.emitters.length > 0 || this.particles.length > 0) {
        this._ensureLoop();
      }
    }

    releaseIfIdle() {
      if (IS_MOBILE && this.emitters.length === 0 && this.particles.length === 0 && this.canvas) {
        this.stop();
        this.canvas.width = 1;
        this.canvas.height = 1;
        this.width = 0;
        this.height = 0;
      }
    }

    _ensureCanvas() {
      if (!this.boardEl) return;
      let cvs = this.boardEl.querySelector('#board-hazard-canvas');
      if (!cvs) {
        cvs = document.createElement('canvas');
        cvs.id = 'board-hazard-canvas';
        cvs.className = 'board-hazard-canvas';
        cvs.setAttribute('aria-hidden', 'true');
        this.boardEl.appendChild(cvs);
      }
      this.canvas = cvs;
      this.ctx = cvs.getContext('2d', { alpha: true });
      this.resize();
    }

    resize() {
      if (!this.boardEl || !this.canvas) return;
      const rect = this.boardEl.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width || 360));
      const h = Math.max(1, Math.round(rect.height || 300));
      const dpr = IS_MOBILE ? 1 : Math.min(1.5, window.devicePixelRatio || 1);
      if (this.width !== w || this.height !== h || this.canvas.width !== Math.round(w * dpr)) {
        this.width = w;
        this.height = h;
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
        if (this.ctx) this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    syncState(grid, terrains) {
      const next = [];
      if (Array.isArray(grid)) {
        for (let r = 0; r < this.rows; r++) {
          for (let c = 0; c < this.cols; c++) {
            const phase = (r * 7 + c * 13) * 0.43;
            const o = grid[r] && grid[r][c];
            if (o) {
              if (o.blood) next.push({ r, c, kind: 'blood', phase, acc: Math.random() * 0.15 });
              if (o.obscured) next.push({ r, c, kind: 'obscure', phase, acc: Math.random() * 0.15 });
              if (o.shocked) next.push({ r, c, kind: 'shock', phase, acc: Math.random() * 0.12 });
              if (o.weathered > 0) next.push({ r, c, kind: 'weather', phase, acc: Math.random() * 0.15 });
              if (o.frozen > 0) next.push({ r, c, kind: 'freeze', phase, acc: Math.random() * 0.18 });
              if (o.bomb > 0) next.push({ r, c, kind: 'bomb', phase, acc: Math.random() * 0.08 });
              if (o.petrified > 0) next.push({ r, c, kind: 'petrify', phase, acc: Math.random() * 0.18 });
              if (o.weakened) next.push({ r, c, kind: 'weaken', phase, acc: Math.random() * 0.18 });
              if (o.vine) next.push({ r, c, kind: 'vine', phase, acc: Math.random() * 0.16 });
              if (o.bubble) next.push({ r, c, kind: 'bubble', phase, acc: Math.random() * 0.15 });
              if (o.burning) next.push({ r, c, kind: 'burn', phase, acc: Math.random() * 0.08 });
              if (o.miasma) next.push({ r, c, kind: 'miasma', phase, acc: Math.random() * 0.16 });
            }
            const t = terrains && terrains[r] && terrains[r][c];
            if (t) {
              if (t.sticky) next.push({ r, c, kind: 'sticky', phase, acc: Math.random() * 0.16 });
              if (t.burnTile) next.push({ r, c, kind: 'burnTile', phase, acc: Math.random() * 0.08 });
              if (t.fog) next.push({ r, c, kind: 'fog', phase, acc: Math.random() * 0.20 });
              if (t.hellfire) next.push({ r, c, kind: 'hellfire', phase, acc: Math.random() * 0.06 });
              if (t.orderStart) next.push({ r, c, kind: 'orderStart', phase, acc: Math.random() * 0.12 });
              if (t.orderEnd) next.push({ r, c, kind: 'orderEnd', phase, acc: Math.random() * 0.12 });
              if (t.shiftEl) next.push({ r, c, kind: 'shift', el: t.shiftEl, phase, acc: Math.random() * 0.12 });
            }
          }
        }
      }
      this.emitters = next;
      if (next.length > 0 || this.particles.length > 0) {
        this._ensureLoop();
      } else {
        this.stop();
      }
    }

    _cellBounds(r, c, padRatio = 0.04) {
      const cellW = this.width / this.cols;
      const cellH = this.height / this.rows;
      const px = cellW * padRatio;
      const py = cellH * padRatio;
      return {
        x0: c * cellW + px,
        y0: r * cellH + py,
        x1: (c + 1) * cellW - px,
        y1: (r + 1) * cellH - py,
        cx: (c + 0.5) * cellW,
        cy: (r + 0.5) * cellH,
        w: cellW,
        h: cellH
      };
    }

    // Per-cell continuous zone aura / vector arcs (zero particle churn & zero shadowBlur!)
    _drawCellAuras(ctx, t) {
      for (let i = 0; i < this.emitters.length; i++) {
        const em = this.emitters[i];
        const b = this._cellBounds(em.r, em.c, 0.04);
        const rad = Math.min(b.w, b.h) * 0.44;
        const p = em.phase || 0;

        switch (em.kind) {
          case 'blood': {
            const sp = this.glowSprites.blood;
            const pulse = 0.18 + Math.sin(t * 4.2 + p) * 0.09;
            if (sp) {
              ctx.globalAlpha = pulse;
              ctx.drawImage(sp, b.cx - rad * 1.12, b.cy - rad * 1.12, rad * 2.24, rad * 2.24);
            }
            break;
          }
          case 'obscure': {
            const sp = this.glowSprites.obscure;
            if (sp) {
              const ox = Math.sin(t * 1.8 + p) * b.w * 0.08;
              ctx.globalAlpha = 0.24 + Math.sin(t * 2.6 + p) * 0.08;
              ctx.drawImage(sp, b.cx + ox - rad * 1.15, b.cy - rad * 1.15, rad * 2.3, rad * 2.3);
            }
            break;
          }
          case 'shock': {
            // Crackling jagged electric bolt snapping across cell border every ~0.11s
            const step = Math.floor(t * 9 + p * 3);
            if (hash01(step * 3.1 + p) < 0.78) {
              const a1 = hash01(step * 7.3 + p) * Math.PI * 2;
              const a2 = a1 + 1.4 + hash01(step * 11.7 + p) * 2.2;
              const sx = b.cx + Math.cos(a1) * rad * 0.9;
              const sy = b.cy + Math.sin(a1) * rad * 0.9;
              const ex = b.cx + Math.cos(a2) * rad * 0.9;
              const ey = b.cy + Math.sin(a2) * rad * 0.9;
              const segs = 4;
              ctx.beginPath();
              ctx.moveTo(sx, sy);
              for (let s = 1; s < segs; s++) {
                const f = s / segs;
                const jx = (hash01(step * 19 + s * 5 + p) - 0.5) * b.w * 0.28;
                const jy = (hash01(step * 23 + s * 7 + p) - 0.5) * b.h * 0.28;
                ctx.lineTo(sx + (ex - sx) * f + jx, sy + (ey - sy) * f + jy);
              }
              ctx.lineTo(ex, ey);
              ctx.globalAlpha = 0.55;
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 3.2;
              ctx.stroke();
              ctx.globalAlpha = 0.95;
              ctx.strokeStyle = '#e0f2fe';
              ctx.lineWidth = 1.3;
              ctx.stroke();
            }
            break;
          }
          case 'weather': {
            // Dual counter-offset razor wind arcs orbiting inside cell
            const ang = t * 3.6 + p;
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 1.6;
            for (let k = 0; k < 2; k++) {
              const a = ang + k * Math.PI;
              ctx.globalAlpha = 0.52;
              ctx.beginPath();
              ctx.arc(b.cx, b.cy, rad * 0.84, a, a + 0.95);
              ctx.stroke();
            }
            break;
          }
          case 'freeze': {
            const sp = this.glowSprites.water;
            if (sp) {
              ctx.globalAlpha = 0.14 + Math.sin(t * 2.2 + p) * 0.05;
              ctx.drawImage(sp, b.cx - rad * 1.1, b.cy - rad * 1.1, rad * 2.2, rad * 2.2);
            }
            break;
          }
          case 'bomb': {
            const sp = this.glowSprites.fire;
            const pulse = 0.28 + Math.abs(Math.sin(t * 7.5 + p)) * 0.28;
            const fx = b.cx + b.w * 0.24;
            const fy = b.cy - b.h * 0.26;
            if (sp) {
              ctx.globalAlpha = pulse;
              ctx.drawImage(sp, fx - rad * 0.42, fy - rad * 0.42, rad * 0.84, rad * 0.84);
            }
            break;
          }
          case 'sticky': {
            const sp = this.glowSprites.sticky;
            if (sp) {
              ctx.globalAlpha = 0.24 + Math.sin(t * 2.4 + p) * 0.08;
              ctx.drawImage(sp, b.cx - rad * 1.12, b.cy - rad * 1.12, rad * 2.24, rad * 2.24);
            }
            break;
          }
          case 'petrify': {
            const sp = this.glowSprites.petrify;
            if (sp) {
              ctx.globalAlpha = 0.18;
              ctx.drawImage(sp, b.cx - rad * 1.0, b.cy - rad * 1.0, rad * 2.0, rad * 2.0);
            }
            break;
          }
          case 'weaken': {
            // Subtle descending drain chevron shimmer inside cell
            const sp = this.glowSprites.weaken;
            if (sp) {
              ctx.globalAlpha = 0.2;
              ctx.drawImage(sp, b.cx - rad * 1.0, b.cy - rad * 1.0, rad * 2.0, rad * 2.0);
            }
            const dy = ((t * 18 + p * 10) % (b.h * 0.56)) - b.h * 0.28;
            ctx.globalAlpha = 0.42 * (1 - Math.abs(dy) / (b.h * 0.3));
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(b.cx - b.w * 0.16, b.cy + dy - 3);
            ctx.lineTo(b.cx, b.cy + dy + 4);
            ctx.lineTo(b.cx + b.w * 0.16, b.cy + dy - 3);
            ctx.stroke();
            break;
          }
          case 'burnTile':
          case 'burn': {
            const sp = this.glowSprites.fire;
            const pulse = 0.26 + Math.sin(t * 8.4 + p) * 0.1;
            if (sp) {
              ctx.globalAlpha = pulse;
              ctx.drawImage(sp, b.cx - rad * 1.15, b.cy + b.h * 0.08 - rad * 0.9, rad * 2.3, rad * 1.85);
            }
            if (em.kind === 'burnTile') {
              ctx.globalAlpha = 0.48 + Math.sin(t * 7 + p) * 0.18;
              ctx.strokeStyle = '#fb923c';
              ctx.lineWidth = 1.6;
              ctx.strokeRect(b.x0 + 1, b.y0 + 1, b.x1 - b.x0 - 2, b.y1 - b.y0 - 2);
            }
            break;
          }
          case 'orderStart':
          case 'orderEnd': {
            const isStart = em.kind === 'orderStart';
            const col = isStart ? '#4ade80' : '#fb7185';
            const sp = isStart ? this.glowSprites.orderStart : this.glowSprites.orderEnd;
            if (sp) {
              ctx.globalAlpha = 0.2 + Math.sin(t * 4.5 + p) * 0.08;
              ctx.drawImage(sp, b.cx - rad * 1.15, b.cy - rad * 1.15, rad * 2.3, rad * 2.3);
            }
            const baseA = isStart ? t * 3.1 + p : -t * 3.1 + p;
            ctx.strokeStyle = col;
            ctx.lineWidth = 2.1;
            ctx.globalAlpha = 0.8;
            for (let k = 0; k < 3; k++) {
              const a = baseA + (k * Math.PI * 2) / 3;
              ctx.beginPath();
              ctx.arc(b.cx, b.cy, rad * 0.92, a, a + 0.78);
              ctx.stroke();
            }
            break;
          }
          case 'shift': {
            const col = ELEMENT_COLORS[em.el] || '#38bdf8';
            const sp = this.glowSprites[em.el] || this.glowSprites.water;
            if (sp) {
              ctx.globalAlpha = 0.2 + Math.sin(t * 3.8 + p) * 0.07;
              ctx.drawImage(sp, b.cx - rad * 1.1, b.cy - rad * 1.1, rad * 2.2, rad * 2.2);
            }
            const baseA = t * 2.8 + p;
            ctx.strokeStyle = col;
            ctx.lineWidth = 1.9;
            ctx.globalAlpha = 0.72;
            for (let k = 0; k < 3; k++) {
              const a = baseA + (k * Math.PI * 2) / 3;
              ctx.beginPath();
              ctx.arc(b.cx, b.cy, rad * 0.82, a, a + 0.65);
              ctx.stroke();
            }
            break;
          }
          case 'fog': {
            // Soft breathing cloud sheen right over the fogged cell
            const sp = this.glowSprites.fog;
            if (sp) {
              const sx = Math.sin(t * 1.1 + p) * b.w * 0.09;
              ctx.globalAlpha = 0.34;
              ctx.drawImage(sp, b.cx + sx - rad * 1.25, b.cy - rad * 1.15, rad * 2.5, rad * 2.3);
            }
            break;
          }
          case 'vine': {
            const sp = this.glowSprites.vine;
            if (sp) {
              ctx.globalAlpha = 0.22 + Math.sin(t * 2.8 + p) * 0.06;
              ctx.drawImage(sp, b.cx - rad * 1.05, b.cy - rad * 1.05, rad * 2.1, rad * 2.1);
            }
            break;
          }
          case 'bubble': {
            const sp = this.glowSprites.bubble;
            if (sp) {
              ctx.globalAlpha = 0.22 + Math.sin(t * 3.2 + p) * 0.08;
              ctx.drawImage(sp, b.cx - rad * 1.05, b.cy - rad * 1.05, rad * 2.1, rad * 2.1);
            }
            break;
          }
          case 'hellfire': {
            const sp = this.glowSprites.hellfire;
            const pulse = 0.42 + Math.sin(t * 10.5 + p) * 0.16;
            if (sp) {
              ctx.globalAlpha = pulse;
              ctx.drawImage(sp, b.cx - rad * 1.28, b.cy - rad * 1.28, rad * 2.56, rad * 2.56);
            }
            // Pulsing danger frame strictly hugging the instant-death tile
            ctx.globalAlpha = 0.62 + Math.sin(t * 9.0 + p) * 0.26;
            ctx.strokeStyle = (Math.floor(t * 12) % 2 === 0) ? '#ef4444' : '#c084fc';
            ctx.lineWidth = 2.2;
            ctx.strokeRect(b.x0 + 1, b.y0 + 1, b.x1 - b.x0 - 2, b.y1 - b.y0 - 2);
            break;
          }
          default:
            break;
        }
      }
      ctx.globalAlpha = 1;
    }

    _spawnAmbient(em) {
      if (this.particles.length >= MAX_PARTICLES) return;
      const b = this._cellBounds(em.r, em.c, 0.03);
      const { cx, cy, w: cellW, h: cellH } = b;
      const rx = (Math.random() - 0.5) * cellW * 0.72;
      const ry = (Math.random() - 0.5) * cellH * 0.72;
      const bounds = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 };

      switch (em.kind) {
        case 'blood': // 化血：血紅淚滴吸魂上浮 + 暗紅微塵
          this.particles.push({
            x: cx + rx, y: cy + cellH * 0.30,
            vx: (cx - (cx + rx)) * 0.65, vy: -24 - Math.random() * 14,
            r: 2.6 + Math.random() * 1.6, life: 0.72, max: 0.72,
            col: Math.random() < 0.35 ? '#fecaca' : '#ef4444',
            shape: 'drop', bounds
          });
          break;
        case 'obscure': // 隱藏：暗紫紗霧＋閃爍神秘星芒
          if (Math.random() < 0.45) {
            this.particles.push({
              x: cx + rx, y: cy + ry,
              vx: (Math.random() - 0.5) * 6, vy: -4,
              r: 2.8 + Math.random() * 1.8, life: 0.52, max: 0.52,
              col: Math.random() < 0.5 ? '#e9d5ff' : '#c084fc',
              shape: 'star4', bounds
            });
          } else {
            this.particles.push({
              x: cx + rx, y: cy + ry * 0.75,
              vx: (Math.random() - 0.5) * 14, vy: -8 - Math.random() * 6,
              r: Math.min(cellW, cellH) * (0.2 + Math.random() * 0.08), life: 0.9, max: 0.9,
              sprite: 'obscure', shape: 'sprite', bounds
            });
          }
          break;
        case 'shock': // 電擊：高壓青白電火花飛濺
          this.particles.push({
            x: cx + rx * 0.9, y: cy + ry * 0.9,
            vx: (Math.random() - 0.5) * 58, vy: (Math.random() - 0.5) * 58,
            r: 1.5 + Math.random() * 1.2, life: 0.24, max: 0.24,
            col: Math.random() < 0.5 ? '#ffffff' : '#7dd3fc',
            spark: true, bounds
          });
          break;
        case 'weather': { // 風化：冰白風刃碎屑切線繞飛
          const ang = Math.random() * Math.PI * 2;
          const rad = Math.min(cellW, cellH) * 0.36;
          this.particles.push({
            x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad,
            vx: -Math.sin(ang) * 40, vy: Math.cos(ang) * 40,
            r: 2.2 + Math.random() * 1.4, life: 0.42, max: 0.42,
            col: Math.random() < 0.5 ? '#ffffff' : '#bae6fd',
            diamond: true, bounds
          });
          break;
        }
        case 'freeze': // 凍結：六角雪花結晶緩落＋冰晶閃點
          this.particles.push({
            x: cx + rx, y: cy - cellH * 0.34,
            vx: (Math.random() - 0.5) * 10, vy: 14 + Math.random() * 10,
            r: 3.1 + Math.random() * 1.8, rot: Math.random() * Math.PI, vrot: (Math.random() - 0.5) * 2.2,
            life: 0.95, max: 0.95,
            col: Math.random() < 0.35 ? '#ffffff' : '#bae6fd',
            shape: Math.random() < 0.6 ? 'snow' : 'star4', bounds
          });
          break;
        case 'bomb': // 引爆：右上引信金橙火花拋物線噴射
          this.particles.push({
            x: cx + cellW * 0.24 + (Math.random() - 0.5) * 4,
            y: cy - cellH * 0.26 + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 42, vy: -26 - Math.random() * 24,
            r: 1.9 + Math.random() * 1.3, gravity: 78,
            life: 0.38, max: 0.38,
            col: Math.random() < 0.45 ? '#fef08a' : '#f97316',
            spark: true, bounds
          });
          break;
        case 'sticky': // 黏腐：紫綠黏液氣泡膨脹破裂
          this.particles.push({
            x: cx + rx * 0.85, y: cy + ry * 0.8,
            vx: 0, vy: -5 - Math.random() * 4,
            r: 2.8 + Math.random() * 2.8, life: 0.9, max: 0.9,
            col: Math.random() < 0.5 ? '#c084fc' : '#a3e635',
            shape: 'bubble', bounds
          });
          break;
        case 'petrify': // 石化（新增！）：龜裂岩屑剝落＋灰塵浮粉
          if (Math.random() < 0.65) {
            this.particles.push({
              x: cx + rx * 0.88, y: cy - cellH * 0.1 + ry * 0.45,
              vx: (Math.random() - 0.5) * 20, vy: -6 + Math.random() * 10,
              r: 2.4 + Math.random() * 1.8, gravity: 65,
              rot: Math.random() * Math.PI, vrot: (Math.random() - 0.5) * 5,
              life: 0.65, max: 0.65,
              col: Math.random() < 0.5 ? '#cbd5e1' : '#64748b',
              shape: 'shard', bounds
            });
          } else {
            this.particles.push({
              x: cx + rx * 0.8, y: cy + ry * 0.7,
              vx: (Math.random() - 0.5) * 8, vy: -6,
              r: Math.min(cellW, cellH) * 0.16, life: 0.8, max: 0.8,
              sprite: 'petrify', shape: 'sprite', bounds
            });
          }
          break;
        case 'weaken': // 弱化：向下沉落的灰霧與削弱折角
          this.particles.push({
            x: cx + rx * 0.76, y: cy - cellH * 0.24,
            vx: (Math.random() - 0.5) * 6, vy: 22 + Math.random() * 12,
            r: 3.0 + Math.random() * 1.4, life: 0.68, max: 0.68,
            col: Math.random() < 0.4 ? '#cbd5e1' : '#64748b',
            shape: Math.random() < 0.55 ? 'chevron' : 'dot', bounds
          });
          break;
        case 'fog': // 迷霧：柔和體積感雲煙橫向飄移（嚴格覆蓋於符石上方）
          this.particles.push({
            x: b.x0 + Math.random() * cellW * 0.55, y: cy + ry * 0.65,
            vx: 15 + Math.random() * 10, vy: (Math.random() - 0.5) * 4,
            r: Math.min(cellW, cellH) * (0.28 + Math.random() * 0.12),
            life: 1.05, max: 1.05,
            sprite: 'fog', shape: 'sprite', bounds
          });
          break;
        case 'vine': // 枯藤：乾枯木屑／荊棘刺片與枯黃孢子飄落
          this.particles.push({
            x: cx + rx * 0.85, y: cy - cellH * 0.22,
            vx: (Math.random() - 0.5) * 18, vy: 14 + Math.random() * 12,
            r: 2.8 + Math.random() * 1.6, rot: Math.random() * Math.PI, vrot: (Math.random() - 0.5) * 4,
            life: 0.78, max: 0.78,
            col: Math.random() < 0.5 ? '#b45309' : '#78350f',
            shape: Math.random() < 0.65 ? 'shard' : 'dot', bounds
          });
          break;
        case 'bubble': // 泡沫之護：七彩高光肥皂泡輕盈上浮＋折射星點
          this.particles.push({
            x: cx + rx * 0.8, y: cy + cellH * 0.26,
            vx: (Math.random() - 0.5) * 10, vy: -18 - Math.random() * 12,
            r: 3.1 + Math.random() * 2.4, life: 0.9, max: 0.9,
            col: Math.random() < 0.5 ? '#7dd3fc' : '#f9a8d4',
            shape: Math.random() < 0.75 ? 'bubble' : 'star4', bounds
          });
          break;
        case 'hellfire': // 煉獄之火：黑紫＋赤紅雙層獄火舌與白熾火星＋微震警告圈
          if (Math.random() < 0.14) {
            this.particles.push({
              x: cx, y: cy, vx: 0, vy: 0,
              r: Math.min(cellW, cellH) * 0.18, grow: Math.min(cellW, cellH) * 1.1,
              life: 0.34, max: 0.34, col: '#ef4444', shockwave: true, bounds
            });
          } else {
            this.particles.push({
              x: cx + rx * 0.88, y: cy + cellH * 0.32,
              vx: (Math.random() - 0.5) * 18, vy: -36 - Math.random() * 26,
              r: 3.8 + Math.random() * 2.4, life: 0.48, max: 0.48,
              col: Math.random() < 0.35 ? '#fef08a' : (Math.random() < 0.6 ? '#dc2626' : '#6b21a8'),
              shape: Math.random() < 0.75 ? 'flame' : 'spark',
              spark: false, bounds
            });
          }
          break;
        case 'burn':
        case 'burnTile': // 燃燒地形／珠：底部升起熾烈火焰舌＋餘燼火花
          this.particles.push({
            x: cx + rx * 0.86, y: cy + cellH * 0.34,
            vx: (Math.random() - 0.5) * 14, vy: -30 - Math.random() * 20,
            r: 3.2 + Math.random() * 2.1, life: 0.5, max: 0.5,
            col: Math.random() < 0.38 ? '#fef08a' : (Math.random() < 0.7 ? '#f97316' : '#ef4444'),
            shape: Math.random() < 0.72 ? 'flame' : 'spark', bounds
          });
          break;
        case 'miasma':
          this.particles.push({
            x: cx + rx, y: cy + cellH * 0.18,
            vx: (Math.random() - 0.5) * 10, vy: -14 - Math.random() * 10,
            r: 2.6 + Math.random() * 2.2, life: 0.8, max: 0.8,
            col: '#4ade80', shape: 'bubble', bounds
          });
          break;
        case 'orderStart': { // 起點綠漩渦：向心螺旋光點
          const ang = Math.random() * Math.PI * 2;
          const rad = Math.min(cellW, cellH) * 0.40;
          this.particles.push({
            x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad,
            vx: -Math.sin(ang) * 26 - Math.cos(ang) * 12,
            vy: Math.cos(ang) * 26 - Math.sin(ang) * 12,
            r: 2.3, life: 0.48, max: 0.48,
            col: Math.random() < 0.4 ? '#bbf7d0' : '#4ade80',
            shape: 'star4', bounds
          });
          break;
        }
        case 'orderEnd': { // 終點紅漩渦：外擴脈衝信標星芒
          const ang = Math.random() * Math.PI * 2;
          const rad = Math.min(cellW, cellH) * 0.28;
          this.particles.push({
            x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad,
            vx: Math.sin(ang) * 26 + Math.cos(ang) * 12,
            vy: -Math.cos(ang) * 26 + Math.sin(ang) * 12,
            r: 2.3, life: 0.48, max: 0.48,
            col: Math.random() < 0.4 ? '#fecdd3' : '#fb7185',
            shape: 'star4', bounds
          });
          break;
        }
        case 'shift': { // 幻界空間：對應屬性稜鏡符文環繞
          const ang = Math.random() * Math.PI * 2;
          const rad = Math.min(cellW, cellH) * 0.35;
          const col = ELEMENT_COLORS[em.el] || '#38bdf8';
          this.particles.push({
            x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad,
            vx: -Math.sin(ang) * 28, vy: Math.cos(ang) * 28,
            r: 2.5, life: 0.46, max: 0.46,
            col: Math.random() < 0.3 ? '#ffffff' : col,
            diamond: true, bounds
          });
          break;
        }
        default:
          break;
      }
    }

    burstAtCell(r, c, kind, el = null) {
      this.resize();
      const cellW = this.width / this.cols;
      const cellH = this.height / this.rows;
      const cx = (c + 0.5) * cellW;
      const cy = (r + 0.5) * cellH;
      const n = IS_MOBILE ? 8 : 14;
      const colorMap = {
        blood: '#ef4444',
        obscure: '#c084fc',
        bomb: '#f97316',
        petrify: '#cbd5e1',
        weaken: '#94a3b8',
        fog: '#cbd5e1',
        vine: '#b45309',
        bubble: '#7dd3fc',
        hellfire: '#dc2626',
        sticky: '#a3e635',
        burn: '#fb923c',
        burnTile: '#fb923c',
        shock: '#7dd3fc',
        weather: '#e0f2fe',
        freeze: '#bae6fd',
        orderStart: '#4ade80',
        orderEnd: '#fb7185',
        shift: ELEMENT_COLORS[el] || '#38bdf8'
      };
      const col = colorMap[kind] || '#fde68a';

      // Expanding crisp impact ring (zero shadowBlur!)
      this.particles.push({ x: cx, y: cy, vx: 0, vy: 0, r: 6, grow: 130, life: 0.34, max: 0.34, col, shockwave: true });

      for (let i = 0; i < n && this.particles.length < MAX_PARTICLES; i++) {
        const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
        const spd = 42 + Math.random() * 68;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: (kind === 'petrify' ? 3.2 : 2.3) + Math.random() * 2.0,
          life: 0.42 + Math.random() * 0.22,
          max: 0.62,
          col: (kind === 'bomb' && i % 2 === 0) ? '#fef08a' : (kind === 'sticky' && i % 2 === 0) ? '#a855f7' : col,
          spark: kind === 'shock' || kind === 'bomb',
          shape: kind === 'petrify' ? 'shard' : (kind === 'bubble' ? 'bubble' : (kind === 'freeze' ? 'snow' : null)),
          gravity: kind === 'petrify' ? 160 : (kind === 'sticky' ? 50 : 0)
        });
      }
      this._ensureLoop();
    }

    // GPU-accelerated orb match shatter burst (replaces 270+ DOM divs per cascade!)
    burstShatterCells(cells, elementType, comboNum = 1) {
      if (!Array.isArray(cells) || cells.length === 0 || !this.canvas) return;
      this.resize();
      const cellW = this.width / this.cols;
      const cellH = this.height / this.rows;
      const col = ELEMENT_COLORS[elementType] || '#fde68a';
      const shardCount = IS_MOBILE ? (comboNum >= 6 ? 6 : 4) : (comboNum >= 6 ? 8 : 6);
      const distBoost = Math.min(28, comboNum * 2.5);

      for (let ci = 0; ci < cells.length; ci++) {
        const cell = cells[ci];
        const cx = (cell.c + 0.5) * cellW;
        const cy = (cell.r + 0.5) * cellH;

        if (this.particles.length < MAX_PARTICLES) {
          this.particles.push({
            x: cx, y: cy, vx: 0, vy: 0,
            r: Math.max(cellW, cellH) * 0.58,
            life: 0.24, max: 0.24,
            col, glowEl: elementType, glowStamp: true
          });
        }
        if (this.particles.length < MAX_PARTICLES) {
          this.particles.push({
            x: cx, y: cy, vx: 0, vy: 0,
            r: Math.min(cellW, cellH) * 0.18,
            grow: Math.min(cellW, cellH) * 2.0,
            life: 0.28, max: 0.28, col, shockwave: true
          });
        }
        for (let i = 0; i < shardCount && this.particles.length < MAX_PARTICLES; i++) {
          const ang = (Math.PI * 2 * i) / shardCount + Math.random() * 0.6;
          const spd = 72 + Math.random() * (68 + distBoost);
          this.particles.push({
            x: cx, y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: (i % 3 === 0 ? 2.6 : 3.2) + Math.random() * 1.4,
            life: 0.34 + Math.random() * 0.14,
            max: 0.46,
            col: i % 3 === 0 ? '#ffffff' : col,
            diamond: true,
            drag: 0.91
          });
        }
      }
      this._ensureLoop();
    }

    _drawParticle(ctx, p, alpha) {
      const shape = p.shape;
      if (shape === 'sprite' && p.sprite) {
        const sp = this.glowSprites && this.glowSprites[p.sprite];
        if (sp) {
          const rad = p.r * (0.95 + (1 - alpha) * 0.25);
          ctx.globalAlpha = alpha * (p.sprite === 'fog' ? 0.58 : 0.48);
          ctx.drawImage(sp, p.x - rad, p.y - rad, rad * 2, rad * 2);
        }
        return;
      }
      if (shape === 'drop') {
        const s = p.r * (0.7 + alpha * 0.45);
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s * 1.35);
        ctx.quadraticCurveTo(p.x + s * 0.95, p.y + s * 0.1, p.x, p.y + s * 0.85);
        ctx.quadraticCurveTo(p.x - s * 0.95, p.y + s * 0.1, p.x, p.y - s * 1.35);
        ctx.fill();
        return;
      }
      if (shape === 'flame') {
        const s = p.r * (0.65 + alpha * 0.55);
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s * 1.45);
        ctx.quadraticCurveTo(p.x + s * 0.85, p.y - s * 0.1, p.x, p.y + s * 0.72);
        ctx.quadraticCurveTo(p.x - s * 0.85, p.y - s * 0.1, p.x, p.y - s * 1.45);
        ctx.fill();
        return;
      }
      if (shape === 'snow') {
        const d = p.r * (0.6 + alpha * 0.5);
        const rot = p.rot || 0;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(rot);
        ctx.strokeStyle = p.col;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI) / 3;
          ctx.moveTo(-Math.cos(a) * d, -Math.sin(a) * d);
          ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
        }
        ctx.stroke();
        ctx.restore();
        return;
      }
      if (shape === 'star4') {
        const d = p.r * (0.45 + Math.sin(alpha * Math.PI) * 0.95);
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - d);
        ctx.lineTo(p.x + d * 0.28, p.y - d * 0.28);
        ctx.lineTo(p.x + d, p.y);
        ctx.lineTo(p.x + d * 0.28, p.y + d * 0.28);
        ctx.lineTo(p.x, p.y + d);
        ctx.lineTo(p.x - d * 0.28, p.y + d * 0.28);
        ctx.lineTo(p.x - d, p.y);
        ctx.lineTo(p.x - d * 0.28, p.y - d * 0.28);
        ctx.closePath();
        ctx.fill();
        return;
      }
      if (shape === 'bubble') {
        const rr = p.r * (0.8 + (1 - alpha) * 0.45);
        ctx.strokeStyle = p.col;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(p.x - rr * 0.34, p.y - rr * 0.34, Math.max(0.8, rr * 0.24), 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      if (shape === 'shard') {
        const d = p.r * (0.6 + alpha * 0.5);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot || 0);
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.moveTo(-d, -d * 0.2);
        ctx.lineTo(d * 0.3, -d * 0.72);
        ctx.lineTo(d, d * 0.25);
        ctx.lineTo(-d * 0.25, d * 0.65);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        return;
      }
      if (shape === 'chevron') {
        const d = p.r;
        ctx.strokeStyle = p.col;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x - d, p.y - d * 0.35);
        ctx.lineTo(p.x, p.y + d * 0.55);
        ctx.lineTo(p.x + d, p.y - d * 0.35);
        ctx.stroke();
        return;
      }
      if (p.diamond) {
        const d = p.r * (0.55 + alpha * 0.65);
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - d);
        ctx.lineTo(p.x + d * 0.72, p.y);
        ctx.lineTo(p.x, p.y + d);
        ctx.lineTo(p.x - d * 0.72, p.y);
        ctx.closePath();
        ctx.fill();
      } else if (p.ring) {
        ctx.strokeStyle = p.col;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (1.2 - alpha * 0.4), 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.spark || shape === 'spark') {
        ctx.strokeStyle = p.col;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.048, p.y - p.vy * 0.048);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _ensureLoop() {
      if (this.rafId || this.paused) return;
      this.lastTs = performance.now();
      const tick = (now) => {
        this.rafId = null;
        if (this.paused || !this.ctx || !this.canvas) return;
        const dt = Math.min(0.05, Math.max(0.008, (now - this.lastTs) / 1000));
        this.lastTs = now;
        this.elapsed += dt;

        // Deterministic per-cell emitter cadence so every active zone stays alive
        for (let i = 0; i < this.emitters.length; i++) {
          const em = this.emitters[i];
          const interval = SPAWN_INTERVAL[em.kind] || 0.28;
          em.acc = (em.acc || 0) + dt;
          if (em.acc >= interval) {
            em.acc -= interval;
            this._spawnAmbient(em);
          }
        }

        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        // Pass 1: Continuous per-cell zone auras & vector arcs (lightning/vortex/danger frame)
        if (this.emitters.length > 0) {
          this._drawCellAuras(ctx, this.elapsed);
        }

        // Pass 2: Zone-confined particles & free impact bursts
        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.life -= dt;
          if (p.life <= 0) {
            this.particles.splice(i, 1);
            continue;
          }
          const alpha = Math.max(0, Math.min(1, p.life / p.max));
          if (p.glowStamp) {
            const sp = this.glowSprites && (this.glowSprites[p.glowEl] || this.glowSprites.light);
            if (sp) {
              const rad = p.r * (1.15 - alpha * 0.35);
              ctx.globalAlpha = alpha * 0.78;
              ctx.drawImage(sp, p.x - rad, p.y - rad, rad * 2, rad * 2);
            }
            continue;
          }
          if (p.shockwave) {
            p.r += (p.grow || 110) * dt;
            ctx.globalAlpha = alpha * 0.85;
            ctx.strokeStyle = p.col;
            ctx.lineWidth = 2.4 * alpha + 0.7;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.stroke();
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.vrot) p.rot = (p.rot || 0) + p.vrot * dt;
          if (p.drag) {
            p.vx *= p.drag;
            p.vy *= p.drag;
          }
          if (p.gravity) p.vy += p.gravity * dt;

          // Region confinement: keep ambient hazard particles strictly inside their own cell zone!
          // Clamp + soft-fade directional effects at the edge so flames/fog/snow dissolve naturally.
          if (p.bounds) {
            const bn = p.bounds;
            let hitEdge = false;
            if (p.x < bn.x0) { p.x = bn.x0; hitEdge = true; }
            else if (p.x > bn.x1) { p.x = bn.x1; hitEdge = true; }
            if (p.y < bn.y0) { p.y = bn.y0; hitEdge = true; }
            else if (p.y > bn.y1) { p.y = bn.y1; hitEdge = true; }
            if (hitEdge) {
              p.life = Math.min(p.life, 0.14);
              p.vx *= 0.25;
              p.vy *= 0.25;
            }
          }

          ctx.globalAlpha = alpha * 0.94;
          this._drawParticle(ctx, p, alpha);
        }
        ctx.globalAlpha = 1;

        if (this.emitters.length > 0 || this.particles.length > 0) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.releaseIfIdle();
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.ctx && this.canvas) {
        this.ctx.clearRect(0, 0, this.width, this.height);
      }
    }
  }

  BoardHazardVfxEngine.ALL_HAZARD_KINDS = ALL_HAZARD_KINDS;
  NS.BoardHazardVfxEngine = BoardHazardVfxEngine;
})(window.AetherSpire);
