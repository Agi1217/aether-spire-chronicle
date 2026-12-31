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
    },
    // =========================================================================
    // 10 New Chinese Celestial Soldiers & Underworld Ghost-Gods (No.133 .. No.142)
    // Exclusive drops across all 35 waves of 《歲除迎神錄》 (do not dilute 10-Deity Gacha!)
    // =========================================================================
    {
      id: 'card_cny_sky_halberd',
      artKey: 'cny_sky_halberd',
      portrait: 'assets/cny_sky_halberd_cg.jpg',
      name: '南天火德天兵・赤甲槍衛',
      shortName: '南天火德天兵',
      element: 'fire',
      race: '神族',
      rarity: 'SR',
      tier: 'sr',
      weight: 0,
      isCnyGuard: true,
      hp: 4320, atk: 2380, rcv: 440, cdMax: 4, startCd: 0,
      atkStyle: 'flame_spiral',
      quote: '「南天門前豈容妖孽越雷池一步！列陣迎敵！」',
      leaderSkillName: '南天守衛陣',
      leaderSkillDesc: '火屬與神族攻擊 3.6x、生命 1.5x！',
      leaderRule: { teamAtk: 3.6, teamHp: 1.5, elBoost: 'fire', elMult: 1.3 },
      skillId: 'cny_sky_halberd_sk',
      skillName: '南天畫戟・赤焰清道',
      skillTag: '清燃燒轉火強・頂排火強化・火屬1.8x',
      skillDesc: '清除場上全部燃燒珠並轉為火強化，最上排轉為火強化符石，本回合火屬攻擊 1.8x！',
      origin: '天界南天門・火德軍營',
      bio: '鎮守南天門的赤甲神兵精銳，披朱紅鎏金鳳翎明光鎧、手執燃燒祥焰的青銅方天畫戟。',
      story: '歲末年獸作亂之際，火德天兵率先出陣清道，其畫戟所指處連爆竹灼焰皆為我用！'
    },
    {
      id: 'card_cny_sea_yaksha',
      artKey: 'cny_sea_yaksha',
      portrait: 'assets/cny_sea_yaksha_cg.jpg',
      name: '東海龍宮・巡海夜叉水將',
      shortName: '巡海夜叉',
      element: 'water',
      race: '獸類',
      rarity: 'SR',
      tier: 'sr',
      weight: 0,
      isCnyGuard: true,
      hp: 4580, atk: 2290, rcv: 480, cdMax: 5, startCd: 1,
      atkStyle: 'aqua_surge',
      quote: '「奉東海龍王法旨巡海！鋼叉一分，浪湧千尺！」',
      leaderSkillName: '東海龍宮水軍',
      leaderSkillDesc: '水屬與獸類攻擊 3.6x、生命 1.6x！',
      leaderRule: { teamAtk: 3.6, teamHp: 1.6, elBoost: 'water', elMult: 1.3 },
      skillId: 'cny_sea_yaksha_sk',
      skillName: '分水鋼叉・怒濤開浪',
      skillTag: '解全盤冰凍・左右直行水強化・35x全體水直傷',
      skillDesc: '解除全盤冰凍珠，左右兩直行轉為水強化符石，並對全體敵人造成 35x 水屬直傷！',
      origin: '東海水晶龍宮・巡海營',
      bio: '東海龍王帳下驍勇水軍神兵，青碧龍鱗披珊瑚銅甲，手持分水碧玉三叉鋼戟斬浪破冰。',
      story: '每當南海寒流襲來，巡海夜叉總會以分水鋼叉劈開冰障，護送神祇聖駕渡海而來。'
    },
    {
      id: 'card_cny_terracotta_general',
      artKey: 'cny_terracotta_general',
      portrait: 'assets/cny_terracotta_general_cg.jpg',
      name: '玄甲兵馬俑・古玉機關神將',
      shortName: '玄甲兵馬俑',
      element: 'wood',
      race: '機械族',
      rarity: 'SR',
      tier: 'sr',
      weight: 0,
      isCnyGuard: true,
      hp: 5260, atk: 2150, rcv: 360, cdMax: 5, startCd: 1,
      atkStyle: 'emerald_bloom',
      quote: '「千年玉魂復甦——八陣既成，萬軍莫能撼動！」',
      leaderSkillName: '帝陵玄甲軍陣',
      leaderSkillDesc: '木屬與機械族攻擊 3.5x、生命 1.9x！',
      leaderRule: { teamAtk: 3.5, teamHp: 1.9, elBoost: 'wood', elMult: 1.3 },
      skillId: 'cny_terracotta_general_sk',
      skillName: '八陣古玉・不動如山',
      skillTag: '解風化・減傷60%(2T)・敵破甲50%(2T)・轉6木強',
      skillDesc: '解除全盤風化珠，展開 2 回合 60% 減傷鐵壁，對全體敵人附加破甲（-50%，2T）並隨機轉 6 顆木強化！',
      origin: '古帝陵地宮・崑崙玉陣',
      bio: '以崑崙古玉與道家鎮魂符籙甦醒的千年兵馬機關神將，手持青銅長戈與八卦翡翠巨盾。',
      story: '厚重玄甲化作全隊最堅實的屏障，即使直面巨神重擊也能巍然不動！'
    },
    {
      id: 'card_cny_juling_general',
      artKey: 'cny_juling_general',
      portrait: 'assets/cny_juling_general_cg.jpg',
      name: '天罡巨靈神將・宣花雙斧將',
      shortName: '天罡巨靈神',
      element: 'light',
      race: '神族',
      rarity: 'SR',
      tier: 'sr',
      weight: 0,
      isCnyGuard: true,
      hp: 5050, atk: 2560, rcv: 340, cdMax: 5, startCd: 1,
      atkStyle: 'blade_cross',
      quote: '「哈哈哈哈！看俺天罡宣花雙斧，一劈萬盾皆碎！」',
      leaderSkillName: '天罡先鋒神威',
      leaderSkillDesc: '光屬與神族攻擊 3.8x、生命 1.65x！',
      leaderRule: { teamAtk: 3.8, teamHp: 1.65, elBoost: 'light', elMult: 1.35 },
      skillId: 'cny_juling_general_sk',
      skillName: '宣花雙斧・力劈華山',
      skillTag: '無視強化盾・60x光屬重斬・心轉光強化',
      skillDesc: '本回合無視強化符石盾，將所有心珠轉為光強化符石，並降下 60x 光屬宣花雙斧重斬！',
      origin: '凌霄天兵營・托塔先鋒府',
      bio: '托塔天王帳下第一大力神兵，魁梧如山、背負天罡神輪，雙手舞動千斤雕龍宣花金斧。',
      story: '凡遇堅硬強化符石盾阻道，巨靈神大喝一聲雙斧齊下，無盾不破！'
    },
    {
      id: 'card_cny_star_dragon_guard',
      artKey: 'cny_star_dragon_guard',
      portrait: 'assets/cny_star_dragon_guard_cg.jpg',
      name: '凌霄星宿龍衛・玄墨天龍兵',
      shortName: '星宿天龍兵',
      element: 'dark',
      race: '龍類',
      rarity: 'SR',
      tier: 'sr',
      weight: 0,
      isCnyGuard: true,
      hp: 4740, atk: 2490, rcv: 390, cdMax: 5, startCd: 1,
      atkStyle: 'void_slash',
      quote: '「星宿列位，玉階禁行——接我一記北斗天龍槍！」',
      leaderSkillName: '凌霄星斗龍陣',
      leaderSkillDesc: '暗屬與龍類攻擊 3.8x、生命 1.6x！',
      leaderRule: { teamAtk: 3.8, teamHp: 1.6, elBoost: 'dark', elMult: 1.35 },
      skillId: 'cny_star_dragon_guard_sk',
      skillName: '二十八宿・星槍解封',
      skillTag: '解鎖珠迷霧・中排暗強化・龍刻充能+30%',
      skillDesc: '解除全盤鎖定珠與迷霧珠，中間橫排轉為暗強化符石，並立即為星穹龍刻充能 +30%！',
      origin: '凌霄玉階・二十八宿星壇',
      bio: '玄墨天龍化形的凌霄殿御前龍衛，披星斗黑金龍鎧、手持鑲嵌北斗星輪的紫金龍槍。',
      story: '星槍一掃便能撥開層層迷霧與枷鎖，同時為召喚師快速點燃龍刻神力！'
    },
    {
      id: 'card_cny_heibai_wuchang',
      artKey: 'cny_heibai_wuchang',
      portrait: 'assets/cny_heibai_wuchang_cg.jpg',
      name: '陰司勾魂・黑白無常雙煞',
      shortName: '黑白無常',
      element: 'dark',
      race: '魔族',
      rarity: 'SSR',
      tier: 'ssr',
      weight: 0,
      isCnyGuard: true,
      hp: 5280, atk: 2960, rcv: 490, cdMax: 6, startCd: 1,
      atkStyle: 'twin_strike',
      quote: '「謝必安：『一見生財，笑納生魂～』范無救：『天下太平，惡鬼伏誅！』」',
      leaderSkillName: '無常索命陰陽律',
      leaderSkillDesc: '暗／光屬與魔族攻擊 4.8x、生命 1.85x；轉珠基礎 +2 秒！',
      leaderRule: { teamAtk: 4.8, teamHp: 1.85, elBoost: 'dark', elMult: 1.35, moveTimeBonus: 2 },
      skillId: 'cny_heibai_wuchang_sk',
      skillName: '一見生財・陰陽勾魂',
      skillTag: '無視黑白盾・敵CD+2・雙排暗光強化・全隊2.2x',
      skillDesc: '本回合無視黑白棋盾，延遲全體敵人行動 CD +2，左二直行轉暗強化、右二直行轉光強化，全隊攻擊 2.2x！',
      origin: '幽冥城隍司・無常殿',
      bio: '東方神話最具代表性的陰司勾魂雙鬼神！白無常謝必安執羽扇招魂幡、黑無常范無救舞玄鐵勾魂鎖，一白一黑專破陰陽幻陣。',
      story: '雖然出身幽冥鬼神，卻於歲末奉城隍之命前來協助鍾馗鎮壓失控妖邪，是對抗黑白棋盾的頭號王牌！'
    },
    {
      id: 'card_cny_ox_head',
      artKey: 'cny_ox_head',
      portrait: 'assets/cny_ox_head_cg.jpg',
      name: '幽冥業火・牛頭阿傍鬼將',
      shortName: '牛頭阿傍',
      element: 'fire',
      race: '魔族',
      rarity: 'SR',
      tier: 'sr',
      weight: 0,
      isCnyGuard: true,
      hp: 4920, atk: 2620, rcv: 290, cdMax: 5, startCd: 1,
      atkStyle: 'inferno_burst',
      quote: '「哞——！擅闖鬼門關者，全吃俺一記業火鋼叉！」',
      leaderSkillName: '鬼門業火狂襲',
      leaderSkillDesc: '火屬與魔族攻擊 3.9x、生命 1.6x！',
      leaderRule: { teamAtk: 3.9, teamHp: 1.6, elBoost: 'fire', elMult: 1.35 },
      skillId: 'cny_ox_head_sk',
      skillName: '阿傍業火・鐵叉狂衝',
      skillTag: '45x破防業火直傷・木轉火強化・全隊2.0x爆發',
      skillDesc: '轟出 45x 火屬無視防禦全體直傷，將木珠全數轉為火強化符石，全隊本回合攻擊 2.0x（火攻額外 1.2x）！',
      origin: '幽冥鬼門關・阿傍獄',
      bio: '身軀魁梧的陰司牛頭阿傍鬼神，青銅巨角燃燒赤橘冥火，肩扛燒紅冥鋼鬼叉專司衝鋒破敵。',
      story: '別看他性情暴烈，一旦認同召喚師的實力，便會以雷霆萬鈞的業火鐵叉為隊伍劈出爆發之路！'
    },
    {
      id: 'card_cny_horse_face',
      artKey: 'cny_horse_face',
      portrait: 'assets/cny_horse_face_cg.jpg',
      name: '寒泉鎖魂・馬面羅剎鬼衛',
      shortName: '馬面羅剎',
      element: 'water',
      race: '魔族',
      rarity: 'SR',
      tier: 'sr',
      weight: 0,
      isCnyGuard: true,
      hp: 4680, atk: 2420, rcv: 470, cdMax: 5, startCd: 1,
      atkStyle: 'aqua_surge',
      quote: '「黃泉路冷，鐵鎖難逃——你的魂火，就留在此處吧。」',
      leaderSkillName: '黃泉寒泉律令',
      leaderSkillDesc: '水屬與魔族攻擊 3.7x、生命 1.7x、回復 1.5x！',
      leaderRule: { teamAtk: 3.7, teamHp: 1.7, elBoost: 'water', elMult: 1.3, rcvBoost: 1.5 },
      skillId: 'cny_horse_face_sk',
      skillName: '冥河寒鎖・羅剎鎮壓',
      skillTag: '解鎖珠・敵虛弱-35%(2T)・轉7顆水心強化',
      skillDesc: '解除全盤鎖定珠，賦予全體敵人虛弱（攻 -35%，2T），隨機將 7 顆非水心珠轉為水強化與心強化！',
      origin: '黃泉忘川・寒泉渡口',
      bio: '與牛頭並稱的陰司馬面羅剎鬼神，白鬃飄揚、手持寒鐵長戟與青焰魂燈，擅以冥河寒氣封鎖敵方威勢。',
      story: '冷靜沉著的馬面常替魯莽的牛頭收拾殘局，其寒鎖虛弱更是抵禦魔王連擊的保命神技。'
    },
    {
      id: 'card_cny_wind_spirit',
      artKey: 'cny_wind_spirit',
      portrait: 'assets/cny_wind_spirit_cg.jpg',
      name: '山海風伯・青面飛廉鬼靈',
      shortName: '山海風伯',
      element: 'wood',
      race: '妖精類',
      rarity: 'SR',
      tier: 'sr',
      weight: 0,
      isCnyGuard: true,
      hp: 4250, atk: 2390, rcv: 640, cdMax: 5, startCd: 1,
      atkStyle: 'emerald_bloom',
      quote: '「呼哈哈哈！風袋一開，掃盡妖瘴、直上青雲！」',
      leaderSkillName: '山海疾風鬼陣',
      leaderSkillDesc: '木屬與妖精類攻擊 3.8x、回復 1.8x；轉珠 +2 秒！',
      leaderRule: { teamAtk: 3.8, teamHp: 1.55, elBoost: 'wood', elMult: 1.3, rcvBoost: 1.8, moveTimeBonus: 2 },
      skillId: 'cny_wind_spirit_sk',
      skillName: '八卦風袋・清風掃障',
      skillTag: '淨化風化瘴氣轉木強・轉珠+3秒・基礎+2C',
      skillDesc: '淨化全盤風化珠與瘴氣珠並轉為木強化，本回合轉珠時間 +3 秒且基礎 Combo +2！',
      origin: '山海青丘・飛廉風谷',
      bio: '出自《山海經》的青面飛廉風伯鬼靈，背負玄青八卦風袋、身纏黃符翠風，能自由駕馭狂風掃蕩瘴氣。',
      story: '原本在山林間戲弄行人的調皮風神，被新春熱鬧的爆竹與神明威儀吸引，甘願助陣清風破陣！'
    },
    {
      id: 'card_cny_thunder_god',
      artKey: 'cny_thunder_god',
      portrait: 'assets/cny_thunder_god_cg.jpg',
      name: '九天雷公・雷鼓天罰鬼神',
      shortName: '九天雷公',
      element: 'light',
      race: '神族',
      rarity: 'SSR',
      tier: 'ssr',
      weight: 0,
      isCnyGuard: true,
      hp: 5420, atk: 3080, rcv: 480, cdMax: 6, startCd: 1,
      atkStyle: 'divine_beam',
      quote: '「雷鼓既鳴，天罰即降——凡奸邪妖妄，盡數化為飛灰！」',
      leaderSkillName: '九天應元雷神界',
      leaderSkillDesc: '光屬與神族攻擊 4.9x、生命 1.85x；達 ≥5 Combo 追加 1.35x！',
      leaderRule: { teamAtk: 4.9, teamHp: 1.85, elBoost: 'light', elMult: 1.4, comboMin: 5, comboAtk: 1.35 },
      skillId: 'cny_thunder_god_sk',
      skillName: '連鼓天罰・九霄雷殛',
      skillTag: '解電擊・無視Combo盾・65x天雷直傷・敵感電+40%(2T)',
      skillDesc: '解除全盤電擊珠，本回合無視 Combo 盾，對全體敵人降下 65x 光屬天雷直傷並附加感電易傷（+40%，2T）！',
      origin: '九霄雷部・神霄雷壇',
      bio: '青面鳥喙、背展金羽雷翼與六面紅金雷神連鼓的九天應元雷公鬼神，手執雷公鑿與紫金雷錘代天行罰！',
      story: '玉皇大帝親派鎮場的雷部猛將，一錘擊碎一切高連擊門檻與電擊干擾，令年獸王亦為之戰慄！'
    }
  ];

  NS.CNY_CARD_IDS = new Set(CNY_SPECS.map((s) => s.id));
  NS.CNY_GUARD_IDS = new Set(CNY_SPECS.filter((s) => s.isCnyGuard).map((s) => s.id));
  NS.CNY_MAIN_DEITY_IDS = new Set(CNY_SPECS.filter((s) => !s.isGoldenRam && !s.isCnyGuard).map((s) => s.id));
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
      isCnyGuard: !!sp.isCnyGuard,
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
  // - 100% Pure Chinese Mythology: All 35 waves feature ONLY Chinese Deities,
  //   Celestial Soldiers, Underworld Ghost-Gods, Nian Beast King & Golden Ram!
  // - Drop rates: Main Deities / Nian Boss 30%, SR Soldiers/Spirits 35%,
  //   SSR Ghost-Gods (黑白無常 / 九天雷公) 25%, Golden Fortune Ram 100%!
  // =========================================================================
  const CNY_DEITY_DROP = 0.30;
  const CNY_SR_GUARD_DROP = 0.35;
  const CNY_SSR_GUARD_DROP = 0.25;
  const P2X2 = (NS.PUZZLE_PATTERNS && NS.PUZZLE_PATTERNS.square2x2) || { name: '2×2 拼圖盾', cells: [[1, 2], [1, 3], [2, 2], [2, 3]] };

  NS.CNY_EVENT_STAGES = [
    {
      id: 'special_cny_1',
      order: 1,
      shortTitle: '新春 1・灶神門神殿',
      title: '🏮 新春大關 1：除夕守歲・灶君門神殿（7 連戰）',
      subtitle: '高難 7 波全中式連戰！單體【司命灶神】＆【雙門神】30% 掉卡，神兵／鬼神 25%～35% 掉落！',
      rewardCardId: 'card_cny_doorgods',
      rewardLabel: '🎲 灶神／雙門神 30% ＋ 黑白無常／牛頭等鬼神掉卡 ＋ 💎5 石',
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
          title: '除夕守歲（Wave 1/7）：南天火德天兵巡門',
          subtitle: '高難試煉啟幕！先制點燃 2 顆爆竹燃燒珠（擊破 35% 掉【南天火德天兵】）！',
          initialObstacles: [{ kind: 'burn', count: 2 }],
          enemies: [
            { id: 'cny1_w1a', cardId: 'card_cny_sky_halberd', name: '南天火德天兵・左衛', race: '神族', element: 'fire', hp: 115000, atk: 6800, def: 420, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_sky_halberd_cg.jpg', desc: '鎮守南天宮門的赤甲神兵！擊破約 35% 機率收編入隊！' },
            { id: 'cny1_w1b', cardId: 'card_cny_sky_halberd', name: '南天火德天兵・右衛', race: '神族', element: 'fire', hp: 108000, atk: 6500, def: 400, cdMax: 2, cd: 3, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_sky_halberd_cg.jpg', desc: '手持祥焰方天畫戟的赤甲神兵！擊破約 35% 機率收編入隊！' }
          ]
        },
        {
          waveNum: 2,
          title: '除夕守歲（Wave 2/7）：火德槍衛 ＆ 山海風伯',
          subtitle: '強化符石盾考驗！須消除強化珠 (+) 方可破防！',
          enemies: [
            { id: 'cny1_w2a', cardId: 'card_cny_sky_halberd', name: '南天火德天兵・赤甲槍衛', race: '神族', element: 'fire', hp: 155000, atk: 7800, def: 560, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, shield: { type: 'enhanced', label: '強化符石盾', desc: '須消除含強化符石 (+) 的珠組方可破防！' }, portrait: 'assets/cny_sky_halberd_cg.jpg', desc: '守護除夕天爐的火德槍衛（35% 機率掉卡）！' },
            { id: 'cny1_w2b', cardId: 'card_cny_wind_spirit', name: '山海風伯・青面飛廉鬼靈', race: '妖精類', element: 'wood', hp: 142000, atk: 7500, def: 460, cdMax: 2, cd: 3, dropChance: CNY_SR_GUARD_DROP, attackSkill: { name: '風助火勢', effects: [{ kind: 'burn', count: 2 }], desc: '扇起爆竹業火點燃 2 顆燃燒珠！' }, portrait: 'assets/cny_wind_spirit_cg.jpg', desc: '背負八卦風袋的飛廉風伯鬼靈（35% 機率掉卡）！' }
          ]
        },
        {
          waveNum: 3,
          title: '除夕守歲（Wave 3/7）：幽冥業火・牛頭阿傍鬼將',
          subtitle: '單體巨衛！5+ Combo 盾 ＋ 爆竹燃燒珠×3，擊破 35% 掉【牛頭阿傍】！',
          initialObstacles: [{ kind: 'burn', count: 3 }],
          enemies: [
            { id: 'cny1_w3a', cardId: 'card_cny_ox_head', name: '幽冥業火・牛頭阿傍鬼將', race: '魔族', element: 'fire', hp: 275000, atk: 9800, def: 680, cdMax: 2, cd: 2, isSoloGiant: true, dropChance: CNY_SR_GUARD_DROP, shield: { type: 'combo', minCombo: 5, label: '5+ Combo 盾', desc: '單回合須達 5 Combo 以上方可破防！' }, portrait: 'assets/cny_ox_head_cg.jpg', desc: '燃燒赤橘業火的陰司牛頭阿傍鬼將（擊破約 35% 機率掉卡）！' }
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
          title: '除夕守歲（Wave 5/7）：星宿龍衛 ＆ 馬面羅剎',
          subtitle: '鎖珠×3 ＋ 迷霧×3 雙重干擾，謹慎控珠！',
          initialObstacles: [{ kind: 'lock', count: 3 }, { kind: 'obscure', count: 3 }],
          enemies: [
            { id: 'cny1_w5a', cardId: 'card_cny_star_dragon_guard', name: '凌霄星宿龍衛・玄墨天龍兵', race: '龍類', element: 'dark', hp: 225000, atk: 10200, def: 640, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_star_dragon_guard_cg.jpg', desc: '執北斗天龍槍巡夜的玄墨天龍兵（35% 掉卡）！' },
            { id: 'cny1_w5b', cardId: 'card_cny_horse_face', name: '寒泉鎖魂・馬面羅剎鬼衛', race: '魔族', element: 'water', hp: 235000, atk: 10500, def: 700, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_horse_face_cg.jpg', desc: '提著幽藍冥河魂燈的馬面羅剎鬼衛（35% 掉卡）！' }
          ]
        },
        {
          waveNum: 6,
          title: '除夕守歲（Wave 6/7）：陰司勾魂・黑白無常同生共死',
          subtitle: '⛓ 黑白無常同生共死！務必同回合雙殺，擊破 25% 機率掉落 SSR【黑白無常】！',
          enemies: [
            { id: 'cny1_w6a', cardId: 'card_cny_heibai_wuchang', name: '白無常・謝必安（一見生財）', race: '魔族', element: 'dark', hp: 268000, atk: 11200, def: 700, cdMax: 2, cd: 2, soulLinkGroup: 'cny1_wuchang', dropChance: CNY_SSR_GUARD_DROP, portrait: 'assets/cny_heibai_wuchang_cg.jpg', desc: '⛓ 同生共死陰司雙煞：須與黑無常同回合雙殺！（25% 掉落 SSR 黑白無常）' },
            { id: 'cny1_w6b', cardId: 'card_cny_heibai_wuchang', name: '黑無常・范無救（天下太平）', race: '魔族', element: 'dark', hp: 268000, atk: 11200, def: 700, cdMax: 2, cd: 3, soulLinkGroup: 'cny1_wuchang', dropChance: CNY_SSR_GUARD_DROP, portrait: 'assets/cny_heibai_wuchang_cg.jpg', desc: '⛓ 同生共死陰司雙煞：須與白無常同回合雙殺！（25% 掉落 SSR 黑白無常）' }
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
      subtitle: '高難 7 波全中式連戰！單體【土地公】＆【文昌帝君】30% 掉卡，含必遇【金福羊】與雷公／兵馬俑！',
      rewardCardId: 'card_cny_wenchang',
      rewardLabel: '🎲 土地公／文昌 30% ＋ 金福羊必掉 ＋ 兵馬俑／巨靈神／雷公 ＋ 💎6 石',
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
          title: '初一開運（Wave 1/7）：巨靈神將 ＆ 火德天兵守閣',
          subtitle: '迎擊天庭先鋒雙神兵，先制鎖定 2 顆符石！',
          initialObstacles: [{ kind: 'lock', count: 2 }],
          enemies: [
            { id: 'cny2_w1a', cardId: 'card_cny_juling_general', name: '天罡巨靈神將・宣花雙斧將', race: '神族', element: 'light', hp: 188000, atk: 9800, def: 580, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_juling_general_cg.jpg', desc: '鎮守開運金閣的天罡巨靈神先鋒（35% 掉卡）！' },
            { id: 'cny2_w1b', cardId: 'card_cny_sky_halberd', name: '南天火德天兵・赤甲槍衛', race: '神族', element: 'fire', hp: 172000, atk: 9300, def: 520, cdMax: 2, cd: 3, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_sky_halberd_cg.jpg', desc: '隨駕護衛文曲星壇的赤甲神兵（35% 掉卡）！' }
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
          title: '初一開運（Wave 3/7）：玄甲兵馬俑・古玉機關神將',
          subtitle: '單體強衛！強化盾＋風化珠×2 壓制（35% 掉【玄甲兵馬俑】）！',
          initialObstacles: [{ kind: 'weather', count: 2 }],
          enemies: [
            { id: 'cny2_w3a', cardId: 'card_cny_terracotta_general', name: '玄甲兵馬俑・古玉機關神將', race: '機械族', element: 'wood', hp: 395000, atk: 12600, def: 960, cdMax: 2, cd: 2, isSoloGiant: true, dropChance: CNY_SR_GUARD_DROP, shield: { type: 'enhanced', label: '厚土強化盾', desc: '須消除強化符石 (+) 方可破甲！' }, portrait: 'assets/cny_terracotta_general_cg.jpg', desc: '以崑崙古玉符籙驅動的帝陵機關神將（35% 掉卡）！' }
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
          title: '初一開運（Wave 5/7）：九天雷公 ＆ 凌霄星宿龍衛',
          subtitle: '迷霧×4 ＋ 電擊×1！擊破雷公 25% 機率掉落 SSR【九天雷公】！',
          initialObstacles: [{ kind: 'obscure', count: 4 }, { kind: 'shock', count: 1 }],
          enemies: [
            { id: 'cny2_w5a', cardId: 'card_cny_thunder_god', name: '九天雷公・雷鼓天罰鬼神', race: '神族', element: 'light', hp: 295000, atk: 13600, def: 820, cdMax: 2, cd: 2, dropChance: CNY_SSR_GUARD_DROP, portrait: 'assets/cny_thunder_god_cg.jpg', desc: '背負六面雷神連鼓的九天雷公鬼神（25% 掉落 SSR）！' },
            { id: 'cny2_w5b', cardId: 'card_cny_star_dragon_guard', name: '凌霄星宿龍衛・玄墨天龍兵', race: '龍類', element: 'dark', hp: 290000, atk: 13200, def: 790, cdMax: 2, cd: 3, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_star_dragon_guard_cg.jpg', desc: '鎮守金榜玉階的星宿天龍神兵（35% 掉卡）！' }
          ]
        },
        {
          waveNum: 6,
          title: '初一開運（Wave 6/7）：天罡巨靈神將・宣花雙斧將',
          subtitle: '單體巨將！6+ Combo 盾 ＋ 鎖珠×3，突破後直面文昌帝君！',
          initialObstacles: [{ kind: 'lock', count: 3 }],
          enemies: [
            { id: 'cny2_w6a', cardId: 'card_cny_juling_general', name: '天罡巨靈神將・御前大力神', race: '神族', element: 'light', hp: 498000, atk: 14900, def: 960, cdMax: 2, cd: 2, isSoloGiant: true, dropChance: CNY_SR_GUARD_DROP, shield: { type: 'combo', minCombo: 6, label: '6+ Combo 盾', desc: '單回合須達 6 Combo 以上方可破防！' }, portrait: 'assets/cny_juling_general_cg.jpg', desc: '舞動雙宣花金斧的天罡巨靈神（35% 掉卡）！' }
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
      subtitle: '高難 7 波全中式連戰！單體【鍾馗】＆【觀世音菩薩】30% 掉卡，牛頭馬面／黑白無常／夜叉壓陣！',
      rewardCardId: 'card_cny_guanyin',
      rewardLabel: '🎲 鍾馗／觀音 30% ＋ 黑白無常／牛頭馬面／夜叉掉卡 ＋ 💎6 石',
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
          title: '天師普陀（Wave 1/7）：牛頭阿傍 ＆ 馬面羅剎',
          subtitle: '幽冥鬼門雙煞迎戰！先制瘴氣×3 ＋ 鎖珠×2！',
          initialObstacles: [{ kind: 'miasma', count: 3 }, { kind: 'lock', count: 2 }],
          enemies: [
            { id: 'cny3_w1a', cardId: 'card_cny_ox_head', name: '幽冥業火・牛頭阿傍鬼將', race: '魔族', element: 'fire', hp: 272000, atk: 12600, def: 780, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_ox_head_cg.jpg', desc: '揮舞業火鬼叉的牛頭阿傍（35% 掉卡）！' },
            { id: 'cny3_w1b', cardId: 'card_cny_horse_face', name: '寒泉鎖魂・馬面羅剎鬼衛', race: '魔族', element: 'water', hp: 264000, atk: 12200, def: 760, cdMax: 2, cd: 3, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_horse_face_cg.jpg', desc: '手持寒鐵長戟與冥河魂燈的馬面羅剎（35% 掉卡）！' }
          ]
        },
        {
          waveNum: 2,
          title: '天師普陀（Wave 2/7）：巡海夜叉 ＆ 山海風伯',
          subtitle: '冰凍×3 ＋ 強化盾，保持血線安全！',
          initialObstacles: [{ kind: 'freeze', count: 3 }],
          enemies: [
            { id: 'cny3_w2a', cardId: 'card_cny_sea_yaksha', name: '東海龍宮・巡海夜叉水將', race: '獸類', element: 'water', hp: 325000, atk: 13600, def: 840, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, shield: { type: 'enhanced', label: '碧海強化盾', desc: '須消除強化符石 (+) 方可破防！' }, portrait: 'assets/cny_sea_yaksha_cg.jpg', desc: '護衛南海普陀聖境的龍宮巡海夜叉（35% 掉卡）！' },
            { id: 'cny3_w2b', cardId: 'card_cny_wind_spirit', name: '山海風伯・青面飛廉鬼靈', race: '妖精類', element: 'wood', hp: 308000, atk: 13100, def: 800, cdMax: 2, cd: 3, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_wind_spirit_cg.jpg', desc: '駕馭海風捲起霜浪的山海風伯（35% 掉卡）！' }
          ]
        },
        {
          waveNum: 3,
          title: '天師普陀（Wave 3/7）：陰司勾魂・黑白無常雙煞',
          subtitle: '單體 SSR 鬼神壓陣！6+ Combo 盾 ＋ 迷霧×4（25% 掉 SSR【黑白無常】）！',
          initialObstacles: [{ kind: 'obscure', count: 4 }],
          enemies: [
            { id: 'cny3_w3a', cardId: 'card_cny_heibai_wuchang', name: '陰司勾魂・黑白無常雙煞', race: '魔族', element: 'dark', hp: 565000, atk: 16200, def: 1060, cdMax: 2, cd: 2, isSoloGiant: true, dropChance: CNY_SSR_GUARD_DROP, shield: { type: 'combo', minCombo: 6, label: '6+ Combo 盾', desc: '單回合須達 6 Combo 以上方可破防！' }, portrait: 'assets/cny_heibai_wuchang_cg.jpg', desc: '一見生財・天下太平！擊破約 25% 機率掉落 SSR【黑白無常】！' }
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
          title: '天師普陀（Wave 5/7）：馬面羅剎 ＆ 山海風伯',
          subtitle: '冰凍×3 ＋ 風化×2，小心 2 回合風化爆裂！',
          initialObstacles: [{ kind: 'freeze', count: 3 }, { kind: 'weather', count: 2 }],
          enemies: [
            { id: 'cny3_w5a', cardId: 'card_cny_horse_face', name: '寒泉鎖魂・馬面羅剎鬼衛', race: '魔族', element: 'water', hp: 372000, atk: 15200, def: 920, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_horse_face_cg.jpg', desc: '以冥河寒氣冰封符石的馬面鬼衛（35% 掉卡）！' },
            { id: 'cny3_w5b', cardId: 'card_cny_wind_spirit', name: '山海風伯・青面飛廉鬼靈', race: '妖精類', element: 'wood', hp: 385000, atk: 15600, def: 960, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_wind_spirit_cg.jpg', desc: '釋放八卦風袋風化符石的山海風伯（35% 掉卡）！' }
          ]
        },
        {
          waveNum: 6,
          title: '天師普陀（Wave 6/7）：東海龍宮・巡海夜叉水將',
          subtitle: '單體水神兵！水屬性全消盾 ＋ 冰凍×3，淨空水珠破防！',
          initialObstacles: [{ kind: 'freeze', count: 3 }],
          enemies: [
            { id: 'cny3_w6a', cardId: 'card_cny_sea_yaksha', name: '普陀鎮海・巡海夜叉統領', race: '獸類', element: 'water', hp: 715000, atk: 17800, def: 1250, cdMax: 2, cd: 2, isSoloGiant: true, dropChance: CNY_SR_GUARD_DROP, shield: { type: 'clear_all_el', element: 'water', label: '水屬性全消盾', desc: '須於首消時將盤面所有水屬性珠完全消除（0 顆殘留）！' }, portrait: 'assets/cny_sea_yaksha_cg.jpg', desc: '守護普陀南海的龍宮水兵統領（35% 掉卡）！' }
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
      subtitle: '超絕高難 7 波全中式連戰！單體【媽祖】＆【關聖帝君】30% 掉卡，夜叉／兵馬俑／牛頭馬面激戰！',
      rewardCardId: 'card_cny_guanyu',
      rewardLabel: '🎲 媽祖／關公 30% ＋ 巡海夜叉／玄甲兵馬俑／牛頭馬面 ＋ 💎8 石',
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
          title: '媽祖青龍（Wave 1/7）：巡海夜叉 ＆ 馬面羅剎',
          subtitle: '東海寒潮雙衛！冰凍×4 ＋ 風化×2 猛烈開場！',
          initialObstacles: [{ kind: 'freeze', count: 4 }, { kind: 'weather', count: 2 }],
          enemies: [
            { id: 'cny4_w1a', cardId: 'card_cny_sea_yaksha', name: '東海龍宮・巡海夜叉水將', race: '獸類', element: 'water', hp: 392000, atk: 15800, def: 1100, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_sea_yaksha_cg.jpg', desc: '護衛湄洲東海的龍宮水兵（35% 掉卡）！' },
            { id: 'cny4_w1b', cardId: 'card_cny_horse_face', name: '寒泉鎖魂・馬面羅剎鬼衛', race: '魔族', element: 'water', hp: 378000, atk: 16200, def: 990, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_horse_face_cg.jpg', desc: '乘寒潮現身的幽冥馬面鬼神（35% 掉卡）！' }
          ]
        },
        {
          waveNum: 2,
          title: '媽祖青龍（Wave 2/7）：馬面羅剎 ＆ 巡海夜叉精銳',
          subtitle: '強化盾 ＋ 冰凍×3 ＋ 電擊×1！',
          initialObstacles: [{ kind: 'freeze', count: 3 }, { kind: 'shock', count: 1 }],
          enemies: [
            { id: 'cny4_w2a', cardId: 'card_cny_horse_face', name: '冥河霜鎖・馬面羅剎', race: '魔族', element: 'water', hp: 465000, atk: 17200, def: 1060, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_horse_face_cg.jpg', desc: '呼喚新春寒霜的馬面鬼衛（35% 掉卡）！' },
            { id: 'cny4_w2b', cardId: 'card_cny_sea_yaksha', name: '東海玄冰・巡海夜叉先鋒', race: '獸類', element: 'water', hp: 512000, atk: 17800, def: 1180, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, shield: { type: 'enhanced', label: '玄冰強化盾', desc: '須消除強化符石 (+) 方可破防！' }, portrait: 'assets/cny_sea_yaksha_cg.jpg', desc: '鎮守海門的龍宮巡海精銳（35% 掉卡）！' }
          ]
        },
        {
          waveNum: 3,
          title: '媽祖青龍（Wave 3/7）：東海龍宮・巡海夜叉巨將',
          subtitle: '單體強敵！6+ Combo 盾 ＋ 風化×3！',
          initialObstacles: [{ kind: 'weather', count: 3 }],
          enemies: [
            { id: 'cny4_w3a', cardId: 'card_cny_sea_yaksha', name: '滄海怒濤・巡海夜叉大將', race: '獸類', element: 'water', hp: 820000, atk: 19600, def: 1350, cdMax: 2, cd: 2, isSoloGiant: true, dropChance: CNY_SR_GUARD_DROP, shield: { type: 'combo', minCombo: 6, label: '6+ Combo 盾', desc: '單回合須達 6 Combo 以上方可破防！' }, portrait: 'assets/cny_sea_yaksha_cg.jpg', desc: '翻攪百丈巨浪的東海夜叉大將（35% 掉卡）！' }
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
          title: '媽祖青龍（Wave 5/7）：玄甲兵馬俑 ＆ 牛頭阿傍同生共死',
          subtitle: '⛓ 同生共死雙戰將 ＋ 燃燒×3！務必同回合雙殺！',
          initialObstacles: [{ kind: 'burn', count: 3 }],
          enemies: [
            { id: 'cny4_w5a', cardId: 'card_cny_terracotta_general', name: '玄甲兵馬俑・古玉機關神將', race: '機械族', element: 'wood', hp: 580000, atk: 20400, def: 1260, cdMax: 2, cd: 2, soulLinkGroup: 'cny4_guards', dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_terracotta_general_cg.jpg', desc: '⛓ 同生共死：須與牛頭阿傍同回合雙殺！（35% 掉卡）' },
            { id: 'cny4_w5b', cardId: 'card_cny_ox_head', name: '幽冥業火・牛頭阿傍鬼將', race: '魔族', element: 'fire', hp: 580000, atk: 20400, def: 1260, cdMax: 2, cd: 2, soulLinkGroup: 'cny4_guards', dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_ox_head_cg.jpg', desc: '⛓ 同生共死：須與兵馬俑同回合雙殺！（35% 掉卡）' }
          ]
        },
        {
          waveNum: 6,
          title: '媽祖青龍（Wave 6/7）：玄甲兵馬俑・古玉巨將',
          subtitle: '單體強敵！7+ Combo 盾 ＋ 鎖珠×4，突破後直面關聖帝君！',
          initialObstacles: [{ kind: 'lock', count: 4 }],
          enemies: [
            { id: 'cny4_w6a', cardId: 'card_cny_terracotta_general', name: '春秋古玉・玄甲兵馬大將軍', race: '機械族', element: 'wood', hp: 1020000, atk: 22800, def: 1620, cdMax: 2, cd: 2, isSoloGiant: true, dropChance: CNY_SR_GUARD_DROP, shield: { type: 'combo', minCombo: 7, label: '7+ Combo 盾', desc: '單回合達 7 Combo 以上方可破防！' }, portrait: 'assets/cny_terracotta_general_cg.jpg', desc: '武聖神殿前最後一道古玉玄甲鐵壁（35% 掉卡）！' }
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
      subtitle: '終極地獄 7 連戰！天庭神兵雷公壓陣 →【黑金趙公明】→【黑金玉皇大帝】→【雙血魔化年獸王】！',
      rewardCardId: 'card_cny_nian_boss',
      rewardLabel: '👑 雙黑金＆年獸王 30% ＋ 雷公／巨靈神／星宿龍衛 ＋ 💎12 石！',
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
          title: '元宵終戰（Wave 1/7）：牛頭阿傍 ＆ 南天火德天兵',
          subtitle: '地獄級開場！爆竹燃燒×4 ＋ 強化符石盾！',
          initialObstacles: [{ kind: 'burn', count: 4 }],
          enemies: [
            { id: 'cny5_w1a', cardId: 'card_cny_ox_head', name: '太歲業火・牛頭阿傍鬼將', race: '魔族', element: 'fire', hp: 540000, atk: 19800, def: 1280, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, shield: { type: 'enhanced', label: '紅蓮強化盾', desc: '須消除強化符石 (+) 方可破防！' }, portrait: 'assets/cny_ox_head_cg.jpg', desc: '渾身燃燒太歲業火的牛頭鬼將（35% 掉卡）！' },
            { id: 'cny5_w1b', cardId: 'card_cny_sky_halberd', name: '南天火德天兵・赤甲槍衛', race: '神族', element: 'fire', hp: 515000, atk: 19200, def: 1200, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_sky_halberd_cg.jpg', desc: '持方天畫戟死守天庭的赤甲槍衛（35% 掉卡）！' }
          ]
        },
        {
          waveNum: 2,
          title: '元宵終戰（Wave 2/7）：南天火德天兵 ＆ 九天雷公',
          subtitle: '火屬性全消盾 ＋ 燃燒×3！擊破九天雷公 25% 掉 SSR 卡！',
          initialObstacles: [{ kind: 'burn', count: 3 }],
          enemies: [
            { id: 'cny5_w2a', cardId: 'card_cny_sky_halberd', name: '南天火德・赤甲大槍將', race: '神族', element: 'fire', hp: 680000, atk: 21400, def: 1450, cdMax: 2, cd: 2, dropChance: CNY_SR_GUARD_DROP, shield: { type: 'clear_all_el', element: 'fire', label: '火屬性全消盾', desc: '須於首消時將盤面所有火屬性珠完全消除（0 顆殘留）！' }, portrait: 'assets/cny_sky_halberd_cg.jpg', desc: '以祥焰畫戟封鎖天門的火德槍將（35% 掉卡）！' },
            { id: 'cny5_w2b', cardId: 'card_cny_thunder_god', name: '九天雷公・雷鼓天罰鬼神', race: '神族', element: 'light', hp: 650000, atk: 20800, def: 1380, cdMax: 2, cd: 3, dropChance: CNY_SSR_GUARD_DROP, portrait: 'assets/cny_thunder_god_cg.jpg', desc: '敲響六面天罰雷鼓的九天雷公（25% 掉落 SSR）！' }
          ]
        },
        {
          waveNum: 3,
          title: '元宵終戰（Wave 3/7）：巨靈神將 ＆ 九天雷公同生共死',
          subtitle: '⛓ 天庭護法同生共死 ＋ 電擊×2 ＋ 鎖珠×3！務必同回合雙殺！',
          initialObstacles: [{ kind: 'shock', count: 2 }, { kind: 'lock', count: 3 }],
          enemies: [
            { id: 'cny5_w3a', cardId: 'card_cny_juling_general', name: '天罡巨靈神將・宣花雙斧將', race: '神族', element: 'light', hp: 740000, atk: 22800, def: 1580, cdMax: 2, cd: 2, soulLinkGroup: 'cny5_twins', dropChance: CNY_SR_GUARD_DROP, portrait: 'assets/cny_juling_general_cg.jpg', desc: '⛓ 同生共死：須與九天雷公同回合雙殺！（35% 掉卡）' },
            { id: 'cny5_w3b', cardId: 'card_cny_thunder_god', name: '九天雷公・雷鼓天罰鬼神', race: '神族', element: 'light', hp: 740000, atk: 22800, def: 1580, cdMax: 2, cd: 2, soulLinkGroup: 'cny5_twins', dropChance: CNY_SSR_GUARD_DROP, portrait: 'assets/cny_thunder_god_cg.jpg', desc: '⛓ 同生共死：須與巨靈神將同回合雙殺！（25% 掉落 SSR）' }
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
          title: '元宵終戰（Wave 5/7）：凌霄星宿龍衛・二十八宿統領',
          subtitle: '單體龍神兵！黑白棋盾（7+C）＋ 迷霧×4，突破星宿大陣！',
          initialObstacles: [{ kind: 'obscure', count: 4 }],
          enemies: [
            { id: 'cny5_w5a', cardId: 'card_cny_star_dragon_guard', name: '凌霄星宿龍衛・玄墨天龍兵', race: '龍類', element: 'dark', hp: 1380000, atk: 26200, def: 1950, cdMax: 2, cd: 2, isSoloGiant: true, dropChance: CNY_SR_GUARD_DROP, shield: { type: 'monochrome', minCombo: 7, label: '黑白棋盾（7+C）', desc: '盤面全珠轉為黑白灰階，僅靠形狀辨識並達 7+ Combo 方可破防！' }, portrait: 'assets/cny_star_dragon_guard_cg.jpg', desc: '鎮守凌霄寶殿玉階前的玄墨天龍神兵統領（35% 掉卡）！' }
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
      // Only on Wave 2, 3, or 5 (indices 1, 2, 4), and NEVER override a solo Main Deity wave or existing Golden Ram wave!
      if (waveIdx !== 1 && waveIdx !== 2 && waveIdx !== 4) return { injected: false, enemies: baseEnemies };
      if (baseEnemies.some((e) => e && (e.isGoldenRam || e.cardId === 'card_cny_golden_ram' || (NS.CNY_MAIN_DEITY_IDS && NS.CNY_MAIN_DEITY_IDS.has(e.cardId))))) {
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
        case 'cny_sky_halberd_sk': {
          let burned = 0;
          await b.transformOrbs((orb, r) => (orb && orb.burning) || r === 0, (orb) => {
            if (orb.burning) burned++;
            orb.type = 'fire';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          game.buffs.fireBoost = Math.max(game.buffs.fireBoost || 1, 1.8);
          game.log(`🔥 【南天畫戟・赤焰清道】淨化 ${burned} 顆燃燒珠與頂排轉火強化，本回合火屬攻擊 1.8x！`, 'gold');
          return true;
        }
        case 'cny_sea_yaksha_sk': {
          await b.transformOrbs((orb, _, c) => (orb && orb.frozen > 0) || c === 0 || c === 5, (orb, _, c) => {
            if (c === 0 || c === 5) { orb.type = 'water'; orb.enhanced = true; }
            b.clearOrbObstacles(orb);
          });
          await game._dealSkillDirectDamage('water', Math.round((hero.atk || 2290) * 35), false);
          game.log('🌊 【分水鋼叉・怒濤開浪】解除全盤冰凍、左右直行轉水強化並轟出 35x 全體水屬直傷！', 'gold');
          return true;
        }
        case 'cny_terracotta_general_sk': {
          await b.transformOrbs((orb) => orb && orb.weathered > 0, (orb) => { b.clearOrbObstacles(orb); });
          game.buffs.damageReduction = Math.max(game.buffs.damageReduction || 0, 0.60);
          game.partyStatuses = game.partyStatuses || {};
          game.partyStatuses.shield_wall = { turns: 2, value: 0.60 };
          game.enemies.forEach((e) => {
            if (e && e.alive) {
              e.debuffs = e.debuffs || {};
              e.debuffs.armor_break = { turns: 2, value: 0.50 };
            }
          });
          let rem = 6;
          await b.transformOrbs((orb) => {
            if (rem > 0 && orb && orb.type !== 'wood') { rem--; return true; }
            return false;
          }, (orb) => { orb.type = 'wood'; orb.enhanced = true; b.clearOrbObstacles(orb); });
          game._renderEnemies();
          game.log('🛡 【八陣古玉・不動如山】解除風化、展開 60% 減傷（2T）、敵全體破甲 -50%（2T）並轉 6 顆木強化！', 'gold');
          return true;
        }
        case 'cny_juling_general_sk': {
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'enhanced'];
          await b.transformOrbs((orb) => orb && orb.type === 'heart', (orb) => {
            orb.type = 'light';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          await game._dealSkillDirectDamage('light', Math.round((hero.atk || 2560) * 60), false);
          game.log('🪓 【宣花雙斧・力劈華山】無視強化符石盾、心轉光強化並降下 60x 光屬重斬！', 'gold');
          return true;
        }
        case 'cny_star_dragon_guard_sk': {
          await b.transformOrbs((orb, r) => (orb && (orb.locked || orb.obscured)) || r === 2, (orb, r) => {
            if (r === 2) { orb.type = 'dark'; orb.enhanced = true; }
            b.clearOrbObstacles(orb);
          });
          game.resonanceCharge = Math.min(100, (game.resonanceCharge || 0) + 30);
          if (typeof game._updateResonanceUi === 'function') game._updateResonanceUi();
          game.log('🐉 【二十八宿・星槍解封】解除鎖珠與迷霧、中排轉暗強化並充能星穹龍刻 +30%！', 'gold');
          return true;
        }
        case 'cny_heibai_wuchang_sk': {
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'monochrome'];
          game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.2);
          game.enemies.forEach((e) => {
            if (e && e.alive) e.cd = Math.min(9, (e.cd || 1) + 2);
          });
          await b.transformOrbs((_, __, c) => c === 0 || c === 1 || c === 4 || c === 5, (orb, _, c) => {
            orb.type = (c <= 1) ? 'dark' : 'light';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          game._renderEnemies();
          game.log('☯ 【一見生財・陰陽勾魂】無視黑白棋盾、全體敵人 CD +2、雙排暗光強化＋全隊 2.2x 爆發！', 'gold');
          return true;
        }
        case 'cny_ox_head_sk': {
          game.buffs.ignoreDef = true;
          game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.0);
          game.buffs.fireBoost = Math.max(game.buffs.fireBoost || 1, 1.2);
          await b.transformOrbs((orb) => orb && orb.type === 'wood', (orb) => {
            orb.type = 'fire';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          await game._dealSkillDirectDamage('fire', Math.round((hero.atk || 2620) * 45), true);
          game.log('🔥 【阿傍業火・鐵叉狂衝】45x 破防業火直傷、木轉火強化、全隊 2.0x（火屬 2.4x）爆發！', 'gold');
          return true;
        }
        case 'cny_horse_face_sk': {
          await b.transformOrbs((orb) => orb && orb.locked, (orb) => { b.clearOrbObstacles(orb); });
          game.enemies.forEach((e) => {
            if (e && e.alive) {
              e.debuffs = e.debuffs || {};
              e.debuffs.weaken = { turns: 2, value: 0.35 };
            }
          });
          let rem = 7;
          await b.transformOrbs((orb) => {
            if (rem > 0 && orb && orb.type !== 'water' && orb.type !== 'heart') { rem--; return true; }
            return false;
          }, (orb) => {
            orb.type = (rem % 2 === 0) ? 'water' : 'heart';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          game._renderEnemies();
          game.log('❄ 【冥河寒鎖・羅剎鎮壓】解除全盤鎖珠、敵全體虛弱 -35%（2T）並轉 7 顆水心強化！', 'gold');
          return true;
        }
        case 'cny_wind_spirit_sk': {
          await b.transformOrbs((orb) => orb && (orb.weathered > 0 || orb.miasma), (orb) => {
            orb.type = 'wood';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          game.buffs.timeBonus = (game.buffs.timeBonus || 0) + 3.0;
          game.buffs.bonusCombo = (game.buffs.bonusCombo || 0) + 2;
          if (typeof game._syncMoveTimeUi === 'function') game._syncMoveTimeUi();
          game.log('🌪 【八卦風袋・清風掃障】淨化風化與瘴氣轉木強化、本回合轉珠 +3 秒且基礎 +2 Combo！', 'gold');
          return true;
        }
        case 'cny_thunder_god_sk': {
          await b.transformOrbs((orb) => orb && orb.shocked, (orb) => { b.clearOrbObstacles(orb); });
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'combo'];
          game.enemies.forEach((e) => {
            if (e && e.alive) {
              e.debuffs = e.debuffs || {};
              e.debuffs.shock_vuln = { turns: 2, value: 0.40 };
            }
          });
          await game._dealSkillDirectDamage('light', Math.round((hero.atk || 3080) * 65), false);
          game._renderEnemies();
          game.log('⚡ 【連鼓天罰・九霄雷殛】解除電擊珠、無視 Combo 盾、65x 天雷直傷並賦予敵方感電易傷 +40%（2T）！', 'gold');
          return true;
        }
        default:
          return false;
      }
    }
  };
})(window.AetherSpire);
