/* =====================================================================
   Aether Spire - 4-Layer Zero-Loss Save Vault (v=20261228_233)
   1. Requests navigator.storage.persist() (anti-eviction on iOS/Chrome)
   2. Dual-Engine Mirroring: localStorage <-> IndexedDB ("AetherSpireVaultV1")
   3. Automatic Boot Recovery if localStorage was wiped by cache clears
   4. One-Tap Portable Backup/Restore Code ("AETHER_SAVE_V1:...")
   Note: Never renames or deletes existing localStorage keys!
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const DB_NAME = 'AetherSpireVaultV1';
  const STORE_NAME = 'snapshots';
  const KEY_MASTER = 'master_all_keys_v1';
  const CODE_PREFIX = 'AETHER_SAVE_V1:';
  const KEY_PREFIXES = ['aether_spire_', 'aether_'];

  function isGameKey(k) {
    if (!k || typeof k !== 'string') return false;
    return KEY_PREFIXES.some((p) => k.startsWith(p));
  }

  function collectAllLocalKeys() {
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (isGameKey(k)) out[k] = localStorage.getItem(k);
      }
    } catch (_) {}
    return out;
  }

  function computeProgressScore(keysObj) {
    if (!keysObj || typeof keysObj !== 'object') return { score: 0, cleared: 0, cards: 0, stones: 0 };
    let cleared = 0;
    let cards = 0;
    let stones = 0;
    let lvSum = 0;

    // Check active save slot first + legacy keys, take maximum real progress seen
    const checkSnap = (raw) => {
      if (!raw) return;
      try {
        const s = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!s || typeof s !== 'object') return;
        if (s.clearedChapters && typeof s.clearedChapters === 'object') {
          cleared = Math.max(cleared, Object.keys(s.clearedChapters).filter((k) => s.clearedChapters[k]).length);
        }
        if (Array.isArray(s.unlockedCards)) {
          cards = Math.max(cards, s.unlockedCards.length);
        }
        if (typeof s.magicStones === 'number') {
          stones = Math.max(stones, s.magicStones);
        }
        if (s.heroProgress && typeof s.heroProgress === 'object') {
          let sum = 0;
          Object.values(s.heroProgress).forEach((hp) => {
            if (hp && typeof hp.level === 'number') sum += hp.level;
          });
          lvSum = Math.max(lvSum, sum);
        }
      } catch (_) {}
    };

    for (let slot = 1; slot <= 3; slot++) {
      checkSnap(keysObj[`aether_spire_save_slot_${slot}`]);
    }
    try {
      const legacyCleared = JSON.parse(keysObj.aether_spire_cleared_v2 || '{}');
      cleared = Math.max(cleared, Object.keys(legacyCleared).filter((k) => legacyCleared[k]).length);
    } catch (_) {}
    try {
      const legacyUnlocked = JSON.parse(keysObj.aether_spire_unlocked_v1 || '[]');
      if (Array.isArray(legacyUnlocked)) cards = Math.max(cards, legacyUnlocked.length);
    } catch (_) {}
    try {
      const legacyStones = parseInt(keysObj.aether_spire_stones_v1 || '0', 10);
      if (!Number.isNaN(legacyStones)) stones = Math.max(stones, legacyStones);
    } catch (_) {}
    try {
      const lhp = JSON.parse(keysObj.aether_spire_hero_levels_v1 || '{}');
      let sum = 0;
      Object.values(lhp).forEach((hp) => {
        if (hp && typeof hp.level === 'number') sum += hp.level;
      });
      lvSum = Math.max(lvSum, sum);
    } catch (_) {}

    const score = cleared * 1000 + Math.max(0, cards - 6) * 120 + Math.max(0, lvSum - 6) * 25 + Math.max(0, stones - 15);
    return { score, cleared, cards, stones, lvSum };
  }

  function showVaultToast(msg, tone = 'ok') {
    if (typeof document === 'undefined') return;
    let el = document.getElementById('save-vault-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'save-vault-toast';
      el.className = 'save-vault-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = `save-vault-toast is-visible is-${tone}`;
    clearTimeout(el._hideTimer);
    el._hideTimer = setTimeout(() => el.classList.remove('is-visible'), 4200);
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  class SaveVault {
    constructor() {
      this.db = null;
      this.dbReady = this._openDb();
      this._requestPersistence();
      this._bindUiAndLifecycle();
    }

    _requestPersistence() {
      try {
        if (navigator.storage && typeof navigator.storage.persist === 'function') {
          navigator.storage.persisted().then((already) => {
            if (!already) navigator.storage.persist().catch(() => {});
          }).catch(() => {});
        }
      } catch (_) {}
    }

    _openDb() {
      return new Promise((resolve) => {
        if (typeof indexedDB === 'undefined') return resolve(null);
        try {
          const req = indexedDB.open(DB_NAME, 1);
          req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
              db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
          };
          req.onsuccess = (e) => {
            this.db = e.target.result;
            resolve(this.db);
          };
          req.onerror = () => resolve(null);
        } catch (_) {
          resolve(null);
        }
      });
    }

    async _idbGet(id) {
      const db = await this.dbReady;
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get(id);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        } catch (_) {
          resolve(null);
        }
      });
    }

    async _idbPut(record) {
      const db = await this.dbReady;
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(record);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) {
          resolve(false);
        }
      });
    }

    // Mirror all aether_* localStorage keys into IndexedDB (called on every save & exit!)
    async backupNow(force = false) {
      const keys = collectAllLocalKeys();
      const curStats = computeProgressScore(keys);
      const existing = await this._idbGet(KEY_MASTER);

      // Anti-wipe guard: never replace richer vault backup with an empty/fresh save unless forced!
      if (!force && existing && existing.stats && existing.stats.score > 0 && curStats.score === 0) {
        return false;
      }
      if (Object.keys(keys).length === 0) return false;

      return this._idbPut({
        id: KEY_MASTER,
        updatedAt: Date.now(),
        stats: curStats,
        keys
      });
    }

    // Auto-restore from IndexedDB if localStorage was wiped by Safari cache clear or update!
    async restoreIfMissing() {
      const localKeys = collectAllLocalKeys();
      const localStats = computeProgressScore(localKeys);
      const vaultRec = await this._idbGet(KEY_MASTER);
      if (!vaultRec || !vaultRec.keys) return false;
      const vaultStats = computeProgressScore(vaultRec.keys);

      const localEmpty = Object.keys(localKeys).length === 0 || (localStats.score === 0 && vaultStats.score > 0);
      const vaultClearlyRicher = vaultStats.score > localStats.score && localStats.score === 0;
      if (localEmpty || vaultClearlyRicher) {
        this._applyKeysToLocalStorage(vaultRec.keys);
        this._rehydrateLiveGame();
        showVaultToast(`已從安全保險庫自動還原冒險紀錄（已通關 ${vaultStats.cleared} 關・持有 ${vaultStats.cards} 張卡）`);
        return true;
      }

      // Otherwise keep vault up to date with latest richer localStorage!
      if (localStats.score >= vaultStats.score) {
        this.backupNow(false);
      }
      return false;
    }

    _applyKeysToLocalStorage(keysObj) {
      if (!keysObj || typeof keysObj !== 'object') return 0;
      let count = 0;
      Object.keys(keysObj).forEach((k) => {
        if (!isGameKey(k)) return;
        const val = keysObj[k];
        if (val === null || val === undefined) return;
        try {
          localStorage.setItem(k, String(val));
          count++;
        } catch (_) {}
      });
      return count;
    }

    _rehydrateLiveGame() {
      const g = NS.game;
      if (!g) return;
      try {
        const slotIdx = g._loadActiveSlotIndex ? g._loadActiveSlotIndex() : 1;
        g.activeSaveSlot = slotIdx;
        const snap = g._readSaveSlot ? g._readSaveSlot(slotIdx) : null;
        if (snap && g._hydrateFromSnapshot) {
          g._hydrateFromSnapshot(snap);
        } else {
          if (g._loadProgress) g.clearedChapters = g._loadProgress();
          if (g._loadHeroLevels) g.heroProgress = g._loadHeroLevels();
          if (g._loadBackpack) g.backpack = g._loadBackpack();
          if (g._loadUnlockedCards) g.unlockedCards = g._loadUnlockedCards();
          if (g._loadLockedCards) g.lockedCards = g._loadLockedCards();
          if (g._loadMagicStones) g.magicStones = g._loadMagicStones();
          if (g._loadTeamIds) g.teamIds = g._loadTeamIds();
        }
        if (g._updateBackpackBadges) g._updateBackpackBadges();
        if (g._renderSaveSlotCards) g._renderSaveSlotCards();
        if (g._renderCelestialSealArc) g._renderCelestialSealArc();
        if (g._syncActiveSlotLabel) g._syncActiveSlotLabel();
      } catch (_) {}
    }

    exportBackupCode() {
      const g = NS.game;
      if (g && typeof g._writeSaveSlot === 'function') {
        try { g._writeSaveSlot(g.activeSaveSlot); } catch (_) {}
      }
      const keys = collectAllLocalKeys();
      const payload = {
        v: 1,
        exportedAt: Date.now(),
        keys
      };
      return CODE_PREFIX + utf8ToBase64(JSON.stringify(payload));
    }

    async importBackupCode(rawInput) {
      const str = String(rawInput || '').trim();
      if (!str.startsWith(CODE_PREFIX)) {
        throw new Error('備份碼格式不正確（須以 AETHER_SAVE_V1: 開頭）');
      }
      const b64 = str.slice(CODE_PREFIX.length).trim();
      const parsed = JSON.parse(base64ToUtf8(b64));
      if (!parsed || typeof parsed !== 'object' || !parsed.keys || typeof parsed.keys !== 'object') {
        throw new Error('備份碼內容損毀，請確認是否完整複製');
      }
      const restored = this._applyKeysToLocalStorage(parsed.keys);
      if (restored === 0) throw new Error('備份碼內沒有有效的存檔資料');
      await this.backupNow(true);
      this._rehydrateLiveGame();
      const stats = computeProgressScore(parsed.keys);
      showVaultToast(`存檔還原成功！已通關 ${stats.cleared} 關・持有 ${stats.cards} 張卡`);
      return stats;
    }

    _bindUiAndLifecycle() {
      if (typeof window === 'undefined') return;
      const flushSave = () => {
        try {
          if (NS.game && typeof NS.game._writeSaveSlot === 'function' && !NS.game.titleScreenActive) {
            NS.game._writeSaveSlot(NS.game.activeSaveSlot);
          }
          this.backupNow(false);
        } catch (_) {}
      };
      window.addEventListener('pagehide', flushSave);
      window.addEventListener('beforeunload', flushSave);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) flushSave();
      });

      const wireButtons = () => {
        const btnExp = document.getElementById('btn-save-export-code');
        const btnImp = document.getElementById('btn-save-import-code');
        if (btnExp && !btnExp._vaultBound) {
          btnExp._vaultBound = true;
          btnExp.addEventListener('click', () => {
            try {
              const code = this.exportBackupCode();
              if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                navigator.clipboard.writeText(code).then(() => {
                  showVaultToast('已複製存檔備份碼！請妥善保存至備忘錄以防遺失');
                }).catch(() => {
                  window.prompt('請全選並複製下方存檔備份碼（貼至備忘錄保存）：', code);
                });
              } else {
                window.prompt('請全選並複製下方存檔備份碼（貼至備忘錄保存）：', code);
              }
            } catch (err) {
              showVaultToast('匯出失敗：' + (err.message || err), 'err');
            }
          });
        }
        if (btnImp && !btnImp._vaultBound) {
          btnImp._vaultBound = true;
          btnImp.addEventListener('click', async () => {
            const raw = window.prompt('請貼上先前複製的「AETHER_SAVE_V1:...」存檔備份碼：');
            if (!raw) return;
            try {
              await this.importBackupCode(raw);
            } catch (err) {
              showVaultToast('還原失敗：' + (err.message || err), 'err');
            }
          });
        }
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          wireButtons();
          setTimeout(() => this.restoreIfMissing(), 120);
        });
      } else {
        wireButtons();
        setTimeout(() => this.restoreIfMissing(), 120);
      }
    }
  }

  NS.computeSaveScore = computeProgressScore;
  NS.saveVault = new SaveVault();
})(window.AetherSpire);
