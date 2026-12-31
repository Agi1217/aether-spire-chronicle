/* =====================================================================
   Aether Spire - 11 Bespoke Full-Screen Boss Phase-2 Transformation Engine
   Every Chapter Boss (Ch1-Ch10) + Special Hell Boss gets a completely
   unique 60fps full-viewport dramatic metamorphosis animation!
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const BOSS_THEMES = {
    dracula: {
      key: 'dracula',
      kicker: 'BLOOD MOON ECLIPSE · 血月真祖甦醒',
      quote: '「愚昧的凡人……血月之夜才正要開始，見證不死真祖的真紅型態吧！！」',
      primary: '#f43f5e',
      secondary: '#be123c',
      accent: '#fda4af',
      bgDark: '#16030a',
      flash: '#ffe4e6'
    },
    yggdrasil: {
      key: 'yggdrasil',
      kicker: 'WORLD TREE OVERGROWTH · 蝕心樹皇暴走',
      quote: '「森海之怒將吞沒萬物——吾之根鬚將貫穿星穹大地！！」',
      primary: '#22c55e',
      secondary: '#7e22ce',
      accent: '#a3e635',
      bgDark: '#05150c',
      flash: '#dcfce7'
    },
    bahamut: {
      key: 'bahamut',
      kicker: 'INFERNO CATACLYSM · 紅蓮龍炎覺醒',
      quote: '「吼啊啊啊——！！連天穹也將燃成灰燼！承受炎龍王的滅世業火吧！！」',
      primary: '#f97316',
      secondary: '#dc2626',
      accent: '#fde047',
      bgDark: '#1a0602',
      flash: '#fef08a'
    },
    olympia: {
      key: 'olympia',
      kicker: 'CELESTIAL JUDGMENT · 蒼穹聖翼審判',
      quote: '「凡俗之輩膽敢傷及聖翼！降下萬丈天雷，淨化這片大地！！」',
      primary: '#facc15',
      secondary: '#38bdf8',
      accent: '#ffffff',
      bgDark: '#141104',
      flash: '#fffbeb'
    },
    leviathan: {
      key: 'leviathan',
      kicker: 'ABSOLUTE ZERO ABYSS · 極凍冰海終焉',
      quote: '「連時間與浪濤皆將凍結……墜入萬米冰海深淵吧！！」',
      primary: '#38bdf8',
      secondary: '#1d4ed8',
      accent: '#e0f2fe',
      bgDark: '#030d1c',
      flash: '#e0f2fe'
    },
    hyperion: {
      key: 'hyperion',
      kicker: 'HYPERION OVERDRIVE · 機皇零式解放',
      quote: '「警告：裝甲限制解除 300%！超維殲滅炮充能完畢——目標全面抹除！」',
      primary: '#06b6d4',
      secondary: '#6366f1',
      accent: '#67e8f9',
      bgDark: '#030c18',
      flash: '#cffafe'
    },
    hades: {
      key: 'hades',
      kicker: 'ETERNAL ECLIPSE · 冥府死神降臨',
      quote: '「死亡並非終結，而是本皇統治的開端……聆聽冥河魂潮的哀鳴吧！」',
      primary: '#a855f7',
      secondary: '#4c1d95',
      accent: '#e879f9',
      bgDark: '#0c0419',
      flash: '#f3e8ff'
    },
    surtur: {
      key: 'surtur',
      kicker: 'RAGNAROK APOCALYPSE · 諸神黃昏裂界',
      quote: '「末日魔劍已出鞘！今日便是諸神黃昏——整個世界都將隨烈焰崩毀！！」',
      primary: '#ef4444',
      secondary: '#f59e0b',
      accent: '#fef08a',
      bgDark: '#1b0404',
      flash: '#fee2e2'
    },
    oberon: {
      key: 'oberon',
      kicker: 'MIDSUMMER AURORA · 永恆仙境展開',
      quote: '「美夢該醒了，旅人們——在永恆極光與星林幻境中永遠迷失吧！」',
      primary: '#34d399',
      secondary: '#ec4899',
      accent: '#fbcfe8',
      bgDark: '#061317',
      flash: '#ecfdf5'
    },
    nyarlathotep: {
      key: 'nyarlathotep',
      kicker: 'OUTER CHAOS SINGULARITY · 混沌維度崩壞',
      quote: '「呵呵呵……星穹、法則、理智——全部在千面混沌的凝視下化作虛無吧！！」',
      primary: '#c084fc',
      secondary: '#f43f5e',
      accent: '#38bdf8',
      bgDark: '#090314',
      flash: '#fae8ff'
    },
    nidhogg: {
      key: 'nidhogg',
      kicker: 'VOID SINGULARITY · 虛空黑龍終焉',
      quote: '「吾乃啃噬世界之根的終焉黑龍——連星光也將被黑洞吞噬殆盡！！」',
      primary: '#9333ea',
      secondary: '#e11d48',
      accent: '#fde047',
      bgDark: '#07020d',
      flash: '#f5d0fe'
    },
    nian_king: {
      key: 'nian_king',
      kicker: 'LUNAR NEW YEAR CATACLYSM · 赤焰太歲年獸覺醒',
      quote: '「吼啊啊啊——！！連新春爆竹也鎮不住本王的太歲怒火！天庭神明與凡人一同化為灰燼吧！！」',
      primary: '#ef4444',
      secondary: '#f59e0b',
      accent: '#fef08a',
      bgDark: '#1f0404',
      flash: '#fef08a'
    }
  };

  function resolveBossTheme(enemy) {
    const id = (enemy && (enemy.cardId || enemy.id)) || '';
    const name = (enemy && enemy.name) || '';
    if (id.includes('nian') || name.includes('年獸')) return BOSS_THEMES.nian_king;
    if (id.includes('dracula') || name.includes('德古拉')) return BOSS_THEMES.dracula;
    if (id.includes('lilith') || name.includes('尤格德拉') || name.includes('樹皇')) return BOSS_THEMES.yggdrasil;
    if (id.includes('bahamut') || name.includes('巴哈姆特')) return BOSS_THEMES.bahamut;
    if (id.includes('lucifer') || name.includes('奧林匹亞') || name.includes('獅鷲')) return BOSS_THEMES.olympia;
    if (id.includes('leviathan') || name.includes('利維坦')) return BOSS_THEMES.leviathan;
    if (id.includes('hyperion') || name.includes('海伯利昂')) return BOSS_THEMES.hyperion;
    if (id.includes('hades') || name.includes('黑帝斯')) return BOSS_THEMES.hades;
    if (id.includes('surtur') || name.includes('蘇爾特爾')) return BOSS_THEMES.surtur;
    if (id.includes('oberon') || name.includes('奧伯龍')) return BOSS_THEMES.oberon;
    if (id.includes('nyarlathotep') || name.includes('奈亞拉托提普')) return BOSS_THEMES.nyarlathotep;
    if (id.includes('nidhogg') || name.includes('尼德霍格') || name.includes('黑龍王')) return BOSS_THEMES.nidhogg;
    return BOSS_THEMES.dracula;
  }

  class BossPhase2VfxEngine {
    constructor(canvasEl) {
      this.canvas = canvasEl;
      this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
      this.rafId = null;
      this.w = window.innerWidth;
      this.h = window.innerHeight;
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

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.ctx) this.ctx.clearRect(0, 0, this.w, this.h);
      if (this.canvas && this.canvas.width > 1) {
        this.canvas.width = 1;
        this.canvas.height = 1;
      }
    }

    start(themeKey, durationMs = 2850) {
      if (!this.canvas || !this.ctx) return;
      this.stop();
      this._resize();
      const theme = BOSS_THEMES[themeKey] || BOSS_THEMES.dracula;
      const seed = this._buildSeed(theme.key);
      const startTs = performance.now();

      const loop = (now) => {
        if (document.hidden) {
          this.stop();
          return;
        }
        const elapsed = now - startTs;
        const t = Math.min(1, elapsed / durationMs);
        this.ctx.clearRect(0, 0, this.w, this.h);

        switch (theme.key) {
          case 'dracula':      this._drawDracula(t, theme, seed); break;
          case 'yggdrasil':    this._drawYggdrasil(t, theme, seed); break;
          case 'bahamut':      this._drawBahamut(t, theme, seed); break;
          case 'olympia':      this._drawOlympia(t, theme, seed); break;
          case 'leviathan':    this._drawLeviathan(t, theme, seed); break;
          case 'hyperion':     this._drawHyperion(t, theme, seed); break;
          case 'hades':        this._drawHades(t, theme, seed); break;
          case 'surtur':       this._drawSurtur(t, theme, seed); break;
          case 'oberon':       this._drawOberon(t, theme, seed); break;
          case 'nyarlathotep': this._drawNyarlathotep(t, theme, seed); break;
          case 'nidhogg':      this._drawNidhogg(t, theme, seed); break;
          case 'nian_king':    this._drawBahamut(t, theme, seed); break;
          default:             this._drawDracula(t, theme, seed);
        }

        if (t < 1) {
          this.rafId = requestAnimationFrame(loop);
        } else {
          this.stop();
        }
      };
      this.rafId = requestAnimationFrame(loop);
    }

    _buildSeed(key) {
      const randItems = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
      const w = this.w;
      const h = this.h;
      const cx = w * 0.5;
      const cy = h * 0.45;

      // Common radial burst embers
      const burst = randItems(90, () => {
        const ang = Math.random() * Math.PI * 2;
        return { ang, spd: 120 + Math.random() * 580, size: 2 + Math.random() * 6, phase: Math.random() * 6.28 };
      });

      if (key === 'dracula') {
        const bats = randItems(34, () => {
          const ang = Math.random() * Math.PI * 2;
          return { ang, spd: 180 + Math.random() * 520, scale: 0.7 + Math.random() * 1.1, flap: Math.random() * 6.28, delay: Math.random() * 0.28 };
        });
        return { cx, cy, burst, bats };
      }
      if (key === 'yggdrasil') {
        const vines = randItems(12, (i) => {
          const ang = (i / 12) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
          return { ang, wig: 18 + Math.random() * 34, freq: 3 + Math.random() * 3, thick: 6 + Math.random() * 8 };
        });
        const spores = randItems(70, () => ({ x: Math.random() * w, y: Math.random() * h, vy: 40 + Math.random() * 140, r: 2 + Math.random() * 6, purple: Math.random() < 0.45 }));
        return { cx, cy, burst, vines, spores };
      }
      if (key === 'bahamut' || key === 'nian_king') {
        const pillars = randItems(9, (i) => ({ x: w * (0.08 + i * 0.105), width: 32 + Math.random() * 44, delay: Math.abs(i - 4) * 0.04 }));
        return { cx, cy, burst, pillars };
      }
      if (key === 'olympia') {
        const bolts = randItems(10, (i) => {
          const sx = w * (0.08 + i * 0.09);
          const pts = [{ x: sx, y: 0 }];
          let cur = sx;
          for (let k = 1; k <= 12; k++) {
            cur += (Math.random() - 0.5) * 72;
            pts.push({ x: cur, y: (h * k) / 12 });
          }
          return { pts, delay: (i % 5) * 0.06 };
        });
        const feathers = randItems(42, () => {
          const ang = Math.random() * Math.PI * 2;
          return { ang, spd: 140 + Math.random() * 460, rot: Math.random() * 6.28, size: 10 + Math.random() * 14 };
        });
        return { cx, cy, burst, bolts, feathers };
      }
      if (key === 'leviathan') {
        const cracks = randItems(16, (i) => {
          const ang = (i / 16) * Math.PI * 2;
          const pts = [{ x: cx, y: cy }];
          let r = 20;
          let a = ang;
          for (let k = 0; k < 8; k++) {
            r += Math.max(w, h) * 0.085;
            a += (Math.random() - 0.5) * 0.28;
            pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
          }
          return pts;
        });
        const shards = randItems(64, () => {
          const ang = Math.random() * Math.PI * 2;
          return { ang, spd: 140 + Math.random() * 540, size: 8 + Math.random() * 18, spin: (Math.random() - 0.5) * 8 };
        });
        return { cx, cy, burst, cracks, shards };
      }
      if (key === 'hyperion') {
        const beams = randItems(8, (i) => ({ ang: (i / 8) * Math.PI * 2 + 0.2, width: 10 + (i % 2) * 10 }));
        const glitches = randItems(18, () => ({ y: Math.random() * h, h: 4 + Math.random() * 18, speed: 120 + Math.random() * 400 }));
        return { cx, cy, burst, beams, glitches };
      }
      if (key === 'hades') {
        const souls = randItems(54, () => ({
          x: Math.random() * w,
          y: h + Math.random() * 160,
          spd: 140 + Math.random() * 260,
          sway: 20 + Math.random() * 45,
          r: 4 + Math.random() * 10,
          phase: Math.random() * 6.28
        }));
        return { cx, cy, burst, souls };
      }
      if (key === 'surtur') {
        const meteors = randItems(18, () => ({
          x0: Math.random() * w * 1.3,
          y0: -60 - Math.random() * 220,
          spd: 420 + Math.random() * 420,
          size: 8 + Math.random() * 16,
          delay: Math.random() * 0.45
        }));
        return { cx, cy, burst, meteors };
      }
      if (key === 'oberon') {
        const butterflies = randItems(34, () => {
          const ang = Math.random() * Math.PI * 2;
          return { ang, spd: 120 + Math.random() * 420, size: 8 + Math.random() * 11, phase: Math.random() * 6.28, hue: Math.random() < 0.5 ? '#34d399' : '#f472b6' };
        });
        return { cx, cy, burst, butterflies };
      }
      if (key === 'nyarlathotep') {
        const eyes = randItems(14, (i) => {
          const ang = (i / 14) * Math.PI * 2 + 0.15;
          const dist = Math.min(w, h) * (0.28 + (i % 3) * 0.14);
          return { x: cx + Math.cos(ang) * dist, y: cy + Math.sin(ang) * dist * 0.72, r: 18 + (i % 4) * 9, delay: (i % 5) * 0.05 };
        });
        return { cx, cy, burst, eyes };
      }
      // nidhogg
      const runes = randItems(48, () => ({
        ang: Math.random() * Math.PI * 2,
        r0: 260 + Math.random() * 420,
        size: 4 + Math.random() * 9,
        spin: 2 + Math.random() * 3
      }));
      return { cx, cy, burst, runes };
    }

    _drawRadialBurst(t, theme, burst, cx, cy, startT = 0.55) {
      if (t < startT) return;
      const bt = (t - startT) / (1 - startT);
      const ctx = this.ctx;
      const fade = Math.max(0, 1 - bt * 0.9);

      // Expanding twin shockwaves
      [0, 0.08].forEach((d, idx) => {
        if (bt < d) return;
        const st = (bt - d) / (1 - d);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - st) * 0.85;
        ctx.strokeStyle = idx === 0 ? theme.accent : theme.primary;
        ctx.shadowColor = theme.primary;
        ctx.shadowBlur = 24;
        ctx.lineWidth = (10 - idx * 4) * (1 - st);
        ctx.beginPath();
        ctx.arc(cx, cy, 40 + st * Math.max(this.w, this.h) * 0.75, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      for (const p of burst) {
        const dist = p.spd * Math.pow(bt, 0.72);
        const px = cx + Math.cos(p.ang) * dist;
        const py = cy + Math.sin(p.ang) * dist;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.fillStyle = p.size > 5 ? theme.accent : theme.primary;
        ctx.shadowColor = theme.primary;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1.2, p.size * (1 - bt * 0.55)), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 1. 🦇 CH1 DRACULA — Giant Blood Moon Eclipse + Vampire Bat Swarm + Crimson Rain
    _drawDracula(t, theme, seed) {
      const ctx = this.ctx;
      const { cx, cy, bats, burst } = seed;
      const moonR = Math.min(this.w, this.h) * (0.28 + t * 0.12);

      // Rising Colossal Blood Moon
      ctx.save();
      const mg = ctx.createRadialGradient(cx, cy - 20, moonR * 0.15, cx, cy - 20, moonR * 1.45);
      mg.addColorStop(0, '#fda4af');
      mg.addColorStop(0.45, '#e11d48');
      mg.addColorStop(0.75, '#881337');
      mg.addColorStop(1, 'transparent');
      ctx.fillStyle = mg;
      ctx.globalAlpha = Math.min(1, t * 2.2) * 0.92;
      ctx.beginPath();
      ctx.arc(cx, cy - 20, moonR * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Blood Moon Core + Shadow Eclipse passing over it!
      ctx.fillStyle = '#9f1239';
      ctx.beginPath();
      ctx.arc(cx, cy - 20, moonR * 0.72, 0, Math.PI * 2);
      ctx.fill();
      if (t < 0.6) {
        const ecOff = (0.55 - t) * moonR * 1.4;
        ctx.fillStyle = '#0c0206';
        ctx.beginPath();
        ctx.arc(cx + ecOff, cy - 20, moonR * 0.68, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Shattering Gothic Crimson Chains radiating across screen
      ctx.save();
      ctx.strokeStyle = '#fb7185';
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 4;
      ctx.globalAlpha = t < 0.56 ? Math.min(0.85, t * 2) : Math.max(0, 1 - (t - 0.56) * 3.2);
      for (let c = 0; c < 6; c++) {
        const a = (c / 6) * Math.PI * 2 + 0.3;
        ctx.setLineDash([16, 10]);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * this.w * 0.7, cy + Math.sin(a) * this.h * 0.7);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();

      // Swarm of 34 Crimson Vampire Bats bursting outward!
      for (const b of bats) {
        const bt = (t - 0.16 - b.delay * 0.5) / 0.72;
        if (bt <= 0 || bt >= 1) continue;
        const dist = b.spd * bt;
        const bx = cx + Math.cos(b.ang) * dist;
        const by = cy + Math.sin(b.ang) * dist - Math.sin(bt * Math.PI) * 35;
        const wing = Math.sin(t * 36 + b.flap) * 10;
        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(b.scale, b.scale);
        ctx.globalAlpha = Math.sin(bt * Math.PI);
        ctx.fillStyle = '#1f030b';
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-12, -12 + wing, -22, wing);
        ctx.quadraticCurveTo(-10, 6, 0, 5);
        ctx.quadraticCurveTo(10, 6, 22, wing);
        ctx.quadraticCurveTo(12, -12 + wing, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      this._drawRadialBurst(t, theme, burst, cx, cy, 0.56);
    }

    // 2. 🌿 CH2 YGGDRASIL — Snaking Black-Emerald Thorny World-Tree Roots + Toxic Spores
    _drawYggdrasil(t, theme, seed) {
      const ctx = this.ctx;
      const { cx, cy, vines, spores, burst } = seed;

      // Corrupt emerald-violet forest pulse behind center
      const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(this.w, this.h) * 0.65);
      bg.addColorStop(0, 'rgba(34, 197, 94, 0.45)');
      bg.addColorStop(0.5, 'rgba(126, 34, 206, 0.32)');
      bg.addColorStop(1, 'transparent');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, this.w, this.h);

      // 12 Giant Thorny Vines erupting from all edges toward center then blooming outward!
      const reach = Math.min(1, t * 2.1);
      for (const v of vines) {
        const edgeR = Math.max(this.w, this.h) * 0.72;
        const sx = cx + Math.cos(v.ang) * edgeR;
        const sy = cy + Math.sin(v.ang) * edgeR;
        ctx.save();
        ctx.strokeStyle = '#166534';
        ctx.shadowColor = '#4ade80';
        ctx.shadowBlur = 18;
        ctx.lineWidth = v.thick * (1 - t * 0.25);
        ctx.lineCap = 'round';
        ctx.beginPath();
        const segs = 16;
        const maxSeg = Math.floor(segs * reach);
        for (let k = 0; k <= maxSeg; k++) {
          const f = k / segs;
          const bx = sx + (cx - sx) * f;
          const by = sy + (cy - sy) * f;
          const perp = Math.sin(f * Math.PI * v.freq + t * 8) * v.wig * (1 - f * 0.5);
          const px = bx - Math.sin(v.ang) * perp;
          const py = by + Math.cos(v.ang) * perp;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        // Glowing lime vein core
        ctx.strokeStyle = '#a3e635';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Rising luminescent toxic spores
      for (const sp of spores) {
        const sy = (sp.y - t * sp.vy * 3 + this.h * 2) % this.h;
        ctx.save();
        ctx.fillStyle = sp.purple ? '#c084fc' : '#86efac';
        ctx.shadowColor = sp.purple ? '#9333ea' : '#22c55e';
        ctx.shadowBlur = 12;
        ctx.globalAlpha = 0.75 * Math.sin(t * Math.PI);
        ctx.beginPath();
        ctx.arc(sp.x + Math.sin(t * 7 + sp.r) * 18, sy, sp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      this._drawRadialBurst(t, theme, burst, cx, cy, 0.56);
    }

    // 3. 🔥 CH3 BAHAMUT — Erupting Dragonfire Pillars + Colossal Blazing Dragon Wings
    _drawBahamut(t, theme, seed) {
      const ctx = this.ctx;
      const { cx, cy, pillars, burst } = seed;

      // 9 Roaring Vertical Pillars of Molten Dragonfire
      for (const p of pillars) {
        const pt = Math.max(0, Math.min(1, (t - p.delay) / 0.7));
        if (pt <= 0) continue;
        const hFire = this.h * Math.min(1.1, pt * 1.6);
        const fade = pt < 0.7 ? 1 : Math.max(0, (1 - pt) / 0.3);
        const g = ctx.createLinearGradient(p.x, this.h, p.x, this.h - hFire);
        g.addColorStop(0, '#fef08a');
        g.addColorStop(0.35, '#f97316');
        g.addColorStop(0.75, '#dc2626');
        g.addColorStop(1, 'transparent');
        ctx.save();
        ctx.globalAlpha = fade * 0.85;
        ctx.fillStyle = g;
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 24;
        ctx.fillRect(p.x - p.width * 0.5, this.h - hFire, p.width, hFire);
        ctx.restore();
      }

      // Colossal Spreading Blazing Dragon Wings erupting behind Bahamut!
      if (t >= 0.35) {
        const wt = Math.min(1, (t - 0.35) / 0.42);
        const wSpan = this.w * 0.44 * wt;
        [-1, 1].forEach((side) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(side, 1);
          ctx.globalAlpha = Math.min(0.92, wt * 1.4) * (t > 0.85 ? (1 - t) / 0.15 : 1);
          const wg = ctx.createLinearGradient(0, 0, wSpan, -140);
          wg.addColorStop(0, '#fef08a');
          wg.addColorStop(0.5, '#f97316');
          wg.addColorStop(1, 'rgba(220, 38, 38, 0.15)');
          ctx.fillStyle = wg;
          ctx.shadowColor = '#f97316';
          ctx.shadowBlur = 32;
          ctx.beginPath();
          ctx.moveTo(20, 10);
          ctx.quadraticCurveTo(wSpan * 0.45, -180 * wt, wSpan, -135 * wt);
          ctx.quadraticCurveTo(wSpan * 0.78, -20, wSpan * 0.9, 65 * wt);
          ctx.quadraticCurveTo(wSpan * 0.45, 25, 20, 50);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
      }

      this._drawRadialBurst(t, theme, burst, cx, cy, 0.56);
    }

    // 4. ⚡ CH4 OLYMPIA — Heavenly Sunrays + 10 Divine Thunderbolts + Golden Angel Feathers
    _drawOlympia(t, theme, seed) {
      const ctx = this.ctx;
      const { cx, cy, bolts, feathers, burst } = seed;

      // Rotating Sacred Golden God-Rays
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 1.2);
      for (let r = 0; r < 16; r++) {
        const a = (r / 16) * Math.PI * 2;
        ctx.fillStyle = r % 2 === 0 ? 'rgba(254, 240, 138, 0.22)' : 'rgba(56, 189, 248, 0.12)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, Math.max(this.w, this.h) * 0.75, a, a + 0.11);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 10 Jagged Heavenly Thunderbolts striking down!
      for (const b of bolts) {
        const bt = (t - b.delay) / 0.55;
        if (bt <= 0 || bt >= 1) continue;
        const flash = Math.sin(bt * Math.PI);
        ctx.save();
        ctx.globalAlpha = flash;
        ctx.strokeStyle = '#38bdf8';
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 24;
        ctx.lineWidth = 7 * flash;
        ctx.beginPath();
        b.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.6 * flash;
        ctx.stroke();
        ctx.restore();
      }

      // 42 Radiant Golden Feathers bursting across viewport
      if (t >= 0.42) {
        const ft = (t - 0.42) / 0.58;
        for (const f of feathers) {
          const dist = f.spd * Math.pow(ft, 0.78);
          const fx = cx + Math.cos(f.ang) * dist;
          const fy = cy + Math.sin(f.ang) * dist;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(f.rot + ft * 4);
          ctx.globalAlpha = Math.max(0, 1 - ft * 0.9);
          ctx.fillStyle = '#fef08a';
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.ellipse(0, 0, f.size, f.size * 0.34, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      this._drawRadialBurst(t, theme, burst, cx, cy, 0.56);
    }

    // 5. ❄ CH5 LEVIATHAN — Abyssal Whirlpool + Full-Screen Glacier Ice Fractures Shattering!
    _drawLeviathan(t, theme, seed) {
      const ctx = this.ctx;
      const { cx, cy, cracks, shards, burst } = seed;

      // Swirling Deep-Sea Ice Maelstrom
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 5.2);
      for (let ring = 1; ring <= 6; ring++) {
        ctx.strokeStyle = ring % 2 === 0 ? '#38bdf8' : '#e0f2fe';
        ctx.globalAlpha = 0.45 * (1 - ring * 0.1);
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, ring * 68, 0, Math.PI * 1.5);
        ctx.stroke();
      }
      ctx.restore();

      // Spreading Glacial Ice Cracks across entire glass screen (0.0 -> 0.58)
      const crackP = Math.min(1, t / 0.52);
      const crackAlpha = t < 0.58 ? 0.92 : Math.max(0, 1 - (t - 0.58) * 3);
      for (const pts of cracks) {
        const maxK = Math.max(1, Math.floor(pts.length * crackP));
        ctx.save();
        ctx.globalAlpha = crackAlpha;
        ctx.strokeStyle = '#7dd3fc';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        for (let k = 0; k < maxK; k++) {
          if (k === 0) ctx.moveTo(pts[k].x, pts[k].y); else ctx.lineTo(pts[k].x, pts[k].y);
        }
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      // Shattering Diamond Ice Shards exploding outward! (0.52 -> 1.0)
      if (t >= 0.52) {
        const st = (t - 0.52) / 0.48;
        for (const sh of shards) {
          const dist = sh.spd * st;
          const sx = cx + Math.cos(sh.ang) * dist;
          const sy = cy + Math.sin(sh.ang) * dist;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(st * sh.spin);
          ctx.globalAlpha = Math.max(0, 1 - st * 0.9);
          ctx.fillStyle = '#e0f2fe';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -sh.size);
          ctx.lineTo(sh.size * 0.48, 0);
          ctx.lineTo(0, sh.size);
          ctx.lineTo(-sh.size * 0.48, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      this._drawRadialBurst(t, theme, burst, cx, cy, 0.56);
    }

    // 6. 🤖 CH6 HYPERION — Cybernetic HUD Targeting Grid + Glitch Scanlines + 8 Plasma Beams
    _drawHyperion(t, theme, seed) {
      const ctx = this.ctx;
      const { cx, cy, beams, glitches, burst } = seed;

      // Digital Cyan Targeting Grid + Spinning Lock-On Rings
      ctx.save();
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
      ctx.lineWidth = 1;
      for (let x = 0; x < this.w; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.h); ctx.stroke();
      }
      for (let y = 0; y < this.h; y += 64) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.w, y); ctx.stroke();
      }
      ctx.restore();

      // Horizontal Cyber Glitch Bars
      for (const gl of glitches) {
        const gx = ((t * gl.speed * 4) % (this.w + 300)) - 150;
        ctx.fillStyle = 'rgba(103, 232, 249, 0.22)';
        ctx.fillRect(gx, gl.y, 140 + (gl.h * 8), gl.h);
      }

      // 8 Converging Plasma Railgun Beams charging the central reactor!
      const beamAlpha = t < 0.62 ? Math.min(1, t * 2.5) : Math.max(0, 1 - (t - 0.62) * 3.5);
      for (const b of beams) {
        const r = Math.max(this.w, this.h) * 0.72;
        const ang = b.ang + t * 0.9;
        ctx.save();
        ctx.globalAlpha = beamAlpha;
        ctx.strokeStyle = '#06b6d4';
        ctx.shadowColor = '#67e8f9';
        ctx.shadowBlur = 22;
        ctx.lineWidth = b.width * (0.5 + 0.5 * Math.sin(t * 32));
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }

      this._drawRadialBurst(t, theme, burst, cx, cy, 0.56);
    }

    // 7. 🌑 CH7 HADES — Black-Violet Solar Eclipse + Rising Underworld Souls + Giant Reaper Scythe Slash!
    _drawHades(t, theme, seed) {
      const ctx = this.ctx;
      const { cx, cy, souls, burst } = seed;

      // Blazing Violet Corona Eclipse
      const r = Math.min(this.w, this.h) * 0.3;
      const cg = ctx.createRadialGradient(cx, cy, r * 0.68, cx, cy, r * 1.55);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.25, '#c084fc');
      cg.addColorStop(0.6, '#581c87');
      cg.addColorStop(1, 'transparent');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(cx, cy, r * 1.55, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#05010c';
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2); ctx.fill();

      // Rising Ghostly Underworld Soul Wisps
      for (const s of souls) {
        const sy = s.y - t * s.spd * 2.4;
        const sx = s.x + Math.sin(t * 7 + s.phase) * s.sway;
        ctx.save();
        ctx.fillStyle = '#e879f9';
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 16;
        ctx.globalAlpha = 0.72;
        ctx.beginPath(); ctx.arc(sx, sy, s.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Colossal Sweeping Spectral Reaper Scythe Cleave across the entire screen!
      if (t >= 0.42 && t < 0.85) {
        const st = (t - 0.42) / 0.43;
        ctx.save();
        ctx.globalAlpha = Math.sin(st * Math.PI);
        ctx.strokeStyle = '#e879f9';
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 36;
        ctx.lineWidth = 28 * (1 - st * 0.5);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy + 180, this.w * 0.55, Math.PI * 1.15, Math.PI * (1.15 + st * 0.72));
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.restore();
      }

      this._drawRadialBurst(t, theme, burst, cx, cy, 0.56);
    }

    // 8. ⚔ CH8 SURTUR — Giant Descending Flaming Twilight Greatsword + Apocalyptic Meteor Rain
    _drawSurtur(t, theme, seed) {
      const ctx = this.ctx;
      const { cx, cy, meteors, burst } = seed;

      // Apocalyptic Diagonal Meteor Rain
      for (const m of meteors) {
        const mt = (t - m.delay) / 0.65;
        if (mt <= 0 || mt >= 1) continue;
        const mx = m.x0 - mt * m.spd * 0.75;
        const my = m.y0 + mt * m.spd * 1.15;
        ctx.save();
        const tg = ctx.createLinearGradient(mx + 65, my - 95, mx, my);
        tg.addColorStop(0, 'transparent');
        tg.addColorStop(1, '#fef08a');
        ctx.strokeStyle = tg;
        ctx.lineWidth = m.size * 0.9;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(mx + 65, my - 95); ctx.lineTo(mx, my); ctx.stroke();
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath(); ctx.arc(mx, my, m.size * 0.7, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Colossal Vertical Flaming Ragnarok Greatsword crashing down screen center!
      const drop = Math.min(1, t / 0.52);
      const swY = -this.h * 0.6 + drop * (this.h * 1.08);
      ctx.save();
      ctx.translate(cx, swY);
      ctx.globalAlpha = t < 0.72 ? 0.95 : Math.max(0, (1 - t) / 0.28);
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 40;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-26, -260); ctx.lineTo(26, -260); ctx.lineTo(18, 120); ctx.lineTo(0, 175); ctx.lineTo(-18, 120);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-92, -280, 184, 24);
      ctx.restore();

      this._drawRadialBurst(t, theme, burst, cx, cy, 0.56);
    }

    // 9. 🦋 CH9 OBERON — Celestial Aurora Ribbons + Luminous Fairy Butterfly Kaleidoscope
    _drawOberon(t, theme, seed) {
      const ctx = this.ctx;
      const { cx, cy, butterflies, burst } = seed;

      // Sweeping Celestial Aurora Curtains
      for (let band = 0; band < 4; band++) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.strokeStyle = band % 2 === 0 ? '#34d399' : '#f472b6';
        ctx.shadowColor = band % 2 === 0 ? '#10b981' : '#ec4899';
        ctx.shadowBlur = 32;
        ctx.lineWidth = 42;
        ctx.beginPath();
        for (let x = 0; x <= this.w; x += 40) {
          const y = this.h * (0.2 + band * 0.16) + Math.sin(x * 0.008 + t * 5 + band) * 58;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Spiraling Luminous Fairy Butterflies
      for (const bf of butterflies) {
        const dist = bf.spd * Math.pow(t, 0.85);
        const ang = bf.ang + t * 2.1;
        const bx = cx + Math.cos(ang) * dist;
        const by = cy + Math.sin(ang) * dist;
        const flap = 0.4 + 0.6 * Math.abs(Math.sin(t * 24 + bf.phase));
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(ang);
        ctx.fillStyle = bf.hue;
        ctx.shadowColor = bf.hue;
        ctx.shadowBlur = 16;
        ctx.globalAlpha = Math.sin(t * Math.PI);
        ctx.beginPath(); ctx.ellipse(-bf.size * 0.5, 0, bf.size * flap, bf.size * 0.65, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(bf.size * 0.5, 0, bf.size * flap, bf.size * 0.65, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      this._drawRadialBurst(t, theme, burst, cx, cy, 0.56);
    }

    // 10. 👁 CH10 NYARLATHOTEP — Reality-Shattering Void Rifts + 14 Unblinking Cosmic Eyes
    _drawNyarlathotep(t, theme, seed) {
      const ctx = this.ctx;
      const { cx, cy, eyes, burst } = seed;

      // Swirling Prismatic Void Singularity Spiral
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 3.8);
      for (let arm = 0; arm < 8; arm++) {
        ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = arm % 2 === 0 ? '#c084fc' : '#f43f5e';
        ctx.globalAlpha = 0.52;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(120, -110, 290, 120, 560, -80);
        ctx.stroke();
      }
      ctx.restore();

      // 14 Unblinking Eldritch Eyes opening across the starfield!
      for (const e of eyes) {
        const et = Math.max(0, Math.min(1, (t - e.delay) / 0.35));
        if (et <= 0) continue;
        const open = Math.sin(Math.min(1, et) * Math.PI * 0.5) * (t > 0.85 ? (1 - t) / 0.15 : 1);
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.globalAlpha = open;
        ctx.fillStyle = '#fae8ff';
        ctx.strokeStyle = '#c084fc';
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-e.r, 0);
        ctx.quadraticCurveTo(0, -e.r * 0.72 * open, e.r, 0);
        ctx.quadraticCurveTo(0, e.r * 0.72 * open, -e.r, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Glowing vertical slit pupil
        ctx.fillStyle = '#be123c';
        ctx.beginPath();
        ctx.ellipse(0, 0, e.r * 0.2, e.r * 0.45 * open, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      this._drawRadialBurst(t, theme, burst, cx, cy, 0.56);
    }

    // 11. 🐉 HELL SPECIAL NIDHOGG — Gravity Black Hole Implosion + Black-Gold Dragon Cataclysm
    _drawNidhogg(t, theme, seed) {
      const ctx = this.ctx;
      const { cx, cy, runes, burst } = seed;

      // Imploding Gravity Black Hole & Blazing Accretion Disk
      const bhR = t < 0.56 ? (44 + t * 220) : Math.max(18, 168 * (1 - (t - 0.56) * 1.4));
      const ag = ctx.createRadialGradient(cx, cy, bhR * 0.5, cx, cy, bhR * 2.1);
      ag.addColorStop(0, '#000000');
      ag.addColorStop(0.45, '#9333ea');
      ag.addColorStop(0.7, '#fde047');
      ag.addColorStop(1, 'transparent');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(cx, cy, bhR * 2.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#030106';
      ctx.beginPath(); ctx.arc(cx, cy, bhR * 0.62, 0, Math.PI * 2); ctx.fill();

      // Golden World-Tree Runes violently sucked into the Black Hole (0 -> 0.56)
      if (t < 0.6) {
        const pull = t / 0.56;
        for (const rn of runes) {
          const r = rn.r0 * (1 - pull * 0.92);
          const a = rn.ang + pull * rn.spin * 2.6;
          ctx.save();
          ctx.fillStyle = '#fde047';
          ctx.shadowColor = '#9333ea';
          ctx.shadowBlur = 14;
          ctx.globalAlpha = 1 - pull * 0.4;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, rn.size * (1 - pull * 0.5), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      this._drawRadialBurst(t, theme, burst, cx, cy, 0.56);
    }
  }

  NS.BOSS_TRANSFORM_THEMES = BOSS_THEMES;
  NS.resolveBossTransformTheme = resolveBossTheme;
  NS.BossPhase2VfxEngine = BossPhase2VfxEngine;
})(window.AetherSpire);
