/* =========================================================
   Aether Spire - Multi-Chapter Battle Controller & Cut-Ins
   ========================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const SAVE_KEY = 'aether_spire_cleared_v2';
  const HERO_LEVEL_SAVE_KEY = 'aether_spire_hero_levels_v1';
  const BACKPACK_SAVE_KEY = 'aether_spire_backpack_v1';
  const TEAM_SAVE_KEY = 'aether_spire_team_v1';
  const STONES_SAVE_KEY = 'aether_spire_stones_v1';
  const UNLOCKED_SAVE_KEY = 'aether_spire_unlocked_v1';
  const LOCKED_CARDS_SAVE_KEY = 'aether_spire_locked_cards_v1';
  const SAVE_SLOT_PREFIX = 'aether_spire_save_slot_';
  const ACTIVE_SLOT_KEY = 'aether_spire_active_slot_v1';
  const SAVE_SLOT_COUNT = 3;

  const IS_MOBILE_SAFARI_GUARD = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || (window.innerWidth || 999) <= 520;
  NS._battleSpeed = (localStorage.getItem('aether_battle_speed') === '2') ? 2 : 1;
  NS._fastSkillMode = localStorage.getItem('aether_fast_skill') === '1';

  function sleep(ms, fixed = false) {
    const scale = (!fixed && NS._battleSpeed === 2 && ms >= 55 && ms <= 2200) ? 0.56 : 1;
    return new Promise((res) => setTimeout(res, Math.max(20, Math.round(ms * scale))));
  }

  const MAX_EXPANDED_COPIES_PER_CARD = 12;

  NS.getBaseCardId = function (instKey) {
    return String(instKey || '').split('__')[0];
  };
  NS.getCopyNumber = function (instKey) {
    const parts = String(instKey || '').split('__');
    const n = parts.length > 1 ? parseInt(parts[1], 10) : 1;
    return Number.isFinite(n) && n >= 1 ? n : 1;
  };
  NS.makeCopyKey = function (baseId, copyNo) {
    return copyNo <= 1 ? baseId : `${baseId}__${copyNo}`;
  };

  // Unified non-blocking luxury Toast notification (replaces all browser alert() dialogs!)
  NS.showToast = function (msg, kind = 'info', durationMs = 2600) {
    try {
      const host = document.getElementById('aether-toast-host');
      if (!host) return;
      const item = document.createElement('div');
      item.className = `aether-toast is-${kind}`;
      item.textContent = String(msg || '');
      host.appendChild(item);
      requestAnimationFrame(() => item.classList.add('is-visible'));
      setTimeout(() => {
        item.classList.remove('is-visible');
        setTimeout(() => { if (item.parentNode) item.parentNode.removeChild(item); }, 280);
      }, durationMs);
    } catch {}
  };

  // Unified Elemental Gem Thumbnail Badge (Enhanced Gem PNG across all cards & HUD)
  NS.renderElementGemBadge = function (element, extraClass = '') {
    const safeEl = element || 'light';
    const elMeta = (NS.ELEMENTS && NS.ELEMENTS[safeEl]) || { name: safeEl };
    const src = NS.getGemImageUrl
      ? NS.getGemImageUrl(safeEl, true)
      : `assets/elemental_gems/${safeEl}_enhanced.png?v=20261227_192`;
    return `<span class="el-gem-badge ${extraClass}" title="${elMeta.name}屬性"><img class="el-gem-badge-img" src="${src}" alt="${elMeta.name}" draggable="false" loading="lazy" decoding="async" /></span>`;
  };

  NS.setElementGemNode = function (node, element) {
    if (!node) return;
    const safeEl = element || 'light';
    const elMeta = (NS.ELEMENTS && NS.ELEMENTS[safeEl]) || { name: safeEl };
    const src = NS.getGemImageUrl
      ? NS.getGemImageUrl(safeEl, true)
      : `assets/elemental_gems/${safeEl}_enhanced.png?v=20261227_192`;
    node.classList.add('el-gem-badge');
    node.style.background = 'transparent';
    node.title = `${elMeta.name}屬性`;
    node.innerHTML = `<img class="el-gem-badge-img" src="${src}" alt="${elMeta.name}" draggable="false" loading="lazy" decoding="async" />`;
  };

  class GameController {
    constructor() {
      this.chapterIndex = 0;
      this.stageIndex = 0;
      this.specialStageId = null; // e.g. 'special_soul_ruins' | 'special_hell_nidhogg'
      this.towerRun = null; // { floor, maxFloors, relics: [], phoenixUsed: false }
      this.towerStageData = null;
      this.towerBestFloor = 0;
      this.modalChapterIndex = 0;
      this.worldMapRealm = 0; // 0 = Ch1-5 (1-50), 1 = Ch6-10 (51-100)
      this.hubTab = 'map'; // 'map' | 'gacha' | 'bag' | 'party' | 'dex'
      this.mapSubView = 'overview'; // 'overview' | 'region'
      this.dexOwnerFilter = 'all'; // 'all' | 'owned' | 'blackgold'
      this.dexElFilter = 'all'; // 'all' | 'water' | 'fire' | 'wood' | 'light' | 'dark'
      this.dexQuery = '';
      this.tbFilter = { el: 'all', rarity: 'all', sort: 'default', dir: 'desc', q: '' };
      this.fusionS1Filter = { el: 'all', rarity: 'all', sort: 'default', dir: 'desc' };
      this.fusionS2Filter = { el: 'all', rarity: 'all', sort: 'default', dir: 'desc' };
      this.zoomCardList = [];
      this.zoomCardIdx = 0;
      // Guarantee every card in catalog carries a canonical No.001..No.090 badge
      (NS.ALL_CARDS || []).forEach((c, idx) => {
        if (!c.cardNo) {
          c.cardNum = idx + 1;
          c.cardNo = `No.${String(idx + 1).padStart(3, '0')}`;
        }
      });
      this.activeSaveSlot = this._loadActiveSlotIndex();
      this._migrateLegacySaveToSlot1();
      const bootSnap = this._readSaveSlot(this.activeSaveSlot);
      if (bootSnap) {
        this._hydrateFromSnapshot(bootSnap);
      } else {
        this.clearedChapters = this._loadProgress();
        this.heroProgress = this._loadHeroLevels();
        this.backpack = this._loadBackpack();
        this.unlockedCards = this._loadUnlockedCards();
        this.lockedCards = this._loadLockedCards();
        this.magicStones = this._loadMagicStones();
        this.teamIds = this._loadTeamIds();
        this.teamCrafts = NS.loadTeamCrafts ? NS.loadTeamCrafts() : [null, null, null, null, null, null];
        this.teamPresets = NS.loadTeamPresets ? NS.loadTeamPresets(this.teamIds, this.teamCrafts, 'dawn_seal') : [];
        this.activeTeamPresetIdx = 0;
        this.towerBestFloor = 0;
      }
      this.selectedTeamSlot = 0; // 0..5 slot currently being edited in Team Builder
      this.tbSubMode = 'cards'; // 'cards' (default card pool!) | 'crafts' (armed dragon craft selector!)
      this.fusionStep = 1; // 1 = 選擇強化主卡, 2 = 選擇融合素材(最多10張)
      this.maxFusionMats = 10;
      this.fusionHeroId = this.teamIds[0] || 'arthur';
      this.fusionSelected = {}; // { cardKey: selectedQty }
      this._fusionCineState = null;
      this.selectedSealId = (bootSnap && bootSnap.selectedSealId) || 'dawn_seal'; // 'dawn_seal' | 'aegis_seal' | 'dragon_seal'
      this.teamSynergy = { active: [], flags: {} };
      this.runStonesGained = 0;
      this.gachaBusy = false;

      this.heroes = [];
      this.enemies = [];
      this.selectedEnemyId = null;
      this.waveIndex = 0;

      this.maxHp = 0;
      this.hp = 0;
      this.totalRcv = 0;

      this.turnCount = 1;
      this.maxComboRecord = 0;
      this.totalDamageDealt = 0;
      this.raidPeakTurnDmg = 0;
      this._raidLastResult = null;
      this.runExpGained = 0;
      this.runDroppedCards = [];
      this.runStartLevels = {};
      this.resonanceCharge = 35;
      // P2: Capture active Weekly Rift Affixes & Daily Trial rules for this run!
      this.activeRiftAffixes = Array.isArray(NS._activeRiftAffixes) && NS._activeRiftAffixes.length > 0
        ? NS._activeRiftAffixes.slice()
        : null;
      this.activeDailyTrial = NS._activeDailyTrial || null;
      NS._activeRiftAffixes = null;
      NS._activeDailyTrial = null;
      const riftAggInit = this._getActiveRiftAgg();
      if (riftAggInit.startSeal > 0) {
        this.resonanceCharge = Math.min(100, this.resonanceCharge + riftAggInit.startSeal);
      }

      this.buffs = {
        lightBoost: 1.0,
        fireBoost: 1.0,
        teamAtkBoost: 1.0,
        ignoreDef: false,
        ignoreAllShields: false,
        resonanceAtkBoost: 1.0,
        fireDropTurns: 0,
        timePenalty: 0,
        timeBonus: 0,
        damageReduction: 0,
        formationRcvBoost: 1.0
      };
      this.activeFormations = new Set();

      this.instantCast = false;
      this.pendingSkillHeroId = null;
      this.busy = false;
      this.storyIndex = 0;
      this.activeStorySlides = [];
      this.activeStoryBanner = '';
      this._storyTypeTimer = null;
      this._storyTypingDone = true;
      this.stageStoryEnabled = localStorage.getItem('aether_spire_stage_story') !== '0';
      this.battleState = 'idle'; // 'idle' | 'story' | 'loading_wave' | 'player_turn' | 'resolving' | 'victory' | 'defeat'
      this.stageRunId = 0;
      this.resonanceTimerId = null;
      this.seenChapterIntros = {};
      this.titleScreenActive = true;
      this.titleFxRafId = null;

      this._cacheDom();
      this.skillVfx = new NS.SkillVfxEngine(this.dom.skillVfxCanvas);
      this.threeVfx = NS.ThreeVfxEngine ? new NS.ThreeVfxEngine(document.getElementById('three-vfx-canvas')) : null;
      this.threeGachaAltar = NS.ThreeGachaAltar ? new NS.ThreeGachaAltar(document.getElementById('gacha-3d-altar-canvas')) : null;
      this.threeGachaCine = NS.ThreeGachaCinematic ? new NS.ThreeGachaCinematic(document.getElementById('gacha-three-canvas')) : null;
      this.stageEnvBg = NS.StageEnvBackdrop ? new NS.StageEnvBackdrop() : null;
      this.bossTransformVfx = NS.BossPhase2VfxEngine ? new NS.BossPhase2VfxEngine(this.dom.btVfxCanvas) : null;
      this._bossTransformSkip = null;
      this._initBoard();
      this._spawnAmbientMotes();
      this._bindUiEvents();
      this._installStabilityWatchdog();
      this._syncActiveSlotLabel();
      this.startStage(this.chapterIndex || 0, this.stageIndex || 0, false);
      this._initTitleScreen();
    }

    _installStabilityWatchdog() {
      if (this._watchdogInstalled) return;
      this._watchdogInstalled = true;
      this._busyStartedAt = 0;

      const recoverStuckBattle = (reason) => {
        try {
          if (this.battleState === 'victory' || this.battleState === 'defeat' || this.battleState === 'story') return;
          const hubOpen = this.dom.chapterModal && !this.dom.chapterModal.classList.contains('hidden');
          const resOpen = this.dom.resultModal && !this.dom.resultModal.classList.contains('hidden');
          if (hubOpen || resOpen || this.titleScreenActive) return;
          this.busy = false;
          this._busyStartedAt = 0;
          this.battleState = 'player_turn';
          if (this.board) {
            this.board.cancelDrag();
            this.board.inputEnabled = true;
          }
          if (this.dom.stageFrame) this.dom.stageFrame.classList.remove('enemy-charge-dim');
          if (typeof this.log === 'function' && reason) {
            this.log(`🛡 系統自動修復異常鎖定（${reason}），盤面已恢復可操作。`, 'muted');
          }
        } catch {}
      };

      window.addEventListener('error', (ev) => {
        if (this.busy) recoverStuckBattle('指令例外恢復');
      });
      window.addEventListener('unhandledrejection', (ev) => {
        if (this.busy) recoverStuckBattle('非同步流程恢復');
      });
      // Lightweight 3s watchdog: if a turn stays locked in 'resolving' or 'loading_wave' for >15s while visible, auto-unlock!
      setInterval(() => {
        if (document.hidden || this.titleScreenActive) return;
        const hubOpen = this.dom.chapterModal && !this.dom.chapterModal.classList.contains('hidden');
        if (hubOpen) return;
        if (this.busy && (this.battleState === 'resolving' || this.battleState === 'loading_wave')) {
          const now = Date.now();
          if (!this._busyStartedAt) this._busyStartedAt = now;
          else if (now - this._busyStartedAt > 15000) {
            recoverStuckBattle('逾時自動解鎖');
          }
        } else {
          this._busyStartedAt = 0;
        }
      }, 3000);
    }

    /* =====================================================================
       3-SLOT SAVE / LOAD / NEW GAME SYSTEM (儲存槽 1 ~ 3)
       ===================================================================== */
    _loadActiveSlotIndex() {
      try {
        const raw = parseInt(localStorage.getItem(ACTIVE_SLOT_KEY), 10);
        if (raw >= 1 && raw <= SAVE_SLOT_COUNT) return raw;
      } catch (_) {}
      return 1;
    }

    _setActiveSlotIndex(slotIdx) {
      const valid = Math.max(1, Math.min(SAVE_SLOT_COUNT, parseInt(slotIdx, 10) || 1));
      this.activeSaveSlot = valid;
      try { localStorage.setItem(ACTIVE_SLOT_KEY, String(valid)); } catch (_) {}
      this._syncActiveSlotLabel();
    }

    _syncActiveSlotLabel() {
      if (this.dom && this.dom.bspActiveSlotLabel) {
        this.dom.bspActiveSlotLabel.textContent = `儲存槽 ${this.activeSaveSlot || 1}`;
      }
    }

    _readSaveSlot(slotIdx) {
      try {
        const raw = localStorage.getItem(`${SAVE_SLOT_PREFIX}${slotIdx}`);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;
        return parsed;
      } catch {
        return null;
      }
    }

    _buildCurrentSaveSnapshot() {
      return {
        version: 1,
        updatedAt: Date.now(),
        chapterIndex: this.chapterIndex || 0,
        stageIndex: this.stageIndex || 0,
        selectedSealId: this.selectedSealId || 'dawn_seal',
        clearedChapters: this.clearedChapters || {},
        heroProgress: this.heroProgress || {},
        backpack: this.backpack || [],
        unlockedCards: Array.from(this.unlockedCards || []),
        lockedCards: Array.from(this.lockedCards || []),
        magicStones: typeof this.magicStones === 'number' ? this.magicStones : 15,
        towerBestFloor: this.towerBestFloor || 0,
        teamIds: Array.isArray(this.teamIds) ? this.teamIds.slice(0, 6) : (NS.DEFAULT_TEAM_IDS || NS.HEROES.map((h) => h.id)).slice(),
        teamCrafts: NS.normalizeTeamCrafts ? NS.normalizeTeamCrafts(this.teamCrafts) : [null, null, null, null, null, null],
        teamPresets: Array.isArray(this.teamPresets) ? this.teamPresets : [],
        activeTeamPresetIdx: typeof this.activeTeamPresetIdx === 'number' ? this.activeTeamPresetIdx : 0
      };
    }

    _writeSaveSlot(slotIdx = this.activeSaveSlot, forceOverwrite = false) {
      if (!slotIdx || slotIdx < 1 || slotIdx > SAVE_SLOT_COUNT) return;
      try {
        const snap = this._buildCurrentSaveSnapshot();
        // Anti-wipe safety guard: refuse to silently overwrite rich progress with a blank fresh state!
        if (!forceOverwrite) {
          const existing = this._readSaveSlot(slotIdx);
          if (existing && typeof NS.computeSaveScore === 'function') {
            const prevScore = NS.computeSaveScore({ [`${SAVE_SLOT_PREFIX}${slotIdx}`]: existing });
            const nextScore = NS.computeSaveScore({ [`${SAVE_SLOT_PREFIX}${slotIdx}`]: snap });
            if (prevScore.score > 0 && nextScore.score === 0) {
              console.warn('[SaveVault] Blocked accidental blank overwrite on slot', slotIdx);
              return;
            }
          }
        }
        localStorage.setItem(`${SAVE_SLOT_PREFIX}${slotIdx}`, JSON.stringify(snap));
        if (NS.saveVault && typeof NS.saveVault.backupNow === 'function') {
          NS.saveVault.backupNow(!!forceOverwrite);
        }
      } catch {
        // Ignore storage write errors
      }
    }

    _deleteSaveSlot(slotIdx) {
      try {
        localStorage.removeItem(`${SAVE_SLOT_PREFIX}${slotIdx}`);
        if (NS.saveVault && typeof NS.saveVault.backupNow === 'function') {
          NS.saveVault.backupNow(true);
        }
      } catch (_) {}
    }

    _migrateLegacySaveToSlot1() {
      // Automatically preserve any pre-existing player progress into Save Slot 1!
      if (this._readSaveSlot(1)) return;
      try {
        const hasLegacy =
          localStorage.getItem(SAVE_KEY) ||
          localStorage.getItem(HERO_LEVEL_SAVE_KEY) ||
          localStorage.getItem(BACKPACK_SAVE_KEY) ||
          localStorage.getItem(UNLOCKED_SAVE_KEY) ||
          localStorage.getItem(STONES_SAVE_KEY) ||
          localStorage.getItem(TEAM_SAVE_KEY);
        if (!hasLegacy) return;
        const legacySnap = {
          version: 1,
          updatedAt: Date.now(),
          chapterIndex: 0,
          stageIndex: 0,
          selectedSealId: 'dawn_seal',
          clearedChapters: this._loadProgress(),
          heroProgress: this._loadHeroLevels(),
          backpack: this._loadBackpack(),
          unlockedCards: Array.from(this._loadUnlockedCards()),
          lockedCards: Array.from(this._loadLockedCards()),
          magicStones: this._loadMagicStones(),
          teamIds: this._loadTeamIds()
        };
        localStorage.setItem(`${SAVE_SLOT_PREFIX}1`, JSON.stringify(legacySnap));
      } catch (_) {}
    }

    _createFreshHeroProgress() {
      const defaults = {};
      (NS.ALL_CARDS || NS.HEROES).forEach((h) => {
        defaults[h.id] = { level: 1, exp: 0, skillLv: 1, skillExp: 0, evolved: false };
      });
      return defaults;
    }

    _hydrateFromSnapshot(snap) {
      this.chapterIndex = Math.max(0, Math.min((NS.CHAPTERS ? NS.CHAPTERS.length : 1) - 1, snap.chapterIndex || 0));
      const ch = NS.CHAPTERS && NS.CHAPTERS[this.chapterIndex];
      const maxStage = ch && ch.stages ? ch.stages.length - 1 : 0;
      this.stageIndex = Math.max(0, Math.min(maxStage, snap.stageIndex || 0));
      this.clearedChapters = (snap.clearedChapters && typeof snap.clearedChapters === 'object') ? { ...snap.clearedChapters } : {};

      const hpMap = this._createFreshHeroProgress();
      if (snap.heroProgress && typeof snap.heroProgress === 'object') {
        Object.keys(snap.heroProgress).forEach((key) => {
          const baseId = NS.getBaseCardId(key);
          if (!NS.CARD_CATALOG[baseId]) return;
          const p = snap.heroProgress[key];
          if (p && typeof p.level === 'number') {
            const lv = Math.max(1, Math.min(NS.MAX_LEVEL, Math.floor(p.level)));
            const exp = lv >= NS.MAX_LEVEL ? 0 : Math.max(0, Math.floor(p.exp || 0));
            const slv = Math.max(1, Math.min(NS.MAX_SKILL_LEVEL, Math.floor(p.skillLv || 1)));
            const sexp = slv >= NS.MAX_SKILL_LEVEL ? 0 : Math.max(0, Math.floor(p.skillExp || 0));
            hpMap[key] = { level: lv, exp, skillLv: slv, skillExp: sexp, evolved: !!p.evolved };
          }
        });
      }
      this.heroProgress = hpMap;

      this.backpack = Array.isArray(snap.backpack)
        ? snap.backpack.filter((c) => c && c.count > 0).map((c) => {
            const copy = { ...c };
            if (copy.cardId && NS.CARD_CATALOG[copy.cardId]) {
              copy.portrait = NS.CARD_CATALOG[copy.cardId].portrait;
            }
            return copy;
          })
        : [];

      const unlockSet = new Set(NS.STARTER_UNLOCKED_IDS || NS.DEFAULT_TEAM_IDS || NS.HEROES.map((h) => h.id));
      if (Array.isArray(snap.unlockedCards)) {
        snap.unlockedCards.forEach((id) => { if (NS.CARD_CATALOG[id]) unlockSet.add(id); });
      }
      this.unlockedCards = unlockSet;
      this.lockedCards = new Set(Array.isArray(snap.lockedCards) ? snap.lockedCards : []);
      this.magicStones = (typeof snap.magicStones === 'number' && snap.magicStones >= 0) ? Math.floor(snap.magicStones) : 15;

      const fallbackTeam = (NS.DEFAULT_TEAM_IDS || NS.HEROES.map((h) => h.id)).slice();
      this.teamIds = (Array.isArray(snap.teamIds) && snap.teamIds.length === 6 && snap.teamIds.every((id) => NS.CARD_CATALOG[NS.getBaseCardId(id)]))
        ? snap.teamIds.slice()
        : fallbackTeam;
      this.teamCrafts = NS.normalizeTeamCrafts
        ? NS.normalizeTeamCrafts(snap.teamCrafts || (NS.loadTeamCrafts ? NS.loadTeamCrafts() : null))
        : [null, null, null, null, null, null];
      this.selectedSealId = snap.selectedSealId || 'dawn_seal';
      this.teamPresets = NS.normalizePresets
        ? NS.normalizePresets(snap.teamPresets || (NS.loadTeamPresets ? NS.loadTeamPresets(this.teamIds, this.teamCrafts, this.selectedSealId) : null), this.teamIds, this.teamCrafts, this.selectedSealId)
        : [];
      this.activeTeamPresetIdx = (typeof snap.activeTeamPresetIdx === 'number' && snap.activeTeamPresetIdx >= 0 && snap.activeTeamPresetIdx < (NS.TEAM_PRESET_COUNT || 5))
        ? snap.activeTeamPresetIdx
        : 0;
      this.towerBestFloor = Math.max(0, Math.floor(snap.towerBestFloor || 0));
      this.fusionHeroId = this.teamIds[0] || 'arthur';
      this.fusionSelected = {};
    }

    _startNewGameInSlot(slotIdx, targetAction = 'adventure') {
      this._setActiveSlotIndex(slotIdx);
      this.chapterIndex = 0;
      this.stageIndex = 0;
      this.specialStageId = null;
      this.clearedChapters = {};
      this.heroProgress = this._createFreshHeroProgress();
      this.backpack = [];
      this.unlockedCards = new Set(NS.STARTER_UNLOCKED_IDS || NS.DEFAULT_TEAM_IDS || NS.HEROES.map((h) => h.id));
      this.lockedCards = new Set();
      this.magicStones = 15;
      this.teamIds = (NS.DEFAULT_TEAM_IDS || NS.HEROES.map((h) => h.id)).slice();
      this.teamCrafts = [null, null, null, null, null, null];
      this.selectedSealId = 'dawn_seal';
      this.teamPresets = NS.createDefaultPresets ? NS.createDefaultPresets(this.teamIds, this.teamCrafts, this.selectedSealId) : [];
      this.activeTeamPresetIdx = 0;
      this.towerBestFloor = 0;
      this.towerRun = null;
      this.towerStageData = null;
      this.seenChapterIntros = {};
      this.fusionHeroId = this.teamIds[0] || 'arthur';
      this.fusionSelected = {};

      if (NS.onboarding && typeof NS.onboarding.resetForNewGame === 'function') {
        NS.onboarding.resetForNewGame();
      }
      this._writeSaveSlot(slotIdx, true);
      this._closeSaveSlotModal();
      this._updateBackpackBadges();
      this._renderStarSealPicker();

      if (NS.onboarding && typeof NS.onboarding.promptChoiceForNewPlayer === 'function') {
        if (this.titleScreenActive && this.dom.titleScreen) {
          this.dom.titleScreen.classList.add('hidden');
          this.titleScreenActive = false;
          if (typeof this._stopTitleFxLoop === 'function') this._stopTitleFxLoop();
        }
        this.startStage(0, 0, false);
        this.openHubModal('map');
        NS.onboarding.promptChoiceForNewPlayer(this, targetAction);
        this.log(`✨ 已於【儲存槽 ${slotIdx}】展開全新冒險（贈送 15 顆魔法石）！`, 'gold');
        return;
      }

      if (this.titleScreenActive) {
        this.startStage(0, 0, false);
        this._dismissTitleScreen(targetAction);
      } else {
        this.startStage(0, 0, true);
        this.log(`✨ 已於【儲存槽 ${slotIdx}】展開全新冒險（贈送 15 顆魔法石）！`, 'gold');
      }
    }

    _continueGameFromSlot(slotIdx, targetAction = 'adventure') {
      const snap = this._readSaveSlot(slotIdx);
      if (!snap) {
        this._startNewGameInSlot(slotIdx, targetAction);
        return;
      }
      this._setActiveSlotIndex(slotIdx);
      this._hydrateFromSnapshot(snap);
      this.specialStageId = null;
      // Returning players already saw Ch1 intro if they have cleared stages or levels > 1
      if (Object.keys(this.clearedChapters).length > 0 || (this.heroProgress.arthur && this.heroProgress.arthur.level > 1)) {
        this.seenChapterIntros[this.chapterIndex] = true;
      }
      this._closeSaveSlotModal();
      this._updateBackpackBadges();
      this._renderStarSealPicker();

      // After loading a saved slot, ALWAYS enter the Spire / World Map UI instead of jumping straight into battle
      const destTab = (targetAction === 'gacha' || targetAction === 'party') ? targetAction : 'map';
      if (this.titleScreenActive) {
        this.seenChapterIntros[this.chapterIndex] = true;
        this.startStage(this.chapterIndex, this.stageIndex, false);
        this.mapSubView = 'overview';
        this._dismissTitleScreen(destTab);
      } else {
        this.startStage(this.chapterIndex, this.stageIndex, false);
        this.mapSubView = 'overview';
        this.openHubModal('map');
        this.log(`📂 已讀取【儲存槽 ${slotIdx}】進度，已進入世界聖塔主頁（目前進度：第 ${this.chapterIndex + 1}-${this.stageIndex + 1} 關）！`, 'gold');
      }
    }

    _formatSaveTime(ts) {
      if (!ts) return '—';
      const d = new Date(ts);
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    openSaveSlotModal(mode = 'start', pendingAction = 'adventure') {
      if (!this.dom.saveSlotModal) {
        if (this.titleScreenActive) this._dismissTitleScreen(pendingAction);
        return;
      }
      this._saveModalMode = mode; // 'start' | 'manage'
      this._saveModalPendingAction = pendingAction;
      if (this._closeSettingsMenu) this._closeSettingsMenu();
      NS.sound.starClick();

      if (this.dom.ssModalTitle) {
        this.dom.ssModalTitle.textContent = mode === 'start'
          ? '選擇冒險存檔（目前啟用：儲存槽 ' + this.activeSaveSlot + '）'
          : `冒險存檔管理（目前啟用：儲存槽 ${this.activeSaveSlot}）`;
      }
      if (this.dom.ssModalSub) {
        this.dom.ssModalSub.textContent = mode === 'start'
          ? '請從下方 3 個獨立儲存槽中選擇要延續的紀錄，或開啟全新一局冒險！'
          : '您可以將目前進度手動備份至任意槽位、切換讀取其他槽位，或開啟全新冒險。';
      }

      this._renderSaveSlotCards();
      this.dom.saveSlotModal.classList.remove('hidden');
    }

    _closeSaveSlotModal() {
      if (this.dom.saveSlotModal) {
        this.dom.saveSlotModal.classList.add('hidden');
      }
    }

    _renderSaveSlotCards() {
      const grid = this.dom.saveSlotsGrid;
      if (!grid) return;
      grid.innerHTML = '';
      const mode = this._saveModalMode || 'start';
      const pendingAction = this._saveModalPendingAction || 'adventure';

      for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot++) {
        const snap = this._readSaveSlot(slot);
        const isCurrent = slot === this.activeSaveSlot;
        const card = document.createElement('div');
        card.className = `save-slot-card ${snap ? 'has-save' : 'is-empty-slot'} ${isCurrent && snap ? 'is-active-slot' : ''}`;
        card.dataset.slot = String(slot);

        if (snap) {
          const chIdx = Math.max(0, Math.min((NS.CHAPTERS ? NS.CHAPTERS.length : 1) - 1, snap.chapterIndex || 0));
          const chObj = NS.CHAPTERS[chIdx] || { shortTitle: '灰燼邊境', stages: [] };
          const stIdx = Math.max(0, Math.min((chObj.stages.length || 1) - 1, snap.stageIndex || 0));
          const clearedCount = snap.clearedChapters ? Object.keys(snap.clearedChapters).filter((k) => snap.clearedChapters[k]).length : 0;
          const totalStages = (NS.CHAPTERS || []).reduce((acc, c) => acc + (c.stages ? c.stages.length : 0), 0) || 100;
          const team = Array.isArray(snap.teamIds) && snap.teamIds.length === 6 ? snap.teamIds : (NS.DEFAULT_TEAM_IDS || NS.HEROES.map((h) => h.id));
          const leadId = team[0];
          const leadLv = (snap.heroProgress && snap.heroProgress[leadId] && snap.heroProgress[leadId].level) || 1;
          const unlockedCount = Array.isArray(snap.unlockedCards) ? snap.unlockedCards.length : (NS.STARTER_UNLOCKED_IDS ? NS.STARTER_UNLOCKED_IDS.length : 6);
          const totalCards = (NS.ALL_CARDS || NS.HEROES).length;
          const stones = typeof snap.magicStones === 'number' ? snap.magicStones : 15;

          const teamHtml = team.map((cid, idx) => {
            const c = NS.CARD_CATALOG[cid] || NS.HEROES[idx] || NS.HEROES[0];
            const thumb = (typeof NS.getCardThumbUrl === 'function' ? NS.getCardThumbUrl(c.portrait) : c.portrait) || c.portrait;
            return `<div class="ssc-mini-hero ${idx === 0 ? 'is-leader' : ''}" title="${c.name}"><img src="${thumb}" alt="${c.shortName}" loading="lazy" decoding="async" /></div>`;
          }).join('');

          card.innerHTML = `
            <div class="ssc-top">
              <div class="ssc-top-left">
                <span class="ssc-slot-badge">儲存槽 ${slot}</span>
                ${isCurrent ? '<span class="ssc-active-pill">使用中</span>' : ''}
              </div>
              <button type="button" class="ssc-del-btn" data-action="delete">
                <img class="ssc-btn-ico ssc-del-ico" src="assets/save_ui/ss_ico_trash.webp?v=20261227_91" alt="" draggable="false" loading="lazy" decoding="async" />
                <span>清除</span>
              </button>
            </div>
            <div class="ssc-team-strip">${teamHtml}</div>
            <div class="ssc-stage-line">
              <img class="ssc-pin-ico" src="assets/save_ui/ss_ico_pin.png?v=20261227_91" alt="" draggable="false" loading="lazy" decoding="async" />
              <span>第 ${chIdx + 1}-${stIdx + 1} 關・${chObj.shortTitle}</span>
            </div>
            <div class="ssc-stats-grid">
              <div class="ssc-stat-chip"><span>已通關</span><b>${clearedCount}/${totalStages}</b></div>
              <div class="ssc-stat-chip"><span>持有卡片</span><b>${unlockedCount}/${totalCards}</b></div>
              <div class="ssc-stat-chip"><span>隊長等級</span><b>Lv.${leadLv}</b></div>
              <div class="ssc-stat-chip ssc-stat-stone">
                <span>魔法石</span>
                <img class="ssc-stone-ico magic-stone-ico" src="assets/gacha_crystal/magic_stone_crystal.webp?v=20261227_145" alt="魔法石" draggable="false" loading="lazy" decoding="async" />
                <b>${stones}</b>
              </div>
            </div>
            <div class="ssc-time">上次存檔：${this._formatSaveTime(snap.updatedAt)}</div>
            <div class="ssc-actions ssc-actions-3">
              <button type="button" class="gothic-btn ssc-act-btn ssc-load-btn" data-action="continue" title="${mode === 'start' ? '繼續此進度冒險' : '讀取此儲存槽'}">
                <img class="ssc-btn-ico" src="assets/save_ui/ss_ico_load_folder.webp?v=20261227_91" alt="" draggable="false" loading="lazy" decoding="async" />
                <span>讀取</span>
              </button>
              <button type="button" class="gothic-btn ssc-act-btn ssc-save-here-btn" data-action="save-here" title="將目前進度存至此槽">
                <img class="ssc-btn-ico" src="assets/save_ui/ss_ico_save_book.webp?v=20261227_91" alt="" draggable="false" loading="lazy" decoding="async" />
                <span>存入</span>
              </button>
              <button type="button" class="gothic-btn ssc-act-btn ssc-new-btn" data-action="new" title="覆寫並重新開始新的一局">
                <img class="ssc-btn-ico" src="assets/hub_ui/seal_star.png?v=20261226_76" alt="" draggable="false" loading="lazy" decoding="async" />
                <span>覆寫新局</span>
              </button>
            </div>
          `;
        } else {
          card.innerHTML = `
            <div class="ssc-top">
              <div class="ssc-top-left">
                <span class="ssc-slot-badge is-empty-badge">儲存槽 ${slot}</span>
                <span class="ssc-empty-pill">空白</span>
              </div>
            </div>
            <div class="ssc-empty-body">
              <img class="ssc-empty-gem-ico" src="assets/hub_ui/seal_star.png?v=20261226_76" alt="" draggable="false" loading="lazy" decoding="async" />
              <strong>空白冒險紀錄槽</strong>
              <small>尚未保存任何進度。可於此槽開啟全新旅程（贈送 15 顆魔法石＋初始英雄與黑金驚喜）。</small>
            </div>
            <div class="ssc-actions ssc-actions-2">
              <button type="button" class="gothic-btn ssc-act-btn ssc-save-here-btn" data-action="save-here" title="將目前進度存至此槽">
                <img class="ssc-btn-ico" src="assets/save_ui/ss_ico_save_book.webp?v=20261227_91" alt="" draggable="false" loading="lazy" decoding="async" />
                <span>存入目前進度</span>
              </button>
              <button type="button" class="gothic-btn ssc-act-btn ssc-new-btn" data-action="new" title="於此槽開始全新一局">
                <img class="ssc-btn-ico" src="assets/hub_ui/seal_star.png?v=20261226_76" alt="" draggable="false" loading="lazy" decoding="async" />
                <span>開啟新局</span>
              </button>
            </div>
          `;
        }

        const btnContinue = card.querySelector('[data-action="continue"]');
        if (btnContinue) {
          btnContinue.addEventListener('click', () => {
            this._continueGameFromSlot(slot, pendingAction);
          });
        }
        const btnNew = card.querySelector('[data-action="new"]');
        if (btnNew) {
          btnNew.addEventListener('click', () => {
            if (snap) {
              const ok = window.confirm(`確定要覆寫【儲存槽 ${slot}】的既有進度，從第 1-1 關重新開始新的一局嗎？`);
              if (!ok) return;
            }
            this._startNewGameInSlot(slot, pendingAction);
          });
        }
        const btnSaveHere = card.querySelector('[data-action="save-here"]');
        if (btnSaveHere) {
          btnSaveHere.addEventListener('click', () => {
            if (snap && slot !== this.activeSaveSlot) {
              const ok = window.confirm(`確定要以目前進度覆蓋【儲存槽 ${slot}】嗎？`);
              if (!ok) return;
            }
            this._setActiveSlotIndex(slot);
            this._writeSaveSlot(slot, true);
            NS.sound.fusionSuccess();
            this._renderSaveSlotCards();
            this.log(`💾 已手動將目前冒險進度儲存至【儲存槽 ${slot}】！`, 'gold');
          });
        }
        const btnDel = card.querySelector('[data-action="delete"]');
        if (btnDel) {
          btnDel.addEventListener('click', () => {
            const ok = window.confirm(`確定要永久刪除【儲存槽 ${slot}】的存檔紀錄嗎？`);
            if (!ok) return;
            NS.sound.starClick();
            this._deleteSaveSlot(slot);
            this._renderSaveSlotCards();
          });
        }

        grid.appendChild(card);
      }
    }

    _loadProgress() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    }

    _saveProgress() {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.clearedChapters));
      } catch {}
      this._writeSaveSlot();
    }

    _loadHeroLevels() {
      const defaults = {};
      (NS.ALL_CARDS || NS.HEROES).forEach((h) => {
        defaults[h.id] = { level: 1, exp: 0, skillLv: 1, skillExp: 0, evolved: false };
      });
      try {
        const raw = localStorage.getItem(HERO_LEVEL_SAVE_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        (NS.ALL_CARDS || NS.HEROES).forEach((h) => {
          if (parsed[h.id] && typeof parsed[h.id].level === 'number') {
            const lv = Math.max(1, Math.min(NS.MAX_LEVEL, Math.floor(parsed[h.id].level)));
            const exp = lv >= NS.MAX_LEVEL ? 0 : Math.max(0, Math.floor(parsed[h.id].exp || 0));
            const slv = Math.max(1, Math.min(NS.MAX_SKILL_LEVEL, Math.floor(parsed[h.id].skillLv || 1)));
            const sexp = slv >= NS.MAX_SKILL_LEVEL ? 0 : Math.max(0, Math.floor(parsed[h.id].skillExp || 0));
            defaults[h.id] = { level: lv, exp, skillLv: slv, skillExp: sexp, evolved: !!parsed[h.id].evolved };
          }
        });
      } catch {
        // Ignore storage read errors
      }
      return defaults;
    }

    _loadMagicStones() {
      try {
        const raw = localStorage.getItem(STONES_SAVE_KEY);
        if (raw !== null) {
          const val = parseInt(raw, 10);
          if (!Number.isNaN(val) && val >= 0) return val;
        }
      } catch {
        // Ignore
      }
      return 15; // Starter gift: 15 Magic Stones (3 free Gacha pulls!)
    }

    _saveMagicStones() {
      try {
        localStorage.setItem(STONES_SAVE_KEY, `${this.magicStones}`);
      } catch {}
      this._writeSaveSlot();
    }

    _loadUnlockedCards() {
      const baseSet = new Set(NS.STARTER_UNLOCKED_IDS || NS.DEFAULT_TEAM_IDS || NS.HEROES.map((h) => h.id));
      try {
        const raw = localStorage.getItem(UNLOCKED_SAVE_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) arr.forEach((id) => { if (NS.CARD_CATALOG[id]) baseSet.add(id); });
        }
      } catch {
        // Ignore
      }
      return baseSet;
    }

    _saveUnlockedCards() {
      try {
        localStorage.setItem(UNLOCKED_SAVE_KEY, JSON.stringify(Array.from(this.unlockedCards)));
      } catch {}
      this._writeSaveSlot();
    }

    _unlockCardId(cardId) {
      if (!cardId || !NS.CARD_CATALOG[cardId]) return false;
      const isNew = !this.unlockedCards.has(cardId);
      if (isNew) {
        this.unlockedCards.add(cardId);
        this._saveUnlockedCards();
      }
      return isNew;
    }

    _loadLockedCards() {
      try {
        const raw = localStorage.getItem(LOCKED_CARDS_SAVE_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) return new Set(arr);
        }
      } catch {
        // Ignore
      }
      return new Set();
    }

    _saveLockedCards() {
      try {
        localStorage.setItem(LOCKED_CARDS_SAVE_KEY, JSON.stringify(Array.from(this.lockedCards)));
      } catch {}
      this._writeSaveSlot();
    }

    _getLockKey(cardOrId) {
      if (!cardOrId) return '';
      if (typeof cardOrId === 'string') return cardOrId;
      return cardOrId.cardId || cardOrId.cardKey || cardOrId.id || '';
    }

    _isCardLocked(cardOrId) {
      const key = this._getLockKey(cardOrId);
      return !!(key && this.lockedCards && this.lockedCards.has(key));
    }

    _toggleCardLock(cardOrId, displayName = '') {
      const key = this._getLockKey(cardOrId);
      if (!key) return false;
      const nowLocked = !this.lockedCards.has(key);
      if (nowLocked) {
        this.lockedCards.add(key);
        // Immediately remove from pending fusion selections so it can NEVER be consumed!
        if (this.fusionSelected[key]) delete this.fusionSelected[key];
        for (const item of this.backpack) {
          if (this._getLockKey(item) === key && this.fusionSelected[item.cardKey]) {
            delete this.fusionSelected[item.cardKey];
          }
        }
      } else {
        this.lockedCards.delete(key);
      }
      this._saveLockedCards();
      NS.sound.starClick();
      if (displayName) {
        this.log(
          nowLocked
            ? `🔒 已將【${displayName}】上鎖保護（不會被誤選或一鍵融合消耗）！`
            : `🔓 已解除【${displayName}】上鎖保護。`,
          nowLocked ? 'gold' : 'muted'
        );
      }
      return nowLocked;
    }

    _loadTeamIds() {
      const fallback = NS.DEFAULT_TEAM_IDS ? NS.DEFAULT_TEAM_IDS.slice() : NS.HEROES.map((h) => h.id);
      try {
        const raw = localStorage.getItem(TEAM_SAVE_KEY);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === 6 && parsed.every((id) => NS.CARD_CATALOG[NS.getBaseCardId(id)])) {
          return parsed;
        }
      } catch {
        // Ignore
      }
      return fallback;
    }

    _saveTeamIds() {
      try {
        localStorage.setItem(TEAM_SAVE_KEY, JSON.stringify(this.teamIds));
      } catch {}
      this._writeSaveSlot();
    }

    _getOwnedCardCopyCount(cardId) {
      if (!cardId || !NS.CARD_CATALOG || !NS.CARD_CATALOG[cardId]) return 0;
      let bpCount = 0;
      if (Array.isArray(this.backpack)) {
        for (const item of this.backpack) {
          if (item && item.cardId === cardId && (item.count || 0) > 0) {
            bpCount += item.count;
          }
        }
      }
      const starters = NS.STARTER_UNLOCKED_IDS || NS.DEFAULT_TEAM_IDS || (NS.HEROES ? NS.HEROES.map((h) => h.id) : []);
      const isStarter = Array.isArray(starters) && starters.includes(cardId);
      const total = bpCount + (isStarter ? 1 : 0);
      if (total > 0) return total;
      const isUnlocked = (this.unlockedCards && this.unlockedCards.has(cardId)) ||
        (Array.isArray(this.teamIds) && this.teamIds.some((id) => NS.getBaseCardId(id) === cardId));
      return isUnlocked ? 1 : 0;
    }

    _getCardCopyKeys(cardId) {
      const cnt = Math.min(MAX_EXPANDED_COPIES_PER_CARD, this._getOwnedCardCopyCount(cardId));
      const out = [];
      for (let i = 1; i <= cnt; i++) out.push(NS.makeCopyKey(cardId, i));
      return out;
    }

    _getAllOwnedCopyKeys() {
      const baseIds = this._getOwnedPlayableCardIds();
      const keys = [];
      for (const baseId of baseIds) {
        const copies = this._getCardCopyKeys(baseId);
        for (const k of copies) keys.push(k);
      }
      return keys;
    }

    _getOwnedPlayableCardIds() {
      const set = new Set(NS.STARTER_UNLOCKED_IDS || NS.DEFAULT_TEAM_IDS || NS.HEROES.map((h) => h.id));
      if (this.unlockedCards) {
        this.unlockedCards.forEach((id) => {
          const base = NS.getBaseCardId(id);
          if (NS.CARD_CATALOG[base]) set.add(base);
        });
      }
      this.teamIds.forEach((id) => {
        const base = NS.getBaseCardId(id);
        if (NS.CARD_CATALOG[base]) set.add(base);
      });
      this.backpack.forEach((item) => {
        if (item.cardId && NS.CARD_CATALOG[item.cardId] && item.count > 0) {
          set.add(item.cardId);
        }
      });
      return Array.from(set);
    }

    _saveHeroLevels() {
      try {
        localStorage.setItem(HERO_LEVEL_SAVE_KEY, JSON.stringify(this.heroProgress));
      } catch {}
      this._writeSaveSlot();
    }

    _loadBackpack() {
      try {
        const raw = localStorage.getItem(BACKPACK_SAVE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        // Re-hydrate cardId & portrait for any previously captured cards
        return parsed
          .filter((c) => c && c.count > 0)
          .map((c) => {
            if (!c.cardId && NS.ALL_CARDS) {
              const matched = NS.ALL_CARDS.find((cat) => cat.name === c.name);
              if (matched) c.cardId = matched.id;
            }
            if (c.cardId && NS.CARD_CATALOG[c.cardId]) {
              c.portrait = NS.CARD_CATALOG[c.cardId].portrait;
            }
            return c;
          });
      } catch {
        return [];
      }
    }

    _saveBackpack() {
      try {
        localStorage.setItem(BACKPACK_SAVE_KEY, JSON.stringify(this.backpack));
      } catch {}
      this._writeSaveSlot();
    }

    _getTotalBackpackCount() {
      return this.backpack.reduce((sum, item) => sum + (item.count || 0), 0);
    }

    _updateBackpackBadges() {
      const total = this._getTotalBackpackCount();
      if (this.dom.backpackCountBadge) this.dom.backpackCountBadge.textContent = `${total}`;
      if (this.dom.hubBagCount) this.dom.hubBagCount.textContent = `${total}`;
      if (this.dom.magicStoneBadge) {
        const ico = NS.UiIcons ? NS.UiIcons.svg('stone', 13) : '💎';
        this.dom.magicStoneBadge.innerHTML = `${ico}${this.magicStones}`;
      }
      if (this.dom.hubStonePill) {
        this.dom.hubStonePill.innerHTML = `<img class="tp-img-ico magic-stone-ico" src="assets/gacha_crystal/magic_stone_crystal.webp?v=20261227_145" alt="魔法石" draggable="false" loading="lazy" decoding="async" /><b>${this.magicStones}</b>`;
      }
      if (this.dom.hubSubStones) {
        this.dom.hubSubStones.textContent = String(this.magicStones || 0);
      }
    }

    _resetHeroLevels() {
      (NS.ALL_CARDS || NS.HEROES).forEach((h) => {
        this.heroProgress[h.id] = { level: 1, exp: 0, skillLv: 1, skillExp: 0, evolved: false };
      });
      this.backpack = [];
      this.unlockedCards = new Set(NS.STARTER_UNLOCKED_IDS || NS.DEFAULT_TEAM_IDS || NS.HEROES.map((h) => h.id));
      this.lockedCards = new Set();
      this.magicStones = 15;
      this.teamIds = (NS.DEFAULT_TEAM_IDS || NS.HEROES.map((h) => h.id)).slice();
      this.fusionSelected = {};
      this._saveHeroLevels();
      this._saveBackpack();
      this._saveUnlockedCards();
      this._saveLockedCards();
      this._saveMagicStones();
      this._saveTeamIds();
      this._updateBackpackBadges();
      this.startStage(this.chapterIndex, this.stageIndex, false);
      this.log('↺ 所有卡片等級、潛能解放、隊伍、魔法石與背包已重置（贈送 15 魔法石）。', 'muted');
    }

    _buildHeroInstance(baseHero, slotIndex = 0, instKey = null) {
      const key = instKey || baseHero.id;
      const copyNo = NS.getCopyNumber(key);
      const prog = this.heroProgress[key] || { level: 1, exp: 0, skillLv: 1, skillExp: 0, evolved: false };
      const evolved = !!prog.evolved;
      const scaled = NS.getHeroStatsAtLevel(baseHero, prog.level, evolved);
      const asc = (NS.CardAscension && typeof NS.CardAscension.getBonuses === 'function')
        ? NS.CardAscension.getBonuses(baseHero.id)
        : { tier: 0, hpPct: 0, atkPct: 0, cdReduce: 0, heroRuneBonus: 0, heroHealPct: 0, comboBonus: 0 };
      const effCdMax = Math.max(1, NS.getEffectiveSkillCd(baseHero, prog.skillLv, evolved) - (asc.cdReduce || 0));
      const roleLabel = slotIndex === 0 ? '隊長' : slotIndex === 5 ? '戰友隊長' : '隊員';
      const cdRed = ((this.teamSynergy && this.teamSynergy.flags && this.teamSynergy.flags.startCdReduction) || 0) + (asc.cdReduce || 0);
      return {
        ...baseHero,
        instKey: key,
        copyNo,
        slotIndex,
        roleLabel,
        evolved,
        ascensionTier: asc.tier || 0,
        ascensionBonus: asc,
        baseHp: baseHero.hp,
        baseAtk: baseHero.atk,
        baseRcv: baseHero.rcv,
        baseCdMax: baseHero.cdMax,
        level: prog.level,
        exp: prog.exp,
        skillLv: prog.skillLv,
        skillExp: prog.skillExp,
        hp: Math.round(scaled.hp * (1 + (asc.hpPct || 0))),
        atk: Math.round(scaled.atk * (1 + (asc.atkPct || 0))),
        rcv: scaled.rcv,
        cdMax: effCdMax,
        // Authentic Tower of Saviors pacing: start at ~65% CD (min CD 2, synergetic/ascended min CD 1) so Wave 1 requires puzzling & charging skills!
        cd: Math.max(1, Math.min(effCdMax, Math.max(2, Math.ceil(effCdMax * 0.65))) - Math.min(2, cdRed)),
        fatigueTurns: 0,
        _pendingFatigue: false,
        _usedHeroRuneThisTurn: false
      };
    }

    _tryDropEnemyCard(enemy, anchorEl) {
      const dropInfo = NS.getEnemyCardDropInfo(enemy, this.chapterIndex);
      if (Math.random() > dropInfo.dropChance) return null;

      const cleanName = enemy.name.replace(/^(菁英|魔王親衛)・/, '');
      const cardId = enemy.cardId || null;
      const cardKey = cardId || `${cleanName}_${enemy.element}_${dropInfo.rarity}`;

      const tierKey = String(dropInfo.rarity || '').includes('黑金')
        ? 'blackgold'
        : String(dropInfo.rarity || '').includes('SSR')
          ? 'ssr'
          : 'standard';

      // Authentic ToS rule: hold dropped cards in pending run loot ONLY!
      // They are committed to backpack & compendium ONLY upon Stage Victory.
      // On Defeat / Retry / Retreat / Refresh, zero dropped cards are granted!
      const droppedSummary = {
        cardKey,
        cardId,
        name: cleanName,
        element: enemy.element,
        race: enemy.race,
        rarity: dropInfo.rarity,
        tierKey,
        portrait: enemy.portrait,
        expVal: dropInfo.expVal,
        skillExpVal: dropInfo.skillExpVal,
        isUniversalMat: !!dropInfo.isUniversalMat,
        isBoss: !!enemy.isBoss,
        isHellBoss: !!enemy.isHellBoss
      };
      enemy._droppedCard = droppedSummary;
      this.runDroppedCards.push(droppedSummary);
      this._syncLootHud();
      NS.sound.cardDrop();
      this._spawnFloatingText(anchorEl || this.dom.enemiesArea, `🃏 暫獲卡片！【${cleanName}】`, 'card-drop');
      this.log(`🃏 掉落暫存：【${dropInfo.rarity}】${cleanName}（通關勝利後方可正式收入背包！）`, 'gold');
      return droppedSummary;
    }

    _commitRunDroppedCards() {
      if (this._pendingDropsCommitted || !Array.isArray(this.runDroppedCards) || this.runDroppedCards.length === 0) {
        return 0;
      }
      this._pendingDropsCommitted = true;
      let granted = 0;
      for (const drop of this.runDroppedCards) {
        if (!drop || !drop.cardKey) continue;
        const existing = this.backpack.find((c) => c.cardKey === drop.cardKey);
        if (existing) {
          existing.count++;
          if (drop.portrait) existing.portrait = drop.portrait;
          if (drop.cardId) existing.cardId = drop.cardId;
          if (drop.isUniversalMat) {
            existing.isUniversalMat = true;
            existing.expVal = Math.max(existing.expVal || 0, drop.expVal || 0);
            existing.skillExpVal = Math.max(existing.skillExpVal || 0, drop.skillExpVal || 0);
          }
        } else {
          this.backpack.push({
            cardKey: drop.cardKey,
            cardId: drop.cardId || null,
            name: drop.name,
            element: drop.element,
            race: drop.race,
            rarity: drop.rarity,
            portrait: drop.portrait,
            expVal: drop.expVal,
            skillExpVal: drop.skillExpVal,
            isUniversalMat: !!drop.isUniversalMat,
            count: 1
          });
        }
        if (drop.cardId) {
          const isFirstUnlock = this._unlockCardId(drop.cardId);
          const rarStr = String(drop.rarity || '');
          // Auto-lock newly acquired SSR Boss / Black-Gold / CNY Deity cards (NEVER auto-lock universal fusion mats like Golden Ram!)
          if (!drop.isUniversalMat && isFirstUnlock && (drop.isBoss || drop.isHellBoss || rarStr.includes('黑金') || rarStr.includes('SSR'))) {
            this.lockedCards.add(drop.cardId);
            this._saveLockedCards();
          }
        }
        granted++;
      }
      this._saveBackpack();
      this._updateBackpackBadges();
      return granted;
    }

    _discardRunDroppedCards() {
      const lostCount = Array.isArray(this.runDroppedCards) ? this.runDroppedCards.length : 0;
      this.runDroppedCards = [];
      this._pendingDropsCommitted = false;
      this._syncLootHud();
      return lostCount;
    }

    _loadStageStars() {
      if (this.stageStars) return this.stageStars;
      try {
        const raw = localStorage.getItem('aether_stage_stars_v1');
        this.stageStars = raw ? JSON.parse(raw) : {};
      } catch {
        this.stageStars = {};
      }
      return this.stageStars;
    }

    _saveStageStars() {
      try {
        localStorage.setItem('aether_stage_stars_v1', JSON.stringify(this.stageStars || {}));
      } catch {}
    }

    _getActiveLeaderEffects() {
      const l1 = this.heroes[0];
      const l2 = this.heroes[5];
      let hpMult = 1.0;
      let rcvMult = 1.0;
      let timeBonus = 0;
      let dmgRedBonus = 0;
      let dualAtkMult = 1.0;
      let startCdReduce = 0;
      const dualTags = [];
      const rules = [l1?.leaderRule, l2?.leaderRule].filter(Boolean);
      for (const r of rules) {
        if (r.teamHp) hpMult *= r.teamHp;
        if (r.moveTimeBonus) timeBonus += r.moveTimeBonus;
      }
      // Dual Leader Synergy (Slot 1 Leader + Slot 6 Ally Leader!)
      if (l1 && l2 && l1.id !== l2.id) {
        const r1Race = String(l1.race || '').replace(/類|族/g, '');
        const r2Race = String(l2.race || '').replace(/類|族/g, '');
        const isBG1 = /黑金/.test(l1.rarity || '');
        const isBG2 = /黑金/.test(l2.rarity || '');
        if (l1.element && l1.element === l2.element) {
          hpMult *= 1.12;
          rcvMult *= 1.15;
          dualAtkMult *= 1.12;
          dualTags.push('同屬共鳴 +12%攻/血');
        } else {
          rcvMult *= 1.10;
          timeBonus += 0.5;
          dualTags.push('異屬協力 +10%回/+0.5秒');
        }
        if (r1Race && r1Race === r2Race) {
          startCdReduce += 1;
          timeBonus += 1.0;
          dualTags.push(`同族(${r1Race}) CD-1/+1秒`);
        }
        if (isBG1 && isBG2) {
          dmgRedBonus += 0.12;
          dualAtkMult *= 1.15;
          dualTags.push('雙黑金 -12%傷/+15%攻');
        }
      }
      return { hpMult, rcvMult, timeBonus, dmgRedBonus, dualAtkMult, startCdReduce, dualTags, leaders: [l1, l2].filter(Boolean) };
    }

    _recalcPartyVitals(healDelta = false) {
      const oldMax = this.maxHp;
      this.teamSynergy = NS.evaluateTeamSynergies ? NS.evaluateTeamSynergies(this.heroes) : { active: [], flags: {} };
      this.partyArchetypes = NS.evaluatePartyArchetypes ? NS.evaluatePartyArchetypes(this.heroes) : { active: [], flags: {} };
      const synFlags = this.teamSynergy.flags || {};
      const relicAgg = this._getTowerRelicAgg();
      const craftAgg = NS.computeArmedCraftAggregate ? NS.computeArmedCraftAggregate(this.teamCrafts) : { hpPct: 0, rcvPct: 0, moveTimeBonus: 0, dmgRed: 0, comboBonus: 0, count: 0 };
      this.armedCraftAgg = craftAgg;
      const rawHp = this.heroes.reduce((sum, h) => sum + h.hp, 0);
      const leaderFx = this._getActiveLeaderEffects();
      this.dualLeaderFx = leaderFx;
      const cnySyn = NS.computeCnyTeamSynergy ? NS.computeCnyTeamSynergy(this.heroes) : { active: false, statMult: 1.0, moveTimeBonus: 0, endTurnHealPct: 0, count: 0 };
      this.cnySynergy = cnySyn;
      const cnyStatM = cnySyn.statMult || 1.0;
      this.maxHp = Math.round(rawHp * leaderFx.hpMult * (synFlags.synergyHpMult || 1.0) * (1 + (craftAgg.hpPct || 0)) * relicAgg.hpMult * cnyStatM);
      this.totalRcv = Math.round(this.heroes.reduce((sum, h) => sum + h.rcv, 0) * leaderFx.rcvMult * (synFlags.synergyRcvMult || 1.0) * (1 + (craftAgg.rcvPct || 0)) * relicAgg.rcvMult * cnyStatM);
      this.baseTeamMoveTime = NS.BASE_MOVE_TIME + leaderFx.timeBonus + (craftAgg.moveTimeBonus || 0) + relicAgg.moveTimeBonus + (cnySyn.moveTimeBonus || 0);
      if (this.board) {
        this.board.ameliorationThreshold = synFlags.ameliorationThreshold || 4;
        this.board.synergyBoostElement = synFlags.monoElement || null;
      }
      this._syncMoveTimeUi();
      if (healDelta && this.maxHp > oldMax) {
        this.hp = Math.min(this.maxHp, this.hp + (this.maxHp - oldMax));
      } else if (!healDelta) {
        this.hp = this.maxHp;
      }
      this._updateHpBar();
      if (this.dom && this.dom.battleTacticalRibbon) {
        this._renderBattleTacticalRibbon();
      }
    }

    awardPartyExp(expAmount, sourceLabel = '') {
      if (expAmount <= 0) return [];
      this.runExpGained += expAmount;
      this._syncLootHud();
      const leveledUpHeroes = [];

      for (const hero of this.heroes) {
        const pKey = hero.instKey || hero.id;
        const prog = this.heroProgress[pKey] || { level: 1, exp: 0, skillLv: hero.skillLv || 1, skillExp: hero.skillExp || 0, evolved: !!hero.evolved };
        if (prog.level >= NS.MAX_LEVEL) {
          hero.level = NS.MAX_LEVEL;
          hero.exp = 0;
          continue;
        }

        const prevLevel = prog.level;
        prog.exp += expAmount;

        while (prog.level < NS.MAX_LEVEL) {
          const req = NS.getExpForNextLevel(prog.level);
          if (prog.exp >= req) {
            prog.exp -= req;
            prog.level++;
          } else {
            break;
          }
        }

        if (prog.level >= NS.MAX_LEVEL) {
          prog.level = NS.MAX_LEVEL;
          prog.exp = 0;
        }

        this.heroProgress[pKey] = prog;
        hero.level = prog.level;
        hero.exp = prog.exp;

        if (prog.level > prevLevel) {
          const scaled = NS.getHeroStatsAtLevel({ hp: hero.baseHp, atk: hero.baseAtk, rcv: hero.baseRcv }, prog.level, hero.evolved);
          hero.hp = scaled.hp;
          hero.atk = scaled.atk;
          hero.rcv = scaled.rcv;
          leveledUpHeroes.push({ hero, from: prevLevel, to: prog.level });
        }
      }

      this._saveHeroLevels();
      this._renderParty();

      if (leveledUpHeroes.length > 0) {
        this._recalcPartyVitals(true);
        NS.sound.levelUp();
        for (const item of leveledUpHeroes) {
          const cardEl = this.dom.partyRow.querySelector(`[data-slot-idx="${item.hero.slotIndex}"]`) ||
            this.dom.partyRow.querySelector(`[data-hero-id="${item.hero.id}"]`);
          if (cardEl) {
            cardEl.classList.add('just-leveled-up');
            setTimeout(() => cardEl.classList.remove('just-leveled-up'), 1100);
          }
        }
        const leaderLv = this.heroes[0].level;
        this._spawnFloatingText(this.dom.partyRow, `✦ LEVEL UP! Lv.${leaderLv} ✦`, 'levelup');
        this.log(
          `🌟 【等級提升】全員獲得 +${expAmount.toLocaleString()} EXP，升至 Lv.${leaderLv}（HP / 攻擊 / 回復成長）！`,
          'gold'
        );
      } else {
        const allMax = this.heroes.every((h) => h.level >= NS.MAX_LEVEL);
        if (!allMax && sourceLabel) {
          this.log(`✨ 擊敗 ${sourceLabel}，全隊獲得 +${expAmount.toLocaleString()} EXP！`, 'gold');
        }
      }

      return leveledUpHeroes;
    }

    get currentChapter() {
      return NS.CHAPTERS[this.chapterIndex] || NS.CHAPTERS[0];
    }

    _getTowerRelicAgg() {
      const ids = (this.towerRun && Array.isArray(this.towerRun.relics)) ? this.towerRun.relics : [];
      if (NS.computeTowerRelicAggregate) {
        return NS.computeTowerRelicAggregate(ids);
      }
      return {
        atkMult: 1, hpMult: 1, rcvMult: 1, moveTimeBonus: 0, baseComboBonus: 0,
        dmgRed: 0, enemyAtkMult: 1, skillDmgMult: 1, skillCdOnCast: 0,
        crossRowMult: 1, combo7Mult: 1, combo7Followup: false, size5Mult: 1,
        heartShield: 0, autoEnhanceCount: 0, autoCleanse: false,
        startFullSeal: false, startReadyCd: false, startEnemyDelay: 0,
        ignoreDefAndEnh: false, phoenixRevive: false, vampHealPct: 0,
        endTurnHealPct: 0, lowHpScale: 0, waterFireMutual: false,
        woodAsLightWater: false, darkAsAll: 0,
        elBonus: { water: 1, fire: 1, wood: 1, light: 1, dark: 1 }
      };
    }

    get currentStage() {
      if (this.towerRun && this.towerStageData) {
        return this.towerStageData;
      }
      if (this.specialStageId && NS.SPECIAL_STAGES && NS.SPECIAL_STAGES[this.specialStageId]) {
        return NS.SPECIAL_STAGES[this.specialStageId];
      }
      return this.currentChapter.stages[this.stageIndex] || this.currentChapter.stages[0];
    }

    _cacheDom() {
      this.dom = {
        body: document.body,
        cathedralBg: document.querySelector('.cathedral-bg'),
        battlefieldStage: document.querySelector('.battlefield-stage'),
        dungeonMarchCanvas: document.getElementById('dungeon-march-canvas'),
        dungeonMarchBanner: document.getElementById('dungeon-march-banner'),
        dungeonMarchText: document.getElementById('dungeon-march-text'),
        ambientLayer: document.getElementById('ambient-motes'),
        stageFrame: document.getElementById('stage-frame'),
        chapterPill: document.getElementById('chapter-pill'),
        waveBadge: document.getElementById('wave-badge'),
        hudLootCards: document.getElementById('hud-loot-cards'),
        hudLootExp: document.getElementById('hud-loot-exp'),
        battleTacticalRibbon: document.getElementById('battle-tactical-ribbon'),
        waveBanner: document.getElementById('wave-banner'),
        waveBannerTitle: document.getElementById('wave-banner-title'),
        waveBannerSub: document.getElementById('wave-banner-sub'),
        enemiesArea: document.getElementById('enemies-area'),
        partyRow: document.getElementById('party-row'),
        partyBuffRail: document.getElementById('party-buff-rail'),
        hpBarTrack: document.getElementById('hp-bar-track'),
        hpDelayFill: document.getElementById('hp-delay-fill'),
        hpBarFill: document.getElementById('hp-bar-fill'),
        hpText: document.getElementById('hp-text'),
        hpShieldBadge: document.getElementById('hp-shield-badge'),
        dragTimerBar: document.getElementById('drag-timer-bar'),
        dragTimerFill: document.getElementById('drag-timer-fill'),
        sealOrbIcon: document.getElementById('seal-orb-icon'),
        formationBar: document.getElementById('formation-bar'),
        boardEl: document.getElementById('orb-board'),
        trailSvg: document.getElementById('drag-trail-svg'),
        hintSvg: document.getElementById('hint-trail-svg'),
        ghostOrb: document.getElementById('ghost-orb'),
        cursorTimer: document.getElementById('cursor-timer'),
        cursorRingCircle: document.getElementById('cursor-ring-circle'),
        cursorTimerText: document.getElementById('cursor-timer-text'),
        fxLayer: document.getElementById('fx-layer'),
        freeArrangeBar: document.getElementById('free-arrange-bar'),
        freeArrangeTimer: document.getElementById('free-arrange-timer'),
        btnFinishFreeArrange: document.getElementById('btn-finish-free-arrange'),

        // Cut-In & Bespoke Ultimate VFX Canvas
        skillVfxCanvas: document.getElementById('skill-vfx-canvas'),
        cutinOverlay: document.getElementById('skill-cutin'),
        cutinParticleCanvas: document.getElementById('cutin-particle-canvas'),
        cutinPortrait: document.getElementById('cutin-portrait'),
        cutinElBadge: document.getElementById('cutin-el-badge'),
        cutinRarityBadge: document.getElementById('cutin-rarity-badge'),
        cutinHero: document.getElementById('cutin-hero'),
        cutinSkill: document.getElementById('cutin-skill'),
        cutinQuote: document.getElementById('cutin-quote'),

        // Left panel
        buffList: document.getElementById('buff-list'),
        starSealPicker: document.getElementById('star-seal-picker'),
        sealDescTip: document.getElementById('seal-desc-tip'),
        resonanceRingFill: document.getElementById('resonance-ring-fill'),
        resonancePct: document.getElementById('resonance-pct'),
        btnResonance: document.getElementById('btn-resonance'),
        moveTimeBadge: document.getElementById('move-time-badge'),
        btnBattleSettings: document.getElementById('btn-battle-settings'),
        btnHubSettings: document.getElementById('btn-hub-settings'),
        hubModalCard: document.getElementById('hub-modal-card'),
        hubSubscreenBar: document.getElementById('hub-subscreen-bar'),
        hubSubscreenTitle: document.getElementById('hub-subscreen-title'),
        hubSubStones: document.getElementById('hub-sub-stones'),
        btnHubBackToMap: document.getElementById('btn-hub-back-to-map'),
        btnSubSettings: document.getElementById('btn-sub-settings'),
        btnToggleSideDrawer: document.getElementById('btn-toggle-side-drawer'),
        btnSideCollapseBar: document.getElementById('btn-side-collapse-bar'),
        tosSideDrawer: document.getElementById('tos-side-drawer'),
        battleSettingsPopover: document.getElementById('battle-settings-popover'),
        battleSettingsBackdrop: document.getElementById('battle-settings-backdrop'),
        btnSettingsClose: document.getElementById('btn-settings-close'),
        btnOpenSaveSlots: document.getElementById('btn-open-save-slots'),
        bspActiveSlotLabel: document.getElementById('bsp-active-slot-label'),
        saveSlotModal: document.getElementById('save-slot-modal'),
        ssModalTitle: document.getElementById('ss-modal-title'),
        ssModalSub: document.getElementById('ss-modal-sub'),
        saveSlotsGrid: document.getElementById('save-slots-grid'),
        btnSaveSlotClose: document.getElementById('btn-save-slot-close'),
        btnChapters: document.getElementById('btn-chapters'),
        btnPartyQuick: document.getElementById('btn-party-quick'),
        btnCardDex: document.getElementById('btn-card-dex'),
        btnBackpack: document.getElementById('btn-backpack'),
        btnOpenGacha: document.getElementById('btn-open-gacha'),
        btnBspTower: document.getElementById('btn-bsp-tower'),
        btnSpecialTower: document.getElementById('btn-special-tower'),
        towerBestFloorPill: document.getElementById('tower-best-floor-pill'),
        towerRelicModal: document.getElementById('tower-relic-modal'),
        towerDraftTitle: document.getElementById('tower-draft-title'),
        towerDraftSub: document.getElementById('tower-draft-sub'),
        towerRelicChoices: document.getElementById('tower-relic-choices'),
        towerOwnedRelics: document.getElementById('tower-owned-relics'),
        btnTowerSkipRelic: document.getElementById('btn-tower-skip-relic'),
        btnTowerRetreat: document.getElementById('btn-tower-retreat'),
        magicStoneBadge: document.getElementById('magic-stone-badge'),
        backpackCountBadge: document.getElementById('backpack-count-badge'),

        // Boss Warning Overlay
        bossWarningOverlay: document.getElementById('boss-warning-overlay'),
        bwKicker: document.getElementById('bw-kicker'),
        bwTitle: document.getElementById('bw-title'),
        bwSub: document.getElementById('bw-sub'),

        // Right panel
        inspectorCard: document.getElementById('inspector-card'),
        statTurn: document.getElementById('stat-turn'),
        statMaxCombo: document.getElementById('stat-max-combo'),
        statTotalDmg: document.getElementById('stat-total-dmg'),
        combatLog: document.getElementById('combat-log'),
        bgmNowPlaying: document.getElementById('bgm-now-playing'),
        btnBgm: document.getElementById('btn-bgm'),
        btnHint: document.getElementById('btn-hint'),
        btnMute: document.getElementById('btn-mute'),
        sliderBgmVol: document.getElementById('slider-bgm-vol'),
        valBgmVol: document.getElementById('val-bgm-vol'),
        sliderSfxVol: document.getElementById('slider-sfx-vol'),
        valSfxVol: document.getElementById('val-sfx-vol'),
        btnRestart: document.getElementById('btn-restart'),
        btnToggleStory: document.getElementById('btn-toggle-story'),
        chkInstantCast: document.getElementById('chk-instant-cast'),

        // Modals
        chapterModal: document.getElementById('chapter-modal'),
        hubMainTitle: document.getElementById('hub-main-title'),
        hubLeadAvatar: document.getElementById('hub-lead-avatar'),
        hubPlayerLv: document.getElementById('hub-player-lv'),
        hubRealmBanner: document.getElementById('hub-realm-banner'),
        hubOwnedCount: document.getElementById('hub-owned-count'),
        hubStonePill: document.getElementById('hub-stone-pill'),
        hubTabMap: document.getElementById('hub-tab-map'),
        hubTabGacha: document.getElementById('hub-tab-gacha'),
        hubTabBag: document.getElementById('hub-tab-bag'),
        hubTabParty: document.getElementById('hub-tab-party'),
        hubTabDex: document.getElementById('hub-tab-dex'),
        hubBagCount: document.getElementById('hub-bag-count'),
        hubViewMap: document.getElementById('hub-view-map'),
        hubViewGacha: document.getElementById('hub-view-gacha'),
        hubViewBag: document.getElementById('hub-view-bag'),
        hubViewParty: document.getElementById('hub-view-party'),
        hubViewDex: document.getElementById('hub-view-dex'),
        dexOwnerFilters: document.getElementById('dex-owner-filters'),
        dexElFilters: document.getElementById('dex-el-filters'),
        dexSummaryPill: document.getElementById('dex-summary-pill'),
        dexCardGrid: document.getElementById('dex-card-grid'),
        cardZoomModal: document.getElementById('card-zoom-modal'),
        zoomHeaderTitle: document.getElementById('zoom-header-title'),
        btnZoomLock: document.getElementById('btn-zoom-lock'),
        btnZoomClose: document.getElementById('btn-zoom-close'),
        btnZoomPrev: document.getElementById('btn-zoom-prev'),
        btnZoomNext: document.getElementById('btn-zoom-next'),
        zoomCardFrame: document.getElementById('zoom-card-frame'),
        zoomCardImg: document.getElementById('zoom-card-img'),
        zoomCardFlash: document.getElementById('zoom-card-flash'),
        cardArtFullscreen: document.getElementById('card-art-fullscreen'),
        cafFlash: document.getElementById('caf-flash'),
        cafHdImg: document.getElementById('caf-hd-img'),
        zoomCardNo: document.getElementById('zoom-card-no'),
        zoomCardEl: document.getElementById('zoom-card-el'),
        zoomCardStars: document.getElementById('zoom-card-stars'),
        zoomCardNamePlate: document.getElementById('zoom-card-name-plate'),
        zoomCardRarityPlate: document.getElementById('zoom-card-rarity-plate'),
        zoomCardInfo: document.getElementById('zoom-card-info'),
        btnSpecialSoul: document.getElementById('btn-special-soul'),
        btnSpecialHell: document.getElementById('btn-special-hell'),
        gachaSwordStage: document.getElementById('gacha-sword-stage'),
        gachaSwordHandle: document.getElementById('gacha-sword-handle'),
        btnGachaSingle: document.getElementById('btn-gacha-single'),
        btnGachaMulti: document.getElementById('btn-gacha-multi'),
        gachaRevealStage: document.getElementById('gacha-reveal-stage'),
        gachaCineOverlay: document.getElementById('gacha-cinematic-overlay'),
        gachaVfxCanvas: document.getElementById('gacha-vfx-canvas'),
        gachaFlashCurtain: document.getElementById('gacha-flash-curtain'),
        gachaCineBanner: document.getElementById('gacha-cine-banner'),
        gachaSwordScene: document.getElementById('gacha-sword-scene'),
        gachaCardsScene: document.getElementById('gacha-cards-scene'),
        gachaFlipGrid: document.getElementById('gacha-flip-grid'),
        btnGachaSkip: document.getElementById('btn-gacha-skip'),
        btnGachaFlipAll: document.getElementById('btn-gacha-flip-all'),
        btnGachaCineClose: document.getElementById('btn-gacha-cine-close'),
        tbPresetBar: document.getElementById('tb-preset-bar'),
        tbActiveSlots: document.getElementById('tb-active-slots'),
        tbLeaderSummary: document.getElementById('tb-leader-summary'),
        tbCraftPanel: document.getElementById('tb-craft-panel'),
        tbBoxSection: document.getElementById('tb-box-section'),
        tbModeCards: document.getElementById('tb-mode-cards'),
        tbModeCrafts: document.getElementById('tb-mode-crafts'),
        tbCraftTabCount: document.getElementById('tb-craft-tab-count'),
        tbCollectionTitle: document.getElementById('tb-collection-title'),
        tbFilterCount: document.getElementById('tb-filter-count'),
        tbElFilters: document.getElementById('tb-el-filters'),
        tbSkillSearch: document.getElementById('tb-skill-search'),
        dexSkillSearch: document.getElementById('dex-skill-search'),
        btnOpenTrainingLab: document.getElementById('btn-open-training-lab'),
        tbRarityFilters: document.getElementById('tb-rarity-filters'),
        tbSortSelect: document.getElementById('tb-sort-select'),
        tbSortDir: document.getElementById('tb-sort-dir'),
        btnTeamDefault: document.getElementById('btn-team-default'),
        hubPartyGrid: document.getElementById('hub-party-grid'),
        worldMapOverview: document.getElementById('world-map-overview'),
        worldMapImg: document.getElementById('world-map-img'),
        btnRealmLower: document.getElementById('btn-realm-lower'),
        btnRealmUpper: document.getElementById('btn-realm-upper'),
        worldMapNodes: document.getElementById('world-map-nodes'),
        worldMapQuickbar: document.getElementById('world-map-quickbar'),
        worldMapRegionDetail: document.getElementById('world-map-region-detail'),
        btnBackWorldMap: document.getElementById('btn-back-world-map'),
        chapterTabs: document.getElementById('chapter-tabs'),
        chapterBossBanner: document.getElementById('chapter-boss-banner'),
        stageGrid: document.getElementById('stage-grid'),
        fusionStepPill1: document.getElementById('fusion-step-pill-1'),
        fusionStepPill2: document.getElementById('fusion-step-pill-2'),
        fusionStep1: document.getElementById('fusion-step-1'),
        fusionStep2: document.getElementById('fusion-step-2'),
        btnFusionChangeMain: document.getElementById('btn-fusion-change-main'),
        fusionTrayCount: document.getElementById('fusion-tray-count'),
        fusionSelectedTray: document.getElementById('fusion-selected-tray'),
        fusionHeroList: document.getElementById('fusion-hero-list'),
        fusionS1Count: document.getElementById('fusion-s1-count'),
        fusionS1ElFilters: document.getElementById('fusion-s1-el-filters'),
        fusionS1RarityFilters: document.getElementById('fusion-s1-rarity-filters'),
        fusionS1Sort: document.getElementById('fusion-s1-sort'),
        fusionS1Dir: document.getElementById('fusion-s1-dir'),
        fusionTargetPreview: document.getElementById('fusion-target-preview'),
        fusionS2Count: document.getElementById('fusion-s2-count'),
        fusionS2ElFilters: document.getElementById('fusion-s2-el-filters'),
        fusionS2RarityFilters: document.getElementById('fusion-s2-rarity-filters'),
        fusionS2Sort: document.getElementById('fusion-s2-sort'),
        fusionS2Dir: document.getElementById('fusion-s2-dir'),
        fusionBagGrid: document.getElementById('fusion-bag-grid'),
        fusionSelectedSummary: document.getElementById('fusion-selected-summary'),
        btnFusionAuto: document.getElementById('btn-fusion-auto'),
        btnFusionClear: document.getElementById('btn-fusion-clear'),
        btnFusionExec: document.getElementById('btn-fusion-exec'),
        // Full-Screen Fusion Ceremony Overlay
        fusionCineOverlay: document.getElementById('fusion-cinematic-overlay'),
        fcVfxCanvas: document.getElementById('fc-vfx-canvas'),
        fcFlashBurst: document.getElementById('fc-flash-burst'),
        fcPhaseKicker: document.getElementById('fc-phase-kicker'),
        fcPhaseTitle: document.getElementById('fc-phase-title'),
        fcStage: document.getElementById('fc-stage'),
        fcMagicRing: document.getElementById('fc-magic-ring'),
        fcShockwave: document.getElementById('fc-shockwave'),
        fcMainCard: document.getElementById('fc-main-card'),
        fcMainImg: document.getElementById('fc-main-img'),
        fcMainEl: document.getElementById('fc-main-el'),
        fcMainLvBadge: document.getElementById('fc-main-lv-badge'),
        fcMainName: document.getElementById('fc-main-name'),
        fcMainSkillLv: document.getElementById('fc-main-skill-lv'),
        fcStackCounter: document.getElementById('fc-stack-counter'),
        fcMatLayer: document.getElementById('fc-mat-layer'),
        fcResultPanel: document.getElementById('fc-result-panel'),
        fcLevelupStamp: document.getElementById('fc-levelup-stamp'),
        fcResultBars: document.getElementById('fc-result-bars'),
        fcStatDeltas: document.getElementById('fc-stat-deltas'),
        btnFcSkip: document.getElementById('btn-fc-skip'),
        btnFcConfirm: document.getElementById('btn-fc-confirm'),
        // Full-Screen Boss Phase-2 Transformation Overlay
        bossTransformOverlay: document.getElementById('boss-transform-overlay'),
        btVfxCanvas: document.getElementById('bt-vfx-canvas'),
        btFlashBurst: document.getElementById('bt-flash-burst'),
        btKicker: document.getElementById('bt-kicker'),
        btTitle: document.getElementById('bt-title'),
        btBanner: document.getElementById('bt-banner'),
        btBossFrame: document.getElementById('bt-boss-frame'),
        btBossImg: document.getElementById('bt-boss-img'),
        btPhaseBadge: document.getElementById('bt-phase-badge'),
        btQuote: document.getElementById('bt-quote'),
        btHpBox: document.getElementById('bt-hp-box'),
        btHpValue: document.getElementById('bt-hp-value'),
        btHpFill: document.getElementById('bt-hp-fill'),
        btShieldPill: document.getElementById('bt-shield-pill'),
        btnBtSkip: document.getElementById('btn-bt-skip'),
        btnChapterClose: document.getElementById('btn-chapter-close'),
        btnChapterCloseLabel: document.getElementById('btn-chapter-close-label'),
        btnResetLevels: document.getElementById('btn-reset-levels'),
        btnExitGame: document.getElementById('btn-exit-game'),
        exitGameCurtain: document.getElementById('exit-game-curtain'),
        btnExitResume: document.getElementById('btn-exit-resume'),

        storyModal: document.getElementById('story-modal'),
        storyModalCard: document.getElementById('story-modal-card'),
        storyChapterTag: document.getElementById('story-chapter-tag'),
        storyProgressDots: document.getElementById('story-progress-dots'),
        storyCounter: document.getElementById('story-counter'),
        storyBodyBox: document.getElementById('story-body-box'),
        storyPortrait: document.getElementById('story-portrait'),
        storyPortraitName: document.getElementById('story-portrait-name'),
        storyPortraitSub: document.getElementById('story-portrait-sub'),
        storySideBadge: document.getElementById('story-side-badge'),
        storyPrevLine: document.getElementById('story-prev-line'),
        storySpeaker: document.getElementById('story-speaker'),
        storyRace: document.getElementById('story-race'),
        storyMoodChip: document.getElementById('story-mood-chip'),
        storyText: document.getElementById('story-text'),
        storyTypingCaret: document.getElementById('story-typing-caret'),
        btnStoryPrev: document.getElementById('btn-story-prev'),
        btnStoryNext: document.getElementById('btn-story-next'),
        btnStorySkip: document.getElementById('btn-story-skip'),

        skillModal: document.getElementById('skill-modal'),
        skillModalPortrait: document.getElementById('skill-modal-portrait'),
        skillModalHero: document.getElementById('skill-modal-hero'),
        skillModalLevelInfo: document.getElementById('skill-modal-level-info'),
        skillChoiceList: document.getElementById('skill-choice-list'),
        btnSkillCancel: document.getElementById('btn-skill-cancel'),

        resonanceModal: document.getElementById('resonance-modal'),
        resonanceTitle: document.getElementById('resonance-title'),
        resonanceArena: document.getElementById('resonance-arena'),
        resonanceScore: document.getElementById('resonance-score'),
        resonanceCombo: document.getElementById('resonance-combo'),
        resonanceCountdown: document.getElementById('resonance-countdown'),
        resonanceTimerFill: document.getElementById('resonance-timer-fill'),
        resonanceMilestones: document.getElementById('resonance-milestones'),

        resultModal: document.getElementById('result-modal'),
        resultModalCard: document.getElementById('result-modal-card'),
        victoryVfxCanvas: document.getElementById('victory-vfx-canvas'),
        victoryFlashBurst: document.getElementById('victory-flash-burst'),
        resultBossConquest: document.getElementById('result-boss-conquest'),
        rbcBossImg: document.getElementById('rbc-boss-img'),
        rbcSealTitle: document.getElementById('rbc-seal-title'),
        rbcBossName: document.getElementById('rbc-boss-name'),
        resultAutoReturnBar: document.getElementById('result-auto-return-bar'),
        resultAutoReturnText: document.getElementById('result-auto-return-text'),
        resultAutoReturnFill: document.getElementById('result-auto-return-fill'),
        btnResultPauseAuto: document.getElementById('btn-result-pause-auto'),
        resultTitle: document.getElementById('result-title'),
        resultSubtitle: document.getElementById('result-subtitle'),
        resultStats: document.getElementById('result-stats'),
        resultDrops: document.getElementById('result-drops'),
        resultGrowth: document.getElementById('result-growth'),
        btnResultNext: document.getElementById('btn-result-next'),
        btnResultChapters: document.getElementById('btn-result-chapters'),
        btnResultBackpack: document.getElementById('btn-result-backpack'),
        btnResultReplay: document.getElementById('btn-result-replay'),

        // Cinematic Opening Title Screen
        titleScreen: document.getElementById('title-screen-overlay'),
        titleFxCanvas: document.getElementById('title-fx-canvas'),
        btnTitleStart: document.getElementById('btn-title-start'),
        btnTitleMap: document.getElementById('btn-title-map'),
        btnTitleGacha: document.getElementById('btn-title-gacha'),
        btnTitleParty: document.getElementById('btn-title-party'),
        btnTitleBgm: document.getElementById('btn-title-bgm'),
        btnReturnTitle: document.getElementById('btn-return-title')
      };
    }

    /* =======================================================
       CINEMATIC STORY OPENING TITLE SCREEN & PARTICLE ENGINE
       ======================================================= */
    _initTitleScreen() {
      if (!this.dom.titleScreen) return;
      this.titleScreenActive = true;
      this.dom.titleScreen.classList.remove('hidden', 'is-dismissing', 'is-crystal-flash');
      if (NS.bgm) {
        NS.bgm.onPlaybackStateChange = () => this._syncTitleBgmBtn();
        NS.bgm.setTrack('title', 0);
        // Attempt immediate orchestral auto-start (and automatically retry on ANY first gesture if browser blocks!)
        NS.bgm.unlockAndStart();
      }
      this._startTitleFxLoop();
      this._syncTitleBgmBtn();

      if (this.dom.btnTitleStart) {
        this.dom.btnTitleStart.addEventListener('click', () => this.openSaveSlotModal('start', 'adventure'));
      }
      if (this.dom.btnTitleMap) {
        this.dom.btnTitleMap.addEventListener('click', () => this.openSaveSlotModal('start', 'map'));
      }
      if (this.dom.btnTitleGacha) {
        this.dom.btnTitleGacha.addEventListener('click', () => this.openSaveSlotModal('start', 'gacha'));
      }
      if (this.dom.btnTitleParty) {
        this.dom.btnTitleParty.addEventListener('click', () => this.openSaveSlotModal('start', 'party'));
      }
      if (this.dom.btnTitleBgm) {
        this.titleBgmExplicitStarted = false;
        this.dom.btnTitleBgm.addEventListener('click', (e) => {
          e.stopPropagation();
          if (NS.sound) NS.sound.init();
          if (!NS.bgm) return;
          if (!this.titleBgmExplicitStarted) {
            this.titleBgmExplicitStarted = true;
            NS.bgm.setTrack('title', 0);
            if (!NS.bgm.enabled) NS.bgm.toggle();
            else NS.bgm.unlockAndStart();
            this._setAudioBtnVisual(this.dom.btnTitleBgm, 'bgm_on', '史詩開場交響：播放中', 16);
            this._setAudioBtnVisual(this.dom.btnBgm, 'bgm_on', '音樂：開', 15);
          } else {
            const on = NS.bgm.toggle();
            this._setAudioBtnVisual(this.dom.btnTitleBgm, on ? 'bgm_on' : 'audio_off', on ? '史詩開場交響：播放中' : '史詩開場交響：已靜音', 16);
            this._setAudioBtnVisual(this.dom.btnBgm, on ? 'bgm_on' : 'audio_off', on ? '音樂：開' : '音樂：關', 15);
          }
        });
      }
      if (this.dom.btnReturnTitle) {
        this.dom.btnReturnTitle.addEventListener('click', () => this._openTitleScreen());
        this.dom.btnReturnTitle.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this._openTitleScreen();
          }
        });
      }

      window.addEventListener('keydown', (e) => {
        if (!this.titleScreenActive) return;
        if (this.dom.saveSlotModal && !this.dom.saveSlotModal.classList.contains('hidden')) {
          if (e.key === 'Escape') this._closeSaveSlotModal();
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.openSaveSlotModal('start', 'adventure');
        }
      });
    }

    _setAudioBtnVisual(btn, icoName, label, size = 15) {
      if (!btn) return;
      const ico = NS.UiIcons ? NS.UiIcons.svg(icoName, size) : '';
      btn.innerHTML = `${ico}<span>${label}</span>`;
    }

    _syncTitleBgmBtn() {
      if (!this.dom.btnTitleBgm || !NS.bgm) return;
      const extPlaying = !!(NS.bgm._extAudio && !NS.bgm._extAudio.paused);
      const synthPlaying = !!(NS.bgm.ctx && NS.bgm.ctx.state === 'running' && NS.bgm.isPlaying);
      if (!NS.bgm.enabled) {
        this._setAudioBtnVisual(this.dom.btnTitleBgm, 'audio_off', '史詩開場交響：已靜音', 16);
      } else if (extPlaying || synthPlaying) {
        this.titleBgmExplicitStarted = true;
        this._setAudioBtnVisual(this.dom.btnTitleBgm, 'bgm_on', '史詩開場交響：播放中', 16);
      } else {
        this._setAudioBtnVisual(this.dom.btnTitleBgm, 'bgm_on', '開啟史詩開場交響', 16);
      }
    }

    _openTitleScreen() {
      if (!this.dom.titleScreen) return;
      if (this._closeSettingsMenu) this._closeSettingsMenu();
      if (this.board) this.board.cancelDrag();
      NS.sound.starClick();
      this.titleScreenActive = true;
      this.dom.titleScreen.classList.remove('hidden', 'is-dismissing', 'is-crystal-flash');
      if (NS.bgm) {
        NS.bgm.setTrack('title', 0, -1);
        NS.bgm.setTensionMode(false);
      }
      this._syncTitleBgmBtn();
      this._startTitleFxLoop();
    }

    _dismissTitleScreen(targetAction = 'adventure') {
      if (!this.dom.titleScreen || !this.titleScreenActive) return;
      this.titleScreenActive = false;
      if (NS.sound) {
        NS.sound.init();
        // Play sparkling multi-layered Celestial Crystal Chime when entering the Spire!
        NS.sound.crystalStart();
      }
      if (NS.bgm) {
        NS.bgm.unlockAndStart();
        // Briefly duck BGM so every crystalline chime overtone sparkles clearly!
        NS.bgm.duck(0.95);
      }

      this.dom.titleScreen.classList.add('is-crystal-flash', 'is-dismissing');
      setTimeout(() => {
        if (this.dom.titleScreen) this.dom.titleScreen.classList.add('hidden');
        this._stopTitleFxLoop();

        if (targetAction === 'map' || targetAction === 'gacha' || targetAction === 'party') {
          // Non-battle hub screens share the monumental opening overture ('title') seamlessly!
          this.seenChapterIntros[this.chapterIndex] = true;
          this.openHubModal(targetAction);
        } else if (!this.seenChapterIntros[this.chapterIndex] && this.stageStoryEnabled) {
          // Story prologue is also non-battle: keep 'title' until combat begins in loadWave(0)
          const pack = this._prepareStageStorySlides();
          this.seenChapterIntros[this.chapterIndex] = true;
          if (pack.slides.length > 0) {
            this._openStorySequence(pack.banner, pack.slides);
          } else {
            this._closeHubAndResume();
          }
        } else {
          this._closeHubAndResume();
        }
      }, 640);
    }

    _startTitleFxLoop() {
      const canvas = this.dom.titleFxCanvas;
      if (!canvas) return;
      this._stopTitleFxLoop();
      const ctx = canvas.getContext('2d');
      const getHostSize = () => {
        const host = canvas.parentElement;
        return {
          w: (host && host.clientWidth) ? host.clientWidth : window.innerWidth,
          h: (host && host.clientHeight) ? host.clientHeight : window.innerHeight
        };
      };
      const resize = () => {
        const { w, h } = getHostSize();
        canvas.width = w;
        canvas.height = h;
      };
      resize();

      const palette = ['#fef08a', '#fbbf24', '#f97316', '#c084fc', '#38bdf8', '#4ade80', '#fb7185'];
      const particles = Array.from({ length: 76 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.1 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.35 - Math.random() * 1.15,
        alpha: 0.3 + Math.random() * 0.7,
        twinkle: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)]
      }));

      let boltTimer = 40;
      let activeBolt = null;
      let phase = 0;

      const makeBolt = (w, h) => {
        const pts = [];
        let x = w * (0.18 + Math.random() * 0.64);
        let y = h * (0.12 + Math.random() * 0.08);
        const endY = h * (0.36 + Math.random() * 0.14);
        pts.push({ x, y });
        while (y < endY) {
          x += (Math.random() - 0.5) * 34;
          y += 14 + Math.random() * 20;
          pts.push({ x, y });
        }
        return { pts, life: 12, maxLife: 12, color: Math.random() > 0.45 ? '#c4b5fd' : '#7dd3fc' };
      };

      const tick = () => {
        if (!this.titleScreenActive) return;
        const { w, h } = getHostSize();
        if (canvas.width !== w || canvas.height !== h) resize();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        phase += 0.05;

        // Live dragon mouth energy beam shimmer & sky lightning flash
        const beamPulse = 0.22 + 0.14 * Math.sin(phase * 1.8);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const beamGrad = ctx.createRadialGradient(w * 0.69, h * 0.27, 4, w * 0.84, h * 0.32, w * 0.36);
        beamGrad.addColorStop(0, `rgba(255, 190, 235, ${beamPulse})`);
        beamGrad.addColorStop(0.45, `rgba(244, 63, 94, ${beamPulse * 0.65})`);
        beamGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(w * 0.45, h * 0.14, w * 0.55, h * 0.32);

        boltTimer -= 1;
        if (boltTimer <= 0) {
          activeBolt = makeBolt(w, h);
          boltTimer = 75 + Math.floor(Math.random() * 110);
        }
        if (activeBolt && activeBolt.life > 0) {
          const alpha = (activeBolt.life / activeBolt.maxLife) * 0.85;
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = activeBolt.color;
          ctx.shadowColor = activeBolt.color;
          ctx.shadowBlur = 16;
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          activeBolt.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          ctx.stroke();
          ctx.lineWidth = 0.9;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
          activeBolt.life -= 1;
        }
        ctx.restore();

        for (const p of particles) {
          p.x += p.vx + Math.sin(p.twinkle * 0.6) * 0.25;
          p.y += p.vy;
          p.twinkle += 0.045;
          if (p.y < -16) {
            p.y = canvas.height + 12;
            p.x = Math.random() * canvas.width;
          }
          if (p.x < -16) p.x = canvas.width + 12;
          if (p.x > canvas.width + 16) p.x = -12;

          const glowA = p.alpha * (0.55 + 0.45 * Math.sin(p.twinkle));
          ctx.save();
          ctx.globalAlpha = glowA;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = p.r * 5;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        this.titleFxRafId = requestAnimationFrame(tick);
      };
      this.titleFxRafId = requestAnimationFrame(tick);
    }

    _stopTitleFxLoop() {
      if (this.titleFxRafId) {
        cancelAnimationFrame(this.titleFxRafId);
        this.titleFxRafId = null;
      }
      const c = this.dom && this.dom.titleFxCanvas;
      if (c) {
        c.width = 1;
        c.height = 1;
      }
    }

    _recycleHeavyHubGrids() {
      // Free decoded card thumbnail bitmaps in hidden Hub tabs before entering Battle (saves 40-100MB RAM on iOS!)
      if (this.dom && this.dom.dexCardGrid && this.dom.dexCardGrid.childElementCount > 0) {
        this.dom.dexCardGrid.innerHTML = '';
      }
      if (this.dom && this.dom.hubPartyGrid && this.dom.hubPartyGrid.childElementCount > 0) {
        this.dom.hubPartyGrid.innerHTML = '';
      }
      const f1 = document.getElementById('fusion-step1-grid');
      if (f1 && f1.childElementCount > 0) f1.innerHTML = '';
      const f2 = document.getElementById('fusion-mat-grid');
      if (f2 && f2.childElementCount > 0) f2.innerHTML = '';
      // Also shrink idle full-screen FX canvas backing buffers on mobile to avoid OOM Jetsam kills
      if (IS_MOBILE_SAFARI_GUARD) {
        ['cutin-particle-canvas', 'boss-transform-canvas', 'skill-vfx-canvas'].forEach((cid) => {
          const cv = document.getElementById(cid);
          if (cv && (cv.width > 1 || cv.height > 1)) {
            cv.width = 1;
            cv.height = 1;
          }
        });
      }
    }

    _spawnAmbientMotes() {
      if (!this.dom.ambientLayer) return;
      this.dom.ambientLayer.innerHTML = '';
      for (let i = 0; i < 24; i++) {
        const mote = document.createElement('span');
        mote.className = 'ambient-mote';
        mote.style.left = `${Math.random() * 100}%`;
        mote.style.top = `${Math.random() * 100}%`;
        const size = 2 + Math.random() * 4;
        mote.style.width = `${size}px`;
        mote.style.height = `${size}px`;
        mote.style.animationDuration = `${7 + Math.random() * 10}s`;
        mote.style.animationDelay = `${-Math.random() * 12}s`;
        this.dom.ambientLayer.appendChild(mote);
      }
    }

    _initBoard() {
      this.board = new NS.RunestoneBoard({
        boardEl: this.dom.boardEl,
        trailSvg: this.dom.trailSvg,
        hintSvg: this.dom.hintSvg,
        ghostOrbEl: this.dom.ghostOrb,
        cursorTimerEl: this.dom.cursorTimer,
        cursorRingCircle: this.dom.cursorRingCircle,
        cursorTimerText: this.dom.cursorTimerText,
        dragTimerBarEl: this.dom.dragTimerBar,
        dragTimerFillEl: this.dom.dragTimerFill,
        onTurnResolved: (summary) => this._handleBoardResolved(summary),
        onBurnStep: () => this._handleBurnDamage(),
        onBurnTileStep: () => this._handleBurnTileDamage(),
        onHellfireDeath: () => this._handleHellfireDeath(),
        onWeatheredStep: () => this._handleWeatheredDamage(),
        onWeatheredTouch: () => this._handleWeatheredTouch(),
        onFrostWeatheredExplode: (count) => this._handleFrostWeatheredExplode(count),
        onShockStep: () => this._handleShockPenalty(),
        onStickyStop: () => this._handleStickyStop(),
        onFrozenBlocked: () => this._handleFrozenBlocked(),
        onPetrifiedBlocked: () => this._handlePetrifiedBlocked(),
        onShiftTransform: (r, c, el) => this._handleShiftTransform(r, c, el),
        onComboStep: (comboNum, clusterType, isAoE, summary, isSkyfall) => {
          if (comboNum > this.maxComboRecord) {
            this.maxComboRecord = comboNum;
            this.dom.statMaxCombo.textContent = `${this.maxComboRecord} Combo`;
          }
          this._onLiveComboFeedback(comboNum, clusterType, summary, isSkyfall);
        },
        onPuzzleSolved: (puzzleName) => {
          NS.sound.puzzleBreak();
          this._spawnFloatingText(this.dom.boardEl, `🧩 拼圖破解!!【${puzzleName}】`, 'levelup');
          this.log(`🧩 精準填滿「${puzzleName}」拼圖結界！拼圖盾已擊破！`, 'gold');
        },
        onColumnAmeliorated: (colIdx) => {
          NS.sound.amelioration();
          const hero = this.heroes[colIdx];
          if (hero) {
            const cardEl = this.dom.partyRow.querySelector(`[data-slot-idx="${colIdx}"]`) ||
              this.dom.partyRow.querySelector(`[data-hero-id="${hero.id}"]`);
            if (cardEl) {
              cardEl.classList.add('ameliorated-card');
              setTimeout(() => cardEl.classList.remove('ameliorated-card'), 950);
            }
            this.log(`⚔ 【直排昇華】第 ${colIdx + 1} 行劍氣貫穿【${hero.shortName}】，本回合追打 +30% 並回復生命！`, 'gold');
          }
        },
        onFormationTriggered: (fmEntry, clusterType) => {
          this._handleFormationTriggered(fmEntry, clusterType);
        },
        onDragPreview: (preview) => {
          this._updateLiveDragTacticalPill(preview);
        },
        onFreeArrangeStateChange: (active, remainSec) => {
          this.dom.freeArrangeBar.classList.toggle('hidden', !active);
          if (active) {
            this.dom.freeArrangeTimer.textContent = `${remainSec.toFixed(1)}s`;
          }
        }
      });
    }

    _bindUiEvents() {
      // P1: Battle Speed (1x / 2x) & Fast Skill Cut-in toggle buttons
      const speedBtn = document.getElementById('btn-battle-speed');
      const syncSpeedBtn = () => {
        if (!speedBtn) return;
        const is2x = NS._battleSpeed === 2;
        speedBtn.textContent = is2x ? '2×' : '1×';
        speedBtn.classList.toggle('is-active-pill', is2x);
      };
      if (speedBtn) {
        syncSpeedBtn();
        speedBtn.addEventListener('click', () => {
          NS._battleSpeed = NS._battleSpeed === 2 ? 1 : 2;
          try { localStorage.setItem('aether_battle_speed', String(NS._battleSpeed)); } catch {}
          syncSpeedBtn();
          if (NS.sound) NS.sound.starClick();
          NS.showToast(NS._battleSpeed === 2 ? '⚡ 已切換至 2× 極速戰鬥模式（不縮短轉珠時間）' : '✦ 已切換回 1× 標準戰鬥節奏', 'gold', 1900);
        });
      }
      const fastSkBtn = document.getElementById('btn-fast-skill');
      const syncFastSkBtn = () => {
        if (!fastSkBtn) return;
        fastSkBtn.classList.toggle('is-active-pill', !!NS._fastSkillMode);
      };
      if (fastSkBtn) {
        syncFastSkBtn();
        fastSkBtn.addEventListener('click', () => {
          NS._fastSkillMode = !NS._fastSkillMode;
          try { localStorage.setItem('aether_fast_skill', NS._fastSkillMode ? '1' : '0'); } catch {}
          syncFastSkBtn();
          if (NS.sound) NS.sound.starClick();
          NS.showToast(NS._fastSkillMode ? '⚡ 已開啟「大招快顯模式」，連發技能零等待！' : '✦ 已恢復完整大招立繪演出', 'info', 1900);
        });
      }

      // Unlock Web Audio BGM & SFX reliably on first valid gesture (keeps trying if iOS rejects!)
      const unlockSfx = () => {
        if (NS.sound) NS.sound.init();
        if (NS.bgm && NS.bgm.enabled && NS.bgm.started) NS.bgm.unlockAndStart();
      };
      ['pointerdown', 'touchstart', 'touchend', 'click'].forEach((ev) => {
        window.addEventListener(ev, unlockSfx, { capture: true, passive: true, once: true });
      });

      if (NS.bgm) {
        NS.bgm.onTrackChange = (title, isBoss) => {
          if (this.dom.bgmNowPlaying) {
            const cleanTitle = String(title || '').replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D\s]+/u, '').trim() || String(title || '');
            this.dom.bgmNowPlaying.textContent = cleanTitle;
            this.dom.bgmNowPlaying.dataset.trackKey = NS.bgm.currentTrackKey || '';
            this.dom.bgmNowPlaying.classList.toggle('is-boss-bgm', !!isBoss);
          }
        };
        NS.bgm.onTensionChange = (active, rate) => {
          if (this.dom.bgmNowPlaying) {
            this.dom.bgmNowPlaying.classList.toggle('is-tension-active', !!active);
            this.dom.bgmNowPlaying.dataset.tensionRate = (rate || 1.0).toFixed(2);
          }
        };
      }

      const syncAudioSlidersUi = () => {
        if (NS.bgm && this.dom.sliderBgmVol) {
          const pct = Math.round((typeof NS.bgm.getVolume === 'function' ? NS.bgm.getVolume() : 0.75) * 100);
          this.dom.sliderBgmVol.value = String(pct);
          this.dom.sliderBgmVol.style.setProperty('--vol-pct', `${pct}%`);
          if (this.dom.valBgmVol) this.dom.valBgmVol.textContent = `${pct}%`;
          const bgmFill = document.getElementById('sv3-bgm-fill');
          const bgmKnob = document.getElementById('sv3-bgm-knob');
          const bgmVisPct = (!NS.bgm.enabled) ? 0 : pct;
          if (bgmFill) bgmFill.style.width = `${bgmVisPct}%`;
          if (bgmKnob) bgmKnob.style.left = `${bgmVisPct}%`;
          const row = this.dom.sliderBgmVol.closest('.bsp-vol-row');
          if (row) row.classList.toggle('is-muted', !NS.bgm.enabled || pct === 0);
        }
        if (NS.sound && this.dom.sliderSfxVol) {
          const pct = Math.round((typeof NS.sound.getVolume === 'function' ? NS.sound.getVolume() : 0.85) * 100);
          this.dom.sliderSfxVol.value = String(pct);
          this.dom.sliderSfxVol.style.setProperty('--vol-pct', `${pct}%`);
          if (this.dom.valSfxVol) this.dom.valSfxVol.textContent = `${pct}%`;
          const sfxFill = document.getElementById('sv3-sfx-fill');
          const sfxKnob = document.getElementById('sv3-sfx-knob');
          const sfxVisPct = (!!NS.sound.muted) ? 0 : pct;
          if (sfxFill) sfxFill.style.width = `${sfxVisPct}%`;
          if (sfxKnob) sfxKnob.style.left = `${sfxVisPct}%`;
          const row = this.dom.sliderSfxVol.closest('.bsp-vol-row');
          if (row) row.classList.toggle('is-muted', !!NS.sound.muted || pct === 0);
        }
      };
      this._syncAudioSlidersUi = syncAudioSlidersUi;
      syncAudioSlidersUi();

      if (this.dom.btnBgm) {
        this.dom.btnBgm.addEventListener('click', () => {
          if (!NS.bgm) return;
          const on = NS.bgm.toggle();
          this._setAudioBtnVisual(this.dom.btnBgm, on ? 'bgm_on' : 'audio_off', on ? '音樂：開' : '音樂：關', 15);
          this._syncTitleBgmBtn();
          syncAudioSlidersUi();
        });
      }

      if (this.dom.sliderBgmVol) {
        this.dom.sliderBgmVol.addEventListener('input', (e) => {
          if (!NS.bgm) return;
          const pct = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
          NS.bgm.unlockAndStart();
          if (typeof NS.bgm.setVolume === 'function') {
            NS.bgm.setVolume(pct / 100);
          }
          this._setAudioBtnVisual(
            this.dom.btnBgm,
            NS.bgm.enabled && pct > 0 ? 'bgm_on' : 'audio_off',
            NS.bgm.enabled && pct > 0 ? '音樂：開' : '音樂：關',
            15
          );
          this._syncTitleBgmBtn();
          syncAudioSlidersUi();
        });
      }

      this.dom.btnHint.addEventListener('click', () => {
        if (this.dom.battleSettingsPopover) this.dom.battleSettingsPopover.classList.add('hidden');
        if (this.dom.battleSettingsBackdrop) this.dom.battleSettingsBackdrop.classList.add('hidden');
        if (this.dom.btnBattleSettings) this.dom.btnBattleSettings.setAttribute('aria-expanded', 'false');
        if (!this.board.inputEnabled || this.busy) return;
        const ok = this.board.showStarlightHint();
        if (ok) {
          this.log('✨ 星光指引已標示推薦的滑鼠拖曳路線！', 'gold');
        } else {
          this.log('盤面暫無短步三消提示，建議使用轉色或引爆技能！', 'muted');
        }
      });

      this.dom.btnMute.addEventListener('click', () => {
        const muted = NS.sound.toggleMute();
        this._setAudioBtnVisual(this.dom.btnMute, muted ? 'audio_off' : 'sfx_on', muted ? '音效：關' : '音效：開', 15);
        syncAudioSlidersUi();
      });

      if (this.dom.sliderSfxVol) {
        this.dom.sliderSfxVol.addEventListener('input', (e) => {
          if (!NS.sound) return;
          const pct = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
          NS.sound.init();
          if (typeof NS.sound.setVolume === 'function') {
            NS.sound.setVolume(pct / 100);
          }
          const isMuted = NS.sound.muted || pct === 0;
          this._setAudioBtnVisual(this.dom.btnMute, isMuted ? 'audio_off' : 'sfx_on', isMuted ? '音效：關' : '音效：開', 15);
          syncAudioSlidersUi();
        });
        this.dom.sliderSfxVol.addEventListener('change', (e) => {
          const pct = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
          if (pct > 0 && NS.sound && !NS.sound.muted) {
            NS.sound.starClick();
          }
        });
      }

      // Collapsible Radiant Settings Glow Icon & Popover Menu
      const toggleSettingsMenu = (forceOpen) => {
        const pop = this.dom.battleSettingsPopover;
        const bd = this.dom.battleSettingsBackdrop;
        const btn = this.dom.btnBattleSettings;
        if (!pop) return;
        const open = typeof forceOpen === 'boolean' ? forceOpen : pop.classList.contains('hidden');
        pop.classList.toggle('hidden', !open);
        if (bd) bd.classList.toggle('hidden', !open);
        if (btn) {
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          btn.classList.toggle('is-open', open);
        }
        if (open) syncAudioSlidersUi();
      };
      this._closeSettingsMenu = () => toggleSettingsMenu(false);

      const intelBtn = document.getElementById('btn-stage-intel');
      if (intelBtn) {
        intelBtn.addEventListener('click', () => {
          toggleSettingsMenu(false);
          if (typeof NS.openStageIntelModal === 'function') NS.openStageIntelModal(this);
        });
      }
      if (this.dom.btnBattleSettings) {
        this.dom.btnBattleSettings.addEventListener('click', (e) => {
          e.stopPropagation();
          NS.sound.starClick();
          toggleSettingsMenu();
        });
      }
      if (this.dom.btnHubSettings) {
        this.dom.btnHubSettings.addEventListener('click', (e) => {
          e.stopPropagation();
          NS.sound.starClick();
          toggleSettingsMenu();
        });
      }
      if (this.dom.btnSubSettings) {
        this.dom.btnSubSettings.addEventListener('click', (e) => {
          e.stopPropagation();
          NS.sound.starClick();
          toggleSettingsMenu();
        });
      }
      if (this.dom.btnHubBackToMap) {
        this.dom.btnHubBackToMap.addEventListener('click', () => {
          NS.sound.starClick();
          this.hubTab = 'map';
          this.mapSubView = 'overview';
          this._renderHubModal();
        });
      }

      // Split-Screen Right Tactical Chronicle Drawer (DEFAULT COLLAPSED -> Centered Spacious Battle Stage!)
      const SIDE_COLLAPSE_KEY = 'aether_spire_side_collapsed_v2';
      const applySideDrawerState = (collapsed) => {
        const frame = this.dom.stageFrame;
        const btn = this.dom.btnToggleSideDrawer;
        if (frame) frame.classList.toggle('is-side-collapsed', !!collapsed);
        if (btn) {
          btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
          btn.classList.toggle('is-collapsed', !!collapsed);
          btn.classList.toggle('is-active-drawer', !collapsed);
          const scrollIco = (NS.UiIcons && NS.UiIcons.svg) ? NS.UiIcons.svg('scroll_log', 14) : '';
          btn.innerHTML = collapsed ? `${scrollIco}開啟戰術側邊欄（詳情／陣型／戰報）` : `${scrollIco}收起戰術側邊欄`;
          btn.title = collapsed
            ? '展開右側戰術資訊與即時戰報抽屜'
            : '收起右側戰報抽屜，恢復置中寬闊戰場';
        }
        try { localStorage.setItem(SIDE_COLLAPSE_KEY, collapsed ? '1' : '0'); } catch (_) {}
      };
      const toggleSideDrawer = () => {
        const currentlyCollapsed = this.dom.stageFrame && this.dom.stageFrame.classList.contains('is-side-collapsed');
        NS.sound.starClick();
        applySideDrawerState(!currentlyCollapsed);
        if (currentlyCollapsed) toggleSettingsMenu(false);
      };
      if (this.dom.btnToggleSideDrawer) {
        this.dom.btnToggleSideDrawer.addEventListener('click', toggleSideDrawer);
      }
      if (this.dom.btnSideCollapseBar) {
        this.dom.btnSideCollapseBar.addEventListener('click', toggleSideDrawer);
      }
      // Default to clean centered battlefield unless user explicitly opened the drawer
      try {
        const savedPref = localStorage.getItem(SIDE_COLLAPSE_KEY);
        applySideDrawerState(savedPref === '0' ? false : true);
      } catch (_) {
        applySideDrawerState(true);
      }

      // Individual fold/unfold toggle for each of the 3 right-wing panels
      document.querySelectorAll('.side-collapsible-panel .side-panel-head').forEach((headEl) => {
        headEl.addEventListener('click', () => {
          const panel = headEl.closest('.side-collapsible-panel');
          if (!panel) return;
          NS.sound.starClick();
          const collapsed = panel.classList.toggle('is-panel-collapsed');
          const togBtn = headEl.querySelector('.side-panel-toggle');
          if (togBtn) {
            togBtn.textContent = collapsed ? '▸' : '▾';
            togBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
          }
        });
      });
      if (this.dom.btnOpenSaveSlots) {
        this.dom.btnOpenSaveSlots.addEventListener('click', () => {
          toggleSettingsMenu(false);
          this.openSaveSlotModal('manage', 'adventure');
        });
      }
      if (this.dom.btnSaveSlotClose) {
        this.dom.btnSaveSlotClose.addEventListener('click', () => {
          NS.sound.starClick();
          this._closeSaveSlotModal();
        });
      }
      if (this.dom.saveSlotModal) {
        this.dom.saveSlotModal.addEventListener('click', (e) => {
          if (e.target === this.dom.saveSlotModal) this._closeSaveSlotModal();
        });
      }

      if (this.dom.btnSettingsClose) {
        this.dom.btnSettingsClose.addEventListener('click', () => {
          NS.sound.starClick();
          toggleSettingsMenu(false);
        });
      }
      if (this.dom.battleSettingsBackdrop) {
        this.dom.battleSettingsBackdrop.addEventListener('click', () => toggleSettingsMenu(false));
      }
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.dom.battleSettingsPopover && !this.dom.battleSettingsPopover.classList.contains('hidden')) {
          toggleSettingsMenu(false);
        }
      });

      this.dom.btnRestart.addEventListener('click', () => {
        toggleSettingsMenu(false);
        if (this.towerRun) {
          this.startEndlessTower();
        } else if (this.specialStageId) {
          this.startSpecialStage(this.specialStageId);
        } else {
          this.startStage(this.chapterIndex, this.stageIndex, false);
        }
      });

      if (this.dom.btnBspTower) {
        this.dom.btnBspTower.addEventListener('click', () => {
          toggleSettingsMenu(false);
          NS.sound.starClick();
          this.startEndlessTower();
        });
      }

      this.dom.btnChapters.addEventListener('click', () => {
        toggleSettingsMenu(false);
        this.openHubModal('map');
      });

      if (this.dom.btnPartyQuick) {
        this.dom.btnPartyQuick.addEventListener('click', () => {
          toggleSettingsMenu(false);
          this.openHubModal('party');
        });
      }

      if (this.dom.btnCardDex) {
        this.dom.btnCardDex.addEventListener('click', () => {
          toggleSettingsMenu(false);
          this.openHubModal('dex');
        });
      }

      this.dom.btnBackpack.addEventListener('click', () => {
        toggleSettingsMenu(false);
        this.openHubModal('bag');
      });

      if (this.dom.btnOpenGacha) {
        this.dom.btnOpenGacha.addEventListener('click', () => {
          toggleSettingsMenu(false);
          this.openHubModal('gacha');
        });
      }

      this.dom.hubTabMap.addEventListener('click', () => {
        NS.sound.starClick();
        this.hubTab = 'map';
        this.mapSubView = 'overview';
        this._renderHubModal();
      });

      if (this.dom.hubTabGacha) {
        this.dom.hubTabGacha.addEventListener('click', () => {
          NS.sound.starClick();
          this.hubTab = 'gacha';
          this._renderHubModal();
        });
      }

      this.dom.hubTabBag.addEventListener('click', () => {
        NS.sound.starClick();
        this.hubTab = 'bag';
        this.fusionStep = 1;
        this.fusionSelected = {};
        this._renderHubModal();
      });

      this.dom.hubTabParty.addEventListener('click', () => {
        NS.sound.starClick();
        this.hubTab = 'party';
        this._renderHubModal();
      });

      if (this.dom.hubTabDex) {
        this.dom.hubTabDex.addEventListener('click', () => {
          NS.sound.starClick();
          this.hubTab = 'dex';
          this._renderHubModal();
        });
      }

      if (this.dom.dexOwnerFilters) {
        this.dom.dexOwnerFilters.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-owner]');
          if (!btn) return;
          NS.sound.starClick();
          this.dexOwnerFilter = btn.dataset.owner;
          this.dom.dexOwnerFilters.querySelectorAll('.dex-pill').forEach((b) => b.classList.toggle('active', b === btn));
          this._renderCardDexView();
        });
      }

      if (this.dom.dexElFilters) {
        this.dom.dexElFilters.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-el]');
          if (!btn) return;
          NS.sound.starClick();
          this.dexElFilter = btn.dataset.el;
          this.dom.dexElFilters.querySelectorAll('.dex-pill').forEach((b) => b.classList.toggle('active', b === btn));
          this._renderCardDexView();
        });
      }

      // Enlarged Card Lightbox Controls (Prev / Next / Lock / Close / Keyboard)
      if (this.dom.btnZoomClose) {
        this.dom.btnZoomClose.addEventListener('click', () => this._closeCardZoomModal());
      }
      if (this.dom.cardZoomModal) {
        this.dom.cardZoomModal.addEventListener('click', (e) => {
          if (e.target === this.dom.cardZoomModal) this._closeCardZoomModal();
        });
      }
      if (this.dom.btnZoomPrev) {
        this.dom.btnZoomPrev.addEventListener('click', () => this._stepCardZoom(-1));
      }
      if (this.dom.btnZoomNext) {
        this.dom.btnZoomNext.addEventListener('click', () => this._stepCardZoom(1));
      }
      if (this.dom.zoomCardFrame) {
        this.dom.zoomCardFrame.addEventListener('click', () => {
          this._openCardArtFullscreen();
        });
        this.dom.zoomCardFrame.addEventListener('mousemove', (e) => {
          const rect = this.dom.zoomCardFrame.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          this.dom.zoomCardFrame.style.setProperty('--tilt-y', `${(nx * 9).toFixed(2)}deg`);
          this.dom.zoomCardFrame.style.setProperty('--tilt-x', `${(-ny * 7).toFixed(2)}deg`);
        });
        this.dom.zoomCardFrame.addEventListener('mouseleave', () => {
          this.dom.zoomCardFrame.style.setProperty('--tilt-y', '0deg');
          this.dom.zoomCardFrame.style.setProperty('--tilt-x', '0deg');
        });
      }
      if (this.dom.cardArtFullscreen) {
        this.dom.cardArtFullscreen.addEventListener('click', () => {
          this._closeCardArtFullscreen();
        });
      }
      if (this.dom.btnZoomLock) {
        this.dom.btnZoomLock.addEventListener('click', () => {
          const card = this.zoomCardList[this.zoomCardIdx];
          if (!card) return;
          this._toggleCardLock(card.id, card.name);
          this._renderCardZoomModal();
          if (this.hubTab === 'dex') this._renderCardDexView();
          if (this.hubTab === 'party') this._renderHubPartyView();
          if (this.hubTab === 'bag') this._renderFusionView();
        });
      }
      window.addEventListener('keydown', (e) => {
        if (this.dom.cardArtFullscreen && !this.dom.cardArtFullscreen.classList.contains('hidden')) {
          if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this._closeCardArtFullscreen();
          }
          return;
        }
        if (!this.dom.cardZoomModal || this.dom.cardZoomModal.classList.contains('hidden')) return;
        if (e.key === 'Escape') this._closeCardZoomModal();
        else if (e.key === 'ArrowLeft') this._stepCardZoom(-1);
        else if (e.key === 'ArrowRight') this._stepCardZoom(1);
      });

      if (this.dom.btnSpecialSoul) {
        this.dom.btnSpecialSoul.addEventListener('click', () => {
          NS.sound.starClick();
          this.dom.chapterModal.classList.add('hidden');
          this.startSpecialStage('special_soul_ruins');
        });
      }

      if (this.dom.btnSpecialHell) {
        this.dom.btnSpecialHell.addEventListener('click', () => {
          NS.sound.starClick();
          this.dom.chapterModal.classList.add('hidden');
          this.startSpecialStage('special_hell_nidhogg');
        });
      }

      if (this.dom.btnSpecialTower) {
        this.dom.btnSpecialTower.addEventListener('click', () => {
          NS.sound.starClick();
          this.dom.chapterModal.classList.add('hidden');
          this.startEndlessTower();
        });
      }

      if (this.dom.btnTowerSkipRelic) {
        this.dom.btnTowerSkipRelic.addEventListener('click', () => {
          this._skipTowerRelicAndAdvance();
        });
      }

      if (this.dom.btnTowerRetreat) {
        this.dom.btnTowerRetreat.addEventListener('click', () => {
          this._retreatFromTowerToMap();
        });
      }

      // Gacha Controls: Two-Step Selection (Select Single/Multi -> Crystal Morphs Violet/Gold -> Click Crystal to Summon!)
      this.gachaSelectedMode = 1;
      if (this.dom.btnGachaSingle) {
        this.dom.btnGachaSingle.addEventListener('click', () => this._setGachaCrystalMode(1));
      }
      if (this.dom.btnGachaMulti) {
        this.dom.btnGachaMulti.addEventListener('click', () => this._setGachaCrystalMode(5));
      }
      if (this.dom.gachaSwordStage && this.threeGachaAltar) {
        this.dom.gachaSwordStage.addEventListener('pointermove', (e) => {
          const r = this.dom.gachaSwordStage.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            this.threeGachaAltar.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
          }
        });
      }

      if (this.dom.gachaSwordHandle) {
        this.dom.gachaSwordHandle.addEventListener('click', () => {
          if (this.gachaBusy) return;
          const count = this.gachaSelectedMode === 5 ? 5 : 1;
          this._executeGachaPull(count);
        });
      }

      this._renderStarSealPicker();

      this.dom.btnBackWorldMap.addEventListener('click', () => {
        NS.sound.starClick();
        this.mapSubView = 'overview';
        this._renderHubModal();
      });

      if (this.dom.btnRealmLower) {
        this.dom.btnRealmLower.addEventListener('click', () => {
          NS.sound.starClick();
          this.worldMapRealm = 0;
          this._renderWorldMapNodes();
        });
      }
      if (this.dom.btnRealmUpper) {
        this.dom.btnRealmUpper.addEventListener('click', () => {
          NS.sound.starClick();
          this.worldMapRealm = 1;
          this._renderWorldMapNodes();
        });
      }

      this._initCelestialHubSystems();

      this.dom.btnTeamDefault.addEventListener('click', () => {
        NS.sound.starClick();
        this.teamIds = (NS.DEFAULT_TEAM_IDS || NS.HEROES.map((h) => h.id)).slice();
        this._applyTeamChange();
        this._renderHubPartyView();
      });

      if (this.dom.btnOpenTrainingLab && typeof NS.openTrainingLabModal === 'function') {
        this.dom.btnOpenTrainingLab.addEventListener('click', () => {
          NS.openTrainingLabModal(this);
        });
      }
      if (this.dom.tbModeCards) {
        this.dom.tbModeCards.addEventListener('click', () => {
          if (this.tbSubMode === 'cards') return;
          NS.sound.starClick();
          this.tbSubMode = 'cards';
          this._renderHubPartyView();
        });
      }
      if (this.dom.tbModeCrafts) {
        this.dom.tbModeCrafts.addEventListener('click', () => {
          if (this.tbSubMode === 'crafts') return;
          NS.sound.starClick();
          this.tbSubMode = 'crafts';
          this._renderHubPartyView();
        });
      }
      if (this.dom.tbSkillSearch && typeof NS.renderSkillSearchBar === 'function') {
        NS.renderSkillSearchBar(this.dom.tbSkillSearch, this.tbFilter.q, (val) => {
          this.tbFilter.q = val;
          this._renderHubPartyView();
        });
      }
      if (this.dom.dexSkillSearch && typeof NS.renderSkillSearchBar === 'function') {
        NS.renderSkillSearchBar(this.dom.dexSkillSearch, this.dexQuery, (val) => {
          this.dexQuery = val;
          this._renderCardDexView();
        });
      }

      if (this.dom.fusionStepPill1) {
        this.dom.fusionStepPill1.addEventListener('click', () => {
          NS.sound.starClick();
          this.fusionStep = 1;
          this.fusionSelected = {};
          this._renderFusionView();
        });
      }
      if (this.dom.fusionStepPill2) {
        this.dom.fusionStepPill2.addEventListener('click', () => {
          if (!this.fusionHeroId) return;
          NS.sound.starClick();
          this.fusionStep = 2;
          this._renderFusionView();
        });
      }
      if (this.dom.btnFusionChangeMain) {
        this.dom.btnFusionChangeMain.addEventListener('click', () => {
          NS.sound.starClick();
          this.fusionStep = 1;
          this.fusionSelected = {};
          this._renderFusionView();
        });
      }
      if (this.dom.btnFcSkip) {
        this.dom.btnFcSkip.addEventListener('click', () => this._skipFusionCinematic());
      }
      if (this.dom.btnFcConfirm) {
        this.dom.btnFcConfirm.addEventListener('click', () => this._closeFusionCinematic());
      }
      if (this.dom.btnBtSkip) {
        this.dom.btnBtSkip.addEventListener('click', () => {
          if (typeof this._bossTransformSkip === 'function') {
            this._bossTransformSkip();
          }
        });
      }

      this.dom.btnFusionAuto.addEventListener('click', () => this._autoSelectMatchingCards());
      this.dom.btnFusionClear.addEventListener('click', () => {
        this.fusionSelected = {};
        this._renderFusionView();
      });
      this.dom.btnFusionExec.addEventListener('click', () => this._executeFusion());

      // Bind Filter & Multi-Sort Toolbars for Team Builder + Fusion Step 1 & Step 2
      this._bindCardFilterToolbar({
        state: this.tbFilter,
        elGroup: this.dom.tbElFilters,
        rarityGroup: this.dom.tbRarityFilters,
        sortSelect: this.dom.tbSortSelect,
        dirBtn: this.dom.tbSortDir,
        onChange: () => this._renderHubPartyView()
      });
      this._bindCardFilterToolbar({
        state: this.fusionS1Filter,
        elGroup: this.dom.fusionS1ElFilters,
        rarityGroup: this.dom.fusionS1RarityFilters,
        sortSelect: this.dom.fusionS1Sort,
        dirBtn: this.dom.fusionS1Dir,
        onChange: () => this._renderFusionView()
      });
      this._bindCardFilterToolbar({
        state: this.fusionS2Filter,
        elGroup: this.dom.fusionS2ElFilters,
        rarityGroup: this.dom.fusionS2RarityFilters,
        sortSelect: this.dom.fusionS2Sort,
        dirBtn: this.dom.fusionS2Dir,
        onChange: () => this._renderFusionView()
      });

      this.dom.btnChapterClose.addEventListener('click', () => {
        this._closeHubAndResume();
      });

      if (this.dom.btnResetLevels) {
        this.dom.btnResetLevels.addEventListener('click', () => {
          if (window.confirm('確定要將所有角色等級、技能等級與背包魔物卡片全部重置嗎？')) {
            toggleSettingsMenu(false);
            this.dom.chapterModal.classList.add('hidden');
            this._resetHeroLevels();
          }
        });
      }

      if (this.dom.btnExitGame) {
        this.dom.btnExitGame.addEventListener('click', () => {
          // Auto-save active slot so no progress is ever lost
          try {
            if (typeof this.activeSaveSlot === 'number' && this._writeSaveSlot) {
              this._writeSaveSlot(this.activeSaveSlot);
            }
          } catch (_) {}
          if (NS.sound && NS.sound.starClick) NS.sound.starClick();
          if (NS.bgm && typeof NS.bgm.stop === 'function') NS.bgm.stop();
          toggleSettingsMenu(false);

          // Show graceful exit curtain immediately (0ms) so every browser / iOS Safari gives instant feedback
          let curtain = document.getElementById('exit-game-curtain');
          if (!curtain || !curtain.querySelector('.egc-card')) {
            if (!curtain) {
              curtain = document.createElement('div');
              curtain.id = 'exit-game-curtain';
              document.body.appendChild(curtain);
            }
            curtain.className = 'exit-game-curtain';
            curtain.setAttribute('role', 'dialog');
            curtain.setAttribute('aria-modal', 'true');
            curtain.innerHTML = `
              <div class="egc-card">
                <img class="egc-ico" src="assets/settings_ui/set_ico_exit.png?v=20261227_163" alt="結束遊戲" draggable="false" loading="lazy" decoding="async" />
                <h2>已安全結束《星穹聖塔》</h2>
                <p>您的冒險進度已自動儲存。<br />因手機瀏覽器安全限制，若此分頁未自動關閉，請直接向上滑動或點擊分頁列「✕」關閉即可。</p>
                <button id="btn-exit-resume" type="button" class="gothic-btn gold-btn egc-resume-btn">返回遊戲</button>
              </div>`;
            const rbtn = curtain.querySelector('#btn-exit-resume');
            if (rbtn) {
              rbtn.addEventListener('click', () => {
                curtain.classList.add('hidden');
                if (NS.sound && NS.sound.starClick) NS.sound.starClick();
                if (this._syncHubBgm) this._syncHubBgm();
              });
            }
          }
          curtain.classList.remove('hidden');

          // Only invoke window.close() when browser allows closing (script-opened popup or standalone app mode)
          // Avoids embedded webviews resetting/reloading manually opened tabs!
          const canClose = Boolean(
            (window.opener && !window.opener.closed) ||
            (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
          );
          if (canClose) {
            setTimeout(() => {
              try { window.close(); } catch (_) {}
            }, 80);
          }
        });
      }
      if (this.dom.btnExitResume) {
        this.dom.btnExitResume.addEventListener('click', () => {
          if (this.dom.exitGameCurtain) this.dom.exitGameCurtain.classList.add('hidden');
          if (NS.sound && NS.sound.starClick) NS.sound.starClick();
          if (this._syncHubBgm) this._syncHubBgm();
        });
      }

      this.dom.chkInstantCast.addEventListener('change', (e) => {
        this.instantCast = e.target.checked;
      });

      this.dom.btnFinishFreeArrange.addEventListener('click', () => {
        this.board.finishFreeArrangeNow();
      });

      // Stage Interlude Story Toggle in Settings Popover (v3 exact reference semantics: 開啟 = skip stories!)
      const syncStoryToggleBtn = () => {
        if (!this.dom.btnToggleStory) return;
        const isSkipOn = !this.stageStoryEnabled;
        if (this.dom.btnToggleStory.classList.contains('is-settings-v3-toggle')) {
          this.dom.btnToggleStory.classList.toggle('is-on', isSkipOn);
          this.dom.btnToggleStory.classList.toggle('is-off', !isSkipOn);
          const valEl = document.getElementById('val-story-skip');
          if (valEl) valEl.textContent = isSkipOn ? '開啟' : '關閉';
          return;
        }
        this.dom.btnToggleStory.classList.toggle('is-off', !this.stageStoryEnabled);
        const storyIco = NS.UiIcons ? NS.UiIcons.svg('story', 15) : '';
        this.dom.btnToggleStory.innerHTML = `${storyIco}關卡過場劇情：<b>${this.stageStoryEnabled ? '開' : '關'}</b>`;
      };
      syncStoryToggleBtn();
      if (this.dom.btnToggleStory) {
        this.dom.btnToggleStory.addEventListener('click', () => {
          this.stageStoryEnabled = !this.stageStoryEnabled;
          try { localStorage.setItem('aether_spire_stage_story', this.stageStoryEnabled ? '1' : '0'); } catch (_) {}
          NS.sound.starClick();
          syncStoryToggleBtn();
        });
      }

      // Story controls (button + click-anywhere dialogue box + Enter/Space/ArrowLeft shortcut)
      if (this.dom.btnStoryPrev) {
        this.dom.btnStoryPrev.addEventListener('click', () => {
          this._prevStory();
        });
      }
      this.dom.btnStoryNext.addEventListener('click', () => {
        this._advanceStory();
      });
      if (this.dom.storyBodyBox) {
        this.dom.storyBodyBox.addEventListener('click', (e) => {
          if (e.target && e.target.closest && e.target.closest('#btn-story-skip, #btn-story-prev, #btn-story-next')) return;
          this._advanceStory();
        });
      }
      const vnUpper = document.getElementById('story-stage-upper');
      if (vnUpper) {
        vnUpper.addEventListener('click', () => this._advanceStory());
      }
      window.addEventListener('keydown', (e) => {
        if (this.battleState !== 'story' || !this.dom.storyModal || this.dom.storyModal.classList.contains('hidden')) return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
          e.preventDefault();
          this._advanceStory();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this._prevStory();
        } else if (e.key === 'Escape') {
          this._closeStoryModal();
        }
      });

      this.dom.btnStorySkip.addEventListener('click', () => {
        NS.sound.init();
        this._closeStoryModal();
      });

      // Skill modal controls
      this.dom.btnSkillCancel.addEventListener('click', () => {
        this.pendingSkillHeroId = null;
        this.dom.skillModal.classList.add('hidden');
      });

      // Resonance button
      this.dom.btnResonance.addEventListener('click', () => {
        if (this.busy || !this.board.inputEnabled || this.resonanceCharge < 100) return;
        this.startResonanceMinigame();
      });

      // Result controls (Always return to World Map — never auto-chain next stage!)
      this.dom.btnResultReplay.addEventListener('click', () => {
        this._cancelResultAutoReturn();
        this._stopVictoryVfx();
        this.dom.resultModal.classList.add('hidden');
        if (this.towerRun) {
          this.startEndlessTower();
        } else if (this.specialStageId) {
          this.startSpecialStage(this.specialStageId);
        } else {
          this.startStage(this.chapterIndex, this.stageIndex, false);
        }
      });

      this.dom.btnResultNext.addEventListener('click', () => {
        this._cancelResultAutoReturn();
        this._stopVictoryVfx();
        if (this.dom.resultModal) {
          this.dom.resultModal.classList.add('hidden');
          this.dom.resultModal.classList.remove('is-boss-victory');
        }
        if (this.dom.resultModalCard) {
          this.dom.resultModalCard.classList.remove('is-boss-victory');
        }
        const nextTarget = this._getNextStageTarget();
        if (nextTarget) {
          NS.sound.starClick();
          this.startStage(nextTarget.chapterIdx, nextTarget.stageIdx, true);
        } else {
          this._returnToWorldMapAfterStage();
        }
      });

      this.dom.btnResultChapters.addEventListener('click', () => {
        this._returnToWorldMapAfterStage();
      });

      this.dom.btnResultBackpack.addEventListener('click', () => {
        this._cancelResultAutoReturn();
        this._stopVictoryVfx();
        this.dom.resultModal.classList.add('hidden');
        this.openHubModal('bag');
      });

      if (this.dom.btnResultPauseAuto) {
        this.dom.btnResultPauseAuto.addEventListener('click', () => {
          this._toggleResultAutoReturnPause();
        });
      }
    }

    _syncHubBattleBtnLabel() {
      if (!this.dom.btnChapterCloseLabel) return;
      const allDead = !this.enemies || this.enemies.length === 0 || this.enemies.every((e) => !e.alive);
      if (this.battleState === 'victory' || allDead) {
        this.dom.btnChapterCloseLabel.textContent = '返回世界地圖';
      } else if (this.battleState === 'defeat' || this.hp <= 0) {
        this.dom.btnChapterCloseLabel.textContent = '重新挑戰';
      } else {
        this.dom.btnChapterCloseLabel.textContent = '返回戰鬥';
      }
    }

    _closeHubAndResume() {
      NS.sound.starClick();
      this._cancelResultAutoReturn();
      this._stopVictoryVfx();
      this.dom.resultModal.classList.add('hidden');
      this.dom.skillModal.classList.add('hidden');
      this.dom.resonanceModal.classList.add('hidden');
      if (this.dom.bossWarningOverlay) this.dom.bossWarningOverlay.classList.add('hidden');

      const allDead = !this.enemies || this.enemies.length === 0 || this.enemies.every((e) => !e.alive);
      if (this.battleState === 'victory' || allDead) {
        // Never auto-advance to the next stage! Keep player on the World Map to pick their next destination.
        this.hubTab = 'map';
        this.mapSubView = 'overview';
        this.dom.chapterModal.classList.remove('hidden');
        this._renderHubModal();
        this.log('🗺 已回到世界地圖！請從地圖點選您想挑戰的下一個關卡。', 'gold');
        return;
      }

      this.dom.chapterModal.classList.add('hidden');

      if (this.battleState === 'defeat' || this.hp <= 0) {
        if (this.towerRun) {
          this.startEndlessTower();
        } else if (this.specialStageId) {
          this.startSpecialStage(this.specialStageId);
        } else {
          this.startStage(this.chapterIndex, this.stageIndex, false);
        }
        return;
      }

      if (this.battleState === 'story') {
        this._closeStoryModal();
        return;
      }

      // Mid-battle safe unlock: guarantee the player can IMMEDIATELY drag orbs & cast skills!
      this.dom.storyModal.classList.add('hidden');
      this.dom.waveBanner.classList.add('hidden');
      if (this.board) {
        this.board.cancelDrag();
        this.board.inputEnabled = true;
      }
      this.busy = false;
      this.battleState = 'player_turn';
      this._renderParty();
      this._updateHpBar();
      // Restore battle soundtrack upon leaving non-battle hub back into combat
      this._restoreBattleBgm();
    }

    _getStageBattleBgm(forceBossWave = null) {
      const isBossNow = forceBossWave !== null
        ? !!forceBossWave
        : !!(this.enemies && this.enemies.some((e) => e.alive && (e.isBoss || e.isHellBoss)));
      if (this.specialStageId && NS.SeriesEngine && typeof NS.SeriesEngine.resolveBgm === 'function') {
        const sBgm = NS.SeriesEngine.resolveBgm(this.specialStageId, isBossNow);
        if (sBgm) return sBgm;
      }
      if (NS.bgm && typeof NS.bgm.resolveStageTrack === 'function') {
        return NS.bgm.resolveStageTrack(
          this.chapterIndex,
          this.stageIndex,
          isBossNow,
          this.specialStageId,
          this.towerRun
        );
      }
      return { key: isBossNow ? 'boss' : 'ch1_a', semi: 0, variant: -1 };
    }

    _syncBattleTension(forceBossWave = null) {
      if (!NS.bgm || typeof NS.bgm.setTensionMode !== 'function') return;
      const inNonBattleUi = this.titleScreenActive
        || (this.dom.chapterModal && !this.dom.chapterModal.classList.contains('hidden'));
      if (inNonBattleUi) {
        NS.bgm.setTensionMode(false);
        return;
      }
      const pct = this.maxHp > 0 ? Math.max(0, Math.min(100, (this.hp / this.maxHp) * 100)) : 100;
      const isLowHp = pct > 0 && pct < 30;
      const isBossNow = forceBossWave !== null
        ? !!forceBossWave
        : !!(this.enemies && this.enemies.some((e) => e.alive && (e.isBoss || e.isHellBoss || e.inPhase2)));
      NS.bgm.setTensionMode(isLowHp || isBossNow);
    }

    _syncHubBgm() {
      if (!NS.bgm || this.titleScreenActive) return;
      const target = this.hubTab === 'gacha' ? 'gacha' : 'map';
      if (NS.bgm.currentTrackKey !== target || NS.bgm.stageVariant !== -1) {
        NS.bgm.setTrack(target, 0, -1);
      }
      NS.bgm.setTensionMode(false);
    }

    _restoreBattleBgm() {
      if (!NS.bgm) return;
      if (this.titleScreenActive) return;
      if (this.dom.chapterModal && !this.dom.chapterModal.classList.contains('hidden')) return;
      if (this._savedBattleBgm && this._savedBattleBgm.key) {
        NS.bgm.setTrack(
          this._savedBattleBgm.key,
          this._savedBattleBgm.semi || 0,
          typeof this._savedBattleBgm.variant === 'number' ? this._savedBattleBgm.variant : -1
        );
        this._syncBattleTension();
        return;
      }
      const resolved = this._getStageBattleBgm();
      NS.bgm.setTrack(resolved.key, resolved.semi, resolved.variant);
      this._syncBattleTension();
    }

    openHubModal(tab = 'map') {
      if ((tab === 'gacha' || tab === 'bag') && NS.onboarding && !NS.onboarding.guardFeature(tab, this)) {
        return;
      }
      NS.sound.starClick();
      if (this.board) this.board.cancelDrag();
      // Abort any mid-flight combat animation & free battle VFX canvases when entering Hub!
      if (this.busy && (this.battleState === 'resolving' || this.battleState === 'loading_wave')) {
        this.stageRunId++;
        this.busy = false;
        this.battleState = 'player_turn';
      }
      if (this.stageEnvBg && typeof this.stageEnvBg.stop === 'function') this.stageEnvBg.stop();
      if (NS.battleAmbient && typeof NS.battleAmbient._stopLoop === 'function') NS.battleAmbient._stopLoop();
      if (this.bossTransformVfx && typeof this.bossTransformVfx.stop === 'function') this.bossTransformVfx.stop();
      if (this.board && typeof this.board.pauseVfx === 'function') this.board.pauseVfx();
      if (this.dom.stageFrame) this.dom.stageFrame.classList.remove('enemy-charge-dim');
      this.dom.skillModal.classList.add('hidden');
      this.dom.resultModal.classList.add('hidden');
      if (this.dom.bossWarningOverlay) this.dom.bossWarningOverlay.classList.add('hidden');
      this.hubTab = tab;
      this.mapSubView = 'overview';
      this.modalChapterIndex = this.chapterIndex;
      if (tab === 'bag') this.fusionStep = 1;
      this.fusionSelected = {};
      this._syncHubBattleBtnLabel();

      // Save current battle track before switching into World Map / Backpack ('map') or Gacha ('gacha')!
      if (NS.bgm) {
        const cur = NS.bgm.currentTrackKey;
        if (cur && cur !== 'title' && cur !== 'map' && cur !== 'gacha' && cur !== 'victory' && cur !== 'dragoncraft') {
          this._savedBattleBgm = {
            key: cur,
            semi: NS.bgm.transposeSemi || 0,
            variant: typeof NS.bgm.stageVariant === 'number' ? NS.bgm.stageVariant : -1
          };
        }
      }

      this._renderHubModal();
      this.dom.chapterModal.classList.remove('hidden');
      this._syncHubBgm();
      if (NS.onboarding && typeof NS.onboarding.syncHubLocks === 'function') {
        NS.onboarding.syncHubLocks(this);
      }
    }

    _renderHubModal() {
      const isMap = this.hubTab === 'map';
      const isGacha = this.hubTab === 'gacha';
      const isBag = this.hubTab === 'bag';
      const isParty = this.hubTab === 'party';
      const isDex = this.hubTab === 'dex';

      if (this.dom.chapterModal && !this.dom.chapterModal.classList.contains('hidden')) {
        this._syncHubBgm();
      }

      this.dom.hubTabMap.classList.toggle('active', isMap);
      if (this.dom.hubTabGacha) this.dom.hubTabGacha.classList.toggle('active', isGacha);
      this.dom.hubTabBag.classList.toggle('active', isBag);
      this.dom.hubTabParty.classList.toggle('active', isParty);
      if (this.dom.hubTabDex) this.dom.hubTabDex.classList.toggle('active', isDex);

      this.dom.hubViewMap.classList.toggle('hidden', !isMap);
      if (this.dom.hubViewGacha) this.dom.hubViewGacha.classList.toggle('hidden', !isGacha);
      this.dom.hubViewBag.classList.toggle('hidden', !isBag);
      this.dom.hubViewParty.classList.toggle('hidden', !isParty);
      if (this.dom.hubViewDex) this.dom.hubViewDex.classList.toggle('hidden', !isDex);
      this._updateBackpackBadges();

      if (this.dom.hubMainTitle) {
        this.dom.hubMainTitle.textContent = (this.heroes && this.heroes[0] && this.heroes[0].shortName)
          ? `${this.heroes[0].shortName}・召喚師`
          : '星穹召喚師';
      }
      if (this.dom.hubLeadAvatar && this.heroes && this.heroes[0]) {
        const lead = this.heroes[0];
        this.dom.hubLeadAvatar.src = NS.getBattleAvatarUrl ? NS.getBattleAvatarUrl(lead.portrait) : lead.portrait;
      }
      if (this.dom.hubPlayerLv && this.heroes && this.heroes.length) {
        const avgLv = Math.round(this.heroes.reduce((s, h) => s + (h.level || 1), 0) / this.heroes.length);
        this.dom.hubPlayerLv.textContent = String(avgLv);
      }
      if (this.dom.hubRealmBanner) {
        this.dom.hubRealmBanner.textContent = this.worldMapRealm === 1 ? '神域上界・6-10封印' : '星穹下界・1-5封印';
      }
      if (this.dom.hubOwnedCount) {
        const owned = this._getOwnedPlayableCardIds ? this._getOwnedPlayableCardIds().length : 0;
        const total = (NS.ALL_CARDS || NS.HEROES || []).length || 120;
        this.dom.hubOwnedCount.textContent = `${owned}/${total}`;
      }

      if (this.dom.hubModalCard) {
        this.dom.hubModalCard.classList.toggle('is-subscreen-full', !isMap);
      }
      if (this.dom.hubSubscreenBar) {
        this.dom.hubSubscreenBar.classList.toggle('hidden', isMap);
      }
      if (this.dom.hubSubStones) {
        this.dom.hubSubStones.textContent = String(this.magicStones || 0);
      }
      if (this.dom.hubSubscreenTitle) {
        const titles = {
          party: '👥 背包卡片庫與自由編隊（6 格自選上陣）',
          bag: '🎒 背包融合強化與潛能解放祭壇',
          gacha: '🔮 古神封印召喚壇（黑金傳說召喚）',
          dex: '📖 背包卡片一覽與全圖鑑'
        };
        this.dom.hubSubscreenTitle.textContent = titles[this.hubTab] || '';
      }

      if (this.threeGachaAltar) {
        if (isGacha) this.threeGachaAltar.start();
        else this.threeGachaAltar.stop();
      }
      if (isMap) {
        const showOverview = this.mapSubView === 'overview';
        this.dom.worldMapOverview.classList.toggle('hidden', !showOverview);
        this.dom.worldMapRegionDetail.classList.toggle('hidden', showOverview);
        if (showOverview) {
          this._renderWorldMapNodes();
        } else {
          this._renderChapterModalContent();
        }
      } else if (isGacha) {
        this._renderGachaButtons();
      } else if (isBag) {
        this._renderFusionView();
      } else if (isParty) {
        this._renderHubPartyView();
      } else if (isDex) {
        this._renderCardDexView();
      }
    }

    /* =======================================================
       ALL 90 CARDS GALLERY (卡片編號一覽) & ENLARGED CARD LIGHTBOX
       ======================================================= */
    _renderCardDexView() {
      if (!this.dom.dexCardGrid) return;
      const allCards = NS.ALL_CARDS || NS.HEROES || [];
      const ownedSet = new Set(this._getOwnedPlayableCardIds());

      const filtered = allCards.filter((c) => {
        const isOwned = ownedSet.has(c.id);
        const isBg = (c.rarity || '').includes('黑金');
        if (this.dexOwnerFilter === 'owned' && !isOwned) return false;
        if (this.dexOwnerFilter === 'blackgold' && !isBg) return false;
        if (this.dexElFilter !== 'all' && c.element !== this.dexElFilter) return false;
        if (this.dexQuery && typeof NS.matchCardKeyword === 'function' && !NS.matchCardKeyword(c, this.dexQuery)) return false;
        return true;
      });

      const pct = allCards.length ? Math.round((ownedSet.size / allCards.length) * 100) : 0;
      if (this.dom.dexSummaryPill) {
        this.dom.dexSummaryPill.textContent = `已持有 ${ownedSet.size} / ${allCards.length} 張（${pct}%）・顯示 ${filtered.length} 張（點擊看放大圖）`;
      }

      this.dom.dexCardGrid.innerHTML = '';
      filtered.forEach((card) => {
        const isOwned = ownedSet.has(card.id);
        const isLocked = this._isCardLocked(card.id);
        const prog = this.heroProgress[card.id] || { level: 1, evolved: false };
        const tier = NS.getCardRarityTier(card, !!prog.evolved);
        const elMeta = NS.ELEMENTS[card.element];

        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = `dex-tile rarity-${tier.key} ${isOwned ? 'is-owned' : 'is-unowned'}`;
        tile.dataset.cardId = card.id;
        tile.innerHTML = `
          <div class="dex-thumb-wrap">
            <img src="${NS.getCardThumbUrl ? NS.getCardThumbUrl(card.portrait) : card.portrait}" alt="${card.name}" loading="lazy" onerror="this.onerror=null;this.src='${card.portrait}';" />
            <span class="dex-no-tag">${card.cardNo || 'No.000'}</span>
            ${NS.renderElementGemBadge(card.element, 'dex-el-tag')}
            ${isLocked ? '<span class="dex-lock-mark" title="已上鎖保護">🔒</span>' : ''}
            <span class="dex-status-badge ${isOwned ? 'owned' : 'unowned'}">${isOwned ? `Lv.${prog.level}` : '圖鑑'}</span>
          </div>
          <div class="dex-name">${card.shortName || card.name}</div>
          <div class="dex-meta">${card.race}・${card.rarity || tier.label}</div>
        `;
        tile.addEventListener('click', () => {
          this._openCardZoomModal(card.id, filtered);
        });
        this.dom.dexCardGrid.appendChild(tile);
      });
    }

    _openCardZoomModal(cardId, customList = null) {
      if (!this.dom.cardZoomModal) return;
      const list = Array.isArray(customList) && customList.length > 0 ? customList : (NS.ALL_CARDS || NS.HEROES || []);
      const idx = list.findIndex((c) => c.id === cardId);
      if (idx === -1) {
        const fallback = NS.CARD_CATALOG[cardId];
        if (!fallback) return;
        this.zoomCardList = [fallback];
        this.zoomCardIdx = 0;
      } else {
        this.zoomCardList = list;
        this.zoomCardIdx = idx;
      }
      NS.sound.starClick();
      this._renderCardZoomModal();
      this.dom.cardZoomModal.classList.remove('hidden');
    }

    _openCardArtFullscreen() {
      const card = this.zoomCardList && this.zoomCardList[this.zoomCardIdx];
      const fs = this.dom.cardArtFullscreen;
      if (!card || !fs) return;

      this._triggerZoomCardSparkle(false);
      this.dom.cafHdImg.src = card.portrait;
      this.dom.cafHdImg.alt = card.name;

      // Reset & trigger dramatic flash + smooth full-HD zoom-in entrance!
      fs.classList.remove('hidden', 'is-exiting');
      void fs.offsetWidth;
      fs.classList.add('is-open');
      if (this.dom.cafFlash) {
        this.dom.cafFlash.classList.remove('is-flashing');
        void this.dom.cafFlash.offsetWidth;
        this.dom.cafFlash.classList.add('is-flashing');
      }
    }

    _closeCardArtFullscreen() {
      const fs = this.dom.cardArtFullscreen;
      if (!fs || fs.classList.contains('hidden')) return;
      NS.sound.swap();
      fs.classList.remove('is-open');
      fs.classList.add('hidden');
    }

    _closeCardZoomModal() {
      if (this.dom.cardArtFullscreen) {
        this.dom.cardArtFullscreen.classList.remove('is-open');
        this.dom.cardArtFullscreen.classList.add('hidden');
      }
      if (!this.dom.cardZoomModal) return;
      NS.sound.swap();
      this.dom.cardZoomModal.classList.add('hidden');
    }

    _stepCardZoom(delta) {
      if (!this.zoomCardList || this.zoomCardList.length <= 1) return;
      this.zoomCardIdx = (this.zoomCardIdx + delta + this.zoomCardList.length) % this.zoomCardList.length;
      NS.sound.starClick();
      this._renderCardZoomModal();
    }

    _triggerZoomCardSparkle(isSilent = false) {
      const frame = this.dom.zoomCardFrame;
      const flash = this.dom.zoomCardFlash;
      if (frame) {
        frame.classList.remove('is-tap-sparkle');
        void frame.offsetWidth;
        frame.classList.add('is-tap-sparkle');
        setTimeout(() => frame.classList.remove('is-tap-sparkle'), 620);
      }
      if (flash) {
        flash.classList.remove('is-flashing');
        void flash.offsetWidth;
        flash.classList.add('is-flashing');
      }
      if (!isSilent) {
        const card = this.zoomCardList && this.zoomCardList[this.zoomCardIdx];
        const tier = card ? NS.getCardRarityTier(card, false) : { key: 'sr' };
        if (NS.sound && typeof NS.sound.gachaCardFlip === 'function') {
          NS.sound.gachaCardFlip(tier.key);
        } else {
          NS.sound.starClick();
        }
      }
    }

    _renderCardZoomModal() {
      const card = this.zoomCardList[this.zoomCardIdx];
      if (!card) return;
      const ownedSet = new Set(this._getOwnedPlayableCardIds());
      const isOwned = ownedSet.has(card.id);
      const isLocked = this._isCardLocked(card.id);
      const inst = this._buildHeroInstance(card, 1);
      const tier = NS.getCardRarityTier(card, inst.evolved);
      const elMeta = NS.ELEMENTS[card.element];
      const atkStyleLabel = this._getAttackStyleLabel(this._resolveHeroAttackStyle(card));
      const lore = (NS.getCardLore && NS.getCardLore(card)) || {
        origin: `${card.race || '英雄'}・星穹聖塔`,
        bio: `${card.name}，活躍於星穹聖塔的傳奇戰士。`,
        story: '在十大封印動盪之際受到星痕召喚師呼喚而現身，誓以自身力量扭轉世界命運。',
        motion: 'motion-divine'
      };

      this.dom.zoomHeaderTitle.textContent = `${card.cardNo || 'No.000'}・${card.name}（${this.zoomCardIdx + 1} / ${this.zoomCardList.length}）`;
      this.dom.zoomCardFrame.style.setProperty('--tilt-x', '0deg');
      this.dom.zoomCardFrame.style.setProperty('--tilt-y', '0deg');
      this.dom.zoomCardFrame.className = `cz-card-frame rarity-${tier.key} ${lore.motion}`;
      void this.dom.zoomCardFrame.offsetWidth;
      this.dom.zoomCardFrame.classList.add('is-entering');
      if (tier.key === 'blackgold') {
        this._triggerZoomCardSparkle(true);
      }
      const presetBar = this.dom.cardZoomModal ? this.dom.cardZoomModal.querySelector('.hc3d-preset-bar') : null;
      if (presetBar) {
        presetBar.classList.toggle('hidden', tier.key !== 'blackgold');
      }

      this.dom.zoomCardImg.src = card.portrait;
      this.dom.zoomCardImg.alt = card.name;
      this.dom.zoomCardNo.textContent = card.cardNo || 'No.000';
      NS.setElementGemNode(this.dom.zoomCardEl, card.element);
      this.dom.zoomCardStars.textContent = '★'.repeat(tier.stars);
      this.dom.zoomCardNamePlate.textContent = card.name;
      this.dom.zoomCardRarityPlate.textContent = `${card.rarity || tier.label}${inst.evolved ? '・潛能解放' : ''}`;

      if (this.dom.btnZoomLock) {
        const lockIco = document.getElementById('zoom-lock-ico');
        const lockTxt = document.getElementById('zoom-lock-txt');
        if (lockIco) {
          lockIco.src = isLocked
            ? 'assets/modal_ui/mdl_ico_lock_closed.webp?v=20261227_94'
            : 'assets/modal_ui/mdl_ico_lock_open.webp?v=20261227_94';
        }
        if (lockTxt) {
          lockTxt.textContent = isLocked ? '已上鎖保護' : '點擊上鎖';
        }
        this.dom.btnZoomLock.classList.toggle('is-locked', isLocked);
      }

      const cleanAtkStyle = String(atkStyleLabel || '').replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D\s]+/u, '').trim() || atkStyleLabel;
      const hexIconUrl = `assets/hub_ui/hex_${card.element || 'light'}.png?v=20261226_76`;
      this.dom.zoomCardInfo.innerHTML = `
        <div class="cz-tags-row">
          <span class="cz-tag">${card.cardNo || 'No.000'}</span>
          <span class="cz-tag">${card.race}</span>
          <span class="cz-tag">${cleanAtkStyle}</span>
          <span class="cz-tag ${isOwned ? 'is-owned' : 'is-unowned'}">${isOwned ? `已持有・Lv.${inst.level}・技Lv.${inst.skillLv}` : '圖鑑預覽（尚未獲得）'}</span>
        </div>
        ${card.quote ? `<p class="cz-quote">${card.quote}</p>` : ''}
        <div class="cz-lore-box">
          <div class="cz-lore-head">
            <h4><img class="tos-inline-ico" src="assets/hub_ui/nav_compendium.webp?v=20261226_76" alt="" draggable="false" loading="lazy" decoding="async" />角色簡介與背景故事</h4>
            <span class="cz-origin-pill">${lore.origin}</span>
          </div>
          <p class="cz-bio-text"><b>簡介：</b>${lore.bio}</p>
          <p class="cz-story-text">${lore.story}</p>
        </div>
        <div class="cz-stats-grid">
          <div><span>生命力 HP</span><b>${inst.hp.toLocaleString()}</b></div>
          <div><span>攻擊力 ATK</span><b>${inst.atk.toLocaleString()}</b></div>
          <div><span>回復力 RCV</span><b>${inst.rcv.toLocaleString()}</b></div>
          <div><span>技能冷卻</span><b>CD ${inst.cdMax}</b></div>
        </div>
        <div class="cz-section-box">
          <h4><img class="tos-inline-ico" src="assets/battle_ui/crown_top.webp?v=20261226_78" alt="" draggable="false" loading="lazy" decoding="async" />隊長技能：${card.leaderSkillName || '星穹守護'}</h4>
          <p>${card.leaderSkillDesc || '全隊攻守強化。'}</p>
        </div>
        <div class="cz-section-box">
          <h4><img class="tos-inline-ico" src="assets/modal_ui/mdl_ico_skill_emblem.webp?v=20261227_94" alt="" draggable="false" loading="lazy" decoding="async" />主動絕招一覽（共 ${(card.skills || []).length} 招）</h4>
          ${(card.skills || []).map((sk, i) => `
            <div class="cz-skill-row">
              <div class="cz-skill-head"><span class="cz-skill-name-wrap"><img class="tos-inline-ico" src="${hexIconUrl}" alt="" draggable="false" loading="lazy" decoding="async" />${i + 1}. ${sk.name}</span><span class="cz-skill-tag">${sk.tag}</span></div>
              <p>${sk.desc}</p>
            </div>
          `).join('')}
        </div>
      `;
    }

    _setGachaCrystalMode(count = 1) {
      if (this.gachaBusy) return;
      this.gachaSelectedMode = count === 5 ? 5 : 1;
      NS.sound && NS.sound.starClick && NS.sound.starClick();
      if (this.threeGachaAltar && this.threeGachaAltar.setMode) {
        this.threeGachaAltar.setMode(this.gachaSelectedMode === 5 ? 'gold' : 'violet');
      }
      const heroWrap = document.getElementById('gacha-hero-crystal-wrap');
      if (heroWrap) {
        heroWrap.classList.toggle('is-mode-gold', this.gachaSelectedMode === 5);
        heroWrap.classList.toggle('is-mode-violet', this.gachaSelectedMode !== 5);
        heroWrap.classList.remove('is-morphing');
        void heroWrap.offsetWidth;
        heroWrap.classList.add('is-morphing');
      }
      this._renderGachaButtons();
    }

    _renderGachaButtons() {
      const mode = this.gachaSelectedMode === 5 ? 5 : 1;
      // Keep mode-switch buttons clickable at all times so player can morph Violet <-> Gold freely!
      if (this.dom.btnGachaSingle) {
        this.dom.btnGachaSingle.disabled = this.gachaBusy;
        this.dom.btnGachaSingle.classList.toggle('is-selected-mode', mode === 1);
      }
      if (this.dom.btnGachaMulti) {
        this.dom.btnGachaMulti.disabled = this.gachaBusy;
        this.dom.btnGachaMulti.classList.toggle('is-selected-mode', mode === 5);
      }
      const hint = document.querySelector('#gacha-sword-handle .sword-pull-hint');
      if (hint) {
        const need = mode === 5 ? 20 : 5;
        const hasEnough = (this.magicStones || 0) >= need;
        const stIco = `<img class="magic-stone-ico" src="assets/gacha_crystal/magic_stone_crystal.webp?v=20261227_145" alt="石" draggable="false" loading="lazy" decoding="async" />`;
        if (mode === 5) {
          hint.innerHTML = hasEnough
            ? `✦ 點擊金水晶・確認五連抽（${stIco} 20） ✦`
            : `${stIco} 魔法石不足（五連抽需 20，目前 ${this.magicStones || 0}）`;
          hint.classList.add('is-gold-mode');
        } else {
          hint.innerHTML = hasEnough
            ? `✦ 點擊紫水晶・確認單抽（${stIco} 5） ✦`
            : `${stIco} 魔法石不足（單抽需 5，目前 ${this.magicStones || 0}）`;
          hint.classList.remove('is-gold-mode');
        }
        hint.classList.toggle('is-insufficient', !hasEnough);
      }
      if (!this._gachaBacksPreloaded) {
        this._gachaBacksPreloaded = true;
        ['assets/gacha_back_blackgold.jpg', 'assets/gacha_back_ssr.jpg', 'assets/gacha_back_standard.jpg'].forEach((src) => {
          const im = new Image();
          im.src = src;
        });
      }
      this._renderGachaMeta();
    }

    _getGachaPity() {
      try {
        const v = parseInt(localStorage.getItem('aether_spire_gacha_pity_v1') || '0', 10);
        return Number.isFinite(v) && v >= 0 ? Math.min(30, v) : 0;
      } catch (e) { return 0; }
    }

    _saveGachaPity(val) {
      this._gachaPityCache = Math.max(0, Math.min(30, val | 0));
      try { localStorage.setItem('aether_spire_gacha_pity_v1', String(this._gachaPityCache)); } catch (e) {}
    }

    _getGachaHistory() {
      try {
        const raw = localStorage.getItem('aether_spire_gacha_history_v1');
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (e) { return []; }
    }

    _appendGachaHistory(entries) {
      const prev = this._getGachaHistory();
      const next = [...entries, ...prev].slice(0, 60);
      try { localStorage.setItem('aether_spire_gacha_history_v1', JSON.stringify(next)); } catch (e) {}
    }

    _renderGachaMeta() {
      const PITY_MAX = 30;
      const pity = typeof this._gachaPityCache === 'number' ? this._gachaPityCache : this._getGachaPity();
      this._gachaPityCache = pity;
      const rem = Math.max(0, PITY_MAX - pity);
      const pct = Math.min(100, (pity / PITY_MAX) * 100);
      const fill = document.getElementById('gacha-pity-fill');
      const countEl = document.getElementById('gacha-pity-count');
      const tipEl = document.getElementById('gacha-pity-tip');
      if (fill) fill.style.width = `${pct.toFixed(1)}%`;
      if (countEl) countEl.textContent = `${pity} / ${PITY_MAX}`;
      if (tipEl) tipEl.textContent = rem === 0 ? '★ 下一抽必定獲得【黑金限定】神卡！' : `距離必得【黑金限定】還差 ${rem} 次`;

      // Featured UP Card showcase (switches between All-Gods Pool & CNY Deity UP Pool!)
      const isCnyMode = this.gachaPoolMode === 'cny';
      const cnyToggleBtn = document.getElementById('btn-gacha-cny-toggle');
      if (cnyToggleBtn) {
        cnyToggleBtn.classList.toggle('is-cny-active', isCnyMode);
        cnyToggleBtn.innerHTML = isCnyMode
          ? '🏮 新春神祇 UP 池（點擊切回全卡池）'
          : '🏮 切換【新春十神賀歲 UP 池】';
      }
      const subTitleEl = document.querySelector('#hub-view-gacha .gs-logo-sub');
      if (subTitleEl) {
        subTitleEl.textContent = isCnyMode ? '・天官賜福 新春神祇限定池・' : '・古神封印召喚壇・';
      }
      const bgPool = isCnyMode
        ? (NS.GACHA_POOL || []).filter((p) => p.isCny && p.tier === 'blackgold' && NS.CARD_CATALOG[p.cardId])
        : (NS.GACHA_POOL || []).filter((p) => p.tier === 'blackgold' && NS.CARD_CATALOG[p.cardId]);
      if (bgPool.length > 0) {
        const dayIdx = Math.floor(Date.now() / 86400000) % bgPool.length;
        const upCard = NS.CARD_CATALOG[bgPool[dayIdx].cardId];
        this._featuredUpCardId = upCard.id;
        const imgEl = document.getElementById('gacha-up-img');
        const nameEl = document.getElementById('gacha-up-name');
        if (imgEl) imgEl.src = NS.getCardThumbUrl ? NS.getCardThumbUrl(upCard.portrait) : upCard.portrait;
        if (nameEl) nameEl.textContent = upCard.shortName || upCard.name;
      }

      // Live countdown to midnight reset
      const tmrEl = document.getElementById('gacha-up-timer');
      if (tmrEl) {
        const now = new Date();
        const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        const s = Math.max(0, Math.floor((end - now) / 1000));
        const hh = String(Math.floor(s / 3600)).padStart(2, '0');
        const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
        const ss = String(s % 60).padStart(2, '0');
        tmrEl.textContent = `${hh}:${mm}:${ss}`;
      }

      // Bind left-side utility pills & UP card click once
      if (!this._gachaMetaBound) {
        this._gachaMetaBound = true;
        const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
        bind('btn-gacha-events', () => this._openGachaSubModal('events'));
        bind('btn-gacha-rates', () => this._openGachaSubModal('rates'));
        bind('btn-gacha-history', () => this._openGachaSubModal('history'));
        bind('btn-gacha-cny-toggle', () => {
          this.gachaPoolMode = this.gachaPoolMode === 'cny' ? 'all' : 'cny';
          if (NS.sound && NS.sound.starClick) NS.sound.starClick();
          this._renderGachaMeta();
          if (NS.showToast) {
            NS.showToast(
              this.gachaPoolMode === 'cny'
                ? '🏮 已切換至【新春神祇賀歲 UP 池】！100% 抽中 10 位中國新年神明！'
                : '✦ 已切回【星穹全卡池】！',
              'gold',
              2400
            );
          }
        });
        bind('gacha-up-card', () => {
          if (this._featuredUpCardId && this._openCardZoomModal) this._openCardZoomModal(this._featuredUpCardId);
        });
        setInterval(() => {
          const view = document.getElementById('hub-view-gacha');
          if (view && !view.classList.contains('hidden')) {
            const el = document.getElementById('gacha-up-timer');
            if (el) {
              const now = new Date();
              const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
              const s = Math.max(0, Math.floor((end - now) / 1000));
              el.textContent = `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
            }
          }
        }, 1000);
      }
    }

    _openGachaSubModal(mode) {
      const modal = document.getElementById('hub-utility-modal');
      const title = document.getElementById('hum-title');
      const body = document.getElementById('hum-body');
      if (!modal || !title || !body) return;
      if (mode === 'rates') {
        title.textContent = '📋 古神封印・召喚機率與保底說明';
        const pity = this._getGachaPity();
        body.innerHTML = `
          <div class="hum-notice-card">
            <h4>✦ 基礎召喚機率</h4>
            <ul>
              <li><b style="color:#fde047;">👑 黑金限定（UR）</b>：<b>14%</b>（當期 UP 出現率提升）</li>
              <li><b style="color:#fbbf24;">✦ SSR 魔王／神魔卡</b>：<b>26%</b></li>
              <li><b style="color:#7dd3fc;">◆ SR 菁英角色</b>：<b>35%</b></li>
              <li><b style="color:#cbd5e1;">○ R 一般角色／素材</b>：<b>25%</b></li>
            </ul>
          </div>
          <div class="hum-notice-card">
            <h4>✦ 保底與連抽保證</h4>
            <ul>
              <li><b>30 抽硬保底</b>：連續 29 抽未得黑金時，第 30 抽 <b>100% 必得【黑金限定】</b>（目前進度：<b>${pity} / 30</b>）。</li>
              <li><b>五連召喚保底</b>：每次五連抽最後 1 張保證為 <b>SR 以上</b>（絕不出現 R 卡）。</li>
              <li>抽中重複卡片將自動轉入背包作為融合強化素材（同屬 1.5× 經驗）。</li>
            </ul>
          </div>`;
      } else if (mode === 'history') {
        title.textContent = '🕒 最近抽卡紀錄（最多 60 筆）';
        const hist = this._getGachaHistory();
        if (!hist.length) {
          body.innerHTML = '<div class="hum-notice-card" style="text-align:center;">尚無召喚紀錄，快點擊中央 3D 封印卡匣開始召喚吧！</div>';
        } else {
          const tierMap = { blackgold: '👑 黑金', ssr: '✦ SSR', sr: '◆ SR', r: '○ R' };
          const colMap = { blackgold: '#fde047', ssr: '#fbbf24', sr: '#7dd3fc', r: '#cbd5e1' };
          body.innerHTML = hist.map((h) => `
            <div class="hum-lb-row" style="padding:7px 10px;">
              <div class="hlr-main">
                <strong style="color:${colMap[h.tier] || '#f8fafc'};">${tierMap[h.tier] || h.tier}・${h.name}${h.isNew ? ' <span style="color:#4ade80;font-size:0.62rem;">NEW</span>' : ''}</strong>
                <small>${h.timeStr || ''}</small>
              </div>
              <b class="hlr-score" style="font-size:0.68rem;">${h.rarity || ''}</b>
            </div>`).join('');
        }
      } else {
        title.textContent = '🎁 限時召喚活動與魔法石獲取';
        body.innerHTML = `
          <div class="hum-notice-card">
            <h4>✦ 黑金傳說機率 UP 慶典</h4>
            <ul>
              <li>三大黑金神卡：【烏拉諾斯】、【布倫希爾德】、【阿提蜜絲】常駐開放並每日輪替當期 UP。</li>
              <li><b>關卡首通</b>：每關 +5 魔法石（地獄級首通 <b>+15 石</b>）。</li>
              <li><b>每日任務</b>：完成聖塔每日任務即可額外領取魔法石。</li>
              <li><b>重複通關</b>：每場 +2 魔法石，無上限刷石。</li>
            </ul>
          </div>`;
      }
      modal.classList.remove('hidden');
    }

    _drawWeightedCard(minSr = false, forceBlackGold = false) {
      const basePool = this.gachaPoolMode === 'cny'
        ? NS.GACHA_POOL.filter((p) => p.isCny)
        : NS.GACHA_POOL;
      const activeBase = basePool && basePool.length > 0 ? basePool : NS.GACHA_POOL;
      let pool = forceBlackGold
        ? activeBase.filter((p) => p.tier === 'blackgold')
        : minSr
          ? activeBase.filter((p) => p.tier !== 'r')
          : activeBase;
      if (!pool || !pool.length) pool = activeBase;
      const total = pool.reduce((s, p) => s + p.weight, 0);
      let roll = Math.random() * total;
      for (const entry of pool) {
        roll -= entry.weight;
        if (roll <= 0) return entry;
      }
      return pool[0];
    }

    async _executeGachaPull(count = 1) {
      if (this.gachaBusy) return;
      const cost = count === 5 ? 20 : 5;
      if (this.magicStones < cost) {
        NS.sound.shieldBlock();
        this.log(`💎 魔法石不足！目前有 ${this.magicStones} 顆（需要 ${cost} 顆），通關關卡即可獲得更多魔法石！`, 'danger');
        return;
      }

      this.gachaBusy = true;
      this.magicStones -= cost;
      this._saveMagicStones();
      this._updateBackpackBadges();
      this._renderGachaButtons();

      // Animate card-box charging!
      if (this.dom.gachaSwordStage) {
        this.dom.gachaSwordStage.classList.add('is-summoning');
      }

      const PITY_MAX = 30;
      let pity = this._getGachaPity();
      const historyBatch = [];
      const nowStr = new Date().toLocaleString('zh-Hant', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });

      const pulls = [];
      for (let i = 0; i < count; i++) {
        pity += 1;
        const forceBG = pity >= PITY_MAX;
        // 5-pull guarantees last card is SR / SSR / Black-Gold!
        const entry = this._drawWeightedCard(count === 5 && i === count - 1, forceBG);
        if (entry.tier === 'blackgold') pity = 0;
        const card = NS.CARD_CATALOG[entry.cardId];
        if (!card) continue;
        const isNew = this._unlockCardId(card.id);
        // Auto-lock newly summoned Black-Gold & SSR Boss cards so players never fuse them by mistake!
        if (isNew && (entry.tier === 'blackgold' || entry.tier === 'ssr')) {
          this.lockedCards.add(card.id);
          this._saveLockedCards();
        }
        // Also add a copy into backpack so players can fuse duplicate pulls for huge Skill EXP!
        const cardKey = card.id;
        const existing = this.backpack.find((c) => c.cardKey === cardKey);
        const expVal = entry.tier === 'blackgold' ? 1800 : entry.tier === 'ssr' ? 900 : entry.tier === 'sr' ? 420 : 200;
        const skillExpVal = entry.tier === 'blackgold' ? 280 : entry.tier === 'ssr' ? 180 : entry.tier === 'sr' ? 95 : 55;
        if (existing) {
          existing.count++;
        } else {
          this.backpack.push({
            cardKey, cardId: card.id, name: card.name, element: card.element,
            race: card.race, rarity: card.rarity, portrait: card.portrait,
            expVal, skillExpVal, count: 1
          });
        }
        pulls.push({ card, tier: entry.tier, isNew });
        historyBatch.unshift({ cardId: card.id, name: card.shortName || card.name, tier: entry.tier, rarity: card.rarity || '', isNew, timeStr: nowStr });
      }

      this._saveGachaPity(pity);
      this._appendGachaHistory(historyBatch);
      this._renderGachaMeta();
      this._saveBackpack();
      this._updateBackpackBadges();

      const bestTier = pulls.some((p) => p.tier === 'blackgold')
        ? 'blackgold'
        : pulls.some((p) => p.tier === 'ssr')
          ? 'ssr'
          : pulls.some((p) => p.tier === 'sr')
            ? 'sr'
            : 'r';

      // Keep the Gacha Sanctuary layout pristine — never inject a bottom card tray under the pull buttons!
      if (this.dom.gachaRevealStage) {
        this.dom.gachaRevealStage.innerHTML = '';
      }

      // Launch full-screen Tower of Saviors Seal Sword Draw -> Flash -> Face-Down Deal -> 3D Card Flip Cinematic!
      await this._playGachaCinematic(pulls, bestTier);

      if (this.dom.gachaSwordStage) {
        this.dom.gachaSwordStage.classList.remove('is-summoning');
      }

      const names = pulls.map((p) => `【${p.card.rarity}】${p.card.name}`).join('、');
      this.log(`🔮 古神封印召喚完成：獲得 ${names}！（已解鎖至背包編隊！）`, bestTier === 'blackgold' ? 'gold' : 'normal');
      this.gachaBusy = false;
      this._renderGachaButtons();
    }

    _getGachaCardBackArt(tier) {
      if (tier === 'blackgold') return 'assets/gacha_back_blackgold.jpg';
      if (tier === 'ssr') return 'assets/gacha_back_ssr.jpg';
      return 'assets/gacha_back_standard.jpg';
    }

    _buildGachaCardBackHtml(tier) {
      const src = this._getGachaCardBackArt(tier);
      const alt = tier === 'blackgold' ? '黑金卡背' : tier === 'ssr' ? 'SSR 金卡卡背' : '翡翠銀卡卡背';
      return `<img class="gfc-back-art" src="${src}" alt="${alt}" decoding="async" loading="lazy" />`;
    }

    _startGachaVfxLoop(bestTier) {
      const canvas = this.dom.gachaVfxCanvas;
      if (!canvas) return;
      this._stopGachaVfxLoop();
      const ctx = canvas.getContext('2d');
      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      this._gachaVfxResize = resize;
      window.addEventListener('resize', resize);

      const particles = [];
      const shockwaves = [];
      const isBg = bestTier === 'blackgold';
      const ambientColors = isBg
        ? ['#fef08a', '#facc15', '#c084fc', '#e879f9', '#ffffff']
        : ['#fef08a', '#fde047', '#38bdf8', '#ffffff'];

      for (let i = 0; i < 65; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -(0.6 + Math.random() * 1.8),
          r: 1.2 + Math.random() * 2.8,
          alpha: 0.25 + Math.random() * 0.7,
          life: 1,
          decay: 0,
          color: ambientColors[i % ambientColors.length],
          ambient: true
        });
      }

      this._gachaVfxState = { particles, shockwaves, rayAlpha: 0.28, raySpin: 0, bestTier };

      const tick = () => {
        if (!this._gachaVfxState) return;
        const W = canvas.width;
        const H = canvas.height;
        ctx.clearRect(0, 0, W, H);

        // Rotating celestial god-rays behind altar / cards
        this._gachaVfxState.raySpin += 0.0045;
        if (this._gachaVfxState.rayAlpha > 0.02) {
          ctx.save();
          ctx.translate(W * 0.5, H * 0.48);
          ctx.rotate(this._gachaVfxState.raySpin);
          const rayCount = IS_MOBILE_SAFARI_GUARD ? (isBg ? 10 : 8) : (isBg ? 18 : 14);
          const maxR = Math.hypot(W, H) * 0.7;
          for (let i = 0; i < rayCount; i++) {
            ctx.rotate((Math.PI * 2) / rayCount);
            const grad = ctx.createLinearGradient(0, 0, 0, -maxR);
            grad.addColorStop(0, isBg ? `rgba(250, 204, 21, ${this._gachaVfxState.rayAlpha})` : `rgba(254, 240, 138, ${this._gachaVfxState.rayAlpha})`);
            grad.addColorStop(0.45, isBg ? `rgba(192, 132, 252, ${this._gachaVfxState.rayAlpha * 0.45})` : `rgba(56, 189, 248, ${this._gachaVfxState.rayAlpha * 0.35})`);
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(-6, 0);
            ctx.lineTo(-42, -maxR);
            ctx.lineTo(42, -maxR);
            ctx.lineTo(6, 0);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        // Expanding energy shockwave rings
        for (let i = shockwaves.length - 1; i >= 0; i--) {
          const sw = shockwaves[i];
          sw.r += sw.speed;
          sw.alpha *= 0.93;
          ctx.save();
          ctx.strokeStyle = sw.color;
          ctx.globalAlpha = Math.max(0, sw.alpha);
          ctx.lineWidth = sw.width;
          if (!IS_MOBILE_SAFARI_GUARD) {
            ctx.shadowColor = sw.color;
            ctx.shadowBlur = 18;
          }
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          if (sw.alpha < 0.02) shockwaves.splice(i, 1);
        }

        // Particles (ambient rising runes + explosive bursts)
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.ambient) {
            if (p.y < -12) {
              p.y = H + 12;
              p.x = Math.random() * W;
            }
          } else {
            p.vx *= 0.97;
            p.vy *= 0.97;
            p.life -= p.decay;
            if (p.life <= 0) {
              particles.splice(i, 1);
              continue;
            }
          }
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha * p.life);
          ctx.fillStyle = p.color;
          if (!IS_MOBILE_SAFARI_GUARD) {
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        this._gachaVfxRaf = requestAnimationFrame(tick);
      };
      this._gachaVfxRaf = requestAnimationFrame(tick);
    }

    _spawnGachaVfxBurst(x, y, colors, count = 42, addRing = true) {
      if (!this._gachaVfxState) return;
      const { particles, shockwaves } = this._gachaVfxState;
      const safeCount = IS_MOBILE_SAFARI_GUARD ? Math.min(24, count) : count;
      if (IS_MOBILE_SAFARI_GUARD && particles.length > 72) {
        particles.splice(0, particles.length - 72);
      }
      for (let i = 0; i < safeCount; i++) {
        const ang = (Math.PI * 2 * i) / safeCount + (Math.random() - 0.5) * 0.45;
        const spd = 2.6 + Math.random() * 9.5;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 2 + Math.random() * 3.8,
          alpha: 0.95,
          life: 1,
          decay: 0.018 + Math.random() * 0.02,
          color: colors[i % colors.length],
          ambient: false
        });
      }
      if (addRing) {
        shockwaves.push({ x, y, r: 16, speed: 15, alpha: 0.92, width: 4.5, color: colors[0] });
        if (colors[1]) {
          shockwaves.push({ x, y, r: 8, speed: 10, alpha: 0.72, width: 2.5, color: colors[1] });
        }
      }
    }

    _stopGachaVfxLoop() {
      if (this._gachaVfxRaf) {
        cancelAnimationFrame(this._gachaVfxRaf);
        this._gachaVfxRaf = null;
      }
      if (this._gachaVfxResize) {
        window.removeEventListener('resize', this._gachaVfxResize);
        this._gachaVfxResize = null;
      }
      this._gachaVfxState = null;
      const gcvs = this.dom && this.dom.gachaVfxCanvas;
      if (gcvs) {
        const ctx = gcvs.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, gcvs.width, gcvs.height);
        gcvs.width = 1;
        gcvs.height = 1;
      }
    }

    async _playGachaCinematic(pulls, bestTier) {
      const overlay = this.dom.gachaCineOverlay;
      if (!overlay) return;

      return new Promise((resolve) => {
        let skippedSword = false;
        let closed = false;
        let autoFlipCancelled = false;
        const flippedFlags = pulls.map(() => false);
        const cardEls = [];
        // Always use the crisp 2D Spinning Glowing Magic Crystal + Clockwork Gears ritual (zero WebGL crash risk!)
        const useThreeGacha = false;
        const isGoldCrystal = pulls.length >= 5 || bestTier === 'blackgold' || bestTier === 'ssr';

        const flipTipEl = document.getElementById('gacha-reveal-flip-tip');
        const countBar5 = document.getElementById('gacha-reveal-count-5');
        const countBar1 = document.getElementById('gacha-reveal-count-1');

        const finishAndClose = () => {
          if (closed) return;
          closed = true;
          autoFlipCancelled = true;
          this._stopGachaVfxLoop();
          if (useThreeGacha) this.threeGachaCine.stop();
          overlay.classList.add('hidden');
          overlay.classList.remove('tier-blackgold', 'is-cine-shake', 'is-three-gacha-mode', 'is-layered-reveal-mode');
          this.dom.gachaFlashCurtain.classList.remove('is-flashing', 'is-bg-flash');
          this.dom.gachaSwordScene.classList.remove('is-charging', 'is-drawing', 'hidden');
          this.dom.gachaCardsScene.classList.add('hidden');
          if (flipTipEl) flipTipEl.classList.add('hidden');
          if (countBar5) countBar5.classList.add('hidden');
          if (countBar1) countBar1.classList.add('hidden');
          resolve();
        };

        // Reset overlay state cleanly
        overlay.classList.remove('hidden', 'tier-blackgold', 'is-cine-shake', 'is-three-gacha-mode', 'is-layered-reveal-mode');
        if (bestTier === 'blackgold') overlay.classList.add('tier-blackgold');
        if (useThreeGacha) overlay.classList.add('is-three-gacha-mode');
        this.dom.gachaFlashCurtain.classList.remove('is-flashing', 'is-bg-flash');
        this.dom.gachaSwordScene.classList.remove('hidden', 'is-charging', 'is-drawing', 'is-gold-crystal', 'is-violet-crystal');
        this.dom.gachaSwordScene.classList.add(isGoldCrystal ? 'is-gold-crystal' : 'is-violet-crystal');
        this.dom.gachaCardsScene.classList.add('hidden');
        if (flipTipEl) flipTipEl.classList.add('hidden');
        if (countBar5) countBar5.classList.add('hidden');
        if (countBar1) countBar1.classList.add('hidden');
        this.dom.gachaCineBanner.classList.remove('is-blackgold-banner');
        this.dom.gachaCineBanner.textContent = pulls.length >= 5
          ? '✦ 黃金魔法水晶共鳴加速・五連召喚啟動 ✦'
          : '✦ 星穹魔法水晶共鳴・凝聚召喚之力 ✦';
        this.dom.btnGachaSkip.classList.remove('hidden');
        this.dom.btnGachaFlipAll.classList.add('hidden');
        this.dom.btnGachaCineClose.classList.add('hidden');

        if (useThreeGacha) {
          this.threeGachaCine.startSummon(bestTier);
        } else {
          this._startGachaVfxLoop(bestTier);
        }
        if (NS.bgm) NS.bgm.duck(0.65);

        const triggerShake = () => {
          overlay.classList.remove('is-cine-shake');
          void overlay.offsetWidth;
          overlay.classList.add('is-cine-shake');
        };

        const checkAllFlipped = () => {
          if (flippedFlags.every(Boolean)) {
            this.dom.btnGachaFlipAll.classList.add('hidden');
            this.dom.btnGachaCineClose.classList.remove('hidden');
            if (flipTipEl) flipTipEl.classList.add('hidden');
            if (countBar5 && countBar1) {
              if (pulls.length === 5) {
                countBar5.classList.remove('hidden');
                countBar1.classList.add('hidden');
              } else if (pulls.length === 1) {
                countBar1.classList.remove('hidden');
                countBar5.classList.add('hidden');
              } else {
                const bEl = countBar1.querySelector('b');
                if (bEl) bEl.textContent = `獲得 ${pulls.length} 隻召喚獸！`;
                countBar1.classList.remove('hidden');
                countBar5.classList.add('hidden');
              }
            }
            if (bestTier === 'blackgold') {
              this.dom.gachaCineBanner.classList.add('is-blackgold-banner');
              this.dom.gachaCineBanner.textContent = '👑 黑金傳說降臨！點擊任意卡片可放大欣賞立繪 👑';
            } else {
              this.dom.gachaCineBanner.textContent = '✦ 古神封印召喚完成！點擊卡片可放大檢視 ✦';
            }
          }
        };

        const flipCardAt = (idx) => {
          if (closed || flippedFlags[idx]) return;
          flippedFlags[idx] = true;
          const el = cardEls[idx];
          const { card, tier } = pulls[idx];
          if (el) {
            el.classList.add('is-dealt', 'is-flipped');
            el.dataset.flipped = '1';
          }

          const elMeta = NS.ELEMENTS[card.element] || { color: '#facc15' };
          try {
            if (NS.sound && typeof NS.sound.gachaCardFlip === 'function') {
              NS.sound.gachaCardFlip(tier);
            }
          } catch {}

          // Spawn radiant flip burst centered on the flipping card!
          if (el) {
            try {
              const rect = el.getBoundingClientRect();
              const cx = rect.left + rect.width * 0.5;
              const cy = rect.top + rect.height * 0.5;
              const burstColors = tier === 'blackgold'
                ? ['#fef08a', '#facc15', '#c084fc', '#ffffff']
                : tier === 'ssr'
                  ? ['#ffffff', '#fde047', elMeta.color]
                  : [elMeta.color, '#fef08a', '#ffffff'];
              this._spawnGachaVfxBurst(cx, cy, burstColors, tier === 'blackgold' ? 52 : tier === 'ssr' ? 32 : 20, true);
            } catch {}
          }

          if (tier === 'blackgold') {
            triggerShake();
            this.dom.gachaFlashCurtain.classList.remove('is-flashing', 'is-bg-flash');
            void this.dom.gachaFlashCurtain.offsetWidth;
            this.dom.gachaFlashCurtain.classList.add('is-bg-flash');
            this.dom.gachaCineBanner.classList.add('is-blackgold-banner');
            this.dom.gachaCineBanner.textContent = `👑 黑金限定降臨・【${card.name}】！`;
          }
          checkAllFlipped();
        };

        // Build all drawn cards FACE-DOWN (showing ONLY ornate seal backs first!)
        const grid = this.dom.gachaFlipGrid;
        grid.className = `gacha-flip-grid count-${pulls.length}`;
        grid.innerHTML = '';

        pulls.forEach(({ card, tier, isNew }, idx) => {
          const tierMeta = NS.getCardRarityTier(card, false);
          const backLabel = tierMeta.key === 'blackgold' ? '👑 黑金秘封' : tierMeta.key === 'ssr' ? 'SSR 金卡秘封' : '翡銀封印';
          const shortRace = String(card.race || '').replace(/類|族/g, '');
          const cardEl = document.createElement('div');
          cardEl.className = `gacha-flip-card tier-${tierMeta.key}`;
          cardEl.dataset.index = String(idx);
          cardEl.dataset.backTier = tierMeta.key;
          cardEl.innerHTML = `
            <div class="gfc-inner">
              <div class="gfc-face gfc-back">
                ${this._buildGachaCardBackHtml(tierMeta.key)}
                <div class="gfc-back-sheen"></div>
                <span class="gfc-back-hint">${backLabel}・點擊翻開</span>
              </div>
              <div class="gfc-face gfc-front">
                <div class="gfc-art-box">
                  <img src="${NS.getBattleAvatarUrl ? NS.getBattleAvatarUrl(card.portrait) : card.portrait}" alt="${card.name}" loading="eager" decoding="async" onerror="this.onerror=null;this.src='${card.portrait}'" />
                  <div class="gfc-top-badges">
                    ${NS.renderElementGemBadge(card.element, 'gfc-el-orb')}
                    ${isNew ? '<span class="gfc-badge-new">NEW!</span>' : '<span class="gfc-badge-dup">+1</span>'}
                  </div>
                  <div class="gfc-bottom-caption">
                    <div class="gfc-stars-row">${'★'.repeat(tierMeta.stars)}</div>
                    <div class="gfc-name">${card.shortName}</div>
                    <div class="gfc-subline">${card.cardNo || 'No.000'} · ${tierMeta.label} ${shortRace}</div>
                  </div>
                </div>
              </div>
            </div>
          `;
          cardEl.addEventListener('click', () => {
            if (!flippedFlags[idx]) {
              autoFlipCancelled = true;
              flipCardAt(idx);
            } else {
              // Already flipped -> click to inspect full enlarged card artwork!
              this._openCardZoomModal(card.id, pulls.map((p) => p.card));
            }
          });
          grid.appendChild(cardEl);
          cardEls.push(cardEl);
        });

        const enterFaceDownStage = async () => {
          if (closed || enterFaceDownStage._started) return;
          enterFaceDownStage._started = true;
          // Transition seamlessly into the Layered Cosmic Nebula + Rotating Magic Circle + 2-2-1/1-Card Reveal!
          if (useThreeGacha) {
            try { this.threeGachaCine.stop(); } catch {}
          }
          // Ensure spark burst VFX canvas is live during card flips!
          if (!this._gachaVfxState) {
            try { this._startGachaVfxLoop(bestTier); } catch {}
          }
          overlay.classList.remove('is-three-gacha-mode');
          overlay.classList.add('is-layered-reveal-mode');
          this.dom.btnGachaSkip.classList.add('hidden');
          this.dom.gachaSwordScene.classList.add('hidden');
          this.dom.gachaCardsScene.classList.remove('hidden');
          if (flipTipEl) flipTipEl.classList.remove('hidden');
          this.dom.gachaCineBanner.textContent = '✦ 封印解放！點擊卡片翻開揭曉命運 ✦';
          this.dom.btnGachaFlipAll.classList.remove('hidden');

          // Deal face-down cards one by one from the radiant rift!
          for (let i = 0; i < cardEls.length; i++) {
            if (closed) return;
            cardEls[i].classList.add('is-dealt');
            try { if (NS.sound) NS.sound.starClick(); } catch {}
            await sleep(95);
          }

          // Clear deal animation lock so 3D flip stacking context stays crisp on iOS Safari & Chrome!
          await sleep(520);
          cardEls.forEach((cel) => cel.classList.add('is-deal-settled'));
          if (closed || autoFlipCancelled) return;

          // Sequential Tower-of-Saviors auto-flip reveal!
          for (let i = 0; i < cardEls.length; i++) {
            if (closed || autoFlipCancelled) return;
            if (!flippedFlags[i]) {
              flipCardAt(i);
              const pauseMs = pulls[i].tier === 'blackgold' ? 760 : 460;
              await sleep(pauseMs);
            }
          }
        };

        this.dom.btnGachaSkip.onclick = () => {
          if (skippedSword) return;
          skippedSword = true;
          NS.sound.gachaSealFlash(bestTier);
          this.dom.gachaFlashCurtain.classList.remove('is-flashing');
          void this.dom.gachaFlashCurtain.offsetWidth;
          this.dom.gachaFlashCurtain.classList.add('is-flashing');
          enterFaceDownStage();
        };

        this.dom.btnGachaFlipAll.onclick = async () => {
          autoFlipCancelled = true;
          for (let i = 0; i < cardEls.length; i++) {
            if (closed) return;
            if (!flippedFlags[i]) {
              flipCardAt(i);
              await sleep(140);
            }
          }
        };

        this.dom.btnGachaCineClose.onclick = () => {
          NS.sound.starClick();
          finishAndClose();
        };

        // Run Phase 1 (Sword Charging & Drawing Up) -> Phase 2 (Seal Liberation Flash) -> Phase 3 (Face-Down Cards)
        (async () => {
          const W = window.innerWidth;
          const H = window.innerHeight;

          // Phase 1A: Pedestal cracking & sword rumbling
          this.dom.gachaSwordScene.classList.add('is-charging');
          NS.sound.gachaSwordDraw(bestTier);
          this._spawnGachaVfxBurst(W * 0.5, H * 0.56, ['#fef08a', '#facc15', '#38bdf8'], 28, true);
          await sleep(420);
          if (closed || skippedSword) return;

          // Phase 1B: Turbo-speed spinning glowing magic crystal eruption!
          this.dom.gachaCineBanner.textContent = bestTier === 'blackgold'
            ? '✦ 魔法水晶耀眼暴走・黑金神卡降臨！！ ✦'
            : '✦ 魔法水晶高速旋轉解放・召喚神靈！！ ✦';
          this.dom.gachaSwordScene.classList.remove('is-charging');
          this.dom.gachaSwordScene.classList.add('is-drawing');
          if (useThreeGacha) this.threeGachaCine.triggerSwordDraw();
          if (this._gachaVfxState) this._gachaVfxState.rayAlpha = 0.65;
          triggerShake();
          this._spawnGachaVfxBurst(
            W * 0.5,
            H * 0.52,
            bestTier === 'blackgold' ? ['#fef08a', '#c084fc', '#ffffff', '#facc15'] : ['#ffffff', '#fef08a', '#38bdf8'],
            64,
            true
          );
          await sleep(1020);
          if (closed || skippedSword) return;

          // Phase 2: Full-screen blinding Seal Flash Explosion!
          NS.sound.gachaSealFlash(bestTier);
          triggerShake();
          this._spawnGachaVfxBurst(
            W * 0.5,
            H * 0.48,
            bestTier === 'blackgold' ? ['#ffffff', '#facc15', '#c084fc', '#e879f9'] : ['#ffffff', '#fef08a', '#facc15'],
            95,
            true
          );
          this.dom.gachaFlashCurtain.classList.add('is-flashing');
          await sleep(340);
          if (closed || skippedSword) return;

          // Phase 3: While flash curtain peaks, swap seamlessly to Face-Down Cards Stage!
          if (this._gachaVfxState) this._gachaVfxState.rayAlpha = 0.24;
          enterFaceDownStage();
        })();
      });
    }

    _initCelestialHubSystems() {
      if (this._celestialHubWired) return;
      this._celestialHubWired = true;
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this._stopGachaVfxLoop();
          if (this.titleFxRafId) {
            cancelAnimationFrame(this.titleFxRafId);
            this.titleFxRafId = null;
          }
          if (this.threeGachaAltar && typeof this.threeGachaAltar.stop === 'function') {
            this.threeGachaAltar.stop();
          }
        }
      });

      // 1. Stamina State (120/120 with 5-minute auto-regen)
      this.maxStamina = 120;
      const savedStam = (() => {
        try { return JSON.parse(localStorage.getItem('aether_stamina_v1') || 'null'); } catch { return null; }
      })();
      this.stamina = savedStam && typeof savedStam.val === 'number' ? Math.min(this.maxStamina, Math.max(0, savedStam.val)) : 120;
      this.staminaUpdatedAt = (savedStam && savedStam.ts) || Date.now();

      // 2. Daily Quests Claim State (reset per calendar day)
      const todayKey = new Date().toISOString().slice(0, 10);
      const savedQuests = (() => {
        try { return JSON.parse(localStorage.getItem('aether_daily_quests_v1') || 'null'); } catch { return null; }
      })();
      this.dailyQuestsClaimed = (savedQuests && savedQuests.day === todayKey && savedQuests.claimed) ? savedQuests.claimed : {};
      this.dailyQuestsDay = todayKey;

      const saveStamina = () => {
        try { localStorage.setItem('aether_stamina_v1', JSON.stringify({ val: this.stamina, ts: this.staminaUpdatedAt })); } catch {}
      };
      this._syncStaminaHud = () => {
        const now = Date.now();
        const intervalMs = 5 * 60 * 1000;
        if (this.stamina < this.maxStamina) {
          const gained = Math.floor((now - this.staminaUpdatedAt) / intervalMs);
          if (gained > 0) {
            this.stamina = Math.min(this.maxStamina, this.stamina + gained);
            this.staminaUpdatedAt += gained * intervalMs;
            saveStamina();
          }
        } else {
          this.staminaUpdatedAt = now;
        }
        const valEl = document.getElementById('hub-stamina-val');
        const tmrEl = document.getElementById('hub-stamina-timer');
        if (valEl) valEl.textContent = `${this.stamina}/${this.maxStamina}`;
        if (tmrEl) {
          if (this.stamina >= this.maxStamina) {
            tmrEl.textContent = '體力已滿';
          } else {
            const remSec = Math.max(0, Math.ceil((intervalMs - (now - this.staminaUpdatedAt)) / 1000));
            const mm = String(Math.floor(remSec / 60)).padStart(2, '0');
            const ss = String(remSec % 60).padStart(2, '0');
            tmrEl.textContent = `${mm}:${ss}`;
          }
        }
      };
      this._syncStaminaHud();
      if (!this._staminaIntervalId) {
        this._staminaIntervalId = setInterval(() => this._syncStaminaHud(), 1000);
      }

      // 3. Wire Side Wings, Hex Elemental Trials, Sortie CTA & Classic Map Toggle
      const bindClick = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
      };
      bindClick('btn-hub-daily-quests', () => { NS.sound.starClick(); this._openHubUtility('quests'); });
      bindClick('btn-hub-mail', () => { NS.sound.starClick(); this._openHubUtility('quests'); });
      bindClick('btn-hub-leaderboard', () => { NS.sound.starClick(); this._openHubUtility('leaderboard'); });
      bindClick('btn-hub-notice', () => { NS.sound.starClick(); this._openHubUtility('notice'); });
      bindClick('btn-side-gacha', () => { NS.sound.starClick(); this.openHubModal('gacha'); });
      bindClick('btn-side-bag', () => { NS.sound.starClick(); this.openHubModal('bag'); });

      bindClick('btn-toggle-classic-map', () => {
        NS.sound.starClick();
        const hub = document.getElementById('celestial-spire-hub');
        const classic = document.getElementById('classic-world-map-wrap');
        if (hub) hub.classList.add('hidden');
        if (classic) classic.classList.remove('hidden');
      });
      bindClick('btn-back-celestial-hub', () => {
        NS.sound.starClick();
        const hub = document.getElementById('celestial-spire-hub');
        const classic = document.getElementById('classic-world-map-wrap');
        if (classic) classic.classList.add('hidden');
        if (hub) hub.classList.remove('hidden');
      });

      bindClick('btn-hub-quick-sortie', () => {
        NS.sound.starClick();
        if (this.stamina >= 10) {
          this.stamina -= 10;
          saveStamina();
          this._syncStaminaHud();
        }
        const frontier = this._getCurrentFrontierTarget();
        this.dom.chapterModal.classList.add('hidden');
        this.startStage(frontier.chIdx, frontier.stIdx, true);
      });

      document.querySelectorAll('.csh-hex-btn[data-trial-el]').forEach((btn) => {
        btn.addEventListener('click', () => {
          NS.sound.starClick();
          const elKey = btn.dataset.trialEl;
          if (elKey === 'soul') {
            this.dom.chapterModal.classList.add('hidden');
            this.startSpecialStage('special_soulstone');
            return;
          }
          // Map each element to its signature chapter biome so players can jump right into elemental trials!
          const elChapterMap = { dark: 0, wood: 1, fire: 2, light: 3, water: 4 };
          const chIdx = elChapterMap[elKey] !== undefined ? elChapterMap[elKey] : 0;
          this.selectedModalChapterIdx = chIdx;
          this.mapSubView = 'stages';
          this._renderHubModal();
        });
      });

      const utilModal = document.getElementById('hub-utility-modal');
      bindClick('btn-hum-close', () => { if (utilModal) utilModal.classList.add('hidden'); });
      if (utilModal) {
        utilModal.addEventListener('click', (e) => {
          if (e.target === utilModal) utilModal.classList.add('hidden');
        });
      }
    }

    _getCurrentFrontierTarget() {
      const chapters = NS.CHAPTERS || [];
      const cleared = this.clearedChapters || {};

      // 1. Prefer the stage immediately AFTER the most recently cleared main-story stage (e.g. cleared 1-2 -> show 1-3!)
      let latest = null;
      for (let ci = 0; ci < chapters.length; ci++) {
        const stages = chapters[ci].stages || [];
        for (let si = 0; si < stages.length; si++) {
          const st = stages[si];
          const rec = st && cleared[st.id];
          if (!rec) continue;
          const ts = typeof rec.clearedAt === 'number' ? rec.clearedAt : 0;
          if (!latest || ts > latest.ts || (ts === latest.ts && (ci > latest.ci || (ci === latest.ci && si > latest.si)))) {
            latest = { ci, si, ts };
          }
        }
      }
      if (latest) {
        const curChStages = (chapters[latest.ci] && chapters[latest.ci].stages) || [];
        if (latest.si + 1 < curChStages.length) {
          return { chIdx: latest.ci, stIdx: latest.si + 1, label: `${latest.ci + 1}-${latest.si + 2}` };
        }
        if (latest.ci + 1 < chapters.length && ((chapters[latest.ci + 1] && chapters[latest.ci + 1].stages) || []).length > 0) {
          return { chIdx: latest.ci + 1, stIdx: 0, label: `${latest.ci + 2}-1` };
        }
        return { chIdx: latest.ci, stIdx: latest.si, label: `${latest.ci + 1}-${latest.si + 1}` };
      }

      // 2. Fallback: first uncleared stage (fresh save -> 1-1)
      for (let ci = 0; ci < chapters.length; ci++) {
        const stages = chapters[ci].stages || [];
        for (let si = 0; si < stages.length; si++) {
          const st = stages[si];
          if (!st || !cleared[st.id]) {
            return { chIdx: ci, stIdx: si, label: `${ci + 1}-${si + 1}` };
          }
        }
      }
      return { chIdx: 0, stIdx: 0, label: '1-1' };
    }

    _getDailyQuestsList() {
      const clearedCount = this.clearedChapters ? Object.keys(this.clearedChapters).length : 0;
      const ownedCount = this.unlockedCards ? this.unlockedCards.size : 0;
      const bestTower = this.towerBestFloor || 0;
      const maxC = this.maxComboRecord || 0;
      return [
        { id: 'q_login', title: '每日登入聖塔報到', desc: '踏入星穹聖塔領取今日召喚師補給', cur: 1, req: 1, rewardStones: 5 },
        { id: 'q_stage', title: '通關任意主線關卡', desc: '完成至少 1 關十大封印試煉（防秒殺實戰）', cur: Math.min(1, clearedCount), req: 1, rewardStones: 5 },
        { id: 'q_combo', title: '手轉連擊達人（6+ Combo）', desc: '在戰鬥中達成單回合 6 Combo 以上連擊', cur: Math.min(6, maxC), req: 6, rewardStones: 8 },
        { id: 'q_tower', title: '無盡星穹塔探險', desc: '挑戰無盡星穹塔並突破第 1 層以上', cur: Math.min(1, bestTower), req: 1, rewardStones: 10 },
        { id: 'q_collect', title: '圖鑑收藏家（持有 15 張以上）', desc: '收集來自各封印的英雄與魔物卡片', cur: Math.min(15, ownedCount), req: 15, rewardStones: 8 }
      ];
    }

    _renderCelestialSealArc() {
      this._syncStaminaHud && this._syncStaminaHud();
      const track = document.getElementById('seal-arc-track');
      if (!track) return;

      const chapters = NS.CHAPTERS || [];
      const frontier = this._getCurrentFrontierTarget();
      const currentSealNum = Math.min(10, frontier.chIdx + 1);

      const progEl = document.getElementById('csh-seal-progress');
      if (progEl) progEl.textContent = `第 ${currentSealNum} / ${chapters.length || 10} 重封印`;

      const sortieSub = document.getElementById('csh-sortie-sub');
      if (sortieSub) sortieSub.textContent = `繼續冒險 ${frontier.label} ▸`;

      // Update Daily Quest red dots
      const quests = this._getDailyQuestsList();
      const hasClaimable = quests.some((q) => q.cur >= q.req && !(this.dailyQuestsClaimed && this.dailyQuestsClaimed[q.id]));
      ['quest-red-dot', 'hub-mail-dot'].forEach((id) => {
        const dot = document.getElementById(id);
        if (dot) dot.classList.toggle('hidden', !hasClaimable);
      });

      // Render 1..10 curved celestial arc nodes
      const arcElements = ['water', 'wood', 'fire', 'dark', 'water', 'light', 'light', 'dark', 'fire', 'dark'];
      const arcIcons = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
      track.innerHTML = '';

      for (let i = 0; i < Math.min(10, chapters.length); i++) {
        const ch = chapters[i];
        const t = i / 9; // 0..1
        const xPct = 6.5 + t * 87;
        const yPct = 82 - Math.sin(t * Math.PI) * 62; // Parabolic celestial arc hugging spire pinnacle!
        const stages = ch.stages || [];
        let chCleared = 0;
        for (let si = 0; si < stages.length; si++) {
          const st = stages[si];
          if (st && this.clearedChapters && this.clearedChapters[st.id]) chCleared++;
        }
        const isCleared = stages.length > 0 && chCleared >= stages.length;
        const isCurrent = i === frontier.chIdx;
        const isUnlocked = i <= frontier.chIdx + 1 || chCleared > 0 || i < 5;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `seal-arc-node el-${arcElements[i]} ${isCleared ? 'is-cleared' : ''} ${isCurrent ? 'is-current' : ''} ${!isUnlocked ? 'is-locked' : ''}`;
        btn.style.left = `${xPct.toFixed(1)}%`;
        btn.style.top = `${yPct.toFixed(1)}%`;
        btn.title = `第 ${i + 1} 封印《${ch.shortTitle || ch.title}》（已通關 ${chCleared}/${stages.length} 關）`;
        const orbInner = !isUnlocked
          ? `<img class="san-lock-img" src="assets/hub_ui/seal_lock.png?v=20261226_76" alt="未解鎖" draggable="false" loading="lazy" decoding="async" />`
          : isCurrent
            ? `<img class="san-star-img" src="assets/hub_ui_v2/seal_star_v2.png?v=20261227_152" alt="當前封印" draggable="false" loading="lazy" decoding="async" />`
            : `<span class="san-orb-digit">${arcIcons[i]}</span>`;
        btn.innerHTML = `
          <span class="san-num">${i + 1}</span>
          <span class="san-orb">${orbInner}</span>
        `;
        btn.addEventListener('click', () => {
          NS.sound.starClick();
          this.selectedModalChapterIdx = i;
          this.mapSubView = 'stages';
          this._renderHubModal();
        });
        track.appendChild(btn);
      }
    }

    _openHubUtility(mode) {
      if (mode === 'quests' && NS.onboarding && !NS.onboarding.guardFeature('quests', this)) {
        return;
      }
      const modal = document.getElementById('hub-utility-modal');
      const title = document.getElementById('hum-title');
      const body = document.getElementById('hum-body');
      if (!modal || !title || !body) return;

      if (mode === 'quests') {
        title.textContent = '📜 聖塔每日任務・領取魔法石';
        const quests = this._getDailyQuestsList();
        body.innerHTML = quests.map((q) => {
          const claimed = !!(this.dailyQuestsClaimed && this.dailyQuestsClaimed[q.id]);
          const ready = q.cur >= q.req && !claimed;
          return `
            <div class="hum-quest-row ${ready ? 'is-ready' : ''} ${claimed ? 'is-claimed' : ''}">
              <div class="hqr-info">
                <strong>${q.title}</strong>
                <small>${q.desc}（${q.cur} / ${q.req}）</small>
              </div>
              <button type="button" class="gothic-btn ${ready ? 'gold-btn' : 'secondary-btn'} hqr-btn" data-claim-quest="${q.id}" ${ready ? '' : 'disabled'}>
                ${claimed ? '✅ 已領取' : ready ? `領取 <img class="magic-stone-ico" src="assets/gacha_crystal/magic_stone_crystal.webp?v=20261227_145" alt="石" draggable="false" loading="lazy" decoding="async" />+${q.rewardStones}` : `<img class="magic-stone-ico" src="assets/gacha_crystal/magic_stone_crystal.webp?v=20261227_145" alt="石" draggable="false" loading="lazy" decoding="async" />+${q.rewardStones}`}
              </button>
            </div>
          `;
        }).join('');
        body.querySelectorAll('[data-claim-quest]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const qid = btn.dataset.claimQuest;
            const q = quests.find((item) => item.id === qid);
            if (!q || (this.dailyQuestsClaimed && this.dailyQuestsClaimed[qid])) return;
            this.dailyQuestsClaimed[qid] = true;
            try { localStorage.setItem('aether_daily_quests_v1', JSON.stringify({ day: this.dailyQuestsDay, claimed: this.dailyQuestsClaimed })); } catch {}
            this.magicStones = (this.magicStones || 0) + q.rewardStones;
            this._saveMagicStones && this._saveMagicStones();
            this._updateBackpackBadges && this._updateBackpackBadges();
            NS.sound.cardDrop();
            this._renderCelestialSealArc();
            this._openHubUtility('quests');
          });
        });
      } else if (mode === 'leaderboard') {
        title.textContent = '👑 星穹殿堂排行榜・戰績總覽';
        const clearedCount = this.clearedChapters ? Object.keys(this.clearedChapters).length : 0;
        const ownedCount = this.unlockedCards ? this.unlockedCards.size : 0;
        const myScore = clearedCount * 1200 + (this.towerBestFloor || 0) * 1800 + (this.maxComboRecord || 0) * 450 + ownedCount * 120;
        const rows = [
          { rank: 1, name: '星穹塔皇・奧林匹亞', floor: '15/15 層', combo: '18 Combo', score: 98400 },
          { rank: 2, name: '熾焰神手・紅蓮', floor: '14/15 層', combo: '16 Combo', score: 86200 },
          { rank: 3, name: '永夜編隊師・艾莉絲', floor: '12/15 層', combo: '15 Combo', score: 71500 },
          { rank: '我', name: '星穹召喚師（您）', floor: `${this.towerBestFloor || 0}/15 層`, combo: `${this.maxComboRecord || 0} Combo`, score: myScore, isSelf: true }
        ];
        body.innerHTML = `
          <div class="hum-lb-list">
            ${rows.map((r) => `
              <div class="hum-lb-row ${r.isSelf ? 'is-self' : ''}">
                <span class="hlr-rank">${r.rank}</span>
                <div class="hlr-main"><strong>${r.name}</strong><small>無盡塔 ${r.floor}・最高 ${r.combo}</small></div>
                <b class="hlr-score">${r.score.toLocaleString()} 分</b>
              </div>
            `).join('')}
          </div>
        `;
      } else {
        title.textContent = '📣 星穹聖塔重大改版・神魔級深度攻略';
        body.innerHTML = `
          <div class="hum-notice-card">
            <h4>⚔ 戰鬥策略全面升級（告別無腦秒殺）</h4>
            <ul>
              <li><b>技能鋪路、轉珠決勝</b>：主動技直傷上限改為輔助削血，且敵方護盾會抵擋直傷，真正爆發需靠手轉高 Combo 與強化珠！</li>
              <li><b>進場存技（洗 CD）節奏</b>：進關初始為 CD 2～4，前波請善用鎖定單體敵人與心珠回復累積技能。</li>
              <li><b>全新神魔敵技</b>：新增第 4 關「🚫 禁消指定屬性盾」與第 6 關「💎 累積消珠盾」，加上拼圖盾與高難 Combo 盾，考驗組隊與路徑規劃！</li>
              <li><b>極簡星空戰鬥介面＋十大封印星軌主大廳</b>：支援一鍵「出擊」、六大屬性試煉入口與每日任務領石。</li>
            </ul>
          </div>
        `;
      }
      modal.classList.remove('hidden');
    }

    _renderWorldMapNodes() {
      this._renderCelestialSealArc();
      // Exact visual coordinates matching our Gemini 9:16 World Map v2 illustrations (Ref 1 & Ref 2)!
      const realmLowerCoords = [
        { left: '50%', top: '50%', seal: '第一封印', el: 'dark', isCentral: true },
        { left: '20%', top: '69%', seal: '第二封印', el: 'wood' },
        { left: '20%', top: '31%', seal: '第三封印', el: 'fire' },
        { left: '80%', top: '69%', seal: '第四封印', el: 'light' },
        { left: '80%', top: '31%', seal: '主塔・第五封印', el: 'water' }
      ];
      const realmUpperCoords = [
        { left: '20%', top: '66%', seal: '第六封印・黑金', el: 'light' },
        { left: '20%', top: '33%', seal: '第七封印・黑金', el: 'dark' },
        { left: '80%', top: '33%', seal: '第八封印・黑金', el: 'fire' },
        { left: '80%', top: '66%', seal: '第九封印・黑金', el: 'wood' },
        { left: '50%', top: '49%', seal: '第十封印・百關之巔', el: 'dark', isCentral: true }
      ];

      const isUpper = this.worldMapRealm === 1 && NS.CHAPTERS.length > 5;
      if (this.dom.hubRealmBanner) {
        this.dom.hubRealmBanner.textContent = isUpper ? '神域上界・6-10封印' : '星穹下界・1-5封印';
      }
      if (this.dom.towerBestFloorPill) {
        this.dom.towerBestFloorPill.textContent = `每層3選1聖遺物・最高 ${this.towerBestFloor || 0}/${NS.TOWER_MAX_FLOORS || 15} 層`;
      }
      if (this.dom.btnRealmLower) this.dom.btnRealmLower.classList.toggle('active', !isUpper);
      if (this.dom.btnRealmUpper) this.dom.btnRealmUpper.classList.toggle('active', isUpper);
      // Swap between our two bespoke 9:16 Gemini painted World Maps!
      if (this.dom.worldMapImg && NS.WORLD_MAP_URLS) {
        const mapSrc = isUpper
          ? (NS.WORLD_MAP_URLS.upperOverride || NS.WORLD_MAP_URLS.upper)
          : (NS.WORLD_MAP_URLS.lowerOverride || NS.WORLD_MAP_URLS.lower);
        if (mapSrc) this.dom.worldMapImg.src = mapSrc;
      }

      const offset = isUpper ? 5 : 0;
      const coords = isUpper ? realmUpperCoords : realmLowerCoords;
      const slice = NS.CHAPTERS.slice(offset, offset + 5);

      this.dom.worldMapNodes.innerHTML = '';
      if (this.dom.worldMapQuickbar) this.dom.worldMapQuickbar.innerHTML = '';
      slice.forEach((ch, localIdx) => {
        const idx = offset + localIdx;
        const pos = coords[localIdx] || coords[0];
        const elMeta = NS.ELEMENTS[pos.el];
        const clearedCount = ch.stages.filter((s) => this.clearedChapters[s.id]).length;
        const isCurrent = !this.specialStageId && idx === this.chapterIndex;
        const lvMin = ch.stages[0].recommendedLv || 1;
        const lvMax = ch.stages[9].recommendedLv || 19;
        const usePurpleRing = isCurrent || (isUpper && localIdx === 4);
        const ringImg = usePurpleRing
          ? 'assets/world_map_v2/wm_node_ring_purple.webp?v=20261227_158'
          : 'assets/world_map_v2/wm_node_ring_gold.webp?v=20261227_158';

        const node = document.createElement('button');
        node.type = 'button';
        node.className = `map-region-pin is-wm-v2-pin pin-${pos.el} ${pos.isCentral ? 'is-central-spire' : ''} ${isCurrent ? 'is-active-region' : ''} ${usePurpleRing ? 'is-purple-ring' : ''}`;
        node.style.left = pos.left;
        node.style.top = pos.top;
        node.innerHTML = `
          <div class="mp-medallion is-ai-ring">
            <img class="mp-boss-img" src="${ch.bossPortrait}" alt="${ch.bossName}" loading="lazy" decoding="async" />
            <img class="mp-ring-frame" src="${ringImg}" alt="" draggable="false" aria-hidden="true" loading="lazy" decoding="async" />
            <span class="mp-el-badge" style="background:${elMeta.color}">${elMeta.name}</span>
            ${isCurrent ? '<span class="mp-here-tag">目前所在</span>' : ''}
          </div>
          <div class="mp-plaque is-ai-plaque">
            <div class="mp-seal">${pos.seal}・Lv.${lvMin}-${lvMax}</div>
            <div class="mp-title">${ch.shortTitle}</div>
            <div class="mp-prog">${clearedCount} / 10 關${clearedCount >= 10 ? ' ★全破' : ' ▸'}</div>
          </div>
        `;
        const openRegion = () => {
          NS.sound.starClick();
          this.modalChapterIndex = idx;
          this.mapSubView = 'region';
          this._renderHubModal();
        };
        node.addEventListener('click', openRegion);
        this.dom.worldMapNodes.appendChild(node);

        // Also render 5-Region Tower of Saviors Quick-Jump Seal Crest Bar below the map!
        if (this.dom.worldMapQuickbar) {
          const qb = document.createElement('button');
          qb.type = 'button';
          qb.className = `wm-quick-seal ${isCurrent ? 'is-active' : ''}`;
          qb.innerHTML = `
            <img src="${ch.bossPortrait}" alt="${ch.shortTitle}" loading="lazy" decoding="async" />
            <div class="wmq-meta">
              <div class="wmq-top"><span class="wmq-el" style="background:${elMeta.color}">${elMeta.name}</span><b>${ch.roman}. ${ch.shortTitle}</b></div>
              <small>${clearedCount}/10 關・推薦 Lv.${lvMin}+</small>
            </div>
          `;
          qb.addEventListener('click', openRegion);
          this.dom.worldMapQuickbar.appendChild(qb);
        }
      });
    }

    _applyTeamChange() {
      this._saveTeamIds();
      if (Array.isArray(this.teamPresets) && this.teamPresets[this.activeTeamPresetIdx]) {
        this.teamPresets[this.activeTeamPresetIdx].teamIds = this.teamIds.slice(0, 6);
        this.teamPresets[this.activeTeamPresetIdx].teamCrafts = NS.normalizeTeamCrafts ? NS.normalizeTeamCrafts(this.teamCrafts) : this.teamCrafts;
        if (NS.saveTeamPresets) NS.saveTeamPresets(this.teamPresets);
      }
      this.heroes = this.teamIds.map((instKey, idx) => {
        const baseId = NS.getBaseCardId(instKey);
        const base = NS.CARD_CATALOG[baseId] || NS.HEROES[idx];
        return this._buildHeroInstance(base, idx, instKey);
      });
      if (!this.teamIds.includes(this.fusionHeroId)) {
        this.fusionHeroId = this.teamIds[0];
      }
      this._recalcPartyVitals(false);
      this._renderParty();
      this._renderBuffs();
      this.log(`👥 隊伍已更新！目前隊長：【${this.heroes[0].name}】＋戰友【${this.heroes[5].name}】`, 'gold');
    }

    /* =======================================================
       CARD FILTER & MULTI-SORT ENGINE (TEAM BUILDER + FUSION)
       ======================================================= */
    _bindCardFilterToolbar({ state, elGroup, rarityGroup, sortSelect, dirBtn, onChange }) {
      const updateDirLabel = () => {
        if (!dirBtn) return;
        if (state.sort === 'cardNo') {
          dirBtn.textContent = state.dir === 'asc' ? '↑ 編號小→大' : '↓ 編號大→小';
        } else {
          dirBtn.textContent = state.dir === 'desc' ? '↓ 高→低' : '↑ 低→高';
        }
      };
      if (elGroup) {
        elGroup.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-el]');
          if (!btn) return;
          state.el = btn.dataset.el;
          elGroup.querySelectorAll('.dex-pill').forEach((b) => b.classList.toggle('active', b === btn));
          NS.sound.starClick();
          onChange();
        });
      }
      if (rarityGroup) {
        rarityGroup.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-rarity]');
          if (!btn) return;
          state.rarity = btn.dataset.rarity;
          rarityGroup.querySelectorAll('.dex-pill').forEach((b) => b.classList.toggle('active', b === btn));
          NS.sound.starClick();
          onChange();
        });
      }
      if (sortSelect) {
        sortSelect.addEventListener('change', () => {
          state.sort = sortSelect.value;
          // Card number naturally defaults to ascending (No.001 -> No.120); power/level/rarity/skill default to descending
          state.dir = state.sort === 'cardNo' ? 'asc' : 'desc';
          updateDirLabel();
          NS.sound.starClick();
          onChange();
        });
      }
      if (dirBtn) {
        dirBtn.addEventListener('click', () => {
          state.dir = state.dir === 'desc' ? 'asc' : 'desc';
          updateDirLabel();
          NS.sound.swap();
          onChange();
        });
        updateDirLabel();
      }
    }

    _resetCardFilterToolbar(state, { elGroup, rarityGroup, sortSelect, dirBtn }, onChange) {
      state.el = 'all';
      state.rarity = 'all';
      if (elGroup) {
        elGroup.querySelectorAll('.dex-pill').forEach((b) => b.classList.toggle('active', b.dataset.el === 'all'));
      }
      if (rarityGroup) {
        rarityGroup.querySelectorAll('.dex-pill').forEach((b) => b.classList.toggle('active', b.dataset.rarity === 'all'));
      }
      if (sortSelect && dirBtn) {
        // Keep user's sort preference or reset only filters so they immediately see their cards
      }
      NS.sound.starClick();
      onChange();
    }

    _getCardNumber(card) {
      if (!card) return 999;
      if (typeof card.cardNum === 'number' && card.cardNum > 0) return card.cardNum;
      const m = String(card.cardNo || '').match(/\d+/);
      return m ? parseInt(m[0], 10) : 999;
    }

    _getRarityRank(card, evolved = false) {
      const tier = NS.getCardRarityTier(card, evolved);
      if (tier.key === 'blackgold') return 4;
      if (tier.key === 'ssr') return 3;
      if (tier.key === 'sr') return 2;
      return 1;
    }

    _getCardSkillRating(baseCard, inst) {
      const card = baseCard || inst || {};
      const evolved = !!(inst && inst.evolved);
      const tier = NS.getCardRarityTier(card, evolved);
      let score = tier.key === 'blackgold' ? 30 : tier.key === 'ssr' ? 22 : tier.key === 'sr' ? 14 : 6;
      if (evolved) score += 6;

      // Multi-choice active skill kit depth
      const skillsArr = Array.isArray(card.skills) ? card.skills : [];
      if (skillsArr.length >= 3) score += 14;
      else if (skillsArr.length === 2) score += 8;
      else score += 3;

      // Cooldown efficiency (shorter CD = stronger)
      const effCd = (inst && inst.cdMax) || card.cdMax || 7;
      score += Math.max(0, Math.min(13, (12 - effCd) * 1.55));

      // Scan active skill text for high-impact mechanics
      const textBlob = [
        card.skillName || '',
        card.skillTag || '',
        card.skillDesc || '',
        ...skillsArr.map((s) => `${s.name || ''} ${s.tag || ''} ${s.desc || ''}`)
      ].join(' ');
      if (/全盤|整盤|30\s*顆|全版/.test(textBlob)) score += 8;
      if (/無視|破盾|貫穿|淨化|解盾|強化盾/.test(textBlob)) score += 6;
      if (/(3\.?\d*x|2\.5x|2\.?\d*x|倍攻|增傷|爆發|界王)/.test(textBlob)) score += 6;
      else if (/1\.?\d*x|額外|強化/.test(textBlob)) score += 3;
      if (/延遲|停滯|凍結|控場|秒/.test(textBlob)) score += 5;
      if (/回復|治癒|減傷|護盾|不死|鎖血/.test(textBlob)) score += 3;

      // Leader skill contribution
      const lRule = card.leaderRule || {};
      const lAtk = Number(lRule.teamAtk || 0);
      if (lAtk >= 3.5) score += 8;
      else if (lAtk >= 3.0) score += 5;
      else if (lAtk >= 2.4) score += 3;

      // Skill level & evolved power bonus
      const slv = (inst && inst.skillLv) || 1;
      score += Math.min(12, (slv - 1) * 1.45);

      const finalScore = Math.max(10, Math.min(100, Math.round(score)));
      let grade = 'C';
      let gradeKey = 'c';
      if (finalScore >= 86) { grade = 'SS'; gradeKey = 'ss'; }
      else if (finalScore >= 72) { grade = 'S'; gradeKey = 's'; }
      else if (finalScore >= 56) { grade = 'A'; gradeKey = 'a'; }
      else if (finalScore >= 40) { grade = 'B'; gradeKey = 'b'; }
      return { score: finalScore, grade, gradeKey };
    }

    _getCardPowerScore(inst, skillScore) {
      if (!inst) return 0;
      return Math.round((inst.hp || 0) * 0.35 + (inst.atk || 0) * 1.65 + (inst.rcv || 0) * 0.85 + (skillScore || 0) * 18);
    }

    _formatCardMetricBadge(sortKey, inst, skillRating, power) {
      if (sortKey === 'atk') {
        return `<span class="card-metric-pill grade-${skillRating.gradeKey}">⚔ ATK ${(inst.atk || 0).toLocaleString()}</span>`;
      }
      if (sortKey === 'power') {
        return `<span class="card-metric-pill grade-${skillRating.gradeKey}">🛡 戰力 ${power.toLocaleString()}</span>`;
      }
      if (sortKey === 'skillLv') {
        return `<span class="card-metric-pill grade-${skillRating.gradeKey}">🔥 技Lv.${inst.skillLv}・CD ${inst.cdMax}</span>`;
      }
      if (sortKey === 'level') {
        return `<span class="card-metric-pill grade-${skillRating.gradeKey}">⬆ Lv.${inst.level}・技評 ${skillRating.grade}</span>`;
      }
      return `<span class="card-metric-pill grade-${skillRating.gradeKey}">⚡ 技評 ${skillRating.grade}・${skillRating.score}</span>`;
    }

    _sortPlayableEntries(entries, filterState) {
      const sortKey = filterState.sort || 'default';
      const mult = filterState.dir === 'asc' ? 1 : -1;
      return entries.slice().sort((a, b) => {
        if (sortKey === 'default') {
          const aTeam = a.teamPos !== -1 ? a.teamPos : 999;
          const bTeam = b.teamPos !== -1 ? b.teamPos : 999;
          if (aTeam !== bTeam) return aTeam - bTeam;
          return (a.origIdx - b.origIdx) * (filterState.dir === 'asc' ? -1 : 1);
        }
        let diff = 0;
        if (sortKey === 'rarity') {
          diff = a.rarityRank - b.rarityRank || a.skillRating.score - b.skillRating.score || a.inst.level - b.inst.level;
        } else if (sortKey === 'level') {
          diff = a.inst.level - b.inst.level || a.rarityRank - b.rarityRank || a.power - b.power;
        } else if (sortKey === 'skill') {
          diff = a.skillRating.score - b.skillRating.score || a.inst.skillLv - b.inst.skillLv || a.rarityRank - b.rarityRank;
        } else if (sortKey === 'skillLv') {
          diff = a.inst.skillLv - b.inst.skillLv || a.skillRating.score - b.skillRating.score || a.inst.level - b.inst.level;
        } else if (sortKey === 'atk') {
          diff = (a.inst.atk || 0) - (b.inst.atk || 0) || a.power - b.power;
        } else if (sortKey === 'power') {
          diff = a.power - b.power || a.rarityRank - b.rarityRank;
        } else if (sortKey === 'cardNo') {
          diff = a.cardNum - b.cardNum;
        }
        if (diff !== 0) return diff * mult;
        return a.cardNum - b.cardNum;
      });
    }

    _getFilteredFusionBackpack(targetHero) {
      const f = this.fusionS2Filter;
      const entries = this.backpack.map((card, origIdx) => {
        const catEntry = (card.cardId && NS.CARD_CATALOG && NS.CARD_CATALOG[card.cardId]) || null;
        const tier = NS.getCardRarityTier(catEntry || card, false);
        const rarityRank = tier.key === 'blackgold' ? 4 : tier.key === 'ssr' ? 3 : tier.key === 'sr' ? 2 : 1;
        const isUniversal = !!(card.isUniversalMat || card.cardId === 'card_cny_golden_ram' || (catEntry && catEntry.isUniversalMat));
        const sameEl = isUniversal || !!(targetHero && card.element === targetHero.element);
        const isCnyTarget = !!(targetHero && targetHero.isCnyDeity);
        const expMult = isUniversal ? (isCnyTarget ? 2.0 : 1.5) : (sameEl ? 1.5 : 1);
        const expYield = Math.round(card.expVal * expMult);
        const skillExpYield = Math.round(card.skillExpVal * (sameEl ? 2 : 1));
        const skillRating = catEntry
          ? this._getCardSkillRating(catEntry, null)
          : { score: Math.min(95, rarityRank * 18 + Math.round((card.skillExpVal || 0) * 0.4)), grade: rarityRank >= 4 ? 'SS' : rarityRank === 3 ? 'S' : rarityRank === 2 ? 'A' : 'B', gradeKey: rarityRank >= 4 ? 'ss' : rarityRank === 3 ? 's' : rarityRank === 2 ? 'a' : 'b' };
        const cardNum = catEntry ? this._getCardNumber(catEntry) : 999;
        return { card, origIdx, catEntry, tier, rarityRank, sameEl, expYield, skillExpYield, skillRating, cardNum };
      });

      const filtered = entries.filter((e) => {
        if (f.el === 'same') {
          if (!e.sameEl) return false;
        } else if (f.el !== 'all' && e.card.element !== f.el) {
          return false;
        }
        if (f.rarity !== 'all' && e.tier.key !== f.rarity) return false;
        return true;
      });

      const sortKey = f.sort || 'default';
      const mult = f.dir === 'asc' ? 1 : -1;
      filtered.sort((a, b) => {
        let diff = 0;
        if (sortKey === 'default') {
          diff = (a.sameEl ? 1 : 0) - (b.sameEl ? 1 : 0) || a.skillExpYield - b.skillExpYield || a.expYield - b.expYield || a.rarityRank - b.rarityRank;
        } else if (sortKey === 'exp') {
          diff = a.expYield - b.expYield || a.skillExpYield - b.skillExpYield;
        } else if (sortKey === 'skillExp') {
          diff = a.skillExpYield - b.skillExpYield || a.expYield - b.expYield;
        } else if (sortKey === 'rarity') {
          diff = a.rarityRank - b.rarityRank || a.expYield - b.expYield;
        } else if (sortKey === 'skill') {
          diff = a.skillRating.score - b.skillRating.score || a.rarityRank - b.rarityRank;
        } else if (sortKey === 'count') {
          diff = a.card.count - b.card.count || a.expYield - b.expYield;
        } else if (sortKey === 'cardNo') {
          diff = a.cardNum - b.cardNum;
        }
        if (diff !== 0) return diff * mult;
        return a.origIdx - b.origIdx;
      });

      return { totalKinds: entries.length, filtered };
    }

    _renderHubPartyView() {
      const mode = this.tbSubMode === 'crafts' ? 'crafts' : 'cards';
      const craftEqCount = Array.isArray(this.teamCrafts) ? this.teamCrafts.filter(Boolean).length : 0;
      if (this.dom.tbModeCards) {
        this.dom.tbModeCards.classList.toggle('is-active', mode === 'cards');
        this.dom.tbModeCards.setAttribute('aria-selected', mode === 'cards' ? 'true' : 'false');
      }
      if (this.dom.tbModeCrafts) {
        this.dom.tbModeCrafts.classList.toggle('is-active', mode === 'crafts');
        this.dom.tbModeCrafts.setAttribute('aria-selected', mode === 'crafts' ? 'true' : 'false');
      }
      if (this.dom.tbCraftTabCount) {
        this.dom.tbCraftTabCount.textContent = `${craftEqCount}/6`;
      }
      if (this.dom.tbCraftPanel) {
        this.dom.tbCraftPanel.classList.toggle('hidden', mode !== 'crafts');
      }
      if (this.dom.tbBoxSection) {
        this.dom.tbBoxSection.classList.toggle('hidden', mode === 'crafts');
      }

      if (this.dom.tbPresetBar && typeof NS.renderTeamPresetBar === 'function') {
        NS.renderTeamPresetBar(this.dom.tbPresetBar, this);
      }
      this.dom.tbActiveSlots.innerHTML = '';
      this.heroes.forEach((h, slotIdx) => {
        const tier = NS.getCardRarityTier(h, h.evolved);
        const roleTag = slotIdx === 0 ? '隊長' : slotIdx === 5 ? '戰友' : `#${slotIdx + 1}`;
        const isSelected = slotIdx === this.selectedTeamSlot;
        const eqCraft = NS.getSlotArmedCraft ? NS.getSlotArmedCraft(this.teamCrafts, slotIdx) : null;
        const wrap = document.createElement('div');
        wrap.className = `tb-slot-col ${isSelected ? 'is-selected-col' : ''}`;
        const slotBtn = document.createElement('button');
        slotBtn.type = 'button';
        slotBtn.className = `tb-slot-btn rarity-${tier.key} ${isSelected ? 'is-selected-slot' : ''}`;
        const copyTag = h.copyNo > 1 ? ` #${h.copyNo}` : '';
        slotBtn.innerHTML = `
          <div class="tbs-art">
            <img src="${NS.getCardThumbUrl ? NS.getCardThumbUrl(h.portrait) : h.portrait}" alt="${h.shortName}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${h.portrait}'" />
            <span class="tbs-role">${roleTag}</span>
            ${NS.renderElementGemBadge(h.element, 'tbs-el')}
            ${h.evolved ? '<span class="evo-mini-tag">解放</span>' : ''}
            <div class="tbs-overlay-foot">
              <div class="tbs-name">${h.shortName}${copyTag}</div>
            </div>
          </div>
        `;
        slotBtn.addEventListener('click', () => {
          NS.sound.starClick();
          this.selectedTeamSlot = slotIdx;
          this._renderHubPartyView();
        });

        // Authentic ToS per-member Dragon Craft button below each portrait!
        const craftBtn = document.createElement('button');
        craftBtn.type = 'button';
        craftBtn.className = `tbs-craft-slot-btn ${eqCraft ? 'is-armed' : ''}`;
        if (eqCraft) craftBtn.style.setProperty('--craft-accent', eqCraft.accent);
        craftBtn.title = eqCraft
          ? `武裝龍刻：${eqCraft.name}（點擊更換）`
          : `點擊為 ${h.shortName} 裝備武裝龍刻`;
        craftBtn.innerHTML = eqCraft
          ? `${eqCraft.glyph}<span>${eqCraft.short.slice(0, 2)}</span>`
          : '<span>＋龍刻</span>';
        craftBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          NS.sound.starClick();
          this.selectedTeamSlot = slotIdx;
          this.tbSubMode = 'crafts';
          this._renderHubPartyView();
        });

        wrap.appendChild(slotBtn);
        wrap.appendChild(craftBtn);
        this.dom.tbActiveSlots.appendChild(wrap);
      });

      const l1 = this.heroes[0];
      const l2 = this.heroes[5];
      const synList = (this.teamSynergy && this.teamSynergy.active) || [];
      const archList = (this.partyArchetypes && this.partyArchetypes.active) || [];
      this.dom.tbLeaderSummary.innerHTML = `
        <div class="tbls-stats">
          <span>總生命 <b>${this.maxHp.toLocaleString()}</b></span>
          <span>總回復 <b>${this.totalRcv.toLocaleString()}</b></span>
          <span>轉珠時間 <b>${this.baseTeamMoveTime.toFixed(1)}s</b></span>
          ${synList.length > 0 ? `<span class="tbls-syn-pills">${synList.map((s) => `<em>${s.icon}${s.name}</em>`).join('')}</span>` : ''}
        </div>
        <div class="tbls-leaders">
          <span>♛ 隊長：<b>${l1.leaderSkillName}</b>（${l1.leaderSkillDesc}）</span>
          <span>✦ 戰友：<b>${l2.leaderSkillName}</b>（${l2.leaderSkillDesc}）</span>
        </div>
        <div class="tbls-arch-row">
          <span class="tbls-arch-label">流派構築：</span>
          ${archList.length > 0
            ? archList.map((a) => `<span class="arch-live-pill" style="--arch-accent:${a.accent}" title="${a.desc}">${a.name}</span>`).join('')
            : '<span class="arch-live-pill is-empty-arch" title="放入同屬≥4名、龍≥2、機械≥2、精靈/妖精≥2 或 魔族≥2 即可激活專屬流派規則！">尚未觸發進階流派（同屬×4／龍×2／機械×2／精靈×2／魔族×2）</span>'}
        </div>
      `;

      if (this.dom.tbCraftPanel && mode === 'crafts' && typeof NS.renderArmedCraftPanel === 'function') {
        NS.renderArmedCraftPanel(this.dom.tbCraftPanel, this);
      }
      if (mode === 'crafts') {
        return;
      }

      const ownedIds = this._getOwnedPlayableCardIds();
      const ownedKeys = this._getAllOwnedCopyKeys();
      const totalCatalog = (NS.ALL_CARDS || NS.HEROES).length;
      this.dom.tbCollectionTitle.textContent = `2. 我的卡片背包（共 ${ownedKeys.length} 張・圖鑑 ${ownedIds.length}/${totalCatalog} 種，點擊卡片編入第 ${this.selectedTeamSlot + 1} 格）`;

      const tbEntries = [];
      ownedKeys.forEach((instKey, origIdx) => {
        const cardId = NS.getBaseCardId(instKey);
        const copyNo = NS.getCopyNumber(instKey);
        const base = NS.CARD_CATALOG[cardId];
        if (!base) return;
        const inst = this._buildHeroInstance(base, 1, instKey);
        const tier = NS.getCardRarityTier(base, inst.evolved);
        const rarityRank = this._getRarityRank(base, inst.evolved);
        const skillRating = this._getCardSkillRating(base, inst);
        const power = this._getCardPowerScore(inst, skillRating.score);
        const teamPos = this.teamIds.indexOf(instKey);
        const cardNum = this._getCardNumber(base);
        tbEntries.push({ instKey, copyNo, cardId, base, inst, tier, rarityRank, skillRating, power, teamPos, cardNum, origIdx });
      });

      const tbFiltered = tbEntries.filter((e) => {
        if (this.tbFilter.el !== 'all' && e.base.element !== this.tbFilter.el) return false;
        if (this.tbFilter.rarity !== 'all' && e.tier.key !== this.tbFilter.rarity) return false;
        if (this.tbFilter.q && typeof NS.matchCardKeyword === 'function' && !NS.matchCardKeyword(e.base, this.tbFilter.q)) return false;
        return true;
      });
      const tbSorted = this._sortPlayableEntries(tbFiltered, this.tbFilter);

      if (this.dom.tbFilterCount) {
        this.dom.tbFilterCount.textContent = `顯示 ${tbSorted.length} / ${tbEntries.length} 張`;
      }

      this.dom.hubPartyGrid.innerHTML = '';
      if (tbSorted.length === 0) {
        this.dom.hubPartyGrid.innerHTML = `
          <div class="filter-empty-state">
            <b>🔍 找不到符合目前篩選條件的卡片</b>
            <span>請嘗試切換其他屬性或稀有度，或點下方按鈕顯示全部已持有卡片。</span>
            <button type="button" class="gothic-btn mini-gold-btn" id="btn-tb-reset-filter">↺ 顯示全部背包卡片</button>
          </div>
        `;
        const resetBtn = document.getElementById('btn-tb-reset-filter');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            this.tbFilter.q = '';
            if (this.dom.tbSkillSearch && typeof NS.renderSkillSearchBar === 'function') {
              NS.renderSkillSearchBar(this.dom.tbSkillSearch, '', (val) => {
                this.tbFilter.q = val;
                this._renderHubPartyView();
              });
            }
            this._resetCardFilterToolbar(
              this.tbFilter,
              { elGroup: this.dom.tbElFilters, rarityGroup: this.dom.tbRarityFilters, sortSelect: this.dom.tbSortSelect, dirBtn: this.dom.tbSortDir },
              () => this._renderHubPartyView()
            );
          });
        }
        return;
      }

      const sortedCardObjs = tbSorted.map((e) => e.base);
      tbSorted.forEach(({ instKey, copyNo, cardId, base, inst, tier, skillRating, power, teamPos }) => {
        const elMeta = NS.ELEMENTS[base.element];
        const deployedIdx = teamPos;
        const isDeployed = deployedIdx !== -1;
        const isLocked = this._isCardLocked(cardId);
        const primarySkill = (base.skills && base.skills[0]) || null;
        const metricHtml = this._formatCardMetricBadge(this.tbFilter.sort, inst, skillRating, power);
        const badgeHtml = isDeployed
          ? `<span class="tbc-in-badge">上陣#${deployedIdx + 1}</span>`
          : '<span class="tbc-add-badge">＋上陣</span>';
        const copyTag = copyNo > 1 ? ` #${copyNo}` : '';
        const cardBtn = document.createElement('div');
        cardBtn.setAttribute('role', 'button');
        cardBtn.tabIndex = 0;
        cardBtn.className = `tb-box-card rarity-${tier.key} ${isDeployed ? 'is-deployed' : ''} ${isLocked ? 'is-locked-card' : ''}`;
        cardBtn.dataset.cardId = cardId;
        cardBtn.dataset.instKey = instKey;
        cardBtn.dataset.element = base.element;
        cardBtn.dataset.rarity = tier.key;
        cardBtn.dataset.level = String(inst.level);
        cardBtn.dataset.skillScore = String(skillRating.score);
        cardBtn.innerHTML = `
          <div class="tbc-art-wrap">
            <img src="${NS.getCardThumbUrl ? NS.getCardThumbUrl(base.portrait) : base.portrait}" alt="${base.name}" loading="lazy" onerror="this.onerror=null;this.src='${base.portrait}';" />
            <span class="tbc-no-badge">${base.cardNo || 'No.000'}${copyTag}</span>
            ${NS.renderElementGemBadge(base.element, 'tbc-el-badge')}
            <div class="tbc-float-tools">
              <button type="button" class="card-zoom-mini-btn" title="點擊觀看卡片放大圖">${NS.UiIcons ? NS.UiIcons.svg('zoom', 13) : '🔍'}</button>
              <button type="button" class="card-lock-btn ${isLocked ? 'locked' : ''}" title="${isLocked ? '點擊解鎖卡片' : '點擊上鎖保護卡片（防止誤融合）'}">${NS.UiIcons ? NS.UiIcons.svg(isLocked ? 'lock' : 'unlock', 13) : (isLocked ? '🔒' : '🔓')}</button>
            </div>
            <span class="tbc-lv-pill">Lv.${inst.level}・技${inst.skillLv}</span>
            ${badgeHtml}
          </div>
          <div class="tbc-meta-foot">
            <div class="tbc-name" title="${base.name}${copyTag}">${base.shortName}${copyTag}</div>
            <div class="tbc-sub">${base.race}・${tier.label}</div>
            ${metricHtml}
            ${primarySkill ? `<div class="tbc-skill-chip" title="${primarySkill.name}">${primarySkill.icon}${primarySkill.name}</div>` : ''}
          </div>
        `;
        const zoomBtn = cardBtn.querySelector('.card-zoom-mini-btn');
        if (zoomBtn) {
          zoomBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this._openCardZoomModal(cardId, sortedCardObjs);
          });
        }
        const lockBtn = cardBtn.querySelector('.card-lock-btn');
        if (lockBtn) {
          lockBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this._toggleCardLock(cardId, base.name);
            this._renderHubPartyView();
          });
        }
        cardBtn.addEventListener('click', () => {
          const targetSlot = this.selectedTeamSlot;
          const prevSlot = this.teamIds.indexOf(instKey);
          if (prevSlot !== -1 && prevSlot !== targetSlot) {
            const oldInTarget = this.teamIds[targetSlot];
            this.teamIds[targetSlot] = instKey;
            this.teamIds[prevSlot] = oldInTarget;
          } else {
            this.teamIds[targetSlot] = instKey;
          }
          NS.sound.fusionSuccess();
          this._applyTeamChange();
          this._renderHubPartyView();
        });
        this.dom.hubPartyGrid.appendChild(cardBtn);
      });
    }

    /* =======================================================
       TOWER OF SAVIORS 2-STEP CARD FUSION (10-CARD CAP + STACKING FLASH CEREMONY!)
       ======================================================= */
    _getFusionTargetHero() {
      const targetKey = this.fusionHeroId || (this.heroes[0] && (this.heroes[0].instKey || this.heroes[0].id));
      const liveHero = this.heroes.find((h) => (h.instKey || h.id) === targetKey);
      if (liveHero) return liveHero;
      const baseId = NS.getBaseCardId(targetKey);
      const catCard = baseId && NS.CARD_CATALOG && NS.CARD_CATALOG[baseId];
      if (catCard) return this._buildHeroInstance(catCard, 1, targetKey);
      return this.heroes[0];
    }

    _getSelectedSacrificeList() {
      const targetHero = this._getFusionTargetHero();
      const maxMats = this.maxFusionMats || 10;
      const list = [];
      for (const card of this.backpack) {
        if (this._isCardLocked(card)) continue;
        const qty = this.fusionSelected[card.cardKey] || 0;
        if (qty <= 0) continue;
        const isUniversal = !!(card.isUniversalMat || card.cardId === 'card_cny_golden_ram');
        const sameEl = isUniversal || card.element === targetHero.element;
        for (let i = 0; i < qty && list.length < maxMats; i++) {
          list.push({
            cardKey: card.cardKey,
            name: card.name,
            portrait: card.portrait,
            element: card.element,
            rarity: card.rarity,
            expVal: card.expVal,
            skillExpVal: card.skillExpVal,
            sameEl
          });
        }
      }
      return list;
    }

    _getSelectedFusionTotals() {
      const targetHero = this._getFusionTargetHero();
      let totalCards = 0;
      let totalExp = 0;
      let totalSkillExp = 0;
      const isCnyTarget = !!(targetHero && targetHero.isCnyDeity);
      for (const card of this.backpack) {
        if (this._isCardLocked(card)) continue;
        const qty = this.fusionSelected[card.cardKey] || 0;
        if (qty <= 0) continue;
        const isUniversal = !!(card.isUniversalMat || card.cardId === 'card_cny_golden_ram');
        const sameEl = isUniversal || card.element === targetHero.element;
        const expMult = isUniversal ? (isCnyTarget ? 2.0 : 1.5) : (sameEl ? 1.5 : 1.0);
        totalCards += qty;
        totalExp += Math.round(card.expVal * expMult) * qty;
        totalSkillExp += Math.round(card.skillExpVal * (sameEl ? 2.0 : 1.0)) * qty;
      }
      return { totalCards, totalExp, totalSkillExp };
    }

    _simulateHeroAfterFusion(hero, addExp, addSkillExp) {
      let lv = hero.level;
      let exp = hero.exp + addExp;
      while (lv < NS.MAX_LEVEL) {
        const req = NS.getExpForNextLevel(lv);
        if (exp >= req) { exp -= req; lv++; } else break;
      }
      if (lv >= NS.MAX_LEVEL) { lv = NS.MAX_LEVEL; exp = 0; }

      let slv = hero.skillLv;
      let sexp = hero.skillExp + addSkillExp;
      while (slv < NS.MAX_SKILL_LEVEL) {
        const sreq = NS.getSkillExpForNextLevel(slv);
        if (sexp >= sreq) { sexp -= sreq; slv++; } else break;
      }
      if (slv >= NS.MAX_SKILL_LEVEL) { slv = NS.MAX_SKILL_LEVEL; sexp = 0; }

      return { lv, exp, slv, sexp };
    }

    _autoSelectMatchingCards() {
      const targetHero = this._getFusionTargetHero();
      const maxMats = this.maxFusionMats || 10;
      this.fusionSelected = {};
      let picked = 0;
      // Respect active Step 2 filter & sort order when auto-selecting!
      const { filtered } = this._getFilteredFusionBackpack(targetHero);
      const pool = filtered.map((e) => e.card);
      for (const card of pool) {
        if (picked >= maxMats) break;
        if (this._isCardLocked(card)) continue; // NEVER auto-select locked cards!
        const take = Math.min(card.count, maxMats - picked);
        if (take > 0) {
          this.fusionSelected[card.cardKey] = take;
          picked += take;
        }
      }
      if (picked === 0 && this.backpack.length > 0) {
        NS.sound.shieldBlock();
        this.log('🔒 目前篩選範圍內沒有可選的未鎖定素材卡片，請調整篩選或先解鎖卡片！', 'muted');
      } else {
        NS.sound.starClick();
      }
      this._renderFusionView();
    }

    _renderFusionView() {
      const maxMats = this.maxFusionMats || 10;
      const targetHero = this._getFusionTargetHero();
      if (targetHero && !this.fusionHeroId) this.fusionHeroId = targetHero.id;
      const step = this.fusionStep === 2 ? 2 : 1;

      if (this.dom.fusionStepPill1) {
        this.dom.fusionStepPill1.classList.toggle('active', step === 1);
        this.dom.fusionStepPill1.classList.toggle('completed', step === 2);
      }
      if (this.dom.fusionStepPill2) {
        this.dom.fusionStepPill2.classList.toggle('active', step === 2);
      }
      if (this.dom.fusionStep1) this.dom.fusionStep1.classList.toggle('hidden', step !== 1);
      if (this.dom.fusionStep2) this.dom.fusionStep2.classList.toggle('hidden', step !== 2);

      // ========== STEP 1: CHOOSE MAIN TARGET CARD TO POWER UP (ALL COPIES EXPANDED!) ==========
      if (step === 1) {
        this.dom.fusionHeroList.innerHTML = '';
        const ownedKeys = this._getAllOwnedCopyKeys();
        const teamSet = new Set(this.teamIds);
        const orderedKeys = [
          ...this.teamIds,
          ...ownedKeys.filter((k) => !teamSet.has(k))
        ];

        const s1Entries = [];
        orderedKeys.forEach((instKey, origIdx) => {
          const cid = NS.getBaseCardId(instKey);
          const copyNo = NS.getCopyNumber(instKey);
          const liveHero = this.heroes.find((h) => (h.instKey || h.id) === instKey);
          const catCard = NS.CARD_CATALOG && NS.CARD_CATALOG[cid];
          const inst = liveHero || (catCard ? this._buildHeroInstance(catCard, 1, instKey) : null);
          if (!inst) return;
          const base = catCard || inst;
          const tier = NS.getCardRarityTier(base, inst.evolved);
          const rarityRank = this._getRarityRank(base, inst.evolved);
          const skillRating = this._getCardSkillRating(base, inst);
          const power = this._getCardPowerScore(inst, skillRating.score);
          const teamPos = this.teamIds.indexOf(instKey);
          const cardNum = this._getCardNumber(base);
          s1Entries.push({ instKey, copyNo, cid, base, inst, tier, rarityRank, skillRating, power, teamPos, cardNum, origIdx });
        });

        const s1Filtered = s1Entries.filter((e) => {
          if (this.fusionS1Filter.el !== 'all' && e.inst.element !== this.fusionS1Filter.el) return false;
          if (this.fusionS1Filter.rarity !== 'all' && e.tier.key !== this.fusionS1Filter.rarity) return false;
          return true;
        });
        const s1Sorted = this._sortPlayableEntries(s1Filtered, this.fusionS1Filter);

        if (this.dom.fusionS1Count) {
          this.dom.fusionS1Count.textContent = `顯示 ${s1Sorted.length} / ${s1Entries.length} 張`;
        }

        if (s1Sorted.length === 0) {
          this.dom.fusionHeroList.innerHTML = `
            <div class="filter-empty-state">
              <b>🔍 找不到符合條件的強化主卡</b>
              <span>請調整上方屬性或稀有度篩選，或點下方按鈕重設篩選。</span>
              <button type="button" class="gothic-btn mini-gold-btn" id="btn-fs1-reset-filter">↺ 顯示全部可強化主卡</button>
            </div>
          `;
          const resetBtn = document.getElementById('btn-fs1-reset-filter');
          if (resetBtn) {
            resetBtn.addEventListener('click', () => {
              this._resetCardFilterToolbar(
                this.fusionS1Filter,
                { elGroup: this.dom.fusionS1ElFilters, rarityGroup: this.dom.fusionS1RarityFilters, sortSelect: this.dom.fusionS1Sort, dirBtn: this.dom.fusionS1Dir },
                () => this._renderFusionView()
              );
            });
          }
          return;
        }

        for (const { instKey, copyNo, inst: h, tier, skillRating, power, teamPos } of s1Sorted) {
          const elMeta = NS.ELEMENTS[h.element];
          const inTeam = teamPos !== -1;
          const roleTag = teamPos === 0 ? '♛ 隊長' : teamPos === 5 ? '★ 戰友' : inTeam ? '⚔ 上陣中' : '';
          const copyTag = copyNo > 1 ? ` #${copyNo}` : '';
          const metricHtml = this._formatCardMetricBadge(this.fusionS1Filter.sort, h, skillRating, power);
          const rarShort = tier.key === 'blackgold' ? '👑 黑金' : tier.key === 'ssr' ? 'SSR' : tier.key === 'sr' ? 'SR' : 'R';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `fusion-main-pick-card ${instKey === (targetHero.instKey || targetHero.id) ? 'selected' : ''} ${inTeam ? 'is-in-team' : ''}`;
          btn.dataset.heroId = h.id;
          btn.dataset.instKey = instKey;
          btn.dataset.element = h.element;
          btn.dataset.rarity = tier.key;
          btn.dataset.level = String(h.level);
          btn.dataset.skillScore = String(skillRating.score);
          btn.innerHTML = `
            <div class="fmp-art">
              <img src="${NS.getCardThumbUrl ? NS.getCardThumbUrl(h.portrait) : h.portrait}" alt="${h.shortName || h.name}" loading="lazy" onerror="this.onerror=null;this.src='${h.portrait}';" />
              ${NS.renderElementGemBadge(h.element, 'fmp-el')}
              ${roleTag ? `<span class="fmp-role on-team">${roleTag}</span>` : ''}
              ${h.evolved ? '<span class="fmp-evo">✦解放</span>' : ''}
              <span class="fmp-rar-chip rar-${tier.key}">${rarShort}</span>
              <span class="fmp-lv-chip">Lv.${h.level}</span>
            </div>
            <div class="fmp-body">
              <div class="fmp-name">${h.shortName || h.name}${copyTag}</div>
              <div class="fmp-sub">技 Lv.${h.skillLv}/${NS.MAX_SKILL_LEVEL}・CD ${h.cdMax}</div>
              ${metricHtml}
              <div class="fmp-cta">點擊作為主卡 ▸</div>
            </div>
          `;
          btn.addEventListener('click', () => {
            NS.sound.starClick();
            this.fusionHeroId = instKey;
            this.fusionSelected = {};
            this.fusionStep = 2;
            this._renderFusionView();
          });
          this.dom.fusionHeroList.appendChild(btn);
        }
        return;
      }

      // ========== STEP 2: ALTAR + 10-SLOT TRAY + SACRIFICE CARD PICKER ==========
      const totals = this._getSelectedFusionTotals();
      const sim = this._simulateHeroAfterFusion(targetHero, totals.totalExp, totals.totalSkillExp);
      const sacrificeList = this._getSelectedSacrificeList();

      const elMeta = NS.ELEMENTS[targetHero.element];
      const curCd = targetHero.cdMax;
      const nextCd = NS.getEffectiveSkillCd({ cdMax: targetHero.baseCdMax }, sim.slv, targetHero.evolved);
      const curPow = Math.round((NS.getSkillPowerMult(targetHero.skillLv, targetHero.evolved) - 1) * 100);
      const nextPow = Math.round((NS.getSkillPowerMult(sim.slv, targetHero.evolved) - 1) * 100);
      const lvReq = NS.getExpForNextLevel(targetHero.level);
      const slvReq = NS.getSkillExpForNextLevel(targetHero.skillLv);
      const lvPct = targetHero.level >= NS.MAX_LEVEL ? 100 : Math.min(100, (targetHero.exp / lvReq) * 100);
      const slvPct = targetHero.skillLv >= NS.MAX_SKILL_LEVEL ? 100 : Math.min(100, (targetHero.skillExp / slvReq) * 100);
      const canEvolve = !targetHero.evolved && targetHero.level >= 5 && this.magicStones >= 5;
      const simScaled = NS.getHeroStatsAtLevel(
        { hp: targetHero.baseHp, atk: targetHero.baseAtk, rcv: targetHero.baseRcv },
        sim.lv,
        targetHero.evolved
      );

      this.dom.fusionTargetPreview.innerHTML = `
        <div class="ftp-head">
          <img src="${NS.getBattleAvatarUrl ? NS.getBattleAvatarUrl(targetHero.portrait) : targetHero.portrait}" alt="${targetHero.name}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${targetHero.portrait}'" />
          <div>
            <div class="ftp-name">${NS.renderElementGemBadge(targetHero.element, 'el-chip')} ${targetHero.name}${targetHero.evolved ? ' <em class="evo-badge-inline">✦潛能解放</em>' : ''}</div>
            <div class="ftp-skill-name">主動技：${targetHero.skillName}（威力 +${curPow}%${nextPow > curPow ? ` → <b>+${nextPow}%</b>` : ''}）</div>
            <div class="ftp-stat-mini">
              HP ${targetHero.hp.toLocaleString()}${simScaled.hp > targetHero.hp ? ` <span class="up-arrow">→${simScaled.hp.toLocaleString()}</span>` : ''}・
              ATK ${targetHero.atk.toLocaleString()}${simScaled.atk > targetHero.atk ? ` <span class="up-arrow">→${simScaled.atk.toLocaleString()}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="ftp-row">
          <span>角色等級</span>
          <b>Lv.${targetHero.level} / ${NS.MAX_LEVEL}${sim.lv > targetHero.level ? ` <span class="up-arrow">→ Lv.${sim.lv}!</span>` : ''}</b>
        </div>
        <div class="insp-exp-track"><div class="insp-exp-fill" style="width:${lvPct}%"></div></div>
        <div class="ftp-row" style="margin-top:6px;">
          <span>技能等級（冷卻 CD ${curCd}${nextCd < curCd ? ` → <span class="up-arrow">CD ${nextCd}</span>` : ''}）</span>
          <b>技 Lv.${targetHero.skillLv} / ${NS.MAX_SKILL_LEVEL}${sim.slv > targetHero.skillLv ? ` <span class="up-arrow">→ 技 Lv.${sim.slv}!</span>` : ''}</b>
        </div>
        <div class="insp-exp-track"><div class="skill-exp-fill" style="width:${slvPct}%"></div></div>
        <div class="ftp-evolve-bar">
          ${
            targetHero.evolved
              ? '<span class="evo-done-note">👑 已完成潛能解放：三圍 +35%・CD -1・黑金流光框・普攻破強化盾！</span>'
              : `<button id="btn-evolve-hero" type="button" class="gothic-btn evolve-btn" ${canEvolve ? '' : 'disabled'}>✨ 潛能解放（需 Lv.5 ＋ <img class="magic-stone-ico" src="assets/gacha_crystal/magic_stone_crystal.webp?v=20261227_145" alt="石" draggable="false" loading="lazy" decoding="async" />5 魔法石）</button>
                 <small class="evo-hint">解放後永久三圍 +35%、CD -1、升級黑金框並無視強化盾！</small>`
          }
        </div>
      `;
      const evoBtn = document.getElementById('btn-evolve-hero');
      if (evoBtn) {
        evoBtn.addEventListener('click', () => this._evolveSelectedHero());
      }

      // Render 10-Slot Altar Sacrifice Tray (2 rows x 5 slots)
      if (this.dom.fusionTrayCount) {
        this.dom.fusionTrayCount.textContent = `${sacrificeList.length} / ${maxMats}`;
      }
      if (this.dom.fusionSelectedTray) {
        this.dom.fusionSelectedTray.innerHTML = '';
        for (let i = 0; i < maxMats; i++) {
          const item = sacrificeList[i];
          const slotBtn = document.createElement('button');
          slotBtn.type = 'button';
          if (item) {
            const sEl = NS.ELEMENTS[item.element];
            slotBtn.className = `fusion-tray-slot filled ${item.sameEl ? 'same-el' : ''}`;
            slotBtn.title = `點擊移除 1 張【${item.name}】`;
            slotBtn.innerHTML = `
              <img src="${NS.getCardThumbUrl ? NS.getCardThumbUrl(item.portrait) : item.portrait}" alt="${item.name}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${item.portrait}'" />
              ${NS.renderElementGemBadge(item.element, 'fts-el')}
              <span class="fts-rm">✕</span>
            `;
            slotBtn.addEventListener('click', () => {
              const cur = this.fusionSelected[item.cardKey] || 0;
              if (cur > 1) this.fusionSelected[item.cardKey] = cur - 1;
              else delete this.fusionSelected[item.cardKey];
              NS.sound.swap();
              this._renderFusionView();
            });
          } else {
            slotBtn.className = 'fusion-tray-slot empty';
            slotBtn.disabled = true;
            slotBtn.innerHTML = `<span>${i + 1}</span>`;
          }
          this.dom.fusionSelectedTray.appendChild(slotBtn);
        }
      }

      // Monster / Sacrifice Card Backpack Grid (Filtered & Multi-Sorted!)
      this.dom.fusionBagGrid.innerHTML = '';
      const { totalKinds, filtered: s2Filtered } = this._getFilteredFusionBackpack(targetHero);
      if (this.dom.fusionS2Count) {
        this.dom.fusionS2Count.textContent = `顯示 ${s2Filtered.length} / ${totalKinds} 種`;
      }
      if (this.backpack.length === 0) {
        this.dom.fusionBagGrid.innerHTML = `
          <div class="bag-empty">
            <p>🎒 背包目前沒有可融合的素材卡片</p>
            <small>在關卡中打敗敵人（或挑戰「千年靈魂石遺跡」）即會掉落大量素材卡片！</small>
          </div>
        `;
      } else if (s2Filtered.length === 0) {
        this.dom.fusionBagGrid.innerHTML = `
          <div class="filter-empty-state">
            <b>🔍 目前篩選條件下沒有符合的素材卡片</b>
            <span>請切換上方屬性或稀有度，或點擊下方按鈕恢復全部素材。</span>
            <button type="button" class="gothic-btn mini-gold-btn" id="btn-fs2-reset-filter">↺ 顯示全部融合素材</button>
          </div>
        `;
        const resetBtn = document.getElementById('btn-fs2-reset-filter');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            this._resetCardFilterToolbar(
              this.fusionS2Filter,
              { elGroup: this.dom.fusionS2ElFilters, rarityGroup: this.dom.fusionS2RarityFilters, sortSelect: this.dom.fusionS2Sort, dirBtn: this.dom.fusionS2Dir },
              () => this._renderFusionView()
            );
          });
        }
      } else {
        for (const { card, catEntry, tier, sameEl, expYield, skillExpYield, skillRating } of s2Filtered) {
          const cEl = NS.ELEMENTS[card.element];
          const cardNoStr = catEntry && catEntry.cardNo ? catEntry.cardNo : '';
          const isLocked = this._isCardLocked(card);
          const selQty = isLocked ? 0 : (this.fusionSelected[card.cardKey] || 0);
          const cardBtn = document.createElement('div');
          cardBtn.setAttribute('role', 'button');
          cardBtn.tabIndex = 0;
          cardBtn.className = `bag-card-btn ${sameEl ? 'is-same-el' : ''} ${selQty > 0 ? 'is-picked' : ''} ${isLocked ? 'is-locked-card' : ''}`;
          cardBtn.dataset.element = card.element;
          cardBtn.dataset.rarity = tier.key;
          cardBtn.dataset.exp = String(expYield);
          cardBtn.dataset.skillScore = String(skillRating.score);
          cardBtn.innerHTML = `
            <div class="bc-art">
              <img src="${NS.getCardThumbUrl ? NS.getCardThumbUrl(card.portrait) : card.portrait}" alt="${card.name}" loading="lazy" onerror="this.onerror=null;this.src='${card.portrait}';" />
              ${NS.renderElementGemBadge(card.element, 'bc-el')}
              ${catEntry ? `<button type="button" class="card-zoom-mini-btn bc-zoom-btn" style="position:absolute;bottom:4px;left:4px;z-index:4;" title="觀看卡片放大圖">${NS.UiIcons ? NS.UiIcons.svg('zoom', 13) : '🔍'}</button>` : ''}
              <button type="button" class="card-lock-btn bc-lock-btn ${isLocked ? 'locked' : ''}" title="${isLocked ? '已上鎖保護（點擊解鎖）' : '點擊上鎖保護（避免誤融合）'}">${NS.UiIcons ? NS.UiIcons.svg(isLocked ? 'lock' : 'unlock', 13) : (isLocked ? '🔒' : '🔓')}</button>
              <span class="bc-qty">×${card.count}</span>
              ${isLocked ? '<span class="bc-locked-banner">🔒 已鎖定</span>' : (selQty > 0 ? `<span class="bc-picked-tag">已選 ${selQty}</span>` : '')}
            </div>
            <div class="bc-name">${cardNoStr ? `<span class="card-no-chip">${cardNoStr}</span> ` : ''}${card.name}</div>
            <div class="bc-sub">${card.rarity}${sameEl ? '・<b>★同屬加成</b>' : ''}</div>
            <div class="bc-yield">+${expYield} 經 / +${skillExpYield} 技${this.fusionS2Filter.sort === 'skill' ? `・技評${skillRating.grade}` : ''}</div>
          `;
          const zBtn = cardBtn.querySelector('.bc-zoom-btn');
          if (zBtn && catEntry) {
            zBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              this._openCardZoomModal(catEntry.id, NS.ALL_CARDS);
            });
          }
          const lockBtn = cardBtn.querySelector('.card-lock-btn');
          if (lockBtn) {
            lockBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              this._toggleCardLock(card, card.name);
              this._renderFusionView();
            });
          }
          cardBtn.addEventListener('click', () => {
            if (this._isCardLocked(card)) {
              NS.sound.shieldBlock();
              this.log(`🔒 【${card.name}】已上鎖保護！請先點擊卡面上的 🔒 解鎖才能當作融合素材。`, 'muted');
              return;
            }
            const curTotal = this._getSelectedFusionTotals().totalCards;
            if (selQty < card.count && curTotal < maxMats) {
              this.fusionSelected[card.cardKey] = selQty + 1;
              NS.sound.starClick();
            } else if (selQty > 0) {
              this.fusionSelected[card.cardKey] = 0;
              NS.sound.swap();
            } else if (curTotal >= maxMats) {
              NS.sound.shieldBlock();
            }
            this._renderFusionView();
          });
          this.dom.fusionBagGrid.appendChild(cardBtn);
        }
      }

      // 4. Fusion Altar Summary & Execute Button
      if (totals.totalCards === 0) {
        this.dom.fusionSelectedSummary.textContent = `請點選上方魔物卡片（最多 ${maxMats} 張）放入融合祭壇`;
        this.dom.btnFusionExec.disabled = true;
      } else {
        this.dom.fusionSelectedSummary.innerHTML = `已選 <b>${totals.totalCards} / ${maxMats}</b> 張素材 → 預估 <b>+${totals.totalExp.toLocaleString()} 角色經驗</b>、<b>+${totals.totalSkillExp} 技能經驗</b>`;
        this.dom.btnFusionExec.disabled = false;
      }
    }

    _executeFusion() {
      const targetHero = this._getFusionTargetHero();
      const totals = this._getSelectedFusionTotals();
      const sacrificeCards = this._getSelectedSacrificeList();
      if (!targetHero || totals.totalCards <= 0 || sacrificeCards.length === 0) return;
      const targetKey = targetHero.instKey || targetHero.id;
      this.fusionHeroId = targetKey;

      // Snapshot BEFORE stats for the Tower of Saviors stacking -> flash -> level-up ceremony!
      const prevLv = targetHero.level;
      const prevExp = targetHero.exp;
      const prevSlv = targetHero.skillLv;
      const prevSexp = targetHero.skillExp;
      const prevHp = targetHero.hp;
      const prevAtk = targetHero.atk;
      const prevRcv = targetHero.rcv;
      const prevCd = targetHero.cdMax;

      const sim = this._simulateHeroAfterFusion(targetHero, totals.totalExp, totals.totalSkillExp);

      // Consume selected cards from backpack (ironclad double-check: never consume locked cards!)
      for (let i = this.backpack.length - 1; i >= 0; i--) {
        const c = this.backpack[i];
        if (this._isCardLocked(c)) continue;
        const used = this.fusionSelected[c.cardKey] || 0;
        if (used > 0) {
          c.count -= used;
          if (c.count <= 0) this.backpack.splice(i, 1);
        }
      }
      this.fusionSelected = {};

      // Sanitize any deployed copyKey whose copyNo now exceeds remaining owned count after sacrifice
      this.teamIds = this.teamIds.map((tk) => {
        const bId = NS.getBaseCardId(tk);
        const cNo = NS.getCopyNumber(tk);
        if (cNo > 1 && cNo > this._getOwnedCardCopyCount(bId)) return bId;
        return tk;
      });

      // Apply Hero Level & Skill Level upgrades independently to this exact card copy (instKey)!
      this.heroProgress[targetKey] = {
        level: sim.lv,
        exp: sim.exp,
        skillLv: sim.slv,
        skillExp: sim.sexp,
        evolved: !!targetHero.evolved
      };
      const scaled = NS.getHeroStatsAtLevel(
        { hp: targetHero.baseHp, atk: targetHero.baseAtk, rcv: targetHero.baseRcv },
        sim.lv,
        targetHero.evolved
      );
      const newCdMax = NS.getEffectiveSkillCd({ cdMax: targetHero.baseCdMax }, sim.slv, targetHero.evolved);

      // Update ONLY the exact live party copy if this card copy is currently on the active team
      const liveHero = this.heroes.find((h) => (h.instKey || h.id) === targetKey);
      if (liveHero) {
        liveHero.level = sim.lv;
        liveHero.exp = sim.exp;
        liveHero.skillLv = sim.slv;
        liveHero.skillExp = sim.sexp;
        liveHero.hp = scaled.hp;
        liveHero.atk = scaled.atk;
        liveHero.rcv = scaled.rcv;
        liveHero.cdMax = newCdMax;
        liveHero.cd = Math.min(liveHero.cd, liveHero.cdMax);
      }

      this._saveHeroLevels();
      this._saveBackpack();
      this._updateBackpackBadges();
      this._recalcPartyVitals(true);
      this._renderParty();
      this._renderFusionView();

      const lvMsg = sim.lv > prevLv ? `角色 Lv.${prevLv}→Lv.${sim.lv}` : `角色 +${totals.totalExp} EXP`;
      const slvMsg = sim.slv > prevSlv ? `技能 技Lv.${prevSlv}→技Lv.${sim.slv}（CD ${newCdMax}）` : `技能 +${totals.totalSkillExp} 技EXP`;
      this.log(`🌟 【融合強化】${targetHero.name} 融合 ${totals.totalCards} 張卡片：${lvMsg}、${slvMsg}！`, 'gold');

      // Launch Full-Screen Tower of Saviors Card-Stacking -> Flash -> Level-Up Ceremony!
      this._playFusionCinematic({
        hero: targetHero,
        sacrificeCards,
        prevLv,
        prevExp,
        prevSlv,
        prevSexp,
        prevHp,
        prevAtk,
        prevRcv,
        prevCd,
        newLv: sim.lv,
        newExp: sim.exp,
        newSlv: sim.slv,
        newSexp: sim.sexp,
        newHp: scaled.hp,
        newAtk: scaled.atk,
        newRcv: scaled.rcv,
        newCd: newCdMax,
        totalExp: totals.totalExp,
        totalSkillExp: totals.totalSkillExp
      });
    }

    _stopFusionCinematicVfx() {
      if (this._fusionCineState) {
        if (this._fusionCineState.raf) cancelAnimationFrame(this._fusionCineState.raf);
        if (this._fusionCineState.timers) {
          this._fusionCineState.timers.forEach((id) => clearTimeout(id));
        }
      }
    }

    _closeFusionCinematic() {
      this._stopFusionCinematicVfx();
      this._fusionCineState = null;
      if (this.dom.fusionCineOverlay) {
        this.dom.fusionCineOverlay.classList.add('hidden');
      }
      if (this.dom.fcMatLayer) this.dom.fcMatLayer.innerHTML = '';
      this._renderFusionView();
    }

    _skipFusionCinematic() {
      const st = this._fusionCineState;
      if (!st || st.revealed) return;
      if (st.timers) st.timers.forEach((id) => clearTimeout(id));
      st.timers = [];
      this._revealFusionCinematicResult(st.payload);
    }

    _playFusionCinematic(payload) {
      const overlay = this.dom.fusionCineOverlay;
      if (!overlay) {
        NS.sound.fusionSuccess();
        return;
      }

      this._stopFusionCinematicVfx();

      const { hero, sacrificeCards, prevLv, prevSlv } = payload;
      const elMeta = NS.ELEMENTS[hero.element] || NS.ELEMENTS.light;

      // Setup Main Hero Card in BEFORE state
      this.dom.fcMainImg.src = hero.portrait;
      this.dom.fcMainImg.alt = hero.name;
      NS.setElementGemNode(this.dom.fcMainEl, hero.element);
      this.dom.fcMainLvBadge.textContent = `Lv.${prevLv}`;
      this.dom.fcMainName.textContent = hero.name;
      this.dom.fcMainSkillLv.textContent = `技 Lv.${prevSlv}`;

      this.dom.fcPhaseKicker.textContent = 'POWER-UP FUSION RITUAL · 強化合成儀式';
      this.dom.fcPhaseTitle.textContent = `✦ ${sacrificeCards.length} 張素材卡匯聚祭壇 ✦`;
      this.dom.fcStackCounter.textContent = `疊卡融合 0 / ${sacrificeCards.length}`;
      this.dom.fcStackCounter.classList.remove('hidden');

      this.dom.fcMainCard.className = 'fc-main-card';
      this.dom.fcMagicRing.className = 'fc-magic-ring';
      this.dom.fcShockwave.className = 'fc-shockwave';
      this.dom.fcFlashBurst.className = 'fc-flash-burst';
      this.dom.fcResultPanel.classList.add('hidden');
      this.dom.btnFcSkip.classList.remove('hidden');
      this.dom.btnFcConfirm.classList.add('hidden');
      this.dom.fcMatLayer.innerHTML = '';

      overlay.classList.remove('hidden');

      // Spawn all sacrifice cards (up to 10) in a dramatic elliptical orbit around the main hero card!
      const count = sacrificeCards.length;
      const cardEls = [];
      const rx = Math.min(340, Math.max(210, window.innerWidth * 0.27));
      const ry = Math.min(148, Math.max(105, window.innerHeight * 0.17));

      sacrificeCards.forEach((sc, idx) => {
        const sEl = NS.ELEMENTS[sc.element] || NS.ELEMENTS.fire;
        // Arrange cleanly in a balanced surround arc around the hero card
        const angle = -Math.PI / 2 + (idx / count) * Math.PI * 2;
        const ox = Math.round(Math.cos(angle) * rx);
        const oy = Math.round(Math.sin(angle) * ry);
        const rot = Math.round((ox / rx) * 14);

        const el = document.createElement('div');
        el.className = `fc-mat-card ${sc.sameEl ? 'is-same-el' : ''}`;
        el.style.setProperty('--ox', `${ox}px`);
        el.style.setProperty('--oy', `${oy}px`);
        el.style.setProperty('--rot', `${rot}deg`);
        el.style.zIndex = `${20 + idx}`;
        el.innerHTML = `
          <img src="${NS.getCardThumbUrl ? NS.getCardThumbUrl(sc.portrait) : sc.portrait}" alt="${sc.name}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${sc.portrait}'" />
          ${NS.renderElementGemBadge(sc.element, 'fcm-el')}
          <span class="fcm-idx">${idx + 1}</span>
        `;
        this.dom.fcMatLayer.appendChild(el);
        cardEls.push(el);
      });

      // Start 60fps Particle & Converging Energy VFX Canvas
      const state = {
        payload,
        revealed: false,
        phase: 'orbit', // 'orbit' | 'stacking' | 'charge' | 'burst'
        raf: null,
        timers: [],
        particles: [],
        burstWave: 0
      };
      this._fusionCineState = state;
      this._startFusionVfxCanvas(state, elMeta.color);

      // Reveal orbiting cards
      requestAnimationFrame(() => {
        cardEls.forEach((el, i) => {
          el.style.transitionDelay = `${i * 28}ms`;
          el.classList.add('is-orbiting');
        });
      });

      // PHASE 2: Fly each sacrifice card ONE BY ONE right on top of the Main Hero Card!
      const stackStartMs = 460;
      const staggerMs = Math.max(72, Math.min(115, Math.round(780 / Math.max(1, count))));

      state.timers.push(
        setTimeout(() => {
          state.phase = 'stacking';
          this.dom.fcPhaseTitle.textContent = '✦ 素材卡疊合注入主角卡！ ✦';
          this.dom.fcMagicRing.classList.add('is-spinning-fast');

          cardEls.forEach((el, idx) => {
            state.timers.push(
              setTimeout(() => {
                el.style.transitionDelay = '0ms';
                const stackOffset = Math.min(idx, 9) * -2.2;
                el.style.setProperty('--stack-y', `${stackOffset}px`);
                el.classList.add('is-stacked');

                // Impact pulse + shockwave on Main Hero Card
                this.dom.fcMainCard.classList.remove('is-stack-hit');
                void this.dom.fcMainCard.offsetWidth;
                this.dom.fcMainCard.classList.add('is-stack-hit');

                this.dom.fcShockwave.classList.remove('is-ping');
                void this.dom.fcShockwave.offsetWidth;
                this.dom.fcShockwave.classList.add('is-ping');

                this.dom.fcStackCounter.textContent = `疊卡融合 ${idx + 1} / ${count}`;
                NS.sound.fusionCardStack(idx);
                this._spawnFusionImpactSparks(state, elMeta.color, 16);
              }, idx * staggerMs)
            );
          });
        }, stackStartMs)
      );

      // PHASE 3: Energy compression & blinding buildup on the stacked deck
      const chargeStartMs = stackStartMs + count * staggerMs + 280;
      state.timers.push(
        setTimeout(() => {
          state.phase = 'charge';
          this.dom.fcPhaseTitle.textContent = '✦ 星穹能量共鳴・界限突破融合中！ ✦';
          this.dom.fcMainCard.classList.add('is-compressing');
          cardEls.forEach((el) => el.classList.add('is-absorbing'));
          NS.sound.fusionCharge();
        }, chargeStartMs)
      );

      // PHASE 4: GRAND FLASH BURST -> LEVEL UP & POWER INCREASE!
      const flashStartMs = chargeStartMs + 560;
      state.timers.push(
        setTimeout(() => {
          this._revealFusionCinematicResult(payload);
        }, flashStartMs)
      );
    }

    _revealFusionCinematicResult(payload) {
      const state = this._fusionCineState;
      if (!state || state.revealed) return;
      state.revealed = true;
      state.phase = 'burst';
      state.burstWave = 1;

      const {
        hero,
        prevLv,
        prevSlv,
        prevHp,
        prevAtk,
        prevRcv,
        prevCd,
        newLv,
        newExp,
        newSlv,
        newSexp,
        newHp,
        newAtk,
        newRcv,
        newCd,
        totalExp,
        totalSkillExp
      } = payload;
      const elMeta = NS.ELEMENTS[hero.element] || NS.ELEMENTS.light;
      const didLevelUp = newLv > prevLv;
      const didSkillUp = newSlv > prevSlv;

      // Full-screen white-gold flash burst!
      this.dom.fcFlashBurst.classList.remove('is-flashing');
      void this.dom.fcFlashBurst.offsetWidth;
      this.dom.fcFlashBurst.classList.add('is-flashing');

      NS.sound.fusionFlashBurst(didLevelUp || didSkillUp);
      this._spawnFusionBurstExplosion(state, elMeta.color, 160);

      // Sacrifice cards dissolve completely into the hero!
      this.dom.fcMatLayer.innerHTML = '';
      this.dom.fcStackCounter.classList.add('hidden');
      this.dom.fcMainCard.classList.remove('is-compressing', 'is-stack-hit');
      this.dom.fcMainCard.classList.add('is-empowered');

      // Update Main Hero Card to NEW upgraded Level & Skill Level
      this.dom.fcMainLvBadge.textContent = `Lv.${newLv}`;
      this.dom.fcMainSkillLv.textContent = `技 Lv.${newSlv}`;
      this.dom.fcPhaseKicker.textContent = didLevelUp
        ? 'LEVEL UP COMPLETE · 等級突破完成'
        : didSkillUp
          ? 'SKILL LEVEL UP · 主動技等級提升'
          : 'POWER-UP COMPLETE · 經驗灌注完成';
      this.dom.fcPhaseTitle.textContent = didLevelUp
        ? `🌟 ${hero.name} 等級提升至 Lv.${newLv}！ 🌟`
        : didSkillUp
          ? `⚡ ${hero.name} 技能升至 技Lv.${newSlv}！ ⚡`
          : `✦ ${hero.name} 融合強化完成！ ✦`;

      // Populate Level-Up Stamp & Stat Delta Panel
      if (didLevelUp && didSkillUp) {
        this.dom.fcLevelupStamp.textContent = `✦ LEVEL UP! Lv.${prevLv} → Lv.${newLv} ・ 技Lv.${prevSlv} → ${newSlv} ✦`;
        this.dom.fcLevelupStamp.className = 'fc-levelup-stamp is-mega';
      } else if (didLevelUp) {
        this.dom.fcLevelupStamp.textContent = `✦ LEVEL UP! Lv.${prevLv} → Lv.${newLv} ✦`;
        this.dom.fcLevelupStamp.className = 'fc-levelup-stamp is-mega';
      } else if (didSkillUp) {
        this.dom.fcLevelupStamp.textContent = `⚡ SKILL UP! 技Lv.${prevSlv} → 技Lv.${newSlv} ⚡`;
        this.dom.fcLevelupStamp.className = 'fc-levelup-stamp is-skill';
      } else {
        this.dom.fcLevelupStamp.textContent = `✦ 強化成功！ +${totalExp.toLocaleString()} EXP / +${totalSkillExp} 技EXP ✦`;
        this.dom.fcLevelupStamp.className = 'fc-levelup-stamp';
      }

      const lvReq = NS.getExpForNextLevel(newLv);
      const slvReq = NS.getSkillExpForNextLevel(newSlv);
      const lvPct = newLv >= NS.MAX_LEVEL ? 100 : Math.min(100, (newExp / lvReq) * 100);
      const slvPct = newSlv >= NS.MAX_SKILL_LEVEL ? 100 : Math.min(100, (newSexp / slvReq) * 100);

      this.dom.fcResultBars.innerHTML = `
        <div class="fcr-bar-row">
          <div class="fcr-bar-head">
            <span>角色等級 <b>Lv.${prevLv}</b>${didLevelUp ? ` <em class="fcr-up">→ Lv.${newLv} (+${newLv - prevLv})</em>` : ` / ${NS.MAX_LEVEL}`}</span>
            <small>+${totalExp.toLocaleString()} EXP</small>
          </div>
          <div class="insp-exp-track"><div class="insp-exp-fill fcr-anim-bar" style="width:${lvPct}%"></div></div>
        </div>
        <div class="fcr-bar-row">
          <div class="fcr-bar-head">
            <span>技能等級 <b>技Lv.${prevSlv}</b>${didSkillUp ? ` <em class="fcr-up">→ 技Lv.${newSlv} (CD ${newCd})</em>` : ` / ${NS.MAX_SKILL_LEVEL}`}</span>
            <small>+${totalSkillExp} 技EXP</small>
          </div>
          <div class="insp-exp-track"><div class="skill-exp-fill fcr-anim-bar" style="width:${slvPct}%"></div></div>
        </div>
      `;

      const dHp = newHp - prevHp;
      const dAtk = newAtk - prevAtk;
      const dRcv = newRcv - prevRcv;
      this.dom.fcStatDeltas.innerHTML = `
        <div class="fcr-stat-chip"><span>生命 HP</span><b>${newHp.toLocaleString()}${dHp > 0 ? ` <em>+${dHp.toLocaleString()}</em>` : ''}</b></div>
        <div class="fcr-stat-chip"><span>攻擊 ATK</span><b>${newAtk.toLocaleString()}${dAtk > 0 ? ` <em>+${dAtk.toLocaleString()}</em>` : ''}</b></div>
        <div class="fcr-stat-chip"><span>回復 RCV</span><b>${newRcv.toLocaleString()}${dRcv > 0 ? ` <em>+${dRcv.toLocaleString()}</em>` : ''}</b></div>
        <div class="fcr-stat-chip"><span>技能冷卻</span><b>CD ${newCd}${newCd < prevCd ? ` <em>-${prevCd - newCd}</em>` : ''}</b></div>
      `;

      this.dom.fcResultPanel.classList.remove('hidden');
      this.dom.btnFcSkip.classList.add('hidden');
      this.dom.btnFcConfirm.classList.remove('hidden');
    }

    _spawnFusionImpactSparks(state, accentColor, count = 16) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.5;
      const cy = h * 0.44;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.4 + Math.random() * 6.5;
        state.particles.push({
          x: cx + (Math.random() - 0.5) * 40,
          y: cy + (Math.random() - 0.5) * 50,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 2 + Math.random() * 3.2,
          life: 1,
          decay: 0.028 + Math.random() * 0.02,
          color: i % 2 === 0 ? '#fef08a' : accentColor
        });
      }
    }

    _spawnFusionBurstExplosion(state, accentColor, count = 160) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.5;
      const cy = h * 0.44;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.5 + Math.random() * 14.5;
        state.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 1.8 + Math.random() * 4.5,
          life: 1,
          decay: 0.011 + Math.random() * 0.014,
          color: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#fde047' : accentColor
        });
      }
    }

    _startFusionVfxCanvas(state, accentColor) {
      const canvas = this.dom.fcVfxCanvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      let t = 0;

      const loop = () => {
        if (this._fusionCineState !== state) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        const dpr = IS_MOBILE_SAFARI_GUARD ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        t += 0.025;
        const cx = w * 0.5;
        const cy = h * 0.44;

        // Ambient inward energy streams during stacking & charge
        if (state.phase === 'stacking' || state.phase === 'charge') {
          const spawnN = state.phase === 'charge' ? 5 : 2;
          for (let s = 0; s < spawnN; s++) {
            const ang = Math.random() * Math.PI * 2;
            const dist = 160 + Math.random() * 180;
            state.particles.push({
              x: cx + Math.cos(ang) * dist,
              y: cy + Math.sin(ang) * dist,
              vx: -Math.cos(ang) * (state.phase === 'charge' ? 7.8 : 4.5),
              vy: -Math.sin(ang) * (state.phase === 'charge' ? 7.8 : 4.5),
              r: 1.8 + Math.random() * 2.5,
              life: 1,
              decay: 0.032,
              color: Math.random() < 0.5 ? '#fde047' : accentColor
            });
          }
        } else if (state.phase === 'burst') {
          // Radiating golden god-rays behind empowered hero card!
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.22);
          for (let r = 0; r < 14; r++) {
            const a = (r / 14) * Math.PI * 2;
            ctx.fillStyle = r % 2 === 0 ? 'rgba(254, 240, 138, 0.12)' : 'rgba(250, 204, 21, 0.07)';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, Math.max(w, h) * 0.55, a, a + 0.11);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();

          // Gentle celebratory rising sparkles
          if (Math.random() < 0.45) {
            state.particles.push({
              x: cx + (Math.random() - 0.5) * 340,
              y: cy + 120 + Math.random() * 80,
              vx: (Math.random() - 0.5) * 0.8,
              vy: -(1.2 + Math.random() * 2.2),
              r: 1.5 + Math.random() * 2.4,
              life: 1,
              decay: 0.013,
              color: Math.random() < 0.65 ? '#fef08a' : accentColor
            });
          }
        }

        // Expanding shockwave ring on burst
        if (state.burstWave > 0 && state.burstWave < 46) {
          state.burstWave += 2.2;
          const r = state.burstWave * 14;
          const op = Math.max(0, 1 - state.burstWave / 46);
          ctx.strokeStyle = `rgba(254, 240, 138, ${op * 0.85})`;
          ctx.lineWidth = Math.max(1, 10 * op);
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Render & update all particles
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const p = state.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.985;
          p.vy *= 0.985;
          p.life -= p.decay;
          if (p.life <= 0) {
            state.particles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          if (!IS_MOBILE_SAFARI_GUARD) {
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        state.raf = requestAnimationFrame(loop);
      };
      state.raf = requestAnimationFrame(loop);
    }

    _evolveSelectedHero() {
      const targetHero = this._getFusionTargetHero();
      if (!targetHero || targetHero.evolved) return;
      const targetKey = targetHero.instKey || targetHero.id;
      this.fusionHeroId = targetKey;
      if (targetHero.level < 5 || this.magicStones < 5) {
        NS.sound.shieldBlock();
        return;
      }
      this.magicStones -= 5;
      this._saveMagicStones();
      const prog = this.heroProgress[targetKey] || {
        level: targetHero.level,
        exp: targetHero.exp,
        skillLv: targetHero.skillLv,
        skillExp: targetHero.skillExp
      };
      prog.evolved = true;
      this.heroProgress[targetKey] = prog;

      const scaled = NS.getHeroStatsAtLevel(
        { hp: targetHero.baseHp, atk: targetHero.baseAtk, rcv: targetHero.baseRcv },
        targetHero.level,
        true
      );
      const newCdMax = NS.getEffectiveSkillCd({ cdMax: targetHero.baseCdMax }, targetHero.skillLv, true);
      const liveHero = this.heroes.find((h) => (h.instKey || h.id) === targetKey);
      if (liveHero) {
        liveHero.evolved = true;
        liveHero.hp = scaled.hp;
        liveHero.atk = scaled.atk;
        liveHero.rcv = scaled.rcv;
        liveHero.cdMax = newCdMax;
        liveHero.cd = Math.min(liveHero.cd, liveHero.cdMax);
      }

      this._saveHeroLevels();
      this._updateBackpackBadges();
      this._recalcPartyVitals(true);
      this._renderParty();
      this._renderFusionView();
      NS.sound.evolveBurst();
      this.log(`✨ 【潛能解放進化】${targetHero.name} 覺醒為黑金解放形態！三圍 +35%、CD 降至 ${newCdMax}、解鎖破強化盾被動！`, 'gold');
    }

    _renderChapterModalContent() {
      // 1. Render 5 Chapter Tabs
      this.dom.chapterTabs.innerHTML = '';
      NS.CHAPTERS.forEach((ch, idx) => {
        const clearedCount = ch.stages.filter((s) => this.clearedChapters[s.id]).length;
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = `ch-tab-btn ${idx === this.modalChapterIndex ? 'active' : ''}`;
        tab.innerHTML = `
          <span class="ch-tab-roman">${ch.roman}</span>
          <span class="ch-tab-name">${ch.shortTitle}</span>
          <span class="ch-tab-prog">${clearedCount}/10</span>
        `;
        tab.addEventListener('click', () => {
          NS.sound.starClick();
          this.modalChapterIndex = idx;
          this._renderChapterModalContent();
        });
        this.dom.chapterTabs.appendChild(tab);
      });

      // 2. Render Selected Chapter Demon Lord Preview Banner
      const ch = NS.CHAPTERS[this.modalChapterIndex];
      this.dom.chapterBossBanner.innerHTML = `
        <img src="${ch.bossPortrait}" alt="${ch.bossName}" class="ch-boss-full-preview" loading="lazy" decoding="async" />
        <div class="ch-boss-banner-info">
          <div class="ch-boss-banner-top">
            <strong>${ch.title}</strong>
            <span class="ch-diff">${ch.difficulty}</span>
          </div>
          <div class="ch-boss-tag-row">
            <span class="boss-race-pill">👑 第 10 關魔王：${ch.bossName}</span>
            <span class="boss-attr-pill" style="border-color:${ch.accentColor};color:${ch.accentColor}">${ch.bossRaceElement}</span>
          </div>
          <p class="ch-boss-banner-sub">${ch.subtitle}</p>
        </div>
      `;

      // 3. Render 10 Stages Grid (Stages 1..9 + Stage 10 Demon Lord Boss!)
      this._loadStageStars();
      this.dom.stageGrid.innerHTML = '';
      ch.stages.forEach((st, sIdx) => {
        const cleared = this.clearedChapters[st.id];
        const earnedStars = Number((this.stageStars && this.stageStars[st.id]) || (cleared ? 1 : 0));
        const starStr = earnedStars > 0 ? `<span class="st-stars">${'★'.repeat(earnedStars)}${'☆'.repeat(Math.max(0, 3 - earnedStars))}</span>` : '';
        const roleTag = st.isBossStage ? '魔王' : sIdx === 8 ? '小魔王' : sIdx === 6 ? '巨獸' : `第 ${st.stageNum} 關`;
        const isCurrent = this.modalChapterIndex === this.chapterIndex && sIdx === this.stageIndex;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `stage-pill-btn ${st.isBossStage ? 'is-boss-stage' : ''} ${sIdx === 8 ? 'is-miniboss-stage' : ''} ${sIdx === 6 ? 'is-giant-stage' : ''} ${isCurrent ? 'is-current' : ''} ${cleared ? 'is-cleared' : ''}`;
        btn.innerHTML = `
          <div class="st-top">
            <span class="st-num">${roleTag}</span>
            <span class="st-badge">${starStr || `推薦 Lv.${st.recommendedLv || 1}`}</span>
          </div>
          <div class="st-name">${st.shortTitle}</div>
        `;
        btn.addEventListener('click', () => {
          this.dom.chapterModal.classList.add('hidden');
          this.startStage(this.modalChapterIndex, sIdx, true);
        });
        this.dom.stageGrid.appendChild(btn);
      });
    }

    _applyBattlefieldTheme(bgKey) {
      this._currentBgKey = bgKey;
      const GEMINI_STAGE_BG_MAP = {
        0: 'assets/battle_bg/bg_ch1_ashen.jpg?v=20261227_98',
        1: 'assets/battle_bg/bg_ch2_forest.jpg?v=20261227_98',
        2: 'assets/battle_bg/bg_ch3_volcano.jpg?v=20261227_98',
        3: 'assets/battle_bg/bg_ch4_skytemple.jpg?v=20261227_98',
        4: 'assets/battle_bg/bg_ch5_frostsea.jpg?v=20261227_98',
        5: 'assets/battle_bg/bg_ch6_mechcity.jpg?v=20261227_98',
        6: 'assets/battle_bg/bg_ch7_underworld.jpg?v=20261227_98',
        7: 'assets/battle_bg/bg_ch8_sundomain.jpg?v=20261227_98',
        8: 'assets/battle_bg/bg_ch9_dreamland.jpg?v=20261227_98',
        9: 'assets/battle_bg/bg_ch10_spirepeak.jpg?v=20261227_98',
        soul: 'assets/battle_bg/bg_soul_ruins.jpg?v=20261227_98',
        hell: 'assets/battle_bg/bg_hell_dragon.jpg?v=20261227_98',
        cny: 'assets/battle_bg/bg_cny_palace.jpg?v=20261231_248'
      };
      const geminiUrl = GEMINI_STAGE_BG_MAP[bgKey] || GEMINI_STAGE_BG_MAP[0];
      this._currentStageBgUrl = geminiUrl;
      // Keep ONLY the active stage backdrop cached so switching chapters never accumulates 13 decoded bitmaps in RAM!
      if (!this._marchBgCache || !this._marchBgCache[geminiUrl]) {
        this._marchBgCache = {};
        if (geminiUrl) {
          const pre = new Image();
          pre.src = geminiUrl;
          this._marchBgCache[geminiUrl] = pre;
        }
      }
      const stageEnvEl = document.getElementById('stage-env-backdrop');
      const battleStageEl = document.querySelector('.tos-battle-stage .battlefield-stage');
      if (battleStageEl && geminiUrl) {
        battleStageEl.style.setProperty('--tos-stage-bg-url', `url("${geminiUrl}")`);
        battleStageEl.classList.add('has-gemini-stage-bg');
      }
      if (stageEnvEl && geminiUrl) {
        stageEnvEl.style.backgroundImage = `url("${geminiUrl}")`;
        stageEnvEl.classList.add('has-gemini-stage-bg');
      }
      if (this.dom.cathedralBg && NS.CHAPTER_BG_URLS && NS.CHAPTER_BG_URLS[bgKey]) {
        this.dom.cathedralBg.style.backgroundImage = `url("${NS.CHAPTER_BG_URLS[bgKey]}")`;
      }
      const weatherMap = { 0: 'embers', 1: 'spores', 2: 'lava', 3: 'feathers', 4: 'bubbles', 5: 'feathers', 6: 'void', 7: 'lava', 8: 'spores', 9: 'starlight', hell: 'void', soul: 'starlight', cny: 'embers' };
      if (this.dom.ambientLayer) {
        this.dom.ambientLayer.dataset.weather = weatherMap[bgKey] || 'embers';
      }
      if (this.stageEnvBg && typeof this.stageEnvBg.setEnvironment === 'function') {
        this.stageEnvBg.setEnvironment(bgKey, {
          specialStageId: this.specialStageId,
          towerRun: this.towerRun,
          stageIndex: this.stageIndex,
          isBossWave: false
        });
      }
    }

    _syncBoardPuzzleShield() {
      const puzzleEnemy = this.enemies.find((e) => e.alive && e.shield && e.shield.type === 'puzzle');
      if (puzzleEnemy && puzzleEnemy.shield.puzzle) {
        this.board.setPuzzleShield(puzzleEnemy.shield.puzzle);
      } else {
        this.board.setPuzzleShield(null);
      }
    }

    async _playBossWarning(kicker, title, sub, isPhase2 = false) {
      if (!this.dom.bossWarningOverlay) return;
      this.dom.bwKicker.textContent = kicker;
      this.dom.bwTitle.textContent = title;
      this.dom.bwSub.textContent = sub;
      this.dom.bossWarningOverlay.classList.toggle('is-phase2-warn', !!isPhase2);
      this.dom.bossWarningOverlay.classList.remove('hidden');
      NS.sound.bossWarning();
      await sleep(1450);
      this.dom.bossWarningOverlay.classList.add('hidden');
    }

    startEndlessTower() {
      if (!NS.buildTowerFloorStage) return;
      this.specialStageId = null;
      this.towerRun = {
        floor: 1,
        maxFloors: NS.TOWER_MAX_FLOORS || 30,
        relics: [],
        phoenixUsed: false
      };
      this._startTowerFloor(1);
    }

    startBossRaidChallenge() {
      if (!NS.BossRaidChallenge) return;
      NS.SPECIAL_STAGES = NS.SPECIAL_STAGES || {};
      NS.SPECIAL_STAGES.special_boss_raid_dummy = NS.BossRaidChallenge.buildRaidStage();
      this.raidPeakTurnDmg = 0;
      this._raidLastResult = null;
      this.startSpecialStage('special_boss_raid_dummy');
      if (NS.showToast) NS.showToast('🔥 星穹創世魔像 5 回合極限打樁開始！全開技能飆高傷！', 'gold', 2800);
    }

    _startTowerFloor(floorNum) {
      if (!this.towerRun || !NS.buildTowerFloorStage) return;
      this.towerRun.floor = floorNum;
      const st = NS.buildTowerFloorStage(floorNum);
      this.towerStageData = st;
      if (this.dom.towerRelicModal) this.dom.towerRelicModal.classList.add('hidden');

      const carryHpRatio = floorNum > 1 && this.maxHp > 0
        ? Math.min(1, Math.max(0.35, (this.hp / this.maxHp) + 0.25))
        : 1.0;
      const relicAgg = this._getTowerRelicAgg();

      this._initBattleRunState(
        st.bgKey || 'hell',
        st.shortTitle,
        `${st.shortTitle}（已持有聖遺物 ${this.towerRun.relics.length} 件）`,
        st.bgmTrack || 'ch6',
        false
      );

      if (floorNum > 1) {
        this.hp = Math.min(this.maxHp, Math.max(1, Math.round(this.maxHp * carryHpRatio)));
        this._updateHpBar();
      }
      if (relicAgg.startReadyCd) {
        this.heroes.forEach((h) => { h.cd = 0; });
        this._renderParty();
        this.log('⚡ 【極速充能矩陣】全隊主動技 CD 歸 0，開局滿技待命！', 'gold');
      }
      if (relicAgg.startFullSeal) {
        this.resonanceCharge = 100;
        this._updateResonanceUi();
        this.log('💎 【龍刻永輝水晶】星穹龍刻能量直接充能至 100%！', 'gold');
      }
      this._renderBattleTacticalRibbon();
    }

    _openTowerRelicDraft(clearedFloor, stoneReward) {
      if (!this.towerRun || !this.dom.towerRelicModal) return;
      this._commitRunDroppedCards();
      this.busy = true;
      this.battleState = 'victory';
      this.board.inputEnabled = false;
      const maxF = this.towerRun.maxFloors || 15;
      const choices = NS.rollTowerRelics ? NS.rollTowerRelics(this.towerRun.relics, clearedFloor, 3) : [];
      if (this.dom.towerDraftTitle) {
        this.dom.towerDraftTitle.textContent = `突破無盡星穹塔第 ${clearedFloor} / ${maxF} 層・古代聖遺物 3 選 1`;
      }
      if (this.dom.towerDraftSub) {
        this.dom.towerDraftSub.textContent = `已獲得 +${stoneReward} 魔法石與全隊經驗！挑選 1 件改寫戰場規則的古代聖遺物，直闖第 ${clearedFloor + 1} 層`;
      }
      if (this.dom.towerRelicChoices) {
        this.dom.towerRelicChoices.innerHTML = '';
        choices.forEach((relic) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `relic-pick-card tier-${relic.tier || 'rare'}`;
          btn.style.setProperty('--relic-accent', relic.accent || '#f5d282');
          btn.dataset.relicId = relic.id;
          btn.innerHTML = `
            <div class="rpc-top-row">
              <img class="rpc-ico" src="assets/modal_ui/mdl_ico_relic_chalice.webp?v=20261227_94" alt="" draggable="false" loading="lazy" decoding="async" />
              <span class="rpc-tier">${relic.tierLabel || '古代聖遺物'}</span>
            </div>
            <h3 class="rpc-name">${relic.name}</h3>
            <p class="rpc-desc">${relic.desc}</p>
            <span class="rpc-cta">領取此聖遺物並登塔</span>
          `;
          btn.addEventListener('click', () => this._selectTowerRelic(relic));
          this.dom.towerRelicChoices.appendChild(btn);
        });
      }
      if (this.dom.towerOwnedRelics) {
        const owned = this.towerRun.relics || [];
        this.dom.towerOwnedRelics.innerHTML = owned.length > 0
          ? owned.map((id) => {
              const r = NS.getTowerRelicById ? NS.getTowerRelicById(id) : null;
              return r ? `<span class="tower-relic-chip tier-${r.tier}" title="${r.desc}">${r.name}</span>` : '';
            }).join('')
          : '<span class="tower-relic-empty">尚無已裝備聖遺物（本層為第 1 件祝福！）</span>';
      }
      if (NS.sound && typeof NS.sound.relicDraft === 'function') {
        NS.sound.relicDraft();
      } else {
        NS.sound.victory();
      }
      this.dom.towerRelicModal.classList.remove('hidden');
    }

    _selectTowerRelic(relic) {
      if (!this.towerRun || !relic) return;
      if (!this.towerRun.relics.includes(relic.id)) {
        this.towerRun.relics.push(relic.id);
      }
      NS.sound.starClick();
      if (this.dom.towerRelicModal) this.dom.towerRelicModal.classList.add('hidden');
      const nextFloor = Math.min(this.towerRun.maxFloors || 15, (this.towerRun.floor || 1) + 1);
      this._startTowerFloor(nextFloor);
      this.log(`🏺 獲得聖遺物【${relic.name}】！${relic.desc}`, 'gold');
    }

    _skipTowerRelicAndAdvance() {
      if (!this.towerRun) return;
      NS.sound.heal();
      this.magicStones += 2;
      this._saveMagicStones();
      this._updateBackpackBadges();
      this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.5));
      if (this.dom.towerRelicModal) this.dom.towerRelicModal.classList.add('hidden');
      const nextFloor = Math.min(this.towerRun.maxFloors || 15, (this.towerRun.floor || 1) + 1);
      this._startTowerFloor(nextFloor);
      this.log('✨ 略過聖遺物挑選：獲得額外 💎 +2 魔法石並大幅回復隊伍生命，邁向下一層！', 'gold');
    }

    _retreatFromTowerToMap() {
      NS.sound.starClick();
      if (this.dom.towerRelicModal) this.dom.towerRelicModal.classList.add('hidden');
      this.towerRun = null;
      this.towerStageData = null;
      this._returnToWorldMapAfterStage();
    }

    startSpecialStage(specialId) {
      const st = NS.SPECIAL_STAGES && NS.SPECIAL_STAGES[specialId];
      if (!st) return;
      this.towerRun = null;
      this.towerStageData = null;
      this.specialStageId = specialId;
      this._initBattleRunState(st.bgTheme || 'soul', st.shortTitle, st.title, st.isBossStage ? 'boss' : 'ch4', !st.isTraining);
    }

    startStage(chapterIdx, stageIdx = 0, showIntro = false) {
      this.towerRun = null;
      this.towerStageData = null;
      this.specialStageId = null;
      this.chapterIndex = chapterIdx;
      this.stageIndex = stageIdx;
      if (!this.titleScreenActive) this._writeSaveSlot();
      const ch = this.currentChapter;
      const st = this.currentStage;
      this._initBattleRunState(chapterIdx, `${ch.shortTitle}・${st.shortTitle}`, `${ch.title} ${st.title}`, ch.id, showIntro);
    }

    _initBattleRunState(bgKey, pillLabel, logTitle, bgmTrack, showIntro) {
      // Increment stageRunId to immediately abort ANY stale async wave/skill/turn timers!
      this.stageRunId++;
      if (this.board && typeof this.board.resumeVfx === 'function') this.board.resumeVfx();
      this._recycleHeavyHubGrids();
      this._stopDungeonAdvanceTransition();
      if (typeof this._bossTransformSkip === 'function') this._bossTransformSkip();
      if (this.bossTransformVfx) this.bossTransformVfx.stop();
      if (this.dom.bossTransformOverlay) this.dom.bossTransformOverlay.classList.add('hidden');
      if (this.resonanceTimerId) {
        clearInterval(this.resonanceTimerId);
        this.resonanceTimerId = null;
      }
      if (this.board) this.board.cancelDrag();

      // Hide every overlay cleanly before starting the new stage
      this._cancelResultAutoReturn();
      this._stopVictoryVfx();
      this.dom.chapterModal.classList.add('hidden');
      this.dom.resultModal.classList.add('hidden');
      this.dom.skillModal.classList.add('hidden');
      this.dom.resonanceModal.classList.add('hidden');
      this.dom.waveBanner.classList.add('hidden');
      if (this.dom.bossWarningOverlay) this.dom.bossWarningOverlay.classList.add('hidden');
      if (this.dom.towerRelicModal) this.dom.towerRelicModal.classList.add('hidden');

      const ch = this.currentChapter;
      this.dom.body.className = (this.specialStageId || this.towerRun)
        ? (typeof bgKey === 'string' ? `theme-${bgKey}` : (NS.CHAPTERS[bgKey]?.themeClass || ch.themeClass))
        : ch.themeClass;
      this._applyBattlefieldTheme(bgKey);
      this.dom.chapterPill.textContent = pillLabel;
      this._savedBattleBgm = null;
      this._storyOnComplete = null;
      this._activeStoryBgUrl = null;
      this._activeStoryTheme = null;
      this._activeStoryIsOutro = false;
      const storyPack = showIntro && this.stageStoryEnabled ? this._prepareStageStorySlides() : { banner: '', slides: [] };
      const willShowStory = !this.titleScreenActive && storyPack.slides.length > 0;
      if (NS.bgm) {
        if (this.titleScreenActive) {
          NS.bgm.setTrack('title', 0, -1);
        } else if (willShowStory) {
          NS.bgm.setTrack(storyPack.bgmKey || 'map', 0, -1);
        } else {
          const resolved = this._getStageBattleBgm(false);
          NS.bgm.setTrack(resolved.key, resolved.semi, resolved.variant);
        }
      }

      this.busy = false;
      this.battleState = 'loading_wave';
      this.waveIndex = 0;
      this.turnCount = 1;
      this.maxComboRecord = 0;
      this.totalDamageDealt = 0;
      this.raidPeakTurnDmg = 0;
      this._raidLastResult = null;
      this.runExpGained = 0;
      this.runStonesGained = 0;
      this.runDroppedCards = [];
      this._pendingDropsCommitted = false;
      this._syncLootHud();
      this.resonanceCharge = 35;
      // P2: Capture active Weekly Rift Affixes & Daily Trial rules for this run!
      this.activeRiftAffixes = Array.isArray(NS._activeRiftAffixes) && NS._activeRiftAffixes.length > 0
        ? NS._activeRiftAffixes.slice()
        : null;
      this.activeDailyTrial = NS._activeDailyTrial || null;
      NS._activeRiftAffixes = null;
      NS._activeDailyTrial = null;
      const riftAggInit = this._getActiveRiftAgg();
      if (riftAggInit.startSeal > 0) {
        this.resonanceCharge = Math.min(100, this.resonanceCharge + riftAggInit.startSeal);
      }
      this.mechaOverdriveCharge = 0;
      this.fairyShieldPct = 0;
      this.partyStatuses = {};

      this.buffs = {
        lightBoost: 1.0,
        fireBoost: 1.0,
        teamAtkBoost: 1.0,
        ignoreDef: false,
        ignoreAllShields: false,
        resonanceAtkBoost: 1.0,
        fireDropTurns: 0,
        timePenalty: 0,
        timeBonus: 0,
        damageReduction: 0,
        formationRcvBoost: 1.0
      };
      this.activeFormations = new Set();
      this._renderFormationBar();
      this._syncShieldBarUi();
      this.board.fireBoostTurns = 0;
      this.board.freeArrangeActive = false;
      this.board.setPuzzleShield(null);
      this.dom.freeArrangeBar.classList.add('hidden');

      this.heroes = this.teamIds.map((instKey, idx) => {
        const baseId = NS.getBaseCardId(instKey);
        const base = NS.CARD_CATALOG[baseId] || NS.HEROES[idx];
        return this._buildHeroInstance(base, idx, instKey);
      });
      this.runStartLevels = {};
      this.heroes.forEach((h) => {
        this.runStartLevels[h.id] = h.level;
      });
      this._recalcPartyVitals(false);
      // Re-apply startCdReduction from Boss/BG synergy + Dual Leader same-race bonus + Armed Dragon Crafts (capped so Wave 1 never starts at instant 0-CD nuke!)
      const cdDrop = Math.min(2, ((this.teamSynergy && this.teamSynergy.flags && this.teamSynergy.flags.startCdReduction) || 0) + ((this.dualLeaderFx && this.dualLeaderFx.startCdReduce) || 0));
      this.heroes.forEach((h, slotIdx) => {
        const eqCraft = NS.getSlotArmedCraft ? NS.getSlotArmedCraft(this.teamCrafts, slotIdx) : null;
        const totalDrop = Math.min(3, cdDrop + ((eqCraft && eqCraft.cdReduce) || 0));
        if (totalDrop > 0) h.cd = Math.max(1, h.cd - totalDrop);
      });

      this.dom.combatLog.innerHTML = '';
      this.dom.statTurn.textContent = '1';
      this.dom.statMaxCombo.textContent = '0 Combo';
      this.dom.statTotalDmg.textContent = '0';

      this.board.initFreshBoard();
      this._renderParty();
      this._updateHpBar();
      this._updateResonanceUi();
      this._updateBackpackBadges();
      this._renderBuffs();

      this.log(`🏰 進入 ${logTitle}！`, 'gold');

      if (willShowStory) {
        if (!this.specialStageId) this.seenChapterIntros[ch.id] = true;
        this._openStorySequence(storyPack.banner, storyPack.slides, {
          bgUrl: storyPack.bgUrl || null,
          bgmKey: storyPack.bgmKey || null,
          theme: storyPack.theme || null,
          isOutro: false
        });
      } else {
        this._stopStoryTypewriter();
        this.dom.storyModal.classList.add('hidden');
        this.loadWave(0);
      }
    }

    _prepareStageStorySlides() {
      if (this.specialStageId) {
        if (this.specialStageId.startsWith('special_cny_') && typeof NS.getCnyIntroStory === 'function') {
          const cnyPack = NS.getCnyIntroStory(this.specialStageId);
          if (cnyPack && Array.isArray(cnyPack.slides) && cnyPack.slides.length > 0) {
            return cnyPack;
          }
        }
        if (NS.SeriesEngine && typeof NS.SeriesEngine.getIntroStory === 'function') {
          const sPack = NS.SeriesEngine.getIntroStory(this.specialStageId);
          if (sPack && Array.isArray(sPack.slides) && sPack.slides.length > 0) {
            return sPack;
          }
        }
        const st = NS.SPECIAL_STAGES && NS.SPECIAL_STAGES[this.specialStageId];
        const slides = (NS.getSpecialStageStory && NS.getSpecialStageStory(this.specialStageId)) || [];
        return {
          banner: `✦ 特別秘境・${st ? st.shortTitle : '古神遺跡'}・過場劇情 ✦`,
          slides
        };
      }
      const ch = this.currentChapter;
      const st = this.currentStage;
      const slides = (NS.getStageInterludeStory && NS.getStageInterludeStory(ch, this.stageIndex)) ||
        (ch && ch.story ? ch.story : []);
      const stageTag = st && st.isBossStage
        ? `👑 ${ch.title}・第 ${this.chapterIndex + 1}-10 關 魔王對峙劇情 👑`
        : this.stageIndex === 0
          ? `✦ ${ch.title}・第 ${this.chapterIndex + 1}-1 關 章節序幕 ✦`
          : `✦ ${ch.title}・${st ? st.shortTitle : `關卡 ${this.chapterIndex + 1}-${this.stageIndex + 1}`} 過場對話 ✦`;
      return { banner: stageTag, slides };
    }

    _openStorySequence(banner, slides, opts = null) {
      this._stopStoryTypewriter();
      this.activeStoryBanner = banner || `✦ ${this.currentChapter.title}・過場劇情 ✦`;
      this.activeStorySlides = slides && slides.length > 0 ? slides : (this.currentChapter.story || []);
      this._storyOnComplete = (opts && typeof opts.onComplete === 'function') ? opts.onComplete : null;
      this._activeStoryBgUrl = (opts && opts.bgUrl) ? opts.bgUrl : null;
      this._activeStoryTheme = (opts && opts.theme) ? opts.theme : null;
      this._activeStoryIsOutro = !!(opts && opts.isOutro);
      if (NS.bgm && opts && opts.bgmKey) {
        NS.bgm.setTrack(opts.bgmKey, 0, -1);
      }
      this.storyIndex = 0;
      this.battleState = 'story';
      if (this.board) this.board.inputEnabled = false;
      this._renderStorySlide();
      this.dom.storyModal.classList.remove('hidden');
    }

    _stopStoryTypewriter() {
      if (this._storyTypeTimer) {
        clearInterval(this._storyTypeTimer);
        this._storyTypeTimer = null;
      }
    }

    _renderStorySlide() {
      const slides = this.activeStorySlides && this.activeStorySlides.length > 0
        ? this.activeStorySlides
        : (this.currentChapter && this.currentChapter.story) || [];
      const slide = slides[this.storyIndex];
      if (!slide) {
        this._closeStoryModal();
        return;
      }

      this._stopStoryTypewriter();
      const isEnemy = slide.side === 'enemy';
      const isLast = this.storyIndex >= slides.length - 1;
      const isBossStage = !!(this.currentStage && this.currentStage.isBossStage);

      this.dom.storyChapterTag.textContent = String(this.activeStoryBanner || `${this.currentChapter.title}・過場劇情`).replace(/[✦✧★👑⚔]/g, '').trim();
      if (this.dom.storyModalCard) {
        this.dom.storyModalCard.classList.toggle('is-enemy-speaker', isEnemy);
      }
      if (this.dom.storySideBadge) {
        const cleanBadge = String(slide.sideBadge || (isEnemy ? '魔王陣營' : '主角團')).replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D\s]+/u, '').trim() || (isEnemy ? '魔王陣營' : '主角團');
        const badgeIco = isEnemy ? 'assets/battle_ui/crown_top.webp?v=20261226_78' : 'assets/victory_ui/vic_ico_crossed_swords.webp?v=20261227_92';
        this.dom.storySideBadge.innerHTML = `<img class="tos-inline-ico" src="${badgeIco}" alt="" draggable="false" loading="lazy" decoding="async" /><span>${cleanBadge}</span>`;
      }
      if (this.dom.storyCounter) {
        this.dom.storyCounter.textContent = `${this.storyIndex + 1} / ${slides.length}`;
      }
      if (this.dom.storyProgressDots) {
        this.dom.storyProgressDots.innerHTML = slides
          .map((_, idx) => `<span class="story-dot ${idx === this.storyIndex ? 'active' : idx < this.storyIndex ? 'done' : ''}"></span>`)
          .join('');
      }
      if (this.dom.btnStoryPrev) {
        this.dom.btnStoryPrev.disabled = this.storyIndex <= 0;
      }
      if (this.dom.storyPrevLine) {
        if (this.storyIndex > 0 && slides[this.storyIndex - 1]) {
          const prev = slides[this.storyIndex - 1];
          this.dom.storyPrevLine.innerHTML = `<b>上一句｜${prev.speaker}：</b>${prev.text}`;
          this.dom.storyPrevLine.classList.remove('hidden');
        } else {
          this.dom.storyPrevLine.classList.add('hidden');
        }
      }

      // Stage-themed Gemini vertical story backdrop (uses bespoke CNY palace backdrop for CNY event!)
      const bgImg = document.getElementById('story-bg-img');
      if (bgImg) {
        if (this._activeStoryBgUrl) {
          bgImg.src = this._activeStoryBgUrl;
        } else {
          const ch = Math.max(0, Math.min(9, Number(this.chapterIndex || 0)));
          const stVar = (Number(this.stageIndex || 0) % 2);
          const bgNum = String(ch * 2 + stVar + 1).padStart(2, '0');
          bgImg.src = `assets/story_bg/story_bg_${bgNum}.jpg?v=20270102_291`;
        }
      }

      // Resolve V3 full-body transparent cutouts (reuse existing character PNG/WebP — NO redrawing!)
      const resolveCutout = (p) => {
        if (!p) return '';
        if (typeof NS.getEnemyCutoutUrl === 'function') return NS.getEnemyCutoutUrl(p);
        return p;
      };
      const isNarration = Boolean(slide.isNarration || !slide.portrait || String(slide.speaker || '').includes('旁白'));
      const stageUpper = document.getElementById('story-stage-upper');
      const nameplateWrap = document.getElementById('story-nameplate-wrap');
      const prevImg = document.getElementById('story-prev-portrait');
      const prevSlide = this.storyIndex > 0 ? slides[this.storyIndex - 1] : null;
      const showDual = Boolean(
        !isNarration &&
        prevSlide &&
        prevSlide.portrait &&
        !prevSlide.isNarration &&
        !String(prevSlide.speaker || '').includes('旁白') &&
        prevSlide.speaker !== slide.speaker
      );

      if (stageUpper) {
        stageUpper.classList.toggle('is-narration-mode', isNarration);
        stageUpper.classList.toggle('is-dual-mode', showDual);
        stageUpper.classList.toggle('is-single-mode', !isNarration && !showDual);
      }
      if (nameplateWrap) {
        nameplateWrap.classList.toggle('hidden', isNarration);
      }
      const applyVnFraming = (imgEl, url) => {
        if (!imgEl) return;
        const m = (typeof NS.getVnCutoutFrame === 'function')
          ? NS.getVnCutoutFrame(url)
          : { a: 0.95, vh: 0.94, s: 1.04, dy: 0 };
        imgEl.style.setProperty('--vn-s', String(m.s || 1.04));
        imgEl.style.setProperty('--vn-dy', `${Number(m.dy || 0)}%`);
        imgEl.classList.toggle('is-wide-cutout', (m.a || 1) > 1.12);
      };

      const ambientEl = document.getElementById('vn-ambient-vfx');
      const auraEl = document.getElementById('vn-speaker-aura');
      const speedEl = document.getElementById('vn-speedlines-flash');
      const chThemes = ['embers', 'forest', 'frost', 'holy', 'void', 'mecha', 'void', 'embers', 'frost', 'holy'];
      if (ambientEl) {
        const chIdx = Math.max(0, Math.min(9, Number(this.chapterIndex || 0)));
        ambientEl.dataset.vnTheme = this._activeStoryTheme || chThemes[chIdx] || 'holy';
      }
      if (auraEl) {
        auraEl.classList.toggle('hidden', isNarration);
        auraEl.classList.toggle('is-enemy-aura', isEnemy);
        auraEl.classList.toggle('is-dual-pos', showDual);
      }

      if (prevImg) {
        if (showDual) {
          const prevUrl = resolveCutout(prevSlide.portrait);
          applyVnFraming(prevImg, prevSlide.portrait);
          prevImg.src = prevUrl;
          prevImg.onerror = () => { prevImg.onerror = null; prevImg.src = prevSlide.portrait; };
          prevImg.classList.remove('hidden');
        } else {
          prevImg.classList.add('hidden');
        }
      }

      if (this.dom.storyPortrait) {
        if (isNarration) {
          this.dom.storyPortrait.classList.add('hidden');
        } else {
          this.dom.storyPortrait.classList.remove('hidden');
          this.dom.storyPortrait.classList.remove('is-speaking-pop');
          applyVnFraming(this.dom.storyPortrait, slide.portrait);
          this.dom.storyPortrait.onerror = () => {
            this.dom.storyPortrait.onerror = null;
            this.dom.storyPortrait.src = slide.portrait;
          };
          this.dom.storyPortrait.src = resolveCutout(slide.portrait);
          void this.dom.storyPortrait.offsetWidth;
          this.dom.storyPortrait.classList.add('is-speaking-pop');
        }
      }

      // Contextual dramatic impact shake + focus speed-lines on intense dialogue lines!
      const rawLineTxt = String(slide.text || '');
      const isDramatic = !isNarration && /(！|!|吼|斬|轟|裂|爆|覺醒|決戰|毀滅|封印|燃燒|殺|雷霆|崩壞|降臨)/.test(rawLineTxt);
      if (stageUpper) {
        stageUpper.classList.remove('vn-impact-shake');
        if (isDramatic) {
          void stageUpper.offsetWidth;
          stageUpper.classList.add('vn-impact-shake');
        }
      }
      if (speedEl) {
        speedEl.classList.remove('is-impact-flash');
        speedEl.classList.toggle('is-enemy-flash', isEnemy);
        if (isDramatic) {
          void speedEl.offsetWidth;
          speedEl.classList.add('is-impact-flash');
        }
      }
      if (this.dom.storySpeaker) this.dom.storySpeaker.textContent = slide.speaker || '';
      if (this.dom.storyRace) this.dom.storyRace.textContent = slide.race || '';
      if (this.dom.storyMoodChip) {
        if (slide.mood) {
          this.dom.storyMoodChip.textContent = slide.mood;
          this.dom.storyMoodChip.classList.remove('hidden');
        } else {
          this.dom.storyMoodChip.classList.add('hidden');
        }
      }

      if (this.dom.btnStoryNext) {
        const lastLabel = this._activeStoryIsOutro ? '領取神祇祝福' : (isBossStage ? '直面魔王決戰' : '拔劍出征');
        this.dom.btnStoryNext.setAttribute('aria-label', isLast ? lastLabel : '繼續對話');
      }

      // Smooth JRPG Typewriter Text Reveal
      const fullText = slide.text || '';
      this._storyFullText = fullText;
      this._storyTypingDone = false;
      this.dom.storyText.textContent = '';
      if (this.dom.storyTypingCaret) this.dom.storyTypingCaret.style.opacity = '0.35';

      let charIdx = 0;
      this._storyTypeTimer = setInterval(() => {
        charIdx += 2;
        if (charIdx >= fullText.length) {
          this._finishStoryTyping();
          return;
        }
        this.dom.storyText.textContent = fullText.slice(0, charIdx);
        if (charIdx % 6 === 0 && NS.sound && typeof NS.sound.dialogueBlip === 'function') {
          NS.sound.dialogueBlip(isEnemy);
        }
      }, 24);
    }

    _finishStoryTyping() {
      this._stopStoryTypewriter();
      this._storyTypingDone = true;
      if (this.dom.storyText) this.dom.storyText.textContent = this._storyFullText || '';
      if (this.dom.storyTypingCaret) this.dom.storyTypingCaret.style.opacity = '1';
    }

    _prevStory() {
      if (this.storyIndex <= 0) return;
      NS.sound.swap();
      this.storyIndex--;
      this._renderStorySlide();
    }

    _advanceStory() {
      if (!this._storyTypingDone) {
        this._finishStoryTyping();
        return;
      }
      NS.sound.starClick();
      this.storyIndex++;
      const slides = this.activeStorySlides || [];
      if (this.storyIndex >= slides.length) {
        this._closeStoryModal();
      } else {
        this._renderStorySlide();
      }
    }

    _closeStoryModal() {
      this._stopStoryTypewriter();
      this._storyTypingDone = true;
      this.dom.storyModal.classList.add('hidden');
      const onComplete = this._storyOnComplete;
      this._storyOnComplete = null;
      this._activeStoryBgUrl = null;
      this._activeStoryTheme = null;
      this._activeStoryIsOutro = false;
      if (typeof onComplete === 'function') {
        onComplete();
        return;
      }
      if (NS.bgm) {
        const resolved = this._getStageBattleBgm(false);
        NS.bgm.setTrack(resolved.key, resolved.semi, resolved.variant);
      }
      this.loadWave(0);
    }

    async loadWave(index) {
      const runId = this.stageRunId;
      this.busy = true;
      this.battleState = 'loading_wave';
      this.board.inputEnabled = false;
      this.waveIndex = index;

      const waves = this.currentStage.waves;
      const waveData = waves[index];
      const relicAgg = this._getTowerRelicAgg();
      const isTrainStage = !!(this.currentStage && (this.currentStage.isTraining || this.currentStage.isTutorial));
      if (NS.onboarding && typeof NS.onboarding.syncBattleCoach === 'function') {
        NS.onboarding.syncBattleCoach(this);
      }
      let rawWaveEnemies = (typeof NS.transformWaveForRebalance === 'function' && !this.towerRun && !isTrainStage)
        ? NS.transformWaveForRebalance(waveData.enemies, this.chapterIndex, this.stageIndex, index, waves.length, !!this.specialStageId)
        : waveData.enemies;
      if (this.currentStage && this.currentStage.isCnyEvent && NS.CnyEvent && typeof NS.CnyEvent.maybeInjectGoldenRam === 'function') {
        const ramRes = NS.CnyEvent.maybeInjectGoldenRam(this.currentStage, index, rawWaveEnemies);
        if (ramRes && ramRes.injected) {
          rawWaveEnemies = ramRes.enemies;
          if (NS.showToast) NS.showToast('🐑 祥瑞金福羊奇遇亂入！3 回合內高連擊擊倒 100% 必掉頂級練等神獸！', 'gold', 3400);
          this.log('🐑 【新春奇遇】祥瑞招福・金福羊亂入本波！3 回合內擊破必掉頂級練等素材（最高 +72,000 EXP）！', 'gold');
        }
      }
      this.enemies = rawWaveEnemies.map((e) => {
        const inst = { ...e, maxHp: e.hp, alive: true };
        if (NS.applyHighDiffScaling && !this.towerRun && !isTrainStage && !inst.isBonusSlime) {
          NS.applyHighDiffScaling(inst, this.chapterIndex, this.stageIndex, !!this.specialStageId);
        }
        const riftAggW = this._getActiveRiftAgg();
        if (riftAggW.enemyHpMult > 1 && !inst.isBonusSlime) {
          inst.hp = Math.round(inst.hp * riftAggW.enemyHpMult);
          inst.maxHp = inst.hp;
        }
        if (riftAggW.enemyAtkMult > 1 && !inst.isBonusSlime) {
          inst.atk = Math.round(inst.atk * riftAggW.enemyAtkMult);
        }
        inst._phase1MaxHp = inst.maxHp;
        inst._phase1Atk = inst.atk;
        inst._phase1Def = inst.def || 0;
        inst._phase1CdMax = inst.cdMax || 2;
        if (relicAgg.startEnemyDelay > 0) {
          inst.cd = Math.max(1, (inst.cd || inst.cdMax || 2) + relicAgg.startEnemyDelay);
        }
        if (index === 0 && riftAggW.partyCdReduce > 0 && Array.isArray(this.heroes)) {
          this.heroes.forEach((h) => { if (h && h.cd > 0) h.cd = Math.max(0, h.cd - riftAggW.partyCdReduce); });
        }
        inst.expReward = NS.getEnemyExpReward(inst, this.chapterIndex, this.stageIndex);
        return inst;
      });
      // P2: Preemptive Board Convert (先制轉珠) when an enemy arrives with preemptiveConvert!
      const preConvEnemy = this.enemies.find((e) => e && e.alive && e.preemptiveConvert);
      if (preConvEnemy && this.board && typeof this.board.transformOrbs === 'function') {
        const pc = preConvEnemy.preemptiveConvert;
        let rem = pc.count || 4;
        this.board.transformOrbs(
          (orb) => {
            if (rem > 0 && orb && orb.type === pc.fromEl) { rem--; return true; }
            return false;
          },
          (orb) => { orb.type = pc.toEl || 'fire'; }
        );
        if (NS.showToast && pc.msg) NS.showToast(pc.msg, 'warn', 2600);
        if (pc.msg) this.log(pc.msg, 'danger');
      }
      this.selectedEnemyId = this.enemies[0].id;
      this._renderBattleTacticalRibbon();

      const stageLabel = this.towerRun
        ? this.currentStage.shortTitle
        : this.specialStageId
          ? this.currentStage.shortTitle
          : `關卡 ${this.chapterIndex + 1}-${this.stageIndex + 1}`;
      this.dom.waveBadge.textContent = `${stageLabel}・WAVE ${waveData.waveNum} / ${waves.length}`;
      this._renderEnemies();
      this._syncBossEncounterMode(!!waveData.isBossWave);
      if (this.stageEnvBg && typeof this.stageEnvBg.setEnvironment === 'function') {
        this.stageEnvBg.setEnvironment(this._currentBgKey, {
          specialStageId: this.specialStageId,
          towerRun: this.towerRun,
          stageIndex: this.stageIndex,
          isBossWave: !!waveData.isBossWave
        });
      }
      this._syncBoardPuzzleShield();
      if (this.board && typeof this.board.clearAllTerrains === 'function') {
        this.board.clearAllTerrains();
      }
      // Centralized 0..2 Hazard & Terrain Matrix (preserves Training Lab exact presets!)
      let matrixPlan = null;
      if (!(this.currentStage && this.currentStage.isTraining)) {
        if (this.towerRun && typeof NS.getTowerFloorHazardPlan === 'function') {
          matrixPlan = NS.getTowerFloorHazardPlan(this.towerRun.floor || 1);
        } else if (this.specialStageId && typeof NS.getSpecialHazardPlan === 'function') {
          matrixPlan = NS.getSpecialHazardPlan(this.specialStageId, waveData.waveNum || (index + 1), waves.length);
        } else if (!this.specialStageId && typeof NS.getMainStageHazardPlan === 'function') {
          matrixPlan = NS.getMainStageHazardPlan(this.chapterIndex, this.stageIndex, index, waves.length);
        }
      }
      if (matrixPlan) {
        // Clear leftover orb obstacles from the previous wave so waves never stack > 2 hazard kinds
        if (this.board && Array.isArray(this.board.grid) && typeof this.board.clearOrbObstacles === 'function') {
          let clearedAny = false;
          for (let rr = 0; rr < this.board.rows; rr++) {
            for (let cc = 0; cc < this.board.cols; cc++) {
              const o = this.board.grid[rr][cc];
              if (o && typeof this.board.hasAnyObstacle === 'function' && this.board.hasAnyObstacle(o)) {
                this.board.clearOrbObstacles(o);
                const oEl = this.board.orbElements && this.board.orbElements.get(o.id);
                if (oEl && typeof this.board._updateOrbVisual === 'function') this.board._updateOrbVisual(oEl, o);
                clearedAny = true;
              }
            }
          }
          if (clearedAny && typeof this.board._syncHazardVfx === 'function') this.board._syncHazardVfx();
        }
        if (this.board && Array.isArray(matrixPlan.obstacles)) {
          matrixPlan.obstacles.forEach((ob) => {
            if (ob && ob.kind && ob.count) this.board.applyRandomObstacles(ob.kind, ob.count);
          });
        }
        if (this.board && matrixPlan.terrains) {
          const mt = matrixPlan.terrains;
          if (Array.isArray(mt.sticky)) mt.sticky.forEach(([r, c]) => this.board.setCellTerrain(r, c, { sticky: true }));
          if (Array.isArray(mt.burnTile)) mt.burnTile.forEach(([r, c]) => this.board.setCellTerrain(r, c, { burnTile: true }));
          if (Array.isArray(mt.hellfire)) mt.hellfire.forEach(([r, c]) => this.board.setCellTerrain(r, c, { hellfire: true }));
          if (Array.isArray(mt.fog)) this.board.applyFogArea(mt.fog);
          if (mt.orderPath && mt.orderPath.start && mt.orderPath.end) this.board.setOrderPath(mt.orderPath.start, mt.orderPath.end);
          if (Array.isArray(mt.shiftZones)) mt.shiftZones.forEach((z) => this.board.setShiftZone(z.cells, z.element));
        }
        if (Array.isArray(matrixPlan.labels) && matrixPlan.labels.length > 0) {
          this.log(`⚠ 本波妨礙／地形（${matrixPlan.labels.length}/2）：${matrixPlan.labels.join(' ＋ ')}`, 'danger');
        }
      } else {
        if (this.board && Array.isArray(waveData.initialObstacles)) {
          waveData.initialObstacles.forEach((ob) => {
            if (ob && ob.kind && ob.count) {
              this.board.applyRandomObstacles(ob.kind, ob.count);
            }
          });
        }
        if (this.board && waveData.initialTerrains) {
          const it = waveData.initialTerrains;
          if (Array.isArray(it.sticky)) it.sticky.forEach(([r, c]) => this.board.setCellTerrain(r, c, { sticky: true }));
          if (Array.isArray(it.burnTile)) it.burnTile.forEach(([r, c]) => this.board.setCellTerrain(r, c, { burnTile: true }));
          if (Array.isArray(it.hellfire)) it.hellfire.forEach(([r, c]) => this.board.setCellTerrain(r, c, { hellfire: true }));
          if (Array.isArray(it.fog)) this.board.applyFogArea(it.fog);
          if (it.orderPath && it.orderPath.start && it.orderPath.end) this.board.setOrderPath(it.orderPath.start, it.orderPath.end);
          if (Array.isArray(it.shiftZones)) it.shiftZones.forEach((z) => this.board.setShiftZone(z.cells, z.element));
        }
      }
      this._showInspectorForEnemy(this.enemies[0]);

      const inNonBattleUi = this.titleScreenActive || (this.dom.chapterModal && !this.dom.chapterModal.classList.contains('hidden'));
      const waveSub = waveData.subtitle || (this.towerRun ? '擊破星塔守衛・奪取古代聖遺物祝福！' : '');
      if (waveData.isBossWave) {
        const boss = this.enemies[0];
        if (NS.bgm) {
          const resolvedBoss = this._getStageBattleBgm(true);
          this._savedBattleBgm = { key: resolvedBoss.key, semi: resolvedBoss.semi, variant: resolvedBoss.variant };
          if (!inNonBattleUi) NS.bgm.setTrack(resolvedBoss.key, resolvedBoss.semi, resolvedBoss.variant);
        }
        this._syncBattleTension(true);
        await this._playBossWarning('⚠ BOSS APPROACHING ⚠', boss ? boss.name : '魔王降臨', waveSub, false);
        if (runId !== this.stageRunId) return;
      } else {
        this.dom.waveBannerTitle.textContent = waveData.title;
        this.dom.waveBannerSub.textContent = waveSub;
        this.dom.waveBanner.classList.remove('boss-banner');
        this.dom.waveBanner.classList.remove('hidden');
        if (NS.bgm) {
          const resolvedWave = this._getStageBattleBgm(false);
          this._savedBattleBgm = { key: resolvedWave.key, semi: resolvedWave.semi, variant: resolvedWave.variant };
          if (!inNonBattleUi) NS.bgm.setTrack(resolvedWave.key, resolvedWave.semi, resolvedWave.variant);
        }
        this._syncBattleTension(false);
        await sleep(1100);
        if (runId !== this.stageRunId) return;
        this.dom.waveBanner.classList.add('hidden');
      }
      this.log(`⚔ 進入 ${waveData.title}`, waveData.isBossWave ? 'danger' : 'gold');

      // Check Preemptive Boss Actions
      for (const enemy of this.enemies) {
        if (!enemy.preemptive) continue;
        if (runId !== this.stageRunId) return;
        NS.sound.enemySkill();
        await this._applyEnemyDisruption(enemy, enemy.preemptive, true);
        await sleep(420);
        if (runId !== this.stageRunId) return;
      }

      if (runId !== this.stageRunId) return;
      this.busy = false;
      this.battleState = 'player_turn';
      this.board.inputEnabled = true;
    }

    /* =======================================================
       UI Rendering: Party, Enemies, Inspector, Buffs
       ======================================================= */
    _syncLootHud() {
      if (this.dom && this.dom.hudLootCards) {
        this.dom.hudLootCards.textContent = String((this.runDroppedCards && this.runDroppedCards.length) || 0);
      }
      if (this.dom && this.dom.hudLootExp) {
        this.dom.hudLootExp.textContent = (this.runExpGained || 0).toLocaleString();
      }
    }

    _syncEnemySlimHpBars() {
      if (!this.dom || !this.dom.enemiesArea) return;
      for (const enemy of this.enemies) {
        const fig = this.dom.enemiesArea.querySelector(`[data-enemy-id="${enemy.id}"]`);
        if (!fig) continue;
        const pct = enemy.maxHp > 0 ? Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100)) : 0;
        const fill = fig.querySelector('.enemy-slim-hp-fill');
        const trail = fig.querySelector('.enemy-slim-hp-trail');
        const track = fig.querySelector('.enemy-slim-hp-track');
        if (fill) {
          fill.style.width = `${pct.toFixed(1)}%`;
        }
        if (trail) {
          // Delayed golden-white trailing damage bar (Tower-of-Saviors / fighting-game chunk feel!)
          setTimeout(() => {
            if (trail.isConnected) trail.style.width = `${pct.toFixed(1)}%`;
          }, 190);
        }
        if (track) {
          track.title = `${enemy.name} HP：${enemy.hp.toLocaleString()} / ${enemy.maxHp.toLocaleString()}`;
        }
      }
    }

    _renderParty() {
      this.dom.partyRow.innerHTML = '';
      this.heroes.forEach((hero, slotIdx) => {
        const tier = NS.getCardRarityTier(hero, hero.evolved);
        const ready = hero.cd <= 0;
        const fatigued = hero.fatigueTurns > 0;
        const usedHeroRune = !!hero._usedHeroRuneThisTurn;
        const eqCraft = NS.getSlotArmedCraft ? NS.getSlotArmedCraft(this.teamCrafts, slotIdx) : null;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `hero-card el-${hero.element} rarity-${tier.key} ${ready ? 'skill-ready' : 'on-cooldown'} ${hero.evolved ? 'is-evolved-card' : ''} ${fatigued ? 'is-fatigued' : ''} ${usedHeroRune ? 'is-hero-rune-used' : ''}`;
        card.dataset.heroId = hero.id;
        card.dataset.slotIdx = String(slotIdx);
        card.title = `${hero.name}｜${ready ? '必殺技可施放（點擊發動）' : `冷卻中 CD ${hero.cd}`}${eqCraft ? `｜武裝：${eqCraft.name}` : ''}${fatigued ? '｜疲憊中（本回合無法攻擊）' : '｜按住往下滑拉出角色珠'}`;
        const avatarUrl = NS.getBattleAvatarUrl ? NS.getBattleAvatarUrl(hero.portrait) : hero.portrait;
        card.innerHTML = `
          <div class="hero-frame">
            <img src="${avatarUrl}" data-fallback-src="${hero.portrait}" onerror="if(this.dataset.fallbackSrc&&this.src!==this.dataset.fallbackSrc){this.src=this.dataset.fallbackSrc;}" alt="${hero.name}" class="hero-img" loading="lazy" decoding="async" />
            ${NS.renderElementGemBadge(hero.element, 'hero-el-dot')}
            ${eqCraft ? `<span class="hero-craft-dot" style="--craft-accent:${eqCraft.accent}" title="武裝龍刻：${eqCraft.name}">${eqCraft.glyph}</span>` : ''}
            ${ready ? '' : `<span class="hero-cd-badge">CD ${hero.cd}</span>`}
            ${fatigued ? '<span class="hero-fatigue-badge">疲憊</span>' : ''}
          </div>
          <div class="hero-atk-pop" id="hero-pop-slot-${slotIdx}"></div>
        `;

        card.addEventListener('mouseenter', () => this._showInspectorForHero(hero));
        card.addEventListener('click', () => this._onHeroCardClick(hero));
        if (typeof NS.bindLongPress === 'function' && typeof NS.openHeroQuickModal === 'function') {
          NS.bindLongPress(card, () => NS.openHeroQuickModal(this, hero), 350);
        }
        if (typeof NS.bindHeroRuneDrag === 'function') {
          NS.bindHeroRuneDrag(card, this, hero);
        }
        this.dom.partyRow.appendChild(card);
      });
    }

    _getActiveRiftAgg() {
      const out = { partyCdReduce: 0, enemyHpMult: 1, enemyAtkMult: 1, moveTimeMod: 0, comboBonus: 0, atkMult: 1, startSeal: 0 };
      if (!Array.isArray(this.activeRiftAffixes)) return out;
      for (const a of this.activeRiftAffixes) {
        if (!a) continue;
        if (a.partyCdReduce) out.partyCdReduce += a.partyCdReduce;
        if (a.enemyHpMult) out.enemyHpMult *= a.enemyHpMult;
        if (a.enemyAtkMult) out.enemyAtkMult *= a.enemyAtkMult;
        if (a.moveTimeMod) out.moveTimeMod += a.moveTimeMod;
        if (a.comboBonus) out.comboBonus += a.comboBonus;
        if (a.atkMult) out.atkMult *= a.atkMult;
        if (a.startSeal) out.startSeal += a.startSeal;
      }
      return out;
    }

    _renderBattleTacticalRibbon() {
      const box = this.dom && this.dom.battleTacticalRibbon;
      if (!box) return;
      const ch = this.currentChapter;
      const env = NS.getChapterEnvRule ? NS.getChapterEnvRule(ch && ch.id) : null;
      const isHighDiff = !this.specialStageId && this.chapterIndex >= 4;
      const archList = (this.partyArchetypes && this.partyArchetypes.active) || [];

      const riftNames = Array.isArray(this.activeRiftAffixes) && this.activeRiftAffixes.length > 0
        ? this.activeRiftAffixes.map((a) => a.name).join('・')
        : '';
      const envHtml = this.towerRun
        ? `<span class="env-rule-pill is-high-diff"><b>星穹塔 ${this.towerRun.floor}/${this.towerRun.maxFloors || 30}F</b>・遺物${this.towerRun.relics.length}</span>`
        : (this.currentStage && this.currentStage.isRaidDummy)
          ? `<span class="env-rule-pill is-high-diff"><b>🔥極限打樁 ${Math.min(this.currentStage.maxRaidTurns || 5, this.turnCount)}/${this.currentStage.maxRaidTurns || 5}T</b>・累計 ${Number(this.totalDamageDealt || 0).toLocaleString()}</span>`
          : riftNames
          ? `<span class="env-rule-pill is-high-diff" title="${this.activeRiftAffixes.map((a) => `【${a.name}】${a.desc}`).join(' ／ ')}"><b>⚡每週裂隙</b> ${riftNames}</span>`
          : this.activeDailyTrial
            ? `<span class="env-rule-pill is-high-diff" title="${this.activeDailyTrial.title}：對應屬性 +35% 攻＋必遇黃金魂石史萊姆！"><b>📅${this.activeDailyTrial.short}</b> 必出魂石怪</span>`
            : (this.currentStage && this.currentStage.isTraining)
              ? `<span class="env-rule-pill is-high-diff"><b>練習場</b>・累計傷 ${Number(this.totalDamageDealt || 0).toLocaleString()}</span>`
              : this.specialStageId
                ? `<span class="env-rule-pill is-high-diff"><b>秘境</b>・${this.currentStage ? this.currentStage.shortTitle : '試煉'}</span>`
                : env
                  ? `<span class="env-rule-pill ${isHighDiff ? 'is-high-diff' : ''}" title="${env.name}：${env.desc}"><b>${env.name}</b> ${env.short}</span>`
                  : '';

      const craftAggForRibbon = this.armedCraftAgg || (NS.computeArmedCraftAggregate ? NS.computeArmedCraftAggregate(this.teamCrafts) : { count: 0, summaryParts: [] });
      const craftRibbonHtml = craftAggForRibbon.count > 0
        ? `<span class="arch-live-pill" style="--arch-accent:#38bdf8" title="武裝龍刻：${(craftAggForRibbon.summaryParts || []).join('、')}">武裝 ${craftAggForRibbon.count}/6</span>`
        : '';

      const dualTags = (this.dualLeaderFx && this.dualLeaderFx.dualTags) || [];
      const cnySyn = this.cnySynergy;
      const cnyRibbonHtml = (cnySyn && cnySyn.active)
        ? `<span class="arch-live-pill cny-synergy-pill" style="--arch-accent:#f59e0b" title="${cnySyn.desc}">🏮天官賜福 ${cnySyn.count}神</span>`
        : '';
      const dualHtml = cnyRibbonHtml + craftRibbonHtml + (dualTags.length > 0
        ? `<span class="arch-live-pill" style="--arch-accent:#facc15" title="雙隊長技能連動：${dualTags.join('、')}">雙隊長：${dualTags[0]}</span>`
        : '');

      const relicBadgesHtml = dualHtml + ((this.towerRun && this.towerRun.relics.length > 0 && NS.getTowerRelicById)
        ? this.towerRun.relics.slice(-2).map((rid) => {
            const r = NS.getTowerRelicById(rid);
            return r ? `<span class="arch-live-pill" style="--arch-accent:${r.accent || '#f5d282'}" title="${r.desc}">🏺${r.name}</span>` : '';
          }).join('')
        : '');

      const archHtml = relicBadgesHtml + (archList.length > 0
        ? archList.slice(0, 2).map((a) => {
            let liveStat = '';
            if (a.id === 'dragon_vengeance' && NS.getDragonVengeanceMult) {
              liveStat = `<em>${NS.getDragonVengeanceMult(this.hp, this.maxHp).toFixed(1)}×</em>`;
            } else if (a.id === 'mecha_overdrive') {
              liveStat = `<em>${Math.min(100, Math.round(this.mechaOverdriveCharge || 0))}%</em>`;
            } else if (a.id === 'fairy_overheal') {
              liveStat = this.fairyShieldPct > 0 ? `<em>-${Math.round(this.fairyShieldPct * 100)}%</em>` : '';
            } else if (a.id === 'demon_bloodpact') {
              liveStat = '<em>破防</em>';
            } else if (a.id === 'mono_cascade') {
              liveStat = '<em>+25%</em>';
            }
            return `<span class="arch-live-pill" style="--arch-accent:${a.accent}" title="${a.desc}">${a.short}${liveStat ? ` ${liveStat}` : ''}</span>`;
          }).join('')
        : '');

      box.innerHTML = `<div class="btr-left">${envHtml}</div><div class="btr-right">${archHtml}</div>`;
    }

    _updateLiveDragTacticalPill(preview) {
      const pill = document.getElementById('live-drag-tactical-pill');
      if (!pill) return;
      if (!preview) {
        pill.classList.add('hidden');
        pill.classList.remove('is-met', 'is-warn');
        return;
      }
      const extraC = ((this.partyStatuses && this.partyStatuses.combo_add && this.partyStatuses.combo_add.turns > 0) ? (this.partyStatuses.combo_add.value || 2) : 0)
        + ((this.armedCraftAgg && this.armedCraftAgg.comboBonus) || 0)
        + ((this.buffs && this.buffs.bonusCombo) || 0)
        + ((this._getTowerRelicAgg && this._getTowerRelicAgg().baseComboBonus) || 0);
      const estC = preview.combo > 0 ? (preview.combo + extraC) : 0;
      const aliveEnemies = (this.enemies || []).filter((e) => e && e.alive);
      const targetEnemy = aliveEnemies.find((e) => e.id === this.selectedEnemyId && e.shield)
        || aliveEnemies.find((e) => e.shield)
        || aliveEnemies[0];
      const sh = targetEnemy && targetEnemy.shield;

      let met = false;
      let labelHtml = `<span class="ldp-c">預計 <b>${estC}C</b></span>`;
      const elZh = { water: '水', fire: '火', wood: '木', light: '光', dark: '暗', heart: '心' };

      if (sh) {
        if (sh.type === 'combo' || sh.type === 'monochrome') {
          const req = sh.minCombo || 5;
          met = estC >= req;
          labelHtml = `<span class="ldp-c">${sh.type === 'monochrome' ? '黑白' : '連擊'} <b>${estC}/${req}C</b></span><span class="ldp-tag">${met ? '✓ 破盾' : '未達標'}</span>`;
        } else if (sh.type === 'clear_all_el') {
          const rem = preview.remainingByEl[sh.element] || 0;
          met = rem === 0 && (preview.matchedElements.has(sh.element) || estC > 0);
          const zh = elZh[sh.element] || sh.element;
          labelHtml = `<span class="ldp-c">${estC}C · 殘${zh} <b>${rem}</b></span><span class="ldp-tag">${met ? '✓ 全消破盾' : '未清完'}</span>`;
        } else if (sh.type === 'elements' && Array.isArray(sh.elements)) {
          const need = sh.elements;
          const got = need.filter((el) => preview.matchedElements.has(el));
          met = got.length >= need.length;
          const dots = need.map((el) => `<em class="ldp-el el-${el} ${preview.matchedElements.has(el) ? 'is-ok' : ''}">${elZh[el] || el}</em>`).join('');
          labelHtml = `<span class="ldp-c">${estC}C</span><span class="ldp-els">${dots}</span><span class="ldp-tag">${met ? '✓ 破盾' : `${got.length}/${need.length}`}</span>`;
        } else if (sh.type === 'enhanced') {
          met = preview.hasEnhanced;
          labelHtml = `<span class="ldp-c">${estC}C · 強化珠</span><span class="ldp-tag">${met ? '✓ 破盾' : '未含(+)'}</span>`;
        } else if (sh.type === 'puzzle') {
          met = preview.puzzleSolved;
          labelHtml = `<span class="ldp-c">${estC}C · 拼圖框</span><span class="ldp-tag">${met ? '✓ 拼圖破解' : '未填滿'}</span>`;
        } else if (sh.type === 'forbid_element') {
          const bad = preview.matchedElements.has(sh.element);
          met = estC > 0 && !bad;
          const zh = elZh[sh.element] || sh.element;
          labelHtml = `<span class="ldp-c">${estC}C · 禁消${zh}</span><span class="ldp-tag">${bad ? '✕ 違規' : (estC > 0 ? '✓ 安全' : '準備中')}</span>`;
        }
      } else {
        met = estC >= 6;
      }

      pill.innerHTML = labelHtml;
      pill.classList.remove('hidden');
      pill.classList.toggle('is-met', met);
      pill.classList.toggle('is-warn', !!sh && !met);
    }

    _renderEnemies() {
      this.dom.enemiesArea.innerHTML = '';
      const visibleList = this.enemies.filter((e) => e.alive || e._droppedCard);
      const visibleCount = visibleList.length;
      this.dom.enemiesArea.dataset.enemyCount = String(visibleCount);
      const formation = visibleCount <= 1 ? 'solo' : visibleCount === 2 ? 'duo' : visibleCount === 3 ? 'tri' : 'multi';
      this.dom.enemiesArea.dataset.formation = formation;
      let visIdx = 0;

      for (const enemy of this.enemies) {
        if (!enemy.alive && !enemy._droppedCard) continue;
        const mySlotIdx = visIdx++;
        const idleDelay = (-((mySlotIdx * 0.87 + (enemy.cd || 1) * 0.31) % 3.8)).toFixed(2);
        const idleDur = (3.1 + (mySlotIdx % 3) * 0.48 + ((enemy.isBoss || enemy.isHellBoss) ? 0.55 : 0)).toFixed(2);
        const isFlyingHint = /dragon|wyvern|phoenix|pegasus|griffin|bee|moth|owl|fairy|nymph|siren|garuda|angel|seraph|sylph|yukionna|jelly|beholder|lucifer|oberon|hyperion|dracula|lich|reaper|dullahan|ghost|harpy|slime_gold|scarab|chariot|halo|nyarlathotep/i.test(String(enemy.portrait || ''));
        const rowRole = (formation === 'tri')
          ? (mySlotIdx === 1 ? 'is-front-center' : mySlotIdx === 0 ? 'is-back-left' : 'is-back-right')
          : (formation === 'multi')
            ? (mySlotIdx % 2 === 0 ? 'is-back-row' : 'is-front-row')
            : '';

        if (!enemy.alive && enemy._droppedCard) {
          const drop = enemy._droppedCard;
          const tierKey = drop.tierKey || 'standard';
          const backHtml = this._buildGachaCardBackHtml(tierKey);
          const fig = document.createElement('div');
          fig.className = `enemy-figure enemy-dropped-card-slot tier-${tierKey} ${rowRole}`;
          fig.dataset.enemyId = enemy.id;
          fig.dataset.slot = String(mySlotIdx);
          fig.innerHTML = `
            <div class="enemy-drop-card-wrap" title="已獲得【${drop.rarity}】${drop.name}">
              <div class="enemy-drop-card-aura" aria-hidden="true"></div>
              <div class="enemy-drop-card-face">
                ${backHtml}
                <div class="enemy-drop-card-sheen" aria-hidden="true"></div>
              </div>
              <div class="enemy-drop-card-badge">獲得卡片・${drop.rarity}</div>
            </div>
          `;
          this.dom.enemiesArea.appendChild(fig);
          continue;
        }
        const elMeta = NS.ELEMENTS[enemy.element];
        const isTarget = enemy.id === this.selectedEnemyId;

        const fig = document.createElement('div');
        fig.className = `enemy-figure el-${enemy.element} ${(enemy.isBoss || enemy.isHellBoss) ? 'is-boss' : ''} ${enemy.isMiniBoss ? 'is-mini-boss' : ''} ${enemy.isSoloGiant ? 'is-solo-giant' : ''} ${enemy.inPhase2 ? 'in-phase2' : ''} ${enemy.enraged ? 'is-enraged' : ''} ${enemy.cd <= 1 ? 'is-imminent' : ''} ${isTarget ? 'is-targeted' : ''} ${isFlyingHint ? 'is-flying-unit' : 'is-ground-unit'} ${rowRole}`;
        fig.dataset.enemyId = enemy.id;
        fig.dataset.slot = String(mySlotIdx);
        fig.style.setProperty('--idle-delay', `${idleDelay}s`);
        fig.style.setProperty('--idle-dur', `${idleDur}s`);

        const targetMark = isTarget ? '<span class="eo-target-dot" title="已鎖定目標">◎</span>' : '';
        const frenzyBadge = enemy.inPhase2
          ? '<span class="eo-berserk-badge" title="魔王發狂二階段：血量與攻防全面暴走！">狂暴</span>'
          : enemy.isBonusSlime
            ? `<span class="eo-giant-badge" title="稀有亂入寶藏怪：${enemy.fleeTurns || 1} 回合後逃跑，擊破必得魂石與魔法石！">逃跑${enemy.fleeTurns || 1}T</span>`
            : enemy.soulLinkGroup
              ? '<span class="eo-miniboss-badge" title="同生共死雙子：須同回合雙殺，否則存活同伴會復活對方！">同生共死</span>'
              : enemy.isMiniBoss
                ? '<span class="eo-miniboss-badge" title="章節守門小魔王：鎮守第 10 關前的高階強敵！">小魔王</span>'
                : enemy.isSoloGiant
                  ? '<span class="eo-giant-badge" title="大型單體巨獸：持有專屬破盾機制！">巨獸</span>'
                  : '';
        const shieldHint = enemy.shield
          ? `<div class="ed-icon-chip is-skill-chip is-tos-img-chip" title="${enemy.shield.label}：${enemy.shield.desc || ''}">${typeof NS.renderTosShieldIcon === 'function' ? NS.renderTosShieldIcon(enemy.shield) : '🛡'}</div>`
          : '';
        const chargeHint = enemy.isCharging
          ? `<div class="ed-icon-chip is-skill-chip is-tos-img-chip is-charge-pulse" title="魔王蓄力大招！達 ${enemy.breakCombo || 7}+ Combo 可打斷">${typeof NS.renderTosChargeIcon === 'function' ? NS.renderTosChargeIcon() : '⚡'}</div>`
          : '';
        const disruptKinds = (typeof NS.getEnemyDisruptKinds === 'function') ? NS.getEnemyDisruptKinds(enemy).slice(0, 2) : [];
        const disruptChips = disruptKinds.map((dk) => {
          const dm = NS.TOS_DISRUPT_META && NS.TOS_DISRUPT_META[dk];
          if (!dm) return '';
          return `<div class="ed-icon-chip is-skill-chip is-tos-img-chip is-disrupt-chip" title="干擾技：${dm.name}（${dm.tip}）">${NS.renderTosDisruptIcon(dk)}</div>`;
        }).join('');

        // Enemy Right-Side Skill & Debuff Icon Stack (Authentic ToS Shield + Disruption + Debuffs)
        const debuffEntries = enemy.debuffs ? Object.entries(enemy.debuffs).filter(([, st]) => st && st.turns > 0) : [];
        const debuffChips = (debuffEntries.length > 0 && NS.ENEMY_STATUS_DEFS)
          ? debuffEntries.map(([stId, st]) => {
              const def = NS.ENEMY_STATUS_DEFS[stId];
              if (!def) return '';
              return `<div class="ed-icon-chip" style="--st-color:${def.color};--st-bg:${def.bg}" title="${def.name}（${def.short}）：${def.desc}｜剩 ${st.turns} 回合">${def.icon}<span class="st-tag">${st.turns}T</span></div>`;
            }).join('')
          : '';
        const rightSkillRack = (shieldHint || chargeHint || disruptChips || debuffChips)
          ? `<div class="enemy-debuff-rack is-minimal-rack">${shieldHint}${chargeHint}${disruptChips}${debuffChips}</div>`
          : '';

        const hpPct = enemy.maxHp > 0 ? Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100)) : 0;
        const shieldAuraHtml = (enemy.shield && typeof NS.renderTosShieldAura === 'function')
          ? NS.renderTosShieldAura(enemy.shield, enemy.element)
          : '';
        // P1: Wire Enemy Intent Forecast badge right below CD!
        const lockedNow = this.board ? this.board.countLockedOrbs() : 0;
        const curRed = Math.min(0.65, (this.buffs && this.buffs.damageReduction) || 0);
        const intent = (typeof NS.computeEnemyIntent === 'function') ? NS.computeEnemyIntent(enemy, lockedNow, curRed) : null;
        // Clean HUD: hide calm "⏳ 蓄勢 XXXX" floating pills above enemies so character artwork stays unobstructed!
        const intentHtml = (intent && intent.kind !== 'prepare')
          ? `<div class="enemy-intent-pill is-${intent.kind} ${intent.urgent ? 'is-urgent' : ''}" title="${intent.tooltip}">${intent.kind === 'charge' ? '⚡' : intent.kind === 'strike_disrupt' ? '⚠' : '⚔'} ${intent.short}${intent.breakHint ? ` · <b>${intent.breakHint}</b>` : ''}</div>`
          : '';

        fig.innerHTML = `
          <div class="enemy-sprite-stage">
            <div class="enemy-card-shell">
              <div class="enemy-arcane-aura" aria-hidden="true"></div>
              <div class="enemy-magic-sigil" aria-hidden="true">
                <svg viewBox="0 0 120 120" fill="none">
                  <circle cx="60" cy="60" r="54" stroke="currentColor" stroke-width="1.4" stroke-dasharray="6 4"/>
                  <circle cx="60" cy="60" r="44" stroke="currentColor" stroke-width="1" stroke-opacity="0.7"/>
                  <polygon points="60,10 103,85 17,85" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.75"/>
                  <polygon points="60,110 103,35 17,35" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.75"/>
                </svg>
              </div>
              ${enemy.inPhase2 ? '<div class="boss-frenzy-ring" aria-hidden="true"></div>' : ''}
              <div class="enemy-ground-shadow" aria-hidden="true"></div>
              <img src="${(typeof NS.getEnemyCutoutUrl === 'function' ? NS.getEnemyCutoutUrl(enemy.portrait, !!enemy.inPhase2) : enemy.portrait)}" onerror="this.onerror=null;this.src='${enemy.portrait}'" alt="${enemy.name}" class="enemy-full-sprite is-cutout-sprite ${enemy.inPhase2 ? 'is-phase2-sprite' : ''} ${String(enemy.portrait || '').includes('_cg.jpg') ? 'is-cg-art' : ''}" loading="lazy" decoding="async" />
              ${shieldAuraHtml}
              <div class="enemy-card-fx-overlay" aria-hidden="true"></div>
              <div class="enemy-spark-field" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
              <div class="enemy-cd-float ${enemy.cd <= 1 ? 'danger' : ''} ${enemy.inPhase2 ? 'is-frenzy-cd' : ''}" title="${enemy.name}・行動倒數 CD ${enemy.cd}">
                ${targetMark}${frenzyBadge}<span class="ecf-txt">CD ${enemy.cd}</span>
              </div>
              ${intentHtml}
              ${rightSkillRack}
            </div>
            <div class="enemy-slim-hp-track ${enemy.inPhase2 ? 'is-phase2' : ''}" title="${enemy.name} HP：${enemy.hp.toLocaleString()} / ${enemy.maxHp.toLocaleString()}">
              <div class="enemy-slim-hp-trail" style="width:${hpPct.toFixed(1)}%"></div>
              <div class="enemy-slim-hp-fill" style="width:${hpPct.toFixed(1)}%"></div>
            </div>
          </div>
        `;

        fig.addEventListener('click', () => {
          this.selectedEnemyId = enemy.id;
          NS.sound.starClick();
          this._renderEnemies();
          this._showInspectorForEnemy(enemy);
        });
        fig.addEventListener('mouseenter', () => this._showInspectorForEnemy(enemy));
        if (typeof NS.bindLongPress === 'function' && typeof NS.openEnemyQuickModal === 'function') {
          NS.bindLongPress(fig, () => NS.openEnemyQuickModal(this, enemy), 350);
        }
        this.dom.enemiesArea.appendChild(fig);
      }
      // Sync Monochrome Chess Shield board effect whenever any living enemy carries monochrome shield!
      if (this.board && typeof this.board.setMonochromeMode === 'function') {
        const hasMono = this.enemies.some((e) => e && e.alive && e.shield && e.shield.type === 'monochrome');
        this.board.setMonochromeMode(hasMono);
      }
    }

    _showInspectorForEnemy(enemy) {
      if (!enemy) return;
      const elMeta = NS.ELEMENTS[enemy.element];
      this.dom.inspectorCard.innerHTML = `
        <div class="insp-profile">
          <img src="${enemy.portrait}" alt="${enemy.name}" class="insp-thumb" loading="lazy" decoding="async" />
          <div>
            <div class="insp-header">
              ${NS.renderElementGemBadge(enemy.element, 'el-chip')}
              <strong>${enemy.name}</strong>
              ${enemy.inPhase2 ? '<span class="insp-frenzy-pill">🔥 狂暴二階</span>' : ''}
            </div>
            <div class="insp-sub">${enemy.race}・行動倒數 CD ${enemy.cd}${enemy.inPhase2 ? '・赤紅發狂中' : ''}</div>
          </div>
        </div>
        <div class="insp-stats">
          <div><span>生命</span><b>${enemy.hp.toLocaleString()}</b></div>
          <div><span>攻擊</span><b>${enemy.atk.toLocaleString()}</b></div>
          <div><span>防禦</span><b>${enemy.def.toLocaleString()}</b></div>
          <div><span>擊殺經驗</span><b>+${(enemy.expReward || 0).toLocaleString()} EXP</b></div>
        </div>
        ${
          enemy.inPhase2
            ? `<div class="insp-frenzy-box"><strong>🔥 魔王發狂覺醒（Phase 2）</strong><p>進入血紅狂暴狀態：生命大幅暴增、攻防全面強化、行動冷卻縮短為 CD ${enemy.cdMax || 1}！</p></div>`
            : ''
        }
        ${
          enemy.shield
            ? `<div class="insp-shield-box"><div class="insp-shield-row">${typeof NS.renderTosShieldIcon === 'function' ? NS.renderTosShieldIcon(enemy.shield, 'is-insp-size') : ''}<div><strong>${enemy.shield.label}</strong><p>${enemy.shield.desc}</p></div></div></div>`
            : ''
        }
        ${
          enemy.bossSkills
            ? `<div class="insp-disrupt-box"><strong>魔王干擾技（輪流施放）</strong>${enemy.bossSkills
                .map((sk) => {
                  const k0 = sk && Array.isArray(sk.effects) && sk.effects[0] && sk.effects[0].kind;
                  const ic = (k0 && typeof NS.renderTosDisruptIcon === 'function') ? NS.renderTosDisruptIcon(k0, 'is-insp-mini') : '';
                  return `<div class="insp-disrupt-row">${ic}<p><b>${sk.name}</b>：${sk.desc}</p></div>`;
                })
                .join('')}</div>`
            : enemy.attackSkill
              ? `<div class="insp-disrupt-box"><strong>敵方干擾技：${enemy.attackSkill.name}</strong><div class="insp-disrupt-row">${(enemy.attackSkill.effects && enemy.attackSkill.effects[0] && typeof NS.renderTosDisruptIcon === 'function') ? NS.renderTosDisruptIcon(enemy.attackSkill.effects[0].kind, 'is-insp-mini') : ''}<p>${enemy.attackSkill.desc}</p></div></div>`
              : ''
        }
        <p class="insp-desc">${enemy.desc}</p>
      `;
    }

    _showInspectorForHero(hero) {
      const elMeta = NS.ELEMENTS[hero.element];
      const isMax = hero.level >= NS.MAX_LEVEL;
      const nextReq = NS.getExpForNextLevel(hero.level);
      const expPct = isMax ? 100 : Math.min(100, (hero.exp / nextReq) * 100);
      const isSkillMax = hero.skillLv >= NS.MAX_SKILL_LEVEL;
      const nextSkillReq = NS.getSkillExpForNextLevel(hero.skillLv);
      const skillPct = isSkillMax ? 100 : Math.min(100, (hero.skillExp / nextSkillReq) * 100);
      const skillBonusPct = Math.round((NS.getSkillPowerMult(hero.skillLv) - 1) * 100);
      const atkStyleLabel = this._getAttackStyleLabel(this._resolveHeroAttackStyle(hero));
      this.dom.inspectorCard.innerHTML = `
        <div class="insp-profile">
          <img src="${hero.portrait}" alt="${hero.name}" class="insp-thumb" id="insp-zoom-thumb" style="cursor:pointer;" title="點擊放大觀看卡片大圖" loading="lazy" decoding="async" />
          <div>
            <div class="insp-header">
              <span class="card-no-chip">${hero.cardNo || 'No.000'}</span>
              ${NS.renderElementGemBadge(hero.element, 'el-chip')}
              <strong>${hero.name}</strong>
            </div>
            <div class="insp-sub">${hero.race}・${atkStyleLabel}・<b class="gold-num">Lv.${hero.level}</b>・<b class="cyan-num">技${hero.skillLv}</b></div>
          </div>
        </div>
        <div class="insp-exp-wrap">
          <div class="insp-exp-row">
            <span>角色經驗</span>
            <b>${isMax ? '★ MAX' : `${hero.exp.toLocaleString()} / ${nextReq.toLocaleString()}`}</b>
          </div>
          <div class="insp-exp-track"><div class="insp-exp-fill" style="width:${expPct}%"></div></div>
          <div class="insp-exp-row" style="margin-top:4px;">
            <span>技能經驗（融合魔物卡提升）</span>
            <b style="color:#c084fc">${isSkillMax ? '★ 技 MAX' : `${hero.skillExp} / ${nextSkillReq}`}</b>
          </div>
          <div class="insp-exp-track"><div class="skill-exp-fill" style="width:${skillPct}%"></div></div>
        </div>
        <div class="insp-stats">
          <div><span>生命力</span><b>${hero.hp.toLocaleString()}</b></div>
          <div><span>攻擊力</span><b>${hero.atk.toLocaleString()}</b></div>
          <div><span>回復力</span><b>${hero.rcv}</b></div>
          <div><span>冷卻</span><b>${hero.cd <= 0 ? `可施放(CD${hero.cdMax})` : `${hero.cd}/${hero.cdMax}`}</b></div>
        </div>
        <div class="insp-skill-box">
          <strong>✦ 可選絕招（技Lv.${hero.skillLv}${skillBonusPct > 0 ? `・威力+${skillBonusPct}%` : ''}）</strong>
          ${(hero.skills || []).map((sk, idx) => `<p class="insp-sk-item"><b>${idx + 1}. ${sk.icon} ${sk.name}</b>（${sk.tag}）</p>`).join('')}
        </div>
      `;
      const inspThumb = document.getElementById('insp-zoom-thumb');
      if (inspThumb) {
        inspThumb.addEventListener('click', () => {
          this._openCardZoomModal(hero.id, NS.ALL_CARDS);
        });
      }
    }

    _updateHpBar() {
      const pct = Math.max(0, Math.min(100, (this.hp / this.maxHp) * 100));
      const isVertical = this.dom.hpBarTrack && this.dom.hpBarTrack.classList.contains('is-vertical');
      if (isVertical) {
        this.dom.hpBarFill.style.height = `${pct}%`;
        this.dom.hpBarFill.style.width = '100%';
        if (this.dom.hpDelayFill) {
          const prevPct = typeof this._prevPlayerHpPct === 'number' ? this._prevPlayerHpPct : pct;
          if (pct >= prevPct) {
            this.dom.hpDelayFill.style.transition = 'none';
            this.dom.hpDelayFill.style.height = `${pct}%`;
            void this.dom.hpDelayFill.offsetHeight;
            this.dom.hpDelayFill.style.transition = '';
          } else {
            this.dom.hpDelayFill.style.height = `${pct}%`;
          }
        }
        this.dom.hpText.innerHTML = `<b>${this.hp.toLocaleString()}</b><small>/${this.maxHp.toLocaleString()}</small>`;
      } else {
        this.dom.hpBarFill.style.width = `${pct}%`;
        this.dom.hpBarFill.style.height = '100%';
        if (this.dom.hpDelayFill) {
          const prevPct = typeof this._prevPlayerHpPct === 'number' ? this._prevPlayerHpPct : pct;
          if (pct >= prevPct) {
            this.dom.hpDelayFill.style.transition = 'none';
            this.dom.hpDelayFill.style.width = `${pct}%`;
            void this.dom.hpDelayFill.offsetWidth;
            this.dom.hpDelayFill.style.transition = '';
          } else {
            this.dom.hpDelayFill.style.width = `${pct}%`;
          }
          this.dom.hpDelayFill.style.height = '100%';
        }
        this.dom.hpText.textContent = `${this.hp.toLocaleString()}/${this.maxHp.toLocaleString()}`;
      }
      this._prevPlayerHpPct = pct;
      this.dom.hpBarFill.classList.toggle('low-hp', pct < 30);
      this._syncBattleTension();
    }

    _updateResonanceUi() {
      const pct = Math.min(100, Math.floor(this.resonanceCharge));
      const rAttr = Number(this.dom.resonanceRingFill && this.dom.resonanceRingFill.getAttribute('r')) || 39;
      const circ = 2 * Math.PI * rAttr;
      this.dom.resonanceRingFill.style.strokeDasharray = `${circ}`;
      this.dom.resonanceRingFill.style.strokeDashoffset = `${circ * (1 - pct / 100)}`;
      this.dom.resonancePct.textContent = `${pct}%`;
      const ready = pct >= 100;
      this.dom.btnResonance.disabled = !ready;
      this.dom.btnResonance.classList.toggle('ready', ready);
    }

    _renderBuffs() {
      const pills = [];
      const l1 = this.heroes[0];
      const l2 = this.heroes[5];
      if (l1 && l1.leaderSkillName) {
        pills.push({ label: `♛ ${l1.leaderSkillName}（隊長）`, detail: l1.leaderSkillDesc, cls: 'buff-gold' });
      }
      if (l2 && l2.leaderSkillName) {
        pills.push({ label: `✦ ${l2.leaderSkillName}（戰友）`, detail: l2.leaderSkillDesc, cls: 'buff-gold' });
      }
      if (this.teamSynergy && this.teamSynergy.active) {
        for (const syn of this.teamSynergy.active) {
          pills.push({ label: `${syn.icon} 羈絆：${syn.name}`, detail: syn.desc, cls: 'buff-synergy' });
        }
      }
      if (this.buffs.ignoreAllShields) {
        pills.push({ label: '🔥 無視一切護盾', detail: '本回合貫穿拼圖／五屬／Combo／強化盾！', cls: 'buff-fire' });
      }
      if (this.buffs.damageReduction > 0) {
        pills.push({
          label: `🛡 符石聖盾（減傷 ${Math.round(this.buffs.damageReduction * 100)}%）`,
          detail: '由轉珠陣型啟動，本回合大幅減免敵方攻擊傷害！',
          cls: 'buff-cyan'
        });
      }

      if (this.buffs.lightBoost > 1) {
        pills.push({ label: '聖光增幅', detail: `本回合光攻 ${this.buffs.lightBoost}x`, cls: 'buff-light' });
      }
      if (this.buffs.fireBoost > 1) {
        pills.push({ label: '鬼焰增幅', detail: `本回合火攻 ${this.buffs.fireBoost}x`, cls: 'buff-fire' });
      }
      if (this.buffs.timeBonus > 0) {
        pills.push({ label: '⏱ 轉珠時間延長', detail: `本回合額外 +${this.buffs.timeBonus.toFixed(1)} 秒`, cls: 'buff-cyan' });
      }
      if (this.buffs.teamAtkBoost > 1) {
        pills.push({ label: '龍威爆發', detail: `全隊攻 ${this.buffs.teamAtkBoost}x + 無視防禦`, cls: 'buff-purple' });
      }
      if (this.buffs.resonanceAtkBoost > 1) {
        pills.push({
          label: '星穹共鳴',
          detail: `本回合全隊 +${Math.round((this.buffs.resonanceAtkBoost - 1) * 100)}% 傷害`,
          cls: 'buff-cyan'
        });
      }
      if (this.buffs.fireDropTurns > 0) {
        pills.push({
          label: '煉獄火海',
          detail: `火珠掉落 UP（剩 ${this.buffs.fireDropTurns} 回合）`,
          cls: 'buff-fire'
        });
      }
      if (this.buffs.timePenalty > 0) {
        pills.push({
          label: '⚠ 敵方時空壓迫',
          detail: `本回合轉珠時間 -${this.buffs.timePenalty} 秒`,
          cls: 'buff-debuff'
        });
      }

      this.dom.buffList.innerHTML = pills
        .map((p) => `<div class="buff-pill ${p.cls}"><b>${p.label}</b><span>${p.detail}</span></div>`)
        .join('');
      this._renderPartyBuffRail();
    }

    _renderPartyBuffRail() {
      const rail = this.dom && this.dom.partyBuffRail;
      const defs = NS.PARTY_STATUS_DEFS;
      if (!rail || !defs) return;

      const items = [];
      const b = this.buffs || {};
      const ps = this.partyStatuses || {};
      const relicAgg = this._getTowerRelicAgg ? this._getTowerRelicAgg() : {};
      const synFlags = (this.teamSynergy && this.teamSynergy.flags) || {};

      const totalAtkMult = (b.teamAtkBoost || 1) * (b.resonanceAtkBoost || 1);
      if (totalAtkMult > 1.01) {
        items.push({ id: 'atk_up', tag: `×${totalAtkMult.toFixed(1)}`, detail: `全隊攻擊力 ×${totalAtkMult.toFixed(2)}（本回合）` });
      }
      if ((b.lightBoost || 1) > 1.01 || (b.fireBoost || 1) > 1.01) {
        const bestElM = Math.max(b.lightBoost || 1, b.fireBoost || 1);
        const label = (b.lightBoost || 1) >= (b.fireBoost || 1) ? '光屬' : '火屬';
        items.push({ id: 'el_up', tag: `×${bestElM.toFixed(1)}`, detail: `${label}成員傷害倍率 ×${bestElM.toFixed(1)}（本回合）` });
      }
      const totalRed = Math.min(0.75, Math.max(b.damageReduction || 0, this.fairyShieldPct || 0) + (relicAgg.dmgRed || 0) + ((this.armedCraftAgg && this.armedCraftAgg.dmgRed) || 0) + ((this.dualLeaderFx && this.dualLeaderFx.dmgRedBonus) || 0));
      if (totalRed > 0.01) {
        items.push({ id: 'dmg_red', tag: `-${Math.round(totalRed * 100)}%`, detail: `承受敵人傷害減免 ${Math.round(totalRed * 100)}%` });
      }
      if (b.ignoreAllShields || b.ignoreDef || relicAgg.ignoreDefAndEnh) {
        items.push({ id: 'pierce_shield', tag: b.ignoreAllShields ? '破全盾' : '破防', detail: b.ignoreAllShields ? '無視敵方防禦與所有特殊護盾！' : '無視敵方防禦力！' });
      }
      const timeAdd = (b.timeBonus || 0) + (relicAgg.moveTimeBonus || 0);
      if ((this.board && this.board.freeArrangeActive) || timeAdd > 0.1) {
        const isFree = !!(this.board && this.board.freeArrangeActive);
        items.push({ id: 'time_ext', tag: isFree ? '停時' : `+${timeAdd.toFixed(0)}s`, detail: isFree ? '時光停滯：可多次自由排珠！' : `轉珠時間額外延長 +${timeAdd.toFixed(1)} 秒` });
      }
      const comboAddVal = ((ps.combo_add && ps.combo_add.turns > 0) ? (ps.combo_add.value || 2) : 0) + (relicAgg.baseComboBonus || 0) + ((this.armedCraftAgg && this.armedCraftAgg.comboBonus) || 0);
      if (comboAddVal > 0) {
        const tHint = (ps.combo_add && ps.combo_add.turns > 0) ? `（剩 ${ps.combo_add.turns} 回合）` : '';
        items.push({ id: 'combo_add', tag: `+${comboAddVal}C`, detail: `轉珠結算基礎 Combo 額外 +${comboAddVal}${tHint}` });
      }
      if (ps.double_strike && ps.double_strike.turns > 0) {
        items.push({ id: 'double_strike', tag: `${ps.double_strike.turns}T`, detail: `全隊攻擊後追加 50% 無視防禦連攜追擊（剩 ${ps.double_strike.turns} 回合）` });
      }
      if (ps.regen && ps.regen.turns > 0) {
        items.push({ id: 'regen', tag: `${ps.regen.turns}T`, detail: `每回合結束自動回復 20% 最大生命力（剩 ${ps.regen.turns} 回合）` });
      }
      if ((ps.vamp && ps.vamp.turns > 0) || (relicAgg.vampHealPct || 0) > 0) {
        const tLabel = (ps.vamp && ps.vamp.turns > 0) ? `${ps.vamp.turns}T` : '常駐';
        items.push({ id: 'vamp', tag: tLabel, detail: '攻擊造成傷害後自動汲取回復 20% 生命力' });
      }
      if ((b.fireDropTurns || 0) > 0) {
        items.push({ id: 'drop_up', tag: `${b.fireDropTurns}T`, detail: `火符石掉落機率大幅提升（剩 ${b.fireDropTurns} 回合）` });
      }
      if (synFlags.heartAsLight || relicAgg.waterFireMutual || relicAgg.woodAsLightWater || (relicAgg.darkAsAll || 0) > 0) {
        items.push({ id: 'carry_all', tag: '兼具', detail: '隊伍羈絆／聖遺物符石屬性兼具效果生效中' });
      }

      rail.classList.toggle('is-empty', items.length === 0);
      rail.innerHTML = items.map((it) => {
        const def = defs[it.id];
        if (!def) return '';
        return `<div class="pb-icon-chip" data-status-id="${it.id}" style="--st-color:${def.color};--st-bg:${def.bg}" title="${def.name}：${it.detail}">${def.icon}<span class="st-tag">${it.tag}</span></div>`;
      }).join('');
    }

    _applySkillBattleStatuses(hero, skillId) {
      if (!NS.getSkillStatusGrants) return;
      const grants = NS.getSkillStatusGrants(hero, skillId);
      if (!grants) return;
      this.partyStatuses = this.partyStatuses || {};
      const appliedParty = [];
      for (const p of grants.party || []) {
        const cur = this.partyStatuses[p.id];
        this.partyStatuses[p.id] = {
          turns: Math.max(cur ? cur.turns : 0, p.turns || 2),
          value: Math.max(cur ? (cur.value || 0) : 0, p.value || 0)
        };
        const def = NS.PARTY_STATUS_DEFS && NS.PARTY_STATUS_DEFS[p.id];
        if (def) appliedParty.push(`${def.name}(${p.turns}T)`);
      }

      const appliedEnemy = [];
      const living = (this.enemies || []).filter((e) => e.alive);
      if (living.length > 0 && Array.isArray(grants.enemy)) {
        for (const deb of grants.enemy) {
          for (const enemy of living) {
            enemy.debuffs = enemy.debuffs || {};
            const cur = enemy.debuffs[deb.id];
            enemy.debuffs[deb.id] = {
              turns: Math.max(cur ? cur.turns : 0, deb.turns || 2),
              atkRef: Math.max(cur ? (cur.atkRef || 0) : 0, deb.atkRef || (hero && hero.atk) || 2500)
            };
          }
          const def = NS.ENEMY_STATUS_DEFS && NS.ENEMY_STATUS_DEFS[deb.id];
          if (def) appliedEnemy.push(`${def.name}(${deb.turns}T)`);
        }
      }

      if (appliedParty.length > 0 || appliedEnemy.length > 0) {
        const parts = [];
        if (appliedParty.length > 0) parts.push(`我方增益【${appliedParty.join('・')}】`);
        if (appliedEnemy.length > 0) parts.push(`敵方附加【${appliedEnemy.join('・')}】`);
        this.log(`✨ 【狀態附加】${parts.join(' ｜ ')}！`, 'gold');
      }
      this._renderBuffs();
      this._renderEnemies();
    }

    log(msg, tone = 'normal') {
      const line = document.createElement('div');
      line.className = `log-line log-${tone}`;
      line.textContent = msg;
      this.dom.combatLog.prepend(line);
      while (this.dom.combatLog.children.length > 18) {
        this.dom.combatLog.lastElementChild.remove();
      }
    }

    /* =======================================================
       Active Skills & Japanese RPG Anime Skill Cut-In!
       ======================================================= */
    _onHeroCardClick(hero) {
      if (this.busy || !this.board.inputEnabled) return;
      if (hero.cd > 0) {
        NS.sound.shieldBlock();
        this.log(`⏳ ${hero.name} 的技能仍需冷卻 ${hero.cd} 回合。`, 'muted');
        return;
      }

      const skills = hero.skills || [{ id: hero.skillType, icon: '✦', name: hero.skillName, tag: hero.skillTag, desc: hero.skillDesc }];
      const slotIdx = typeof hero.slotIndex === 'number' ? hero.slotIndex : this.heroes.indexOf(hero);
      if (this.instantCast) {
        this.executeHeroSkill(hero.id, skills[0].id, slotIdx);
        return;
      }

      this.pendingSkillHeroId = hero.id;
      this.pendingSkillSlotIdx = slotIdx;
      let selectedSkill = skills[0];
      this.dom.skillModalPortrait.src = hero.portrait;
      this.dom.skillModalHero.textContent = `${hero.name}（${hero.race}）`;
      const powBonus = Math.round((NS.getSkillPowerMult(hero.skillLv) - 1) * 100);
      this.dom.skillModalLevelInfo.textContent = `Lv.${hero.level}・技Lv.${hero.skillLv}・CD ${hero.cdMax}${powBonus > 0 ? `（威力+${powBonus}%）` : ''}`;

      const descEl = document.getElementById('skill-confirm-desc');
      const confirmBtn = document.getElementById('btn-skill-confirm');
      const syncSelectedUi = () => {
        if (descEl && selectedSkill) {
          descEl.innerHTML = `<div class="tcd-name">${selectedSkill.name}${selectedSkill.tag ? ` <span class="tcd-tag">${selectedSkill.tag}</span>` : ''}</div><p>${selectedSkill.desc || ''}</p>`;
        }
        this.dom.skillChoiceList.querySelectorAll('.tos-sk-tab').forEach((b) => {
          b.classList.toggle('is-selected', b.dataset.skillId === selectedSkill.id);
        });
      };

      this.dom.skillChoiceList.innerHTML = '';
      if (skills.length > 1) {
        this.dom.skillChoiceList.classList.remove('hidden');
        skills.forEach((sk, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `tos-sk-tab ${idx === 0 ? 'is-selected' : ''}`;
          btn.dataset.skillId = sk.id;
          btn.textContent = `${idx + 1}. ${sk.name}`;
          btn.addEventListener('click', () => {
            selectedSkill = sk;
            NS.sound.starClick();
            syncSelectedUi();
          });
          this.dom.skillChoiceList.appendChild(btn);
        });
      } else {
        this.dom.skillChoiceList.classList.add('hidden');
      }
      syncSelectedUi();

      if (confirmBtn) {
        confirmBtn.onclick = () => {
          const targetSlot = this.pendingSkillSlotIdx;
          this.pendingSkillHeroId = null;
          this.pendingSkillSlotIdx = null;
          this.dom.skillModal.classList.add('hidden');
          this.executeHeroSkill(hero.id, selectedSkill.id, targetSlot);
        };
      }

      this.dom.skillModal.classList.remove('hidden');
      NS.sound.starClick();
    }

    _runCutInParticles(element = 'light', isBlackGold = false, durationMs = 1420, centerYRatio = 0.32) {
      const canvas = this.dom.cutinParticleCanvas;
      if (!canvas) return;
      if (this._cutinVfxRaf) {
        cancelAnimationFrame(this._cutinVfxRaf);
        this._cutinVfxRaf = null;
      }
      const dpr = IS_MOBILE_SAFARI_GUARD ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      const W = Math.max(240, Math.round(rect.width || window.innerWidth));
      const H = Math.max(360, Math.round(rect.height || window.innerHeight));
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const palettes = {
        light: ['#ffffff', '#fef08a', '#facc15', '#7dd3fc', '#38bdf8'],
        fire:  ['#ffffff', '#fef08a', '#fb923c', '#ef4444', '#dc2626'],
        water: ['#ffffff', '#e0f2fe', '#7dd3fc', '#38bdf8', '#818cf8'],
        wood:  ['#ffffff', '#dcfce7', '#4ade80', '#22c55e', '#fbcfe8'],
        dark:  ['#ffffff', '#e9d5ff', '#c084fc', '#9333ea', '#f43f5e']
      };
      const pal = isBlackGold
        ? ['#ffffff', '#fef08a', '#facc15', '#c084fc', ...(palettes[element] || [])]
        : (palettes[element] || palettes.light);

      const cx = W * 0.5;
      const cy = H * Math.max(0.24, Math.min(0.42, Number(centerYRatio) || 0.32));

      // Helper: draw 6-point frost crystal / snowflake
      const drawFrostCrystal = (r) => {
        for (let b = 0; b < 6; b++) {
          ctx.save();
          ctx.rotate((Math.PI / 3) * b);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -r);
          ctx.moveTo(-r * 0.28, -r * 0.55);
          ctx.lineTo(0, -r * 0.72);
          ctx.lineTo(r * 0.28, -r * 0.55);
          ctx.stroke();
          ctx.restore();
        }
      };

      // Helper: draw 5-petal flower blossom
      const drawBlossom = (r, petalColor, centerColor) => {
        ctx.fillStyle = petalColor;
        for (let k = 0; k < 5; k++) {
          ctx.save();
          ctx.rotate((Math.PI * 2 * k) / 5);
          ctx.beginPath();
          ctx.ellipse(0, -r * 0.58, r * 0.34, r * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = centerColor;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
      };

      // Helper: draw pointed forest leaf
      const drawLeaf = (r) => {
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(r * 0.65, -r * 0.2, 0, r);
        ctx.quadraticCurveTo(-r * 0.65, -r * 0.2, 0, -r);
        ctx.closePath();
        ctx.fill();
      };

      // Helper: draw animated flapping black bat
      const drawBat = (r, flap) => {
        const wingY = Math.sin(flap) * r * 0.55;
        ctx.beginPath();
        // Body & ears
        ctx.moveTo(0, -r * 0.28);
        ctx.lineTo(-r * 0.14, -r * 0.45);
        ctx.lineTo(-r * 0.22, -r * 0.2);
        // Left scalloped wing
        ctx.quadraticCurveTo(-r * 0.85, -r * 0.75 + wingY, -r * 1.45, -r * 0.15 + wingY * 1.2);
        ctx.quadraticCurveTo(-r * 1.0, r * 0.2 + wingY * 0.5, -r * 0.72, r * 0.08);
        ctx.quadraticCurveTo(-r * 0.42, r * 0.32, -r * 0.22, r * 0.14);
        // Tail
        ctx.lineTo(0, r * 0.36);
        // Right scalloped wing
        ctx.lineTo(r * 0.22, r * 0.14);
        ctx.quadraticCurveTo(r * 0.42, r * 0.32, r * 0.72, r * 0.08);
        ctx.quadraticCurveTo(r * 1.0, r * 0.2 + wingY * 0.5, r * 1.45, -r * 0.15 + wingY * 1.2);
        ctx.quadraticCurveTo(r * 0.85, -r * 0.75 + wingY, r * 0.22, -r * 0.2);
        ctx.lineTo(r * 0.14, -r * 0.45);
        ctx.closePath();
        ctx.fill();
      };

      // Helper: draw rising flame tongue
      const drawFlameTongue = (r) => {
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.45);
        ctx.bezierCurveTo(r * 0.72, -r * 0.45, r * 0.68, r * 0.65, 0, r * 0.9);
        ctx.bezierCurveTo(-r * 0.68, r * 0.65, -r * 0.72, -r * 0.45, 0, -r * 1.45);
        ctx.closePath();
        ctx.fill();
      };

      // Build element-specific particles
      const particles = [];
      const count = element === 'dark' ? 42 : element === 'water' ? 70 : element === 'wood' ? 76 : element === 'fire' ? 92 : 85;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = element === 'dark'
          ? (4.2 + Math.random() * 10.5)
          : element === 'fire'
            ? (2.5 + Math.random() * 9.5)
            : (2.8 + Math.random() * 12.5);
        let kind = 'spark';
        if (element === 'fire') kind = i % 3 === 0 ? 'flame' : 'spark';
        else if (element === 'water') kind = i % 2 === 0 ? 'crystal' : 'spark';
        else if (element === 'wood') kind = i % 3 === 0 ? 'blossom' : i % 3 === 1 ? 'leaf' : 'spark';
        else if (element === 'dark') kind = i % 4 !== 0 ? 'bat' : 'spark';
        else if (element === 'light') kind = i % 3 === 0 ? 'shard' : 'spark';

        const startX = element === 'fire' && kind === 'flame'
          ? (W * 0.12 + Math.random() * W * 0.76)
          : (cx + (Math.random() - 0.5) * 90);
        const startY = element === 'fire' && kind === 'flame'
          ? (H * 0.52 + Math.random() * H * 0.42)
          : (cy + (Math.random() - 0.5) * 100);

        particles.push({
          kind,
          x: startX,
          y: startY,
          vx: element === 'fire' && kind === 'flame' ? (Math.random() - 0.5) * 2.4 : Math.cos(ang) * speed,
          vy: element === 'fire' && kind === 'flame' ? (-3.8 - Math.random() * 7.5) : Math.sin(ang) * speed,
          r: kind === 'bat'
            ? (13 + Math.random() * 14)
            : kind === 'crystal'
              ? (8 + Math.random() * 11)
              : kind === 'blossom' || kind === 'leaf'
                ? (7 + Math.random() * 9)
                : kind === 'flame'
                  ? (12 + Math.random() * 16)
                  : (2.2 + Math.random() * 4.2),
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.16,
          flapPhase: Math.random() * Math.PI * 2,
          color: kind === 'blossom' ? (i % 2 === 0 ? '#fbcfe8' : '#fef08a') : pal[i % pal.length],
          delay: i < Math.floor(count * 0.55) ? 0 : 0.1 + Math.random() * 0.22,
          alpha: 0.82 + Math.random() * 0.18
        });
      }

      // Build branching lightning bolts for 'light' (and subtle for blackgold)
      const makeBolt = (fromCenter) => {
        const pts = [];
        const ang = Math.random() * Math.PI * 2;
        let x = fromCenter ? cx : W * (0.1 + Math.random() * 0.8);
        let y = fromCenter ? cy : 0;
        const steps = 7 + Math.floor(Math.random() * 5);
        const stepLen = (Math.max(W, H) * 0.55) / steps;
        pts.push({ x, y });
        for (let s = 0; s < steps; s++) {
          if (fromCenter) {
            x += Math.cos(ang) * stepLen + (Math.random() - 0.5) * 46;
            y += Math.sin(ang) * stepLen + (Math.random() - 0.5) * 46;
          } else {
            x += (Math.random() - 0.5) * 65;
            y += stepLen * 1.15;
          }
          pts.push({ x, y });
        }
        return {
          pts,
          color: Math.random() > 0.4 ? '#fef08a' : '#7dd3fc',
          delay: Math.random() * 0.55,
          life: 0.24 + Math.random() * 0.22
        };
      };
      const bolts = (element === 'light' || isBlackGold)
        ? Array.from({ length: element === 'light' ? 14 : 6 }, (_, idx) => makeBolt(idx % 2 === 0))
        : [];

      const rings = [
        { delay: 0.0, speed: 24, width: 7, color: pal[1] },
        { delay: 0.12, speed: 18, width: 4, color: pal[2] }
      ];

      const startTs = performance.now();
      const tick = (now) => {
        const elapsed = now - startTs;
        const t = Math.min(1, elapsed / durationMs);
        ctx.clearRect(0, 0, W, H);

        // 1. Element-tinted ambient radial aura & rays
        const rayAlpha = t < 0.18 ? (t / 0.18) * 0.45 : Math.max(0, (1 - t) * 0.5);
        if (rayAlpha > 0.01) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.65);
          const rays = isBlackGold ? 18 : 14;
          const maxR = Math.hypot(W, H) * 0.65;
          for (let i = 0; i < rays; i++) {
            ctx.rotate((Math.PI * 2) / rays);
            const g = ctx.createLinearGradient(0, 0, 0, -maxR);
            g.addColorStop(0, pal[1]);
            g.addColorStop(0.45, pal[2]);
            g.addColorStop(1, 'transparent');
            ctx.globalAlpha = rayAlpha * (i % 2 === 0 ? 0.5 : 0.24);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(-4, 0);
            ctx.lineTo(-24, -maxR);
            ctx.lineTo(24, -maxR);
            ctx.lineTo(4, 0);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        // 2. Shockwave rings
        rings.forEach((rg) => {
          if (t < rg.delay) return;
          const lt = (t - rg.delay) / (1 - rg.delay);
          const radius = 36 + lt * Math.max(W, H) * 0.58 * (rg.speed / 20);
          const alpha = Math.max(0, (1 - lt) * 0.85);
          ctx.save();
          ctx.strokeStyle = rg.color;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = Math.max(1, rg.width * (1 - lt * 0.65));
          ctx.shadowColor = rg.color;
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });

        // 2B. Wood element: unfurling emerald vine tendrils from hero center
        if (element === 'wood') {
          const vineAlpha = Math.max(0, 1 - t * 0.9);
          ctx.save();
          ctx.globalAlpha = vineAlpha * 0.85;
          ctx.strokeStyle = '#4ade80';
          ctx.shadowColor = '#22c55e';
          ctx.shadowBlur = 14;
          ctx.lineWidth = 3.2;
          for (let v = 0; v < 6; v++) {
            const baseA = (Math.PI * 2 * v) / 6 + t * 0.4;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            const len = Math.min(1, t * 2.2) * Math.max(W, H) * 0.42;
            const cpx = cx + Math.cos(baseA + 0.45) * len * 0.55;
            const cpy = cy + Math.sin(baseA + 0.45) * len * 0.55;
            const ex = cx + Math.cos(baseA) * len;
            const ey = cy + Math.sin(baseA) * len;
            ctx.quadraticCurveTo(cpx, cpy, ex, ey);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 2C. Light / Thunder element: dramatic branching lightning bolts
        for (const b of bolts) {
          if (t < b.delay || t > b.delay + b.life) continue;
          const bt = (t - b.delay) / b.life;
          const alpha = Math.sin(bt * Math.PI);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = b.color;
          ctx.shadowColor = b.color;
          ctx.shadowBlur = 20;
          ctx.lineWidth = 4.2;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          b.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.restore();
        }

        // 3. Element-specific particles (Flames, Frost Crystals, Blossoms & Leaves, Black Bats, Sparks)
        for (const p of particles) {
          if (t < p.delay) continue;
          const lt = (t - p.delay) / (1 - p.delay);
          p.x += p.vx;
          p.y += p.vy;
          if (p.kind !== 'flame' && p.kind !== 'bat') {
            p.vx *= 0.972;
            p.vy *= 0.972;
          }
          p.rot += p.vrot;
          const a = Math.max(0, p.alpha * (lt < 0.14 ? lt / 0.14 : 1 - (lt - 0.14) / 0.86));
          if (a <= 0.01) continue;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.globalAlpha = a;

          if (p.kind === 'bat') {
            ctx.rotate(Math.atan2(p.vy, p.vx) * 0.25);
            ctx.fillStyle = '#07040e';
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 1.4;
            ctx.shadowColor = '#a855f7';
            ctx.shadowBlur = 14;
            drawBat(p.r, now * 0.025 + p.flapPhase);
            ctx.stroke();
          } else if (p.kind === 'crystal') {
            ctx.rotate(p.rot);
            ctx.strokeStyle = p.color;
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 12;
            ctx.lineWidth = 1.8;
            drawFrostCrystal(p.r);
          } else if (p.kind === 'blossom') {
            ctx.rotate(p.rot);
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
            drawBlossom(p.r, p.color, '#facc15');
          } else if (p.kind === 'leaf') {
            ctx.rotate(p.rot);
            ctx.fillStyle = '#4ade80';
            ctx.shadowColor = '#22c55e';
            ctx.shadowBlur = 10;
            drawLeaf(p.r);
          } else if (p.kind === 'flame') {
            ctx.rotate(p.vx * 0.08);
            const fg = ctx.createRadialGradient(0, p.r * 0.2, p.r * 0.1, 0, 0, p.r * 1.4);
            fg.addColorStop(0, '#fef9c3');
            fg.addColorStop(0.45, '#fb923c');
            fg.addColorStop(1, 'rgba(220, 38, 38, 0.78)');
            ctx.fillStyle = fg;
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 16;
            drawFlameTongue(p.r);
          } else if (p.kind === 'shard') {
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 12;
            const s = p.r;
            ctx.beginPath();
            ctx.moveTo(0, -s * 1.6);
            ctx.lineTo(s * 0.45, -s * 0.45);
            ctx.lineTo(s * 1.6, 0);
            ctx.lineTo(s * 0.45, s * 0.45);
            ctx.lineTo(0, s * 1.6);
            ctx.lineTo(-s * 0.45, s * 0.45);
            ctx.lineTo(-s * 1.6, 0);
            ctx.lineTo(-s * 0.45, -s * 0.45);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(0, 0, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        if (t < 1) {
          this._cutinVfxRaf = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, W, H);
          if (IS_MOBILE_SAFARI_GUARD && canvas) {
            canvas.width = 1;
            canvas.height = 1;
          }
          this._cutinVfxRaf = null;
        }
      };
      this._cutinVfxRaf = requestAnimationFrame(tick);
    }

    async _playSkillCutIn(hero, chosenSkillName) {
      // P1 Fast Skill Mode: crisp 220ms floating banner + SFX without long fullscreen cut-in pause!
      if (NS._fastSkillMode) {
        if (NS.sound) NS.sound.skillCast();
        const skTitle = chosenSkillName || hero.skillName || '主動技發動';
        NS.showToast(`⚡ ${hero.shortName || hero.name} 發動【${skTitle}】！`, 'gold', 1500);
        await sleep(220, true);
        return;
      }
      const elMeta = NS.ELEMENTS[hero.element] || { name: '光', color: '#facc15' };
      const tier = NS.getCardRarityTier(hero, hero.evolved);
      const isBlackGold = tier.key === 'blackgold';

      // Use crisp full-body transparent cutout for ALL 120 characters (safe fallback to portrait)!
      const cutoutUrl = (typeof NS.getEnemyCutoutUrl === 'function')
        ? NS.getEnemyCutoutUrl(hero.portrait)
        : hero.portrait;
      const frame = (typeof NS.getVnCutoutFrame === 'function')
        ? NS.getVnCutoutFrame(hero.portrait)
        : { a: 0.95, vh: 0.94, s: 1.04, dy: 0 };
      // Clamp cut-in overlay strictly to the visible battle stage frame (mobile portrait shell!)
      let cyRatio = 0.32;
      const stageEl = document.querySelector('#stage-frame .tos-battle-stage') || this.dom.stageFrame;
      if (this.dom.cutinOverlay && stageEl) {
        const sr = stageEl.getBoundingClientRect();
        if (sr.width >= 200 && sr.height >= 300) {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const cl = Math.max(0, sr.left);
          const ct = Math.max(0, sr.top);
          const cw = Math.min(vw - cl, sr.width);
          const ch = Math.min(vh - ct, sr.height);
          this.dom.cutinOverlay.style.left = `${Math.round(cl)}px`;
          this.dom.cutinOverlay.style.top = `${Math.round(ct)}px`;
          this.dom.cutinOverlay.style.width = `${Math.round(cw)}px`;
          this.dom.cutinOverlay.style.height = `${Math.round(ch)}px`;
          this.dom.cutinOverlay.style.transform = 'none';
          const boardEl = document.getElementById('orb-board') || document.querySelector('.board-outer-frame');
          if (boardEl) {
            const br = boardEl.getBoundingClientRect();
            const boardTopRel = br.top - ct;
            if (boardTopRel > ch * 0.35 && boardTopRel < ch * 0.72) {
              // Center hero over battlefield + party row so feet kiss the top row of the board
              const targetBottom = boardTopRel + ch * 0.04;
              const targetTop = ch * 0.085;
              cyRatio = Math.max(0.28, Math.min(0.36, ((targetTop + targetBottom) * 0.5) / ch));
            }
          }
          this.dom.cutinOverlay.style.setProperty('--cutin-cy', `${(cyRatio * 100).toFixed(1)}%`);
        }
      }

      if (this.dom.cutinPortrait) {
        const clampedDy = Math.max(-4, Math.min(4, Number(frame.dy || 0)));
        this.dom.cutinPortrait.style.setProperty('--cutin-s', '1');
        this.dom.cutinPortrait.style.setProperty('--cutin-dy', `${clampedDy}%`);
        this.dom.cutinPortrait.classList.toggle('is-wide-cutout', (frame.a || 1) > 1.12);
        this.dom.cutinPortrait.onerror = () => {
          this.dom.cutinPortrait.onerror = null;
          this.dom.cutinPortrait.src = hero.portrait;
        };
        this.dom.cutinPortrait.src = cutoutUrl || hero.portrait;
      }
      if (this.dom.cutinElBadge) {
        NS.setElementGemNode(this.dom.cutinElBadge, hero.element);
      }
      if (this.dom.cutinRarityBadge) {
        this.dom.cutinRarityBadge.textContent = isBlackGold ? '黑金限定' : tier.label;
      }
      this.dom.cutinHero.textContent = `${hero.cardNo ? `${hero.cardNo}・` : ''}${hero.name}（${hero.race}）`;
      this.dom.cutinSkill.textContent = `✦ ${chosenSkillName || hero.skillName} ✦`;
      this.dom.cutinQuote.textContent = hero.quote || '';

      // Trigger dramatic audio impact + screen shake + luxury elemental particle burst!
      NS.sound.skillCutInDrama(hero.element, isBlackGold);
      if (this.dom.stageFrame) {
        this.dom.stageFrame.classList.remove('shake-hit');
        void this.dom.stageFrame.offsetWidth;
        this.dom.stageFrame.classList.add('shake-hit');
        setTimeout(() => this.dom.stageFrame.classList.remove('shake-hit'), 380);
      }

      // Reset animation classes cleanly so every cast replays dimmed live battle + cutout slam + magic circle!
      this.dom.cutinOverlay.className = `skill-cutin is-cutout-cutin is-live-dim-cast cutin-${hero.element} ${isBlackGold ? 'cutin-is-blackgold' : ''}`;
      void this.dom.cutinOverlay.offsetWidth;
      this.dom.cutinOverlay.classList.add('active');
      this._runCutInParticles(hero.element, isBlackGold, 1380, cyRatio);
      if (this.threeVfx && this.threeVfx.enabled) {
        this.threeVfx.playUltimate3D({ element: hero.element, isBlackGold, durationMs: 1380 });
      }

      // Let hero cast magic & particles burst, then vanish and brighten scene BEFORE runestones transform!
      await sleep(1260);
      this.dom.cutinOverlay.classList.remove('active');
      await sleep(280);
    }

    async _playBossPhase2TransformCinematic(enemy) {
      const overlay = this.dom.bossTransformOverlay;
      if (!overlay || !enemy || !enemy.phase2) {
        await this._playBossWarning('🔥 PHASE 2 AWAKENING 🔥', enemy.name, (enemy.phase2 && enemy.phase2.banner) || '狂暴二階段覺醒!!', true);
        return;
      }

      const runId = this.stageRunId;
      const theme = (NS.resolveBossTransformTheme && NS.resolveBossTransformTheme(enemy)) || {
        key: 'dracula',
        kicker: 'PHASE 2 AWAKENING · 狂暴二階段覺醒',
        quote: '「見證吾之真正形態吧！！」',
        primary: '#f43f5e',
        secondary: '#be123c',
        accent: '#fda4af',
        bgDark: '#16030a',
        flash: '#ffe4e6'
      };

      overlay.style.setProperty('--bt-primary', theme.primary);
      overlay.style.setProperty('--bt-secondary', theme.secondary);
      overlay.style.setProperty('--bt-accent', theme.accent);
      overlay.style.setProperty('--bt-bg', theme.bgDark);
      overlay.style.setProperty('--bt-flash', theme.flash);

      const p1CutoutUrl = (typeof NS.getEnemyCutoutUrl === 'function')
        ? NS.getEnemyCutoutUrl(enemy.portrait, false)
        : enemy.portrait;
      const p2CutoutUrl = (typeof NS.getEnemyCutoutUrl === 'function')
        ? NS.getEnemyCutoutUrl(enemy.portrait, true)
        : enemy.portrait;
      // Preload Phase-2 berserk demon sprite right at start of shatter so flash swap is 0ms instant!
      if (p2CutoutUrl && p2CutoutUrl !== p1CutoutUrl) {
        const preP2 = new Image();
        preP2.src = p2CutoutUrl;
      }

      this.dom.btKicker.textContent = theme.kicker;
      this.dom.btTitle.textContent = enemy.name;
      this.dom.btBanner.textContent = enemy.phase2.banner || '狂暴第二形態覺醒!!';
      this.dom.btBossImg.onerror = () => {
        this.dom.btBossImg.onerror = null;
        this.dom.btBossImg.src = enemy.portrait;
      };
      this.dom.btBossImg.src = p1CutoutUrl;
      this.dom.btBossImg.alt = enemy.name;
      this.dom.btQuote.textContent = theme.quote;
      this.dom.btPhaseBadge.classList.add('hidden');
      this.dom.btHpBox.classList.add('hidden');
      this.dom.btHpFill.style.width = '0%';
      const p2Stats = this._computeBossPhase2Stats(enemy) || {
        hp: enemy.phase2.hp,
        atk: enemy.phase2.atk,
        def: enemy.def || 0,
        cdMax: Math.max(1, (enemy.cdMax || 2) - 1)
      };

      this.dom.btHpValue.textContent = `0 / ${p2Stats.hp.toLocaleString()}`;

      const nextShield = enemy.phase2.shield || enemy.shield;
      if (nextShield && nextShield.label) {
        this.dom.btShieldPill.textContent = `🔥 狂暴發狂・新結界【${nextShield.label}】・ATK 飆升至 ${p2Stats.atk.toLocaleString()}・CD ${p2Stats.cdMax}！`;
        this.dom.btShieldPill.classList.remove('hidden');
      } else {
        this.dom.btShieldPill.textContent = `🔥 狂暴發狂覺醒・ATK 飆升至 ${p2Stats.atk.toLocaleString()}・DEF ${p2Stats.def.toLocaleString()}・CD ${p2Stats.cdMax}！`;
        this.dom.btShieldPill.classList.remove('hidden');
      }

      this.dom.btBossFrame.className = 'bt-boss-frame is-shattering';
      this.dom.btFlashBurst.className = 'bt-flash-burst';
      overlay.classList.remove('hidden');
      overlay.classList.add('is-shaking');

      if (this.bossTransformVfx) {
        this.bossTransformVfx.start(theme.key, 2850);
      }
      if (NS.sound && typeof NS.sound.bossTransformCharge === 'function') {
        NS.sound.bossTransformCharge(theme.key);
      }

      await new Promise((resolve) => {
        let finished = false;
        const timers = [];
        let hpRaf = null;

        const finishAll = () => {
          if (finished) return;
          finished = true;
          timers.forEach((id) => clearTimeout(id));
          if (hpRaf) cancelAnimationFrame(hpRaf);
          this._bossTransformSkip = null;
          if (this.bossTransformVfx) this.bossTransformVfx.stop();
          overlay.classList.remove('is-shaking');
          overlay.classList.add('hidden');
          resolve();
        };
        this._bossTransformSkip = finishAll;

        // Phase B -> Phase C: Blinding Full-Screen Flash + Awakened Slam + Second HP Bar Surge!
        timers.push(
          setTimeout(() => {
            if (finished || runId !== this.stageRunId) { finishAll(); return; }
            overlay.classList.remove('is-shaking');
            this.dom.btFlashBurst.classList.remove('is-flashing');
            void this.dom.btFlashBurst.offsetWidth;
            this.dom.btFlashBurst.classList.add('is-flashing');

            this.dom.btBossFrame.classList.remove('is-shattering');
            void this.dom.btBossFrame.offsetWidth;
            // Dramatic Climax Swap: reveal the Awakened Phase-2 Berserk Demon PNG at peak flash!
            if (p2CutoutUrl) {
              this.dom.btBossImg.src = p2CutoutUrl;
            }
            this.dom.btBossFrame.classList.add('is-awakened');
            this.dom.btPhaseBadge.classList.remove('hidden');
            this.dom.btHpBox.classList.remove('hidden');

            if (NS.sound && typeof NS.sound.bossTransformBurst === 'function') {
              NS.sound.bossTransformBurst(theme.key);
            }

            // Rapidly animate Second HP Bar charging 0% -> 100%!
            const targetHp = p2Stats.hp;
            const hpStart = performance.now();
            const hpDur = 780;
            const tickHp = (now) => {
              if (finished) return;
              const p = Math.min(1, (now - hpStart) / hpDur);
              const eased = 1 - Math.pow(1 - p, 3);
              this.dom.btHpFill.style.width = `${(eased * 100).toFixed(1)}%`;
              this.dom.btHpValue.textContent = `${Math.round(targetHp * eased).toLocaleString()} / ${targetHp.toLocaleString()}`;
              if (p < 1) {
                hpRaf = requestAnimationFrame(tickHp);
              }
            };
            hpRaf = requestAnimationFrame(tickHp);
          }, 1480)
        );

        // Auto-complete cleanly back into battle once Phase 2 HP bar is fully charged!
        timers.push(
          setTimeout(() => {
            finishAll();
          }, 2880)
        );
      });
    }

    _computeBossPhase2Stats(enemy) {
      if (!enemy || !enemy.phase2) return null;
      const p1Hp = enemy._phase1MaxHp || enemy.maxHp || enemy.hp || 100000;
      const p1Atk = enemy._phase1Atk || enemy.atk || 5000;
      const p1Def = enemy._phase1Def != null ? enemy._phase1Def : (enemy.def || 0);
      const rawP2Hp = enemy.phase2.hp || p1Hp;
      const rawP2Atk = enemy.phase2.atk || p1Atk;
      // Colossal Phase-2 Berserk Surge across ALL Chapters, Hell Boss & Endless Tower:
      // - HP: >= 2.2x original Phase-2 HP AND >= 2.8x Phase-1 HP
      // - ATK: >= 1.55x original Phase-2 ATK AND >= 1.75x Phase-1 ATK
      // - DEF: 1.6x Phase-1 DEF + 1,200 hardened berserk armor
      // - CD: accelerated aggression (cdMax - 1, minimum 1)
      const hp = Math.max(Math.round(rawP2Hp * 2.2), Math.round(p1Hp * 2.8));
      const atk = Math.max(Math.round(rawP2Atk * 1.55), Math.round(p1Atk * 1.75));
      const def = Math.round(p1Def * 1.6 + 1200);
      const baseCdMax = enemy._phase1CdMax || enemy.cdMax || 2;
      const cdMax = Math.max(1, baseCdMax - 1);
      return { hp, atk, def, cdMax };
    }

    async _triggerBossPhase2(enemy) {
      if (!enemy || !enemy.phase2 || enemy.inPhase2) return false;
      // Show 1st HP bar shattered to 0 BEFORE launching full-screen metamorphosis!
      enemy.hp = 0;
      this._renderEnemies();
      await sleep(160);

      // Dramatic full-screen bespoke Boss Transformation Cinematic (unique per Boss!)
      await this._playBossPhase2TransformCinematic(enemy);

      // Compute massively upgraded Phase-2 Berserk stats (HP / ATK / DEF / CD)
      const p2 = this._computeBossPhase2Stats(enemy);

      // Now ignite the actual Second HP Bar & Crimson Frenzy Aura on the battlefield!
      enemy.inPhase2 = true;
      enemy.enraged = true;
      enemy.escalatingFury = true;
      enemy.alive = true;
      enemy.maxHp = p2.hp;
      enemy.hp = p2.hp;
      enemy.atk = p2.atk;
      enemy.def = p2.def;
      enemy.cdMax = p2.cdMax;
      enemy.cd = p2.cdMax;
      enemy.shield = enemy.phase2.shield || enemy.shield;
      this._renderEnemies();
      this._syncBossEncounterMode(true);
      this._syncBattleTension(true);
      this._syncBoardPuzzleShield();
      this._showInspectorForEnemy(enemy);

      if (enemy.phase2.skill) {
        NS.sound.enemySkill();
        await this._applyEnemyDisruption(enemy, enemy.phase2.skill, false);
        await sleep(360);
      }
      this.log(
        `🔥 【魔王赤紅發狂變身】${enemy.name} 進入狂暴第二形態！生命暴增至 ${p2.hp.toLocaleString()}・攻擊飆升至 ${p2.atk.toLocaleString()}・防禦強化至 ${p2.def.toLocaleString()}・CD 縮減至 ${p2.cdMax}！${enemy.shield ? `展開「${enemy.shield.label}」！` : ''}`,
        'danger'
      );
      return true;
    }

    async _dealSkillDirectDamage(element, rawDirectDmg, ignoreDef = true) {
      const relicAgg = this._getTowerRelicAgg();
      // Anti-oneshot tactical rebalance: skills set up the board & chip HP, while actual orb-matching wins the wave!
      const boostedRaw = Math.round(rawDirectDmg * 0.26 * (relicAgg.skillDmgMult || 1.0));
      let triggeredPhase2 = false;
      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;
        // Enemies protected by an active shield block direct skill nukes (authentic Tower of Saviors rule!)
        const ignoredByType = this.buffs.ignoreAllShields || (enemy.shield && Array.isArray(this.buffs.ignoreShieldTypes) && this.buffs.ignoreShieldTypes.includes(enemy.shield.type));
        if (enemy.shield && !ignoredByType) {
          NS.sound.shieldBlock();
          this._spawnDamageOnEnemy(enemy.id, '護盾抵擋直傷!', element, false, true);
          continue;
        }
        const mult = NS.getElementMultiplier(element, enemy.element);
        const deb = enemy.debuffs || {};
        const vulnMult = (deb.vuln && deb.vuln.turns > 0 ? 1.5 : 1.0) * (deb.shock && deb.shock.turns > 0 ? 1.3 : 1.0);
        const def = (ignoreDef || relicAgg.ignoreDefAndEnh || (deb.def_break && deb.def_break.turns > 0)) ? 0 : enemy.def;
        const uncappedDmg = Math.max(1, Math.round(boostedRaw * mult * vulnMult) - def);
        const capRatio = (enemy.isBoss || enemy.isHellBoss || enemy.shield) ? 0.12 : 0.18;
        const maxChipDmg = Math.max(1, Math.round((enemy.maxHp || enemy.hp || 1000) * capRatio));
        const finalDmg = Math.min(uncappedDmg, maxChipDmg);
        enemy.hp = Math.max(0, enemy.hp - finalDmg);
        this.totalDamageDealt += finalDmg;
        this._spawnDamageOnEnemy(enemy.id, finalDmg, element, mult > 1);
        if (enemy.hp <= 0) {
          if (enemy.phase2 && !enemy.inPhase2) {
            triggeredPhase2 = true;
            await this._triggerBossPhase2(enemy);
            break; // Stop remaining direct-damage ticks on Phase 2 transform!
          } else {
            this._triggerEnemyDefeatShatter(enemy);
            enemy.alive = false;
            const expGain = enemy.expReward || 80;
            const eAnchor = this.dom.enemiesArea.querySelector(`[data-enemy-id="${enemy.id}"]`) || this.dom.enemiesArea;
            this._spawnFloatingText(eAnchor, `+${expGain} EXP`, 'exp-gain');
            this.awardPartyExp(expGain, enemy.name);
            this._tryDropEnemyCard(enemy, eAnchor);
          }
        }
      }
      NS.sound.attackHit(true);
      this._renderEnemies();
      this._syncBossEncounterMode();
      this._syncBoardPuzzleShield();
      this.dom.statTotalDmg.textContent = this.totalDamageDealt.toLocaleString();
      return triggeredPhase2;
    }

    async _applyMatrixPattern(charRows, charMap, enhancePredicate = () => true) {
      const matrix = charRows.map((rowStr, r) =>
        rowStr.split('').map((ch, c) => ({
          type: charMap[ch] || 'light',
          enhanced: enhancePredicate(ch, r, c)
        }))
      );
      await this.board.applyFixedPattern(matrix);
    }

    async executeHeroSkill(heroId, chosenSkillId = null, slotIdx = null) {
      const hero = (typeof slotIdx === 'number' && this.heroes[slotIdx] && this.heroes[slotIdx].id === heroId)
        ? this.heroes[slotIdx]
        : this.heroes.find((h) => h.id === heroId && h.cd <= 0) || this.heroes.find((h) => h.id === heroId);
      if (!hero || hero.cd > 0 || this.busy) return;
      const runId = this.stageRunId;

      const skills = hero.skills || [{ id: hero.skillType, name: hero.skillName }];
      const activeSkill = skills.find((s) => s.id === chosenSkillId) || skills[0];
      const skillId = activeSkill.id;

      // Map any playable hero/monster/boss card to its elemental Canvas VFX & SFX profile
      const elVfxMap = {
        light: 'arthur_light_forge',
        wood: 'elise_nature_grace',
        fire: 'asura_inferno_burst',
        water: 'thor_order_board',
        dark: 'fafnir_dragon_roar'
      };
      const vfxKey = skillId === 'chronos_time_stop' || skillId === 'chronos_time_extend'
        ? 'chronos_time_stop'
        : elVfxMap[hero.element] || 'arthur_light_forge';

      this.busy = true;
      this.board.inputEnabled = false;
      this.board.clearHint();
      hero.cd = hero.cdMax;
      const relicAggCast = this._getTowerRelicAgg();
      if (relicAggCast.skillCdOnCast > 0) {
        for (const ally of this.heroes) {
          if (ally.id !== hero.id && ally.cd > 0) {
            ally.cd = Math.max(0, ally.cd - relicAggCast.skillCdOnCast);
          }
        }
        this.log(`⚙ 【永動星核齒輪】${hero.shortName} 施放主動技，全隊其他夥伴 CD -${relicAggCast.skillCdOnCast}！`, 'gold');
      }
      this._renderParty();
      NS.sound.skillCast(vfxKey);

      // 1. FIRST: Dim battle scene, display hero transparent cutout + rune ring + particles, then fade out & brighten!
      await this._playSkillCutIn(hero, activeSkill.name);
      // 2. THEN: Play board VFX & transform the runestones right as brightness returns!
      if (this.skillVfx) {
        this.skillVfx.play(vfxKey, 920);
      }
      const skillPow = NS.getSkillPowerMult(hero.skillLv);
      this.log(`✨ ${hero.name}（技Lv.${hero.skillLv}）發動絕招《${activeSkill.name}》！`, 'gold');

      const CHAR_MAP = { L: 'light', W: 'water', F: 'fire', G: 'wood', D: 'dark', H: 'heart' };

      switch (skillId) {
        // ===== ARTHUR (3 SKILLS) =====
        case 'arthur_light_forge': {
          const converted = await this.board.transformOrbs(
            (orb) => orb.type === 'dark' || this.board.hasAnyObstacle(orb),
            (orb) => {
              orb.type = 'light';
              orb.enhanced = true;
              this.board.clearOrbObstacles(orb);
            }
          );
          if (converted < 4) {
            await this.board.transformOrbs((orb) => orb.type === 'light', (orb) => { orb.enhanced = true; });
          }
          this.buffs.lightBoost = Number((1.4 * skillPow).toFixed(2));
          this.log(`⚔ 聖光鑄劍轉化 ${converted} 顆暗／障礙珠為光強化珠，光攻 ${this.buffs.lightBoost}x！`, 'gold');
          break;
        }
        case 'arthur_holy_cross': {
          await this._applyMatrixPattern(
            ['HHLLWW', 'WWLLHH', 'LLLLLL', 'HHLLWW', 'WWLLHH'],
            CHAR_MAP,
            (ch) => ch === 'L'
          );
          this.log('✚ 輝耀十字聖陣展開！黃金十字光強化符石貫穿全盤！', 'gold');
          break;
        }
        case 'arthur_full_light': {
          await this._applyMatrixPattern(
            ['LLLLLL', 'LLLLLL', 'LLLLLL', 'LLLLLL', 'LLLLLL'],
            CHAR_MAP,
            () => true
          );
          this.log('☀ 聖域全光天降！30 顆符石全盤轉為光強化符石！', 'gold');
          break;
        }

        // ===== ELISE (3 SKILLS) =====
        case 'elise_nature_grace': {
          await this.board.transformOrbs(
            (orb, r) => this.board.hasAnyObstacle(orb) || r === NS.BOARD_ROWS - 1,
            (orb, r) => {
              this.board.clearOrbObstacles(orb);
              if (r === NS.BOARD_ROWS - 1) { orb.type = 'heart'; orb.enhanced = true; }
            }
          );
          this.buffs.timePenalty = 0;
          this._syncMoveTimeUi();
          const healAmt = Math.round(this.maxHp * Math.min(0.9, 0.45 * skillPow));
          this.hp = Math.min(this.maxHp, this.hp + healAmt);
          this._updateHpBar();
          NS.sound.heal();
          this._spawnFloatingText(this.dom.partyRow, `+${healAmt.toLocaleString()} HP`, 'heal');
          this.log(`🌿 自然恩典淨化全盤障礙與減時，回復 ${healAmt.toLocaleString()} 體力！`, 'heal');
          break;
        }
        case 'elise_heart_shape': {
          await this._applyMatrixPattern(
            ['GHGGHG', 'HHHHHH', 'HHHHHH', 'GHHHHG', 'GGHHGG'],
            CHAR_MAP,
            () => true
          );
          this.log('💖 生命心形聖陣綻放！巨大愛心形狀心強化符石＋木強化外圍！', 'heal');
          break;
        }
        case 'elise_time_bloom': {
          this.buffs.timePenalty = 0;
          this.buffs.timeBonus += 6.0;
          this._syncMoveTimeUi();
          const healAmt = Math.round(this.maxHp * Math.min(0.7, 0.3 * skillPow));
          this.hp = Math.min(this.maxHp, this.hp + healAmt);
          this._updateHpBar();
          NS.sound.heal();
          this._spawnFloatingText(this.dom.partyRow, `⏱ +6.0秒・+${healAmt.toLocaleString()} HP`, 'heal');
          this.log(`⏱ 森海時光延伸！本回合轉珠時間 +6.0 秒並回復 ${healAmt.toLocaleString()} 體力！`, 'heal');
          break;
        }

        // ===== ASURA / GUREN (3 SKILLS) =====
        case 'asura_inferno_burst': {
          const count = await this.board.explodeOrbs((orb) => orb.type === 'water' || orb.type === 'wood');
          this.buffs.fireDropTurns = 2;
          this.board.fireBoostTurns = 2;
          const directDmg = Math.round(Math.max(5500, count * 1650) * skillPow);
          await this._dealSkillDirectDamage('fire', directDmg, true);
          this.log(`🔥 煉獄爆裂引爆 ${count} 顆符石造成全體火焰直傷，2 回合火珠掉落 UP！`, 'gold');
          break;
        }
        case 'asura_full_fire': {
          await this._applyMatrixPattern(
            ['FFFFFF', 'FFFFFF', 'FFFFFF', 'FFFFFF', 'FFFFFF'],
            CHAR_MAP,
            () => true
          );
          await this._dealSkillDirectDamage('fire', Math.round(hero.atk * 14 * skillPow), true);
          this.log('🌋 業火全盤焦土！30 顆符石全盤轉為火強化符石並降下火焰直傷！', 'gold');
          break;
        }
        case 'asura_x_slash': {
          await this._applyMatrixPattern(
            ['FDHHDF', 'DFFFFD', 'HDFFDH', 'DFFFFD', 'FDHHDF'],
            CHAR_MAP,
            (ch) => ch === 'F'
          );
          this.buffs.fireBoost = Number((1.6 * skillPow).toFixed(2));
          this.log(`✕ 鬼焰雙斬 X 陣展開！盤面化為 X 字火強化斬紋，火攻 ${this.buffs.fireBoost}x！`, 'gold');
          break;
        }

        // ===== THOR / FREYJA (3 SKILLS) =====
        case 'thor_order_board': {
          await this._applyMatrixPattern(
            ['LLWWWL', 'WWLLLW', 'HHLLLH', 'LLWWWL', 'WWHHHW'],
            CHAR_MAP,
            (_, r, c) => r === 0 || c === 2 || c === 3
          );
          this.log('⚡ 神域秩序已重排為強化交錯陣！輕拉一格即達 7+ Combo！', 'gold');
          break;
        }
        case 'thor_thunder_strike': {
          const dmg = Math.round(hero.atk * 28 * skillPow);
          await this._dealSkillDirectDamage('water', dmg, true);
          this.log(`🌩 雷霆破甲神罰降臨！對全體敵人造成 ${dmg.toLocaleString()} 基礎水屬破防直傷！`, 'gold');
          break;
        }
        case 'thor_full_water': {
          await this._applyMatrixPattern(
            ['WWWWWW', 'WWWWWW', 'WWWWWW', 'WWWWWW', 'WWWWWW'],
            CHAR_MAP,
            () => true
          );
          this.buffs.timeBonus += 3.0;
          this._syncMoveTimeUi();
          this.log('🌊 滄海極冰全盤！全盤轉為水強化符石，並延長轉珠時間 +3.0 秒！', 'gold');
          break;
        }

        // ===== FAFNIR (3 SKILLS) =====
        case 'fafnir_dragon_roar': {
          for (const enemy of this.enemies) {
            if (enemy.alive) enemy.cd += 2;
          }
          this.buffs.teamAtkBoost = Number((2.0 * skillPow).toFixed(2));
          this.buffs.ignoreDef = true;
          this._renderEnemies();
          this.log(`🐉 龍威震懾！全體敵人 CD +2，本回合全隊攻擊 ${this.buffs.teamAtkBoost}x 且無視防禦！`, 'gold');
          break;
        }
        case 'fafnir_wing_v': {
          await this._applyMatrixPattern(
            ['DDLLDD', 'DDLLDD', 'HDDDDH', 'HHDDHH', 'LHDDHL'],
            CHAR_MAP,
            (ch) => ch === 'D' || ch === 'L'
          );
          await this._dealSkillDirectDamage('dark', Math.round(hero.atk * 14 * skillPow), true);
          this.log('❖ 紫晶龍翼 V 陣展開！V 字暗強化龍翼搭配光核並造成全體暗屬直傷！', 'gold');
          break;
        }
        case 'fafnir_void_breath': {
          for (const enemy of this.enemies) {
            if (enemy.alive) enemy.cd += 1;
          }
          const dmg = Math.round(hero.atk * 32 * skillPow);
          await this._dealSkillDirectDamage('dark', dmg, true);
          this.log(`☄ 暗影蝕日龍息！對全體敵人造成 ${dmg.toLocaleString()} 基礎暗屬直傷並延遲 CD +1！`, 'gold');
          break;
        }

        // ===== CHRONOS / CHRONOA (3 SKILLS) =====
        case 'chronos_time_stop': {
          this.buffs.ignoreDef = true;
          this.board.activateFreeArrange(10.0);
          this.log('⏳ 時光停滯啟動！10 秒內可隨意分次點拖任意符石排珠！', 'gold');
          break;
        }
        case 'chronos_time_extend': {
          this.buffs.timePenalty = 0;
          this.buffs.timeBonus += 8.0;
          this._syncMoveTimeUi();
          const healAmt = Math.round(this.maxHp * Math.min(0.75, 0.35 * skillPow));
          this.hp = Math.min(this.maxHp, this.hp + healAmt);
          this._updateHpBar();
          NS.sound.heal();
          this._spawnFloatingText(this.dom.partyRow, `🕒 +8.0秒・+${healAmt.toLocaleString()} HP`, 'heal');
          this.log(`🕒 星辰延時領域展開！本回合轉珠時間 +8.0 秒並回復 ${healAmt.toLocaleString()} 體力！`, 'gold');
          break;
        }
        case 'chronos_frame_array': {
          await this._applyMatrixPattern(
            ['LLLLLL', 'LWWWML'.replace('M', 'H'), 'LHHHHL', 'LDDDDL', 'LLLLLL'],
            CHAR_MAP,
            (ch) => ch === 'L'
          );
          this.log('回 星穹外框聖陣展開！外圈 18 格全光強化框住水・心・暗高連擊核心！', 'gold');
          break;
        }

        // ===== CAPTURABLE MONSTER & BOSS CARD SKILLS =====
        case 'mob_fire_fang': {
          const dmg = Math.round(hero.atk * 22 * skillPow);
          await this._dealSkillDirectDamage('fire', dmg, true);
          this.log(`🔥 ${activeSkill.name}！造成 ${dmg.toLocaleString()} 基礎火屬無視防禦直傷！`, 'gold');
          break;
        }
        case 'mob_light_nova': {
          const dmg = Math.round(hero.atk * 26 * skillPow);
          await this._dealSkillDirectDamage('light', dmg, true);
          this.log(`⚡ ${activeSkill.name}！造成 ${dmg.toLocaleString()} 基礎光屬無視防禦直傷！`, 'gold');
          break;
        }
        case 'mob_to_fire': {
          const n = await this.board.transformOrbs(
            (orb) => orb.type === 'water' || orb.type === 'heart' || orb.burning,
            (orb) => { orb.type = 'fire'; orb.enhanced = true; this.board.clearOrbObstacles(orb); }
          );
          this.log(`🌋 ${activeSkill.name}轉化 ${n} 顆符石為火強化符石！`, 'gold');
          break;
        }
        case 'mob_to_water': {
          const n = await this.board.transformOrbs(
            (orb) => orb.type === 'fire' || this.board.hasAnyObstacle(orb),
            (orb) => { orb.type = 'water'; orb.enhanced = true; this.board.clearOrbObstacles(orb); }
          );
          this.log(`❄ ${activeSkill.name}轉化 ${n} 顆符石為水強化符石！`, 'gold');
          break;
        }
        case 'mob_to_wood': {
          const n = await this.board.transformOrbs(
            (orb) => orb.type === 'water' || this.board.hasAnyObstacle(orb),
            (orb) => { orb.type = 'wood'; orb.enhanced = true; this.board.clearOrbObstacles(orb); }
          );
          this.log(`🌿 ${activeSkill.name}轉化 ${n} 顆符石為木強化符石！`, 'gold');
          break;
        }
        case 'mob_to_dark': {
          const n = await this.board.transformOrbs(
            (orb) => orb.type === 'light' || this.board.hasAnyObstacle(orb),
            (orb) => { orb.type = 'dark'; orb.enhanced = true; this.board.clearOrbObstacles(orb); }
          );
          this.log(`🌙 ${activeSkill.name}轉化 ${n} 顆符石為暗強化符石！`, 'gold');
          break;
        }
        case 'mob_full_wood': {
          await this._applyMatrixPattern(['GGGGGG', 'GGGGGG', 'GGGGGG', 'GGGGGG', 'GGGGGG'], CHAR_MAP, () => true);
          this.log(`🌳 ${activeSkill.name}！全盤 30 顆符石轉為木強化符石！`, 'gold');
          break;
        }
        case 'mob_full_dark': {
          await this._applyMatrixPattern(['DDDDDD', 'DDDDDD', 'DDDDDD', 'DDDDDD', 'DDDDDD'], CHAR_MAP, () => true);
          this.log(`🌑 ${activeSkill.name}！全盤 30 顆符石轉為暗強化符石！`, 'gold');
          break;
        }

        // ===== 4 BLACK-GOLD LEGENDARY SKILLS =====
        case 'bg_uranus_genesis': {
          this.buffs.ignoreAllShields = true;
          this.buffs.ignoreDef = true;
          this.buffs.teamAtkBoost = Math.max(this.buffs.teamAtkBoost, 1.8);
          await this._applyMatrixPattern(
            ['WWWFFF', 'GGGLLL', 'DDDHHH', 'LLLWWW', 'FFFGGG'],
            CHAR_MAP,
            () => true
          );
          this.log('🌌 創世破盾星域展開！本回合無視一切護盾（拼圖／五屬／Combo／強化盾）並排成五屬強化高連擊陣！', 'gold');
          break;
        }
        case 'bg_brunhild_lance': {
          this.buffs.ignoreAllShields = true;
          this.buffs.ignoreDef = true;
          this.buffs.teamAtkBoost = Math.max(this.buffs.teamAtkBoost, 2.4);
          const dmg = Math.round(hero.atk * 45 * skillPow);
          await this._dealSkillDirectDamage('fire', dmg, true);
          this.log(`🔥 滅世貫盾神槍！無視護盾造成 ${dmg.toLocaleString()} 火屬直傷，全隊攻擊 2.4x！`, 'gold');
          break;
        }
        case 'bg_artemis_eclipse': {
          this.buffs.ignoreAllShields = true;
          for (const e of this.enemies) {
            if (e.alive) e.cd += 3;
          }
          const healAmt = Math.round(this.maxHp * 0.8);
          this.hp = Math.min(this.maxHp, this.hp + healAmt);
          this._updateHpBar();
          await this.board.transformOrbs(
            (orb) => this.board.hasAnyObstacle(orb),
            (orb) => { orb.enhanced = true; this.board.clearOrbObstacles(orb); }
          );
          this._renderEnemies();
          this.log(`🌙 銀月停時箭雨！敵全體 CD +3、回復 ${healAmt.toLocaleString()} HP、淨化全障礙並無視一切護盾！`, 'gold');
          break;
        }
        case 'bg_nidhogg_cataclysm': {
          this.buffs.ignoreAllShields = true;
          this.buffs.ignoreDef = true;
          const dmg = Math.round(hero.atk * 52 * skillPow);
          await this._dealSkillDirectDamage('dark', dmg, true);
          await this._applyMatrixPattern(
            ['DLLLLD', 'DDLLDD', 'WDDDDW', 'FFDDFF', 'GGDDGG'],
            CHAR_MAP,
            (ch) => ch === 'D' || ch === 'L'
          );
          this.log(`🐉 虛空終焉破滅！無視護盾造成 ${dmg.toLocaleString()} 暗屬直傷並展開雙翼暗光陣！`, 'gold');
          break;
        }

        // ===== 5 NEW MULTI-RACE FORMATION-SYNERGY ACTIVE SKILLS =====
        case 'new_armor_shield': {
          this.buffs.damageReduction = Math.max(this.buffs.damageReduction || 0, 0.5);
          this._syncShieldBarUi();
          const n = await this.board.transformOrbs(
            (orb) => orb.type === 'dark' || this.board.hasAnyObstacle(orb),
            (orb) => {
              orb.type = 'light';
              orb.enhanced = true;
              this.board.clearOrbObstacles(orb);
            }
          );
          if (n < 4) {
            await this.board.transformOrbs((orb) => orb.type === 'light', (orb) => { orb.enhanced = true; });
          }
          this._spawnFloatingText(this.dom.partyRow, '🛡 聖鋼力場 -50% 減傷!', 'levelup');
          this.log(`🛡 ${activeSkill.name}啟動！獲得 50% 符石聖盾減傷，淨化障礙並轉化 ${n} 顆光強化符石！`, 'gold');
          break;
        }
        case 'new_twin_square_board': {
          const healAmt = Math.round(this.maxHp * Math.min(0.65, 0.3 * skillPow));
          this.hp = Math.min(this.maxHp, this.hp + healAmt);
          this._updateHpBar();
          NS.sound.heal();
          await this._applyMatrixPattern(
            ['FFFHHH', 'FFFHHH', 'GGWWLL', 'HHHFFF', 'HHHFFF'],
            CHAR_MAP,
            (ch) => ch === 'F' || ch === 'H'
          );
          this._spawnFloatingText(this.dom.partyRow, `🌸 +${healAmt.toLocaleString()} HP`, 'heal');
          this.log(`🌸 ${activeSkill.name}綻放！立補 ${healAmt.toLocaleString()} HP，展開雙重火心 2×2 強化生命方陣！`, 'heal');
          break;
        }
        case 'new_double_t_board': {
          this.buffs.ignoreAllShields = true;
          this.buffs.ignoreDef = true;
          await this._applyMatrixPattern(
            ['DDDLLL', 'WDFGLW', 'WDFGLW', 'HHHWWW', 'FFFGGG'],
            CHAR_MAP,
            (ch) => ch === 'D' || ch === 'L'
          );
          this._spawnFloatingText(this.dom.boardEl, '⚡ 雙 T 共鳴陣・無視護盾!', 'levelup');
          this.log(`⚡ ${activeSkill.name}展開！本回合無視一切護盾，輕滑即觸發雙 T 型共鳴（+4 Combo）！`, 'gold');
          break;
        }
        case 'new_wood_row6_strike': {
          const dmg = Math.round(hero.atk * 26 * skillPow);
          await this._dealSkillDirectDamage('wood', dmg, true);
          await this._applyMatrixPattern(
            ['GGGGGG', 'WWWFFF', 'GGGGGG', 'LLLDDD', 'HHHWWW'],
            CHAR_MAP,
            (ch) => ch === 'G'
          );
          this.log(`🐉 ${activeSkill.name}！造成 ${dmg.toLocaleString()} 木屬直傷並展開雙橫六破防一字陣！`, 'gold');
          break;
        }
        case 'new_five_el_array': {
          await this._applyMatrixPattern(
            ['WWWFFF', 'GGGLLL', 'DDDHHH', 'WWWGGG', 'FFFLLL'],
            CHAR_MAP,
            () => true
          );
          this._spawnFloatingText(this.dom.boardEl, '📖 五屬星陣展開!', 'levelup');
          this.log(`📖 ${activeSkill.name}展開！全盤淨化並排成「水・火・木・光・暗・心」五屬強化高連擊盤面！`, 'gold');
          break;
        }

        // ===== 5 NEW ULTRA-POWERFUL BLACK-GOLD GOD-TIER ACTIVE SKILLS =====
        case 'bg_zeus_judgment': {
          this.buffs.ignoreAllShields = true;
          this.buffs.ignoreDef = true;
          this.buffs.teamAtkBoost = Math.max(this.buffs.teamAtkBoost, 2.5);
          const dmg = Math.round(hero.atk * 60 * skillPow);
          await this._dealSkillDirectDamage('light', dmg, true);
          await this._applyMatrixPattern(
            ['LLLWWW', 'DLFWGL', 'DLFWGL', 'HHHLLL', 'WWWFFF'],
            CHAR_MAP,
            (ch) => ch === 'L' || ch === 'W'
          );
          this._spawnFloatingText(this.dom.boardEl, '⚡ 黑金萬雷裁決・破全盾!', 'levelup');
          this.log(`⚡ 【黑金必殺】${activeSkill.name}！無視護盾造成 ${dmg.toLocaleString()} 光直傷、全隊 2.5x 攻並排光水雙 T 陣！`, 'gold');
          break;
        }
        case 'bg_surtur_ragnarok': {
          this.buffs.ignoreAllShields = true;
          this.buffs.ignoreDef = true;
          this.buffs.teamAtkBoost = Math.max(this.buffs.teamAtkBoost, 2.8);
          const dmg = Math.round(hero.atk * 65 * skillPow);
          await this._dealSkillDirectDamage('fire', dmg, true);
          await this._applyMatrixPattern(
            ['FFFFFF', 'HHHGGG', 'HHHWWW', 'FFFFFF', 'LLLDDD'],
            CHAR_MAP,
            (ch) => ch === 'F' || ch === 'H'
          );
          this._spawnFloatingText(this.dom.boardEl, '🌋 黑金焚世雙橫六・2.8x!', 'levelup');
          this.log(`🌋 【黑金必殺】${activeSkill.name}！無視護盾造成 ${dmg.toLocaleString()} 火直傷、全隊 2.8x 攻並排雙橫六火強化＋心方陣！`, 'gold');
          break;
        }
        case 'bg_poseidon_abyss': {
          this.buffs.ignoreAllShields = true;
          this.buffs.damageReduction = Math.max(this.buffs.damageReduction || 0, 0.65);
          this._syncShieldBarUi();
          for (const e of this.enemies) {
            if (e.alive) e.cd += 3;
          }
          this.hp = this.maxHp;
          this._updateHpBar();
          this._renderEnemies();
          NS.sound.heal();
          await this._applyMatrixPattern(
            ['WWWHHH', 'WWWHHH', 'GGLLDD', 'HHHWWW', 'HHHWWW'],
            CHAR_MAP,
            (ch) => ch === 'W' || ch === 'H'
          );
          this._spawnFloatingText(this.dom.partyRow, '🔱 滿血・65%聖盾・CD+3!', 'heal');
          this.log(`🔱 【黑金必殺】${activeSkill.name}！敵全體 CD +3、回滿 100% 體力、開啟 65% 聖盾並展開水心雙 2×2 方陣！`, 'gold');
          break;
        }
        case 'bg_gaia_genesis': {
          this.buffs.ignoreAllShields = true;
          this.buffs.ignoreDef = true;
          this.buffs.timePenalty = 0;
          this.buffs.timeBonus += 10.0;
          this.buffs.teamAtkBoost = Math.max(this.buffs.teamAtkBoost, 2.5);
          this._syncMoveTimeUi();
          await this._applyMatrixPattern(
            ['WWWFFF', 'GGGLLL', 'DDDHHH', 'GGGWWW', 'LLLFFF'],
            CHAR_MAP,
            () => true
          );
          this._spawnFloatingText(this.dom.boardEl, '🌍 創世五屬星域・+10秒!', 'levelup');
          this.log(`🌍 【黑金必殺】${activeSkill.name}！無視全護盾、轉珠 +10 秒、全隊 2.5x 攻並展開五屬全強化星陣！`, 'gold');
          break;
        }
        case 'bg_hades_eclipse': {
          this.buffs.ignoreAllShields = true;
          this.buffs.ignoreDef = true;
          this.buffs.teamAtkBoost = Math.max(this.buffs.teamAtkBoost, 2.6);
          for (const e of this.enemies) {
            if (e.alive) e.cd += 2;
          }
          const dmg = Math.round(hero.atk * 70 * skillPow);
          await this._dealSkillDirectDamage('dark', dmg, true);
          this._renderEnemies();
          await this._applyMatrixPattern(
            ['DDDLLL', 'WDFGLW', 'WDFGLW', 'HHHWWW', 'FFFGGG'],
            CHAR_MAP,
            (ch) => ch === 'D' || ch === 'L'
          );
          this._spawnFloatingText(this.dom.boardEl, '💀 冥界 70倍・雙T破全盾!', 'levelup');
          this.log(`💀 【黑金必殺】${activeSkill.name}！無視全護盾造成 ${dmg.toLocaleString()} 暗直傷、敵全體 CD +2 並排雙 T 共鳴陣！`, 'gold');
          break;
        }
        default: {
          if (typeof NS.executeBg25Skill === 'function' && String(skillId || '').startsWith('bg25_')) {
            await NS.executeBg25Skill(this, hero, skillId, activeSkill, skillPow, CHAR_MAP);
          } else if (NS.CnyEvent && String(skillId || '').startsWith('cny_')) {
            await NS.CnyEvent.executeSkill(this, hero, skillId);
          }
          break;
        }
      }

      if (runId !== this.stageRunId) return;
      this._applySkillBattleStatuses(hero, skillId);

      // 淨化反制機制：回復／護盾／淨化／聖光類主動技自動淨化場上「☠ 腐蝕瘴氣珠」轉為強化珠！
      const skText = `${activeSkill.name || ''}${activeSkill.tag || ''}${activeSkill.desc || ''}`;
      const isPurifySkill = /淨化|回復|治癒|補血|恩典|聖光|聖盾|護盾|解除|祝福|心/.test(skText);
      if (isPurifySkill && this.board && typeof this.board.purifyBoardHazards === 'function') {
        const purRes = this.board.purifyBoardHazards(hero.element === 'wood' ? 'heart' : hero.element);
        if (purRes && purRes.purifiedCount > 0) {
          this._spawnFloatingText(
            this.dom.boardEl,
            purRes.miasmaConverted > 0
              ? `✨ 聖光淨化！${purRes.miasmaConverted} 顆瘴氣轉強化珠！`
              : `✨ 淨化解除 ${purRes.purifiedCount} 顆環境障礙珠！`,
            'heal'
          );
          this.log(
            `✨ 【淨化反制】${activeSkill.name} 淨化盤面 ${purRes.purifiedCount} 顆環境珠${purRes.miasmaConverted > 0 ? `（含 ${purRes.miasmaConverted} 顆☠腐蝕瘴氣珠轉化為強化珠！）` : '！'}`,
            'heal'
          );
        }
      }

      if (this.enemies.every((e) => !e.alive)) {
        await sleep(500);
        if (runId !== this.stageRunId) return;
        await this._handleWaveCleared();
        return;
      }

      this.busy = false;
      this.battleState = 'player_turn';
      this.board.inputEnabled = true;
    }

    /* =======================================================
       3-Seal Starlight Craft (星穹聖印 / 龍刻系統)
       ======================================================= */
    _renderStarSealPicker() {
      if (!this.dom.starSealPicker || !NS.STAR_SEALS) return;
      this.dom.starSealPicker.innerHTML = '';
      for (const seal of NS.STAR_SEALS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `seal-pick-btn ${seal.id === this.selectedSealId ? 'active' : ''}`;
        btn.title = seal.desc;
        btn.innerHTML = `<span>${seal.icon}</span><b>${seal.name.slice(0, 2)}</b>`;
        btn.addEventListener('click', () => {
          NS.sound.starClick();
          this.selectedSealId = seal.id;
          this._renderStarSealPicker();
        });
        this.dom.starSealPicker.appendChild(btn);
      }
      const activeSeal = NS.STAR_SEALS.find((s) => s.id === this.selectedSealId) || NS.STAR_SEALS[0];
      if (this.dom.sealOrbIcon) this.dom.sealOrbIcon.textContent = activeSeal.icon;
      if (this.dom.btnResonance) this.dom.btnResonance.title = `${activeSeal.icon} ${activeSeal.name}：${activeSeal.desc}`;
      if (this.dom.sealDescTip) this.dom.sealDescTip.textContent = activeSeal.desc;
    }

    _renderFormationBar() {
      if (!this.dom.formationBar || !NS.FORMATION_DEFS) return;
      const order = ['cross', 'l_shape', 'square2x2', 't_shape', 'row6', 'line4'];
      this.dom.formationBar.innerHTML = order
        .map((id) => {
          const def = NS.FORMATION_DEFS[id];
          const lit = this.activeFormations && this.activeFormations.has(id);
          return `<span class="fm-chip fm-chip-${id} ${lit ? 'fm-chip-lit' : ''}" title="${def.desc}"><em>${def.symbol}</em><b>${def.name.slice(0, 2)}</b><small>${def.short}</small></span>`;
        })
        .join('');
    }

    _syncShieldBarUi() {
      const pct = Math.round((this.buffs.damageReduction || 0) * 100);
      if (this.dom.hpShieldBadge) {
        this.dom.hpShieldBadge.textContent = `🛡 聖盾 -${pct}%`;
        this.dom.hpShieldBadge.classList.toggle('hidden', pct <= 0);
      }
      if (this.dom.hpBarTrack) {
        this.dom.hpBarTrack.classList.toggle('has-shield', pct > 0);
      }
    }

    _handleFormationTriggered(fmEntry, clusterType) {
      if (!fmEntry || !NS.FORMATION_DEFS || !NS.FORMATION_DEFS[fmEntry.id]) return;
      this.activeFormations.add(fmEntry.id);
      this._renderFormationBar();
      NS.sound.formationTrigger(fmEntry.id);

      // Immediate tactile buffs for Defense Shield & Life Square right as orbs pop!
      if (fmEntry.id === 'l_shape') {
        const add = this.buffs.damageReduction === 0 ? 0.35 : 0.15;
        this.buffs.damageReduction = Math.min(0.65, this.buffs.damageReduction + add);
        this._syncShieldBarUi();
        this._renderBuffs();
      } else if (fmEntry.id === 'line4') {
        this.buffs.damageReduction = Math.min(0.65, this.buffs.damageReduction + 0.1);
        this._syncShieldBarUi();
      } else if (fmEntry.id === 'square2x2') {
        const ratio = clusterType === 'heart' ? 0.28 : 0.18;
        const healAmt = Math.round(this.maxHp * ratio);
        this.hp = Math.min(this.maxHp, this.hp + healAmt);
        this.buffs.formationRcvBoost = 1.25;
        this._updateHpBar();
        this._spawnFloatingText(this.dom.partyRow, `❖ 生命方陣 +${healAmt.toLocaleString()} HP`, 'heal');
      } else if (fmEntry.id === 'row6') {
        this.buffs.ignoreDef = true;
      }
    }

    _stopComboFireCanvas() {
      if (this._comboFireRaf) {
        cancelAnimationFrame(this._comboFireRaf);
        this._comboFireRaf = null;
      }
      this._comboFireParticles = [];
      const cvs = document.getElementById('lgc-fire-canvas');
      if (cvs) {
        const cctx = cvs.getContext('2d');
        if (cctx) cctx.clearRect(0, 0, cvs.width, cvs.height);
        cvs.width = 1;
        cvs.height = 1;
      }
    }

    _getComboFireSprites() {
      if (this._comboFireSprites) return this._comboFireSprites;
      const make = (stops) => {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const g = c.getContext('2d');
        const rg = g.createRadialGradient(32, 32, 2, 32, 32, 32);
        stops.forEach(([pos, col]) => rg.addColorStop(pos, col));
        g.fillStyle = rg;
        g.fillRect(0, 0, 64, 64);
        return c;
      };
      this._comboFireSprites = {
        hot: make([[0.0, 'rgba(255,255,240,0.85)'], [0.38, 'rgba(254,218,60,0.72)'], [0.72, 'rgba(249,115,22,0.46)'], [1.0, 'rgba(220,38,38,0)']]),
        warm: make([[0.0, 'rgba(254,232,96,0.70)'], [0.45, 'rgba(249,115,22,0.52)'], [0.80, 'rgba(220,38,38,0.28)'], [1.0, 'rgba(153,27,27,0)']]),
        pool: make([[0.0, 'rgba(255,255,224,0.82)'], [0.35, 'rgba(255,200,40,0.68)'], [0.70, 'rgba(249,100,18,0.42)'], [1.0, 'rgba(220,38,38,0)']])
      };
      return this._comboFireSprites;
    }

    _runComboFireCanvas(comboNum) {
      const cvs = document.getElementById('lgc-fire-canvas');
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      if (!ctx) return;

      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || (window.innerWidth || 999) <= 520;
      const W = isMobile ? 220 : 280;
      const H = isMobile ? 180 : 220;
      if (cvs.width !== W) cvs.width = W;
      if (cvs.height !== H) cvs.height = H;
      const sprites = this._getComboFireSprites();

      // Continuous per-combo fire intensity curve (1C tiny spark -> 7C blazing -> 10C+ towering inferno!)
      const intensity = comboNum <= 1
        ? 0.06
        : Math.min(1.65, 0.06 + Math.pow(comboNum - 1, 1.18) * 0.105);
      this._comboFireIntensity = intensity;
      this._comboFireTarget = comboNum;

      if (!Array.isArray(this._comboFireParticles)) this._comboFireParticles = [];
      // Smoothly escalating burst on every +1 Combo (capped lighter on iPhone to prevent RAM/GPU spikes!)
      const burst = Math.min(isMobile ? 10 : 20, comboNum <= 1 ? 2 : Math.round(2 + comboNum * (isMobile ? 0.9 : 1.65)));
      const spreadX = Math.min(W - 44, 48 + Math.min(150, comboNum * 14));
      const startX = W - 22 - spreadX;
      for (let i = 0; i < burst; i++) {
        this._comboFireParticles.push({
          kind: i % 3 === 0 ? 'spark' : 'flame',
          x: startX + Math.random() * spreadX,
          y: H - 14 - Math.random() * (10 + intensity * 16),
          vx: (Math.random() - 0.5) * (0.9 + intensity * 1.4),
          vy: -(1.0 + Math.random() * (1.4 + intensity * 2.8)),
          r: (i % 3 === 0) ? (1.4 + Math.random() * (1.5 + intensity * 1.8)) : (8 + Math.random() * (10 + intensity * 18)),
          life: 1.0,
          decay: (i % 3 === 0) ? (0.024 + Math.random() * 0.025) : (0.036 + Math.random() * 0.026)
        });
      }

      if (this._comboFireRaf) return;
      const tick = () => {
        const banner = document.getElementById('live-global-combo-banner');
        if (!banner || !banner.classList.contains('is-visible')) {
          this._stopComboFireCanvas();
          return;
        }
        const int = this._comboFireIntensity || 0.2;
        const cNum = this._comboFireTarget || 1;
        ctx.clearRect(0, 0, W, H);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Zero per-frame createRadialGradient! Uses cached 64x64 offscreen sprites for locked 60fps on iPhone!
        const spawnChance = Math.max(1, Math.min(isMobile ? 2 : 4, Math.ceil(int * (isMobile ? 1.3 : 2.3))));
        const maxParts = isMobile ? Math.min(44, 10 + cNum * 4) : Math.min(100, 12 + cNum * 8);
        const sW = Math.min(W - 44, 48 + Math.min(150, cNum * 14));
        const sLeft = W - 22 - sW;
        if (this._comboFireParticles.length < maxParts) {
          for (let s = 0; s < spawnChance; s++) {
            const isSpark = Math.random() < (cNum <= 2 ? 0.45 : 0.28);
            this._comboFireParticles.push({
              kind: isSpark ? 'spark' : 'flame',
              x: sLeft + Math.random() * sW,
              y: H - 14 - Math.random() * (8 + int * 14),
              vx: (Math.random() - 0.5) * (0.8 + int * 1.1),
              vy: -(0.9 + Math.random() * (1.4 + int * 2.6)),
              r: isSpark ? (1.3 + Math.random() * (1.4 + int * 1.6)) : (7 + Math.random() * (9 + int * 17)),
              life: 1.0,
              decay: isSpark ? (0.026 + Math.random() * 0.025) : (0.036 + Math.random() * 0.026)
            });
          }
        }

        // Base incandescent glow pool via cached sprite stamp
        const glowR = 26 + int * 62;
        const glowCenterX = W - 52 - Math.min(44, cNum * 3.5);
        const glowCenterY = H - 32 - int * 16;
        ctx.globalAlpha = Math.min(0.88, 0.16 + int * 0.5);
        ctx.drawImage(sprites.pool, glowCenterX - glowR, glowCenterY - glowR, glowR * 2, glowR * 2);

        for (let i = this._comboFireParticles.length - 1; i >= 0; i--) {
          const p = this._comboFireParticles[i];
          p.life -= p.decay;
          if (p.life <= 0) {
            this._comboFireParticles.splice(i, 1);
            continue;
          }
          p.x += p.vx;
          p.y += p.vy;
          p.vx += (Math.random() - 0.5) * 0.24;
          if (p.kind === 'flame') {
            const rad = p.r * (0.45 + p.life * 0.72);
            const sp = (p.life > 0.62 && cNum >= 6) ? sprites.hot : sprites.warm;
            ctx.globalAlpha = Math.min(1, p.life * 0.88);
            ctx.drawImage(sp, p.x - rad, p.y - rad, rad * 2, rad * 2);
          } else {
            ctx.globalAlpha = Math.min(1, p.life * 0.95);
            ctx.fillStyle = '#fff5a0';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
        this._comboFireRaf = requestAnimationFrame(tick);
      };
      this._comboFireRaf = requestAnimationFrame(tick);
    }

    _updateLiveGlobalCombo(comboNum, elementType = 'light', isSkyfall = false) {
      if (!this.dom || !this.dom.fxLayer) return;
      let banner = document.getElementById('live-global-combo-banner');
      if (!banner) {
        banner = document.createElement('div');
        banner.id = 'live-global-combo-banner';
        banner.className = 'live-global-combo';
        this.dom.fxLayer.appendChild(banner);
      }
      if (this._globalComboHideTimer) {
        clearTimeout(this._globalComboHideTimer);
        this._globalComboHideTimer = null;
      }
      const tier = comboNum >= 10 ? 'tier-4'
        : comboNum >= 7 ? 'tier-3'
        : comboNum >= 5 ? 'tier-2'
        : comboNum >= 3 ? 'tier-1'
        : 'tier-0';
      const bonusPct = Math.max(0, (comboNum - 1) * 25);
      const exclaim = comboNum >= 5 ? '!!' : comboNum >= 2 ? '!' : '';
      banner.className = `live-global-combo is-visible is-tos-corner-fire ${tier} el-${elementType || 'light'}`;

      // Continuous per-combo typography & fire canvas scaling (small at 1C -> massive blaze at 12C+!)
      const cStep = Math.max(0, Math.min(13, comboNum - 1));
      const numScale = 1.0 + cStep * 0.115;       // 1C=1.00, 3C=1.23, 5C=1.46, 7C=1.69, 10C=2.03, 12C+=2.26..2.50
      const labelScale = 0.78 + cStep * 0.05;     // 1C=0.78, 5C=0.98, 7C=1.08, 10C=1.23, 12C+=1.33..1.43
      const fireScale = 0.44 + Math.min(1.16, cStep * 0.095); // 1C=0.44, 4C=0.72, 7C=1.01, 10C=1.30, 13C+=1.60
      banner.style.setProperty('--combo-num-scale', numScale.toFixed(3));
      banner.style.setProperty('--combo-label-scale', labelScale.toFixed(3));
      banner.style.setProperty('--combo-fire-scale', fireScale.toFixed(3));

      let fireCvs = document.getElementById('lgc-fire-canvas');
      if (!fireCvs) {
        fireCvs = document.createElement('canvas');
        fireCvs.id = 'lgc-fire-canvas';
        fireCvs.className = 'lgc-fire-canvas';
        fireCvs.setAttribute('aria-hidden', 'true');
        banner.appendChild(fireCvs);
      }
      let inner = banner.querySelector('.lgc-row');
      if (!inner) {
        inner = document.createElement('div');
        inner.className = 'lgc-row';
        banner.appendChild(inner);
      }
      inner.innerHTML = `
        <strong class="lgc-num">${comboNum}</strong>
        <div class="lgc-meta">
          <span class="lgc-bonus">${bonusPct > 0 ? `+${bonusPct}%` : ''}</span>
          <span class="lgc-label">Combo${exclaim}</span>
        </div>
      `;
      void banner.offsetWidth;
      banner.classList.add('is-punch');
      this._runComboFireCanvas(comboNum);

      this._globalComboHideTimer = setTimeout(() => {
        if (banner) banner.classList.remove('is-visible', 'is-punch');
        this._stopComboFireCanvas();
      }, 1750);
    }

    _onLiveComboFeedback(comboNum, clusterType, summary, isSkyfall = false) {
      // 0. Global Tower-of-Saviors style punchy live Combo Counter!
      this._updateLiveGlobalCombo(comboNum, clusterType, isSkyfall);

      // 1. Live-light Elemental Seal Orbs on enemies as soon as matching color is cleared!
      if (clusterType !== 'heart') {
        const sealOrbs = this.dom.enemiesArea.querySelectorAll(`.el-seal-orb[data-seal-el="${clusterType}"]`);
        sealOrbs.forEach((el) => el.classList.add('el-seal-lit'));
      }

      // 2. Tower-of-Saviors Style Rolling Card Attack Surge during combos!
      const comboMult = 1 + (comboNum - 1) * 0.25;
      const synFlags = (this.teamSynergy && this.teamSynergy.flags) || {};
      this.heroes.forEach((hero) => {
        const groups = summary.groupsByElement[hero.element] || [];
        const heartGroups = synFlags.heartAsLight && hero.element === 'light' ? (summary.groupsByElement.heart || []) : [];
        if (groups.length === 0 && heartGroups.length === 0) return;

        let orbFactor = 0;
        for (const g of groups) orbFactor += (1 + (g.count - 3) * 0.25) * (1 + g.enhancedCount * 0.15);
        for (const g of heartGroups) orbFactor += 0.5 * (1 + (g.count - 3) * 0.25);

        const estAtk = Math.round(hero.atk * orbFactor * comboMult * 3.0);
        const popEl = document.getElementById(`hero-pop-${hero.id}`);
        if (popEl) {
          popEl.textContent = estAtk.toLocaleString();
          popEl.classList.add('show', 'rolling-surge');
          setTimeout(() => popEl.classList.remove('rolling-surge'), 220);
        }
      });
    }

    startResonanceMinigame() {
      this.busy = true;
      this.board.inputEnabled = false;
      this.resonanceCharge = 0;
      this._updateResonanceUi();
      // 🥀 弱化符石規則：發動龍刻脈動／共鳴時，盤面上剩餘弱化珠亦計入弱化減攻！
      if (this.board && typeof this.board.consumeWeakenedOnResonance === 'function') {
        const resWeak = this.board.consumeWeakenedOnResonance();
        if (resWeak > 0) {
          this._resonanceWeakenedPenalty = (this._resonanceWeakenedPenalty || 0) + resWeak;
          this.log(`🥀 龍刻共鳴觸發盤面 ${resWeak} 粒弱化符石！本回合全隊攻擊力額外降低。`, 'danger');
        }
      }

      const activeSeal = (NS.STAR_SEALS || []).find((s) => s.id === this.selectedSealId) || { id: 'dawn_seal', name: '破曉星印', icon: '✦' };

      // Switch to dedicated 170 BPM Dragonic Craft Minigame BGM & remember current track to restore!
      const prevBgmTrack = NS.bgm ? NS.bgm.currentTrackKey : 'ch1_a';
      const prevBgmSemi = NS.bgm ? NS.bgm.transposeSemi : 0;
      const prevBgmVar = NS.bgm ? NS.bgm.stageVariant : -1;
      if (NS.bgm) {
        NS.bgm.setTrack('dragoncraft', 0, -1);
        if (NS.bgm.enabled) NS.bgm.unlockAndStart();
      }

      const DURATION_SEC = 10.0;
      const GEM_SHAPES = [
        { type: 'water', label: '水滴藍寶' },
        { type: 'fire',  label: '炎角紅寶' },
        { type: 'wood',  label: '六角翡翠' },
        { type: 'light', label: '八芒星鑽' },
        { type: 'dark',  label: '盾徽紫晶' },
        { type: 'heart', label: '粉紅心鑽' }
      ];

      let score = 0;
      let pairCombo = 0;
      let totalPairs = 0;
      let boardRound = 0;
      let boardMatchedPairs = 0;
      let firstPick = null;
      let inputLocked = false;
      let timeLeft = DURATION_SEC;

      if (this.dom.resonanceTitle) {
        this.dom.resonanceTitle.textContent = `✧ ${activeSeal.icon} ${activeSeal.name}・10 秒選出兩顆相同形狀寶石！ ✧`;
      }
      this.dom.resonanceScore.textContent = '0';
      if (this.dom.resonanceCombo) this.dom.resonanceCombo.textContent = '0 連配';
      this.dom.resonanceCountdown.textContent = `${DURATION_SEC.toFixed(1)}s`;
      if (this.dom.resonanceTimerFill) {
        this.dom.resonanceTimerFill.style.width = '100%';
        this.dom.resonanceTimerFill.classList.remove('is-urgent');
      }

      const syncMilestones = () => {
        if (!this.dom.resonanceMilestones) return;
        this.dom.resonanceMilestones.querySelectorAll('.dc-ms').forEach((el) => {
          const req = parseInt(el.dataset.req || '0', 10);
          el.classList.toggle('is-reached', score >= req);
        });
      };
      syncMilestones();

      const spawnArenaPop = (text) => {
        const pop = document.createElement('div');
        pop.className = 'dc-float-pop';
        pop.textContent = text;
        this.dom.resonanceArena.appendChild(pop);
        setTimeout(() => pop.remove(), 740);
      };

      const dealGemBoard = () => {
        boardRound++;
        boardMatchedPairs = 0;
        firstPick = null;
        inputLocked = false;
        this.dom.resonanceArena.innerHTML = '';

        // Create 6 guaranteed matching pairs (12 tiles) & Fisher-Yates shuffle!
        const deck = [...GEM_SHAPES, ...GEM_SHAPES];
        for (let i = deck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [deck[i], deck[j]] = [deck[j], deck[i]];
        }

        deck.forEach((gem, idx) => {
          const meta = NS.ELEMENTS[gem.type];
          const gemImgUrl = NS.getGemImageUrl
            ? NS.getGemImageUrl(gem.type, true)
            : `assets/elemental_gems/${gem.type}_enhanced.png?v=20261227_192`;

          const tile = document.createElement('button');
          tile.type = 'button';
          tile.className = `dc-gem-tile dc-el-${gem.type}`;
          tile.dataset.gemShape = gem.type;
          tile.innerHTML = `
            <span class="dc-gem-svg"><img class="dc-gem-img" src="${gemImgUrl}" alt="${meta ? meta.name : gem.label}" draggable="false" loading="lazy" decoding="async" /></span>
            <span class="dc-gem-shape-tag">${gem.label}</span>
          `;

          tile.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            if (inputLocked || tile.classList.contains('is-matched') || tile === firstPick) return;

            if (!firstPick) {
              firstPick = tile;
              tile.classList.add('is-picked');
              NS.sound.starClick();
              return;
            }

            const prev = firstPick;
            firstPick = null;

            if (prev.dataset.gemShape === tile.dataset.gemShape) {
              // MATCHING SHAPE PAIR!
              prev.classList.remove('is-picked');
              prev.classList.add('is-matched');
              tile.classList.add('is-matched');
              pairCombo++;
              totalPairs++;
              boardMatchedPairs++;
              const gained = 500 + (pairCombo - 1) * 150;
              score += gained;
              this.dom.resonanceScore.textContent = score.toLocaleString();
              if (this.dom.resonanceCombo) this.dom.resonanceCombo.textContent = `${pairCombo} 連配`;
              syncMilestones();
              NS.sound.combo(Math.min(12, pairCombo + 2), true);
              spawnArenaPop(`+${gained.toLocaleString()} 分！${pairCombo >= 2 ? ` ${pairCombo}連配` : ''}`);

              if (boardMatchedPairs >= 6) {
                score += 1500;
                this.dom.resonanceScore.textContent = score.toLocaleString();
                syncMilestones();
                NS.sound.puzzleBreak();
                spawnArenaPop('全盤清場 BONUS +1,500 分！');
                inputLocked = true;
                setTimeout(() => {
                  if (timeLeft > 0.15) dealGemBoard();
                }, 260);
              }
            } else {
              // MISMATCHED SHAPE!
              pairCombo = 0;
              if (this.dom.resonanceCombo) this.dom.resonanceCombo.textContent = '0 連配';
              prev.classList.remove('is-picked');
              prev.classList.add('is-wrong');
              tile.classList.add('is-wrong');
              NS.sound.shieldBlock();
              inputLocked = true;
              setTimeout(() => {
                prev.classList.remove('is-wrong');
                tile.classList.remove('is-wrong');
                inputLocked = false;
              }, 210);
            }
          });

          this.dom.resonanceArena.appendChild(tile);
        });
      };

      dealGemBoard();
      this.dom.resonanceModal.classList.remove('hidden');
      NS.sound.crystalStart();

      const runId = this.stageRunId;
      const startTs = performance.now();
      this.resonanceTimerId = setInterval(async () => {
        if (runId !== this.stageRunId) {
          clearInterval(this.resonanceTimerId);
          this.resonanceTimerId = null;
          if (NS.bgm) NS.bgm.setTrack(prevBgmTrack, prevBgmSemi, prevBgmVar);
          return;
        }
        const elapsed = (performance.now() - startTs) / 1000;
        timeLeft = Math.max(0, DURATION_SEC - elapsed);
        this.dom.resonanceCountdown.textContent = `${timeLeft.toFixed(1)}s`;
        if (this.dom.resonanceTimerFill) {
          const pct = Math.max(0, Math.min(100, (timeLeft / DURATION_SEC) * 100));
          this.dom.resonanceTimerFill.style.width = `${pct}%`;
          this.dom.resonanceTimerFill.classList.toggle('is-urgent', timeLeft <= 3.0);
        }

        if (timeLeft <= 0) {
          clearInterval(this.resonanceTimerId);
          this.resonanceTimerId = null;
          this.dom.resonanceModal.classList.add('hidden');
          if (NS.bgm) NS.bgm.setTrack(prevBgmTrack, prevBgmSemi, prevBgmVar);
          NS.sound.evolveBurst();

          // Convert Dragonic Score into Tiered Bonus ATK (+30% to +120%!)
          const bonusPct = Math.min(120, Math.round(30 + score / 85));
          const tierTag = score >= 7000 ? '👑 滿階共鳴' : score >= 4500 ? '★★ 二階共鳴' : score >= 2000 ? '★ 一階共鳴' : '基礎共鳴';
          this.buffs.resonanceAtkBoost = 1 + bonusPct / 100;

          if (activeSeal.id === 'aegis_seal') {
            for (const e of this.enemies) {
              if (e.alive) e.cd += 2;
            }
            const healAmt = Math.round(this.maxHp * 0.65);
            this.hp = Math.min(this.maxHp, this.hp + healAmt);
            this._updateHpBar();
            this._renderEnemies();
            await this.board.transformOrbs(
              (orb, r) => r === 0 || this.board.hasAnyObstacle(orb),
              (orb) => { orb.type = 'heart'; orb.enhanced = true; this.board.clearOrbObstacles(orb); }
            );
            this.log(`🛡 【聖盾冰印・${tierTag}】龍刻得分 ${score.toLocaleString()}（配對 ${totalPairs} 組）！敵全體 CD +2、回血 ${healAmt.toLocaleString()}、全隊增傷 +${bonusPct}%！`, 'gold');
          } else if (activeSeal.id === 'dragon_seal') {
            this.buffs.ignoreAllShields = true;
            this.buffs.ignoreDef = true;
            await this.board.transformOrbs(
              (_, __, c) => c === 0 || c === NS.BOARD_COLS - 1,
              (orb, _, c) => { orb.type = c === 0 ? 'fire' : 'dark'; orb.enhanced = true; this.board.clearOrbObstacles(orb); }
            );
            this.log(`🔥 【熾炎龍印・${tierTag}】龍刻得分 ${score.toLocaleString()}（配對 ${totalPairs} 組）！本回合無視一切護盾、全隊增傷 +${bonusPct}% 並轉左右火暗強化珠！`, 'gold');
          } else {
            await this.board.transformOrbs(
              (_, r) => r === NS.BOARD_ROWS - 1,
              (orb) => { orb.type = 'light'; orb.enhanced = true; this.board.clearOrbObstacles(orb); }
            );
            this.log(`✦ 【破曉星印・${tierTag}】龍刻得分 ${score.toLocaleString()}（配對 ${totalPairs} 組）！全隊增傷 +${bonusPct}%，底排化為光強化符石！`, 'gold');
          }
          this._renderBuffs();
          this.busy = false;
          this.board.inputEnabled = true;
        }
      }, 60);
    }

    /* =======================================================
       Combat Resolution (Supports Combo & Enhanced Shields!)
       ======================================================= */
    _syncMoveTimeUi() {
      const riftAggT = this._getActiveRiftAgg ? this._getActiveRiftAgg() : { moveTimeMod: 0 };
      const effective = Math.max(
        4.0,
        (this.baseTeamMoveTime || 10.0) - (this.buffs.timePenalty || 0) + (this.buffs.timeBonus || 0) + (riftAggT.moveTimeMod || 0)
      );
      this.board.moveTimeMax = effective;
      const suffix =
        this.buffs.timeBonus > 0
          ? ` (+${this.buffs.timeBonus.toFixed(0)}s!)`
          : this.buffs.timePenalty > 0
            ? ' (減時!)'
            : '';
      this.dom.moveTimeBadge.textContent = `${effective.toFixed(1)} 秒${suffix}`;
      this.dom.moveTimeBadge.classList.toggle('debuff-red', this.buffs.timePenalty > 0 && this.buffs.timeBonus <= 0);
      this.dom.moveTimeBadge.classList.toggle('buff-boost', this.buffs.timeBonus > 0);
    }

    _handleBurnDamage() {
      // 🔥 灼熱燃燒珠：滑過扣除 10% Max HP（逼你繞路！）
      const dmg = Math.round(this.maxHp * 0.10);
      this.hp = Math.max(1, this.hp - dmg);
      this._updateHpBar();
      NS.sound.burnHurt();
      this.dom.stageFrame.classList.add('shake-hit');
      setTimeout(() => this.dom.stageFrame.classList.remove('shake-hit'), 260);
      this._spawnFloatingText(this.dom.boardEl, `🔥 灼熱燃燒 -10% HP (-${dmg.toLocaleString()})`, 'burn');
      this.log(`🔥 滑過灼熱燃燒珠！扣除 10% HP（-${dmg.toLocaleString()}）！`, 'danger');
    }

    _handleWeatheredDamage() {
      this._handleFrostWeatheredExplode(1);
    }

    _handleFrostWeatheredExplode(count = 1) {
      // ❄ 霜凍風化珠：2 回合內未首消 → 寒冰風化引爆炸傷全隊！
      const safeCount = Math.max(1, count || 1);
      const pctLoss = Math.min(0.55, 0.22 * safeCount);
      const dmg = Math.round(this.maxHp * pctLoss);
      this.hp = Math.max(1, this.hp - dmg);
      this._updateHpBar();
      this.dom.stageFrame.classList.add('shake-hit');
      setTimeout(() => this.dom.stageFrame.classList.remove('shake-hit'), 360);
      this._spawnFloatingText(this.dom.boardEl, `❄ 霜凍風化引爆！全隊 -${dmg.toLocaleString()} HP`, 'freeze');
      this.log(`❄ 未於 2 回合內首消 ${safeCount} 顆霜凍風化珠！寒冰引爆炸傷全隊 ${dmg.toLocaleString()} HP！`, 'danger');
    }

    _handleShockPenalty() {
      // ⚡ 靜電封鎖珠：觸碰立刻強制結束轉珠！
      this.dom.stageFrame.classList.add('shake-hit');
      setTimeout(() => this.dom.stageFrame.classList.remove('shake-hit'), 280);
      this._spawnFloatingText(this.dom.boardEl, '⚡ 靜電封鎖！強制結束轉珠！', 'shock');
      this.log('⚡ 觸碰靜電封鎖珠！高壓麻痺立刻強制結束本回合轉珠！', 'danger');
    }

    _handleMiasmaCleared(count = 1) {
      // ☠ 腐蝕瘴氣珠：消除反噬扣血（每顆 6% Max HP，上限 42%）
      const safeCount = Math.max(1, count || 1);
      const pctLoss = Math.min(0.42, 0.06 * safeCount);
      const dmg = Math.round(this.maxHp * pctLoss);
      this.hp = Math.max(1, this.hp - dmg);
      this._updateHpBar();
      NS.sound.burnHurt();
      this.dom.stageFrame.classList.add('shake-hit');
      setTimeout(() => this.dom.stageFrame.classList.remove('shake-hit'), 280);
      this._spawnFloatingText(this.dom.boardEl, `☠ 腐蝕瘴氣反噬 -${dmg.toLocaleString()} HP`, 'miasma');
      this.log(`☠ 消除 ${safeCount} 顆腐蝕瘴氣珠遭受毒霧反噬 -${dmg.toLocaleString()} HP！（建議繞開或用淨化技轉化）`, 'danger');
    }

    _spawnRouteBonusBanner(title, sub, isGodTier = false) {
      if (!this.dom.boardEl) return;
      const el = document.createElement('div');
      el.className = `route-bonus-banner ${isGodTier ? 'is-god-route' : ''}`;
      el.innerHTML = `<div class="rb-title">${title}</div><div class="rb-sub">${sub}</div>`;
      this.dom.boardEl.appendChild(el);
      setTimeout(() => el.remove(), 1550);
    }

    _handleFrozenBlocked() {
      this._spawnFloatingText(this.dom.boardEl, '❄ 凍結符石無法移動！', 'freeze');
    }

    _handlePetrifiedBlocked() {
      this._spawnFloatingText(this.dom.boardEl, '🪨 石化符石無法移動！（首消四側相鄰解 1 重）', 'muted');
    }

    _handleBurnTileDamage() {
      const dmg = Math.round(this.maxHp * 0.08);
      this.hp = Math.max(1, this.hp - dmg);
      this._updateHpBar();
      NS.sound.burnHurt();
      this.dom.stageFrame.classList.add('shake-hit');
      setTimeout(() => this.dom.stageFrame.classList.remove('shake-hit'), 220);
      this._spawnFloatingText(this.dom.boardEl, `🔥 燃燒地形 -8% HP (-${dmg.toLocaleString()})`, 'burn');
      this.log(`🔥 觸碰燃燒地形！扣除 8% HP（-${dmg.toLocaleString()}）！`, 'danger');
    }

    _handleWeatheredTouch() {
      const dmg = Math.round(this.maxHp * 0.15);
      this.hp = Math.max(1, this.hp - dmg);
      this._updateHpBar();
      this.dom.stageFrame.classList.add('shake-hit');
      setTimeout(() => this.dom.stageFrame.classList.remove('shake-hit'), 280);
      this._spawnFloatingText(this.dom.boardEl, `🌪 風化符石停轉！-${dmg.toLocaleString()} HP`, 'freeze');
      this.log(`🌪 觸碰風化符石！立刻強制停止轉珠並承受 ${dmg.toLocaleString()} 傷害！`, 'danger');
    }

    _handleStickyStop() {
      this.dom.stageFrame.classList.add('shake-hit');
      setTimeout(() => this.dom.stageFrame.classList.remove('shake-hit'), 200);
      this._spawnFloatingText(this.dom.boardEl, '🟣 黏腐地形！強制停止移動！', 'muted');
      this.log('🟣 觸碰黏腐地形！符石遭到黏滯，立刻停止移動！', 'danger');
    }

    _handleShiftTransform(r, c, el) {
      const elName = (NS.ELEMENTS[el] && NS.ELEMENTS[el].name) || el;
      if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
      this.log(`🌀 符石經過幻界空間，已轉化為【${elName}屬性符石】！`, 'muted');
    }

    _handleBombDetonate(count = 1) {
      const safeCnt = Math.max(1, count || 1);
      const pctLoss = Math.min(0.60, 0.15 * safeCnt);
      const dmg = Math.round(this.maxHp * pctLoss);
      this.hp = Math.max(1, this.hp - dmg);
      this._updateHpBar();
      NS.sound.burnHurt();
      this.dom.stageFrame.classList.add('shake-hit');
      setTimeout(() => this.dom.stageFrame.classList.remove('shake-hit'), 360);
      this._spawnFloatingText(this.dom.boardEl, `💣 引爆符石爆炸！-${dmg.toLocaleString()} HP`, 'burn');
      this.log(`💣 敵方尚存且未消除 ${safeCnt} 顆引爆符石！爆炸造成 ${dmg.toLocaleString()} 傷害！`, 'danger');
    }

    _handleHellfireDeath() {
      this.busy = true;
      this.battleState = 'defeat';
      if (this.dom.stageFrame) {
        const flash = document.createElement('div');
        flash.className = 'tos-hellfire-flash';
        this.dom.stageFrame.appendChild(flash);
        setTimeout(() => flash.remove(), 520);
        this.dom.stageFrame.classList.add('shake-hit');
        setTimeout(() => this.dom.stageFrame.classList.remove('shake-hit'), 420);
      }
      this.hp = 0;
      this._updateHpBar();
      this._spawnFloatingText(this.dom.boardEl, '☠ 觸碰煉獄之火・即時陣亡!!', 'burn');
      this.log('☠ 【煉獄之火】誤觸致命魔焰，召喚師即時陣亡！', 'danger');
      setTimeout(() => {
        if (NS.sound && typeof NS.sound.defeat === 'function') NS.sound.defeat();
        this._showResultModal(false);
      }, 480);
    }

    async _applyEnemyDisruption(enemy, skillObj, isPreemptive = false) {
      if (!skillObj || !skillObj.effects) return;
      const prefix = isPreemptive ? '【先制】' : '';
      this._showEnemySkillCallout(`${prefix}${enemy.name} 發動《${skillObj.name}》！`, enemy.element);
      const summaryParts = [];

      for (const eff of skillObj.effects) {
        if (eff.kind === 'time_penalty') {
          this.buffs.timePenalty = Math.max(this.buffs.timePenalty, eff.amount || 2);
          this._syncMoveTimeUi();
          summaryParts.push(`轉珠時間 -${eff.amount || 2} 秒`);
        } else if (eff.kind === 'sticky') {
          const cnt = eff.count || 2;
          for (let i = 0; i < cnt; i++) {
            this.board.setCellTerrain(Math.floor(Math.random() * 5), Math.floor(Math.random() * 6), { sticky: true });
          }
          summaryParts.push(`🟣黏腐地形 ${cnt} 格`);
        } else if (eff.kind === 'burnTile') {
          const cnt = eff.count || 2;
          for (let i = 0; i < cnt; i++) {
            this.board.setCellTerrain(Math.floor(Math.random() * 5), Math.floor(Math.random() * 6), { burnTile: true });
          }
          summaryParts.push(`🔥燃燒地形 ${cnt} 格`);
        } else if (eff.kind === 'fog') {
          const fogCells = [];
          for (let i = 0; i < (eff.count || 6); i++) {
            fogCells.push([Math.floor(Math.random() * 5), Math.floor(Math.random() * 6)]);
          }
          this.board.applyFogArea(fogCells);
          summaryParts.push(`🌫迷霧 ${fogCells.length} 格`);
        } else if (eff.kind === 'hellfire') {
          this.board.setCellTerrain(0, 0, { hellfire: true });
          summaryParts.push('☠煉獄之火(即死) 1 格');
        } else if (eff.kind === 'orderPath') {
          this.board.setOrderPath({ r: 4, c: 0 }, { r: 0, c: 5 });
          summaryParts.push('🌀起結有序（綠起→紅結）');
        } else if (eff.kind === 'shift') {
          const el = eff.element || enemy.element || 'water';
          this.board.setShiftZone([[1, 2], [2, 2], [2, 3]], el);
          summaryParts.push(`🌀幻界空間（轉${(NS.ELEMENTS[el] && NS.ELEMENTS[el].name) || el}）`);
        } else {
          const applied = this.board.applyRandomObstacles(eff.kind, eff.count || 2);
          if (applied > 0) {
            const labels = {
              lock: `⛓鎖定 ${applied} 顆`,
              burn: `🔥燃燒珠 ${applied} 顆`,
              freeze: `❄凍結(3回) ${applied} 顆`,
              weather: `🌪風化(觸碰停轉) ${applied} 顆`,
              shock: `⚡電擊(未消無傷) ${applied} 顆`,
              miasma: `☠腐蝕瘴氣 ${applied} 顆`,
              obscure: `❓隱藏符石 ${applied} 顆`,
              blood: `🩸化血符石 ${applied} 顆`,
              bomb: `💣引爆符石 ${applied} 顆`,
              petrify: `🪨石化(二重) ${applied} 顆`,
              weaken: `🥀弱化符石 ${applied} 顆`,
              vine: `🌿枯藤(禁補) ${applied} 顆`,
              bubble: `🫧泡沫之護 ${applied} 顆`
            };
            summaryParts.push(labels[eff.kind] || `${applied} 顆障礙`);
          }
        }
      }

      this._renderBuffs();
      if (summaryParts.length > 0) {
        this.log(`⚠ ${prefix}${enemy.name} 施放【${skillObj.name}】：${summaryParts.join('、')}！`, 'danger');
      }
    }

    _showEnemySkillCallout(text, element) {
      const el = document.createElement('div');
      el.className = `enemy-skill-callout callout-${element}`;
      el.textContent = text;
      this.dom.fxLayer.appendChild(el);
      setTimeout(() => el.remove(), 1350);
    }

    async _handleBoardResolved(summary) {
      let phase2TriggeredDuringHits = false;
      let bossPhase2EndedTurn = false;
      const runId = this.stageRunId;
      this.busy = true;
      this.battleState = 'resolving';
      const { totalCombo: rawTotalCombo, groupsByElement, aoeElements } = summary;
      const relicAgg = this._getTowerRelicAgg();
      const statusComboAdd = (this.partyStatuses && this.partyStatuses.combo_add && this.partyStatuses.combo_add.turns > 0)
        ? (this.partyStatuses.combo_add.value || 2)
        : 0;
      const craftAggCombo = (this.armedCraftAgg && this.armedCraftAgg.comboBonus) || 0;
      const riftAggB = this._getActiveRiftAgg ? this._getActiveRiftAgg() : { comboBonus: 0, atkMult: 1 };
      const extraCombo = (relicAgg.baseComboBonus || 0) + statusComboAdd + craftAggCombo + (this.buffs.bonusCombo || 0) + (riftAggB.comboBonus || 0);
      const totalCombo = rawTotalCombo > 0 ? rawTotalCombo + extraCombo : 0;
      if (rawTotalCombo > 0 && extraCombo > 0) {
        this.maxComboRecord = Math.max(this.maxComboRecord, totalCombo);
        this.dom.statMaxCombo.textContent = `${this.maxComboRecord} Combo`;
        this.log(`✦ 【加康狀態加持】基礎連擊 +${extraCombo} → 總計 ${totalCombo} Combo！`, 'gold');
      }

      // 盤面環境珠結算：☠ 腐蝕瘴氣 / ❄ 風化解除 / 🪨 石化破除 / 🥀 弱化降攻 / ⚡ 電擊未消 / 🌀 起結有序
      if (summary.clearedMiasma > 0) {
        this._handleMiasmaCleared(summary.clearedMiasma);
      }
      if (summary.defusedFrostWeathered > 0) {
        this._spawnFloatingText(this.dom.boardEl, `❄ 首消解除 ${summary.defusedFrostWeathered} 顆風化！`, 'heal');
        this.log(`❄ 精準首消解除 ${summary.defusedFrostWeathered} 顆風化符石，化解全隊爆破危機！`, 'heal');
      }
      if (summary.petrifiedBrokenCount > 0) {
        this._spawnFloatingText(this.dom.boardEl, `🪨 解除 ${summary.petrifiedBrokenCount} 重石化！`, 'gold');
        this.log(`🪨 四側首批消除解除共 ${summary.petrifiedBrokenCount} 重石化封印！`, 'gold');
      }

      const orderFailed = summary.orderPathOk === false;
      const shockUnclear = (summary.remainingShockCount || 0) > 0;
      const bloodUnclear = (summary.remainingBloodCount || 0) > 0;
      const vineBlockedHeal = (summary.remainingVineCount || 0) > 0;
      const bubbleProtected = !!(summary.startedWithBubble && (summary.remainingBubbleCount || 0) === 0);
      this._vineBlockedHealThisTurn = vineBlockedHeal;
      if (bubbleProtected) {
        this.buffs.bubbleEvade = true;
        if (this.board && this.board.hazardVfx) {
          this.board.hazardVfx.burstAtCell(2, 2, 'bubble');
          this.board.hazardVfx.burstAtCell(2, 3, 'bubble');
        }
        if (NS.sound && typeof NS.sound.heal === 'function') NS.sound.heal();
        this._spawnFloatingText(this.dom.boardEl, '🫧 泡沫之護！本回合完全迴避敵方攻擊', 'heal');
        this.log('🫧 成功消除所有泡沫符石！觸發【泡沫之護】，本回合完全迴避敵方所有攻擊！', 'gold');
      } else {
        this.buffs.bubbleEvade = false;
      }
      if (vineBlockedHeal && !orderFailed) {
        this._spawnFloatingText(this.dom.boardEl, `🌿 枯藤未消(${summary.remainingVineCount})！本回合無法回復`, 'muted');
        this.log(`🌿 盤面尚有 ${summary.remainingVineCount} 顆被枯藤纏繞的符石未消除，本回合無法進行回復！`, 'danger');
      }
      const totalWeakened = (summary.clearedWeakenedCount || 0) + (this._resonanceWeakenedPenalty || 0);
      this._resonanceWeakenedPenalty = 0;
      const weakenAtkMult = totalWeakened > 0 ? Math.max(0.15, 1 - totalWeakened * 0.10) : 1.0;

      if (orderFailed) {
        this._spawnFloatingText(this.dom.boardEl, '⚠ 未依序起結！無法攻擊與回復', 'burn');
        this.log('⚠ 【起結有序未達成】須自綠漩渦起手並於紅漩渦結束，本回合攻擊與回復皆無效！', 'danger');
      }
      if (shockUnclear && !orderFailed) {
        this._spawnFloatingText(this.dom.boardEl, '⚡ 電擊未消除！攻擊傷害歸 0', 'shock');
        this.log(`⚡ 盤面尚有 ${summary.remainingShockCount} 顆未消除電擊符石，本回合無法對敵人造成攻擊傷害！`, 'danger');
      }
      if (totalWeakened > 0 && !orderFailed && !shockUnclear) {
        const dropPct = Math.round((1 - weakenAtkMult) * 100);
        this._spawnFloatingText(this.dom.boardEl, `🥀 弱化符石×${totalWeakened}｜全隊攻 -${dropPct}%`, 'muted');
        this.log(`🥀 本回合共計消除/觸發 ${totalWeakened} 粒弱化符石，全隊攻擊力降低 ${dropPct}%（倍率 ×${weakenAtkMult.toFixed(2)}）！`, 'danger');
      }
      if (bloodUnclear && !orderFailed && !shockUnclear) {
        this.log(`🩸 盤面尚有 ${summary.remainingBloodCount} 顆未消除化血符石！本回合我方傷害將轉為回復敵方生命！`, 'danger');
      }

      // 極限路徑連擊（Route Bonus）：1.5 秒內完成 6+ Combo 或「零回頭精準排珠」給予額外暴擊倍率！
      const rm = summary.routeMetrics || { durationSec: 0, swaps: 0, backtracks: 0, zeroBacktrack: false };
      const hitSpeedRoute = totalCombo >= 6 && rm.durationSec > 0 && rm.durationSec <= 1.5;
      const hitZeroBacktrack = totalCombo >= 4 && rm.swaps >= 4 && rm.backtracks === 0;
      let routeCritMult = 1.0;
      if (hitSpeedRoute && hitZeroBacktrack) {
        routeCritMult = 1.65;
        NS.sound.amelioration();
        this._spawnRouteBonusBanner('👑 極限神手路徑・雙重爆擊 ×1.65！', `${rm.durationSec.toFixed(2)}s 達成 ${totalCombo}C ＋ 零回頭精準排珠`, true);
        this.log(`👑 【極限路徑連擊】${rm.durationSec.toFixed(2)} 秒達成 ${totalCombo} Combo 並完成零回頭精準排珠（${rm.swaps} 步 0 折返）→ 全隊暴擊倍率 ×1.65！`, 'gold');
      } else if (hitSpeedRoute) {
        routeCritMult = 1.35;
        NS.sound.amelioration();
        this._spawnRouteBonusBanner('⚡ 閃電極速路徑・爆擊 ×1.35！', `${rm.durationSec.toFixed(2)} 秒達成 ${totalCombo} Combo`, false);
        this.log(`⚡ 【極限路徑連擊】起手後 ${rm.durationSec.toFixed(2)} 秒極速達成 ${totalCombo} Combo → 全隊暴擊倍率 ×1.35！`, 'gold');
      } else if (hitZeroBacktrack) {
        routeCritMult = 1.25;
        NS.sound.amelioration();
        this._spawnRouteBonusBanner('🎯 零回頭精準排珠・爆擊 ×1.25！', `${rm.swaps} 步零折返精準路徑`, false);
        this.log(`🎯 【極限路徑連擊】全程 ${rm.swaps} 步零回頭精準排珠（0 次折返）→ 全隊暴擊倍率 ×1.25！`, 'gold');
      }

      const totalClearedOrbs = Object.values(groupsByElement)
        .flat()
        .reduce((acc, g) => acc + g.count, 0);
      this.resonanceCharge = Math.min(100, this.resonanceCharge + totalCombo * 5 + totalClearedOrbs * 1.4);
      this._updateResonanceUi();

      if (totalCombo === 0) {
        this.log('未達成任何三消連擊。', 'muted');
      } else {
        const comboMult = 1 + (totalCombo - 1) * 0.25;
        // Dynamic Dual Leader Attack Multipliers (incl. raceBoost + Dual Leader Synergy!)
        const dualFx = this.dualLeaderFx || this._getActiveLeaderEffects();
        const calcLeaderAtkMult = (heroEl, heroRace = '') => {
          let mult = (dualFx.dualAtkMult || 1.0) * (riftAggB.atkMult || 1.0);
          if (this.activeDailyTrial && this.activeDailyTrial.el === heroEl) {
            mult *= 1.35;
          }
          const cleanRace = String(heroRace || '').replace(/類|族/g, '');
          [this.heroes[0]?.leaderRule, this.heroes[5]?.leaderRule].forEach((r) => {
            if (!r) return;
            if (r.teamAtk) mult *= r.teamAtk;
            if (r.comboMin && totalCombo >= r.comboMin && r.comboAtk) mult *= r.comboAtk;
            if (r.elBoost && r.elBoost === heroEl && r.elMult) mult *= r.elMult;
            if (r.raceBoost && cleanRace && String(r.raceBoost).replace(/類|族/g, '') === cleanRace && r.raceMult) mult *= r.raceMult;
          });
          return mult;
        };

        // 1. Heart Healing (+ Chapter Env RCV Bonus + Fairy Overheal Archetype!)
        const envRule = (!this.specialStageId && !this.towerRun && NS.getChapterEnvRule && this.currentChapter)
          ? NS.getChapterEnvRule(this.currentChapter.id)
          : null;
        const archFlags = (this.partyArchetypes && this.partyArchetypes.flags) || {};
        const heartGroups = (orderFailed || vineBlockedHeal) ? [] : groupsByElement.heart;
        if (heartGroups.length > 0) {
          if (relicAgg.heartShield > 0) {
            this.buffs.damageReduction = Math.min(0.65, Math.max(this.buffs.damageReduction || 0, relicAgg.heartShield));
          }
          let heartFactor = 0;
          for (const g of heartGroups) {
            const base = 1 + (g.count - 3) * 0.25;
            const enh = 1 + g.enhancedCount * 0.15;
            heartFactor += base * enh;
          }
          const envRcv = (envRule && envRule.rcvMult) || 1.0;
          const healAmt = Math.round(this.totalRcv * heartFactor * comboMult * (this.buffs.formationRcvBoost || 1.0) * envRcv);
          const beforeHp = this.hp;
          const overflow = Math.max(0, beforeHp + healAmt - this.maxHp);
          this.hp = Math.min(this.maxHp, beforeHp + healAmt);
          this._updateHpBar();
          NS.sound.heal();
          this._spawnFloatingText(this.dom.partyRow, `+${healAmt.toLocaleString()} HP`, 'heal');
          this.log(`💖 消除心符石（${totalCombo} Combo），回復 ${healAmt.toLocaleString()} 生命力！`, 'heal');

          // Archetype 4: Fairy Overheal Aegis + Radiant Counter Wave!
          if (archFlags.fairyOverheal && overflow > 0) {
            const shieldAdd = Math.min(0.35, 0.15 + (overflow / Math.max(1, this.maxHp)) * 0.65);
            this.fairyShieldPct = Math.max(this.fairyShieldPct || 0, shieldAdd);
            this.buffs.damageReduction = Math.min(0.65, Math.max(this.buffs.damageReduction || 0, this.fairyShieldPct));
            const counterDmg = Math.max(2500, Math.round(overflow * 1.85));
            this._spawnFloatingText(this.dom.partyRow, `精靈溢補・聖靈護盾 -${Math.round(this.fairyShieldPct * 100)}%!`, 'heal');
            this.log(`🌿 【精靈溢補反擊流】溢補 ${overflow.toLocaleString()} 轉為 ${Math.round(this.fairyShieldPct * 100)}% 聖靈護盾，並降下 ${counterDmg.toLocaleString()} 聖靈反擊光波！`, 'gold');
            await this._dealSkillDirectDamage('wood', counterDmg, true);
          }
          await sleep(320);
        }

        // Archetype 5: Demon Blood Pact (sacrifice 12% current HP for 60% Def Pierce & 6C+ 1.85x burst!)
        let demonPactBurst = 1.0;
        let demonDefPierce = 0;
        if (archFlags.demonBloodPact && this.hp > 1) {
          const bloodCost = Math.max(1, Math.min(this.hp - 1, Math.round(this.hp * 0.12)));
          this.hp -= bloodCost;
          this._updateHpBar();
          demonDefPierce = 0.60;
          if (totalCombo >= 6) demonPactBurst = 1.85;
          this._spawnFloatingText(this.dom.partyRow, `魔族血誓 -${bloodCost.toLocaleString()} HP`, 'burn');
          this.log(`🔥 【魔族獻祭極限流】獻祭 ${bloodCost.toLocaleString()} 生命：無視 60% 防禦${demonPactBurst > 1 ? '＋6C 血誓 1.85× 爆傷！' : '！'}`, 'gold');
        }

        // Archetype 2: Dragon Vengeance Low-HP Scaling!
        const dragonVengeanceMult = (archFlags.dragonVengeance && NS.getDragonVengeanceMult)
          ? NS.getDragonVengeanceMult(this.hp, this.maxHp)
          : 1.0;

        // Archetype 1: Mono-Element Cascade (if matched >=5 orbs of mono element, spawn 2 enhanced orbs!)
        if (archFlags.monoElement) {
          const mGroups = groupsByElement[archFlags.monoElement] || [];
          if (mGroups.some((g) => g.count >= 5) && this.board && typeof this.board.spawnEnhancedOrbs === 'function') {
            this.board.spawnEnhancedOrbs(archFlags.monoElement, 2);
            this.log(`✦ 【純色天降流】首消 5+ 連擊觸發天降共鳴：額外生成 2 顆強化符石！`, 'gold');
          }
        }

        // 1.5 Aggregate Runestone Formation Multipliers (十字 / 橫六 / 四連 / L型 / T型 / 2x2)
        let formationAtkMult = 1.0;
        const triggeredFmLabels = [];
        for (const fm of summary.formations || []) {
          const def = NS.FORMATION_DEFS && NS.FORMATION_DEFS[fm.id];
          if (!def) continue;
          if (fm.id === 'cross') {
            formationAtkMult *= 1.45 * (relicAgg.crossRowMult || 1.0);
          } else if (fm.id === 'row6') {
            formationAtkMult *= 1.3 * (relicAgg.crossRowMult || 1.0);
            this.buffs.ignoreDef = true;
            if (fm.element !== 'heart') aoeElements.add(fm.element);
          } else if (fm.id === 'line4') {
            formationAtkMult *= 1.15;
          }
          triggeredFmLabels.push(`${def.symbol}${def.name}(${def.short})`);
        }
        if (triggeredFmLabels.length > 0) {
          this.log(`✨ 【轉珠陣型啟動】${triggeredFmLabels.join(' ＋ ')}！`, 'gold');
        }

        // 2. Hero Attacks (with Team Synergy + Column Amelioration + Heart-as-Light!)
        const synFlags = (this.teamSynergy && this.teamSynergy.flags) || {};
        const distinctMatchedCount = summary.matchedElements ? summary.matchedElements.size : 1;
        const rainbowMult = synFlags.rainbowBonusPerEl && distinctMatchedCount > 1
          ? 1 + (distinctMatchedCount - 1) * synFlags.rainbowBonusPerEl
          : 1.0;

        // Amelioration bonus heal (+6% maxHP per ameliorated column!)
        if (!orderFailed && !vineBlockedHeal && summary.amelioratedCols && summary.amelioratedCols.size > 0) {
          const amelHeal = Math.round(this.maxHp * 0.06 * summary.amelioratedCols.size);
          this.hp = Math.min(this.maxHp, this.hp + amelHeal);
          this._updateHpBar();
        }

        const attackingHeroes = [];
        this.heroes.forEach((hero, slotIdx) => {
          if (hero.fatigueTurns > 0) {
            const cardEl = this.dom.partyRow.querySelector(`[data-slot-idx="${slotIdx}"]`) ||
              this.dom.partyRow.querySelector(`[data-hero-id="${hero.id}"]`);
            this._spawnFloatingText(cardEl || this.dom.partyRow, '疲憊中', 'muted');
            return;
          }
          const heroRuneHit = Boolean(summary.clearedHeroRunes && summary.clearedHeroRunes.has(hero.id));
          const groups = (groupsByElement[hero.element] || []).slice();
          const heartCarry = synFlags.heartAsLight && hero.element === 'light' ? (groupsByElement.heart || []) : [];
          // Tower Relic Element-Synergy Carry Rules!
          if (relicAgg.waterFireMutual) {
            if (hero.element === 'water') groups.push(...(groupsByElement.fire || []));
            else if (hero.element === 'fire') groups.push(...(groupsByElement.water || []));
          }
          if (relicAgg.woodAsLightWater && (hero.element === 'light' || hero.element === 'water')) {
            groups.push(...(groupsByElement.wood || []));
          }
          const darkOmniCarry = (relicAgg.darkAsAll > 0 && hero.element !== 'dark') ? (groupsByElement.dark || []) : [];
          if (groups.length === 0 && heartCarry.length === 0 && darkOmniCarry.length === 0 && !heroRuneHit) return;

          let orbFactor = 0;
          let hasEnhanced = false;
          let hasSize5 = false;
          for (const g of groups) {
            if (g.enhancedCount > 0) hasEnhanced = true;
            if (g.count >= 5) hasSize5 = true;
            const base = 1 + (g.count - 3) * 0.25;
            const enh = 1 + g.enhancedCount * 0.15;
            orbFactor += base * enh;
          }
          for (const g of heartCarry) {
            if (g.enhancedCount > 0) hasEnhanced = true;
            orbFactor += 0.5 * (1 + (g.count - 3) * 0.25) * (1 + g.enhancedCount * 0.15);
          }
          for (const g of darkOmniCarry) {
            if (g.enhancedCount > 0) hasEnhanced = true;
            orbFactor += relicAgg.darkAsAll * (1 + (g.count - 3) * 0.25) * (1 + g.enhancedCount * 0.15);
          }
          if (heroRuneHit && orbFactor <= 0) {
            orbFactor = 1.0;
          }

          const amelMult = summary.amelioratedCols && summary.amelioratedCols.has(slotIdx) ? 1.3 : 1.0;
          const monoMult = synFlags.monoElement && hero.element === synFlags.monoElement ? (synFlags.monoAtkMult || 1.0) : 1.0;
          const archMonoMult = archFlags.monoElement && hero.element === archFlags.monoElement ? 1.25 : 1.0;
          const envElMult = (envRule && Array.isArray(envRule.atkBonusEl) && envRule.atkBonusEl.includes(hero.element))
            ? (envRule.atkBonusMult || 1.0) : 1.0;
          const envRaceMult = (envRule && envRule.raceBonus && String(hero.race || '').includes(envRule.raceBonus))
            ? (envRule.raceBonusMult || 1.0) : 1.0;
          const envComboMult = (envRule && envRule.comboThreshold && totalCombo >= envRule.comboThreshold)
            ? (envRule.comboBonusMult || 1.0) : 1.0;

          // Tower Relic Damage Modifiers
          const relicElMult = (relicAgg.elBonus && relicAgg.elBonus[hero.element]) || 1.0;
          const relicSize5Mult = hasSize5 ? (relicAgg.size5Mult || 1.0) : 1.0;
          const relicCombo7Mult = totalCombo >= 7 ? (relicAgg.combo7Mult || 1.0) : 1.0;
          const lostHpTens = relicAgg.lowHpScale > 0 && this.maxHp > 0
            ? Math.floor(((this.maxHp - this.hp) / this.maxHp) * 10)
            : 0;
          const relicLowHpMult = 1 + lostHpTens * (relicAgg.lowHpScale || 0);

          let rawAtk =
            hero.atk *
            orbFactor *
            comboMult *
            calcLeaderAtkMult(hero.element, hero.race) *
            rainbowMult *
            monoMult *
            archMonoMult *
            dragonVengeanceMult *
            demonPactBurst *
            envElMult *
            envRaceMult *
            envComboMult *
            (relicAgg.atkMult || 1.0) *
            relicElMult *
            relicSize5Mult *
            relicCombo7Mult *
            relicLowHpMult *
            (synFlags.synergyAtkMult || 1.0) *
            ((this.cnySynergy && this.cnySynergy.statMult) || 1.0) *
            amelMult *
            formationAtkMult *
            routeCritMult *
            weakenAtkMult *
            this.buffs.teamAtkBoost *
            this.buffs.resonanceAtkBoost;

          if (orderFailed || shockUnclear) {
            rawAtk = 0;
          }

          const eqCraft = NS.getSlotArmedCraft ? NS.getSlotArmedCraft(this.teamCrafts, slotIdx) : null;
          if (eqCraft) {
            if (eqCraft.atkPct) rawAtk *= (1 + eqCraft.atkPct);
            if (eqCraft.elemAtkPct && eqCraft.element && eqCraft.element === hero.element) {
              rawAtk *= (1 + eqCraft.elemAtkPct);
            }
            if (eqCraft.combo7Bonus && totalCombo >= 7) rawAtk *= (1 + eqCraft.combo7Bonus);
          }
          if (hero.element === 'light') rawAtk *= this.buffs.lightBoost;
          if (hero.element === 'fire') rawAtk *= this.buffs.fireBoost;
          if (heroRuneHit) {
            const runeMult = 2.0 + ((eqCraft && eqCraft.heroRuneBonus) || 0);
            rawAtk *= runeMult;
            hero._pendingFatigue = true;
            const heroCardEl = this.dom.partyRow.querySelector(`[data-slot-idx="${slotIdx}"]`) ||
              this.dom.partyRow.querySelector(`[data-hero-id="${hero.id}"]`);
            const pctLabel = Math.round((runeMult - 1) * 100);
            this._spawnFloatingText(heroCardEl || this.dom.partyRow, `角色珠 +${pctLabel}%追打!`, 'levelup');
            this.log(`✦ 【角色珠追打】${hero.shortName || hero.name} 首消角色珠追加 ${pctLabel}% 追打攻擊（下回合進入疲憊 1T）！`, 'gold');
          }

          attackingHeroes.push({
            hero,
            slotIdx,
            eqCraft,
            rawAtk: Math.round(rawAtk),
            isAoE: aoeElements.has(hero.element),
            hasEnhanced,
            heroRuneHit
          });
        });

        let atkSeqIdx = 0;
        phase2TriggeredDuringHits = false;
        this._turnTotalDmg = 0;
        this._lastTotalDmgAnchor = null;
        for (const atkEntry of attackingHeroes) {
          const livingEnemies = this.enemies.filter((e) => e.alive);
          if (livingEnemies.length === 0) break;

          const popEl = document.getElementById(`hero-pop-slot-${atkEntry.slotIdx}`) ||
            document.getElementById(`hero-pop-${atkEntry.hero.id}`);
          const heroCardEl = this.dom.partyRow.querySelector(`[data-slot-idx="${atkEntry.slotIdx}"]`) ||
            this.dom.partyRow.querySelector(`[data-hero-id="${atkEntry.hero.id}"]`);
          const atkStyle = this._resolveHeroAttackStyle(atkEntry.hero);
          // Signature ToS escalating "ting!" charge sound as each hero hops & launches!
          if (NS.sound && typeof NS.sound.heroAttackCharge === 'function') {
            NS.sound.heroAttackCharge(atkSeqIdx, totalCombo);
          }
          if (heroCardEl) {
            const styleCls = `atk-style-${atkStyle}`;
            heroCardEl.classList.remove('is-attacking', styleCls);
            void heroCardEl.offsetWidth;
            heroCardEl.classList.add('is-attacking', styleCls);
            setTimeout(() => heroCardEl.classList.remove('is-attacking', styleCls), 460);
          }
          if (popEl) {
            this._animateRollingHeroPop(popEl, atkEntry.rawAtk);
          }

          let targets = [];
          if (atkEntry.isAoE) {
            targets = livingEnemies;
          } else {
            const chosen = livingEnemies.find((e) => e.id === this.selectedEnemyId) || livingEnemies[0];
            targets = [chosen];
          }

          for (const target of targets) {
            if (!target.alive) continue;
            const elMultPreview = NS.getElementMultiplier(atkEntry.hero.element, target.element);
            this._launchHeroAttackVfx(heroCardEl, target.id, atkEntry.hero, atkStyle, elMultPreview > 1, atkEntry.isAoE);
          }
          // Dramatic Hero Accelerating Crescendo (readable opening hit -> brisk accelerating combo rush!)
          const rushCurve = [210, 170, 140, 118, 100, 88];
          const travelDelay = Math.max(80, (rushCurve[atkSeqIdx] || 88) - Math.min(12, Math.floor(totalCombo * 0.9)));
          await sleep(travelDelay);

          let hitDidKill = false;
          let hitDidWeak = false;
          for (const target of targets) {
            if (!target.alive) continue;

            // Check enemy shields (Combo / Enhanced / Puzzle / Elemental / Forbid-Element / Cumulative Orbs / Clear-All / Monochrome!)
            const shieldBypassed = this.buffs.ignoreAllShields || (target.shield && Array.isArray(this.buffs.ignoreShieldTypes) && this.buffs.ignoreShieldTypes.includes(target.shield.type));
            if (target.shield && !shieldBypassed) {
              const effMinCombo = Math.max(1, (target.shield.minCombo || 0) - ((atkEntry.eqCraft && atkEntry.eqCraft.comboShieldReduce) || 0));
              if (target.shield.type === 'combo' && totalCombo < effMinCombo) {
                NS.sound.shieldBlock();
                this._spawnDamageOnEnemy(target.id, `需 ${effMinCombo}+ Combo!`, atkEntry.hero.element, false, true);
                continue;
              }
              if (target.shield.type === 'enhanced' && !atkEntry.hasEnhanced && !atkEntry.hero.evolved && !relicAgg.ignoreDefAndEnh && !(atkEntry.eqCraft && atkEntry.eqCraft.ignoreEnh)) {
                NS.sound.shieldBlock();
                this._spawnDamageOnEnemy(target.id, '需強化符石(+)!', atkEntry.hero.element, false, true);
                continue;
              }
              if (target.shield.type === 'puzzle' && !summary.puzzleSolved) {
                NS.sound.shieldBlock();
                this._spawnDamageOnEnemy(target.id, '未破拼圖盾!', atkEntry.hero.element, false, true);
                continue;
              }
              if (target.shield.type === 'forbid_element') {
                const forbidEl = target.shield.forbidEl;
                if (summary.matchedElements && summary.matchedElements.has(forbidEl)) {
                  const fName = (NS.ELEMENTS[forbidEl] && NS.ELEMENTS[forbidEl].name) || forbidEl;
                  NS.sound.shieldBlock();
                  this._spawnDamageOnEnemy(target.id, `禁消${fName}珠盾!`, atkEntry.hero.element, false, true);
                  continue;
                }
              }
              if (target.shield.type === 'cum_orbs') {
                const turnStamp = this.turnCount;
                if (target._cumTurnStamp !== turnStamp) {
                  target._cumTurnStamp = turnStamp;
                  const tEl = target.shield.targetEl;
                  const gained = (groupsByElement[tEl] || []).reduce((acc, g) => acc + (g.count || 0), 0);
                  target.shield.cleared = (target.shield.cleared || 0) + gained;
                }
                const remain = Math.max(0, (target.shield.need || 12) - (target.shield.cleared || 0));
                if (remain > 0) {
                  const tName = (NS.ELEMENTS[target.shield.targetEl] && NS.ELEMENTS[target.shield.targetEl].name) || '';
                  NS.sound.shieldBlock();
                  this._spawnDamageOnEnemy(target.id, `還差 ${remain} 顆${tName}珠!`, atkEntry.hero.element, false, true);
                  continue;
                } else if (!target.shield._brokenNotified) {
                  target.shield._brokenNotified = true;
                  this.log(`💥 累積消珠達標！成功擊碎 ${target.name} 的累積符石護盾！`, 'gold');
                }
              }
              if (target.shield.type === 'elements') {
                const reqs = target.shield.elements || [];
                const allMet = reqs.every((el) => summary.matchedElements && summary.matchedElements.has(el));
                if (!allMet) {
                  NS.sound.shieldBlock();
                  this._spawnDamageOnEnemy(target.id, `未集齊${reqs.length}屬盾!`, atkEntry.hero.element, false, true);
                  continue;
                }
              }
              if (target.shield.type === 'clear_all_el' || target.shield.type === 'clear_all_light') {
                const reqEl = target.shield.element || target.element || 'light';
                const cleared = summary.clearedAllBoardElements && summary.clearedAllBoardElements.has(reqEl);
                if (!cleared) {
                  const elN = (NS.ELEMENTS[reqEl] && NS.ELEMENTS[reqEl].name) || reqEl;
                  NS.sound.shieldBlock();
                  this._spawnDamageOnEnemy(target.id, `須全消${elN}珠盾!`, atkEntry.hero.element, false, true);
                  continue;
                }
              }
              if (target.shield.type === 'monochrome' && target.shield.minCombo && totalCombo < target.shield.minCombo) {
                NS.sound.shieldBlock();
                this._spawnDamageOnEnemy(target.id, `黑白盾需 ${target.shield.minCombo}+ Combo!`, atkEntry.hero.element, false, true);
                continue;
              }
            }

            const elMult = NS.getElementMultiplier(atkEntry.hero.element, target.element);
            const tDeb = target.debuffs || {};
            const debuffAmp = (tDeb.vuln && tDeb.vuln.turns > 0 ? 1.5 : 1.0) * (tDeb.shock && tDeb.shock.turns > 0 ? 1.3 : 1.0);
            const pierceRatio = Math.min(0.95, (synFlags.defPiercingRatio || 0) + demonDefPierce + ((atkEntry.eqCraft && atkEntry.eqCraft.defPierce) || 0));
            const rawDef = (this.buffs.ignoreDef || relicAgg.ignoreDefAndEnh || (tDeb.def_break && tDeb.def_break.turns > 0)) ? 0 : Math.round(target.def * (1 - pierceRatio));
            const rawDmg = (orderFailed || shockUnclear) ? 0 : Math.max(1, Math.round(atkEntry.rawAtk * elMult * debuffAmp) - rawDef);
            let dmg = rawDmg;
            let willKill = false;
            if (bloodUnclear && rawDmg > 0) {
              // 🩸 化血符石未消除：傷害轉化為幫敵人回復等量血量！
              const beforeE = target.hp;
              target.hp = Math.min(target.maxHp, target.hp + rawDmg);
              const healedE = target.hp - beforeE;
              if (this.board && this.board.hazardVfx) {
                this.board.hazardVfx.burstAtCell(Math.floor(Math.random() * 5), Math.floor(Math.random() * 6), 'blood');
              }
              this._spawnDamageOnEnemy(target.id, `+${healedE.toLocaleString()} 化血`, 'wood', false, true);
              dmg = 0;
            } else if (rawDmg > 0) {
              target._turnDmgTaken = (target._turnDmgTaken || 0) + dmg;
              target.hp = Math.max(0, target.hp - dmg);
              this.totalDamageDealt += dmg;
              willKill = target.hp <= 0 && !(target.phase2 && !target.inPhase2);
              if (elMult > 1) hitDidWeak = true;
              if (willKill) hitDidKill = true;
              NS.sound.attackStyleHit(atkStyle, elMult > 1, totalCombo, atkSeqIdx);
              if (NS.sound && typeof NS.sound.heavyImpactPunch === 'function') {
                NS.sound.heavyImpactPunch(elMult > 1, totalCombo, willKill);
              }
              this._spawnDamageOnEnemy(target.id, dmg, atkEntry.hero.element, elMult > 1, false, willKill);
            }

            // Preserve living DOM card so hit-flash & recoil play cleanly! (no innerHTML wipe!)
            const enemyCard = this.dom.enemiesArea.querySelector(`[data-enemy-id="${target.id}"]`);
            if (enemyCard) {
              enemyCard.classList.remove('enemy-hurt');
              void enemyCard.offsetWidth;
              enemyCard.classList.add('enemy-hurt');
              setTimeout(() => enemyCard.classList.remove('enemy-hurt'), 280);
            }

            if (target.hp <= 0) {
              if (target.phase2 && !target.inPhase2) {
                phase2TriggeredDuringHits = true;
                bossPhase2EndedTurn = true;
                await this._triggerBossPhase2(target);
                break; // Stop hitting any other targets during Phase 2 transform!
              } else {
                this._triggerEnemyDefeatShatter(target);
                target.alive = false;
                const expGain = target.expReward || 80;
                this._spawnFloatingText(enemyCard || this.dom.enemiesArea, `+${expGain} EXP`, 'exp-gain');
                this.awardPartyExp(expGain, target.name);
                if (target.isGoldenRam) {
                  if (NS.CardAscension) NS.CardAscension.addStones(1);
                  if (NS.showToast) NS.showToast('🐑 成功收服【祥瑞招福・金福羊】！必掉頂級練等神獸（最高 +72,000 EXP / +900 技EXP）！', 'gold', 3500);
                  this.log('🐑 【三陽開泰】擊破祥瑞金福羊！必掉頂級融合練等卡【金福羊】並加贈 昇華魂石 +1！', 'gold');
                } else if (target.isBonusSlime) {
                  this.magicStones = (this.magicStones || 0) + 1;
                  this.runStonesGained = (this.runStonesGained || 0) + 1;
                  this._saveMagicStones();
                  if (NS.CardAscension) {
                    NS.CardAscension.addStones(1);
                    NS.CardAscension.addCraftMats(1);
                  }
                  if (NS.showToast) NS.showToast('💰 擊破黃金魂石史萊姆！獲得 昇華魂石+1・龍刻熔石+1・魔法石+1！', 'gold', 3200);
                  this.log('💰 【寶藏擊破】捕獲黃金魂石史萊姆！額外獲得 昇華魂石 +1、龍刻熔石 +1、魔法石 +1！', 'gold');
                }
                this._tryDropEnemyCard(target, enemyCard || this.dom.enemiesArea);
              }
            }
          }

          // Update HP bars & total damage in-place (CRITICAL FIX: do NOT destroy enemy DOM mid-recoil!)
          this._syncEnemySlimHpBars();
          if (phase2TriggeredDuringHits) {
            this._renderEnemies();
            phase2TriggeredDuringHits = false;
          }
          this._syncBoardPuzzleShield();
          this.dom.statTotalDmg.textContent = this.totalDamageDealt.toLocaleString();

          // Stop remaining party members from attacking/chasing after Boss Phase 2 transformation!
          if (bossPhase2EndedTurn) {
            this.log('⏳ 【魔王二段變身・回合結束】停止我方後續攻擊與追打，直接進入新回合開始轉珠！', 'gold');
            break;
          }

          // Clear, rhythmic stagger cadence with dramatic KO Hitstop breath!
          const postCurve = [165, 145, 130, 118, 108, 100];
          const postHitDelay = hitDidKill
            ? 340
            : (postCurve[atkSeqIdx] || 100) + (hitDidWeak ? 25 : 0);
          atkSeqIdx++;
          await sleep(postHitDelay);
        }
          // Refresh full enemy DOM once all hero hit-recoil waves complete
        this._renderEnemies();
        if (this._turnTotalDmg > 0) {
          await sleep(220);
          this._showTurnTotalDamageBanner(this._turnTotalDmg);
        }

        if (!bossPhase2EndedTurn) {
          // Party Status Post-Attack Hooks (Double Strike Follow-up & Vampiric Life-Steal!)
          if (this.partyStatuses && this.partyStatuses.double_strike && this.partyStatuses.double_strike.turns > 0 && attackingHeroes.length > 0 && this.enemies.some((e) => e.alive)) {
            const totalTeamAtk = this.heroes.reduce((s, h) => s + (h.atk || 0), 0);
            const followDmg = Math.round(totalTeamAtk * 5.0);
            this._spawnFloatingText(this.dom.partyRow, '⚔ 雙倍追打・全體連攜斬擊!!', 'gold');
            this.log(`⚔ 【雙倍追打】觸發額外連攜追擊，對敵全體造成 ${followDmg.toLocaleString()} 無視防禦傷害！`, 'gold');
            if (await this._dealSkillDirectDamage(this.heroes[0]?.element || 'fire', followDmg, true)) bossPhase2EndedTurn = true;
          }
          if (!bossPhase2EndedTurn && !vineBlockedHeal && this.partyStatuses && this.partyStatuses.vamp && this.partyStatuses.vamp.turns > 0 && attackingHeroes.length > 0 && this.hp > 0) {
            const stVampAmt = Math.round(this.maxHp * 0.20);
            this.hp = Math.min(this.maxHp, this.hp + stVampAmt);
            this._updateHpBar();
            this._spawnFloatingText(this.dom.partyRow, `🩸 嗜血汲取 +${stVampAmt.toLocaleString()}`, 'heal');
          }

          // Tower Relic Post-Attack Hooks (Ten-Starburst Followup & Blood Axe Vampiric Heal!)
          if (!bossPhase2EndedTurn && relicAgg.combo7Followup && totalCombo >= 7 && this.enemies.some((e) => e.alive)) {
            const totalTeamAtk = this.heroes.reduce((s, h) => s + (h.atk || 0), 0);
            const starDmg = Math.round(totalTeamAtk * 6.0);
            this._spawnFloatingText(this.dom.partyRow, '✨ 十連星爆聖書・全體真實追擊!!', 'gold');
            this.log(`✨ 【十連星爆聖書】達成 ${totalCombo} Combo，降下 ${starDmg.toLocaleString()} 全體真實星爆追擊！`, 'gold');
            if (await this._dealSkillDirectDamage('light', starDmg, true)) bossPhase2EndedTurn = true;
          }
          if (!bossPhase2EndedTurn && !vineBlockedHeal && relicAgg.vampHealPct > 0 && attackingHeroes.length > 0 && this.hp > 0) {
            const vampAmt = Math.round(this.maxHp * relicAgg.vampHealPct);
            this.hp = Math.min(this.maxHp, this.hp + vampAmt);
            this._updateHpBar();
            this._spawnFloatingText(this.dom.partyRow, `🩸 嗜血汲取 +${vampAmt.toLocaleString()}`, 'heal');
          }

          // Archetype 3: Mecha Overdrive Charge & Auto-Barrage at 100%!
          if (!bossPhase2EndedTurn && archFlags.mechaOverdrive) {
            this.mechaOverdriveCharge = Math.min(100, (this.mechaOverdriveCharge || 0) + totalCombo * 10);
            if (this.mechaOverdriveCharge >= 100 && this.enemies.some((e) => e.alive)) {
              this.mechaOverdriveCharge = 0;
              const totalHeroAtk = this.heroes.reduce((s, h) => s + (h.atk || 0), 0);
              const laserDmg = Math.round(totalHeroAtk * 4.5);
              this._spawnFloatingText(this.dom.partyRow, '⚙ 機械過載 100%・軌道離子齊射!!', 'gold');
              this.log(`⚙ 【機械蓄能過載流】核心充能 100%！自動發動「軌道離子齊射」造成全體 ${laserDmg.toLocaleString()} 無視防禦真實傷害！`, 'gold');
              if (await this._dealSkillDirectDamage('light', laserDmg, true)) bossPhase2EndedTurn = true;
            }
          }

          // Boss Charge Attack BREAK Check (interrupt lethal charge if Combo >= breakCombo or >= 18% HP burst!)
          if (!bossPhase2EndedTurn) {
            for (const e of this.enemies) {
              if (e.alive && e.isCharging && e.cd <= 1) {
                const reqC = e.breakCombo || 7;
                const dmgPct = (e._turnDmgTaken || 0) / Math.max(1, e.maxHp);
                if (totalCombo >= reqC || dmgPct >= 0.18) {
                  e.isCharging = false;
                  e.cd = Math.max(2, e.cd + 1);
                  const eEl = this.dom.enemiesArea.querySelector(`[data-enemy-id="${e.id}"]`);
                  this._spawnFloatingText(eEl || this.dom.enemiesArea, '⚡ BREAK!! 蓄力打斷 CD+1', 'gold');
                  NS.sound.victory();
                  this.log(`⚡ 【蓄力打斷 BREAK】成功以高連擊擊破 ${e.name} 的毀滅蓄力，使其暈眩延遲至 CD ${e.cd}！`, 'gold');
                }
              }
              e._turnDmgTaken = 0;
            }
          }
        }
        this._renderEnemies();
        this._renderBattleTacticalRibbon();

        if (totalCombo >= 4) {
          const sampleMult = calcLeaderAtkMult(this.heroes[0].element, this.heroes[0].race);
          this.log(`✦ 達成 ${totalCombo} Combo！觸發雙隊長 ${sampleMult.toFixed(1)}x 爆發倍率！`, 'gold');
        }
      }

      // Reset 1-turn buffs & tick cooldowns & thaw old frozen/mist obstacles
      this.buffs.lightBoost = 1.0;
      this.buffs.fireBoost = 1.0;
      this.buffs.teamAtkBoost = 1.0;
      this.buffs.ignoreDef = false;
      this.buffs.ignoreAllShields = false;
      this.buffs.ignoreShieldTypes = [];
      this.buffs.bonusCombo = 0;
      this.buffs.resonanceAtkBoost = 1.0;
      this.buffs.timePenalty = 0;
      this.buffs.timeBonus = 0;
      this._syncMoveTimeUi();
      if (this.buffs.fireDropTurns > 0) {
        this.buffs.fireDropTurns--;
        this.board.fireBoostTurns = this.buffs.fireDropTurns;
      }
      this.board.tickObstacleDurations();

      for (const h of this.heroes) {
        if (h.cd > 0) h.cd--;
        if (h._pendingFatigue) {
          h.fatigueTurns = 1;
          h._pendingFatigue = false;
        } else if (h.fatigueTurns > 0) {
          h.fatigueTurns = 0;
        }
        h._usedHeroRuneThisTurn = false;
      }
      if (this.board && typeof this.board.clearStaleHeroRunes === 'function') {
        this.board.clearStaleHeroRunes();
      }
      this._renderParty();
      this._renderBuffs();

      if (runId !== this.stageRunId) return;
      // Boss Phase 2 Transformation ends this turn immediately: skip bomb detonation, enrage & enemy turn, start a fresh player turn!
      if (bossPhase2EndedTurn) {
        this.enemies.forEach((e) => { if (e) e._turnDmgTaken = 0; });
        if (!this.enemies.some((e) => e.alive && e.id === this.selectedEnemyId)) {
          const nextAlive = this.enemies.find((e) => e.alive);
          if (nextAlive) this.selectedEnemyId = nextAlive.id;
        }
        this.turnCount++;
        this.dom.statTurn.textContent = `${this.turnCount}`;
        if (NS.onboarding && typeof NS.onboarding.syncBattleCoach === 'function') {
          NS.onboarding.syncBattleCoach(this);
        }
        this._renderBattleTacticalRibbon();
        this.busy = false;
        this.battleState = 'player_turn';
        this.board.inputEnabled = true;
        return;
      }
      // P3: 5-Turn Boss Raid Dummy tracking & completion
      if (this.currentStage && this.currentStage.isRaidDummy) {
        this.raidPeakTurnDmg = Math.max(this.raidPeakTurnDmg || 0, this._turnTotalDmg || 0);
        // Keep immortal dummy healthy while tracking full cumulative damage!
        this.enemies.forEach((e) => {
          if (e && e.isRaidDummy) {
            e.alive = true;
            e.hp = e.maxHp;
            e.cd = 99;
          }
        });
        this._renderEnemies();
        this._renderBattleTacticalRibbon();
        const maxT = this.currentStage.maxRaidTurns || 5;
        if (this.turnCount >= maxT) {
          if (NS.BossRaidChallenge) {
            this._raidLastResult = NS.BossRaidChallenge.recordAndReward(this, this.totalDamageDealt, this.raidPeakTurnDmg);
            const rr = this._raidLastResult;
            if (NS.showToast) {
              NS.showToast(`🏆 打樁結算【${rr.tier.label}】總傷 ${rr.dmg.toLocaleString()}${rr.isNewRecord ? ' (新紀錄!!)' : ''}`, 'gold', 3600);
            }
          }
          if (NS.sound && typeof NS.sound.bossVictoryFanfare === 'function') NS.sound.bossVictoryFanfare();
          else if (NS.sound) NS.sound.victory();
          await sleep(520);
          if (runId !== this.stageRunId) return;
          this._showResultModal(true);
          return;
        }
        // Advance cleanly to next raid turn without lethal enemy hit!
        this.turnCount++;
        this.dom.statTurn.textContent = `${this.turnCount}`;
        this._renderBattleTacticalRibbon();
        this.busy = false;
        this.battleState = 'player_turn';
        this.board.inputEnabled = true;
        return;
      }

      if (this.enemies.every((e) => !e.alive)) {
        // 💣 引爆符石規則：敵人已被擊殺則安全解除，不造成任何傷害！
        if (this.board && typeof this.board.clearAllBombs === 'function') {
          const clearedBombs = this.board.clearAllBombs();
          if (clearedBombs > 0) {
            this.log(`✨ 敵人已被擊殺！盤面 ${clearedBombs} 顆引爆符石安全解除（未造成傷害）。`, 'heal');
          }
        }
        const hadBoss = this.enemies.some((e) => e.isBoss || e.isHellBoss);
        await sleep(hadBoss ? 1150 : 780);
        if (runId !== this.stageRunId) return;
        await this._handleWaveCleared();
        return;
      }

      // 💣 引爆符石規則：敵人仍存活且未被消除 → 引爆並對召喚師造成傷害！
      if (this.board && typeof this.board.detonateRemainingBombs === 'function') {
        const bombed = this.board.detonateRemainingBombs();
        if (bombed > 0) {
          this._handleBombDetonate(bombed);
          await sleep(360);
        }
      }

      if (!this.enemies.some((e) => e.alive && e.id === this.selectedEnemyId)) {
        const nextAlive = this.enemies.find((e) => e.alive);
        if (nextAlive) this.selectedEnemyId = nextAlive.id;
      }

      // Check Enemy Enrage (<40% HP triggers ATK +35% & CD aggression!)
      let anyEnragedNow = false;
      for (const e of this.enemies) {
        if (e.alive && e.canEnrage && !e.enraged && e.hp / e.maxHp <= 0.4) {
          e.enraged = true;
          e.atk = Math.round(e.atk * 1.35);
          e.cdMax = Math.max(1, e.cdMax - 1);
          e.cd = 1;
          anyEnragedNow = true;
          NS.sound.enemyEnrage();
          const eEl = this.dom.enemiesArea.querySelector(`[data-enemy-id="${e.id}"]`);
          this._spawnFloatingText(eEl || this.dom.enemiesArea, '🔥 狂怒渴望!! 攻+35%', 'burn');
          this.log(`🔥 【敵人狂怒】${e.name} 血量低於 40% 進入狂暴狀態：攻擊力 +35%，立刻準備猛攻（CD 1）！`, 'danger');
        }
      }
      if (anyEnragedNow) {
        this._renderEnemies();
        await sleep(900);
      }

      if (runId !== this.stageRunId) return;
      await sleep(760);
      if (runId !== this.stageRunId) return;
      await this._processEnemyTurn();
    }

    _syncBossEncounterMode(forceBoss = false) {
      const hasBoss = forceBoss || (this.enemies && this.enemies.some((e) => e.alive && (e.isBoss || e.isHellBoss)));
      if (this.dom.stageFrame) {
        this.dom.stageFrame.classList.toggle('is-boss-encounter', !!hasBoss);
      }
      if (this.dom.body) {
        this.dom.body.classList.toggle('in-boss-encounter', !!hasBoss);
      }
      if (NS.battleAmbient && typeof NS.battleAmbient.setElement === 'function') {
        const refEnemy = (this.enemies && this.enemies.find((e) => e.alive && (e.isBoss || e.isHellBoss))) || (this.enemies && this.enemies.find((e) => e.alive));
        const stageEl = (refEnemy && refEnemy.element) || (this.currentChapter && this.currentChapter.element) || 'light';
        NS.battleAmbient.setElement(stageEl, !!hasBoss);
      }
    }

    _resolveBossAttackStyle(enemy, hitIndex = 0) {
      const name = String(enemy.name || '');
      const race = String(enemy.race || '');
      const cycle = (this.turnCount || 0) + hitIndex + (enemy.skillCycle || 0);
      if (race.includes('機械') || name.includes('機皇') || name.includes('宙斯') || name.includes('海伯利昂')) {
        return ['beam', 'quake', 'slash'][cycle % 3];
      }
      if (race.includes('古樹') || race.includes('海獸') || name.includes('尤格德拉') || name.includes('利維坦') || name.includes('蓋亞') || name.includes('巨像')) {
        return ['quake', 'beam', 'claw'][cycle % 3];
      }
      if (race.includes('龍') || race.includes('獸') || name.includes('巴哈姆特') || name.includes('尼德霍格') || name.includes('獅鷲') || name.includes('魔狼')) {
        return ['claw', 'beam', 'quake'][cycle % 3];
      }
      if (race.includes('不死') || race.includes('魔') || name.includes('德古拉') || name.includes('路西法') || name.includes('蘇爾特爾') || name.includes('黑帝斯')) {
        return ['slash', 'nova', 'quake', 'claw'][cycle % 4];
      }
      return ['claw', 'slash', 'beam', 'quake'][cycle % 4];
    }

    _triggerBossAttackVfx(enemy, enemyCardEl, hitIndex = 0) {
      const isBoss = !!(enemy.isBoss || enemy.isHellBoss);
      const style = this._resolveBossAttackStyle(enemy, hitIndex);
      const pRect = this.dom.partyRow ? this.dom.partyRow.getBoundingClientRect() : null;
      const eRect = enemyCardEl ? enemyCardEl.getBoundingClientRect() : (this.dom.enemiesArea ? this.dom.enemiesArea.getBoundingClientRect() : null);

      if (this.skillVfx && typeof this.skillVfx.playBossPartyStrike === 'function' && pRect && eRect) {
        this.skillVfx.playBossPartyStrike({
          style,
          element: enemy.element || 'dark',
          x0: eRect.left + eRect.width * 0.5,
          y0: eRect.top + eRect.height * 0.45,
          partyRect: {
            left: pRect.left,
            right: pRect.right,
            top: pRect.top,
            bottom: pRect.bottom,
            width: pRect.width,
            height: pRect.height
          },
          isBoss
        });
      }
      if (this.threeVfx && this.threeVfx.enabled && pRect && eRect) {
        this.threeVfx.playEnemyAttack3D({
          element: enemy.element || 'dark',
          x0: eRect.left + eRect.width * 0.5,
          y0: eRect.top + eRect.height * 0.45,
          x1: pRect.left + pRect.width * 0.5,
          y1: pRect.top + pRect.height * 0.5,
          isBoss
        });
      }

      if (isBoss && NS.sound && typeof NS.sound.bossAttackImpact === 'function') {
        NS.sound.bossAttackImpact(style);
      }

      // Hero row hit flash + Earthquake tremor on Boss attacks!
      if (this.dom.partyRow) {
        this.dom.partyRow.classList.remove('party-hit-flash');
        void this.dom.partyRow.offsetWidth;
        this.dom.partyRow.classList.add('party-hit-flash');
        setTimeout(() => this.dom.partyRow.classList.remove('party-hit-flash'), 420);
      }
      const shakeClass = (isBoss || style === 'quake') ? 'boss-quake' : 'shake-hit';
      if (this.dom.stageFrame) {
        this.dom.stageFrame.classList.remove('shake-hit', 'boss-quake');
        void this.dom.stageFrame.offsetWidth;
        this.dom.stageFrame.classList.add(shakeClass);
        setTimeout(() => this.dom.stageFrame.classList.remove(shakeClass), shakeClass === 'boss-quake' ? 560 : 300);
      }
      return style;
    }

    async _processEnemyTurn() {
      const runId = this.stageRunId;
      const lockedCount = this.board.countLockedOrbs();
      const relicAgg = this._getTowerRelicAgg();
      const dmgRed = Math.min(0.75, (this.buffs.damageReduction || 0) + (relicAgg.dmgRed || 0) + ((this.armedCraftAgg && this.armedCraftAgg.dmgRed) || 0) + ((this.dualLeaderFx && this.dualLeaderFx.dmgRedBonus) || 0));

      // P2: Soul-Link Twins Resurrection check (同生共死雙子：若只殺一體，活著的同伴會立刻復活對方！)
      const livingTwinGroups = new Set(this.enemies.filter((e) => e && e.alive && e.soulLinkGroup).map((e) => e.soulLinkGroup));
      let twinRevived = false;
      for (const e of this.enemies) {
        if (e && !e.alive && e.soulLinkGroup && livingTwinGroups.has(e.soulLinkGroup)) {
          e.alive = true;
          e.hp = Math.max(1, Math.round((e.maxHp || 10000) * 0.5));
          e.cd = e.cdMax || 2;
          twinRevived = true;
        }
      }
      if (twinRevived) {
        if (NS.sound) NS.sound.heal();
        if (NS.showToast) NS.showToast('⛓ 同生共死雙子共鳴！陣亡同伴復活至 50% HP（須同回合雙殺）！', 'warn', 3000);
        this.log('⛓ 【同生共死】未於同回合同時擊殺雙子，存活同伴已使對方復活至 50% HP！', 'danger');
        this._renderEnemies();
        await sleep(360);
        if (runId !== this.stageRunId) return;
      }

      // P2: Golden Bonus Slime & CNY Golden Ram flee timer!
      for (const e of this.enemies) {
        if (e && e.alive && e.isBonusSlime) {
          e.fleeTurns = (e.fleeTurns || 1) - 1;
          if (e.fleeTurns <= 0) {
            e.alive = false;
            if (e.isGoldenRam) {
              if (this.board && typeof this.board.transformOrbs === 'function') {
                let remH = 2;
                await this.board.transformOrbs((orb) => { if (remH > 0 && orb && orb.type !== 'heart') { remH--; return true; } return false; }, (orb) => { orb.type = 'heart'; orb.enhanced = true; });
              }
              if (NS.showToast) NS.showToast('🐑 祥瑞金福羊灑下 2 顆心強化珠後歡樂跳走了！下次 3 回合內用高連擊收服它！', 'info', 2600);
              this.log('🐑 祥瑞金福羊留下 2 顆心強化珠祝福後歡樂跳走了！', 'muted');
            } else {
              if (NS.showToast) NS.showToast('💨 黃金魂石史萊姆逃跑了！下次加快連擊擊破！', 'info', 2400);
              this.log('💨 黃金魂石史萊姆趁亂溜走了！', 'muted');
            }
            this._renderEnemies();
            if (this.enemies.every((x) => !x.alive)) {
              await this._handleWaveCleared();
              return;
            }
          }
        }
      }

      let actedEnemies = 0;
      let prevWasBoss = false;
      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;
        enemy.cd--;
        if (enemy.cd <= 0) {
          if (actedEnemies > 0) {
            await sleep(prevWasBoss ? 420 : 280);
            if (runId !== this.stageRunId) return;
          }
          const isBossEnemy = !!(enemy.isBoss || enemy.isHellBoss);
          actedEnemies++;
          prevWasBoss = isBossEnemy;
          enemy.cd = enemy.cdMax;
          const lockBonus = 1 + lockedCount * 0.08;
          const wasCharging = !!enemy.isCharging;
          enemy.isCharging = false;
          const chargeMult = wasCharging ? 2.15 : 1.0;
          const strikes = (!wasCharging && enemy.doubleStrike) ? 2 : 1;
          const strikeScale = strikes > 1 ? 0.62 : 1.0;

          for (let hit = 0; hit < strikes; hit++) {
            const enemyCard = this.dom.enemiesArea.querySelector(`[data-enemy-id="${enemy.id}"]`);
            // Dramatic Telegraph Windup BEFORE damage lands (mob 260ms / boss 480ms / charge 680ms)
            const telegraphTier = wasCharging ? 'charge' : (isBossEnemy ? 'boss' : 'mob');
            const telegraphMs = hit === 0
              ? (wasCharging ? 680 : (isBossEnemy ? 480 : 260))
              : (isBossEnemy ? 280 : 180);
            if (NS.sound && typeof NS.sound.enemyTelegraph === 'function') {
              NS.sound.enemyTelegraph(telegraphTier);
            }
            if (enemyCard) {
              enemyCard.classList.remove('enemy-telegraph', 'is-boss', 'is-charge');
              void enemyCard.offsetWidth;
              enemyCard.classList.add('enemy-telegraph');
              if (wasCharging) enemyCard.classList.add('is-charge');
              else if (isBossEnemy) enemyCard.classList.add('is-boss');
            }
            if (wasCharging && this.dom.stageFrame) {
              this.dom.stageFrame.classList.add('enemy-charge-dim');
            }
            await sleep(telegraphMs);
            if (runId !== this.stageRunId) {
              if (enemyCard) enemyCard.classList.remove('enemy-telegraph', 'is-boss', 'is-charge');
              if (this.dom.stageFrame) this.dom.stageFrame.classList.remove('enemy-charge-dim');
              return;
            }
            if (enemyCard) enemyCard.classList.remove('enemy-telegraph', 'is-boss', 'is-charge');
            if (this.dom.stageFrame) this.dom.stageFrame.classList.remove('enemy-charge-dim');

            if (this.buffs.bubbleEvade) {
              // 🫧 泡沫之護：完全迴避敵方本次攻擊！
              if (enemyCard) {
                enemyCard.classList.remove('enemy-lunge', 'is-boss-strike');
                void enemyCard.offsetWidth;
                enemyCard.classList.add('enemy-lunge');
                setTimeout(() => enemyCard.classList.remove('enemy-lunge', 'is-boss-strike'), 340);
              }
              if (this.board && this.board.hazardVfx) {
                this.board.hazardVfx.burstAtCell(2, 2, 'bubble');
              }
              if (NS.sound && typeof NS.sound.shieldMitigate === 'function') NS.sound.shieldMitigate();
              this._spawnFloatingText(this.dom.partyRow, '🫧 泡沫之護・完全迴避!!', 'heal');
              this.log(`🫧 【泡沫之護】完全迴避了 ${enemy.name} 的攻擊（0 傷害）！`, 'gold');
              await sleep(260);
              continue;
            }
            const weakenMult = (enemy.debuffs && enemy.debuffs.weaken && enemy.debuffs.weaken.turns > 0) ? 0.65 : 1.0;
            const rawDmg = Math.round(enemy.atk * lockBonus * strikeScale * chargeMult * weakenMult * (relicAgg.enemyAtkMult || 1.0));
            const finalDmg = Math.max(1, Math.round(rawDmg * (1 - dmgRed)));
            this.hp = Math.max(0, this.hp - finalDmg);
            if (this.hp <= 0 && relicAgg.phoenixRevive && this.towerRun && !this.towerRun.phoenixUsed) {
              this.towerRun.phoenixUsed = true;
              this.hp = Math.max(1, Math.round(this.maxHp * 0.65));
              NS.sound.heal();
              this._spawnFloatingText(this.dom.partyRow, '🔥 不死鳳凰之羽・浴火重生!!', 'levelup');
              this.log('🔥 【不死鳳凰之羽】抵擋致命傷害並浴火重生，回復 65% 最大生命力！', 'gold');
            }
            this._updateHpBar();

            if (enemyCard) {
              enemyCard.classList.remove('enemy-lunge', 'is-boss-strike');
              void enemyCard.offsetWidth;
              enemyCard.classList.add('enemy-lunge');
              if (isBossEnemy || wasCharging) enemyCard.classList.add('is-boss-strike');
              setTimeout(() => enemyCard.classList.remove('enemy-lunge', 'is-boss-strike'), (isBossEnemy || wasCharging) ? 400 : 340);
            }
            const atkStyle = this._triggerBossAttackVfx(enemy, enemyCard, hit);
            if (dmgRed > 0) {
              NS.sound.shieldMitigate();
            } else if (!isBossEnemy) {
              NS.sound.enemyHit();
            }

            const styleNames = { claw: '裂空爪擊', slash: '斷罪巨斬', beam: '毀滅光束', quake: '震天地震', nova: '星爆衝擊' };
            const shieldNote = dmgRed > 0 ? ` (-${Math.round(dmgRed * 100)}%)` : '';
            const styleLabel = wasCharging
              ? '【毀滅蓄力大招】'
              : isBossEnemy ? `【${styleNames[atkStyle] || '猛攻'}】` : '';
            this._spawnFloatingText(this.dom.partyRow, `-${finalDmg.toLocaleString()}${shieldNote}`, wasCharging ? 'burn' : dmgRed > 0 ? 'shock' : 'enemy-dmg');
            this.log(
              `🩸 ${enemy.name}${strikes > 1 ? `（第 ${hit + 1}/2 連擊）` : ''} 發動${styleLabel}，造成 ${finalDmg.toLocaleString()} 點傷害${shieldNote}！`,
              'danger'
            );
            const postEnemyMs = wasCharging
              ? 720
              : (hit < strikes - 1
                  ? (isBossEnemy ? 520 : 420)
                  : (isBossEnemy ? 560 : 380));
            await sleep(postEnemyMs);

            if (this.hp <= 0) break;
          }

          // Enemy disruption skill (Boss rotating skills OR mob themed obstacle skill!)
          if (this.hp > 0) {
            if (enemy.bossSkills && enemy.bossSkills.length > 0) {
              const idx = enemy.skillCycle || 0;
              const chosenSkill = enemy.bossSkills[idx % enemy.bossSkills.length];
              enemy.skillCycle = idx + 1;
              NS.sound.enemySkill();
              await this._applyEnemyDisruption(enemy, chosenSkill, false);
              await sleep(520);
            } else if (enemy.attackSkill) {
              NS.sound.enemySkill();
              await this._applyEnemyDisruption(enemy, enemy.attackSkill, false);
              await sleep(420);
            }
          }

          if (this.hp > 0 && enemy.escalatingFury) {
            enemy.furyStacks = (enemy.furyStacks || 0) + 1;
            enemy.atk = Math.round(enemy.atk * 1.15);
            const eCard = this.dom.enemiesArea.querySelector(`[data-enemy-id="${enemy.id}"]`);
            this._spawnFloatingText(eCard || this.dom.enemiesArea, `📈 越攻越強 Lv.${enemy.furyStacks}!`, 'burn');
            this.log(`📈 【越攻越強】${enemy.name} 戰意沸騰，攻擊力永久提升 +15%（現 ${enemy.atk.toLocaleString()}）！`, 'danger');
          }

          if (this.hp <= 0) break;
        }
      }

      if (runId !== this.stageRunId) return;

      // Advance Boss Charge Forecast: if a high-diff Boss reaches CD === 1 on its charge cycle, enter telegraphed Charge state!
      if (this.hp > 0) {
        for (const e of this.enemies) {
          if (e.alive && e.canCharge && !e.isCharging && e.cd <= 1) {
            e.chargeCounter = (e.chargeCounter || 0) + 1;
            if (e.chargeCounter >= (e.chargeEvery || 3)) {
              e.chargeCounter = 0;
              e.isCharging = true;
              const eCard = this.dom.enemiesArea.querySelector(`[data-enemy-id="${e.id}"]`);
              this._spawnFloatingText(eCard || this.dom.enemiesArea, `蓄力大招!! ${e.breakCombo || 7}C+打斷`, 'burn');
              this.log(`⚠ 【魔王蓄力預警】${e.name} 正在凝聚毀滅大招！下回合達成 ${e.breakCombo || 7}+ Combo 或重創 18% 血量即可打斷！`, 'danger');
            }
          }
        }
      }

      // Chapter Environmental Periodic Hazard (Ch2/Ch3/Ch5-Ch10 unique battlefield pressure!)
      if (this.hp > 0 && !this.specialStageId && !this.towerRun && this.currentChapter && NS.getChapterEnvRule) {
        const env = NS.getChapterEnvRule(this.currentChapter.id);
        if (env && env.hazardEvery > 0 && this.turnCount % env.hazardEvery === 0) {
          let effs = env.hazards;
          if (Array.isArray(env.rotatingHazards) && env.rotatingHazards.length > 0) {
            const rotIdx = Math.floor(this.turnCount / env.hazardEvery) % env.rotatingHazards.length;
            effs = env.rotatingHazards[rotIdx];
          }
          if (Array.isArray(effs) && effs.length > 0) {
            const envDummy = { name: `環境・${env.name}`, element: this.currentChapter.element || 'dark' };
            await sleep(200);
            await this._applyEnemyDisruption(envDummy, { name: env.name, effects: effs }, false);
            await sleep(360);
          }
        }
      }

      // Clear turn-end formation & fairy shield for next turn
      this.buffs.damageReduction = 0;
      this.buffs.bubbleEvade = false;
      this.fairyShieldPct = 0;
      this.buffs.formationRcvBoost = 1.0;
      this.activeFormations.clear();
      this._syncShieldBarUi();
      this._renderFormationBar();
      this._renderBuffs();
      this._renderEnemies();
      this._renderBattleTacticalRibbon();

      if (this.hp <= 0) {
        NS.sound.defeat();
        this._showResultModal(false);
        return;
      }

      // Party Regen & Enemy Burn / Poison DoT End-of-Turn Resolution + Status Duration Tick!
      if (!this._vineBlockedHealThisTurn && this.partyStatuses && this.partyStatuses.regen && this.partyStatuses.regen.turns > 0) {
        const regenAmt = Math.round(this.maxHp * 0.20);
        this.hp = Math.min(this.maxHp, this.hp + regenAmt);
        this._updateHpBar();
        NS.sound.heal();
        this._spawnFloatingText(this.dom.partyRow, `💖 持續再生 +${regenAmt.toLocaleString()}`, 'heal');
        this.log(`💖 【持續再生】回合結束回復 ${regenAmt.toLocaleString()} 生命力！`, 'heal');
      }

      let dotTriggered = false;
      for (const enemy of this.enemies) {
        if (!enemy.alive || !enemy.debuffs) continue;
        for (const dotKey of ['burn', 'poison']) {
          const st = enemy.debuffs[dotKey];
          if (st && st.turns > 0 && enemy.alive) {
            const pctCap = enemy.isBoss ? 0.05 : 0.12;
            const dotDmg = Math.max(Math.round((st.atkRef || 2500) * 18), Math.round(enemy.maxHp * pctCap));
            enemy.hp = Math.max(0, enemy.hp - dotDmg);
            this.totalDamageDealt += dotDmg;
            dotTriggered = true;
            this._spawnDamageOnEnemy(enemy.id, dotDmg, dotKey === 'burn' ? 'fire' : 'dark', false, false);
            this.log(`${dotKey === 'burn' ? '🔥 【烈焰灼燒】' : '☠ 【深淵劇毒】'}${enemy.name} 承受 ${dotDmg.toLocaleString()} 點持續傷害！`, 'gold');
            if (enemy.hp <= 0) {
              if (enemy.phase2 && !enemy.inPhase2) {
                await this._triggerBossPhase2(enemy);
                break; // Stop remaining DoT ticks on Phase 2 transform!
              } else {
                this._triggerEnemyDefeatShatter(enemy);
                enemy.alive = false;
                const expGain = enemy.expReward || 80;
                const eCard = this.dom.enemiesArea.querySelector(`[data-enemy-id="${enemy.id}"]`);
                this._spawnFloatingText(eCard || this.dom.enemiesArea, `+${expGain} EXP`, 'exp-gain');
                this.awardPartyExp(expGain, enemy.name);
                this._tryDropEnemyCard(enemy, eCard || this.dom.enemiesArea);
              }
            }
          }
        }
        // Tick enemy debuff durations down by 1
        for (const k of Object.keys(enemy.debuffs)) {
          enemy.debuffs[k].turns--;
          if (enemy.debuffs[k].turns <= 0) delete enemy.debuffs[k];
        }
      }
      if (this.partyStatuses) {
        for (const k of Object.keys(this.partyStatuses)) {
          this.partyStatuses[k].turns--;
          if (this.partyStatuses[k].turns <= 0) delete this.partyStatuses[k];
        }
      }
      if (dotTriggered) {
        this.dom.statTotalDmg.textContent = this.totalDamageDealt.toLocaleString();
      }
      this._renderBuffs();
      this._renderEnemies();
      if (this.enemies.every((e) => !e.alive)) {
        await sleep(720);
        if (runId !== this.stageRunId) return;
        await this._handleWaveCleared();
        return;
      }

      // Tower Relic End-of-Turn Passive Effects (Holy Bell Cleanse / Skyfall Enhance / Genesis Heal!)
      if (this.towerRun) {
        if (relicAgg.autoCleanse && this.board) {
          let cleansed = 0;
          for (let r = 0; r < this.board.rows; r++) {
            for (let c = 0; c < this.board.cols; c++) {
              const orb = this.board.grid[r][c];
              if (orb && this.board.hasAnyObstacle(orb)) {
                this.board.clearOrbObstacles(orb);
                const el = this.board.orbElements.get(orb.id);
                if (el) this.board._updateOrbVisual(el, orb);
                cleansed++;
              }
            }
          }
          if (cleansed > 0) {
            this.log(`🔔 【聖光淨化之鐘】淨化盤面 ${cleansed} 顆障礙符石！`, 'heal');
          }
        }
        if (relicAgg.autoEnhanceCount > 0 && this.board) {
          const cands = [];
          for (let r = 0; r < this.board.rows; r++) {
            for (let c = 0; c < this.board.cols; c++) {
              const orb = this.board.grid[r][c];
              if (orb && !orb.enhanced && !this.board.hasAnyObstacle(orb)) cands.push(orb);
            }
          }
          for (let i = cands.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cands[i], cands[j]] = [cands[j], cands[i]];
          }
          cands.slice(0, relicAgg.autoEnhanceCount).forEach((orb) => {
            orb.enhanced = true;
            const el = this.board.orbElements.get(orb.id);
            if (el) this.board._updateOrbVisual(el, orb);
          });
        }
        if (relicAgg.endTurnHealPct > 0) {
          const regen = Math.round(this.maxHp * relicAgg.endTurnHealPct);
          this.hp = Math.min(this.maxHp, this.hp + regen);
          this._updateHpBar();
          this._spawnFloatingText(this.dom.partyRow, `+${regen.toLocaleString()} HP`, 'heal');
        }
      }
      if (this.cnySynergy && this.cnySynergy.endTurnHealPct > 0 && this.hp > 0 && this.hp < this.maxHp) {
        const cnyHeal = Math.round(this.maxHp * this.cnySynergy.endTurnHealPct);
        this.hp = Math.min(this.maxHp, this.hp + cnyHeal);
        this._updateHpBar();
        this._spawnFloatingText(this.dom.partyRow, `🏮天官賜福 +${cnyHeal.toLocaleString()}`, 'heal');
      }

      this.turnCount++;
      this.dom.statTurn.textContent = `${this.turnCount}`;
      if (NS.onboarding && typeof NS.onboarding.syncBattleCoach === 'function') {
        NS.onboarding.syncBattleCoach(this);
      }
      this.busy = false;
      this.battleState = 'player_turn';
      this.board.inputEnabled = true;
    }

    _stopDungeonAdvanceTransition() {
      if (this._dungeonMarchRaf) {
        cancelAnimationFrame(this._dungeonMarchRaf);
        this._dungeonMarchRaf = null;
      }
      if (this.dom.cathedralBg) {
        this.dom.cathedralBg.classList.remove('is-dungeon-advancing');
      }
      if (this.dom.battlefieldStage) {
        this.dom.battlefieldStage.classList.remove('is-dungeon-advancing', 'is-boss-approach');
      }
      if (this.dom.partyRow) {
        this.dom.partyRow.classList.remove('is-marching');
      }
      if (this.dom.dungeonMarchCanvas) {
        this.dom.dungeonMarchCanvas.classList.add('hidden');
      }
      if (this.dom.dungeonMarchBanner) {
        this.dom.dungeonMarchBanner.classList.add('hidden');
        this.dom.dungeonMarchBanner.classList.remove('is-boss-approach');
      }
    }

    async _playDungeonAdvanceTransition(nextWaveIdx) {
      const runId = this.stageRunId;
      const st = this.currentStage;
      const nextWave = st && st.waves ? st.waves[nextWaveIdx] : null;
      const totalWaves = st && st.waves ? st.waves.length : nextWaveIdx + 1;
      const isNextBoss = !!(
        nextWave &&
        (nextWave.isBoss || (nextWave.enemies && nextWave.enemies.some((e) => e.isBoss)))
      );

      this._stopDungeonAdvanceTransition();

      const stageEl = this.dom.battlefieldStage;
      const canvas = this.dom.dungeonMarchCanvas;
      const banner = this.dom.dungeonMarchBanner;
      const bannerText = this.dom.dungeonMarchText;

      if (this.dom.enemiesArea) {
        this.dom.enemiesArea.innerHTML = '';
      }

      // Chapter-aware Gothic dungeon corridor color palettes
      const CHAPTER_PALETTES = [
        { bg: '#0b0918', stone: '#2a2244', edge: '#a78bfa', torch: '#fbbf24', portal: '#fde047', floor: '#18132d' }, // Ch1 Cathedral
        { bg: '#071412', stone: '#18342e', edge: '#34d399', torch: '#a3e635', portal: '#6ee7b7', floor: '#0d221d' }, // Ch2 Yggdrasil
        { bg: '#160908', stone: '#3b1914', edge: '#fb923c', torch: '#f97316', portal: '#fde047', floor: '#240f0c' }, // Ch3 Muspelheim
        { bg: '#081120', stone: '#1b2d4d', edge: '#38bdf8', torch: '#7dd3fc', portal: '#e0f2fe', floor: '#101d35' }, // Ch4 Olympia
        { bg: '#120a1c', stone: '#2e1d47', edge: '#c084fc', torch: '#f472b6', portal: '#e879f9', floor: '#1c102e' }, // Ch5 Void
        { bg: '#181107', stone: '#3d2c12', edge: '#facc15', torch: '#fbbf24', portal: '#fef08a', floor: '#271c0b' }, // Ch6 Sol
        { bg: '#07121b', stone: '#163147', edge: '#22d3ee', torch: '#67e8f9', portal: '#a5f3fc', floor: '#0d2030' }, // Ch7 Abyssal Sea
        { bg: '#140c10', stone: '#351c27', edge: '#f472b6', torch: '#fb7185', portal: '#fbcfe8', floor: '#221219' }, // Ch8 Crimson Keep
        { bg: '#0c101b', stone: '#222b44', edge: '#93c5fd', torch: '#fde047', portal: '#dbeafe', floor: '#151b2d' }, // Ch9 Astral Tower
        { bg: '#140b18', stone: '#341a3f', edge: '#fde047', torch: '#f59e0b', portal: '#fffbeb', floor: '#201028' }  // Ch10 Apex
      ];
      const pal = isNextBoss
        ? { bg: '#16050c', stone: '#3c1020', edge: '#fb7185', torch: '#f43f5e', portal: '#fda4af', floor: '#240914' }
        : (CHAPTER_PALETTES[this.chapterIndex % CHAPTER_PALETTES.length] || CHAPTER_PALETTES[0]);

      if (banner && bannerText) {
        bannerText.textContent = isNextBoss
          ? `突破深淵長廊・逼近魔王殿堂 WAVE ${nextWaveIdx + 1} / ${totalWaves}`
          : `深入區域前進・抵達下一波敵軍 WAVE ${nextWaveIdx + 1} / ${totalWaves}`;
        banner.classList.toggle('is-boss-approach', isNextBoss);
        banner.classList.remove('hidden');
      }

      if (this.dom.cathedralBg) {
        void this.dom.cathedralBg.offsetWidth;
        this.dom.cathedralBg.classList.add('is-dungeon-advancing');
      }
      if (stageEl) {
        stageEl.classList.add('is-dungeon-advancing');
        if (isNextBoss) stageEl.classList.add('is-boss-approach');
      }
      if (this.dom.partyRow) {
        this.dom.partyRow.classList.add('is-marching');
      }

      if (NS.sound && typeof NS.sound.dungeonAdvance === 'function') {
        NS.sound.dungeonAdvance(isNextBoss);
      }

      const duration = isNextBoss ? 1420 : 1280;

      if (!canvas || !stageEl) {
        await sleep(duration);
        if (runId === this.stageRunId) this._stopDungeonAdvanceTransition();
        return;
      }

      const rect = stageEl.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || 620));
      const h = Math.max(160, Math.round(rect.height || 240));
      const dpr = IS_MOBILE_SAFARI_GUARD ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.classList.remove('hidden');
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Load & cache the exact Gemini-painted stage artwork for seamless cinematic zoom-march!
      const bgUrl = this._currentStageBgUrl || 'assets/battle_bg/bg_ch1_ashen.jpg?v=20261227_98';
      if (!this._marchBgCache) this._marchBgCache = {};
      let bgImg = this._marchBgCache[bgUrl];
      if (!bgImg) {
        bgImg = new Image();
        bgImg.src = bgUrl;
        this._marchBgCache[bgUrl] = bgImg;
      }
      if (!bgImg.complete) {
        await new Promise((r) => {
          const timer = setTimeout(r, 320);
          bgImg.addEventListener('load', () => { clearTimeout(timer); r(); }, { once: true });
          bgImg.addEventListener('error', () => { clearTimeout(timer); r(); }, { once: true });
        });
      }

      const drawCover = (img, cx, cy, scale, alphaVal) => {
        if (!img || !img.complete || img.naturalWidth <= 0) return;
        const imgRatio = img.naturalWidth / img.naturalHeight;
        const boxRatio = w / h;
        let dw, dh;
        if (imgRatio > boxRatio) {
          dh = h * scale;
          dw = dh * imgRatio;
        } else {
          dw = w * scale;
          dh = dw / imgRatio;
        }
        ctx.globalAlpha = alphaVal;
        ctx.drawImage(img, cx - dw / 2, cy - dh * 0.44, dw, dh);
      };

      // Seed subtle atmospheric wind motes streaming past during forward sprint
      const motes = [];
      for (let i = 0; i < 36; i++) {
        motes.push({
          angle: (i / 36) * Math.PI * 2 + (i % 5) * 0.14,
          dist0: 0.08 + ((i * 37) % 100) / 118,
          speed: 0.85 + ((i * 19) % 10) * 0.1,
          size: 1.1 + (i % 3) * 0.8,
          warm: i % 3 === 0
        });
      }

      await new Promise((resolve) => {
        const startTs = performance.now();

        const renderFrame = (now) => {
          if (runId !== this.stageRunId) {
            this._stopDungeonAdvanceTransition();
            resolve();
            return;
          }

          const elapsed = now - startTs;
          const t = Math.min(1, elapsed / duration);
          const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const fadeOut = t > 0.82 ? Math.max(0, 1 - (t - 0.82) / 0.18) : 1;
          const alpha = Math.min(1, t / 0.14) * fadeOut;
          const stepBob = Math.sin(t * Math.PI * 4) * (isNextBoss ? 5.5 : 4.2) * (1 - t * 0.35);
          const swayX = Math.sin(t * Math.PI * 2) * 5.0 * (1 - t * 0.4);
          const vx = w * 0.5 + swayX;
          const vy = h * 0.46 + stepBob;

          ctx.save();
          ctx.clearRect(0, 0, w, h);

          // 1. Primary Gemini-painted scenery dollying forward toward the next wave
          const mainScale = 1.04 + ease * (isNextBoss ? 0.48 : 0.38);
          drawCover(bgImg, vx, vy, mainScale, alpha);

          // 2. Soft radial speed-blur echo layer (cinematic dash, zero boxy polygons!)
          const echoScale = mainScale * (1.09 + 0.04 * Math.sin(t * Math.PI));
          drawCover(bgImg, vx, vy, echoScale, alpha * 0.24 * Math.sin(t * Math.PI));

          // 3. Atmospheric horizon glow & top/bottom framing vignette
          const horizGrad = ctx.createRadialGradient(vx, vy * 0.92, 8, vx, vy * 0.92, Math.max(w, h) * 0.62);
          horizGrad.addColorStop(0, isNextBoss ? 'rgba(244, 63, 94, 0.22)' : 'rgba(255, 244, 210, 0.16)');
          horizGrad.addColorStop(0.55, isNextBoss ? 'rgba(136, 19, 55, 0.14)' : 'rgba(120, 148, 200, 0.06)');
          horizGrad.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
          ctx.globalAlpha = alpha;
          ctx.fillStyle = horizGrad;
          ctx.fillRect(0, 0, w, h);

          // 4. Subtle wind streaks & floating embers/dust rushing past camera
          for (const m of motes) {
            const p = (m.dist0 + t * m.speed * 1.4) % 1;
            const r1 = Math.pow(p, 1.8) * Math.max(w, h) * 0.72;
            const r0 = Math.max(4, r1 - (8 + p * 26));
            ctx.strokeStyle = isNextBoss
              ? (m.warm ? '#fb7185' : '#fda4af')
              : (m.warm ? pal.torch : '#e2e8f0');
            ctx.globalAlpha = alpha * Math.sin(p * Math.PI) * 0.56;
            ctx.lineWidth = m.size * (0.45 + p * 0.8);
            ctx.beginPath();
            ctx.moveTo(vx + Math.cos(m.angle) * r0, vy + Math.sin(m.angle) * r0 * 0.62);
            ctx.lineTo(vx + Math.cos(m.angle) * r1, vy + Math.sin(m.angle) * r1 * 0.62);
            ctx.stroke();
          }

          // 5. Seamless arrival burst transitioning into the next enemy wave
          if (t > 0.74) {
            const flashP = Math.sin(((t - 0.74) / 0.26) * Math.PI);
            ctx.globalAlpha = flashP * (isNextBoss ? 0.34 : 0.24);
            ctx.fillStyle = isNextBoss ? '#fda4af' : '#fff8dc';
            ctx.fillRect(0, 0, w, h);
          }

          ctx.restore();

          if (t < 1) {
            this._dungeonMarchRaf = requestAnimationFrame(renderFrame);
          } else {
            this._stopDungeonAdvanceTransition();
            resolve();
          }
        };

        this._dungeonMarchRaf = requestAnimationFrame(renderFrame);
      });
    }

    async _handleWaveCleared() {
      const runId = this.stageRunId;
      const st = this.currentStage;
      if (this.waveIndex + 1 < st.waves.length) {
        const nextWave = st.waves[this.waveIndex + 1];
        const isNextBoss = !!(
          nextWave &&
          (nextWave.isBoss || (nextWave.enemies && nextWave.enemies.some((e) => e.isBoss)))
        );
        this.log(
          isNextBoss
            ? '🔥 本波敵人全數擊破，穿越深淵長廊逼近魔王殿堂！'
            : '✨ 本波敵人全數擊破，沿著地城廊道邁向下一波！',
          'gold'
        );
        await this._playDungeonAdvanceTransition(this.waveIndex + 1);
        if (runId !== this.stageRunId) return;
        await this.loadWave(this.waveIndex + 1);
      } else {
        // Endless Aether Spire (無盡星穹塔 30 層 Roguelike) Progression & 3-Choice Relic Draft!
        if (this.towerRun && st.isTowerFloor) {
          const clearedFloor = this.towerRun.floor || 1;
          const maxF = this.towerRun.maxFloors || NS.TOWER_MAX_FLOORS || 30;
          const clearBonus = st.clearExp || 800;
          const stoneReward = st.floorStones || 2;
          this.runStonesGained = stoneReward;
          this.magicStones += stoneReward;
          if (clearedFloor % 5 === 0 && NS.CardAscension) {
            const extraMats = clearedFloor >= 25 ? 5 : clearedFloor >= 15 ? 3 : 2;
            NS.CardAscension.addStones(extraMats);
            NS.CardAscension.addCraftMats(extraMats);
            if (NS.showToast) NS.showToast(`🗼 突破星穹塔第 ${clearedFloor} 層魔王！加贈 昇華魂石+${extraMats}・龍刻熔石+${extraMats}！`, 'gold', 3000);
          }
          if (clearedFloor > (this.towerBestFloor || 0)) {
            this.towerBestFloor = clearedFloor;
          }
          this._saveMagicStones();
          this._writeSaveSlot();
          this._updateBackpackBadges();
          this.log(`🗼 突破無盡星穹塔第 ${clearedFloor}/${maxF} 層！全隊 +${clearBonus.toLocaleString()} EXP、獲得 💎 +${stoneReward} 魔法石！`, 'gold');
          this.awardPartyExp(clearBonus, '');

          if (clearedFloor < maxF) {
            this._openTowerRelicDraft(clearedFloor, stoneReward);
            return;
          } else {
            // Floor 15 Grand Spire Conquest Victory!
            if (NS.sound && typeof NS.sound.bossVictoryFanfare === 'function') {
              NS.sound.bossVictoryFanfare();
            } else {
              NS.sound.victory();
            }
            this._showResultModal(true);
            return;
          }
        }

        const clearBonus = st.clearExp || 250;
        const prev = this.clearedChapters[st.id];
        const stoneReward = st.isSpecial
          ? (prev ? (st.repeatClearStones || 2) : (st.firstClearStones || 5))
          : (prev ? 2 : (st.isBossStage ? 10 : 5));
        this.runStonesGained = stoneReward;
        this.magicStones += stoneReward;
        this._saveMagicStones();
        this._updateBackpackBadges();

        this.log(`🏆 過關獎勵：全隊 +${clearBonus.toLocaleString()} EXP、獲得 💎 +${stoneReward} 顆星穹魔法石！`, 'gold');
        this.awardPartyExp(clearBonus, '');

        this.clearedChapters[st.id] = {
          maxCombo: Math.max(prev ? prev.maxCombo : 0, this.maxComboRecord),
          clearedAt: Date.now()
        };
        if (st.isCnyEvent && NS.CnyEvent && typeof NS.CnyEvent.recordClear === 'function') {
          NS.CnyEvent.recordClear(st.id, this);
        }
        if (st.isSeriesPack && NS.SeriesEngine && typeof NS.SeriesEngine.recordClear === 'function') {
          NS.SeriesEngine.recordClear(st.id);
        }
        this._saveProgress();
        if (NS.onboarding && typeof NS.onboarding.onStageCleared === 'function') {
          NS.onboarding.onStageCleared(this, st);
        }
        const isBossWin = !!(st.isBossStage || this.specialStageId === 'special_hell_dragon');
        if (isBossWin && NS.sound && typeof NS.sound.bossVictoryFanfare === 'function') {
          NS.sound.bossVictoryFanfare();
        } else {
          NS.sound.victory();
        }
        if (st.isCnyEvent && this.stageStoryEnabled && typeof NS.getCnyOutroStory === 'function') {
          const outroPack = NS.getCnyOutroStory(st.id);
          if (outroPack && Array.isArray(outroPack.slides) && outroPack.slides.length > 0) {
            this._openStorySequence(outroPack.banner, outroPack.slides, {
              bgUrl: outroPack.bgUrl || 'assets/battle_bg/bg_cny_palace.jpg',
              bgmKey: outroPack.bgmKey || 'cny_normal',
              theme: outroPack.theme || 'embers',
              isOutro: true,
              onComplete: () => this._showResultModal(true)
            });
            return;
          }
        }
        if (st.isSeriesPack && this.stageStoryEnabled && NS.SeriesEngine && typeof NS.SeriesEngine.getOutroStory === 'function') {
          const sOutro = NS.SeriesEngine.getOutroStory(st.id);
          if (sOutro && Array.isArray(sOutro.slides) && sOutro.slides.length > 0) {
            this._openStorySequence(sOutro.banner, sOutro.slides, {
              bgUrl: sOutro.bgUrl || st.bgUrl || null,
              bgmKey: sOutro.bgmKey || null,
              theme: sOutro.theme || 'holy',
              isOutro: true,
              onComplete: () => this._showResultModal(true)
            });
            return;
          }
        }
        this._showResultModal(true);
      }
    }

    _cancelResultAutoReturn() {
      if (this._resultAutoReturnTimer) {
        clearInterval(this._resultAutoReturnTimer);
        this._resultAutoReturnTimer = null;
      }
      this._resultAutoReturnPaused = false;
      if (this.dom.resultAutoReturnBar) {
        this.dom.resultAutoReturnBar.classList.add('hidden');
      }
    }

    _toggleResultAutoReturnPause() {
      if (!this._resultAutoReturnTimer) return;
      this._resultAutoReturnPaused = !this._resultAutoReturnPaused;
      if (this.dom.btnResultPauseAuto) {
        this.dom.btnResultPauseAuto.textContent = this._resultAutoReturnPaused ? '繼續倒數' : '暫停倒數';
      }
      if (this._resultAutoReturnPaused && this.dom.resultAutoReturnText) {
        this.dom.resultAutoReturnText.textContent = '已暫停自動返回（隨時點下方按鈕回世界地圖）';
      }
      NS.sound.starClick();
    }

    _startResultAutoReturn(totalSeconds, isBossVictory, isVictory) {
      this._cancelResultAutoReturn();
      if (!this.dom.resultAutoReturnBar) return;
      const totalMs = Math.max(1500, totalSeconds * 1000);
      let remainingMs = totalMs;
      this._resultAutoReturnPaused = false;
      this.dom.resultAutoReturnBar.classList.remove('hidden');
      if (this.dom.btnResultPauseAuto) this.dom.btnResultPauseAuto.textContent = '暫停倒數';

      const renderTick = () => {
        const secLeft = Math.max(1, Math.ceil(remainingMs / 1000));
        const pct = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
        if (this.dom.resultAutoReturnFill) this.dom.resultAutoReturnFill.style.width = `${pct.toFixed(1)}%`;
        if (this.dom.resultAutoReturnText && !this._resultAutoReturnPaused) {
          this.dom.resultAutoReturnText.textContent = isBossVictory
            ? `魔王討伐大捷特效演出中・${secLeft} 秒後自動返回世界地圖`
            : isVictory
              ? `通關完成・${secLeft} 秒後自動返回世界地圖（不自動接續下一關）`
              : `關卡結束・${secLeft} 秒後自動返回世界地圖`;
        }
      };
      renderTick();

      this._resultAutoReturnTimer = setInterval(() => {
        if (this._resultAutoReturnPaused) return;
        if (!this.dom.resultModal || this.dom.resultModal.classList.contains('hidden')) {
          this._cancelResultAutoReturn();
          return;
        }
        remainingMs -= 100;
        if (remainingMs <= 0) {
          this._returnToWorldMapAfterStage();
          return;
        }
        renderTick();
      }, 100);
    }

    _returnToWorldMapAfterStage() {
      this._cancelResultAutoReturn();
      this._stopVictoryVfx();
      if (this.dom.resultModal) {
        this.dom.resultModal.classList.add('hidden');
        this.dom.resultModal.classList.remove('is-boss-victory');
      }
      if (this.dom.resultModalCard) {
        this.dom.resultModalCard.classList.remove('is-boss-victory');
      }
      // Show the appropriate realm on the World Map overview (never auto-continue next stage!)
      this.worldMapRealm = this.chapterIndex >= 5 ? 1 : 0;
      this.mapSubView = 'overview';
      this.openHubModal('map');
    }

    _stopVictoryVfx() {
      if (this._victoryVfxRaf) {
        cancelAnimationFrame(this._victoryVfxRaf);
        this._victoryVfxRaf = null;
      }
      if (this._victoryVfxResize) {
        window.removeEventListener('resize', this._victoryVfxResize);
        this._victoryVfxResize = null;
      }
      const canvas = this.dom.victoryVfxCanvas;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.width = 1;
        canvas.height = 1;
      }
      if (this.dom.victoryFlashBurst) {
        this.dom.victoryFlashBurst.classList.remove('is-flashing');
      }
    }

    _startVictoryVfx(isBossVictory) {
      this._stopVictoryVfx();
      const canvas = this.dom.victoryVfxCanvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      this._victoryVfxResize = resize;
      window.addEventListener('resize', resize);

      const particles = [];
      const petals = [];
      const shockwaves = [];
      const startTime = performance.now();
      let lastFirework = 0;

      const bossColors = ['#fef08a', '#facc15', '#fb923c', '#e879f9', '#38bdf8', '#ffffff'];
      const stdColors = ['#fef08a', '#fde047', '#bae6fd', '#ffffff'];

      const spawnFirework = (cx, cy, count = 42, speedScale = 1) => {
        const palette = isBossVictory ? bossColors : stdColors;
        const primary = palette[Math.floor(Math.random() * palette.length)];
        shockwaves.push({ x: cx, y: cy, r: 10, maxR: isBossVictory ? 210 : 120, alpha: 0.9, color: primary });
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
          const spd = (2.2 + Math.random() * 5.8) * speedScale;
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 0.6,
            r: 1.8 + Math.random() * 3.4,
            alpha: 1,
            decay: 0.011 + Math.random() * 0.012,
            color: i % 3 === 0 ? '#ffffff' : palette[Math.floor(Math.random() * palette.length)],
            gravity: 0.065,
            star: i % 4 === 0
          });
        }
      };

      // Initial grand burst!
      if (isBossVictory) {
        if (this.dom.victoryFlashBurst) {
          this.dom.victoryFlashBurst.classList.remove('is-flashing');
          void this.dom.victoryFlashBurst.offsetWidth;
          this.dom.victoryFlashBurst.classList.add('is-flashing');
        }
        shockwaves.push({ x: canvas.width * 0.5, y: canvas.height * 0.46, r: 24, maxR: Math.max(canvas.width, canvas.height) * 0.72, alpha: 0.95, color: '#fef08a' });
        shockwaves.push({ x: canvas.width * 0.5, y: canvas.height * 0.46, r: 12, maxR: Math.max(canvas.width, canvas.height) * 0.54, alpha: 0.85, color: '#c084fc' });
        spawnFirework(canvas.width * 0.22, canvas.height * 0.28, 46, 1.15);
        spawnFirework(canvas.width * 0.78, canvas.height * 0.28, 46, 1.15);
        for (let i = 0; i < 65; i++) {
          petals.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 1.4,
            vy: -(0.7 + Math.random() * 1.8),
            size: 4 + Math.random() * 6,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.08,
            color: bossColors[Math.floor(Math.random() * bossColors.length)],
            alpha: 0.45 + Math.random() * 0.5
          });
        }
      } else {
        spawnFirework(canvas.width * 0.5, canvas.height * 0.34, 28, 0.85);
        for (let i = 0; i < 28; i++) {
          petals.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.7,
            vy: -(0.5 + Math.random() * 1.1),
            size: 3 + Math.random() * 4,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.05,
            color: stdColors[Math.floor(Math.random() * stdColors.length)],
            alpha: 0.35 + Math.random() * 0.45
          });
        }
      }

      const drawStar = (x, y, r, color, alpha) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? r * 2.1 : r * 0.65;
          const a = (i * Math.PI) / 4;
          const px = x + Math.cos(a) * rad;
          const py = y + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      const render = (now) => {
        const elapsed = (now - startTime) / 1000;
        const W = canvas.width;
        const H = canvas.height;
        const cx = W * 0.5;
        const cy = H * 0.46;

        ctx.clearRect(0, 0, W, H);

        // 1. Volumetric Golden / Violet Victory God-Rays
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(elapsed * (isBossVictory ? 0.22 : 0.1));
        const rayCount = isBossVictory ? 14 : 8;
        const maxRayLen = Math.hypot(W, H) * 0.75;
        for (let i = 0; i < rayCount; i++) {
          const ang = (Math.PI * 2 * i) / rayCount;
          ctx.save();
          ctx.rotate(ang);
          const grad = ctx.createLinearGradient(0, 0, maxRayLen, 0);
          if (isBossVictory) {
            grad.addColorStop(0, i % 2 === 0 ? 'rgba(254, 240, 138, 0.24)' : 'rgba(192, 132, 252, 0.18)');
            grad.addColorStop(0.55, i % 2 === 0 ? 'rgba(250, 204, 21, 0.08)' : 'rgba(168, 85, 247, 0.06)');
          } else {
            grad.addColorStop(0, 'rgba(254, 240, 138, 0.12)');
            grad.addColorStop(0.55, 'rgba(250, 204, 21, 0.04)');
          }
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(maxRayLen, -42);
          ctx.lineTo(maxRayLen, 42);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();

        // 2. Boss-Only Rotating Sacred Seal Liberation Mandala
        if (isBossVictory) {
          const ringR = Math.min(W, H) * 0.36;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-elapsed * 0.28);
          ctx.strokeStyle = 'rgba(254, 240, 138, 0.32)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, ringR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.setLineDash([12, 10]);
          ctx.strokeStyle = 'rgba(232, 121, 249, 0.34)';
          ctx.beginPath();
          ctx.arc(0, 0, ringR * 0.86, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // 8-point sacred starlight polygon
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.24)';
          ctx.lineWidth = 1.6;
          for (let k = 0; k < 2; k++) {
            ctx.save();
            ctx.rotate((k * Math.PI) / 4);
            ctx.strokeRect(-ringR * 0.62, -ringR * 0.62, ringR * 1.24, ringR * 1.24);
            ctx.restore();
          }
          ctx.restore();

          // Launch continuous celebratory fireworks around the victory frame!
          if (now - lastFirework > 680) {
            lastFirework = now;
            const fx = Math.random() < 0.5
              ? W * (0.08 + Math.random() * 0.2)
              : W * (0.72 + Math.random() * 0.2);
            const fy = H * (0.14 + Math.random() * 0.48);
            spawnFirework(fx, fy, 36, 0.95);
          }
        }

        // 3. Shockwave Rings
        for (let i = shockwaves.length - 1; i >= 0; i--) {
          const sw = shockwaves[i];
          sw.r += (sw.maxR - sw.r) * 0.085 + 3;
          sw.alpha -= 0.022;
          if (sw.alpha <= 0) {
            shockwaves.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = Math.max(0, sw.alpha);
          ctx.strokeStyle = sw.color;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // 4. Rising Confetti Petals & Golden Embers
        for (const p of petals) {
          p.x += p.vx + Math.sin(elapsed * 2 + p.rot) * 0.35;
          p.y += p.vy;
          p.rot += p.vrot;
          if (p.y < -20) {
            p.y = H + 20;
            p.x = Math.random() * W;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.6, -p.size * 0.32, p.size * 1.2, p.size * 0.64);
          ctx.restore();
        }

        // 5. Firework Spark Particles
        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.vy += pt.gravity;
          pt.vx *= 0.985;
          pt.alpha -= pt.decay;
          if (pt.alpha <= 0) {
            particles.splice(i, 1);
            continue;
          }
          if (pt.star) {
            drawStar(pt.x, pt.y, pt.r, pt.color, pt.alpha);
          } else {
            ctx.save();
            ctx.globalAlpha = Math.max(0, pt.alpha);
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        this._victoryVfxRaf = requestAnimationFrame(render);
      };

      this._victoryVfxRaf = requestAnimationFrame(render);
    }

    _getNextStageTarget() {
      if (this.specialStageId || this.towerRun) return null;
      const ch = this.currentChapter;
      if (!ch || !Array.isArray(ch.stages)) return null;
      if (this.stageIndex + 1 < ch.stages.length) {
        return {
          chapterIdx: this.chapterIndex,
          stageIdx: this.stageIndex + 1,
          shortCode: `${this.chapterIndex + 1}-${this.stageIndex + 2}`,
          isSameChapter: true
        };
      }
      if (this.chapterIndex + 1 < (NS.CHAPTERS ? NS.CHAPTERS.length : 0)) {
        return {
          chapterIdx: this.chapterIndex + 1,
          stageIdx: 0,
          shortCode: `${this.chapterIndex + 2}-1`,
          isSameChapter: false
        };
      }
      return null;
    }

    _showResultModal(isVictory) {
      this.busy = true;
      this.battleState = isVictory ? 'victory' : 'defeat';
      this.board.inputEnabled = false;
      const lostCardsOnDefeat = isVictory
        ? (this._commitRunDroppedCards(), 0)
        : this._discardRunDroppedCards();
      if (NS.bgm) {
        NS.bgm.setTensionMode(false);
        if (isVictory) {
          NS.bgm.setTrack('victory', 0, -1);
        }
      }
      const ch = this.currentChapter;
      const st = this.currentStage;
      const isBossVictory = !!(isVictory && (st.isBossStage || this.specialStageId === 'special_hell_dragon'));

      if (this.dom.resultModal) {
        this.dom.resultModal.classList.toggle('is-boss-victory', isBossVictory);
      }
      if (this.dom.resultModalCard) {
        this.dom.resultModalCard.classList.toggle('is-boss-victory', isBossVictory);
      }

      // Grand Boss Conquest Victory Emblem Banner
      if (this.dom.resultBossConquest) {
        this.dom.resultBossConquest.classList.add('hidden');
      }

      const rankRibbon = document.getElementById('result-rank-ribbon');
      const rankBadge = document.getElementById('result-rank-badge');
      const rankLabel = document.getElementById('result-rank-label');
      if (rankRibbon && rankBadge && rankLabel) {
        if (isVictory) {
          const rankLetter = this.maxComboRecord >= 8 || this.turnCount <= 5
            ? 'S'
            : this.maxComboRecord >= 5 || this.turnCount <= 9
              ? 'A'
              : 'B';
          const rankDesc = rankLetter === 'S'
            ? 'PERFECT VICTORY・神級連擊凱旋'
            : rankLetter === 'A'
              ? 'GREAT VICTORY・輝煌勝利'
              : 'STAGE CLEAR・試煉通關';
          rankRibbon.className = `result-rank-ribbon rank-${rankLetter.toLowerCase()}`;
          rankBadge.textContent = rankLetter;
          rankLabel.textContent = rankDesc;
        } else {
          rankRibbon.className = 'result-rank-ribbon rank-defeat';
          rankBadge.textContent = '敗';
          rankLabel.textContent = 'CHALLENGE FAILED・重整旗鼓';
        }
      }

      this.dom.resultTitle.textContent = isBossVictory
        ? `${st.shortTitle} 魔王討伐勝利`
        : isVictory
          ? `${st.shortTitle} 通關勝利`
          : `${st.shortTitle} 挑戰失敗`;
      this.dom.resultTitle.className = isVictory ? 'result-title victory' : 'result-title defeat';
      const nextTarget = isVictory ? this._getNextStageTarget() : null;
      if (this.dom.resultSubtitle) {
        if (isVictory) {
          this.dom.resultSubtitle.textContent = '';
          this.dom.resultSubtitle.classList.add('hidden');
        } else {
          // P1 Smart Contextual Defeat Diagnosis
          const killer = (this.enemies || []).find((e) => e && e.alive && e.shield) || (this.enemies || []).find((e) => e && e.alive);
          let diag = '可前往「背包融合／昇華突破」提升隊伍戰力，或點選敵人查看護盾對策後再戰！';
          if (killer && killer.shield) {
            const s = killer.shield;
            if (s.type === 'combo' || s.type === 'monochrome') {
              diag = `💡 戰術提示：【${killer.name}】持有「${s.label}」，建議拖曳時觀察盤面上方達標徽章，並搭配加康主動技或角色珠破盾！`;
            } else if (s.type === 'clear_all_el') {
              diag = `💡 戰術提示：【${killer.name}】持有「${s.label}」，轉珠時注意盤面上方殘珠計數歸 0 即可一舉破防！`;
            } else if (s.type === 'puzzle') {
              diag = `💡 戰術提示：【${killer.name}】持有「${s.label}」，可開啟轉珠/轉色技填滿發光拼圖框破防！`;
            } else {
              diag = `💡 戰術提示：【${killer.name}】持有「${s.label}」，建議調整對應破盾隊員或昇華強化後再挑戰！`;
            }
          }
          this.dom.resultSubtitle.textContent = diag;
          this.dom.resultSubtitle.classList.remove('hidden');
        }
      }
      if (this.currentStage && this.currentStage.isRaidDummy && this._raidLastResult) {
        const rr = this._raidLastResult;
        this.dom.resultTitle.textContent = `星穹魔像打樁・${rr.tier.label}`;
        this.dom.resultSubtitle.textContent = rr.alreadyClaimedThisWeek
          ? `${rr.isNewRecord ? '👑 刷新個人歷史新高紀錄！' : '本週段位獎已領取，可持續調校隊伍挑戰 EX 創世級！'}`
          : `🎁 本週首次段位獎勵：魔法石 +${rr.magic}・昇華魂石 +${rr.stones}・龍刻熔石 +${rr.craftMats}`;
        this.dom.resultSubtitle.classList.remove('hidden');
        this.dom.resultStats.innerHTML = `
          <div class="rs-card">
            <div class="rs-ico-wrap"><img class="rs-ico-img" src="assets/victory_ui/vic_ico_crossed_swords.webp?v=20261227_92" alt="" draggable="false" loading="lazy" decoding="async" /></div>
            <span class="rs-lbl">5回合總傷</span>
            <b>${rr.dmg.toLocaleString()}</b>
          </div>
          <div class="rs-card">
            <div class="rs-ico-wrap"><img class="rs-ico-img" src="assets/victory_ui/vic_ico_lightning.webp?v=20261227_92" alt="" draggable="false" loading="lazy" decoding="async" /></div>
            <span class="rs-lbl">單回合極限</span>
            <b>${rr.peak.toLocaleString()}</b>
          </div>
          <div class="rs-card">
            <div class="rs-ico-wrap"><img class="rs-ico-img" src="assets/victory_ui/vic_ico_diamond.webp?v=20261227_92" alt="" draggable="false" loading="lazy" decoding="async" /></div>
            <span class="rs-lbl">綜合評等</span>
            <b>${rr.tier.label}</b>
          </div>
        `;
      } else {
        this.dom.resultStats.innerHTML = `
        <div class="rs-card">
          <div class="rs-ico-wrap"><img class="rs-ico-img" src="assets/victory_ui/vic_ico_crossed_swords.webp?v=20261227_92" alt="" draggable="false" loading="lazy" decoding="async" /></div>
          <span class="rs-lbl">通關回合</span>
          <b>${this.turnCount} 回合</b>
        </div>
        <div class="rs-card">
          <div class="rs-ico-wrap"><img class="rs-ico-img" src="assets/victory_ui/vic_ico_lightning.webp?v=20261227_92" alt="" draggable="false" loading="lazy" decoding="async" /></div>
          <span class="rs-lbl">最高連擊</span>
          <b>${this.maxComboRecord} Combo</b>
        </div>
        <div class="rs-card">
          <div class="rs-ico-wrap"><img class="rs-ico-img" src="assets/victory_ui/vic_ico_diamond.webp?v=20261227_92" alt="" draggable="false" loading="lazy" decoding="async" /></div>
          <span class="rs-lbl">戰利經驗</span>
          <b>+${this.runExpGained.toLocaleString()}${isVictory && this.runStonesGained > 0 ? `・+${this.runStonesGained}石` : ''}</b>
        </div>
      `;
      }
      // Stage C: 3-Star Challenge Evaluation & First-Time Star Milestone Magic Stones!
      if (isVictory && !this.towerRun && st && st.id) {
        this._loadStageStars();
        const turnGoal = (st.isBossStage || this.stageIndex === 8) ? 12 : 8;
        const comboGoal = this.chapterIndex >= 5 ? 7 : 6;
        const c1 = true;
        const c2 = this.turnCount <= turnGoal;
        const c3 = this.maxComboRecord >= comboGoal;
        const earnedNow = (c1 ? 1 : 0) + (c2 ? 1 : 0) + (c3 ? 1 : 0);
        const prevBest = Number(this.stageStars[st.id] || 0);
        let newStarStones = 0;
        if (earnedNow > prevBest) {
          newStarStones = earnedNow - prevBest;
          this.stageStars[st.id] = earnedNow;
          this._saveStageStars();
          this.magicStones = (this.magicStones || 0) + newStarStones;
          if (typeof this._saveMagicStones === 'function') this._saveMagicStones();
          if (typeof this._updateBackpackBadges === 'function') this._updateBackpackBadges();
        }
        const starBox = document.createElement('div');
        starBox.className = 'result-star-challenges';
        starBox.innerHTML = `
          <div class="rsc-head">
            <span class="rsc-stars">${'★'.repeat(earnedNow)}${'☆'.repeat(3 - earnedNow)}</span>
            <strong>${earnedNow === 3 ? '完美三星達成！' : `三星挑戰 ${earnedNow}/3`}</strong>
            ${newStarStones > 0 ? `<em class="rsc-bonus">首次達成 +${newStarStones} 魔法石</em>` : ''}
          </div>
          <div class="rsc-grid">
            <span class="${c1 ? 'is-ok' : ''}">${c1 ? '★' : '☆'} 通關勝利</span>
            <span class="${c2 ? 'is-ok' : ''}">${c2 ? '★' : '☆'} ${turnGoal} 回合內</span>
            <span class="${c3 ? 'is-ok' : ''}">${c3 ? '★' : '☆'} 達 ${comboGoal}+ Combo</span>
          </div>
        `;
        this.dom.resultStats.appendChild(starBox);
      }
      if (isVictory && this.runDroppedCards.length > 0) {
        this.dom.resultDrops.classList.remove('hidden');
        this.dom.resultDrops.innerHTML = `
          <div class="rd-title">
            <img class="rd-title-ico" src="assets/settings_ui/set_ico_cards.webp?v=20261227_90" alt="" draggable="false" loading="lazy" decoding="async" />
            <span>本關成功捕獲卡片（共 ${this.runDroppedCards.length} 張，已收入背包！）</span>
          </div>
          <div class="rd-list">${this.runDroppedCards
            .map((c) => {
              const artSrc = c.portrait || (typeof NS.getCardThumbUrl === 'function' ? NS.getCardThumbUrl(c.portrait) : '');
              const rarityRaw = String(c.rarity || 'SR').toUpperCase();
              const isBG = rarityRaw.includes('黑金') || rarityRaw.includes('BLACK') || c.tier === 'blackgold';
              const isSSR = !isBG && (rarityRaw.includes('SSR') || rarityRaw.includes('UR') || rarityRaw.includes('6'));
              const tierCls = isBG ? 'is-tier-bg' : isSSR ? 'is-tier-ssr' : 'is-tier-std';
              return `<div class="rd-chip ${tierCls}" title="${c.name} (${c.rarity || ''})"><div class="rd-card-frame"><img src="${artSrc}" alt="${c.name}" loading="lazy" decoding="async" /><span class="rd-rarity-pill">${c.rarity || 'SR'}</span><div class="rd-card-sheen" aria-hidden="true"></div></div><b>${c.name}</b></div>`;
            })
            .join('')}</div>
        `;
      } else if (!isVictory && lostCardsOnDefeat > 0) {
        this.dom.resultDrops.classList.remove('hidden');
        this.dom.resultDrops.innerHTML = `
          <div class="rd-title" style="color:#fca5a5;">
            <img class="rd-title-ico" src="assets/settings_ui/set_ico_cards.webp?v=20261227_90" alt="" draggable="false" loading="lazy" decoding="async" />
            <span>挑戰失敗：本局中途掉落的 ${lostCardsOnDefeat} 張卡片未保留（通關勝利後方可獲得）</span>
          </div>
        `;
      } else {
        this.dom.resultDrops.classList.add('hidden');
        this.dom.resultDrops.innerHTML = '';
      }
      this.dom.resultGrowth.innerHTML = this.heroes
        .map((h) => {
          const startLv = this.runStartLevels[h.id] || h.level;
          const up = h.level > startLv;
          const isMax = h.level >= NS.MAX_LEVEL;
          const nextReq = NS.getExpForNextLevel(h.level);
          const pct = isMax ? 100 : Math.min(100, (h.exp / nextReq) * 100);
          const thumbSrc = (typeof NS.getCardThumbUrl === 'function' ? NS.getCardThumbUrl(h.portrait) : h.portrait) || h.portrait;
          return `
            <div class="growth-hero-pill ${up ? 'leveled' : ''}">
              <div class="growth-avatar-wrap"><img src="${thumbSrc}" alt="${h.shortName}" loading="lazy" decoding="async" /></div>
              <div class="growth-meta">
                <div class="growth-name">${h.shortName}</div>
                <div class="growth-lv">${up ? `Lv.${startLv} → <b>Lv.${h.level}</b>` : `Lv.${h.level}${isMax ? ' MAX' : ''}`}</div>
                <div class="growth-bar"><div style="width:${pct}%"></div></div>
              </div>
            </div>
          `;
        })
        .join('');
      // Cancel & hide any countdown bar so players can inspect rewards at their own pace!
      this._cancelResultAutoReturn();
      if (nextTarget && this.dom.btnResultNext) {
        const nextLbl = document.getElementById('btn-result-next-label');
        if (nextLbl) {
          nextLbl.textContent = `繼續闖關 (${nextTarget.shortCode})`;
        } else {
          this.dom.btnResultNext.textContent = `繼續闖關 (${nextTarget.shortCode})`;
        }
        this.dom.btnResultNext.classList.remove('hidden');
        if (this.dom.btnResultChapters) {
          this.dom.btnResultChapters.classList.remove('gold-btn');
          this.dom.btnResultChapters.classList.add('secondary-btn');
        }
      } else {
        if (this.dom.btnResultNext) this.dom.btnResultNext.classList.add('hidden');
        if (this.dom.btnResultChapters) {
          this.dom.btnResultChapters.classList.add('gold-btn');
          this.dom.btnResultChapters.classList.remove('secondary-btn');
        }
      }
      this.dom.resultModal.classList.remove('hidden');

      if (isVictory) {
        this._startVictoryVfx(isBossVictory);
      } else {
        this._stopVictoryVfx();
      }
    }

    /* =======================================================
       Visual FX Helpers (10-Style Lively Character Normal Attack VFX!)
       ======================================================= */
    _getAttackStyleLabel(style) {
      const labels = {
        sword_qi: '⚔ 拔劍聖光劍氣',
        sword_swing: '🗡 刀劍揮舞連砍',
        laser_cannon: '☄ 星穹重型激光炮',
        laser_gun: '🔫 高速連發雷射槍',
        magic_bubble: '🫧 夢幻魔法泡泡',
        pierce: '🔱 雷霆戰槍突刺',
        clock_gear: '⚙ 時空齒輪星彈',
        petal_arrow: '🌸 飛花靈箭連射',
        flame: '🔥 烈焰隕石爆擊',
        claw: '🐉 魔龍巨爪撕裂',
        bite: '🐺 狂獸獠牙撕咬'
      };
      return labels[style] || '🗡 刀劍揮舞連砍';
    }

    _resolveHeroAttackStyle(hero) {
      if (!hero) return 'sword_swing';
      if (hero.customAtkStyle) return hero.customAtkStyle;
      const id = hero.id || '';
      const name = hero.name || '';

      // 1. ⚔ 拔劍揮出劍氣 (Unsheath & Flying Sword Qi Wave)
      const swordQiIds = new Set([
        'arthur', 'card_bg_excalibur', 'card_bg_lucifer_fallen',
        'card_mob_dullahan', 'card_mob_ignis_knight'
      ]);
      // 2. 🗡 刀劍揮舞連砍 (Physical Swinging Sword/Katana Twin Slash)
      const swordSwingIds = new Set([
        'asura', 'card_demon_belial', 'card_bg_surtur', 'card_mob_mantis'
      ]);
      // 3. 🫧 夢幻魔法泡泡 (Iridescent Magic Bubble Volley & Pop)
      const bubbleIds = new Set([
        'elise', 'card_bg_undine_queen', 'card_mob_siren', 'card_mob_jelly_queen',
        'card_mob_yukionna', 'card_ice_slime', 'card_slime', 'card_mob_ice_slime'
      ]);
      // 4. 🔱 雷霆戰槍突刺 (Winged Spear/Halberd Thrust)
      const pierceIds = new Set([
        'thor', 'card_bg_brunhild', 'card_bg_odin', 'card_bg_poseidon',
        'card_mob_tide_knight'
      ]);
      // 5. ☄ 重型星穹激光炮 (Heavy Sci-Fi Plasma Laser Cannon)
      const laserCannonIds = new Set([
        'card_mech_aegis', 'card_bg_zeus', 'card_bg_hyperion_mech',
        'card_bg_world_mech', 'card_mob_solar_chariot', 'card_rune_golem'
      ]);
      // 6. 🔫 高速連發雷射槍 (Rapid-Fire 4-Round Laser Gun)
      const laserGunIds = new Set([
        'card_mob_clockwork', 'card_mob_druid_mech', 'card_bg_metatron',
        'card_mob_seraph_guard', 'card_mob_star_owl'
      ]);
      // 7. 🌸 飛花靈箭連射 (Elven Spirit Bow & Swirling Petals)
      const petalArrowIds = new Set([
        'card_fairy_titania', 'card_bg_artemis', 'card_bg_gaia',
        'card_bg_oberon', 'card_mob_alraune_witch'
      ]);
      // 8. ⚙ 時空齒輪星彈 (Spinning Arcane Clockwork Gears & Sigil)
      const clockGearIds = new Set([
        'chronos', 'card_human_merlin', 'card_bg_uranus', 'card_mob_morgan_witch',
        'card_lich', 'card_beholder', 'card_boss_dracula', 'card_boss_lilith'
      ]);
      // 9. 🔥 烈焰隕石爆擊 (Twin Spiraling Meteor Fireballs)
      const flameIds = new Set([
        'card_boss_bahamut', 'card_bg_amaterasu', 'card_bg_ignis_dragon', 'card_bg_suzaku',
        'card_mob_phoenix', 'card_mob_kyubi_fox', 'card_mob_ifrit_titan', 'card_mob_cerberus',
        'card_hellhound', 'card_flame_dragon', 'card_mob_garuda_fire', 'card_mob_magma_beetle'
      ]);
      // 10. 🐉 魔龍巨爪撕裂 (5-Claw Savage Dragon Rip)
      const clawIds = new Set([
        'fafnir', 'card_dragon_quetzal',
        'card_bg_byakko', 'card_bg_seiryu', 'card_bg_cocytus',
        'card_boss_lucifer', 'card_mob_zephyr_lion', 'card_dragon_frost',
        'card_emerald_dragon', 'card_griffin'
      ]);
      // 11. 🐺 狂獸獠牙撕咬 (Savage Saber-Tooth Fang Jaw Crunch)
      const biteIds = new Set([
        'card_hell_nidhogg', 'card_beast_fenrir', 'card_bg_hades', 'card_bg_nyarlathotep',
        'card_boss_leviathan', 'card_mob_anubis', 'card_mob_skoll_wolf',
        'card_mob_dracolich', 'card_dragon_void', 'card_kraken', 'card_mob_cerberus',
        'card_hellhound'
      ]);

      if (swordQiIds.has(id)) return 'sword_qi';
      if (swordSwingIds.has(id)) return 'sword_swing';
      if (bubbleIds.has(id)) return 'magic_bubble';
      if (pierceIds.has(id)) return 'pierce';
      if (laserCannonIds.has(id)) return 'laser_cannon';
      if (laserGunIds.has(id)) return 'laser_gun';
      if (petalArrowIds.has(id)) return 'petal_arrow';
      if (clockGearIds.has(id)) return 'clock_gear';
      if (flameIds.has(id)) return 'flame';
      if (biteIds.has(id)) return 'bite';
      if (clawIds.has(id)) return 'claw';

      // Keyword & Race smart mapping for full 90-card diversity
      if (name.includes('史萊姆') || name.includes('水母') || name.includes('海妖') || name.includes('泡泡')) return 'magic_bubble';
      if (name.includes('機') || name.includes('砲') || name.includes('戰車') || name.includes('巨像')) return 'laser_cannon';
      if (name.includes('槍手') || name.includes('狙擊') || name.includes('發條') || name.includes('射')) return 'laser_gun';
      if (name.includes('劍') || name.includes('騎士')) return 'sword_qi';
      if (name.includes('刀') || name.includes('斬') || name.includes('螳螂')) return 'sword_swing';
      if (name.includes('槍') || name.includes('戟') || name.includes('女武神')) return 'pierce';
      if (name.includes('弓') || name.includes('花') || name.includes('森') || name.includes('櫻')) return 'petal_arrow';

      const race = hero.race || '';
      if (race.includes('機械') || race.includes('魔像')) return (id.length % 2 === 0) ? 'laser_cannon' : 'laser_gun';
      if (race.includes('妖精')) return (hero.element === 'water') ? 'magic_bubble' : 'petal_arrow';
      if (race.includes('精靈')) return 'magic_bubble';
      if (race.includes('不死') || race.includes('魔族')) return 'clock_gear';
      if (race.includes('龍') || race.includes('獸') || race.includes('蟲')) return 'claw';
      if (hero.element === 'fire') return 'flame';
      if (hero.element === 'water') return 'magic_bubble';
      if (hero.element === 'wood') return 'petal_arrow';
      if (hero.element === 'dark') return 'sword_swing';
      return 'sword_qi';
    }

    _triggerEnemyDefeatShatter(enemy) {
      if (!enemy || enemy._shattered) return;
      enemy._shattered = true;
      const isBoss = !!(enemy.isBoss || enemy.isHellBoss);
      const cardEl = this.dom.enemiesArea
        ? this.dom.enemiesArea.querySelector(`[data-enemy-id="${enemy.id}"]`)
        : null;

      if (NS.sound && typeof NS.sound.enemyCardShatter === 'function') {
        NS.sound.enemyCardShatter(isBoss);
      }

      if (cardEl && this.skillVfx && typeof this.skillVfx.playEnemyCardShatter === 'function') {
        const spriteEl = cardEl.querySelector('.enemy-full-sprite') || cardEl;
        const rect = spriteEl.getBoundingClientRect();
        const imgEl = cardEl.querySelector('img.enemy-full-sprite');
        this.skillVfx.playEnemyCardShatter({
          rect,
          imgEl,
          element: enemy.element || 'dark',
          isBoss
        });
        // Immediately hide the DOM card so the 60fps textured shards seamlessly take over!
        cardEl.style.visibility = 'hidden';
      }
    }

    _launchHeroAttackVfx(fromEl, enemyId, hero, style, isWeak = false, isAoE = false) {
      if (!fromEl) return;
      const targetEl = this.dom.enemiesArea.querySelector(`[data-enemy-id="${enemyId}"]`);
      if (!targetEl) return;

      const sRect = fromEl.getBoundingClientRect();
      const tRect = targetEl.getBoundingClientRect();
      const x0 = sRect.left + sRect.width / 2;
      const y0 = sRect.top + sRect.height * 0.25;
      const x1 = tRect.left + tRect.width / 2;
      const y1 = tRect.top + tRect.height * 0.44;

      if (this.skillVfx && typeof this.skillVfx.playAttackHit === 'function') {
        this.skillVfx.playAttackHit({
          style,
          element: hero ? hero.element : 'light',
          x0,
          y0,
          x1,
          y1,
          isCrit: isWeak || isAoE,
          isAoE,
          heroId: hero ? (hero.id || '') : '',
          heroRace: hero ? (hero.race || '') : '',
          heroName: hero ? (hero.name || '') : ''
        });
      }
      if (NS.battleAmbient && typeof NS.battleAmbient.surge === 'function') {
        NS.battleAmbient.surge((isWeak || isAoE) ? 0.95 : 0.45, hero ? hero.element : null);
      }
      if (this.threeVfx && this.threeVfx.enabled) {
        this.threeVfx.playHeroAttack3D({
          element: hero ? hero.element : 'light',
          x0,
          y0,
          x1,
          y1,
          isCrit: isWeak || isAoE
        });
      }
    }

    _launchProjectile(fromEl, enemyId, element) {
      if (!fromEl) return;
      const targetEl = this.dom.enemiesArea.querySelector(`[data-enemy-id="${enemyId}"]`);
      if (!targetEl) return;

      const stageRect = this.dom.fxLayer.getBoundingClientRect();
      const sRect = fromEl.getBoundingClientRect();
      const tRect = targetEl.getBoundingClientRect();

      const startX = sRect.left + sRect.width / 2 - stageRect.left;
      const startY = sRect.top + sRect.height / 2 - stageRect.top;
      const endX = tRect.left + tRect.width / 2 - stageRect.left;
      const endY = tRect.top + tRect.height / 2 - stageRect.top;

      const bolt = document.createElement('div');
      bolt.className = `fx-bolt bolt-${element}`;
      bolt.style.left = `${startX}px`;
      bolt.style.top = `${startY}px`;
      this.dom.fxLayer.appendChild(bolt);

      requestAnimationFrame(() => {
        bolt.style.transform = `translate(${endX - startX}px, ${endY - startY}px) scale(1.38)`;
        bolt.style.opacity = '0.2';
      });
      setTimeout(() => bolt.remove(), 240);
    }

    _triggerHitImpactJuice({ isWeak = false, isHeavy = false, isKill = false, element = 'light', x = 0, y = 0 } = {}) {
      if (!this.dom) return;
      // 1. Directional Screen Shake scaled to hit strength!
      if (this.dom.stageFrame) {
        const shakeCls = isKill ? 'hit-shake-heavy' : (isWeak || isHeavy) ? 'hit-shake-md' : 'hit-shake-sm';
        this.dom.stageFrame.classList.remove('hit-shake-sm', 'hit-shake-md', 'hit-shake-heavy');
        void this.dom.stageFrame.offsetWidth;
        this.dom.stageFrame.classList.add(shakeCls);
        clearTimeout(this._hitShakeTimer);
        this._hitShakeTimer = setTimeout(() => {
          if (this.dom.stageFrame) {
            this.dom.stageFrame.classList.remove('hit-shake-sm', 'hit-shake-md', 'hit-shake-heavy');
          }
        }, isKill ? 280 : isWeak ? 210 : 140);

        // 2. True Fighting-Game Micro Hitstop (briefly freezes sprite motion + punch zoom + crisp impact sheen!)
        if (isKill || isWeak || isHeavy) {
          this.dom.stageFrame.classList.add('stage-hitstop');
          clearTimeout(this._hitstopTimer);
          this._hitstopTimer = setTimeout(() => {
            if (this.dom.stageFrame) this.dom.stageFrame.classList.remove('stage-hitstop');
          }, isKill ? 82 : isWeak ? 54 : 40);
        }
      }

      // 3. Crisp Radial Impact Shockwave Ring + Cross Flare right at target coordinates!
      if (this.dom.fxLayer && (x > 0 || y > 0)) {
        const fx = document.createElement('div');
        fx.className = `tos-impact-flare el-${element || 'light'}${isKill ? ' is-kill' : isWeak ? ' is-weak' : ''}`;
        fx.style.left = `${x}px`;
        fx.style.top = `${y}px`;
        this.dom.fxLayer.appendChild(fx);
        setTimeout(() => fx.remove(), isKill ? 420 : 300);
      }
    }

    _formatTosDamage(num) {
      if (typeof num !== 'number' || !isFinite(num)) return String(num);
      if (num >= 100000000) return `${(num / 100000000).toFixed(num >= 1000000000 ? 1 : 2)}億`;
      if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
      if (num >= 100000) return `${(num / 10000).toFixed(1)}萬`;
      return Math.round(num).toLocaleString();
    }

    _animateRollingHeroPop(popEl, targetVal) {
      if (!popEl) return;
      const goal = Math.max(0, Math.round(Number(targetVal) || 0));
      popEl.classList.remove('show', 'rolling-surge');
      void popEl.offsetWidth;
      popEl.classList.add('show', 'rolling-surge');
      const startTs = performance.now();
      const dur = 180;
      const step = (now) => {
        const t = Math.min(1, (now - startTs) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const v = Math.round(goal * (0.18 + 0.82 * eased));
        popEl.textContent = this._formatTosDamage(v);
        if (t < 1) requestAnimationFrame(step);
        else popEl.textContent = this._formatTosDamage(goal);
      };
      requestAnimationFrame(step);
      setTimeout(() => popEl.classList.remove('show', 'rolling-surge'), 760);
    }

    _showTurnTotalDamageBanner(total) {
      if (!this.dom || !this.dom.fxLayer || !total || total <= 0) return;
      const prev = this.dom.fxLayer.querySelector('.tos-total-dmg-banner');
      if (prev) prev.remove();

      let anchor = this._lastTotalDmgAnchor;
      if (!anchor) {
        const stageRect = this.dom.fxLayer.getBoundingClientRect();
        const liveTrack = this.dom.enemiesArea && this.dom.enemiesArea.querySelector('.enemy-slim-hp-track');
        if (liveTrack) {
          const r = liveTrack.getBoundingClientRect();
          anchor = {
            left: Math.max(10, Math.min(stageRect.width - 140, r.left - stageRect.left)),
            top: Math.max(38, r.top - stageRect.top - 8)
          };
        } else {
          const areaRect = (this.dom.enemiesArea || this.dom.fxLayer).getBoundingClientRect();
          anchor = {
            left: Math.max(10, areaRect.left - stageRect.left + 8),
            top: Math.max(46, areaRect.bottom - stageRect.top - 14)
          };
        }
      }

      const stageRect = this.dom.fxLayer.getBoundingClientRect();
      const areaRect = (this.dom.enemiesArea || this.dom.fxLayer).getBoundingClientRect();
      const leftEdge = Math.max(10, areaRect.left - stageRect.left + 10);
      let topPos = this._lastTotalDmgAnchor ? this._lastTotalDmgAnchor.top : 0;
      if (!topPos) {
        const liveTrack = this.dom.enemiesArea && this.dom.enemiesArea.querySelector('.enemy-slim-hp-track');
        if (liveTrack) {
          topPos = Math.max(46, liveTrack.getBoundingClientRect().top - stageRect.top - 8);
        } else {
          topPos = Math.max(58, areaRect.bottom - stageRect.top - 16);
        }
      }

      // 5 escalating damage tiers to reward chasing higher burst scores!
      let dmgTier = 1;
      if (total >= 5000000) dmgTier = 5;
      else if (total >= 1000000) dmgTier = 4;
      else if (total >= 200000) dmgTier = 3;
      else if (total >= 50000) dmgTier = 2;

      const el = document.createElement('div');
      el.className = `tos-total-dmg-banner dmg-tier-${dmgTier}`;
      el.style.left = `${Math.round(leftEdge)}px`;
      el.style.top = `${Math.round(topPos)}px`;
      el.innerHTML = `<span class="ttd-kicker">TOTAL DAMAGE</span><b class="ttd-num">${this._formatTosDamage(total)}</b>`;
      this.dom.fxLayer.appendChild(el);
      this._lastTotalDmgAnchor = null;
      setTimeout(() => el.remove(), dmgTier >= 4 ? 1140 : 980);
    }

    _triggerKoFlash() {
      const stage = this.dom && this.dom.stageFrame;
      if (!stage) return;
      const flash = document.createElement('div');
      flash.className = 'tos-ko-flash';
      stage.appendChild(flash);
      setTimeout(() => flash.remove(), 180);
    }

    _spawnDamageOnEnemy(enemyId, val, element, isWeak, isBlocked, isKill = false) {
      this._syncEnemySlimHpBars();
      const targetEl = this.dom.enemiesArea.querySelector(`[data-enemy-id="${enemyId}"]`);
      if (!targetEl) return;
      if (!isBlocked && typeof val === 'number' && val > 0) {
        this._turnTotalDmg = (this._turnTotalDmg || 0) + val;
      }

      // Tower of Saviors signature element-colored embossed floating damage numbers!
      const stageRect = this.dom.fxLayer.getBoundingClientRect();
      const aRect = targetEl.getBoundingClientRect();
      // Capture enemy HP bar top-left anchor BEFORE _renderEnemies() clears killed enemies!
      if (!isBlocked && (isKill || !this._lastTotalDmgAnchor || !this._lastTotalDmgAnchor.fromKill)) {
        const hpBarEl = targetEl.querySelector('.enemy-slim-hp-track') || targetEl;
        const hpRect = hpBarEl.getBoundingClientRect();
        this._lastTotalDmgAnchor = {
          left: Math.max(10, Math.min(stageRect.width - 140, hpRect.left - stageRect.left)),
          top: Math.max(38, hpRect.top - stageRect.top - 8),
          fromKill: !!isKill
        };
      }
      this._dmgPopCycle = ((this._dmgPopCycle || 0) + 1) % 6;
      const spreadPattern = [
        { dx: 0, dy: -12, rot: -3 },
        { dx: -48, dy: -28, rot: -6 },
        { dx: 50, dy: -20, rot: 5 },
        { dx: -28, dy: 14, rot: 4 },
        { dx: 36, dy: 18, rot: -5 },
        { dx: 6, dy: -42, rot: 2 }
      ];
      const slot = spreadPattern[this._dmgPopCycle];
      const jitterX = slot.dx + (Math.random() - 0.5) * 14;
      const jitterY = slot.dy + (Math.random() - 0.5) * 10;
      const cx = aRect.left + aRect.width / 2 - stageRect.left;
      const cy = aRect.top + aRect.height * 0.46 - stageRect.top;

      // Painted Hit VFX Burst Sprite (screen blend, random angle!)
      if (!isBlocked) {
        const safeVfxEl = (isKill || (isWeak && typeof val === 'number' && val >= 50000))
          ? 'crit'
          : (['water', 'fire', 'wood', 'light', 'dark'].includes(element) ? element : 'light');
        const vfx = document.createElement('img');
        vfx.className = `tos-hit-vfx-burst${isKill ? ' is-kill' : isWeak ? ' is-weak' : ''}`;
        vfx.src = `assets/hit_vfx/hit_${safeVfxEl}.webp?v=20261228_212`;
        vfx.alt = '';
        vfx.draggable = false;
        vfx.style.left = `${cx + (Math.random() - 0.5) * 28}px`;
        vfx.style.top = `${cy + (Math.random() - 0.5) * 24}px`;
        vfx.style.setProperty('--vfx-rot', `${Math.round((Math.random() - 0.5) * 140)}deg`);
        this.dom.fxLayer.appendChild(vfx);
        setTimeout(() => vfx.remove(), isKill ? 320 : 230);
      }

      const el = document.createElement('div');
      if (isBlocked) {
        el.className = 'fx-float tos-dmg-pop blocked';
        el.textContent = `${val}`;
      } else {
        const safeEl = element || 'light';
        const formatted = typeof val === 'number' ? this._formatTosDamage(val) : String(val);
        // Physical ballistic jump arc OUT of the monster's body -> apex bounce -> settle & fade!
        const jumpDir = (this._dmgPopCycle % 2 === 0 ? -1 : 1);
        const arcReach = (isKill ? 56 : isWeak ? 46 : 36) * (0.75 + Math.random() * 0.55) * jumpDir;
        const arcHeight = isKill ? -82 : isWeak ? -68 : -54;
        const bounceDrop = isKill ? -44 : isWeak ? -36 : -28;
        el.className = `fx-float tos-dmg-pop dmg-${safeEl} ${isWeak ? 'weak' : ''} ${isKill ? 'is-kill' : ''}`;
        el.style.setProperty('--pop-rot', `${slot.rot}deg`);
        el.style.setProperty('--jump-x1', `${Math.round(arcReach * 0.48)}px`);
        el.style.setProperty('--jump-y1', `${Math.round(arcHeight)}px`);
        el.style.setProperty('--jump-x2', `${Math.round(arcReach * 0.85)}px`);
        el.style.setProperty('--jump-y2', `${Math.round(bounceDrop)}px`);
        el.style.setProperty('--jump-x3', `${Math.round(arcReach * 1.12)}px`);
        el.style.setProperty('--jump-y3', `${Math.round(bounceDrop - 12)}px`);
        el.innerHTML = `${isWeak ? '<span class="tos-weak-tag">WEAK</span>' : ''}<span class="tos-dmg-val" data-txt="${formatted}">${formatted}</span>`;
      }
      el.style.left = `${cx + jitterX * 0.45}px`;
      el.style.top = `${cy + jitterY * 0.35}px`;
      this.dom.fxLayer.appendChild(el);
      setTimeout(() => el.remove(), 920);

      // Tactile Enemy Pure-White Silhouette Flash + Squash & Stretch + Hitstop!
      if (!isBlocked) {
        const dirCls = (this._dmgPopCycle % 2 === 0) ? 'recoil-left' : 'recoil-right';
        targetEl.classList.remove('enemy-hit-recoil', 'recoil-left', 'recoil-right');
        void targetEl.offsetWidth;
        targetEl.classList.add('enemy-hit-recoil', dirCls);
        setTimeout(() => targetEl.classList.remove('enemy-hit-recoil', 'recoil-left', 'recoil-right'), 280);

        if (isKill) {
          this._triggerKoFlash();
        }
        const isHeavy = typeof val === 'number' && val >= 20000;
        this._triggerHitImpactJuice({
          isWeak: !!isWeak,
          isHeavy,
          isKill: !!isKill,
          element: element || 'light',
          x: cx + (Math.random() - 0.5) * 18,
          y: cy + (Math.random() - 0.5) * 18
        });
      }
    }

    _spawnFloatingText(anchorEl, text, cls) {
      const stageRect = this.dom.fxLayer.getBoundingClientRect();
      const aRect = anchorEl.getBoundingClientRect();
      const jitterX = (Math.random() - 0.5) * 44;
      const jitterY = (Math.random() - 0.5) * 18;

      const el = document.createElement('div');
      el.className = `fx-float ${cls}`;
      el.textContent = text;
      el.style.left = `${aRect.left + aRect.width / 2 - stageRect.left + jitterX}px`;
      el.style.top = `${aRect.top + aRect.height * 0.42 - stageRect.top + jitterY}px`;
      this.dom.fxLayer.appendChild(el);
      setTimeout(() => el.remove(), 950);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    NS.game = new GameController();
  });
})(window.AetherSpire);
