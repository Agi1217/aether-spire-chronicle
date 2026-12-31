/* =========================================================================
   Aether Spire - Lunar New Year Deities Expansion Pack (v=20261231_248)
   《天官賜福・新春神祇賀歲典藏》
   - 10 Playable Chinese New Year Deities (No.121 .. No.130, 2-2-2-2-2 Elements)
   - 1 Exclusive Event Boss Card (No.131 赤焰太歲・滅世年獸王, Phase 1 + Phase 2!)
   - Dedicated CNY Team Synergy 《天官賜福・神明保庇》 (3+ / 5+ CNY Deities)
   - 5-Stage Festive Event Dungeon Chain 《歲除迎神錄・新春五福討伐戰》
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const CNY_EVENT_CLEAR_KEY = 'aether_cny_event_clears_v1';

  // 11 Canonical Chinese New Year Cards (No.121 .. No.131)
  const CNY_SPECS = [
    {
      id: 'card_cny_jade_emperor',
      artKey: 'cny_jade_emperor',
      portrait: 'assets/cny_jade_emperor_cg.jpg',
      name: '九天至尊・玉皇大帝',
      shortName: '玉皇大帝',
      element: 'light',
      race: '神族',
      rarity: '黑金',
      tier: 'blackgold',
      weight: 2.2,
      hp: 6850, atk: 3180, rcv: 720, cdMax: 8, startCd: 2,
      atkStyle: 'divine_beam',
      quote: '「朕頒昊天聖諭——天官賜福，萬邪退避，星穹重歸太平！」',
      leaderSkillName: '九霄昊天聖諭',
      leaderSkillDesc: '全隊攻擊 5.8x、生命 2.2x；神族額外 1.4x；轉珠基礎 +3 秒！',
      leaderRule: { teamAtk: 5.8, teamHp: 2.2, raceBoost: '神族', raceMult: 1.4, moveTimeBonus: 3 },
      skillId: 'cny_jade_decree',
      skillName: '玉旨敕令・天官賜福',
      skillTag: '淨化全障・無視強化/連擊/黑白・五屬強化陣・全補',
      skillDesc: '淨化全盤異常障礙，本回合無視強化盾／Combo 盾／黑白棋盾，固版生成五屬＋心全強化吉祥陣，全隊 2.5x 攻並回滿 100% HP！',
      origin: '天界九霄・凌霄寶殿',
      bio: '統御三界十方、正月初九「天公生」萬民共拜的至高天帝，執掌昊天玉璽與二十八宿神光。',
      story: '歲末星穹裂縫驚動天庭，玉皇大帝親率眾新春神祇降臨聖塔，賜下天官祝福助旅人鎮伏赤焰年獸王。'
    },
    {
      id: 'card_cny_wealth_god',
      artKey: 'cny_wealth_god',
      portrait: 'assets/cny_wealth_god_cg.jpg',
      name: '玄壇武財神・趙公明',
      shortName: '五路財神',
      element: 'fire',
      race: '神族',
      rarity: '黑金',
      tier: 'blackgold',
      weight: 2.2,
      hp: 6420, atk: 3480, rcv: 540, cdMax: 6, startCd: 1,
      atkStyle: 'inferno_burst',
      quote: '「正月初五迎財神！金鞭所指之處，招財進寶、萬盾皆碎！」',
      leaderSkillName: '五路招財武神陣',
      leaderSkillDesc: '全隊攻擊 5.7x、生命 2.1x；火／光額外 1.45x；首消 ≥5 Combo 再 1.35x！',
      leaderRule: { teamAtk: 5.7, teamHp: 2.1, elBoost: 'fire', elMult: 1.45, comboMin: 5, comboAtk: 1.35, moveTimeBonus: 2 },
      skillId: 'cny_wealth_whip',
      skillName: '黃金萬兩・金鞭破陣',
      skillTag: '無視全消盾與防禦・55x全體直傷・加3C・雙排火光強化',
      skillDesc: '轟出 55x 火屬無視防禦全體直傷，本回合無視屬性全消盾與防禦力，左右排轉火強化、中排轉光強化，全隊 2T 基礎 +3 Combo 與雙倍追打！',
      origin: '玄壇財庫・五路金殿',
      bio: '手執九節打神金鞭、身伴烈焰黑虎的五路武財神之首，掌管人間財祿與無上爆發威能。',
      story: '趙公明豪邁大笑踏火而來，不僅為星穹旅人帶來無盡金光祝福，更以一記金鞭轟碎一切屬性全消壁壘。'
    },
    {
      id: 'card_cny_mazu',
      artKey: 'cny_mazu',
      portrait: 'assets/cny_mazu_cg.jpg',
      name: '護海聖母・天上聖母・媽祖',
      shortName: '媽祖',
      element: 'water',
      race: '神族',
      rarity: 'SSR',
      tier: 'ssr',
      weight: 4.5,
      hp: 5680, atk: 2420, rcv: 890, cdMax: 5, startCd: 1,
      atkStyle: 'aqua_surge',
      quote: '「紅燈引航，海波不興——願慈航聖浪護佑旅人平安歸來。」',
      leaderSkillName: '慈航定海聖浪',
      leaderSkillDesc: '水屬與神族 4.8x 攻、2.0x 生命、2.2x 回復，全隊常駐減傷！',
      leaderRule: { teamAtk: 4.8, teamHp: 2.0, elBoost: 'water', elMult: 1.35, rcvBoost: 2.2 },
      skillId: 'cny_mazu_aegis',
      skillName: '千里定海・慈航護佑',
      skillTag: '解冰凍風化燃燒・回80%・減傷75%(2T)・無視水全消',
      skillDesc: '立即解除全盤冰凍／風化／燃燒珠，回復 80% HP 並展開 2T 75% 減傷護盾，本回合無視水屬全消盾，暗木轉水強化與心強化！',
      origin: '東海湄洲・聖母天壇',
      bio: '春節走春萬民祈福的護海聖母，手提紅蓮引航寶燈，以碧海聖浪平息一切災厄風暴。',
      story: '凡聞星穹旅人陷入絕境，媽祖便提燈踏浪現身，溫柔卻堅定地築起連魔王絕殺也無法擊穿的碧海守護。'
    },
    {
      id: 'card_cny_guanyu',
      artKey: 'cny_guanyu',
      portrait: 'assets/cny_guanyu_cg.jpg',
      name: '忠義武聖・關聖帝君',
      shortName: '關聖帝君',
      element: 'wood',
      race: '神族',
      rarity: 'SSR',
      tier: 'ssr',
      weight: 4.5,
      hp: 5820, atk: 3120, rcv: 460, cdMax: 6, startCd: 1,
      atkStyle: 'blade_cross',
      quote: '「青龍偃月在此——區區妖邪結界，一刀斬之！」',
      leaderSkillName: '過關斬將・青龍威',
      leaderSkillDesc: '木屬與神族 5.0x 攻、1.9x 生命；達成 ≥5 Combo 追加 1.45x！',
      leaderRule: { teamAtk: 5.0, teamHp: 1.9, elBoost: 'wood', elMult: 1.4, comboMin: 5, comboAtk: 1.45 },
      skillId: 'cny_guanyu_cleave',
      skillName: '青龍偃月・單刀斬盾',
      skillTag: '無視拼圖盾與防禦・75x重斬・破甲2T・全隊2.4x',
      skillDesc: '本回合無視拼圖盾與防禦力，對敵降下 75x 木屬青龍重斬並附加破甲（2T），全隊爆發 2.4x 並將中間橫排轉為木強化！',
      origin: '武聖神殿・春秋義堂',
      bio: '身披翡翠青龍戰袍的忠義武聖，亦為商界信奉的武財守護神，擅以絕世刀氣一斬破局。',
      story: '無論多艱澀的拼圖結界，在青龍偃月刀的浩然正氣之前皆如紙糊般應聲碎裂。'
    },
    {
      id: 'card_cny_zhongkui',
      artKey: 'cny_zhongkui',
      portrait: 'assets/cny_zhongkui_cg.jpg',
      name: '伏魔天師・鍾馗',
      shortName: '鍾馗',
      element: 'dark',
      race: '神族',
      rarity: 'SSR',
      tier: 'ssr',
      weight: 4.5,
      hp: 5540, atk: 2980, rcv: 510, cdMax: 6, startCd: 1,
      atkStyle: 'void_slash',
      quote: '「判官筆落，鬼魅伏誅！除夕鎮宅，豈容妖邪放肆！」',
      leaderSkillName: '鐵面判官鎮百鬼',
      leaderSkillDesc: '暗屬與神族 4.9x 攻、1.95x 生命；基礎轉珠 +2 秒！',
      leaderRule: { teamAtk: 4.9, teamHp: 1.95, elBoost: 'dark', elMult: 1.4, moveTimeBonus: 2 },
      skillId: 'cny_zhongkui_exorcise',
      skillName: '判官筆落・百鬼退散',
      skillTag: '解黑白/鎖珠/迷霧・全體50x直傷・延遲CD+2',
      skillDesc: '解除全盤鎖定／迷霧／黑白棋盾效果，對全體敵人造成 50x 暗屬無視防禦直傷並延遲全體敵人行動 CD +2，暗珠全轉強化！',
      origin: '終南伏魔壇',
      bio: '除夕家家戶戶張貼鎮宅的驅魔天師，身伴五福金蝠，鐵面無私專斬世間邪祟。',
      story: '鍾馗一筆定陰陽、七星劍斬妖氛，對付擅長迷霧、鎖珠與黑白幻術的魔王有奇效。'
    },
    {
      id: 'card_cny_guanyin',
      artKey: 'cny_guanyin',
      portrait: 'assets/cny_guanyin_cg.jpg',
      name: '慈航甘露・觀世音菩薩',
      shortName: '觀世音菩薩',
      element: 'water',
      race: '神族',
      rarity: 'SSR',
      tier: 'ssr',
      weight: 4.5,
      hp: 5450, atk: 2560, rcv: 920, cdMax: 6, startCd: 1,
      atkStyle: 'holy_nova',
      quote: '「楊柳甘露灑人間，願眾生離苦得樂，歲歲平安。」',
      leaderSkillName: '大悲甘露無量界',
      leaderSkillDesc: '全隊 4.6x 攻、2.5x 回復；轉珠時間 +3 秒！',
      leaderRule: { teamAtk: 4.6, teamHp: 2.0, rcvBoost: 2.5, moveTimeBonus: 3 },
      skillId: 'cny_guanyin_zen',
      skillName: '玉淨楊柳・時空禪定',
      skillTag: '10秒自由排珠・回滿100%・全隊加2C(2T)',
      skillDesc: '進入 10 秒自由排珠（可多次放手重抓），立即回復 100% 生命並賦予全隊 2T「基礎 Combo +2」與水心強化轉換！',
      origin: '南海普陀・紫竹林',
      bio: '除夕初一頭香家家祈福的大慈大悲菩薩，手持白玉淨瓶與楊柳枝，化甘露為無上靜心之力。',
      story: '在菩薩慈悲星光籠罩下，時間彷彿歸於禪定，讓旅人從容排出完美十連破盾陣勢。'
    },
    {
      id: 'card_cny_wenchang',
      artKey: 'cny_wenchang',
      portrait: 'assets/cny_wenchang_cg.jpg',
      name: '文運昌隆・文昌帝君',
      shortName: '文昌帝君',
      element: 'light',
      race: '神族',
      rarity: 'SR',
      tier: 'sr',
      weight: 6.0,
      hp: 4480, atk: 2340, rcv: 610, cdMax: 5, startCd: 1,
      atkStyle: 'star_rain',
      quote: '「魁星點斗，筆落驚雷——祝君開春智慧通達，金榜題名！」',
      leaderSkillName: '文曲星曜陣',
      leaderSkillDesc: '光屬與神族 3.8x 攻、1.6x 生命；轉珠 +2 秒！',
      leaderRule: { teamAtk: 3.8, teamHp: 1.6, elBoost: 'light', elMult: 1.35, moveTimeBonus: 2 },
      skillId: 'cny_wenchang_ink',
      skillName: '魁星點斗・金榜題名',
      skillTag: '隊友全體CD-2・加4秒・底排光強化・光1.9x',
      skillDesc: '全隊其他成員主動技 CD 立即 -2，本回合轉珠 +4 秒、底排轉光強化符石，全隊光屬攻擊 1.9x！',
      origin: '梓潼文昌宮',
      bio: '掌管人間文運與智慧的魁星神君，朱筆一點便能加速全隊技轉並指點破敵良策。',
      story: '每逢開春，無數學子與策士皆向文昌帝君祈求靈思湧現，化險為夷。'
    },
    {
      id: 'card_cny_tudigong',
      artKey: 'cny_tudigong',
      portrait: 'assets/cny_tudigong_cg.jpg',
      name: '厚德載物・福德正神・土地公',
      shortName: '土地公',
      element: 'wood',
      race: '神族',
      rarity: 'SR',
      tier: 'sr',
      weight: 6.0,
      hp: 5120, atk: 2080, rcv: 680, cdMax: 5, startCd: 1,
      atkStyle: 'emerald_bloom',
      quote: '「呵呵呵，年頭做牙拜土地，保佑你龍刻滿格、平安發大財！」',
      leaderSkillName: '五穀豐登福地',
      leaderSkillDesc: '木屬與神族 3.8x 攻、1.8x 生命、1.6x 回復！',
      leaderRule: { teamAtk: 3.8, teamHp: 1.8, elBoost: 'wood', elMult: 1.35, rcvBoost: 1.6 },
      skillId: 'cny_tudi_blessing',
      skillName: '五穀豐登・福佑蒼生',
      skillTag: '龍刻充能+45%・回60%・減傷50%・轉木心強化',
      skillDesc: '立即為星穹龍刻充能 +45%、回復 60% HP、展開 1T 50% 減傷護盾，隨機將 6 顆珠轉為木強化與心強化！',
      origin: '福德正神古祠',
      bio: '最親民和藹的大地守護神，手持龍頭拐杖與大金元寶，賜予旅人厚實護盾與龍刻神力。',
      story: '別小看土地公慈祥的笑容，關鍵時刻一口氣灌滿龍刻能量，正是逆轉王關的秘密武器！'
    },
    {
      id: 'card_cny_zaojun',
      artKey: 'cny_zaojun',
      portrait: 'assets/cny_zaojun_cg.jpg',
      name: '司命灶君・九天東廚灶神',
      shortName: '司命灶神',
      element: 'fire',
      race: '神族',
      rarity: 'SR',
      tier: 'sr',
      weight: 6.0,
      hp: 4560, atk: 2410, rcv: 590, cdMax: 4, startCd: 0,
      atkStyle: 'flame_spiral',
      quote: '「上天言好事，下界保平安——這口祥瑞仙火便化為諸君戰力吧！」',
      leaderSkillName: '九天東廚祥火',
      leaderSkillDesc: '火屬與神族 3.9x 攻、1.6x 生命！',
      leaderRule: { teamAtk: 3.9, teamHp: 1.6, elBoost: 'fire', elMult: 1.35 },
      skillId: 'cny_zaojun_feast',
      skillName: '上天言好事・灶火烹祥',
      skillTag: '淨化燃燒瘴氣轉心強化・最高2.5x增傷・回40%',
      skillDesc: '淨化場上全部燃燒／瘴氣珠轉為心強化，最上排轉火強化，回血 40% 並全隊攻擊最高 2.5x！',
      origin: '九天東廚司命府',
      bio: '臘月送神、正月迎神的家中祥瑞灶神，擅將惡意灼燒與瘴氣化作滋養全隊的甘美仙焰。',
      story: '凡有年獸爆竹燃燒盤面之處，灶神一揮玉簡便能將烈焰反轉為全隊爆發能量。'
    },
    {
      id: 'card_cny_doorgods',
      artKey: 'cny_doorgods',
      portrait: 'assets/cny_doorgods_cg.jpg',
      name: '鎮宅雙門神・神荼鬱壘',
      shortName: '雙門神',
      element: 'dark',
      race: '神族',
      rarity: 'SR',
      tier: 'sr',
      weight: 6.0,
      hp: 4890, atk: 2480, rcv: 430, cdMax: 5, startCd: 1,
      atkStyle: 'twin_strike',
      quote: '「桃符既立，雙神鎮門！敢犯我境者，斧錘伺候！」',
      leaderSkillName: '桃符鎮宅雙神陣',
      leaderSkillDesc: '暗屬與神族 4.0x 攻、1.7x 生命！',
      leaderRule: { teamAtk: 4.0, teamHp: 1.7, elBoost: 'dark', elMult: 1.35 },
      skillId: 'cny_doorgods_ward',
      skillName: '桃符鎮煞・雙門迎春',
      skillTag: '敵虛弱-35%＆感電+30%(2T)・無視強化盾・雙排暗水強化',
      skillDesc: '賦予全體敵人虛弱（攻 -35%）與感電（易傷 +30%）2 回合，本回合無視強化盾，左右排轉為暗強化與水強化！',
      origin: '度朔山・古桃木天門',
      bio: '除夕守護萬家大門的太古雙門神，玄金巨斧與降魔金瓜錘齊出，令一切猛獸攻勢大減。',
      story: '神荼與鬱壘同心連攜，既能大幅削弱魔王重擊，又能替隊伍打開致命易傷缺口。'
    },
    {
      id: 'card_cny_nian_boss',
      artKey: 'cny_nian_boss',
      portrait: 'assets/cny_nian_boss_cg.jpg',
      name: '赤焰太歲・滅世年獸王',
      shortName: '赤焰年獸王',
      element: 'fire',
      race: '獸類',
      rarity: 'SSR',
      tier: 'ssr',
      weight: 0, // Exclusive event clear reward card (not polluting normal pool)
      hp: 6180, atk: 3250, rcv: 320, cdMax: 6, startCd: 1,
      atkStyle: 'bite',
      quote: '「吼啊啊——！！爆竹也攔不住本王吞噬歲末星穹的太歲怒火！！」',
      leaderSkillName: '太歲紅蓮狂獸吼',
      leaderSkillDesc: '火屬與獸類 5.2x 攻、2.0x 生命；消除 ≥5 Combo 額外 1.4x！',
      leaderRule: { teamAtk: 5.2, teamHp: 2.0, elBoost: 'fire', elMult: 1.4, comboMin: 5, comboAtk: 1.4 },
      skillId: 'cny_nian_roar',
      skillName: '歲末爆竹・赤焰焚界',
      skillTag: '65x火屬狂咬直傷・無視強化/Combo盾・全隊2.3x',
      skillDesc: '狂暴撕咬轟出 65x 火屬全體直傷，本回合無視強化盾與 Combo 盾，將心珠與水珠轉為火強化符石，全隊攻擊 2.3x！',
      origin: '歲末裂縫・太歲火山',
      bio: '趁除夕夜甦醒的傳說太古年獸之王，頭頂紅金巨角、周身燃燒歲末紅蓮烈焰，為新春特別副本最終霸主。',
      story: '被玩家與新春十神聯手折服後，願將滅世太歲之力借予星穹召喚師，成為最強火屬獸族戰將！'
    }
  ];

  NS.CNY_CARD_IDS = new Set(CNY_SPECS.map((s) => s.id));
  NS.CNY_GACHA_IDS = CNY_SPECS.filter((s) => s.weight > 0).map((s) => s.id);
  NS.CNY_LORE_MAP = {};

  // Register all 11 CNY cards into CARD_CATALOG, ALL_CARDS, GACHA_POOL & ANIME_ART
  CNY_SPECS.forEach((sp) => {
    NS.ANIME_ART = NS.ANIME_ART || {};
    NS.TOS_ART = NS.TOS_ART || {};
    NS.ANIME_ART[sp.artKey] = sp.portrait;
    NS.TOS_ART[sp.artKey] = sp.portrait;

    const skObj = { id: sp.skillId, name: sp.skillName, tag: sp.skillTag, desc: sp.skillDesc };
    const cardObj = {
      id: sp.id,
      name: sp.name,
      shortName: sp.shortName,
      element: sp.element,
      race: sp.race,
      rarity: sp.rarity,
      isCnyDeity: true,
      hp: sp.hp,
      atk: sp.atk,
      rcv: sp.rcv,
      cdMax: sp.cdMax,
      startCd: sp.startCd,
      portrait: sp.portrait,
      quote: sp.quote,
      leaderSkillName: sp.leaderSkillName,
      leaderSkillDesc: sp.leaderSkillDesc,
      leaderRule: sp.leaderRule,
      skills: [skObj],
      skillName: sp.skillName,
      skillTag: sp.skillTag,
      skillDesc: sp.skillDesc,
      skillType: sp.skillId,
      customAtkStyle: sp.atkStyle
    };

    if (NS.CARD_CATALOG) NS.CARD_CATALOG[cardObj.id] = cardObj;
    if (Array.isArray(NS.ALL_CARDS) && !NS.ALL_CARDS.some((c) => c.id === cardObj.id)) {
      NS.ALL_CARDS.push(cardObj);
    }
    if (sp.weight > 0 && Array.isArray(NS.GACHA_POOL) && !NS.GACHA_POOL.some((p) => p.cardId === cardObj.id)) {
      NS.GACHA_POOL.push({ cardId: cardObj.id, weight: sp.weight, tier: sp.tier, isCny: true });
    }
    NS.CNY_LORE_MAP[cardObj.id] = {
      origin: sp.origin,
      bio: sp.bio,
      story: sp.story,
      motion: sp.element === 'water' ? 'motion-aqua' : sp.element === 'fire' ? 'motion-fierce' : sp.element === 'dark' ? 'motion-arcane' : 'motion-divine'
    };
  });

  // Re-index canonical card numbers (No.001 .. No.131)
  if (Array.isArray(NS.ALL_CARDS)) {
    NS.ALL_CARDS.forEach((card, idx) => {
      card.cardNum = idx + 1;
      card.cardNo = `No.${String(idx + 1).padStart(3, '0')}`;
    });
  }

  // Dedicated CNY Team Synergy 《天官賜福・神明保庇》
  NS.computeCnyTeamSynergy = function (heroes) {
    const cnt = (heroes || []).filter((h) => h && (h.isCnyDeity || NS.CNY_CARD_IDS.has(h.cardId || h.id))).length;
    if (cnt >= 5) {
      return {
        active: true,
        count: cnt,
        tier: 2,
        name: '天官賜福・眾神降臨',
        statMult: 1.45,
        moveTimeBonus: 2.0,
        endTurnHealPct: 0.15,
        desc: `隊伍含 ${cnt} 位新春神明：全隊三圍 ×1.45、轉珠 +2s、每回合結束回血 15%！`
      };
    }
    if (cnt >= 3) {
      return {
        active: true,
        count: cnt,
        tier: 1,
        name: '天官賜福・吉星高照',
        statMult: 1.25,
        moveTimeBonus: 1.0,
        endTurnHealPct: 0.10,
        desc: `隊伍含 ${cnt} 位新春神明：全隊三圍 ×1.25、轉珠 +1s、每回合結束回血 10%！`
      };
    }
    return { active: false, count: cnt, tier: 0, name: '', statMult: 1.0, moveTimeBonus: 0, endTurnHealPct: 0, desc: '' };
  };

  // =========================================================================
  // 5-STAGE FESTIVE SPECIAL DUNGEON CHAIN: 《歲除迎神錄・新春五福討伐戰》
  // =========================================================================
  NS.CNY_EVENT_STAGES = [
    {
      id: 'special_cny_1',
      order: 1,
      shortTitle: '新春 1・除夕守歲',
      title: '🏮 新春特別關 1：除夕守歲・灶火門神陣',
      subtitle: '灶神爆竹試煉 ＋ 雙門神「同生共死」守歲考驗！',
      rewardCardId: 'card_cny_zaojun',
      rewardLabel: '🎁 首通送【司命灶神】＋ 💎3 石',
      bgTheme: 'cny',
      isBossStage: false,
      isSpecial: true,
      isCnyEvent: true,
      clearExp: 2200,
      firstClearStones: 3,
      repeatClearStones: 1,
      waves: [
        {
          waveNum: 1,
          title: '除夕守歲（Wave 1/3）：賀歲燈火靈衛',
          subtitle: '熟悉新春紅金天宮戰場，迎擊守歲精靈！',
          enemies: [
            { id: 'cny1_w1a', cardId: 'card_mob_ignis_knight', name: '朱紅守歲火衛', race: '神族', element: 'fire', hp: 42000, atk: 3200, def: 200, cdMax: 2, cd: 2, portrait: 'assets/mob_ignis_knight_cg.jpg', desc: '手持宮燈巡守除夕天門的烈焰神衛。' },
            { id: 'cny1_w1b', cardId: 'card_mob_star_owl', name: '報喜星羽靈鳥', race: '獸類', element: 'light', hp: 38000, atk: 2900, def: 180, cdMax: 3, cd: 2, portrait: 'assets/mob_star_owl_cg.jpg', desc: '於爆竹聲中報喜的祥瑞靈鳥。' }
          ]
        },
        {
          waveNum: 2,
          title: '除夕守歲（Wave 2/3）：司命灶君・爆竹考驗',
          subtitle: '灶神先制點燃爆竹燃燒珠，展現避火轉珠技巧！',
          initialObstacles: [{ kind: 'burn', count: 3 }],
          enemies: [
            { id: 'cny1_w2a', cardId: 'card_cny_zaojun', name: '司命灶君・灶神', race: '神族', element: 'fire', hp: 88000, atk: 4400, def: 320, cdMax: 2, cd: 2, portrait: 'assets/cny_zaojun_cg.jpg', attackSkill: { name: '新春爆竹火', effects: [{ kind: 'burn', count: 2 }], desc: '點燃 2 顆爆竹燃燒珠！' }, desc: '檢驗旅人面對爆竹燃燒珠的控珠身手！' }
          ]
        },
        {
          waveNum: 3,
          title: '除夕守歲（Wave 3/3）：鎮宅雙門神・同生共死',
          subtitle: '⛓ 雙門神同心守歲，須於同回合雙殺，否則會復活同伴！',
          enemies: [
            { id: 'cny1_w3a', cardId: 'card_cny_doorgods', name: '門神・神荼', race: '神族', element: 'dark', hp: 96000, atk: 4800, def: 380, cdMax: 2, cd: 2, soulLinkGroup: 'cny_twins', portrait: 'assets/cny_doorgods_cg.jpg', desc: '⛓ 同生共死雙子：須與鬱壘同回合雙殺！' },
            { id: 'cny1_w3b', cardId: 'card_cny_doorgods', name: '門神・鬱壘', race: '神族', element: 'dark', hp: 96000, atk: 4800, def: 380, cdMax: 3, cd: 3, soulLinkGroup: 'cny_twins', portrait: 'assets/cny_doorgods_cg.jpg', desc: '⛓ 同生共死雙子：須與神荼同回合雙殺！' }
          ]
        }
      ]
    },
    {
      id: 'special_cny_2',
      order: 2,
      shortTitle: '新春 2・初一迎財',
      title: '🏮 新春特別關 2：初一開運・五路財神金庫',
      subtitle: '必遇 2 隻黃金元寶魂石怪 ＋ 五路武財神強化符石試煉！',
      rewardCardId: 'card_cny_tudigong',
      rewardLabel: '🎁 首通送【福德土地公】＋ 💎4 石＋魂石',
      bgTheme: 'cny',
      isBossStage: false,
      isSpecial: true,
      isCnyEvent: true,
      clearExp: 4800,
      firstClearStones: 4,
      repeatClearStones: 1,
      waves: [
        {
          waveNum: 1,
          title: '初一迎財（Wave 1/3）：招財靈獸守庫',
          subtitle: '擊退守財靈獸，開啟五路金庫大門！',
          enemies: [
            { id: 'cny2_w1a', cardId: 'card_mob_solar_lion', name: '瑞獅迎春金獸', race: '獸類', element: 'light', hp: 72000, atk: 4500, def: 300, cdMax: 2, cd: 2, portrait: 'assets/mob_solar_lion_cg.jpg', desc: '鎮守財神金庫的瑞獅靈獸。' },
            { id: 'cny2_w1b', cardId: 'card_mob_golden_bee', name: '聚寶金蜂', race: '妖精類', element: 'light', hp: 64000, atk: 3900, def: 260, cdMax: 2, cd: 3, portrait: 'assets/mob_golden_bee_cg.jpg', desc: '收集金粉的祥瑞金蜂。' }
          ]
        },
        {
          waveNum: 2,
          title: '初一迎財（Wave 2/3）：💰 雙黃金元寶魂石怪亂入！',
          subtitle: '2 回合內連擊擊破即額外賺取昇華魂石＋龍刻熔石＋魔法石！',
          enemies: [
            { id: 'cny2_w2a', cardId: 'card_soul_slime_gold', name: '💰 招財金元寶史萊姆', race: '強化素材', element: 'light', hp: 15, atk: 900, def: 999999, cdMax: 2, cd: 2, isBonusSlime: true, fleeTurns: 2, portrait: 'assets/soul_slime_gold_cg.jpg', desc: '2 回合內擊破必送昇華魂石＋熔石＋魔法石！' },
            { id: 'cny2_w2b', cardId: 'card_soul_slime_gold', name: '💰 進寶金元寶史萊姆', race: '強化素材', element: 'light', hp: 15, atk: 900, def: 999999, cdMax: 2, cd: 2, isBonusSlime: true, fleeTurns: 2, portrait: 'assets/soul_slime_gold_cg.jpg', desc: '2 回合內擊破必送昇華魂石＋熔石＋魔法石！' }
          ]
        },
        {
          waveNum: 3,
          title: '初一迎財（Wave 3/3）：土地公 ＆ 玄壇武財神',
          subtitle: '武財神展開「強化符石盾」，以五連以上強化珠一舉破財陣！',
          enemies: [
            { id: 'cny2_w3a', cardId: 'card_cny_tudigong', name: '福德正神・土地公', race: '神族', element: 'wood', hp: 145000, atk: 5200, def: 480, cdMax: 3, cd: 3, portrait: 'assets/cny_tudigong_cg.jpg', desc: '厚德守護金庫的慈祥土地公。' },
            { id: 'cny2_w3b', cardId: 'card_cny_wealth_god', name: '玄壇武財神・趙公明', race: '神族', element: 'fire', hp: 220000, atk: 7800, def: 620, cdMax: 2, cd: 2, isSoloGiant: true, shield: { type: 'enhanced', label: '金鞭強化盾', desc: '須消除含強化符石 (+) 的珠組方可破防！' }, portrait: 'assets/cny_wealth_god_cg.jpg', desc: '通過武財神考驗，招來滿滿財運！' }
          ]
        }
      ]
    },
    {
      id: 'special_cny_3',
      order: 3,
      shortTitle: '新春 3・碧海慈航',
      title: '🏮 新春特別關 3：初三祈福・碧海慈航試煉',
      subtitle: '媽祖「水屬全消盾」＋ 觀音先制心珠禪定考驗！',
      rewardCardId: 'card_cny_wenchang',
      rewardLabel: '🎁 首通送【文昌帝君】＋ 💎4 石＋熔石',
      bgTheme: 'cny',
      isBossStage: false,
      isSpecial: true,
      isCnyEvent: true,
      clearExp: 5600,
      firstClearStones: 4,
      repeatClearStones: 1,
      waves: [
        {
          waveNum: 1,
          title: '碧海慈航（Wave 1/3）：文昌星宿仙衛',
          subtitle: '文昌帝君先以迷霧考驗旅人記憶力！',
          initialObstacles: [{ kind: 'obscure', count: 3 }],
          enemies: [
            { id: 'cny3_w1a', cardId: 'card_cny_wenchang', name: '文運昌隆・文昌帝君', race: '神族', element: 'light', hp: 160000, atk: 6200, def: 460, cdMax: 2, cd: 2, portrait: 'assets/cny_wenchang_cg.jpg', desc: '以星宿考題試煉旅人的文昌神君。' }
          ]
        },
        {
          waveNum: 2,
          title: '碧海慈航（Wave 2/3）：滄海龍衛',
          subtitle: '極寒浪潮凍結符石，穩健消心回血推進！',
          initialObstacles: [{ kind: 'freeze', count: 2 }],
          enemies: [
            { id: 'cny3_w2a', cardId: 'card_mob_tide_knight', name: '鎮海潮汐神將', race: '神族', element: 'water', hp: 155000, atk: 6400, def: 450, cdMax: 2, cd: 2, portrait: 'assets/mob_tide_knight_cg.jpg', desc: '護衛湄洲聖海的潮汐神將。' },
            { id: 'cny3_w2b', cardId: 'card_mob_mist_nymph', name: '甘露雲仙', race: '妖精類', element: 'water', hp: 140000, atk: 5800, def: 420, cdMax: 3, cd: 2, portrait: 'assets/mob_mist_nymph_cg.jpg', desc: '灑下雲霧露珠的仙靈。' }
          ]
        },
        {
          waveNum: 3,
          title: '碧海慈航（Wave 3/3）：天上聖母・媽祖 ＆ 觀世音菩薩',
          subtitle: '媽祖展開「水屬性全消盾」，請善用盤面上方殘珠提示歸零破盾！',
          enemies: [
            { id: 'cny3_w3a', cardId: 'card_cny_mazu', name: '天上聖母・媽祖', race: '神族', element: 'water', hp: 310000, atk: 8800, def: 700, cdMax: 2, cd: 2, shield: { type: 'clear_all_el', element: 'water', label: '水屬性全消盾', desc: '須於首消時將盤面所有水屬性珠完全消除（0 顆殘留）！' }, portrait: 'assets/cny_mazu_cg.jpg', desc: '以定海碧濤考驗旅人控珠精準度的媽祖。' },
            { id: 'cny3_w3b', cardId: 'card_cny_guanyin', name: '慈航甘露・觀世音菩薩', race: '神族', element: 'water', hp: 280000, atk: 7400, def: 650, cdMax: 3, cd: 3, preemptiveConvert: { fromEl: 'dark', toEl: 'heart', count: 5, msg: '🪷 觀音灑下楊柳甘露，將 5 顆暗珠淨化為心珠！' }, portrait: 'assets/cny_guanyin_cg.jpg', desc: '灑下楊柳甘露的慈悲菩薩。' }
          ]
        }
      ]
    },
    {
      id: 'special_cny_4',
      order: 4,
      shortTitle: '新春 4・武聖斬邪',
      title: '🏮 新春特別關 4：初五破邪・武聖天師問道',
      subtitle: '關聖帝君「2×2 拼圖盾」＋ 鍾馗「黑白棋 5+C 盾」雙神高難試煉！',
      rewardCardId: 'card_cny_doorgods',
      rewardLabel: '🎁 首通送【鎮宅雙門神】＋ 💎5 石＋魂石',
      bgTheme: 'cny',
      isBossStage: false,
      isSpecial: true,
      isCnyEvent: true,
      clearExp: 7200,
      firstClearStones: 5,
      repeatClearStones: 2,
      waves: [
        {
          waveNum: 1,
          title: '武聖問道（Wave 1/3）：赤兔虎衛先鋒',
          subtitle: '迎戰武聖帳下精銳神衛！',
          enemies: [
            { id: 'cny4_w1a', cardId: 'card_mob_obsidian_tiger', name: '玄壇黑虎戰神', race: '獸類', element: 'dark', hp: 240000, atk: 9200, def: 600, cdMax: 2, cd: 2, portrait: 'assets/mob_obsidian_tiger_cg.jpg', desc: '財神與武聖座下的猛虎護衛。' },
            { id: 'cny4_w1b', cardId: 'card_mob_emerald_dragon', name: '青龍刀靈', race: '龍類', element: 'wood', hp: 260000, atk: 9600, def: 640, cdMax: 2, cd: 3, portrait: 'assets/mob_emerald_dragon_cg.jpg', desc: '寄宿於偃月刀中的青龍氣靈。' }
          ]
        },
        {
          waveNum: 2,
          title: '武聖問道（Wave 2/3）：忠義武聖・關聖帝君',
          subtitle: '單體巨神降臨！填滿「2×2 拼圖結界」或開啟破盾技迎接青龍偃月！',
          enemies: [
            { id: 'cny4_w2a', cardId: 'card_cny_guanyu', name: '忠義武聖・關聖帝君', race: '神族', element: 'wood', hp: 460000, atk: 12800, def: 880, cdMax: 2, cd: 2, isSoloGiant: true, shield: { type: 'puzzle', puzzle: (NS.PUZZLE_PATTERNS && NS.PUZZLE_PATTERNS.square2x2) || { name: '2×2 拼圖盾', cells: [[1,2],[1,3],[2,2],[2,3]] }, label: '2×2 拼圖盾', desc: '須以同色符石填滿 2×2 拼圖框格方可破防！' }, portrait: 'assets/cny_guanyu_cg.jpg', desc: '考驗旅人純粹武藝與排珠功力的武聖關公！' }
          ]
        },
        {
          waveNum: 3,
          title: '武聖問道（Wave 3/3）：伏魔天師・鍾馗',
          subtitle: '鍾馗展開「黑白棋盾（5+C）」，僅憑符石形狀轉出高連擊破邪！',
          enemies: [
            { id: 'cny4_w3a', cardId: 'card_cny_zhongkui', name: '伏魔天師・鍾馗', race: '神族', element: 'dark', hp: 580000, atk: 14200, def: 960, cdMax: 2, cd: 2, isMiniBoss: true, isBoss: true, shield: { type: 'monochrome', minCombo: 5, label: '黑白棋盾（5+C）', desc: '盤面全珠轉為黑白灰階，僅靠形狀辨識並達 5+ Combo 方可破防！' }, attackSkill: { name: '判官鎖符', effects: [{ kind: 'lock', count: 3 }], desc: '鎖定 3 顆符石！' }, portrait: 'assets/cny_zhongkui_cg.jpg', desc: '伏魔天師終極試煉，通過即獲眾神認可前往討伐年獸王！' }
          ]
        }
      ]
    },
    {
      id: 'special_cny_5',
      order: 5,
      shortTitle: '新春終戰・年獸王',
      title: '👑 新春最終決戰：元宵終戰・赤焰滅世年獸王',
      subtitle: '玉皇大帝賜福守門 ＋ 終極年獸王【二段魔化暴走變身】！！',
      rewardCardId: 'card_cny_nian_boss',
      rewardLabel: '👑 首通必得限定【赤焰年獸王 SSR】＋ 💎10 石＋稱號！',
      bgTheme: 'cny',
      isBossStage: true,
      isSpecial: true,
      isCnyEvent: true,
      clearExp: 12000,
      firstClearStones: 10,
      repeatClearStones: 3,
      waves: [
        {
          waveNum: 1,
          title: '元宵終戰（Wave 1/3）：太歲火煞獸群',
          subtitle: '年獸王率領的歲末火煞先鋒！',
          initialObstacles: [{ kind: 'burn', count: 2 }],
          enemies: [
            { id: 'cny5_w1a', cardId: 'card_mob_inferno_mino', name: '太歲紅蓮狂牛', race: '獸類', element: 'fire', hp: 320000, atk: 12500, def: 750, cdMax: 2, cd: 2, portrait: 'assets/mob_inferno_mino_cg.jpg', desc: '被年獸怒氣感染的赤紅巨獸。' },
            { id: 'cny5_w1b', cardId: 'card_mob_garuda_fire', name: '煙火赤羽大鵬', race: '獸類', element: 'fire', hp: 300000, atk: 11800, def: 720, cdMax: 2, cd: 3, portrait: 'assets/mob_garuda_fire_cg.jpg', desc: '振翅灑落烈火的赤羽神禽。' }
          ]
        },
        {
          waveNum: 2,
          title: '元宵終戰（Wave 2/3）：九天至尊・玉皇大帝最終試煉',
          subtitle: '玉皇大帝降下「五屬結晶盾」：同回合消除五種屬性證明資格！',
          enemies: [
            { id: 'cny5_w2a', cardId: 'card_cny_jade_emperor', name: '九天至尊・玉皇大帝', race: '神族', element: 'light', hp: 620000, atk: 15500, def: 1100, cdMax: 2, cd: 2, isMiniBoss: true, shield: { type: 'elements', elements: ['water', 'fire', 'wood', 'light', 'dark'], label: '五屬天庭聖盾', desc: '須於同回合消除水・火・木・光・暗五種屬性符石！' }, portrait: 'assets/cny_jade_emperor_cg.jpg', desc: '玉皇大帝親授的最終試煉，通過即刻迎戰滅世年獸王！' }
          ]
        },
        {
          waveNum: 3,
          isBossWave: true,
          title: '👑 元宵終戰（BOSS）：赤焰太歲・滅世年獸王',
          subtitle: '雙血條狂暴年獸！一階 6+C 盾 → 二段魔化暴走賽亞人鬥氣覺醒！',
          enemies: [
            {
              id: 'cny5_boss_nian',
              cardId: 'card_cny_nian_boss',
              name: '赤焰太歲・滅世年獸王',
              race: '太古年獸',
              element: 'fire',
              hp: 950000,
              atk: 18500,
              def: 1200,
              cdMax: 2,
              cd: 2,
              isBoss: true,
              isHellBoss: true,
              canCharge: true,
              chargeEvery: 3,
              breakCombo: 7,
              portrait: 'assets/cny_nian_boss_cg.jpg',
              shield: { type: 'combo', minCombo: 6, label: '6+ Combo 歲煞盾', desc: '單回合達 6 Combo 以上方可擊破年獸一階護甲！' },
              bossSkills: [
                { name: '除夕萬響爆竹', effects: [{ kind: 'burn', count: 3 }], desc: '降下 3 顆爆竹燃燒符石！' },
                { name: '太歲震地咆哮', effects: [{ kind: 'weather', count: 2 }, { kind: 'lock', count: 2 }], desc: '生成 2 顆風化珠並鎖定 2 顆符石！' }
              ],
              phase2: {
                hp: 1550000,
                atk: 24000,
                cdMax: 1,
                banner: '赤焰太歲暴走・滅世年獸真身覺醒!!',
                shield: { type: 'combo', minCombo: 7, label: '7+ Combo 滅世狂怒盾', desc: '二段暴走年獸王：單回合須達 7+ Combo 或開破盾技方可擊穿！' },
                skill: { name: '滅世紅蓮爆竹雨', effects: [{ kind: 'burn', count: 3 }, { kind: 'shock', count: 1 }], desc: '點燃 3 顆爆竹燃燒珠與 1 顆電擊珠！' }
              },
              desc: '新春特別副本終極霸主！擁有雙血條與專屬「二段魔化暴走變身」與紅金煙火覺醒演出！'
            }
          ]
        }
      ]
    }
  ];

  // Register all 5 CNY stages directly into NS.SPECIAL_STAGES
  NS.SPECIAL_STAGES = NS.SPECIAL_STAGES || {};
  NS.CNY_EVENT_STAGES.forEach((st) => {
    NS.SPECIAL_STAGES[st.id] = st;
  });

  // Persistent CNY clear & first-clear free deity grant helper
  NS.CnyEvent = {
    getClears() {
      try {
        const s = JSON.parse(localStorage.getItem(CNY_EVENT_CLEAR_KEY) || '{}');
        return (s && typeof s === 'object') ? s : {};
      } catch { return {}; }
    },
    isCleared(stageId) {
      return !!this.getClears()[stageId];
    },
    recordClear(stageId, game) {
      const st = NS.CNY_EVENT_STAGES.find((x) => x.id === stageId);
      if (!st) return null;
      const clears = this.getClears();
      const isFirst = !clears[stageId];
      clears[stageId] = { clearedAt: Date.now() };
      try { localStorage.setItem(CNY_EVENT_CLEAR_KEY, JSON.stringify(clears)); } catch {}

      let grantedCard = null;
      if (isFirst && st.rewardCardId && game) {
        const cardDef = NS.CARD_CATALOG && NS.CARD_CATALOG[st.rewardCardId];
        if (cardDef) {
          grantedCard = cardDef;
          if (game.unlockedCards && typeof game.unlockedCards.add === 'function') {
            game.unlockedCards.add(cardDef.id);
          }
          if (typeof game._addCardToBackpack === 'function') {
            game._addCardToBackpack(cardDef, 1);
          } else if (Array.isArray(game.backpack)) {
            const ex = game.backpack.find((c) => c && c.cardId === cardDef.id);
            if (ex) ex.count = (ex.count || 1) + 1;
            else game.backpack.push({ cardId: cardDef.id, name: cardDef.name, element: cardDef.element, rarity: cardDef.rarity, portrait: cardDef.portrait, count: 1 });
          }
          if (typeof game._saveUnlockedCards === 'function') game._saveUnlockedCards();
          if (typeof game._saveBackpack === 'function') game._saveBackpack();
          if (typeof game._writeSaveSlot === 'function') game._writeSaveSlot();
        }
        if (NS.CardAscension) {
          if (st.order === 2) NS.CardAscension.addStones(3);
          if (st.order === 3) NS.CardAscension.addCraftMats(3);
          if (st.order === 4) NS.CardAscension.addStones(4);
          if (st.order === 5) {
            NS.CardAscension.addStones(5);
            NS.CardAscension.addCraftMats(5);
            if (NS.Achievements) NS.Achievements.equipTitle('天官賜福・歲除英雄');
          }
        }
        if (NS.showToast && grantedCard) {
          NS.showToast(`🏮 新春首通賀禮！免費獲得【${grantedCard.name}】！`, 'gold', 3800);
        }
      }
      return { isFirst, grantedCard, stage: st };
    },

    // Execute all 11 CNY Deity Active Skills cleanly inside GameController!
    async executeSkill(game, hero, skillId) {
      const b = game.board;
      switch (skillId) {
        case 'cny_jade_decree': {
          b.purifyBoardHazards('heart');
          game.buffs.ignoreShieldTypes = ['enhanced', 'combo', 'monochrome'];
          game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.5);
          game.hp = game.maxHp;
          game._updateHpBar();
          const els = ['water', 'fire', 'wood', 'light', 'dark', 'heart'];
          await b.transformOrbs(() => true, (orb, r, c) => {
            orb.type = els[(r + c) % 6];
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          game.log('👑 【玉旨敕令・天官賜福】淨化全障、無視強化/連擊/黑白盾、展開五屬全強化吉祥陣、全隊 2.5x 並回滿生命！', 'gold');
          return true;
        }
        case 'cny_wealth_whip': {
          game.buffs.ignoreDef = true;
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'clear_all_el'];
          game.buffs.bonusCombo = (game.buffs.bonusCombo || 0) + 3;
          game.partyStatuses = game.partyStatuses || {};
          game.partyStatuses.combo_add = { turns: 2, value: 3 };
          game.partyStatuses.double_strike = { turns: 2 };
          await b.transformOrbs((_, __, c) => c === 0 || c === 5 || c === 2 || c === 3, (orb, _, c) => {
            orb.type = (c === 0 || c === 5) ? 'fire' : 'light';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          await game._dealSkillDirectDamage('fire', Math.round((hero.atk || 3400) * 55), true);
          game.log('💰 【黃金萬兩・金鞭破陣】55x 火屬破防直傷、無視全消盾、雙排火光強化＋2T 加 3C 與雙倍追打！', 'gold');
          return true;
        }
        case 'cny_mazu_aegis': {
          b.purifyBoardHazards('heart');
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'clear_all_el'];
          game.buffs.damageReduction = Math.max(game.buffs.damageReduction || 0, 0.75);
          game.partyStatuses = game.partyStatuses || {};
          game.partyStatuses.shield_wall = { turns: 2, value: 0.75 };
          game.partyStatuses.regen = { turns: 2 };
          game.hp = Math.min(game.maxHp, Math.round(game.hp + game.maxHp * 0.8));
          game._updateHpBar();
          await b.transformOrbs((orb) => orb && (orb.type === 'dark' || orb.type === 'wood'), (orb) => {
            orb.type = orb.type === 'dark' ? 'water' : 'heart';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          game.log('🏮 【千里定海・慈航護佑】淨化冰凍/風化/燃燒、回復 80% HP、75% 減傷護盾 2T、無視水全消並轉水心強化！', 'heal');
          return true;
        }
        case 'cny_guanyu_cleave': {
          game.buffs.ignoreDef = true;
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'puzzle'];
          game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.4);
          game.enemies.forEach((e) => {
            if (e && e.alive) {
              e.debuffs = e.debuffs || {};
              e.debuffs.armor_break = { turns: 2, value: 0.5 };
            }
          });
          await b.transformOrbs((_, r) => r === 2, (orb) => { orb.type = 'wood'; orb.enhanced = true; b.clearOrbObstacles(orb); });
          await game._dealSkillDirectDamage('wood', Math.round((hero.atk || 3100) * 75), true);
          game.log('🐉 【青龍偃月・單刀斬盾】無視拼圖盾與防禦！75x 木屬斬擊＋破甲 2T＋全隊 2.4x 爆發！', 'gold');
          return true;
        }
        case 'cny_zhongkui_exorcise': {
          b.purifyBoardHazards('dark');
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'monochrome'];
          game.enemies.forEach((e) => {
            if (e && e.alive) e.cd = Math.min(9, (e.cd || 1) + 2);
          });
          await b.transformOrbs((orb) => orb && (orb.type === 'dark' || orb.locked || orb.obscured), (orb) => {
            orb.type = 'dark';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          await game._dealSkillDirectDamage('dark', Math.round((hero.atk || 2980) * 50), true);
          game._renderEnemies();
          game.log('⚔ 【判官筆落・百鬼退散】解除黑白/鎖珠/迷霧、全體 50x 暗屬直傷、敵方全體延遲 CD +2！', 'gold');
          return true;
        }
        case 'cny_guanyin_zen': {
          game.hp = game.maxHp;
          game._updateHpBar();
          game.buffs.bonusCombo = (game.buffs.bonusCombo || 0) + 2;
          game.partyStatuses = game.partyStatuses || {};
          game.partyStatuses.combo_add = { turns: 2, value: 2 };
          await b.transformOrbs((orb) => orb && (orb.type === 'water' || orb.type === 'heart'), (orb) => {
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          if (typeof b.activateFreeArrange === 'function') b.activateFreeArrange(10.0);
          game.log('🪷 【玉淨楊柳・時空禪定】回滿 100% HP、2T 加 2C，並展開 10 秒自由排珠禪定之境！', 'heal');
          return true;
        }
        case 'cny_wenchang_ink': {
          game.heroes.forEach((h) => {
            if (h && h.id !== hero.id && h.cd > 0) h.cd = Math.max(0, h.cd - 2);
          });
          game.buffs.timeBonus = (game.buffs.timeBonus || 0) + 4;
          game.buffs.lightBoost = Math.max(game.buffs.lightBoost || 1, 1.9);
          game._syncMoveTimeUi();
          await b.transformOrbs((_, r) => r === NS.BOARD_ROWS - 1, (orb) => { orb.type = 'light'; orb.enhanced = true; b.clearOrbObstacles(orb); });
          game._renderParty();
          game.log('📜 【魁星點斗・金榜題名】全體隊友 CD -2、轉珠 +4 秒、底排轉光強化＋光屬 1.9x！', 'gold');
          return true;
        }
        case 'cny_tudi_blessing': {
          game.resonanceCharge = Math.min(100, (game.resonanceCharge || 0) + 45);
          if (typeof game._updateResonanceUi === 'function') game._updateResonanceUi();
          game.hp = Math.min(game.maxHp, Math.round(game.hp + game.maxHp * 0.6));
          game._updateHpBar();
          game.buffs.damageReduction = Math.max(game.buffs.damageReduction || 0, 0.50);
          let rem = 6;
          await b.transformOrbs((orb) => {
            if (rem > 0 && orb && orb.type !== 'wood') { rem--; return true; }
            return false;
          }, (orb) => {
            orb.type = (rem % 2 === 0) ? 'wood' : 'heart';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          game.log('🌾 【五穀豐登・福佑蒼生】龍刻充能 +45%、回血 60%、50% 減傷護盾並轉 6 顆木心強化珠！', 'heal');
          return true;
        }
        case 'cny_zaojun_feast': {
          let purified = 0;
          await b.transformOrbs((orb) => {
            if (orb && (orb.burning || orb.miasma)) { purified++; return true; }
            return false;
          }, (orb) => {
            orb.type = 'heart';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          await b.transformOrbs((_, r) => r === 0, (orb) => { orb.type = 'fire'; orb.enhanced = true; b.clearOrbObstacles(orb); });
          const mult = Math.min(2.5, 1.5 + purified * 0.25);
          game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, mult);
          game.hp = Math.min(game.maxHp, Math.round(game.hp + game.maxHp * 0.4));
          game._updateHpBar();
          game.log(`🔥 【上天言好事・灶火烹祥】淨化 ${purified} 顆燃燒／瘴氣轉心強化、頂排火強化、回血 40% 並全隊 ${mult.toFixed(2)}x！`, 'gold');
          return true;
        }
        case 'cny_doorgods_ward': {
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'enhanced'];
          game.enemies.forEach((e) => {
            if (e && e.alive) {
              e.debuffs = e.debuffs || {};
              e.debuffs.weaken = { turns: 2, value: 0.35 };
              e.debuffs.shock_vuln = { turns: 2, value: 0.30 };
            }
          });
          await b.transformOrbs((_, __, c) => c === 0 || c === 5, (orb, _, c) => {
            orb.type = c === 0 ? 'dark' : 'water';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          game._renderEnemies();
          game.log('🛡 【桃符鎮煞・雙門迎春】敵全體虛弱 -35% ＆ 易傷 +30%（2T）、無視強化盾、左右排轉暗水強化！', 'gold');
          return true;
        }
        case 'cny_nian_roar': {
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'enhanced', 'combo'];
          game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.3);
          await b.transformOrbs((orb) => orb && (orb.type === 'heart' || orb.type === 'water'), (orb) => {
            orb.type = 'fire';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          await game._dealSkillDirectDamage('fire', Math.round((hero.atk || 3250) * 65), true);
          game.log('🔥 【歲末爆竹・赤焰焚界】65x 火屬狂咬直傷、無視強化與連擊盾、心水轉火強化、全隊 2.3x 爆發！', 'gold');
          return true;
        }
        default:
          return false;
      }
    }
  };
})(window.AetherSpire);
