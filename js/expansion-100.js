/* =========================================================================
   Aether Spire - Grand 10-Chapter / 100-Stage & 90-Card Expansion
   - 30 Brand-New Distinct Multi-Race Enemy Monsters (Capturable & Playable!)
   - 20 Brand-New Ultra-Powerful Black-Gold Limited Cards (黑金 限定)
   - Chapters 6 - 10 (50 New Stages -> 100 Total Playable Stages!)
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const Art = NS.ExpansionArt;
  const MOB_POOL = NS.MOB_POOL;
  const buildTenStagesForChapter = NS.buildTenStagesForChapter;

  /* =========================================================================
     PART 1: 30 BRAND-NEW DISTINCT MULTI-RACE ENEMY MONSTERS (6 PER ELEMENT)
     ========================================================================= */
  const NEW_30_MOBS = [
    // --- WATER (6) ---
    { key: 'ice_whale', id: 'card_mob_ice_whale', name: '深海冰霜巨鯨・莫比', short: '冰霜巨鯨', race: '海獸', el: 'water', arch: 'sea', rarity: 'SR 海獸',
      skill: { name: '極凍海嘯', effects: [{ kind: 'freeze', count: 3 }], desc: '翻捲極凍巨浪凍結 3 顆❄冰凍珠！' },
      cardSkills: [{ id: 'thor_full_water', icon: '🐋', name: '巨鯨極凍全海', tag: '全水・+3秒', desc: '全盤轉為水強化珠並延長轉珠 +3 秒！' }, { id: 'mob_to_water', icon: '❄', name: '寒潮湧泉', tag: '轉水強化', desc: '淨化障礙並轉化火珠為水強化珠！' }],
      desc: '背負千年冰川的深海巨鯨，每次浮出水面都帶來極寒霜霧。' },
    { key: 'tide_knight', id: 'card_mob_tide_knight', name: '潮汐海皇騎士・波塞頓衛', short: '潮汐騎士', race: '人族', el: 'water', arch: 'knight', rarity: 'SR 騎士',
      skill: { name: '海皇三叉鎖', effects: [{ kind: 'lock', count: 3 }], desc: '以水壓鎖鏈封印 3 顆⛓鎖定符石！' },
      cardSkills: [{ id: 'thor_thunder_strike', icon: '🔱', name: '潮汐破浪槍', tag: '破防直傷', desc: '造成 28 倍無視防禦水屬全體直傷！' }, { id: 'thor_order_board', icon: '🌊', name: '水鏡高連擊陣', tag: '高Combo陣', desc: '重排盤面為光水心強化高連擊陣！' }],
      desc: '身披深海藍鋼甲的亞特蘭提斯親衛騎士，長槍貫穿巨浪。' },
    { key: 'yukionna', id: 'card_mob_yukionna', name: '極地雪女魅靈・芙蘿絲', short: '極地雪女', race: '妖精類', el: 'water', arch: 'fairy_mob', rarity: 'SR 妖精',
      skill: { name: '吹雪迷霧', effects: [{ kind: 'freeze', count: 2 }, { kind: 'obscure', count: 3 }], desc: '凍結 2 顆❄珠並以🌑迷霧遮蔽 3 顆珠！' },
      cardSkills: [{ id: 'elise_nature_grace', icon: '❄', name: '雪花治癒之舞', tag: '大回血・淨化', desc: '淨化全障礙並回復 45% 最大生命！' }, { id: 'mob_to_water', icon: '💧', name: '霜雪轉水', tag: '轉水強化', desc: '將火與障礙珠轉為水強化珠！' }],
      desc: '漫步於極北暴雪中的絕美冰晶妖精，吐息即令江河凝結。' },
    { key: 'coral_crab', id: 'card_mob_coral_crab', name: '珊瑚甲殼巨蟹・克雷普', short: '珊瑚巨蟹', race: '蟲獸', el: 'water', arch: 'insect', rarity: 'R 甲殼',
      skill: { name: '巨鉗震盪', effects: [{ kind: 'shock', count: 2 }, { kind: 'lock', count: 2 }], desc: '雙鉗夾擊施加 2 顆⚡電擊與 2 顆⛓鎖定！' },
      cardSkills: [{ id: 'new_armor_shield', icon: '🛡', name: '珊瑚硬殼護盾', tag: '50%減傷', desc: '啟動 50% 符石聖盾減傷並淨化盤面！' }, { id: 'mob_to_water', icon: '🦀', name: '深礁轉水', tag: '轉水強化', desc: '將障礙珠轉為水強化珠！' }],
      desc: '甲殼鑲滿彩晶珊瑚的深海重甲巨蟹，防禦力堅不可摧。' },
    { key: 'jelly_queen', id: 'card_mob_jelly_queen', name: '幻影水母女王・奧蕾莉亞', short: '水母女王', race: '海獸', el: 'water', arch: 'sea', rarity: 'SR 幻獸',
      skill: { name: '麻痺霓虹觸絲', effects: [{ kind: 'shock', count: 3 }], desc: '釋放高壓海電施加 3 顆⚡電擊符石！' },
      cardSkills: [{ id: 'chronos_time_extend', icon: '🎐', name: '深海霓虹延時', tag: '轉珠+8秒', desc: '轉珠時間 +8 秒並回復 35% HP！' }, { id: 'thor_order_board', icon: '💧', name: '幻海交錯陣', tag: '高Combo陣', desc: '重排高連擊光水心強化陣！' }],
      desc: '綻放螢光藍紫霓虹的透明水母女皇，觸絲蘊藏麻痺電流。' },
    { key: 'glacier_hydra', id: 'card_mob_glacier_hydra', name: '冰河雙頭魔蛇・海德拉', short: '冰河魔蛇', race: '龍類', el: 'water', arch: 'hydra', rarity: 'SR 古龍',
      skill: { name: '雙頭寒風化', effects: [{ kind: 'freeze', count: 2 }, { kind: 'weather', count: 1 }], desc: '凍結 2 顆❄珠並召喚 1 顆🌪風化珠！' },
      cardSkills: [{ id: 'thor_thunder_strike', icon: '🐍', name: '冰河雙龍吐息', tag: '28倍直傷', desc: '對全體敵人造成 28 倍無視防禦水直傷！' }, { id: 'thor_full_water', icon: '❄', name: '冰河全水領域', tag: '全水強化', desc: '全盤轉為水強化符石並延時 +3 秒！' }],
      desc: '盤踞於冰淵裂縫的雙頭冰龍蛇，寒氣連鋼鐵都能脆裂。' },

    // --- FIRE (6) ---
    { key: 'kyubi_fox', id: 'card_mob_kyubi_fox', name: '獄炎九尾妖狐・玉藻', short: '九尾妖狐', race: '獸類', el: 'fire', arch: 'beast', tails: true, rarity: 'SR 妖獸',
      skill: { name: '九尾妖火陣', effects: [{ kind: 'burn', count: 3 }, { kind: 'obscure', count: 2 }], desc: '點燃 3 顆🔥燃燒珠並以🌑迷霧魅惑 2 顆珠！' },
      cardSkills: [{ id: 'new_twin_square_board', icon: '🦊', name: '九尾熾焰方陣', tag: '雙2×2・補血', desc: '立補 30% HP 並排成火心雙 2×2 強化方陣！' }, { id: 'asura_x_slash', icon: '🔥', name: '狐火 X 字斬', tag: '火攻1.6x', desc: '盤面排成 X 字火強化斬紋！' }],
      desc: '身後九條赤金狐尾燃燒不滅妖火的傾城幻獸，擅長魅惑與灼燒。' },
    { key: 'ifrit_titan', id: 'card_mob_ifrit_titan', name: '熔核炎魔巨像・伊弗利特', short: '炎魔巨像', race: '魔族', el: 'fire', arch: 'golem', rarity: 'SR 魔神',
      skill: { name: '地核熔炎爆', effects: [{ kind: 'burn', count: 4 }], desc: '將 4 顆符石瞬間炙烤為🔥燃燒符石！' },
      cardSkills: [{ id: 'asura_full_fire', icon: '🌋', name: '伊弗利特全火焦土', tag: '全火・直傷', desc: '全盤轉為火強化並降下全體直傷！' }, { id: 'mob_fire_fang', icon: '🔥', name: '熔核巨拳', tag: '22倍直傷', desc: '造成 22 倍無視防禦火屬直傷！' }],
      desc: '從火山地核誕生的百尺炎魔巨人，體內流動著炙白岩漿。' },
    { key: 'crimson_vamp', id: 'card_mob_crimson_vamp', name: '赤紅吸血蝙蝠伯爵', short: '吸血伯爵', race: '不死鬼怪', el: 'fire', arch: 'avian', rarity: 'R 不死',
      skill: { name: '鮮血燃印', effects: [{ kind: 'burn', count: 2 }, { kind: 'lock', count: 2 }], desc: '點燃 2 顆🔥珠並血封 2 顆⛓鎖定珠！' },
      cardSkills: [{ id: 'mob_to_fire', icon: '🦇', name: '血月轉火', tag: '轉火強化', desc: '水心與燃燒珠轉為火強化珠！' }, { id: 'mob_fire_fang', icon: '🩸', name: '赤紅血牙', tag: '直傷攻擊', desc: '對全體造成火屬破防直傷！' }],
      desc: '統御古堡夜空的深紅血族伯爵，雙翼掠過即留血火殘影。' },
    { key: 'garuda_fire', id: 'card_mob_garuda_fire', name: '煉獄火鳥戰鷹・迦樓羅', short: '炎鷹迦樓羅', race: '神獸', el: 'fire', arch: 'avian', rarity: 'SR 神獸',
      skill: { name: '烈風炎羽', effects: [{ kind: 'weather', count: 1 }, { kind: 'burn', count: 2 }], desc: '捲起 1 顆🌪風化珠與 2 顆🔥燃燒珠！' },
      cardSkills: [{ id: 'asura_x_slash', icon: '🦅', name: '迦樓羅十字炎翼', tag: 'X字火強化', desc: '排成 X 字火強化陣並火攻 1.6x！' }, { id: 'asura_inferno_burst', icon: '🔥', name: '神鷹煉獄爆裂', tag: '引爆・火落UP', desc: '引爆水木珠並 2 回合火珠掉落 UP！' }],
      desc: '展翅撕裂赤紅火雲的神話炎鷹，雙爪蘊含熔岩神雷。' },
    { key: 'ignis_knight', id: 'card_mob_ignis_knight', name: '焦土炎龍騎士・伊格尼斯', short: '炎龍騎士', race: '人族', el: 'fire', arch: 'knight', rarity: 'SR 騎士',
      skill: { name: '龍炎劍壓', effects: [{ kind: 'burn', count: 2 }, { kind: 'time_penalty', amount: 2 }], desc: '點燃 2 顆🔥珠並壓縮轉珠時間 -2 秒！' },
      cardSkills: [{ id: 'mob_fire_fang', icon: '⚔', name: '炎龍貫穿斬', tag: '22倍直傷', desc: '對全體敵人造成 22 倍無視防禦火直傷！' }, { id: 'asura_full_fire', icon: '🔥', name: '焦土全火衝鋒', tag: '全火強化', desc: '全盤轉為火強化符石！' }],
      desc: '駕馭龍炎巨劍的紅蓮騎士團長，戰意愈盛劍火愈烈。' },
    { key: 'magma_beetle', id: 'card_mob_magma_beetle', name: '爆裂炎晶甲蟲・赫拉克', short: '炎晶巨甲', race: '蟲獸', el: 'fire', arch: 'insect', rarity: 'R 蟲獸',
      skill: { name: '火晶角突', effects: [{ kind: 'burn', count: 2 }, { kind: 'lock', count: 1 }], desc: '點燃 2 顆🔥燃燒珠並鎖定 1 顆珠！' },
      cardSkills: [{ id: 'mob_to_fire', icon: '🪲', name: '炎晶轉火', tag: '轉火強化', desc: '淨化燃燒並轉出大量火強化珠！' }, { id: 'new_armor_shield', icon: '🛡', name: '炎甲聖盾', tag: '50%減傷', desc: '開啟 50% 減傷護盾！' }],
      desc: '頭頂灼熱黑曜獨角的巨型火山甲蟲，衝撞力足以踏碎城門。' },

    // --- WOOD (6) ---
    { key: 'venom_hydra', id: 'card_mob_venom_hydra', name: '毒霧九頭蛇・許德拉', short: '毒霧許德拉', race: '龍類', el: 'wood', arch: 'hydra', rarity: 'SR 古龍',
      skill: { name: '劇毒風化吐息', effects: [{ kind: 'weather', count: 2 }, { kind: 'lock', count: 2 }], desc: '噴吐 2 顆🌪風化珠與 2 顆⛓鎖定珠！' },
      cardSkills: [{ id: 'new_wood_row6_strike', icon: '🐍', name: '九頭蛇橫六毒斬', tag: '雙橫6・破防', desc: '26 倍木直傷＋雙條整列木強化一字斬！' }, { id: 'mob_full_wood', icon: '🌿', name: '森毒全木領域', tag: '全木強化', desc: '全盤轉為木強化符石！' }],
      desc: '棲息於劇毒沼澤的多頭神話魔龍，頭顱斬斷後能瞬間再生。' },
    { key: 'forest_stag', id: 'card_mob_forest_stag', name: '森靈獨角神鹿・塞爾努', short: '森靈神鹿', race: '神獸', el: 'wood', arch: 'beast', rarity: 'SR 神獸',
      skill: { name: '神木靈鎖', effects: [{ kind: 'lock', count: 3 }], desc: '以發光樹根封印 3 顆⛓鎖定符石！' },
      cardSkills: [{ id: 'elise_heart_shape', icon: '🦌', name: '神鹿愛心聖陣', tag: '心木強化陣', desc: '排成巨大愛心強化珠＋木強化外圍！' }, { id: 'elise_time_bloom', icon: '⏱', name: '森靈時光祝福', tag: '轉珠+6秒', desc: '轉珠時間 +6 秒並補 30% HP！' }],
      desc: '鹿角綻放翡翠星花與微光的聖林守護神獸，步履生花。' },
    { key: 'druid_mech', id: 'card_mob_druid_mech', name: '翡翠古木機甲・德魯伊機', short: '古木機甲', race: '機械族', el: 'wood', arch: 'mech', rarity: 'SR 機械',
      skill: { name: '木核電磁藤', effects: [{ kind: 'shock', count: 2 }, { kind: 'lock', count: 2 }], desc: '施加 2 顆⚡電擊與 2 顆⛓鎖定符石！' },
      cardSkills: [{ id: 'new_armor_shield', icon: '⚙', name: '古木裝甲護盾', tag: '50%減傷', desc: '展開 50% 減傷護盾並淨化盤面！' }, { id: 'new_wood_row6_strike', icon: '🌿', name: '電磁橫六木炮', tag: '橫6破防', desc: '26 倍木直傷並排成雙橫六木陣！' }],
      desc: '融合古代精靈樹幹與星穹齒輪的自律守護機兵。' },
    { key: 'alraune_witch', id: 'card_mob_alraune_witch', name: '暗森魔花食人女妖', short: '魔花女妖', race: '妖精類', el: 'wood', arch: 'fairy_mob', rarity: 'R 妖精',
      skill: { name: '迷幻花粉霧', effects: [{ kind: 'obscure', count: 4 }], desc: '散播魔花花粉遮蔽 4 顆🌑迷霧珠！' },
      cardSkills: [{ id: 'mob_to_wood', icon: '🌺', name: '魔花轉木', tag: '轉木強化', desc: '將水與障礙珠轉為木強化珠！' }, { id: 'elise_nature_grace', icon: '💚', name: '花蜜治癒', tag: '回血淨化', desc: '淨化全障礙並回復 45% HP！' }],
      desc: '藏身於巨型翠紫食人花瓣中的魅惑花妖，花粉令人迷失方向。' },
    { key: 'zephyr_lion', id: 'card_mob_zephyr_lion', name: '颶風羽翼獅王・澤菲爾', short: '颶風獅王', race: '獸類', el: 'wood', arch: 'beast', rarity: 'SR 獸王',
      skill: { name: '狂風亂流', effects: [{ kind: 'weather', count: 2 }], desc: '揮爪捲起 2 顆🌪風化符石阻礙轉珠！' },
      cardSkills: [{ id: 'new_wood_row6_strike', icon: '🦁', name: '獅王颶風橫斬', tag: '雙橫6破防', desc: '造成 26 倍木直傷並排雙橫六木陣！' }, { id: 'mob_to_wood', icon: '🌪', name: '疾風轉木', tag: '轉木強化', desc: '將水與障礙珠轉為木強化珠！' }],
      desc: '披覆翡翠鬃毛與疾風雙翼的草原霸主，咆哮聲撼動森林。' },
    { key: 'jade_centipede', id: 'card_mob_jade_centipede', name: '千足碧玉魔蜈・維諾姆', short: '碧玉魔蜈', race: '蟲獸', el: 'wood', arch: 'insect', rarity: 'R 蟲獸',
      skill: { name: '毒牙雙鎖', effects: [{ kind: 'lock', count: 3 }, { kind: 'time_penalty', amount: 1.5 }], desc: '鎖定 3 顆珠並減時 1.5 秒！' },
      cardSkills: [{ id: 'mob_to_wood', icon: '🐛', name: '碧玉轉木', tag: '轉木強化', desc: '將水珠與障礙轉為木強化！' }, { id: 'mob_full_wood', icon: '🌿', name: '百足全木潮', tag: '全木強化', desc: '全盤轉為木強化符石！' }],
      desc: '甲殼閃爍碧玉毒光的百尺地底巨蜈，行動迅疾如風。' },

    // --- LIGHT (6) ---
    { key: 'holy_pegasus', id: 'card_mob_holy_pegasus', name: '聖光獨角天馬・佩加索斯', short: '聖光天馬', race: '神獸', el: 'light', arch: 'avian', rarity: 'SR 神獸',
      skill: { name: '天馬星閃電', effects: [{ kind: 'shock', count: 2 }, { kind: 'lock', count: 2 }], desc: '降下 2 顆⚡電擊與 2 顆⛓鎖定珠！' },
      cardSkills: [{ id: 'arthur_holy_cross', icon: '🦄', name: '天馬黃金十字', tag: '十字光強化', desc: '盤面中央排成黃金十字光強化陣！' }, { id: 'chronos_time_extend', icon: '✨', name: '天馬極速延時', tag: '轉珠+8秒', desc: '轉珠時間 +8 秒並補 35% HP！' }],
      desc: '展開純白耀金神翼奔馳於雲海之上的天界神馬。' },
    { key: 'solar_chariot', id: 'card_mob_solar_chariot', name: '天界黃金戰車・赫利俄斯', short: '黃金戰車', race: '機械族', el: 'light', arch: 'mech', rarity: 'SR 機械',
      skill: { name: '日輪高壓砲', effects: [{ kind: 'shock', count: 3 }, { kind: 'burn', count: 1 }], desc: '施加 3 顆⚡電擊與 1 顆🔥燃燒珠！' },
      cardSkills: [{ id: 'new_armor_shield', icon: '☀', name: '日輪聖鋼護盾', tag: '50%減傷', desc: '啟動 50% 減傷護盾並轉光強化珠！' }, { id: 'mob_light_nova', icon: '⚡', name: '太陽戰車光炮', tag: '26倍光直傷', desc: '造成 26 倍無視防禦光屬直傷！' }],
      desc: '由太陽星核驅動的天界自動戰車兵器，車輪所過皆為聖光。' },
    { key: 'seraph_guard', id: 'card_mob_seraph_guard', name: '聖殿雙刃天使兵・塞拉芬', short: '雙刃天使', race: '神族', el: 'light', arch: 'angel_mob', rarity: 'SR 神族',
      skill: { name: '聖劍十字電網', effects: [{ kind: 'shock', count: 3 }], desc: '揮出光刃施加 3 顆⚡電擊符石！' },
      cardSkills: [{ id: 'arthur_full_light', icon: '👼', name: '塞拉芬全光聖域', tag: '全光強化', desc: '全盤 30 顆轉為光強化符石！' }, { id: 'arthur_light_forge', icon: '⚔', name: '聖光鑄劍', tag: '轉光・光1.4x', desc: '暗／障礙轉光強化並提升光攻！' }],
      desc: '手持雙極光刃的天界神殿近衛，以六翼護佑審判聖座。' },
    { key: 'sun_scarab', id: 'card_mob_sun_scarab', name: '太陽聖甲蟲神・凱布利', short: '太陽聖甲', race: '蟲獸', el: 'light', arch: 'insect', rarity: 'R 神蟲',
      skill: { name: '聖金沙封', effects: [{ kind: 'lock', count: 3 }], desc: '以黃金聖印鎖定 3 顆⛓鎖定珠！' },
      cardSkills: [{ id: 'arthur_light_forge', icon: '🪲', name: '聖甲轉光', tag: '轉光強化', desc: '暗與障礙珠轉為光強化符石！' }, { id: 'mob_light_nova', icon: '☀', name: '日輪閃光彈', tag: '光屬直傷', desc: '造成全體光屬破防直傷！' }],
      desc: '推動黃金太陽星輪的古代沙漠聖甲蟲神，甲殼折射璀璨聖輝。' },
    { key: 'star_owl', id: 'card_mob_star_owl', name: '白銀星辰賢者貓頭鷹', short: '星辰賢梟', race: '獸類', el: 'light', arch: 'avian', rarity: 'R 神獸',
      skill: { name: '星圖迷障', effects: [{ kind: 'obscure', count: 3 }, { kind: 'shock', count: 1 }], desc: '遮蔽 3 顆🌑迷霧珠與 1 顆⚡電擊珠！' },
      cardSkills: [{ id: 'new_five_el_array', icon: '🦉', name: '賢梟星圖五屬陣', tag: '必破五屬盾', desc: '排成五屬強化高連擊星陣！' }, { id: 'chronos_time_extend', icon: '⏳', name: '星夜延時', tag: '轉珠+8秒', desc: '轉珠時間 +8 秒並回血！' }],
      desc: '雙目映照銀河星圖的聖塔智慧守望者，洞察一切奧秘。' },
    { key: 'crystal_sphinx', id: 'card_mob_crystal_sphinx', name: '光輝結晶獅身人面・斯芬克斯', short: '結晶斯芬克斯', race: '神獸', el: 'light', arch: 'beast', rarity: 'SR 神獸',
      skill: { name: '謎語時空壓迫', effects: [{ kind: 'time_penalty', amount: 2.5 }, { kind: 'lock', count: 2 }], desc: '壓縮轉珠 -2.5 秒並鎖定 2 顆珠！' },
      cardSkills: [{ id: 'chronos_frame_array', icon: '🦁', name: '斯芬克斯黃金外框', tag: '外框18光珠', desc: '外圈 18 格光強化框住高連擊核心！' }, { id: 'mob_light_nova', icon: '✨', name: '謎光審判炮', tag: '26倍光直傷', desc: '對全體造成 26 倍無視防禦光直傷！' }],
      desc: '以太陽水晶與黃金雕鑄的遠古神獸，唯智慧與勇氣兼備者可過其門。' },

    // --- DARK (6) ---
    { key: 'dullahan', id: 'card_mob_dullahan', name: '冥界無頭騎士・杜拉罕', short: '無頭騎士', race: '不死鬼怪', el: 'dark', arch: 'knight', rarity: 'SR 鬼怪',
      skill: { name: '斷魂黑炎斬', effects: [{ kind: 'burn', count: 2 }, { kind: 'obscure', count: 3 }], desc: '點燃 2 顆🔥珠並以🌑迷霧籠罩 3 顆珠！' },
      cardSkills: [{ id: 'fafnir_void_breath', icon: '🐴', name: '無頭騎士斬首擊', tag: '32倍暗直傷', desc: '造成 32 倍暗直傷並延遲敵方 CD +1！' }, { id: 'mob_to_dark', icon: '🌙', name: '幽冥轉暗', tag: '轉暗強化', desc: '光與障礙珠轉為暗強化珠！' }],
      desc: '高舉幽紫魂火戰刃奔馳於冥霧中的無頭黑騎士，令敵膽寒。' },
    { key: 'cthulhu_spawn', id: 'card_mob_cthulhu_spawn', name: '深淵觸手邪神・克蘇魯嗣', short: '深淵邪嗣', race: '魔族', el: 'dark', arch: 'eldritch', rarity: 'SR 邪神',
      skill: { name: '舊日瘋狂風化', effects: [{ kind: 'weather', count: 2 }, { kind: 'obscure', count: 3 }], desc: '召喚 2 顆🌪風化珠並遮蔽 3 顆🌑迷霧珠！' },
      cardSkills: [{ id: 'new_double_t_board', icon: '🐙', name: '舊日雙 T 混沌陣', tag: '破全盾・+4C', desc: '無視全護盾並排成雙 T 型暗光陣！' }, { id: 'mob_full_dark', icon: '🌑', name: '深淵全暗吞噬', tag: '全暗強化', desc: '全盤 30 顆轉為暗強化符石！' }],
      desc: '自星海深處甦醒的紫黑觸手邪神眷族，凝視其雙瞳即陷入混沌。' },
    { key: 'skoll_wolf', id: 'card_mob_skoll_wolf', name: '暗影魔狼刺客・斯庫爾', short: '噬日魔狼', race: '獸類', el: 'dark', arch: 'beast', rarity: 'SR 魔獸',
      skill: { name: '噬日影襲', effects: [{ kind: 'obscure', count: 4 }, { kind: 'time_penalty', amount: 1.5 }], desc: '以 4 顆🌑迷霧吞噬光明並減時 1.5 秒！' },
      cardSkills: [{ id: 'fafnir_wing_v', icon: '🐺', name: '魔狼暗影 V 襲', tag: 'V字暗光・直傷', desc: '排成 V 字暗強化陣並造成全體暗直傷！' }, { id: 'mob_to_dark', icon: '🌑', name: '吞日轉暗', tag: '轉暗強化', desc: '將光珠與障礙轉為暗強化珠！' }],
      desc: '追逐並吞噬太陽的北歐暗影魔狼，利爪帶著撕裂星光之暗。' },
    { key: 'morgan_witch', id: 'card_mob_morgan_witch', name: '幽冥血月魔女・摩根', short: '血月魔女', race: '魔族', el: 'dark', arch: 'witch', rarity: 'SR 魔女',
      skill: { name: '血月咒鎖', effects: [{ kind: 'lock', count: 3 }, { kind: 'burn', count: 2 }], desc: '鎖定 3 顆⛓珠並點燃 2 顆🔥燃燒珠！' },
      cardSkills: [{ id: 'fafnir_dragon_roar', icon: '🧙', name: '血月時間詛咒', tag: '延遲CD+2・2x攻', desc: '敵全體 CD +2，本回合全隊攻 2x 且破防！' }, { id: 'mob_to_dark', icon: '🔮', name: '魔咒轉暗', tag: '轉暗強化', desc: '光與障礙轉為暗強化符石！' }],
      desc: '執掌血月黑魔導書的絕世魔女，能以禁咒支配整個戰場。' },
    { key: 'dracolich', id: 'card_mob_dracolich', name: '白骨暴君魔龍・德拉科利奇', short: '白骨魔龍', race: '龍類', el: 'dark', arch: 'dragon', rarity: 'SR 骨龍',
      skill: { name: '亡骨冥息', effects: [{ kind: 'weather', count: 2 }, { kind: 'freeze', count: 2 }], desc: '降下 2 顆🌪風化珠與 2 顆❄冰凍珠！' },
      cardSkills: [{ id: 'fafnir_void_breath', icon: '🦴', name: '白骨滅絕吐息', tag: '32倍暗直傷', desc: '對全體造成 32 倍無視防禦暗直傷並延遲 CD！' }, { id: 'mob_full_dark', icon: '💀', name: '死龍全暗星域', tag: '全暗強化', desc: '全盤轉為暗強化符石！' }],
      desc: '以冥火重塑身軀的不死遠古骨龍，肋骨間燃燒著紫藍靈魂熔爐。' },
    { key: 'void_arachne', id: 'card_mob_void_arachne', name: '虛空吞星巨蛛・阿拉克妮', short: '吞星巨蛛', race: '蟲獸', el: 'dark', arch: 'arachnid', rarity: 'SR 蟲魔',
      skill: { name: '虛空蛛網全鎖', effects: [{ kind: 'lock', count: 4 }, { kind: 'obscure', count: 2 }], desc: '編織蛛網鎖定 4 顆⛓珠並遮蔽 2 顆🌑珠！' },
      cardSkills: [{ id: 'chronos_time_stop', icon: '🕷', name: '蛛網時空束縛', tag: '10秒自由排珠', desc: '開啟 10 秒自由排珠並無視防禦！' }, { id: 'mob_to_dark', icon: '🕸', name: '暗網轉珠', tag: '轉暗強化', desc: '淨化障礙並轉為暗強化珠！' }],
      desc: '在虛空裂縫間編織星光捕網的巨型黑晶魔蛛。' }
  ];

  NEW_30_MOBS.forEach((m) => {
    const artKey = `exp_mob_${m.key}`;
    const portrait = Art.registerMonster({ artKey, element: m.el, arch: m.arch, tails: !!m.tails });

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
      hp: isSr ? 4450 : 3200,
      atk: isSr ? 2150 : 1780,
      rcv: isSr ? 420 : 280,
      cdMax: isSr ? 5 : 4,
      startCd: 1,
      portrait,
      quote: `「${m.name} 聽從星穹召喚師的號令，橫掃敵陣！」`,
      leaderSkillName: `${m.short}霸域`,
      leaderSkillDesc: `全隊攻擊 ${isSr ? '3.3x' : '2.7x'}、生命 1.4x；${NS.ELEMENTS[m.el].name}屬性額外 1.4x！`,
      leaderRule: { teamAtk: isSr ? 3.3 : 2.7, teamHp: 1.4, elBoost: m.el, elMult: 1.4 },
      skills: m.cardSkills,
      skillName: m.cardSkills[0].name,
      skillTag: m.cardSkills[0].tag,
      skillDesc: m.cardSkills[0].desc,
      skillType: m.cardSkills[0].id
    };

    NS.CARD_CATALOG[cardObj.id] = cardObj;
    NS.ALL_CARDS.push(cardObj);
    NS.GACHA_POOL.push({ cardId: cardObj.id, weight: isSr ? 5 : 6, tier: isSr ? 'sr' : 'r' });
  });

  /* =========================================================================
     PART 2: 20 BRAND-NEW ULTRA-POWERFUL BLACK-GOLD LIMITED LEGENDS (黑金 限定)
     4 Per Element (Light / Fire / Water / Wood / Dark), Covering All 8 Races!
     ========================================================================= */
  const NEW_20_BLACKGOLD = [
    // --- LIGHT BLACK-GOLD (4) ---
    { id: 'card_bg_zeus', name: '雷霆眾神之王・宙斯', short: '眾神之王宙斯', race: '神族', el: 'light', wing: 'angel', body: 'god', hair: '#fef08a',
      hp: 7400, atk: 3480, rcv: 820, quote: '「奧林帕斯的萬雷聽吾敕令——審判降臨，萬物臣服！」',
      lsName: '奧林帕斯萬雷神權', lsDesc: '全隊攻擊 5.6x、生命 2.1x；光屬性額外 1.5x；≥4 Combo 再 1.35x；轉珠 +3 秒！',
      lsRule: { teamAtk: 5.6, teamHp: 2.1, elBoost: 'light', elMult: 1.5, comboMin: 4, comboAtk: 1.35, moveTimeBonus: 3.0 },
      skills: [
        { id: 'bg_zeus_judgment', icon: '⚡', name: '奧林帕斯萬雷裁決', tag: '黑金・60倍破全盾・十字T陣', desc: '無視一切護盾造成 60 倍光屬全體直傷，並展開「光水雙 T 十字高連擊陣」（輕滑爆 +4 Combo）！' },
        { id: 'arthur_full_light', icon: '☀', name: '眾神全盤雷光', tag: '全光強化', desc: '全盤 30 顆轉為光強化符石！' },
        { id: 'new_armor_shield', icon: '🛡', name: '神王埃癸斯之盾', tag: '50%減傷・轉光', desc: '開啟 50% 減傷護盾並淨化轉光強化！' }
      ] },
    { id: 'card_bg_metatron', name: '天界書記神・梅塔特隆', short: '書記神梅塔特隆', race: '神族', el: 'light', wing: 'angel', body: 'god', hair: '#f8fafc',
      hp: 6900, atk: 3320, rcv: 1080, quote: '「三十六翼展開之刻，一切因果皆已書寫於星穹法典。」',
      lsName: '天界契約之書', lsDesc: '全隊攻擊 5.4x、生命 2.2x；光屬性額外 1.5x；轉珠時間 +4 秒！',
      lsRule: { teamAtk: 5.4, teamHp: 2.2, elBoost: 'light', elMult: 1.5, moveTimeBonus: 4.0 },
      skills: [
        { id: 'bg_gaia_genesis', icon: '📜', name: '神聖星穹五屬法典', tag: '黑金・破全盾・+10秒', desc: '無視全護盾、轉珠 +10 秒、全隊 2.5x 攻並排成五屬全強化星陣！' },
        { id: 'bg_zeus_judgment', icon: '✨', name: '三十六翼神光審判', tag: '60倍光直傷', desc: '無視全護盾造成 60 倍光直傷並排高連擊陣！' },
        { id: 'chronos_time_stop', icon: '⏳', name: '神界絕對時停', tag: '10秒自由排珠', desc: '開啟 10 秒自由排珠並無視防禦！' }
      ] },
    { id: 'card_bg_excalibur', name: '聖劍皇者・亞瑟王・覺醒', short: '聖劍皇亞瑟', race: '人族', el: 'light', wing: 'angel', body: 'god', hair: '#fde68a',
      hp: 7100, atk: 3560, rcv: 760, quote: '「王者之劍承載萬民祈願——以誓約勝利之光斬開星塔蒼穹！」',
      lsName: '圓桌永恆聖劍誓約', lsDesc: '全隊攻擊 5.8x、生命 2.0x；光屬性額外 1.5x；≥5 Combo 再 1.4x！',
      lsRule: { teamAtk: 5.8, teamHp: 2.0, elBoost: 'light', elMult: 1.5, comboMin: 5, comboAtk: 1.4 },
      skills: [
        { id: 'bg_zeus_judgment', icon: '⚔', name: '誓約勝利之星光斬', tag: '黑金・60倍破全盾', desc: '無視一切護盾降下 60 倍聖劍光波並展開雙 T 光水連擊陣！' },
        { id: 'arthur_holy_cross', icon: '✚', name: '聖王十字光耀', tag: '十字攻×1.45', desc: '盤面排成黃金十字光強化陣！' },
        { id: 'arthur_full_light', icon: '👑', name: '不列顛全光聖域', tag: '全光強化', desc: '全盤 30 顆轉為光強化符石！' }
      ] },
    { id: 'card_bg_hyperion_mech', name: '星穹殲滅機皇・海伯利昂', short: '殲滅機皇', race: '機械族', el: 'light', wing: 'mech', body: 'mech_god', hair: '#e2e8f0',
      hp: 8200, atk: 3420, rcv: 460, quote: '「超維反物質爐心 300% 出力——殲滅一切威脅目標。」',
      lsName: '零號機皇超載矩陣', lsDesc: '全隊攻擊 5.5x、生命 2.4x；光屬性額外 1.5x；轉珠 +3 秒！',
      lsRule: { teamAtk: 5.5, teamHp: 2.4, elBoost: 'light', elMult: 1.5, moveTimeBonus: 3.0 },
      skills: [
        { id: 'bg_zeus_judgment', icon: '🤖', name: '軌道殲滅光束炮', tag: '黑金・60倍破全盾', desc: '無視一切護盾轟出 60 倍光屬軌道炮並重組高連擊盤面！' },
        { id: 'new_armor_shield', icon: '🛡', name: '絕對AT力場護盾', tag: '50%減傷・轉光', desc: '開啟 50% 減傷護盾並淨化轉光強化！' },
        { id: 'bg_gaia_genesis', icon: '⚙', name: '星核五屬超頻', tag: '破全盾・五屬陣', desc: '無視護盾、+10 秒轉珠並排成五屬強化陣！' }
      ] },

    // --- FIRE BLACK-GOLD (4) ---
    { id: 'card_bg_amaterasu', name: '天照大御神・日輪熾焰', short: '天照大御神', race: '神族', el: 'fire', wing: 'phoenix', body: 'god', hair: '#fef3c7',
      hp: 7100, atk: 3460, rcv: 1050, quote: '「八咫鏡映照萬世光明——在高天原熾陽之前，黑夜將不復存在！」',
      lsName: '高天原日輪神威', lsDesc: '全隊攻擊 5.5x、生命 2.1x；火屬性額外 1.55x；轉珠 +3.5 秒！',
      lsRule: { teamAtk: 5.5, teamHp: 2.1, elBoost: 'fire', elMult: 1.55, moveTimeBonus: 3.5 },
      skills: [
        { id: 'bg_surtur_ragnarok', icon: '☀', name: '天岩戶日輪焚天', tag: '黑金・65倍・雙橫六火', desc: '無視全護盾造成 65 倍火直傷、全隊 2.8x 攻，並排成雙橫六火強化＋心 2×2 方陣！' },
        { id: 'new_twin_square_board', icon: '🌸', name: '高天原生命方陣', tag: '雙2×2・大補血', desc: '立補 30% HP 並排成雙火心 2×2 強化方陣！' },
        { id: 'bg_gaia_genesis', icon: '🔥', name: '八咫鏡五屬神陣', tag: '破全盾・+10秒', desc: '無視護盾＋轉珠 +10 秒＋五屬全強化陣！' }
      ] },
    { id: 'card_bg_surtur', name: '末日炎魔皇・蘇爾特爾', short: '末日炎魔皇', race: '魔族', el: 'fire', wing: 'demon', body: 'god', hair: '#fb923c',
      hp: 7300, atk: 3780, rcv: 420, quote: '「以諸神黃昏的炎之魔劍，將九界盡數焚化為灰燼吧！」',
      lsName: '穆斯貝爾末日烈焰', lsDesc: '全隊攻擊 6.0x、生命 1.9x；火屬性額外 1.55x；≥4 Combo 再 1.35x！',
      lsRule: { teamAtk: 6.0, teamHp: 1.9, elBoost: 'fire', elMult: 1.55, comboMin: 4, comboAtk: 1.35 },
      skills: [
        { id: 'bg_surtur_ragnarok', icon: '🌋', name: '黃昏魔劍・焚世斬', tag: '黑金・65倍・2.8x攻', desc: '無視一切護盾造成 65 倍火直傷，全隊 2.8x 攻並排雙橫六火強化＋心方陣！' },
        { id: 'asura_full_fire', icon: '🔥', name: '末日全火焦土', tag: '全火強化', desc: '全盤 30 顆轉為火強化並追加直傷！' },
        { id: 'asura_x_slash', icon: '✕', name: '炎魔雙刃 X 陣', tag: 'X字火強化', desc: '排成 X 字火強化斬紋！' }
      ] },
    { id: 'card_bg_ignis_dragon', name: '紅蓮創世龍皇・伊格尼爾', short: '紅蓮龍皇', race: '龍類', el: 'fire', wing: 'dragon', body: 'dragon_god', hair: '#f97316',
      hp: 8400, atk: 3620, rcv: 380, quote: '「古龍血脈沸騰之日，連星辰亦須向紅蓮龍翼俯首！」',
      lsName: '太古紅蓮龍皇霸權', lsDesc: '全隊攻擊 5.8x、生命 2.3x；火屬性額外 1.5x！',
      lsRule: { teamAtk: 5.8, teamHp: 2.3, elBoost: 'fire', elMult: 1.5 },
      skills: [
        { id: 'bg_surtur_ragnarok', icon: '🐉', name: '紅蓮創世龍焰咆哮', tag: '黑金・65倍破全盾', desc: '無視一切護盾造成 65 倍火直傷、全隊 2.8x 攻並排雙橫六火陣！' },
        { id: 'fafnir_dragon_roar', icon: '👑', name: '龍皇威壓延遲', tag: '延遲CD+2・破防', desc: '敵全體 CD +2、全隊 2x 攻且無視防禦！' },
        { id: 'asura_full_fire', icon: '🌋', name: '紅蓮全火天域', tag: '全火強化', desc: '全盤轉為火強化符石！' }
      ] },
    { id: 'card_bg_suzaku', name: '南方朱雀神尊・熾鳳', short: '朱雀神尊', race: '獸類', el: 'fire', wing: 'phoenix', body: 'beast_god', hair: '#fca5a5',
      hp: 7000, atk: 3490, rcv: 960, quote: '「朱雀展翼，南天化為不滅熾陽——浴火重生，百戰不殆！」',
      lsName: '四象南天朱雀聖域', lsDesc: '全隊攻擊 5.5x、生命 2.1x；火屬性額外 1.5x；轉珠 +3 秒！',
      lsRule: { teamAtk: 5.5, teamHp: 2.1, elBoost: 'fire', elMult: 1.5, moveTimeBonus: 3.0 },
      skills: [
        { id: 'bg_surtur_ragnarok', icon: '🐦', name: '南天朱雀焚世陣', tag: '黑金・65倍・2.8x攻', desc: '無視全護盾造成 65 倍火直傷、全隊 2.8x 攻並排雙橫六火＋心方陣！' },
        { id: 'bg_poseidon_abyss', icon: '💖', name: '不死鳳凰涅槃', tag: '回滿血・65%減傷', desc: '全體延遲 CD +3、回滿 100% HP、啟動 65% 減傷護盾！' },
        { id: 'new_twin_square_board', icon: '🔥', name: '朱雀雙生命方陣', tag: '雙2×2方陣', desc: '立補 30% HP 並排雙火心 2×2 方陣！' }
      ] },

    // --- WATER BLACK-GOLD (4) ---
    { id: 'card_bg_poseidon', name: '滄溟海皇神・波塞頓', short: '海皇神波塞頓', race: '神族', el: 'water', wing: 'angel', body: 'god', hair: '#7dd3fc',
      hp: 7800, atk: 3440, rcv: 860, quote: '「萬海歸宗，三叉戟所指之處，狂濤將吞沒一切敵陣！」',
      lsName: '亞特蘭提斯海皇神權', lsDesc: '全隊攻擊 5.6x、生命 2.2x；水屬性額外 1.55x；轉珠 +3 秒！',
      lsRule: { teamAtk: 5.6, teamHp: 2.2, elBoost: 'water', elMult: 1.55, moveTimeBonus: 3.0 },
      skills: [
        { id: 'bg_poseidon_abyss', icon: '🔱', name: '滄溟永凍絕對守護', tag: '黑金・CD+3・65%減傷・滿血', desc: '全體敵人 CD +3、回滿 100% HP、開啟 65% 聖盾減傷，並排成水心雙 2×2 強化方陣！' },
        { id: 'thor_full_water', icon: '🌊', name: '海皇星海全水', tag: '全水・+3秒', desc: '全盤 30 顆轉水強化並延長轉珠 +3 秒！' },
        { id: 'thor_thunder_strike', icon: '⚡', name: '三叉戟怒濤斬', tag: '28倍水直傷', desc: '造成 28 倍無視防禦水直傷！' }
      ] },
    { id: 'card_bg_cocytus', name: '絕對零度魔皇・科賽特斯', short: '極凍魔皇', race: '魔族', el: 'water', wing: 'demon', body: 'god', hair: '#bae6fd',
      hp: 7200, atk: 3680, rcv: 540, quote: '「在冥河第九層的永恆冰獄中，連時間都將停止流動！」',
      lsName: '冰獄絕對零度魔域', lsDesc: '全隊攻擊 5.9x、生命 2.0x；水屬性額外 1.55x；≥4 Combo 再 1.3x！',
      lsRule: { teamAtk: 5.9, teamHp: 2.0, elBoost: 'water', elMult: 1.55, comboMin: 4, comboAtk: 1.3 },
      skills: [
        { id: 'bg_poseidon_abyss', icon: '❄', name: '絕對零度冰封世界', tag: '黑金・CD+3・65%減傷', desc: '敵全體 CD +3、滿血復活、啟動 65% 減傷護盾並展開水心雙 2×2 方陣！' },
        { id: 'chronos_time_stop', icon: '⏳', name: '冰獄時空凝結', tag: '10秒自由排珠', desc: '開啟 10 秒自由排珠並無視防禦！' },
        { id: 'thor_full_water', icon: '🧊', name: '永凍全水盤面', tag: '全水強化', desc: '全盤轉為水強化符石！' }
      ] },
    { id: 'card_bg_undine_queen', name: '深藍星海妖精皇・溫蒂妮', short: '星海妖精皇', race: '妖精類', el: 'water', wing: 'fairy', body: 'god', hair: '#93c5fd',
      hp: 6600, atk: 3360, rcv: 1380, quote: '「星海之泉滋養萬物生靈——在我的歌聲裡，你們將永不倒下！」',
      lsName: '深藍星泉妖精聖約', lsDesc: '全隊攻擊 5.4x、生命 2.2x；水屬性額外 1.5x；轉珠時間 +4.5 秒！',
      lsRule: { teamAtk: 5.4, teamHp: 2.2, elBoost: 'water', elMult: 1.5, moveTimeBonus: 4.5 },
      skills: [
        { id: 'bg_poseidon_abyss', icon: '💧', name: '星海永生治癒詠嘆', tag: '黑金・回滿血・CD+3', desc: '敵全體 CD +3、回滿 100% 體力、開啟 65% 減傷並展開水心雙 2×2 方陣！' },
        { id: 'bg_gaia_genesis', icon: '🌌', name: '星海五屬奇蹟', tag: '破全盾・+10秒', desc: '無視一切護盾、+10 秒轉珠並排五屬強化陣！' },
        { id: 'thor_order_board', icon: '✨', name: '妖精高連擊水陣', tag: '高Combo陣', desc: '排成光水心交錯高連擊陣！' }
      ] },
    { id: 'card_bg_seiryu', name: '東方蒼龍神尊・青龍', short: '青龍神尊', race: '龍類', el: 'water', wing: 'dragon', body: 'dragon_god', hair: '#38bdf8',
      hp: 8300, atk: 3580, rcv: 520, quote: '「蒼龍出海，雷雲隨行——東方星宿之威，貫穿一切護盾！」',
      lsName: '四象東方蒼龍星域', lsDesc: '全隊攻擊 5.8x、生命 2.3x；水屬性額外 1.5x；≥4 Combo 再 1.3x！',
      lsRule: { teamAtk: 5.8, teamHp: 2.3, elBoost: 'water', elMult: 1.5, comboMin: 4, comboAtk: 1.3 },
      skills: [
        { id: 'bg_poseidon_abyss', icon: '🐲', name: '蒼龍御海守護陣', tag: '黑金・CD+3・65%減傷', desc: '敵全體 CD +3、滿血回復、開啟 65% 減傷並展開水心方陣！' },
        { id: 'bg_zeus_judgment', icon: '⚡', name: '青龍雷濤破盾斬', tag: '60倍破全盾', desc: '無視一切護盾降下 60 倍神雷並排高連擊雙 T 陣！' },
        { id: 'thor_full_water', icon: '🌊', name: '滄溟全水龍潮', tag: '全水・+3秒', desc: '全盤轉為水強化符石並 +3 秒！' }
      ] },

    // --- WOOD BLACK-GOLD (4) ---
    { id: 'card_bg_gaia', name: '創世大地母神・蓋亞', short: '大地母神蓋亞', race: '神族', el: 'wood', wing: 'fairy', body: 'god', hair: '#86efac',
      hp: 8200, atk: 3420, rcv: 1220, quote: '「萬物皆生於大地之母的懷抱——五屬元素啊，共鳴創世之光吧！」',
      lsName: '原初大地創世庇護', lsDesc: '全隊攻擊 5.6x、生命 2.4x；木屬性額外 1.55x；轉珠 +4 秒！',
      lsRule: { teamAtk: 5.6, teamHp: 2.4, elBoost: 'wood', elMult: 1.55, moveTimeBonus: 4.0 },
      skills: [
        { id: 'bg_gaia_genesis', icon: '🌍', name: '原初創世五屬星域', tag: '黑金・破全盾・+10秒・2.5x攻', desc: '無視一切護盾、轉珠時間 +10 秒、全隊 2.5x 攻並排成「五屬＋心」全強化盤面！' },
        { id: 'new_wood_row6_strike', icon: '🌿', name: '大地橫六破甲斬', tag: '26倍直傷・雙橫6', desc: '造成 26 倍木直傷並排雙橫六木強化陣！' },
        { id: 'elise_heart_shape', icon: '💖', name: '母神心形生命陣', tag: '心木強化陣', desc: '排成巨大心形強化珠陣！' }
      ] },
    { id: 'card_bg_oberon', name: '永恆妖精帝王・奧伯龍', short: '妖精王奧伯龍', race: '妖精類', el: 'wood', wing: 'fairy', body: 'god', hair: '#bef264',
      hp: 6800, atk: 3520, rcv: 1260, quote: '「仲夏夜的幻夢無邊無際——在妖精王的星林中迷失吧！」',
      lsName: '仲夏幻夢妖精王權', lsDesc: '全隊攻擊 5.7x、生命 2.1x；木屬性額外 1.5x；≥4 Combo 再 1.35x；轉珠 +3.5 秒！',
      lsRule: { teamAtk: 5.7, teamHp: 2.1, elBoost: 'wood', elMult: 1.5, comboMin: 4, comboAtk: 1.35, moveTimeBonus: 3.5 },
      skills: [
        { id: 'bg_gaia_genesis', icon: '🦋', name: '仲夏夜五屬幻夢陣', tag: '黑金・破全盾・+10秒', desc: '無視一切護盾、轉珠 +10 秒、全隊 2.5x 攻並排五屬強化高連擊陣！' },
        { id: 'bg_poseidon_abyss', icon: '💚', name: '幻森時光停滯治癒', tag: 'CD+3・65%減傷', desc: '敵全體 CD +3、回滿 100% HP 並展開 65% 聖盾！' },
        { id: 'mob_full_wood', icon: '🌳', name: '永恆全木仙境', tag: '全木強化', desc: '全盤 30 顆轉為木強化符石！' }
      ] },
    { id: 'card_bg_byakko', name: '西方白虎神尊・雷風', short: '白虎神尊', race: '獸類', el: 'wood', wing: 'angel', body: 'beast_god', hair: '#f1f5f9',
      hp: 7400, atk: 3680, rcv: 680, quote: '「西方殺伐之神降臨——疾風猛虎一爪撕裂萬重結界！」',
      lsName: '四象西方白虎狂嵐', lsDesc: '全隊攻擊 5.9x、生命 2.0x；木屬性額外 1.55x；≥4 Combo 再 1.3x！',
      lsRule: { teamAtk: 5.9, teamHp: 2.0, elBoost: 'wood', elMult: 1.55, comboMin: 4, comboAtk: 1.3 },
      skills: [
        { id: 'bg_gaia_genesis', icon: '🐯', name: '白虎罡風五屬破界', tag: '黑金・破全盾・2.5x攻', desc: '無視全護盾、轉珠 +10 秒、全隊 2.5x 攻並排五屬全強化盤面！' },
        { id: 'new_wood_row6_strike', icon: '⚔', name: '白虎雙橫六裂風斬', tag: '26倍直傷・雙橫6', desc: '造成 26 倍木直傷並排雙橫六破防陣！' },
        { id: 'new_armor_shield', icon: '🛡', name: '白虎金剛罡氣', tag: '50%減傷', desc: '啟動 50% 符石聖盾減傷！' }
      ] },
    { id: 'card_bg_world_mech', name: '世界樹零號機神・尤格機皇', short: '世界樹機皇', race: '機械族', el: 'wood', wing: 'mech', body: 'mech_god', hair: '#4ade80',
      hp: 8600, atk: 3440, rcv: 540, quote: '「生體星核同步率 400%——世界樹裝甲展開，守護全艦隊！」',
      lsName: '生體世界樹零號協議', lsDesc: '全隊攻擊 5.5x、生命 2.5x；木屬性額外 1.5x；轉珠 +3 秒！',
      lsRule: { teamAtk: 5.5, teamHp: 2.5, elBoost: 'wood', elMult: 1.5, moveTimeBonus: 3.0 },
      skills: [
        { id: 'bg_gaia_genesis', icon: '⚙', name: '零號機五屬同步陣', tag: '黑金・破全盾・+10秒', desc: '無視一切護盾、+10 秒轉珠、2.5x 攻並排五屬全強化盤面！' },
        { id: 'new_armor_shield', icon: '🛡', name: '生體超合金護盾', tag: '50%減傷', desc: '啟動 50% 減傷護盾並淨化全障礙！' },
        { id: 'new_wood_row6_strike', icon: '🌿', name: '世界樹光子橫炮', tag: '雙橫6破防', desc: '造成 26 倍木直傷並排雙橫六木強化陣！' }
      ] },

    // --- DARK BLACK-GOLD (4) ---
    { id: 'card_bg_hades', name: '冥界至尊神皇・黑帝斯', short: '冥皇黑帝斯', race: '神族', el: 'dark', wing: 'demon', body: 'god', hair: '#c084fc',
      hp: 7600, atk: 3740, rcv: 680, quote: '「黃泉之門為汝敞開——在冥界主宰之前，生與死皆由吾定！」',
      lsName: '冥府永夜至尊王權', lsDesc: '全隊攻擊 6.0x、生命 2.1x；暗屬性額外 1.55x；≥4 Combo 再 1.35x！',
      lsRule: { teamAtk: 6.0, teamHp: 2.1, elBoost: 'dark', elMult: 1.55, comboMin: 4, comboAtk: 1.35 },
      skills: [
        { id: 'bg_hades_eclipse', icon: '💀', name: '冥界永恆日蝕審判', tag: '黑金・70倍破全盾・雙T陣', desc: '無視一切護盾造成 70 倍暗屬全體直傷、敵全體 CD +2，並排成「雙 T 暗光強化陣」（+4 Combo）！' },
        { id: 'mob_full_dark', icon: '🌑', name: '黃泉全盤暗蝕', tag: '全暗強化', desc: '全盤 30 顆轉為暗強化符石！' },
        { id: 'bg_artemis_eclipse', icon: '🌙', name: '冥河靜止領域', tag: 'CD+3・大回血', desc: '敵全體 CD +3、回血 80% 並無視護盾！' }
      ] },
    { id: 'card_bg_lucifer_fallen', name: '墮天黎明魔皇・路西法', short: '墮天路西法', race: '魔族', el: 'dark', wing: 'demon', body: 'god', hair: '#f8fafc',
      hp: 7300, atk: 3820, rcv: 740, quote: '「吾乃拂曉之星、墮天之王——以黑羽與晨光重寫這座聖塔的命運！」',
      lsName: '拂曉墮天六翼霸權', lsDesc: '全隊攻擊 6.2x、生命 2.0x；暗屬性額外 1.55x；≥4 Combo 再 1.4x；轉珠 +3 秒！',
      lsRule: { teamAtk: 6.2, teamHp: 2.0, elBoost: 'dark', elMult: 1.55, comboMin: 4, comboAtk: 1.4, moveTimeBonus: 3.0 },
      skills: [
        { id: 'bg_hades_eclipse', icon: '😈', name: '墮天拂曉雙 T 滅世', tag: '黑金・70倍破全盾・CD+2', desc: '無視全護盾造成 70 倍暗直傷、延遲敵方 CD +2，並排成雙 T 型暗光陣（+4 Combo）！' },
        { id: 'bg_nidhogg_cataclysm', icon: '🖤', name: '六翼星墮破滅斬', tag: '52倍直傷・V字陣', desc: '無視護盾造成 52 倍暗直傷並展開雙翼暗光陣！' },
        { id: 'chronos_time_stop', icon: '⏳', name: '魔皇暗時空停滯', tag: '10秒自由排珠', desc: '開啟 10 秒自由排珠並無視防禦！' }
      ] },
    { id: 'card_bg_odin', name: '北歐獨眼戰神・奧丁', short: '戰神奧丁', race: '神族', el: 'dark', wing: 'angel', body: 'god', hair: '#e2e8f0',
      hp: 7900, atk: 3680, rcv: 660, quote: '「以雙鴉洞察未來，以必中之神槍岡格尼爾貫穿一切虛妄！」',
      lsName: '英靈殿永恆之槍', lsDesc: '全隊攻擊 5.8x、生命 2.2x；暗屬性額外 1.55x；轉珠 +3 秒！',
      lsRule: { teamAtk: 5.8, teamHp: 2.2, elBoost: 'dark', elMult: 1.55, moveTimeBonus: 3.0 },
      skills: [
        { id: 'bg_hades_eclipse', icon: '🔱', name: '岡格尼爾必中神槍', tag: '黑金・70倍破全盾・CD+2', desc: '無視一切護盾造成 70 倍暗直傷、敵全體 CD +2 並排雙 T 共鳴陣！' },
        { id: 'bg_gaia_genesis', icon: '👁', name: '盧恩智慧五屬星陣', tag: '破全盾・+10秒', desc: '無視護盾、+10 秒轉珠、2.5x 攻並排五屬全強化陣！' },
        { id: 'fafnir_dragon_roar', icon: '⚔', name: '英靈殿戰吼', tag: 'CD+2・2x攻破防', desc: '全體敵人 CD +2，全隊 2x 攻並無視防禦！' }
      ] },
    { id: 'card_bg_nyarlathotep', name: '混沌千面邪皇・奈亞拉托提普', short: '混沌邪皇', race: '不死鬼怪', el: 'dark', wing: 'demon', body: 'dragon_god', hair: '#a855f7',
      hp: 8500, atk: 3900, rcv: 580, quote: '「萬界不過是吾掌中的棋盤——在混沌終焉之中起舞吧！」',
      lsName: '無貌混沌星穹終焉', lsDesc: '全隊攻擊 6.4x、生命 2.3x；暗屬性額外 1.6x；≥5 Combo 再 1.4x！',
      lsRule: { teamAtk: 6.4, teamHp: 2.3, elBoost: 'dark', elMult: 1.6, comboMin: 5, comboAtk: 1.4 },
      skills: [
        { id: 'bg_hades_eclipse', icon: '🌌', name: '混沌千面終焉破界', tag: '黑金・70倍破全盾・雙T陣', desc: '無視一切護盾轟下 70 倍混沌直傷、敵 CD +2 並排雙 T 型暗光陣！' },
        { id: 'bg_surtur_ragnarok', icon: '☄', name: '星穹崩毀雙橫斬', tag: '65倍・2.8x攻', desc: '無視全護盾造成 65 倍直傷與 2.8x 全隊爆發！' },
        { id: 'bg_poseidon_abyss', icon: '👁', name: '混沌時間逆轉', tag: 'CD+3・65%減傷・滿血', desc: '敵 CD +3、全隊滿血並開啟 65% 減傷護盾！' }
      ] }
  ];

  NEW_20_BLACKGOLD.forEach((bg) => {
    const artKey = `exp_${bg.id}`;
    const portrait = Art.registerBlackGold({
      artKey,
      element: bg.el,
      wingStyle: bg.wing,
      bodyForm: bg.body,
      hairColor: bg.hair,
      sides: bg.el === 'light' ? 8 : 6
    });

    const cardObj = {
      id: bg.id,
      name: bg.name,
      shortName: bg.short,
      race: bg.race,
      element: bg.el,
      rarity: '黑金 限定',
      hp: bg.hp,
      atk: bg.atk,
      rcv: bg.rcv,
      cdMax: 5,
      startCd: 0,
      portrait,
      quote: bg.quote,
      leaderSkillName: bg.lsName,
      leaderSkillDesc: bg.lsDesc,
      leaderRule: bg.lsRule,
      skills: bg.skills,
      skillName: bg.skills[0].name,
      skillTag: bg.skills[0].tag,
      skillDesc: bg.skills[0].desc,
      skillType: bg.skills[0].id
    };

    NS.CARD_CATALOG[cardObj.id] = cardObj;
    NS.ALL_CARDS.push(cardObj);
    NS.GACHA_POOL.push({ cardId: cardObj.id, weight: 4, tier: 'blackgold' });
  });

  // Celebratory Gift: Unlock 2 Flagship Black-Gold Legends immediately so players can experience Black-Gold power right away!
  if (Array.isArray(NS.STARTER_UNLOCKED_IDS)) {
    ['card_bg_zeus', 'card_bg_lucifer_fallen'].forEach((id) => {
      if (!NS.STARTER_UNLOCKED_IDS.includes(id)) NS.STARTER_UNLOCKED_IDS.push(id);
    });
  }

  /* =========================================================================
     PART 3: FIVE BRAND-NEW CHAPTERS (CH6 - CH10 -> 100 TOTAL PLAYABLE STAGES!)
     Featuring All 30 New Distinct Enemy Monsters & 5 Black-Gold Chapter Bosses!
     ========================================================================= */
  const NEW_5_CHAPTERS = [
    // CHAPTER 6: 雷霆機械神都 (Stages 51 - 60)
    {
      id: 'ch6', roman: 'VI',
      title: '第六章《雷霆機械神都》', shortTitle: '機械神都',
      subtitle: '10 關・魔王：光屬性／機械族（星穹殲滅機皇・海伯利昂）',
      difficulty: '★★★★★+', themeClass: 'theme-ch4', accentColor: '#38bdf8',
      bossName: '星穹殲滅機皇・海伯利昂', bossRaceElement: '光屬性・機械族',
      bossPortrait: NS.CARD_CATALOG.card_bg_hyperion_mech.portrait,
      clearExp: 4200,
      story: [
        {
          speaker: '聖鋼機神・神盾七號（機械族）',
          portrait: NS.CARD_CATALOG.card_mech_aegis.portrait,
          race: '機械族・聖鋼先鋒',
          text: '「突破第五封印後，我們正式踏入『神域上界』！第六層是失控的古代浮空機械神都，機皇海伯利昂正啟動超維電磁防禦網！」'
        }
      ],
      stages: buildTenStagesForChapter({
        chId: 'ch6', chNum: 6,
        stageNames: ['鋼鐵星門', '電磁長廊', '齒輪反應爐', '日輪戰車庫', '自律機甲陣', '高壓電塔', '古木生體艙', '雙翼機庫', '零號中樞門'],
        poolOrder: ['solar_chariot', 'druid_mech', 'coral_crab', 'seraph_guard', 'holy_pegasus', 'crystal_sphinx'],
        baseHp: 1850000, baseAtk: 38000, baseDef: 14000, baseClearExp: 4400,
        midShield: { type: 'combo', minCombo: 6, label: '機核 6+ Combo 盾', desc: '須達 6 Combo 以上貫穿電磁裝甲！' },
        bossSpec: {
          cardId: 'card_bg_hyperion_mech',
          name: '星穹殲滅機皇・海伯利昂', shortName: '殲滅機皇',
          race: '機械族（黑金魔王）', element: 'light', portrait: NS.CARD_CATALOG.card_bg_hyperion_mech.portrait,
          hp: 13500000, atk: 68000, def: 22000,
          shield: { type: 'enhanced', label: '超維強化符石盾', desc: '須含強化符石 (+) 破防！暗屬性造成 1.5x 剋制！' },
          preemptive: { name: '超載電磁網', effects: [{ kind: 'shock', count: 4 }, { kind: 'lock', count: 2 }] },
          bossSkills: [
            { name: '軌道高壓雷射', effects: [{ kind: 'shock', count: 4 }], desc: '施加 4 顆⚡電擊符石！' },
            { name: '反物質風化炮', effects: [{ kind: 'weather', count: 2 }, { kind: 'lock', count: 2 }], desc: '召喚 2 顆🌪風化珠與 2 顆⛓鎖定珠！' }
          ],
          phase2: {
            hp: 16500000, atk: 84000,
            banner: '殲滅機皇・300% 核心超載覺醒!!',
            shield: { type: 'puzzle', puzzle: NS.PUZZLE_PATTERNS.t_seal, label: '🧩 機皇拼圖盾（T型神印）', desc: '第二血條展開 T型拼圖盾！填滿發光框或開黑金破盾技！' },
            skill: { name: '超載全盤電鎖', effects: [{ kind: 'shock', count: 4 }, { kind: 'lock', count: 3 }] }
          },
          titleBanner: '星穹殲滅機皇・海伯利昂 啟動！',
          subtitleBanner: '第六封印黑金機械魔王！擊敗約 30% 機率掉落黑金卡【殲滅機皇】（須通關獲得）！',
          desc: '鎮守雷霆機械神都的終極機械皇帝，二階段開啟 300% 超載 T 型拼圖盾！'
        }
      })
    },

    // CHAPTER 7: 永夜冥淵死國 (Stages 61 - 70)
    {
      id: 'ch7', roman: 'VII',
      title: '第七章《永夜冥淵死國》', shortTitle: '永夜冥淵',
      subtitle: '10 關・魔王：暗屬性／神族（冥界至尊神皇・黑帝斯）',
      difficulty: '★★★★★★', themeClass: 'theme-ch1', accentColor: '#c084fc',
      bossName: '冥界至尊神皇・黑帝斯', bossRaceElement: '暗屬性・神族',
      bossPortrait: NS.CARD_CATALOG.card_bg_hades.portrait,
      clearExp: 5400,
      story: [
        {
          speaker: '墮天黎明魔皇・路西法（黑金魔族）',
          portrait: NS.CARD_CATALOG.card_bg_lucifer_fallen.portrait,
          race: '魔族・黑金限定',
          text: '「這裡是連光都無法抵達的第七封印『永夜冥淵』。無頭騎士、舊日邪嗣與白骨魔龍皆在冥皇黑帝斯麾下等待你的挑戰！」'
        }
      ],
      stages: buildTenStagesForChapter({
        chId: 'ch7', chNum: 7,
        stageNames: ['黃泉渡口', '斷魂黑林', '血月魔塔', '冥狼狩場', '蛛網深谷', '白骨祭壇', '舊日裂縫', '冥河冰岸', '死國審判廳'],
        poolOrder: ['dullahan', 'cthulhu_spawn', 'skoll_wolf', 'morgan_witch', 'dracolich', 'void_arachne'],
        baseHp: 2650000, baseAtk: 44000, baseDef: 18500, baseClearExp: 5600,
        midShield: { type: 'elements', elements: ['water', 'fire', 'wood'], label: '冥淵三屬盾', desc: '須同時消除水火木三屬突破冥界結界！' },
        bossSpec: {
          cardId: 'card_bg_hades',
          name: '冥界至尊神皇・黑帝斯', shortName: '冥皇黑帝斯',
          race: '神族（黑金魔王）', element: 'dark', portrait: NS.CARD_CATALOG.card_bg_hades.portrait,
          hp: 19000000, atk: 78000, def: 28000,
          shield: { type: 'combo', minCombo: 7, label: '冥府 7+ Combo 盾', desc: '須達 7 Combo 以上破盾（善用 T型+2連擊或雙T黑金技）！' },
          preemptive: { name: '黃泉永夜霧', effects: [{ kind: 'obscure', count: 5 }, { kind: 'weather', count: 2 }] },
          bossSkills: [
            { name: '冥王鎖魂陣', effects: [{ kind: 'lock', count: 4 }, { kind: 'obscure', count: 4 }], desc: '鎖定 4 顆珠並遮蔽 4 顆迷霧珠！' },
            { name: '死神鐮刀風化', effects: [{ kind: 'weather', count: 3 }, { kind: 'time_penalty', amount: 2 }], desc: '召喚 3 顆🌪風化珠並減時 2 秒！' }
          ],
          phase2: {
            hp: 23000000, atk: 96000,
            banner: '冥皇黑帝斯・永恆日蝕五屬審判!!',
            shield: { type: 'elements', elements: ['water', 'fire', 'wood', 'light', 'dark'], label: '冥府五屬同消盾', desc: '第二血條須同時消除五種屬性或發動黑金破盾技！' },
            skill: { name: '永夜日蝕降臨', effects: [{ kind: 'obscure', count: 5 }, { kind: 'weather', count: 2 }] }
          },
          titleBanner: '冥界至尊神皇・黑帝斯 降臨！',
          subtitleBanner: '第七封印黑金冥神！擊敗約 30% 機率掉落黑金卡【冥皇黑帝斯】（須通關獲得）！',
          desc: '執掌冥府萬靈的暗黑至尊神皇，擁有極致迷霧與二階段五屬同消盾！'
        }
      })
    },

    // CHAPTER 8: 黃金烈日神域 (Stages 71 - 80)
    {
      id: 'ch8', roman: 'VIII',
      title: '第八章《黃金烈日神域》', shortTitle: '烈日神域',
      subtitle: '10 關・魔王：火屬性／魔族（末日炎魔皇・蘇爾特爾）',
      difficulty: '★★★★★★+', themeClass: 'theme-ch3', accentColor: '#f97316',
      bossName: '末日炎魔皇・蘇爾特爾', bossRaceElement: '火屬性・魔族',
      bossPortrait: NS.CARD_CATALOG.card_bg_surtur.portrait,
      clearExp: 6800,
      story: [
        {
          speaker: '天照大御神・日輪熾焰（黑金神族）',
          portrait: NS.CARD_CATALOG.card_bg_amaterasu.portrait,
          race: '神族・黑金限定',
          text: '「第八封印是一片炙熱無垠的黃金烈日焦土！九尾妖狐、炎魔伊弗利特與迦樓羅守護於前，最深處則是手執末日魔劍的蘇爾特爾！」'
        }
      ],
      stages: buildTenStagesForChapter({
        chId: 'ch8', chNum: 8,
        stageNames: ['日輪沙海', '九尾炎宮', '熔核裂谷', '血族尖塔', '迦樓羅赤峰', '炎龍試煉場', '甲蟲熔洞', '聖甲日壇', '諸神黃昏門'],
        poolOrder: ['kyubi_fox', 'ifrit_titan', 'crimson_vamp', 'garuda_fire', 'ignis_knight', 'magma_beetle'],
        baseHp: 3600000, baseAtk: 52000, baseDef: 24000, baseClearExp: 7000,
        midShield: { type: 'enhanced', label: '日輪強化符石盾', desc: '攻擊須含強化符石 (+) 才能貫穿烈日火壁！' },
        bossSpec: {
          cardId: 'card_bg_surtur',
          name: '末日炎魔皇・蘇爾特爾', shortName: '末日炎魔皇',
          race: '魔族（黑金魔王）', element: 'fire', portrait: NS.CARD_CATALOG.card_bg_surtur.portrait,
          hp: 26000000, atk: 90000, def: 35000,
          shield: { type: 'puzzle', puzzle: NS.PUZZLE_PATTERNS.l_rune, label: '🧩 末日拼圖盾（L型聖紋）', desc: '第一血條即展開 L型拼圖結界！' },
          preemptive: { name: '穆斯貝爾焦炎', effects: [{ kind: 'burn', count: 4 }, { kind: 'lock', count: 2 }] },
          bossSkills: [
            { name: '末日魔劍連斬', effects: [{ kind: 'burn', count: 4 }, { kind: 'weather', count: 2 }], desc: '點燃 4 顆🔥珠並召喚 2 顆🌪風化珠！' },
            { name: '九界焚城熱浪', effects: [{ kind: 'burn', count: 5 }, { kind: 'time_penalty', amount: 2 }], desc: '點燃 5 顆🔥珠並減時 2 秒！' }
          ],
          phase2: {
            hp: 32000000, atk: 112000,
            banner: '蘇爾特爾・諸神黃昏終末烈焰!!',
            shield: { type: 'combo', minCombo: 7, label: '末日 7+ Combo 盾', desc: '第二血條須達 7 Combo 以上才能擊倒末日炎魔皇！' },
            skill: { name: '黃昏焚世火海', effects: [{ kind: 'burn', count: 5 }] }
          },
          titleBanner: '末日炎魔皇・蘇爾特爾 降臨！',
          subtitleBanner: '第八封印黑金炎魔！擊敗約 30% 機率掉落黑金卡【末日炎魔皇】（須通關獲得）！',
          desc: '燃盡九界的末日炎魔皇，二階段攻勢毀天滅地，水屬與聖盾減傷是致勝關鍵！'
        }
      })
    },

    // CHAPTER 9: 翠星幻夢仙境 (Stages 81 - 90)
    {
      id: 'ch9', roman: 'IX',
      title: '第九章《翠星幻夢仙境》', shortTitle: '幻夢仙境',
      subtitle: '10 關・魔王：木屬性／妖精類（永恆妖精帝王・奧伯龍）',
      difficulty: '★★★★★★★', themeClass: 'theme-ch2', accentColor: '#4ade80',
      bossName: '永恆妖精帝王・奧伯龍', bossRaceElement: '木屬性・妖精類',
      bossPortrait: NS.CARD_CATALOG.card_bg_oberon.portrait,
      clearExp: 8400,
      story: [
        {
          speaker: '創世大地母神・蓋亞（黑金神族）',
          portrait: NS.CARD_CATALOG.card_bg_gaia.portrait,
          race: '神族・黑金限定',
          text: '「第九封印是與凍結星海交織的翠星幻夢仙境！深海巨鯨、極地雪女、森靈神鹿與毒霧許德拉共舞於此，等待著妖精帝王奧伯龍的最終試煉！」'
        }
      ],
      stages: buildTenStagesForChapter({
        chId: 'ch9', chNum: 9,
        stageNames: ['翠星夢門', '毒霧九頭沼', '森靈鹿林', '食人花迷宮', '颶風獅王崖', '碧玉地穴', '冰霜鯨海', '雪女極光殿', '仲夏王座門'],
        poolOrder: ['venom_hydra', 'forest_stag', 'alraune_witch', 'zephyr_lion', 'jade_centipede', 'ice_whale', 'yukionna'],
        baseHp: 4800000, baseAtk: 60000, baseDef: 30000, baseClearExp: 8800,
        midShield: { type: 'elements', elements: ['water', 'fire', 'wood', 'light', 'dark'], label: '幻夢五屬同消盾', desc: '須於同回合消除五種屬性破盾！' },
        bossSpec: {
          cardId: 'card_bg_oberon',
          name: '永恆妖精帝王・奧伯龍', shortName: '妖精王奧伯龍',
          race: '妖精類（黑金魔王）', element: 'wood', portrait: NS.CARD_CATALOG.card_bg_oberon.portrait,
          hp: 36000000, atk: 105000, def: 42000,
          shield: { type: 'elements', elements: ['water', 'fire', 'wood', 'light', 'dark'], label: '仲夏五屬同消盾', desc: '第一血條即開啟五屬同消盾！' },
          preemptive: { name: '仲夏迷夢結界', effects: [{ kind: 'freeze', count: 3 }, { kind: 'obscure', count: 4 }] },
          bossSkills: [
            { name: '星林幻花封鎖', effects: [{ kind: 'lock', count: 4 }, { kind: 'freeze', count: 3 }], desc: '鎖定 4 顆珠並凍結 3 顆❄冰凍珠！' },
            { name: '夢境時光扭曲', effects: [{ kind: 'weather', count: 3 }, { kind: 'time_penalty', amount: 3 }], desc: '召喚 3 顆🌪風化珠並壓縮轉珠 -3 秒！' }
          ],
          phase2: {
            hp: 44000000, atk: 128000,
            banner: '奧伯龍・永恆十字星林領域!!',
            shield: { type: 'puzzle', puzzle: NS.PUZZLE_PATTERNS.cross5, label: '🧩 仙境拼圖盾（十字聖印）', desc: '第二血條展開十字拼圖盾！填滿十字或啟動黑金破盾技！' },
            skill: { name: '仲夏極限風暴', effects: [{ kind: 'weather', count: 3 }, { kind: 'lock', count: 3 }] }
          },
          titleBanner: '永恆妖精帝王・奧伯龍 降臨！',
          subtitleBanner: '第九封印黑金妖精王！擊敗約 30% 機率掉落黑金卡【妖精王奧伯龍】（須通關獲得）！',
          desc: '統御幻夢仙境的妖精帝王，精通五屬結界與十字拼圖領域！'
        }
      })
    },

    // CHAPTER 10: 創世星穹聖塔之巔 (Stages 91 - 100 — GRAND FINALE!)
    {
      id: 'ch10', roman: 'X',
      title: '第十章《創世星穹聖塔之巔》', shortTitle: '聖塔之巔',
      subtitle: '10 關・最終魔王：暗屬性／不死鬼怪（混沌千面邪皇・奈亞拉托提普）',
      difficulty: '👑 終極神話', themeClass: 'theme-ch5', accentColor: '#fde047',
      bossName: '混沌千面邪皇・奈亞拉托提普', bossRaceElement: '暗屬性・終極混沌',
      bossPortrait: NS.CARD_CATALOG.card_bg_nyarlathotep.portrait,
      clearExp: 12000,
      story: [
        {
          speaker: '雷霆眾神之王・宙斯（黑金神族）',
          portrait: NS.CARD_CATALOG.card_bg_zeus.portrait,
          race: '神族・黑金限定',
          text: '「召喚師，我們終於抵達星穹聖塔第一百層——第十封印『創世星穹之巔』！來自十大世界的終極海獸、神獸與星界古龍全都集結於此！」'
        },
        {
          speaker: '聖劍皇者・亞瑟王・覺醒（黑金人族）',
          portrait: NS.CARD_CATALOG.card_bg_excalibur.portrait,
          race: '人族・黑金限定',
          text: '「突破這最後十關，親手斬斷盤踞塔頂的『混沌千面邪皇』，就能重寫星穹紀元的命運！全軍——全力解放！」'
        }
      ],
      stages: buildTenStagesForChapter({
        chId: 'ch10', chNum: 10,
        stageNames: ['星穹雲階', '潮汐神殿廊', '霓虹星海門', '冰河雙龍橋', '星辰賢者閣', '太陽聖甲廳', '創世五屬陣', '終焉邪神廊', '百層星核門'],
        poolOrder: ['tide_knight', 'jelly_queen', 'glacier_hydra', 'star_owl', 'sun_scarab', 'cthulhu_spawn', 'dracolich'],
        baseHp: 6500000, baseAtk: 72000, baseDef: 38000, baseClearExp: 11500,
        midShield: { type: 'combo', minCombo: 7, label: '星穹 7+ Combo 盾', desc: '須達 7 Combo 以上突破塔頂神域結界！' },
        bossSpec: {
          cardId: 'card_bg_nyarlathotep',
          name: '混沌千面邪皇・奈亞拉托提普', shortName: '混沌邪皇',
          race: '不死鬼怪（終極黑金魔王）', element: 'dark', portrait: NS.CARD_CATALOG.card_bg_nyarlathotep.portrait,
          hp: 52000000, atk: 125000, def: 52000,
          shield: { type: 'puzzle', puzzle: NS.PUZZLE_PATTERNS.cross5, label: '🧩 混沌終極拼圖盾（十字神印）', desc: '第一百關最終魔王！第一血條即開啟十字拼圖盾！' },
          preemptive: { name: '星穹混沌裂變', effects: [{ kind: 'weather', count: 3 }, { kind: 'obscure', count: 4 }, { kind: 'lock', count: 2 }] },
          bossSkills: [
            { name: '千面混沌滅界', effects: [{ kind: 'burn', count: 3 }, { kind: 'freeze', count: 2 }, { kind: 'weather', count: 2 }], desc: '同時降下燃燒、冰凍與風化三重災厄！' },
            { name: '無貌時空崩壞', effects: [{ kind: 'shock', count: 3 }, { kind: 'obscure', count: 4 }, { kind: 'time_penalty', amount: 3 }], desc: '電擊＋迷霧＋壓縮轉珠 -3 秒！' }
          ],
          phase2: {
            hp: 68000000, atk: 155000,
            banner: '混沌千面邪皇・第一百關終極五屬神話審判!!',
            shield: { type: 'elements', elements: ['water', 'fire', 'wood', 'light', 'dark'], label: '👑 創世終極五屬同消盾', desc: '最終血條！同時消除五屬或施放黑金破盾絕招完成百關制霸！' },
            skill: { name: '創世終焉大崩壞', effects: [{ kind: 'weather', count: 3 }, { kind: 'burn', count: 3 }, { kind: 'lock', count: 3 }] }
          },
          titleBanner: '👑 第 100 關最終決戰：混沌千面邪皇 降臨！',
          subtitleBanner: '十章百關終極黑金大魔王！擊敗約 30% 機率掉落最強黑金卡【混沌邪皇】（須通關獲得）！',
          desc: '盤踞星穹聖塔第一百層的終極無貌混沌邪皇，擁有最頂級雙血條與全災厄干擾，唯有極致編隊與黑金絕招能征服！'
        }
      })
    }
  ];

  NEW_5_CHAPTERS.forEach((ch) => NS.CHAPTERS.push(ch));

  // Assign canonical Tower-of-Saviors style catalog numbers (No.001 .. No.090) to ALL cards!
  (NS.ALL_CARDS || []).forEach((card, idx) => {
    card.cardNum = idx + 1;
    card.cardNo = `No.${String(idx + 1).padStart(3, '0')}`;
  });
})(window.AetherSpire);
