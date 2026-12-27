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
        [{ kind: 'burn', count: 2 }],
        [{ kind: 'weather', count: 1 }, { kind: 'shock', count: 1 }],
        [{ kind: 'freeze', count: 2 }, { kind: 'obscure', count: 2 }]
      ]
    }
  };

  NS.getChapterEnvRule = function (chapterId) {
    return NS.CHAPTER_ENV_RULES[chapterId] || NS.CHAPTER_ENV_RULES.ch1;
  };

  // Escalate Chapters 5-10 (chapterIndex 4..9) with thrilling, fair & beatable Lv.99 mastery curves!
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
