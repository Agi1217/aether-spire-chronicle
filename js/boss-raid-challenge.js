/* =====================================================================
   Aether Spire - P3 Endgame Stage: Celestial Creation Golem (5-Turn Damage Raid)
   星穹創世魔像・5 回合極限爆發打樁挑戰
   - Immortal 5-turn Raid Dummy where players unleash Dual Leaders,
     Black-Gold actives, Hero Runes & Armed Dragon Crafts to chase max DPS!
   - Grades runs across B / A / S / SS / SSS / EX 創世級 with weekly payouts
     and persistent all-time personal best tracking.
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const SAVE_KEY = 'aether_raid_best_v1';
  const MAX_TURNS = 5;

  const TIERS = [
    { key: 'ex',  label: 'EX 創世級', minDmg: 60000000, magic: 8, stones: 5, craftMats: 5, color: '#fef08a' },
    { key: 'sss', label: 'SSS 神域',  minDmg: 25000000, magic: 5, stones: 4, craftMats: 3, color: '#facc15' },
    { key: 'ss',  label: 'SS 傳說',   minDmg: 8000000,  magic: 3, stones: 3, craftMats: 2, color: '#c084fc' },
    { key: 's',   label: 'S 菁英',    minDmg: 2000000,  magic: 2, stones: 2, craftMats: 2, color: '#38bdf8' },
    { key: 'a',   label: 'A 進階',    minDmg: 500000,   magic: 1, stones: 1, craftMats: 1, color: '#4ade80' },
    { key: 'b',   label: 'B 見習',    minDmg: 0,        magic: 0, stones: 1, craftMats: 0, color: '#cbd5e1' }
  ];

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
      const s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
      return (s && typeof s === 'object') ? s : {};
    } catch { return {}; }
  }

  function saveState(s) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch {}
  }

  function evalTier(totalDmg) {
    const dmg = Math.max(0, Number(totalDmg) || 0);
    return TIERS.find((t) => dmg >= t.minDmg) || TIERS[TIERS.length - 1];
  }

  NS.BossRaidChallenge = {
    MAX_TURNS,
    TIERS,

    getRecord() {
      const s = loadState();
      const wk = getWeekKey();
      const bestTotal = Number(s.bestTotal || 0);
      const bestTurn = Number(s.bestTurn || 0);
      const bestTier = evalTier(bestTotal);
      const weeklyClaimed = s.rewardWeek === wk ? (s.weeklyClaimedRank || null) : null;
      return {
        bestTotal,
        bestTurn,
        bestTier,
        runs: Number(s.runs || 0),
        weekKey: wk,
        weeklyClaimed
      };
    },

    buildRaidStage() {
      const cat = NS.CARD_CATALOG || {};
      const bossCard = cat.card_bg_world_mech || cat.card_bg_uranus || cat.card_mob_rune_golem || {
        name: '星穹創世魔像',
        portrait: 'assets/bg_world_mech_cg.jpg'
      };
      return {
        id: 'special_boss_raid_dummy',
        shortTitle: '🔥 星穹魔像・5回合極限打樁',
        title: '星穹創世魔像（5 回合極限傷害挑戰）',
        isSpecial: true,
        isBossStage: true,
        isRaidDummy: true,
        maxRaidTurns: MAX_TURNS,
        clearExp: 1800,
        firstClearStones: 0,
        repeatClearStones: 0,
        bgKey: 9,
        bgmTrack: 'boss',
        waves: [
          {
            waveNum: 1,
            isBossWave: true,
            title: '星穹創世魔像・5回合極限試刀',
            subtitle: '5 回合內盡情釋放黑金大招、雙隊長與龍刻，挑戰 EX 創世級總傷害！',
            enemies: [
              {
                id: 'raid_creation_golem',
                cardId: bossCard.id || 'card_bg_world_mech',
                name: '星穹創世魔像・極限木樁',
                race: '古神機偶',
                element: 'light',
                portrait: bossCard.portrait || 'assets/bg_world_mech_cg.jpg',
                hp: 999999999,
                maxHp: 999999999,
                atk: 1200,
                def: 0,
                cd: 99,
                cdMax: 99,
                isBoss: true,
                isRaidDummy: true,
                shield: null,
                desc: '不死極限傷害測試魔像：全回合不反擊致死，5 回合結算總傷害段位（B / A / S / SS / SSS / EX 創世級）並發放每週高傷獎勵！'
              }
            ]
          }
        ]
      };
    },

    recordAndReward(game, totalDmg, peakTurnDmg) {
      const s = loadState();
      const wk = getWeekKey();
      const dmg = Math.max(0, Math.round(Number(totalDmg) || 0));
      const peak = Math.max(0, Math.round(Number(peakTurnDmg) || 0));
      const tier = evalTier(dmg);
      const isNewRecord = dmg > Number(s.bestTotal || 0);

      s.bestTotal = Math.max(Number(s.bestTotal || 0), dmg);
      s.bestTurn = Math.max(Number(s.bestTurn || 0), peak);
      s.runs = Number(s.runs || 0) + 1;

      const prevWeekKey = s.rewardWeek;
      const alreadyClaimedThisWeek = prevWeekKey === wk && !!s.weeklyClaimedRank;
      let magic = 0;
      let stones = 0;
      let craftMats = 0;
      if (!alreadyClaimedThisWeek) {
        s.rewardWeek = wk;
        s.weeklyClaimedRank = tier.key;
        magic = tier.magic;
        stones = tier.stones;
        craftMats = tier.craftMats;
      }
      saveState(s);

      if (game && magic > 0) {
        game.magicStones = (game.magicStones || 0) + magic;
        game.runStonesGained = (game.runStonesGained || 0) + magic;
        if (typeof game._saveMagicStones === 'function') game._saveMagicStones();
        if (typeof game._updateBackpackBadges === 'function') game._updateBackpackBadges();
      }
      if (NS.CardAscension) {
        if (stones > 0) NS.CardAscension.addStones(stones);
        if (craftMats > 0) NS.CardAscension.addCraftMats(craftMats);
      }
      if (NS.Achievements) {
        NS.Achievements.bumpStat('raidBest', s.bestTotal, 'max');
      }

      return { tier, dmg, peak, isNewRecord, magic, stones, craftMats, alreadyClaimedThisWeek };
    }
  };
})(window.AetherSpire);
