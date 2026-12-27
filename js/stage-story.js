/* =====================================================================
   Aether Spire - Rich Inter-Stage JRPG Visual-Novel Dialogue Scripts
   Covers ALL 10 Chapters × 10 Stages (100 Stages) + Boss Confrontations
   + Special Event Dungeons
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  function getHeroMeta(id) {
    const cat = (NS.CARD_CATALOG && NS.CARD_CATALOG[id]) ||
      (NS.HEROES && NS.HEROES.find((h) => h.id === id));
    const defaults = {
      arthur: { speaker: '聖光騎士・亞瑟', race: '人族・星痕召喚師', portrait: 'assets/hero_arthur_cg.jpg', side: 'hero', mood: '決意' },
      elise:  { speaker: '月森花靈・艾莉絲', race: '精靈・翠葉祭司', portrait: 'assets/hero_elise_cg.jpg', side: 'hero', mood: '溫柔' },
      asura:  { speaker: '緋炎鬼姬・紅蓮', race: '魔族・業火劍豪', portrait: 'assets/hero_asura_cg.jpg', side: 'hero', mood: '熱血' },
      thor:   { speaker: '蒼穹女武神・芙蕾雅', race: '神族・雷霆女武神', portrait: 'assets/hero_thor_cg.jpg', side: 'hero', mood: '凜然' },
      fafnir: { speaker: '紫晶龍姬・法夫納', race: '龍族・星界古龍', portrait: 'assets/hero_fafnir_cg.jpg', side: 'hero', mood: '傲然' },
      chronos:{ speaker: '時空聖女・克羅諾亞', race: '神族・時光守望者', portrait: 'assets/hero_chronos_cg.jpg', side: 'hero', mood: '神秘' }
    };
    const d = defaults[id] || defaults.arthur;
    return {
      speaker: cat ? cat.name : d.speaker,
      race: cat ? `${cat.race || '英雄'}・${(NS.ELEMENTS && NS.ELEMENTS[cat.element] ? NS.ELEMENTS[cat.element].name : '')}屬性` : d.race,
      portrait: (cat && cat.portrait) || d.portrait,
      side: 'hero'
    };
  }

  function getBossMeta(chapter) {
    let portrait = '';
    if (chapter && chapter.stages && chapter.stages.length > 0) {
      const lastStage = chapter.stages[chapter.stages.length - 1];
      if (lastStage && lastStage.waves && lastStage.waves.length > 0) {
        const lastWave = lastStage.waves[lastStage.waves.length - 1];
        if (lastWave && lastWave.enemies && lastWave.enemies[0]) {
          portrait = lastWave.enemies[0].portrait || '';
        }
      }
    }
    return {
      speaker: (chapter && chapter.bossName) || '深淵魔王',
      race: `👑 章節頭目・${(chapter && chapter.bossRaceElement) || '古神霸主'}`,
      portrait: portrait || (NS.CARD_CATALOG && NS.CARD_CATALOG.card_boss_dracula ? NS.CARD_CATALOG.card_boss_dracula.portrait : ''),
      side: 'enemy'
    };
  }

  function hLine(heroId, text, mood = '') {
    const m = getHeroMeta(heroId);
    return { ...m, text, mood };
  }

  function bLine(chapter, text, mood = '威壓') {
    const m = getBossMeta(chapter);
    return { ...m, sideBadge: '👑 章節魔王', text, mood };
  }

  function getStageGuardianMeta(chapter, stageIndex) {
    const st = chapter && chapter.stages && chapter.stages[stageIndex];
    if (st && Array.isArray(st.waves) && st.waves.length > 0) {
      // Pick the iconic final-wave guardian of this small stage!
      const finalWave = st.waves[st.waves.length - 1];
      const lead = finalWave && Array.isArray(finalWave.enemies) && finalWave.enemies[0];
      if (lead && lead.portrait) {
        const elName = (NS.ELEMENTS && NS.ELEMENTS[lead.element] && NS.ELEMENTS[lead.element].name) || '神秘';
        const raceStr = lead.race || '守關魔物';
        return {
          speaker: lead.name || '守關強敵',
          race: `⚔ 守關強敵・${raceStr}・${elName}屬性`,
          portrait: lead.portrait,
          side: 'enemy',
          sideBadge: '⚔ 關卡強敵'
        };
      }
    }
    return null;
  }

  function gLine(chapter, stageIndex, text, mood = '攔阻') {
    const g = getStageGuardianMeta(chapter, stageIndex);
    if (!g) return bLine(chapter, text, mood);
    return { ...g, text, mood };
  }

  // Hand-crafted rich inter-stage scripts for Chapters 1, 2, 3 (30 full stage dialogues!)
  const HANDCRAFTED_STORIES = {
    ch1: [
      // 1-1
      (ch) => [
        hLine('arthur', '「這就是連結神域與凡間的『星穹聖塔』……灰燼飄落的氣息好沉重。大家握緊武器，第一道防線就在眼前！」', '肅穆'),
        hLine('asura', '「哼，管他什麼亡靈還是魔犬，全部交給我的業火武士刀斬成兩半就對了！亞瑟，別拖我後腿啊！」', '熱血'),
        hLine('elise', '「紅蓮別衝太快呀……前方的符石散發著不穩定的魔力，記得善用轉珠連擊，我會用精靈泡泡替大家回復生命的！」', '關切')
      ],
      // 1-2
      () => [
        hLine('thor', '「外圍巡邏隊清掉了，但血月下的灰燼霧氣越來越濃……前面傳來鎖鏈拖地的聲音，有伏兵。」', '警戒'),
        hLine('fafnir', '「嗤，區區下等不死族也敢在古龍面前張牙舞爪？讓牠們見識一下什麼叫真正的龍威吧。」', '傲然'),
        hLine('arthur', '「敵人的行動倒數（CD）各有不同，優先集中火力擊倒 CD 1 的魔物！全隊，推進！」', '指揮')
      ],
      // 1-3
      () => [
        hLine('chronos', '「等等……這片廊道的時間流速有點異常。剛剛踏過的石階上，殘留著百年前戰敗召喚師的星痕。」', '神秘'),
        hLine('elise', '「難道是死靈大帝把迷途的靈魂都束縛在這裡了嗎？……我們一定要替他們解脫！」', '悲憫'),
        hLine('asura', '「那就更不能手軟了！斬斷他們的枷鎖，順便把擋路的亡靈騎士全部燒光！」', '熾烈')
      ],
      // 1-4
      () => [
        hLine('arthur', '「好高的焦土斷壁……轉過這座破損的鐘樓，應該就能看見灰燼聖堂的中庭了。」', '觀察'),
        hLine('thor', '「注意上方敵人的防禦結界！若是遇到需要高連擊的護盾，記得善用 T 型排列或強化符石來突破。」', '戰術'),
        hLine('fafnir', '「哼，多拉幾個 Combo 對召喚師來說只是熱身罷了。快開始吧，我的利爪都等不及了！」', '躍躍欲試')
      ],
      // 1-5 (Mid-chapter mini climax)
      (ch) => [
        hLine('asura', '「哈啊！熱身結束！已經殺到灰燼邊境正中央了，怎麼大名鼎鼎的死靈大帝還躲著不敢出來？」', '挑釁'),
        bLine(ch, '「……呵呵呵，嘈雜的凡人與叛逆的古龍。能活著走到鐘樓深處，倒也配當本帝血宴的前菜。」', '冷笑'),
        hLine('arthur', '「那個聲音直接迴盪在腦海裡……是德古拉！大家穩住陣腳，先擊破他派來的菁英衛隊！」', '凝重')
      ],
      // 1-6
      () => [
        hLine('elise', '「呼……剛剛那股暗黑威壓好可怕，不過大家的龍刻能量也蓄滿得很快呢！」', '振奮'),
        hLine('chronos', '「星穹龍刻是古神遺留的奇蹟。當左側圓環蓄滿 100% 時啟動它，連時間都會為我們讓路。」', '指引'),
        hLine('thor', '「前方墓園通道已開啟，準備迎接第二波暗影騎士團的衝鋒！」', '凜然')
      ],
      // 1-7
      () => [
        hLine('fafnir', '「空氣中滿是焦炭與鮮血的味道……這群地獄犬居然還在地上點燃火焰干擾符石！」', '厭惡'),
        hLine('arthur', '「小心燃燒符石！拖曳經過會損失生命值，或是留著艾莉絲與芙蕾雅的技能隨時淨化回復！」', '提醒'),
        hLine('asura', '「怕什麼火啊？要比火焰的話，誰能燒得過我緋炎鬼姬・紅蓮！」', '自信')
      ],
      // 1-8
      () => [
        hLine('chronos', '「前方只剩最後兩道血月石門了。我聽見時鐘逆轉的聲音——大帝的王座就在咫尺之外。」', '預兆'),
        hLine('elise', '「大家身上有沒有受傷？趁著進入王座大廳前，把背包的卡片融合升級一下也是好主意喔！」', '貼心'),
        hLine('arthur', '「沒錯，實力越強勝算越大。夥伴們，一口氣突破這道守門陣線！」', '鼓舞')
      ],
      // 1-9
      (ch) => [
        hLine('thor', '「血月已經昇到正中天了……守在王座大門前的，是德古拉最精銳的親衛死靈將領。」', '嚴肅'),
        bLine(ch, '「凡人啊，跪下獻上星痕之力，本帝尚可賜你們永夜的席位——否則便化作灰燼吧！」', '狂傲'),
        hLine('arthur', '「我們的劍只為守護世界而揮舞！擊垮親衛隊，下一戰就是決戰血月王座！」', '燃燒')
      ],
      // 1-10 BOSS CONFRONTATION!
      (ch) => [
        bLine(ch, '「終於踏入本帝的血月王座了嗎？區區數名旅人，竟敢直視掌管永夜的不死霸主——骸骨死靈大帝・德古拉！」', '霸氣'),
        hLine('arthur', '「德古拉！你用灰燼與死氣封鎖第一封印，奪走無數生靈的安寧——今日就是你的終點！」', '正義'),
        hLine('asura', '「別廢話了！看我的鬼刀先斬斷你那身花俏的骸骨王袍！上吧，召喚師！」', '開戰'),
        hLine('chronos', '「警告：魔王體內潛藏『二階段狂暴』之力！留好爆發技能與龍刻，一口氣決勝負！」', '警報')
      ]
    ],

    ch2: [
      // 2-1
      () => [
        hLine('elise', '「終於突破灰燼邊境，來到第二封印『翠葉迷森』了……可是，原本溫柔的世界樹氣息怎麼變得這麼痛苦？」', '擔憂'),
        hLine('arthur', '「整片森林都被暗紫色的荊棘吞噬了。艾莉絲，我們會幫你淨化這座古森的！」', '堅定'),
        hLine('fafnir', '「小心腳下，這些藤蔓可不是普通植物——牠們全都是活著的妖魔！」', '警示')
      ],
      // 2-2
      () => [
        hLine('asura', '「嘿嘿，木頭和樹葉最怕火了！這整個章節根本就是我的主場吧！」', '得意'),
        hLine('thor', '「別太輕敵，紅蓮。迷森的魔物擅長毒霧與回復，沒有一擊必殺的話會很棘手。」', '冷靜'),
        hLine('elise', '「大家小心別被毒蔓纏住，一起前進吧！」', '鼓舞')
      ],
      // 2-3
      () => [
        hLine('chronos', '「樹冠遮蔽了陽光，迷霧會干擾方向感……跟著星穹羅盤的微光走就不會迷路。」', '指引'),
        hLine('arthur', '「前面有群翡翠鐮刀魔螳正在伏擊，保持十字陣型拉高輸出！」', '戰術')
      ],
      // 2-4
      () => [
        hLine('elise', '「剛剛那些精靈族的殘影……是被『蝕心樹皇・尤格德拉』的怨念操控了嗎？」', '難過'),
        hLine('fafnir', '「古樹一旦墮落，就會用根鬚吸乾整座大陸的靈脈。想救這座森林，唯有斬斷樹皇的腐化核心。」', '冷峻')
      ],
      // 2-5
      (ch) => [
        bLine(ch, '「沙沙沙……外來者，竟敢踐踏吾之根域。化作滋養黑薔薇與古樹的養分吧……」', '低語'),
        hLine('asura', '「什麼樹皇！待會我就用煉獄爆裂把你的老樹根烤成木炭！」', '挑釁'),
        hLine('arthur', '「森林深處的魔力一口氣暴漲了！守住陣腳，迎戰迷森中樞的守護者！」', '決意')
      ],
      // 2-6
      () => [
        hLine('thor', '「迷霧散開了些，前方是古代精靈神殿的遺跡，不過守衛全被荊棘魔化了。」', '觀察'),
        hLine('chronos', '「注意敵人的『強化符石護盾』，記得消去帶閃星的強化符石或開啟潛能解放突破！」', '提醒')
      ],
      // 2-7
      () => [
        hLine('elise', '「越往森林核心走，樹靈的哭泣聲就越清晰……我們一定能趕在世界樹枯萎前喚醒它！」', '祈願'),
        hLine('arthur', '「嗯！大家再加把勁，突破這片劇毒沼林！」', '前進')
      ],
      // 2-8
      () => [
        hLine('fafnir', '「空氣變得濕重又充滿孢子……前面盤踞著巨型蟲魔與魔花女妖，真令人不悅。」', '厭煩'),
        hLine('asura', '「那就用最乾脆的連擊一次清場！召喚師，展現你的極限手速吧！」', '熱血')
      ],
      // 2-9
      (ch) => [
        hLine('chronos', '「巨大的黑木王座就在眼前了。先擊潰護衛世界樹心的雙將，就能直面樹皇本體。」', '嚴肅'),
        bLine(ch, '「愚蠢的蟲豸……萬年森海豈是爾等凡火所能撼動！」', '怒吼')
      ],
      // 2-10 BOSS CONFRONTATION!
      (ch) => [
        bLine(ch, '「吾乃深森蝕心樹皇・尤格德拉！既然踏入禁忌聖樹之心，便永遠沉眠於無盡荊棘之中吧！」', '威壓'),
        hLine('elise', '「尤格德拉大人！請清醒過來——我們會用聖光與翠風斬斷侵蝕你的暗黑詛咒！」', '呼喊'),
        hLine('asura', '「火屬性全力解放！讓這棵瘋狂的老樹見識我們的羈絆力量！」', '開戰'),
        hLine('arthur', '「全軍突擊！擊破第二封印魔王！」', '號令')
      ]
    ],

    ch3: [
      // 3-1
      () => [
        hLine('fafnir', '「……這股令人懷念又熾熱的龍威。我們來到第三封印『赤焰古堡』了。」', '凝視'),
        hLine('thor', '「火山岩漿正從堡壘裂縫湧出！這裡的魔物幾乎全是火屬性，正是我蒼穹水雷之力大顯身手的時候！」', '自信'),
        hLine('arthur', '「小心高溫與灼燒符石，我們沿著黑曜石長橋攻進去！」', '指揮')
      ],
      // 3-2
      () => [
        hLine('asura', '「哇啊，這裡的溫度好舒服啊！感覺我的刀氣都比平常更旺了！」', '興奮'),
        hLine('elise', '「只有紅蓮你覺得舒服啦……大家小心不要中暑，我來降溫療癒一下！」', '苦笑')
      ],
      // 3-3
      () => [
        hLine('thor', '「火龍騎士團正在城牆上集結。水剋火可造成 1.5 倍傷害，善用隊伍屬性剋制吧！」', '戰術'),
        hLine('arthur', '「了解！芙蕾雅，前鋒就交給你撕開缺口！」', '信任')
      ],
      // 3-4
      () => [
        hLine('chronos', '「赤焰古堡原是古龍一族的聖殿，卻在百年前的星核崩裂後被狂暴的業火吞沒。」', '述說'),
        hLine('fafnir', '「連曾經高傲的『煉獄炎龍王・巴哈姆特』也失去了理智嗎……那便由同為古龍的我親手讓牠安息。」', '肅然')
      ],
      // 3-5
      (ch) => [
        bLine(ch, '「吼啊啊啊——！！誰敢踏入吾之熔岩領地？！化為灰燼吧！！」', '龍咆'),
        hLine('arthur', '「整座古堡都在震動！光是一聲龍咆就有這種威力……」', '震驚'),
        hLine('thor', '「別退縮！先掃蕩湧上來的炎魔先鋒！」', '迎戰')
      ],
      // 3-6
      () => [
        hLine('asura', '「哈！這些岩漿魔像硬梆梆的，打起來手感超讚！記得排一橫六顆可以破防喔！」', '豪爽'),
        hLine('elise', '「熔岩護城河越來越窄了，大家小心不要掉下去！」', '緊張')
      ],
      // 3-7
      () => [
        hLine('fafnir', '「鳳凰與九尾火狐也出動了……看來巴哈姆特已經察覺我們逼近核心龍巢。」', '警覺'),
        hLine('chronos', '「穩住節奏，善用時光停滯排珠就能輕鬆拉出高連擊！」', '從容')
      ],
      // 3-8
      () => [
        hLine('thor', '「穿越這座黑曜石迴廊就是龍王祭壇。將隊伍技能冷卻調整到最佳狀態吧。」', '備戰'),
        hLine('arthur', '「沒問題，我們一路過關斬將的默契絕不會輸！」', '堅定')
      ],
      // 3-9
      (ch) => [
        hLine('fafnir', '「連龍王親衛雙將都披上了業火戰鎧……突破這裡，最終龍王就在門後！」', '鬥志'),
        bLine(ch, '「古龍的叛徒與凡人……用你們的鮮血來平息吾之怒火吧！」', '狂怒')
      ],
      // 3-10 BOSS CONFRONTATION!
      (ch) => [
        bLine(ch, '「吾乃焚盡萬界之古龍霸主——煉獄炎龍王・巴哈姆特！爾等弱小生靈，準備好承受滅世龍息了嗎？！」', '震天'),
        hLine('fafnir', '「巴哈姆特，你的時代已經結束了！沉溺於狂怒的巨龍，不配再守望星穹！」', '宣戰'),
        hLine('thor', '「蒼穹冰雷全開！召喚師，用最華麗的連擊貫穿炎龍王的逆鱗吧！」', '開戰'),
        hLine('arthur', '「第三封印最終決戰——全隊，上！！」', '號令')
      ]
    ]
  };

  // Rich dynamic stage-by-stage narrative generator for Chapters 4..10 (70 stages!)
  const CHAPTER_FLAVOR = {
    ch4: { realm: '雲端神殿', threat: '神域審判天軍', guideHero: 'thor', rivalHero: 'chronos', gimmick: '高連擊聖殿護盾與光暗對決' },
    ch5: { realm: '凍結星海', threat: '古代皇室禁衛', guideHero: 'arthur', rivalHero: 'fafnir', gimmick: '星核封印結界與帝王試煉' },
    ch6: { realm: '浮空機械神都', threat: '失控超維機兵群', guideHero: 'chronos', rivalHero: 'asura', gimmick: '電磁護甲與高能雷射齊射' },
    ch7: { realm: '永夜冥淵', threat: '冥界死靈與舊日邪嗣', guideHero: 'fafnir', rivalHero: 'elise', gimmick: '深淵暗影詛咒與多屬護盾' },
    ch8: { realm: '黃金烈日焦土', threat: '末日焰魔與太陽神獸', guideHero: 'asura', rivalHero: 'thor', gimmick: '熾陽燃燒符石與狂暴猛攻' },
    ch9: { realm: '翠星幻夢仙境', threat: '幻境精靈與極地雪妖', guideHero: 'elise', rivalHero: 'chronos', gimmick: '迷幻拼圖結界與多變干擾' },
    ch10: { realm: '創世星穹之巔', threat: '十大世界終極古神軍團', guideHero: 'arthur', rivalHero: 'chronos', gimmick: '創世神域的終極考驗' }
  };

  function buildDynamicChapterStageStory(chapter, stageIndex) {
    const chId = chapter.id || 'ch4';
    const st = chapter.stages[stageIndex] || {};
    const stageName = (st.shortTitle || `第 ${stageIndex + 1} 關`).replace(/^\d+-\d+\s*/, '');
    const f = CHAPTER_FLAVOR[chId] || CHAPTER_FLAVOR.ch4;
    const bossName = chapter.bossName || '深淵魔王';

    // Stage 1: Enhanced Chapter Opening (merges existing chapter.story + lively banter!)
    if (stageIndex === 0) {
      const baseSlides = (chapter.story || []).map((s) => ({
        speaker: s.speaker,
        race: s.race || '主角夥伴',
        portrait: s.portrait,
        text: s.text,
        side: 'hero',
        mood: '序幕'
      }));
      baseSlides.push(
        hLine(f.guideHero, `「這座『${f.realm}』處處潛伏著${f.threat}，尤其要留心${f.gimmick}！」`, '戰術'),
        hLine('arthur', `「沒問題，只要六人齊心協力，一定能一路殺向第 10 關擊敗『${bossName}』！出發！」`, '號令')
      );
      return baseSlides;
    }

    // Stage 10: Dramatic 4-Line Boss Confrontation!
    if (stageIndex === 9 || st.isBossStage) {
      return [
        bLine(chapter, `「竟然能一路擊潰${f.threat}、站在本座面前……值得嘉獎！報上名來，闖入『${f.realm}』最終王座的召喚師！」`, '威壓'),
        hLine('arthur', `「${bossName}！我們為解放星穹封印而來，不會在這裡倒下！」`, '決意'),
        hLine(f.guideHero, `「檢測到驚人的能量波動——對手隨時可能觸發狂暴二階段，把絕招與龍刻留到最關鍵的瞬間！」`, '警示'),
        hLine(f.rivalHero, `「說這麼多做什麼？用最華麗的連擊把『${bossName}』的傳說徹底終結吧！」`, '開戰')
      ];
    }

    // Stages 2..9: Distinct Rising-Tension Interludes (no two consecutive stages repeat!)
    const templates = [
      // Stage 2 (idx 1)
      () => [
        hLine(f.guideHero, `「突破入口防線了！下一區『${stageName}』的魔力濃度明顯升高，敵人開始動真格了。」`, '警戒'),
        hLine('asura', `「正好！剛剛那點小嘍囉根本不夠我熱身，快讓『${stageName}』的傢伙全衝上來吧！」`, '熱血')
      ],
      // Stage 3 (idx 2)
      () => [
        hLine('elise', `「大家在『${f.realm}』裡前進得真順利！不過前方『${stageName}』出現了會施放干擾技的敵人喔。」`, '提醒'),
        hLine(f.rivalHero, `「別擔心，只要維持好轉珠節奏與陣型加成（十字／L型／T型），任何干擾都擋不住我們。」`, '冷靜')
      ],
      // Stage 4 (idx 3)
      () => [
        hLine('chronos', `「星穹羅盤正在微微震動……『${stageName}』隱藏著通往${f.realm}中樞的捷徑。」`, '神秘'),
        hLine('arthur', `「那就不繞遠路了！一口氣突破前方敵陣，爭取時間！」`, '果斷')
      ],
      // Stage 5 (idx 4 - Midpoint Boss Voice!)
      () => [
        hLine(f.guideHero, `「我們已經推進到『${f.realm}』正中央的『${stageName}』了！」`, '振奮'),
        bLine(chapter, `「……呵呵，竟能走到半途。不過，『${stageName}』的菁英衛隊可不會讓你們再前進一步。」`, '威嚇'),
        hLine('arthur', `「那是『${bossName}』的聲音！夥伴們，讓它見識我們的覺悟！」`, '昂揚')
      ],
      // Stage 6 (idx 5)
      () => [
        hLine('fafnir', `「哼，區區中樞守衛也不過如此。倒是前面『${stageName}』散發出不錯的戰意，值得本龍認真出手。」`, '傲然'),
        hLine('elise', `「大家體力都還好嗎？趁勝追擊的同時也要注意敵人的行動倒數喔！」`, '關切')
      ],
      // Stage 7 (idx 6)
      () => [
        hLine('thor', `「『${stageName}』的建築比外圍古老得多……我們離${f.realm}最核心的封印祭壇越來越近了。」`, '觀察'),
        hLine('asura', `「管它多古老，把擋在祭壇前面的魔物全部斬開，路自然就出來了！」`, '豪爽')
      ],
      // Stage 8 (idx 7)
      () => [
        hLine('chronos', `「前方『${stageName}』的時空壓力急劇攀升——『${bossName}』正在王座後方凝聚力量。」`, '預兆'),
        hLine('arthur', `「絕對不能讓它完成儀式！全隊加快行軍速度，衝破這道關卡！」`, '緊迫')
      ],
      // Stage 9 (idx 8 - Pre-Boss Gate!)
      () => [
        hLine(f.guideHero, `「最後一道關門『${stageName}』就在眼前！只要擊倒這裡的魔王親衛，下一關就能直面『${bossName}』！」`, '肅穆'),
        bLine(chapter, `「來吧，渺小的挑戰者們！若連本座的親衛都無法跨過，就別妄想踏入最終王座！」`, '狂傲'),
        hLine(f.rivalHero, `「等著瞧吧『${bossName}』！我們馬上就踢開你的王座大門！」`, '鬥志')
      ]
    ];

    const pick = templates[(stageIndex - 1) % templates.length];
    return pick();
  }

  // Deep lore beats & post-clear stage continuity for all 10 chapters
  const CHAPTER_LORE_EXT = {
    ch1: { realm: '灰燼邊境', relic: '第一星核封印', past: '百年前聖城騎士團曾在此抵禦死靈潮，最終與血月大帝同歸於盡' },
    ch2: { realm: '翠葉迷森', relic: '第二世界樹封印', past: '翡翠精靈曾以世界樹靈脈庇護萬物，直到暗黑荊棘刺穿樹心' },
    ch3: { realm: '赤焰古堡', relic: '第三古龍封印', past: '赤焰古堡原是古龍議會的誓約聖殿，星核碎裂後化作永燃煉獄' },
    ch4: { realm: '雲端神殿', relic: '第四蒼穹封印', past: '天界女武神曾立誓守護神殿長橋，卻被虛空神諭蒙蔽雙眼' },
    ch5: { realm: '深淵冰海', relic: '第五星海封印', past: '極北深海之下封存著上古神王的王冠，任何踏足者皆會被寒潮吞噬' },
    ch6: { realm: '浮空機械神都', relic: '第六超維齒輪封印', past: '古代星穹工匠以神鐵鑄造自律機神，卻在紀元災變後全面暴走' },
    ch7: { realm: '永夜冥淵', relic: '第七冥界之門封印', past: '冥河盡頭沉睡著被神族放逐的舊日支配者與死神軍團' },
    ch8: { realm: '烈日神域', relic: '第八熾陽王座封印', past: '太陽神炎曾照亮整座星穹大陸，如今卻化為焚毀萬物的末日焦土' },
    ch9: { realm: '幻夢仙境', relic: '第九夢境星鎖封印', past: '精靈女王以星月織就的永恆仙境，正逐漸被虛空噩夢侵蝕扭曲' },
    ch10: { realm: '創世星穹之巔', relic: '第十創世聖塔終印', past: '聖塔最頂端封存著創世之初的星辰原核，決定整座世界的最終命運' }
  };

  function enrichSmallStageStory(baseSlides, chapter, stageIndex) {
    const slides = Array.isArray(baseSlides) ? baseSlides.slice() : [];
    const st = chapter && chapter.stages && chapter.stages[stageIndex];
    const prevSt = stageIndex > 0 && chapter && chapter.stages && chapter.stages[stageIndex - 1];
    const stageName = ((st && st.shortTitle) || `第 ${stageIndex + 1} 關`).replace(/^\d+-\d+\s*/, '');
    const prevName = prevSt ? (prevSt.shortTitle || '').replace(/^\d+-\d+\s*/, '') : '';
    const lore = CHAPTER_LORE_EXT[chapter && chapter.id] || CHAPTER_LORE_EXT.ch1;
    const isBossStage = !!(st && (st.isBossStage || stageIndex === 9));

    // Add rich post-clear continuity + real stage guardian confrontation so EVERY small stage has 4-5 vivid lines!
    if (!isBossStage) {
      const hasEnemyLine = slides.some((s) => s.side === 'enemy');
      const guardian = getStageGuardianMeta(chapter, stageIndex);

      if (stageIndex > 0 && prevName && slides.length < 4) {
        const recapHeroes = ['arthur', 'elise', 'thor', 'chronos', 'fafnir', 'asura'];
        const pickHero = recapHeroes[(stageIndex + (chapter.id ? chapter.id.charCodeAt(2) : 0)) % recapHeroes.length];
        slides.unshift(
          hLine(
            pickHero,
            `「成功突破上一關『${prevName}』了！根據星穹古卷的記載，${lore.past}……接下來我們要踏入『${stageName}』，大家切勿掉以輕心！」`,
            '承接劇情'
          )
        );
      }

      if (!hasEnemyLine && guardian) {
        const taunts = [
          `「站住！竟敢擅闖『${stageName}』！在${chapter.bossName || '大帝'}的命令下，本座絕不允許任何召喚師活著通過這裡！」`,
          `「呵呵……剛突破外圍防線就得意忘形了嗎？這片『${stageName}』便是你們的葬身之處，領教我的絕技吧！」`,
          `「吼——！外來的星痕旅人，別想靠近${lore.relic}半步！跨過我的身軀再說吧！」`,
          `「偵測到入侵者踏入『${stageName}』核心！全員殲滅程序啟動——準備迎接猛攻！」`
        ];
        const tauntText = taunts[(stageIndex + (guardian.speaker ? guardian.speaker.length : 0)) % taunts.length];
        const insertAt = Math.max(1, slides.length - 1);
        slides.splice(insertAt, 0, gLine(chapter, stageIndex, tauntText, '攔阻'));
      }

      if (slides.length < 4) {
        const closers = [
          hLine('arthur', `「敵人已經亮出兵器了！夥伴們，穩住轉珠節奏與技能配合，一口氣拿下『${stageName}』！」`, '決意'),
          hLine('asura', `「哼，口氣倒是不小！召喚師，看我們用高連擊把它徹底擊潰，繼續往${lore.realm}深處前進！」`, '開戰'),
          hLine('elise', `「只要大家齊心協力，一定能解開${lore.relic}的枷鎖！我會全力支援大家的，一起上吧！」`, '鼓舞'),
          hLine('thor', `「全隊陣型就位！突破『${stageName}』後我們就離真相更近一步——迎戰！」`, '號令')
        ];
        slides.push(closers[stageIndex % closers.length]);
      }
    } else if (slides.length < 5) {
      slides.splice(
        1,
        0,
        hLine('chronos', `「『${lore.realm}』的歷史就在眼前交會——${lore.past}。今日，將由我們親手改寫這段命運！」`, '史詩')
      );
    }
    return slides;
  }

  NS.getStageInterludeStory = function (chapter, stageIndex) {
    if (!chapter) return [];
    const chId = chapter.id;
    const chStories = HANDCRAFTED_STORIES[chId];
    const raw = (chStories && chStories[stageIndex])
      ? chStories[stageIndex](chapter)
      : buildDynamicChapterStageStory(chapter, stageIndex);
    return enrichSmallStageStory(raw, chapter, stageIndex);
  };

  NS.getSpecialStageStory = function (specialId) {
    if (specialId === 'special_soul_ruins') {
      return [
        hLine('elise', '「哇……這座隱藏在古神遺跡深處的『千年靈魂石秘境』，到處都閃耀著純淨的經驗靈光呢！」', '驚喜'),
        hLine('chronos', '「這是上古召喚師留下的鍛鍊聖域，千年靈魂石中蘊藏著足以喚醒英雄潛能的龐大星辰記憶。」', '述說'),
        hLine('asura', '「太棒了！把這裡的黃金靈魂石全搬回去，一口氣融合 10 張讓我的刀變得更鋒利吧！」', '興奮'),
        hLine('arthur', '「打倒這裡的靈魂石與魔導守衛就能收集大量強化素材，全隊準備開戰！」', '鼓舞')
      ];
    }
    if (specialId === 'special_hell_dragon') {
      return [
        hLine('chronos', '「警告！前方是超越常規十封印的『地獄級降臨』領域——虛空黑龍王・尼德霍格正在甦醒！」', '警報'),
        hLine('fafnir', '「連身為星界古龍的我都感受到背脊發涼的終焉龍威……這頭黑龍曾經吞噬過整座舊紀元神殿！」', '震懾'),
        hLine('arthur', '「若不在此封印它，整個星穹大陸都將陷入永恆虛空。夥伴們，拿出我們一路累積的全部實力！」', '決意'),
        hLine('asura', '「雙血條又怎樣？召喚師，展現你的轉珠極限與星穹龍刻，把地獄級黑龍王斬落馬下！」', '熱血')
      ];
    }
    return [];
  };
})(window.AetherSpire);
