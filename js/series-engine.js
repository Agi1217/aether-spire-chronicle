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
  // Generic Series Map Overlay Renderer (Zero extra HTML needed!)
  // =========================================================================
  let mapOverlayEl = null;
  let mapParticleEng = null;
  let activePackId = null;
  let selectedStageId = null;

  function ensureMapOverlay() {
    if (mapOverlayEl || typeof document === 'undefined') return mapOverlayEl;
    const el = document.createElement('div');
    el.id = 'series-world-map-overlay';
    el.className = 'series-world-map-overlay hidden';
    el.style.cssText = 'position:fixed;inset:0;z-index:9650;background:#070b14;display:flex;flex-direction:column;align-items:center;justify-content:space-between;overflow:hidden;font-family:inherit;color:#f8fafc;';
    el.innerHTML = `
      <img id="swm-bg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.94;pointer-events:none;" />
      <canvas id="swm-vfx" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;"></canvas>
      <div style="position:relative;z-index:4;width:min(480px,100%);padding:12px 14px;display:flex;align-items:center;justify-content:space-between;background:linear-gradient(180deg,rgba(7,11,20,0.88),rgba(7,11,20,0));">
        <button id="swm-back" type="button" style="border:1px solid rgba(251,191,36,0.55);background:rgba(15,23,42,0.88);color:#fde68a;border-radius:999px;padding:6px 14px;font-weight:800;cursor:pointer;">◂ 返回聖塔</button>
        <div id="swm-title" style="font-weight:900;font-size:15px;color:#fef08a;text-shadow:0 2px 6px #000;"></div>
        <div id="swm-prog" style="font-size:12px;font-weight:800;color:#cbd5e1;background:rgba(15,23,42,0.85);padding:4px 10px;border-radius:999px;border:1px solid rgba(148,163,184,0.35);">0 / 10</div>
      </div>
      <div style="position:relative;z-index:3;flex:1;width:100%;display:flex;align-items:center;justify-content:center;min-height:0;">
        <div id="swm-stage-box" style="position:relative;aspect-ratio:800/1280;height:min(74vh,100%);max-width:96vw;">
          <div id="swm-nodes" style="position:absolute;inset:0;"></div>
        </div>
      </div>
      <div style="position:relative;z-index:4;width:min(480px,100%);padding:12px 16px 18px;background:linear-gradient(0deg,rgba(7,11,20,0.96) 72%,rgba(7,11,20,0));display:flex;flex-direction:column;gap:8px;">
        <div id="swm-info" style="font-size:13px;color:#e2e8f0;text-align:center;"></div>
        <button id="swm-launch" type="button" style="width:100%;padding:12px;border-radius:12px;border:1px solid #fbbf24;background:linear-gradient(135deg,#b45309,#f59e0b);color:#111827;font-size:16px;font-weight:900;cursor:pointer;box-shadow:0 4px 16px rgba(245,158,11,0.4);">⚔ 出擊挑戰</button>
      </div>
    `;
    document.body.appendChild(el);
    mapOverlayEl = el;
    mapParticleEng = new SeriesMapParticleEngine(el.querySelector('#swm-vfx'));
    el.querySelector('#swm-back').addEventListener('click', () => closeSeriesMap());
    el.querySelector('#swm-launch').addEventListener('click', () => {
      if (!selectedStageId) return;
      const g = NS.game || NS.gameInstance || window._aetherGame;
      closeSeriesMap();
      if (g && typeof g.startSpecialStage === 'function') {
        if (g.dom && g.dom.chapterModal) g.dom.chapterModal.classList.add('hidden');
        const hub = document.getElementById('hub-modal');
        if (hub) hub.classList.add('hidden');
        const chap = document.getElementById('chapter-modal');
        if (chap) chap.classList.add('hidden');
        g.startSpecialStage(selectedStageId);
      }
    });
    return el;
  }

  function closeSeriesMap() {
    if (mapOverlayEl) mapOverlayEl.classList.add('hidden');
    if (mapParticleEng) mapParticleEng.stop();
    activePackId = null;
  }

  function openSeriesMap(packId) {
    const pack = PACKS[packId];
    if (!pack) return false;
    const el = ensureMapOverlay();
    if (!el) return false;
    activePackId = packId;
    const clears = new Set(loadClears(packId));
    const nodes = (pack.map && Array.isArray(pack.map.nodes)) ? pack.map.nodes : [];
    el.querySelector('#swm-bg').src = (pack.map && pack.map.bgImage) || pack.battleBg || '';
    el.querySelector('#swm-title').textContent = pack.title || pack.entryLabel || packId;
    el.querySelector('#swm-prog').textContent = `制霸 ${clears.size} / ${nodes.length}`;

    // Auto-pick first uncleared stage (or final stage if all cleared)
    const nextNode = nodes.find((n) => !clears.has(n.stageId)) || nodes[nodes.length - 1];
    selectedStageId = nextNode ? nextNode.stageId : null;

    const nodesEl = el.querySelector('#swm-nodes');
    const infoEl = el.querySelector('#swm-info');
    const renderNodes = () => {
      nodesEl.innerHTML = nodes.map((n) => {
        const cleared = clears.has(n.stageId);
        const active = n.stageId === selectedStageId;
        const st = STAGE_TO_DEF[n.stageId];
        const border = active ? '#fef08a' : (cleared ? '#4ade80' : '#f59e0b');
        const bg = active ? 'rgba(245,158,11,0.92)' : (cleared ? 'rgba(21,128,61,0.88)' : 'rgba(15,23,42,0.88)');
        const txtCol = active ? '#111827' : '#f8fafc';
        return `<button type="button" data-sid="${n.stageId}" style="position:absolute;left:${n.x}%;top:${n.y}%;transform:translate(-50%,-50%);min-width:44px;height:44px;border-radius:999px;border:2px solid ${border};background:${bg};color:${txtCol};font-weight:900;font-size:13px;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,0.65);">${cleared ? '✓' : n.order}</button>`;
      }).join('');
      nodesEl.querySelectorAll('button[data-sid]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedStageId = btn.dataset.sid;
          renderNodes();
        });
      });
      const curSt = STAGE_TO_DEF[selectedStageId];
      infoEl.textContent = curSt ? `${curSt.shortTitle || curSt.name} — ${curSt.desc || ''}` : '';
    };
    renderNodes();
    el.classList.remove('hidden');
    if (mapParticleEng) mapParticleEng.start((pack.map && pack.map.particleTheme) || 'stars');
    if (NS.bgm && pack.bgm && (pack.bgm.map || pack.bgm.normal)) {
      NS.bgm.setTrack(pack.bgm.map || pack.bgm.normal, 0, -1);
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
