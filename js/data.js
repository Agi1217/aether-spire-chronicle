/* =========================================================
   Aether Spire: Chronicle of Runes
   5 Chapters x 10 Stages (50 Stages Total) & 5 Distinct Bosses
   ========================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  NS.BOARD_COLS = 6;
  NS.BOARD_ROWS = 5;
  NS.BASE_MOVE_TIME = 7.0; // Strategic base orb move time (seconds; leaders/skills can extend!)
  NS.MAX_LEVEL = 99;
  NS.MAX_SKILL_LEVEL = 10;

  // Smooth RPG EXP curve from Lv.1 to Lv.99
  NS.getExpForNextLevel = function (level) {
    if (level >= NS.MAX_LEVEL) return 0;
    return Math.round(120 + (level - 1) * 55 + Math.pow(level - 1, 1.45) * 9);
  };

  // Skill Level EXP curve (Lv.1 -> Lv.10 MAX, raised ONLY by fusing Monster Cards!)
  NS.getSkillExpForNextLevel = function (skillLv) {
    if (skillLv >= NS.MAX_SKILL_LEVEL) return 0;
    return Math.round(80 + (skillLv - 1) * 65);
  };

  // Effective Active Skill CD decreases as Skill Level rises (Lv.1..10) + Potential Release (-1 CD)!
  NS.getEffectiveSkillCd = function (heroBase, skillLv, evolved = false) {
    const slv = Math.max(1, Math.min(NS.MAX_SKILL_LEVEL, skillLv || 1));
    const reduction = Math.floor((slv - 1) / 3) + (evolved ? 1 : 0);
    return Math.max(2, heroBase.cdMax - reduction);
  };

  // Skill power bonus multiplier from Skill Level (+6% per level above Lv.1, +25% if evolved)
  NS.getSkillPowerMult = function (skillLv, evolved = false) {
    const slv = Math.max(1, Math.min(NS.MAX_SKILL_LEVEL, skillLv || 1));
    return (1 + (slv - 1) * 0.06) * (evolved ? 1.25 : 1.0);
  };

  // Drop chance & fusion yield when an enemy drops its Monster Card
  NS.getEnemyCardDropInfo = function (enemy, chapterIndex) {
    if (enemy && (enemy.isGoldenRam || enemy.cardId === 'card_cny_golden_ram')) {
      return {
        dropChance: typeof enemy.dropChance === 'number' ? enemy.dropChance : 1.0,
        rarity: 'SSR 賀歲素材',
        expVal: 36000,
        skillExpVal: 450,
        isUniversalMat: true
      };
    }
    if (enemy && typeof enemy.dropChance === 'number') {
      const catCard = enemy.cardId && NS.CARD_CATALOG && NS.CARD_CATALOG[enemy.cardId];
      const rar = enemy.dropRarity || (catCard && catCard.rarity) || (enemy.isBoss ? 'SSR 神祇' : 'SR 神祇');
      const isBG = String(rar).includes('黑金');
      const isSSR = String(rar).includes('SSR');
      return {
        dropChance: Math.max(0, Math.min(1, enemy.dropChance)),
        rarity: rar,
        expVal: isBG ? 4500 : isSSR ? 2600 : 1200,
        skillExpVal: isBG ? 480 : isSSR ? 280 : 140
      };
    }
    if (enemy.isSoulstone) {
      return { dropChance: 1.0, rarity: 'SSR 素材', expVal: 2400, skillExpVal: 320 };
    }
    if (enemy.isHellBoss) {
      return { dropChance: 0.30, rarity: '黑金 魔王', expVal: 4200, skillExpVal: 450 };
    }
    const chMult = [1.0, 1.6, 2.4, 3.6, 5.2][chapterIndex] || 1.0;
    const isBoss = !!enemy.isBoss;
    const isElite = !isBoss && !!enemy.shield;
    // Plan B drop rates: Normal 24%, Elite 36%, All Bosses 30% (must clear stage to keep drops!)
    const dropChance = isBoss ? 0.30 : isElite ? 0.36 : 0.24;
    const rarity = isBoss ? 'SSR 魔王' : isElite ? 'SR 菁英' : 'R 魔物';
    const expVal = Math.round((isBoss ? 520 : isElite ? 220 : 120) * chMult);
    const skillExpVal = isBoss ? 160 : isElite ? 85 : 50;
    return { dropChance, rarity, expVal, skillExpVal };
  };

  // Stat scaling from Lv.1 (100%) up to Lv.99 (~2.6x-2.8x power) + Potential Release (1.35x!)
  NS.getHeroStatsAtLevel = function (heroBase, level, evolved = false) {
    const lv = Math.max(1, Math.min(NS.MAX_LEVEL, level || 1));
    const delta = lv - 1;
    const evoMult = evolved ? 1.35 : 1.0;
    return {
      hp: Math.round(heroBase.hp * (1 + delta * 0.016) * evoMult),
      atk: Math.round(heroBase.atk * (1 + delta * 0.018) * evoMult),
      rcv: Math.round(heroBase.rcv * (1 + delta * 0.012) * evoMult)
    };
  };

  // Card Rarity Frame Tier Helper (R / SR / SSR / Black-Gold)
  NS.getCardRarityTier = function (card, evolved = false) {
    const r = (card && card.rarity) || 'SSR 主角';
    if (evolved || r.includes('黑金')) {
      return { key: 'blackgold', stars: 6, label: evolved ? '✦潛能解放' : '黑金限定' };
    }
    if (r.includes('SSR') || r.includes('主角') || r.includes('魔王')) {
      return { key: 'ssr', stars: 5, label: r };
    }
    if (r.includes('SR') || r.includes('古龍') || r.includes('神獸') || r.includes('海獸') || r.includes('菁英')) {
      return { key: 'sr', stars: 4, label: r };
    }
    return { key: 'r', stars: 3, label: r };
  };

  // Puzzle Shield Patterns (Tower of Saviors Signature Puzzle Shields!)
  NS.PUZZLE_PATTERNS = {
    square2x2: { name: '2×2 聖方', cells: [[1, 2], [1, 3], [2, 2], [2, 3]] },
    bar4: { name: '橫四聖鎖', cells: [[2, 1], [2, 2], [2, 3], [2, 4]] },
    l_rune: { name: 'L型聖紋', cells: [[1, 2], [2, 2], [3, 2], [3, 3]] },
    t_seal: { name: 'T型神印', cells: [[1, 1], [1, 2], [1, 3], [2, 2]] },
    cross5: { name: '十字聖印', cells: [[1, 2], [2, 1], [2, 2], [2, 3], [3, 2]] }
  };

  // 3 Equipable Starlight Seals (Dragonic Compendium / 龍刻系統)
  NS.STAR_SEALS = [
    {
      id: 'dawn_seal',
      icon: '✦',
      name: '破曉星印',
      short: '爆發・光強化',
      desc: '增傷 +30%～80%，並將底排 6 顆轉為「光強化符石」且淨化障礙！'
    },
    {
      id: 'aegis_seal',
      icon: '🛡',
      name: '聖盾冰印',
      short: '延遲CD・大補血',
      desc: '延遲全體敵人 CD +2 回合、回復 65% HP，並將所有障礙珠轉為「心強化符石」！'
    },
    {
      id: 'dragon_seal',
      icon: '🔥',
      name: '熾炎龍印',
      short: '貫穿全護盾・濾珠',
      desc: '本回合無視一切敵方護盾（拼圖／五屬／Combo／強化盾）並增傷 +50%，左右兩行轉火暗強化！'
    }
  ];

  // Team Synergy Engine (隊伍技能與羈絆)
  NS.evaluateTeamSynergies = function (heroes) {
    const active = [];
    const elCounts = { water: 0, fire: 0, wood: 0, light: 0, dark: 0 };
    let hasHuman = false;
    let hasGodOrDemon = false;
    let hasBossOrBG = false;
    let mechCount = 0;
    let beastFairyCount = 0;

    for (const h of heroes || []) {
      if (elCounts[h.element] !== undefined) elCounts[h.element]++;
      const rc = h.race || '';
      if (rc.includes('人')) hasHuman = true;
      if (rc.includes('神') || rc.includes('魔') || rc.includes('妖')) hasGodOrDemon = true;
      if (rc.includes('機械')) mechCount++;
      if (rc.includes('獸') || rc.includes('妖精') || rc.includes('精靈') || rc.includes('蟲')) beastFairyCount++;
      if ((h.rarity || '').includes('魔王') || (h.rarity || '').includes('黑金')) hasBossOrBG = true;
    }

    const distinctEls = Object.values(elCounts).filter((n) => n > 0).length;
    const monoEl = Object.keys(elCounts).find((el) => elCounts[el] >= 4) || null;

    const flags = {
      heartAsLight: false,
      rainbowBonusPerEl: 0,
      monoElement: null,
      monoAtkMult: 1.0,
      synergyHpMult: 1.0,
      synergyAtkMult: 1.0,
      synergyRcvMult: 1.0,
      ameliorationThreshold: 4,
      startCdReduction: 0,
      defPiercingRatio: 0
    };

    if (elCounts.light >= 2) {
      flags.heartAsLight = true;
      active.push({ icon: '💛', name: '聖光兼心', desc: '心符石兼具 50% 光符石攻擊效果！' });
    }
    if (distinctEls >= 4) {
      flags.rainbowBonusPerEl = 0.22;
      active.push({ icon: '🌈', name: '元素共鳴', desc: '每多消除 1 種屬性，全隊攻擊額外 +22%！' });
    }
    if (monoEl) {
      flags.monoElement = monoEl;
      flags.monoAtkMult = 1.45;
      const elName = NS.ELEMENTS[monoEl].name;
      active.push({ icon: '🔥', name: `純${elName}極意`, desc: `${elName}屬攻擊 1.45x，天降${elName}珠機率大幅提升！` });
    }
    if (hasHuman && hasGodOrDemon) {
      flags.synergyHpMult = 1.15;
      flags.ameliorationThreshold = 3;
      active.push({ icon: '⚔', name: '神魔協奏', desc: '全隊生命 +15%，直排昇華門檻降至 3 顆同色！' });
    }
    if (hasBossOrBG) {
      flags.startCdReduction = Math.max(flags.startCdReduction, 1);
      flags.defPiercingRatio = Math.max(flags.defPiercingRatio, 0.35);
      active.push({ icon: '👑', name: '霸主威壓', desc: '進場全員 CD -1，普通攻擊直接貫穿 35% 敵方防禦！' });
    }
    if (mechCount >= 2) {
      flags.startCdReduction = Math.max(flags.startCdReduction, 1);
      flags.defPiercingRatio = Math.max(flags.defPiercingRatio, 0.45);
      active.push({ icon: '⚙', name: '機械超頻', desc: '隊伍含 2+ 機械族：進場全員 CD -1，普攻貫穿 45% 防禦！' });
    }
    if (beastFairyCount >= 2) {
      flags.synergyAtkMult *= 1.25;
      flags.synergyRcvMult *= 1.35;
      active.push({ icon: '🐺', name: '獸妖狂潮', desc: '隊伍含 2+ 獸／妖精／精靈：全隊攻擊 1.25x、回復力 +35%！' });
    }

    return { active, flags };
  };

  // Balanced EXP reward per defeated enemy (escalates across Chapters 1-5 & Stages 1-10)
  NS.getEnemyExpReward = function (enemy, chapterIndex, stageIndex = 0) {
    const chMult = [1.0, 1.85, 3.0, 4.8, 7.5][chapterIndex] || 1.0;
    const stageMult = 1 + stageIndex * 0.12;
    const base = enemy.isBoss ? 420 : enemy.shield ? 135 : 80;
    const hpBonus = Math.round(enemy.maxHp / 1500);
    return Math.round((base + hpBonus) * chMult * stageMult);
  };

  // 6 Distinct Faceted Stained-Glass Gemstone Silhouettes (Color + Shape Dual Recognition)
  NS.ELEMENTS = {
    water: {
      id: 'water',
      name: '水',
      shapeName: '水滴藍寶石',
      color: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.78)',
      strongAgainst: 'fire',
      weakAgainst: 'wood',
      svg: `<svg viewBox="0 0 80 80" class="gem-svg">
        <defs>
          <radialGradient id="gemW" cx="36%" cy="34%" r="68%">
            <stop offset="0%" stop-color="#e0f2fe"/>
            <stop offset="32%" stop-color="#38bdf8"/>
            <stop offset="72%" stop-color="#0369a1"/>
            <stop offset="100%" stop-color="#172554"/>
          </radialGradient>
        </defs>
        <path d="M40 5 C40 5 69 32 69 49 C69 65 56 75 40 75 C24 75 11 65 11 49 C11 32 40 5 40 5 Z" fill="url(#gemW)" stroke="#0f1120" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M40 14 C40 14 60 35 60 49 C60 60 51 67 40 67 C29 67 20 60 20 49 C20 35 40 14 40 14 Z" fill="rgba(186,230,253,0.18)" stroke="rgba(224,242,254,0.65)" stroke-width="1.6"/>
        <path d="M38 16 C28 28 21 39 22 49 C25 41 31 31 39 22 Z" fill="rgba(255,255,255,0.62)"/>
        <path d="M40 27 C40 27 51 40 51 48 C51 54.5 46 59 40 59 C34 59 29 54.5 29 48 C29 40 40 27 40 27 Z" fill="rgba(240,249,255,0.9)" stroke="#0369a1" stroke-width="1.2"/>
      </svg>`
    },
    fire: {
      id: 'fire',
      name: '火',
      shapeName: '菱晶紅寶石',
      color: '#fb7185',
      glow: 'rgba(251, 113, 133, 0.8)',
      strongAgainst: 'wood',
      weakAgainst: 'water',
      svg: `<svg viewBox="0 0 80 80" class="gem-svg">
        <defs>
          <radialGradient id="gemF" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="28%" stop-color="#fb7185"/>
            <stop offset="68%" stop-color="#be123c"/>
            <stop offset="100%" stop-color="#4c0519"/>
          </radialGradient>
        </defs>
        <polygon points="40,4 75,40 40,76 5,40" fill="url(#gemF)" stroke="#0f1120" stroke-width="3.6" stroke-linejoin="round"/>
        <polygon points="40,4 75,40 40,40" fill="rgba(255,255,255,0.12)"/>
        <polygon points="40,4 5,40 40,40" fill="rgba(255,240,220,0.28)"/>
        <polygon points="40,15 64,40 40,65 16,40" fill="rgba(255,228,230,0.16)" stroke="rgba(254,205,211,0.72)" stroke-width="1.6"/>
        <path d="M41 22 C41 22 52 32 52 44 C52 52 47 58 40 58 C32 58 28 52 28 45 C28 38 32 33 34 30 C34 34 36 36 36 36 C36 30 39 25 41 22 Z" fill="rgba(255,247,237,0.92)" stroke="#9f1239" stroke-width="1.2"/>
      </svg>`
    },
    wood: {
      id: 'wood',
      name: '木',
      shapeName: '六角祖母綠',
      color: '#34d399',
      glow: 'rgba(52, 211, 153, 0.78)',
      strongAgainst: 'water',
      weakAgainst: 'fire',
      svg: `<svg viewBox="0 0 80 80" class="gem-svg">
        <defs>
          <radialGradient id="gemG" cx="35%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#d1fae5"/>
            <stop offset="32%" stop-color="#34d399"/>
            <stop offset="70%" stop-color="#047857"/>
            <stop offset="100%" stop-color="#022c22"/>
          </radialGradient>
        </defs>
        <polygon points="40,5 71,22 71,58 40,75 9,58 9,22" fill="url(#gemG)" stroke="#0f1120" stroke-width="3.6" stroke-linejoin="round"/>
        <polygon points="40,14 62,27 62,53 40,66 18,53 18,27" fill="rgba(209,250,229,0.16)" stroke="rgba(167,243,208,0.72)" stroke-width="1.6"/>
        <polygon points="40,5 9,22 18,27 40,14" fill="rgba(255,255,255,0.34)"/>
        <path d="M53 24 C39 24 28 32 27 47 C27 51 29 54 33 54 C47 52 55 41 53 24 Z" fill="rgba(236,253,245,0.92)" stroke="#065f46" stroke-width="1.2"/>
        <path d="M29 53 C35 45 43 37 51 28" fill="none" stroke="#059669" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`
    },
    light: {
      id: 'light',
      name: '光',
      shapeName: '八芒星黃晶',
      color: '#fbbf24',
      glow: 'rgba(251, 191, 36, 0.88)',
      strongAgainst: 'dark',
      weakAgainst: null,
      svg: `<svg viewBox="0 0 80 80" class="gem-svg">
        <defs>
          <radialGradient id="gemL" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="28%" stop-color="#fef08a"/>
            <stop offset="65%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#78350f"/>
          </radialGradient>
        </defs>
        <polygon points="40,3 50,20 68,12 60,30 77,40 60,50 68,68 50,60 40,77 30,60 12,68 20,50 3,40 20,30 12,12 30,20" fill="url(#gemL)" stroke="#0f1120" stroke-width="3.2" stroke-linejoin="round"/>
        <polygon points="40,17 56,24 63,40 56,56 40,63 24,56 17,40 24,24" fill="rgba(255,251,235,0.34)" stroke="rgba(255,255,255,0.85)" stroke-width="1.5"/>
        <path d="M40 22 L44.5 35.5 L58 40 L44.5 44.5 L40 58 L35.5 44.5 L22 40 L35.5 35.5 Z" fill="#ffffff" stroke="#b45309" stroke-width="1"/>
      </svg>`
    },
    dark: {
      id: 'dark',
      name: '暗',
      shapeName: '哥德盾紫晶',
      color: '#c084fc',
      glow: 'rgba(192, 132, 252, 0.82)',
      strongAgainst: 'light',
      weakAgainst: null,
      svg: `<svg viewBox="0 0 80 80" class="gem-svg">
        <defs>
          <radialGradient id="gemD" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#f5d0fe"/>
            <stop offset="32%" stop-color="#a855f7"/>
            <stop offset="70%" stop-color="#581c87"/>
            <stop offset="100%" stop-color="#1e0836"/>
          </radialGradient>
        </defs>
        <path d="M12 10 L68 10 L68 42 C68 58 54 68 40 75 C26 68 12 58 12 42 Z" fill="url(#gemD)" stroke="#0f1120" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M20 18 L60 18 L60 41 C60 53 49 61 40 66 C31 61 20 53 20 41 Z" fill="rgba(243,232,255,0.16)" stroke="rgba(233,213,255,0.72)" stroke-width="1.6"/>
        <polygon points="12,10 68,10 60,18 20,18" fill="rgba(255,255,255,0.32)"/>
        <path d="M47 24 C35 23 26 32 26 42 C26 52 35 58 45 57 C50 56.5 54 53.5 56 49.5 C49 51 42 48 39 42 C36 36 38 28 47 24 Z" fill="rgba(250,245,255,0.92)" stroke="#4c1d95" stroke-width="1.1"/>
      </svg>`
    },
    heart: {
      id: 'heart',
      name: '心',
      shapeName: '愛心粉晶',
      color: '#f472b6',
      glow: 'rgba(244, 114, 182, 0.82)',
      strongAgainst: null,
      weakAgainst: null,
      svg: `<svg viewBox="0 0 80 80" class="gem-svg">
        <defs>
          <radialGradient id="gemH" cx="36%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#fdf2f8"/>
            <stop offset="30%" stop-color="#f472b6"/>
            <stop offset="68%" stop-color="#be185d"/>
            <stop offset="100%" stop-color="#500724"/>
          </radialGradient>
        </defs>
        <path d="M40 73 C40 73 7 53 7 28 C7 15 17 7 27.5 7 C34 7 38.2 11 40 16 C41.8 11 46 7 52.5 7 C63 7 73 15 73 28 C73 53 40 73 40 73 Z" fill="url(#gemH)" stroke="#0f1120" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M40 62 C40 62 17 47 17 29 C17 21 22.5 16 28.5 16 C33.5 16 37.5 19.5 40 24.5 C42.5 19.5 46.5 16 51.5 16 C57.5 16 63 21 63 29 C63 47 40 62 40 62 Z" fill="rgba(252,231,243,0.22)" stroke="rgba(251,207,232,0.75)" stroke-width="1.6"/>
        <ellipse cx="25" cy="25" rx="7" ry="4" transform="rotate(-32 25 25)" fill="rgba(255,255,255,0.68)"/>
        <path d="M40 50 C40 50 28 42 28 33 C28 29 31 26.5 34.5 26.5 C37 26.5 39 28 40 30.2 C41 28 43 26.5 45.5 26.5 C49 26.5 52 29 52 33 C52 42 40 50 40 50 Z" fill="rgba(255,241,247,0.9)"/>
      </svg>`
    }
  };

  NS.ELEMENT_KEYS = ['water', 'fire', 'wood', 'light', 'dark', 'heart'];

  NS.getElementMultiplier = function (attackerEl, defenderEl) {
    const info = NS.ELEMENTS[attackerEl];
    if (!info) return 1.0;
    if (info.strongAgainst === defenderEl) return 1.5;
    if (info.weakAgainst === defenderEl) return 0.5;
    return 1.0;
  };

  const ART = NS.ANIME_ART;

  // 6 Ethereal Tower-of-Saviors Style Playable Heroes — EACH with 3 Selectable Active Skills (18 Skills Total!)
  NS.HEROES = [
    {
      id: 'arthur',
      roleLabel: '主角・隊長',
      name: '聖光騎士・亞瑟',
      shortName: '亞瑟',
      race: '人族',
      element: 'light',
      hp: 3600,
      atk: 1680,
      rcv: 490,
      cdMax: 5,
      startCd: 1,
      rarity: 'SSR 主角',
      portrait: 'assets/hero_arthur_cg.jpg',
      quote: '「以人族之誓與星痕之劍，斬開籠罩聖塔的長夜！」',
      leaderSkillName: '聖城誓約',
      leaderSkillDesc: '全隊攻擊力 3.0x、生命力 1.5x；隊伍含人族與精靈時，轉珠時間 +2 秒。',
      leaderRule: { teamAtk: 3.0, teamHp: 1.5, moveTimeBonus: 2.0 },
      skillName: '聖光鑄劍',
      skillTag: '轉珠・淨化',
      skillDesc: '擁有 3 種可選絕招：轉強化光珠、黃金十字陣、整盤全光聖裁！',
      skillType: 'arthur_light_forge',
      skills: [
        {
          id: 'arthur_light_forge',
          icon: '⚔',
          name: '聖光鑄劍',
          tag: '轉珠・淨化',
          desc: '將場上所有暗符石與全部障礙珠轉為「光強化符石」，本回合光屬性攻擊額外 1.4x。'
        },
        {
          id: 'arthur_holy_cross',
          icon: '✚',
          name: '輝耀十字聖陣',
          tag: '特殊形狀排列',
          desc: '淨化障礙並在盤面中央排成閃耀「黃金十字形」光強化符石，其餘轉為心與水符石！'
        },
        {
          id: 'arthur_full_light',
          icon: '☀',
          name: '聖域全光天降',
          tag: '整盤同色排列',
          desc: '淨化全盤障礙並將 30 顆符石「全盤轉換為光強化符石」，一滑即發動毀天滅地聖光全體斬！'
        }
      ]
    },
    {
      id: 'elise',
      roleLabel: '隊員',
      name: '月森花靈・艾莉絲',
      shortName: '艾莉絲',
      race: '精靈',
      element: 'wood',
      hp: 2650,
      atk: 1260,
      rcv: 840,
      cdMax: 4,
      startCd: 0,
      rarity: 'SSR 英雄',
      portrait: ART.hero_elise,
      quote: '「願月光與森海的花瓣，溫柔撫平每一道傷痕。」',
      leaderSkillName: '森海庇護',
      leaderSkillDesc: '全隊攻擊力 2.5x、生命力 1.5x；轉珠時間恆常 +3 秒。',
      leaderRule: { teamAtk: 2.5, teamHp: 1.5, moveTimeBonus: 3.0 },
      skillName: '自然恩典',
      skillTag: '回復・淨化',
      skillDesc: '擁有 3 種可選絕招：全盤淨化回血、生命愛心陣、轉珠 +6 秒延時！',
      skillType: 'elise_nature_grace',
      skills: [
        {
          id: 'elise_nature_grace',
          icon: '🌿',
          name: '自然恩典',
          tag: '回復體力・全淨化',
          desc: '一鍵淨化全部 6 種障礙與減時狀態，回復 45% 體力，並將最底排轉為「心強化符石」。'
        },
        {
          id: 'elise_heart_shape',
          icon: '💖',
          name: '生命心形聖陣',
          tag: '特殊形狀排列',
          desc: '在盤面排成唯美「巨大愛心形狀」心強化符石，周圍環繞木強化符石，邊滿血邊反擊！'
        },
        {
          id: 'elise_time_bloom',
          icon: '⏱',
          name: '森海時光延伸',
          tag: '增加轉珠秒數',
          desc: '解除減時並使本回合滑鼠轉珠時間額外「+6.0 秒」，同時回復全隊 30% 體力！'
        }
      ]
    },
    {
      id: 'asura',
      roleLabel: '隊員',
      name: '緋炎鬼姬・紅蓮',
      shortName: '紅蓮',
      race: '鬼怪',
      element: 'fire',
      hp: 2300,
      atk: 2040,
      rcv: 250,
      cdMax: 5,
      startCd: 1,
      rarity: 'SSR 英雄',
      portrait: ART.hero_asura,
      quote: '「呵呵，就用這盞幽冥提燈的緋炎，將阻路者燃燒殆盡吧！」',
      leaderSkillName: '鬼焰狂怒',
      leaderSkillDesc: '全隊攻擊力 3.2x，火屬性額外 1.4x 爆發！',
      leaderRule: { teamAtk: 3.2, elBoost: 'fire', elMult: 1.4 },
      skillName: '煉獄爆裂',
      skillTag: '攻擊・引爆',
      skillDesc: '擁有 3 種可選絕招：引爆火焰直傷、全盤火強化焦土、X字鬼焰斬！',
      skillType: 'asura_inferno_burst',
      skills: [
        {
          id: 'asura_inferno_burst',
          icon: '🔥',
          name: '煉獄爆裂',
          tag: '攻擊・引爆掉落',
          desc: '引爆場上水與木符石重新天降並造成全體火屬直傷，2 回合內火符石掉落率大幅提升！'
        },
        {
          id: 'asura_full_fire',
          icon: '🌋',
          name: '業火全盤焦土',
          tag: '整盤同色排列',
          desc: '將整個 6×5 盤面 30 顆符石「全盤轉為火強化符石」，並對全體敵人造成火焰直傷！'
        },
        {
          id: 'asura_x_slash',
          icon: '✕',
          name: '鬼焰雙斬 X 陣',
          tag: '特殊形狀排列',
          desc: '在盤面排成熾烈「X 字交叉形狀」火強化符石（其餘為暗與心珠），本回合火攻額外 1.6x！'
        }
      ]
    },
    {
      id: 'thor',
      roleLabel: '隊員',
      name: '蒼穹女武神・芙蕾雅',
      shortName: '芙蕾雅',
      race: '神族',
      element: 'water',
      hp: 3400,
      atk: 1720,
      rcv: 450,
      cdMax: 6,
      startCd: 2,
      rarity: 'SSR 英雄',
      portrait: ART.hero_thor,
      quote: '「星海雷霆聽吾號令——化為完美無瑕的神域陣型！」',
      leaderSkillName: '蒼穹雷律',
      leaderSkillDesc: '全隊攻擊力 3.0x、生命力 1.3x；水屬性額外 1.4x！',
      leaderRule: { teamAtk: 3.0, teamHp: 1.3, elBoost: 'water', elMult: 1.4 },
      skillName: '神域秩序',
      skillTag: '高Combo排列',
      skillDesc: '擁有 3 種可選絕招：高連擊交錯陣、28倍雷霆直傷、全盤水強化＋延時！',
      skillType: 'thor_order_board',
      skills: [
        {
          id: 'thor_order_board',
          icon: '⚡',
          name: '神域秩序',
          tag: '改變轉珠排列',
          desc: '淨化障礙並將 6×5 盤面重排為「光・水・心」強化交錯陣型，輕拉一格即達 7～8+ Combo！'
        },
        {
          id: 'thor_thunder_strike',
          icon: '🌩',
          name: '雷霆破甲神罰',
          tag: '強力攻擊直傷',
          desc: '降下神域蒼藍落雷，對全體敵人造成自身攻擊力 28 倍無視防禦水屬性直接傷害！'
        },
        {
          id: 'thor_full_water',
          icon: '🌊',
          name: '滄海極冰全盤',
          tag: '整盤同色・延時',
          desc: '將整個 6×5 盤面 30 顆符石「全盤轉為水強化符石」，且本回合轉珠時間額外 +3.0 秒！'
        }
      ]
    },
    {
      id: 'fafnir',
      roleLabel: '隊員',
      name: '紫晶龍姬・法夫納',
      shortName: '法夫納',
      race: '古龍',
      element: 'dark',
      hp: 4500,
      atk: 1840,
      rcv: 210,
      cdMax: 6,
      startCd: 2,
      rarity: 'SSR 英雄',
      portrait: ART.hero_fafnir,
      quote: '「在古龍的紫晶威壓之前，乖乖停下腳步吧！」',
      leaderSkillName: '古龍血脈',
      leaderSkillDesc: '全隊攻擊力 3.1x、生命力 1.6x；暗屬性額外 1.3x！',
      leaderRule: { teamAtk: 3.1, teamHp: 1.6, elBoost: 'dark', elMult: 1.3 },
      skillName: '龍威震懾',
      skillTag: '延遲・爆發',
      skillDesc: '擁有 3 種可選絕招：敵方延遲＋全隊2x爆發、V字龍翼陣、32倍暗龍吐息！',
      skillType: 'fafnir_dragon_roar',
      skills: [
        {
          id: 'fafnir_dragon_roar',
          icon: '🐉',
          name: '龍威震懾',
          tag: '延遲・全隊爆發',
          desc: '使全體敵人攻擊 CD 延長 +2 回合，本回合全隊攻擊力 2.0x 且無視敵方防禦！'
        },
        {
          id: 'fafnir_wing_v',
          icon: '❖',
          name: '紫晶龍翼 V 陣',
          tag: '特殊形狀排列',
          desc: '在盤面排成霸氣「V 字展翼龍形」暗強化符石，中央鑲嵌光強化核心並造成全體暗屬直傷！'
        },
        {
          id: 'fafnir_void_breath',
          icon: '☄',
          name: '暗影蝕日龍息',
          tag: '超高倍率攻擊',
          desc: '噴吐古龍紫晶滅世吐息，對全體敵人造成自身攻擊力 32 倍無視防禦暗屬直傷並延遲 CD +1！'
        }
      ]
    },
    {
      id: 'chronos',
      roleLabel: '戰友・隊長',
      name: '時空聖女・克羅諾亞',
      shortName: '克羅諾亞',
      race: '神族',
      element: 'light',
      hp: 3250,
      atk: 1780,
      rcv: 560,
      cdMax: 7,
      startCd: 2,
      rarity: 'SSR 英雄',
      portrait: ART.hero_chronos,
      quote: '「時間的沙漏為你而停——從容編織出最華麗的星辰連擊吧。」',
      leaderSkillName: '星穹加護',
      leaderSkillDesc: '當回合達成 ≥ 4 Combo 時，全隊攻擊力額外 2.2x；轉珠時間 +1 秒。',
      leaderRule: { comboMin: 4, comboAtk: 2.2, moveTimeBonus: 1.0 },
      skillName: '時光停滯',
      skillTag: '自由排珠',
      skillDesc: '擁有 3 種可選絕招：10秒自由排珠、轉珠 +8 秒＋回血、星穹外框聖陣！',
      skillType: 'chronos_time_stop',
      skills: [
        {
          id: 'chronos_time_stop',
          icon: '⏳',
          name: '時光停滯',
          tag: '10秒自由排珠',
          desc: '開啟「10 秒自由排珠」：可隨意分次點拖盤面任意符石不限路徑，結束後無視防禦！'
        },
        {
          id: 'chronos_time_extend',
          icon: '🕒',
          name: '星辰延時領域',
          tag: '增加轉珠秒數・回復',
          desc: '淨化減時並使本回合轉珠時間大幅增加「+8.0 秒」（可達 18 秒！），同時回復 35% 體力！'
        },
        {
          id: 'chronos_frame_array',
          icon: '回',
          name: '星穹外框聖陣',
          tag: '特殊形狀排列',
          desc: '將盤面最外圈 18 格全部轉為「黃金外框」光強化符石，中央排成水・心・暗高連擊核心！'
        }
      ]
    }
  ];

  // 12 Diverse Non-Humanoid Medieval Mythology & Dark-Fantasy Monsters!
  const MOB_POOL = {
    hellhound: {
      cardId: 'card_hellhound',
      name: '熔岩地獄犬', race: '魔獸', element: 'fire', portrait: ART.mob_hellhound,
      attackSkill: { name: '血焰灼燒', effects: [{ kind: 'burn', count: 2 }], desc: '攻擊並點燃 2 顆🔥灼熱燃燒珠（滑過扣 10% HP，請繞路！）' },
      desc: '來自地心裂隙的烈焰魔犬，身軀佈滿灼熱熔岩裂紋，懼怕水屬性。'
    },
    flame_dragon: {
      cardId: 'card_flame_dragon',
      name: '赤焰飛龍', race: '古龍', element: 'fire', portrait: ART.mob_flame_dragon,
      attackSkill: { name: '熾炎龍息', effects: [{ kind: 'burn', count: 3 }], desc: '噴吐火息點燃 3 顆🔥燃燒符石' },
      desc: '展翼翔空的火焰幼龍，龍息所及之處皆化為燃燒符石。'
    },
    slime_king: {
      cardId: 'card_slime_king',
      name: '冰晶史萊姆王', race: '魔物', element: 'water', portrait: ART.mob_slime_king,
      attackSkill: { name: '極冰凍結', effects: [{ kind: 'freeze', count: 2 }], desc: '攻擊並凍結 2 顆❄冰凍符石（不可移動 2 回合）' },
      desc: '頭戴寒冰棱柱王冠的透明巨型史萊姆，擅長冰封盤面。'
    },
    kraken: {
      cardId: 'card_kraken',
      name: '深淵海怪・克拉肯', race: '海獸', element: 'water', portrait: ART.mob_kraken,
      attackSkill: { name: '深海冰潮', effects: [{ kind: 'freeze', count: 3 }], desc: '揮舞觸手並凍結 3 顆❄冰凍符石' },
      desc: '潛伏於星塔深水層的八爪巨型海怪，懼怕木屬性。'
    },
    treant: {
      cardId: 'card_treant',
      name: '腐化古樹妖', race: '植物妖魔', element: 'wood', portrait: ART.mob_treant,
      attackSkill: { name: '荊棘纏繞', effects: [{ kind: 'lock', count: 2 }], desc: '攻擊並封印 2 顆⛓鎖定符石（未消除將增強敵攻）' },
      desc: '被黑霧扭曲的千年古樹妖精，以帶刺藤蔓鎖鏈封印符石。'
    },
    emerald_dragon: {
      cardId: 'card_emerald_dragon',
      name: '翡翠森龍', race: '古龍', element: 'wood', portrait: ART.mob_emerald_dragon,
      attackSkill: { name: '森瘴鎖鏈', effects: [{ kind: 'miasma', count: 2 }, { kind: 'lock', count: 2 }], desc: '散播 2 顆☠腐蝕瘴氣珠（消除反噬扣血，需避開或淨化）並鎖定 2 顆珠' },
      desc: '守護聖樹裂隙的翠綠古龍，懼怕火屬性攻擊。'
    },
    griffin: {
      cardId: 'card_griffin',
      name: '聖殿黃金獅鷲', race: '神獸', element: 'light', portrait: ART.mob_griffin,
      attackSkill: { name: '審判雷縛', effects: [{ kind: 'shock', count: 2 }], desc: '攻擊並施加 2 顆⚡靜電封鎖珠（觸碰立刻強制結束轉珠！）' },
      desc: '鷹首獅身的神話黃金巨獸，雙翼震動時會降下高壓雷縛。'
    },
    rune_golem: {
      cardId: 'card_rune_golem',
      name: '星石秘法魔像', race: '機械魔像', element: 'light', portrait: ART.mob_rune_golem,
      attackSkill: { name: '星核電網', effects: [{ kind: 'shock', count: 3 }], desc: '釋放秘法電弧，施加 3 顆⚡靜電封鎖珠（觸碰立刻中斷轉珠！）' },
      desc: '以大教堂大理石與太陽星核驅動的古代巨型魔像。'
    },
    lich: {
      cardId: 'card_lich',
      name: '幽冥骷髏巫妖', race: '不死鬼怪', element: 'dark', portrait: ART.mob_lich,
      attackSkill: { name: '暗夜迷霧', effects: [{ kind: 'obscure', count: 4 }], desc: '攻擊並以🌑問號迷霧遮蔽 4 顆符石（碰觸後顯露屬性）' },
      desc: '漂浮於鬼火中的無血肉骷髏大魔導，擅長以黑霧遮蔽盤面。'
    },
    beholder: {
      cardId: 'card_beholder',
      name: '深淵魔眼怪', race: '鬼怪魔物', element: 'dark', portrait: ART.mob_beholder,
      attackSkill: { name: '魔眼凝視', effects: [{ kind: 'obscure', count: 3 }, { kind: 'weather', count: 1 }], desc: '遮蔽 3 顆🌑迷霧珠並召喚 1 顆🌪風化符石' },
      desc: '長滿眼柄觸角與蝠翼的異界浮空魔眼，凝視會帶來風化詛咒。'
    },
    dragon_frost: {
      cardId: 'card_dragon_frost',
      name: '秘境霜鱗飛龍', race: '古龍', element: 'water', portrait: ART.mob_dragon_frost,
      attackSkill: { name: '寒潮冰封', effects: [{ kind: 'freeze', count: 3 }], desc: '攻擊並凍結 3 顆❄冰凍符石阻礙路線' },
      desc: '展翼翔空的冰晶古龍，吐息能瞬間冰封大片盤面。'
    },
    dragon_void: {
      cardId: 'card_dragon_void',
      name: '星界虛空魔龍', race: '古龍', element: 'dark', portrait: ART.mob_dragon_void,
      attackSkill: { name: '虛空風化', effects: [{ kind: 'weather', count: 2 }], desc: '召喚 2 顆❄霜凍風化珠（2 回合內必須首消，否則炸傷全隊！）' },
      desc: '遊走於星穹裂隙的紫晶古龍，能召喚危險的風化符石。'
    },
    phoenix: {
      cardId: 'card_mob_phoenix',
      name: '熾陽不死鳥・菲尼克斯', race: '神獸', element: 'fire', portrait: ART.mob_phoenix,
      attackSkill: { name: '不死熾羽', effects: [{ kind: 'burn', count: 3 }], desc: '揮動烈焰神翼點燃 3 顆🔥燃燒符石！' },
      desc: '浴火重生的神話赤金巨鳥，羽毛落下之處皆化為灼熱焦炎。'
    },
    anubis: {
      cardId: 'card_mob_anubis',
      name: '冥界胡狼神・阿努比斯', race: '獸類', element: 'dark', portrait: ART.mob_anubis,
      attackSkill: { name: '冥界審判鎖', effects: [{ kind: 'lock', count: 2 }, { kind: 'obscure', count: 3 }], desc: '鎖定 2 顆符石並以🌑迷霧遮蔽 3 顆符石！' },
      desc: '手執生命之鑰與天秤的古冥界胡狼守護獸，能降下冥界封印。'
    },
    clockwork: {
      cardId: 'card_mob_clockwork',
      name: '聖堂發條巨兵・克羅諾機', race: '機械族', element: 'light', portrait: ART.mob_clockwork,
      attackSkill: { name: '齒輪電磁場', effects: [{ kind: 'shock', count: 2 }], desc: '啟動超載齒輪，施加 2 顆⚡靜電封鎖珠（觸碰強制結束轉珠！）' },
      desc: '由黃金齒輪與秘法水晶核心驅動的古代聖堂巨型發條機兵。'
    },
    mantis: {
      cardId: 'card_mob_mantis',
      name: '翡翠鎌刀魔螳', race: '蟲獸', element: 'wood', portrait: ART.mob_mantis,
      attackSkill: { name: '雙鎌風化斬', effects: [{ kind: 'weather', count: 1 }, { kind: 'lock', count: 2 }], desc: '斬出 1 顆🌪風化珠並鎖定 2 顆符石！' },
      desc: '潛伏於翠葉深林的巨型晶甲螳螂怪，雙鎌鋒利無比。'
    },
    siren: {
      cardId: 'card_mob_siren',
      name: '深海人魚妖姬・賽蓮', race: '妖精類', element: 'water', portrait: ART.mob_siren,
      attackSkill: { name: '深海迷幻歌', effects: [{ kind: 'freeze', count: 2 }, { kind: 'obscure', count: 3 }], desc: '凍結 2 顆❄冰凍珠並以🌑迷霧遮蔽 3 顆珠！' },
      desc: '於深海古殿吟唱魔音的藍晶人魚妖精，歌聲能凍結旅人思緒。'
    },
    cerberus: {
      cardId: 'card_mob_cerberus',
      name: '冥淵三頭魔狼', race: '魔獸', element: 'fire', portrait: ART.mob_cerberus,
      attackSkill: { name: '三頭烈焰咆哮', effects: [{ kind: 'burn', count: 2 }, { kind: 'lock', count: 2 }], desc: '同時點燃 2 顆🔥燃燒珠並鎖定 2 顆符石！' },
      desc: '守衛冥界裂隙的三頭烈焰巨狼，三雙赤紅雙瞳緊盯一切入侵者。'
    }
  };

  function makeMob(id, poolKey, hp, atk, def, cdMax, opts = {}) {
    const base = MOB_POOL[poolKey];
    return {
      id,
      cardId: base.cardId,
      name: opts.name || base.name,
      race: base.race,
      element: base.element,
      hp: Math.round(hp),
      atk: Math.round(atk),
      def: Math.round(def),
      cdMax,
      cd: opts.cd !== undefined ? opts.cd : cdMax,
      portrait: base.portrait,
      shield: opts.shield || null,
      preemptive: opts.preemptive || null,
      canEnrage: !!opts.canEnrage,
      doubleStrike: !!opts.doubleStrike,
      escalatingFury: !!opts.escalatingFury,
      attackSkill: opts.attackSkill || base.attackSkill,
      desc: opts.desc || base.desc
    };
  }

  // Playable Monster & Boss Card Definitions (All 17 Capturable Enemy Cards!)
  const CAPTURABLE_CARDS = [
    {
      id: 'card_hellhound', name: '熔岩地獄犬', shortName: '地獄犬', race: '魔獸', element: 'fire', rarity: 'R 魔物',
      hp: 2600, atk: 1620, rcv: 190, cdMax: 5, startCd: 1, portrait: ART.mob_hellhound,
      quote: '「嗚吼——燃燒吧，地心熔岩之牙！」',
      leaderSkillName: '魔犬烈牙', leaderSkillDesc: '全隊攻擊 2.4x，火屬性額外 1.4x。',
      leaderRule: { teamAtk: 2.4, elBoost: 'fire', elMult: 1.4 },
      skills: [
        { id: 'mob_fire_fang', icon: '🔥', name: '地獄炎牙', tag: '直傷攻擊', desc: '對全體敵人造成自身攻擊 22 倍無視防禦火屬性直傷！' },
        { id: 'mob_to_fire', icon: '🌋', name: '熔岩轉火', tag: '轉強化火珠', desc: '將場上水與心符石轉為「火強化符石」並淨化燃燒珠！' }
      ]
    },
    {
      id: 'card_flame_dragon', name: '赤焰飛龍', shortName: '赤焰龍', race: '古龍', element: 'fire', rarity: 'SR 古龍',
      hp: 3900, atk: 1760, rcv: 160, cdMax: 6, startCd: 2, portrait: ART.mob_flame_dragon,
      quote: '「振翅焚天，化萬物為灰燼！」',
      leaderSkillName: '炎龍血統', leaderSkillDesc: '全隊攻擊 2.8x、生命 1.4x，火屬性額外 1.3x。',
      leaderRule: { teamAtk: 2.8, teamHp: 1.4, elBoost: 'fire', elMult: 1.3 },
      skills: [
        { id: 'asura_x_slash', icon: '✕', name: '赤龍交焰斬', tag: '特殊形狀排列', desc: '在盤面排成熾烈「X 字交叉」火強化斬紋，火攻 1.6x！' },
        { id: 'asura_full_fire', icon: '🌋', name: '龍焰全盤焦土', tag: '整盤同色排列', desc: '全盤 30 顆轉為「火強化符石」並附加全體火焰直傷！' }
      ]
    },
    {
      id: 'card_slime_king', name: '冰晶史萊姆王', shortName: '史萊姆王', race: '魔物', element: 'water', rarity: 'R 魔物',
      hp: 2950, atk: 1220, rcv: 760, cdMax: 4, startCd: 0, portrait: ART.mob_slime_king,
      quote: '「咕嚕嚕～冰晶王冠會治癒大家喔！」',
      leaderSkillName: '冰晶恩澤', leaderSkillDesc: '全隊攻擊 2.2x、生命 1.5x；轉珠時間 +2 秒。',
      leaderRule: { teamAtk: 2.2, teamHp: 1.5, moveTimeBonus: 2.0 },
      skills: [
        { id: 'elise_nature_grace', icon: '💧', name: '霜泉淨化治癒', tag: '回復・全淨化', desc: '一鍵淨化全盤障礙與減時，回復 45% 體力並將底排轉心強化珠！' },
        { id: 'mob_to_water', icon: '❄', name: '冰晶湧泉', tag: '轉強化水珠', desc: '將場上火與障礙珠轉為「水強化符石」！' }
      ]
    },
    {
      id: 'card_kraken', name: '深淵海怪・克拉肯', shortName: '克拉肯', race: '海獸', element: 'water', rarity: 'SR 海獸',
      hp: 4100, atk: 1720, rcv: 320, cdMax: 6, startCd: 2, portrait: ART.mob_kraken,
      quote: '「沉沒於無盡深海的漩渦之中吧！」',
      leaderSkillName: '深海霸權', leaderSkillDesc: '全隊攻擊 2.8x、生命 1.4x，水屬性額外 1.4x。',
      leaderRule: { teamAtk: 2.8, teamHp: 1.4, elBoost: 'water', elMult: 1.4 },
      skills: [
        { id: 'thor_thunder_strike', icon: '🌊', name: '海怪巨浪轟擊', tag: '強力直傷', desc: '捲起深海狂濤，對全體敵人造成 28 倍無視防禦水屬直傷！' },
        { id: 'thor_full_water', icon: '❄', name: '深淵全水海嘯', tag: '整盤同色・延時', desc: '全盤 30 顆轉為「水強化符石」，本回合轉珠 +3.0 秒！' }
      ]
    },
    {
      id: 'card_treant', name: '腐化古樹妖', shortName: '古樹妖', race: '植物妖魔', element: 'wood', rarity: 'R 魔物',
      hp: 3750, atk: 1380, rcv: 540, cdMax: 5, startCd: 1, portrait: ART.mob_treant,
      quote: '「千年根脈，為守護者延展生機……」',
      leaderSkillName: '古樹根源', leaderSkillDesc: '全隊攻擊 2.4x、生命 1.6x；轉珠時間 +2.5 秒。',
      leaderRule: { teamAtk: 2.4, teamHp: 1.6, moveTimeBonus: 2.5 },
      skills: [
        { id: 'elise_time_bloom', icon: '⏱', name: '古樹時光延伸', tag: '增加轉珠秒數', desc: '解除減時並使本回合轉珠時間 +6.0 秒，同時回復 30% 體力！' },
        { id: 'mob_to_wood', icon: '🌿', name: '森海萌芽', tag: '轉強化木珠', desc: '將場上水與障礙珠轉為「木強化符石」！' }
      ]
    },
    {
      id: 'card_emerald_dragon', name: '翡翠森龍', shortName: '翡翠龍', race: '古龍', element: 'wood', rarity: 'SR 古龍',
      hp: 4300, atk: 1690, rcv: 380, cdMax: 6, startCd: 2, portrait: ART.mob_emerald_dragon,
      quote: '「翡翠龍翼拂過，枯木亦將綻放新生！」',
      leaderSkillName: '翠龍加護', leaderSkillDesc: '全隊攻擊 2.9x、生命 1.5x；木屬性額外 1.4x。',
      leaderRule: { teamAtk: 2.9, teamHp: 1.5, elBoost: 'wood', elMult: 1.4 },
      skills: [
        { id: 'elise_heart_shape', icon: '💖', name: '翡翠愛心聖陣', tag: '特殊形狀排列', desc: '在盤面排成「巨大愛心」心強化＋木強化外圍陣型！' },
        { id: 'mob_full_wood', icon: '🌳', name: '森海全木天域', tag: '整盤同色排列', desc: '將全盤 30 顆符石轉為「木強化符石」並淨化全部障礙！' }
      ]
    },
    {
      id: 'card_griffin', name: '聖殿黃金獅鷲', shortName: '黃金獅鷲', race: '神獸', element: 'light', rarity: 'SR 神獸',
      hp: 3450, atk: 1790, rcv: 460, cdMax: 5, startCd: 1, portrait: ART.mob_griffin,
      quote: '「神殿之翼翱翔九天，審判一切邪祟！」',
      leaderSkillName: '黃金神翼', leaderSkillDesc: '全隊攻擊 3.0x；光屬性額外 1.4x，轉珠 +1.5 秒。',
      leaderRule: { teamAtk: 3.0, elBoost: 'light', elMult: 1.4, moveTimeBonus: 1.5 },
      skills: [
        { id: 'arthur_holy_cross', icon: '✚', name: '聖翼十字光陣', tag: '特殊形狀排列', desc: '在盤面中央排成閃耀「黃金十字形」光強化符石！' },
        { id: 'mob_light_nova', icon: '⚡', name: '神獸閃光俯衝', tag: '直傷攻擊', desc: '對全體敵人造成自身攻擊 26 倍無視防禦光屬性直傷！' }
      ]
    },
    {
      id: 'card_rune_golem', name: '星石秘法魔像', shortName: '星石魔像', race: '機械魔像', element: 'light', rarity: 'SR 魔像',
      hp: 4650, atk: 1580, rcv: 290, cdMax: 6, startCd: 2, portrait: ART.mob_rune_golem,
      quote: '「星核運轉——重組元素矩陣。」',
      leaderSkillName: '星石堡壘', leaderSkillDesc: '全隊攻擊 2.7x、生命 1.8x！',
      leaderRule: { teamAtk: 2.7, teamHp: 1.8 },
      skills: [
        { id: 'thor_order_board', icon: '⚙', name: '星核秩序重排', tag: '高Combo排列', desc: '淨化障礙並重排為「光・水・心」交錯陣型，輕鬆 8 Combo！' },
        { id: 'fafnir_dragon_roar', icon: '🛡', name: '秘法重力威壓', tag: '延遲・爆發', desc: '全體敵人 CD +2，本回合全隊攻擊 2.0x 且無視防禦！' }
      ]
    },
    {
      id: 'card_lich', name: '幽冥骷髏巫妖', shortName: '骷髏巫妖', race: '不死鬼怪', element: 'dark', rarity: 'R 不死',
      hp: 2550, atk: 1850, rcv: 310, cdMax: 5, startCd: 1, portrait: ART.mob_lich,
      quote: '「桀桀……讓亡靈的紫焰吞沒敵陣！」',
      leaderSkillName: '死靈秘術', leaderSkillDesc: '全隊攻擊 2.6x，暗屬性額外 1.45x。',
      leaderRule: { teamAtk: 2.6, elBoost: 'dark', elMult: 1.45 },
      skills: [
        { id: 'mob_to_dark', icon: '🌙', name: '亡靈暗潮', tag: '轉強化暗珠', desc: '將場上光與障礙珠轉為「暗強化符石」！' },
        { id: 'fafnir_void_breath', icon: '💀', name: '冥界魂火轟擊', tag: '強力直傷', desc: '釋放亡靈鬼火對全體敵人造成 32 倍無視防禦暗屬直傷並延遲 CD +1！' }
      ]
    },
    {
      id: 'card_beholder', name: '深淵魔眼怪', shortName: '深淵魔眼', race: '鬼怪魔物', element: 'dark', rarity: 'SR 魔物',
      hp: 2850, atk: 1920, rcv: 340, cdMax: 6, startCd: 2, portrait: ART.mob_beholder,
      quote: '「吾之魔眼看穿萬物弱點……」',
      leaderSkillName: '魔眼凝視', leaderSkillDesc: '≥4 Combo 全隊攻擊 2.4x，暗屬性額外 1.3x。',
      leaderRule: { comboMin: 4, comboAtk: 2.4, elBoost: 'dark', elMult: 1.3 },
      skills: [
        { id: 'mob_full_dark', icon: '🌑', name: '深淵全盤暗蝕', tag: '整盤同色排列', desc: '將全盤 30 顆符石轉為「暗強化符石」並淨化全部障礙！' },
        { id: 'chronos_time_stop', icon: '👁', name: '魔眼時空凝結', tag: '10秒自由排珠', desc: '開啟 10 秒自由排珠模式，結束後全隊無視敵方防禦！' }
      ]
    },
    {
      id: 'card_dragon_frost', name: '秘境霜鱗飛龍', shortName: '霜鱗龍', race: '古龍', element: 'water', rarity: 'SR 古龍',
      hp: 4250, atk: 1710, rcv: 280, cdMax: 6, startCd: 2, portrait: ART.mob_dragon_frost,
      quote: '「冰霜鱗翼之下，萬海皆須臣服！」',
      leaderSkillName: '霜龍威儀', leaderSkillDesc: '全隊攻擊 2.9x、生命 1.5x，水屬性額外 1.35x。',
      leaderRule: { teamAtk: 2.9, teamHp: 1.5, elBoost: 'water', elMult: 1.35 },
      skills: [
        { id: 'thor_full_water', icon: '❄', name: '霜龍冰封全盤', tag: '整盤同色・延時', desc: '全盤 30 顆轉為「水強化符石」，本回合轉珠 +3.0 秒！' },
        { id: 'thor_order_board', icon: '⚡', name: '冰晶高連擊陣', tag: '高Combo排列', desc: '重排盤面為「光・水・心」強化交錯陣型！' }
      ]
    },
    {
      id: 'card_dragon_void', name: '星界虛空魔龍', shortName: '虛空龍', race: '古龍', element: 'dark', rarity: 'SR 古龍',
      hp: 4350, atk: 1900, rcv: 220, cdMax: 6, startCd: 2, portrait: ART.mob_dragon_void,
      quote: '「裂隙虛空將撕碎一切阻礙！」',
      leaderSkillName: '虛空霸主', leaderSkillDesc: '全隊攻擊 3.1x、生命 1.4x，暗屬性額外 1.35x。',
      leaderRule: { teamAtk: 3.1, teamHp: 1.4, elBoost: 'dark', elMult: 1.35 },
      skills: [
        { id: 'fafnir_wing_v', icon: '❖', name: '虛空雙翼 V 陣', tag: '特殊形狀排列', desc: '排成霸氣「V 字龍翼」暗強化符石＋光強化核心並造成全體直傷！' },
        { id: 'fafnir_void_breath', icon: '☄', name: '虛空滅世龍息', tag: '超高攻擊', desc: '對全體敵人造成 32 倍暗屬無視防禦直傷並延遲敵方 CD +1！' }
      ]
    },

    // --- 5 CAPTURABLE SSR CHAPTER DEMON LORD BOSS CARDS! ---
    {
      id: 'card_boss_dracula', name: '骸骨死靈大帝・德古拉', shortName: '死靈大帝', race: '不死鬼怪', element: 'dark', rarity: 'SSR 魔王',
      hp: 4100, atk: 2220, rcv: 380, cdMax: 6, startCd: 1, portrait: ART.boss_ch1_dracula,
      quote: '「既然你能擊敗吾，吾便以不死帝王之姿助你踏平聖塔！」',
      leaderSkillName: '血月不死君臨', leaderSkillDesc: '全隊攻擊 3.5x、生命 1.4x；暗屬性額外 1.4x！',
      leaderRule: { teamAtk: 3.5, teamHp: 1.4, elBoost: 'dark', elMult: 1.4 },
      skills: [
        { id: 'mob_full_dark', icon: '🌑', name: '永夜全盤暗蝕', tag: '整盤同色排列', desc: '淨化全盤障礙並將 30 顆符石全盤轉為「暗強化符石」！' },
        { id: 'fafnir_wing_v', icon: '❖', name: '血月蝠翼 V 陣', tag: '特殊形狀排列', desc: '排成「V 字蝠翼」暗強化符石＋全體暗屬性直傷！' },
        { id: 'fafnir_dragon_roar', icon: '👑', name: '死靈大帝威懾', tag: '延遲・爆發', desc: '全體敵人 CD +2，本回合全隊攻擊 2.0x 且無視防禦！' }
      ]
    },
    {
      id: 'card_boss_lilith', name: '深森蝕心樹皇・尤格德拉', shortName: '蝕心樹皇', race: '古樹妖魔', element: 'wood', rarity: 'SSR 魔王',
      hp: 5200, atk: 1860, rcv: 760, cdMax: 5, startCd: 1, portrait: ART.boss_ch2_lilith,
      quote: '「世界樹的千年生命力，將成為你永不枯竭的後盾！」',
      leaderSkillName: '世界樹永生', leaderSkillDesc: '全隊攻擊 3.2x、生命 1.8x；轉珠時間恆常 +3 秒！',
      leaderRule: { teamAtk: 3.2, teamHp: 1.8, moveTimeBonus: 3.0 },
      skills: [
        { id: 'mob_full_wood', icon: '🌳', name: '世界樹全木天域', tag: '整盤同色排列', desc: '淨化全障礙並將 30 顆符石全盤轉為「木強化符石」！' },
        { id: 'elise_heart_shape', icon: '💖', name: '聖樹心形治癒陣', tag: '特殊形狀排列', desc: '排成「巨大愛心」心強化＋木強化外圍！' },
        { id: 'elise_time_bloom', icon: '⏱', name: '永恆森海延時', tag: '增加轉珠秒數', desc: '解除減時、本回合轉珠 +6.0 秒並回復 30% 體力！' }
      ]
    },
    {
      id: 'card_boss_bahamut', name: '煉獄炎龍王・巴哈姆特', shortName: '巴哈姆特', race: '古龍', element: 'fire', rarity: 'SSR 魔王',
      hp: 5100, atk: 2350, rcv: 260, cdMax: 6, startCd: 1, portrait: ART.boss_ch3_bahamut,
      quote: '「敢與炎龍之王並肩作戰——就讓星穹見證焚天龍威！」',
      leaderSkillName: '炎龍霸皇威', leaderSkillDesc: '全隊攻擊 3.8x、生命 1.5x；火屬性額外 1.4x！',
      leaderRule: { teamAtk: 3.8, teamHp: 1.5, elBoost: 'fire', elMult: 1.4 },
      skills: [
        { id: 'asura_full_fire', icon: '🌋', name: '巴哈姆特焚世全火', tag: '整盤同色・直傷', desc: '全盤 30 顆轉為「火強化符石」並降下全體火焰龍息直傷！' },
        { id: 'asura_x_slash', icon: '✕', name: '赤龍十字裂焰', tag: '特殊形狀排列', desc: '排成「X 字火強化斬紋」，本回合火攻 1.6x！' },
        { id: 'fafnir_void_breath', icon: '☄', name: '百萬核炎龍吐息', tag: '超高倍率攻擊', desc: '造成 32 倍無視防禦全體直傷並延遲敵方 CD +1！' }
      ]
    },
    {
      id: 'card_boss_lucifer', name: '蒼穹聖翼獅鷲王・奧林匹亞', shortName: '聖翼獅鷲王', race: '神獸', element: 'light', rarity: 'SSR 魔王',
      hp: 4600, atk: 2280, rcv: 620, cdMax: 6, startCd: 1, portrait: ART.boss_ch4_lucifer,
      quote: '「雲端聖殿的榮光與你同在——以光翼制裁一切！」',
      leaderSkillName: '蒼穹聖獸王權', leaderSkillDesc: '≥4 Combo 全隊攻擊 2.6x，光屬性額外 1.4x，轉珠 +2 秒！',
      leaderRule: { comboMin: 4, comboAtk: 2.6, elBoost: 'light', elMult: 1.4, moveTimeBonus: 2.0 },
      skills: [
        { id: 'arthur_full_light', icon: '☀', name: '聖殿全光神諭', tag: '整盤同色排列', desc: '淨化全障礙並將 30 顆符石全盤轉為「光強化符石」！' },
        { id: 'chronos_frame_array', icon: '回', name: '奧林匹亞黃金外框', tag: '特殊形狀排列', desc: '外圈 18 格光強化外框＋內核水心暗高連擊陣！' },
        { id: 'chronos_time_extend', icon: '🕒', name: '神翼超速延時', tag: '增加秒數・回復', desc: '本回合轉珠時間 +8.0 秒並回復 35% 體力！' }
      ]
    },
    {
      id: 'card_boss_leviathan', name: '深淵冰海海皇・利維坦', shortName: '海皇利維坦', race: '深淵海獸', element: 'water', rarity: 'SSR 魔王',
      hp: 5600, atk: 2420, rcv: 540, cdMax: 6, startCd: 1, portrait: ART.boss_ch5_alexander,
      quote: '「深淵星海聽吾召喚——凍結時光，淹沒萬界！」',
      leaderSkillName: '深淵海皇領域', leaderSkillDesc: '全隊攻擊 4.0x、生命 1.6x；水屬性額外 1.4x，轉珠 +2 秒！',
      leaderRule: { teamAtk: 4.0, teamHp: 1.6, elBoost: 'water', elMult: 1.4, moveTimeBonus: 2.0 },
      skills: [
        { id: 'thor_full_water', icon: '🌊', name: '利維坦星海全水', tag: '整盤同色・延時', desc: '全盤 30 顆轉為「水強化符石」且本回合轉珠 +3.0 秒！' },
        { id: 'thor_order_board', icon: '⚡', name: '海皇星潮高連擊陣', tag: '高Combo排列', desc: '淨化障礙並排成「光・水・心」強化交錯陣型！' },
        { id: 'chronos_time_stop', icon: '⏳', name: '絕對零度時停排珠', tag: '10秒自由排珠', desc: '開啟 10 秒自由排珠模式，結束後全隊無視敵方防禦！' }
      ]
    },

    // --- 4 BLACK-GOLD LEGEND & HELL DESCENT EXCLUSIVE CARDS + SOULSTONE ---
    {
      id: 'card_bg_uranus', name: '星穹創世神・烏拉諾斯', shortName: '創世神', race: '神族', element: 'light', rarity: '黑金 限定',
      hp: 6200, atk: 2780, rcv: 780, cdMax: 5, startCd: 0, portrait: ART.blackgold_uranus,
      quote: '「星河聽吾敕令——萬界符石，皆化為創世之光！」',
      leaderSkillName: '星穹創世聖約', leaderSkillDesc: '全隊攻擊 4.6x、生命 1.8x；光屬性額外 1.5x；轉珠 +3 秒！',
      leaderRule: { teamAtk: 4.6, teamHp: 1.8, elBoost: 'light', elMult: 1.5, moveTimeBonus: 3.0 },
      skills: [
        { id: 'bg_uranus_genesis', icon: '🌌', name: '創世破盾星域', tag: '無視全護盾・五屬強化', desc: '本回合無視一切敵方護盾（拼圖／五屬／Combo／強化盾），淨化全障礙並排成五屬強化高連擊盤面！' },
        { id: 'arthur_full_light', icon: '☀', name: '星穹全盤光輝', tag: '整盤同色排列', desc: '全盤 30 顆轉為「光強化符石」並淨化一切障礙！' },
        { id: 'chronos_time_stop', icon: '⏳', name: '創世時空停滯', tag: '10秒自由排珠', desc: '開啟 10 秒自由排珠並無視防禦！' }
      ]
    },
    {
      id: 'card_bg_brunhild', name: '煉獄女武神・布倫希爾德', shortName: '女武神', race: '神族', element: 'fire', rarity: '黑金 限定',
      hp: 5900, atk: 2950, rcv: 540, cdMax: 5, startCd: 0, portrait: ART.blackgold_brunhild,
      quote: '「以熾烈神槍貫穿星界——任何盾牌都將化作灰燼！」',
      leaderSkillName: '熾翼武神霸權', leaderSkillDesc: '全隊攻擊 4.8x、生命 1.7x；火屬性額外 1.5x；≥4 Combo 再 1.3x！',
      leaderRule: { teamAtk: 4.8, teamHp: 1.7, elBoost: 'fire', elMult: 1.5, comboMin: 4, comboAtk: 1.3 },
      skills: [
        { id: 'bg_brunhild_lance', icon: '🔥', name: '滅世貫盾神槍', tag: '破盾直傷・火強化', desc: '無視一切護盾並對全體敵人造成 45 倍火屬直傷，本回合全隊攻擊 2.4x！' },
        { id: 'asura_x_slash', icon: '✕', name: '熾羽交焰斬紋', tag: '特殊形狀排列', desc: '盤面排成 X 字火強化斬紋，火屬性攻擊 1.6x！' },
        { id: 'asura_full_fire', icon: '🌋', name: '煉獄全火焦土', tag: '整盤同色排列', desc: '全盤 30 顆轉為「火強化符石」並造成全體直傷！' }
      ]
    },
    {
      id: 'card_bg_artemis', name: '永夜月神・阿提蜜絲', shortName: '永夜月神', race: '妖精', element: 'dark', rarity: '黑金 限定',
      hp: 5600, atk: 2720, rcv: 960, cdMax: 5, startCd: 0, portrait: ART.blackgold_artemis,
      quote: '「月華之下，時間與敵人的攻勢都將歸於寂靜。」',
      leaderSkillName: '銀月永夜加護', leaderSkillDesc: '全隊攻擊 4.5x、生命 1.8x；暗屬性額外 1.5x；轉珠 +3 秒！',
      leaderRule: { teamAtk: 4.5, teamHp: 1.8, elBoost: 'dark', elMult: 1.5, moveTimeBonus: 3.0 },
      skills: [
        { id: 'bg_artemis_eclipse', icon: '🌙', name: '銀月停時箭雨', tag: '延遲CD+3・大回血', desc: '全體敵人 CD +3 回合、回復 80% 體力、解除全障礙並使本回合無視護盾！' },
        { id: 'mob_full_dark', icon: '🌑', name: '永夜全暗星域', tag: '整盤同色排列', desc: '全盤 30 顆轉為「暗強化符石」！' },
        { id: 'elise_heart_shape', icon: '💖', name: '月華心形治癒陣', tag: '特殊形狀排列', desc: '排成巨大心形強化珠陣列！' }
      ]
    },
    {
      id: 'card_hell_nidhogg', name: '虛空黑龍王・尼德霍格', shortName: '黑龍王', race: '古龍', element: 'dark', rarity: '黑金 魔王',
      hp: 6800, atk: 3100, rcv: 320, cdMax: 6, startCd: 1, portrait: ART.hell_nidhogg,
      quote: '「吾乃吞噬世界樹根源之虛空黑龍——見證深淵終焉吧！」',
      leaderSkillName: '虛空終焉龍皇', leaderSkillDesc: '全隊攻擊 5.0x、生命 2.0x；暗屬性額外 1.5x！',
      leaderRule: { teamAtk: 5.0, teamHp: 2.0, elBoost: 'dark', elMult: 1.5 },
      skills: [
        { id: 'bg_nidhogg_cataclysm', icon: '🐉', name: '虛空終焉破滅', tag: '無視全護盾・極限直傷', desc: '本回合無視一切護盾，造成 52 倍暗屬全體直傷並將盤面化為 V 字暗光強化雙翼陣！' },
        { id: 'mob_full_dark', icon: '🌑', name: '深淵全盤黑洞', tag: '整盤同色排列', desc: '全盤 30 顆轉為「暗強化符石」！' },
        { id: 'fafnir_dragon_roar', icon: '👑', name: '龍皇威壓延遲', tag: '延遲CD・爆發', desc: '全體敵人 CD +2，全隊攻擊 2.0x 且無視防禦！' }
      ]
    },
    {
      id: 'card_soul_slime_gold', name: '千年星穹靈魂石', shortName: '千年靈魂石', race: '強化素材', element: 'light', rarity: 'SSR 素材',
      hp: 1800, atk: 1200, rcv: 1200, cdMax: 4, startCd: 0, portrait: ART.soul_slime_gold,
      quote: '「閃閃發光的千年靈魂石，融合可獲得海量經驗與技能經驗！」',
      leaderSkillName: '靈魂光輝', leaderSkillDesc: '全隊攻擊 2.0x，轉珠時間 +3 秒。',
      leaderRule: { teamAtk: 2.0, moveTimeBonus: 3.0 },
      skills: [
        { id: 'elise_nature_grace', icon: '💎', name: '星石淨化光泉', tag: '回復・淨化', desc: '淨化全盤障礙並回復 45% 體力！' },
        { id: 'chronos_time_extend', icon: '🕒', name: '靈魂延時恩澤', tag: '延長秒數', desc: '本回合轉珠 +8.0 秒並回復 35% 體力！' }
      ]
    },

    // --- 6 NEW MULTI-RACE PLAYABLE CHAMPIONS (機械/獸/妖精/魔/龍/人) ---
    {
      id: 'card_mech_aegis', name: '聖鋼機神・神盾七號', shortName: '神盾機神', race: '機械族', element: 'light', rarity: 'SSR 機械',
      hp: 5800, atk: 2450, rcv: 340, cdMax: 5, startCd: 0, portrait: ART.mech_aegis,
      quote: '「裝甲超載完畢——以聖鋼光翼守護全體戰友！」',
      leaderSkillName: '聖鋼力場協議', leaderSkillDesc: '全隊攻擊 3.8x、生命 1.8x；機械與光屬性額外 1.4x！',
      leaderRule: { teamAtk: 3.8, teamHp: 1.8, elBoost: 'light', elMult: 1.4 },
      skills: [
        { id: 'new_armor_shield', icon: '🛡', name: '聖鋼力場護盾', tag: '50%減傷・轉光強化', desc: '立刻開啟 50% 符石聖盾減傷，淨化所有障礙並將暗／障礙珠轉為「光強化符石」！' },
        { id: 'mob_light_nova', icon: '⚙', name: '電磁破甲光束炮', tag: '破甲直傷', desc: '發射高能電磁炮造成全體光屬無視防禦直傷！' },
        { id: 'chronos_time_extend', icon: '⚡', name: '機核超頻延時', tag: '轉珠+8秒・回復', desc: '解除減時並使本回合轉珠 +8.0 秒，回復 35% 生命！' }
      ]
    },
    {
      id: 'card_beast_fenrir', name: '蒼狼冰神・芬里爾', shortName: '冰狼芬里爾', race: '獸類', element: 'water', rarity: 'SSR 神獸',
      hp: 4950, atk: 2620, rcv: 420, cdMax: 5, startCd: 0, portrait: ART.beast_fenrir,
      quote: '「嗚嗷——在極冰蒼狼的獠牙下凍結吧！」',
      leaderSkillName: '極冰狼王咆哮', leaderSkillDesc: '全隊攻擊 3.9x、生命 1.5x；水屬性額外 1.45x！',
      leaderRule: { teamAtk: 3.9, teamHp: 1.5, elBoost: 'water', elMult: 1.45 },
      skills: [
        { id: 'thor_thunder_strike', icon: '🐺', name: '冰狼噬月連斬', tag: '超高水屬直傷', desc: '化身極凍殘影，對全體敵人造成 28 倍無視防禦水屬直傷！' },
        { id: 'thor_full_water', icon: '🌊', name: '蒼狼全盤極凍', tag: '整盤全水・延時', desc: '全盤 30 顆轉為「水強化符石」且本回合轉珠 +3.0 秒！' },
        { id: 'mob_to_water', icon: '❄', name: '霜牙湧泉轉珠', tag: '轉水強化', desc: '淨化障礙並將火與障礙珠轉為「水強化符石」！' }
      ]
    },
    {
      id: 'card_fairy_titania', name: '緋櫻花仙・緹坦妮亞', shortName: '緋櫻花仙', race: '妖精類', element: 'fire', rarity: 'SSR 妖精',
      hp: 3850, atk: 2380, rcv: 980, cdMax: 5, startCd: 0, portrait: ART.fairy_titania,
      quote: '「綻放吧，漫天飛舞的緋紅櫻焰與治癒之光！」',
      leaderSkillName: '緋櫻仙境圓舞', leaderSkillDesc: '全隊攻擊 3.6x、生命 1.5x；火屬性額外 1.4x，轉珠 +3 秒！',
      leaderRule: { teamAtk: 3.6, teamHp: 1.5, elBoost: 'fire', elMult: 1.4, moveTimeBonus: 3.0 },
      skills: [
        { id: 'new_twin_square_board', icon: '🌸', name: '櫻焰雙生命方陣', tag: '雙2×2方陣・大補血', desc: '排成火與心「雙 2×2 強化生命方陣」（一滑即爆雙重體力回復＋高連擊）並立補 30% HP！' },
        { id: 'asura_x_slash', icon: '🔥', name: '緋櫻熾舞 X 斬', tag: '特殊形狀排列', desc: '盤面排成 X 字火強化斬紋，火攻 1.6x！' },
        { id: 'elise_time_bloom', icon: '⏱', name: '妖精花語延時', tag: '轉珠+6秒・回復', desc: '解除減時、轉珠 +6.0 秒並回復 30% 體力！' }
      ]
    },
    {
      id: 'card_demon_belial', name: '冥府魔將・彼列', shortName: '魔將彼列', race: '魔族', element: 'dark', rarity: '黑金 限定',
      hp: 5300, atk: 3250, rcv: 310, cdMax: 5, startCd: 0, portrait: ART.demon_belial,
      quote: '「連神域的護盾也敢阻攔本座？通通斬成虛無！」',
      leaderSkillName: '冥府魔皇統御', leaderSkillDesc: '全隊攻擊 4.9x、生命 1.6x；暗屬性額外 1.5x；≥4 Combo 再 1.3x！',
      leaderRule: { teamAtk: 4.9, teamHp: 1.6, elBoost: 'dark', elMult: 1.5, comboMin: 4, comboAtk: 1.3 },
      skills: [
        { id: 'new_double_t_board', icon: '⚡', name: '冥炎雙 T 共鳴陣', tag: '無視全護盾・+4Combo陣', desc: '本回合無視一切敵方護盾，並在盤面排成「雙 T 型暗光強化陣」（一滑直接觸發雙 T 型共鳴 +4 Combo）！' },
        { id: 'bg_nidhogg_cataclysm', icon: '😈', name: '魔神滅絕雙斬', tag: '極限暗屬直傷', desc: '無視一切護盾造成 52 倍暗屬全體直傷並排成雙翼暗光陣！' },
        { id: 'mob_full_dark', icon: '🌑', name: '永暗全盤吞噬', tag: '整盤全暗', desc: '全盤 30 顆轉為「暗強化符石」！' }
      ]
    },
    {
      id: 'card_dragon_quetzal', name: '翠羽風神龍・羽蛇神', shortName: '翠羽蛇龍', race: '龍類', element: 'wood', rarity: 'SSR 古龍',
      hp: 6100, atk: 2480, rcv: 460, cdMax: 5, startCd: 1, portrait: ART.dragon_quetzal,
      quote: '「乘風翱翔於聖塔之上——以翠羽颶風橫掃千軍！」',
      leaderSkillName: '風神古龍庇護', leaderSkillDesc: '全隊攻擊 3.8x、生命 1.9x；木屬性額外 1.45x！',
      leaderRule: { teamAtk: 3.8, teamHp: 1.9, elBoost: 'wood', elMult: 1.45 },
      skills: [
        { id: 'new_wood_row6_strike', icon: '🐉', name: '羽蛇橫六破甲斬', tag: '整排橫6・破防直傷', desc: '將盤面排成雙條「整列 6 顆木強化一字斬」（觸發破防×1.30！）並造成 26 倍木屬全體直傷！' },
        { id: 'mob_full_wood', icon: '🌿', name: '翠羽全木天域', tag: '整盤全木', desc: '全盤 30 顆轉為「木強化符石」！' },
        { id: 'new_armor_shield', icon: '🛡', name: '翡翠風壁結界', tag: '50%減傷・淨化', desc: '開啟 50% 減傷護盾並淨化全盤障礙！' }
      ]
    },
    {
      id: 'card_human_merlin', name: '星辰大魔導・梅林', shortName: '大魔導梅林', race: '人族', element: 'water', rarity: 'SSR 人族',
      hp: 4400, atk: 2420, rcv: 780, cdMax: 5, startCd: 0, portrait: ART.human_merlin,
      quote: '「萬象元素皆在星圖演算之中——五屬星陣，展開！」',
      leaderSkillName: '賢者五屬秘典', leaderSkillDesc: '全隊攻擊 3.7x、生命 1.6x；≥4 Combo 再 1.5x；轉珠 +3 秒！',
      leaderRule: { teamAtk: 3.7, teamHp: 1.6, comboMin: 4, comboAtk: 1.5, moveTimeBonus: 3.0 },
      skills: [
        { id: 'new_five_el_array', icon: '📖', name: '奧術五屬星陣', tag: '必破五屬盾・高連擊', desc: '淨化全盤障礙並精準排成「水・火・木・光・暗・心」五屬全強化高連擊盤面，輕鬆擊破五屬盾！' },
        { id: 'chronos_time_stop', icon: '⏳', name: '賢者時空停滯', tag: '10秒自由排珠', desc: '開啟 10 秒自由排珠模式，結束後無視防禦！' },
        { id: 'elise_nature_grace', icon: '💧', name: '秘法星泉治癒', tag: '回血・全淨化', desc: '淨化全障礙並回復 45% 體力！' }
      ]
    },

    // --- 6 NEW CAPTURABLE NON-HUMANOID ENEMY MONSTER CARDS ---
    {
      id: 'card_mob_phoenix', name: '熾陽不死鳥・菲尼克斯', shortName: '不死鳥', race: '神獸', element: 'fire', rarity: 'SR 神獸',
      hp: 4100, atk: 1980, rcv: 540, cdMax: 5, startCd: 1, portrait: ART.mob_phoenix,
      quote: '「灰燼之中再燃烈焰——不死鳥永不熄滅！」',
      leaderSkillName: '不死陽炎', leaderSkillDesc: '全隊攻擊 3.0x、生命 1.5x；火屬性額外 1.4x！',
      leaderRule: { teamAtk: 3.0, teamHp: 1.5, elBoost: 'fire', elMult: 1.4 },
      skills: [
        { id: 'mob_fire_fang', icon: '🔥', name: '熾陽火羽轟擊', tag: '火屬直傷', desc: '降下神鳥火羽造成全體無視防禦火屬直傷！' },
        { id: 'new_twin_square_board', icon: '💖', name: '鳳凰浴火重生陣', tag: '雙2×2方陣・回復', desc: '排成火與心雙 2×2 生命方陣並立補 30% HP！' }
      ]
    },
    {
      id: 'card_mob_anubis', name: '冥界胡狼神・阿努比斯', shortName: '阿努比斯', race: '獸類', element: 'dark', rarity: 'SR 獸神',
      hp: 4250, atk: 2050, rcv: 360, cdMax: 5, startCd: 1, portrait: ART.mob_anubis,
      quote: '「以冥界天秤裁決罪孽——暗影鎖鏈，降臨！」',
      leaderSkillName: '冥界胡狼裁決', leaderSkillDesc: '全隊攻擊 3.1x；暗屬性額外 1.45x！',
      leaderRule: { teamAtk: 3.1, elBoost: 'dark', elMult: 1.45 },
      skills: [
        { id: 'mob_to_dark', icon: '🌙', name: '冥界暗轉符印', tag: '轉暗強化', desc: '淨化障礙並將光與障礙珠轉為「暗強化符石」！' },
        { id: 'fafnir_dragon_roar', icon: '⚖', name: '冥神審判延遲', tag: '延遲CD+2・爆發', desc: '敵全體 CD +2，全隊攻擊 2.0x 且無視防禦！' }
      ]
    },
    {
      id: 'card_mob_clockwork', name: '聖堂發條巨兵・克羅諾機', shortName: '發條巨兵', race: '機械族', element: 'light', rarity: 'SR 機械',
      hp: 4900, atk: 1850, rcv: 180, cdMax: 5, startCd: 1, portrait: ART.mob_clockwork,
      quote: '「喀嚓——黃金齒輪啟動，防禦模式全開！」',
      leaderSkillName: '聖堂齒輪裝甲', leaderSkillDesc: '全隊攻擊 2.8x、生命 1.7x；光屬性額外 1.35x！',
      leaderRule: { teamAtk: 2.8, teamHp: 1.7, elBoost: 'light', elMult: 1.35 },
      skills: [
        { id: 'new_armor_shield', icon: '🛡', name: '發條巨盾展開', tag: '50%減傷・轉光強化', desc: '啟動 50% 減傷護盾並淨化轉光強化符石！' },
        { id: 'mob_light_nova', icon: '⚡', name: '黃金齒輪光炮', tag: '光屬直傷', desc: '對全體敵人造成無視防禦光屬直傷！' }
      ]
    },
    {
      id: 'card_mob_mantis', name: '翡翠鎌刀魔螳', shortName: '鎌刀魔螳', race: '蟲獸', element: 'wood', rarity: 'R 蟲獸',
      hp: 2900, atk: 1820, rcv: 210, cdMax: 4, startCd: 0, portrait: ART.mob_mantis,
      quote: '「沙沙——雙鎌所至，無堅不摧！」',
      leaderSkillName: '螳螂銳刃', leaderSkillDesc: '全隊攻擊 2.6x；木屬性額外 1.4x！',
      leaderRule: { teamAtk: 2.6, elBoost: 'wood', elMult: 1.4 },
      skills: [
        { id: 'mob_to_wood', icon: '🌿', name: '翡翠疾風轉木', tag: '轉木強化', desc: '淨化障礙並將水與障礙珠轉為「木強化符石」！' },
        { id: 'new_wood_row6_strike', icon: '⚔', name: '雙鎌橫列斬擊', tag: '整排橫6・破防', desc: '排成整列 6 顆木強化一字斬並造成全體直傷！' }
      ]
    },
    {
      id: 'card_mob_siren', name: '深海人魚妖姬・賽蓮', shortName: '人魚賽蓮', race: '妖精類', element: 'water', rarity: 'SR 妖精',
      hp: 3450, atk: 1680, rcv: 860, cdMax: 5, startCd: 0, portrait: ART.mob_siren,
      quote: '「傾聽深海的歌聲吧，海潮將為你治癒傷痛～」',
      leaderSkillName: '深海人魚詠嘆', leaderSkillDesc: '全隊攻擊 2.9x、生命 1.4x；水屬性額外 1.35x，轉珠 +2 秒！',
      leaderRule: { teamAtk: 2.9, teamHp: 1.4, elBoost: 'water', elMult: 1.35, moveTimeBonus: 2.0 },
      skills: [
        { id: 'elise_nature_grace', icon: '🎵', name: '人魚治癒詠嘆調', tag: '大回血・全淨化', desc: '淨化全障礙並回復 45% 體力！' },
        { id: 'thor_order_board', icon: '🌊', name: '深海星潮高連擊', tag: '高Combo排列', desc: '盤面排成光・水・心強化高連擊交錯陣！' }
      ]
    },
    {
      id: 'card_mob_cerberus', name: '冥淵三頭魔狼', shortName: '三頭魔狼', race: '魔獸', element: 'fire', rarity: 'SR 魔獸',
      hp: 4300, atk: 2040, rcv: 210, cdMax: 5, startCd: 1, portrait: ART.mob_cerberus,
      quote: '「三頭齊嘯，吞噬一切敢於靠近聖塔的敵人！」',
      leaderSkillName: '三頭冥狼狂潮', leaderSkillDesc: '全隊攻擊 3.2x；火屬性額外 1.4x！',
      leaderRule: { teamAtk: 3.2, elBoost: 'fire', elMult: 1.4 },
      skills: [
        { id: 'mob_fire_fang', icon: '🔥', name: '三頭地獄炎牙', tag: '強力火直傷', desc: '對全體敵人造成 22 倍無視防禦火屬直傷！' },
        { id: 'mob_to_fire', icon: '🌋', name: '冥火狂潮轉珠', tag: '轉火強化', desc: '將水／心與燃燒珠轉為「火強化符石」！' }
      ]
    }
  ];

  // Gacha Summon Pool (古神封印抽卡池：含 4 張黑金限定 + 11 張 SSR 英雄/魔王 + 12 張 SR + 5 張 R)
  NS.GACHA_POOL = [
    { cardId: 'card_bg_uranus', weight: 4, tier: 'blackgold' },
    { cardId: 'card_bg_brunhild', weight: 4, tier: 'blackgold' },
    { cardId: 'card_bg_artemis', weight: 4, tier: 'blackgold' },
    { cardId: 'card_demon_belial', weight: 5, tier: 'blackgold' },
    { cardId: 'card_mech_aegis', weight: 6, tier: 'ssr' },
    { cardId: 'card_beast_fenrir', weight: 6, tier: 'ssr' },
    { cardId: 'card_fairy_titania', weight: 6, tier: 'ssr' },
    { cardId: 'card_dragon_quetzal', weight: 6, tier: 'ssr' },
    { cardId: 'card_human_merlin', weight: 6, tier: 'ssr' },
    { cardId: 'card_boss_dracula', weight: 5, tier: 'ssr' },
    { cardId: 'card_boss_lilith', weight: 5, tier: 'ssr' },
    { cardId: 'card_boss_bahamut', weight: 5, tier: 'ssr' },
    { cardId: 'card_boss_lucifer', weight: 5, tier: 'ssr' },
    { cardId: 'card_boss_leviathan', weight: 5, tier: 'ssr' },
    { cardId: 'card_mob_phoenix', weight: 8, tier: 'sr' },
    { cardId: 'card_mob_anubis', weight: 8, tier: 'sr' },
    { cardId: 'card_mob_clockwork', weight: 8, tier: 'sr' },
    { cardId: 'card_mob_siren', weight: 8, tier: 'sr' },
    { cardId: 'card_mob_cerberus', weight: 8, tier: 'sr' },
    { cardId: 'card_flame_dragon', weight: 7, tier: 'sr' },
    { cardId: 'card_kraken', weight: 7, tier: 'sr' },
    { cardId: 'card_emerald_dragon', weight: 7, tier: 'sr' },
    { cardId: 'card_griffin', weight: 7, tier: 'sr' },
    { cardId: 'card_dragon_frost', weight: 6, tier: 'sr' },
    { cardId: 'card_dragon_void', weight: 6, tier: 'sr' },
    { cardId: 'card_mob_mantis', weight: 8, tier: 'r' },
    { cardId: 'card_hellhound', weight: 7, tier: 'r' },
    { cardId: 'card_slime_king', weight: 7, tier: 'r' },
    { cardId: 'card_treant', weight: 7, tier: 'r' },
    { cardId: 'card_lich', weight: 7, tier: 'r' }
  ];

  // 6 Runestone Formation Geometry Buffs (轉珠陣型幾何增益與專屬符號!)
  NS.FORMATION_DEFS = {
    cross: {
      id: 'cross',
      symbol: '✚',
      name: '十字攻勢',
      short: '攻×1.45',
      color: '#fbbf24',
      glow: 'rgba(251, 191, 36, 0.92)',
      desc: '排成 5 顆「✚ 十字」：本回合全隊攻擊力 ×1.45！'
    },
    l_shape: {
      id: 'l_shape',
      symbol: '🛡',
      name: 'L型聖盾',
      short: '防-35%',
      color: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.92)',
      desc: '排成 5 顆「∟ L型」：啟動符石聖盾，減免敵方傷害 35%（可疊加至 65%）！'
    },
    square2x2: {
      id: 'square2x2',
      symbol: '❖',
      name: '生命方陣',
      short: '體+18%',
      color: '#4ade80',
      glow: 'rgba(74, 222, 128, 0.92)',
      desc: '排成「◼ 2×2 方塊」：立即回復 18% 最大體力（心珠方陣 +28%）並強化下回回復！'
    },
    t_shape: {
      id: 't_shape',
      symbol: '⚡',
      name: 'T型共鳴',
      short: '+2連擊',
      color: '#c084fc',
      glow: 'rgba(192, 132, 252, 0.95)',
      desc: '排成 5 顆「⊤ T型」：直接額外追加「+2 Combo」連擊數！'
    },
    row6: {
      id: 'row6',
      symbol: '━',
      name: '橫六一字斬',
      short: '破防×1.3',
      color: '#fb7185',
      glow: 'rgba(251, 113, 133, 0.95)',
      desc: '排成整列 6 顆「━━ 橫排」：無視敵方防禦＋全隊攻 ×1.30＋全體掃蕩！'
    },
    line4: {
      id: 'line4',
      symbol: '◆',
      name: '四連強襲',
      short: '攻×1.15',
      color: '#fde68a',
      glow: 'rgba(253, 230, 138, 0.85)',
      desc: '排成 4 顆直線：本回合全隊攻擊 ×1.15 並附帶 10% 減傷護體！'
    }
  };

  // Unified Master Card Catalog (All Playable Cards indexed by card.id!)
  NS.CARD_CATALOG = {};
  NS.HEROES.forEach((h) => {
    NS.CARD_CATALOG[h.id] = h;
  });
  CAPTURABLE_CARDS.forEach((c) => {
    c.skillName = c.skills[0].name;
    c.skillTag = c.skills[0].tag;
    c.skillDesc = c.skills[0].desc;
    c.skillType = c.skills[0].id;
    NS.CARD_CATALOG[c.id] = c;
  });
  NS.ALL_CARDS = [...NS.HEROES, ...CAPTURABLE_CARDS];
  NS.DEFAULT_TEAM_IDS = NS.HEROES.map((h) => h.id);
  // Starter unlocked box includes 6 Heroes + 3 Multi-Race Reinforcements (機械/獸/妖精) ready to deploy immediately!
  NS.STARTER_UNLOCKED_IDS = [
    ...NS.DEFAULT_TEAM_IDS,
    'card_mech_aegis',
    'card_beast_fenrir',
    'card_fairy_titania'
  ];

  /**
   * Builds 10 distinct stages for a Chapter:
   * Stages 1..9: 2-wave thematic battles escalating in challenge & EXP
   * Stage 10: 3-wave Grand Demon Lord Boss Battle (魔王關)
   */
  function buildTenStagesForChapter(cfg) {
    const stages = [];
    const {
      chId, chNum, stageNames, poolOrder,
      baseHp, baseAtk, baseDef, baseClearExp,
      midShield, bossSpec
    } = cfg;

    for (let s = 1; s <= 9; s++) {
      // Progressive non-linear scaling within each chapter: Stage 1 (1.75x) -> Stage 9 (~7.3x HP, ~4.2x ATK)
      const hpScale = 1.75 + (s - 1) * 0.44 + Math.pow(s - 1, 1.48) * 0.095;
      const atkScale = 1.45 + (s - 1) * 0.24 + Math.pow(s - 1, 1.35) * 0.05;
      const defScale = 1.35 + (s - 1) * 0.34;
      const m1Key = poolOrder[(s - 1) % poolOrder.length];
      const m2Key = poolOrder[s % poolOrder.length];
      const m3Key = poolOrder[(s + 1) % poolOrder.length];
      const recLv = Math.min(99, (chNum - 1) * 19 + s * 2 - 1);

      const isEliteStage = s === 4 || s === 5 || s === 6 || s === 7 || s === 8 || s === 9;
      let eliteShield = isEliteStage ? midShield : null;
      if (s === 4) {
        const forbidPool = ['fire', 'water', 'wood', 'light', 'dark'];
        const forbidEl = forbidPool[(chNum - 1) % forbidPool.length];
        const fName = NS.ELEMENTS[forbidEl].name;
        eliteShield = {
          type: 'forbid_element',
          forbidEl,
          label: `🚫 禁消${fName}珠盾`,
          desc: `本回合不可消除「${fName}」屬性符石，否則攻擊將被完全阻擋！`
        };
      } else if (s === 6) {
        const cumPool = ['water', 'fire', 'wood', 'light', 'dark'];
        const targetEl = cumPool[chNum % cumPool.length];
        const tName = NS.ELEMENTS[targetEl].name;
        const need = Math.min(20, 9 + chNum * 2);
        eliteShield = {
          type: 'cum_orbs',
          targetEl,
          need,
          cleared: 0,
          label: `💎 累積消 ${need} 顆${tName}珠盾`,
          desc: `累計消除 ${need} 顆「${tName}」符石後才能擊碎護盾造成傷害！`
        };
      } else if (s === 7) {
        const minC = Math.min(7, 4 + chNum);
        eliteShield = {
          type: 'combo',
          minCombo: minC,
          label: `高難 ${minC}+ Combo 盾`,
          desc: `必須達 ${minC} Combo 以上（善用 ⚡ T型共鳴 +2 Combo！）才能突破！`
        };
      } else if (s === 8) {
        const puzzleKeys = ['square2x2', 'bar4', 'l_rune', 't_seal', 'cross5'];
        const pDef = NS.PUZZLE_PATTERNS[puzzleKeys[(chNum - 1) % puzzleKeys.length]];
        eliteShield = {
          type: 'puzzle',
          puzzle: pDef,
          label: `🧩 拼圖盾（${pDef.name}）`,
          desc: `須以同色符石精準填滿盤面金色「${pDef.name}」框格才能破防！`
        };
      } else if (s === 9) {
        const reqEls = chNum >= 3 ? ['water', 'fire', 'wood', 'light', 'dark'] : ['water', 'fire', 'wood'];
        const elText = reqEls.map((e) => NS.ELEMENTS[e].name).join('・');
        eliteShield = {
          type: 'elements',
          elements: reqEls,
          label: `${reqEls.length}屬盾（${elText}）`,
          desc: `本回合須同時消除「${elText}」全部屬性符石才能破盾！`
        };
      }

      // Stage 4+ introduces Preemptive obstacle ambushes; Stage 7+ shields even Wave 1!
      const w1Shield = s >= 7 ? midShield : null;
      const w2Preemptive = s >= 4
        ? {
            name: '先制奇襲干擾',
            effects: [{ kind: chNum === 2 ? 'lock' : chNum === 3 ? 'burn' : chNum === 4 ? 'shock' : chNum === 5 ? 'freeze' : 'obscure', count: s >= 7 ? 3 : 2 }]
          }
        : null;

      // Stage 6 & 9 feature a thrilling 3-enemy ambush on Wave 2!
      const wave2Enemies = [
        makeMob(`${chId}s${s}w2a`, m3Key, baseHp * hpScale * (isEliteStage ? 1.85 : 1.42), baseAtk * atkScale * 1.28, baseDef * defScale * 1.25, 2, {
          name: isEliteStage ? `菁英・${MOB_POOL[m3Key].name}` : undefined,
          shield: eliteShield,
          preemptive: w2Preemptive,
          canEnrage: true,
          escalatingFury: s >= 8,
          cd: s >= 3 ? 1 : 2
        }),
        makeMob(`${chId}s${s}w2b`, m1Key, baseHp * hpScale * 1.18, baseAtk * atkScale * 1.15, baseDef * defScale, 2, {
          cd: 1,
          doubleStrike: s >= 5
        })
      ];
      if (s === 6 || s === 9) {
        wave2Enemies.push(
          makeMob(`${chId}s${s}w2c`, m2Key, baseHp * hpScale * 0.95, baseAtk * atkScale * 1.05, baseDef * defScale, 2, {
            cd: 2,
            canEnrage: true
          })
        );
      }

      // Progressive 3 to 5 Waves per Stage (Tower of Saviors authentic multi-wave pacing!)
      // Stages 1-3: 3 Waves | Stages 4-7: 4 Waves | Stages 8-9: 5 Waves | Stage 10 Boss: 5 Waves
      const totalWaves = s <= 3 ? 3 : s <= 7 ? 4 : 5;
      const m4Key = poolOrder[(s + 2) % poolOrder.length];
      const stageWaves = [];

      // Wave 1: Vanguard Patrol
      stageWaves.push({
        waveNum: 1,
        title: `第 ${chNum}-${s} 關（Wave 1/${totalWaves}・推薦 Lv.${recLv}）：前哨突襲`,
        subtitle: w1Shield
          ? `前排強敵持有「${w1Shield.label}」且 CD 1 進逼！排出 🛡 L型聖盾減傷並猛攻破盾！`
          : '敵軍戰意高昂！善用 ∟L型減傷、◼2×2回血、✚十字猛攻、⊤T型+2連擊儲技！',
        enemies: [
          makeMob(`${chId}s${s}w1a`, m1Key, baseHp * hpScale * 0.92, baseAtk * atkScale * 1.02, baseDef * defScale, 2, {
            cd: 1,
            shield: w1Shield,
            canEnrage: s >= 6
          }),
          makeMob(`${chId}s${s}w1b`, m2Key, baseHp * hpScale * 0.98, baseAtk * atkScale * 0.98, baseDef * defScale, 2, {
            cd: s >= 6 ? 1 : 2,
            doubleStrike: s >= 8
          })
        ]
      });

      // Wave 2: Corridor Ambush (All Stages 1..9 have at least 3 waves!)
      stageWaves.push({
        waveNum: 2,
        title: `第 ${chNum}-${s} 關（Wave 2/${totalWaves}）：深廊伏兵`,
        subtitle: '穿越聖塔長廊遭遇伏兵！趁此機會存滿主動技能與龍刻能量！',
        enemies: [
          makeMob(`${chId}s${s}w2midA`, m2Key, baseHp * hpScale * 1.04, baseAtk * atkScale * 1.04, baseDef * defScale, 2, {
            cd: 2,
            canEnrage: s >= 5
          }),
          makeMob(`${chId}s${s}w2midB`, m4Key, baseHp * hpScale * 1.08, baseAtk * atkScale * 1.06, baseDef * defScale, 3, {
            cd: s >= 5 ? 1 : 2,
            doubleStrike: s >= 7
          })
        ]
      });

      // Wave 3 (for 4-wave & 5-wave stages): Elite Vanguard
      if (totalWaves >= 4) {
        stageWaves.push({
          waveNum: 3,
          title: `第 ${chNum}-${s} 關（Wave 3/${totalWaves}）：精銳迎擊`,
          subtitle: '敵軍精銳列陣迎擊！善用隊伍增益與敵方易傷減益搶佔先機！',
          enemies: [
            makeMob(`${chId}s${s}w3midA`, m3Key, baseHp * hpScale * 1.16, baseAtk * atkScale * 1.1, baseDef * defScale * 1.1, 2, {
              cd: 1,
              canEnrage: true
            }),
            makeMob(`${chId}s${s}w3midB`, m1Key, baseHp * hpScale * 1.1, baseAtk * atkScale * 1.08, baseDef * defScale, 2, {
              cd: 2,
              doubleStrike: s >= 6
            })
          ]
        });
      }

      // Wave 4 (for 5-wave stages 8-9): Royal Guard Gatekeepers
      if (totalWaves >= 5) {
        stageWaves.push({
          waveNum: 4,
          title: `第 ${chNum}-${s} 關（Wave 4/${totalWaves}）：禁衛攔截`,
          subtitle: `最後關卡前的禁衛強敵！突破「${midShield.label}」邁向最終波！`,
          enemies: [
            makeMob(`${chId}s${s}w4midA`, m4Key, baseHp * hpScale * 1.28, baseAtk * atkScale * 1.16, baseDef * defScale * 1.18, 2, {
              cd: 1,
              shield: midShield,
              canEnrage: true
            }),
            makeMob(`${chId}s${s}w4midB`, m2Key, baseHp * hpScale * 1.18, baseAtk * atkScale * 1.12, baseDef * defScale * 1.1, 2, {
              cd: 2,
              doubleStrike: true
            })
          ]
        });
      }

      // Final Wave (Wave 3/3, 4/4, or 5/5): Main Climax / Elite Boss Wave
      stageWaves.push({
        waveNum: totalWaves,
        title: `第 ${chNum}-${s} 關（Wave ${totalWaves}/${totalWaves}）：${isEliteStage ? '高危菁英狂襲' : '主力強襲'}`,
        subtitle: eliteShield
          ? `高危警報！「${eliteShield.label}」＋狂怒暴走！善用陣型與主動技突破！`
          : '敵方進攻火力強勁！記得用 🛡L型聖盾減傷或 ❖2×2方陣回血保命！',
        enemies: wave2Enemies
      });

      stages.push({
        stageNum: s,
        id: `${chId}_s${s}`,
        title: `第 ${chNum}-${s} 關・${stageNames[s - 1]}`,
        shortTitle: `${chNum}-${s} ${stageNames[s - 1]}`,
        recommendedLv: recLv,
        isBossStage: false,
        clearExp: Math.round(baseClearExp * (0.55 + s * 0.12)),
        waves: stageWaves
      });
    }

    // Stage 10: Grand Chapter Demon Lord Boss Stage (5 Waves + Escalating Fury Boss!)
    const s10HpScale = 7.5;
    const s10AtkScale = 4.1;
    const bossRecLv = Math.min(99, chNum * 19);
    stages.push({
      stageNum: 10,
      id: `${chId}_s10`,
      title: `第 ${chNum}-10 關・👑 魔王降臨：${bossSpec.name}`,
      shortTitle: `${chNum}-10 👑 ${bossSpec.shortName}`,
      recommendedLv: bossRecLv,
      isBossStage: true,
      clearExp: Math.round(baseClearExp * 2.4),
      waves: [
        {
          waveNum: 1,
          title: `魔王關（Wave 1/5・推薦 Lv.${bossRecLv}）：魔殿前庭守衛`,
          subtitle: '踏入魔王殿堂！趁前哨戰儲滿技能 CD 與星穹龍刻！',
          enemies: [
            makeMob(`${chId}s10w1preA`, poolOrder[1], baseHp * s10HpScale * 0.56, baseAtk * s10AtkScale * 0.72, baseDef * 1.8, 2, { cd: 2 }),
            makeMob(`${chId}s10w1preB`, poolOrder[2], baseHp * s10HpScale * 0.6, baseAtk * s10AtkScale * 0.74, baseDef * 1.8, 3, { cd: 2 })
          ]
        },
        {
          waveNum: 2,
          title: `魔王關（Wave 2/5）：黑曜長廊伏軍`,
          subtitle: '長廊暗影中伏兵湧出，保持隊伍血線穩步推進！',
          enemies: [
            makeMob(`${chId}s10w2preA`, poolOrder[0], baseHp * s10HpScale * 0.65, baseAtk * s10AtkScale * 0.78, baseDef * 2.0, 2, { cd: 1, canEnrage: true }),
            makeMob(`${chId}s10w2preB`, poolOrder[3 % poolOrder.length], baseHp * s10HpScale * 0.68, baseAtk * s10AtkScale * 0.8, baseDef * 2.0, 2, { cd: 2 })
          ]
        },
        {
          waveNum: 3,
          title: `魔王關（Wave 3/5）：王座死鬥外廊`,
          subtitle: '魔王禁衛攻勢凌厲！務必排出 L 型聖盾減傷並保留核心技能進王座！',
          enemies: [
            makeMob(`${chId}s10w1a`, poolOrder[0], baseHp * s10HpScale * 0.72, baseAtk * s10AtkScale * 0.85, baseDef * 2.2, 2, { cd: 1, canEnrage: true }),
            makeMob(`${chId}s10w1b`, poolOrder[1], baseHp * s10HpScale * 0.76, baseAtk * s10AtkScale * 0.82, baseDef * 2.2, 2, { cd: 1, doubleStrike: true })
          ]
        },
        {
          waveNum: 4,
          title: `魔王關（Wave 4/5）：親衛狂暴雙將`,
          subtitle: `魔王親衛持有「${midShield.label}」且具備狂怒與 2 連擊！`,
          enemies: [
            makeMob(`${chId}s10w2a`, poolOrder[2], baseHp * s10HpScale * 0.96, baseAtk * s10AtkScale * 0.96, baseDef * 2.6, 2, {
              name: `魔王親衛・${MOB_POOL[poolOrder[2]].name}`,
              shield: midShield,
              canEnrage: true,
              escalatingFury: true,
              cd: 1
            }),
            makeMob(`${chId}s10w2b`, poolOrder[0], baseHp * s10HpScale * 0.82, baseAtk * s10AtkScale * 0.9, baseDef * 2.4, 2, { cd: 1, doubleStrike: true })
          ]
        },
        {
          waveNum: 5,
          title: `最終決戰（Wave 5/5）：${bossSpec.titleBanner}`,
          subtitle: bossSpec.subtitleBanner,
          isBossWave: true,
          enemies: [
            {
              id: `${chId}_boss`,
              cardId: bossSpec.cardId,
              name: bossSpec.name,
              race: bossSpec.race,
              element: bossSpec.element,
              hp: Math.round(bossSpec.hp * 1.65),
              atk: Math.round(bossSpec.atk * 1.42),
              def: Math.round(bossSpec.def * 1.35),
              cdMax: 2,
              cd: 1,
              isBoss: true,
              canEnrage: true,
              escalatingFury: true,
              doubleStrike: chNum >= 2,
              portrait: bossSpec.portrait,
              shield: bossSpec.shield,
              preemptive: bossSpec.preemptive,
              bossSkills: bossSpec.bossSkills,
              phase2: bossSpec.phase2
                ? {
                    ...bossSpec.phase2,
                    hp: bossSpec.phase2.hp ? Math.round(bossSpec.phase2.hp * 1.52) : bossSpec.phase2.hp,
                    atk: bossSpec.phase2.atk ? Math.round(bossSpec.phase2.atk * 1.38) : bossSpec.phase2.atk
                  }
                : null,
              desc: bossSpec.desc
            }
          ]
        }
      ]
    });

    return stages;
  }

  // =========================================================================
  // FIVE COMPLETE CHAPTERS x 10 STAGES = 50 STAGES TOTAL
  // 5 Bosses Cover All 5 Elements (暗/木/火/光/水) & All 5 Races (鬼怪/精靈/古龍/神族/人族)!
  // =========================================================================
  NS.CHAPTERS = [
    {
      id: 'ch1',
      roman: 'I',
      title: '第一章《灰燼邊境》',
      shortTitle: '灰燼邊境',
      subtitle: '10 關・魔王：暗屬性／不死鬼怪（骸骨死靈大帝・德古拉）',
      difficulty: '★☆☆☆☆',
      themeClass: 'theme-ch1',
      accentColor: '#fbbf24',
      bossName: '骸骨死靈大帝・德古拉',
      bossRaceElement: '暗屬性・不死鬼怪',
      bossPortrait: ART.boss_ch1_dracula,
      clearExp: 320,
      story: [
        {
          speaker: '聖光騎士・亞瑟（人族主角）',
          portrait: 'assets/hero_arthur_cg.jpg',
          race: '人族・星痕召喚師',
          text: '「這就是連結神域與凡間的『星穹聖塔』……突破灰燼邊境的十道防線，就能直面盤踞於血月王座的鬼怪魔君！」'
        },
        {
          speaker: '月森花靈・艾莉絲（精靈）',
          portrait: ART.hero_elise,
          race: '精靈・翠葉祭司',
          text: '「每過一關大家都能累積經驗值升級變強（最高 Lv.99）！別忘了點擊頭像施放專屬絕招喔！」'
        }
      ],
      stages: buildTenStagesForChapter({
        chId: 'ch1', chNum: 1,
        stageNames: ['聖塔外門', '灰燼石階', '赤焰迴廊', '暮光哨塔', '迷霧菁英戰', '殘月古道', '幽影墓園', '雙翼守望', '血月前庭'],
        poolOrder: ['cerberus', 'anubis', 'hellhound', 'slime_king', 'lich', 'beholder'],
        baseHp: 58000, baseAtk: 6200, baseDef: 350, baseClearExp: 280,
        midShield: { type: 'combo', minCombo: 4, label: '4+ Combo 盾', desc: '本回合須達 4 Combo 以上才能破盾！' },
        bossSpec: {
          cardId: 'card_boss_dracula',
          name: '骸骨死靈大帝・德古拉', shortName: '死靈大帝',
          race: '不死鬼怪（魔王）', element: 'dark', portrait: ART.boss_ch1_dracula,
          hp: 480000, atk: 16500, def: 1200,
          shield: { type: 'combo', minCombo: 5, label: '血月 5+ Combo 盾', desc: '須達 5 Combo 以上突破血月結界（光屬性造成 1.5x 剋制）！' },
          preemptive: { name: '血月迷霧', effects: [{ kind: 'obscure', count: 4 }, { kind: 'lock', count: 2 }] },
          bossSkills: [
            { name: '血月風化蝕', effects: [{ kind: 'weather', count: 2 }, { kind: 'burn', count: 2 }], desc: '召喚 2 顆❄霜凍風化珠(2回)與 2 顆🔥灼熱燃燒珠(滑過-10%HP)！' },
            { name: '永夜迷霧潮', effects: [{ kind: 'obscure', count: 5 }], desc: '將 5 顆符石籠罩於🌑問號迷霧之中！' }
          ],
          phase2: {
            hp: 560000, atk: 20500,
            banner: '血月狂暴覺醒・真紅不死形態!!',
            shield: { type: 'puzzle', puzzle: NS.PUZZLE_PATTERNS.square2x2, label: '🧩 血月拼圖盾（2×2 聖方）', desc: '第二血條展開 2×2 拼圖結界！填滿發光框或施放熾炎龍印破盾！' },
            skill: { name: '血月終末封鎖', effects: [{ kind: 'burn', count: 3 }, { kind: 'lock', count: 2 }] }
          },
          titleBanner: '骸骨死靈大帝・德古拉 降臨！',
          subtitleBanner: '暗屬性／不死鬼怪魔王（雙血條覺醒）！光屬性造成 1.5x 剋制！',
          desc: '展露深紅蝠翼的中古不死大帝。擊破第一血條後將進入血月狂暴二階段並展開 2×2 拼圖盾！'
        }
      })
    },

    {
      id: 'ch2',
      roman: 'II',
      title: '第二章《翠葉迷森》',
      shortTitle: '翠葉迷森',
      subtitle: '10 關・魔王：木屬性／古樹妖魔（深森蝕心樹皇・尤格德拉）',
      difficulty: '★★☆☆☆',
      themeClass: 'theme-ch2',
      accentColor: '#34d399',
      bossName: '深森蝕心樹皇・尤格德拉',
      bossRaceElement: '木屬性・古樹妖魔',
      bossPortrait: ART.boss_ch2_lilith,
      clearExp: 600,
      story: [
        {
          speaker: '月森花靈・艾莉絲（精靈）',
          portrait: ART.hero_elise,
          race: '精靈・翠葉祭司',
          text: '「第二層的十重迷森已被黑薔薇覆蓋……精靈女皇莉莉絲設下了『強化符石護盾』，記得善用強化珠突破！」'
        }
      ],
      stages: buildTenStagesForChapter({
        chId: 'ch2', chNum: 2,
        stageNames: ['翠葉林道', '露珠溪畔', '古樹根脈', '花霧迷徑', '聖樹試煉', '荊棘吊橋', '翡翠神壇', '月華林間', '花冠聖門'],
        poolOrder: ['mantis', 'siren', 'treant', 'emerald_dragon', 'slime_king', 'beholder'],
        baseHp: 145000, baseAtk: 10800, baseDef: 900, baseClearExp: 620,
        midShield: { type: 'enhanced', label: '強化符石盾', desc: '攻擊屬性須包含至少 1 顆強化符石 (+) 才能破防！' },
        bossSpec: {
          cardId: 'card_boss_lilith',
          name: '深森蝕心樹皇・尤格德拉', shortName: '蝕心樹皇',
          race: '古樹妖魔（魔王）', element: 'wood', portrait: ART.boss_ch2_lilith,
          hp: 1150000, atk: 24000, def: 2400,
          shield: { type: 'enhanced', label: '聖樹強化符石盾', desc: '須消除含「強化符石 (+)」的珠組才能破防！火屬性（紅蓮）造成 1.5x 剋制！' },
          preemptive: { name: '荊棘初封', effects: [{ kind: 'lock', count: 4 }] },
          bossSkills: [
            { name: '毒霧風化陣', effects: [{ kind: 'miasma', count: 3 }, { kind: 'weather', count: 2 }], desc: '散播 3 顆☠腐蝕瘴氣珠與 2 顆❄霜凍風化珠(2回合內首消)！' },
            { name: '黑薔薇束縛', effects: [{ kind: 'lock', count: 3 }, { kind: 'time_penalty', amount: 2 }], desc: '封印 3 顆⛓鎖定珠，且下回合轉珠時間 -2 秒！' }
          ],
          phase2: {
            hp: 1350000, atk: 29500,
            banner: '世界樹心核暴走・蝕心二階段!!',
            shield: { type: 'elements', elements: ['water', 'fire', 'wood'], label: '三屬盾（水・火・木）', desc: '須同時消除水・火・木三色符石才能擊穿世界樹心核！' },
            skill: { name: '蝕心毒藤陣', effects: [{ kind: 'lock', count: 4 }] }
          },
          titleBanner: '深森蝕心樹皇・尤格德拉 降臨！',
          subtitleBanner: '木屬性／古樹妖魔（雙血條覺醒）！火屬性造成 1.5x 剋制！',
          desc: '腐化的千年世界樹皇，第一血條為強化符石盾，第二血條展開水火木三屬結界！'
        }
      })
    },

    {
      id: 'ch3',
      roman: 'III',
      title: '第三章《赤焰古堡》',
      shortTitle: '赤焰古堡',
      subtitle: '10 關・魔王：火屬性／古龍（煉獄炎龍王・巴哈姆特）',
      difficulty: '★★★☆☆',
      themeClass: 'theme-ch3',
      accentColor: '#fb7185',
      bossName: '煉獄炎龍王・巴哈姆特',
      bossRaceElement: '火屬性・古龍',
      bossPortrait: ART.boss_ch3_bahamut,
      clearExp: 1050,
      story: [
        {
          speaker: '紫晶龍姬・法夫納（古龍）',
          portrait: ART.hero_fafnir,
          race: '古龍・星界龍姬',
          text: '「這股灼熱的龍威……赤焰古堡第 10 關沉睡著火屬性古龍霸主『巴哈姆特』！芙蕾雅的水屬性絕招將是致勝關鍵！」'
        }
      ],
      stages: buildTenStagesForChapter({
        chId: 'ch3', chNum: 3,
        stageNames: ['熔岩城橋', '赤紅箭樓', '焦炎地窖', '火晶鍛爐', '炎魔試煉', '龍鱗長廊', '熾熱大廳', '赤翼龍衛', '熔核祭壇'],
        poolOrder: ['phoenix', 'cerberus', 'flame_dragon', 'hellhound', 'dragon_void', 'anubis'],
        baseHp: 310000, baseAtk: 16200, baseDef: 2200, baseClearExp: 1150,
        midShield: { type: 'combo', minCombo: 5, label: '5+ Combo 盾', desc: '須達 5 Combo 以上才能造成傷害！' },
        bossSpec: {
          cardId: 'card_boss_bahamut',
          name: '煉獄炎龍王・巴哈姆特', shortName: '巴哈姆特',
          race: '古龍（魔王）', element: 'fire', portrait: ART.boss_ch3_bahamut,
          hp: 2400000, atk: 33500, def: 4800,
          shield: { type: 'combo', minCombo: 5, label: '炎龍 5+ Combo 盾', desc: '須達 5 Combo 以上破盾；水屬性（芙蕾雅）可造成 1.5x 剋制！' },
          preemptive: { name: '龍息焦土', effects: [{ kind: 'burn', count: 3 }] },
          bossSkills: [
            { name: '煉獄炎雨', effects: [{ kind: 'burn', count: 3 }], desc: '降下火雨點燃 3 顆🔥燃燒符石！' },
            { name: '赤龍咆哮威壓', effects: [{ kind: 'weather', count: 2 }, { kind: 'time_penalty', amount: 2 }], desc: '召喚 2 顆🌪風化珠並壓縮下回合轉珠時間 -2 秒！' }
          ],
          phase2: {
            hp: 2850000, atk: 41000,
            banner: '煉獄炎龍王・紅蓮焚天覺醒!!',
            shield: { type: 'puzzle', puzzle: NS.PUZZLE_PATTERNS.l_rune, label: '🧩 炎龍拼圖盾（L型聖紋）', desc: '第二血條展開 L型拼圖盾！以同色符石填滿發光框格破防！' },
            skill: { name: '紅蓮烈焰焦土', effects: [{ kind: 'burn', count: 4 }] }
          },
          titleBanner: '煉獄炎龍王・巴哈姆特 咆哮降臨！',
          subtitleBanner: '火屬性／古龍魔王（雙血條覺醒）！水屬性造成 1.5x 剋制！',
          desc: '展翅遮蔽天日的赤焰龍王，二階段將展開紅蓮 L 型拼圖結界！'
        }
      })
    },

    {
      id: 'ch4',
      roman: 'IV',
      title: '第四章《蒼穹神殿》',
      shortTitle: '蒼穹神殿',
      subtitle: '10 關・魔王：光屬性／神獸（蒼穹聖翼獅鷲王・奧林匹亞）',
      difficulty: '★★★★☆',
      themeClass: 'theme-ch4',
      accentColor: '#38bdf8',
      bossName: '蒼穹聖翼獅鷲王・奧林匹亞',
      bossRaceElement: '光屬性・神獸',
      bossPortrait: ART.boss_ch4_lucifer,
      clearExp: 1750,
      story: [
        {
          speaker: '蒼穹女武神・芙蕾雅（神族）',
          portrait: ART.hero_thor,
          race: '神族・雷霆女武神',
          text: '「踏上雲端十階神殿，最頂端正是由黑白六翼熾天使『路西法』看守的審判聖座。運用暗屬剋制與高連擊突破吧！」'
        }
      ],
      stages: buildTenStagesForChapter({
        chId: 'ch4', chNum: 4,
        stageNames: ['雲海石階', '白銀柱廊', '天秤中庭', '晨星迴廊', '神使試煉', '雷鳴鐘樓', '光翼聖堂', '雙極神座', '審判之門'],
        poolOrder: ['clockwork', 'griffin', 'phoenix', 'rune_golem', 'dragon_frost', 'anubis'],
        baseHp: 620000, baseAtk: 22500, baseDef: 4500, baseClearExp: 2000,
        midShield: { type: 'enhanced', label: '聖光強化符石盾', desc: '須含強化符石 (+) 才能破防！' },
        bossSpec: {
          cardId: 'card_boss_lucifer',
          name: '蒼穹聖翼獅鷲王・奧林匹亞', shortName: '聖翼獅鷲王',
          race: '神獸（魔王）', element: 'light', portrait: ART.boss_ch4_lucifer,
          hp: 4600000, atk: 44000, def: 8500,
          shield: { type: 'combo', minCombo: 6, label: '聖域 6+ Combo 盾', desc: '須達 6 Combo 以上破盾；暗屬性（法夫納）造成 1.5x 剋制！' },
          preemptive: { name: '聖域雷罰', effects: [{ kind: 'shock', count: 3 }, { kind: 'lock', count: 2 }] },
          bossSkills: [
            { name: '審判高壓電網', effects: [{ kind: 'shock', count: 3 }], desc: '降下 3 顆⚡電擊符石（經過縮短轉珠時間！）' },
            { name: '晨星天罰風暴', effects: [{ kind: 'weather', count: 2 }, { kind: 'lock', count: 2 }], desc: '召喚 2 顆🌪風化珠與 2 顆⛓鎖定珠！' }
          ],
          phase2: {
            hp: 5400000, atk: 54000,
            banner: '聖翼獅鷲王・天界五屬審判!!',
            shield: { type: 'elements', elements: ['water', 'fire', 'wood', 'light', 'dark'], label: '五屬同消盾', desc: '須於同回合消除水・火・木・光・暗五屬符石破盾！' },
            skill: { name: '蒼穹雷鳴審判', effects: [{ kind: 'shock', count: 4 }] }
          },
          titleBanner: '蒼穹聖翼獅鷲王・奧林匹亞 降臨！',
          subtitleBanner: '光屬性／神獸魔王（雙血條覺醒）！二階段將啟動五屬審判盾！',
          desc: '守衛蒼穹神殿的黃金六翼神獸王，二階段開啟五屬同消審判結界！'
        }
      })
    },

    {
      id: 'ch5',
      roman: 'V',
      title: '第五章《深淵冰海聖殿》',
      shortTitle: '深淵冰海',
      subtitle: '10 關・魔王：水屬性／深淵海獸（深淵冰海海皇・利維坦）',
      difficulty: '★★★★★',
      themeClass: 'theme-ch5',
      accentColor: '#c084fc',
      bossName: '深淵冰海海皇・利維坦',
      bossRaceElement: '水屬性・深淵海獸',
      bossPortrait: ART.boss_ch5_alexander,
      clearExp: 2900,
      story: [
        {
          speaker: '聖光騎士・亞瑟（人族主角）',
          portrait: 'assets/hero_arthur_cg.jpg',
          race: '人族・星痕召喚師',
          text: '「星穹聖塔最高層竟是一片凍結星海……等待在第十關王座的，正是百年前封印星核的古代人族帝王『亞歷山大』！」'
        },
        {
          speaker: '時空聖女・克羅諾亞（神族戰友）',
          portrait: ART.hero_chronos,
          race: '神族・星穹守望者',
          text: '「這是跨越人族、精靈、鬼怪、神族與古龍的最終試煉——盡情釋放所有夥伴的絕招與星穹共鳴吧！」'
        }
      ],
      stages: buildTenStagesForChapter({
        chId: 'ch5', chNum: 5,
        stageNames: ['冰晶海階', '星潮迴廊', '永凍碑林', '極光聖殿', '霜龍試煉', '深海王廳', '鏡面冰湖', '帝國禁衛', '星核王門'],
        poolOrder: ['siren', 'kraken', 'clockwork', 'dragon_frost', 'dragon_void', 'mantis'],
        baseHp: 1150000, baseAtk: 31000, baseDef: 9000, baseClearExp: 3400,
        midShield: { type: 'combo', minCombo: 6, label: '6+ Combo 盾', desc: '須達 6 Combo 以上才能造成傷害！' },
        bossSpec: {
          cardId: 'card_boss_leviathan',
          name: '深淵冰海海皇・利維坦', shortName: '海皇利維坦',
          race: '深淵海獸（魔王）', element: 'water', portrait: ART.boss_ch5_alexander,
          hp: 8500000, atk: 58000, def: 15000,
          shield: { type: 'combo', minCombo: 6, label: '冰海 6+ Combo 盾', desc: '須達 6 Combo 以上突破冰海霸域！木屬性（艾莉絲）造成 1.5x 剋制！' },
          preemptive: { name: '永凍寒域', effects: [{ kind: 'freeze', count: 3 }] },
          bossSkills: [
            { name: '冰海絕對零度', effects: [{ kind: 'freeze', count: 3 }, { kind: 'shock', count: 2 }], desc: '冰凍 3 顆❄冰凍珠與 2 顆⚡電擊珠！' },
            { name: '帝王星海霸壓', effects: [{ kind: 'weather', count: 2 }, { kind: 'time_penalty', amount: 2 }], desc: '召喚 2 顆🌪風化珠並使下回合轉珠時間 -2 秒！' }
          ],
          phase2: {
            hp: 10500000, atk: 72000,
            banner: '深淵海皇・極凍十字終焉領域!!',
            shield: { type: 'puzzle', puzzle: NS.PUZZLE_PATTERNS.cross5, label: '🧩 海皇拼圖盾（十字聖印）', desc: '第二血條展開十字拼圖結界！可用同色填滿或施放熾炎龍印破盾！' },
            skill: { name: '深淵極冰星潮', effects: [{ kind: 'freeze', count: 3 }, { kind: 'time_penalty', amount: 2 }] }
          },
          titleBanner: '深淵冰海海皇・利維坦 降臨！',
          subtitleBanner: '水屬性／深淵海獸最終魔王（雙血條覺醒）！木屬性造成 1.5x 剋制！',
          desc: '盤踞星穹聖塔最高層凍結星海的遠古海皇，二階段展開極凍十字拼圖結界！'
        }
      })
    }
  ];

  // =========================================================================
  // SPECIAL EVENT DUNGEONS (素材遺跡 & 地獄級降臨)
  // =========================================================================
  NS.SPECIAL_STAGES = {
    special_soul_ruins: {
      id: 'special_soul_ruins',
      bgTheme: 'soul',
      title: '💎 特別副本・千年靈魂石素材遺跡',
      shortTitle: '靈魂石遺跡',
      isBossStage: false,
      isSpecial: true,
      clearExp: 2600,
      firstClearStones: 5,
      repeatClearStones: 2,
      waves: [
        {
          waveNum: 1,
          title: '素材遺跡（Wave 1/3）：星穹靈魂石群',
          subtitle: '擊敗千年靈魂石 100% 掉落海量經驗＋技能經驗素材卡！',
          enemies: [
            {
              id: 'soul_w1a', cardId: 'card_soul_slime_gold', isSoulstone: true,
              name: '千年星穹靈魂石', race: '強化素材', element: 'light',
              hp: 18000, atk: 1200, def: 50, cdMax: 3, cd: 3, portrait: ART.soul_slime_gold,
              desc: '蘊含龐大星辰之力的靈魂石，擊倒必掉 SSR 素材卡（+2,400 EXP / +320 技EXP）！'
            },
            {
              id: 'soul_w1b', cardId: 'card_soul_slime_gold', isSoulstone: true,
              name: '耀金靈魂石', race: '強化素材', element: 'water',
              hp: 18000, atk: 1200, def: 50, cdMax: 3, cd: 2, portrait: ART.soul_slime_gold,
              desc: '融合即可瞬間大幅提升角色等級與技能等級的珍貴靈魂石！'
            }
          ]
        },
        {
          waveNum: 2,
          title: '素材遺跡（Wave 2/3）：雙生星輝靈魂石',
          subtitle: '再收穫一對高階靈魂石，快速拉滿主力卡片等級！',
          enemies: [
            {
              id: 'soul_w2midA', cardId: 'card_soul_slime_gold', isSoulstone: true,
              name: '熾耀星魂石', race: '強化素材', element: 'fire',
              hp: 24000, atk: 1500, def: 60, cdMax: 3, cd: 2, portrait: ART.soul_slime_gold,
              desc: '閃耀灼熱星輝的強化素材，擊倒必掉靈魂石卡！'
            },
            {
              id: 'soul_w2midB', cardId: 'card_soul_slime_gold', isSoulstone: true,
              name: '幽紫星魂石', race: '強化素材', element: 'dark',
              hp: 24000, atk: 1500, def: 60, cdMax: 3, cd: 3, portrait: ART.soul_slime_gold,
              desc: '蘊含深邃星力的強化素材，擊倒必掉靈魂石卡！'
            }
          ]
        },
        {
          waveNum: 3,
          title: '素材遺跡（Wave 3/3）：靈魂石王座',
          subtitle: '全部擊倒可滿載 5 張千年靈魂石卡回背包強化！',
          enemies: [
            {
              id: 'soul_w2a', cardId: 'card_soul_slime_gold', isSoulstone: true,
              name: '萬年星穹王冠靈魂石', race: '強化素材', element: 'light',
              hp: 36000, atk: 1800, def: 80, cdMax: 2, cd: 2, portrait: ART.soul_slime_gold,
              desc: '極為罕見的王冠靈魂石，100% 掉落海量強化素材卡！'
            }
          ]
        }
      ]
    },

    special_hell_nidhogg: {
      id: 'special_hell_nidhogg',
      bgTheme: 'hell',
      title: '🔥 地獄級降臨・虛空黑龍王 尼德霍格（推薦 Lv.65+）',
      shortTitle: '地獄級・黑龍王',
      recommendedLv: 65,
      isBossStage: true,
      isSpecial: true,
      clearExp: 6500,
      firstClearStones: 15,
      repeatClearStones: 5,
      waves: [
        {
          waveNum: 1,
          title: '地獄級降臨（Wave 1/4・極限挑戰）：虛空前哨魔群',
          subtitle: '地獄級前哨！先蓄力準備好全隊技能與星穹龍刻！',
          enemies: [
            makeMob('hell_w1preA', 'hellhound', 780000, 19000, 3200, 2, { cd: 2, canEnrage: true }),
            makeMob('hell_w1preB', 'lich', 820000, 20000, 3600, 2, { cd: 2 })
          ]
        },
        {
          waveNum: 2,
          title: '地獄級降臨（Wave 2/4）：深淵雙魔龍',
          subtitle: '冰炎雙龍夾擊，善用減傷與易傷印記速戰速決！',
          enemies: [
            makeMob('hell_w2preA', 'dragon_frost', 980000, 22000, 4200, 2, { cd: 1, doubleStrike: true }),
            makeMob('hell_w2preB', 'emerald_dragon', 960000, 21500, 4000, 2, { cd: 2, canEnrage: true })
          ]
        },
        {
          waveNum: 3,
          title: '地獄級降臨（Wave 3/4）：虛空龍衛',
          subtitle: '地獄級親衛攻勢極為兇猛！配備三屬盾、狂怒與 2 連擊，請務必排 L型聖盾減傷！',
          enemies: [
            makeMob('hell_w1a', 'dragon_void', 1350000, 26000, 5200, 2, {
              name: '地獄親衛・虛空魔龍',
              cd: 1,
              canEnrage: true,
              escalatingFury: true,
              shield: { type: 'elements', elements: ['water', 'fire', 'wood'], label: '三屬盾（水・火・木）', desc: '本回合須同時消除水・火・木三色符石破盾！' }
            }),
            makeMob('hell_w1b', 'flame_dragon', 1100000, 24000, 4200, 2, { cd: 1, doubleStrike: true, canEnrage: true })
          ]
        },
        {
          waveNum: 4,
          title: '🔥 地獄級終戰（Wave 4/4）：虛空黑龍王・尼德霍格 降臨！',
          subtitle: '極限地獄級雙血條＋越攻越強！擊敗約 30% 機率掉落黑金限定卡【虛空黑龍王】（須通關獲得）＋ 15 顆魔法石！',
          isBossWave: true,
          enemies: [
            {
              id: 'hell_boss_nidhogg',
              cardId: 'card_hell_nidhogg',
              name: '虛空黑龍王・尼德霍格',
              race: '古龍（地獄級魔王）',
              element: 'dark',
              hp: 5200000,
              atk: 46000,
              def: 10000,
              cdMax: 2,
              cd: 1,
              isBoss: true,
              isHellBoss: true,
              canEnrage: true,
              escalatingFury: true,
              doubleStrike: true,
              portrait: ART.hell_nidhogg,
              shield: { type: 'puzzle', puzzle: NS.PUZZLE_PATTERNS.t_seal, label: '🧩 虛空拼圖盾（T型神印）', desc: '第一血條展開 T型拼圖盾！可用同色填滿或熾炎龍印破盾！' },
              preemptive: { name: '虛空裂縫初開', effects: [{ kind: 'weather', count: 2 }, { kind: 'obscure', count: 3 }] },
              bossSkills: [
                { name: '終焉黑炎風暴', effects: [{ kind: 'burn', count: 3 }, { kind: 'weather', count: 2 }], desc: '點燃 3 顆🔥燃燒珠並召喚 2 顆🌪風化珠！' },
                { name: '吞噬世界之爪', effects: [{ kind: 'lock', count: 3 }, { kind: 'time_penalty', amount: 2 }], desc: '鎖定 3 顆符石並使下回合轉珠 -2 秒！' }
              ],
              phase2: {
                hp: 6400000, atk: 60000,
                banner: '虛空黑龍王・終焉五屬審判!!',
                shield: { type: 'elements', elements: ['water', 'fire', 'wood', 'light', 'dark'], label: '終焉五屬同消盾', desc: '第二血條啟動五屬同消盾！一次消除五種屬性或開熾炎龍印貫穿！' },
                skill: { name: '虛空滅世咆哮', effects: [{ kind: 'weather', count: 2 }, { kind: 'burn', count: 2 }] }
              },
              desc: '地獄級降臨的終極黑金古龍！配備越攻越強、雙連擊、T型拼圖盾與二階段五屬同消盾！'
            }
          ]
        }
      ]
    }
  };
  // Export builders & pools for 10-Chapter / 100-Stage Expansion (js/expansion-100.js)
  NS.MOB_POOL = MOB_POOL;
  NS.makeMob = makeMob;
  NS.buildTenStagesForChapter = buildTenStagesForChapter;
})(window.AetherSpire);
