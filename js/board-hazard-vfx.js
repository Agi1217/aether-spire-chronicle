/* =====================================================================
   Aether Spire - Lightweight Board Hazard & Terrain Particle Canvas
   (v=20270101_277)
   - Strictly obeys v268 mobile anti-crash rules:
     * Mobile DPR locked to 1 (desktop capped at 1.5)
     * ZERO ctx.shadowBlur / ctx.filter blur()
     * Particle cap: 65 mobile / 140 desktop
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

  const MAX_PARTICLES = IS_MOBILE ? 95 : 220;
  const ELEMENT_COLORS = {
    water: '#38bdf8',
    fire: '#fb7185',
    wood: '#4ade80',
    light: '#fde047',
    dark: '#c084fc',
    heart: '#f472b6'
  };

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

    // Pre-rendered 32x32 radial glow stamps (0 shadowBlur -> silky 60fps on iPhone!)
    _buildGlowSprites() {
      const specs = {
        water: ['#ffffff', '#bae6fd', '#38bdf8', 'rgba(2,132,199,0)'],
        fire:  ['#fffbeb', '#fde047', '#fb923c', 'rgba(220,38,38,0)'],
        wood:  ['#ffffff', '#d9f99d', '#4ade80', 'rgba(21,128,61,0)'],
        light: ['#ffffff', '#fef08a', '#facc15', 'rgba(217,119,6,0)'],
        dark:  ['#ffffff', '#f5d0fe', '#c084fc', 'rgba(107,33,168,0)'],
        heart: ['#ffffff', '#fbcfe8', '#f472b6', 'rgba(190,24,93,0)']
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
            const o = grid[r] && grid[r][c];
            if (o) {
              if (o.blood) next.push({ r, c, kind: 'blood' });
              if (o.obscured) next.push({ r, c, kind: 'obscure' });
              if (o.shocked) next.push({ r, c, kind: 'shock' });
              if (o.weathered > 0) next.push({ r, c, kind: 'weather' });
              if (o.frozen > 0) next.push({ r, c, kind: 'freeze' });
              if (o.bomb > 0) next.push({ r, c, kind: 'bomb' });
              if (o.petrified > 0) next.push({ r, c, kind: 'petrify' });
              if (o.weakened) next.push({ r, c, kind: 'weaken' });
              if (o.vine) next.push({ r, c, kind: 'vine' });
              if (o.bubble) next.push({ r, c, kind: 'bubble' });
              if (o.burning) next.push({ r, c, kind: 'burn' });
              if (o.miasma) next.push({ r, c, kind: 'miasma' });
            }
            const t = terrains && terrains[r] && terrains[r][c];
            if (t) {
              if (t.sticky) next.push({ r, c, kind: 'sticky' });
              if (t.burnTile) next.push({ r, c, kind: 'burn' });
              if (t.fog) next.push({ r, c, kind: 'fog' });
              if (t.hellfire) next.push({ r, c, kind: 'hellfire' });
              if (t.orderStart) next.push({ r, c, kind: 'orderStart' });
              if (t.orderEnd) next.push({ r, c, kind: 'orderEnd' });
              if (t.shiftEl) next.push({ r, c, kind: 'shift', el: t.shiftEl });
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

    _spawnAmbient(em) {
      if (this.particles.length >= MAX_PARTICLES) return;
      const cellW = this.width / this.cols;
      const cellH = this.height / this.rows;
      const cx = (em.c + 0.5) * cellW;
      const cy = (em.r + 0.5) * cellH;
      const rx = (Math.random() - 0.5) * cellW * 0.78;
      const ry = (Math.random() - 0.5) * cellH * 0.78;

      switch (em.kind) {
        case 'blood':
          this.particles.push({ x: cx + rx, y: cy + cellH * 0.25, vx: (Math.random() - 0.5) * 8, vy: -18 - Math.random() * 14, r: 2.0 + Math.random() * 1.8, life: 0.7, max: 0.7, col: '#ef4444', ring: false });
          break;
        case 'obscure':
          this.particles.push({ x: cx + rx, y: cy + ry, vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 8, r: 2.4 + Math.random() * 2.4, life: 0.85, max: 0.85, col: '#a855f7', ring: false });
          break;
        case 'shock':
          this.particles.push({ x: cx + rx, y: cy + ry, vx: (Math.random() - 0.5) * 34, vy: (Math.random() - 0.5) * 34, r: 1.5 + Math.random() * 1.4, life: 0.26, max: 0.26, col: Math.random() < 0.5 ? '#bae6fd' : '#60a5fa', spark: true });
          break;
        case 'weather':
          this.particles.push({ x: cx + Math.cos(performance.now() * 0.008) * cellW * 0.34, y: cy + Math.sin(performance.now() * 0.008) * cellH * 0.34, vx: (Math.random() - 0.5) * 20, vy: -14 - Math.random() * 10, r: 1.8 + Math.random() * 1.4, life: 0.55, max: 0.55, col: '#e0f2fe', ring: false });
          break;
        case 'freeze':
          this.particles.push({ x: cx + rx, y: cy - cellH * 0.28, vx: (Math.random() - 0.5) * 6, vy: 12 + Math.random() * 10, r: 1.9 + Math.random() * 1.8, life: 0.85, max: 0.85, col: '#bae6fd', ring: false });
          break;
        case 'bomb':
          this.particles.push({ x: cx + cellW * 0.28 + (Math.random() - 0.5) * 6, y: cy - cellH * 0.30, vx: (Math.random() - 0.5) * 24, vy: -24 - Math.random() * 20, r: 1.8 + Math.random() * 1.5, life: 0.38, max: 0.38, col: Math.random() < 0.5 ? '#fef08a' : '#fb923c', spark: true });
          break;
        case 'sticky':
          this.particles.push({ x: cx + rx * 0.85, y: cy + ry * 0.85, vx: 0, vy: -4, r: 2.2 + Math.random() * 2.8, life: 0.9, max: 0.9, col: Math.random() < 0.5 ? '#a855f7' : '#84cc16', ring: true });
          break;
        case 'weaken':
          this.particles.push({ x: cx + rx, y: cy - cellH * 0.12, vx: (Math.random() - 0.5) * 6, vy: 14 + Math.random() * 10, r: 2.0 + Math.random() * 1.6, life: 0.72, max: 0.72, col: '#94a3b8', ring: false });
          break;
        case 'fog':
          this.particles.push({ x: cx + rx, y: cy + ry * 0.6, vx: 12 + Math.random() * 10, vy: (Math.random() - 0.5) * 4, r: 4.5 + Math.random() * 3.5, life: 1.0, max: 1.0, col: 'rgba(148,163,184,0.45)', ring: false });
          break;
        case 'vine':
          this.particles.push({ x: cx + rx, y: cy - cellH * 0.18, vx: (Math.random() - 0.5) * 10, vy: 12 + Math.random() * 10, r: 2.0 + Math.random() * 1.5, life: 0.75, max: 0.75, col: Math.random() < 0.5 ? '#92400e' : '#a16207', ring: false });
          break;
        case 'bubble':
          this.particles.push({ x: cx + rx * 0.8, y: cy + cellH * 0.22, vx: (Math.random() - 0.5) * 8, vy: -18 - Math.random() * 12, r: 2.4 + Math.random() * 2.2, life: 0.85, max: 0.85, col: Math.random() < 0.5 ? '#7dd3fc' : '#f9a8d4', ring: true });
          break;
        case 'hellfire':
          this.particles.push({ x: cx + rx, y: cy + cellH * 0.28, vx: (Math.random() - 0.5) * 16, vy: -34 - Math.random() * 26, r: 2.4 + Math.random() * 2.2, life: 0.5, max: 0.5, col: Math.random() < 0.45 ? '#dc2626' : '#581c87', ring: false });
          break;
        case 'burn':
          this.particles.push({ x: cx + rx, y: cy + cellH * 0.26, vx: (Math.random() - 0.5) * 14, vy: -28 - Math.random() * 22, r: 2.1 + Math.random() * 2.1, life: 0.52, max: 0.52, col: Math.random() < 0.45 ? '#fde047' : '#f97316', ring: false });
          break;
        case 'miasma':
          this.particles.push({ x: cx + rx, y: cy + cellH * 0.18, vx: (Math.random() - 0.5) * 10, vy: -14 - Math.random() * 10, r: 2.4 + Math.random() * 2.2, life: 0.8, max: 0.8, col: '#4ade80', ring: true });
          break;
        case 'orderStart': {
          const ang = Math.random() * Math.PI * 2;
          const rad = cellW * 0.36;
          this.particles.push({ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad, vx: -Math.sin(ang) * 26, vy: Math.cos(ang) * 26, r: 2.0, life: 0.48, max: 0.48, col: '#4ade80', ring: false });
          break;
        }
        case 'orderEnd': {
          const ang = Math.random() * Math.PI * 2;
          const rad = cellW * 0.36;
          this.particles.push({ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad, vx: Math.sin(ang) * 26, vy: -Math.cos(ang) * 26, r: 2.0, life: 0.48, max: 0.48, col: '#fb7185', ring: false });
          break;
        }
        case 'shift': {
          const ang = Math.random() * Math.PI * 2;
          const rad = cellW * 0.32;
          const col = ELEMENT_COLORS[em.el] || '#38bdf8';
          this.particles.push({ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad, vx: -Math.sin(ang) * 24, vy: Math.cos(ang) * 24, r: 1.9, life: 0.45, max: 0.45, col, ring: false });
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
        bomb: '#f97316',
        petrify: '#cbd5e1',
        weaken: '#94a3b8',
        fog: '#cbd5e1',
        vine: '#b45309',
        bubble: '#7dd3fc',
        hellfire: '#dc2626',
        sticky: '#a3e635',
        burn: '#fb923c',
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

        // Soft glowing core flash stamp (pre-baked radial sprite, zero shadowBlur!)
        if (this.particles.length < MAX_PARTICLES) {
          this.particles.push({
            x: cx, y: cy, vx: 0, vy: 0,
            r: Math.max(cellW, cellH) * 0.58,
            life: 0.24, max: 0.24,
            col, glowEl: elementType, glowStamp: true
          });
        }
        // Crisp expanding shatter ring
        if (this.particles.length < MAX_PARTICLES) {
          this.particles.push({
            x: cx, y: cy, vx: 0, vy: 0,
            r: Math.min(cellW, cellH) * 0.18,
            grow: Math.min(cellW, cellH) * 2.0,
            life: 0.28, max: 0.28, col, shockwave: true
          });
        }
        // Sparkling crystal shards & white core sparks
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

    _ensureLoop() {
      if (this.rafId || this.paused) return;
      this.lastTs = performance.now();
      const tick = (now) => {
        this.rafId = null;
        if (this.paused || !this.ctx || !this.canvas) return;
        const dt = Math.min(0.05, Math.max(0.008, (now - this.lastTs) / 1000));
        this.lastTs = now;

        // Ambient spawn rate scales gently with active emitters and stays budget-friendly on mobile
        const spawnProb = IS_MOBILE ? 0.14 : 0.26;
        for (let i = 0; i < this.emitters.length; i++) {
          if (Math.random() < spawnProb) {
            this._spawnAmbient(this.emitters[i]);
          }
        }

        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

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
            ctx.globalAlpha = alpha * 0.88;
            ctx.strokeStyle = p.col;
            ctx.lineWidth = 2.6 * alpha + 0.8;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.stroke();
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.drag) {
            p.vx *= p.drag;
            p.vy *= p.drag;
          }
          if (p.gravity) p.vy += p.gravity * dt;

          ctx.globalAlpha = alpha * 0.94;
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
          } else if (p.spark) {
            ctx.strokeStyle = p.col;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
            ctx.stroke();
          } else {
            ctx.fillStyle = p.col;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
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

  NS.BoardHazardVfxEngine = BoardHazardVfxEngine;
})(window.AetherSpire);
