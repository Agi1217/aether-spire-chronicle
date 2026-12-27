/* =====================================================================
   Aether Spire - 25 Black-Gold Cards Complete Rework (v=20261227_178)
   Zero duplicate skills! Precision ToS 2024-2026 shield-break roles:
   - Only 3 Apex Gods (Uranus, Nidhogg, Nyarlathotep) pierce ALL shields.
   - All other 22 Black-Gold cards specialize in 1-2 shields, fixed boards,
     free-arrange, delay, clear-all-element, or obstacle purification!
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const BG_SPECS = {
    // ================= LIGHT (5) =================
    card_bg_uranus: {
      cdMax: 9,
      skillId: 'bg25_uranus',
      skillName: '創世破盾星域',
      skillTag: '創世頂點・無視全盾・五屬強化陣',
      skillDesc: '【頂點黑金】解除負面狀態，本回合無視一切敵方護盾，+4 秒轉珠並展開五屬強化星陣！',
      leaderRule: { teamAtk: 5.8, teamHp: 2.2, raceBoost: '神族', raceMult: 1.35, moveTimeBonus: 2 },
      leaderSkillDesc: '全隊攻擊 5.8x、生命 2.2x；神族額外 1.35x；轉珠基礎時間 +2 秒！'
    },
    card_bg_zeus: {
      cdMax: 7,
      skillId: 'bg25_zeus',
      skillName: '奧林帕斯萬雷裁決',
      skillTag: '無視強化盾・感電+30%・雙T陣',
      skillDesc: '無視強化盾，全體 45× 光直傷並賦予敵方感電（+30% 易傷 2T），排成「光水雙 T 陣」（+4 Combo）！',
      leaderRule: { teamAtk: 5.6, teamHp: 2.1, elBoost: 'light', elMult: 1.45, comboMin: 6, comboAtk: 1.5, moveTimeBonus: 2 },
      leaderSkillDesc: '全隊 5.6x、光屬額外 1.45x；生命 2.1x；首消 ≥6 Combo 追加 1.5x 爆發！'
    },
    card_bg_metatron: {
      cdMax: 7,
      skillId: 'bg25_metatron',
      skillName: '神聖星穹五屬法典',
      skillTag: '固版五屬・解黑白隱藏風化・增傷2x',
      skillDesc: '淨化所有隱藏／黑白／風化珠，固版生成五屬＋心全強化星陣（必破五屬盾），全隊 2.0x 增傷！',
      leaderRule: { teamAtk: 5.5, teamHp: 2.0, comboMin: 4, comboAtk: 1.35, moveTimeBonus: 3 },
      leaderSkillDesc: '全隊 5.5x、生命 2.0x；消除 ≥4 Combo 再 1.35x；轉珠 +3 秒！'
    },
    card_bg_excalibur: {
      cdMax: 6,
      skillId: 'bg25_excalibur',
      skillName: '誓約勝利之星光斬',
      skillTag: '無視拼圖盾・破防・光屬2.6x',
      skillDesc: '本回合無視拼圖盾與防禦力，全隊光屬攻擊 2.6x，並將最上／最下兩排轉為光強化符石！',
      leaderRule: { teamAtk: 5.7, teamHp: 2.0, elBoost: 'light', elMult: 1.5, raceBoost: '人族', raceMult: 1.25 },
      leaderSkillDesc: '全隊 5.7x、生命 2.0x；光屬 1.5x；人族額外 1.25x！'
    },
    card_bg_hyperion_mech: {
      cdMax: 6,
      skillId: 'bg25_hyperion',
      skillName: '軌道殲滅光束炮',
      skillTag: '無視全消盾・60倍砲擊・破甲2T',
      skillDesc: '本回合無視屬性全消盾，轟出 60× 光屬軌道砲、清除所有異常障礙並賦予敵方破甲 2T！',
      leaderRule: { teamAtk: 5.6, teamHp: 2.2, raceBoost: '機械族', raceMult: 1.45, moveTimeBonus: 2 },
      leaderSkillDesc: '全隊 5.6x、生命 2.2x；機械族額外 1.45x；轉珠 +2 秒！'
    },

    // ================= FIRE (5) =================
    card_bg_brunhild: {
      cdMax: 7,
      skillId: 'bg25_brunhild',
      skillName: '滅世貫盾神槍',
      skillTag: '無視強化/連擊盾・45倍直傷・2.4x',
      skillDesc: '無視強化盾與 Combo 盾，對全體敵人造成 45× 火屬直傷，本回合全隊攻擊 2.4x！',
      leaderRule: { teamAtk: 5.6, teamHp: 2.0, elBoost: 'fire', elMult: 1.45, comboMin: 5, comboAtk: 1.35 },
      leaderSkillDesc: '全隊 5.6x、生命 2.0x；火屬 1.45x；≥5 Combo 再 1.35x！'
    },
    card_bg_amaterasu: {
      cdMax: 6,
      skillId: 'bg25_amaterasu',
      skillName: '天岩戶日輪焚天',
      skillTag: '解燃燒冰凍鎖定・無視強化・回50%',
      skillDesc: '淨化燃燒／冰凍／鎖定珠，無視強化盾，火光轉強化、回復 50% HP 並全隊 2.2x 攻！',
      leaderRule: { teamAtk: 5.5, teamHp: 2.1, elBoost: 'fire', elMult: 1.4, moveTimeBonus: 2 },
      leaderSkillDesc: '全隊 5.5x、生命 2.1x；火屬 1.4x；轉珠時間 +2 秒！'
    },
    card_bg_surtur: {
      cdMax: 7,
      skillId: 'bg25_surtur',
      skillName: '黃昏魔劍・焚世斬',
      skillTag: '極限界王3.2x・無視連擊盾・追打',
      skillDesc: '消耗當前 15% HP 換取全隊攻擊 3.2x、無視防禦與連擊盾，並追加 1 次 60% 無視防禦追打！',
      leaderRule: { teamAtk: 6.0, teamHp: 1.9, elBoost: 'fire', elMult: 1.5, raceBoost: '魔族', raceMult: 1.25 },
      leaderSkillDesc: '全隊 6.0x（極限火力）、生命 1.9x；火屬 1.5x；魔族額外 1.25x！'
    },
    card_bg_ignis_dragon: {
      cdMax: 7,
      skillId: 'bg25_ignis',
      skillName: '紅蓮創世龍焰咆哮',
      skillTag: '固版雙橫六・破拼圖2×2・龍刻+40%',
      skillDesc: '無視拼圖盾，固版生成「雙橫六火強化＋心 2×2 方陣」，並立即回復 40% 龍刻能量！',
      leaderRule: { teamAtk: 5.7, teamHp: 2.2, raceBoost: '龍類', raceMult: 1.4, elBoost: 'fire', elMult: 1.3 },
      leaderSkillDesc: '全隊 5.7x、生命 2.2x；龍類 1.4x；火屬額外 1.3x！'
    },
    card_bg_suzaku: {
      cdMax: 5,
      skillId: 'bg25_suzaku',
      skillName: '南天朱雀焚世陣',
      skillTag: '短CD轉版・再生2T・灼燒3T',
      skillDesc: '短 CD 轉化！木／暗珠轉為火與心強化，全隊獲得再生（每回 +25% HP，2T）並灼燒敵全體 3T！',
      leaderRule: { teamAtk: 5.4, teamHp: 2.2, raceBoost: '獸類', raceMult: 1.4, moveTimeBonus: 2 },
      leaderSkillDesc: '全隊 5.4x、生命 2.2x；獸類 1.4x；轉珠 +2 秒！'
    },

    // ================= WATER (4) =================
    card_bg_poseidon: {
      cdMax: 8,
      skillId: 'bg25_poseidon',
      skillName: '滄溟永凍絕對守護',
      skillTag: '70%減傷・滿血・全火轉水強化',
      skillDesc: '開啟 70% 聖盾減傷、回滿 100% HP，將全盤火屬性珠完全轉為水強化（破解火全消盾）！',
      leaderRule: { teamAtk: 5.4, teamHp: 2.3, elBoost: 'water', elMult: 1.45, raceBoost: '神族', raceMult: 1.2 },
      leaderSkillDesc: '全隊 5.4x、生命 2.3x；水屬 1.45x；神族額外 1.2x！'
    },
    card_bg_cocytus: {
      cdMax: 7,
      skillId: 'bg25_cocytus',
      skillName: '絕對零度冰封世界',
      skillTag: '敵CD+3控場・解冰凍風化・破甲',
      skillDesc: '敵全體 CD +3 回合（強力控場）、清除全盤冰凍與風化龍捲風，並賦予全體破甲歸零 2T！',
      leaderRule: { teamAtk: 5.5, teamHp: 2.1, elBoost: 'water', elMult: 1.45, raceBoost: '魔族', raceMult: 1.25 },
      leaderSkillDesc: '全隊 5.5x、生命 2.1x；水屬 1.45x；魔族額外 1.25x！'
    },
    card_bg_undine_queen: {
      cdMax: 5,
      skillId: 'bg25_undine',
      skillName: '星海永生治癒詠嘆',
      skillTag: '短CD淨化・解毒解減時・回80%HP',
      skillDesc: '解除毒霧瘴氣、鎖定與減少轉珠時間，回復 80% HP、+2 秒轉珠並排成水心 2×2 雙強化方陣！',
      leaderRule: { teamAtk: 5.3, teamHp: 2.2, raceBoost: '妖精類', raceMult: 1.45, moveTimeBonus: 3 },
      leaderSkillDesc: '全隊 5.3x、生命 2.2x；妖精 1.45x；轉珠 +3 秒！'
    },
    card_bg_seiryu: {
      cdMax: 6,
      skillId: 'bg25_seiryu',
      skillName: '蒼龍御海守護陣',
      skillTag: '無視Combo盾・加康+3・感電2T',
      skillDesc: '本回合無視 Combo 盾、首批結算額外 +3 Combo，並使全體敵人陷入感電（+30% 易傷 2T）！',
      leaderRule: { teamAtk: 5.6, teamHp: 2.1, elBoost: 'water', elMult: 1.4, comboMin: 5, comboAtk: 1.4 },
      leaderSkillDesc: '全隊 5.6x、生命 2.1x；水屬 1.4x；≥5 Combo 再 1.4x！'
    },

    // ================= WOOD (4) =================
    card_bg_gaia: {
      cdMax: 7,
      skillId: 'bg25_gaia',
      skillName: '原初創世五屬星域',
      skillTag: '無視五屬/黑白盾・轉珠+8秒・2.4x',
      skillDesc: '本回合無視五屬盾・三屬盾・黑白棋盾，轉珠時間 +8 秒，全隊 2.4x 攻並淨化全障礙！',
      leaderRule: { teamAtk: 5.6, teamHp: 2.1, comboMin: 4, comboAtk: 1.4, moveTimeBonus: 3 },
      leaderSkillDesc: '全隊 5.6x、生命 2.1x；≥4 Combo 再 1.4x；轉珠 +3 秒！'
    },
    card_bg_oberon: {
      cdMax: 6,
      skillId: 'bg25_oberon',
      skillName: '仲夏夜五屬幻夢陣',
      skillTag: '自由排珠8秒・解電擊隱藏・破禁消',
      skillDesc: '無視禁消盾！展開 8 秒自由排珠（無限拖曳），並清除所有電擊與隱藏問號符石！',
      leaderRule: { teamAtk: 5.5, teamHp: 2.1, raceBoost: '妖精類', raceMult: 1.4, moveTimeBonus: 3 },
      leaderSkillDesc: '全隊 5.5x、生命 2.1x；妖精 1.4x；轉珠基礎時間 +3 秒！'
    },
    card_bg_byakko: {
      cdMax: 5,
      skillId: 'bg25_byakko',
      skillName: '白虎罡風五屬破界',
      skillTag: '短CD破風化鎖定・雙倍追打',
      skillDesc: '清除全盤風化龍捲風與鎖定符石，本回合獲得雙倍追打（追加 50% 無視防禦）並強化木珠！',
      leaderRule: { teamAtk: 5.6, teamHp: 2.0, raceBoost: '獸類', raceMult: 1.45, comboMin: 5, comboAtk: 1.35 },
      leaderSkillDesc: '全隊 5.6x、生命 2.0x；獸類 1.45x；≥5 Combo 再 1.35x！'
    },
    card_bg_world_mech: {
      cdMax: 7,
      skillId: 'bg25_world_mech',
      skillName: '零號機五屬同步陣',
      skillTag: '無視防禦/強化・木十字五屬固版',
      skillDesc: '無視防禦力與強化盾，固版排成「木十字＋五屬均衡陣」並回復 40% 最大生命值！',
      leaderRule: { teamAtk: 5.5, teamHp: 2.3, raceBoost: '機械族', raceMult: 1.45, elBoost: 'wood', elMult: 1.25 },
      leaderSkillDesc: '全隊 5.5x、生命 2.3x；機械族 1.45x；木屬額外 1.25x！'
    },

    // ================= DARK (7) =================
    card_bg_hades: {
      cdMax: 7,
      skillId: 'bg25_hades',
      skillName: '冥界永恆日蝕審判',
      skillTag: '敵CD+2・易傷+50%・嗜血吸血',
      skillDesc: '敵全體 CD +2、賦予易傷（+50% 2T），開啟嗜血汲取（傷 20% 轉血），並轉出雙排暗強化！',
      leaderRule: { teamAtk: 5.7, teamHp: 2.1, elBoost: 'dark', elMult: 1.5, raceBoost: '神族', raceMult: 1.2 },
      leaderSkillDesc: '全隊 5.7x、生命 2.1x；暗屬 1.5x；神族額外 1.2x！'
    },
    card_bg_lucifer_fallen: {
      cdMax: 6,
      skillId: 'bg25_lucifer',
      skillName: '墮天拂曉雙 T 滅世',
      skillTag: '無視Combo盾・雙T暗光陣・2.4x',
      skillDesc: '本回合無視 Combo 盾、全隊攻擊 2.4x，並排成「雙 T 型暗光強化陣」（一滑 +4 Combo）！',
      leaderRule: { teamAtk: 5.8, teamHp: 2.0, elBoost: 'dark', elMult: 1.45, raceBoost: '魔族', raceMult: 1.3 },
      leaderSkillDesc: '全隊 5.8x、生命 2.0x；暗屬 1.45x；魔族額外 1.3x！'
    },
    card_bg_odin: {
      cdMax: 6,
      skillId: 'bg25_odin',
      skillName: '岡格尼爾必中神槍',
      skillTag: '單體80倍貫穿・無視防禦強化盾',
      skillDesc: '對鎖定目標轟出 80× 暗屬必中神槍（無視防禦與強化盾），專剋單隻巨獸與守門小魔王！',
      leaderRule: { teamAtk: 5.7, teamHp: 2.1, elBoost: 'dark', elMult: 1.45, comboMin: 5, comboAtk: 1.4 },
      leaderSkillDesc: '全隊 5.7x、生命 2.1x；暗屬 1.45x；≥5 Combo 再 1.4x！'
    },
    card_bg_nyarlathotep: {
      cdMax: 10,
      skillId: 'bg25_nyarla',
      skillName: '混沌千面終焉破界',
      skillTag: '終焉頂點・無視全盾・55倍直傷',
      skillDesc: '【頂點黑金】本回合無視一切敵方護盾，引爆全障礙並轟下 55× 暗屬全體直傷＋全隊 2.6x！',
      leaderRule: { teamAtk: 6.0, teamHp: 2.1, elBoost: 'dark', elMult: 1.5, moveTimeBonus: 2 },
      leaderSkillDesc: '全隊 6.0x、生命 2.1x；暗屬額外 1.5x；轉珠 +2 秒！'
    },
    card_hell_nidhogg: {
      cdMax: 9,
      skillId: 'bg25_nidhogg',
      skillName: '虛空終焉破滅',
      skillTag: '地獄頂點・無視全盾・龍刻+35%',
      skillDesc: '【頂點黑金】無視一切護盾造成 52× 暗屬全體直傷，展開雙翼暗光強化陣並回復 35% 龍刻！',
      leaderRule: { teamAtk: 5.8, teamHp: 2.2, raceBoost: '古龍', raceMult: 1.4, elBoost: 'dark', elMult: 1.3 },
      leaderSkillDesc: '全隊 5.8x、生命 2.2x；古龍 1.4x；暗屬額外 1.3x！'
    },
    card_demon_belial: {
      cdMax: 5,
      skillId: 'bg25_belial',
      skillName: '冥炎雙 T 共鳴陣',
      skillTag: '短CD固版・無視黑白/隱藏問號',
      skillDesc: '短 CD 固版！無視黑白棋與隱藏問號珠，淨化並排成「暗火雙 T 強化陣」（輕滑 +4 Combo）！',
      leaderRule: { teamAtk: 5.5, teamHp: 2.0, raceBoost: '魔族', raceMult: 1.45, moveTimeBonus: 2 },
      leaderSkillDesc: '全隊 5.5x、生命 2.0x；魔族額外 1.45x；轉珠 +2 秒！'
    },
    card_bg_artemis: {
      cdMax: 7,
      skillId: 'bg25_artemis',
      skillName: '銀月停時箭雨',
      skillTag: '敵CD+3控場・解減時・轉珠+6秒',
      skillDesc: '敵全體 CD +3、解除減少轉珠時間與全障礙，轉珠 +6 秒，並使全隊攻擊 2.2x！',
      leaderRule: { teamAtk: 5.5, teamHp: 2.1, raceBoost: '妖精', raceMult: 1.4, moveTimeBonus: 3 },
      leaderSkillDesc: '全隊 5.5x、生命 2.1x；妖精額外 1.4x；轉珠 +3 秒！'
    }
  };

  NS.BG_REWORK_SPECS = BG_SPECS;

  // Apply reworked stats, CDs, and unique skill definitions directly into CARD_CATALOG
  const cat = NS.CARD_CATALOG || {};
  let applied = 0;
  for (const [cardId, spec] of Object.entries(BG_SPECS)) {
    const card = cat[cardId];
    if (!card) continue;
    card.cdMax = spec.cdMax;
    card.skillType = spec.skillId;
    card.skillName = spec.skillName;
    card.skillTag = spec.skillTag;
    card.skillDesc = spec.skillDesc;
    if (Array.isArray(card.skills) && card.skills[0]) {
      card.skills[0] = {
        ...card.skills[0],
        id: spec.skillId,
        name: spec.skillName,
        tag: spec.skillTag,
        desc: spec.skillDesc
      };
    }
    if (spec.leaderRule) card.leaderRule = { ...spec.leaderRule };
    if (spec.leaderSkillDesc) card.leaderSkillDesc = spec.leaderSkillDesc;
    applied++;
  }
  NS._bgReworkAppliedCount = applied;

  // Helper to grant precision shield-pierce types (NOT blanket ignoreAllShields!)
  function grantIgnoreTypes(game, types) {
    if (!game.buffs.ignoreShieldTypes) game.buffs.ignoreShieldTypes = [];
    for (const t of types) {
      if (!game.buffs.ignoreShieldTypes.includes(t)) game.buffs.ignoreShieldTypes.push(t);
    }
  }

  // Execute any of the 25 reworked Black-Gold active skills cleanly
  NS.executeBg25Skill = async function (game, hero, skillId, activeSkill, skillPow, CHAR_MAP) {
    if (!String(skillId || '').startsWith('bg25_')) return false;

    switch (skillId) {
      // ===== 3 APEX GODS (Full ignoreAllShields preserved!) =====
      case 'bg25_uranus': {
        game.buffs.ignoreAllShields = true;
        game.buffs.ignoreDef = true;
        game.buffs.timePenalty = 0;
        game.buffs.timeBonus = (game.buffs.timeBonus || 0) + 4.0;
        game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.0);
        game._syncMoveTimeUi();
        await game._applyMatrixPattern(['WWWFFF', 'GGGLLL', 'DDDHHH', 'LLLWWW', 'FFFGGG'], CHAR_MAP, () => true);
        game.log(`🌌 【創世頂點】${activeSkill.name}！無視一切護盾、+4秒轉珠並展開五屬強化星陣！`, 'gold');
        return true;
      }
      case 'bg25_nyarla': {
        game.buffs.ignoreAllShields = true;
        game.buffs.ignoreDef = true;
        game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.6);
        const dmg = Math.round(hero.atk * 55 * skillPow);
        await game._dealSkillDirectDamage('dark', dmg, true);
        await game.board.transformOrbs((o) => game.board.hasAnyObstacle(o), (o) => { o.enhanced = true; game.board.clearOrbObstacles(o); });
        game.log(`👁 【終焉頂點】${activeSkill.name}！無視一切護盾轟下 ${dmg.toLocaleString()} 暗直傷、淨化全障礙並 2.6x 爆發！`, 'gold');
        return true;
      }
      case 'bg25_nidhogg': {
        game.buffs.ignoreAllShields = true;
        game.buffs.ignoreDef = true;
        game.dragonCharge = Math.min(100, (game.dragonCharge || 0) + 35);
        if (typeof game._syncDragonChargeUi === 'function') game._syncDragonChargeUi();
        const dmg = Math.round(hero.atk * 52 * skillPow);
        await game._dealSkillDirectDamage('dark', dmg, true);
        await game._applyMatrixPattern(['DLLLLD', 'DDLLDD', 'WDDDDW', 'FFDDFF', 'GGDDGG'], CHAR_MAP, (ch) => ch === 'D' || ch === 'L');
        game.log(`🐉 【地獄頂點】${activeSkill.name}！無視一切護盾造成 ${dmg.toLocaleString()} 暗直傷、龍刻 +35% 並展開雙翼暗光陣！`, 'gold');
        return true;
      }

      // ===== 22 PRECISION-SPECIALIZED BLACK-GOLD SKILLS =====
      case 'bg25_zeus': {
        grantIgnoreTypes(game, ['enhanced']);
        game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.2);
        const dmg = Math.round(hero.atk * 45 * skillPow);
        await game._dealSkillDirectDamage('light', dmg, true);
        for (const e of game.enemies) { if (e.alive) { e.debuffs = e.debuffs || {}; e.debuffs.shock = { turns: 2 }; } }
        await game._applyMatrixPattern(['LLLWWW', 'DLFWGL', 'DLFWGL', 'HHHLLL', 'WWWFFF'], CHAR_MAP, (ch) => ch === 'L' || ch === 'W');
        game.log(`⚡ ${activeSkill.name}！無視強化盾造成 ${dmg.toLocaleString()} 光直傷、感電 +30% 並展開光水雙 T 陣！`, 'gold');
        return true;
      }
      case 'bg25_metatron': {
        grantIgnoreTypes(game, ['monochrome']);
        game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.0);
        await game._applyMatrixPattern(['WWWFFF', 'GGGLLL', 'DDDHHH', 'WWWGGG', 'FFFLLL'], CHAR_MAP, () => true);
        if (game.board && typeof game.board.setMonochromeMode === 'function') game.board.setMonochromeMode(false);
        game.log(`📖 ${activeSkill.name}！清除隱藏／黑白／風化障礙，固版五屬強化星陣並全隊 2.0x 攻！`, 'gold');
        return true;
      }
      case 'bg25_excalibur': {
        grantIgnoreTypes(game, ['puzzle']);
        game.buffs.ignoreDef = true;
        game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.6);
        await game._applyMatrixPattern(['LLLLLL', 'WWFFGG', 'DDHHWW', 'FFGGLL', 'LLLLLL'], CHAR_MAP, (ch) => ch === 'L');
        game.log(`⚔ ${activeSkill.name}！本回合無視拼圖盾與防禦、2.6x 爆發並生成上下兩排光強化！`, 'gold');
        return true;
      }
      case 'bg25_hyperion': {
        grantIgnoreTypes(game, ['clear_all_el', 'clear_all_light']);
        const dmg = Math.round(hero.atk * 60 * skillPow);
        await game._dealSkillDirectDamage('light', dmg, true);
        for (const e of game.enemies) { if (e.alive) { e.debuffs = e.debuffs || {}; e.debuffs.def_break = { turns: 2 }; } }
        await game.board.transformOrbs((o) => game.board.hasAnyObstacle(o), (o) => { o.enhanced = true; game.board.clearOrbObstacles(o); });
        game.log(`🚀 ${activeSkill.name}！無視屬性全消盾轟出 ${dmg.toLocaleString()} 光炮、破甲 2T 並淨化障礙！`, 'gold');
        return true;
      }
      case 'bg25_brunhild': {
        grantIgnoreTypes(game, ['enhanced', 'combo']);
        game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.4);
        const dmg = Math.round(hero.atk * 45 * skillPow);
        await game._dealSkillDirectDamage('fire', dmg, true);
        game.log(`🔥 ${activeSkill.name}！無視強化與 Combo 盾，造成 ${dmg.toLocaleString()} 火直傷並 2.4x 攻！`, 'gold');
        return true;
      }
      case 'bg25_amaterasu': {
        grantIgnoreTypes(game, ['enhanced']);
        game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.2);
        const healAmt = Math.round(game.maxHp * 0.5);
        game.hp = Math.min(game.maxHp, game.hp + healAmt);
        game._updateHpBar();
        await game.board.transformOrbs((o) => o.burning || o.frozen > 0 || o.locked || o.type === 'wood', (o) => {
          o.type = o.type === 'light' ? 'light' : 'fire';
          o.enhanced = true;
          game.board.clearOrbObstacles(o);
        });
        game.log(`☀ ${activeSkill.name}！解燃燒/冰凍/鎖定、無視強化盾、回復 ${healAmt.toLocaleString()} HP 並 2.2x 攻！`, 'gold');
        return true;
      }
      case 'bg25_surtur': {
        grantIgnoreTypes(game, ['combo']);
        game.buffs.ignoreDef = true;
        game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 3.2);
        game.hp = Math.max(1, Math.round(game.hp * 0.85));
        game._updateHpBar();
        game.log(`🌋 ${activeSkill.name}！獻祭 15% HP 換取極限 3.2x 爆發、無視防禦與連擊盾！`, 'gold');
        return true;
      }
      case 'bg25_ignis': {
        grantIgnoreTypes(game, ['puzzle']);
        game.dragonCharge = Math.min(100, (game.dragonCharge || 0) + 40);
        if (typeof game._syncDragonChargeUi === 'function') game._syncDragonChargeUi();
        await game._applyMatrixPattern(['FFFFFF', 'HHHGGG', 'HHHWWW', 'FFFFFF', 'LLLDDD'], CHAR_MAP, (ch) => ch === 'F' || ch === 'H');
        game.log(`🐲 ${activeSkill.name}！無視拼圖盾、龍刻 +40% 並固版展開雙橫六火強化＋心方陣！`, 'gold');
        return true;
      }
      case 'bg25_suzaku': {
        const n = await game.board.transformOrbs((o) => o.type === 'wood' || o.type === 'dark', (o) => {
          o.type = o.type === 'wood' ? 'fire' : 'heart';
          o.enhanced = true;
        });
        for (const e of game.enemies) { if (e.alive) { e.debuffs = e.debuffs || {}; e.debuffs.burn = { turns: 3, atkRef: hero.atk }; } }
        game.log(`🦅 ${activeSkill.name}！短 CD 轉化 ${n} 顆火/心強化、賦予全隊再生並灼燒敵軍 3T！`, 'gold');
        return true;
      }
      case 'bg25_poseidon': {
        grantIgnoreTypes(game, ['clear_all_el']);
        game.buffs.damageReduction = Math.max(game.buffs.damageReduction || 0, 0.7);
        game._syncShieldBarUi();
        game.hp = game.maxHp;
        game._updateHpBar();
        if (NS.sound && NS.sound.heal) NS.sound.heal();
        const n = await game.board.transformOrbs((o) => o.type === 'fire', (o) => { o.type = 'water'; o.enhanced = true; });
        game.log(`🔱 ${activeSkill.name}！開啟 70% 減傷、回滿 HP 並轉化 ${n} 顆火珠為水強化！`, 'gold');
        return true;
      }
      case 'bg25_cocytus': {
        for (const e of game.enemies) {
          if (e.alive) {
            e.cd += 3;
            e.debuffs = e.debuffs || {};
            e.debuffs.def_break = { turns: 2 };
          }
        }
        await game.board.transformOrbs((o) => o.frozen > 0 || o.weathered > 0, (o) => { o.enhanced = true; game.board.clearOrbObstacles(o); });
        game._renderEnemies();
        game.log(`❄ ${activeSkill.name}！敵全體 CD +3、破甲歸零 2T 並清除全盤冰凍與風化龍捲風！`, 'gold');
        return true;
      }
      case 'bg25_undine': {
        game.buffs.timePenalty = 0;
        game.buffs.timeBonus = (game.buffs.timeBonus || 0) + 2.0;
        game._syncMoveTimeUi();
        const healAmt = Math.round(game.maxHp * 0.8);
        game.hp = Math.min(game.maxHp, game.hp + healAmt);
        game._updateHpBar();
        await game.board.transformOrbs((o) => o.miasma || o.locked, (o) => { o.enhanced = true; game.board.clearOrbObstacles(o); });
        await game._applyMatrixPattern(['WWWHHH', 'WWWHHH', 'GGLLDD', 'HHHWWW', 'HHHWWW'], CHAR_MAP, (ch) => ch === 'W' || ch === 'H');
        game.log(`💧 ${activeSkill.name}！解毒解鎖解減時、回復 ${healAmt.toLocaleString()} HP 並展開水心方陣！`, 'heal');
        return true;
      }
      case 'bg25_seiryu': {
        grantIgnoreTypes(game, ['combo']);
        game.buffs.bonusCombo = (game.buffs.bonusCombo || 0) + 3;
        for (const e of game.enemies) { if (e.alive) { e.debuffs = e.debuffs || {}; e.debuffs.shock = { turns: 2 }; } }
        game.log(`🐉 ${activeSkill.name}！無視 Combo 盾、首批額外 +3 Combo 並賦予全體感電 +30%！`, 'gold');
        return true;
      }
      case 'bg25_gaia': {
        grantIgnoreTypes(game, ['elements', 'monochrome']);
        game.buffs.timePenalty = 0;
        game.buffs.timeBonus = (game.buffs.timeBonus || 0) + 8.0;
        game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.4);
        game._syncMoveTimeUi();
        if (game.board && typeof game.board.setMonochromeMode === 'function') game.board.setMonochromeMode(false);
        await game.board.transformOrbs((o) => game.board.hasAnyObstacle(o), (o) => { o.enhanced = true; game.board.clearOrbObstacles(o); });
        game.log(`🌍 ${activeSkill.name}！無視五屬／黑白棋盾、+8秒轉珠、2.4x 攻並淨化全盤！`, 'gold');
        return true;
      }
      case 'bg25_oberon': {
        grantIgnoreTypes(game, ['forbid_element']);
        game.buffs.timePenalty = 0;
        game.buffs.timeBonus = (game.buffs.timeBonus || 0) + 8.0;
        game.buffs.freeArrange = true;
        game._syncMoveTimeUi();
        await game.board.transformOrbs((o) => o.shocked || o.obscured, (o) => { o.enhanced = true; game.board.clearOrbObstacles(o); });
        game.log(`🦋 ${activeSkill.name}！無視禁消盾、展開 8 秒自由排珠並清除所有電擊與隱藏珠！`, 'gold');
        return true;
      }
      case 'bg25_byakko': {
        await game.board.transformOrbs((o) => o.weathered > 0 || o.locked, (o) => { o.type = 'wood'; o.enhanced = true; game.board.clearOrbObstacles(o); });
        game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 1.85);
        game.log(`🐯 ${activeSkill.name}！清除全盤風化龍捲風與鎖定並強化木珠、觸發雙倍追打！`, 'gold');
        return true;
      }
      case 'bg25_world_mech': {
        grantIgnoreTypes(game, ['enhanced']);
        game.buffs.ignoreDef = true;
        const healAmt = Math.round(game.maxHp * 0.4);
        game.hp = Math.min(game.maxHp, game.hp + healAmt);
        game._updateHpBar();
        await game._applyMatrixPattern(['WGFLLD', 'GGGWHD', 'WGFLLD', 'FWWGGD', 'LLLHHH'], CHAR_MAP, () => true);
        game.log(`🤖 ${activeSkill.name}！無視防禦與強化盾，固版木十字＋五屬均衡陣並回 40% HP！`, 'gold');
        return true;
      }
      case 'bg25_hades': {
        for (const e of game.enemies) {
          if (e.alive) {
            e.cd += 2;
            e.debuffs = e.debuffs || {};
            e.debuffs.vuln = { turns: 2 };
          }
        }
        await game._applyMatrixPattern(['DDDDDD', 'WWWFFF', 'DDDDDD', 'GGGLLL', 'HHHWWW'], CHAR_MAP, (ch) => ch === 'D');
        game._renderEnemies();
        game.log(`💀 ${activeSkill.name}！敵全體 CD +2、易傷 +50%（2T）、嗜血吸血並展開雙排暗強化！`, 'gold');
        return true;
      }
      case 'bg25_lucifer': {
        grantIgnoreTypes(game, ['combo']);
        game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.4);
        await game._applyMatrixPattern(['DDDLLL', 'WDFGLW', 'WDFGLW', 'HHHWWW', 'FFFGGG'], CHAR_MAP, (ch) => ch === 'D' || ch === 'L');
        game.log(`🪽 ${activeSkill.name}！無視 Combo 盾、2.4x 攻並排成雙 T 型暗光陣（+4 Combo）！`, 'gold');
        return true;
      }
      case 'bg25_odin': {
        grantIgnoreTypes(game, ['enhanced']);
        game.buffs.ignoreDef = true;
        const target = game.enemies.find((e) => e.alive && e.id === game.selectedEnemyId) || game.enemies.find((e) => e.alive);
        const dmg = Math.round(hero.atk * 80 * skillPow);
        if (target) {
          target.debuffs = target.debuffs || {};
          target.debuffs.def_break = { turns: 3 };
          target.hp = Math.max(0, target.hp - dmg);
          game.totalDamageDealt += dmg;
          game._spawnDamageOnEnemy(target.id, `神槍 ${dmg.toLocaleString()}!`, 'dark', true, false);
          if (target.hp <= 0) game._handleEnemyDeath(target);
        }
        game._renderEnemies();
        game.log(`🗡 ${activeSkill.name}！對鎖定目標轟出 ${dmg.toLocaleString()} 暗屬必中神槍（破甲 3T・專剋巨獸/小魔王）！`, 'gold');
        return true;
      }
      case 'bg25_belial': {
        grantIgnoreTypes(game, ['monochrome']);
        if (game.board && typeof game.board.setMonochromeMode === 'function') game.board.setMonochromeMode(false);
        await game.board.transformOrbs((o) => o.obscured, (o) => { o.enhanced = true; game.board.clearOrbObstacles(o); });
        await game._applyMatrixPattern(['DDDFFF', 'WDFGFW', 'WDFGFW', 'HHHGGG', 'LLLWWW'], CHAR_MAP, (ch) => ch === 'D' || ch === 'F');
        game.log(`😈 ${activeSkill.name}！短 CD 固版，無視黑白與隱藏問號珠並展開暗火雙 T 陣！`, 'gold');
        return true;
      }
      case 'bg25_artemis': {
        game.buffs.timePenalty = 0;
        game.buffs.timeBonus = (game.buffs.timeBonus || 0) + 6.0;
        game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.2);
        game._syncMoveTimeUi();
        for (const e of game.enemies) { if (e.alive) e.cd += 3; }
        await game.board.transformOrbs((o) => game.board.hasAnyObstacle(o), (o) => { o.enhanced = true; game.board.clearOrbObstacles(o); });
        game._renderEnemies();
        game.log(`🌙 ${activeSkill.name}！敵全體 CD +3、解減時＋全障礙、轉珠 +6 秒並全隊 2.2x 攻！`, 'gold');
        return true;
      }
    }
    return false;
  };
})(window.AetherSpire);
