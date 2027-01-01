/* =========================================================================
   Aether Spire - Milestone 2: Enemy Intent Forecast, Charge Break &
   Chapter 1-10 Environmental Modifiers + High-Difficulty Ch5-10 Scaling
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  // 10 Distinct Chapter Environmental Battlefield Rules
  NS.CHAPTER_ENV_RULES = {
    ch1: {
      id: 'ch1',
      name: '灰燼試煉場',
      short: '火／暗攻擊 +10%',
      desc: '第一封印外圍：火與暗屬性攻擊微幅提升 +10%，適合熟悉轉珠與陣型連擊。',
      atkBonusEl: ['fire', 'dark'],
      atkBonusMult: 1.10,
      hazardEvery: 0
    },
    ch2: {
      id: 'ch2',
      name: '古森毒霧脈',
      short: '每3回合1風化・回復+15%',
      desc: '第二封印深林：心珠回復 +15%；每 3 回合古森會凝聚 1 顆風化珠阻礙路徑。',
      rcvMult: 1.15,
      hazardEvery: 3,
      hazards: [{ kind: 'weather', count: 1 }]
    },
    ch3: {
      id: 'ch3',
      name: '赤焰焦土熱浪',
      short: '每3回合1燃燒・火攻+15%',
      desc: '第三封印熔岩城：火屬性攻擊 +15%；每 3 回合生成 1 顆灼熱燃燒珠。',
      atkBonusEl: ['fire'],
      atkBonusMult: 1.15,
      hazardEvery: 3,
      hazards: [{ kind: 'burn', count: 1 }]
    },
    ch4: {
      id: 'ch4',
      name: '蒼穹連擊聖律',
      short: '6+ Combo 全隊增傷 +20%',
      desc: '第四封印雲端神殿：只要該回合達成 6 Combo 以上，全隊傷害額外 +20%！',
      comboThreshold: 6,
      comboBonusMult: 1.20,
      hazardEvery: 0
    },
    ch5: {
      id: 'ch5',
      name: '極北深海寒潮',
      short: '高難啟幕・每2回合冰凍1珠・水攻+20%',
      desc: '第五封印高難領域：水屬性攻擊 +20%；極地寒流每 2 回合凍結 1 顆邊緣符石！',
      atkBonusEl: ['water'],
      atkBonusMult: 1.20,
      hazardEvery: 2,
      hazards: [{ kind: 'freeze', count: 1 }]
    },
    ch6: {
      id: 'ch6',
      name: '超載電磁防線',
      short: '高難・每2回合電擊1珠・機械攻+25%',
      desc: '第六封印機械神都：機械族攻擊 +25%；電磁防線每 2 回合生成 1 顆電擊封鎖珠！',
      raceBonus: '機械',
      raceBonusMult: 1.25,
      hazardEvery: 2,
      hazards: [{ kind: 'shock', count: 1 }]
    },
    ch7: {
      id: 'ch7',
      name: '永夜冥淵瘴氣',
      short: '高難・每2回合迷霧2珠＋風化・暗攻+25%',
      desc: '第七封印冥界深淵：暗屬性攻擊 +25%；每 2 回合以迷霧遮蔽 2 顆珠並偶發風化珠！',
      atkBonusEl: ['dark'],
      atkBonusMult: 1.25,
      hazardEvery: 2,
      hazards: [{ kind: 'obscure', count: 2 }, { kind: 'weather', count: 1 }]
    },
    ch8: {
      id: 'ch8',
      name: '烈日焚天焦域',
      short: '極難・每2回合2燃燒珠・火光+30%',
      desc: '第八封印太陽神域：火與光攻擊 +30%；烈焰每 2 回合點燃 2 顆燃燒符石逼迫繞路！',
      atkBonusEl: ['fire', 'light'],
      atkBonusMult: 1.30,
      hazardEvery: 2,
      hazards: [{ kind: 'burn', count: 2 }]
    },
    ch9: {
      id: 'ch9',
      name: '幻夢星鎖迷界',
      short: '極難・每2回合風化＋電擊・回復+30%',
      desc: '第九封印夢境仙境：回復力 +30%；每 2 回合同時降下風化珠與電擊封鎖珠！',
      rcvMult: 1.30,
      hazardEvery: 2,
      hazards: [{ kind: 'weather', count: 1 }, { kind: 'shock', count: 1 }]
    },
    ch10: {
      id: 'ch10',
      name: '創世古神終極律令',
      short: '終局極難・每2回合輪替障礙・8C+爆發+35%',
      desc: '第十封印百關之巔：每 2 回合輪替施放燃燒／風化／電擊障礙；達成 8+ Combo 全隊增傷 +35%！',
      comboThreshold: 8,
      comboBonusMult: 1.35,
      hazardEvery: 2,
      rotatingHazards: [
        [{ kind: 'burn', count: 2 }, { kind: 'weaken', count: 2 }],
        [{ kind: 'weather', count: 1 }, { kind: 'shock', count: 1 }, { kind: 'blood', count: 1 }],
        [{ kind: 'freeze', count: 2 }, { kind: 'petrify', count: 2 }, { kind: 'bomb', count: 1 }]
      ]
    }
  };

  NS.getChapterEnvRule = function (chapterId) {
    return NS.CHAPTER_ENV_RULES[chapterId] || NS.CHAPTER_ENV_RULES.ch1;
  };

  // Escalate Chapters 5-10 (chapterIndex 4..9) with thrilling, fair & beatable Lv.99 mastery curves!
  // =====================================================================
  // 100-STAGE REBALANCE: Solo Giants (Stage 7) + Gatekeeper Mini-Bosses (Stage 9)
  // + Progressive Shield Curve (Stage 4/6/8/10) across ALL 10 Chapters!
  // =====================================================================
  const CHAPTER_SOLO_GIANTS = {
    0: { cardId: 'card_mob_cerberus',      shield: { type: 'puzzle', puzzleKey: 'square2x2', label: '2×2 拼圖盾', desc: '須以同色符石填滿 2×2 拼圖框格方可破防！' }, disrupt: 'burn' },
    1: { cardId: 'card_mob_venom_hydra',   shield: { type: 'enhanced', label: '毒瘴強化盾', desc: '須消除含「強化符石 (+)」的珠組方可破防！' }, disrupt: 'miasma' },
    2: { cardId: 'card_mob_magma_rex',     shield: { type: 'puzzle', puzzleKey: 'l_rune', label: 'L型拼圖盾', desc: '須以同色符石填滿 L 型拼圖框格方可破防！' }, disrupt: 'burn' },
    3: { cardId: 'card_mob_solar_dragon',  shield: { type: 'combo', minCombo: 6, label: '6+ Combo 盾', desc: '單回合須達 6 Combo 以上才能造成有效傷害！' }, disrupt: 'time_penalty' },
    4: { cardId: 'card_mob_ice_whale',     shield: { type: 'clear_all_el', element: 'water', label: '水屬性全消盾', desc: '須於首消時將盤面所有水屬性珠完全消除（0 顆殘留）！' }, disrupt: 'freeze' },
    5: { cardId: 'card_mob_vulcan_mech',   shield: { type: 'combo', minCombo: 6, label: '6+ Combo 盾', desc: '單回合須達 6 Combo 以上方可突破機甲防線！' }, disrupt: 'weather' },
    6: { cardId: 'card_mob_cthulhu_spawn', shield: { type: 'monochrome', minCombo: 4, label: '黑白棋盾', desc: '盤面全珠轉為黑白灰階，僅能靠形狀辨識（並達 4+ Combo）！' }, disrupt: 'obscure' },
    7: { cardId: 'card_mob_ignis_knight',  shield: { type: 'puzzle', puzzleKey: 't_seal', label: 'T型拼圖盾', desc: '須以同色符石填滿 T 型拼圖框格方可破防！' }, disrupt: 'burn' },
    8: { cardId: 'card_mob_glacier_hydra', shield: { type: 'enhanced', label: '冰霜強化盾', desc: '須消除含強化符石 (+) 的珠組方可破防！' }, disrupt: 'freeze' },
    9: { cardId: 'card_mob_eclipse_dragon',shield: { type: 'combo', minCombo: 7, label: '7+ Combo 盾', desc: '單回合須達 7 Combo 以上方可突破虛空龍鱗！' }, disrupt: 'shock' }
  };

  const CHAPTER_MINI_BOSSES = {
    0: { cardId: 'card_mob_dracolich',     shield: { type: 'combo', minCombo: 5, label: '5+ Combo 盾', desc: '守門小魔王：須達 5 Combo 以上突破骸骨龍威！' }, disrupt: 'lock' },
    1: { cardId: 'card_dragon_quetzal',    shield: { type: 'elements', elements: ['water','fire','wood'], label: '三屬盾（水火木）', desc: '守門小魔王：須同回合消除水・火・木三屬符石！' }, disrupt: 'weather' },
    2: { cardId: 'card_mob_phoenix',       shield: { type: 'clear_all_el', element: 'fire', label: '火屬性全消盾', desc: '守門小魔王：須於首消時消除盤面所有火屬性符石！' }, disrupt: 'burn' },
    3: { cardId: 'card_mech_aegis',        shield: { type: 'enhanced', label: '聖鋼強化盾', desc: '守門小魔王：須消除含強化符石 (+) 的珠組！' }, disrupt: 'shock' },
    4: { cardId: 'card_beast_fenrir',      shield: { type: 'clear_all_el', element: 'water', label: '水屬性全消盾', desc: '守門小魔王：須於首消時消除盤面所有水屬性符石！' }, disrupt: 'freeze' },
    5: { cardId: 'card_human_merlin',      shield: { type: 'elements', elements: ['water','fire','wood','light','dark'], label: '五屬同消盾', desc: '守門小魔王：須於同回合消除五種屬性符石！' }, disrupt: 'obscure' },
    6: { cardId: 'card_mob_reaper_charon', shield: { type: 'monochrome', minCombo: 5, label: '黑白棋盾', desc: '守門小魔王：盤面轉為黑白灰階，並須達 5+ Combo！' }, disrupt: 'lock' },
    7: { cardId: 'card_bg_ignis_dragon',   shield: { type: 'combo', minCombo: 7, label: '7+ Combo 盾', desc: '守門小魔王：單回合須達 7 Combo 以上突破龍皇結界！' }, disrupt: 'burn' },
    8: { cardId: 'card_fairy_titania',     shield: { type: 'elements', elements: ['water','fire','wood','light','dark'], label: '五屬結晶盾', desc: '守門小魔王：須於同回合消除五種屬性符石！' }, disrupt: 'weather' },
    9: { cardId: 'card_bg_odin',           shield: { type: 'combo', minCombo: 8, label: '8+ Combo 盾', desc: '終極守門小魔王：單回合須達 8 Combo 以上方可突破神槍！' }, disrupt: 'weather' }
  };

  function resolvePuzzleDef(sh) {
    if (!sh || sh.type !== 'puzzle') return sh;
    if (sh.puzzle) return { ...sh };
    const pKey = sh.puzzleKey || 'square2x2';
    const pDef = (NS.PUZZLE_PATTERNS && NS.PUZZLE_PATTERNS[pKey]) || (NS.PUZZLE_PATTERNS && NS.PUZZLE_PATTERNS.square2x2);
    return pDef ? { ...sh, puzzle: pDef } : { ...sh };
  }

  function makeDisruptSkill(kind, enemyName) {
    const meta = (NS.TOS_DISRUPT_META && NS.TOS_DISRUPT_META[kind]) || { name: '干擾術', tip: '施放符石干擾！' };
    return {
      name: `${meta.name}`,
      desc: `${enemyName} 施展 ${meta.name}：${meta.tip}`,
      effects: [{ kind, count: 3 }]
    };
  }

  NS.transformWaveForRebalance = function (rawEnemies, chapterIndex, stageIndex, waveIndex, totalWaves, isSpecial) {
    if (isSpecial || !Array.isArray(rawEnemies) || rawEnemies.length === 0) return rawEnemies;
    const cat = NS.CARD_CATALOG || {};
    const isFinalWave = (waveIndex === totalWaves - 1);

    // P2: Wave 2 Golden Soul Slime Intruder (100% on Daily Trial, 20% on story stages 2+!)
    if (!isFinalWave && waveIndex === 1 && totalWaves >= 2) {
      const isDaily = !!NS._activeDailyTrial;
      const shouldSpawnSlime = isDaily || (stageIndex >= 1 && Math.random() < 0.20);
      if (shouldSpawnSlime) {
        const outMid = rawEnemies.map((e) => ({ ...e }));
        const slimeCard = cat.card_soul_slime_gold || { name: '黃金魂石史萊姆', element: 'light', portrait: 'assets/soul_slime_gold_cg.jpg' };
        outMid.push({
          id: `bonus_slime_${chapterIndex}_${stageIndex}_${Date.now()}`,
          name: '💰 黃金魂石史萊姆',
          race: '強化素材',
          element: 'light',
          portrait: slimeCard.portrait || 'assets/soul_slime_gold_cg.jpg',
          hp: 15,
          maxHp: 15,
          atk: 650,
          def: 999999,
          cd: 2,
          cdMax: 2,
          isBonusSlime: true,
          fleeTurns: 2,
          desc: '稀有亂入寶藏怪！極高防禦（每段攻擊扣 1 血或直傷擊破），2 回合後逃跑，擊破必得昇華魂石＋龍刻熔石＋魔法石！'
        });
        return outMid;
      }
      return rawEnemies;
    }

    if (!isFinalWave) return rawEnemies;

    const baseLead = rawEnemies[0] || {};
    const baseHp = rawEnemies.reduce((acc, e) => acc + (e.hp || 15000), 0);
    const baseAtk = Math.max(...rawEnemies.map((e) => e.atk || 2200));
    const baseDef = Math.max(...rawEnemies.map((e) => e.def || 300));

    // STAGE 2 (idx 1): Forbid-Element Shield (首消禁色盾) for crisp tactical routing!
    if (stageIndex === 1) {
      const out2 = rawEnemies.map((e) => ({ ...e }));
      const forbidCycle = [
        { el: 'heart', zh: '心' },
        { el: 'water', zh: '水' },
        { el: 'wood',  zh: '木' },
        { el: 'fire',  zh: '火' },
        { el: 'dark',  zh: '暗' }
      ];
      const fc = forbidCycle[chapterIndex % forbidCycle.length];
      if (out2[0] && !out2[0].shield) {
        out2[0].shield = {
          type: 'forbid_element',
          element: fc.el,
          label: `禁消${fc.zh}珠盾`,
          desc: `首消時不可消除任何「${fc.zh}屬性符石」，否則本次傷害無效！`
        };
      }
      return out2;
    }

    // STAGE 3 (idx 2): Preemptive Board Convert (先制轉珠考驗臨場應變!)
    if (stageIndex === 2) {
      const out3 = rawEnemies.map((e) => ({ ...e }));
      const chEls = ['fire', 'wood', 'fire', 'light', 'water', 'light', 'dark', 'fire', 'wood', 'dark'];
      const toEl = chEls[chapterIndex % chEls.length];
      const elZh = { water: '水', fire: '火', wood: '木', light: '光', dark: '暗' };
      if (out3[0]) {
        out3[0].preemptiveConvert = {
          fromEl: 'heart',
          toEl,
          count: 4,
          msg: `⚡ 【先制轉珠】${out3[0].name} 將場上心珠轉化為${elZh[toEl] || ''}屬性符石！`
        };
      }
      return out3;
    }

    // STAGE 5 (idx 4): Soul-Link Twins (同生共死雙子，須同回合雙殺否則復活!)
    if (stageIndex === 4) {
      let out5 = rawEnemies.map((e) => ({ ...e }));
      if (out5.length === 1) {
        const clone = { ...out5[0], id: `${out5[0].id}_twin`, name: `${out5[0].name}・影` };
        out5.push(clone);
      }
      out5 = out5.slice(0, 2);
      out5.forEach((t, ti) => {
        t.soulLinkGroup = 'twins';
        t.hp = Math.round((t.hp || 18000) * 0.85);
        t.cd = ti === 0 ? 2 : 3;
        t.desc = '⛓ 同生共死雙子：若只擊殺其中一體，存活同伴將於敵方回合使其復活至 50% HP！請善用全體攻擊或控血同回合雙殺！';
      });
      return out5;
    }

    // STAGE 7 (idx 6): SOLO GIANT MONSTER (1.32x scale!)
    if (stageIndex === 6 && CHAPTER_SOLO_GIANTS[chapterIndex]) {
      const spec = CHAPTER_SOLO_GIANTS[chapterIndex];
      const card = cat[spec.cardId];
      if (card) {
        const gName = card.name || baseLead.name;
        return [{
          ...baseLead,
          id: `giant_ch${chapterIndex + 1}_${spec.cardId}`,
          name: gName,
          race: card.race || baseLead.race || '巨獸',
          element: card.element || baseLead.element || 'fire',
          portrait: card.portrait || baseLead.portrait,
          hp: Math.round(baseHp * 1.38),
          atk: Math.round(baseAtk * 1.24),
          def: Math.round(baseDef * 1.25),
          cd: 2,
          cdMax: 2,
          isSoloGiant: true,
          shield: resolvePuzzleDef(spec.shield),
          attackSkill: makeDisruptSkill(spec.disrupt, gName),
          desc: `大型巨獸強敵！獨自鎮守第 7 關，持有「${spec.shield.label}」。`
        }];
      }
    }

    // STAGE 9 (idx 8): HIGH-TIER GATEKEEPER MINI-BOSS (1.38x scale!)
    if (stageIndex === 8 && CHAPTER_MINI_BOSSES[chapterIndex]) {
      const spec = CHAPTER_MINI_BOSSES[chapterIndex];
      const card = cat[spec.cardId];
      if (card) {
        const mName = card.name || baseLead.name;
        return [{
          ...baseLead,
          id: `miniboss_ch${chapterIndex + 1}_${spec.cardId}`,
          name: mName,
          race: card.race || baseLead.race || '守護魔王',
          element: card.element || baseLead.element || 'dark',
          portrait: card.portrait || baseLead.portrait,
          hp: Math.round(baseHp * 1.65),
          atk: Math.round(baseAtk * 1.32),
          def: Math.round(baseDef * 1.4),
          cd: 2,
          cdMax: chapterIndex >= 5 ? 1 : 2,
          isMiniBoss: true,
          isBoss: true,
          shield: resolvePuzzleDef(spec.shield),
          attackSkill: makeDisruptSkill(spec.disrupt, mName),
          desc: `章節守門小魔王！鎮守大魔王殿門前，持有「${spec.shield.label}」。`
        }];
      }
    }

    // Clone & upgrade shields for Stages 4, 6, 8, and Stage 10 Boss Phase 2
    const out = rawEnemies.map((e) => ({ ...e }));
    const lead = out[0];
    if (stageIndex === 3 && !lead.shield) {
      // Stage 4: Enhanced or Combo teaching shield
      if (chapterIndex % 2 === 0) {
        const c = chapterIndex >= 4 ? 5 : 4;
        lead.shield = { type: 'combo', minCombo: c, label: `${c}+ Combo 盾`, desc: `須達 ${c} Combo 以上突破防線！` };
      } else {
        lead.shield = { type: 'enhanced', label: '強化符石盾', desc: '須消除含「強化符石 (+)」的珠組方可破防！' };
      }
    } else if (stageIndex === 7 && !lead.shield) {
      // Stage 8: 3-attr (Ch1-Ch4) or 5-attr crystal halo shield (Ch5-Ch10)
      if (chapterIndex < 4) {
        lead.shield = { type: 'elements', elements: ['water', 'fire', 'wood'], label: '三屬結晶盾', desc: '須同時消除水・火・木三種屬性符石！' };
      } else {
        lead.shield = { type: 'elements', elements: ['water', 'fire', 'wood', 'light', 'dark'], label: '五屬結晶光環盾', desc: '須於同回合消除五種屬性符石方可擊碎光環！' };
      }
    } else if (stageIndex === 9 && lead.isBoss && lead.phase2) {
      // Stage 10 Boss Phase 2 upgrades matching approved plan
      if (chapterIndex === 6) {
        lead.phase2 = { ...lead.phase2, shield: { type: 'monochrome', minCombo: 6, label: '黑白棋盾（6+C）', desc: '二階段啟動黑白棋盾並須達 6+ Combo！' } };
      } else if (chapterIndex === 7) {
        lead.phase2 = { ...lead.phase2, shield: { type: 'clear_all_el', element: 'fire', label: '火屬性全消盾', desc: '二階段啟動火屬性全消魔法陣盾！' } };
      } else if (chapterIndex === 9) {
        lead.phase2 = { ...lead.phase2, shield: { type: 'monochrome', minCombo: 7, label: '終焉黑白棋盾（7+C）', desc: '創世終戰：盤面全黑白且須達 7+ Combo！' } };
      }
    }
    return out;
  };

  NS.applyHighDiffScaling = function (enemy, chapterIndex, stageIndex, isSpecial) {
    if (!enemy || isSpecial || chapterIndex < 4) return enemy;

    // Ch5 gets a bigger bump to bridge Lower->Upper Realm; Ch6-Ch10 already have high base stats in expansion-100.js,
    // so we apply calibrated multipliers + fair non-charge ATK caps so Boss Charge Attacks (2.15x) are the true lethal threats!
    const hpMults  = { 4: 1.95, 5: 1.35, 6: 1.55, 7: 1.75, 8: 2.0, 9: 2.35 };
    const atkMults = { 4: 1.18, 5: 1.0,  6: 1.0,  7: 1.0,  8: 1.05, 9: 1.10 };
    const defMults = { 4: 1.25, 5: 1.15, 6: 1.25, 7: 1.35, 8: 1.45, 9: 1.60 };

    const hm = hpMults[chapterIndex] || 1;
    const am = atkMults[chapterIndex] || 1;
    const dm = defMults[chapterIndex] || 1;
    const isBoss = !!(enemy.isBoss || enemy.isHellBoss);
    const bossExtra = isBoss ? 1.25 : 1.0;

    enemy.hp = Math.round(enemy.hp * hm * bossExtra);
    enemy.maxHp = enemy.hp;
    const scaledAtk = Math.round(enemy.atk * am);
    // Keep normal mob hits dangerous (~40-65% of a Lv.99 team's HP) without unfair Turn-1 one-shots; Boss Charge (2.15x) stays lethal!
    const fairAtkCap = isBoss ? (68000 + chapterIndex * 4500) : (46000 + chapterIndex * 3200);
    enemy.atk = Math.min(scaledAtk, fairAtkCap);
    enemy.def = Math.round((enemy.def || 80) * dm);

    if (enemy.phase2 && enemy.phase2.hp) {
      enemy.phase2 = {
        ...enemy.phase2,
        hp: Math.round(enemy.phase2.hp * hm * 1.25),
        atk: Math.min(Math.round((enemy.phase2.atk || enemy.atk) * am), fairAtkCap + 12000)
      };
    }

    // Upgrade Bosses & Late-Stage Elites in Ch5-Ch10 with Breakable Charge Cycles!
    if (enemy.isBoss || enemy.isHellBoss) {
      enemy.canCharge = true;
      enemy.chargeEvery = chapterIndex >= 7 ? 2 : 3;
      enemy.breakCombo = chapterIndex >= 9 ? 8 : chapterIndex >= 7 ? 7 : 6;
      enemy.chargeCounter = 1;
      enemy.isCharging = false;

      // Reinforce Boss Shields in Upper Realm (Ch6-Ch10) so high combos & skills truly matter!
      if (chapterIndex >= 6 && enemy.shield && enemy.shield.type === 'combo') {
        const minC = chapterIndex >= 9 ? 8 : chapterIndex >= 7 ? 7 : 6;
        if ((enemy.shield.minCombo || 0) < minC) {
          enemy.shield = {
            ...enemy.shield,
            minCombo: minC,
            label: `${minC}+ Combo 盾`,
            desc: `神域高難護盾：單回合須達 ${minC} Combo 以上方可破防！`
          };
        }
      }
    } else if (chapterIndex >= 6 && stageIndex === 6 && !enemy.isBoss && !enemy.isHellBoss && !enemy.shield) {
      enemy.shield = {
        type: 'monochrome',
        minCombo: 4,
        label: '黑白棋盾',
        desc: '盤面所有符石強制轉為黑白灰階，只能依靠圖案形狀辨識屬性（並須達 4+ Combo）！'
      };
    } else if (chapterIndex >= 6 && stageIndex >= 5 && !enemy.shield) {
      // Give late-stage Upper Realm elites meaningful shields
      const eliteMinC = chapterIndex >= 8 ? 6 : 5;
      enemy.shield = {
        type: 'combo',
        minCombo: eliteMinC,
        label: `${eliteMinC}+ Combo 盾`,
        desc: `上界菁英結界：需達 ${eliteMinC} Combo 以上才能造成有效傷害！`
      };
    }

    // Add authentic ToS Single-Element Clear-All Shields to mid-chapter elites (Ch2~Ch6 stage 6)!
    if (!enemy.shield && !enemy.isBoss && !enemy.isHellBoss && stageIndex === 5) {
      const clearMap = {
        1: { el: 'wood',  name: '木' },
        2: { el: 'fire',  name: '火' },
        3: { el: 'light', name: '光' },
        4: { el: 'water', name: '水' },
        5: { el: 'dark',  name: '暗' }
      };
      if (clearMap[chapterIndex]) {
        const cm = clearMap[chapterIndex];
        enemy.shield = {
          type: 'clear_all_el',
          element: cm.el,
          label: `${cm.name}屬性全消盾`,
          desc: `須於首消時將盤面上所有「${cm.name}屬性符石」完全消除（0 顆殘留），方可擊破屬性魔法陣盾！`
        };
      }
    }

    return enemy;
  };

  function summarizeDisruptionSkill(sk) {
    if (!sk || !Array.isArray(sk.effects) || sk.effects.length === 0) return sk ? sk.name : '干擾';
    const tags = [];
    for (const ef of sk.effects) {
      if (ef.kind === 'burn') tags.push(`燃燒×${ef.count || 1}`);
      else if (ef.kind === 'freeze') tags.push(`冰凍×${ef.count || 1}`);
      else if (ef.kind === 'weather') tags.push(`風化×${ef.count || 1}`);
      else if (ef.kind === 'shock') tags.push(`電擊×${ef.count || 1}`);
      else if (ef.kind === 'lock') tags.push(`鎖珠×${ef.count || 1}`);
      else if (ef.kind === 'obscure') tags.push(`迷霧×${ef.count || 1}`);
      else if (ef.kind === 'time_penalty') tags.push(`減時-${ef.amount || 2}s`);
    }
    return tags.slice(0, 2).join('＋') || sk.name;
  }

  // Compute clear, actionable Enemy Intent forecast displayed above every living enemy!
  NS.computeEnemyIntent = function (enemy, lockedCount = 0, dmgRed = 0) {
    if (!enemy || !enemy.alive) return null;
    const lockBonus = 1 + (lockedCount || 0) * 0.08;
    const redMult = 1 - Math.min(0.65, dmgRed || 0);
    const strikes = enemy.doubleStrike ? 2 : 1;
    const strikeScale = enemy.doubleStrike ? 0.62 : 1.0;

    let nextSkill = null;
    if (enemy.bossSkills && enemy.bossSkills.length > 0) {
      const idx = enemy.skillCycle || 0;
      nextSkill = enemy.bossSkills[idx % enemy.bossSkills.length];
    } else if (enemy.attackSkill) {
      nextSkill = enemy.attackSkill;
    }

    // 1. Boss Lethal Charge Attack (Breakable via high Combo or burst!)
    if (enemy.isCharging && enemy.cd <= 1) {
      const chargeDmg = Math.max(1, Math.round(enemy.atk * 2.15 * lockBonus * redMult));
      const reqC = enemy.breakCombo || 7;
      return {
        kind: 'charge',
        urgent: true,
        short: `蓄力重破 ${chargeDmg.toLocaleString()}`,
        breakHint: `${reqC}C+ 可打斷`,
        expectedDmg: chargeDmg,
        tooltip: `警告：魔王正蓄力施放毀滅大招（預估 ${chargeDmg.toLocaleString()} 傷）！本回合達成 ${reqC}+ Combo 或重創 18% 血量即可打斷並使其暈眩 CD+1！`
      };
    }

    const perHitDmg = Math.max(1, Math.round(enemy.atk * lockBonus * strikeScale * redMult));
    const dmgStr = strikes > 1 ? `${perHitDmg.toLocaleString()}×${strikes}` : `${perHitDmg.toLocaleString()}`;

    // 2. Imminent Strike + Disruption (CD === 1)
    if (enemy.cd <= 1) {
      const skBrief = nextSkill ? summarizeDisruptionSkill(nextSkill) : '';
      return {
        kind: nextSkill ? 'strike_disrupt' : 'strike',
        urgent: true,
        short: skBrief ? `攻 ${dmgStr}・${skBrief}` : `猛攻 ${dmgStr}`,
        breakHint: '',
        expectedDmg: perHitDmg * strikes,
        tooltip: nextSkill
          ? `下回合行動：發動攻擊（預估 ${dmgStr} 傷害）並施放【${nextSkill.name}】(${nextSkill.desc})`
          : `下回合行動：發動攻擊，預估造成 ${dmgStr} 傷害！`
      };
    }

    // 3. Preparing (CD >= 2) — calm preview so player can plan 1-2 turns ahead!
    return {
      kind: 'prepare',
      urgent: false,
      short: `蓄勢 ${dmgStr}`,
      breakHint: '',
      expectedDmg: perHitDmg * strikes,
      tooltip: `距離下次攻擊尚有 ${enemy.cd} 回合（預估傷害 ${dmgStr}${nextSkill ? `，附帶【${nextSkill.name}】` : ''}）。`
    };
  };
})(window.AetherSpire);
