/* =====================================================================
   Aether Spire - Achievements & Equippable Honor Titles (v=20261228_210)
   18 meaningful milestone achievements across Collection, Battle,
   Combo, Shield-Breaks, Ascension, Crafts, Trials & Endless Tower!
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const SAVE_KEY = 'aether_achievements_v1';

  const DEFS = [
    { id: 'dex_15',    group: '圖鑑', title: '星界見習者', desc: '圖鑑收集達 15 張卡片',       target: 15,  stat: 'dexCount',     magic: 2, stones: 2, craftMats: 0 },
    { id: 'dex_30',    group: '圖鑑', title: '聖典記錄官', desc: '圖鑑收集達 30 張卡片',       target: 30,  stat: 'dexCount',     magic: 4, stones: 3, craftMats: 1 },
    { id: 'dex_60',    group: '圖鑑', title: '萬象收藏家', desc: '圖鑑收集達 60 張卡片',       target: 60,  stat: 'dexCount',     magic: 8, stones: 5, craftMats: 2 },
    { id: 'dex_100',   group: '圖鑑', title: '星穹百科王', desc: '圖鑑收集達 100 張卡片',      target: 100, stat: 'dexCount',     magic: 15,stones: 8, craftMats: 4 },
    { id: 'combo_7',   group: '連擊', title: '疾風轉珠手', desc: '單回合達成 7+ Combo',        target: 7,   stat: 'bestCombo',    magic: 2, stones: 1, craftMats: 0 },
    { id: 'combo_10',  group: '連擊', title: '十連破界者', desc: '單回合達成 10+ Combo',       target: 10,  stat: 'bestCombo',    magic: 4, stones: 3, craftMats: 1 },
    { id: 'combo_15',  group: '連擊', title: '神手符石師', desc: '單回合達成 15+ Combo',       target: 15,  stat: 'bestCombo',    magic: 8, stones: 5, craftMats: 3 },
    { id: 'shield_5',  group: '破盾', title: '碎盾先鋒',   desc: '累計擊破敵方特殊護盾 5 次',  target: 5,   stat: 'shieldBreaks', magic: 2, stones: 2, craftMats: 1 },
    { id: 'shield_25', group: '破盾', title: '法則粉碎者', desc: '累計擊破敵方特殊護盾 25 次', target: 25,  stat: 'shieldBreaks', magic: 5, stones: 4, craftMats: 2 },
    { id: 'stage_10',  group: '闖關', title: '封印解放者', desc: '通關第 10 關（封印魔王）',   target: 10,  stat: 'maxStage',     magic: 3, stones: 2, craftMats: 1 },
    { id: 'stage_50',  group: '闖關', title: '半塔征服者', desc: '通關第 50 關',               target: 50,  stat: 'maxStage',     magic: 8, stones: 5, craftMats: 3 },
    { id: 'stage_100', group: '闖關', title: '十大封印主', desc: '通關第 100 關終焉神殿',      target: 100, stat: 'maxStage',     magic: 20,stones: 10,craftMats: 6 },
    { id: 'asc_1',     group: '養成', title: '覺醒之翼',   desc: '首次完成卡片昇華突破',       target: 1,   stat: 'ascTotal',     magic: 2, stones: 2, craftMats: 1 },
    { id: 'asc_10',    group: '養成', title: '星辰引導者', desc: '全隊累計昇華達 10 階',       target: 10,  stat: 'ascTotal',     magic: 6, stones: 4, craftMats: 3 },
    { id: 'craft_lv2', group: '龍刻', title: '鑄造學徒',   desc: '任一武裝龍刻升至 Lv.2',      target: 2,   stat: 'maxCraftLv',   magic: 2, stones: 1, craftMats: 2 },
    { id: 'craft_lv3', group: '龍刻', title: '神匠龍刻師', desc: '任一武裝龍刻升至 Lv.3',      target: 3,   stat: 'maxCraftLv',   magic: 6, stones: 3, craftMats: 3 },
    { id: 'trial_3',   group: '試煉', title: '聖域常客',   desc: '完成每日試煉累計 3 次',      target: 3,   stat: 'trialWins',    magic: 3, stones: 3, craftMats: 2 },
    { id: 'tower_5',   group: '爬塔', title: '登塔挑戰者', desc: '無盡星穹塔最高到達第 5 層',  target: 5,   stat: 'towerBest',    magic: 4, stones: 3, craftMats: 2 },
    { id: 'tower_15',  group: '爬塔', title: '星穹霸主',   desc: '制霸無盡星穹塔 15 層',       target: 15,  stat: 'towerBest',    magic: 15,stones: 8, craftMats: 6 },
    { id: 'tower_30',  group: '爬塔', title: '永恆星穹主宰', desc: '制霸無盡星穹塔 30 層終極深淵', target: 30, stat: 'towerBest', magic: 25, stones: 12, craftMats: 8 },
    { id: 'raid_s',    group: '打樁', title: '爆發破陣者', desc: '星穹魔像 5 回合打樁達 200 萬傷', target: 2000000, stat: 'raidBest', magic: 4, stones: 3, craftMats: 2 },
    { id: 'raid_sss',  group: '打樁', title: '創世毀滅者', desc: '星穹魔像 5 回合打樁達 2500 萬傷', target: 25000000, stat: 'raidBest', magic: 12, stones: 6, craftMats: 5 }
  ];

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
      return (s && typeof s === 'object') ? s : {};
    } catch { return {}; }
  }
  function save(s) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch {}
  }

  NS.Achievements = {
    DEFS,
    getState() {
      const s = load();
      return {
        stats: (s.stats && typeof s.stats === 'object') ? s.stats : {},
        claimed: (s.claimed && typeof s.claimed === 'object') ? s.claimed : {},
        equippedTitle: s.equippedTitle || '星穹守護者'
      };
    },
    bumpStat(key, val, mode = 'max') {
      const s = load();
      s.stats = (s.stats && typeof s.stats === 'object') ? s.stats : {};
      const cur = Number(s.stats[key] || 0);
      if (mode === 'add') s.stats[key] = cur + Math.max(0, Number(val) || 0);
      else s.stats[key] = Math.max(cur, Number(val) || 0);
      save(s);
    },
    getLiveStats(game) {
      const st = this.getState().stats;
      const dexCount = game && game.unlockedCards
        ? (typeof game.unlockedCards.size === 'number' ? game.unlockedCards.size : 0)
        : 0;
      const clearedCount = game && game.clearedChapters
        ? Object.keys(game.clearedChapters).length
        : 0;
      const maxStage = Math.max(clearedCount, Number(st.maxStage || 0));
      const ascTotal = NS.CardAscension ? NS.CardAscension.getTotalAscendedLevels() : 0;
      const maxCraftLv = NS.CardAscension ? NS.CardAscension.getMaxCraftLevel() : 1;
      const trialWins = NS.DailyTrials ? NS.DailyTrials.getStats().totalTrialWins : 0;
      const towerBest = Math.max(Number(st.towerBest || 0), Number((game && game.towerBestFloor) || 0));
      const raidBest = Math.max(Number(st.raidBest || 0), NS.BossRaidChallenge ? NS.BossRaidChallenge.getRecord().bestTotal : 0);
      return {
        dexCount,
        bestCombo: Number(st.bestCombo || 0),
        shieldBreaks: Number(st.shieldBreaks || 0),
        maxStage,
        ascTotal,
        maxCraftLv,
        trialWins,
        towerBest,
        raidBest
      };
    },
    getAllWithProgress(game) {
      const live = this.getLiveStats(game);
      const claimed = this.getState().claimed;
      return DEFS.map((d) => {
        const cur = Number(live[d.stat] || 0);
        const done = cur >= d.target;
        const isClaimed = !!claimed[d.id];
        return { ...d, cur, done, claimed: isClaimed, claimable: done && !isClaimed };
      });
    },
    getClaimableCount(game) {
      return this.getAllWithProgress(game).filter((a) => a.claimable).length;
    },
    claim(achId, game) {
      const list = this.getAllWithProgress(game);
      const hit = list.find((a) => a.id === achId);
      if (!hit || !hit.claimable) return { ok: false };
      const s = load();
      s.claimed = (s.claimed && typeof s.claimed === 'object') ? s.claimed : {};
      s.claimed[achId] = true;
      save(s);
      if (game && typeof game.magicStones === 'number' && hit.magic > 0) {
        game.magicStones += hit.magic;
        if (typeof game._saveMagicStones === 'function') game._saveMagicStones();
        if (typeof game._updateBackpackBadges === 'function') game._updateBackpackBadges();
      }
      if (NS.CardAscension) {
        if (hit.stones > 0) NS.CardAscension.addStones(hit.stones);
        if (hit.craftMats > 0) NS.CardAscension.addCraftMats(hit.craftMats);
      }
      return { ok: true, def: hit };
    },
    equipTitle(titleText) {
      const s = load();
      s.equippedTitle = String(titleText || '星穹守護者');
      save(s);
      const pill = document.getElementById('hub-title-pill');
      if (pill) pill.textContent = s.equippedTitle;
      return s.equippedTitle;
    }
  };
})(window.AetherSpire);
