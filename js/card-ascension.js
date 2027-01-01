/* =====================================================================
   Aether Spire - Card Ascension System (昇華突破 I~IV 階)
   (v=20261228_210)
   Gives duplicate pulls & farmable Ascension Stones real long-term value:
   - Tier I   : HP & ATK permanently +12%
   - Tier II  : Starting Skill CD -1
   - Tier III : Pull-down Hero Runestone chase +35% & heal 8% Max HP
   - Tier IV  : Permanent +1 Combo Bonus passive + Golden Wing Crest!
   Persisted safely under 'aether_card_ascension_v1' (backward compatible).
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const SAVE_KEY = 'aether_card_ascension_v1';
  const STONE_KEY = 'aether_ascension_stones_v1';
  const CRAFT_MAT_KEY = 'aether_craft_mats_v1';
  const CRAFT_LV_KEY = 'aether_craft_levels_v1';

  NS.ASCENSION_TIERS = [
    { tier: 1, label: '昇華 I',  roman: 'I',   stoneCost: 3, dupCost: 0, desc: '生命力／攻擊力永久 +12%', hpPct: 0.12, atkPct: 0.12, cdReduce: 0, heroRuneBonus: 0, comboBonus: 0 },
    { tier: 2, label: '昇華 II', roman: 'II',  stoneCost: 5, dupCost: 1, desc: '進場主動技能 CD -1（且生命+8%）', hpPct: 0.08, atkPct: 0, cdReduce: 1, heroRuneBonus: 0, comboBonus: 0 },
    { tier: 3, label: '昇華 III',roman: 'III', stoneCost: 8, dupCost: 1, desc: '角色珠下拉追打 +35%・首消回復 8% 生命', hpPct: 0, atkPct: 0.08, cdReduce: 0, heroRuneBonus: 0.35, comboBonus: 0, heroHealPct: 0.08 },
    { tier: 4, label: '昇華 IV', roman: 'IV',  stoneCost: 12,dupCost: 2, desc: '常駐 +1 Combo 被動・攻擊力再 +15%・翼徽榮光', hpPct: 0.10, atkPct: 0.15, cdReduce: 0, heroRuneBonus: 0, comboBonus: 1 }
  ];

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const v = JSON.parse(raw);
      return v == null ? fallback : v;
    } catch { return fallback; }
  }
  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  NS.CardAscension = {
    getMap() {
      const m = readJson(SAVE_KEY, {});
      return (m && typeof m === 'object') ? m : {};
    },
    getTier(cardId) {
      if (!cardId) return 0;
      const v = Number(this.getMap()[cardId] || 0);
      return Math.max(0, Math.min(4, Math.floor(v)));
    },
    setTier(cardId, tier) {
      if (!cardId) return;
      const m = this.getMap();
      m[cardId] = Math.max(0, Math.min(4, Math.floor(Number(tier) || 0)));
      writeJson(SAVE_KEY, m);
    },
    getStones() {
      return Math.max(0, Math.floor(Number(readJson(STONE_KEY, 6)) || 0));
    },
    addStones(n) {
      const next = Math.max(0, this.getStones() + Math.floor(Number(n) || 0));
      writeJson(STONE_KEY, next);
      return next;
    },
    getCraftMats() {
      return Math.max(0, Math.floor(Number(readJson(CRAFT_MAT_KEY, 4)) || 0));
    },
    addCraftMats(n) {
      const next = Math.max(0, this.getCraftMats() + Math.floor(Number(n) || 0));
      writeJson(CRAFT_MAT_KEY, next);
      return next;
    },
    getCraftLevels() {
      const m = readJson(CRAFT_LV_KEY, {});
      return (m && typeof m === 'object') ? m : {};
    },
    getCraftLevel(craftId) {
      if (!craftId) return 1;
      const v = Math.floor(Number(this.getCraftLevels()[craftId] || 1));
      return Math.max(1, Math.min(3, v));
    },
    getCraftMultiplier(craftId) {
      const lv = this.getCraftLevel(craftId);
      return lv === 3 ? 1.5 : lv === 2 ? 1.25 : 1.0;
    },
    upgradeCraft(craftId) {
      const cur = this.getCraftLevel(craftId);
      if (cur >= 3) return { ok: false, reason: '已達最高 Lv.3' };
      const cost = cur === 1 ? 3 : 6;
      const mats = this.getCraftMats();
      if (mats < cost) return { ok: false, reason: `龍刻熔石不足（需要 ${cost}，目前 ${mats}）` };
      this.addCraftMats(-cost);
      const m = this.getCraftLevels();
      m[craftId] = cur + 1;
      writeJson(CRAFT_LV_KEY, m);
      return { ok: true, newLv: cur + 1, cost };
    },
    getBonuses(cardId) {
      const t = this.getTier(cardId);
      const b = { tier: t, hpPct: 0, atkPct: 0, cdReduce: 0, heroRuneBonus: 0, heroHealPct: 0, comboBonus: 0 };
      for (let i = 0; i < t; i++) {
        const def = NS.ASCENSION_TIERS[i];
        b.hpPct += def.hpPct || 0;
        b.atkPct += def.atkPct || 0;
        b.cdReduce += def.cdReduce || 0;
        b.heroRuneBonus += def.heroRuneBonus || 0;
        b.heroHealPct += def.heroHealPct || 0;
        b.comboBonus += def.comboBonus || 0;
      }
      return b;
    },
    getNextTierInfo(cardId) {
      const cur = this.getTier(cardId);
      if (cur >= 4) return null;
      return NS.ASCENSION_TIERS[cur];
    },
    tryAscend(cardId, inventoryCountMap) {
      const next = this.getNextTierInfo(cardId);
      if (!next) return { ok: false, reason: '已達最高昇華 IV 階' };
      const stones = this.getStones();
      if (stones < next.stoneCost) {
        return { ok: false, reason: `昇華魂石不足（需要 ${next.stoneCost}，目前 ${stones}）` };
      }
      const owned = Math.max(0, Number((inventoryCountMap && inventoryCountMap[cardId]) || 0));
      const usableDups = Math.max(0, owned - 1);
      // Allow bypassing duplicate cost using double stones so players aren't hard-locked!
      let extraStoneCost = 0;
      let dupUsed = 0;
      if (next.dupCost > 0) {
        if (usableDups >= next.dupCost) {
          dupUsed = next.dupCost;
        } else {
          const short = next.dupCost - usableDups;
          dupUsed = usableDups;
          extraStoneCost = short * 4;
          if (stones < next.stoneCost + extraStoneCost) {
            return { ok: false, reason: `重複卡不足 ${short} 張，或改用額外 ${extraStoneCost} 顆魂石替代` };
          }
        }
      }
      this.addStones(-(next.stoneCost + extraStoneCost));
      if (dupUsed > 0 && inventoryCountMap) {
        inventoryCountMap[cardId] = Math.max(1, owned - dupUsed);
      }
      this.setTier(cardId, next.tier);
      return { ok: true, newTier: next.tier, def: next, dupUsed, stoneUsed: next.stoneCost + extraStoneCost };
    },
    getTotalAscendedLevels() {
      const m = this.getMap();
      return Object.values(m).reduce((s, v) => s + Math.max(0, Math.min(4, Math.floor(Number(v) || 0))), 0);
    },
    getMaxCraftLevel() {
      const m = this.getCraftLevels();
      const vals = Object.values(m).map((v) => Math.max(1, Math.min(3, Math.floor(Number(v) || 1))));
      return vals.length ? Math.max(...vals) : 1;
    },
    exportState() {
      return {
        ascension: this.getMap(),
        stones: this.getStones(),
        craftMats: this.getCraftMats(),
        craftLevels: this.getCraftLevels()
      };
    },
    importState(data) {
      if (!data || typeof data !== 'object') return;
      if (data.ascension && typeof data.ascension === 'object') writeJson(SAVE_KEY, data.ascension);
      if (typeof data.stones === 'number') writeJson(STONE_KEY, Math.max(0, Math.floor(data.stones)));
      if (typeof data.craftMats === 'number') writeJson(CRAFT_MAT_KEY, Math.max(0, Math.floor(data.craftMats)));
      if (data.craftLevels && typeof data.craftLevels === 'object') writeJson(CRAFT_LV_KEY, data.craftLevels);
    }
  };

  // Armed Dragon Craft Active Burst Effect Definitions (滿能 100% 主動技：6 通用 + 5 屬性各 2 件)
  NS.CRAFT_ACTIVE_EFFECTS = {
    // 通用
    craft_excalibur:       { name: '星穹斷罪斬',   desc: '全敵防禦歸零＋當回合全隊攻擊 ×1.6＋轉出 5 顆強化光珠', fx: 'break_burst',    atkBoost: 1.6,  defBreak: true },
    craft_chronos:         { name: '永恆時輪凝滯', desc: '延遲全體敵人 1 回合＋本回合轉珠時間 +4 秒＋回復 35% HP', fx: 'delay_heal',     delayTurns: 1, moveTime: 4, healPct: 0.35 },
    craft_aegis:           { name: '蒼穹聖盾庇護', desc: '回復 65% HP＋獲得 2 回合 50% 減傷護盾＋淨化全部負面珠',   fx: 'shield_cleanse', healPct: 0.65, shieldPct: 0.5 },
    craft_dragonfang:      { name: '焚天龍牙破陣', desc: '當回合無視強化護盾＆連擊盾＋全敵承受 25 萬真實火傷',     fx: 'pierce_nuke',    ignoreShields: true, nukeDmg: 250000 },
    craft_echo:            { name: '星鈴迴響連奏', desc: '當回合基礎 Combo +3＋全隊回復 30% HP＋追加追打效果',     fx: 'combo_echo',     comboAdd: 3, healPct: 0.30 },
    craft_abyss:           { name: '冥淵破封禁言', desc: '全體隊員主動技 CD -2＋淨化盤面鎖定與風化符石',           fx: 'cd_cleanse',     cdReduce: 2 },
    // 水屬
    craft_water_trident:   { name: '怒濤破盾陣',   desc: '全隊攻擊 ×1.45＋無視強化盾＋回復 45% HP',               fx: 'water_surge',    atkBoost: 1.45, ignoreShields: true, healPct: 0.45 },
    craft_water_mirror:    { name: '霜月鏡域',     desc: '回復 70% HP＋延遲全體敵人 1 回合＋全隊 50% 減傷護盾',   fx: 'mirror_ward',    healPct: 0.70, delayTurns: 1, shieldPct: 0.5 },
    // 火屬
    craft_fire_greatsword: { name: '赤龍裂空斬',   desc: '全敵防禦歸零＋全隊攻擊 ×1.65＋全敵承受 30 萬火傷',       fx: 'fire_cleave',    defBreak: true, atkBoost: 1.65, nukeDmg: 300000 },
    craft_fire_lantern:    { name: '朱雀涅槃炎',   desc: '當回合基礎 Combo +3＋全隊攻擊 ×1.5＋回復 25% HP',       fx: 'phoenix_flare',  comboAdd: 3, atkBoost: 1.5, healPct: 0.25 },
    // 木屬
    craft_wood_harp:       { name: '森羅萬象曲',   desc: '全體隊員主動技 CD -2＋轉珠時間 +4 秒＋回復 40% HP',     fx: 'forest_hymn',    cdReduce: 2, moveTime: 4, healPct: 0.40 },
    craft_wood_hammer:     { name: '建木鎮岳擊',   desc: '當回合無視所有護盾＋回復 50% HP＋全隊 40% 減傷護盾',     fx: 'worldtree_slam', ignoreShields: true, healPct: 0.50, shieldPct: 0.4 },
    // 光屬
    craft_light_spear:     { name: '破曉審判槍',   desc: '全敵防禦歸零＋全體隊員主動技 CD -1＋全隊攻擊 ×1.45',    fx: 'dawn_judgment',  defBreak: true, cdReduce: 1, atkBoost: 1.45 },
    craft_light_crown:     { name: '熾天榮光降',   desc: '回復 60% HP＋當回合基礎 Combo +2＋全隊攻擊 ×1.55',       fx: 'seraph_grace',   healPct: 0.60, comboAdd: 2, atkBoost: 1.55 },
    // 暗屬
    craft_dark_scythe:     { name: '蝕月斷魂鐮',   desc: '當回合無視所有護盾＋全敵承受 35 萬暗傷＋吸血回復 40% HP', fx: 'eclipse_reap',   ignoreShields: true, nukeDmg: 350000, healPct: 0.40 },
    craft_dark_hourglass:  { name: '噬星逆時咒',   desc: '延遲全體敵人 2 回合＋全體隊員主動技 CD -2',             fx: 'void_rewind',    delayTurns: 2, cdReduce: 2 }
  };
})(window.AetherSpire);
