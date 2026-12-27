/* =====================================================================
   Aether Spire - Daily Rotating Trials & Weekly Affix Rift (v=20261228_210)
   - Seven-Day Rotation Trials: Mon..Fri elemental farming (Ascension Stones,
     Craft Forging Ore, EXP, Skill EXP, Magic Stones), Sat/Sun All-Element Feast!
   - Weekly Aether Rift: 2 deterministic rotating challenge affixes per week
     with high Magic Stone + Ascension Stone + Craft Ore payouts.
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const PROGRESS_KEY = 'aether_daily_trials_v1';

  const DAILY_ROTATION = [
    { dow: 0, el: 'light', title: '日曜・星穹聖域祭典',  short: '日曜全開', rewardDesc: '昇華魂石 +3・龍刻熔石 +3・魔法石 +2', stones: 3, craftMats: 3, magicStones: 2, stageId: 10 },
    { dow: 1, el: 'dark',  title: '月曜・暗淵魂石礦脈',  short: '暗屬魂石', rewardDesc: '昇華魂石 +4・魔法石 +1',             stones: 4, craftMats: 1, magicStones: 1, stageId: 40 },
    { dow: 2, el: 'fire',  title: '火曜・熔岩龍刻鍛場',  short: '火屬熔石', rewardDesc: '龍刻熔石 +4・魔法石 +1',             stones: 1, craftMats: 4, magicStones: 1, stageId: 30 },
    { dow: 3, el: 'water', title: '水曜・寒潮秘技試煉',  short: '水屬技經', rewardDesc: '昇華魂石 +2・龍刻熔石 +2・魔法石 +1', stones: 2, craftMats: 2, magicStones: 1, stageId: 50 },
    { dow: 4, el: 'wood',  title: '木曜・翠森覺醒祭壇',  short: '木屬覺醒', rewardDesc: '昇華魂石 +3・魔法石 +2',             stones: 3, craftMats: 1, magicStones: 2, stageId: 20 },
    { dow: 5, el: 'light', title: '金曜・黃金聖典庫房',  short: '光屬寶庫', rewardDesc: '魔法石 +3・龍刻熔石 +2',             stones: 1, craftMats: 2, magicStones: 3, stageId: 60 },
    { dow: 6, el: 'fire',  title: '土曜・萬象狂歡試煉',  short: '土曜狂歡', rewardDesc: '昇華魂石 +3・龍刻熔石 +3・魔法石 +2', stones: 3, craftMats: 3, magicStones: 2, stageId: 70 }
  ];

  const RIFT_AFFIX_POOL = [
    { id: 'cd_boost',     name: '星能湧動', desc: '全隊進場技能 CD -2',              partyCdReduce: 2, enemyHpMult: 1.35 },
    { id: 'iron_boss',    name: '鋼鐵魔軀', desc: '敵方生命 ×1.5・攻擊 ×1.15',       enemyHpMult: 1.5, enemyAtkMult: 1.15 },
    { id: 'swift_orb',    name: '疾風符石', desc: '轉珠時間 -1.5 秒（通關加贈 +2 石）', moveTimeMod: -1.5, bonusStones: 2 },
    { id: 'extra_combo',  name: '狂想連擊', desc: '結算基礎 Combo +2・敵方血量 ×1.3', comboBonus: 2, enemyHpMult: 1.3 },
    { id: 'glass_cannon', name: '破釜沉舟', desc: '全隊攻擊 ×1.4・敵方攻擊 ×1.25',    atkMult: 1.4, enemyAtkMult: 1.25 },
    { id: 'shield_trial', name: '魔能共振', desc: '首輪全隊龍刻充能 +45%',            startSeal: 45, enemyHpMult: 1.25 }
  ];

  function getDayKey(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function getWeekKey(d = new Date()) {
    const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = tmp.getUTCDay() || 7;
    tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((tmp - yearStart) / 86400000) + 1) / 7);
    return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
  }
  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
      return (raw && typeof raw === 'object') ? raw : {};
    } catch { return {}; }
  }
  function saveState(s) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(s)); } catch {}
  }

  NS.DailyTrials = {
    getTodayTrial() {
      const d = new Date();
      const def = DAILY_ROTATION[d.getDay()] || DAILY_ROTATION[0];
      const st = loadState();
      const dk = getDayKey(d);
      const cleared = st.dailyDay === dk ? (Number(st.dailyClears) || 0) : 0;
      return { ...def, dayKey: dk, clearedToday: cleared > 0, clearsToday: cleared };
    },
    getWeeklyRift() {
      const d = new Date();
      const wk = getWeekKey(d);
      let hash = 0;
      for (let i = 0; i < wk.length; i++) hash = (hash * 31 + wk.charCodeAt(i)) >>> 0;
      const idx1 = hash % RIFT_AFFIX_POOL.length;
      const idx2 = (idx1 + 1 + ((hash >> 3) % (RIFT_AFFIX_POOL.length - 1))) % RIFT_AFFIX_POOL.length;
      const affixes = [RIFT_AFFIX_POOL[idx1], RIFT_AFFIX_POOL[idx2]];
      const st = loadState();
      const cleared = st.riftWeek === wk && !!st.riftCleared;
      const bonusStones = affixes.reduce((s, a) => s + (a.bonusStones || 0), 0);
      return {
        weekKey: wk,
        title: `每週裂隙・${wk}`,
        affixes,
        stageId: 80 + ((hash % 3) * 10), // Ch8, Ch9, or Ch10 boss arena
        rewards: { stones: 5, craftMats: 5, magicStones: 5 + bonusStones },
        clearedThisWeek: cleared
      };
    },
    recordTrialWin(kind) {
      const st = loadState();
      const dk = getDayKey();
      const wk = getWeekKey();
      const rewards = { stones: 0, craftMats: 0, magicStones: 0, firstClear: false };

      if (kind === 'daily') {
        const trial = this.getTodayTrial();
        const isFirst = !trial.clearedToday;
        st.dailyDay = dk;
        st.dailyClears = (st.dailyDay === dk ? (Number(st.dailyClears) || 0) : 0) + 1;
        st.totalTrialWins = (Number(st.totalTrialWins) || 0) + 1;
        rewards.firstClear = isFirst;
        rewards.stones = isFirst ? trial.stones : 1;
        rewards.craftMats = isFirst ? trial.craftMats : 1;
        rewards.magicStones = isFirst ? trial.magicStones : 0;
      } else if (kind === 'rift') {
        const rift = this.getWeeklyRift();
        const isFirst = !rift.clearedThisWeek;
        st.riftWeek = wk;
        st.riftCleared = true;
        st.totalRiftWins = (Number(st.totalRiftWins) || 0) + 1;
        rewards.firstClear = isFirst;
        rewards.stones = isFirst ? rift.rewards.stones : 1;
        rewards.craftMats = isFirst ? rift.rewards.craftMats : 1;
        rewards.magicStones = isFirst ? rift.rewards.magicStones : 0;
      }

      saveState(st);
      if (NS.CardAscension) {
        if (rewards.stones > 0) NS.CardAscension.addStones(rewards.stones);
        if (rewards.craftMats > 0) NS.CardAscension.addCraftMats(rewards.craftMats);
      }
      return rewards;
    },
    getStats() {
      const st = loadState();
      return {
        totalTrialWins: Number(st.totalTrialWins) || 0,
        totalRiftWins: Number(st.totalRiftWins) || 0
      };
    }
  };
})(window.AetherSpire);
