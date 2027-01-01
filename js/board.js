/* =========================================================
   Aether Spire - 6x5 Runestone Board & Mouse-Drag Engine
   ========================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  let orbUidCounter = 1;

  // High-Definition Elemental Gem Assets (Normal + Enhanced for Fire/Water/Wood/Light/Dark/Heart)
  const GEM_ASSET_VER = '20261227_192';
  const GEM_TYPES = ['fire', 'water', 'wood', 'light', 'dark', 'heart'];
  NS.getGemImageUrl = function (type, enhanced = false) {
    const safeType = GEM_TYPES.includes(type) ? type : 'light';
    return `assets/elemental_gems/${safeType}_${enhanced ? 'enhanced' : 'normal'}.png?v=${GEM_ASSET_VER}`;
  };

  // Preload all 12 gem PNGs during idle time after initial paint so they never stall startup!
  const _preloadedGemImgs = [];
  const _scheduleGemPreload = () => {
    if (_preloadedGemImgs.length) return;
    GEM_TYPES.forEach((t) => {
      [false, true].forEach((enh) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = NS.getGemImageUrl(t, enh);
        _preloadedGemImgs.push(img);
      });
    });
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(_scheduleGemPreload, { timeout: 1400 });
  } else {
    setTimeout(_scheduleGemPreload, 900);
  }

  function sleep(ms) {
    const scale = (NS._battleSpeed === 2 && ms >= 35) ? 0.56 : 1;
    return new Promise((res) => setTimeout(res, Math.max(16, Math.round(ms * scale))));
  }

  class RunestoneBoard {
    constructor(opts) {
      this.boardEl = opts.boardEl;
      this.trailSvg = opts.trailSvg;
      this.ghostOrbEl = opts.ghostOrbEl;
      this.cursorTimerEl = opts.cursorTimerEl;
      this.cursorRingCircle = opts.cursorRingCircle;
      this.cursorTimerText = opts.cursorTimerText;
      this.dragTimerBarEl = opts.dragTimerBarEl || null;
      this.dragTimerFillEl = opts.dragTimerFillEl || null;
      this.hintSvg = opts.hintSvg;

      this.cols = NS.BOARD_COLS;
      this.rows = NS.BOARD_ROWS;
      this.grid = []; // [r][c] -> { id, type, enhanced, locked, burning }
      this.orbElements = new Map(); // orb.id -> DOM element

      this.inputEnabled = false;
      this.dragging = false;
      this.dragMoved = false;
      this.dragStartCell = null;
      this.dragCurCell = null;
      this.dragOrb = null;
      this.trailPoints = [];
      this._dragFullPath = [];
      this.dragFirstSwapTs = 0;
      this.dragSwapCount = 0;
      this.dragBacktrackCount = 0;
      this._interruptedByShock = false;
      this.lastRouteMetrics = {
        durationSec: 0,
        swaps: 0,
        backtracks: 0,
        zeroBacktrack: false,
        interruptedByShock: false
      };
      this._dragRect = null;
      this._pendingPointerX = 0;
      this._pendingPointerY = 0;
      this._moveRafId = null;

      // Timer state
      this.moveTimeMax = NS.BASE_MOVE_TIME;
      this.timerRunning = false;
      this.timerStartTs = 0;
      this.timerRafId = null;
      this.lastTickSec = null;

      // Time-Stop Free-Arrange mode (Chronos skill)
      this.freeArrangeActive = false;
      this.freeArrangeDuration = 10.0;
      this.freeArrangeMovedAny = false;

      // Drop rate buffs & Tower-of-Saviors Mechanics
      this.fireBoostTurns = 0;
      this.synergyBoostElement = null;
      this.ameliorationThreshold = 4; // 4 orbs in a column (drops to 3 with Team Synergy!)
      this.activePuzzle = null; // { name, cells: [[r,c], ...] }
      this.puzzleOverlayEl = null;

      // Callbacks to GameController
      this.onTurnResolved = opts.onTurnResolved || (() => {});
      this.onBurnStep = opts.onBurnStep || (() => {});
      this.onBurnTileStep = opts.onBurnTileStep || (() => {});
      this.onHellfireDeath = opts.onHellfireDeath || (() => {});
      this.onWeatheredStep = opts.onWeatheredStep || (() => {});
      this.onWeatheredTouch = opts.onWeatheredTouch || (() => {});
      this.onFrostWeatheredExplode = opts.onFrostWeatheredExplode || (() => {});
      this.onShockStep = opts.onShockStep || (() => {});
      this.onStickyStop = opts.onStickyStop || (() => {});
      this.onFrozenBlocked = opts.onFrozenBlocked || (() => {});
      this.onPetrifiedBlocked = opts.onPetrifiedBlocked || (() => {});
      this.onShiftTransform = opts.onShiftTransform || (() => {});
      this.onComboStep = opts.onComboStep || (() => {});
      this.onFreeArrangeStateChange = opts.onFreeArrangeStateChange || (() => {});
      this.onPuzzleSolved = opts.onPuzzleSolved || (() => {});
      this.onColumnAmeliorated = opts.onColumnAmeliorated || (() => {});
      this.onFormationTriggered = opts.onFormationTriggered || (() => {});
      this.onDragPreview = opts.onDragPreview || (() => {});

      // Fixed cell terrain layer (釘在格子上，不會隨符石移動！)
      // Each cell: { sticky: bool, burnTile: bool, orderStart: bool, orderEnd: bool, shiftEl: string|null }
      this.terrains = Array.from({ length: this.rows }, () => Array.from({ length: this.cols }, () => ({})));
      this.terrainLayerEl = null;
      this.orderPath = null; // { start: {r,c}, end: {r,c} }
      this._orderStartedValid = false;
      this._orderEndedValid = false;
      this.hazardVfx = (NS.BoardHazardVfxEngine && this.boardEl)
        ? new NS.BoardHazardVfxEngine(this.boardEl, this.cols, this.rows)
        : null;

      this._bindPointerEvents();
    }

    createOrb(type, flags = {}) {
      const weatherVal = typeof flags.weathered === 'number'
        ? flags.weathered
        : (flags.weathered ? 2 : 0);
      const petrifyVal = typeof flags.petrified === 'number'
        ? flags.petrified
        : (flags.petrified ? 1 : 0);
      const bombVal = typeof flags.bomb === 'number'
        ? flags.bomb
        : (flags.bomb ? 1 : 0);
      return {
        id: orbUidCounter++,
        type: type || this.randomElement(),
        enhanced: !!flags.enhanced,
        locked: !!flags.locked,
        burning: !!flags.burning, // 🔥 灼熱燃燒珠（舊相容）
        frozen: flags.frozen || 0, // ❄ 凍結符石（預設 3 回合不可移動與消除）
        weathered: weatherVal, // 🌪 風化符石（觸碰停轉受傷 + 倒數引爆）
        shocked: !!flags.shocked, // ⚡ 電擊符石（觸碰停轉 + 未消除攻歸 0）
        miasma: !!flags.miasma, // ☠ 腐蝕瘴氣珠
        obscured: !!flags.obscured, // ❓ 隱藏符石
        obscureStrict: !!flags.obscureStrict, // 進階：消除前全程隱藏
        blood: !!flags.blood, // 🩸 化血符石（未消除 → 我方傷害轉敵回血）
        bomb: bombVal, // 💣 引爆符石（敵存且未消 → 引爆扣血；敵死不扣）
        petrified: petrifyVal, // 🪨 石化符石（1~3 重；四側首消解 1 重）
        weakened: !!flags.weakened, // 🥀 弱化符石（每消 1 粒攻 -10%，龍刻亦計入）
        vine: !!flags.vine, // 🌿 枯藤符石（未消除 → 本回合無法回復）
        bubble: !!flags.bubble // 🫧 泡沫之護（全數消除 → 本回合迴避敵人攻擊）
      };
    }

    hasAnyObstacle(orb) {
      return !!(orb && (
        orb.locked || orb.burning || orb.frozen > 0 || orb.weathered > 0 ||
        orb.shocked || orb.miasma || orb.obscured || orb.blood ||
        orb.bomb > 0 || orb.petrified > 0 || orb.weakened || orb.vine || orb.bubble
      ));
    }

    clearOrbObstacles(orb) {
      if (!orb) return;
      orb.locked = false;
      orb.burning = false;
      orb.frozen = 0;
      orb.weathered = 0;
      orb.shocked = false;
      orb.miasma = false;
      orb.obscured = false;
      orb.obscureStrict = false;
      orb.blood = false;
      orb.bomb = 0;
      orb.petrified = 0;
      orb.weakened = false;
      orb.vine = false;
      orb.bubble = false;
    }

    // ===== Fixed Cell Terrain Layer API (黏腐 / 燃燒地形 / 起結有序 / 幻界) =====
    _ensureTerrainLayer() {
      if (!this.boardEl) return null;
      if (!this.terrainLayerEl) {
        let el = this.boardEl.querySelector('.board-terrain-layer');
        if (!el) {
          el = document.createElement('div');
          el.className = 'board-terrain-layer';
          el.setAttribute('aria-hidden', 'true');
          this.boardEl.insertBefore(el, this.boardEl.firstChild);
        }
        this.terrainLayerEl = el;
      }
      return this.terrainLayerEl;
    }

    _ensureFogOverlayLayer() {
      if (!this.boardEl) return null;
      let el = this.boardEl.querySelector('.board-fog-layer');
      if (!el) {
        el = document.createElement('div');
        el.className = 'board-fog-layer';
        el.setAttribute('aria-hidden', 'true');
        this.boardEl.appendChild(el);
      }
      return el;
    }

    _partFogAtCell(r, c) {
      if (!this.boardEl) return;
      const cellEl = this.boardEl.querySelector(`.fog-cell[data-fr="${r}"][data-fc="${c}"]`);
      if (!cellEl) return;
      cellEl.classList.add('is-fog-parted');
      if (cellEl._fogTimer) clearTimeout(cellEl._fogTimer);
      cellEl._fogTimer = setTimeout(() => {
        cellEl.classList.remove('is-fog-parted');
      }, 550);
    }

    applyFogArea(cells) {
      if (!Array.isArray(cells)) return;
      cells.forEach(([r, c]) => {
        if (r >= 0 && r < this.rows && c >= 0 && c < this.cols) {
          this.terrains[r][c].fog = true;
        }
      });
      this.renderTerrains();
    }

    renderTerrains() {
      const layer = this._ensureTerrainLayer();
      const fogLayer = this._ensureFogOverlayLayer();
      if (!layer) return;
      layer.innerHTML = '';
      if (fogLayer) fogLayer.innerHTML = '';
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const t = this.terrains[r] && this.terrains[r][c];
          if (!t) continue;
          const hasUnder = t.sticky || t.burnTile || t.hellfire || t.orderStart || t.orderEnd || t.shiftEl;
          if (hasUnder) {
            const cell = document.createElement('div');
            cell.className = 'terrain-cell';
            cell.dataset.tr = String(r);
            cell.dataset.tc = String(c);
            cell.style.left = `${(c / this.cols) * 100}%`;
            cell.style.top = `${(r / this.rows) * 100}%`;
            cell.style.width = `${100 / this.cols}%`;
            cell.style.height = `${100 / this.rows}%`;
            const inner = [];
            if (t.sticky) inner.push('<div class="tc-layer tc-sticky" title="黏腐地形：一經觸碰立即停止轉珠"></div>');
            if (t.burnTile) inner.push('<div class="tc-layer tc-burn" title="燃燒地形：每次踏入扣除 8% HP"></div>');
            if (t.hellfire) inner.push('<div class="tc-layer tc-hellfire" title="煉獄之火：一經觸碰即時死亡！"><span>即死</span></div>');
            if (t.shiftEl) inner.push(`<div class="tc-layer tc-shift tc-shift-${t.shiftEl}" title="幻界空間：經過的符石轉為${(NS.ELEMENTS[t.shiftEl] && NS.ELEMENTS[t.shiftEl].name) || t.shiftEl}屬"></div>`);
            if (t.orderStart) inner.push(`<div class="tc-layer tc-order-start ${this._orderStartedValid ? 'is-ok' : ''}" title="起結有序起點：從此格開始轉珠"><span>起</span></div>`);
            if (t.orderEnd) inner.push(`<div class="tc-layer tc-order-end ${this._orderStartedValid ? 'is-armed' : ''} ${this._orderEndedValid ? 'is-ok' : ''}" title="起結有序終點：於此格放手結束"><span>結</span></div>`);
            cell.innerHTML = inner.join('');
            layer.appendChild(cell);
          }
          if (t.fog && fogLayer) {
            const fc = document.createElement('div');
            fc.className = 'fog-cell';
            fc.dataset.fr = String(r);
            fc.dataset.fc = String(c);
            fc.style.left = `${(c / this.cols) * 100}%`;
            fc.style.top = `${(r / this.rows) * 100}%`;
            fc.style.width = `${100 / this.cols}%`;
            fc.style.height = `${100 / this.rows}%`;
            fogLayer.appendChild(fc);
          }
        }
      }
      if (this.hazardVfx) this.hazardVfx.syncState(this.grid, this.terrains);
    }

    setCellTerrain(r, c, spec = {}) {
      if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return;
      this.terrains[r][c] = { ...(this.terrains[r][c] || {}), ...spec };
      this.renderTerrains();
    }

    setOrderPath(start, end) {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.terrains[r][c]) {
            delete this.terrains[r][c].orderStart;
            delete this.terrains[r][c].orderEnd;
          }
        }
      }
      if (start && end) {
        this.orderPath = { start: { r: start.r, c: start.c }, end: { r: end.r, c: end.c } };
        this.terrains[start.r][start.c].orderStart = true;
        this.terrains[end.r][end.c].orderEnd = true;
      } else {
        this.orderPath = null;
      }
      this._orderStartedValid = false;
      this._orderEndedValid = false;
      this.renderTerrains();
    }

    setShiftZone(cells, element) {
      if (!Array.isArray(cells) || !element) return;
      cells.forEach(([r, c]) => {
        if (r >= 0 && r < this.rows && c >= 0 && c < this.cols) {
          this.terrains[r][c].shiftEl = element;
        }
      });
      this.renderTerrains();
    }

    clearAllTerrains() {
      this.terrains = Array.from({ length: this.rows }, () => Array.from({ length: this.cols }, () => ({})));
      this.orderPath = null;
      this._orderStartedValid = false;
      this._orderEndedValid = false;
      this.renderTerrains();
    }

    _syncHazardVfx() {
      if (this.hazardVfx) {
        this.hazardVfx.resize();
        this.hazardVfx.syncState(this.grid, this.terrains);
      }
    }

    countRemainingByFlag(flag) {
      let n = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const o = this.grid[r][c];
          if (!o) continue;
          if (flag === 'bomb' || flag === 'frozen' || flag === 'weathered' || flag === 'petrified') {
            if ((o[flag] || 0) > 0) n++;
          } else if (o[flag]) {
            n++;
          }
        }
      }
      return n;
    }

    clearAllBombs() {
      let cleared = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const o = this.grid[r][c];
          if (o && o.bomb > 0) {
            o.bomb = 0;
            cleared++;
            const el = this.orbElements.get(o.id);
            if (el) this._updateOrbVisual(el, o);
          }
        }
      }
      if (cleared > 0) this._syncHazardVfx();
      return cleared;
    }

    detonateRemainingBombs() {
      let bombed = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const o = this.grid[r][c];
          if (o && o.bomb > 0) {
            o.bomb = 0;
            bombed++;
            if (this.hazardVfx) this.hazardVfx.burstAtCell(r, c, 'bomb');
            const el = this.orbElements.get(o.id);
            if (el) this._updateOrbVisual(el, o);
          }
        }
      }
      if (bombed > 0) this._syncHazardVfx();
      return bombed;
    }

    // 發動龍刻脈動／共鳴時，盤面剩餘弱化符石亦計入弱化消除懲罰！
    consumeWeakenedOnResonance() {
      let count = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const o = this.grid[r][c];
          if (o && o.weakened) {
            count++;
            if (this.hazardVfx) this.hazardVfx.burstAtCell(r, c, 'weaken');
          }
        }
      }
      return count;
    }

    // Purify all interactive board hazards (especially ☠ 腐蝕瘴氣珠 & 🔥 灼熱燃燒珠), converting miasma into enhanced orbs!
    purifyBoardHazards(convertMiasmaTo = 'heart') {
      let purifiedCount = 0;
      let miasmaConverted = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const orb = this.grid[r][c];
          if (!orb) continue;
          if (orb.miasma || orb.burning || orb.shocked || orb.weathered > 0 || orb.locked || orb.frozen > 0 || orb.obscured || orb.blood || orb.bomb > 0 || orb.petrified > 0 || orb.weakened || orb.vine || orb.bubble) {
            const wasMiasma = !!orb.miasma;
            this.clearOrbObstacles(orb);
            if (wasMiasma) {
              orb.type = convertMiasmaTo || orb.type;
              orb.enhanced = true;
              miasmaConverted++;
            }
            purifiedCount++;
            const el = this.orbElements.get(orb.id);
            if (el) {
              this._updateOrbVisual(el, orb);
              el.classList.add('skill-flash');
              setTimeout(() => el.classList.remove('skill-flash'), 520);
            }
          }
        }
      }
      this.clearAllTerrains();
      this._syncHazardVfx();
      return { purifiedCount, miasmaConverted };
    }

    spawnEnhancedOrbs(elementType, count = 2) {
      const candidates = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const orb = this.grid[r][c];
          if (orb && !orb.enhanced && !this.hasAnyObstacle(orb)) {
            candidates.push({ r, c, orb });
          }
        }
      }
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
      }
      const picked = candidates.slice(0, count);
      for (const item of picked) {
        item.orb.type = elementType;
        item.orb.enhanced = true;
        const el = this.orbElements.get(item.orb.id);
        if (el) {
          this._updateOrbVisual(el, item.orb);
          el.classList.add('skill-flash');
          setTimeout(() => el.classList.remove('skill-flash'), 380);
        }
      }
    }

    randomElement() {
      if (this.fireBoostTurns > 0 && Math.random() < 0.42) {
        return 'fire';
      }
      if (this.synergyBoostElement && Math.random() < 0.25) {
        return this.synergyBoostElement;
      }
      const keys = NS.ELEMENT_KEYS;
      return keys[Math.floor(Math.random() * keys.length)];
    }

    setMonochromeMode(enabled) {
      if (this.boardEl) {
        this.boardEl.classList.toggle('is-monochrome-board', !!enabled);
      }
    }

    spawnHeroRuneAtClient(clientX, clientY, hero) {
      if (!this.boardEl || !hero) return null;
      const rect = this.boardEl.getBoundingClientRect();
      const cw = rect.width / this.cols;
      const ch = rect.height / this.rows;
      let c = Math.floor((clientX - rect.left) / cw);
      let r = Math.floor((clientY - rect.top) / ch);
      c = Math.max(0, Math.min(this.cols - 1, c));
      r = Math.max(0, Math.min(this.rows - 1, r));
      const orb = this.grid[r] && this.grid[r][c];
      if (!orb) return null;
      orb.type = hero.element || orb.type;
      orb.enhanced = true;
      orb.heroRune = hero.id;
      orb.heroPortrait = hero.portrait || '';
      orb.heroName = hero.shortName || hero.name || '';
      // Does NOT count as a move step & safely removes all burn/weather/freeze/shock/lock/miasma/obscure traps!
      this.clearOrbObstacles(orb);
      const el = this.orbElements.get(orb.id);
      if (el) {
        this._updateOrbVisual(el, orb);
        el.classList.add('skill-flash');
        setTimeout(() => el.classList.remove('skill-flash'), 480);
      }
      if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
      return { r, c, orb };
    }

    clearStaleHeroRunes() {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const orb = this.grid[r][c];
          if (orb && orb.heroRune) {
            delete orb.heroRune;
            delete orb.heroPortrait;
            delete orb.heroName;
            const el = this.orbElements.get(orb.id);
            if (el) this._updateOrbVisual(el, orb);
          }
        }
      }
    }

    setPuzzleShield(puzzleDef) {
      this.activePuzzle = puzzleDef || null;
      if (this.puzzleOverlayEl) {
        this.puzzleOverlayEl.remove();
        this.puzzleOverlayEl = null;
      }
      if (!this.activePuzzle || !Array.isArray(this.activePuzzle.cells) || this.activePuzzle.cells.length === 0) {
        return;
      }
      const overlay = document.createElement('div');
      overlay.className = 'puzzle-shield-overlay';
      const cellSet = new Set(this.activePuzzle.cells.map(([r, c]) => `${r},${c}`));
      for (const [r, c] of this.activePuzzle.cells) {
        const cellEl = document.createElement('div');
        cellEl.className = 'puzzle-shield-cell';
        cellEl.style.left = `${(c / this.cols) * 100}%`;
        cellEl.style.top = `${(r / this.rows) * 100}%`;
        cellEl.style.width = `${100 / this.cols}%`;
        cellEl.style.height = `${100 / this.rows}%`;
        // Highlight outer perimeter borders cleanly like ToS Puzzle Shield
        if (!cellSet.has(`${r - 1},${c}`)) cellEl.classList.add('pb-top');
        if (!cellSet.has(`${r + 1},${c}`)) cellEl.classList.add('pb-bot');
        if (!cellSet.has(`${r},${c - 1}`)) cellEl.classList.add('pb-left');
        if (!cellSet.has(`${r},${c + 1}`)) cellEl.classList.add('pb-right');
        overlay.appendChild(cellEl);
      }
      const tag = document.createElement('div');
      tag.className = 'puzzle-shield-tag';
      tag.textContent = `🧩 拼圖盾：${this.activePuzzle.name}（同色填滿破防）`;
      overlay.appendChild(tag);
      this.boardEl.appendChild(overlay);
      this.puzzleOverlayEl = overlay;
    }

    _spawnAmeliorationBeam(col) {
      const beam = document.createElement('div');
      beam.className = 'amelioration-col-beam';
      beam.style.left = `${(col / this.cols) * 100}%`;
      beam.style.width = `${100 / this.cols}%`;
      beam.innerHTML = '<span>✦昇華</span>';
      this.boardEl.appendChild(beam);
      setTimeout(() => beam.remove(), 820);
    }

    /**
     * Detects 6 distinct Runestone Formation geometries in a matched cluster:
     * cross (✚), row6 (━), t_shape (⚡), l_shape (🛡), square2x2 (❖), line4 (◆)
     */
    _detectClusterFormations(cells) {
      if (!cells || cells.length < 4) return [];
      const set = new Set(cells.map((p) => `${p.r},${p.c}`));
      const has = (r, c) => set.has(`${r},${c}`);
      const found = [];

      // 1. Cross (✚): center + 4 orthogonal neighbors (5+ orbs)
      for (const p of cells) {
        if (has(p.r - 1, p.c) && has(p.r + 1, p.c) && has(p.r, p.c - 1) && has(p.r, p.c + 1)) {
          found.push({
            id: 'cross',
            center: { r: p.r, c: p.c },
            cells: [
              { r: p.r, c: p.c },
              { r: p.r - 1, c: p.c },
              { r: p.r + 1, c: p.c },
              { r: p.r, c: p.c - 1 },
              { r: p.r, c: p.c + 1 }
            ]
          });
          break;
        }
      }

      // 2. Full 6-Orb Horizontal Row (━)
      for (let r = 0; r < this.rows; r++) {
        if (has(r, 0) && has(r, 1) && has(r, 2) && has(r, 3) && has(r, 4) && has(r, 5)) {
          found.push({
            id: 'row6',
            center: { r, c: 2.5 },
            cells: [0, 1, 2, 3, 4, 5].map((c) => ({ r, c }))
          });
          break;
        }
      }

      // 3. T-Shape (⚡): 4 orientations (only if not already a pure cross at the exact same anchor)
      const crossAnchor = found.find((f) => f.id === 'cross');
      for (const p of cells) {
        if (crossAnchor && crossAnchor.center.r === p.r && crossAnchor.center.c === p.c) continue;
        const { r, c } = p;
        const tPatterns = [
          [[r, c - 1], [r, c], [r, c + 1], [r + 1, c], [r + 2, c]], // ⊤
          [[r, c - 1], [r, c], [r, c + 1], [r - 1, c], [r - 2, c]], // ⊥
          [[r - 1, c], [r, c], [r + 1, c], [r, c + 1], [r, c + 2]], // ⊢
          [[r - 1, c], [r, c], [r + 1, c], [r, c - 1], [r, c - 2]]  // ⊣
        ];
        const hit = tPatterns.find((pts) => pts.every(([pr, pc]) => has(pr, pc)));
        if (hit) {
          found.push({
            id: 't_shape',
            center: { r, c },
            cells: hit.map(([pr, pc]) => ({ r: pr, c: pc }))
          });
          break;
        }
      }

      // 4. L-Shape (🛡): corner + 2 vertical + 2 horizontal (5 orbs)
      for (const p of cells) {
        const { r, c } = p;
        let lHit = null;
        for (const dr of [-1, 1]) {
          for (const dc of [-1, 1]) {
            if (has(r + dr, c) && has(r + 2 * dr, c) && has(r, c + dc) && has(r, c + 2 * dc)) {
              lHit = [
                { r, c },
                { r: r + dr, c },
                { r: r + 2 * dr, c },
                { r, c: c + dc },
                { r, c: c + 2 * dc }
              ];
              break;
            }
          }
          if (lHit) break;
        }
        if (lHit) {
          found.push({ id: 'l_shape', center: { r, c }, cells: lHit });
          break;
        }
      }

      // 5. 2x2 Square Block (❖)
      for (const p of cells) {
        const { r, c } = p;
        if (has(r, c + 1) && has(r + 1, c) && has(r + 1, c + 1)) {
          found.push({
            id: 'square2x2',
            center: { r: r + 0.5, c: c + 0.5 },
            cells: [{ r, c }, { r, c: c + 1 }, { r: r + 1, c }, { r: r + 1, c: c + 1 }]
          });
          break;
        }
      }

      // 6. 4-Orb Straight Line (◆) fallback when no advanced 5-6 orb shape matched
      if (found.length === 0 && cells.length >= 4) {
        const avgR = cells.reduce((acc, p) => acc + p.r, 0) / cells.length;
        const avgC = cells.reduce((acc, p) => acc + p.c, 0) / cells.length;
        found.push({ id: 'line4', center: { r: avgR, c: avgC }, cells });
      }

      return found;
    }

    /**
     * Renders a luminous bespoke geometric SVG rune directly over the formed cells
     * PLUS a bold floating Formation Symbol & Buff badge so players immediately see what triggered!
     */
    _spawnFormationSymbolFx(fm, clusterType) {
      const def = NS.FORMATION_DEFS && NS.FORMATION_DEFS[fm.id];
      if (!def) return;

      // 1. Highlight every cell of the formation with a glowing geometric aura
      const wrap = document.createElement('div');
      wrap.className = `formation-rune-overlay fm-${fm.id}`;

      for (const cell of fm.cells) {
        const tile = document.createElement('div');
        tile.className = 'fm-glow-cell';
        tile.style.left = `${(cell.c / this.cols) * 100}%`;
        tile.style.top = `${(cell.r / this.rows) * 100}%`;
        tile.style.width = `${100 / this.cols}%`;
        tile.style.height = `${100 / this.rows}%`;
        tile.style.borderColor = def.color;
        tile.style.boxShadow = `inset 0 0 14px ${def.glow}, 0 0 12px ${def.glow}`;
        wrap.appendChild(tile);
      }

      // 2. Central giant glowing geometric emblem symbol right on the formation center
      const emblem = document.createElement('div');
      emblem.className = `fm-center-emblem fm-emblem-${fm.id}`;
      emblem.style.left = `${((fm.center.c + 0.5) / this.cols) * 100}%`;
      emblem.style.top = `${((fm.center.r + 0.5) / this.rows) * 100}%`;
      emblem.style.color = def.color;
      emblem.style.textShadow = `0 0 18px ${def.glow}, 0 0 34px ${def.glow}, 0 2px 6px #000`;
      emblem.innerHTML = `<span class="fm-sym-glyph">${def.symbol}</span>`;
      wrap.appendChild(emblem);

      // 3. Crisp floating Buff Label Banner explaining the triggered bonus
      const extraLabel = fm.id === 'square2x2' && clusterType === 'heart' ? '心方陣 體+28%!' : def.short;
      const badge = document.createElement('div');
      badge.className = `fm-buff-banner fm-banner-${fm.id}`;
      badge.style.left = `${Math.max(18, Math.min(82, ((fm.center.c + 0.5) / this.cols) * 100))}%`;
      badge.style.top = `${Math.max(10, ((fm.center.r + 0.25) / this.rows) * 100)}%`;
      badge.style.borderColor = def.color;
      badge.innerHTML = `<span class="fmb-ico">${def.symbol}</span><b>${def.name}</b><em>${extraLabel}</em>`;
      wrap.appendChild(badge);

      this.boardEl.appendChild(wrap);
      setTimeout(() => wrap.remove(), 1150);
    }

    initFreshBoard() {
      this.grid = [];
      for (let r = 0; r < this.rows; r++) {
        const row = [];
        for (let c = 0; c < this.cols; c++) {
          let type = this.randomElement();
          // Prevent accidental 3-in-a-row on initial board
          let guard = 0;
          while (guard < 20) {
            const leftMatch = c >= 2 && row[c - 1].type === type && row[c - 2].type === type;
            const upMatch = r >= 2 && this.grid[r - 1][c].type === type && this.grid[r - 2][c].type === type;
            if (!leftMatch && !upMatch) break;
            type = this.randomElement();
            guard++;
          }
          row.push(this.createOrb(type));
        }
        this.grid.push(row);
      }
      this.clearHint();
      this.renderFullBoard();
    }

    getCellRectInfo() {
      const rect = this.boardEl.getBoundingClientRect();
      return {
        rect,
        cellW: rect.width / this.cols,
        cellH: rect.height / this.rows
      };
    }

    renderFullBoard() {
      // Remove existing orb DOM nodes
      this.orbElements.forEach((el) => el.remove());
      this.orbElements.clear();

      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const orb = this.grid[r][c];
          if (orb) {
            const el = this._createOrbElement(orb);
            this.boardEl.appendChild(el);
            this.orbElements.set(orb.id, el);
            this._positionOrbEl(el, r, c, false);
          }
        }
      }
    }

    _createOrbElement(orb) {
      const el = document.createElement('div');
      el.className = `runestone orb-${orb.type}`;
      el.dataset.orbId = orb.id;
      el.style.width = `${100 / this.cols}%`;
      el.style.height = `${100 / this.rows}%`;
      this._updateOrbVisual(el, orb);
      return el;
    }

    _updateOrbVisual(el, orb, baseClass = 'runestone') {
      el.className = `${baseClass} orb-${orb.type}`;
      if (orb.enhanced) el.classList.add('is-enhanced');
      if (orb.locked) el.classList.add('is-locked');
      if (orb.burning) el.classList.add('is-burning');
      if (orb.frozen > 0) el.classList.add('is-frozen');
      if (orb.weathered > 0) {
        el.classList.add('is-weathered');
        if (orb.weathered <= 1) el.classList.add('is-weather-urgent');
      }
      if (orb.shocked) el.classList.add('is-shocked');
      if (orb.miasma) el.classList.add('is-miasma');
      if (orb.obscured) el.classList.add('is-obscured');
      if (orb.blood) el.classList.add('is-blood');
      if (orb.bomb > 0) el.classList.add('is-bomb');
      if (orb.petrified > 0) el.classList.add('is-petrified');
      if (orb.weakened) el.classList.add('is-weakened');
      if (orb.vine) el.classList.add('is-vine');
      if (orb.bubble) el.classList.add('is-bubble');
      if (orb.heroRune) el.classList.add('is-hero-rune');

      const meta = NS.ELEMENTS[orb.type];
      const gemUrl = NS.getGemImageUrl(orb.type, !!orb.enhanced);
      const gemImgHtml = `<img class="orb-gem-img ${orb.enhanced ? 'is-enhanced-gem' : 'is-normal-gem'}" src="${gemUrl}" alt="${meta ? meta.name : orb.type}" draggable="false" decoding="async" />`;
      const heroRuneHtml = orb.heroRune
        ? `<div class="orb-hero-rune-badge" title="角色符石：${orb.heroName || ''}（首消追加 100% 追打！）"><img src="${orb.heroPortrait || ''}" alt="${orb.heroName || ''}" draggable="false" /></div>`
        : '';

      el.innerHTML = `
        <div class="orb-facet">
          ${orb.obscured ? '<div class="orb-obscured-mask" title="隱藏符石：無法看清屬性">?</div>' : gemImgHtml}
          ${heroRuneHtml}
          ${orb.enhanced && !orb.obscured ? '<span class="orb-plus" title="強化符石 (+)">+</span>' : ''}
          ${orb.locked ? '<div class="orb-lock-overlay" title="鎖定符石：未消除會增強敵人攻擊">⛓</div>' : ''}
          ${orb.burning ? '<div class="orb-burn-overlay" title="灼熱燃燒珠：滑過扣除 10% HP（請繞路！）"></div>' : ''}
          ${orb.frozen > 0 ? `<div class="orb-freeze-overlay" title="凍結符石：剩 ${orb.frozen} 回合無法移動與消除"><span>${orb.frozen}</span></div>` : ''}
          ${orb.weathered > 0 ? `<div class="orb-weather-overlay" title="風化符石：觸碰停轉並受傷，剩 ${orb.weathered} 回合"><b>${orb.weathered}</b></div>` : ''}
          ${orb.shocked ? '<div class="orb-shock-overlay" title="電擊符石：觸碰強制停轉；未消除本回合攻擊無效"></div>' : ''}
          ${orb.miasma ? '<div class="orb-miasma-overlay" title="腐蝕瘴氣珠：消除會反噬扣血 6% HP"></div>' : ''}
          ${orb.blood ? '<div class="orb-blood-overlay" title="化血符石：未消除時敵人回復等量傷害 HP"></div>' : ''}
          ${orb.bomb > 0 ? `<div class="orb-bomb-overlay" title="引爆符石：未消除且敵人存活時引爆扣血"><b>${orb.bomb}</b></div>` : ''}
          ${orb.petrified > 0 ? `<div class="orb-petrify-overlay" title="石化符石：剩 ${orb.petrified} 重，首消四側相鄰解 1 重"><span>${orb.petrified}</span></div>` : ''}
          ${orb.weakened ? '<div class="orb-weaken-overlay" title="弱化符石：每消除 1 粒全隊攻 -10%"></div>' : ''}
          ${orb.vine ? '<div class="orb-vine-overlay" title="枯藤符石：未消除時本回合無法回復"></div>' : ''}
          ${orb.bubble ? '<div class="orb-bubble-overlay" title="泡沫之護：全部消除可迴避本回合敵方攻擊！"></div>' : ''}
        </div>
      `;
    }

    _positionOrbEl(el, r, c, animate = true) {
      if (!animate) {
        el.style.transition = 'none';
      } else {
        el.style.transition = '';
      }
      // Pure GPU-composited translate3d (0 layout reflow!)
      el.style.transform = `translate3d(${c * 100}%, ${r * 100}%, 0)`;
      if (!animate) {
        el.dataset.noAnim = '1';
        requestAnimationFrame(() => {
          if (el.dataset.noAnim === '1') {
            el.style.transition = '';
            delete el.dataset.noAnim;
          }
        });
      }
    }

    syncAllPositions() {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const orb = this.grid[r][c];
          if (!orb) continue;
          let el = this.orbElements.get(orb.id);
          if (!el) {
            el = this._createOrbElement(orb);
            this.boardEl.appendChild(el);
            this.orbElements.set(orb.id, el);
          }
          this._positionOrbEl(el, r, c, true);
        }
      }
    }

    _bindPointerEvents() {
      this.boardEl.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || !this.inputEnabled) return;
        e.preventDefault();
        NS.sound.init();
        this.clearHint();

        const cell = this._clientToCell(e.clientX, e.clientY, true);
        if (!cell) return;

        const orb = this.grid[cell.r][cell.c];
        if (!orb) return;

        // Frozen or Petrified orb cannot be picked up directly!
        if (orb.frozen > 0) {
          NS.sound.freezeHit();
          const frozenEl = this.orbElements.get(orb.id);
          if (frozenEl) {
            frozenEl.classList.add('orb-shake-blocked');
            setTimeout(() => frozenEl.classList.remove('orb-shake-blocked'), 260);
          }
          if (this.hazardVfx) this.hazardVfx.burstAtCell(cell.r, cell.c, 'freeze');
          this.onFrozenBlocked();
          return;
        }
        if (orb.petrified > 0) {
          NS.sound.freezeHit();
          const petEl = this.orbElements.get(orb.id);
          if (petEl) {
            petEl.classList.add('orb-shake-blocked');
            setTimeout(() => petEl.classList.remove('orb-shake-blocked'), 260);
          }
          if (this.hazardVfx) this.hazardVfx.burstAtCell(cell.r, cell.c, 'petrify');
          this.onPetrifiedBlocked();
          return;
        }

        // Fixed Terrain Check on Pickup: Hellfire (煉獄之火即死) / Sticky (黏腐) / Fog / Order Start
        const startTer = this.terrains[cell.r] && this.terrains[cell.r][cell.c];
        if (startTer && startTer.hellfire) {
          if (this.hazardVfx) this.hazardVfx.burstAtCell(cell.r, cell.c, 'hellfire');
          this.inputEnabled = false;
          this.onHellfireDeath(cell.r, cell.c);
          return;
        }
        if (startTer && startTer.fog) {
          this._partFogAtCell(cell.r, cell.c);
        }
        if (startTer && startTer.sticky) {
          NS.sound.shockHit();
          if (this.hazardVfx) this.hazardVfx.burstAtCell(cell.r, cell.c, 'sticky');
          this.onStickyStop();
          return;
        }
        if (this.orderPath) {
          this._orderStartedValid = (cell.r === this.orderPath.start.r && cell.c === this.orderPath.start.c);
          this._orderEndedValid = false;
          this.renderTerrains();
          if (this._orderStartedValid && this.hazardVfx) {
            this.hazardVfx.burstAtCell(cell.r, cell.c, 'orderStart');
          }
        }

        // Picking up an obscured mist orb reveals its true element (unless obscureStrict!)
        if (orb.obscured && !orb.obscureStrict) {
          orb.obscured = false;
          const obsEl = this.orbElements.get(orb.id);
          if (obsEl) this._updateOrbVisual(obsEl, orb);
          NS.sound.mistReveal();
        }

        // Picking up a ⚡ 電擊符石 directly triggers instant lockdown & ends drag!
        if (orb.shocked) {
          NS.sound.shockHit();
          if (this.hazardVfx) this.hazardVfx.burstAtCell(cell.r, cell.c, 'shock');
          this._interruptedByShock = true;
          this.onShockStep();
          this.inputEnabled = false;
          this.resolveBoardMatches();
          return;
        }
        // Picking up a 🌪 風化符石 directly stops drag & hurts player!
        if (orb.weathered > 0) {
          NS.sound.weatheredPop();
          if (this.hazardVfx) this.hazardVfx.burstAtCell(cell.r, cell.c, 'weather');
          this.onWeatheredTouch(cell.r, cell.c);
          this.inputEnabled = false;
          this.resolveBoardMatches();
          return;
        }
        // Fixed Burning Terrain on Pickup
        if (startTer && startTer.burnTile) {
          if (this.hazardVfx) this.hazardVfx.burstAtCell(cell.r, cell.c, 'burn');
          this.onBurnTileStep(cell.r, cell.c);
        }

        this.dragging = true;
        this.dragMoved = false;
        this.dragStartCell = { r: cell.r, c: cell.c };
        this.dragCurCell = { r: cell.r, c: cell.c };
        this.dragOrb = orb;
        this.trailPoints = [{ r: cell.r, c: cell.c }];
        this._dragFullPath = [{ r: cell.r, c: cell.c }];
        this.dragFirstSwapTs = 0;
        this.dragSwapCount = 0;
        this.dragBacktrackCount = 0;
        this._interruptedByShock = false;
        this._dragRect = this.boardEl.getBoundingClientRect();
        document.body.classList.add('is-orb-dragging');

        const el = this.orbElements.get(orb.id);
        if (el) el.classList.add('is-dragging-source');

        this._showGhostOrb(orb, e.clientX, e.clientY);
        this._updateTrailSvg();
        NS.sound.pickup();

        // In Free-Arrange mode, start the shared 10s countdown upon first pickup
        if (this.freeArrangeActive && !this.timerRunning) {
          this._startCountdown(this.freeArrangeDuration);
        }
      });

      const flushPointerVisuals = () => {
        this._moveRafId = null;
        if (!this.dragging) return;
        this._moveGhostOrb(this._pendingPointerX, this._pendingPointerY);
        this._updateCursorTimerPosition(this._pendingPointerX, this._pendingPointerY);
      };

      window.addEventListener('pointermove', (e) => {
        if (!this.dragging) return;
        e.preventDefault();

        this._pendingPointerX = e.clientX;
        this._pendingPointerY = e.clientY;
        if (!this._moveRafId) {
          this._moveRafId = requestAnimationFrame(flushPointerVisuals);
        }

        const targetCell = this._clientToCell(e.clientX, e.clientY, false);
        if (!targetCell) return;

        if (targetCell.r !== this.dragCurCell.r || targetCell.c !== this.dragCurCell.c) {
          this._stepDragToward(targetCell, e.clientX, e.clientY);
        }
      });

      window.addEventListener('pointerup', () => {
        if (!this.dragging) return;
        this._finishSingleDrag(false);
      });

      window.addEventListener('pointercancel', () => {
        if (!this.dragging) return;
        this._finishSingleDrag(false);
      });
    }

    _clientToCell(clientX, clientY, strictInside) {
      const rect = this._dragRect || this.boardEl.getBoundingClientRect();
      const cellW = rect.width / this.cols;
      const cellH = rect.height / this.rows;
      const relX = clientX - rect.left;
      const relY = clientY - rect.top;

      if (strictInside) {
        if (relX < 0 || relY < 0 || relX > rect.width || relY > rect.height) return null;
      }

      // Magnetic border clamping so dragging out of bounds never drops the orb!
      const clampedX = Math.max(0, Math.min(rect.width - 1, relX));
      const clampedY = Math.max(0, Math.min(rect.height - 1, relY));
      const c = Math.floor(clampedX / cellW);
      const r = Math.floor(clampedY / cellH);
      return { r, c, localX: (clampedX % cellW) / cellW, localY: (clampedY % cellH) / cellH };
    }

    _stepDragToward(targetCell, clientX, clientY) {
      // Allow multi-cell fast mouse swipe by stepping 1 cell at a time
      let guard = 0;
      while ((this.dragCurCell.r !== targetCell.r || this.dragCurCell.c !== targetCell.c) && guard < 12) {
        guard++;
        const dr = Math.sign(targetCell.r - this.dragCurCell.r);
        const dc = Math.sign(targetCell.c - this.dragCurCell.c);

        // Responsive 8-direction diagonal swap (up-right, up-left, down-right, down-left):
        // only filter an ultra-tiny 2px corner graze (~0.64 radius from cell center)
        if (dr !== 0 && dc !== 0 && Math.abs(targetCell.r - this.dragCurCell.r) === 1 && Math.abs(targetCell.c - this.dragCurCell.c) === 1) {
          const distFromCenter = Math.hypot(targetCell.localX - 0.5, targetCell.localY - 0.5);
          if (distFromCenter > 0.64) {
            break;
          }
        }

        const nextR = this.dragCurCell.r + dr;
        const nextC = this.dragCurCell.c + dc;
        if (nextR < 0 || nextR >= this.rows || nextC < 0 || nextC >= this.cols) break;

        const targetOrb = this.grid[nextR][nextC];
        // Frozen or Petrified orb acts as an immovable block in the path!
        if (targetOrb && targetOrb.frozen > 0) {
          NS.sound.freezeHit();
          const fEl = this.orbElements.get(targetOrb.id);
          if (fEl) {
            fEl.classList.add('orb-shake-blocked');
            setTimeout(() => fEl.classList.remove('orb-shake-blocked'), 260);
          }
          if (this.hazardVfx) this.hazardVfx.burstAtCell(nextR, nextC, 'freeze');
          break;
        }
        if (targetOrb && targetOrb.petrified > 0) {
          NS.sound.freezeHit();
          const pEl = this.orbElements.get(targetOrb.id);
          if (pEl) {
            pEl.classList.add('orb-shake-blocked');
            setTimeout(() => pEl.classList.remove('orb-shake-blocked'), 260);
          }
          if (this.hazardVfx) this.hazardVfx.burstAtCell(nextR, nextC, 'petrify');
          break;
        }

        // Start timer ONLY on first actual cell swap!
        if (!this.dragMoved) {
          this.dragMoved = true;
          this.dragFirstSwapTs = performance.now();
          this.freeArrangeMovedAny = true;
          if (!this.timerRunning) {
            const dur = this.freeArrangeActive ? this.freeArrangeDuration : this.moveTimeMax;
            this._startCountdown(dur);
          }
          this._updateCursorTimerPosition(clientX, clientY);
        }

        // Route Bonus Precision Tracking: detect immediate backtrack (A -> B -> A)
        if (this._dragFullPath.length >= 2) {
          const prevCell = this._dragFullPath[this._dragFullPath.length - 2];
          if (prevCell.r === nextR && prevCell.c === nextC) {
            this.dragBacktrackCount++;
          }
        }
        this.dragSwapCount++;

        const swappedOrb = targetOrb;
        // Reveal obscured mist orb when dragging over it (unless obscureStrict!)
        if (swappedOrb.obscured && !swappedOrb.obscureStrict) {
          swappedOrb.obscured = false;
          const obsEl = this.orbElements.get(swappedOrb.id);
          if (obsEl) this._updateOrbVisual(obsEl, swappedOrb);
          NS.sound.mistReveal();
        }

        // Swap in grid
        this.grid[this.dragCurCell.r][this.dragCurCell.c] = swappedOrb;
        this.grid[nextR][nextC] = this.dragOrb;

        // ☠ 煉獄之火 (Hellfire): touching immediately kills the summoner!
        const nextTer = this.terrains[nextR] && this.terrains[nextR][nextC];
        if (nextTer && nextTer.hellfire) {
          if (this.hazardVfx) this.hazardVfx.burstAtCell(nextR, nextC, 'hellfire');
          this.cancelDrag();
          this.inputEnabled = false;
          this.onHellfireDeath(nextR, nextC);
          return;
        }
        // 🌫 迷霧地形 (Fog): briefly parts fog when dragged over so player peeks underneath
        if (nextTer && nextTer.fog) {
          this._partFogAtCell(nextR, nextC);
        }
        // 🌀 幻變空間 (Shift Zone): passing through immediately transforms orb element!
        if (nextTer && nextTer.shiftEl && this.dragOrb.type !== nextTer.shiftEl) {
          this.dragOrb.type = nextTer.shiftEl;
          const dElNow = this.orbElements.get(this.dragOrb.id);
          if (dElNow) {
            this._updateOrbVisual(dElNow, this.dragOrb);
            dElNow.classList.add('skill-flash');
            setTimeout(() => dElNow.classList.remove('skill-flash'), 300);
          }
          this._updateOrbVisual(this.ghostOrbEl, this.dragOrb, 'ghost-orb');
          if (this.hazardVfx) this.hazardVfx.burstAtCell(nextR, nextC, 'shift', nextTer.shiftEl);
          this.onShiftTransform(nextR, nextC, nextTer.shiftEl);
        }

        // Animate DOM positions
        const swappedEl = this.orbElements.get(swappedOrb.id);
        const dragEl = this.orbElements.get(this.dragOrb.id);
        if (swappedEl) this._positionOrbEl(swappedEl, this.dragCurCell.r, this.dragCurCell.c, true);
        if (dragEl) this._positionOrbEl(dragEl, nextR, nextC, true);

        this.dragCurCell = { r: nextR, c: nextC };
        this._dragFullPath.push({ r: nextR, c: nextC });
        this.trailPoints.push({ r: nextR, c: nextC });
        if (this.trailPoints.length > 26) this.trailPoints.shift();
        this._updateTrailSvg();
        NS.sound.swap(this.dragSwapCount);
        if (typeof this.onDragPreview === 'function') {
          this.onDragPreview(this._computeLivePreview());
        }

        // 🔥 固定燃燒地形: 每次滑入扣除 8% HP (火焰固定在格子不移動!)
        if (nextTer && nextTer.burnTile) {
          if (this.hazardVfx) this.hazardVfx.burstAtCell(nextR, nextC, 'burn');
          this.onBurnTileStep(nextR, nextC);
        }
        // 🔥 灼熱燃燒珠 (舊相容): 滑過立刻扣除 10% HP
        if (swappedOrb.burning) {
          if (this.hazardVfx) this.hazardVfx.burstAtCell(nextR, nextC, 'burn');
          this.onBurnStep();
        }
        // 🟣 黏腐地形: 一經觸碰即時強制停止移動符石（無傷）
        if (nextTer && nextTer.sticky) {
          NS.sound.shockHit();
          if (this.hazardVfx) this.hazardVfx.burstAtCell(nextR, nextC, 'sticky');
          this.onStickyStop();
          this._finishSingleDrag(true);
          return;
        }
        // 🌪 風化符石: 一經觸碰即時停止移動並造成傷害
        if (swappedOrb.weathered > 0) {
          NS.sound.weatheredPop();
          if (this.hazardVfx) this.hazardVfx.burstAtCell(nextR, nextC, 'weather');
          this.onWeatheredTouch(nextR, nextC);
          this._finishSingleDrag(true);
          return;
        }
        // ⚡ 電擊符石: 一經觸碰立刻強制停止轉珠（未消除則本回合攻=0！）
        if (swappedOrb.shocked) {
          NS.sound.shockHit();
          if (this.hazardVfx) this.hazardVfx.burstAtCell(nextR, nextC, 'shock');
          this._interruptedByShock = true;
          this.onShockStep();
          this._finishSingleDrag(true);
          return;
        }
      }
    }

    _showGhostOrb(orb, x, y) {
      this._updateOrbVisual(this.ghostOrbEl, orb, 'ghost-orb');
      const rect = this._dragRect || this.boardEl.getBoundingClientRect();
      if (rect && rect.width > 0 && rect.height > 0) {
        const cellW = rect.width / this.cols;
        const cellH = rect.height / this.rows;
        // Match board cell 1:1 exactly so the dragged orb never enlarges!
        this.ghostOrbEl.style.width = `${cellW}px`;
        this.ghostOrbEl.style.height = `${cellH}px`;
        // Compact timer ring hugging only the single orb (~94% of one cell)
        const ringSize = Math.round(Math.min(cellW, cellH) * 0.94);
        this.cursorTimerEl.style.width = `${ringSize}px`;
        this.cursorTimerEl.style.height = `${ringSize}px`;
      }
      this.ghostOrbEl.classList.add('active');
      this._moveGhostOrb(x, y);
    }

    _moveGhostOrb(x, y) {
      this.ghostOrbEl.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }

    _hideGhostOrb() {
      this.ghostOrbEl.classList.remove('active');
    }

    _updateCursorTimerPosition(x, y) {
      if (!this.timerRunning) return;
      this.cursorTimerEl.classList.add('active');
      this.cursorTimerEl.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }

    _startCountdown(durationSec) {
      this.timerRunning = true;
      this.timerDuration = durationSec;
      this.timerStartTs = performance.now();
      this.lastTickSec = Math.ceil(durationSec);
      const circumference = 2 * Math.PI * 34; // r=34 in SVG
      this.cursorRingCircle.style.strokeDasharray = `${circumference}`;
      if (this.dragTimerBarEl) this.dragTimerBarEl.classList.remove('hidden');

      const tick = (now) => {
        if (!this.timerRunning) return;
        const elapsed = (now - this.timerStartTs) / 1000;
        const remain = Math.max(0, this.timerDuration - elapsed);
        const ratio = remain / this.timerDuration;

        this.cursorRingCircle.style.strokeDashoffset = `${circumference * (1 - ratio)}`;
        this.cursorTimerText.textContent = remain.toFixed(1);
        if (this.dragTimerFillEl) {
          this.dragTimerFillEl.style.width = `${Math.max(0, Math.min(100, ratio * 100))}%`;
          this.dragTimerFillEl.classList.toggle('urgent', remain <= 2.0);
        }

        if (remain <= 2.0) {
          this.cursorTimerEl.classList.add('urgent');
          const curHalf = Math.ceil(remain * 2);
          if (curHalf !== this.lastTickSec) {
            this.lastTickSec = curHalf;
            NS.sound.tick(curHalf);
          }
        } else {
          this.cursorTimerEl.classList.remove('urgent');
        }

        // Also update free-arrange banner timer if active
        if (this.freeArrangeActive) {
          this.onFreeArrangeStateChange(true, remain);
        }

        if (remain <= 0) {
          this._stopCountdown();
          if (this.freeArrangeActive) {
            this.finishFreeArrangeNow();
          } else {
            this._finishSingleDrag(true);
          }
          return;
        }
        this.timerRafId = requestAnimationFrame(tick);
      };
      this.timerRafId = requestAnimationFrame(tick);
    }

    _stopCountdown() {
      this.timerRunning = false;
      if (this.timerRafId) {
        cancelAnimationFrame(this.timerRafId);
        this.timerRafId = null;
      }
      this.cursorTimerEl.classList.remove('active', 'urgent');
      if (this.dragTimerBarEl) this.dragTimerBarEl.classList.add('hidden');
      if (this.dragTimerFillEl) {
        this.dragTimerFillEl.style.width = '100%';
        this.dragTimerFillEl.classList.remove('urgent');
      }
    }

    _updateTrailSvg() {
      // Drag trail path disabled per user preference for a clean board view & maximum FPS
      if (this.trailSvg && this.trailSvg.childNodes.length > 0) {
        this.trailSvg.innerHTML = '';
      }
    }

    _finishSingleDrag(timedOut) {
      if (this._moveRafId) {
        cancelAnimationFrame(this._moveRafId);
        this._moveRafId = null;
      }
      this._dragRect = null;
      document.body.classList.remove('is-orb-dragging');
      if (this.dragOrb) {
        const el = this.orbElements.get(this.dragOrb.id);
        if (el) el.classList.remove('is-dragging-source');
      }
      this._hideGhostOrb();
      this.trailPoints = [];
      this._updateTrailSvg();
      if (typeof this.onDragPreview === 'function') this.onDragPreview(null);

      const moved = this.dragMoved;
      if (this.orderPath && this.dragCurCell) {
        this._orderEndedValid = (this.dragCurCell.r === this.orderPath.end.r && this.dragCurCell.c === this.orderPath.end.c);
        this.renderTerrains();
        if (this._orderEndedValid && this._orderStartedValid && this.hazardVfx) {
          this.hazardVfx.burstAtCell(this.dragCurCell.r, this.dragCurCell.c, 'orderEnd');
        }
      }
      const elapsedSec = this.dragFirstSwapTs > 0
        ? Math.max(0.05, (performance.now() - this.dragFirstSwapTs) / 1000)
        : 0;
      this.lastRouteMetrics = {
        durationSec: elapsedSec,
        swaps: this.dragSwapCount || 0,
        backtracks: this.dragBacktrackCount || 0,
        zeroBacktrack: (this.dragSwapCount || 0) >= 4 && (this.dragBacktrackCount || 0) === 0,
        interruptedByShock: !!this._interruptedByShock
      };

      this.dragging = false;
      this.dragMoved = false;
      this.dragOrb = null;
      this.dragStartCell = null;
      this.dragCurCell = null;
      this._dragFullPath = [];
      this.dragFirstSwapTs = 0;

      // In Free-Arrange mode, releasing mouse does NOT end turn unless timer ran out!
      if (this.freeArrangeActive && !timedOut) {
        return;
      }

      this._stopCountdown();

      if (!moved && !timedOut) {
        // Clicked without dragging out of cell -> cleanly cancel, no turn spent!
        return;
      }

      this.inputEnabled = false;
      this.resolveBoardMatches();
    }

    activateFreeArrange(durationSec = 10.0) {
      this.freeArrangeActive = true;
      this.freeArrangeDuration = durationSec;
      this.freeArrangeMovedAny = false;
      this.boardEl.classList.add('free-arrange-mode');
      this.onFreeArrangeStateChange(true, durationSec);
    }

    cancelDrag() {
      this._stopCountdown();
      if (this.dragOrb) {
        const el = this.orbElements.get(this.dragOrb.id);
        if (el) el.classList.remove('is-dragging-source');
      }
      this._hideGhostOrb();
      this.dragging = false;
      this.dragMoved = false;
      this.dragOrb = null;
      this.dragStartCell = null;
      this.dragCurCell = null;
      this.trailPoints = [];
      this._updateTrailSvg();
      if (typeof this.onDragPreview === 'function') this.onDragPreview(null);
      if (this.freeArrangeActive) {
        this.freeArrangeActive = false;
        this.boardEl.classList.remove('free-arrange-mode');
        this.onFreeArrangeStateChange(false, 0);
      }
    }

    finishFreeArrangeNow() {
      if (!this.freeArrangeActive) return;
      this.freeArrangeActive = false;
      this.boardEl.classList.remove('free-arrange-mode');
      this._stopCountdown();
      if (this.dragging) {
        if (this.dragOrb) {
          const el = this.orbElements.get(this.dragOrb.id);
          if (el) el.classList.remove('is-dragging-source');
        }
        this._hideGhostOrb();
        this.dragging = false;
        this.dragOrb = null;
        this.trailPoints = [];
        this._updateTrailSvg();
      }
      this.onFreeArrangeStateChange(false, 0);
      this.inputEnabled = false;
      this.resolveBoardMatches();
    }

    /* =======================================================
       Match-3 Connected Cluster Finder (Tower of Saviors style)
       ======================================================= */
    _computeLivePreview() {
      const clusters = this.findMatchClusters(this.grid);
      const matchedSet = new Set();
      const matchedElements = new Set();
      let hasEnhanced = false;
      let puzzleSolved = false;
      for (const cl of clusters) {
        if (cl.type !== 'heart') matchedElements.add(cl.type);
        const cSet = this.activePuzzle ? new Set() : null;
        for (const p of cl.cells) {
          const k = `${p.r},${p.c}`;
          matchedSet.add(k);
          if (cSet) cSet.add(k);
          const o = this.grid[p.r][p.c];
          if (o && o.enhanced) hasEnhanced = true;
        }
        if (cSet && this.activePuzzle && !puzzleSolved) {
          puzzleSolved = this.activePuzzle.cells.every(([pr, pc]) => cSet.has(`${pr},${pc}`));
        }
      }
      const remainingByEl = { water: 0, fire: 0, wood: 0, light: 0, dark: 0, heart: 0 };
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const o = this.grid[r][c];
          if (o && o.type in remainingByEl && !matchedSet.has(`${r},${c}`)) {
            remainingByEl[o.type]++;
          }
        }
      }
      return {
        combo: clusters.length,
        matchedElements,
        hasEnhanced,
        remainingByEl,
        puzzleSolved
      };
    }

    findMatchClusters(gridObj = this.grid) {
      const matched = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));

      // Horizontal runs >= 3 (exclude Frozen & Petrified orbs — they cannot be matched!)
      for (let r = 0; r < this.rows; r++) {
        let c = 0;
        while (c < this.cols) {
          const cur = gridObj[r][c];
          if (!cur || cur.frozen > 0 || cur.petrified > 0) { c++; continue; }
          let end = c + 1;
          while (end < this.cols && gridObj[r][end] && !(gridObj[r][end].frozen > 0 || gridObj[r][end].petrified > 0) && gridObj[r][end].type === cur.type) {
            end++;
          }
          if (end - c >= 3) {
            for (let k = c; k < end; k++) matched[r][k] = true;
          }
          c = end;
        }
      }

      // Vertical runs >= 3 (exclude Frozen & Petrified orbs)
      for (let c = 0; c < this.cols; c++) {
        let r = 0;
        while (r < this.rows) {
          const cur = gridObj[r][c];
          if (!cur || cur.frozen > 0 || cur.petrified > 0) { r++; continue; }
          let end = r + 1;
          while (end < this.rows && gridObj[end][c] && !(gridObj[end][c].frozen > 0 || gridObj[end][c].petrified > 0) && gridObj[end][c].type === cur.type) {
            end++;
          }
          if (end - r >= 3) {
            for (let k = r; k < end; k++) matched[k][c] = true;
          }
          r = end;
        }
      }

      // Flood-fill orthogonally adjacent matched cells of the same element into combo clusters
      const visited = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));
      const clusters = [];

      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (!matched[r][c] || visited[r][c]) continue;
          const type = gridObj[r][c].type;
          const queue = [{ r, c }];
          visited[r][c] = true;
          const cells = [];

          while (queue.length > 0) {
            const cell = queue.shift();
            cells.push(cell);
            const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            for (const [dr, dc] of dirs) {
              const nr = cell.r + dr;
              const nc = cell.c + dc;
              if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                if (matched[nr][nc] && !visited[nr][nc] && gridObj[nr][nc].type === type) {
                  visited[nr][nc] = true;
                  queue.push({ r: nr, c: nc });
                }
              }
            }
          }

          clusters.push({ type, cells });
        }
      }

      return clusters;
    }

    async resolveBoardMatches() {
      let totalCombo = 0;
      let cascadePass = 0;
      const colElementHits = Array.from({ length: this.cols }, () => ({}));
      const summary = {
        totalCombo: 0,
        groupsByElement: { water: [], fire: [], wood: [], light: [], dark: [], heart: [] },
        aoeElements: new Set(),
        matchedElements: new Set(),
        amelioratedCols: new Set(),
        formations: [],
        puzzleSolved: false,
        clearedLocks: 0,
        clearedMiasma: 0,
        clearedWeakenedCount: 0,
        clearedBubbleCount: 0,
        startedWithBubble: this.countRemainingByFlag('bubble') > 0,
        petrifiedBrokenCount: 0,
        remainingBloodCount: 0,
        remainingShockCount: 0,
        remainingBombCount: 0,
        remainingVineCount: 0,
        remainingBubbleCount: 0,
        orderPathOk: this.orderPath ? (!!this._orderStartedValid && !!this._orderEndedValid) : null,
        defusedFrostWeathered: 0,
        clearedAllBoardElements: new Set(),
        clearedHeroRunes: new Set(),
        routeMetrics: { ...(this.lastRouteMetrics || { durationSec: 0, swaps: 0, backtracks: 0, zeroBacktrack: false }) }
      };

      // Snapshot initial board counts per element before first match pass (for ToS 屬性全消盾!)
      const initialElCounts = { water: 0, fire: 0, wood: 0, light: 0, dark: 0, heart: 0 };
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const o = this.grid[r][c];
          if (o && o.type in initialElCounts) initialElCounts[o.type]++;
        }
      }

      while (true) {
        const clusters = this.findMatchClusters(this.grid);
        if (clusters.length === 0) break;

        // Animate each cluster popping sequentially for crisp Tower-of-Saviors feedback!
        const enhancedSpawns = [];

        for (const cluster of clusters) {
          totalCombo++;
          const count = cluster.cells.length;
          let enhancedCount = 0;
          const isAoE = count >= 5;

          // Check Puzzle Shield completion on first cascade pass (same color fills all puzzle cells!)
          if (cascadePass === 0 && this.activePuzzle && !summary.puzzleSolved) {
            const cSet = new Set(cluster.cells.map((p) => `${p.r},${p.c}`));
            const allCovered = this.activePuzzle.cells.every(([pr, pc]) => cSet.has(`${pr},${pc}`));
            if (allCovered) {
              summary.puzzleSolved = true;
              if (this.puzzleOverlayEl) {
                this.puzzleOverlayEl.classList.add('puzzle-solved-flash');
              }
              this.onPuzzleSolved(this.activePuzzle.name);
            }
          }

          for (const { r, c } of cluster.cells) {
            const orb = this.grid[r][c];
            if (!orb) continue;
            if (orb.enhanced) enhancedCount++;
            if (orb.locked) summary.clearedLocks++;
            if (orb.miasma) summary.clearedMiasma++;
            if (orb.weakened) summary.clearedWeakenedCount++;
            if (orb.bubble) summary.clearedBubbleCount++;
            // ❄ 霜凍風化珠: must be cleared on first cascade pass (首消) to defuse safely!
            if (orb.weathered > 0 && cascadePass === 0) {
              summary.defusedFrostWeathered++;
            }
            // ✦ 角色符石 (ToS Hero Rune): first-match triggers 100% chase strike + 1-turn fatigue!
            if (orb.heroRune && cascadePass === 0) {
              summary.clearedHeroRunes.add(orb.heroRune);
            }
            colElementHits[c][cluster.type] = (colElementHits[c][cluster.type] || 0) + 1;
            const el = this.orbElements.get(orb.id);
            if (el) el.classList.add('is-matching');
          }

          // Check Column Amelioration (直排昇華): >= threshold same-color orbs cleared in a column
          for (let c = 0; c < this.cols; c++) {
            if (!summary.amelioratedCols.has(c) && (colElementHits[c][cluster.type] || 0) >= this.ameliorationThreshold) {
              summary.amelioratedCols.add(c);
              this._spawnAmeliorationBeam(c);
              this.onColumnAmeliorated(c, cluster.type);
            }
          }

          // Detect Runestone Formation Geometry Buffs (十字 / L型 / 2x2 / T型 / 橫六 / 四連)!
          const clusterFormations = this._detectClusterFormations(cluster.cells);
          for (const fm of clusterFormations) {
            const fmEntry = { id: fm.id, element: cluster.type, cells: fm.cells, center: fm.center };
            summary.formations.push(fmEntry);
            if (fm.id === 't_shape') {
              totalCombo += 2; // T-Shape immediately boosts live Combo count by +2!
            }
            this._spawnFormationSymbolFx(fm, cluster.type);
            this.onFormationTriggered(fmEntry, cluster.type, summary);
          }

          summary.groupsByElement[cluster.type].push({ count, enhancedCount, isAoE });
          if (cluster.type !== 'heart') {
            summary.matchedElements.add(cluster.type);
          }
          if (isAoE && cluster.type !== 'heart') {
            summary.aoeElements.add(cluster.type);
          }

          // Spawn combo popup, flash ring & crisp elemental shatter particles!
          const isSkyfall = cascadePass > 0;
          const avgR = cluster.cells.reduce((acc, p) => acc + p.r, 0) / count;
          const avgC = cluster.cells.reduce((acc, p) => acc + p.c, 0) / count;
          this._spawnComboPopup(avgR, avgC, totalCombo, cluster.type, isAoE, isSkyfall);
          this._spawnShatterParticles(cluster.cells, cluster.type, totalCombo);
          this._triggerBoardPulse(cluster.type, totalCombo, isAoE);
          NS.sound.combo(totalCombo, isAoE, isSkyfall);
          this.onComboStep(totalCombo, cluster.type, isAoE, summary, isSkyfall);

          // If >= 5 orbs, mark an enhanced orb to spawn in the next drop at one of the cleared cells
          if (isAoE) {
            const anchor = cluster.cells[Math.floor(count / 2)];
            enhancedSpawns.push({ r: anchor.r, c: anchor.c, type: cluster.type });
          }

          // Tower-of-Saviors accelerating combo cadence (snappy crescendo as combo climbs!)
          const stepDelay = totalCombo >= 10 ? 58
            : totalCombo >= 7 ? 68
            : totalCombo >= 5 ? 78
            : totalCombo >= 3 ? 92
            : 112;
          await sleep(stepDelay);

          // Clear orbs from grid & DOM
          for (const { r, c } of cluster.cells) {
            const orb = this.grid[r][c];
            if (!orb) continue;
            const el = this.orbElements.get(orb.id);
            if (el) {
              el.remove();
              this.orbElements.delete(orb.id);
            }
            this.grid[r][c] = null;
          }
        }

        // 🪨 石化符石逐重解除：每波消除收集被消座標，四側（上下左右）相鄰的石化珠最多解「一重」！
        const passClearedCoords = new Set();
        for (const cl of clusters) {
          for (const p of cl.cells) passClearedCoords.add(`${p.r},${p.c}`);
        }
        const adjDirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        const reducedThisPass = new Set();
        for (const key of passClearedCoords) {
          const [cr, cc] = key.split(',').map(Number);
          for (const [dr, dc] of adjDirs) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr < 0 || nr >= this.rows || nc < 0 || nc >= this.cols) continue;
            const nb = this.grid[nr][nc];
            if (nb && nb.petrified > 0 && !reducedThisPass.has(nb.id)) {
              reducedThisPass.add(nb.id);
              nb.petrified = Math.max(0, nb.petrified - 1);
              summary.petrifiedBrokenCount++;
              if (this.hazardVfx) this.hazardVfx.burstAtCell(nr, nc, 'petrify');
              const nbEl = this.orbElements.get(nb.id);
              if (nbEl) {
                this._updateOrbVisual(nbEl, nb);
                nbEl.classList.add('skill-flash');
                setTimeout(() => nbEl.classList.remove('skill-flash'), 340);
              }
            }
          }
        }

        // Check ToS Single-Element Clear-All Shield BEFORE spawning new 5+ enhanced orbs
        // (CRITICAL FIX: previously enhancedSpawns put 1 orb back onto this.grid BEFORE afterCounts,
        // causing 5+ orb full clears — normal or enhanced — to report afterCounts === 1 and fail!)
        // Also run across all cascade passes (before gravity refill) so skyfall clears count too!
        const afterCounts = { water: 0, fire: 0, wood: 0, light: 0, dark: 0, heart: 0 };
        for (let r = 0; r < this.rows; r++) {
          for (let c = 0; c < this.cols; c++) {
            const o = this.grid[r][c];
            if (o && o.type in afterCounts) afterCounts[o.type]++;
          }
        }
        for (const elKey of Object.keys(afterCounts)) {
          if (afterCounts[elKey] === 0 && (initialElCounts[elKey] > 0 || summary.matchedElements.has(elKey))) {
            summary.clearedAllBoardElements.add(elKey);
          }
        }

        // Spawn enhanced orbs earned from 5+ matches
        for (const sp of enhancedSpawns) {
          if (!this.grid[sp.r][sp.c]) {
            const newOrb = this.createOrb(sp.type, { enhanced: true });
            this.grid[sp.r][sp.c] = newOrb;
            const el = this._createOrbElement(newOrb);
            el.classList.add('skill-flash');
            setTimeout(() => el.classList.remove('skill-flash'), 420);
            this.boardEl.appendChild(el);
            this.orbElements.set(newOrb.id, el);
            this._positionOrbEl(el, sp.r, sp.c, false);
          }
        }

        cascadePass++;
        await sleep(42);
        await this.applyGravityAndRefill();
        await sleep(165);
      }

      if (this.puzzleOverlayEl) {
        this.puzzleOverlayEl.classList.remove('puzzle-solved-flash');
      }
      summary.totalCombo = totalCombo;
      summary.remainingBloodCount = this.countRemainingByFlag('blood');
      summary.remainingShockCount = this.countRemainingByFlag('shocked');
      summary.remainingBombCount = this.countRemainingByFlag('bomb');
      summary.remainingVineCount = this.countRemainingByFlag('vine');
      summary.remainingBubbleCount = this.countRemainingByFlag('bubble');
      this._syncHazardVfx();
      this.onTurnResolved(summary);
    }

    async applyGravityAndRefill() {
      for (let c = 0; c < this.cols; c++) {
        let writeR = this.rows - 1;
        for (let r = this.rows - 1; r >= 0; r--) {
          if (this.grid[r][c]) {
            if (r !== writeR) {
              this.grid[writeR][c] = this.grid[r][c];
              this.grid[r][c] = null;
            }
            writeR--;
          }
        }

        // Refill empty cells from above the board
        let spawnOffset = 1;
        for (let r = writeR; r >= 0; r--) {
          const orb = this.createOrb();
          this.grid[r][c] = orb;
          const el = this._createOrbElement(orb);
          this.boardEl.appendChild(el);
          this.orbElements.set(orb.id, el);
          // Start above the top edge so it falls smoothly
          this._positionOrbEl(el, -spawnOffset, c, false);
          spawnOffset++;
        }
      }

      // Commit initial spawn positions once, then trigger snappy gravity drop with landing bounce!
      this.boardEl.classList.add('is-skyfalling');
      void this.boardEl.offsetWidth;
      requestAnimationFrame(() => {
        this.syncAllPositions();
        setTimeout(() => {
          if (NS.sound && typeof NS.sound.orbLand === 'function') NS.sound.orbLand(3);
        }, 125);
        setTimeout(() => {
          if (this.boardEl) this.boardEl.classList.remove('is-skyfalling');
        }, 210);
      });
    }

    _triggerBoardPulse(elementType, comboNum, isAoE) {
      if (!this.boardEl) return;
      if (comboNum >= 3 || isAoE) {
        this.boardEl.classList.remove('board-combo-thump');
        void this.boardEl.offsetWidth;
        this.boardEl.classList.add('board-combo-thump');
        setTimeout(() => this.boardEl && this.boardEl.classList.remove('board-combo-thump'), 140);
      }
    }

    _spawnComboPopup(r, c, comboNum, elementType, isAoE, isSkyfall = false) {
      const pop = document.createElement('div');
      const tierCls = comboNum >= 10 ? 'combo-tier-3' : comboNum >= 6 ? 'combo-tier-2' : 'combo-tier-1';
      pop.className = `combo-burst combo-${elementType} ${tierCls}${isSkyfall ? ' is-skyfall' : ''}`;
      pop.style.left = `${((c + 0.5) / this.cols) * 100}%`;
      pop.style.top = `${((r + 0.5) / this.rows) * 100}%`;
      const tag = isSkyfall ? (isAoE ? ' 天降★全體' : ' 天降') : (isAoE ? ' ★全體' : '');
      pop.innerHTML = `<strong>${comboNum}</strong><span>COMBO${tag}</span>`;
      this.boardEl.appendChild(pop);
      setTimeout(() => pop.remove(), 920);
    }

    _spawnShatterParticles(cells, elementType, comboNum = 1) {
      const color = NS.ELEMENTS[elementType]?.color || '#fde68a';
      const shardCount = comboNum >= 6 ? 8 : 6;
      for (const cell of cells) {
        const cx = ((cell.c + 0.5) / this.cols) * 100;
        const cy = ((cell.r + 0.5) / this.rows) * 100;
        // Bright crisp expanding pop ring (Tower-of-Saviors clear flash!)
        const ring = document.createElement('div');
        ring.className = 'orb-pop-ring';
        ring.style.left = `${cx}%`;
        ring.style.top = `${cy}%`;
        ring.style.borderColor = color;
        ring.style.boxShadow = `0 0 12px ${color}, inset 0 0 8px #ffffff`;
        this.boardEl.appendChild(ring);
        setTimeout(() => ring.remove(), 290);

        // Sparkling radial crystal shards + bright core sparks
        for (let i = 0; i < shardCount; i++) {
          const p = document.createElement('div');
          p.className = 'orb-shard-particle';
          const angle = (Math.PI * 2 * i) / shardCount + Math.random() * 0.65;
          const dist = 28 + Math.random() * (32 + Math.min(20, comboNum * 2));
          p.style.left = `${cx}%`;
          p.style.top = `${cy}%`;
          p.style.background = i % 3 === 0 ? '#ffffff' : color;
          p.style.boxShadow = `0 0 10px ${color}`;
          p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
          p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
          this.boardEl.appendChild(p);
          setTimeout(() => p.remove(), 460);
        }
      }
    }

    /* =======================================================
       Board Manipulation Helpers for Active Skills & Bosses
       ======================================================= */
    async transformOrbs(predicateFn, transformFn) {
      const changed = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const orb = this.grid[r][c];
          if (orb && predicateFn(orb, r, c)) {
            transformFn(orb, r, c);
            const el = this.orbElements.get(orb.id);
            if (el) {
              this._updateOrbVisual(el, orb);
              el.classList.add('skill-flash');
              setTimeout(() => el.classList.remove('skill-flash'), 480);
            }
            changed.push({ r, c });
          }
        }
      }
      if (changed.length > 0) await sleep(340);
      return changed.length;
    }

    async explodeOrbs(predicateFn) {
      let explodedCount = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const orb = this.grid[r][c];
          if (orb && predicateFn(orb, r, c)) {
            explodedCount++;
            const el = this.orbElements.get(orb.id);
            if (el) el.classList.add('is-matching');
          }
        }
      }
      if (explodedCount === 0) return 0;

      await sleep(240);
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const orb = this.grid[r][c];
          if (orb && predicateFn(orb, r, c)) {
            const el = this.orbElements.get(orb.id);
            if (el) {
              el.remove();
              this.orbElements.delete(orb.id);
            }
            this.grid[r][c] = null;
          }
        }
      }
      await this.applyGravityAndRefill();
      await sleep(280);
      return explodedCount;
    }

    async applyFixedPattern(patternMatrix) {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const orb = this.grid[r][c];
          if (!orb) continue;
          const spec = patternMatrix[r][c];
          orb.type = spec.type;
          orb.enhanced = !!spec.enhanced;
          this.clearOrbObstacles(orb);
          const el = this.orbElements.get(orb.id);
          if (el) {
            this._updateOrbVisual(el, orb);
            el.classList.add('skill-flash');
            setTimeout(() => el.classList.remove('skill-flash'), 500);
          }
        }
      }
      await sleep(380);
    }

    applyRandomObstacles(kind, count) {
      const candidates = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const orb = this.grid[r][c];
          if (orb && !this.hasAnyObstacle(orb)) {
            candidates.push({ r, c, orb });
          }
        }
      }
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
      }
      const chosen = candidates.slice(0, count);
      for (const item of chosen) {
        if (kind === 'lock') item.orb.locked = true;
        if (kind === 'burn') item.orb.burning = true;
        if (kind === 'freeze') item.orb.frozen = 3; // ❄ 凍結符石預設 3 回合不可移動與消除！
        if (kind === 'weather') item.orb.weathered = 2; // 🌪 風化符石：觸碰停轉受傷 + 2 回合倒數
        if (kind === 'shock') item.orb.shocked = true;  // ⚡ 電擊符石：觸碰停轉 + 未消除攻歸 0
        if (kind === 'miasma') item.orb.miasma = true;  // ☠ 腐蝕瘴氣珠：消除會反噬扣血
        if (kind === 'obscure') item.orb.obscured = true;
        if (kind === 'blood') item.orb.blood = true;    // 🩸 化血符石：未消除 → 傷害轉敵回血
        if (kind === 'bomb') item.orb.bomb = 1;         // 💣 引爆符石：敵存且未消 → 引爆扣血
        if (kind === 'petrify') item.orb.petrified = 2; // 🪨 石化符石：預設二重石化
        if (kind === 'weaken') item.orb.weakened = true;// 🥀 弱化符石：每消 1 粒攻 -10%
        if (kind === 'vine') item.orb.vine = true;      // 🌿 枯藤符石：未消本回合禁補
        if (kind === 'bubble') item.orb.bubble = true;  // 🫧 泡沫之護：全消迴避敵攻
        const el = this.orbElements.get(item.orb.id);
        if (el) {
          this._updateOrbVisual(el, item.orb);
          el.classList.add('skill-flash');
          setTimeout(() => el.classList.remove('skill-flash'), 500);
        }
      }
      this._syncHazardVfx();
      return chosen.length;
    }

    tickObstacleDurations() {
      // Frozen orbs thaw by 1 turn; leftover mist dissipates;
      // ❄ 霜凍風化珠 ticks down 2 -> 1 -> 0 (EXPLODES on 0 if not first-cleared in time!)
      let explodedFrostCount = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const orb = this.grid[r][c];
          if (!orb) continue;
          let changed = false;
          if (orb.frozen > 0) {
            orb.frozen--;
            changed = true;
          }
          if (orb.weathered > 0) {
            orb.weathered--;
            changed = true;
            if (orb.weathered <= 0) {
              orb.weathered = 0;
              explodedFrostCount++;
            }
          }
          if (orb.obscured) {
            orb.obscured = false;
            changed = true;
          }
          if (changed) {
            const el = this.orbElements.get(orb.id);
            if (el) this._updateOrbVisual(el, orb);
          }
        }
      }
      if (explodedFrostCount > 0) {
        NS.sound.weatheredPop();
        this.onFrostWeatheredExplode(explodedFrostCount);
      }
      this._syncHazardVfx();
      return explodedFrostCount;
    }

    countLockedOrbs() {
      let n = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[r][c] && this.grid[r][c].locked) n++;
        }
      }
      return n;
    }

    /* =======================================================
       Casual Starlight Hint Finder ("星光指引")
       Finds a short 1..3-step drag path that yields max combos!
       ======================================================= */
    showStarlightHint() {
      const cloneTypes = () => this.grid.map((row) => row.map((o) => ({ type: o.type })));
      let bestScore = -1;
      let bestPath = null;

      const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];

      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          // 1-step & 2-step & 3-step search from (r,c)
          const sim1Base = cloneTypes();
          const dfs = (gridState, curR, curC, path, depth) => {
            if (depth >= 1) {
              const clusters = this.findMatchClusters(gridState);
              if (clusters.length > 0) {
                const orbTotal = clusters.reduce((s, cl) => s + cl.cells.length, 0);
                // Prefer high combo count, light orbs, and shorter clean paths
                const lightBonus = clusters.some((cl) => cl.type === 'light') ? 1.5 : 0;
                const score = clusters.length * 10 + orbTotal + lightBonus - depth * 0.4;
                if (score > bestScore) {
                  bestScore = score;
                  bestPath = path.slice();
                }
              }
            }
            if (depth >= 3) return;

            for (const [dr, dc] of dirs) {
              const nr = curR + dr;
              const nc = curC + dc;
              if (nr < 0 || nr >= this.rows || nc < 0 || nc >= this.cols) continue;
              // Avoid immediate backtrack
              if (path.length >= 2) {
                const prev = path[path.length - 2];
                if (prev.r === nr && prev.c === nc) continue;
              }
              // Swap
              const tmp = gridState[curR][curC];
              gridState[curR][curC] = gridState[nr][nc];
              gridState[nr][nc] = tmp;

              path.push({ r: nr, c: nc });
              dfs(gridState, nr, nc, path, depth + 1);
              path.pop();

              // Undo swap
              gridState[nr][nc] = gridState[curR][curC];
              gridState[curR][curC] = tmp;
            }
          };

          dfs(sim1Base, r, c, [{ r, c }], 0);
        }
      }

      if (!bestPath || bestPath.length < 2) return false;

      const pts = bestPath
        .map((p) => `${((p.c + 0.5) / this.cols) * 100},${((p.r + 0.5) / this.rows) * 100}`)
        .join(' ');
      const start = bestPath[0];
      const end = bestPath[bestPath.length - 1];
      const sx = ((start.c + 0.5) / this.cols) * 100;
      const sy = ((start.r + 0.5) / this.rows) * 100;
      const ex = ((end.c + 0.5) / this.cols) * 100;
      const ey = ((end.r + 0.5) / this.rows) * 100;

      this.hintSvg.innerHTML = `
        <defs>
          <marker id="hintArrow" markerWidth="6" markerHeight="6" refX="3.5" refY="3" orient="auto">
            <polygon points="0 0, 6 3, 0 6" fill="#fef08a"/>
          </marker>
        </defs>
        <polyline points="${pts}" fill="none" stroke="#f59e0b" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>
        <polyline points="${pts}" fill="none" stroke="#fef08a" stroke-width="1.6" stroke-dasharray="3 2" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#hintArrow)"/>
        <circle cx="${sx}" cy="${sy}" r="4.6" fill="none" stroke="#fef08a" stroke-width="1.4" class="hint-pulse"/>
        <circle cx="${sx}" cy="${sy}" r="2.2" fill="#fef08a"/>
        <circle cx="${ex}" cy="${ey}" r="3.4" fill="none" stroke="#fbbf24" stroke-width="1.2"/>
      `;
      NS.sound.starClick();
      return true;
    }

    clearHint() {
      this.hintSvg.innerHTML = '';
    }
  }

  NS.RunestoneBoard = RunestoneBoard;
})(window.AetherSpire);
