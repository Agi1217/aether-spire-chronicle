/* =====================================================================
   Aether Spire - Rich Inter-Stage JRPG Visual-Novel Dialogue Scripts
   Expanded 2x+ Dialogue Edition (v=20261227_174)
   Covers ALL 10 Chapters × 10 Stages (100 Stages, 8-11 lines each!)
   + Special Event Dungeons (8-9 lines each!)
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
      race: `章節頭目・${(chapter && chapter.bossRaceElement) || '古神霸主'}`,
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
    return { ...m, sideBadge: '章節魔王', text, mood };
  }

  function nLine(text, mood = '旁白') {
    return {
      speaker: '星穹紀事',
      race: '史詩旁白',
      portrait: '',
      side: 'narration',
      mood,
      text
    };
  }

  function getStageGuardianMeta(chapter, stageIndex) {
    const st = chapter && chapter.stages && chapter.stages[stageIndex];
    if (st && Array.isArray(st.waves) && st.waves.length > 0) {
      const finalWave = st.waves[st.waves.length - 1];
      const lead = finalWave && Array.isArray(finalWave.enemies) && finalWave.enemies[0];
      if (lead && lead.portrait) {
        const elName = (NS.ELEMENTS && NS.ELEMENTS[lead.element] && NS.ELEMENTS[lead.element].name) || '神秘';
        const raceStr = lead.race || '守關魔物';
        return {
          speaker: lead.name || '守關強敵',
          race: `守關強敵・${raceStr}・${elName}屬性`,
          portrait: lead.portrait,
          side: 'enemy',
          sideBadge: '關卡強敵'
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

  // =====================================================================
  // Hand-crafted rich inter-stage scripts for Chapters 1, 2, 3
  // Every single stage now has 8-11 lively, character-driven lines!
  // =====================================================================
  const HANDCRAFTED_STORIES = {
    ch1: [
      // 1-1 (9 lines)
      (ch) => [
        nLine('血月高懸於龜裂的天幕之上，灰白色的餘燼如雪般飄落在斷裂的石階。曾經連結神域與凡間的「星穹聖塔」，此刻正發出低沉的悲鳴。', '序幕'),
        hLine('arthur', '「這就是『星穹聖塔』的外門……空氣裡全是焦土與鏽鐵的味道。大家把披風拉緊，從踏進這座塔開始，就沒有回頭路了。」', '肅穆'),
        hLine('asura', '「切，還沒開打就開始講悲壯宣言啦？管他什麼亡靈軍團還是地獄犬，全部交給我的業火武士刀斬成兩半就對了！」', '熱血'),
        hLine('elise', '「紅蓮別衝得太前呀……你聽，風裡混著好多微弱的哭聲。這片灰燼地帶的符石正不安地共鳴著。」', '關切'),
        hLine('thor', '「偵測到前方石門後有敵軍列陣，數量不少。亞瑟，這不是普通魔物，牠們受過血月契約的強化。」', '警戒'),
        hLine('fafnir', '「哼，再怎麼強化也不過是借用死氣的傀儡。真可惜，要不是封印壓制了本龍半數力量，一口龍息就能清光。」', '傲然'),
        hLine('chronos', '「召喚師，你的掌心已與星痕羅盤產生連結。記住——每一次滑動符石的連擊，都將決定我們能否在這座塔裡活到明天。」', '神秘'),
        gLine(ch, 0, '「……入侵者，止步。大帝的血月不容凡人的呼吸玷污，把你們的骨骸留在塔門之前吧！」', '攔阻'),
        hLine('arthur', '「第一道防線就在眼前！芙蕾雅護住側翼，艾莉絲留意回復——全員拔刃，開始突破！」', '號令')
      ],
      // 1-2 (8 lines)
      (ch) => [
        hLine('elise', '「呼……剛剛那批巡邏兵比想像中頑強呢。亞瑟，你的臂甲被抓出一道痕跡了，快讓我替你上點翠葉癒合光。」', '貼心'),
        hLine('arthur', '「謝了，艾莉絲。只是擦傷而已，但這提醒了我們——每一關的守衛都在試圖消耗我們的體力。」', '沉穩'),
        hLine('thor', '「灰燼霧氣變得更濃了，能見度不到二十步。停一下——你們聽見那種鐵鏈拖過墓石的聲音了嗎？」', '警戒'),
        hLine('asura', '「聽起來超刺耳的！我就最討厭這種裝神弄鬼的伏兵，躲在暗處算什麼本事，給我滾出來！」', '急躁'),
        hLine('fafnir', '「嗤，紅蓮的脾氣倒是一點就著。不過這股腐朽的死氣確實令人反胃，像是在地底埋了三百年的枯骨。」', '厭惡'),
        gLine(ch, 1, '「嘎嘎嘎……熱騰騰的活人血肉，終於走進我們的狩獵圈了！別讓他們活著靠近內庭！」', '獰笑'),
        hLine('chronos', '「注意敵人的行動倒數（CD）。優先集中火力擊潰即將出手的目標，才能替我們爭取喘息的縫隙。」', '指引'),
        hLine('arthur', '「收到！紅蓮別戀戰，跟著指令切換目標——全隊，迎擊伏兵！」', '指揮')
      ],
      // 1-3 (9 lines)
      (ch) => [
        hLine('chronos', '「等等……先別往前踩。這片迴廊的時間流速不太對勁，石階上那些微弱的星光……是百年前留下的。」', '神秘'),
        hLine('elise', '「百年前？你是說……以前也曾有其他召喚師來到這裡，想解開這座聖塔的封印嗎？」', '驚訝'),
        hLine('chronos', '「是的。他們曾經比我們想像的走得更遠，卻在血月昇起的那一夜，被死靈大帝的詛咒徹底困在這段廊道裡。」', '悲憫'),
        hLine('asura', '「……可惡！難怪這些盔甲的劍刃還保持著揮向王座的姿勢，連死後都沒有低下頭啊。」', '動容'),
        hLine('fafnir', '「這便是弱小者反抗暴君的代價嗎……不，或許正因明知勝算渺茫仍願揮劍，凡人才總是讓本龍感到意外。」', '凝思'),
        hLine('arthur', '「各位，別讓他們白白倒下。我們會帶著他們的意志一起走下去，把這座血月迴廊徹底解放！」', '堅定'),
        gLine(ch, 2, '「迷途的靈魂是本軍團最鋒利的兵刃……你們也一樣，快點加入永恆的沉默行軍吧！」', '冷酷'),
        hLine('asura', '「少在那裡玷污戰士的魂魄！今天我就用最熾烈的鬼火，親自斬斷這條見鬼的鎖鏈！」', '怒燃'),
        hLine('elise', '「大家一起，替沉睡的前輩們開出一條回歸星穹的路吧！」', '祈願')
      ],
      // 1-4 (8 lines)
      (ch) => [
        hLine('arthur', '「抬頭看——那座塌了一半的巨大鐘樓，鐘擺還停在午夜十二點前的一秒。灰燼聖堂的中庭應該就在後面了。」', '觀察'),
        hLine('thor', '「空氣裡的靜電感很奇怪，鐘樓周圍環繞著一層古老的防禦結界。若只是平淡地消除符石，恐怕很難傷到對方核心。」', '戰術'),
        hLine('asura', '「防禦結界？聽起來超硬的嘛！那我更想試試看一刀劈碎它的手感了！」', '興奮'),
        hLine('fafnir', '「別只顧著蠻砍，鬼姬。多留意符石盤上的排列形狀，精準的連擊與強化符石才是撕開護盾的鑰匙。」', '指導'),
        hLine('elise', '「咦，法夫納難得主動替紅蓮出主意呢～看來大家相處得越來越有默契了！」', '微笑'),
        hLine('fafnir', '「少、少自作多情了！本龍只是懶得等這傢伙把自己砍得氣喘吁吁，拖慢抵達王座的時間！」', '慌張'),
        gLine(ch, 3, '「踏過此鐘塔者，皆須承受永夜的審判之槌！展現你們能否敲響真正的破曉鐘聲吧！」', '威嚇'),
        hLine('arthur', '「說得好！那就由我們親手敲響終結血月的鐘聲——召喚師，開始排珠！」', '昂揚')
      ],
      // 1-5 (9 lines - Mid-chapter climax)
      (ch) => [
        hLine('asura', '「哈啊——！熱身徹底結束！殺到灰燼邊境正中央了，怎麼那位大名鼎鼎的死靈大帝還在裝死不肯現身？」', '挑釁'),
        hLine('thor', '「別大意，紅蓮。鐘樓深處的魔力正在急速下墜……彷彿整座天空都在朝某一點坍縮。」', '緊張'),
        nLine('遠方王座的方向忽然傳來一聲冰冷的低笑，彷彿有無數隻烏鴉同時拍動翅膀，迴盪在眾人的腦海與胸口。', '異變'),
        bLine(ch, '「……呵呵呵，嘈雜的凡人，還有背叛古老血脈的龍女。能活著走到鐘樓中庭，倒也算配當本帝血宴的前菜。」', '冷笑'),
        hLine('arthur', '「這股威壓……不用透過空氣就直接在意識裡響起！是德古拉！」', '凝重'),
        hLine('chronos', '「小心！他正隔空賦予中庭衛隊暗黑加護，這場戰鬥會比前四關兇險許多。」', '警告'),
        hLine('elise', '「大家不要被恐懼動搖……握緊夥伴的信任，我們的心跳還在一起共振著！」', '鼓勵'),
        bLine(ch, '「有趣。讓本帝瞧瞧，這點廉價的羈絆，能不能扛住親衛軍的屠戮。」', '傲慢'),
        hLine('fafnir', '「等著瞧吧，骸骨大帝。等我們掃平你的爪牙，下一個輪到你從王座上滾下來！」', '宣戰')
      ],
      // 1-6 (8 lines)
      (ch) => [
        hLine('elise', '「呼、呼……剛才德古拉的暗黑迴音震得我胸口發悶，幸好大家一個都沒倒下！」', '喘息'),
        hLine('arthur', '「而且你們發現了嗎？剛剛那一戰結束後，我們每個人體內的星痕與龍刻能量都比以往更容易蓄滿了。」', '振奮'),
        hLine('chronos', '「那是因為越靠近核心封印，星穹龍刻就越能感應到危機而甦醒。當左側圓環達到 100%，務必果斷啟動它。」', '指引'),
        hLine('asura', '「也就是說，打得越兇就越強對吧？這規則完全就是為了我量身訂做的嘛！」', '得意'),
        hLine('thor', '「別只顧著高興。從這裡開始是舊騎士團的陵墓通道，敵軍會混雜多個屬性，單靠蠻力會吃大虧。」', '冷靜'),
        gLine(ch, 5, '「曾宣誓守護光明的騎士們，如今皆臣服於大帝麾下……來吧，與墮落的榮耀一決死戰！」', '悲壯'),
        hLine('arthur', '「若昔日的騎士已被詛咒束縛，那就由我們的劍替他們奪回最後的尊嚴！」', '肅穆'),
        hLine('thor', '「陣型就位——穿越墓園通道，不要停下！」', '號令')
      ],
      // 1-7 (8 lines)
      (ch) => [
        hLine('fafnir', '「咳……這股刺鼻的硫磺與焦骨味。前面那群畜生居然在墓道上潑灑了煉獄黑炎，連空氣都在扭曲。」', '厭惡'),
        hLine('asura', '「哇喔，居然想跟我紅蓮比玩火？這不是關公面前耍大刀嗎！」', '好勝'),
        hLine('elise', '「可是燃燒符石會直接灼傷我們的隊伍呀……紅蓮，你在裡面衝鋒可不能硬吃傷害喔！」', '擔憂'),
        hLine('arthur', '「艾莉絲說得對。轉珠時盡量避開燃燒的符石，或者在血線下降前先開啟回復技能穩住局面。」', '提醒'),
        hLine('chronos', '「我也能感應到那股火焰裡藏著刻意混淆視線的暗影詛咒，稍微放慢零點五秒看清路線再起手會更安全。」', '建言'),
        gLine(ch, 6, '「嗷嗚——！在滾燙的灰燼中哀嚎吧，沒人能無傷穿過本座的烈焰獵場！」', '狂暴'),
        hLine('asura', '「吵死了！看我等一下把你的火焰全部倒灌回去，讓你嚐嚐真正的緋炎煉獄！」', '熾烈'),
        hLine('fafnir', '「切，那這次就勉為其難配合你的步伐吧。召喚師，動手！」', '默契')
      ],
      // 1-8 (8 lines)
      (ch) => [
        hLine('chronos', '「停一下。聽見了嗎？地底深處傳來時鐘逆轉般的『喀嗒、喀嗒』聲……我們只剩最後兩道血月石門了。」', '預兆'),
        hLine('arthur', '「這麼快就要抵達王座大廳了嗎？回頭一看，我們一路走過的灰燼石階幾乎已經看不見盡頭了。」', '感慨'),
        hLine('elise', '「大家身上還有沒有暗傷？趁著大門還沒完全打開，到背包把素材與卡片融合強化一下也是很聰明的選擇喔。」', '貼心'),
        hLine('thor', '「贊成。面對第一封印的支配者，任何一點生命值與攻擊力的提升，都可能是扭轉生死的關鍵。」', '贊同'),
        hLine('asura', '「放心吧，我連刀柄都擦得閃閃發亮了！不過亞瑟，等打完這個死靈大帝，你可得請大家吃一頓超豐盛的慶功宴！」', '輕鬆'),
        hLine('arthur', '「哈哈，一言為定！只要大家平安回家，我請客加碼雙份！」', '微笑'),
        gLine(ch, 7, '「竟還有閒情談論慶功宴？無知的蟲豸，大帝王座的階梯將是你們最後的停駐之地！」', '蔑視'),
        hLine('fafnir', '「那就別廢話了，趕快收拾掉牠，本龍可不想錯過那頓雙份慶功宴！」', '鬥志')
      ],
      // 1-9 (9 lines - Pre-boss gate)
      (ch) => [
        hLine('thor', '「抬頭看——血月已經懸在正中天，整片灰燼雲層都被染成暗紅色了。王座就在這扇雙開巨門之後。」', '嚴肅'),
        hLine('arthur', '「守在門前的氣息非常沉重……那是德古拉最信賴、也最殘暴的親衛死靈將領。」', '警覺'),
        bLine(ch, '「能踏到這裡，倒也贏得了本帝半分敬意。凡人啊，現在跪下獻出星痕之力，本帝尚可賜你們永夜的爵位。」', '狂傲'),
        hLine('asura', '「永夜的爵位？聽起來就像整天關在沒太陽的破城堡裡吸灰塵一樣無聊，誰要啊！」', '嘲諷'),
        hLine('elise', '「我們來這座聖塔不是為了權勢或永生，而是為了奪回被暗影奪走的晨曦與安寧！」', '堅定'),
        hLine('fafnir', '「聽見了嗎，大帝？無論是龍族還是人族，我們都不會向腐朽的恐懼低頭。」', '高傲'),
        bLine(ch, '「……不識抬舉。親衛隊，把他們的頭顱掛上血月旗桿，徹底碾碎！」', '殺意'),
        hLine('chronos', '「突破這場前哨戰就能直面德古拉本體！記得留好至少一組關鍵爆發技能給第 10 關！」', '戰術'),
        hLine('arthur', '「我們的劍只為守護世界而揮舞！夥伴們，擊垮親衛隊，踢開血月王座的大門！」', '燃燒')
      ],
      // 1-10 (10 lines - Epic Boss Confrontation!)
      (ch) => [
        nLine('沉重的黑曜石巨門轟然開啟，血色月光宛如瀑布般傾瀉在王座之上。骸骨披風在狂風中翻湧，第一封印的支配者緩緩睜開猩紅雙眸。', '史詩'),
        bLine(ch, '「終於踏入本帝的血月王座了嗎？區區數名旅人，竟敢直視掌管永夜的不死霸主——骸骨死靈大帝・德古拉！」', '霸氣'),
        hLine('arthur', '「德古拉！百年前你用灰燼與死氣封鎖第一封印，奪走無數生靈與騎士的安寧——今日便是償還一切的時候！」', '正義'),
        hLine('chronos', '「歷史的裂痕正指向這裡：若無法斬碎他胸口的血月核，這座聖塔永遠無法迎來下一道黎明。」', '肅穆'),
        bLine(ch, '「百年？在永生者眼中不過彈指一瞬！若你們只靠那點凡人的勇氣，就連本帝的王袍邊角都碰不到！」', '威壓'),
        hLine('asura', '「少吹牛了！管你活了一百年還是一萬年，我的鬼刀斬過的地方，連不死族都得給我化作灰煙！」', '挑釁'),
        hLine('elise', '「亞瑟、芙蕾雅、紅蓮、法夫納、克羅諾亞——我感受到大家的星痕正連成同一片光輝了！」', '振奮'),
        hLine('thor', '「檢測到異常魔力反應！德古拉體內潛藏著『二階段狂暴』之力，切忌在一開始就交光所有底牌！」', '警報'),
        hLine('fafnir', '「哼，管他幾階段，本龍與召喚師的雙翼自會撕碎這輪血月！」', '宣戰'),
        hLine('arthur', '「第一封印最終決戰——全軍，把這百年來所有的怒火與信念，全部傾注在這一擊之中！！」', '號令')
      ]
    ],

    ch2: [
      // 2-1 (9 lines)
      (ch) => [
        nLine('走出第一封印的灰燼殘骸，迎面而來的是遮天蔽日的蒼翠巨樹。然而本該清甜的林間微風，卻隱約帶著一股濕冷的腐花香氣。', '序幕'),
        hLine('elise', '「這裡就是第二封印『翠葉迷森』了……可是，原本溫柔擁抱精靈族的世界樹氣息，怎麼變得這麼痛苦？」', '擔憂'),
        hLine('arthur', '「你看樹幹上纏繞的暗紫色荊棘，像鎖鏈一樣勒進了樹皮裡。整座森林正在被某種詛咒慢慢吸乾生機。」', '觀察'),
        hLine('asura', '「哇，比灰燼邊境陰森多了耶！而且這些葉子還濕答答的，感覺我的火焰要稍微烘乾一下才好燒起來。」', '吐槽'),
        hLine('thor', '「別隨便縱火，紅蓮！這裡還有無辜的林間精靈與世界樹根脈，萬一失控連艾莉絲的故鄉都要跟著遭殃。」', '制止'),
        hLine('elise', '「謝謝你，芙蕾雅……嗯，我們一定會用最溫柔也最堅定的方式，斬斷那些黑荊棘、喚醒古森的！」', '決意'),
        hLine('fafnir', '「提醒你們一句，別只盯著頭頂的樹冠。腳下那些看似安靜的青苔與藤蔓——全都長著眼睛呢。」', '警示'),
        gLine(ch, 0, '「外來者……不准靠近沉睡的聖樹！森林已不需要人類的腳步，滾出去或成為土壤吧！」', '敵意'),
        hLine('arthur', '「沒辦法講道理的話，就先讓對方冷靜下來！全隊，護住艾莉絲，進入翠葉迷森！」', '指揮')
      ],
      // 2-2 (8 lines)
      (ch) => [
        hLine('asura', '「嘿嘿，果然如我所料！木頭和魔化藤蔓最怕火了，剛才那一刀下去直接飆出超大傷害！」', '得意'),
        hLine('thor', '「屬性剋制確實是關鍵——火剋木能帶來 1.5 倍傷害。不過別因為順風就鬆懈了，紅蓮。」', '冷靜'),
        hLine('chronos', '「說得沒錯。迷森深處的魔物擅長施放劇毒孢子與自體回復，一旦拖成消耗戰對我們很不利。」', '戰術'),
        hLine('elise', '「那些發亮的綠色泡泡……就是毒霧陷阱！如果經過時踩破了，記得多消一些心符石幫大家解毒回復喔。」', '提醒'),
        hLine('fafnir', '「真是討厭的把戲，比正面衝鋒卑鄙多了。待會見到頭領，真該一口氣連根拔起。」', '不悅'),
        gLine(ch, 1, '「嘻嘻……在香甜的瘴氣中呼吸吧，用不了多久你們的關節就會生出翡翠嫩芽喔！」', '詭笑'),
        hLine('asura', '「誰要長什麼鬼嫩芽啊！我只會讓你滿頭冒煙！」', '燃燒'),
        hLine('arthur', '「集中火力突破這片孢子沼地，別給牠們喘息回復的機會！」', '推進')
      ],
      // 2-3 (8 lines)
      (ch) => [
        hLine('elise', '「抬頭看已經完全看不到天空了呢……層層疊疊的樹葉把所有光線都吞掉了，周圍好像一直在轉圈圈。」', '不安'),
        hLine('chronos', '「這正是『翠葉迷森』會被稱為迷森的原因。空間魔力與樹影重疊，尋常羅盤在這裡只會瘋狂打轉。」', '解說'),
        hLine('arthur', '「那怎麼辦？克羅諾亞，你的時空星輝能鎖定正確的方向嗎？」', '詢問'),
        hLine('chronos', '「可以。跟著我指尖逸出的微光前進吧，只要不脫離星痕軌跡，就不會被幻影枝幹誘入陷阱。」', '指引'),
        hLine('thor', '「等等，右前方樹洞裡傳來刀刃摩擦的脆響——有翡翠魔螳在借著陰影潛伏！」', '警覺'),
        gLine(ch, 2, '「嚓嚓嚓……竟能看破聖樹的迷宮？可惜，你們的脖子已經踏進我的雙鐮射程之內了！」', '偷襲'),
        hLine('fafnir', '「區區昆蟲也敢自誇鋒利？先接本龍一爪再談什麼雙鐮吧！」', '輕蔑'),
        hLine('arthur', '「保持十字與 L 型陣型拉高爆發，一口氣擊碎伏兵！」', '號令')
      ],
      // 2-4 (8 lines)
      (ch) => [
        hLine('elise', '「……亞瑟，停一下。剛剛倒下的魔化戰士在消散之前，耳畔掛著一枚我小時候見過的月森葉徽章。」', '難過'),
        hLine('arthur', '「那是……精靈族的守護者徽章嗎？難道他們並不是天生的魔物？」', '震驚'),
        hLine('fafnir', '「沒錯。世界樹一旦遭暗黑核心腐化，就會強行扭曲所有曾依附它的生靈，將他們變成守護傷口的傀儡。」', '冷峻'),
        hLine('elise', '「怎麼會這樣……大家明明那麼深愛這片森林，卻被迫彼此傷害……」', '哀傷'),
        hLine('asura', '「喂，艾莉絲，別露出一臉要哭出來的表情啦！這筆帳我們全都記在那棵墮落樹皇頭上！」', '安慰'),
        hLine('thor', '「紅蓮說得對。現在猶豫只會讓更多精靈繼續受苦——斬斷源頭，才是對他們最溫柔的救贖。」', '堅定'),
        gLine(ch, 3, '「滾開……吾心已遭荊棘貫穿，唯有無盡的沉眠能止住這份劇痛……別再喚醒我了！」', '痛苦'),
        hLine('elise', '「對不起，也謝謝你們撐到現在……我會帶著這份悲傷，把真正的春天重新帶回翠葉迷森！」', '決然')
      ],
      // 2-5 (9 lines - Mid-chapter climax)
      (ch) => [
        nLine('踏過布滿黑薔薇花瓣的林間廣場，地底忽然傳來巨木撕裂般的震動。整座森林數萬片樹葉同時停滯，彷彿在聆聽某個古老存在的呼吸。', '異變'),
        bLine(ch, '「沙沙沙……外來者，竟敢踐踏吾之根域。爾等的腳步吵醒了千年的苦夢，化作滋養黑薔薇的養分吧……」', '低語'),
        hLine('elise', '「這個聲音……溫柔卻又充滿了絕望與怨恨。是『蝕心樹皇・尤格德拉』！」', '震顫'),
        hLine('asura', '「什麼樹皇！連自己的森林都弄得烏煙瘴氣，待會我就用煉獄爆裂幫你來個大掃除！」', '挑釁'),
        hLine('chronos', '「小心！周圍的樹根正在汲取地面殘存的魔力，第二封印中樞的防禦網徹底啟動了。」', '警戒'),
        bLine(ch, '「凡火終將熄滅，唯有腐朽與根鬚永世長存。親手埋葬你們那可笑的希望吧！」', '威壓'),
        hLine('fafnir', '「狂妄的植物。在龍炎面前，就沒有燒不透的根鬚！」', '怒喝'),
        hLine('arthur', '「全隊穩住陣腳！我們已走到迷森正中央——迎戰這片中樞的守護者！」', '決意'),
        hLine('thor', '「拉開距離避免同時吃到毒霧連擊，準備好就出手吧！」', '戰術')
      ],
      // 2-6 (8 lines)
      (ch) => [
        hLine('thor', '「好消息，濃厚的迷霧終於散開了一些。前面那座覆滿藤蔓的白石神殿，應該就是古代精靈的祭壇遺跡了。」', '觀察'),
        hLine('elise', '「啊！那座石柱上還刻著古老的精靈祈福歌……我小時候曾聽長老吟唱過呢。」', '懷念'),
        hLine('asura', '「哼，再漂亮的遺跡，現在也是塞滿了一堆棘手的魔化守衛嘛。」', '撇嘴'),
        hLine('chronos', '「注意上方敵人的『強化符石護盾』。普通符石的攻擊會被大幅削弱，務必消除帶閃光星芒的強化符石！」', '提醒'),
        hLine('arthur', '「如果盤面上缺乏強化符石，就果斷開啟英雄技能或潛能解放轉出強珠，一口氣破盾！」', '指揮'),
        gLine(ch, 5, '「神殿已封閉千年，未經聖樹允准者，皆將被化作石柱上的翠綠雕像！」', '攔阻'),
        hLine('fafnir', '「想把本龍變成雕像？那你恐怕得先換一副更結實的軀體！」', '傲然'),
        hLine('elise', '「守護古代精靈的聖殿——大家一起衝破這道遺跡防線吧！」', '鼓舞')
      ],
      // 2-7 (8 lines)
      (ch) => [
        hLine('elise', '「……越來越靠近核心了，我聽見世界樹心在哭泣的聲音，比剛才還要虛弱好多。」', '焦急'),
        hLine('arthur', '「別慌，我們的速度已經比預定快很多了。只要撐過這片劇毒沼林，就能看到樹心的入口。」', '安撫'),
        hLine('asura', '「哎呀，鞋子踩進泥巴裡超難洗的！不過為了讓艾莉絲別再皺眉頭，我今天就把泥巴連著魔物一起烤乾吧！」', '體貼'),
        hLine('elise', '「噗哧……謝謝你，紅蓮。你明明嘴上總是喊麻煩，心裡卻比誰都溫柔呢。」', '微笑'),
        hLine('asura', '「喂、誰溫柔了！不要隨便亂貼標籤啦，害我揮刀都要分心了！」', '害羞'),
        gLine(ch, 6, '「咕嚕嚕……沼澤的毒液歡迎各位旅客，保證讓你們連半個腳印都帶不出去！」', '陰險'),
        hLine('thor', '「這片毒沼魔物攻擊力不低，留意轉珠時優先消除心符石回血！」', '警戒'),
        hLine('arthur', '「嗯！再加把勁，絕不讓這座古森枯萎在我們眼前！」', '前進')
      ],
      // 2-8 (8 lines)
      (ch) => [
        hLine('fafnir', '「嘖，空氣裡漂浮的紫紅孢子多到快看不清刀鋒了。前面盤踞著巨型蟲魔與魔花女妖，真是令人反胃的組合。」', '厭煩'),
        hLine('chronos', '「小心不要被孢子的幻香影響心智。那些魔花擅長製造視覺干擾與轉珠地形障礙。」', '警示'),
        hLine('asura', '「干擾？那正好考驗召喚師的真本事啦！管他毒沼還是冰凍，一鼓作氣拉出超高連擊直接清場！」', '熱血'),
        hLine('thor', '「別忘了隊伍成員的主動技能，必要時直接爆發覆蓋干擾地形是最穩妥的解法。」', '建議'),
        hLine('elise', '「大家屏住呼吸，跟著我的淨化之風一起衝過去！」', '祈願'),
        gLine(ch, 7, '「多麼鮮嫩的靈魂香氣呀……再靠近一點吧，讓我聽見你們在幻夢中沉淪的呢喃。」', '魅惑'),
        hLine('fafnir', '「無聊的把戲，連本龍的龍瞳都瞞不過！召喚師，立刻粉碎牠們！」', '怒斥'),
        hLine('arthur', '「全隊聚焦！突破這片魔花群，前面就是世界樹心了！」', '號令')
      ],
      // 2-9 (9 lines - Pre-boss gate)
      (ch) => [
        hLine('chronos', '「巨大的黑木王座終於浮現在樹海盡頭了。不過在見到尤格德拉之前，我們得先跨過護衛樹心的雙將。」', '嚴肅'),
        hLine('arthur', '「整棵世界樹的脈動都在劇烈加速……彷彿牠也在最後一瞬掙扎著想抗拒那股暗黑詛咒。」', '洞察'),
        bLine(ch, '「愚蠢的蟲豸……萬年森海豈是爾等凡火所能撼動！就連神域都遺棄了吾之哀嚎，你們又憑什麼自稱救贖者？！」', '怒吼'),
        hLine('elise', '「神域也許遺忘過你，但居住在樹蔭下的我們從來沒有！尤格德拉大人，我們就是為了喚醒你才走到這裡的！」', '呼喊'),
        hLine('asura', '「說得太好了！等我們劈開那堆爛黑荊棘，你就等著曬一曬睽違千年的大太陽吧！」', '昂揚'),
        hLine('fafnir', '「古龍亦曾見證世界樹最初萌芽的姿態……那份莊嚴，絕不該被這副醜陋的怨念玷污。」', '肅然'),
        bLine(ch, '「……那就用你們的血肉來證明，那份希望究竟有多堅硬吧！親衛雙將，徹底吞沒他們！」', '狂怒'),
        hLine('thor', '「留好主要爆發技能給最終決戰，這一關靠穩健連擊與屬性剋制突破！」', '戰術'),
        hLine('arthur', '「第二封印王座就在門後——夥伴們，衝鋒！」', '燃燒')
      ],
      // 2-10 (10 lines - Boss Confrontation!)
      (ch) => [
        nLine('萬丈黑荊棘交織成如山岳般的樹皇王座，暗紫色的花蕾緩緩綻放，散發出令人窒息卻又悲愴的古神氣息。', '史詩'),
        bLine(ch, '「吾乃深森蝕心樹皇・尤格德拉！既然踏入禁忌聖樹之心，便永遠沉眠於無盡荊棘與哀歌之中吧！」', '威壓'),
        hLine('elise', '「尤格德拉大人！請清醒過來——你身上的痛苦與絕望，已經不再需要你獨自承擔了！」', '呼喊'),
        hLine('arthur', '「無論這層暗黑詛咒有多厚重，我們都會一刀一劍地替你斬斷！把自由還給翠葉迷森！」', '正義'),
        bLine(ch, '「天真……當根脈被虛空撕裂時，連星光都背過身去。你們這些短暫如朝露的旅人，懂什麼叫做永恆的腐壞？！」', '悲怒'),
        hLine('chronos', '「我懂。因為我們也曾在歷史的縫隙中失去過最珍貴的事物——但只要還有一顆種子願向光而生，一切就沒有結束。」', '溫柔'),
        hLine('asura', '「講得超讚！接下來就交給我吧——火屬性全力解放，讓這棵瘋狂的老樹嚐嚐真正的破曉烈焰！」', '開戰'),
        hLine('thor', '「注意第二階段的荊棘狂暴與劇毒反擊！龍刻蓄滿就抓準時機一舉爆發！」', '警報'),
        hLine('fafnir', '「召喚師，你的手穩嗎？這一戰可關係著整片森海的命脈！」', '信任'),
        hLine('arthur', '「全軍突擊——擊破第二封印，喚醒世界樹真正的春天！！」', '號令')
      ]
    ],

    ch3: [
      // 3-1 (9 lines)
      (ch) => [
        nLine('穿過世界樹重獲新生的翠綠光門，滾燙的熱浪瞬間撲面而來。漆黑如炭的玄武岩懸浮在翻湧的熔岩之上，巨大的龍骨城牆聳立在火山雲層之間。', '序幕'),
        hLine('fafnir', '「……這股令人懷念，卻又帶著狂怒氣息的古老龍威。我們來到第三封印『赤焰古堡』了。」', '凝視'),
        hLine('elise', '「嗚哇……熱氣蒸得臉頰好燙，連呼吸都像吞進了火苗一樣！」', '苦笑'),
        hLine('thor', '「別怕，我用蒼穹冰霧替你降點溫。反過來說，這裡的魔物幾乎全是火屬性——正是我水雷之力大顯身手的時候！」', '自信'),
        hLine('asura', '「哼，可別全部搶著表現啊，芙蕾雅！我也好久沒在這麼熱呼呼的地方活動筋骨了！」', '興奮'),
        hLine('chronos', '「先說好，這裡的地勢比前兩個封印更險惡。黑曜石長橋下方就是滾燙岩漿，敵人還擅長把符石點燃成灼燒陷阱。」', '警示'),
        hLine('fafnir', '「……希望這座古堡裡的同族，還留有最後一絲清醒的理智吧。」', '低落'),
        gLine(ch, 0, '「吼——！無鱗的凡人竟敢踏上赤焰長橋？熔岩會將你們的盔甲與骨血一同熔化！」', '怒吼'),
        hLine('arthur', '「法夫納，我們陪你一起走完這座古堡。芙蕾雅打前鋒，水屬性全力推進！」', '指揮')
      ],
      // 3-2 (8 lines)
      (ch) => [
        hLine('asura', '「哇啊啊，這溫度太讚了吧！我都覺得身上的業火比平常旺了兩倍，揮起刀來輕飄飄的！」', '興奮'),
        hLine('elise', '「只有紅蓮你覺得舒服啦……亞瑟的額頭都已經冒出一層汗珠了。」', '苦笑'),
        hLine('thor', '「那是因為魔族出身煉獄，抗熱能力本來就不同凡響。倒是你，紅蓮，你體內沸騰的刀氣好像稍微驚動了地底。」', '觀察'),
        hLine('asura', '「驚動了才好！省得我一個一個去找牠們麻煩，直接排好隊上來挨斬吧！」', '豪爽'),
        hLine('fafnir', '「蠢貨，前面是熔爐鍛造區，一旦引發連鎖爆燃，連你那身鬼火鎧甲也未必撐得住。」', '冷靜'),
        gLine(ch, 1, '「咔啦咔啦……檢測到外來高溫反應！投入熔爐回爐重鑄——將他們壓成黑曜石鐵錠吧！」', '狂熱'),
        hLine('arthur', '「小心不要踩到燃燒符石！趁對方蓄力前集中火力先擊潰關鍵目標！」', '提醒'),
        hLine('thor', '「水剋火 1.5 倍優勢就在我方手上，全隊壓上！」', '號令')
      ],
      // 3-3 (8 lines)
      (ch) => [
        hLine('thor', '「前方城牆上出現了整齊劃一的旗幟……是赤焰古堡最精銳的『火龍騎士團』。」', '戰術'),
        hLine('arthur', '「能騎乘亞龍作戰的敵軍，配合度一定遠高於普通魔物。大家的防禦節奏必須抓得更緊。」', '沉穩'),
        hLine('fafnir', '「那些披著赤鐵重鎧的火龍，以前曾是守衛古龍議會的榮譽親衛……看見他們如今毫無靈魂地揮矛，真令人不快。」', '慨嘆'),
        hLine('elise', '「法夫納……你的眼神看起來有點寂寞呢。」', '溫柔'),
        hLine('fafnir', '「……閉嘴，精靈。本龍只是不甘心看著同族的驕傲被狂怒踐踏罷了。」', '倔強'),
        gLine(ch, 2, '「以赤焰龍王之名起誓！任何侵犯古堡聖域之徒，皆將殞落於我們的炎槍陣列之下！」', '威嚴'),
        hLine('thor', '「讓開吧，火龍騎士們。我們正是為了喚醒真正的古龍榮耀而來！亞瑟，前鋒交給我！」', '凜然'),
        hLine('arthur', '「信任你！全隊配合芙蕾雅的蒼穹雷霆撕開缺口！」', '信任')
      ],
      // 3-4 (8 lines)
      (ch) => [
        hLine('chronos', '「赤焰古堡並不一直都是煉獄。翻開百年前的星穹紀錄，這裡曾是古龍一族舉行和平誓約的壯麗聖殿。」', '述說'),
        hLine('arthur', '「那到底是發生了什麼事，才讓整座聖殿被狂暴的業火吞沒？」', '疑問'),
        hLine('chronos', '「星核崩裂的那一刻，天空降下的虛空黑雨貫穿了古堡的聖火爐心。為了不讓災厄蔓延出去，炎龍王選擇了以自身之怒封鎖整座火山。」', '沉重'),
        hLine('fafnir', '「……連曾經高傲又理智的『煉獄炎龍王・巴哈姆特』，也在百年的煎熬中徹底迷失了自我嗎？」', '肅然'),
        hLine('asura', '「喂……也就是說，這傢伙其實不是單純的惡棍，而是被逼瘋的守門人？」', '驚愕'),
        hLine('fafnir', '「哼，無論原因為何，迷失理智的巨龍不配再守望星穹。就由同為古龍的我——親手替牠畫下安息的句點！」', '決意'),
        gLine(ch, 3, '「竟敢妄議龍王的古老痛楚……用你們脆弱的骨肉來承受這百年積累的業火吧！」', '悲憤'),
        hLine('arthur', '「我們會記住這段歷史——全隊，朝著古堡核心繼續挺進！」', '肅穆')
      ],
      // 3-5 (9 lines - Mid-chapter climax)
      (ch) => [
        nLine('遠方火山口忽然噴出直衝雲霄的熔岩柱，整座黑曜石古堡劇烈搖晃，石塊如暴雨般砸進滾燙的岩漿海。', '異變'),
        bLine(ch, '「吼啊啊啊——！！誰敢踏入吾之熔岩領地？！所有吵鬧的蒼蠅，通通化為灰燼吧！！」', '龍咆'),
        hLine('arthur', '「嗚啊——整座城牆都在顫抖！光是一聲龍咆的氣壓就把披風吹得筆直！」', '震驚'),
        hLine('elise', '「我的耳朵嗡嗡作響……好可怕的力量，比前兩個封印的壓迫感還要強烈！」', '緊張'),
        hLine('fafnir', '「站穩腳跟！別被氣勢嚇倒——那正是古龍王者『巴哈姆特』的震懾咆哮！」', '喝止'),
        hLine('thor', '「炎魔先鋒正乘著熱浪從兩側撲過來，必須先穩住這波猛攻！」', '迎戰'),
        bLine(ch, '「若連這點炙熱都無法承受，就立刻滾下火山——別讓吾的逆鱗蒙羞！」', '傲然'),
        hLine('asura', '「哈哈！這才像樣嘛！越狂暴的敵人斬起來越帶勁，讓我看看先鋒有多能打！」', '熱血'),
        hLine('arthur', '「頂住第一波龍咆餘波！全隊，迎戰赤焰中樞的守衛軍！」', '號令')
      ],
      // 3-6 (8 lines)
      (ch) => [
        hLine('asura', '「哈！剛剛那些熔岩魔像硬梆梆的，斬下去居然還會噴出一堆火星，手感超級爽快！」', '豪爽'),
        hLine('thor', '「記住，對付高防禦的岩石或魔像系敵人，拉出一整排六顆符石能更容易打出破防效果。」', '戰術'),
        hLine('elise', '「啊……你們低頭看腳邊！兩側的熔岩護城河變得越來越窄，滾燙的熱浪都快烤焦我的裙襬了！」', '緊張'),
        hLine('arthur', '「靠緊橋梁中央走，艾莉絲走在我跟芙蕾雅中間，有什麼落石我們替你擋。」', '守護'),
        hLine('fafnir', '「哼，真是手忙腳亂的一群凡人……抓緊我的龍翼邊緣吧，至少能遮住側面濺起的火星。」', '口嫌體正直'),
        hLine('elise', '「哇，法夫納的鱗片意外地涼涼的好舒服呢！」', '驚喜'),
        gLine(ch, 5, '「轟隆——想跨過本座守護的斷橋？先試著在萬度高溫下站穩十秒再說吧！」', '囂張'),
        hLine('arthur', '「不用十秒，一回合就能打通過去——夥伴們，推進！」', '果斷')
      ],
      // 3-7 (8 lines)
      (ch) => [
        hLine('fafnir', '「空中有熾熱的羽影掠過……連不死鳳凰與九尾火狐也出動了。看來巴哈姆特已經察覺我們逼近核心龍巢。」', '警覺'),
        hLine('asura', '「哇，還會飛的對手耶，看起來好麻煩！芙蕾雅，快用你的蒼穹雷電把牠們射下來！」', '呼喊'),
        hLine('thor', '「正有此意。不過鳳凰與靈狐的機動性極高，轉珠時必須精準規劃路徑，避免斷連。」', '專注'),
        hLine('chronos', '「穩住呼吸。如果遇到特別棘手的盤面，別忘了我掌管的時光之力能協助你們從容排珠。」', '從容'),
        hLine('elise', '「聽著大家冷靜討論戰術的樣子……突然覺得不管多大的困難，我們一定都能一起跨過去呢！」', '安心'),
        gLine(ch, 6, '「唳——！熾羽焚天！闖入龍巢禁域的螻蟻，連骨灰都不會為你們留下！」', '高亢'),
        hLine('fafnir', '「好久沒見到這群會噴火的小鳥了，正好拿來替龍王決戰暖暖爪！」', '迎戰'),
        hLine('arthur', '「全隊高連擊準備——突破鳳凰與火狐的空中封鎖！」', '號令')
      ],
      // 3-8 (8 lines)
      (ch) => [
        hLine('thor', '「穿越眼前這座黑曜石迴廊，就是炎龍王的熔岩祭壇了。趁最後的空檔，把所有英雄的冷卻與狀態調整到位吧。」', '備戰'),
        hLine('arthur', '「嗯。這一關結束後，我們就離解開第三封印只差一步了。」', '堅定'),
        hLine('asura', '「奇怪，剛剛一路上法夫納都安安靜靜的……喂，大龍女，該不會緊張到嘴巴閉起來了吧？」', '打趣'),
        hLine('fafnir', '「嗤，本龍豈會緊張？我只是在思考……待會若不得不親手了結同族王者，究竟該用龍語道別，還是直接給牠一個痛快。」', '深沉'),
        hLine('chronos', '「用你的方式道別吧。對高傲的古龍而言，最深的敬意從來都不是憐憫，而是傾盡全力的對決。」', '理解'),
        hLine('fafnir', '「……呵，你這時空聖女偶爾說出來的話，倒還滿順耳的。」', '釋然'),
        gLine(ch, 7, '「停止無聊的感傷！踏出這道黑曜石迴廊之前，你們得先贏過我的雙刃烈焰！」', '攔阻'),
        hLine('arthur', '「大家都在這裡——讓我們一起把最好的默契帶進龍王祭壇！」', '振奮')
      ],
      // 3-9 (9 lines - Pre-boss gate)
      (ch) => [
        hLine('fafnir', '「……連龍王親衛雙將都披上了只有在滅世時才會啟用的業火戰鎧。突破這裡，最終的古龍王就在門後了。」', '鬥志'),
        hLine('thor', '「注意上方空氣幾乎已經完全燃燒，氧氣越來越稀薄——這場戰鬥務必速戰速決！」', '急迫'),
        bLine(ch, '「古龍的叛徒，還有那群不知天高地厚的凡人……用你們的鮮血，來平息吾百年不熄的怒火吧！」', '狂怒'),
        hLine('fafnir', '「巴哈姆特！睜開雙眼看清楚——站在這裡的不是叛徒，而是受夠了看見你困在火海裡的同族！」', '怒喝'),
        hLine('asura', '「對啦！一直縮在火山裡咆哮算什麼霸主，想宣洩怒火的話就跟我們轟轟烈烈地打一場吧！」', '熱血'),
        hLine('elise', '「我們一定會替第三封印重新迎來平靜，讓古龍的火焰回歸守護而非毀滅！」', '祈願'),
        bLine(ch, '「吼——！親衛雙將，給我連同這座迴廊一起焚燒殆盡！」', '殺意'),
        hLine('chronos', '「記住：把最關鍵的水屬性與爆發技能保留給第 10 關的炎龍王本體！」', '戰術'),
        hLine('arthur', '「全隊突擊——打開通往熔岩王座的最後一扇門！」', '號令')
      ],
      // 3-10 (10 lines - Epic Boss Confrontation!)
      (ch) => [
        nLine('岩漿瀑布自穹頂奔湧而下，遮蔽整片天幕的赤黑巨翼緩緩張開。宛如活火山般咆哮著的古龍霸主，投下令大地龜裂的熾烈陰影。', '史詩'),
        bLine(ch, '「吾乃焚盡萬界之古龍霸主——煉獄炎龍王・巴哈姆特！爾等弱小生靈，準備好承受滅世龍息了嗎？！」', '震天'),
        hLine('fafnir', '「巴哈姆特，你的時代與痛苦已經持續太久了！沉溺於狂怒的巨龍，不配再守望這片星穹！」', '宣戰'),
        bLine(ch, '「可笑的後輩！你與凡人為伍，早已遺忘龍族孤高而殘酷的宿命——今日吾便親手灼盡這份軟弱！」', '威壓'),
        hLine('arthur', '「龍族或許曾孤獨，但我們絕不會讓任何強者獨自腐朽在絕望裡！今天這一劍，是為了擊敗你，也是為了釋放你！」', '正義'),
        hLine('thor', '「蒼穹冰雷全開，水屬性克制火力最大化！芙蕾雅這輩子還沒遇過這麼值得全力以赴的強敵！」', '燃燒'),
        hLine('asura', '「喂，火氣旺的大家夥，等打完之後記得跟這片火山好好道別啊——召喚師，火力全開！」', '開戰'),
        hLine('chronos', '「警報：巴哈姆特的心核已達臨界點，進入『二階段狂暴』後將連環點燃符石，請備好龍刻與回復！」', '警報'),
        hLine('elise', '「夥伴們，星痕與風都站在我們這邊——大家一定要平安贏下來！」', '祈禱'),
        hLine('arthur', '「第三封印最終決戰——用最華麗的連擊，貫穿炎龍王的逆鱗吧！全軍，上！！」', '號令')
      ]
    ]
  };

  // =====================================================================
  // Rich dynamic stage-by-stage narrative generator for Chapters 4..10
  // Expanded to 8-10 lively lines per stage with unique chapter flavor!
  // =====================================================================
  const CHAPTER_FLAVOR = {
    ch4: {
      realm: '雲端神殿',
      threat: '神域審判天軍',
      guideHero: 'thor',
      rivalHero: 'chronos',
      gimmick: '高連擊聖殿護盾與光暗對決',
      sensory: '潔白大理石反射著耀眼雷光，腳下雲海翻湧如銀浪',
      bossTone: '「凡人之光何敢與神諭爭輝？」',
      enemyVoice: '「違逆聖殿秩序者，將於審判聖槍之下化作微塵！」',
      secretHint: '天軍之中似乎藏著對神諭產生動搖的聲音，並非所有天使都甘願沉默'
    },
    ch5: {
      realm: '凍結星海',
      threat: '古代皇室禁衛',
      guideHero: 'arthur',
      rivalHero: 'fafnir',
      gimmick: '星核封印結界與帝王試煉',
      sensory: '極光倒映在萬年不化的玄冰海面，呼吸瞬間化作細碎白霜',
      bossTone: '「讓永恆寒潮替你們保管這段狂妄的野心吧。」',
      enemyVoice: '「寒冰封印之下，沒有任何熱血能持續燃燒超過十息！」',
      secretHint: '深海冰層底下隱約封著上古神王曾戴過的碎裂王冠'
    },
    ch6: {
      realm: '浮空機械神都',
      threat: '失控超維機兵群',
      guideHero: 'chronos',
      rivalHero: 'asura',
      gimmick: '電磁護甲與高能雷射齊射',
      sensory: '無數黃銅巨型齒輪在半空轟鳴咬合，空氣中跳躍著藍白色電弧',
      bossTone: '「指令更新：一切有機變數皆列為優先清除對象。」',
      enemyVoice: '「警告：未授權生命體闖入核心區，執行高能殲滅協定！」',
      secretHint: '機兵中樞的古老紀錄顯示，紀元災變前牠們其實是為了守護人類而啟動的'
    },
    ch7: {
      realm: '永夜冥淵',
      threat: '冥界死靈與舊日邪嗣',
      guideHero: 'fafnir',
      rivalHero: 'elise',
      gimmick: '深淵暗影詛咒與多屬護盾',
      sensory: '無星的黑色蒼穹低垂至頭頂，冥河磷火在枯骨兩岸幽幽搖曳',
      bossTone: '「生者喧囂太久了，歸於永夜的擁抱才是終極安寧。」',
      enemyVoice: '「凝視深淵者，終將連自己的名字與記憶一併奉獻！」',
      secretHint: '冥河盡頭沉睡的不是純粹惡魔，而是被舊神放逐的失落守望者'
    },
    ch8: {
      realm: '黃金烈日焦土',
      threat: '末日焰魔與太陽神獸',
      guideHero: 'asura',
      rivalHero: 'thor',
      gimmick: '熾陽燃燒符石與狂暴猛攻',
      sensory: '赤金色沙暴吞沒了地平線，炙熱的日光像利劍般刺穿金字塔遺跡',
      bossTone: '「太陽不允許陰影存在，臣服於熾陽神炎的裁決吧！」',
      enemyVoice: '「在烈日王座之前，連影子都會在瞬間燃燒殆盡！」',
      secretHint: '太陽神炎本該帶來豐收，卻在失去節制後變成了焚盡一切的末日焦土'
    },
    ch9: {
      realm: '翠星幻夢仙境',
      threat: '幻境精靈與極地雪妖',
      guideHero: 'elise',
      rivalHero: 'chronos',
      gimmick: '迷幻拼圖結界與多變干擾',
      sensory: '星屑瀑布從倒懸浮島緩緩流淌，空氣中瀰漫著如夢似幻的甜香',
      bossTone: '「留在這場永不醒來的美夢裡不好嗎？何必再回去面對殘酷的現實？」',
      enemyVoice: '「分不清虛幻與真實的話，就永遠陪我留在仙境裡嬉戲吧！」',
      secretHint: '這場華麗美夢正悄然吞噬闖入者的戰意，連時間的指針也開始變得模糊'
    },
    ch10: {
      realm: '創世星穹之巔',
      threat: '十大世界終極古神軍團',
      guideHero: 'arthur',
      rivalHero: 'chronos',
      gimmick: '創世神域的終極考驗',
      sensory: '整條銀河在腳下緩緩旋轉，十道封印的金色光柱於聖塔頂端交匯成環',
      bossTone: '「抵達創世之巔的旅人啊——讓吾見證，這個新世界究竟值不值得延續！」',
      enemyVoice: '「十界法則匯聚於此，唯有無可撼動的羈絆與意志方能改寫創世神諭！」',
      secretHint: '從灰燼邊境走到星穹之巔的每一步，此刻都已化作我們掌心最璀璨的星痕'
    }
  };

  function buildDynamicChapterStageStory(chapter, stageIndex) {
    const chId = chapter.id || 'ch4';
    const st = chapter.stages[stageIndex] || {};
    const stageName = (st.shortTitle || `第 ${stageIndex + 1} 關`).replace(/^\d+-\d+\s*/, '');
    const f = CHAPTER_FLAVOR[chId] || CHAPTER_FLAVOR.ch4;
    const bossName = chapter.bossName || '深淵魔王';

    // Stage 1: Rich Chapter Opening (existing story + 5 lively lines = 8-10 lines!)
    if (stageIndex === 0) {
      const baseSlides = (chapter.story || []).map((s) => ({
        speaker: s.speaker,
        race: s.race || '主角夥伴',
        portrait: s.portrait,
        text: s.text,
        side: 'hero',
        mood: '序幕'
      }));
      baseSlides.unshift(
        nLine(`${f.sensory}。穿越上一道封印的光門後，全新的戰場「${f.realm}」正於眾人眼前徐徐展開。`, '序幕')
      );
      baseSlides.push(
        hLine(f.guideHero, `「這座『${f.realm}』處處潛伏著${f.threat}，尤其要留心${f.gimmick}！」`, '戰術'),
        hLine(f.rivalHero, `「別緊張，一路走過這麼多封印，我們早不是剛進塔時那群手忙腳亂的新手了。」`, '自信'),
        hLine('elise', `「可是……我總覺得這片土地背後藏著一段不為人知的故事。${f.secretHint}。」`, '敏銳'),
        hLine('asura', `「想知道真相的話，直接打到最裡面把『${bossName}』揪出來問清楚不就得了！」`, '豪爽'),
        gLine(chapter, stageIndex, f.enemyVoice, '攔阻'),
        hLine('arthur', `「沒問題，只要六人齊心協力，一定能一路殺向第 10 關擊敗『${bossName}』！全員出發！」`, '號令')
      );
      return baseSlides;
    }

    // Stage 10: Dramatic 10-Line Boss Confrontation!
    if (stageIndex === 9 || st.isBossStage) {
      return [
        nLine(`${f.sensory}。十道光影同時向中央收束，通往『${f.realm}』最終王座的鐵門轟然開啟。`, '史詩'),
        bLine(chapter, `「竟然能一路擊潰${f.threat}、站在本座面前……值得嘉獎！報上名來，闖入『${f.realm}』最終王座的召喚師！」`, '威壓'),
        hLine('arthur', `「${bossName}！我們為解放這座封印、奪回世界的晨曦而來，無論你有多強大，我們都絕不會在這裡倒下！」`, '決意'),
        bLine(chapter, `${f.bossTone} 若只憑一腔熱血，就連本座腳下的塵埃都無法撼動。`, '傲慢'),
        hLine('elise', `「不，我們靠的不只是熱血！一路上的每一次救援、每一句信任，全都是連結彼此的力量！」`, '堅定'),
        hLine(f.guideHero, `「檢測到驚人的能量波動——對手隨時可能觸發『二階段狂暴』，務必把爆發絕招與龍刻留到最關鍵的瞬間！」`, '警示'),
        hLine('asura', `「哈哈！這才叫壓軸好戲嘛！管他神威還是禁忌，今天就是見證我們實力的時刻！」`, '熱血'),
        hLine('fafnir', `「哼，若敗在這種地方可會讓前幾個封印的對手看笑話呢。召喚師，放手一搏吧！」`, '傲然'),
        hLine(f.rivalHero, `「歷史與星痕正注視著這一秒——用最華麗的連擊，把『${bossName}』的傳說徹底終結吧！」`, '開戰'),
        hLine('arthur', `「最終決戰開始——全軍，全力突擊！！」`, '號令')
      ];
    }

    // Stages 2..9: 8-9 Distinct Rising-Tension Interludes
    const templates = [
      // Stage 2 (idx 1)
      () => [
        hLine(f.guideHero, `「成功突破入口防線了！下一區『${stageName}』的魔力濃度明顯升高，敵人看來已經開始動真格了。」`, '警戒'),
        hLine('asura', `「正好！剛剛那點小嘍囉根本不夠我熱身，快讓『${stageName}』的傢伙全衝上來吧！」`, '熱血'),
        hLine('thor', `「慢點，紅蓮。注意環境中的『${f.gimmick}』，貿然衝鋒容易讓隊伍吃下不必要的反擊。」`, '冷靜'),
        hLine('elise', `「不過${f.sensory}，這景色倒真令人難忘呢……要不是正在戰鬥，真想停下來多看一眼。」`, '感嘆'),
        gLine(chapter, stageIndex, f.enemyVoice, '攔阻'),
        hLine(f.rivalHero, `「看來沒有停下來欣賞風景的餘裕了。先處理掉這批擋路的守衛吧。」`, '果斷'),
        hLine('arthur', `「全隊維持陣型，穩健拉高連擊——拿下『${stageName}』！」`, '指揮')
      ],
      // Stage 3 (idx 2)
      () => [
        hLine('elise', `「大家在『${f.realm}』裡前進得真順利！不過前方『${stageName}』出現了會施放干擾技的敵人喔。」`, '提醒'),
        hLine(f.rivalHero, `「別擔心，只要維持好轉珠節奏與陣型加成（十字／L型／T型），任何干擾都擋不住我們。」`, '冷靜'),
        hLine('fafnir', `「哼，越是依賴小聰明與干擾的敵軍，正面交鋒的骨氣就越弱。」`, '傲然'),
        hLine('chronos', `「別低估牠們。根據星痕迴響，${f.secretHint}——保持警覺才能看見隱藏的破綻。」`, '神秘'),
        gLine(chapter, stageIndex, f.enemyVoice, '詭笑'),
        hLine('asura', `「管它什麼破綻，先打到牠們招架不住，秘密自然就會自己吐出來啦！」`, '自信'),
        hLine('arthur', `「準備好技能與回復節奏——突破『${stageName}』！」`, '號令')
      ],
      // Stage 4 (idx 3)
      () => [
        hLine('chronos', `「星穹羅盤正在微微震動……『${stageName}』這條隱蔽路徑，竟然隱藏著直通『${f.realm}』中樞的捷徑。」`, '神秘'),
        hLine('arthur', `「那就不繞遠路了！多省下一分時間，就能早一點解除『${bossName}』對這座世界的封鎖。」`, '果斷'),
        hLine('asura', `「讚啦！我最喜歡走這種直接殺進核心的近路，雖然敵人肯定更兇就是了！」`, '興奮'),
        hLine('thor', `「正因如此，我們更該確認每位隊員的技能 CD。如果能帶著全滿狀態切入中樞會有利許多。」`, '戰術'),
        hLine('elise', `「我會全力維持大家的血線，請安心向前推進吧！」`, '溫柔'),
        gLine(chapter, stageIndex, f.enemyVoice, '威嚇'),
        hLine('fafnir', `「哼，捷徑的門票不過如此——召喚師，一口氣掃開前方！」`, '鬥志')
      ],
      // Stage 5 (idx 4 - Midpoint Boss Voice!)
      () => [
        nLine(`${f.sensory}。隊伍踏入『${f.realm}』正中央的『${stageName}』，遙遠王座的方向忽然盪開沉重的共鳴波。`, '異變'),
        hLine(f.guideHero, `「我們已經推進到『${f.realm}』正中央的『${stageName}』了！魔力壓迫感瞬間翻倍！」`, '振奮'),
        bLine(chapter, `「……呵呵，竟能走到半途。不過，『${stageName}』的菁英衛隊可不會讓你們再前進一步。」`, '威嚇'),
        bLine(chapter, `${f.bossTone}`, '威壓'),
        hLine('arthur', `「那是『${bossName}』隔空傳來的聲音！夥伴們，千萬別被震懾住！」`, '昂揚'),
        hLine('asura', `「隔著老遠放狠話有什麼用？等我劈碎你的衛隊，馬上親自敲開你的大門！」`, '挑釁'),
        hLine('elise', `「大家的眼神全都亮起來了呢……我也絕對不能輸給這股壓迫感！」`, '鼓舞'),
        hLine(f.rivalHero, `「展現我們一路累積的默契吧——迎戰中樞強敵！」`, '開戰')
      ],
      // Stage 6 (idx 5)
      () => [
        hLine('fafnir', `「哼，區區中樞守衛也不過如此。倒是前面『${stageName}』散發出不錯的戰意，值得本龍認真出手。」`, '傲然'),
        hLine('elise', `「大家體力都還好嗎？趁勝追擊的同時，也要特別留意敵人的行動倒數喔！」`, '關切'),
        hLine('asura', `「話說回來，${f.guideHero === 'thor' ? '芙蕾雅' : '各位'}，我們打完這一戰離王座只剩一半不到的路了吧？」`, '期待'),
        hLine('thor', `「沒錯。越往內層敵人越會交替使用護盾與干擾技，建議把龍刻留在危險回合救急或搶傷。」`, '建議'),
        hLine('chronos', `「我也感受到空氣中越來越濃厚的時代迴響——${f.secretHint}。」`, '深沉'),
        gLine(chapter, stageIndex, f.enemyVoice, '攔阻'),
        hLine('arthur', `「目標明確！全隊推進，絕不在『${stageName}』停滯！」`, '堅定')
      ],
      // Stage 7 (idx 6)
      () => [
        hLine('thor', `「『${stageName}』的建築比外圍古老得多……壁畫上的紋路還保有未遭腐化前的光輝。我們離核心封印祭壇越來越近了。」`, '觀察'),
        hLine('elise', `「真漂亮啊……原來在災變發生之前，『${f.realm}』曾是這麼讓人心安的所在。」`, '感懷'),
        hLine('asura', `「哼，管它多古老，把擋在祭壇前面的魔物全部斬開，把那份漂亮的模樣奪回來就是了！」`, '豪爽'),
        hLine('fafnir', `「說得粗魯了些，但結論倒是正確無誤。唯有勝者才能決定這片土地的未來。」`, '贊同'),
        gLine(chapter, stageIndex, f.enemyVoice, '狂暴'),
        hLine('chronos', `「敵陣的攻擊節奏相當猛烈，小心別讓心符石斷檔！」`, '提醒'),
        hLine('arthur', `「回應這些古老壁畫的祈願吧——全員，開戰！」`, '號令')
      ],
      // Stage 8 (idx 7)
      () => [
        hLine('chronos', `「停一下……前方『${stageName}』的時空壓力急劇攀升——『${bossName}』正在王座後方瘋狂凝聚力量。」`, '預兆'),
        hLine('arthur', `「絕對不能讓它順利完成儀式！全隊加快行軍速度，務必衝破這道關卡！」`, '緊迫'),
        hLine('elise', `「如果這時覺得隊伍輸出吃力，記得等這關打完回背包檢查一下素材融合與隊伍屬性喔！」`, '貼心'),
        hLine('asura', `「放心，我的刀早就熱得發燙了，現在就怕敵人撐不到我出完第三刀呢！」`, '自信'),
        hLine('fafnir', `「別太輕敵，鬼姬。接近王座的守衛往往背負著不死或狂暴的加持，一瞬間的失誤都可能翻船。」`, '警告'),
        gLine(chapter, stageIndex, f.enemyVoice, '冷笑'),
        hLine('thor', `「集中精神，抓準剋制屬性與強化珠——全速突破『${stageName}』！」`, '指揮')
      ],
      // Stage 9 (idx 8 - Pre-Boss Gate!)
      () => [
        nLine(`最終王座的巨大陰影已經完整籠罩眾人。『${stageName}』是橫亙在勝利前的最後一道防線。`, '肅穆'),
        hLine(f.guideHero, `「最後一道關門『${stageName}』就在眼前！只要擊倒這裡的魔王親衛，下一關就能直面『${bossName}』！」`, '肅穆'),
        bLine(chapter, `「來吧，渺小的挑戰者們！若連本座的親衛都無法跨過，就別妄想踏入最終王座！」`, '狂傲'),
        hLine(f.rivalHero, `「等著瞧吧『${bossName}』！我們馬上就踢開你的王座大門！」`, '鬥志'),
        hLine('arthur', `「一路並肩走到這裡的各位——無論對手有多狂傲，我以隊長之名保證，我們一個都不會少地走到終點！」`, '燃燒'),
        hLine('elise', `「嗯！我永遠相信亞瑟和大家！」`, '微笑'),
        bLine(chapter, `${f.bossTone} 親衛軍，攔截他們！`, '殺意'),
        hLine('asura', `「留好關鍵絕招給最終 Boss，這一戰靠氣勢直接輾過去！上啊！」`, '開戰')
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

    // Guarantee EVERY stage has at least 8 rich lines (Boss stages 10+ lines!)
    if (!isBossStage) {
      if (stageIndex > 0 && prevName && slides.length < 9) {
        const recapHeroes = ['arthur', 'elise', 'thor', 'chronos', 'fafnir', 'asura'];
        const pickHero = recapHeroes[(stageIndex + (chapter.id ? chapter.id.charCodeAt(2) : 0)) % recapHeroes.length];
        slides.unshift(
          hLine(
            pickHero,
            `「順利跨越上一關『${prevName}』了！星穹古卷記載著『${lore.past}』……現在，我們踏入『${stageName}』，大家切勿掉以輕心！」`,
            '承接劇情'
          )
        );
      }

      const hasEnemyLine = slides.some((s) => s.side === 'enemy');
      const guardian = getStageGuardianMeta(chapter, stageIndex);
      if (!hasEnemyLine && guardian) {
        const taunts = [
          `「站住！竟敢擅闖『${stageName}』！在${chapter.bossName || '大帝'}的命令下，本座絕不允許任何召喚師活著通過這裡！」`,
          `「呵呵……剛突破外圍防線就得意忘形了嗎？這片『${stageName}』便是你們的葬身之處，領教我的絕技吧！」`,
          `「吼——！外來的星痕旅人，別想靠近${lore.relic}半步！跨過我的身軀再說吧！」`,
          `「偵測到入侵者踏入『${stageName}』核心！全員殲滅程序啟動——準備迎接猛攻！」`
        ];
        const tauntText = taunts[(stageIndex + (guardian.speaker ? guardian.speaker.length : 0)) % taunts.length];
        slides.splice(Math.max(1, slides.length - 1), 0, gLine(chapter, stageIndex, tauntText, '攔阻'));
      }

      if (slides.length < 8) {
        const closers = [
          hLine('arthur', `「敵人已經亮出兵器了！夥伴們，穩住轉珠節奏與技能配合，一口氣拿下『${stageName}』！」`, '決意'),
          hLine('asura', `「哼，口氣倒是不小！召喚師，看我們用高連擊把它徹底擊潰，繼續往${lore.realm}深處前進！」`, '開戰'),
          hLine('elise', `「只要大家齊心協力，一定能解開${lore.relic}的枷鎖！我會全力支援大家的，一起上吧！」`, '鼓舞'),
          hLine('thor', `「全隊陣型就位！突破『${stageName}』後我們就離真相更近一步——迎戰！」`, '號令')
        ];
        slides.push(closers[stageIndex % closers.length]);
      }
    } else if (slides.length < 10) {
      slides.splice(
        1,
        0,
        hLine('chronos', `「『${lore.realm}』的歷史就在眼前交會——${lore.past}。今日，將由我們親手改寫這段命運！」`, '史詩')
      );
    }

    // ===================================================================
    // Rich Protagonist Party Banter Expansion (v=20261227_194)
    // Deepens character chemistry across all 6 heroes (亞瑟/紅蓮/艾莉絲/芙蕾雅/法夫納/克羅諾亞)
    // bringing every stage to ~14–16 lively story-rich lines!
    // ===================================================================
    const chSeed = (chapter && chapter.id) ? chapter.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0) : 0;
    const arcIdx = (stageIndex + chSeed) % 6;
    const banterArcs = [
      [
        hLine('asura', `「喂亞瑟，剛才在『${stageName}』前頭你又替艾莉絲擋了兩發餘波吧？盔甲邊緣都燙得快融化了！」`, '吐槽'),
        hLine('arthur', `「沒什麼，盾牌本來就是用來護著夥伴的。紅蓮妳才別每次搶在最前面，讓後排差點追不上妳！」`, '微笑'),
        hLine('elise', `「呵呵，你們兩位嘴上互損，其實每次配合都比誰還要默契呢。我會一直用森林靈光幫大家療傷的！」`, '溫柔'),
        hLine('fafnir', `「哼，人類的絆腳石與急性子吵起來還真是吵耳……不過，看在你們沒有半個人後退的份上，這場本龍就陪你們殺到底。」`, '傲嬌'),
        hLine('chronos', `「時間線正在此地收束——${lore.relic}的光芒正呼應著你們六人的羈絆，切莫鬆懈！」`, '凝重')
      ],
      [
        hLine('thor', `「全員暫歇半息。我剛才偵察過『${stageName}』的地形，魔力濃度比前哨高出將近三成。」`, '戰術'),
        hLine('fafnir', `「難怪我的龍鱗一直在微微發燙……這股古老威壓，簡直跟當年封印${lore.realm}時如出一轍。」`, '警戒'),
        hLine('chronos', `「沒錯。若能掌握敵方護盾破綻，並善用『角色符石』與主動技的連鎖，便能將傷亡降到最低。」`, '指引'),
        hLine('asura', `「聽好了芙蕾雅，管它什麼古老威壓！只要我揮刀的速度比它張開護盾還快，就什麼問題都沒有！」`, '熱血'),
        hLine('elise', `「紅蓮……話雖如此，還是要先看清楚盤面再出手喔，大家一起平安走出『${stageName}』吧！」`, '叮嚀')
      ],
      [
        hLine('elise', `「大家還記得我們剛踏上旅程的樣子嗎？那時候在星穹聖塔門口，我們連彼此的劍路都還沒摸透呢……」`, '追憶'),
        hLine('arthur', `「是啊。一路走來跨過這麼多封印，現在只要眼神一對，我就知道芙蕾雅會封住側翼、克羅諾亞會延緩時間。」`, '感慨'),
        hLine('thor', `「因為身後有值得託付的夥伴，手中的長槍才能毫無顧慮地刺向前方——這也是星穹召喚師真正的力量。」`, '堅定'),
        hLine('fafnir', `「說得還挺像樣的嘛，女武神。等這趟破封之旅結束後，別忘了答應過本龍要帶我去嘗嘗人間的烤肉。」`, '打趣'),
        hLine('asura', `「哈哈！這條龍居然也有貪吃的時候？行，通關『${stageName}』之後，我請大家吃個夠！」`, '豪爽')
      ],
      [
        hLine('chronos', `「……奇怪。剛剛在『${stageName}』的石碑縫隙裡，我聽見了來自另一個時空自己的低語。」`, '異變'),
        hLine('arthur', `「另一個時空？克羅諾亞，妳是說這座${lore.realm}正在扭曲過去與未來的秩序嗎？」`, '震驚'),
        hLine('fafnir', `「有可能。${lore.relic}本來就鎮壓著裂隙核心，一旦魔力失衡，連時間都會出現倒錯的幻影。」`, '剖析'),
        hLine('thor', `「無論幻影如何蠱惑，只要牢記我們眼前要守護的人與誓言，就不會迷失在虛假的未來裡！」`, '剛毅'),
        hLine('elise', `「嗯！如果克羅諾亞覺得累了，隨時可以靠著我休息喔——我們大家會一起守住這條時間線！」`, '暖心')
      ],
      [
        hLine('asura', `「欸，法夫納！妳翅膀揮這麼大力，剛才差點把我的火屬性符石全吹散啦！」`, '抗議'),
        hLine('fafnir', `「區區火焰要是連點微風都受不了，勸妳早點回去磨刀比較實在。倒是妳自己的刀氣別燒到本龍的披風！」`, '回嘴'),
        hLine('arthur', `「好啦好啦，我們馬上就要進入『${stageName}』交戰區域了，把力氣留給待會的敵人吧。」`, '勸架'),
        hLine('elise', `「其實看到你們還能這樣鬥嘴，我就覺得安心很多呢……至少在風暴來臨前，我們都還充滿希望。」`, '微笑'),
        hLine('chronos', `「準備好迎敵了嗎？召喚師，你的每一步轉珠軌跡，此刻都承載著六位英雄的信任！」`, '誓約')
      ],
      [
        hLine('thor', `「亞瑟，等解決『${stageName}』之後，我們與${chapter.bossName || '這層封印的守門者'}之間的決戰就越來越近了。」`, '肅穆'),
        hLine('arthur', `「我知道。肩上的擔子確實沉重，但每次回頭看見紅蓮的鬥志、艾莉絲的笑容、還有大家的背影，我就不曾畏懼。」`, '誓言'),
        hLine('asura', `「說得好聽點就是我們替你分擔壓力啦！放馬過來吧，不管是雙血條還是什麼奇怪的護盾，統統掀翻！」`, '戰意'),
        hLine('fafnir', `「本龍的紫晶吐息早已蓄勢待發。等著瞧吧，這片${lore.realm}的歷史今天就由我們聯手改寫！」`, '霸氣'),
        hLine('elise', `「願星穹之光庇護每一位同行者……大家，準備好就一起向前衝吧！」`, '祈願')
      ]
    ];

    const extraBanter = banterArcs[arcIdx].slice();
    if (isBossStage) {
      extraBanter.push(
        hLine('arthur', `「這就是本章最後一戰——『${chapter.bossName || '魔王'}』！夥伴們，把一路累積的所有信念都傾注在這場決戰裡！」`, '決戰')
      );
    }

    // Insert party banter naturally right BEFORE the final enemy taunt / closing battle cry!
    const insertAt = Math.max(1, Math.min(slides.length - 1, slides.length >= 3 ? slides.length - 2 : slides.length));
    slides.splice(insertAt, 0, ...extraBanter);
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

  // =====================================================================
  // Special Event Dungeons (Expanded -> 13 lively hero-banter lines each!)
  // =====================================================================
  NS.getSpecialStageStory = function (specialId) {
    if (specialId && specialId.startsWith('special_cny_') && typeof NS.getCnyIntroStory === 'function') {
      const pack = NS.getCnyIntroStory(specialId);
      return (pack && Array.isArray(pack.slides)) ? pack.slides : [];
    }
    if (specialId === 'special_soul_ruins') {
      return [
        nLine('穿越隱匿於聖塔側廊的翡翠傳送陣，無數懸浮的金色結晶如星海般照亮整座古老石窟。', '序幕'),
        hLine('elise', '「哇……好美啊！這座隱藏在古神遺跡深處的『千年靈魂石秘境』，到處都閃耀著純淨的經驗靈光呢！」', '驚喜'),
        hLine('chronos', '「這是上古召喚師為了培育後輩而留下的鍛鍊聖域。每一顆千年靈魂石中，都蘊藏著千百場戰役的星辰記憶。」', '述說'),
        hLine('asura', '「太棒啦！把這裡的黃金靈魂石全搬回去，一口氣融合 10 張讓我的刀變得更鋒利、連火光都要閃瞎敵人！」', '興奮'),
        hLine('fafnir', '「嗤，別像撿寶鼠一樣兩眼放光，紅蓮。靈魂石雖非兇暴魔物，周圍的魔導守衛卻一點也不會手軟。」', '吐槽'),
        hLine('asura', '「誰是撿寶鼠啊！變強了才能早點劈開那些煩人的護盾，亞瑟你說對吧？」', '抗議'),
        hLine('arthur', '「嗯，想挑戰後面更險惡的封印，確實需要趁現在把隊伍等級與技能練度拉起來。」', '微笑'),
        hLine('thor', '「沒錯。尤其要留意高防禦的靈魂石本體——想迅速破防的話，善用連擊或直排強化珠是最有效率的方法。」', '戰術'),
        hLine('chronos', '「別忘了也能趁這場輕鬆的秘境，熟悉一下武裝龍刻和隊伍流派的實戰手感喔。」', '提醒'),
        hLine('elise', '「我也想替隊伍裡的大家再強化一點呢，這樣下一場對決大家就能少受一點傷了！」', '溫柔'),
        hLine('fafnir', '「……難得妳們說得這麼在理，那本龍就勉為其難幫你們多搬兩塊耀金結晶回去好了。」', '傲嬌'),
        hLine('asura', '「哈哈！算你夠義氣，法夫納！等收工回去我們一起升級！」', '豪爽'),
        hLine('arthur', '「打倒這裡的靈魂石與魔導守衛就能滿載而歸！全員放鬆心情、全力發揮，開始收集強化素材！」', '鼓舞')
      ];
    }
    if (specialId === 'special_hell_dragon') {
      return [
        nLine('裂隙之外的虛空正瘋狂撕扯空間，連聖塔的金色星光都被吞沒成一片令人戰慄的漆黑。', '序幕'),
        hLine('chronos', '「緊急警告！前方是超越常規十封印的『地獄級降臨』領域——虛空黑龍王・尼德霍格正在甦醒！」', '警報'),
        hLine('fafnir', '「連身為星界古龍的我都感受到背脊發涼的終焉龍威……傳說這頭黑龍曾經一口吞噬過整座舊紀元神殿！」', '震懾'),
        hLine('elise', '「空氣重到幾乎讓人喘不過氣……亞瑟，這真的不是普通的章節魔王可以比擬的壓迫感！」', '緊張'),
        hLine('arthur', '「艾莉絲，別怕，退到我盾牌後方。大家從第一章走到現在，早已不是當初手足無措的旅人了。」', '守護'),
        hLine('thor', '「全員冷靜。尼德霍格擁有『雙血條』與多階段狂暴轉變，前期若盲目交出全部技能，後期只會陷入絕境。」', '冷靜'),
        hLine('chronos', '「沒錯。建議在進入尾關之前，先留好關鍵的『破全盾』技能、星穹龍刻以及能隨時拆陷阱的角色符石！」', '戰術'),
        hLine('asura', '「雙血條又怎樣？砍掉第一條、再連著第二條一起劈成流星雨就是了！這才是配得上我們這群怪物的終極試煉！」', '熱血'),
        hLine('elise', '「……嗯！看著大家毫不退縮的背影，我忽然就不害怕了。只要六個人在一起，連黑龍王也無法阻擋我們！」', '覺醒'),
        hLine('arthur', '「說得好！若不在此刻重新封印它，我們一路守護下來的整個星穹大陸都將陷入永恆虛空。」', '決意'),
        hLine('thor', '「長槍已鳴、聖雷就緒。為了這趟旅程的每一個人——絕不退後一步！」', '誓言'),
        hLine('fafnir', '「……哼，這句話本龍就原封不動收下了。召喚師，展現你的轉珠極限與星穹龍刻——我們去斬落地獄級黑龍王！」', '開戰')
      ];
    }
    return [];
  };
})(window.AetherSpire);