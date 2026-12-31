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
    },
    {
      id: 'card_cny_golden_ram',
      artKey: 'cny_golden_ram',
      portrait: 'assets/cny_golden_ram_cg.jpg',
      name: '祥瑞招福・金福羊',
      shortName: '金福羊',
      element: 'light',
      race: '強化素材',
      rarity: 'SSR 賀歲素材',
      tier: 'ssr',
      weight: 0, // Exclusive CNY dungeon fusion/level-up material (not in gacha pool)
      isUniversalMat: true,
      isGoldenRam: true,
      hp: 2888, atk: 1688, rcv: 1888, cdMax: 4, startCd: 0,
      atkStyle: 'holy_nova',
      quote: '「咩～三陽開泰、福運滿堂！把我拿去融合練等，讓你的神明瞬間狂飆滿等滿技吧！」',
      leaderSkillName: '三陽開泰招福陣',
      leaderSkillDesc: '全隊攻擊 2.8x、回復 2.5x，但本尊最大價值在於「萬能融合練等」：全屬 +54,000 EXP／新春神明 +72,000 EXP ＋ 900 技EXP！',
      leaderRule: { teamAtk: 2.8, teamHp: 1.5, rcvBoost: 2.5 },
      skillId: 'cny_golden_ram_blessing',
      skillName: '三陽開泰・福運滿堂',
      skillTag: '淨化全障・轉8顆心光強化・回50%・龍刻+25%',
      skillDesc: '淨化全盤異常障礙，隨機將 8 顆符石轉為心強化與光強化，回復 50% 生命並為星穹龍刻充能 +25%！（強烈推薦作為強化融合素材使用）',
      origin: '天庭瑞獸苑・聚寶金欄',
      bio: '《天官賜福・新春神祇賀歲典藏》專屬頂級練等神獸！融合時無視屬性限制，對全屬性角色皆享 1.5×（+54,000 EXP、+900 技EXP），餵給新春神明更享 2.0×（+72,000 EXP）超豐收！',
      story: '相傳正月初一遇見背馱金元寶與紅包的金福羊，便能讓整年戰力三陽開泰、一日千里！'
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
      isCnyDeity: !sp.isGoldenRam,
      isUniversalMat: !!sp.isUniversalMat,
      isGoldenRam: !!sp.isGoldenRam,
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
  // 5-STAGE × 7-WAVE HIGH-DIFFICULTY FESTIVE DUNGEON CHAIN:
  // 《歲除迎神錄・新春五福七連高難討伐戰》
  // - Every Grand Stage has EXACTLY 7 Waves (Wave 1/7 .. Wave 7/7)
  // - Every single Chinese Deity (all 10) + Nian Beast King appears SOLO!
  // - Every Chinese Deity + Nian Beast King has a ~30% random card drop rate!
  // =========================================================================
  const CNY_DEITY_DROP = 0.30;
  const P2X2 = (NS.PUZZLE_PATTERNS && NS.PUZZLE_PATTERNS.square2x2) || { name: '2×2 拼圖盾', cells: [[1, 2], [1, 3], [2, 2], [2, 3]] };

  NS.CNY_EVENT_STAGES = [
    {
      id: 'special_cny_1',
      order: 1,
      shortTitle: '新春 1・灶神門神殿',
      title: '🏮 新春大關 1：除夕守歲・灶君門神殿（7 連戰）',
      subtitle: '高難 7 波連戰！單體【司命灶神】＆【鎮宅雙門神】鎮守，擊破各 30% 隨機掉卡！',
      rewardCardId: 'card_cny_doorgods',
      rewardLabel: '🎲 灶神／雙門神 30% 隨機掉卡 ＋ 首通 💎5 石',
      bgTheme: 'cny',
      isBossStage: false,
      isSpecial: true,
      isCnyEvent: true,
      clearExp: 4200,
      firstClearStones: 5,
      repeatClearStones: 1,
      waves: [
        {
          waveNum: 1,
          title: '除夕守歲（Wave 1/7）：朱紅宮門火衛',
          subtitle: '高難試煉啟幕！先制點燃 2 顆爆竹燃燒珠！',
          initialObstacles: [{ kind: 'burn', count: 2 }],
          enemies: [
            { id: 'cny1_w1a', cardId: 'card_mob_ignis_knight', name: '朱紅守歲火衛', race: '神族', element: 'fire', hp: 115000, atk: 6800, def: 420, cdMax: 2, cd: 2, portrait: 'assets/mob_ignis_knight_cg.jpg', desc: '手持宮燈巡守除夕天門的精銳烈焰神衛。' },
            { id: 'cny1_w1b', cardId: 'card_mob_star_owl', name: '報喜星羽靈鳥', race: '獸類', element: 'light', hp: 105000, atk: 6400, def: 380, cdMax: 2, cd: 2, portrait: 'assets/mob_star_owl_cg.jpg', desc: '於爆竹聲中報喜的祥瑞靈鳥。' }
          ]
        },
        {
          waveNum: 2,
          title: '除夕守歲（Wave 2/7）：爆竹焰甲先鋒',
          subtitle: '強化符石盾考驗！須消除強化珠 (+) 方可破防！',
          enemies: [
            { id: 'cny1_w2a', cardId: 'card_mob_vulcan_mech', name: '天爐銅甲衛', race: '機械族', element: 'fire', hp: 155000, atk: 7800, def: 560, cdMax: 2, cd: 2, shield: { type: 'enhanced', label: '強化符石盾', desc: '須消除含強化符石 (+) 的珠組方可破防！' }, portrait: 'assets/mob_vulcan_mech_cg.jpg', desc: '守護除夕丹爐的機關銅甲將。' },
            { id: 'cny1_w2b', cardId: 'card_mob_ember_sylph', name: '赤焰燈火靈', race: '妖精類', element: 'fire', hp: 138000, atk: 7400, def: 450, cdMax: 2, cd: 3, attackSkill: { name: '火星灑落', effects: [{ kind: 'burn', count: 2 }], desc: '點燃 2 顆燃燒珠！' }, portrait: 'assets/mob_ember_sylph_cg.jpg', desc: '操控爆竹火花的靈妖。' }
          ]
        },
        {
          waveNum: 3,
          title: '除夕守歲（Wave 3/7）：熾焰狂牛守關將',
          subtitle: '5+ Combo 盾 ＋ 爆竹燃燒珠×3，蓄好技能迎戰灶君！',
          initialObstacles: [{ kind: 'burn', count: 3 }],
          enemies: [
            { id: 'cny1_w3a', cardId: 'card_mob_inferno_mino', name: '赤焰守門狂牛', race: '獸類', element: 'fire', hp: 270000, atk: 9800, def: 680, cdMax: 2, cd: 2, isSoloGiant: true, shield: { type: 'combo', minCombo: 5, label: '5+ Combo 盾', desc: '單回合須達 5 Combo 以上方可破防！' }, portrait: 'assets/mob_inferno_mino_cg.jpg', desc: '身披銅鈴的熾焰守關猛牛。' }
          ]
        },
        {
          waveNum: 4,
          title: '🏮 中段神明（Wave 4/7）：司命灶君・九天東廚灶神',
          subtitle: '單體神明降臨！強化盾＋爆竹燃燒×3＋瘴氣×2（擊破 30% 隨機掉卡！）',
          initialObstacles: [{ kind: 'burn', count: 3 }, { kind: 'miasma', count: 2 }],
          enemies: [
            { id: 'cny1_w4_zaojun', cardId: 'card_cny_zaojun', name: '司命灶君・九天東廚灶神', race: '神族', element: 'fire', hp: 430000, atk: 12800, def: 860, cdMax: 2, cd: 2, isSoloGiant: true, isMiniBoss: true, dropChance: CNY_DEITY_DROP, shield: { type: 'enhanced', label: '祥火強化盾', desc: '須消除含強化符石 (+) 方可擊破司命灶君神火護體！' }, attackSkill: { name: '新春爆竹猛火', effects: [{ kind: 'burn', count: 3 }, { kind: 'miasma', count: 1 }], desc: '點燃 3 顆燃燒珠與 1 顆瘴氣珠！' }, portrait: 'assets/cny_zaojun_cg.jpg', desc: '單體強敵神明！擊破後約 30% 機率掉落【司命灶神】！' }
          ]
        },
        {
          waveNum: 5,
          title: '除夕守歲（Wave 5/7）：歲末影煞雙衛',
          subtitle: '鎖珠×3 ＋ 迷霧×3 雙重干擾，謹慎控珠！',
          initialObstacles: [{ kind: 'lock', count: 3 }, { kind: 'obscure', count: 3 }],
          enemies: [
            { id: 'cny1_w5a', cardId: 'card_mob_shadow_ninja', name: '幽夜除祟影衛', race: '人類', element: 'dark', hp: 220000, atk: 10200, def: 620, cdMax: 2, cd: 2, portrait: 'assets/mob_shadow_ninja_cg.jpg', desc: '隱匿於除夕長夜的影衛。' },
            { id: 'cny1_w5b', cardId: 'card_mob_dark_gargoyle', name: '玄石鎮門獸', race: '魔族', element: 'dark', hp: 235000, atk: 10500, def: 700, cdMax: 2, cd: 2, portrait: 'assets/mob_dark_gargoyle_cg.jpg', desc: '鎮守古桃木天門的石像魔獸。' }
          ]
        },
        {
          waveNum: 6,
          title: '除夕守歲（Wave 6/7）：玄壇雙虎同生共死',
          subtitle: '⛓ 雙虎同生共死！務必於同回合一舉雙殺，否則將互相復活！',
          enemies: [
            { id: 'cny1_w6a', cardId: 'card_mob_obsidian_tiger', name: '鎮門左虎靈', race: '獸類', element: 'dark', hp: 265000, atk: 11200, def: 680, cdMax: 2, cd: 2, soulLinkGroup: 'cny1_tigers', portrait: 'assets/mob_obsidian_tiger_cg.jpg', desc: '⛓ 同生共死雙子：須與右虎靈同回合雙殺！' },
            { id: 'cny1_w6b', cardId: 'card_mob_obsidian_tiger', name: '鎮門右虎靈', race: '獸類', element: 'dark', hp: 265000, atk: 11200, def: 680, cdMax: 2, cd: 3, soulLinkGroup: 'cny1_tigers', portrait: 'assets/mob_obsidian_tiger_cg.jpg', desc: '⛓ 同生共死雙子：須與左虎靈同回合雙殺！' }
          ]
        },
        {
          waveNum: 7,
          title: '🏮 關底神明（Wave 7/7）：鎮宅雙門神・神荼鬱壘',
          subtitle: '單體巨神壓陣！6+ Combo 桃符盾＋鎖珠×3（擊破 30% 隨機掉卡！）',
          initialObstacles: [{ kind: 'lock', count: 3 }],
          enemies: [
            { id: 'cny1_w7_doorgods', cardId: 'card_cny_doorgods', name: '鎮宅雙門神・神荼鬱壘', race: '神族', element: 'dark', hp: 690000, atk: 16400, def: 1100, cdMax: 2, cd: 2, isSoloGiant: true, isBoss: true, dropChance: CNY_DEITY_DROP, shield: { type: 'combo', minCombo: 6, label: '6+ Combo 桃符盾', desc: '單回合達 6 Combo 以上方可突破雙門神斧錘防線！' }, attackSkill: { name: '桃符斧錘鎮壓', effects: [{ kind: 'lock', count: 3 }, { kind: 'shock', count: 1 }], desc: '鎖定 3 顆珠並降下 1 顆電擊珠！' }, portrait: 'assets/cny_doorgods_cg.jpg', desc: '單體關底神明！擊破後約 30% 機率掉落【鎮宅雙門神】！' }
          ]
        }
      ]
    },
    {
      id: 'special_cny_2',
      order: 2,
      shortTitle: '新春 2・福德文曲閣',
      title: '🏮 新春大關 2：初一開運・福德文曲閣（7 連戰）',
      subtitle: '高難 7 波連戰！單體【福德土地公】＆【文昌帝君】鎮守，擊破各 30% 隨機掉卡！',
      rewardCardId: 'card_cny_wenchang',
      rewardLabel: '🎲 土地公／文昌帝君 30% 隨機掉卡 ＋ 首通 💎6 石＋魂石',
      bgTheme: 'cny',
      isBossStage: false,
      isSpecial: true,
      isCnyEvent: true,
      clearExp: 6400,
      firstClearStones: 6,
      repeatClearStones: 2,
      waves: [
        {
          waveNum: 1,
          title: '初一開運（Wave 1/7）：瑞獅金蜂守庫',
          subtitle: '迎擊金庫祥瑞靈獸，先制鎖定 2 顆符石！',
          initialObstacles: [{ kind: 'lock', count: 2 }],
          enemies: [
            { id: 'cny2_w1a', cardId: 'card_mob_solar_lion', name: '瑞獅迎春金獸', race: '獸類', element: 'light', hp: 185000, atk: 9800, def: 580, cdMax: 2, cd: 2, portrait: 'assets/mob_solar_lion_cg.jpg', desc: '鎮守新春金庫的瑞獅靈獸。' },
            { id: 'cny2_w1b', cardId: 'card_mob_golden_bee', name: '聚寶金蜂', race: '妖精類', element: 'light', hp: 168000, atk: 9200, def: 520, cdMax: 2, cd: 3, portrait: 'assets/mob_golden_bee_cg.jpg', desc: '採集靈氣金粉的祥瑞金蜂。' }
          ]
        },
        {
          waveNum: 2,
          title: '初一開運（Wave 2/7）：🐑 祥瑞金福羊 ＆ 💰 金元寶史萊姆！',
          subtitle: '3 回合內以高連擊擊破【金福羊】100% 必掉頂級練等神獸（最高 +72,000 EXP / +900 技EXP）！',
          enemies: [
            { id: 'cny2_w2_ram', cardId: 'card_cny_golden_ram', name: '🐑 祥瑞招福・金福羊', race: '強化素材', element: 'light', hp: 20, atk: 888, def: 999999, cdMax: 2, cd: 2, isBonusSlime: true, isGoldenRam: true, fleeTurns: 3, dropChance: 1.0, portrait: 'assets/cny_golden_ram_cg.jpg', desc: '頂級練等合成神獸！3 回合內擊破 100% 必掉【金福羊】（全屬 +54,000／新春神明 +72,000 EXP ＋ 900 技EXP）！' },
            { id: 'cny2_w2b', cardId: 'card_soul_slime_gold', name: '💰 進寶金元寶史萊姆', race: '強化素材', element: 'light', hp: 15, atk: 1200, def: 999999, cdMax: 2, cd: 2, isBonusSlime: true, fleeTurns: 2, portrait: 'assets/soul_slime_gold_cg.jpg', desc: '2 回合內擊破必送昇華魂石＋熔石＋魔法石！' }
          ]
        },
        {
          waveNum: 3,
          title: '初一開運（Wave 3/7）：翡翠古樹機關巨神',
          subtitle: '單體強衛！強化盾＋風化珠×2 壓制！',
          initialObstacles: [{ kind: 'weather', count: 2 }],
          enemies: [
            { id: 'cny2_w3a', cardId: 'card_mob_druid_mech', name: '福地古木巨像', race: '機械族', element: 'wood', hp: 390000, atk: 12600, def: 950, cdMax: 2, cd: 2, isSoloGiant: true, shield: { type: 'enhanced', label: '厚土強化盾', desc: '須消除強化符石 (+) 方可破甲！' }, portrait: 'assets/mob_druid_mech_cg.jpg', desc: '以大地符文驅動的厚甲機關巨像。' }
          ]
        },
        {
          waveNum: 4,
          title: '🏮 中段神明（Wave 4/7）：厚德載物・福德正神・土地公',
          subtitle: '單體神明降臨！木屬性全消盾＋高防厚血（擊破 30% 隨機掉卡！）',
          initialObstacles: [{ kind: 'weather', count: 2 }],
          enemies: [
            { id: 'cny2_w4_tudi', cardId: 'card_cny_tudigong', name: '厚德載物・福德正神・土地公', race: '神族', element: 'wood', hp: 650000, atk: 15400, def: 1650, cdMax: 2, cd: 2, isSoloGiant: true, isMiniBoss: true, dropChance: CNY_DEITY_DROP, shield: { type: 'clear_all_el', element: 'wood', label: '木屬性全消盾', desc: '須於首消時將盤面所有木屬性珠完全消除（0 顆殘留）！' }, attackSkill: { name: '五穀風化陣', effects: [{ kind: 'weather', count: 2 }, { kind: 'lock', count: 2 }], desc: '降下 2 顆風化珠並鎖定 2 顆珠！' }, portrait: 'assets/cny_tudigong_cg.jpg', desc: '單體強敵神明！擊破後約 30% 機率掉落【福德土地公】！' }
          ]
        },
        {
          waveNum: 5,
          title: '初一開運（Wave 5/7）：文曲星宿魔導雙衛',
          subtitle: '迷霧×4 ＋ 電擊×1，憑記憶穩紮穩打！',
          initialObstacles: [{ kind: 'obscure', count: 4 }, { kind: 'shock', count: 1 }],
          enemies: [
            { id: 'cny2_w5a', cardId: 'card_mob_holy_inquisitor', name: '星榜執法仙官', race: '神族', element: 'light', hp: 285000, atk: 13200, def: 780, cdMax: 2, cd: 2, portrait: 'assets/mob_holy_inquisitor_cg.jpg', desc: '守護金榜題名考場的星官。' },
            { id: 'cny2_w5b', cardId: 'card_mob_seraph_guard', name: '天闕翼衛', race: '神族', element: 'light', hp: 295000, atk: 13400, def: 800, cdMax: 2, cd: 3, portrait: 'assets/mob_seraph_guard_cg.jpg', desc: '高空盤旋的聖輝翼衛。' }
          ]
        },
        {
          waveNum: 6,
          title: '初一開運（Wave 6/7）：星輝天馬御前衛',
          subtitle: '6+ Combo 盾 ＋ 鎖珠×3，突破後直面文昌帝君！',
          initialObstacles: [{ kind: 'lock', count: 3 }],
          enemies: [
            { id: 'cny2_w6a', cardId: 'card_mob_holy_pegasus', name: '文昌白澤天馬', race: '獸類', element: 'light', hp: 495000, atk: 14800, def: 960, cdMax: 2, cd: 2, isSoloGiant: true, shield: { type: 'combo', minCombo: 6, label: '6+ Combo 盾', desc: '單回合須達 6 Combo 以上方可破防！' }, portrait: 'assets/mob_holy_pegasus_cg.jpg', desc: '伴隨文昌帝君降世的祥瑞天馬。' }
          ]
        },
        {
          waveNum: 7,
          title: '🏮 關底神明（Wave 7/7）：文運昌隆・文昌帝君',
          subtitle: '單體巨神壓陣！2×2 魁星拼圖盾＋迷霧×4（擊破 30% 隨機掉卡！）',
          initialObstacles: [{ kind: 'obscure', count: 4 }],
          enemies: [
            { id: 'cny2_w7_wenchang', cardId: 'card_cny_wenchang', name: '文運昌隆・文昌帝君', race: '神族', element: 'light', hp: 890000, atk: 18800, def: 1380, cdMax: 2, cd: 2, isSoloGiant: true, isBoss: true, dropChance: CNY_DEITY_DROP, shield: { type: 'puzzle', puzzle: P2X2, label: '2×2 魁星拼圖盾', desc: '須以同色符石填滿 2×2 魁星拼圖框格方可破防！' }, attackSkill: { name: '魁星朱筆封陣', effects: [{ kind: 'obscure', count: 3 }, { kind: 'lock', count: 3 }], desc: '降下 3 顆迷霧珠並鎖定 3 顆符石！' }, portrait: 'assets/cny_wenchang_cg.jpg', desc: '單體關底神明！擊破後約 30% 機率掉落【文昌帝君】！' }
          ]
        }
      ]
    },
    {
      id: 'special_cny_3',
      order: 3,
      shortTitle: '新春 3・天師普陀壇',
      title: '🏮 新春大關 3：初三伏魔・天師普陀壇（7 連戰）',
      subtitle: '高難 7 波連戰！單體【伏魔天師・鍾馗】＆【觀世音菩薩】鎮守，擊破各 30% 隨機掉卡！',
      rewardCardId: 'card_cny_guanyin',
      rewardLabel: '🎲 鍾馗／觀世音菩薩 30% 隨機掉卡 ＋ 首通 💎6 石＋熔石',
      bgTheme: 'cny',
      isBossStage: false,
      isSpecial: true,
      isCnyEvent: true,
      clearExp: 8400,
      firstClearStones: 6,
      repeatClearStones: 2,
      waves: [
        {
          waveNum: 1,
          title: '天師普陀（Wave 1/7）：終南陰煞雙妖將',
          subtitle: '先制瘴氣×3 ＋ 鎖珠×2，淨化或避開瘴氣！',
          initialObstacles: [{ kind: 'miasma', count: 3 }, { kind: 'lock', count: 2 }],
          enemies: [
            { id: 'cny3_w1a', cardId: 'card_mob_dullahan', name: '無頭歲煞騎將', race: '魔族', element: 'dark', hp: 270000, atk: 12600, def: 780, cdMax: 2, cd: 2, portrait: 'assets/mob_dullahan_cg.jpg', desc: '遭鍾馗鎖魂的陰煞戰將。' },
            { id: 'cny3_w1b', cardId: 'card_mob_lich', name: '幽冥符咒巫妖', race: '魔族', element: 'dark', hp: 260000, atk: 12200, def: 760, cdMax: 2, cd: 3, portrait: 'assets/mob_lich_cg.jpg', desc: '施放瘴氣與鎖魂詛咒的古老妖師。' }
          ]
        },
        {
          waveNum: 2,
          title: '天師普陀（Wave 2/7）：寒海妖女 ＆ 潮汐神將',
          subtitle: '冰凍×3 ＋ 強化盾，保持血線安全！',
          initialObstacles: [{ kind: 'freeze', count: 3 }],
          enemies: [
            { id: 'cny3_w2a', cardId: 'card_mob_tide_knight', name: '鎮海潮汐神將', race: '神族', element: 'water', hp: 325000, atk: 13600, def: 840, cdMax: 2, cd: 2, shield: { type: 'enhanced', label: '碧海強化盾', desc: '須消除強化符石 (+) 方可破防！' }, portrait: 'assets/mob_tide_knight_cg.jpg', desc: '護衛南海普陀聖境的潮汐神將。' },
            { id: 'cny3_w2b', cardId: 'card_mob_siren', name: '寒波歌姬', race: '妖精類', element: 'water', hp: 305000, atk: 13100, def: 800, cdMax: 2, cd: 3, portrait: 'assets/mob_siren_cg.jpg', desc: '以冰浪歌聲凍結符石的海靈。' }
          ]
        },
        {
          waveNum: 3,
          title: '天師普陀（Wave 3/7）：冥河擺渡判官',
          subtitle: '單體強敵！6+ Combo 盾 ＋ 迷霧×4！',
          initialObstacles: [{ kind: 'obscure', count: 4 }],
          enemies: [
            { id: 'cny3_w3a', cardId: 'card_mob_reaper_charon', name: '終南引魂判官', race: '魔族', element: 'dark', hp: 560000, atk: 16200, def: 1050, cdMax: 2, cd: 2, isSoloGiant: true, shield: { type: 'combo', minCombo: 6, label: '6+ Combo 盾', desc: '單回合須達 6 Combo 以上方可破防！' }, portrait: 'assets/mob_reaper_charon_cg.jpg', desc: '手執魂燈審判百鬼的冥界使者。' }
          ]
        },
        {
          waveNum: 4,
          title: '🏮 中段神明（Wave 4/7）：伏魔天師・鍾馗',
          subtitle: '單體神明降臨！黑白棋盾（6+C）＋判官鎖符×4（擊破 30% 隨機掉卡！）',
          initialObstacles: [{ kind: 'lock', count: 4 }],
          enemies: [
            { id: 'cny3_w4_zhongkui', cardId: 'card_cny_zhongkui', name: '伏魔天師・鍾馗', race: '神族', element: 'dark', hp: 940000, atk: 20600, def: 1520, cdMax: 2, cd: 2, isSoloGiant: true, isMiniBoss: true, dropChance: CNY_DEITY_DROP, shield: { type: 'monochrome', minCombo: 6, label: '黑白棋盾（6+C）', desc: '盤面轉為黑白灰階，須辨識形狀並達 6+ Combo 方可破防！' }, attackSkill: { name: '判官筆鎖魂', effects: [{ kind: 'lock', count: 4 }, { kind: 'obscure', count: 3 }], desc: '鎖定 4 顆珠並施加 3 顆迷霧！' }, portrait: 'assets/cny_zhongkui_cg.jpg', desc: '單體強敵神明！擊破後約 30% 機率掉落【伏魔天師・鍾馗】！' }
          ]
        },
        {
          waveNum: 5,
          title: '天師普陀（Wave 5/7）：紫竹雲霧雙水仙',
          subtitle: '冰凍×3 ＋ 風化×2，小心 2 回合風化爆裂！',
          initialObstacles: [{ kind: 'freeze', count: 3 }, { kind: 'weather', count: 2 }],
          enemies: [
            { id: 'cny3_w5a', cardId: 'card_mob_mist_nymph', name: '甘露雲仙', race: '妖精類', element: 'water', hp: 370000, atk: 15200, def: 920, cdMax: 2, cd: 2, portrait: 'assets/mob_mist_nymph_cg.jpg', desc: '灑下紫竹雲霧露珠的仙靈。' },
            { id: 'cny3_w5b', cardId: 'card_mob_jelly_queen', name: '南海琉璃水母后', race: '妖精類', element: 'water', hp: 385000, atk: 15600, def: 960, cdMax: 2, cd: 2, portrait: 'assets/mob_jelly_queen_cg.jpg', desc: '散發靜謐水光的深海靈后。' }
          ]
        },
        {
          waveNum: 6,
          title: '天師普陀（Wave 6/7）：南海玄冰巨鯨',
          subtitle: '水屬性全消盾 ＋ 冰凍×3，淨空水珠破防！',
          initialObstacles: [{ kind: 'freeze', count: 3 }],
          enemies: [
            { id: 'cny3_w6a', cardId: 'card_mob_ice_whale', name: '普陀鎮海玄鯨', race: '獸類', element: 'water', hp: 710000, atk: 17800, def: 1250, cdMax: 2, cd: 2, isSoloGiant: true, shield: { type: 'clear_all_el', element: 'water', label: '水屬性全消盾', desc: '須於首消時將盤面所有水屬性珠完全消除（0 顆殘留）！' }, portrait: 'assets/mob_ice_whale_cg.jpg', desc: '守護普陀南海的巨大神鯨。' }
          ]
        },
        {
          waveNum: 7,
          title: '🏮 關底神明（Wave 7/7）：慈航甘露・觀世音菩薩',
          subtitle: '單體巨神壓陣！7+ Combo 禪定聖盾＋楊柳轉心＋風化×2（擊破 30% 隨機掉卡！）',
          initialObstacles: [{ kind: 'weather', count: 2 }],
          enemies: [
            { id: 'cny3_w7_guanyin', cardId: 'card_cny_guanyin', name: '慈航甘露・觀世音菩薩', race: '神族', element: 'water', hp: 1320000, atk: 21800, def: 1680, cdMax: 2, cd: 2, isSoloGiant: true, isBoss: true, dropChance: CNY_DEITY_DROP, shield: { type: 'combo', minCombo: 7, label: '7+ Combo 禪定聖盾', desc: '須以靜心極致轉珠達 7 Combo 以上方可獲得菩薩認可！' }, preemptiveConvert: { fromEl: 'dark', toEl: 'heart', count: 6, msg: '🪷 觀音灑下楊柳甘露，將 6 顆暗珠淨化為心珠！' }, attackSkill: { name: '淨瓶甘露禪考', effects: [{ kind: 'weather', count: 2 }, { kind: 'freeze', count: 2 }], desc: '降下 2 顆風化珠與 2 顆冰凍珠！' }, portrait: 'assets/cny_guanyin_cg.jpg', desc: '單體關底神明！擊破後約 30% 機率掉落【觀世音菩薩】！' }
          ]
        }
      ]
    },
    {
      id: 'special_cny_4',
      order: 4,
      shortTitle: '新春 4・媽祖青龍闕',
      title: '🏮 新春大關 4：初五武聖・媽祖青龍闕（7 連戰）',
      subtitle: '超絕高難 7 波連戰！單體【天上聖母・媽祖】＆【忠義武聖・關聖帝君】鎮守，擊破各 30% 隨機掉卡！',
      rewardCardId: 'card_cny_guanyu',
      rewardLabel: '🎲 媽祖／關聖帝君 30% 隨機掉卡 ＋ 首通 💎8 石＋魂石',
      bgTheme: 'cny',
      isBossStage: false,
      isSpecial: true,
      isCnyEvent: true,
      clearExp: 11200,
      firstClearStones: 8,
      repeatClearStones: 2,
      waves: [
        {
          waveNum: 1,
          title: '媽祖青龍（Wave 1/7）：東海怒濤巨蟹雙衛',
          subtitle: '冰凍×4 ＋ 風化×2 猛烈開場！',
          initialObstacles: [{ kind: 'freeze', count: 4 }, { kind: 'weather', count: 2 }],
          enemies: [
            { id: 'cny4_w1a', cardId: 'card_mob_coral_crab', name: '東海鐵甲巨蟹', race: '獸類', element: 'water', hp: 390000, atk: 15800, def: 1100, cdMax: 2, cd: 2, portrait: 'assets/mob_coral_crab_cg.jpg', desc: '護衛湄洲海岸的鐵甲海將。' },
            { id: 'cny4_w1b', cardId: 'card_mob_shark_samurai', name: '怒海鯊武士', race: '獸類', element: 'water', hp: 375000, atk: 16200, def: 980, cdMax: 2, cd: 2, portrait: 'assets/mob_shark_samurai_cg.jpg', desc: '斬浪而來的深海武者。' }
          ]
        },
        {
          waveNum: 2,
          title: '媽祖青龍（Wave 2/7）：極凍雪女 ＆ 冰霜巨龍',
          subtitle: '強化盾 ＋ 冰凍×3 ＋ 電擊×1！',
          initialObstacles: [{ kind: 'freeze', count: 3 }, { kind: 'shock', count: 1 }],
          enemies: [
            { id: 'cny4_w2a', cardId: 'card_mob_yukionna', name: '千里霜雪仙女', race: '妖精類', element: 'water', hp: 460000, atk: 17200, def: 1050, cdMax: 2, cd: 2, portrait: 'assets/mob_yukionna_cg.jpg', desc: '呼喚新春寒流的雪靈。' },
            { id: 'cny4_w2b', cardId: 'card_mob_dragon_frost', name: '東海玄霜神龍', race: '龍類', element: 'water', hp: 510000, atk: 17800, def: 1180, cdMax: 2, cd: 2, shield: { type: 'enhanced', label: '玄冰強化盾', desc: '須消除強化符石 (+) 方可破防！' }, portrait: 'assets/mob_dragon_frost_cg.jpg', desc: '盤踞海門的霜龍。' }
          ]
        },
        {
          waveNum: 3,
          title: '媽祖青龍（Wave 3/7）：滄海九頭海龍王',
          subtitle: '單體強敵！6+ Combo 盾 ＋ 風化×3！',
          initialObstacles: [{ kind: 'weather', count: 3 }],
          enemies: [
            { id: 'cny4_w3a', cardId: 'card_mob_glacier_hydra', name: '滄海冰鱗九頭蛇', race: '龍類', element: 'water', hp: 820000, atk: 19600, def: 1350, cdMax: 2, cd: 2, isSoloGiant: true, shield: { type: 'combo', minCombo: 6, label: '6+ Combo 盾', desc: '單回合須達 6 Combo 以上方可破防！' }, portrait: 'assets/mob_glacier_hydra_cg.jpg', desc: '翻攪百丈巨浪的海域巨獸。' }
          ]
        },
        {
          waveNum: 4,
          title: '🏮 中段神明（Wave 4/7）：護海聖母・天上聖母・媽祖',
          subtitle: '單體神明降臨！水屬性全消盾＋冰凍×3＋風化×3（擊破 30% 隨機掉卡！）',
          initialObstacles: [{ kind: 'freeze', count: 3 }, { kind: 'weather', count: 3 }],
          enemies: [
            { id: 'cny4_w4_mazu', cardId: 'card_cny_mazu', name: '護海聖母・天上聖母・媽祖', race: '神族', element: 'water', hp: 1280000, atk: 23800, def: 1850, cdMax: 2, cd: 2, isSoloGiant: true, isMiniBoss: true, dropChance: CNY_DEITY_DROP, shield: { type: 'clear_all_el', element: 'water', label: '水屬性全消盾', desc: '須於首消時將盤面所有水屬性珠完全消除（0 顆殘留）！' }, attackSkill: { name: '定海驚濤冰風', effects: [{ kind: 'freeze', count: 3 }, { kind: 'weather', count: 2 }], desc: '凍結 3 顆珠並生成 2 顆風化珠！' }, portrait: 'assets/cny_mazu_cg.jpg', desc: '單體強敵神明！擊破後約 30% 機率掉落【天上聖母・媽祖】！' }
          ]
        },
        {
          waveNum: 5,
          title: '媽祖青龍（Wave 5/7）：青龍刀靈 ＆ 玄壇黑虎同生共死',
          subtitle: '⛓ 同生共死雙戰神 ＋ 燃燒×3！務必同回合雙殺！',
          initialObstacles: [{ kind: 'burn', count: 3 }],
          enemies: [
            { id: 'cny4_w5a', cardId: 'card_mob_emerald_dragon', name: '青龍偃月刀靈', race: '龍類', element: 'wood', hp: 580000, atk: 20400, def: 1260, cdMax: 2, cd: 2, soulLinkGroup: 'cny4_guards', portrait: 'assets/mob_emerald_dragon_cg.jpg', desc: '⛓ 同生共死：須與黑虎戰神同回合雙殺！' },
            { id: 'cny4_w5b', cardId: 'card_mob_obsidian_tiger', name: '赤兔黑虎先鋒', race: '獸類', element: 'dark', hp: 580000, atk: 20400, def: 1260, cdMax: 2, cd: 2, soulLinkGroup: 'cny4_guards', portrait: 'assets/mob_obsidian_tiger_cg.jpg', desc: '⛓ 同生共死：須與刀靈同回合雙殺！' }
          ]
        },
        {
          waveNum: 6,
          title: '媽祖青龍（Wave 6/7）：太古翡翠龍王',
          subtitle: '單體強敵！7+ Combo 盾 ＋ 鎖珠×4！',
          initialObstacles: [{ kind: 'lock', count: 4 }],
          enemies: [
            { id: 'cny4_w6a', cardId: 'card_mob_thorn_knight', name: '春秋青甲神將', race: '神族', element: 'wood', hp: 1020000, atk: 22800, def: 1620, cdMax: 2, cd: 2, isSoloGiant: true, shield: { type: 'combo', minCombo: 7, label: '7+ Combo 盾', desc: '單回合達 7 Combo 以上方可破防！' }, portrait: 'assets/mob_thorn_knight_cg.jpg', desc: '武聖神殿前最後一道鐵壁防線。' }
          ]
        },
        {
          waveNum: 7,
          title: '🏮 關底神明（Wave 7/7）：忠義武聖・關聖帝君',
          subtitle: '單體巨神壓陣！2×2 青龍拼圖盾＋極限重斬（擊破 30% 隨機掉卡！）',
          initialObstacles: [{ kind: 'burn', count: 2 }, { kind: 'lock', count: 3 }],
          enemies: [
            { id: 'cny4_w7_guanyu', cardId: 'card_cny_guanyu', name: '忠義武聖・關聖帝君', race: '神族', element: 'wood', hp: 1780000, atk: 28200, def: 2150, cdMax: 2, cd: 2, isSoloGiant: true, isBoss: true, dropChance: CNY_DEITY_DROP, shield: { type: 'puzzle', puzzle: P2X2, label: '2×2 青龍拼圖盾', desc: '須以同色符石填滿 2×2 拼圖框格或開啟破盾技迎接青龍偃月！' }, attackSkill: { name: '青龍單刀裂地', effects: [{ kind: 'lock', count: 3 }, { kind: 'burn', count: 2 }], desc: '鎖定 3 顆符石並點燃 2 顆燃燒珠！' }, portrait: 'assets/cny_guanyu_cg.jpg', desc: '單體關底神明！擊破後約 30% 機率掉落【忠義武聖・關聖帝君】！' }
          ]
        }
      ]
    },
    {
      id: 'special_cny_5',
      order: 5,
      shortTitle: '新春終戰・年獸王',
      title: '👑 新春大關 5：元宵天庭・雙黑金＆滅世年獸王（地獄 7 連戰）',
      subtitle: '終極地獄 7 連戰！單體【黑金趙公明】→【黑金玉皇大帝】→【雙血魔化年獸王】，擊破各 30% 掉卡！',
      rewardCardId: 'card_cny_nian_boss',
      rewardLabel: '👑 雙黑金＆年獸王各 30% 隨機掉卡 ＋ 首通 💎12 石＋稱號！',
      bgTheme: 'cny',
      isBossStage: true,
      isSpecial: true,
      isCnyEvent: true,
      clearExp: 18000,
      firstClearStones: 12,
      repeatClearStones: 4,
      waves: [
        {
          waveNum: 1,
          title: '元宵終戰（Wave 1/7）：太歲火煞獸群',
          subtitle: '地獄級開場！爆竹燃燒×4 ＋ 強化符石盾！',
          initialObstacles: [{ kind: 'burn', count: 4 }],
          enemies: [
            { id: 'cny5_w1a', cardId: 'card_mob_inferno_mino', name: '太歲紅蓮狂牛', race: '獸類', element: 'fire', hp: 540000, atk: 19800, def: 1280, cdMax: 2, cd: 2, shield: { type: 'enhanced', label: '紅蓮強化盾', desc: '須消除強化符石 (+) 方可破防！' }, portrait: 'assets/mob_inferno_mino_cg.jpg', desc: '被年獸怒氣感染的太歲狂牛。' },
            { id: 'cny5_w1b', cardId: 'card_mob_garuda_fire', name: '煙火赤羽大鵬', race: '獸類', element: 'fire', hp: 510000, atk: 19200, def: 1200, cdMax: 2, cd: 2, portrait: 'assets/mob_garuda_fire_cg.jpg', desc: '振翅灑落爆竹業火的赤羽神禽。' }
          ]
        },
        {
          waveNum: 2,
          title: '元宵終戰（Wave 2/7）：熔岩炎龍 ＆ 熾焰鳳凰',
          subtitle: '火屬性全消盾 ＋ 燃燒×3，一氣呵成清空火珠！',
          initialObstacles: [{ kind: 'burn', count: 3 }],
          enemies: [
            { id: 'cny5_w2a', cardId: 'card_mob_flame_dragon', name: '太歲熔岩炎龍', race: '龍類', element: 'fire', hp: 680000, atk: 21400, def: 1450, cdMax: 2, cd: 2, shield: { type: 'clear_all_el', element: 'fire', label: '火屬性全消盾', desc: '須於首消時將盤面所有火屬性珠完全消除（0 顆殘留）！' }, portrait: 'assets/mob_flame_dragon_cg.jpg', desc: '噴吐太歲熔岩的古炎龍。' },
            { id: 'cny5_w2b', cardId: 'card_mob_phoenix', name: '紅蓮涅槃鳳凰', race: '獸類', element: 'fire', hp: 640000, atk: 20800, def: 1380, cdMax: 2, cd: 3, portrait: 'assets/mob_phoenix_cg.jpg', desc: '以新春神火重生的不死火鳳。' }
          ]
        },
        {
          waveNum: 3,
          title: '元宵終戰（Wave 3/7）：凌霄金甲護法雙尊',
          subtitle: '⛓ 同生共死雙護法 ＋ 電擊×2 ＋ 鎖珠×3！',
          initialObstacles: [{ kind: 'shock', count: 2 }, { kind: 'lock', count: 3 }],
          enemies: [
            { id: 'cny5_w3a', cardId: 'card_mob_solar_chariot', name: '天庭金輪戰神', race: '神族', element: 'light', hp: 740000, atk: 22800, def: 1580, cdMax: 2, cd: 2, soulLinkGroup: 'cny5_twins', portrait: 'assets/mob_solar_chariot_cg.jpg', desc: '⛓ 同生共死：須與金甲龍衛同回合雙殺！' },
            { id: 'cny5_w3b', cardId: 'card_mob_solar_dragon', name: '天庭金甲龍衛', race: '龍類', element: 'light', hp: 740000, atk: 22800, def: 1580, cdMax: 2, cd: 2, soulLinkGroup: 'cny5_twins', portrait: 'assets/mob_solar_dragon_cg.jpg', desc: '⛓ 同生共死：須與金輪戰神同回合雙殺！' }
          ]
        },
        {
          waveNum: 4,
          title: '👑 黑金神明（Wave 4/7）：玄壇武財神・趙公明',
          subtitle: '單體黑金神明降臨！火屬性全消盾＋爆竹燃燒×4＋電擊（擊破 30% 隨機掉黑金卡！）',
          initialObstacles: [{ kind: 'burn', count: 4 }, { kind: 'shock', count: 1 }],
          enemies: [
            { id: 'cny5_w4_wealth', cardId: 'card_cny_wealth_god', name: '玄壇武財神・趙公明', race: '神族', element: 'fire', hp: 1720000, atk: 27800, def: 2250, cdMax: 2, cd: 2, isSoloGiant: true, isMiniBoss: true, dropChance: CNY_DEITY_DROP, shield: { type: 'clear_all_el', element: 'fire', label: '火屬性全消盾', desc: '須於首消時將盤面所有火屬性珠完全消除（0 顆殘留）！' }, attackSkill: { name: '九節金鞭震天火', effects: [{ kind: 'burn', count: 4 }, { kind: 'shock', count: 1 }], desc: '降下 4 顆爆竹燃燒珠與 1 顆電擊珠！' }, portrait: 'assets/cny_wealth_god_cg.jpg', desc: '單體黑金武神！擊破後約 30% 機率直接掉落黑金【玄壇武財神・趙公明】！' }
          ]
        },
        {
          waveNum: 5,
          title: '元宵終戰（Wave 5/7）：凌霄二十八宿星龍',
          subtitle: '黑白棋盾（7+C）＋ 迷霧×4，突破星宿大陣！',
          initialObstacles: [{ kind: 'obscure', count: 4 }],
          enemies: [
            { id: 'cny5_w5a', cardId: 'card_mob_eclipse_dragon', name: '二十八宿星宿古龍', race: '龍類', element: 'dark', hp: 1380000, atk: 26200, def: 1950, cdMax: 2, cd: 2, isSoloGiant: true, shield: { type: 'monochrome', minCombo: 7, label: '黑白棋盾（7+C）', desc: '盤面全珠轉為黑白灰階，僅靠形狀辨識並達 7+ Combo 方可破防！' }, portrait: 'assets/mob_eclipse_dragon_cg.jpg', desc: '盤踞凌霄寶殿玉階前的太古星龍。' }
          ]
        },
        {
          waveNum: 6,
          title: '👑 黑金神明（Wave 6/7）：九天至尊・玉皇大帝',
          subtitle: '單體至高黑金天帝！五屬天庭聖盾＋鎖珠×3＋冰凍×2（擊破 30% 隨機掉黑金卡！）',
          initialObstacles: [{ kind: 'lock', count: 3 }, { kind: 'freeze', count: 2 }],
          enemies: [
            { id: 'cny5_w6_jade', cardId: 'card_cny_jade_emperor', name: '九天至尊・玉皇大帝', race: '神族', element: 'light', hp: 2180000, atk: 30800, def: 2550, cdMax: 2, cd: 2, isSoloGiant: true, isMiniBoss: true, dropChance: CNY_DEITY_DROP, shield: { type: 'elements', elements: ['water', 'fire', 'wood', 'light', 'dark'], label: '五屬天庭聖盾', desc: '須於同回合消除水・火・木・光・暗五種屬性符石方可破防！' }, attackSkill: { name: '昊天玉璽降雷罰', effects: [{ kind: 'lock', count: 3 }, { kind: 'freeze', count: 2 }, { kind: 'shock', count: 1 }], desc: '降下 3 鎖珠、2 冰凍與 1 電擊珠！' }, portrait: 'assets/cny_jade_emperor_cg.jpg', desc: '單體至高黑金天帝！擊破後約 30% 機率直接掉落黑金【玉皇大帝】！' }
          ]
        },
        {
          waveNum: 7,
          isBossWave: true,
          title: '👑 元宵終戰（BOSS Wave 7/7）：赤焰太歲・滅世年獸王',
          subtitle: '地獄級雙血條狂暴年獸！一階 7+C → 二段四翼魔化暴走 8+C 決戰（30% 隨機掉卡！）',
          initialObstacles: [{ kind: 'burn', count: 4 }, { kind: 'weather', count: 2 }],
          enemies: [
            {
              id: 'cny5_boss_nian',
              cardId: 'card_cny_nian_boss',
              name: '赤焰太歲・滅世年獸王',
              race: '太古年獸',
              element: 'fire',
              hp: 2650000,
              atk: 32500,
              def: 2600,
              cdMax: 2,
              cd: 2,
              isSoloGiant: true,
              isBoss: true,
              isHellBoss: true,
              dropChance: CNY_DEITY_DROP,
              canCharge: true,
              chargeEvery: 3,
              breakCombo: 8,
              portrait: 'assets/cny_nian_boss_cg.jpg',
              shield: { type: 'combo', minCombo: 7, label: '7+ Combo 歲煞盾', desc: '單回合達 7 Combo 以上方可擊破年獸王一階護甲！' },
              bossSkills: [
                { name: '除夕萬響滅世爆竹', effects: [{ kind: 'burn', count: 4 }, { kind: 'weather', count: 2 }], desc: '降下 4 顆爆竹燃燒珠與 2 顆風化珠！' },
                { name: '太歲震地冰火咆哮', effects: [{ kind: 'freeze', count: 3 }, { kind: 'lock', count: 3 }], desc: '凍結 3 顆珠並鎖定 3 顆符石！' }
              ],
              phase2: {
                hp: 3850000,
                atk: 39500,
                cdMax: 1,
                banner: '赤焰太歲暴走・滅世年獸真身覺醒!!',
                shield: { type: 'combo', minCombo: 8, label: '8+ Combo 滅世狂怒盾', desc: '二段暴走年獸王：單回合須達 8+ Combo 或開破盾技方可擊穿！' },
                skill: { name: '滅世紅蓮爆竹雷雨', effects: [{ kind: 'burn', count: 4 }, { kind: 'shock', count: 2 }, { kind: 'freeze', count: 2 }], desc: '點燃 4 顆爆竹燃燒珠、2 顆電擊珠與 2 顆冰凍珠！' }
              },
              desc: '新春地獄 7 連戰最終霸主！雙血條＋四翼魔化暴走變身，擊破約 30% 機率掉落【赤焰年獸王 SSR】！'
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

  // Persistent CNY clear tracking (Deity cards drop randomly at 30% on battlefield defeat!)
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
    // Inject a 40% chance bonus Golden Fortune Ram encounter on non-deity waves (Wave 2 / 3 / 5) of CNY stages!
    maybeInjectGoldenRam(stage, waveIdx, baseEnemies) {
      if (!stage || !stage.isCnyEvent || !Array.isArray(baseEnemies)) return { injected: false, enemies: baseEnemies };
      // Only on Wave 2, 3, or 5 (indices 1, 2, 4), and NEVER override a solo Chinese Deity wave or existing Golden Ram wave!
      if (waveIdx !== 1 && waveIdx !== 2 && waveIdx !== 4) return { injected: false, enemies: baseEnemies };
      if (baseEnemies.some((e) => e && (e.isGoldenRam || e.cardId === 'card_cny_golden_ram' || (NS.CNY_CARD_IDS && NS.CNY_CARD_IDS.has(e.cardId))))) {
        return { injected: false, enemies: baseEnemies };
      }
      if (Math.random() > 0.40) return { injected: false, enemies: baseEnemies };
      const ramEnemy = {
        id: `${stage.id}_w${waveIdx + 1}_ram_intruder`,
        cardId: 'card_cny_golden_ram',
        name: '🐑 祥瑞招福・金福羊',
        race: '強化素材',
        element: 'light',
        hp: 20,
        atk: 888,
        def: 999999,
        cdMax: 2,
        cd: 2,
        isSoloGiant: true,
        isBonusSlime: true,
        isGoldenRam: true,
        fleeTurns: 3,
        dropChance: 1.0,
        portrait: 'assets/cny_golden_ram_cg.jpg',
        desc: '🐑 奇遇亂入！頂級合成練等神獸，3 回合內以高連擊擊破 100% 必掉【金福羊】（最高 +72,000 EXP / +900 技EXP）！'
      };
      return { injected: true, enemies: [ramEnemy] };
    },
    recordClear(stageId, game) {
      const st = NS.CNY_EVENT_STAGES.find((x) => x.id === stageId);
      if (!st) return null;
      const clears = this.getClears();
      const isFirst = !clears[stageId];
      clears[stageId] = { clearedAt: Date.now() };
      try { localStorage.setItem(CNY_EVENT_CLEAR_KEY, JSON.stringify(clears)); } catch {}

      if (isFirst) {
        if (NS.CardAscension) {
          if (st.order === 1) NS.CardAscension.addStones(2);
          if (st.order === 2) NS.CardAscension.addStones(4);
          if (st.order === 3) NS.CardAscension.addCraftMats(4);
          if (st.order === 4) NS.CardAscension.addStones(6);
          if (st.order === 5) {
            NS.CardAscension.addStones(8);
            NS.CardAscension.addCraftMats(8);
            if (NS.Achievements) NS.Achievements.equipTitle('天官賜福・歲除英雄');
          }
        }
        if (NS.showToast) {
          NS.showToast(`🏮 制霸【${st.shortTitle}】7 連戰！獲得首通魔法石與大量昇華／龍刻素材！`, 'gold', 3600);
        }
      }
      return { isFirst, stage: st };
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
        case 'cny_golden_ram_blessing': {
          b.purifyBoardHazards('heart');
          game.hp = Math.min(game.maxHp, Math.round(game.hp + game.maxHp * 0.5));
          game._updateHpBar();
          game.resonanceCharge = Math.min(100, (game.resonanceCharge || 0) + 25);
          if (typeof game._updateResonanceUi === 'function') game._updateResonanceUi();
          let rem = 8;
          await b.transformOrbs((orb) => {
            if (rem > 0 && orb && orb.type !== 'heart' && orb.type !== 'light') { rem--; return true; }
            return false;
          }, (orb) => {
            orb.type = (rem % 2 === 0) ? 'heart' : 'light';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          game.log('🐑 【三陽開泰・福運滿堂】金福羊淨化全障、轉 8 顆心光強化、回血 50% 並充能龍刻 +25%！', 'heal');
          return true;
        }
        default:
          return false;
      }
    }
  };
})(window.AetherSpire);
