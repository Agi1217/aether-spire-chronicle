/* =========================================================================
   Aether Spire - 《天官賜福・新春神祇賀歲典藏》專屬十層寶塔仙山動態煙火地圖
   - Full-bleed 800×1280 Xianxia Mountain Sanctuary + 10-Story Chinese Pagoda
   - Aspect-locked 10 clickable floor nodes (1..10) with cleared seals & active halo
   - GPU-Safe Dual-Flank 2D Canvas Chinese New Year Fireworks Particle Engine
     (DPR <= 1.5, zero shadowBlur, particle pool cap <= 220, instant RAM release on hide)
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const LAST_CNY_FLOOR_KEY = 'aether_cny_pagoda_last_floor_v1';

  // Exact pixel-verified centers (% of 800x1280 locked pagoda stage) for Floors 1..10
  // labelSide indicates which side the painted "第X關" banner sits on so badges never overlap text!
  const PAGODA_NODE_LAYOUT = [
    { order: 1,  x: 49.4, y: 79.3, size: 11.2, labelSide: 'right' },
    { order: 2,  x: 53.3, y: 73.7, size: 8.8,  labelSide: 'right' },
    { order: 3,  x: 40.2, y: 69.2, size: 8.8,  labelSide: 'left'  },
    { order: 4,  x: 49.4, y: 64.1, size: 8.8,  labelSide: 'right' },
    { order: 5,  x: 57.6, y: 59.3, size: 8.8,  labelSide: 'right' },
    { order: 6,  x: 49.4, y: 54.4, size: 8.8,  labelSide: 'left'  },
    { order: 7,  x: 57.6, y: 49.7, size: 8.8,  labelSide: 'right' },
    { order: 8,  x: 49.4, y: 45.2, size: 8.8,  labelSide: 'left'  },
    { order: 9,  x: 57.6, y: 40.8, size: 8.8,  labelSide: 'right' },
    { order: 10, x: 49.4, y: 36.1, size: 9.4,  labelSide: 'right' }
  ];

  // Festive Chinese New Year Firework Palettes
  const FW_PALETTES = [
    { name: 'crimson_gold',  core: '#fff7d6', primary: '#ff3b30', secondary: '#ffd700', trail: '#ff9f1c' },
    { name: 'imperial_gold', core: '#ffffff', primary: '#ffd700', secondary: '#ff7b00', trail: '#ffe58f' },
    { name: 'jade_gold',     core: '#ecfdf5', primary: '#34d399', secondary: '#fde047', trail: '#6ee7b7' },
    { name: 'peony_rose',    core: '#fff1f2', primary: '#fb7185', secondary: '#facc15', trail: '#f472b6' },
    { name: 'celestial_mix', core: '#ffffff', primary: '#38bdf8', secondary: '#fbbf24', trail: '#93c5fd' }
  ];

  // =========================================================================
  // GPU-Safe Dual-Flank 2D Canvas Fireworks Engine (Zero shadowBlur, Cap 220)
  // =========================================================================
  class CnyFireworksEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d', { alpha: true }) : null;
      this.running = false;
      this.rafId = 0;
      this.lastTs = 0;
      this.nextLaunchAt = 0;
      this.sideToggle = 0;
      this.w = 0;
      this.h = 0;
      this.dpr = 1;
      this.rockets = [];
      this.particles = [];
      this.flashes = [];
      this.embers = [];
      this.maxParticles = 220;
      this._onResize = () => this.resize();
      this._onVis = () => {
        if (document.hidden) this.pauseLoopOnly();
        else if (this._wantedRunning && !this.running) this._resumeLoopOnly();
      };
      this._wantedRunning = false;
    }

    resize() {
      if (!this.canvas || !this.canvas.parentElement) return;
      const rect = this.canvas.parentElement.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || (window.innerWidth || 999) <= 768;
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      this.dpr = dpr;
      this.w = rect.width;
      this.h = rect.height;
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
      if (this.ctx) {
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    _seedEmbers() {
      this.embers = [];
      for (let i = 0; i < 22; i++) {
        const left = i % 2 === 0;
        this.embers.push({
          x: (left ? (0.04 + Math.random() * 0.24) : (0.72 + Math.random() * 0.24)) * Math.max(320, this.w),
          y: Math.random() * Math.max(520, this.h),
          vy: -(12 + Math.random() * 20),
          vx: (Math.random() - 0.5) * 10,
          r: 1.2 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          color: Math.random() < 0.65 ? '#fde047' : '#fb923c'
        });
      }
    }

    start() {
      if (!this.canvas || !this.ctx) return;
      this._wantedRunning = true;
      this.resize();
      this._seedEmbers();
      this.rockets.length = 0;
      this.particles.length = 0;
      this.flashes.length = 0;
      window.addEventListener('resize', this._onResize);
      document.addEventListener('visibilitychange', this._onVis);
      // Immediate celebratory twin-flank opening salvo!
      this.launchFlank('left');
      setTimeout(() => { if (this.running) this.launchFlank('right'); }, 260);
      this.nextLaunchAt = performance.now() + 900;
      this._resumeLoopOnly();
    }

    _resumeLoopOnly() {
      if (this.running || !this.canvas || !this.ctx) return;
      this.running = true;
      this.lastTs = performance.now();
      const loop = (ts) => {
        if (!this.running) return;
        const dt = Math.min(0.05, Math.max(0.008, (ts - this.lastTs) / 1000));
        this.lastTs = ts;
        this._update(ts, dt);
        this._render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    pauseLoopOnly() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    }

    stop() {
      this._wantedRunning = false;
      this.pauseLoopOnly();
      window.removeEventListener('resize', this._onResize);
      document.removeEventListener('visibilitychange', this._onVis);
      this.rockets.length = 0;
      this.particles.length = 0;
      this.flashes.length = 0;
      this.embers.length = 0;
      // Release GPU backing buffer immediately when leaving Pagoda map (Mobile Memory Shield!)
      if (this.canvas) {
        this.canvas.width = 0;
        this.canvas.height = 0;
      }
    }

    launchFlank(side) {
      if (this.w < 10 || this.h < 10) return;
      const isLeft = side === 'left';
      // Launch from left/right mountain valleys and burst in the open sky flanking the 10-story Pagoda
      const startX = this.w * (isLeft ? (0.09 + Math.random() * 0.16) : (0.75 + Math.random() * 0.16));
      const targetX = this.w * (isLeft ? (0.07 + Math.random() * 0.21) : (0.72 + Math.random() * 0.21));
      const targetY = this.h * (0.11 + Math.random() * 0.34);
      this.launchTo(startX, this.h * 0.86, targetX, targetY);
    }

    launchTo(sx, sy, tx, ty) {
      if (!this.running || this.rockets.length >= 6) return;
      const pal = FW_PALETTES[Math.floor(Math.random() * FW_PALETTES.length)];
      const styles = ['peony', 'willow', 'ring'];
      const style = styles[Math.floor(Math.random() * styles.length)];
      const dur = 0.58 + Math.random() * 0.28;
      this.rockets.push({
        sx, sy, tx, ty,
        x: sx, y: sy,
        px: sx, py: sy,
        t: 0, dur,
        pal, style
      });
    }

    _burst(x, y, pal, style) {
      this.flashes.push({ x, y, r: 8, maxR: 56 + Math.random() * 26, life: 0.24, maxLife: 0.24, color: pal.primary });
      const room = Math.max(0, this.maxParticles - this.particles.length);
      if (room < 8) return;

      if (style === 'ring') {
        const outerCount = Math.min(26, Math.floor(room * 0.6));
        const innerCount = Math.min(14, room - outerCount);
        const outerSpd = 88 + Math.random() * 34;
        const innerSpd = 46 + Math.random() * 18;
        for (let i = 0; i < outerCount; i++) {
          const ang = (i / outerCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
          const spd = outerSpd * (0.92 + Math.random() * 0.16);
          this.particles.push({
            x, y, px: x, py: y,
            vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
            drag: 0.955, grav: 44,
            life: 0.95 + Math.random() * 0.35, maxLife: 1.3,
            r: 2.3, color: pal.primary, core: pal.core, twinkle: true
          });
        }
        for (let i = 0; i < innerCount; i++) {
          const ang = (i / innerCount) * Math.PI * 2;
          this.particles.push({
            x, y, px: x, py: y,
            vx: Math.cos(ang) * innerSpd, vy: Math.sin(ang) * innerSpd,
            drag: 0.96, grav: 32,
            life: 0.78 + Math.random() * 0.25, maxLife: 1.03,
            r: 2.0, color: pal.secondary, core: pal.core, twinkle: false
          });
        }
      } else if (style === 'willow') {
        const count = Math.min(34, room);
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
          const spd = 48 + Math.random() * 78;
          this.particles.push({
            x, y, px: x, py: y,
            vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 14,
            drag: 0.945, grav: 68,
            life: 1.15 + Math.random() * 0.55, maxLife: 1.7,
            r: 2.0, color: '#ffd700', core: '#fffbe6', twinkle: true, willow: true
          });
        }
      } else {
        // Peony multi-shell burst
        const count = Math.min(38, room);
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 34 + Math.random() * 96;
          const isSec = i % 3 === 0;
          this.particles.push({
            x, y, px: x, py: y,
            vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
            drag: 0.952, grav: 48,
            life: 0.85 + Math.random() * 0.45, maxLife: 1.3,
            r: isSec ? 2.5 : 2.1,
            color: isSec ? pal.secondary : pal.primary,
            core: pal.core, twinkle: i % 2 === 0
          });
        }
      }
    }

    _update(ts, dt) {
      if (ts >= this.nextLaunchAt) {
        const side = (this.sideToggle++ % 2 === 0) ? 'left' : 'right';
        this.launchFlank(side);
        // 32% chance of festive synchronized twin-flank salvo!
        if (Math.random() < 0.32) {
          const other = side === 'left' ? 'right' : 'left';
          setTimeout(() => { if (this.running) this.launchFlank(other); }, 180 + Math.random() * 140);
        }
        this.nextLaunchAt = ts + 720 + Math.random() * 720;
      }

      // Rockets
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.px = r.x;
        r.py = r.y;
        r.t += dt;
        const p = Math.min(1, r.t / r.dur);
        const ease = 1 - Math.pow(1 - p, 2.2);
        r.x = r.sx + (r.tx - r.sx) * ease;
        r.y = r.sy + (r.ty - r.sy) * ease;
        if (p >= 1) {
          this._burst(r.tx, r.ty, r.pal, r.style);
          this.rockets.splice(i, 1);
        }
      }

      // Burst particles
      const dragPow = dt * 60;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.px = pt.x;
        pt.py = pt.y;
        const d = Math.pow(pt.drag, dragPow);
        pt.vx *= d;
        pt.vy = pt.vy * d + pt.grav * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      // Flashes
      for (let i = this.flashes.length - 1; i >= 0; i--) {
        const fl = this.flashes[i];
        fl.life -= dt;
        const p = 1 - Math.max(0, fl.life / fl.maxLife);
        fl.r = 10 + (fl.maxR - 10) * p;
        if (fl.life <= 0) this.flashes.splice(i, 1);
      }

      // Gentle upward golden embers on both flanks
      for (let i = 0; i < this.embers.length; i++) {
        const em = this.embers[i];
        em.phase += dt * 3.1;
        em.y += em.vy * dt;
        em.x += (em.vx + Math.sin(em.phase) * 9) * dt;
        if (em.y < -12) {
          const left = i % 2 === 0;
          em.y = this.h + 10;
          em.x = (left ? (0.04 + Math.random() * 0.24) : (0.72 + Math.random() * 0.24)) * this.w;
        }
      }
    }

    _render() {
      const ctx = this.ctx;
      if (!ctx) return;
      ctx.clearRect(0, 0, this.w, this.h);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1. Floating warm golden mountain lantern embers
      for (let i = 0; i < this.embers.length; i++) {
        const em = this.embers[i];
        const al = 0.22 + 0.34 * (0.5 + 0.5 * Math.sin(em.phase));
        ctx.globalAlpha = al;
        ctx.fillStyle = em.color;
        ctx.beginPath();
        ctx.arc(em.x, em.y, em.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Soft sky flash bloom on firework detonation
      for (let i = 0; i < this.flashes.length; i++) {
        const fl = this.flashes[i];
        const al = Math.max(0, fl.life / fl.maxLife) * 0.42;
        const grad = ctx.createRadialGradient(fl.x, fl.y, 2, fl.x, fl.y, fl.r);
        grad.addColorStop(0, '#fffbe6');
        grad.addColorStop(0.45, fl.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = al;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Ascending glowing firework rockets
      for (let i = 0; i < this.rockets.length; i++) {
        const r = this.rockets[i];
        const dx = r.x - r.px;
        const dy = r.y - r.py;
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = r.pal.trail;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(r.x - dx * 3.4, r.y - dy * 3.4);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#fffbe6';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Firework burst spark trails + crisp glowing heads
      for (let i = 0; i < this.particles.length; i++) {
        const pt = this.particles[i];
        const ratio = Math.max(0, pt.life / pt.maxLife);
        let alpha = Math.min(1, ratio * 1.45);
        if (pt.twinkle && ratio < 0.48 && ((i + Math.floor(pt.life * 28)) % 3 === 0)) {
          alpha *= 0.35;
        }
        const tailLen = pt.willow ? 3.8 : 2.3;
        const tx = pt.x - (pt.x - pt.px) * tailLen;
        const ty = pt.y - (pt.y - pt.py) * tailLen;

        ctx.globalAlpha = alpha * 0.72;
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = pt.r * (0.65 + ratio * 0.5);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();

        ctx.globalAlpha = alpha * 0.42;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * 1.85, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.core;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  // =========================================================================
  // CNY 10-Story Pagoda Interactive Map Controller
  // =========================================================================
  let fwEngine = null;
  let isOpen = false;
  let selectedOrder = 1;
  let bound = false;

  function getGame() {
    return NS.game || null;
  }

  function getStages() {
    return Array.isArray(NS.CNY_EVENT_STAGES) ? NS.CNY_EVENT_STAGES : [];
  }

  function computeDefaultOrder() {
    const stages = getStages();
    const clears = (NS.CnyEvent && NS.CnyEvent.getClears) ? NS.CnyEvent.getClears() : {};
    // Pick the lowest uncleared floor as the natural frontier target; if all 10 cleared, honor saved floor or Floor 10
    const nextUnclear = stages.find((st) => !clears[st.id]);
    if (nextUnclear) return nextUnclear.order;
    try {
      const saved = parseInt(localStorage.getItem(LAST_CNY_FLOOR_KEY) || '10', 10);
      if (saved >= 1 && saved <= stages.length) return saved;
    } catch (_) {}
    return stages.length || 1;
  }

  function renderNodes() {
    const host = document.getElementById('cny-pagoda-nodes');
    if (!host) return;
    const stages = getStages();
    const clears = (NS.CnyEvent && NS.CnyEvent.getClears) ? NS.CnyEvent.getClears() : {};
    const firstUnclear = stages.find((st) => !clears[st.id]);
    const frontierOrder = firstUnclear ? firstUnclear.order : stages.length;

    host.innerHTML = '';
    PAGODA_NODE_LAYOUT.forEach((loc) => {
      const st = stages.find((s) => s.order === loc.order);
      if (!st) return;
      const cleared = !!clears[st.id];
      const isSelected = selectedOrder === loc.order;
      const isFrontier = frontierOrder === loc.order && !cleared;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cny-pagoda-node ${isSelected ? 'is-selected' : ''} ${cleared ? 'is-cleared' : ''} ${isFrontier ? 'is-frontier' : ''} side-${loc.labelSide}`;
      btn.style.left = `${loc.x}%`;
      btn.style.top = `${loc.y}%`;
      btn.style.width = `${loc.size}%`;
      btn.dataset.order = String(loc.order);
      btn.setAttribute('aria-label', `第 ${loc.order} 關：${st.shortTitle}`);
      btn.title = `${st.title}（${st.diffTag || '高難'}）`;
      btn.innerHTML = `
        <span class="cpn-ring" aria-hidden="true"></span>
        ${cleared ? '<span class="cpn-clear-seal" title="已首通">✓</span>' : ''}
        ${isFrontier ? '<span class="cpn-frontier-pin" aria-hidden="true">挑戰</span>' : ''}
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
        selectStage(loc.order);
      });
      host.appendChild(btn);
    });

    const clearedCnt = stages.filter((st) => !!clears[st.id]).length;
    const progEl = document.getElementById('cny-pagoda-progress');
    if (progEl) progEl.textContent = `制霸進度 ${clearedCnt} / ${stages.length}`;
  }

  function renderSelectedDock() {
    const stages = getStages();
    const st = stages.find((s) => s.order === selectedOrder) || stages[0];
    if (!st) return;

    const clears = (NS.CnyEvent && NS.CnyEvent.getClears) ? NS.CnyEvent.getClears() : {};
    const done = !!clears[st.id];
    const bossWave = st.waves && st.waves[st.waves.length - 1];
    const boss = bossWave && bossWave.enemies && bossWave.enemies[0];
    const bossCard = NS.CARD_CATALOG && NS.CARD_CATALOG[st.rewardCardId];
    const thumb = bossCard
      ? (NS.getCardThumbUrl ? NS.getCardThumbUrl(bossCard.portrait) : bossCard.portrait)
      : (boss ? boss.portrait : '');

    const imgEl = document.getElementById('cny-dock-boss-img');
    const titleEl = document.getElementById('cny-dock-title');
    const diffEl = document.getElementById('cny-dock-diff');
    const subEl = document.getElementById('cny-dock-sub');
    const btnEl = document.getElementById('btn-cny-pagoda-launch');

    if (imgEl && thumb) imgEl.src = `${thumb}?v=20261231_255`;
    if (titleEl) titleEl.textContent = `第 ${st.order} 關・${st.shortTitle.replace(/^新春\s*\d+・/, '')}`;
    if (diffEl) diffEl.textContent = `${st.diffTag || '高難'}${done ? ' · ✓已通關' : ''}`;
    if (subEl) {
      const p1 = boss && boss.hp ? `${Math.round(boss.hp / 10000).toLocaleString()}萬` : '';
      const p2 = boss && boss.phase2 && boss.phase2.hp ? `${Math.round(boss.phase2.hp / 10000).toLocaleString()}萬` : '';
      subEl.textContent = `10 連戰｜魔王雙血 ${p1}→${p2}｜30% 掉【${(bossCard && bossCard.shortName) || '神明'}】`;
    }
    if (btnEl) {
      btnEl.dataset.stageId = st.id;
      btnEl.innerHTML = `<strong>出擊</strong><small>第 ${st.order} 關</small>`;
    }
  }

  function selectStage(order) {
    const stages = getStages();
    const clamped = Math.max(1, Math.min(stages.length || 10, Number(order) || 1));
    selectedOrder = clamped;
    try { localStorage.setItem(LAST_CNY_FLOOR_KEY, String(clamped)); } catch (_) {}
    renderNodes();
    renderSelectedDock();
  }

  function bindOnce() {
    if (bound) return;
    bound = true;
    const root = document.getElementById('cny-pagoda-map');
    if (!root) return;

    const canvas = document.getElementById('cny-fireworks-canvas');
    fwEngine = new CnyFireworksEngine(canvas);

    // Interactive sky tap: launch celebratory firework right where the player taps on either flank!
    root.addEventListener('pointerdown', (e) => {
      if (!isOpen || !fwEngine || !fwEngine.running) return;
      if (e.target.closest('button')) return;
      const rect = root.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (y < rect.height * 0.72) {
        fwEngine.launchTo(x + (Math.random() - 0.5) * 40, rect.height * 0.88, x, Math.max(rect.height * 0.08, y));
      }
    });

    const backBtn = document.getElementById('btn-cny-pagoda-back');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
        close(true);
      });
    }

    const listBtn = document.getElementById('btn-cny-pagoda-list');
    if (listBtn) {
      listBtn.addEventListener('click', () => {
        if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
        if (NS.MetaHub && typeof NS.MetaHub.openCnyListModal === 'function') {
          NS.MetaHub.openCnyListModal();
        }
      });
    }

    const launchBtn = document.getElementById('btn-cny-pagoda-launch');
    if (launchBtn) {
      launchBtn.addEventListener('click', () => {
        const sid = launchBtn.dataset.stageId || `special_cny_${selectedOrder}`;
        if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
        if (NS.bgm && NS.bgm.enabled) NS.bgm.unlockAndStart();
        pause();
        const hub = document.getElementById('chapter-modal');
        if (hub) hub.classList.add('hidden');
        const g = getGame();
        if (g && typeof g.startSpecialStage === 'function') {
          g.startSpecialStage(sid);
        }
      });
    }

    // Pause fireworks cleanly whenever player switches to another Hub bottom tab (隊伍 / 抽卡 / 背包 / 圖鑑)
    document.querySelectorAll('[data-hub-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        const tab = tabBtn.dataset.hubTab;
        if (tab !== 'map' && isOpen) {
          close(false);
        }
      });
    });

    // Also close Pagoda when the Hub modal itself gets closed via Close / Resume Battle button
    const closeHubBtn = document.getElementById('btn-close-hub');
    if (closeHubBtn) {
      closeHubBtn.addEventListener('click', () => {
        if (isOpen) pause();
      });
    }

    // Auto-pause fireworks when Hub hides (entering battle) & auto-resume + refresh next floor when returning!
    const hubModal = document.getElementById('chapter-modal');
    if (hubModal && typeof MutationObserver === 'function') {
      const mo = new MutationObserver(() => {
        if (!isOpen) return;
        const hiddenNow = hubModal.classList.contains('hidden');
        if (hiddenNow) {
          pause();
        } else {
          selectedOrder = computeDefaultOrder();
          renderNodes();
          renderSelectedDock();
          if (fwEngine && !fwEngine.running) fwEngine.start();
          if (NS.bgm) {
            NS.bgm.setTrack('cny_normal', 0, -1);
            NS.bgm.setTensionMode(false);
          }
        }
      });
      mo.observe(hubModal, { attributes: true, attributeFilter: ['class'] });
    }
  }

  function open(preferredOrder, bypassSeriesDrawer = false) {
    if (!bypassSeriesDrawer && !preferredOrder && NS.SeriesEngine && typeof NS.SeriesEngine.listPackIds === 'function' && NS.SeriesEngine.listPackIds().length > 0) {
      NS.SeriesEngine.openHubSeriesDrawer(() => open(preferredOrder, true));
      return;
    }
    bindOnce();
    const mapRoot = document.getElementById('cny-pagoda-map');
    const spireHub = document.getElementById('celestial-spire-hub');
    const classicWrap = document.getElementById('classic-world-map-wrap');
    const regionDetail = document.getElementById('world-map-region-detail');
    const overview = document.getElementById('world-map-overview');
    const metaRibbon = document.getElementById('hub-meta-ribbon');
    if (!mapRoot) return;

    // Make sure Hub modal is on the map tab
    const g = getGame();
    if (g && g.hubTab && g.hubTab !== 'map' && typeof g.switchHubTab === 'function') {
      g.switchHubTab('map');
    }

    if (overview) overview.classList.remove('hidden');
    if (regionDetail) regionDetail.classList.add('hidden');
    if (spireHub) spireHub.classList.add('hidden');
    if (classicWrap) classicWrap.classList.add('hidden');
    if (metaRibbon) metaRibbon.classList.add('hidden');
    const seriesMap = document.getElementById('series-world-map-overlay');
    if (seriesMap) seriesMap.classList.add('hidden');
    mapRoot.classList.remove('hidden');

    isOpen = true;
    selectedOrder = preferredOrder || computeDefaultOrder();
    renderNodes();
    renderSelectedDock();

    if (fwEngine) fwEngine.start();

    // Switch Hub BGM to festive Chinese New Year normal track while admiring the Pagoda & fireworks!
    if (NS.bgm) {
      NS.bgm.setTrack('cny_normal', 0, -1);
      NS.bgm.setTensionMode(false);
      if (NS.bgm.enabled) NS.bgm.unlockAndStart();
    }
  }

  function pause() {
    if (fwEngine) fwEngine.stop();
  }

  function close(restoreHubBgm = true) {
    isOpen = false;
    pause();
    const mapRoot = document.getElementById('cny-pagoda-map');
    const spireHub = document.getElementById('celestial-spire-hub');
    const metaRibbon = document.getElementById('hub-meta-ribbon');
    if (mapRoot) mapRoot.classList.add('hidden');
    if (spireHub) spireHub.classList.remove('hidden');
    if (metaRibbon) metaRibbon.classList.remove('hidden');
    if (restoreHubBgm && NS.bgm && !document.getElementById('chapter-modal')?.classList.contains('hidden')) {
      NS.bgm.setTrack('map', 0, -1);
      NS.bgm.setTensionMode(false);
    }
  }

  function refresh() {
    if (!isOpen) return;
    renderNodes();
    renderSelectedDock();
  }

  NS.CnyPagodaMap = {
    open,
    close,
    pause,
    refresh,
    selectStage,
    isOpen: () => isOpen,
    NODE_LAYOUT: PAGODA_NODE_LAYOUT
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindOnce);
  } else {
    bindOnce();
  }
})(window.AetherSpire);
