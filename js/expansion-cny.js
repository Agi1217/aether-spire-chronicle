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
      portrait: 'assets/cny_jade_emperor_cg.jpg?v=20270101_260',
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
      skillIcon: '👑',
      skillName: '玉旨敕令・天官賜福',
      skillTag: '淨化全障・無視強化/連擊/黑白・五屬強化陣・全補',
      skillDesc: '淨化全盤異常障礙，本回合無視強化盾／Combo 盾／黑白棋盾，固版生成五屬＋心全強化吉祥陣，全隊 2.5x 攻並回滿 100% HP！',
      extraSkills: [
        {
          id: 'cny_jade_judgment',
          icon: '🐉',
          name: '昊天龍威・十方裁決',
          tag: '無視5大護盾與防禦・100x直傷・延遲CD+3・易傷+50%',
          desc: '召喚雙五爪金龍天罰降世！本回合無視強化盾／Combo 盾／黑白棋盾／拼圖盾／屬性全消盾與防禦力，對全體敵人轟出 100x 光屬破防直傷，延遲全體敵人 CD +3 並附加破甲易傷（+50%，2T），全隊爆發 2.8x！'
        },
        {
          id: 'cny_jade_eternity',
          icon: '☯',
          name: '紫微歸元・萬象長生',
          tag: '10秒自由排珠・隊友CD-2・龍刻+50%・80%減傷+雙追打',
          desc: '開啟凌霄紫微禪境！進入 10 秒自由排珠（可多次放手重抓），回滿 100% HP 並展開 2T 80% 減傷金光結界，其他隊友 CD -2、星穹龍刻充能 +50%，賦予全隊 2T 基礎 +3 Combo 與雙倍追打！'
        }
      ],
      origin: '天界九霄・黑金凌霄寶殿',
      bio: '統御三界十方、正月初九「天公生」萬民共拜的至高天帝，執掌「天官賜福・昊天裁決・萬象長生」三大至尊絕學，堪稱萬神之首。',
      story: '歲末星穹裂縫驚動天庭，玉皇大帝親率眾神降臨聖塔：一頒玉旨淨化五屬吉祥陣、二喚雙龍貫破五大神盾延遲天敵、三開紫微禪境護持眾神生機無窮。'
    },
    {
      id: 'card_cny_wealth_god',
      artKey: 'cny_wealth_god',
      portrait: 'assets/cny_wealth_god_cg.jpg?v=20270101_260',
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
      skillIcon: '💰',
      skillName: '黃金萬兩・金鞭破陣',
      skillTag: '無視全消盾與防禦・55x全體直傷・加3C・雙排火光強化',
      skillDesc: '轟出 55x 火屬無視防禦全體直傷，本回合無視屬性全消盾與防禦力，左右排轉火強化、中排轉光強化，全隊 2T 基礎 +3 Combo 與雙倍追打！',
      extraSkills: [
        {
          id: 'cny_wealth_basin',
          icon: '🪙',
          name: '招財進寶・聚寶天降',
          tag: '淨化全障・無視強化/連擊/黑白盾・五屬強化陣・回滿',
          desc: '淨化全盤異常障礙，本回合無視強化盾／Combo 盾／黑白棋盾，固版排列五屬＋心全強化聚寶吉祥陣，回復 100% HP 並賦予全隊 2.6x 爆發與轉珠 +4 秒！'
        },
        {
          id: 'cny_wealth_tiger',
          icon: '🐯',
          name: '黑虎咆哮・五路封神',
          tag: '無視拼圖/防禦・88x直傷・隊友CD-2・龍刻+45%・減傷70%',
          desc: '召喚黑金猛虎踏焰咆哮！本回合無視拼圖盾與防禦力，轟出 88x 火屬破防全體直傷並附加敵全體易傷/破甲（+40%，2T），其他隊友 CD -2、星穹龍刻充能 +45% 並展開 2T 70% 減傷護盾！'
        }
      ],
      origin: '玄壇財庫・黑金五路金殿',
      bio: '手執九節打神金鞭、座騎烈焰黑虎的五路武財神之首，坐擁「金鞭破陣・聚寶天降・黑虎封神」三大黑金絕學，攻守兼備、招財無雙。',
      story: '趙公明豪邁大笑踏火而來：一鞭轟碎屬性全消壁壘、二祭聚寶盆淨化萬障回滿生機、三喚黑虎咆哮破盡拼圖並催動全隊神威！'
    },
    {
      id: 'card_cny_mazu',
      artKey: 'cny_mazu',
      portrait: 'assets/cny_mazu_cg.jpg?v=20270101_260',
      name: '護海聖母・天上聖母・媽祖',
      shortName: '媽祖',
      element: 'water',
      race: '神族',
      rarity: '黑金',
      tier: 'blackgold',
      weight: 2.2,
      hp: 6580, atk: 2960, rcv: 960, cdMax: 5, startCd: 1,
      atkStyle: 'aqua_surge',
      quote: '「黑金聖燈照四海，狂瀾盡伏——願慈航之光護佑萬民平安歸港！」',
      leaderSkillName: '慈航定海・四海聖浪',
      leaderSkillDesc: '全隊攻擊 5.6x、生命 2.2x、回復 2.5x；水屬／神族額外 1.4x；轉珠 +2 秒並常駐減傷！',
      leaderRule: { teamAtk: 5.6, teamHp: 2.2, elBoost: 'water', elMult: 1.4, rcvBoost: 2.5, moveTimeBonus: 2 },
      skillId: 'cny_mazu_aegis',
      skillName: '千里定海・慈航護佑',
      skillTag: '解冰凍風化燃燒・回80%・減傷75%(2T)・無視水全消',
      skillDesc: '立即解除全盤冰凍／風化／燃燒珠，回復 80% HP 並展開 2T 75% 減傷護盾，本回合無視水屬全消盾，暗木轉水強化與心強化！',
      extraSkills: [
        {
          id: 'cny_mazu_lantern',
          icon: '🏮',
          name: '紅燈破浪・四海歸瀾',
          tag: '無視拼圖/強化盾・55x水直傷・水心強化陣・全隊2.6x',
          desc: '本回合無視拼圖盾與強化盾，轟出 55x 水屬無視防禦全體直傷，將盤面轉為水強化＋心強化交錯高連擊陣，全隊爆發 2.6x 並展開 2T 基礎 +2 Combo！'
        }
      ],
      origin: '東海湄洲・黑金聖母天壇',
      bio: '晉升黑金聖格的護海聖母，掌懸紅蓮引航寶燈、腳踏萬里碧波，既是守望蒼生的慈航巨盾，亦具號令四海怒濤的破盾威能。',
      story: '當狂潮與冰封籠罩十層寶塔，媽祖娘娘燃起照徹三界的黑金蓮燈，一手築起不滅定海護盾、一手掀起粉碎拼圖結界的驚天歸瀾，誓護同舟旅人平安凱旋。'
    },
    {
      id: 'card_cny_guanyu',
      artKey: 'cny_guanyu',
      portrait: 'assets/cny_guanyu_cg.jpg?v=20270101_260',
      name: '忠義武聖・關聖帝君',
      shortName: '關聖帝君',
      element: 'wood',
      race: '神族',
      rarity: '黑金',
      tier: 'blackgold',
      weight: 2.2,
      hp: 6640, atk: 3520, rcv: 540, cdMax: 6, startCd: 1,
      atkStyle: 'blade_cross',
      quote: '「忠義貫日月，青龍裂乾坤——阻我前路者，皆斬於偃月刀下！」',
      leaderSkillName: '過關斬將・青龍霸威',
      leaderSkillDesc: '全隊攻擊 5.8x、生命 2.15x；木屬／神族額外 1.45x；首消 ≥5 Combo 再 1.45x！',
      leaderRule: { teamAtk: 5.8, teamHp: 2.15, elBoost: 'wood', elMult: 1.45, comboMin: 5, comboAtk: 1.45 },
      skillId: 'cny_guanyu_cleave',
      skillName: '青龍偃月・單刀斬盾',
      skillTag: '無視拼圖盾與防禦・75x重斬・破甲2T・全隊2.4x',
      skillDesc: '本回合無視拼圖盾與防禦力，對敵降下 75x 木屬青龍重斬並附加破甲（2T），全隊爆發 2.4x 並將中間橫排轉為木強化！',
      extraSkills: [
        {
          id: 'cny_guanyu_dragon',
          icon: '🐉',
          name: '義薄雲天・五關斬將',
          tag: '無視強化/連擊/全消・90x霸斬・雙倍追打2T・2.8x',
          desc: '本回合無視強化盾／Combo 盾／屬性全消盾，對全體敵人轟出 90x 木屬青龍霸斬，全隊爆發 2.8x 並獲得 2T 雙倍追打，星穹龍刻充能立即 +35%！'
        }
      ],
      origin: '武聖神殿・黑金春秋義堂',
      bio: '晉升黑金武聖之位的忠義戰神，身纏翠綠真龍、手握青龍偃月刀，以睥睨三界的單體極限爆發與破盾刀威問鼎新春巔峰。',
      story: '歷經十塔戰鼓洗禮，關聖帝君將浩然正氣凝為黑金龍刃——一招斬破拼圖絕界、二招橫掃五關多重神盾，見證不背初心、義薄雲天的無上武魂。'
    },
    {
      id: 'card_cny_zhongkui',
      artKey: 'cny_zhongkui',
      portrait: 'assets/cny_zhongkui_cg.jpg?v=20270101_260',
      name: '伏魔天師・鍾馗',
      shortName: '鍾馗',
      element: 'dark',
      race: '神族',
      rarity: '黑金',
      tier: 'blackgold',
      weight: 2.2,
      hp: 6480, atk: 3360, rcv: 580, cdMax: 6, startCd: 1,
      atkStyle: 'void_slash',
      quote: '「七星出鞘，萬鬼伏誅——吾以黑金天師法印，掃盡天下不義邪祟！」',
      leaderSkillName: '鐵面判官・伏魔聖威',
      leaderSkillDesc: '全隊攻擊 5.7x、生命 2.15x；暗屬／神族額外 1.45x；基礎轉珠 +3 秒！',
      leaderRule: { teamAtk: 5.7, teamHp: 2.15, elBoost: 'dark', elMult: 1.45, moveTimeBonus: 3 },
      skillId: 'cny_zhongkui_exorcise',
      skillName: '判官筆落・百鬼退散',
      skillTag: '解黑白/鎖珠/迷霧・全體50x直傷・延遲CD+2',
      skillDesc: '解除全盤鎖定／迷霧／黑白棋盾效果，對全體敵人造成 50x 暗屬無視防禦直傷並延遲全體敵人行動 CD +2，暗珠全轉強化！',
      extraSkills: [
        {
          id: 'cny_zhongkui_seal',
          icon: '⚔',
          name: '七星斬妖・陰陽定鼎',
          tag: '無視4大護盾・80x直傷・易傷+45%(2T)・暗光強化',
          desc: '本回合無視強化盾／黑白棋盾／拼圖盾與防禦力，降下 80x 暗屬破邪直傷並附加敵全體易傷（+45%，2T），上下排轉暗強化、左右行轉光強化，全隊 2.6x 爆發！'
        }
      ],
      origin: '終南伏魔壇・黑金天師殿',
      bio: '晉升黑金聖格的驅魔天師，左手判官朱筆定生死、右手七星寶劍斬妖氛，兼具極致控場淨化與全護盾貫穿裁決力。',
      story: '黑金印光映照終南夜月，鍾馗於陰陽交界立下鐵面法度：一筆退散百鬼鎖霧、一劍破盡四大神盾，誓守世間正氣長存。'
    },
    {
      id: 'card_cny_guanyin',
      artKey: 'cny_guanyin',
      portrait: 'assets/cny_guanyin_cg.jpg?v=20270101_260',
      name: '慈航甘露・觀世音菩薩',
      shortName: '觀世音菩薩',
      element: 'water',
      race: '神族',
      rarity: '黑金',
      tier: 'blackgold',
      weight: 2.2,
      hp: 6520, atk: 3020, rcv: 990, cdMax: 6, startCd: 1,
      atkStyle: 'holy_nova',
      quote: '「千手金蓮照苦海，楊柳甘露定乾坤——願眾生安泰，歲歲光明。」',
      leaderSkillName: '大悲甘露・無量金蓮界',
      leaderSkillDesc: '全隊攻擊 5.5x、生命 2.25x、回復 2.8x；轉珠時間 +4 秒並大幅強化心水！',
      leaderRule: { teamAtk: 5.5, teamHp: 2.25, rcvBoost: 2.8, moveTimeBonus: 4 },
      skillId: 'cny_guanyin_zen',
      skillName: '玉淨楊柳・時空禪定',
      skillTag: '10秒自由排珠・回滿100%・全隊加2C(2T)',
      skillDesc: '進入 10 秒自由排珠（可多次放手重抓），立即回復 100% 生命並賦予全隊 2T「基礎 Combo +2」與水心強化轉換！',
      extraSkills: [
        {
          id: 'cny_guanyin_lotus',
          icon: '🪷',
          name: '千手大悲・無量星蓮',
          tag: '淨化全障・無視連擊/黑白/強化・減傷80%・隊友CD-2',
          desc: '淨化全盤異常障礙，本回合無視 Combo 盾／黑白棋盾／強化盾，回滿 100% 生命並展開 2T 80% 減傷金蓮結界，其他隊友 CD -2 且全隊爆發 2.4x！'
        }
      ],
      origin: '南海普陀・黑金紫竹金蓮境',
      bio: '晉升黑金法相的大慈大悲菩薩，執白玉淨瓶、沐萬丈金蓮佛光，同時掌握十秒禪定時空排珠與全能淨化鐵壁金蓮守護。',
      story: '當劫火與狂風遮蔽天地，觀世音菩薩顯化黑金蓮台：靜時能令時光凝止排出天衣無縫連擊，動時灑下無量甘露化解萬般凶厄、令隊友重整旗鼓。'
    },
    {
      id: 'card_cny_wenchang',
      artKey: 'cny_wenchang',
      portrait: 'assets/cny_wenchang_cg.jpg?v=20270101_260',
      name: '文運昌隆・文昌帝君',
      shortName: '文昌帝君',
      element: 'light',
      race: '神族',
      rarity: '黑金',
      tier: 'blackgold',
      weight: 2.2,
      hp: 6280, atk: 3180, rcv: 720, cdMax: 5, startCd: 1,
      atkStyle: 'star_rain',
      quote: '「北斗懸天，星筆定局——以黑金文曲神輝，助君一舉折桂、萬事通達！」',
      leaderSkillName: '文曲星曜・金榜聖陣',
      leaderSkillDesc: '全隊攻擊 5.6x、生命 2.1x；光屬／神族額外 1.4x；轉珠時間 +3 秒！',
      leaderRule: { teamAtk: 5.6, teamHp: 2.1, elBoost: 'light', elMult: 1.4, moveTimeBonus: 3 },
      skillId: 'cny_wenchang_ink',
      skillName: '魁星點斗・金榜題名',
      skillTag: '隊友全體CD-2・加4秒・底排光強化・光1.9x',
      skillDesc: '全隊其他成員主動技 CD 立即 -2，本回合轉珠 +4 秒、底排轉光強化符石，全隊光屬攻擊 1.9x！',
      extraSkills: [
        {
          id: 'cny_wenchang_constellation',
          icon: '📜',
          name: '天書落墨・北斗星陣',
          tag: '無視拼圖/黑白/強化・五屬強化星陣・+3C・2.6x',
          desc: '本回合無視拼圖盾／黑白棋盾／強化盾，固版排列五屬＋心全強化北斗星陣，本回合基礎 +3 Combo、轉珠 +5 秒並賦予全隊 2.6x 爆發！'
        }
      ],
      origin: '梓潼文昌宮・黑金文曲閣',
      bio: '晉升黑金神格的文運宗主，執星辰朱筆揮毫破陣，集「全隊急催冷卻」與「五屬北斗星陣破盾」於一身的頂級戰術核心。',
      story: '黑金星斗化作天書垂落雲海，文昌帝君一筆點亮全隊靈思急轉、再筆揮灑出無懈可擊的北斗五屬陣，令任何複雜護盾皆迎刃而解。'
    },
    {
      id: 'card_cny_tudigong',
      artKey: 'cny_tudigong',
      portrait: 'assets/cny_tudigong_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_zaojun_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_doorgods_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_nian_boss_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_golden_ram_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_sky_halberd_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_sea_yaksha_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_terracotta_general_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_juling_general_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_star_dragon_guard_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_heibai_wuchang_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_ox_head_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_horse_face_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_wind_spirit_cg.jpg?v=20270101_260',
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
      portrait: 'assets/cny_thunder_god_cg.jpg?v=20270101_260',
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

    const skObj = { id: sp.skillId, icon: sp.skillIcon || '✦', name: sp.skillName, tag: sp.skillTag, desc: sp.skillDesc };
    const allSkills = [skObj, ...(Array.isArray(sp.extraSkills) ? sp.extraSkills : [])];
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
      skills: allSkills,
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
  // 10-STAGE × 10-WAVE ENDGAME HIGH-DIFFICULTY FESTIVE DUNGEON CHAIN (100 WAVES):
  // 《歲除迎神錄・新春十神終局十連高難討伐戰》
  // - 10 Grand Stages (special_cny_1 .. special_cny_10) × 10 Waves = 100 Waves
  // - Waves 1..8 : 10 Chinese Celestial Soldiers & Underworld Ghost-Gods (25%-35% drop)
  //                plus Fixed Golden Ram (Stage 3 W2 & Stage 7 W2) & 40% random intruder (W2/W4/W6)
  // - Wave 9     : Solo Signature Mini-Boss (Stage 10 W9 = Dual-HP 4-Winged Nian Beast King, 30% drop!)
  // - Wave 10    : Solo Dual-HP Chinese Deity Final Boss (all 10 Deities, 30% drop, cny_boss.mp3!)
  // =========================================================================
  const CNY_DEITY_DROP = 0.30;
  const CNY_SR_GUARD_DROP = 0.35;
  const CNY_SSR_GUARD_DROP = 0.25;
  const P2X2 = (NS.PUZZLE_PATTERNS && NS.PUZZLE_PATTERNS.square2x2) || { name: '2×2 聖方', cells: [[1, 2], [1, 3], [2, 2], [2, 3]] };
  const PTSEAL = (NS.PUZZLE_PATTERNS && NS.PUZZLE_PATTERNS.t_seal) || { name: 'T型神印', cells: [[1, 1], [1, 2], [1, 3], [2, 2]] };
  const PLRUNE = (NS.PUZZLE_PATTERNS && NS.PUZZLE_PATTERNS.l_rune) || { name: 'L型聖紋', cells: [[1, 2], [2, 2], [3, 2], [3, 3]] };

  const GUARD_META = {
    sky_halberd:        { cardId: 'card_cny_sky_halberd',        name: '南天火德天兵・赤甲槍衛', race: '神族',   element: 'fire',  portrait: 'assets/cny_sky_halberd_cg.jpg?v=20270101_260',        dropChance: CNY_SR_GUARD_DROP,  tag: '35%掉卡' },
    sea_yaksha:         { cardId: 'card_cny_sea_yaksha',         name: '東海龍宮・巡海夜叉水將', race: '獸類',   element: 'water', portrait: 'assets/cny_sea_yaksha_cg.jpg?v=20270101_260',         dropChance: CNY_SR_GUARD_DROP,  tag: '35%掉卡' },
    terracotta_general: { cardId: 'card_cny_terracotta_general', name: '玄甲兵馬俑・古玉機關神將', race: '機械族', element: 'wood',  portrait: 'assets/cny_terracotta_general_cg.jpg?v=20270101_260', dropChance: CNY_SR_GUARD_DROP,  tag: '35%掉卡' },
    juling_general:     { cardId: 'card_cny_juling_general',     name: '天罡巨靈神將・宣花雙斧將', race: '神族',   element: 'light', portrait: 'assets/cny_juling_general_cg.jpg?v=20270101_260',     dropChance: CNY_SR_GUARD_DROP,  tag: '35%掉卡' },
    star_dragon_guard:  { cardId: 'card_cny_star_dragon_guard',  name: '凌霄星宿龍衛・玄墨天龍兵', race: '龍類',   element: 'dark',  portrait: 'assets/cny_star_dragon_guard_cg.jpg?v=20270101_260',  dropChance: CNY_SR_GUARD_DROP,  tag: '35%掉卡' },
    heibai_wuchang:     { cardId: 'card_cny_heibai_wuchang',     name: '陰司勾魂・黑白無常雙煞',   race: '魔族',   element: 'dark',  portrait: 'assets/cny_heibai_wuchang_cg.jpg?v=20270101_260',     dropChance: CNY_SSR_GUARD_DROP, tag: 'SSR 25%掉卡' },
    ox_head:            { cardId: 'card_cny_ox_head',            name: '幽冥業火・牛頭阿傍鬼將',   race: '魔族',   element: 'fire',  portrait: 'assets/cny_ox_head_cg.jpg?v=20270101_260',            dropChance: CNY_SR_GUARD_DROP,  tag: '35%掉卡' },
    horse_face:         { cardId: 'card_cny_horse_face',         name: '寒泉鎖魂・馬面羅剎鬼衛',   race: '魔族',   element: 'water', portrait: 'assets/cny_horse_face_cg.jpg?v=20270101_260',         dropChance: CNY_SR_GUARD_DROP,  tag: '35%掉卡' },
    wind_spirit:        { cardId: 'card_cny_wind_spirit',        name: '山海風伯・青面飛廉鬼靈',   race: '妖精類', element: 'wood',  portrait: 'assets/cny_wind_spirit_cg.jpg?v=20270101_260',        dropChance: CNY_SR_GUARD_DROP,  tag: '35%掉卡' },
    thunder_god:        { cardId: 'card_cny_thunder_god',        name: '九天雷公・雷鼓天罰鬼神',   race: '神族',   element: 'light', portrait: 'assets/cny_thunder_god_cg.jpg?v=20270101_260',        dropChance: CNY_SSR_GUARD_DROP, tag: 'SSR 25%掉卡' }
  };

  function makeGuard(key, id, opts = {}) {
    const m = GUARD_META[key];
    return {
      id,
      cardId: m.cardId,
      name: opts.name || m.name,
      race: m.race,
      element: m.element,
      hp: Math.round(opts.hp),
      atk: Math.round(opts.atk),
      def: Math.round(opts.def || 4500),
      cdMax: opts.cdMax || 2,
      cd: opts.cd || opts.cdMax || 2,
      dropChance: m.dropChance,
      portrait: m.portrait,
      ...(opts.isSoloGiant ? { isSoloGiant: true } : {}),
      ...(opts.isMiniBoss ? { isMiniBoss: true } : {}),
      ...(opts.soulLinkGroup ? { soulLinkGroup: opts.soulLinkGroup } : {}),
      ...(opts.shield ? { shield: opts.shield } : {}),
      ...(opts.attackSkill ? { attackSkill: opts.attackSkill } : {}),
      ...(opts.canCharge ? { canCharge: true, chargeEvery: opts.chargeEvery || 3, breakCombo: opts.breakCombo || 7 } : {}),
      ...(opts.doubleStrike ? { doubleStrike: true } : {}),
      desc: opts.desc || `${opts.name || m.name}（擊破約 ${m.tag}）！`
    };
  }

  function makeClearElShield(el) {
    const names = { fire: '火', water: '水', wood: '木', light: '光', dark: '暗' };
    const n = names[el] || '火';
    return { type: 'clear_all_el', element: el, label: `${n}屬性全消盾`, desc: `須於首消時將盤面所有${n}屬性珠完全消除（0 顆殘留）方可破防！` };
  }

  function makeComboShield(c, label) {
    return { type: 'combo', minCombo: c, label: label || `${c}+ Combo 盾`, desc: `單回合須達 ${c} Combo 以上方可破防！` };
  }

  function makeMonoShield(c, label) {
    return { type: 'monochrome', minCombo: c, label: label || `黑白棋盾（${c}+C）`, desc: `盤面全珠轉為黑白灰階，僅能靠形狀辨識並達 ${c}+ Combo 方可破防！` };
  }

  function makePuzzleShield(pattern, label) {
    return { type: 'puzzle', puzzle: pattern, label: label || `拼圖盾（${pattern.name}）`, desc: `須以同色符石精準填滿盤面金色「${pattern.name}」框格或開破盾技方可破防！` };
  }

  function makeFixedRamWave(order, themeName) {
    return {
      waveNum: 2,
      title: `${themeName}（Wave 2/10）：🐑 祥瑞金福羊 ＆ 💰 金元寶史萊姆！`,
      subtitle: '固定必遇大肥羊！3 回合內以高連擊擊破【金福羊】100% 必掉（最高 +72,000 EXP / +900 技EXP）！',
      enemies: [
        { id: `cny${order}_w2_ram`, cardId: 'card_cny_golden_ram', name: '🐑 祥瑞招福・金福羊', race: '強化素材', element: 'light', hp: 20, atk: 888, def: 999999, cdMax: 2, cd: 2, isBonusSlime: true, isGoldenRam: true, fleeTurns: 3, dropChance: 1.0, portrait: 'assets/cny_golden_ram_cg.jpg?v=20270101_260', desc: '頂級練等合成神獸！3 回合內擊破 100% 必掉【金福羊】（全屬 +54,000／新春神魔 +72,000 EXP）！' },
        { id: `cny${order}_w2_slime`, cardId: 'card_soul_slime_gold', name: '💰 進寶金元寶史萊姆', race: '強化素材', element: 'light', hp: 15, atk: 1200, def: 999999, cdMax: 2, cd: 2, isBonusSlime: true, fleeTurns: 2, portrait: 'assets/soul_slime_gold_cg.jpg', desc: '2 回合內擊破必送昇華魂石＋熔石＋魔法石！' }
      ]
    };
  }

  function buildCny10WaveStage(bp) {
    const o = bp.order;
    const baseHp = bp.mobHp;
    const baseAtk = bp.mobAtk;
    const baseDef = bp.mobDef;
    const cBase = o >= 8 ? 7 : o >= 4 ? 6 : 5;
    const waves = [];

    // Wave 1: Thematic Dual Vanguard + Preemptive Hazard
    waves.push({
      waveNum: 1,
      title: `${bp.themeName}（Wave 1/10）：${bp.w1Title}`,
      subtitle: bp.w1Sub,
      initialObstacles: bp.w1Obs,
      enemies: [
        makeGuard(bp.w1[0], `cny${o}_w1a`, { hp: baseHp * 1.00, atk: baseAtk * 1.00, def: baseDef, cdMax: 2, cd: 2, shield: o >= 7 ? { type: 'enhanced', label: '強化符石盾', desc: '須消除含強化符石 (+) 方可破防！' } : null }),
        makeGuard(bp.w1[1], `cny${o}_w1b`, { hp: baseHp * 0.96, atk: baseAtk * 0.98, def: baseDef, cdMax: 2, cd: 3 })
      ]
    });

    // Wave 2: Fixed Golden Ram (Stage 3 & Stage 7) OR Enhanced Shield Duo
    if (bp.fixedRamW2) {
      waves.push(makeFixedRamWave(o, bp.themeName));
    } else {
      waves.push({
        waveNum: 2,
        title: `${bp.themeName}（Wave 2/10）：${bp.w2Title}`,
        subtitle: `強化符石盾考驗＋異常干擾！（本波含 40% 機率奇遇【🐑 金福羊】亂入！）`,
        initialObstacles: bp.w2Obs,
        enemies: [
          makeGuard(bp.w2[0], `cny${o}_w2a`, { hp: baseHp * 1.24, atk: baseAtk * 1.08, def: baseDef * 1.1, cdMax: 2, cd: 2, shield: { type: 'enhanced', label: '強化符石盾', desc: '須消除含強化符石 (+) 方可破防！' } }),
          makeGuard(bp.w2[1], `cny${o}_w2b`, { hp: baseHp * 1.18, atk: baseAtk * 1.06, def: baseDef * 1.05, cdMax: 2, cd: 3, attackSkill: bp.w2Skill })
        ]
      });
    }

    // Wave 3: Solo Giant Elite Guard (Combo Shield Trial)
    waves.push({
      waveNum: 3,
      title: `${bp.themeName}（Wave 3/10）：${bp.w3Name}`,
      subtitle: `單體巨衛破盾試煉！${cBase}+ Combo 盾＋先制干擾，切勿輕敵！`,
      initialObstacles: bp.w3Obs,
      enemies: [
        makeGuard(bp.w3, `cny${o}_w3a`, {
          name: bp.w3Name,
          hp: baseHp * 1.72,
          atk: baseAtk * 1.20,
          def: baseDef * 1.25,
          cdMax: 2,
          cd: 2,
          isSoloGiant: true,
          shield: makeComboShield(cBase)
        })
      ]
    });

    // Wave 4: Dual Cross-Element Ambush (40% Golden Ram intruder eligible!)
    waves.push({
      waveNum: 4,
      title: `${bp.themeName}（Wave 4/10）：${bp.w4Title}`,
      subtitle: `雙煞複合異常夾擊！注意解障與回復（本波含 40% 機率奇遇【🐑 金福羊】亂入！）`,
      initialObstacles: bp.w4Obs,
      enemies: [
        makeGuard(bp.w4[0], `cny${o}_w4a`, { hp: baseHp * 1.42, atk: baseAtk * 1.16, def: baseDef * 1.15, cdMax: 2, cd: 2, attackSkill: bp.w4Skill }),
        makeGuard(bp.w4[1], `cny${o}_w4b`, { hp: baseHp * 1.38, atk: baseAtk * 1.18, def: baseDef * 1.15, cdMax: 2, cd: 2 })
      ]
    });

    // Wave 5: Mid-Stage Soul-Link Duo (同生共死雙煞!)
    waves.push({
      waveNum: 5,
      title: `${bp.themeName}（Wave 5/10）：⛓ 同生共死・${bp.w5Title}`,
      subtitle: `⛓ 同生共死雙煞！務必於同回合一舉雙殺，否則殘存者將立即滿血復活搭檔！`,
      initialObstacles: bp.w5Obs,
      enemies: [
        makeGuard(bp.w5[0], `cny${o}_w5a`, { name: bp.w5Names[0], hp: baseHp * 1.62, atk: baseAtk * 1.24, def: baseDef * 1.25, cdMax: 2, cd: 2, soulLinkGroup: `cny${o}_link`, desc: `⛓ 同生共死：須與【${bp.w5Names[1]}】同回合雙殺！` }),
        makeGuard(bp.w5[1], `cny${o}_w5b`, { name: bp.w5Names[1], hp: baseHp * 1.62, atk: baseAtk * 1.24, def: baseDef * 1.25, cdMax: 2, cd: 3, soulLinkGroup: `cny${o}_link`, desc: `⛓ 同生共死：須與【${bp.w5Names[0]}】同回合雙殺！` })
      ]
    });

    // Wave 6: Solo Element Clear / Multi-Element Shield Trial (40% Golden Ram intruder eligible!)
    waves.push({
      waveNum: 6,
      title: `${bp.themeName}（Wave 6/10）：${bp.w6Name}`,
      subtitle: `單體屬性考驗！${bp.w6Shield.label}（本波含 40% 機率奇遇【🐑 金福羊】亂入！）`,
      initialObstacles: bp.w6Obs,
      enemies: [
        makeGuard(bp.w6, `cny${o}_w6a`, {
          name: bp.w6Name,
          hp: baseHp * 2.05,
          atk: baseAtk * 1.32,
          def: baseDef * 1.35,
          cdMax: 2,
          cd: 2,
          isSoloGiant: true,
          shield: bp.w6Shield
        })
      ]
    });

    // Wave 7: High-Speed Interleaved Heavy Hitters (CD1 + CD2 pressure!)
    waves.push({
      waveNum: 7,
      title: `${bp.themeName}（Wave 7/10）：${bp.w7Title}`,
      subtitle: `高速交錯猛攻！CD1 與 CD2 雙重壓血線，適時開啟減傷／延遲技！`,
      initialObstacles: bp.w7Obs,
      enemies: [
        makeGuard(bp.w7[0], `cny${o}_w7a`, { hp: baseHp * 1.78, atk: baseAtk * 1.30, def: baseDef * 1.3, cdMax: o >= 6 ? 1 : 2, cd: 1, attackSkill: bp.w7Skill }),
        makeGuard(bp.w7[1], `cny${o}_w7b`, { hp: baseHp * 1.84, atk: baseAtk * 1.34, def: baseDef * 1.35, cdMax: 2, cd: 2, shield: { type: 'enhanced', label: '強化符石盾', desc: '須消除含強化符石 (+) 方可破防！' } })
      ]
    });

    // Wave 8: Solo Imperial Gate Captain (Puzzle or Monochrome Shield!)
    waves.push({
      waveNum: 8,
      title: `${bp.themeName}（Wave 8/10）：${bp.w8Name}`,
      subtitle: `殿前御前統領！【${bp.w8Shield.label}】，突破後迎戰小魔王與主神大魔王！`,
      initialObstacles: bp.w8Obs,
      enemies: [
        makeGuard(bp.w8, `cny${o}_w8a`, {
          name: bp.w8Name,
          hp: bp.w8Hp,
          atk: baseAtk * 1.44,
          def: baseDef * 1.5,
          cdMax: 2,
          cd: 2,
          isSoloGiant: true,
          doubleStrike: o >= 7,
          shield: bp.w8Shield
        })
      ]
    });

    // Wave 9: Dedicated Solo Signature Mini-Boss (Stage 10 = Dual-HP 4-Winged Nian Beast King!)
    if (bp.customW9) {
      waves.push(bp.customW9);
    } else {
      waves.push({
        waveNum: 9,
        title: `🔥 鎮殿小魔王（Wave 9/10）：${bp.w9Name}`,
        subtitle: `單體巨神小魔王！【${bp.w9Shield.label}】＋蓄力重擊，擊破約 ${GUARD_META[bp.w9].tag}！`,
        initialObstacles: bp.w9Obs,
        enemies: [
          makeGuard(bp.w9, `cny${o}_w9_mini`, {
            name: bp.w9Name,
            hp: bp.w9Hp,
            atk: bp.w9Atk,
            def: baseDef * 1.75,
            cdMax: o >= 8 ? 1 : 2,
            cd: 2,
            isSoloGiant: true,
            isMiniBoss: true,
            canCharge: true,
            chargeEvery: o >= 7 ? 2 : 3,
            breakCombo: o >= 7 ? 7 : 6,
            doubleStrike: o >= 5,
            shield: bp.w9Shield,
            attackSkill: bp.w9Skill,
            desc: `第 ${o} 大關鎮殿小魔王！擊破約 ${GUARD_META[bp.w9].tag}！`
          })
        ]
      });
    }

    // Wave 10: Solo Dual-HP Chinese Deity Final Boss (isBossWave: true -> triggers cny_boss.mp3!)
    const b = bp.boss;
    waves.push({
      waveNum: 10,
      isBossWave: true,
      title: `👑 大關魔王（BOSS Wave 10/10）：${b.name}`,
      subtitle: b.waveSub,
      initialObstacles: b.initObs,
      enemies: [
        {
          id: `cny${o}_boss`,
          cardId: b.cardId,
          name: b.name,
          race: b.race || '神族',
          element: b.element,
          hp: b.hp1,
          atk: b.atk1,
          def: b.def,
          cdMax: b.cdMax1 || 2,
          cd: b.cd1 || 2,
          isSoloGiant: true,
          isBoss: true,
          isHellBoss: o >= 8,
          canEnrage: true,
          escalatingFury: o >= 5,
          doubleStrike: !!b.doubleStrike,
          canCharge: true,
          chargeEvery: o >= 8 ? 2 : 3,
          breakCombo: b.breakCombo || (o >= 7 ? 8 : 7),
          dropChance: CNY_DEITY_DROP,
          portrait: b.portrait,
          shield: b.shield1,
          ...(b.preemptiveConvert ? { preemptiveConvert: b.preemptiveConvert } : {}),
          bossSkills: b.bossSkills,
          phase2: {
            hp: b.hp2,
            atk: b.atk2,
            cdMax: b.cdMax2 || (o >= 7 ? 1 : 2),
            banner: b.p2Banner,
            shield: b.shield2,
            skill: b.p2Skill
          },
          desc: `第 ${o} 大關雙血條神明大魔王！擊破後約 30% 機率直接掉落【${b.shortName}】！`
        }
      ]
    });

    return {
      id: `special_cny_${o}`,
      order: o,
      diffTag: bp.diffTag,
      shortTitle: bp.shortTitle,
      title: bp.title,
      subtitle: bp.subtitle,
      rewardCardId: b.cardId,
      rewardLabel: bp.rewardLabel,
      bgTheme: 'cny',
      isBossStage: o >= 9,
      isSpecial: true,
      isCnyEvent: true,
      clearExp: bp.clearExp,
      firstClearStones: bp.firstStones,
      repeatClearStones: bp.repeatStones,
      waves
    };
  }

  const CNY_10STAGE_BLUEPRINTS = [
    // ===== GRAND STAGE 1: 司命灶神 (高難) =====
    {
      order: 1, diffTag: '⭐⭐ 高難',
      themeName: '東廚灶君殿', shortTitle: '新春 1・司命灶神殿',
      title: '🏮 新春大關 1：除夕火德・東廚灶君殿（10 連戰）',
      subtitle: '高難 10 波連戰！Wave 9 赤甲大槍將 → Wave 10 雙血魔王【司命灶神】（30% 掉卡）！',
      rewardLabel: '🎲 魔王【司命灶神】30% ＋ 神兵鬼神 25~35% ＋ 首通 💎5 石',
      clearExp: 5500, firstStones: 5, repeatStones: 1,
      mobHp: 850000, mobAtk: 18000, mobDef: 6500,
      w1: ['sky_halberd', 'sky_halberd'], w1Title: '南天火德天兵巡門', w1Sub: '先制點燃 3 顆爆竹燃燒珠，高難 10 連戰揭幕！', w1Obs: [{ kind: 'burn', count: 3 }],
      w2: ['sky_halberd', 'wind_spirit'], w2Title: '火德槍衛 ＆ 山海風伯', w2Obs: [{ kind: 'burn', count: 2 }], w2Skill: { name: '風助火勢', effects: [{ kind: 'burn', count: 3 }], desc: '扇起爆竹業火點燃 3 顆燃燒珠！' },
      w3: 'ox_head', w3Name: '幽冥業火・牛頭阿傍鬼將', w3Obs: [{ kind: 'burn', count: 3 }],
      w4: ['star_dragon_guard', 'wind_spirit'], w4Title: '星宿龍衛 ＆ 飛廉風伯', w4Obs: [{ kind: 'obscure', count: 3 }, { kind: 'miasma', count: 2 }], w4Skill: { name: '焦煙迷障', effects: [{ kind: 'miasma', count: 2 }], desc: '降下 2 顆瘴氣珠！' },
      w5: ['sky_halberd', 'ox_head'], w5Title: '火德天兵 ＆ 牛頭阿傍', w5Names: ['南天火德天兵・赤甲槍衛', '幽冥業火・牛頭阿傍鬼將'], w5Obs: [{ kind: 'burn', count: 3 }],
      w6: 'ox_head', w6Name: '赤焰業火・牛頭獄將', w6Obs: [{ kind: 'burn', count: 2 }], w6Shield: makeClearElShield('fire'),
      w7: ['wind_spirit', 'sky_halberd'], w7Title: '疾風烈焰雙先鋒', w7Obs: [{ kind: 'burn', count: 3 }, { kind: 'miasma', count: 2 }], w7Skill: { name: '爆竹連環', effects: [{ kind: 'burn', count: 3 }], desc: '點燃 3 顆燃燒珠！' },
      w8: 'ox_head', w8Name: '業火巨角・牛頭鬼統領', w8Hp: 1800000, w8Obs: [{ kind: 'burn', count: 3 }], w8Shield: makePuzzleShield(P2X2, '2×2 灶火拼圖盾'),
      w9: 'sky_halberd', w9Name: '南天火德天兵・赤甲大槍將', w9Hp: 3200000, w9Atk: 28000, w9Obs: [{ kind: 'burn', count: 4 }], w9Shield: makeComboShield(6, '6+ Combo 火德盾'), w9Skill: { name: '畫戟焚天', effects: [{ kind: 'burn', count: 4 }], desc: '點燃 4 顆爆竹燃燒珠！' },
      boss: {
        cardId: 'card_cny_zaojun', name: '司命灶君・九天東廚灶神', shortName: '司命灶神', element: 'fire', portrait: 'assets/cny_zaojun_cg.jpg?v=20270101_260',
        hp1: 5500000, atk1: 36000, def: 12000, hp2: 7500000, atk2: 44000, breakCombo: 6,
        waveSub: '雙血條魔王降臨！P1 祥火強化盾＋燃燒×4 → P2 6+C 盾＋燃燒×5＋瘴氣×2（30% 掉卡！）',
        initObs: [{ kind: 'burn', count: 4 }, { kind: 'miasma', count: 2 }],
        shield1: { type: 'enhanced', label: '祥火強化盾', desc: '須消除含強化符石 (+) 方可擊穿司命灶君神火護體！' },
        bossSkills: [
          { name: '新春萬響爆竹火', effects: [{ kind: 'burn', count: 4 }, { kind: 'miasma', count: 2 }], desc: '點燃 4 顆燃燒珠與 2 顆瘴氣珠！' },
          { name: '東廚烈焰封爐', effects: [{ kind: 'burn', count: 3 }, { kind: 'lock', count: 3 }], desc: '點燃 3 顆燃燒珠並鎖定 3 顆符石！' }
        ],
        p2Banner: '九天東廚仙火全開・灶君真怒覺醒!!',
        shield2: makeComboShield(6, '6+ Combo 焚天祥火盾'),
        p2Skill: { name: '九天灶火焚穹', effects: [{ kind: 'burn', count: 5 }, { kind: 'miasma', count: 2 }], desc: '點燃 5 顆燃燒珠與 2 顆瘴氣珠！' }
      }
    },

    // ===== GRAND STAGE 2: 鎮宅雙門神 (高難) =====
    {
      order: 2, diffTag: '⭐⭐ 高難',
      themeName: '雙門神古門', shortTitle: '新春 2・鎮宅雙門神',
      title: '🏮 新春大關 2：桃符鎮宅・雙門神古門（10 連戰）',
      subtitle: '高難 10 波連戰！Wave 9 SSR 黑白無常 → Wave 10 雙血魔王【鎮宅雙門神】（30% 掉卡）！',
      rewardLabel: '🎲 魔王【雙門神】30% ＋ 黑白無常 SSR 25% ＋ 首通 💎6 石',
      clearExp: 7200, firstStones: 6, repeatStones: 1,
      mobHp: 1200000, mobAtk: 22000, mobDef: 9000,
      w1: ['star_dragon_guard', 'horse_face'], w1Title: '星宿龍衛 ＆ 馬面巡夜', w1Sub: '先制鎖珠×3＋迷霧×3，謹慎辨珠破陣！', w1Obs: [{ kind: 'lock', count: 3 }, { kind: 'obscure', count: 3 }],
      w2: ['ox_head', 'horse_face'], w2Title: '牛頭阿傍 ＆ 馬面羅剎', w2Obs: [{ kind: 'lock', count: 3 }], w2Skill: { name: '冥鐵鎖魂', effects: [{ kind: 'lock', count: 3 }], desc: '鎖定 3 顆符石！' },
      w3: 'star_dragon_guard', w3Name: '凌霄星宿龍衛・玄墨天龍兵', w3Obs: [{ kind: 'obscure', count: 4 }],
      w4: ['juling_general', 'heibai_wuchang'], w4Title: '天罡巨靈 ＆ 黑白無常', w4Obs: [{ kind: 'lock', count: 3 }, { kind: 'shock', count: 1 }], w4Skill: { name: '勾魂鎖鏈', effects: [{ kind: 'lock', count: 4 }], desc: '鎖定 4 顆符石！' },
      w5: ['heibai_wuchang', 'heibai_wuchang'], w5Title: '黑白無常陰陽雙煞', w5Names: ['白無常・謝必安（一見生財）', '黑無常・范無救（天下太平）'], w5Obs: [{ kind: 'obscure', count: 4 }],
      w6: 'star_dragon_guard', w6Name: '玄墨星斗龍將', w6Obs: [{ kind: 'lock', count: 3 }], w6Shield: makeClearElShield('dark'),
      w7: ['horse_face', 'ox_head'], w7Title: '鬼門雙將高速衝陣', w7Obs: [{ kind: 'lock', count: 4 }, { kind: 'burn', count: 2 }], w7Skill: { name: '陰陽雙封', effects: [{ kind: 'lock', count: 3 }, { kind: 'obscure', count: 3 }], desc: '鎖定 3 顆珠並降下 3 顆迷霧！' },
      w8: 'juling_general', w8Name: '古桃木天門・巨靈斧衛', w8Hp: 2500000, w8Obs: [{ kind: 'lock', count: 4 }], w8Shield: makeMonoShield(6),
      w9: 'heibai_wuchang', w9Name: '陰司勾魂・黑白無常雙煞', w9Hp: 4600000, w9Atk: 34000, w9Obs: [{ kind: 'lock', count: 4 }, { kind: 'obscure', count: 3 }], w9Shield: makeMonoShield(6, '陰陽黑白棋盾（6+C）'), w9Skill: { name: '無常鎖魂奪命', effects: [{ kind: 'lock', count: 4 }, { kind: 'obscure', count: 3 }], desc: '鎖定 4 顆珠並降下 3 顆迷霧！' },
      boss: {
        cardId: 'card_cny_doorgods', name: '鎮宅雙門神・神荼鬱壘', shortName: '鎮宅雙門神', element: 'dark', portrait: 'assets/cny_doorgods_cg.jpg?v=20270101_260',
        hp1: 8000000, atk1: 44000, def: 15000, hp2: 11000000, atk2: 54000, doubleStrike: true, breakCombo: 6,
        waveSub: '雙血條魔王降臨！P1 6+C 桃符盾＋鎖珠×4 → P2 強化盾＋鎖珠×5＋電擊×2（雙連擊・30%掉卡！）',
        initObs: [{ kind: 'lock', count: 4 }, { kind: 'shock', count: 1 }],
        shield1: makeComboShield(6, '6+ Combo 桃符鎮門盾'),
        bossSkills: [
          { name: '桃符斧錘連壓', effects: [{ kind: 'lock', count: 4 }, { kind: 'shock', count: 1 }], desc: '鎖定 4 顆符石並降下 1 顆電擊珠！' },
          { name: '雙神鎮煞天牢', effects: [{ kind: 'lock', count: 5 }, { kind: 'obscure', count: 3 }], desc: '鎖定 5 顆符石並施加 3 顆迷霧！' }
        ],
        p2Banner: '神荼鬱壘合擊・玄金桃符天門大開!!',
        shield2: { type: 'enhanced', label: '桃符強化鐵壁盾', desc: '二階必須消除含強化符石 (+) 並抵擋雙連擊重斬！' },
        p2Skill: { name: '雙門神天雷斧錘', effects: [{ kind: 'lock', count: 5 }, { kind: 'shock', count: 2 }], desc: '鎖定 5 顆珠並降下 2 顆電擊珠！' }
      }
    },

    // ===== GRAND STAGE 3: 福德土地公 (超高難 + Wave 2 固定金福羊!) =====
    {
      order: 3, diffTag: '⭐⭐⭐ 超高難',
      themeName: '福德正神祠', shortTitle: '新春 3・福德土地公',
      title: '🏮 新春大關 3：初一開運・福德正神祠（10 連戰）',
      subtitle: '超高難 10 波連戰！Wave 2 必遇🐑金福羊 → Wave 9 玄甲兵馬大將 → Wave 10 雙血魔王【土地公】！',
      rewardLabel: '🎲 魔王【土地公】30% ＋ W2 必掉🐑金福羊 ＋ 首通 💎7 石',
      clearExp: 9200, firstStones: 7, repeatStones: 2,
      mobHp: 1800000, mobAtk: 26000, mobDef: 13000,
      fixedRamW2: true,
      w1: ['terracotta_general', 'wind_spirit'], w1Title: '兵馬俑衛 ＆ 山海風伯', w1Sub: '先制風化×3＋鎖珠×2，超高難開運試煉開始！', w1Obs: [{ kind: 'weather', count: 3 }, { kind: 'lock', count: 2 }],
      w3: 'terracotta_general', w3Name: '玄甲兵馬俑・古玉機關神將', w3Obs: [{ kind: 'weather', count: 3 }],
      w4: ['sea_yaksha', 'wind_spirit'], w4Title: '巡海夜叉 ＆ 青面飛廉', w4Obs: [{ kind: 'weather', count: 3 }, { kind: 'freeze', count: 2 }], w4Skill: { name: '狂風驟雨', effects: [{ kind: 'weather', count: 3 }], desc: '降下 3 顆風化珠！' },
      w5: ['terracotta_general', 'terracotta_general'], w5Title: '帝陵左右古玉兵馬大將', w5Names: ['左翼玄甲兵馬將', '右翼玄甲兵馬將'], w5Obs: [{ kind: 'weather', count: 3 }, { kind: 'lock', count: 2 }],
      w6: 'wind_spirit', w6Name: '山海青丘・風伯大妖', w6Obs: [{ kind: 'weather', count: 3 }], w6Shield: makeClearElShield('wood'),
      w7: ['terracotta_general', 'sea_yaksha'], w7Title: '古玉機關 ＆ 怒濤水將', w7Obs: [{ kind: 'weather', count: 3 }, { kind: 'lock', count: 3 }], w7Skill: { name: '厚土封陣', effects: [{ kind: 'lock', count: 3 }, { kind: 'weather', count: 2 }], desc: '鎖定 3 顆珠並降下 2 顆風化珠！' },
      w8: 'wind_spirit', w8Name: '飛廉八卦・颶風鬼統領', w8Hp: 3600000, w8Obs: [{ kind: 'weather', count: 4 }], w8Shield: makePuzzleShield(P2X2, '2×2 八卦風陣拼圖盾'),
      w9: 'terracotta_general', w9Name: '玄甲兵馬俑・古玉大將軍', w9Hp: 6500000, w9Atk: 41000, w9Obs: [{ kind: 'weather', count: 4 }, { kind: 'lock', count: 3 }], w9Shield: { type: 'enhanced', label: '崑崙古玉強化盾', desc: '高防厚血古玉巨將，須消除強化符石 (+) 破甲！' }, w9Skill: { name: '帝陵震地風暴', effects: [{ kind: 'weather', count: 3 }, { kind: 'lock', count: 3 }], desc: '降下 3 顆風化珠與 3 顆鎖定珠！' },
      boss: {
        cardId: 'card_cny_tudigong', name: '厚德載物・福德正神・土地公', shortName: '福德土地公', element: 'wood', portrait: 'assets/cny_tudigong_cg.jpg?v=20270101_260',
        hp1: 11500000, atk1: 52000, def: 35000, hp2: 15500000, atk2: 64000, breakCombo: 7,
        waveSub: '雙血條高防魔王！P1 木屬性全消盾（高防 35k）→ P2 7+C 盾＋風化×4＋鎖珠×3（30% 掉卡！）',
        initObs: [{ kind: 'weather', count: 3 }, { kind: 'lock', count: 2 }],
        shield1: makeClearElShield('wood'),
        bossSkills: [
          { name: '五穀豐登風化陣', effects: [{ kind: 'weather', count: 3 }, { kind: 'lock', count: 3 }], desc: '降下 3 顆風化珠與 3 顆鎖定珠！' },
          { name: '福地厚土重壓', effects: [{ kind: 'lock', count: 4 }, { kind: 'miasma', count: 2 }], desc: '鎖定 4 顆珠並生成 2 顆瘴氣珠！' }
        ],
        p2Banner: '大地福德真靈覺醒・厚德載物不可撼!!',
        shield2: makeComboShield(7, '7+ Combo 厚德金剛盾'),
        p2Skill: { name: '龍頭拐杖裂地風', effects: [{ kind: 'weather', count: 4 }, { kind: 'lock', count: 3 }], desc: '降下 4 顆風化珠並鎖定 3 顆符石！' }
      }
    },

    // ===== GRAND STAGE 4: 文昌帝君 (超高難) =====
    {
      order: 4, diffTag: '⭐⭐⭐ 超高難',
      themeName: '文曲金榜閣', shortTitle: '新春 4・文昌帝君閣',
      title: '🏮 新春大關 4：魁星點斗・文曲金榜閣（10 連戰）',
      subtitle: '超高難 10 波連戰！Wave 9 天罡巨靈統領 → Wave 10 雙血魔王【文昌帝君】（30% 掉卡）！',
      rewardLabel: '🎲 魔王【文昌帝君】30% ＋ 雷公 SSR／巨靈神／星宿龍衛 ＋ 💎7 石',
      clearExp: 11200, firstStones: 7, repeatStones: 2,
      mobHp: 2400000, mobAtk: 31000, mobDef: 16000,
      w1: ['juling_general', 'sky_halberd'], w1Title: '巨靈先鋒 ＆ 火德天兵', w1Sub: '先制迷霧×4＋電擊×1，星榜試煉嚴陣以待！', w1Obs: [{ kind: 'obscure', count: 4 }, { kind: 'shock', count: 1 }],
      w2: ['juling_general', 'star_dragon_guard'], w2Title: '天罡巨靈 ＆ 星宿龍衛', w2Obs: [{ kind: 'obscure', count: 4 }], w2Skill: { name: '星雲遮目', effects: [{ kind: 'obscure', count: 4 }], desc: '施加 4 顆迷霧珠！' },
      w3: 'juling_general', w3Name: '天罡巨靈神將・宣花雙斧將', w3Obs: [{ kind: 'lock', count: 3 }],
      w4: ['thunder_god', 'terracotta_general'], w4Title: '九天雷公 ＆ 玄甲兵馬俑', w4Obs: [{ kind: 'shock', count: 2 }, { kind: 'obscure', count: 3 }], w4Skill: { name: '天雷驚墨', effects: [{ kind: 'shock', count: 2 }], desc: '降下 2 顆電擊珠！' },
      w5: ['juling_general', 'star_dragon_guard'], w5Title: '文曲雙護法・巨靈與星龍', w5Names: ['天罡巨靈神將', '凌霄星宿龍衛'], w5Obs: [{ kind: 'obscure', count: 4 }, { kind: 'lock', count: 3 }],
      w6: 'thunder_god', w6Name: '神霄雷部・天罰雷公', w6Obs: [{ kind: 'shock', count: 2 }], w6Shield: makeClearElShield('light'),
      w7: ['star_dragon_guard', 'sky_halberd'], w7Title: '星槍火戟高速夾擊', w7Obs: [{ kind: 'obscure', count: 4 }, { kind: 'burn', count: 2 }], w7Skill: { name: '星火封鎖', effects: [{ kind: 'lock', count: 3 }, { kind: 'obscure', count: 3 }], desc: '鎖定 3 顆珠並降下 3 顆迷霧！' },
      w8: 'star_dragon_guard', w8Name: '文曲御前・二十八宿星龍將', w8Hp: 4800000, w8Obs: [{ kind: 'obscure', count: 5 }], w8Shield: makeMonoShield(6),
      w9: 'juling_general', w9Name: '天罡巨靈神將・宣花巨神統領', w9Hp: 8800000, w9Atk: 48000, w9Obs: [{ kind: 'lock', count: 4 }, { kind: 'shock', count: 1 }], w9Shield: makeComboShield(7, '7+ Combo 宣花金斧盾'), w9Skill: { name: '宣花雙斧震霄', effects: [{ kind: 'lock', count: 4 }, { kind: 'shock', count: 2 }], desc: '鎖定 4 顆珠並降下 2 顆電擊珠！' },
      boss: {
        cardId: 'card_cny_wenchang', name: '文運昌隆・文昌帝君', shortName: '文昌帝君', element: 'light', portrait: 'assets/cny_wenchang_cg.jpg?v=20270101_260',
        hp1: 16000000, atk1: 60000, def: 24000, hp2: 21500000, atk2: 74000, breakCombo: 7,
        waveSub: '雙血條智神魔王！P1 2×2 魁星拼圖盾＋迷霧×5 → P2 黑白棋盾（6+C）＋鎖珠×4（30% 掉卡！）',
        initObs: [{ kind: 'obscure', count: 5 }, { kind: 'lock', count: 2 }],
        shield1: makePuzzleShield(P2X2, '2×2 魁星拼圖盾'),
        bossSkills: [
          { name: '魁星朱筆封陣', effects: [{ kind: 'obscure', count: 4 }, { kind: 'lock', count: 3 }], desc: '降下 4 顆迷霧珠並鎖定 3 顆符石！' },
          { name: '文曲星曜雷筆', effects: [{ kind: 'shock', count: 2 }, { kind: 'obscure', count: 4 }], desc: '降下 2 顆電擊珠與 4 顆迷霧珠！' }
        ],
        p2Banner: '文曲天星降臨・黑白星盤終極殿試!!',
        shield2: makeMonoShield(6, '文曲黑白星盤盾（6+C）'),
        p2Skill: { name: '金榜天機墨浪', effects: [{ kind: 'lock', count: 4 }, { kind: 'obscure', count: 5 }], desc: '鎖定 4 顆符石並施加 5 顆迷霧珠！' }
      }
    },

    // ===== GRAND STAGE 5: 伏魔天師・鍾馗 (絕頂) =====
    {
      order: 5, diffTag: '⭐⭐⭐⭐ 絕頂',
      themeName: '陰司天師壇', shortTitle: '新春 5・伏魔鍾馗壇',
      title: '🏮 新春大關 5：終南伏魔・陰司天師壇（10 連戰）',
      subtitle: '絕頂 10 波百鬼夜行！Wave 9 業火牛頭巨魔 → Wave 10 雙血 SSR 魔王【伏魔天師・鍾馗】（30% 掉卡）！',
      rewardLabel: '🎲 SSR 魔王【鍾馗】30% ＋ 黑白無常 SSR／牛頭馬面 ＋ 首通 💎8 石',
      clearExp: 13500, firstStones: 8, repeatStones: 2,
      mobHp: 3200000, mobAtk: 37000, mobDef: 20000,
      w1: ['ox_head', 'horse_face'], w1Title: '牛頭阿傍 ＆ 馬面羅剎', w1Sub: '百鬼夜行絕頂難度！先制瘴氣×4＋鎖珠×3！', w1Obs: [{ kind: 'miasma', count: 4 }, { kind: 'lock', count: 3 }],
      w2: ['heibai_wuchang', 'star_dragon_guard'], w2Title: '黑白無常 ＆ 星宿龍衛', w2Obs: [{ kind: 'obscure', count: 4 }], w2Skill: { name: '陰風鎖魂', effects: [{ kind: 'lock', count: 3 }, { kind: 'miasma', count: 2 }], desc: '鎖定 3 顆珠並降下 2 顆瘴氣！' },
      w3: 'heibai_wuchang', w3Name: '陰司勾魂・黑白無常雙煞', w3Obs: [{ kind: 'lock', count: 4 }],
      w4: ['ox_head', 'heibai_wuchang'], w4Title: '業火牛頭 ＆ 無常雙煞', w4Obs: [{ kind: 'burn', count: 3 }, { kind: 'obscure', count: 4 }], w4Skill: { name: '冥火勾魂', effects: [{ kind: 'burn', count: 3 }, { kind: 'lock', count: 3 }], desc: '點燃 3 顆燃燒珠並鎖定 3 顆符石！' },
      w5: ['ox_head', 'horse_face'], w5Title: '鬼門牛頭馬面同生共死', w5Names: ['幽冥業火・牛頭阿傍', '寒泉鎖魂・馬面羅剎'], w5Obs: [{ kind: 'miasma', count: 3 }, { kind: 'freeze', count: 3 }],
      w6: 'heibai_wuchang', w6Name: '幽冥判魂・黑白無常統領', w6Obs: [{ kind: 'obscure', count: 4 }], w6Shield: makeClearElShield('dark'),
      w7: ['star_dragon_guard', 'horse_face'], w7Title: '玄墨天龍 ＆ 寒泉馬面', w7Obs: [{ kind: 'lock', count: 4 }, { kind: 'freeze', count: 3 }], w7Skill: { name: '幽冥寒鎖', effects: [{ kind: 'lock', count: 4 }, { kind: 'freeze', count: 2 }], desc: '鎖定 4 顆珠並凍結 2 顆珠！' },
      w8: 'heibai_wuchang', w8Name: '城隍首席・黑白無常鬼帥', w8Hp: 6500000, w8Obs: [{ kind: 'obscure', count: 5 }], w8Shield: makeMonoShield(7),
      w9: 'ox_head', w9Name: '幽冥業火・牛頭阿傍巨魔', w9Hp: 12500000, w9Atk: 56000, w9Obs: [{ kind: 'burn', count: 4 }, { kind: 'miasma', count: 3 }], w9Shield: makePuzzleShield(PLRUNE, 'L型冥火拼圖盾'), w9Skill: { name: '阿傍業火滅魂叉', effects: [{ kind: 'burn', count: 4 }, { kind: 'lock', count: 3 }], desc: '點燃 4 顆燃燒珠並鎖定 3 顆珠！' },
      boss: {
        cardId: 'card_cny_zhongkui', name: '伏魔天師・鍾馗', shortName: '伏魔天師・鍾馗', element: 'dark', portrait: 'assets/cny_zhongkui_cg.jpg?v=20270101_260',
        hp1: 22000000, atk1: 68000, def: 30000, hp2: 30000000, atk2: 84000, doubleStrike: true, breakCombo: 7,
        waveSub: '雙血絕頂 SSR 魔王！P1 黑白棋盾（7+C）＋鎖珠×5 → P2 T型拼圖盾＋迷霧×5＋雙連擊（30% 掉卡！）',
        initObs: [{ kind: 'lock', count: 5 }, { kind: 'obscure', count: 3 }],
        shield1: makeMonoShield(7, '陰陽黑白棋盾（7+C）'),
        bossSkills: [
          { name: '判官筆鐵面鎖魂', effects: [{ kind: 'lock', count: 5 }, { kind: 'obscure', count: 4 }], desc: '鎖定 5 顆珠並施加 4 顆迷霧！' },
          { name: '五福金蝠鎮妖陣', effects: [{ kind: 'miasma', count: 3 }, { kind: 'shock', count: 2 }], desc: '降下 3 顆瘴氣與 2 顆電擊珠！' }
        ],
        p2Banner: '終南七星伏魔劍出鞘・鐵面判官震百鬼!!',
        shield2: makePuzzleShield(PTSEAL, 'T型判官符印拼圖盾'),
        p2Skill: { name: '七星斬妖百鬼封', effects: [{ kind: 'obscure', count: 5 }, { kind: 'lock', count: 4 }], desc: '施加 5 顆迷霧並鎖定 4 顆符石！' }
      }
    },

    // ===== GRAND STAGE 6: 慈航甘露・觀世音菩薩 (絕頂) =====
    {
      order: 6, diffTag: '⭐⭐⭐⭐ 絕頂',
      themeName: '紫竹甘露境', shortTitle: '新春 6・觀世音菩薩',
      title: '🏮 新春大關 6：南海普陀・紫竹甘露境（10 連戰）',
      subtitle: '絕頂 10 波禪定試煉！Wave 9 青面飛廉妖王 → Wave 10 雙血 SSR 魔王【觀世音菩薩】（30% 掉卡）！',
      rewardLabel: '🎲 SSR 魔王【觀世音菩薩】30% ＋ 夜叉／風伯／馬面／兵馬俑 ＋ 💎9 石',
      clearExp: 16200, firstStones: 9, repeatStones: 2,
      mobHp: 4200000, mobAtk: 43000, mobDef: 24000,
      w1: ['sea_yaksha', 'wind_spirit'], w1Title: '巡海夜叉 ＆ 山海風伯', w1Sub: '先制冰凍×4＋風化×2，南海絕頂試煉啟動！', w1Obs: [{ kind: 'freeze', count: 4 }, { kind: 'weather', count: 2 }],
      w2: ['horse_face', 'terracotta_general'], w2Title: '馬面羅剎 ＆ 玄甲兵馬俑', w2Obs: [{ kind: 'freeze', count: 3 }, { kind: 'weather', count: 2 }], w2Skill: { name: '紫竹寒風', effects: [{ kind: 'freeze', count: 3 }, { kind: 'weather', count: 2 }], desc: '凍結 3 顆珠並生成 2 顆風化珠！' },
      w3: 'sea_yaksha', w3Name: '東海龍宮・巡海夜叉水將', w3Obs: [{ kind: 'freeze', count: 4 }],
      w4: ['wind_spirit', 'horse_face'], w4Title: '飛廉風伯 ＆ 寒泉馬面', w4Obs: [{ kind: 'weather', count: 3 }, { kind: 'freeze', count: 3 }], w4Skill: { name: '寒風捲霧', effects: [{ kind: 'weather', count: 3 }, { kind: 'obscure', count: 3 }], desc: '降下 3 顆風化與 3 顆迷霧！' },
      w5: ['sea_yaksha', 'wind_spirit'], w5Title: '南海風浪雙靈同生共死', w5Names: ['東海巡海夜叉水將', '山海風伯飛廉鬼靈'], w5Obs: [{ kind: 'freeze', count: 3 }, { kind: 'weather', count: 3 }],
      w6: 'horse_face', w6Name: '忘川寒泉・馬面鬼將', w6Obs: [{ kind: 'freeze', count: 4 }], w6Shield: makeClearElShield('water'),
      w7: ['terracotta_general', 'sea_yaksha'], w7Title: '古玉機關 ＆ 分水夜叉', w7Obs: [{ kind: 'weather', count: 3 }, { kind: 'lock', count: 3 }], w7Skill: { name: '水玉封浪', effects: [{ kind: 'freeze', count: 3 }, { kind: 'lock', count: 3 }], desc: '凍結 3 顆珠並鎖定 3 顆符石！' },
      w8: 'sea_yaksha', w8Name: '普陀鎮海・巡海夜叉統領', w8Hp: 8500000, w8Obs: [{ kind: 'freeze', count: 4 }], w8Shield: makePuzzleShield(P2X2, '2×2 淨瓶甘露拼圖盾'),
      w9: 'wind_spirit', w9Name: '山海風伯・青面飛廉妖王', w9Hp: 16500000, w9Atk: 64000, w9Obs: [{ kind: 'weather', count: 4 }, { kind: 'miasma', count: 3 }], w9Shield: makeComboShield(7, '7+ Combo 八卦狂風盾'), w9Skill: { name: '山海飛廉暴風眼', effects: [{ kind: 'weather', count: 4 }, { kind: 'obscure', count: 3 }], desc: '降下 4 顆風化珠與 3 顆迷霧珠！' },
      boss: {
        cardId: 'card_cny_guanyin', name: '慈航甘露・觀世音菩薩', shortName: '觀世音菩薩', element: 'water', portrait: 'assets/cny_guanyin_cg.jpg?v=20270101_260',
        hp1: 30000000, atk1: 76000, def: 36000, hp2: 40000000, atk2: 92000, breakCombo: 7,
        waveSub: '雙血絕頂 SSR 魔王！P1 7+C 禪定盾＋先制暗轉心 → P2 8+C 盾＋冰凍×4＋風化×3（30% 掉卡！）',
        initObs: [{ kind: 'weather', count: 3 }, { kind: 'freeze', count: 3 }],
        shield1: makeComboShield(7, '7+ Combo 禪定聖盾'),
        preemptiveConvert: { fromEl: 'dark', toEl: 'heart', count: 6, msg: '🪷 觀音灑下楊柳甘露，將 6 顆暗珠淨化為心珠！' },
        bossSkills: [
          { name: '淨瓶甘露禪考', effects: [{ kind: 'weather', count: 3 }, { kind: 'freeze', count: 3 }], desc: '降下 3 顆風化珠與 3 顆冰凍珠！' },
          { name: '千手無量波濤', effects: [{ kind: 'freeze', count: 4 }, { kind: 'lock', count: 3 }], desc: '凍結 4 顆符石並鎖定 3 顆珠！' }
        ],
        p2Banner: '大悲無量禪定覺醒・極致八連方見本心!!',
        shield2: makeComboShield(8, '8+ Combo 無量禪定盾'),
        p2Skill: { name: '普陀慈航暴潮', effects: [{ kind: 'freeze', count: 4 }, { kind: 'weather', count: 3 }], desc: '凍結 4 顆珠並生成 3 顆風化珠！' }
      }
    },

    // ===== GRAND STAGE 7: 天上聖母・媽祖 (地獄 + Wave 2 固定金福羊!) =====
    {
      order: 7, diffTag: '⭐⭐⭐⭐ 地獄',
      themeName: '聖母定海闕', shortTitle: '新春 7・天上聖母媽祖',
      title: '🏮 新春大關 7：東海湄洲・聖母定海闕（10 連戰）',
      subtitle: '地獄級 10 波驚濤！Wave 2 必遇🐑金福羊 → Wave 9 巡海夜叉海王 → Wave 10 雙血 SSR 魔王【媽祖】！',
      rewardLabel: '🎲 SSR 魔王【媽祖】30% ＋ W2 必掉🐑金福羊 ＋ 雷公／夜叉 ＋ 💎10 石',
      clearExp: 19500, firstStones: 10, repeatStones: 3,
      mobHp: 5400000, mobAtk: 50000, mobDef: 29000,
      fixedRamW2: true,
      w1: ['sea_yaksha', 'horse_face'], w1Title: '東海夜叉 ＆ 寒泉馬面', w1Sub: '地獄級開場！先制冰凍×5＋風化×2！', w1Obs: [{ kind: 'freeze', count: 5 }, { kind: 'weather', count: 2 }],
      w3: 'horse_face', w3Name: '寒泉鎖魂・馬面羅剎鬼衛', w3Obs: [{ kind: 'freeze', count: 4 }, { kind: 'lock', count: 2 }],
      w4: ['thunder_god', 'sea_yaksha'], w4Title: '九天雷公 ＆ 巡海夜叉', w4Obs: [{ kind: 'shock', count: 2 }, { kind: 'freeze', count: 4 }], w4Skill: { name: '雷鳴巨浪', effects: [{ kind: 'shock', count: 2 }, { kind: 'freeze', count: 3 }], desc: '降下 2 顆電擊與 3 顆冰凍珠！' },
      w5: ['sea_yaksha', 'horse_face'], w5Title: '東海雙海煞同生共死', w5Names: ['滄海巡海夜叉王', '冥河馬面羅剎將'], w5Obs: [{ kind: 'freeze', count: 4 }, { kind: 'weather', count: 3 }],
      w6: 'wind_spirit', w6Name: '東海颶風・飛廉鬼帥', w6Obs: [{ kind: 'weather', count: 4 }], w6Shield: makeClearElShield('water'),
      w7: ['thunder_god', 'wind_spirit'], w7Title: '雷電颶風高速猛攻', w7Obs: [{ kind: 'shock', count: 2 }, { kind: 'weather', count: 3 }], w7Skill: { name: '海峽雷暴', effects: [{ kind: 'shock', count: 2 }, { kind: 'weather', count: 3 }], desc: '降下 2 顆電擊與 3 顆風化珠！' },
      w8: 'horse_face', w8Name: '東海極寒・馬面鎮海統領', w8Hp: 11000000, w8Obs: [{ kind: 'freeze', count: 5 }], w8Shield: makeMonoShield(7),
      w9: 'sea_yaksha', w9Name: '東海龍宮・巡海夜叉海王', w9Hp: 22000000, w9Atk: 72000, w9Obs: [{ kind: 'freeze', count: 5 }, { kind: 'weather', count: 3 }], w9Shield: makeClearElShield('water'), w9Skill: { name: '分水鋼叉極凍潮', effects: [{ kind: 'freeze', count: 4 }, { kind: 'weather', count: 3 }], desc: '凍結 4 顆珠並生成 3 顆風化珠！' },
      boss: {
        cardId: 'card_cny_mazu', name: '護海聖母・天上聖母・媽祖', shortName: '天上聖母・媽祖', element: 'water', portrait: 'assets/cny_mazu_cg.jpg?v=20270101_260',
        hp1: 40000000, atk1: 84000, def: 42000, hp2: 54000000, atk2: 102000, cdMax2: 1, breakCombo: 8,
        waveSub: '地獄雙血 SSR 魔王！P1 水全消盾＋冰凍×5＋風化×3 → P2 2×2 拼圖盾＋電擊×2（CD1 狂怒・30%掉卡！）',
        initObs: [{ kind: 'freeze', count: 5 }, { kind: 'weather', count: 3 }],
        shield1: makeClearElShield('water'),
        bossSkills: [
          { name: '定海驚濤冰風暴', effects: [{ kind: 'freeze', count: 4 }, { kind: 'weather', count: 3 }], desc: '凍結 4 顆珠並生成 3 顆風化珠！' },
          { name: '紅燈引航雷浪', effects: [{ kind: 'freeze', count: 3 }, { kind: 'shock', count: 2 }], desc: '凍結 3 顆珠並降下 2 顆電擊珠！' }
        ],
        p2Banner: '湄洲天妃怒濤覺醒・定海聖母威壓東海!!',
        shield2: makePuzzleShield(P2X2, '2×2 定海寶燈拼圖盾'),
        p2Skill: { name: '千里碧海冰雷陣', effects: [{ kind: 'freeze', count: 4 }, { kind: 'shock', count: 2 }, { kind: 'weather', count: 2 }], desc: '降下 4 冰凍、2 電擊與 2 風化珠！' }
      }
    },

    // ===== GRAND STAGE 8: 忠義武聖・關聖帝君 (地獄) =====
    {
      order: 8, diffTag: '⭐⭐⭐⭐⭐ 地獄',
      themeName: '青龍偃月殿', shortTitle: '新春 8・忠義關聖帝君',
      title: '🏮 新春大關 8：春秋武聖・青龍偃月殿（10 連戰）',
      subtitle: '超絕地獄 10 波連戰！Wave 9 馬面冥將 → Wave 10 雙血 SSR 魔王【關聖帝君】（30% 掉卡）！',
      rewardLabel: '🎲 SSR 魔王【關聖帝君】30% ＋ 兵馬俑／巨靈神／牛頭馬面 ＋ 💎11 石',
      clearExp: 23500, firstStones: 11, repeatStones: 3,
      mobHp: 7000000, mobAtk: 58000, mobDef: 35000,
      w1: ['terracotta_general', 'sky_halberd'], w1Title: '玄甲兵馬 ＆ 火德槍衛', w1Sub: '地獄武聖試煉！先制強化盾＋燃燒×4＋鎖珠×3！', w1Obs: [{ kind: 'burn', count: 4 }, { kind: 'lock', count: 3 }],
      w2: ['juling_general', 'ox_head'], w2Title: '天罡巨靈 ＆ 業火牛頭', w2Obs: [{ kind: 'burn', count: 3 }, { kind: 'lock', count: 3 }], w2Skill: { name: '赤焰重壓', effects: [{ kind: 'burn', count: 4 }], desc: '點燃 4 顆燃燒珠！' },
      w3: 'terracotta_general', w3Name: '春秋古玉・玄甲兵馬大將', w3Obs: [{ kind: 'lock', count: 4 }],
      w4: ['wind_spirit', 'sea_yaksha'], w4Title: '山海風伯 ＆ 巡海夜叉', w4Obs: [{ kind: 'weather', count: 4 }, { kind: 'freeze', count: 3 }], w4Skill: { name: '風浪斬陣', effects: [{ kind: 'weather', count: 3 }, { kind: 'freeze', count: 3 }], desc: '降下 3 風化與 3 冰凍珠！' },
      w5: ['terracotta_general', 'ox_head'], w5Title: '古玉兵馬 ＆ 業火牛頭同生共死', w5Names: ['玄甲兵馬俑・古玉大將', '幽冥業火・牛頭阿傍'], w5Obs: [{ kind: 'burn', count: 4 }, { kind: 'lock', count: 3 }],
      w6: 'terracotta_general', w6Name: '八陣古玉・玄甲機神將', w6Obs: [{ kind: 'lock', count: 4 }], w6Shield: makeClearElShield('wood'),
      w7: ['juling_general', 'sky_halberd'], w7Title: '宣花巨靈 ＆ 赤甲槍衛', w7Obs: [{ kind: 'burn', count: 4 }, { kind: 'shock', count: 2 }], w7Skill: { name: '金斧火戟連斬', effects: [{ kind: 'burn', count: 3 }, { kind: 'lock', count: 4 }], desc: '點燃 3 燃燒珠並鎖定 4 顆珠！' },
      w8: 'terracotta_general', w8Name: '春秋武殿・古玉兵馬大將軍', w8Hp: 14500000, w8Obs: [{ kind: 'lock', count: 5 }], w8Shield: makePuzzleShield(PLRUNE, 'L型青龍陣拼圖盾'),
      w9: 'horse_face', w9Name: '寒泉鎖魂・馬面羅剎冥將', w9Hp: 29000000, w9Atk: 80000, w9Obs: [{ kind: 'lock', count: 5 }, { kind: 'freeze', count: 3 }], w9Shield: makeComboShield(7, '7+ Combo 冥河寒鐵盾'), w9Skill: { name: '羅剎鎖魂冰戟', effects: [{ kind: 'lock', count: 5 }, { kind: 'freeze', count: 3 }], desc: '鎖定 5 顆珠並凍結 3 顆珠！' },
      boss: {
        cardId: 'card_cny_guanyu', name: '忠義武聖・關聖帝君', shortName: '關聖帝君', element: 'wood', portrait: 'assets/cny_guanyu_cg.jpg?v=20270101_260',
        hp1: 54000000, atk1: 94000, def: 48000, hp2: 72000000, atk2: 114000, doubleStrike: true, breakCombo: 8,
        waveSub: '地獄雙血 SSR 魔王！P1 T型青龍拼圖盾＋燃燒×4 → P2 8+C 單刀裂地＋蓄力重斬 2.15×（30% 掉卡！）',
        initObs: [{ kind: 'burn', count: 4 }, { kind: 'lock', count: 4 }],
        shield1: makePuzzleShield(PTSEAL, 'T型青龍偃月拼圖盾'),
        bossSkills: [
          { name: '青龍單刀裂地', effects: [{ kind: 'lock', count: 4 }, { kind: 'burn', count: 3 }], desc: '鎖定 4 顆符石並點燃 3 顆燃燒珠！' },
          { name: '過關斬將霸氣鎖', effects: [{ kind: 'lock', count: 5 }, { kind: 'weather', count: 3 }], desc: '鎖定 5 顆符石並降下 3 顆風化珠！' }
        ],
        p2Banner: '武聖浩然正氣貫霄・青龍偃月真身破軍!!',
        shield2: makeComboShield(8, '8+ Combo 青龍武聖盾'),
        p2Skill: { name: '春秋義斬焚天鎖', effects: [{ kind: 'lock', count: 5 }, { kind: 'burn', count: 4 }], desc: '鎖定 5 顆珠並點燃 4 顆燃燒珠！' }
      }
    },

    // ===== GRAND STAGE 9: 黑金・玄壇武財神 趙公明 (夢魘) =====
    {
      order: 9, diffTag: '⭐⭐⭐⭐⭐ 夢魘',
      themeName: '武財神金殿', shortTitle: '新春 9・黑金趙公明',
      title: '👑 新春大關 9：五路玄壇・武財神金殿（10 連戰）',
      subtitle: '夢魘級 10 波決戰！Wave 9 SSR 九天雷公尊者 → Wave 10 雙血黑金魔王【趙公明】（30% 掉黑金！）',
      rewardLabel: '👑 黑金魔王【趙公明】30% ＋ 雷公／黑白無常 SSR 25% ＋ 首通 💎12 石',
      clearExp: 29000, firstStones: 12, repeatStones: 4,
      mobHp: 9000000, mobAtk: 66000, mobDef: 42000,
      w1: ['ox_head', 'sky_halberd'], w1Title: '業火牛頭 ＆ 赤甲槍衛', w1Sub: '夢魘級啟幕！先制爆竹燃燒×5＋強化符石盾！', w1Obs: [{ kind: 'burn', count: 5 }],
      w2: ['sky_halberd', 'thunder_god'], w2Title: '火德天兵 ＆ 九天雷公', w2Obs: [{ kind: 'burn', count: 4 }, { kind: 'shock', count: 2 }], w2Skill: { name: '爆竹天雷雨', effects: [{ kind: 'burn', count: 4 }, { kind: 'shock', count: 2 }], desc: '點燃 4 燃燒珠並降下 2 電擊珠！' },
      w3: 'juling_general', w3Name: '玄壇鎮殿・天罡巨靈神將', w3Obs: [{ kind: 'burn', count: 4 }, { kind: 'lock', count: 3 }],
      w4: ['heibai_wuchang', 'ox_head'], w4Title: '黑白無常 ＆ 業火牛頭', w4Obs: [{ kind: 'obscure', count: 5 }, { kind: 'burn', count: 3 }], w4Skill: { name: '陰陽業火封', effects: [{ kind: 'obscure', count: 4 }, { kind: 'lock', count: 3 }], desc: '施加 4 迷霧並鎖定 3 顆珠！' },
      w5: ['juling_general', 'thunder_god'], w5Title: '巨靈神 ＆ 九天雷公同生共死', w5Names: ['天罡巨靈神將', '九天雷公鬼神'], w5Obs: [{ kind: 'shock', count: 3 }, { kind: 'lock', count: 4 }],
      w6: 'sky_halberd', w6Name: '南天火德・赤焰統帥', w6Obs: [{ kind: 'burn', count: 4 }], w6Shield: makeClearElShield('fire'),
      w7: ['terracotta_general', 'star_dragon_guard'], w7Title: '古玉機關 ＆ 星宿龍衛', w7Obs: [{ kind: 'lock', count: 4 }, { kind: 'weather', count: 3 }], w7Skill: { name: '玄甲星鎖', effects: [{ kind: 'lock', count: 5 }, { kind: 'weather', count: 2 }], desc: '鎖定 5 顆珠並生成 2 風化珠！' },
      w8: 'star_dragon_guard', w8Name: '玄壇金庫・玄墨天龍統領', w8Hp: 18500000, w8Obs: [{ kind: 'obscure', count: 5 }, { kind: 'burn', count: 3 }], w8Shield: makeMonoShield(7),
      w9: 'thunder_god', w9Name: '九天雷公・雷鼓天罰尊者', w9Hp: 38000000, w9Atk: 90000, w9Obs: [{ kind: 'shock', count: 3 }, { kind: 'burn', count: 3 }], w9Shield: makeComboShield(8, '8+ Combo 九霄雷鼓盾'), w9Skill: { name: '六面雷鼓滅世殛', effects: [{ kind: 'shock', count: 3 }, { kind: 'lock', count: 4 }], desc: '降下 3 電擊珠並鎖定 4 顆符石！' },
      boss: {
        cardId: 'card_cny_wealth_god', name: '玄壇武財神・趙公明', shortName: '黑金・趙公明', element: 'fire', portrait: 'assets/cny_wealth_god_cg.jpg?v=20270101_260',
        hp1: 72000000, atk1: 106000, def: 58000, hp2: 96000000, atk2: 128000, cdMax2: 1, doubleStrike: true, breakCombo: 8,
        waveSub: '夢魘雙血黑金魔王！P1 火全消盾＋燃燒×5＋電擊×2 → P2 8+C＋CD1 雙連擊（30% 掉黑金趙公明！）',
        initObs: [{ kind: 'burn', count: 5 }, { kind: 'shock', count: 2 }],
        shield1: makeClearElShield('fire'),
        bossSkills: [
          { name: '九節金鞭震天火', effects: [{ kind: 'burn', count: 5 }, { kind: 'shock', count: 2 }], desc: '點燃 5 顆爆竹燃燒珠並降下 2 顆電擊珠！' },
          { name: '玄壇黑虎焚城', effects: [{ kind: 'burn', count: 4 }, { kind: 'lock', count: 4 }], desc: '點燃 4 燃燒珠並鎖定 4 顆符石！' }
        ],
        p2Banner: '五路武財神金鞭解放・萬兩真火焚盡八荒!!',
        shield2: makeComboShield(8, '8+ Combo 黃金萬兩武神盾'),
        p2Skill: { name: '玄壇天火金鞭連擊', effects: [{ kind: 'burn', count: 5 }, { kind: 'lock', count: 4 }, { kind: 'shock', count: 2 }], desc: '降下 5 燃燒、4 鎖珠與 2 電擊珠！' }
      }
    },

    // ===== GRAND STAGE 10: 黑金・九天至尊 玉皇大帝 (+ Wave 9 雙血四翼滅世年獸王!) =====
    {
      order: 10, diffTag: '👑 終焉夢魘',
      themeName: '昊天玉皇宮', shortTitle: '新春 10・黑金玉皇大帝',
      title: '👑 新春大關 10：凌霄九天・昊天玉皇宮（終極 10 連戰）',
      subtitle: '終焉夢魘 10 連戰！Wave 9 雙血四翼魔化【滅世年獸王】→ Wave 10 雙血黑金天帝【玉皇大帝】各 30% 掉卡！',
      rewardLabel: '👑 黑金【玉皇大帝】＆【年獸王】各 30% ＋ 稱號 ＋ 首通 💎15 石！',
      clearExp: 38000, firstStones: 15, repeatStones: 5,
      mobHp: 11500000, mobAtk: 75000, mobDef: 50000,
      w1: ['sky_halberd', 'juling_general'], w1Title: '南天門御前雙天將', w1Sub: '終焉夢魘啟幕！強化盾＋燃燒×4＋鎖珠×3！', w1Obs: [{ kind: 'burn', count: 4 }, { kind: 'lock', count: 3 }],
      w2: ['sea_yaksha', 'thunder_god'], w2Title: '東海夜叉 ＆ 九天雷公', w2Obs: [{ kind: 'freeze', count: 4 }, { kind: 'shock', count: 2 }], w2Skill: { name: '天海雷濤', effects: [{ kind: 'freeze', count: 3 }, { kind: 'shock', count: 2 }], desc: '凍結 3 顆珠並降下 2 電擊珠！' },
      w3: 'thunder_god', w3Name: '九天雷公・神霄先鋒將', w3Obs: [{ kind: 'shock', count: 3 }, { kind: 'lock', count: 3 }],
      w4: ['heibai_wuchang', 'star_dragon_guard'], w4Title: '黑白無常 ＆ 星宿龍衛', w4Obs: [{ kind: 'obscure', count: 5 }, { kind: 'lock', count: 4 }], w4Skill: { name: '凌霄鎖魂陣', effects: [{ kind: 'obscure', count: 4 }, { kind: 'lock', count: 4 }], desc: '施加 4 迷霧並鎖定 4 顆符石！' },
      w5: ['juling_general', 'thunder_god'], w5Title: '凌霄天罡雷部雙護法', w5Names: ['天罡巨靈神將・金甲尊', '九天雷公・連鼓天罰尊'], w5Obs: [{ kind: 'shock', count: 3 }, { kind: 'lock', count: 4 }],
      w6: 'terracotta_general', w6Name: '九天御前・古玉玄甲神機', w6Obs: [{ kind: 'weather', count: 4 }], w6Shield: { type: 'elements', elements: ['water', 'fire', 'wood', 'light', 'dark'], label: '五屬結界光環盾', desc: '須於同回合消除水・火・木・光・暗五種屬性符石方可破防！' },
      w7: ['heibai_wuchang', 'sky_halberd'], w7Title: '無常雙煞 ＆ 赤甲天兵', w7Obs: [{ kind: 'burn', count: 4 }, { kind: 'obscure', count: 4 }], w7Skill: { name: '天門陰陽劫', effects: [{ kind: 'burn', count: 4 }, { kind: 'obscure', count: 4 }], desc: '點燃 4 燃燒珠並施加 4 迷霧珠！' },
      w8: 'star_dragon_guard', w8Name: '凌霄星宿龍衛・二十八宿大統領', w8Hp: 24000000, w8Obs: [{ kind: 'obscure', count: 5 }, { kind: 'lock', count: 4 }], w8Shield: makePuzzleShield(PTSEAL, 'T型二十八宿拼圖盾'),
      customW9: {
        waveNum: 9,
        title: '🔥 終極雙血小魔王（Wave 9/10）：赤焰太歲・滅世年獸王',
        subtitle: '雙血四翼魔化暴走！P1 7+C 歲煞盾（4,500萬）→ 二段四翼魔化 P2 8+C（6,000萬，30% 掉【年獸王 SSR】！）',
        initialObstacles: [{ kind: 'burn', count: 5 }, { kind: 'weather', count: 3 }],
        enemies: [
          {
            id: 'cny10_w9_nian_boss',
            cardId: 'card_cny_nian_boss',
            name: '赤焰太歲・滅世年獸王',
            race: '太古年獸',
            element: 'fire',
            hp: 45000000,
            atk: 88000,
            def: 52000,
            cdMax: 2,
            cd: 2,
            isSoloGiant: true,
            isMiniBoss: true,
            isBoss: true,
            canEnrage: true,
            escalatingFury: true,
            doubleStrike: true,
            dropChance: CNY_DEITY_DROP,
            canCharge: true,
            chargeEvery: 2,
            breakCombo: 8,
            portrait: 'assets/cny_nian_boss_cg.jpg?v=20270101_260',
            shield: makeComboShield(7, '7+ Combo 太歲紅蓮盾'),
            bossSkills: [
              { name: '除夕萬響滅世爆竹', effects: [{ kind: 'burn', count: 5 }, { kind: 'weather', count: 3 }], desc: '點燃 5 顆爆竹燃燒珠與 3 顆風化珠！' },
              { name: '太歲震地冰火咆哮', effects: [{ kind: 'freeze', count: 4 }, { kind: 'lock', count: 4 }], desc: '凍結 4 顆珠並鎖定 4 顆符石！' }
            ],
            phase2: {
              hp: 60000000,
              atk: 108000,
              cdMax: 1,
              banner: '赤焰太歲暴走・四翼滅世年獸真身覺醒!!',
              shield: makeComboShield(8, '8+ Combo 滅世四翼狂怒盾'),
              skill: { name: '滅世紅蓮爆竹雷雨', effects: [{ kind: 'burn', count: 5 }, { kind: 'shock', count: 2 }, { kind: 'freeze', count: 2 }], desc: '點燃 5 顆燃燒、2 顆電擊與 2 顆冰凍珠！' }
            },
            desc: '天帝殿前最終雙血魔獸！二段四翼魔化暴走變身，擊破約 30% 機率掉落【赤焰年獸王 SSR】！'
          }
        ]
      },
      boss: {
        cardId: 'card_cny_jade_emperor', name: '九天至尊・玉皇大帝', shortName: '黑金・玉皇大帝', element: 'light', portrait: 'assets/cny_jade_emperor_cg.jpg?v=20270101_260',
        hp1: 98000000, atk1: 122000, def: 72000, hp2: 135000000, atk2: 148000, cdMax2: 1, doubleStrike: true, breakCombo: 8,
        waveSub: '終焉夢魘雙血黑金天帝！P1 五屬天庭聖盾（9,800萬）→ P2 終焉黑白棋盾 8+C（1.35億・30% 掉黑金玉皇大帝！）',
        initObs: [{ kind: 'lock', count: 4 }, { kind: 'freeze', count: 3 }, { kind: 'shock', count: 2 }],
        shield1: { type: 'elements', elements: ['water', 'fire', 'wood', 'light', 'dark'], label: '五屬天庭聖盾', desc: '須於同回合消除水・火・木・光・暗五種屬性符石方可破防！' },
        bossSkills: [
          { name: '昊天玉璽降雷罰', effects: [{ kind: 'lock', count: 4 }, { kind: 'freeze', count: 3 }, { kind: 'shock', count: 2 }], desc: '降下 4 鎖珠、3 冰凍與 2 電擊珠！' },
          { name: '九霄星宿鎮乾坤', effects: [{ kind: 'obscure', count: 5 }, { kind: 'weather', count: 3 }], desc: '降下 5 迷霧與 3 風化珠！' }
        ],
        p2Banner: '昊天聖諭臨凡・九天至尊終焉神威全開!!',
        shield2: makeMonoShield(8, '終焉昊天黑白棋盾（8+C）'),
        p2Skill: { name: '天官終焉萬象劫', effects: [{ kind: 'lock', count: 4 }, { kind: 'burn', count: 3 }, { kind: 'freeze', count: 2 }, { kind: 'shock', count: 2 }], desc: '降下 4 鎖珠、3 燃燒、2 冰凍與 2 電擊珠！' }
      }
    }
  ];

  NS.CNY_EVENT_STAGES = CNY_10STAGE_BLUEPRINTS.map(buildCny10WaveStage);

  // Register all 10 CNY stages directly into NS.SPECIAL_STAGES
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
    // Inject a 40% chance bonus Golden Fortune Ram encounter on non-boss waves (Wave 2 / 4 / 6) of all 10 CNY stages!
    maybeInjectGoldenRam(stage, waveIdx, baseEnemies) {
      if (!stage || !stage.isCnyEvent || !Array.isArray(baseEnemies)) return { injected: false, enemies: baseEnemies };
      // Only on Wave 2, 4, or 6 (indices 1, 3, 5), and NEVER override Wave 9/10 Main Deity/Boss or fixed Golden Ram wave!
      if (waveIdx !== 1 && waveIdx !== 3 && waveIdx !== 5) return { injected: false, enemies: baseEnemies };
      if (baseEnemies.some((e) => e && (e.isGoldenRam || e.cardId === 'card_cny_golden_ram' || e.isBoss || e.isMiniBoss || (NS.CNY_MAIN_DEITY_IDS && NS.CNY_MAIN_DEITY_IDS.has(e.cardId))))) {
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
        portrait: 'assets/cny_golden_ram_cg.jpg?v=20270101_260',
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
          const stoneTable = [0, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15];
          const matTable   = [0, 0, 2, 3, 4, 5, 6, 7, 8, 10, 12];
          if (stoneTable[st.order]) NS.CardAscension.addStones(stoneTable[st.order]);
          if (matTable[st.order]) NS.CardAscension.addCraftMats(matTable[st.order]);
          const allCleared = NS.CNY_EVENT_STAGES.every((x) => !!clears[x.id]);
          if ((st.order === 10 || allCleared) && NS.Achievements) {
            NS.Achievements.equipTitle('天官賜福・歲除英雄');
          }
        }
        if (NS.showToast) {
          NS.showToast(`🏮 制霸【${st.shortTitle}】10 連戰！獲得首通魔法石與海量昇華／龍刻素材！`, 'gold', 3800);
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
        case 'cny_jade_judgment': {
          game.buffs.ignoreDef = true;
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'enhanced', 'combo', 'monochrome', 'puzzle', 'clear_all_el'];
          game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.8);
          game.enemies.forEach((e) => {
            if (e && e.alive) {
              e.cd = Math.min(9, (e.cd || 1) + 3);
              e.debuffs = e.debuffs || {};
              e.debuffs.vulnerable = { turns: 2, value: 0.50 };
              e.debuffs.armor_break = { turns: 2, value: 0.50 };
            }
          });
          game._renderEnemies();
          await game._dealSkillDirectDamage('light', Math.round((hero.atk || 3180) * 100), true);
          game.log('🐉 【昊天龍威・十方裁決】無視五大護盾與防禦！100x 光屬天罰直傷、敵全體 CD +3＋易傷/破甲 +50%(2T)、全隊 2.8x！', 'gold');
          return true;
        }
        case 'cny_jade_eternity': {
          game.hp = game.maxHp;
          game._updateHpBar();
          game.buffs.damageReduction = Math.max(game.buffs.damageReduction || 0, 0.80);
          game.buffs.bonusCombo = (game.buffs.bonusCombo || 0) + 3;
          game.partyStatuses = game.partyStatuses || {};
          game.partyStatuses.shield_wall = { turns: 2, value: 0.80 };
          game.partyStatuses.combo_add = { turns: 2, value: 3 };
          game.partyStatuses.double_strike = { turns: 2 };
          game.heroes.forEach((h) => {
            if (h && h !== hero && h.cd > 0) h.cd = Math.max(0, h.cd - 2);
          });
          game.resonanceCharge = Math.min(100, (game.resonanceCharge || 0) + 50);
          if (typeof game._updateResonanceUi === 'function') game._updateResonanceUi();
          game._renderParty();
          if (typeof b.activateFreeArrange === 'function') b.activateFreeArrange(10.0);
          game.log('☯ 【紫微歸元・萬象長生】10 秒自由排珠、回滿＋80% 減傷 2T、隊友 CD -2、龍刻 +50%＋2T 加 3C 與雙倍追打！', 'heal');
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
        case 'cny_wealth_basin': {
          b.purifyBoardHazards('heart');
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'enhanced', 'combo', 'monochrome'];
          game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.6);
          game.buffs.timeBonus = (game.buffs.timeBonus || 0) + 4;
          game._syncMoveTimeUi();
          game.hp = game.maxHp;
          game._updateHpBar();
          const elsBasin = ['fire', 'light', 'heart', 'water', 'wood', 'dark'];
          await b.transformOrbs(() => true, (orb, r, c) => {
            orb.type = elsBasin[(r * 3 + c) % 6];
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          game.log('🪙 【招財進寶・聚寶天降】淨化全障、無視強化/連擊/黑白盾、五屬聚寶強化陣、回滿 100% HP＋全隊 2.6x＋轉珠 +4s！', 'gold');
          return true;
        }
        case 'cny_wealth_tiger': {
          game.buffs.ignoreDef = true;
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'puzzle'];
          game.buffs.damageReduction = Math.max(game.buffs.damageReduction || 0, 0.70);
          game.partyStatuses = game.partyStatuses || {};
          game.partyStatuses.shield_wall = { turns: 2, value: 0.70 };
          game.enemies.forEach((e) => {
            if (e && e.alive) {
              e.debuffs = e.debuffs || {};
              e.debuffs.vulnerable = { turns: 2, value: 0.40 };
              e.debuffs.armor_break = { turns: 2, value: 0.40 };
            }
          });
          game.heroes.forEach((h) => {
            if (h && h !== hero && h.cd > 0) h.cd = Math.max(0, h.cd - 2);
          });
          game.resonanceCharge = Math.min(100, (game.resonanceCharge || 0) + 45);
          if (typeof game._updateResonanceUi === 'function') game._updateResonanceUi();
          game._renderParty();
          await game._dealSkillDirectDamage('fire', Math.round((hero.atk || 3480) * 88), true);
          game.log('🐯 【黑虎咆哮・五路封神】無視拼圖與防禦！88x 火屬怒轟、敵破甲易傷 +40%(2T)、隊友 CD -2、龍刻 +45%＋70% 減傷 2T！', 'gold');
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
            if (h && h !== hero && h.cd > 0) h.cd = Math.max(0, h.cd - 2);
          });
          game.buffs.timeBonus = (game.buffs.timeBonus || 0) + 4;
          game.buffs.lightBoost = Math.max(game.buffs.lightBoost || 1, 1.9);
          game._syncMoveTimeUi();
          await b.transformOrbs((_, r) => r === NS.BOARD_ROWS - 1, (orb) => { orb.type = 'light'; orb.enhanced = true; b.clearOrbObstacles(orb); });
          game._renderParty();
          game.log('📜 【魁星點斗・金榜題名】全體隊友 CD -2、轉珠 +4 秒、底排轉光強化＋光屬 1.9x！', 'gold');
          return true;
        }
        // ==================== NEW BLACK-GOLD SECOND ULTIMATES (No.123–127) ====================
        case 'cny_mazu_lantern': {
          game.buffs.ignoreDef = true;
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'puzzle', 'enhanced'];
          game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.6);
          game.buffs.bonusCombo = (game.buffs.bonusCombo || 0) + 2;
          game.partyStatuses = game.partyStatuses || {};
          game.partyStatuses.combo_add = { turns: 2, value: 2 };
          await b.transformOrbs(() => true, (orb, r, c) => {
            orb.type = ((r + c) % 2 === 0) ? 'water' : 'heart';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          await game._dealSkillDirectDamage('water', Math.round((hero.atk || 2960) * 55), true);
          game.log('🏮 【黑金・紅燈破浪】無視拼圖/強化盾！55x 水直傷、水心全強化交錯陣、全隊 2.6x 並 2T 加 2C！', 'gold');
          return true;
        }
        case 'cny_guanyu_dragon': {
          game.buffs.ignoreDef = true;
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'enhanced', 'combo', 'clear_all_el'];
          game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.8);
          game.partyStatuses = game.partyStatuses || {};
          game.partyStatuses.double_strike = { turns: 2 };
          game.resonanceCharge = Math.min(100, (game.resonanceCharge || 0) + 35);
          if (typeof game._updateResonanceUi === 'function') game._updateResonanceUi();
          await game._dealSkillDirectDamage('wood', Math.round((hero.atk || 3520) * 90), true);
          game.log('🐉 【黑金・五關斬將】無視強化/Combo/全消盾！90x 木屬霸斬、全隊 2.8x＋2T 雙倍追打＋龍刻 +35%！', 'gold');
          return true;
        }
        case 'cny_zhongkui_seal': {
          game.buffs.ignoreDef = true;
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'enhanced', 'monochrome', 'puzzle'];
          game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.6);
          game.enemies.forEach((e) => {
            if (e && e.alive) {
              e.debuffs = e.debuffs || {};
              e.debuffs.vulnerable = { turns: 2, value: 0.45 };
              e.debuffs.armor_break = { turns: 2, value: 0.45 };
            }
          });
          await b.transformOrbs((_, r, c) => r === 0 || r === NS.BOARD_ROWS - 1 || c === 0 || c === NS.BOARD_COLS - 1, (orb, r) => {
            orb.type = (r === 0 || r === NS.BOARD_ROWS - 1) ? 'dark' : 'light';
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          await game._dealSkillDirectDamage('dark', Math.round((hero.atk || 3360) * 80), true);
          game.log('⚔ 【黑金・陰陽定鼎】無視強化/黑白/拼圖/防禦！80x 暗屬直傷、易傷 +45% (2T)、暗光強化陣＋全隊 2.6x！', 'gold');
          return true;
        }
        case 'cny_guanyin_lotus': {
          b.purifyBoardHazards('heart');
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'combo', 'monochrome', 'enhanced'];
          game.buffs.damageReduction = Math.max(game.buffs.damageReduction || 0, 0.80);
          game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.4);
          game.partyStatuses = game.partyStatuses || {};
          game.partyStatuses.shield_wall = { turns: 2, value: 0.80 };
          game.hp = game.maxHp;
          game._updateHpBar();
          game.heroes.forEach((h) => {
            if (h && h !== hero && h.cd > 0) h.cd = Math.max(0, h.cd - 2);
          });
          game._renderParty();
          game.log('🪷 【黑金・無量星蓮】淨化全障、無視連擊/黑白/強化盾、回滿＋80% 減傷 2T、隊友 CD -2、全隊 2.4x！', 'heal');
          return true;
        }
        case 'cny_wenchang_constellation': {
          game.buffs.ignoreShieldTypes = [...(game.buffs.ignoreShieldTypes || []), 'puzzle', 'monochrome', 'enhanced'];
          game.buffs.bonusCombo = (game.buffs.bonusCombo || 0) + 3;
          game.buffs.timeBonus = (game.buffs.timeBonus || 0) + 5;
          game.buffs.teamAtkBoost = Math.max(game.buffs.teamAtkBoost || 1, 2.6);
          game._syncMoveTimeUi();
          const els5 = ['water', 'fire', 'wood', 'light', 'dark', 'heart'];
          await b.transformOrbs(() => true, (orb, r, c) => {
            orb.type = els5[(r * 2 + c) % 6];
            orb.enhanced = true;
            b.clearOrbObstacles(orb);
          });
          game.log('📜 【黑金・北斗星陣】無視拼圖/黑白/強化盾、五屬全強化星陣、+3C、轉珠 +5 秒＋全隊 2.6x！', 'gold');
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
