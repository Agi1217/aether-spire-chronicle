/* =========================================================================
   Aether Spire - 30 New Enemy Character Cards Expansion (No.091 - No.120)
   - 5 Elements x 6 Distinct Multi-Race Enemy Characters = 30 New Cards!
   - Total Compendium expands cleanly: 90 -> 120 Playable & Capturable Cards!
   - Distributed across Chapters 1 - 10 (3 New Thematic Enemies per Chapter!)
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const Art = NS.ExpansionArt;
  const MOB_POOL = NS.MOB_POOL;

  const NEW_30_EXTRA_MOBS = [
    // ==================== WATER (6: No.091 - No.096) ====================
    {
      key: 'frost_mage', id: 'card_mob_frost_mage', name: '極冰魔導師・格蕾絲', short: '極冰魔導師',
      race: '人族', el: 'water', arch: 'witch', rarity: 'SR 魔導', chapterIdx: 4, stageSlots: [1, 4, 7],
      atkStyle: 'magic_bubble',
      origin: '凍結星海・極冰宮廷魔導師',
      bio: '掌管冰晶魔杖與永凍法典的人族女魔導師，舉手投足間冰雪星陣隨之綻放。',
      story: '格蕾絲曾是北境冰宮最年輕的首席魔導師，為了封印暴走的星海潮汐而獨自走入第五封印。她以冰晶魔力築起防線，靜候能與她並肩擊退深淵海皇的召喚師。',
      skill: { name: '極冰星陣凍結', effects: [{ kind: 'freeze', count: 3 }], desc: '詠唱極冰咒文凍結 3 顆❄冰凍符石！' },
      cardSkills: [
        { id: 'thor_order_board', icon: '❄', name: '極冰星陣重排', tag: '高Combo陣', desc: '將盤面重排為光水心強化高連擊星陣！' },
        { id: 'mob_to_water', icon: '💧', name: '霜晶轉水', tag: '轉水強化', desc: '淨化障礙並轉化火珠為水強化符石！' }
      ],
      desc: '身披銀藍冰晶法袍的宮廷女魔導師，法杖頂端懸浮著永不融化的極冰星核。'
    },
    {
      key: 'abyss_diver', id: 'card_mob_abyss_diver', name: '深海機甲潛航兵・諾提勒斯', short: '深海潛航機',
      race: '機械族', el: 'water', arch: 'mech', rarity: 'SR 機械', chapterIdx: 5, stageSlots: [0, 3, 6],
      atkStyle: 'laser_cannon',
      origin: '浮空機械神都・深淵潛航機兵',
      bio: '專為極限水壓打造的蒸汽青銅重裝潛航機神，雙臂搭載高壓水刀激光炮。',
      story: '諾提勒斯原為古代文明用來探勘星海海溝的深潛機兵，裝甲歷經千年海水侵蝕卻依舊堅不可摧。當機械神都啟動防衛系統時，它自深海港灣破水而出。',
      skill: { name: '高壓水雷射鎖', effects: [{ kind: 'shock', count: 2 }, { kind: 'lock', count: 2 }], desc: '發射高壓水雷射施加 2 顆⚡電擊與 2 顆⛓鎖定！' },
      cardSkills: [
        { id: 'new_armor_shield', icon: '🛡', name: '深潛壓艙裝甲', tag: '50%減傷', desc: '展開 50% 減傷護盾並淨化全盤障礙！' },
        { id: 'thor_thunder_strike', icon: '☄', name: '高壓水炮殲擊', tag: '28倍水直傷', desc: '對全體敵人造成 28 倍無視防禦水屬直傷！' }
      ],
      desc: '重型深海探索機甲，面罩透出深藍探照燈光，雙臂可噴射超高壓水雷射。'
    },
    {
      key: 'frost_mammoth', id: 'card_mob_frost_mammoth', name: '寒霜巨象霸主・猛獁王', short: '寒霜猛獁王',
      race: '獸類', el: 'water', arch: 'beast', rarity: 'SR 巨獸', chapterIdx: 4, stageSlots: [2, 5, 8],
      atkStyle: 'claw',
      origin: '極北冰原・太古冰川巨象',
      bio: '披覆冰川晶甲與巨型寒冰長牙的遠古猛獁獸王，踏步便足以震裂冰原。',
      story: '沉眠於萬年凍土之下的太古獸王，被凍結星海的異變喚醒。牠以龐大身軀守護著冰原古獸群，唯有展現壓倒性力量者能贏得這頭冰霜巨獸的敬重。',
      skill: { name: '冰川踐踏急凍', effects: [{ kind: 'freeze', count: 2 }, { kind: 'time_penalty', amount: 1.5 }], desc: '重踏凍結 2 顆❄珠並壓縮轉珠 -1.5 秒！' },
      cardSkills: [
        { id: 'thor_full_water', icon: '🐘', name: '猛獁冰原全水', tag: '全水・+3秒', desc: '全盤轉為水強化符石並延長轉珠 +3 秒！' },
        { id: 'new_armor_shield', icon: '❄', name: '萬年冰甲盾', tag: '50%減傷', desc: '啟動 50% 符石減傷護盾！' }
      ],
      desc: '巨牙閃耀極光寒氣的太古猛獁霸主，每一步皆令地面結霜碎裂。'
    },
    {
      key: 'shark_samurai', id: 'card_mob_shark_samurai', name: '滄海鮫人劍豪・藍浪', short: '鮫人劍豪',
      race: '海獸', el: 'water', arch: 'knight', rarity: 'SR 海獸', chapterIdx: 9, stageSlots: [0, 3, 6],
      atkStyle: 'sword_swing',
      origin: '星穹大海・滄浪劍道宗師',
      bio: '雙持波濤長刀的深海鮫人武士，一刀劈出如驚濤拍岸、水刃連斬不絕。',
      story: '藍浪生於萬米深海的鮫人武家，畢生追求「一刀斷浪」的極致水之劍道。聽聞星穹聖塔頂端匯聚天下強者，他背負名刀「蒼潮」千里赴戰。',
      skill: { name: '雙刀斷浪封鎖', effects: [{ kind: 'lock', count: 3 }], desc: '揮出雙重水刃鎖定 3 顆⛓鎖定符石！' },
      cardSkills: [
        { id: 'thor_thunder_strike', icon: '🗡', name: '蒼潮二天一流', tag: '28倍破防直傷', desc: '對全體敵人造成 28 倍無視防禦水直傷！' },
        { id: 'mob_to_water', icon: '🌊', name: '浪湧轉水', tag: '轉水強化', desc: '將火與障礙珠轉為水強化符石！' }
      ],
      desc: '身穿海藍浪紋羽織與珊瑚胴鎧的鯊魚人劍客，雙刀揮舞水花四濺。'
    },
    {
      key: 'mist_nymph', id: 'card_mob_mist_nymph', name: '幽泉霧靈花姬・阿庫婭', short: '霧靈花姬',
      race: '妖精類', el: 'water', arch: 'fairy_mob', rarity: 'R 妖精', chapterIdx: 8, stageSlots: [1, 4, 7],
      atkStyle: 'magic_bubble',
      origin: '翠星幻夢仙境・清泉霧靈',
      bio: '踏足星光睡蓮之上的清泉水妖精，能召喚無數虹彩治癒泡泡迷惑來敵。',
      story: '阿庫婭棲息於第九封印的鏡面靈泉之中，每逢月夜便會吹起蘊含星露的夢幻泡泡。雖然愛捉弄誤闖的旅人，但若認可對方，她的泉水便能治癒一切傷痕。',
      skill: { name: '幻泉泡泡迷霧', effects: [{ kind: 'obscure', count: 3 }, { kind: 'freeze', count: 1 }], desc: '飄散 3 顆🌑迷霧珠與 1 顆❄冰凍珠！' },
      cardSkills: [
        { id: 'elise_nature_grace', icon: '🫧', name: '星泉泡泡療癒', tag: '大回血・淨化', desc: '淨化全障礙並回復 45% 最大生命！' },
        { id: 'mob_to_water', icon: '💧', name: '靈泉轉水', tag: '轉水強化', desc: '將火與障礙珠轉為水強化珠！' }
      ],
      desc: '被發光水珠與睡蓮花瓣環繞的清泉妖精少女，笑聲如泉水般清脆。'
    },
    {
      key: 'ghost_captain', id: 'card_mob_ghost_captain', name: '冰淵亡靈船長・戴維', short: '亡靈船長',
      race: '不死鬼怪', el: 'water', arch: 'knight', rarity: 'R 不死', chapterIdx: 0, stageSlots: [2, 5, 7],
      atkStyle: 'laser_gun',
      origin: '灰燼海岸・幽靈船隊提督',
      bio: '身披破爛深海大衣的幽藍骷髏海盜船長，手持靈火魔銃統帥亡靈水手。',
      story: '傳說戴維的艦隊曾試圖橫渡星海尋找不老秘寶，卻連船帶人沉沒於血月寒霧之中。如今他仍揮舞彎刀與幽魂魔銃，在第一封印灰燼邊境巡航不休。',
      skill: { name: '幽魂寒霧砲擊', effects: [{ kind: 'obscure', count: 2 }, { kind: 'lock', count: 2 }], desc: '射出幽藍砲霧遮蔽 2 顆🌑珠並鎖定 2 顆珠！' },
      cardSkills: [
        { id: 'mob_to_water', icon: '⚓', name: '幽靈潮汐轉水', tag: '轉水強化', desc: '淨化障礙並轉化大量水強化符石！' },
        { id: 'thor_order_board', icon: '💀', name: '幽靈艦隊整列', tag: '高Combo陣', desc: '重排高連擊光水心強化陣！' }
      ],
      desc: '燃燒幽藍鬼火的骷髏提督，身後浮現冰霧繚繞的古代沉船船帆。'
    },

    // ==================== FIRE (6: No.097 - No.102) ====================
    {
      key: 'vulcan_mech', id: 'card_mob_vulcan_mech', name: '業火機神砲手・火神 Mk-IV', short: '火神機砲手',
      race: '機械族', el: 'fire', arch: 'mech', rarity: 'SR 機械', chapterIdx: 5, stageSlots: [1, 4, 7],
      atkStyle: 'laser_cannon',
      origin: '浮空機械神都・熔爐砲擊機神',
      bio: '胸口搭載微型恆星熔爐的重裝赤紅機甲，雙肩火神激光巨炮火力驚人。',
      story: '火神 Mk-IV 是機械神都最強的攻城殲滅機體，原本用於熔煉星塔外牆的隕鐵。失控後它將熔爐出力推向極限，以連綿不絕的紅蓮激光轟擊一切入侵者。',
      skill: { name: '熔爐超載砲火', effects: [{ kind: 'burn', count: 3 }, { kind: 'shock', count: 1 }], desc: '砲擊點燃 3 顆🔥燃燒珠與 1 顆⚡電擊珠！' },
      cardSkills: [
        { id: 'asura_full_fire', icon: '☄', name: '火神熔爐全火炮', tag: '全火・直傷', desc: '全盤轉為火強化符石並降下全體直傷！' },
        { id: 'mob_fire_fang', icon: '🔥', name: '雙肩高能灼擊', tag: '22倍火直傷', desc: '對全體敵人造成 22 倍無視防禦火直傷！' }
      ],
      desc: '披覆赤黑重甲與橙紅散熱翼的砲擊型機神，雙肩巨炮隨時待發。'
    },
    {
      key: 'scarlet_dancer', id: 'card_mob_scarlet_dancer', name: '紅蓮劍舞姬・緋紅', short: '紅蓮劍舞姬',
      race: '人族', el: 'fire', arch: 'fairy_mob', rarity: 'SR 劍姬', chapterIdx: 2, stageSlots: [1, 4, 7],
      atkStyle: 'sword_qi',
      origin: '赤焰古堡・炎舞流劍豪',
      bio: '以如舞蹈般華麗身法揮出赤紅月牙劍氣的東方女劍士，火舞所及烈焰漫天。',
      story: '緋紅出身於世代侍奉古火神殿的舞劍世家。當火山古堡遭炎龍王怒焰吞沒時，她選擇以華麗而不屈的炎之劍舞守住最後一座聖火祭壇。',
      skill: { name: '緋紅焰舞斬', effects: [{ kind: 'burn', count: 3 }], desc: '旋舞揮劍點燃 3 顆🔥燃燒符石！' },
      cardSkills: [
        { id: 'asura_x_slash', icon: '⚔', name: '紅蓮炎舞 X 劍氣', tag: 'X字火強化・1.6x', desc: '盤面排成 X 字火強化斬紋並火攻 1.6x！' },
        { id: 'new_twin_square_board', icon: '💃', name: '炎舞雙華方陣', tag: '雙2×2・補血', desc: '回復 30% HP 並排成火心雙 2×2 強化方陣！' }
      ],
      desc: '身著金紅流雲舞衣與熾焰飄帶的絕美劍姬，出劍如鳳凰展翼。'
    },
    {
      key: 'magma_rex', id: 'card_mob_magma_rex', name: '火山蜥蜴暴龍・雷克斯', short: '火山暴龍',
      race: '龍類', el: 'fire', arch: 'dragon', rarity: 'SR 古龍', chapterIdx: 2, stageSlots: [2, 5, 8],
      atkStyle: 'claw',
      origin: '赤焰古堡・熔岩原野暴君',
      bio: '背脊佈滿噴火黑曜石棘的太古火山霸王龍，狂暴撕咬與龍爪無人能擋。',
      story: '雷克斯是赤焰古堡最兇猛的地表捕食者，終日以熔岩結晶為食。據說連炎龍王巴哈姆特都曾讚賞這頭絕不退縮的赤紅暴龍，將外圍火山峽谷交予牠稱霸。',
      skill: { name: '暴龍地裂炎爪', effects: [{ kind: 'burn', count: 2 }, { kind: 'weather', count: 1 }], desc: '裂地引發 2 顆🔥燃燒與 1 顆🌪風化珠！' },
      cardSkills: [
        { id: 'mob_fire_fang', icon: '🦖', name: '暴龍熔岩碎咬', tag: '22倍破防直傷', desc: '對全體敵人造成 22 倍無視防禦火直傷！' },
        { id: 'asura_inferno_burst', icon: '🌋', name: '火山咆哮引爆', tag: '引爆・火落UP', desc: '引爆水木珠並 2 回合火珠掉落 UP！' }
      ],
      desc: '全身鱗甲間流淌著赤金岩漿脈紋的巨型火暴龍，吼聲震撼峽谷。'
    },
    {
      key: 'ember_sylph', id: 'card_mob_ember_sylph', name: '熾焰蝴蝶火精・菲歐娜', short: '熾焰火精',
      race: '妖精類', el: 'fire', arch: 'fairy_mob', rarity: 'R 妖精', chapterIdx: 7, stageSlots: [0, 3, 6],
      atkStyle: 'petal_arrow',
      origin: '黃金烈日焦土・熾焰蝶精',
      bio: '展開如琉璃火焰蝴蝶般雙翼的小巧火妖精，灑落火星與烈焰羽箭。',
      story: '菲歐娜誕生於太陽神殿永恆燭火的第一縷火花之中。個性活潑調皮的她最愛在焦土空中翩翩起舞，用閃耀的火星替旅人點亮黑夜，也會向敵人射出熾熱火箭。',
      skill: { name: '火蝶粉塵灼印', effects: [{ kind: 'burn', count: 2 }, { kind: 'obscure', count: 2 }], desc: '灑落火粉造成 2 顆🔥燃燒與 2 顆🌑迷霧！' },
      cardSkills: [
        { id: 'mob_to_fire', icon: '🦋', name: '火蝶轉焰', tag: '轉火強化', desc: '淨化燃燒並轉出大量火強化符石！' },
        { id: 'elise_nature_grace', icon: '✨', name: '暖焰祝福療癒', tag: '大回血・淨化', desc: '淨化全障礙並回復 45% 最大生命！' }
      ],
      desc: '雙翼如半透明金紅琉璃燃燒的火焰蝶精少女，周身火星飛舞。'
    },
    {
      key: 'inferno_mino', id: 'card_mob_inferno_mino', name: '冥炎牛頭戰鬼・米諾陶', short: '冥炎牛頭鬼',
      race: '魔族', el: 'fire', arch: 'golem', rarity: 'SR 魔將', chapterIdx: 2, stageSlots: [0, 3, 6],
      atkStyle: 'sword_swing',
      origin: '赤焰迷宮・煉獄巨斧戰鬼',
      bio: '雙角燃燒烈焰、手揮巨型熔岩戰斧的魔族狂戰士，一斧劈開天地。',
      story: '米諾陶曾守衛著赤焰古堡地底的炎魔迷宮，數百年間未嘗敗績。他崇敬任何敢於正面接下他巨斧重劈的對手，若能在亂戰中擊倒他，他便會奉上魔族最強的忠誠。',
      skill: { name: '煉獄巨斧震擊', effects: [{ kind: 'burn', count: 3 }, { kind: 'lock', count: 1 }], desc: '重斧劈下點燃 3 顆🔥珠並鎖定 1 顆珠！' },
      cardSkills: [
        { id: 'asura_x_slash', icon: '🪓', name: '戰鬼十字炎斧', tag: 'X字火陣・1.6x', desc: '排成 X 字火強化斬紋並火攻 1.6x！' },
        { id: 'asura_full_fire', icon: '🔥', name: '迷宮全火狂潮', tag: '全火強化', desc: '全盤轉為火強化符石並降下直傷！' }
      ],
      desc: '身披熔岩鎖鏈與黑鐵肩甲的牛頭魔族戰士，巨斧燃起白熾烈火。'
    },
    {
      key: 'solar_lion', id: 'card_mob_solar_lion', name: '太陽炎獅神獸・索爾', short: '太陽炎獅',
      race: '神獸', el: 'fire', arch: 'beast', rarity: 'SR 神獸', chapterIdx: 7, stageSlots: [1, 4, 7],
      atkStyle: 'flame',
      origin: '黃金烈日焦土・日冕神獅',
      bio: '金色鬃毛化作熊熊太陽日冕的傳說炎獅，咆哮間降下漫天烈焰流星。',
      story: '索爾是第八封印烈日焦土的太陽守護神獸，每日奔馳於地平線迎接晨曦升起。牠傲然俯瞰沙漠戰場，唯有心懷如太陽般炙熱勇氣的召喚師能讓牠俯首同行。',
      skill: { name: '日冕流星火雨', effects: [{ kind: 'burn', count: 4 }], desc: '降下太陽火雨點燃 4 顆🔥燃燒符石！' },
      cardSkills: [
        { id: 'asura_inferno_burst', icon: '🦁', name: '日冕烈焰爆發', tag: '引爆・火落UP', desc: '引爆水木珠並 2 回合火珠掉落 UP！' },
        { id: 'new_twin_square_board', icon: '☀', name: '炎獅日輪雙陣', tag: '雙2×2・補血', desc: '回復 30% HP 並排火心雙 2×2 強化方陣！' }
      ],
      desc: '周身環繞黃金太陽輪光與火炎鬃毛的王者神獅，氣勢威震八方。'
    },

    // ==================== WOOD (6: No.103 - No.108) ====================
    {
      key: 'elf_archer', id: 'card_mob_elf_archer', name: '古森精靈神射手・希爾薇', short: '精靈神射手',
      race: '精靈', el: 'wood', arch: 'fairy_mob', rarity: 'SR 精靈', chapterIdx: 1, stageSlots: [0, 3, 6],
      atkStyle: 'petal_arrow',
      origin: '翠葉迷森・銀葉神箭隊長',
      bio: '手持世界樹星木長弓的冷艷精靈遊俠，百步之外以翡翠靈箭精準貫穿敵心。',
      story: '希爾薇身為翠葉迷森的邊境守衛隊長，為了阻擋外來者驚擾受創的世界樹而張弓迎戰。一旦發現旅人懷抱淨化森林的真心，她的翡翠神箭將化為隊伍最銳利的掩護。',
      skill: { name: '翡翠連珠鎖箭', effects: [{ kind: 'lock', count: 3 }], desc: '連射三道翠箭釘鎖 3 顆⛓鎖定符石！' },
      cardSkills: [
        { id: 'new_wood_row6_strike', icon: '🏹', name: '神射手雙橫六箭雨', tag: '雙橫6・26倍直傷', desc: '造成 26 倍木直傷並排成雙橫六木強化陣！' },
        { id: 'elise_time_bloom', icon: '🌿', name: '森風疾走延時', tag: '轉珠+6秒・補血', desc: '轉珠時間 +6 秒並回復 30% HP！' }
      ],
      desc: '身披翡翠葉紋披風的精靈女射手，弓弦拉滿時綻放翠綠星花光芒。'
    },
    {
      key: 'thorn_knight', id: 'card_mob_thorn_knight', name: '翡翠荊棘魔騎士・索恩', short: '荊棘魔騎士',
      race: '人族', el: 'wood', arch: 'knight', rarity: 'SR 騎士', chapterIdx: 1, stageSlots: [1, 4, 7],
      atkStyle: 'pierce',
      origin: '翠葉迷森・薔薇荊棘騎士',
      bio: '身著纏繞活體荊棘與翡翠薔薇重鎧的古森騎士，手握螺旋荊棘長槍。',
      story: '索恩原是誓死守護精靈聖域的人類聖騎士，在迷森遭腐化之夜為了保護民眾而任由荊棘與鎧甲融合。雖然沉默寡言，但手中的長槍至今仍只為守護森林而刺出。',
      skill: { name: '薔薇荊棘突刺', effects: [{ kind: 'lock', count: 2 }, { kind: 'weather', count: 1 }], desc: '貫穿鎖定 2 顆⛓珠並捲起 1 顆🌪風化珠！' },
      cardSkills: [
        { id: 'new_armor_shield', icon: '🛡', name: '荊棘重鎧護盾', tag: '50%減傷', desc: '啟動 50% 符石減傷護盾並淨化盤面！' },
        { id: 'mob_full_wood', icon: '🌹', name: '薔薇全木衝鋒', tag: '全木強化', desc: '全盤轉為木強化符石！' }
      ],
      desc: '墨綠鋼甲上綻放著發光翠金薔薇與棘刺的沉默騎士，氣場森嚴。'
    },
    {
      key: 'moss_tortoise', id: 'card_mob_moss_tortoise', name: '太古森甲巨龜・蓋亞龜', short: '太古森甲龜',
      race: '神獸', el: 'wood', arch: 'golem', rarity: 'SR 神獸', chapterIdx: 8, stageSlots: [0, 3, 6],
      atkStyle: 'claw',
      origin: '翠星幻夢仙境・負山靈龜',
      bio: '龜甲上生長著古老翡翠森林與飛瀑神殿的千年巨龜，擁有鋼鐵般守護力。',
      story: '據說蓋亞龜每沉睡百年才會翻身一次，背上的古木與泉水孕育了無數小妖精。當仙境面臨危機，這座會行走的翡翠山嶽緩緩睜開碧金雙眼，為大地築起不破壁壘。',
      skill: { name: '山嶽靈脈鎖陣', effects: [{ kind: 'lock', count: 3 }, { kind: 'time_penalty', amount: 1.5 }], desc: '震地鎖定 3 顆⛓珠並減時 1.5 秒！' },
      cardSkills: [
        { id: 'elise_heart_shape', icon: '🐢', name: '靈龜大地愛心陣', tag: '心木強化陣', desc: '排成巨大愛心強化珠＋木強化外圍！' },
        { id: 'new_armor_shield', icon: '⛰', name: '負山磐石聖盾', tag: '50%減傷', desc: '展開 50% 減傷護盾並淨化全盤！' }
      ],
      desc: '巨型石苔龜殼上矗立著發光古樹與流水瀑布的太古神獸，雄偉壯觀。'
    },
    {
      key: 'venom_moth', id: 'card_mob_venom_moth', name: '幽林毒蝶女皇・莫菲斯', short: '毒蝶女皇',
      race: '蟲獸', el: 'wood', arch: 'insect', rarity: 'R 蟲獸', chapterIdx: 1, stageSlots: [2, 5, 8],
      atkStyle: 'magic_bubble',
      origin: '翠葉迷森・幻彩麟粉蟲皇',
      bio: '展開華麗翠紫眼紋巨翼的秘境巨蛾女皇，麟粉隨風化作迷幻彩霧與毒泡。',
      story: '莫菲斯盤踞於迷森最幽暗的螢光花谷，雙翼上猶如星空的翡翠眼紋令獵食者望而卻步。她對閃閃發光的魔法石有著莫名執著，常悄悄跟隨召喚師隊伍收集星塵。',
      skill: { name: '幻蝶毒霧麟粉', effects: [{ kind: 'obscure', count: 4 }], desc: '振翅灑下 4 顆🌑迷霧符石遮蔽視線！' },
      cardSkills: [
        { id: 'mob_to_wood', icon: '🦋', name: '幻鱗轉木', tag: '轉木強化', desc: '將水與障礙珠轉為木強化符石！' },
        { id: 'elise_nature_grace', icon: '🌿', name: '翠粉治癒之風', tag: '大回血・淨化', desc: '淨化全障礙並回復 45% 最大生命！' }
      ],
      desc: '雙翼閃爍翡翠與紫羅蘭螢光眼紋的秘境巨蛾女皇，鱗粉如星屑飛散。'
    },
    {
      key: 'wind_wyvern', id: 'card_mob_wind_wyvern', name: '疾風翠鱗翼龍・風神翼', short: '疾風翼龍',
      race: '龍類', el: 'wood', arch: 'dragon', rarity: 'SR 古龍', chapterIdx: 8, stageSlots: [2, 5, 8],
      atkStyle: 'sword_qi',
      origin: '翠星幻夢仙境・蒼風龍騎士領',
      bio: '雙翼如翡翠風刃般銳利的蒼林古龍，高空俯衝間斬出漫天翠綠風壓劍氣。',
      story: '風神翼翱翔於第九封印的極光雲海之上，速度之快連閃電都難以追及。牠最喜愛在暴風雨中展翼長嘯，與強者一較高下是牠千年以來唯一的樂趣。',
      skill: { name: '翡翠颶風風化', effects: [{ kind: 'weather', count: 2 }], desc: '振翼捲起 2 顆🌪風化符石阻礙路徑！' },
      cardSkills: [
        { id: 'new_wood_row6_strike', icon: '🐉', name: '風神翼雙橫六斬', tag: '雙橫6・26倍直傷', desc: '造成 26 倍木直傷並排雙橫六木強化陣！' },
        { id: 'mob_full_wood', icon: '🌪', name: '蒼風全木領域', tag: '全木強化', desc: '全盤轉為木強化符石！' }
      ],
      desc: '覆蓋流線型翠玉龍鱗與發光青風翼膜的疾速飛龍，疾風旋繞周身。'
    },
    {
      key: 'bone_druid', id: 'card_mob_bone_druid', name: '枯骨森靈德魯伊・莫爾', short: '枯骨德魯伊',
      race: '不死鬼怪', el: 'wood', arch: 'witch', rarity: 'R 不死', chapterIdx: 6, stageSlots: [0, 3, 6],
      atkStyle: 'clock_gear',
      origin: '永夜冥淵・枯木亡靈祭司',
      bio: '頭戴鹿角白骨面具的幽林死靈祭司，枯枝法杖間纏繞著翠綠冥魂鬼火。',
      story: '莫爾曾是遠古時代的森林大德魯伊，即使肉身化為枯骨，靈魂仍執著於在永夜冥淵中播種生命。在他眼中，枯萎與新生本就是自然輪迴的一體兩面。',
      skill: { name: '枯魂鎖林咒', effects: [{ kind: 'lock', count: 2 }, { kind: 'obscure', count: 2 }], desc: '召喚枯靈鎖定 2 顆珠並遮蔽 2 顆🌑珠！' },
      cardSkills: [
        { id: 'mob_to_wood', icon: '💀', name: '枯骨新生轉木', tag: '轉木強化', desc: '將水與障礙珠轉為木強化符石！' },
        { id: 'elise_time_bloom', icon: '🌿', name: '冥林延時祝禱', tag: '轉珠+6秒・補血', desc: '轉珠時間 +6 秒並回復 30% HP！' }
      ],
      desc: '身披苔蘚黑袍、佩戴巨大白骨鹿角面具的神秘亡靈祭司，手持翠火枯杖。'
    },

    // ==================== LIGHT (6: No.109 - No.114) ====================
    {
      key: 'holy_inquisitor', id: 'card_mob_holy_inquisitor', name: '聖堂審判修女・賽西莉亞', short: '審判修女',
      race: '人族', el: 'light', arch: 'angel_mob', rarity: 'SR 聖職', chapterIdx: 3, stageSlots: [0, 3, 6],
      atkStyle: 'pierce',
      origin: '蒼穹神殿・白銀審判聖女',
      bio: '手持發光星盤法典與白銀審判長槍的聖堂修女，以清冽聖光淨化一切邪祟。',
      story: '賽西莉亞自幼於雲端神殿研讀星穹聖典，堅信秩序與慈悲必須以利刃守護。面對踏上雲端階梯的亞瑟一行，她舉起白銀聖槍親手檢驗他們的信念是否純粹。',
      skill: { name: '白銀聖槍電網', effects: [{ kind: 'shock', count: 3 }], desc: '降下聖光雷槍施加 3 顆⚡電擊符石！' },
      cardSkills: [
        { id: 'arthur_holy_cross', icon: '✝', name: '審判聖光十字', tag: '十字光強化', desc: '盤面中央排成黃金十字光強化陣！' },
        { id: 'arthur_light_forge', icon: '✨', name: '聖典淨化鑄光', tag: '轉光・光1.4x', desc: '暗／障礙轉光強化並光攻 1.4x！' }
      ],
      desc: '身披白金聖殿修女服與鑲金聖紗的凜然少女，長槍閃耀純白聖輝。'
    },
    {
      key: 'astral_wolf', id: 'card_mob_astral_wolf', name: '星輝獨角神狼・阿斯特拉', short: '星輝神狼',
      race: '獸類', el: 'light', arch: 'beast', rarity: 'SR 神獸', chapterIdx: 3, stageSlots: [1, 4, 7],
      atkStyle: 'claw',
      origin: '蒼穹神殿・銀河巡天銀狼',
      bio: '額頭鑲嵌星晶獨角、披覆流銀星塵毛皮的天界神狼，奔馳於雲端星橋。',
      story: '阿斯特拉是追隨天界星辰誕生的光之孤狼，能在雲海上踏出閃耀銀河的足跡。牠以銳利星爪撕碎潛伏於雲端的虛空裂縫，是神殿最敏捷的守望者。',
      skill: { name: '星角閃電撲擊', effects: [{ kind: 'shock', count: 2 }, { kind: 'time_penalty', amount: 1.5 }], desc: '星閃施加 2 顆⚡電擊並壓縮轉珠 -1.5 秒！' },
      cardSkills: [
        { id: 'mob_light_nova', icon: '🐺', name: '星輝銀狼破曉擊', tag: '26倍光直傷', desc: '對全體敵人造成 26 倍無視防禦光直傷！' },
        { id: 'chronos_time_extend', icon: '🌟', name: '星橋極速延時', tag: '轉珠+8秒・回血', desc: '轉珠時間 +8 秒並回復 35% HP！' }
      ],
      desc: '純白銀毛間流轉著星河微光與黃金獨角的聖潔巨狼，雙目如星辰耀眼。'
    },
    {
      key: 'solar_dragon', id: 'card_mob_solar_dragon', name: '天界光翼龍神・索拉里斯', short: '光翼龍神',
      race: '龍類', el: 'light', arch: 'dragon', rarity: 'SR 古龍', chapterIdx: 9, stageSlots: [1, 4, 7],
      atkStyle: 'sword_qi',
      origin: '創世星穹之巔・白金聖光龍',
      bio: '披覆純白玉鱗與六道熾金光翼的傳說光龍，龍吟之聲如天界號角迴盪星宇。',
      story: '索拉里斯是守護第一百層星穹聖門的最後光龍衛士。牠曾見證創世古神築塔的瞬間，如今展翼立於星橋之上，迎接通過前九重試煉的傳奇召喚師。',
      skill: { name: '六翼星輝審判', effects: [{ kind: 'shock', count: 2 }, { kind: 'lock', count: 2 }], desc: '綻放光翼施加 2 顆⚡電擊與 2 顆⛓鎖定！' },
      cardSkills: [
        { id: 'arthur_full_light', icon: '🐉', name: '光翼龍神全盤聖光', tag: '全光強化', desc: '全盤 30 顆轉為光強化符石！' },
        { id: 'mob_light_nova', icon: '☀', name: '索拉里斯天界龍息', tag: '26倍光直傷', desc: '對全體敵人造成 26 倍無視防禦光直傷！' }
      ],
      desc: '閃耀象牙白龍鱗與六翼黃金光羽的神聖巨龍，周身聖環轉動。'
    },
    {
      key: 'halo_mech', id: 'card_mob_halo_mech', name: '光輪神機守衛・塞拉菲姆機', short: '光輪神機',
      race: '機械族', el: 'light', arch: 'mech', rarity: 'SR 機械', chapterIdx: 5, stageSlots: [2, 5, 8],
      atkStyle: 'laser_cannon',
      origin: '浮空機械神都・白金天輪機神',
      bio: '背後懸浮三層旋轉黃金光輪的純白高階機神，能齊射精準星光軌道雷射。',
      story: '塞拉菲姆機是仿照六翼熾天使打造的古代最高規格守護機兵，機身以白金合金與光學水晶鑄成，每一道光輪皆能瞬間鎖定戰場所有目標。',
      skill: { name: '三輪星光軌道砲', effects: [{ kind: 'shock', count: 3 }, { kind: 'lock', count: 1 }], desc: '齊射施加 3 顆⚡電擊與 1 顆⛓鎖定！' },
      cardSkills: [
        { id: 'chronos_frame_array', icon: '⚙', name: '光輪外框星光陣', tag: '外框18光珠', desc: '外圈 18 格光強化框住高連擊核心！' },
        { id: 'new_armor_shield', icon: '🛡', name: '天輪光盾防壁', tag: '50%減傷', desc: '開啟 50% 減傷護盾並淨化盤面！' }
      ],
      desc: '純白與燦金交織的流線型天使機甲，背後三層金色光環高速旋轉。'
    },
    {
      key: 'golden_bee', id: 'card_mob_golden_bee', name: '黎明金翼蜜蜂女皇・奧蘿拉', short: '金翼蜂皇',
      race: '蟲獸', el: 'light', arch: 'insect', rarity: 'R 蟲獸', chapterIdx: 7, stageSlots: [2, 5, 8],
      atkStyle: 'laser_gun',
      origin: '黃金烈日焦土・太陽蜂巢女皇',
      bio: '披戴精緻黃金甲殼與發光琥珀翅翼的蜂巢女皇，連發金針光束迅疾如電。',
      story: '奧蘿拉統治著築於烈日峽谷懸崖上的黃金蜂巢神殿，釀造出的太陽星蜜能瞬間回復旅人精力。凡敢窺伺聖蜜的入侵者，皆會迎來她高速連發的黃金針雨。',
      skill: { name: '金針光雨連射', effects: [{ kind: 'shock', count: 2 }, { kind: 'burn', count: 1 }], desc: '連射施加 2 顆⚡電擊與 1 顆🔥燃燒珠！' },
      cardSkills: [
        { id: 'arthur_light_forge', icon: '🐝', name: '星蜜轉光強化', tag: '轉光・光1.4x', desc: '暗／障礙轉光強化並提升光攻！' },
        { id: 'elise_nature_grace', icon: '🍯', name: '黃金星蜜大回復', tag: '大回血・淨化', desc: '淨化全障礙並回復 45% 最大生命！' }
      ],
      desc: '擁有流金皇家甲冑與虹光透明蜂翼的威嚴蜂皇，手執黃金蜂刺權杖。'
    },
    {
      key: 'harp_fairy', id: 'card_mob_harp_fairy', name: '雲海聖豎琴仙靈・萊拉', short: '豎琴仙靈',
      race: '妖精類', el: 'light', arch: 'fairy_mob', rarity: 'R 妖精', chapterIdx: 3, stageSlots: [2, 5, 8],
      atkStyle: 'clock_gear',
      origin: '蒼穹神殿・雲端樂章仙子',
      bio: '懷抱黃金星辰豎琴的雲海光翼仙靈，每撥動琴弦便奏響治癒與星光音符。',
      story: '萊拉是替第四封印雲端神殿演奏永恆讚歌的音樂妖精。當戰火波及雲海時，她的琴聲既能化作迷惑敵人的星光節拍，也能為並肩作戰的召喚師帶來心靈平靜。',
      skill: { name: '星弦催眠曲', effects: [{ kind: 'obscure', count: 2 }, { kind: 'shock', count: 2 }], desc: '音符化作 2 顆🌑迷霧與 2 顆⚡電擊珠！' },
      cardSkills: [
        { id: 'new_five_el_array', icon: '🎵', name: '星琴五屬協奏陣', tag: '必破五屬盾', desc: '排成五屬強化高連擊星陣！' },
        { id: 'chronos_time_extend', icon: '✨', name: '聖樂延長時光', tag: '轉珠+8秒・回血', desc: '轉珠時間 +8 秒並回復 35% HP！' }
      ],
      desc: '於雲端虹光中輕撥黃金豎琴的光翼小仙子，金色音符環繞飛舞。'
    },

    // ==================== DARK (6: No.115 - No.120) ====================
    {
      key: 'shadow_ninja', id: 'card_mob_shadow_ninja', name: '永夜影刃女忍・夜櫻', short: '影刃女忍',
      race: '人族', el: 'dark', arch: 'witch', rarity: 'SR 忍者', chapterIdx: 0, stageSlots: [0, 3, 6],
      atkStyle: 'sword_swing',
      origin: '灰燼邊境・月影暗殺眾首領',
      bio: '身法快如殘影的暗夜女忍者，雙持幽紫太刀於黑櫻飛舞間瞬間連斬。',
      story: '夜櫻曾奉命潛入灰燼邊境偵查死靈大帝的秘密，卻在血月結界中被孤立數月。她以凌厲刀法獨自殺出重圍，對亞瑟一行人的到來既警覺又暗藏期待。',
      skill: { name: '影櫻分身迷陣', effects: [{ kind: 'obscure', count: 3 }, { kind: 'lock', count: 1 }], desc: '影舞施放 3 顆🌑迷霧與 1 顆⛓鎖定珠！' },
      cardSkills: [
        { id: 'fafnir_wing_v', icon: '🥷', name: '影櫻雙刀 V 字斬', tag: 'V字暗光・直傷', desc: '排成 V 字暗強化陣並造成全體暗直傷！' },
        { id: 'mob_to_dark', icon: '🌸', name: '夜櫻轉暗', tag: '轉暗強化', desc: '光與障礙珠轉為暗強化符石！' }
      ],
      desc: '蒙著紫黑絲巾、雙持發光幽紫雙太刀的女忍者，黑紫櫻瓣隨影飛散。'
    },
    {
      key: 'dark_gargoyle', id: 'card_mob_dark_gargoyle', name: '深淵黑翼石像鬼・加高爾', short: '黑翼石像鬼',
      race: '魔族', el: 'dark', arch: 'golem', rarity: 'R 魔族', chapterIdx: 0, stageSlots: [1, 4, 8],
      atkStyle: 'claw',
      origin: '灰燼聖堂・哥德尖塔魔像',
      bio: '白晝化作冰冷石雕、血月昇起即張開黑曜巨翼的哥德聖堂魔族守衛。',
      story: '加高爾在灰燼聖堂屋脊上俯瞰了整整三百年，身體早已與暗黑魔晶石融為一體。牠的石爪堅硬無比，擅長從高空突襲踏入大教堂的挑戰者。',
      skill: { name: '石翼暗影壓制', effects: [{ kind: 'lock', count: 3 }], desc: '俯衝重擊鎖定 3 顆⛓鎖定符石！' },
      cardSkills: [
        { id: 'new_armor_shield', icon: '🪨', name: '黑曜石翼防壁', tag: '50%減傷', desc: '啟動 50% 減傷護盾並淨化盤面！' },
        { id: 'mob_to_dark', icon: '🦇', name: '聖堂轉暗', tag: '轉暗強化', desc: '將光與障礙珠轉為暗強化符石！' }
      ],
      desc: '雙目燃燒血紅魔火的黑曜石雕翼魔，破碎哥德石柱環繞其身。'
    },
    {
      key: 'reaper_charon', id: 'card_mob_reaper_charon', name: '冥河擺渡死神・卡戎', short: '擺渡死神',
      race: '不死鬼怪', el: 'dark', arch: 'witch', rarity: 'SR 死神', chapterIdx: 6, stageSlots: [1, 4, 7],
      atkStyle: 'sword_qi',
      origin: '永夜冥淵・冥河渡魂死神',
      bio: '披著深紫星夜斗篷、提著幽藍魂燈與巨大雙刃冥鐮的冥河擺渡者。',
      story: '卡戎世代划著黑木冥舟穿梭於第七封印的靈魂長河。沒有支付「勇氣與覺悟」作為船資的旅人，絕無法橫渡冥淵去見冥皇黑帝斯。',
      skill: { name: '冥鐮收割魂霧', effects: [{ kind: 'obscure', count: 3 }, { kind: 'weather', count: 1 }], desc: '揮鐮降下 3 顆🌑迷霧與 1 顆🌪風化珠！' },
      cardSkills: [
        { id: 'fafnir_void_breath', icon: '💀', name: '冥河死神斷魂斬', tag: '32倍暗直傷・延CD', desc: '造成 32 倍暗直傷並延遲敵方 CD +1！' },
        { id: 'fafnir_dragon_roar', icon: '🏮', name: '魂燈延遲鎮魂', tag: '延遲CD+2・2x攻', desc: '敵全體 CD +2，本回合全隊 2x 攻且破防！' }
      ],
      desc: '隱沒於兜帽陰影中的幽冥死神，左手魂燈映亮漆黑鐮刃上的冥紋。'
    },
    {
      key: 'void_sniper', id: 'card_mob_void_sniper', name: '暗星機神狙擊手・零影', short: '暗星狙擊機',
      race: '機械族', el: 'dark', arch: 'mech', rarity: 'SR 機械', chapterIdx: 6, stageSlots: [2, 5, 8],
      atkStyle: 'laser_gun',
      origin: '永夜冥淵・反物質隱形機神',
      bio: '搭載光學迷彩與暗紫反物質雷射長槍的精密狙擊機神，百發百中連點要害。',
      story: '零影是機械神都秘密製造的暗殺型偵察機體，在墜落第七封印後吸收了虛空晶能而自我進化。紅紫色的單眼瞄準鏡一旦鎖定目標，便會傾瀉疾速紫雷射彈雨。',
      skill: { name: '反物質精準連狙', effects: [{ kind: 'shock', count: 2 }, { kind: 'lock', count: 2 }], desc: '雷射點射施加 2 顆⚡電擊與 2 顆⛓鎖定！' },
      cardSkills: [
        { id: 'new_double_t_board', icon: '🔫', name: '零影雙 T 鎖定狙擊', tag: '破全盾・+4C', desc: '無視全護盾並排成雙 T 型暗光陣！' },
        { id: 'mob_full_dark', icon: '🌑', name: '反物質全暗壓制', tag: '全暗強化', desc: '全盤轉為暗強化符石！' }
      ],
      desc: '流線型漆黑隱形裝甲搭配發光紫紅瞄準鏡與超長反物質雷射狙擊槍。'
    },
    {
      key: 'obsidian_tiger', id: 'card_mob_obsidian_tiger', name: '黑曜冥虎魔獸・夜煞', short: '黑曜冥虎',
      race: '獸類', el: 'dark', arch: 'beast', rarity: 'SR 魔獸', chapterIdx: 4, stageSlots: [0, 3, 6],
      atkStyle: 'claw',
      origin: '凍結星海・極夜裂影猛虎',
      bio: '披覆黑曜石斑紋與暗紫雷電毛皮的極夜猛虎，撲擊之勢如黑雷裂空。',
      story: '夜煞遊走於星海永夜的冰晶峽谷之間，黑紫虎紋能在暗影中瞬間隱匿身形。牠只對真正無畏黑夜的強者露齒咆哮，一旦被馴服便是隊伍最兇悍的先鋒。',
      skill: { name: '黑雷虎爪撕裂', effects: [{ kind: 'shock', count: 2 }, { kind: 'obscure', count: 2 }], desc: '黑雷爪擊施加 2 顆⚡電擊與 2 顆🌑迷霧！' },
      cardSkills: [
        { id: 'fafnir_wing_v', icon: '🐯', name: '夜煞黑雷 V 撲擊', tag: 'V字暗光・直傷', desc: '排成 V 字暗強化陣並造成全體暗直傷！' },
        { id: 'mob_to_dark', icon: '⚡', name: '極夜轉暗', tag: '轉暗強化', desc: '光與障礙珠轉為暗強化符石！' }
      ],
      desc: '周身竄動幽紫電弧與黑曜虎甲的霸氣暗影巨虎，雙瞳如紫晶燃燒。'
    },
    {
      key: 'eclipse_dragon', id: 'card_mob_eclipse_dragon', name: '星蝕虛空巨龍・伊克利普斯', short: '星蝕巨龍',
      race: '龍類', el: 'dark', arch: 'dragon', rarity: 'SR 古龍', chapterIdx: 9, stageSlots: [2, 5, 8],
      atkStyle: 'flame',
      origin: '創世星穹之巔・蝕日星海古龍',
      bio: '雙翼如銀河黑洞與金色日蝕光環交織的星穹巨龍，吐息蘊含星蝕炎流。',
      story: '伊克利普斯盤旋於星穹聖塔第九十九層的無盡星環之中，背負著吞噬失控星辰的宿命。牠同時擁有暗星的寂滅與日蝕的燦金光輝，是塔頂最具威嚴的古龍守門人。',
      skill: { name: '日蝕星炎風暴', effects: [{ kind: 'burn', count: 2 }, { kind: 'weather', count: 2 }], desc: '吐出星蝕炎降下 2 顆🔥燃燒與 2 顆🌪風化！' },
      cardSkills: [
        { id: 'fafnir_void_breath', icon: '🌑', name: '星蝕滅界龍息', tag: '32倍暗直傷・延CD', desc: '對全體敵人造成 32 倍暗直傷並延遲 CD！' },
        { id: 'chronos_time_stop', icon: '⏳', name: '日蝕時空停滯', tag: '10秒自由排珠', desc: '開啟 10 秒自由排珠並無視防禦！' }
      ],
      desc: '身披銀河星塵暗鱗、背後浮現黑金日蝕巨環的終極星海巨龍。'
    }
  ];

  // Register all 30 new enemy cards into MOB_POOL, CARD_CATALOG, ALL_CARDS, GACHA_POOL & Lore!
  const EXTRA_LORE_MAP = {};
  const EXTRA_ATK_STYLE_MAP = {};

  NEW_30_EXTRA_MOBS.forEach((m) => {
    const artKey = `exp_mob_${m.key}`;
    const portrait = Art.registerMonster({ artKey, element: m.el, arch: m.arch });

    MOB_POOL[m.key] = {
      cardId: m.id,
      name: m.name,
      race: m.race,
      element: m.el,
      portrait,
      attackSkill: m.skill,
      desc: m.desc
    };

    const isSr = m.rarity.startsWith('SR');
    const cardObj = {
      id: m.id,
      name: m.name,
      shortName: m.short,
      race: m.race,
      element: m.el,
      rarity: m.rarity,
      hp: isSr ? 4650 : 3350,
      atk: isSr ? 2260 : 1850,
      rcv: isSr ? 440 : 300,
      cdMax: isSr ? 5 : 4,
      startCd: 1,
      portrait,
      quote: `「${m.name} 響應星穹召喚，誓以己身絕技橫掃強敵！」`,
      leaderSkillName: `${m.short}星域`,
      leaderSkillDesc: `全隊攻擊 ${isSr ? '3.4x' : '2.8x'}、生命 1.45x；${NS.ELEMENTS[m.el].name}屬性額外 1.4x！`,
      leaderRule: { teamAtk: isSr ? 3.4 : 2.8, teamHp: 1.45, elBoost: m.el, elMult: 1.4 },
      skills: m.cardSkills,
      skillName: m.cardSkills[0].name,
      skillTag: m.cardSkills[0].tag,
      skillDesc: m.cardSkills[0].desc,
      skillType: m.cardSkills[0].id,
      customAtkStyle: m.atkStyle
    };

    NS.CARD_CATALOG[cardObj.id] = cardObj;
    NS.ALL_CARDS.push(cardObj);
    NS.GACHA_POOL.push({ cardId: cardObj.id, weight: isSr ? 5 : 6, tier: isSr ? 'sr' : 'r' });

    const motionByEl = {
      water: 'motion-aqua',
      fire: 'motion-fierce',
      wood: 'motion-divine',
      light: 'motion-divine',
      dark: 'motion-arcane'
    };
    EXTRA_LORE_MAP[cardObj.id] = {
      origin: m.origin,
      bio: m.bio,
      story: m.story,
      motion: m.race.includes('機械') ? 'motion-mecha' : (motionByEl[m.el] || 'motion-divine')
    };
    EXTRA_ATK_STYLE_MAP[cardObj.id] = m.atkStyle;
  });

  // Re-index canonical card numbers (No.001 .. No.120) across ALL cards!
  (NS.ALL_CARDS || []).forEach((card, idx) => {
    card.cardNum = idx + 1;
    card.cardNo = `No.${String(idx + 1).padStart(3, '0')}`;
  });

  // Seamlessly integrate all 30 new enemy characters into Chapters 1 - 10 stage waves!
  NEW_30_EXTRA_MOBS.forEach((m) => {
    const ch = NS.CHAPTERS && NS.CHAPTERS[m.chapterIdx];
    const proto = MOB_POOL[m.key];
    if (!ch || !ch.stages || !proto) return;

    (m.stageSlots || []).forEach((sIdx, slotOrder) => {
      const st = ch.stages[sIdx];
      if (!st || !st.waves || st.isBossStage) return;
      // Distribute across multi-wave stages (3..5 waves) for rich enemy variety!
      const waveIdx = slotOrder % st.waves.length;
      const wave = st.waves[waveIdx];
      if (!wave || !wave.enemies || wave.enemies.length === 0) return;

      const replaceIdx = wave.enemies.length > 1 ? (slotOrder % wave.enemies.length) : 0;
      const oldEnemy = wave.enemies[replaceIdx];
      const isElite = oldEnemy.name && oldEnemy.name.startsWith('菁英・');
      wave.enemies[replaceIdx] = {
        ...oldEnemy,
        id: `${st.id}_w${waveIdx + 1}_${m.key}_${replaceIdx}`,
        cardId: proto.cardId,
        name: isElite ? `菁英・${proto.name}` : proto.name,
        race: proto.race,
        element: proto.element,
        portrait: proto.portrait,
        attackSkill: proto.attackSkill || oldEnemy.attackSkill,
        desc: proto.desc
      };
    });
  });

  NS.EXTRA_30_CARD_LORE = EXTRA_LORE_MAP;
  NS.EXTRA_30_ATK_STYLES = EXTRA_ATK_STYLE_MAP;
})(window.AetherSpire);
