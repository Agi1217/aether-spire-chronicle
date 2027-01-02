/* =========================================================================
   Aether Spire - Modular Series Expansion Pack Engine (v=20270102_292)
   - One-call registration: window.AetherSpire.registerSeriesPack(pack)
   - Handles cards, enemies, 10-stage chains, custom world maps with 6
     GPU-safe Canvas particle themes (zero shadowBlur, DPR <= 1.5, auto-sleep),
     custom VN stories (intro + clear), BGM tracks, hazard plans (<=2 cap),
     ultPreset mapping, and persistent localStorage clears.
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const PACKS = {};
  const PACK_ORDER = [];
  const STAGE_TO_PACK = {};
  const STAGE_TO_DEF = {};
  const SKILL_ULT_PRESETS = {};

  function getClearStorageKey(seriesId) {
    return `aether_series_clears_${seriesId}_v1`;
  }

  function loadClears(seriesId) {
    try {
      const raw = localStorage.getItem(getClearStorageKey(seriesId));
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveClears(seriesId, arr) {
    try {
      localStorage.setItem(getClearStorageKey(seriesId), JSON.stringify(Array.from(new Set(arr))));
    } catch {}
  }

  function recordClear(stageId) {
    const pack = STAGE_TO_PACK[stageId];
    if (!pack) return false;
    const clears = loadClears(pack.id);
    if (!clears.includes(stageId)) {
      clears.push(stageId);
      saveClears(pack.id, clears);
      return true;
    }
    return false;
  }

  // =========================================================================
  // GPU-Safe Generic Map Particle Engine (6 themes, 0 shadowBlur, cap <= 140)
  // =========================================================================
  class SeriesMapParticleEngine {
    constructor(canvas, theme = 'stars') {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d', { alpha: true }) : null;
      this.theme = theme || 'stars';
      this.particles = [];
      this.running = false;
      this.rafId = 0;
      this.w = 0;
      this.h = 0;
      this.lastTs = 0;
      this.isMobile = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(max-width:768px),(pointer:coarse)').matches;
      this.maxParticles = this.isMobile ? 65 : 135;
    }

    resize() {
      if (!this.canvas || !this.ctx) return;
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width || 390));
      const h = Math.max(1, Math.round(rect.height || 640));
      const dpr = this.isMobile ? 1 : Math.min(1.5, window.devicePixelRatio || 1);
      if (this.w !== w || this.h !== h) {
        this.w = w;
        this.h = h;
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    _spawn() {
      if (this.particles.length >= this.maxParticles || !this.w || !this.h) return;
      const th = this.theme;
      if (th === 'sakura' || th === 'petals') {
        const cols = th === 'sakura' ? ['#fbcfe8', '#f9a8d4', '#fff1f2'] : ['#bbf7d0', '#4ade80', '#fde047'];
        this.particles.push({
          x: Math.random() * this.w, y: -10,
          vx: -18 - Math.random() * 24, vy: 28 + Math.random() * 32,
          r: 3.2 + Math.random() * 3.0, rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 3.5,
          life: 4.5, max: 4.5, col: cols[Math.floor(Math.random() * cols.length)], shape: 'petal'
        });
      } else if (th === 'snow') {
        this.particles.push({
          x: Math.random() * this.w, y: -8,
          vx: (Math.random() - 0.5) * 18, vy: 22 + Math.random() * 26,
          r: 1.8 + Math.random() * 2.6, life: 5.0, max: 5.0, col: '#e0f2fe', shape: 'dot'
        });
      } else if (th === 'embers') {
        const cols = ['#fef08a', '#fb923c', '#ef4444'];
        this.particles.push({
          x: Math.random() * this.w, y: this.h + 8,
          vx: (Math.random() - 0.5) * 24, vy: -36 - Math.random() * 44,
          r: 1.8 + Math.random() * 2.4, life: 3.0, max: 3.0,
          col: cols[Math.floor(Math.random() * cols.length)], shape: 'dot'
        });
      } else if (th === 'fireworks') {
        const cx = (Math.random() < 0.5 ? 0.18 : 0.82) * this.w + (Math.random() - 0.5) * 40;
        const cy = (0.14 + Math.random() * 0.34) * this.h;
        const cols = ['#fde047', '#fb7185', '#38bdf8', '#4ade80'];
        const col = cols[Math.floor(Math.random() * cols.length)];
        const n = this.isMobile ? 10 : 16;
        for (let i = 0; i < n && this.particles.length < this.maxParticles; i++) {
          const a = (Math.PI * 2 * i) / n + Math.random() * 0.2;
          const sp = 35 + Math.random() * 55;
          this.particles.push({
            x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            r: 2.0 + Math.random() * 1.4, g: 48, life: 1.1, max: 1.1, col, shape: 'dot'
          });
        }
      } else {
        // 'stars' default
        const cols = ['#fef08a', '#e0f2fe', '#f5d0fe'];
        this.particles.push({
          x: Math.random() * this.w, y: Math.random() * this.h,
          vx: (Math.random() - 0.5) * 8, vy: -8 - Math.random() * 10,
          r: 2.2 + Math.random() * 2.4, life: 2.2, max: 2.2,
          col: cols[Math.floor(Math.random() * cols.length)], shape: 'star'
        });
      }
    }

    start(theme) {
      if (theme) this.theme = theme;
      this.stop();
      this.resize();
      this.running = true;
      this.lastTs = performance.now();
      let acc = 0;
      const tick = (now) => {
        if (!this.running || !this.ctx) return;
        const dt = Math.min(0.05, Math.max(0.008, (now - this.lastTs) / 1000));
        this.lastTs = now;
        acc += dt;
        const rate = this.theme === 'fireworks' ? 0.95 : (this.isMobile ? 0.16 : 0.09);
        if (acc >= rate) {
          acc = 0;
          this._spawn();
        }
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.w, this.h);
        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.life -= dt;
          if (p.life <= 0 || p.y > this.h + 24 || p.y < -24) {
            this.particles.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.g) p.vy += p.g * dt;
          if (p.vrot) p.rot += p.vrot * dt;
          const a = Math.max(0, Math.min(1, Math.sin((p.life / p.max) * Math.PI)));
          ctx.globalAlpha = a * 0.9;
          ctx.fillStyle = p.col;
          if (p.shape === 'petal') {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot || 0);
            ctx.beginPath();
            ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.72, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (p.shape === 'star') {
            const d = p.r * (0.6 + a * 0.6);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y - d);
            ctx.lineTo(p.x + d * 0.3, p.y - d * 0.3);
            ctx.lineTo(p.x + d, p.y);
            ctx.lineTo(p.x + d * 0.3, p.y + d * 0.3);
            ctx.lineTo(p.x, p.y + d);
            ctx.lineTo(p.x - d * 0.3, p.y + d * 0.3);
            ctx.lineTo(p.x - d, p.y);
            ctx.lineTo(p.x - d * 0.3, p.y - d * 0.3);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
      this.particles = [];
      if (this.ctx) this.ctx.clearRect(0, 0, this.w, this.h);
      if (this.isMobile && this.canvas) {
        this.canvas.width = 1;
        this.canvas.height = 1;
        this.w = 0;
        this.h = 0;
      }
    }
  }

  // =========================================================================
  // Generic Series Map Overlay Renderer (iPhone Portrait UI Matching 圖2!)
  // Mounts inside #world-map-overview next to #cny-pagoda-map so top summoner
  // HUD and bottom 5-tab navigation dock remain cleanly visible!
  // =========================================================================
  let mapOverlayEl = null;
  let mapParticleEng = null;
  let activePackId = null;
  let selectedStageId = null;
  let hubTabHooked = false;

  const CN_NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];

  function resolveBossInfoForStage(pack, st, idx) {
    const enemyKeys = pack.enemies ? Object.keys(pack.enemies) : [];
    const eKey = st.bossEnemyKey || enemyKeys[idx % Math.max(1, enemyKeys.length)];
    const eDef = (pack.enemies && pack.enemies[eKey]) || {};
    const cardDef = (Array.isArray(pack.cards) && pack.cards.find((c) => c.id === eDef.cardId || c.artKey === eDef.artKey)) || {};
    const ak = cardDef.artKey || eDef.artKey || eKey || '';
    const ver = pack.version || '20270102_296';
    const thumb = ak ? `assets/CG-T/${ak}_cg-S.jpg?v=${ver}` : (eDef.portrait || '');
    const isBg = cardDef.tier === 'blackgold';
    const dropPct = isBg ? 30 : 35;
    const waveCnt = (Array.isArray(st.waves) && st.waves.length) || pack.wavesPerStage || ((Array.isArray(pack.minions) && pack.minions.length > 0) ? 7 : 2);
    return {
      name: eDef.name || cardDef.name || st.name,
      shortName: cardDef.shortName || (eDef.name || '').split('・').pop() || '主神',
      thumb,
      isBg,
      rarity: isBg ? '黑金' : 'SSR',
      dropPct,
      waveCnt
    };
  }

  function ensureMapOverlay() {
    if (mapOverlayEl || typeof document === 'undefined') return mapOverlayEl;
    const cnyMap = document.getElementById('cny-pagoda-map');
    const mountParent = (cnyMap && cnyMap.parentElement) || document.getElementById('world-map-overview') || document.body;
    const isFallbackFixed = mountParent === document.body;

    const el = document.createElement('div');
    el.id = 'series-world-map-overlay';
    el.className = `series-world-map-overlay hidden${isFallbackFixed ? ' is-fixed-fallback' : ''}`;
    el.innerHTML = `
      <img id="swm-bg" class="swm-bg" alt="" draggable="false" />
      <canvas id="swm-vfx" class="swm-vfx" aria-hidden="true"></canvas>

      <div class="swm-topbar">
        <button id="swm-back" type="button" class="swm-top-pill">◂ 返回聖塔</button>
        <div id="swm-prog" class="swm-top-progress">制霸進度 0 / 10</div>
        <button id="swm-list" type="button" class="swm-top-pill">📜 掉卡總覽</button>
      </div>
      <div id="swm-title" class="swm-title-ribbon"></div>

      <div class="swm-center-wrap">
        <div id="swm-stage-box" class="swm-stage-box">
          <svg id="swm-route-svg" class="swm-route-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
          <div id="swm-nodes" class="swm-nodes"></div>
        </div>
      </div>

      <div id="swm-dock" class="swm-dock">
        <img id="swm-dock-avatar" class="swm-dock-avatar" alt="" draggable="false" />
        <div class="swm-dock-info">
          <div class="swm-dock-top">
            <strong id="swm-dock-title">第 1 關</strong>
            <span id="swm-dock-diff" class="swm-dock-diff">SSR</span>
          </div>
          <small id="swm-dock-sub"></small>
        </div>
        <button id="swm-launch" type="button" class="swm-dock-launch-btn">
          <strong>出擊</strong>
          <small id="swm-launch-sub">第 1 關</small>
        </button>
      </div>

      <div id="swm-drop-modal" class="swm-drop-modal hidden">
        <div class="swm-drop-box">
          <div class="swm-drop-head">
            <strong id="swm-drop-title" style="color:#fef08a;font-size:0.9rem;">📜 掉卡總覽</strong>
            <button id="swm-drop-close" type="button" class="swm-top-pill" style="padding:3px 9px;font-size:0.72rem;">關閉 ✕</button>
          </div>
          <div id="swm-drop-list" class="swm-drop-list"></div>
        </div>
      </div>
    `;
    mountParent.appendChild(el);
    mapOverlayEl = el;
    mapParticleEng = new SeriesMapParticleEngine(el.querySelector('#swm-vfx'));

    el.querySelector('#swm-back').addEventListener('click', () => {
      if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
      closeSeriesMap(true);
    });
    el.querySelector('#swm-list').addEventListener('click', () => {
      if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
      el.querySelector('#swm-drop-modal').classList.remove('hidden');
    });
    el.querySelector('#swm-drop-close').addEventListener('click', () => {
      el.querySelector('#swm-drop-modal').classList.add('hidden');
    });
    el.querySelector('#swm-drop-modal').addEventListener('click', (e) => {
      if (e.target.id === 'swm-drop-modal') el.querySelector('#swm-drop-modal').classList.add('hidden');
    });
    el.querySelector('#swm-launch').addEventListener('click', () => {
      if (!selectedStageId) return;
      if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
      if (NS.bgm && NS.bgm.enabled) NS.bgm.unlockAndStart();
      const sid = selectedStageId;
      const g = NS.game || NS.gameInstance || window._aetherGame;
      closeSeriesMap(false);
      if (g && typeof g.startSpecialStage === 'function') {
        if (g.dom && g.dom.chapterModal) g.dom.chapterModal.classList.add('hidden');
        const hub = document.getElementById('hub-modal');
        if (hub) hub.classList.add('hidden');
        const chap = document.getElementById('chapter-modal');
        if (chap) chap.classList.add('hidden');
        g.startSpecialStage(sid);
      }
    });

    if (!hubTabHooked) {
      hubTabHooked = true;
      const ensureMapContentVisible = () => {
        const overview = document.getElementById('world-map-overview');
        if (!overview || overview.classList.contains('hidden')) return;
        const ids = ['celestial-spire-hub', 'classic-world-map-wrap', 'cny-pagoda-map', 'world-map-region-detail', 'series-world-map-overlay'];
        const anyVisible = ids.some((id) => {
          const n = document.getElementById(id);
          return n && !n.classList.contains('hidden');
        });
        if (!anyVisible) {
          const spire = document.getElementById('celestial-spire-hub');
          const ribbon = document.getElementById('hub-meta-ribbon');
          if (spire) spire.classList.remove('hidden');
          if (ribbon) ribbon.classList.remove('hidden');
        }
      };

      document.querySelectorAll('[data-hub-tab]').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          if (tabBtn.dataset.hubTab !== 'map' && activePackId) {
            closeSeriesMap(false);
          } else if (tabBtn.dataset.hubTab === 'map') {
            setTimeout(ensureMapContentVisible, 40);
          }
        });
      });

      const chapModal = document.getElementById('chapter-modal');
      if (chapModal && typeof MutationObserver === 'function') {
        const mo = new MutationObserver(() => {
          if (!chapModal.classList.contains('hidden')) {
            setTimeout(ensureMapContentVisible, 50);
          }
        });
        mo.observe(chapModal, { attributes: true, attributeFilter: ['class'] });
      }
    }
    return el;
  }

  function closeSeriesMap(restoreSpireHub = true) {
    if (mapOverlayEl) {
      mapOverlayEl.classList.add('hidden');
      const dm = mapOverlayEl.querySelector('#swm-drop-modal');
      if (dm) dm.classList.add('hidden');
    }
    if (mapParticleEng) mapParticleEng.stop();
    const wasOpen = !!activePackId;
    activePackId = null;
    if (restoreSpireHub && wasOpen) {
      const spireHub = document.getElementById('celestial-spire-hub');
      const overview = document.getElementById('world-map-overview');
      const metaRibbon = document.getElementById('hub-meta-ribbon');
      if (overview) overview.classList.remove('hidden');
      if (spireHub) spireHub.classList.remove('hidden');
      if (metaRibbon) metaRibbon.classList.remove('hidden');
    }
  }

  function openSeriesMap(packId) {
    const pack = PACKS[packId];
    if (!pack) return false;
    const el = ensureMapOverlay();
    if (!el) return false;
    activePackId = packId;

    // Frame seamlessly inside #chapter-modal between top HUD and bottom 5-tab dock (matching 圖2!)
    const g = NS.game || NS.gameInstance || window._aetherGame;
    const chapModal = document.getElementById('chapter-modal');
    const overview = document.getElementById('world-map-overview');
    const spireHub = document.getElementById('celestial-spire-hub');
    const classicWrap = document.getElementById('classic-world-map-wrap');
    const cnyMap = document.getElementById('cny-pagoda-map');
    const regionDetail = document.getElementById('world-map-region-detail');
    const metaRibbon = document.getElementById('hub-meta-ribbon');

    if (chapModal && el.parentElement !== document.body) {
      chapModal.classList.remove('hidden');
      if (g && g.hubTab && g.hubTab !== 'map' && typeof g.switchHubTab === 'function') {
        g.switchHubTab('map');
      }
      if (overview) overview.classList.remove('hidden');
      if (regionDetail) regionDetail.classList.add('hidden');
      if (spireHub) spireHub.classList.add('hidden');
      if (classicWrap) classicWrap.classList.add('hidden');
      if (cnyMap) cnyMap.classList.add('hidden');
      if (metaRibbon) metaRibbon.classList.add('hidden');
    }

    const clears = new Set(loadClears(packId));
    const nodes = (pack.map && Array.isArray(pack.map.nodes)) ? pack.map.nodes : [];
    el.querySelector('#swm-bg').src = (pack.map && pack.map.bgImage) || pack.battleBg || '';
    el.querySelector('#swm-title').textContent = pack.title || pack.entryLabel || packId;
    el.querySelector('#swm-prog').textContent = `制霸進度 ${clears.size} / ${nodes.length}`;
    el.querySelector('#swm-drop-title').textContent = `📜 ${pack.entryLabel || '資料片'}・掉卡總覽`;

    const firstUnclear = nodes.find((n) => !clears.has(n.stageId));
    const frontierOrder = firstUnclear ? firstUnclear.order : nodes.length;
    selectedStageId = firstUnclear ? firstUnclear.stageId : (nodes[nodes.length - 1] ? nodes[nodes.length - 1].stageId : null);

    // Draw glowing golden SVG zig-zag route path connecting nodes 1 -> 2 -> ... -> N (zero shadowBlur!)
    const svg = el.querySelector('#swm-route-svg');
    if (svg && nodes.length > 1) {
      const pts = nodes.map((n) => `${n.x},${n.y}`).join(' ');
      svg.innerHTML = `
        <polyline points="${pts}" fill="none" stroke="rgba(250,204,21,0.34)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
        <polyline points="${pts}" fill="none" stroke="#fef08a" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" />
      `;
    } else if (svg) {
      svg.innerHTML = '';
    }

    const nodesEl = el.querySelector('#swm-nodes');
    const dockAvatar = el.querySelector('#swm-dock-avatar');
    const dockTitle = el.querySelector('#swm-dock-title');
    const dockDiff = el.querySelector('#swm-dock-diff');
    const dockSub = el.querySelector('#swm-dock-sub');
    const launchSub = el.querySelector('#swm-launch-sub');

    const renderDock = () => {
      const idx = nodes.findIndex((n) => n.stageId === selectedStageId);
      const curNode = idx >= 0 ? nodes[idx] : nodes[0];
      const curSt = curNode ? STAGE_TO_DEF[curNode.stageId] : null;
      if (!curSt) return;
      const order = curNode.order || (idx + 1);
      const cleared = clears.has(curNode.stageId);
      const b = resolveBossInfoForStage(pack, curSt, idx >= 0 ? idx : 0);
      if (b.thumb) dockAvatar.src = b.thumb;
      dockTitle.textContent = `第 ${order} 關・${b.shortName}`;
      dockDiff.textContent = `${b.rarity}${cleared ? ' · ✓已通關' : ''}`;
      dockDiff.className = `swm-dock-diff${b.isBg ? ' is-bg' : ''}`;
      dockSub.textContent = `${b.waveCnt} 連戰｜${curSt.name}｜${b.dropPct}% 掉【${b.shortName}】`;
      launchSub.textContent = `第 ${order} 關`;
    };

    const renderNodes = () => {
      nodesEl.innerHTML = nodes.map((n, idx) => {
        const cleared = clears.has(n.stageId);
        const active = n.stageId === selectedStageId;
        const isFrontier = n.order === frontierOrder && !cleared;
        const st = STAGE_TO_DEF[n.stageId] || {};
        const b = resolveBossInfoForStage(pack, st, idx);
        const side = n.labelSide || (idx % 2 === 0 ? 'right' : 'left');
        const lblText = `第${CN_NUM[n.order] || n.order}關`;
        return `<button type="button" data-sid="${n.stageId}" class="swm-node side-${side}${active ? ' is-selected' : ''}${cleared ? ' is-cleared' : ''}${isFrontier ? ' is-frontier' : ''}${b.isBg ? ' is-blackgold' : ''}" style="left:${n.x}%;top:${n.y}%;" aria-label="第${n.order}關：${b.name}">
          <span class="swm-node-ring" aria-hidden="true"></span>
          <span>${cleared ? '✓' : n.order}</span>
          <span class="swm-node-lbl">${lblText}</span>
          ${isFrontier ? '<span class="swm-node-pin" aria-hidden="true">挑戰</span>' : ''}
        </button>`;
      }).join('');
      nodesEl.querySelectorAll('button[data-sid]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
          selectedStageId = btn.dataset.sid;
          renderNodes();
          renderDock();
        });
      });
      renderDock();
    };

    // Populate drop overview modal
    const dropListEl = el.querySelector('#swm-drop-list');
    dropListEl.innerHTML = nodes.map((n, idx) => {
      const st = STAGE_TO_DEF[n.stageId] || {};
      const b = resolveBossInfoForStage(pack, st, idx);
      const cleared = clears.has(n.stageId);
      return `<div class="swm-drop-row${b.isBg ? ' is-bg' : ''}" data-pick="${n.stageId}">
        <img src="${b.thumb}" alt="${b.name}" />
        <div class="swm-drop-meta">
          <strong>第 ${n.order} 關・${b.name} ${cleared ? '✓' : ''}</strong>
          <small>${b.rarity}・${b.waveCnt} 連戰・掉卡率 ${b.dropPct}%</small>
        </div>
        <span class="swm-dock-diff${b.isBg ? ' is-bg' : ''}">${b.rarity}</span>
      </div>`;
    }).join('');
    dropListEl.querySelectorAll('.swm-drop-row').forEach((row) => {
      row.addEventListener('click', () => {
        selectedStageId = row.dataset.pick;
        el.querySelector('#swm-drop-modal').classList.add('hidden');
        renderNodes();
      });
    });

    renderNodes();
    el.classList.remove('hidden');
    if (mapParticleEng) mapParticleEng.start((pack.map && pack.map.particleTheme) || 'stars');
    if (NS.bgm && pack.bgm && (pack.bgm.map || pack.bgm.normal)) {
      NS.bgm.setTrack(pack.bgm.map || pack.bgm.normal, 0, -1);
      if (NS.bgm.enabled) NS.bgm.unlockAndStart();
    }
    return true;
  }

  // =========================================================================
  // Hub Multi-Series Drawer (Only opens when >= 1 extra Series Pack exists!)
  // =========================================================================
  let drawerEl = null;
  function openHubSeriesDrawer(onOpenCny) {
    if (PACK_ORDER.length === 0) {
      if (typeof onOpenCny === 'function') onOpenCny();
      return;
    }
    if (typeof document === 'undefined') return;
    if (!drawerEl) {
      drawerEl = document.createElement('div');
      drawerEl.id = 'series-hub-drawer';
      drawerEl.style.cssText = 'position:fixed;inset:0;z-index:9600;background:rgba(2,6,23,0.86);display:flex;align-items:center;justify-content:center;padding:16px;';
      drawerEl.addEventListener('click', (e) => { if (e.target === drawerEl) drawerEl.style.display = 'none'; });
      document.body.appendChild(drawerEl);
    }
    const cardsHtml = [
      `<button type="button" data-open="cny" style="width:100%;text-align:left;padding:12px 14px;border-radius:12px;border:1px solid #f59e0b;background:linear-gradient(135deg,#7f1d1d,#450a0a);color:#fef08a;font-weight:900;font-size:15px;cursor:pointer;">🏮 《天官賜福・新春神祇賀歲典藏》<div style="font-size:12px;color:#fecaca;font-weight:500;margin-top:3px;">10 大關 × 10 波・十層仙山寶塔</div></button>`
    ].concat(PACK_ORDER.map((pid) => {
      const p = PACKS[pid];
      const clr = loadClears(pid).length;
      const tot = (p.stages && p.stages.length) || 0;
      const acc = p.entryBadgeColor || '#38bdf8';
      return `<button type="button" data-open="${pid}" style="width:100%;text-align:left;padding:12px 14px;border-radius:12px;border:1px solid ${acc};background:linear-gradient(135deg,#1e293b,#0f172a);color:#f8fafc;font-weight:900;font-size:15px;cursor:pointer;">✦ ${p.title || p.entryLabel}<div style="font-size:12px;color:#cbd5e1;font-weight:500;margin-top:3px;">進度 ${clr} / ${tot}・點擊進入專屬世界地圖</div></button>`;
    })).join('');

    drawerEl.innerHTML = `
      <div style="width:min(420px,94vw);background:#0f172a;border:1px solid rgba(251,191,36,0.55);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="color:#fde68a;font-size:16px;">✦ 限定資料片・異界總入口</strong>
          <button type="button" id="shd-close" style="border:1px solid #475569;background:#1e293b;color:#e2e8f0;border-radius:8px;padding:4px 10px;cursor:pointer;">關閉 ✕</button>
        </div>
        ${cardsHtml}
      </div>
    `;
    drawerEl.style.display = 'flex';
    drawerEl.querySelector('#shd-close').onclick = () => { drawerEl.style.display = 'none'; };
    drawerEl.querySelectorAll('button[data-open]').forEach((b) => {
      b.onclick = () => {
        const target = b.dataset.open;
        drawerEl.style.display = 'none';
        if (target === 'cny') {
          if (typeof onOpenCny === 'function') onOpenCny();
        } else {
          openSeriesMap(target);
        }
      };
    });
  }

  // =========================================================================
  // Main Public API: AetherSpire.registerSeriesPack(pack)
  // =========================================================================
  function registerSeriesPack(pack) {
    if (!pack || !pack.id) return false;
    const id = String(pack.id);
    PACKS[id] = pack;
    if (!PACK_ORDER.includes(id)) PACK_ORDER.push(id);
    const ver = pack.version || '20270102_292';

    // 1. Register BGM tracks
    if (pack.bgmFiles) {
      NS.AUDIO_TRACK_URLS = NS.AUDIO_TRACK_URLS || {};
      NS.AUDIO_BGM_MANIFEST = NS.AUDIO_BGM_MANIFEST || NS.AUDIO_TRACK_URLS;
      Object.keys(pack.bgmFiles).forEach((k) => {
        NS.AUDIO_TRACK_URLS[k] = pack.bgmFiles[k];
        NS.AUDIO_BGM_MANIFEST[k] = pack.bgmFiles[k];
      });
    }

    // 2. Register Cards, Art Bridge, Lore, Ult Presets, Gacha Pool
    NS.ANIME_ART = NS.ANIME_ART || {};
    NS.TOS_ART = NS.TOS_ART || {};
    NS.ENEMY_PNG_SET = NS.ENEMY_PNG_SET || new Set();
    NS.ENEMY_ART_VER_OVERRIDES = NS.ENEMY_ART_VER_OVERRIDES || {};
    NS.BOSS_PHASE2_MAP = NS.BOSS_PHASE2_MAP || {};
    NS.CARD_LORE = NS.CARD_LORE || {};
    NS.CARD_LIBRARY = NS.CARD_LIBRARY || [];
    NS.CARD_MAP = NS.CARD_MAP || {};

    if (Array.isArray(pack.cards)) {
      pack.cards.forEach((c) => {
        if (!c || !c.id) return;
        const stem = `${c.artKey || c.id}_cg`;
        const portrait = c.portrait || `assets/${stem}.jpg?v=${ver}`;
        NS.ANIME_ART[c.artKey || c.id] = portrait;
        NS.TOS_ART[c.artKey || c.id] = portrait;
        NS.ENEMY_PNG_SET.add(stem);
        NS.ENEMY_ART_VER_OVERRIDES[stem] = ver;
        if (c.phase2ArtKey) {
          const p2Stem = c.phase2ArtKey.endsWith('_p2') ? c.phase2ArtKey : `${c.phase2ArtKey}_p2`;
          NS.BOSS_PHASE2_MAP[stem] = p2Stem;
          NS.ENEMY_ART_VER_OVERRIDES[p2Stem] = ver;
        }
        if (c.skillId && c.ultPreset) {
          SKILL_ULT_PRESETS[c.skillId] = {
            preset: c.ultPreset,
            element: c.element || 'light',
            colors: c.ultColors || null
          };
        }
        if (c.origin || c.bio || c.story) {
          NS.CARD_LORE[c.id] = { origin: c.origin || pack.title, bio: c.bio || '', story: c.story || '' };
        }
        const cardObj = { ...c, portrait, seriesId: id };
        if (!NS.CARD_MAP[c.id]) {
          NS.CARD_LIBRARY.push(cardObj);
        }
        NS.CARD_MAP[c.id] = cardObj;
        if (NS.CARD_CATALOG) NS.CARD_CATALOG[c.id] = cardObj;
        if (Array.isArray(NS.ALL_CARDS) && !NS.ALL_CARDS.some((x) => x && x.id === c.id)) {
          NS.ALL_CARDS.push(cardObj);
        }
        if (c.inGacha && Array.isArray(NS.GACHA_POOL) && !NS.GACHA_POOL.some((g) => g.cardId === c.id)) {
          NS.GACHA_POOL.push({ cardId: c.id, weight: c.weight || 4, tier: c.tier || 'ssr' });
        }
      });
    }

    // 3. Register Enemies & Series Minions
    NS.ENEMY_CATALOG = NS.ENEMY_CATALOG || {};
    if (pack.enemies && typeof pack.enemies === 'object') {
      Object.keys(pack.enemies).forEach((ek) => {
        const e = pack.enemies[ek];
        const stem = `${e.artKey || ek}_cg`;
        NS.ENEMY_PNG_SET.add(stem);
        NS.ENEMY_ART_VER_OVERRIDES[stem] = ver;
        NS.ENEMY_CATALOG[ek] = { ...e, portrait: e.portrait || `assets/${stem}.jpg?v=${ver}` };
      });
    }
    if (Array.isArray(pack.minions)) {
      pack.minions.forEach((m) => {
        if (!m || !m.id) return;
        const mKey = m.artKey || m.id;
        const stem = mKey.endsWith('_cg') ? mKey : `${mKey}_cg`;
        NS.ENEMY_PNG_SET.add(stem);
        NS.ENEMY_ART_VER_OVERRIDES[stem] = ver;
        NS.ENEMY_CATALOG[m.id] = {
          ...m,
          portrait: m.portrait || `assets/${stem}.jpg?v=${ver}`
        };
      });
    }

    // 4. Register Stages (auto-builds 7-wave or 2-wave structure from pack.minions/enemies/cards!)
    NS.SPECIAL_STAGES = NS.SPECIAL_STAGES || {};
    const enemyKeys = pack.enemies ? Object.keys(pack.enemies) : [];
    const minionList = Array.isArray(pack.minions) ? pack.minions : [];
    const useSevenWaves = pack.wavesPerStage === 7 || minionList.length > 0;
    const buildAutoWaves = (st, idx) => {
      const eKey = st.bossEnemyKey || enemyKeys[idx % Math.max(1, enemyKeys.length)];
      const eDef = (pack.enemies && pack.enemies[eKey]) || {};
      const cardDef = (Array.isArray(pack.cards) && pack.cards.find((c) => c.id === eDef.cardId || c.artKey === eDef.artKey)) || {};
      const stem = `${eDef.artKey || eKey || 'norse_baldr'}_cg`;
      const portrait = eDef.portrait || `assets/${stem}.jpg?v=${ver}`;
      const isBg = cardDef.tier === 'blackgold';
      const baseHp = Math.round(95000 * Math.pow(1.36, idx));
      const baseAtk = Math.round(5200 * Math.pow(1.18, idx));
      const baseDef = Math.round(450 + idx * 320);

      const bossObj = {
        id: `${st.id}_boss`,
        cardId: eDef.cardId || cardDef.id,
        name: eDef.name || cardDef.name || st.name,
        race: eDef.race || cardDef.race || '神族',
        element: eDef.element || cardDef.element || 'light',
        portrait,
        hp: Math.round(baseHp * (st.isBossStage ? 1.85 : (isBg ? 1.65 : 1.35))),
        atk: Math.round(baseAtk * (st.isBossStage ? 1.35 : (isBg ? 1.25 : 1.15))),
        def: baseDef,
        cdMax: st.isBossStage ? 2 : (isBg ? 2 : 3),
        cd: 2,
        isBoss: true,
        dropChance: isBg ? 0.30 : 0.35,
        desc: eDef.desc || st.desc || ''
      };
      if (cardDef.phase2ArtKey) {
        bossObj.phase2 = {
          hp: Math.round(bossObj.hp * 1.45),
          atk: Math.round(bossObj.atk * 1.25),
          def: Math.round(bossObj.def * 1.2),
          cdMax: 2,
          shield: { type: 'combo', minCombo: 6, label: '6+ Combo 盾', desc: '須達 6 Combo 以上才可破盾！' }
        };
      }

      if (useSevenWaves && minionList.length > 0) {
        const waves = [];
        for (let wn = 1; wn <= 6; wn++) {
          const isElite = wn === 6;
          const cnt = isElite ? 2 : (wn % 2 === 1 ? 2 : 3);
          const enemies = [];
          for (let ei = 0; ei < cnt; ei++) {
            const mDef = minionList[(idx * 3 + wn + ei) % minionList.length];
            const mKey = mDef.artKey || mDef.id;
            const mStem = mKey.endsWith('_cg') ? mKey : `${mKey}_cg`;
            const hpScale = isElite ? 0.52 : (0.28 + wn * 0.03);
            enemies.push({
              id: `${st.id}_w${wn}_${ei}`,
              name: isElite ? `菁英・${mDef.name}` : mDef.name,
              race: mDef.race || '魔族',
              element: mDef.element || 'dark',
              portrait: mDef.portrait || `assets/${mStem}.jpg?v=${ver}`,
              hp: Math.round(baseHp * hpScale),
              atk: Math.round(baseAtk * (isElite ? 0.78 : 0.55)),
              def: Math.round(baseDef * (isElite ? 0.75 : 0.45)),
              cdMax: isElite ? 2 : 3,
              cd: (ei % 2) + 2,
              dropChance: 0,
              desc: mDef.desc || ''
            });
          }
          waves.push({
            waveNum: wn,
            title: `${st.shortTitle || st.name}（Wave ${wn}/7）：${isElite ? '精銳守衛' : '先鋒魔軍'}`,
            subtitle: isElite ? '擊破精銳守衛，迎接本關主神！' : '清除小怪陣容，向前推進！',
            isBossWave: false,
            enemies
          });
        }
        waves.push({
          waveNum: 7,
          title: `${st.shortTitle || st.name}（Wave 7/7）：${bossObj.name}`,
          subtitle: st.desc || '擊破守關主神獲得機率掉卡！',
          isBossWave: true,
          enemies: [bossObj]
        });
        return waves;
      }

      // Legacy fallback: 2-wave structure
      const vKey = enemyKeys[(idx + enemyKeys.length - 1) % Math.max(1, enemyKeys.length)] || eKey;
      const vDef = (pack.enemies && pack.enemies[vKey]) || eDef;
      const vStem = `${vDef.artKey || vKey || stem}_cg`;
      const vPortrait = vDef.portrait || `assets/${vStem}.jpg?v=${ver}`;
      return [
        {
          waveNum: 1,
          title: `${st.shortTitle || st.name}（Wave 1/2）：前哨守衛`,
          subtitle: '擊破前哨守衛，迎戰本關主神！',
          isBossWave: false,
          enemies: [
            {
              id: `${st.id}_w1_a`,
              cardId: vDef.cardId,
              name: `${vDef.name || '神域守衛'}・幻影`,
              race: vDef.race || '神族',
              element: vDef.element || 'light',
              portrait: vPortrait,
              hp: Math.round(baseHp * 0.65),
              atk: Math.round(baseAtk * 0.85),
              def: Math.round(baseDef * 0.7),
              cdMax: 2,
              cd: 2,
              dropChance: 0.24,
              desc: vDef.desc || ''
            }
          ]
        },
        {
          waveNum: 2,
          title: `${st.shortTitle || st.name}（Wave 2/2）：${bossObj.name}`,
          subtitle: st.desc || '擊破守關主神獲得機率掉卡！',
          isBossWave: true,
          enemies: [bossObj]
        }
      ];
    };

    if (Array.isArray(pack.stages)) {
      pack.stages.forEach((st, idx) => {
        if (!st || !st.id) return;
        const fullSt = {
          ...st,
          title: st.title || st.name || st.shortTitle,
          bgTheme: st.bgTheme || pack.storyTheme || 'frost',
          waves: (Array.isArray(st.waves) && st.waves.length > 0) ? st.waves : buildAutoWaves(st, idx),
          isSeriesPack: true,
          seriesId: id,
          bgUrl: st.bgUrl || pack.battleBg || ''
        };
        NS.SPECIAL_STAGES[st.id] = fullSt;
        STAGE_TO_PACK[st.id] = pack;
        STAGE_TO_DEF[st.id] = fullSt;
      });
    }
    return true;
  }

  function getIntroStory(stageId) {
    const pack = STAGE_TO_PACK[stageId];
    if (!pack || !pack.stories || !pack.stories[stageId]) return null;
    const s = pack.stories[stageId];
    if (!Array.isArray(s.intro) || s.intro.length === 0) return null;
    return {
      banner: s.introBanner || `✦ ${pack.title}・戰前劇情 ✦`,
      slides: s.intro,
      bgUrl: s.bgUrl || pack.storyBg || pack.battleBg || null,
      bgmKey: (pack.bgm && (pack.bgm.map || pack.bgm.normal)) || null,
      theme: s.theme || pack.storyTheme || 'holy'
    };
  }

  function getOutroStory(stageId) {
    const pack = STAGE_TO_PACK[stageId];
    if (!pack || !pack.stories || !pack.stories[stageId]) return null;
    const s = pack.stories[stageId];
    if (!Array.isArray(s.clear) || s.clear.length === 0) return null;
    return {
      banner: s.clearBanner || `✦ ${pack.title}・通關劇情 ✦`,
      slides: s.clear,
      bgUrl: s.bgUrl || pack.storyBg || pack.battleBg || null,
      bgmKey: (pack.bgm && (pack.bgm.map || pack.bgm.normal)) || null,
      theme: s.theme || pack.storyTheme || 'holy'
    };
  }

  function resolveBgm(stageId, isBossWave) {
    const pack = STAGE_TO_PACK[stageId];
    if (!pack || !pack.bgm) return null;
    const key = isBossWave ? (pack.bgm.boss || pack.bgm.normal) : pack.bgm.normal;
    return key ? { key, semi: 0, variant: -1 } : null;
  }

  function getHazardPlan(stageId, waveNum) {
    const st = STAGE_TO_DEF[stageId];
    if (!st || !st.waveHazards) return null;
    const wh = st.waveHazards[String(waveNum)] || st.waveHazards[waveNum] || null;
    if (!wh) return null;
    return wh;
  }

  function getUltPreset(skillId) {
    return SKILL_ULT_PRESETS[skillId] || null;
  }

  NS.SERIES_PACKS = PACKS;
  NS.registerSeriesPack = registerSeriesPack;
  NS.SeriesEngine = {
    registerSeriesPack,
    getPack: (id) => PACKS[id] || null,
    listPackIds: () => PACK_ORDER.slice(),
    getPackForStage: (stageId) => STAGE_TO_PACK[stageId] || null,
    loadClears,
    recordClear,
    getIntroStory,
    getOutroStory,
    resolveBgm,
    getHazardPlan,
    getUltPreset,
    openSeriesMap,
    closeSeriesMap,
    openHubSeriesDrawer
  };
})(window.AetherSpire);
