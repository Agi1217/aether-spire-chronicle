/* =========================================================================
   Aether Spire - Milestone 3: Endless Aether Spire (無盡星穹塔 15 層 Roguelike)
   - 24 Rule-Bending Ancient Relics (凡品 / 史詩 / 黑金神物)
   - 15 Escalating Floors with Floor 5 / 10 / 15 Mythic Boss Encounters
   - Draft 1 of 3 Relics after every cleared floor!
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  NS.TOWER_MAX_FLOORS = 30;

  NS.TOWER_RELICS = [
    // --- MYTHIC (黑金神物, 4) ---
    {
      id: 'relic_genesis_core', tier: 'mythic', tierLabel: '黑金神物', accent: '#fef08a',
      name: '創世星辰原核',
      desc: '全隊攻擊 ×2.0、每回合基礎 Combo +3，且每回合結束自動回復 30% 最大生命！',
      fx: { atkMult: 2.0, baseComboBonus: 3, endTurnHealPct: 0.30 }
    },
    {
      id: 'relic_gungnir', tier: 'mythic', tierLabel: '黑金神物', accent: '#fde047',
      name: '破盾神槍・岡格尼爾',
      desc: '全隊永久無視敵方防禦力與「強化符石護盾」，且全隊攻擊 ×1.65！',
      fx: { atkMult: 1.65, ignoreDefAndEnh: true }
    },
    {
      id: 'relic_phoenix_feather', tier: 'mythic', tierLabel: '黑金神物', accent: '#fb923c',
      name: '不死鳳凰之羽',
      desc: '本局遭受致命傷時自動鎖血並回復 65% HP（1 次免死），並賦予全隊攻擊 ×1.45！',
      fx: { atkMult: 1.45, phoenixRevive: true }
    },
    {
      id: 'relic_dark_omni', tier: 'mythic', tierLabel: '黑金神物', accent: '#c084fc',
      name: '暗影吞噬魔戒',
      desc: '消除「暗符石」同時兼具水／火／木／光 65% 攻擊效果，且暗屬攻擊 +45%！',
      fx: { darkAsAll: 0.65, elBonus: { dark: 1.45 } }
    },

    // --- EPIC (史詩遺物, 10) ---
    {
      id: 'relic_water_fire_chalice', tier: 'epic', tierLabel: '史詩遺物', accent: '#38bdf8',
      name: '水火交融聖杯',
      desc: '「水符石」與「火符石」互相兼具 100% 攻擊效果，水火屬性攻擊 +35%！',
      fx: { waterFireMutual: true, elBonus: { water: 1.35, fire: 1.35 } }
    },
    {
      id: 'relic_wood_light_sigil', tier: 'epic', tierLabel: '史詩遺物', accent: '#34d399',
      name: '森雷共鳴符印',
      desc: '「木符石」兼具 100% 光與水屬性攻擊效果，且回復力 +35%！',
      fx: { woodAsLightWater: true, rcvMult: 1.35 }
    },
    {
      id: 'relic_eternal_gear', tier: 'epic', tierLabel: '史詩遺物', accent: '#60a5fa',
      name: '永動星核齒輪',
      desc: '每當任一夥伴施放主動技，全體其他夥伴技能冷卻 CD 立刻 -1！',
      fx: { skillCdOnCast: 1 }
    },
    {
      id: 'relic_cross_verdict', tier: 'epic', tierLabel: '史詩遺物', accent: '#f59e0b',
      name: '十字裁決聖徽',
      desc: '觸發「十字」或「橫六」陣型時，當回合全隊額外再乘 2.1× 毀滅倍率！',
      fx: { crossRowMult: 2.1 }
    },
    {
      id: 'relic_starburst_tome', tier: 'epic', tierLabel: '史詩遺物', accent: '#a78bfa',
      name: '十連星爆聖書',
      desc: '單回合達成 7+ Combo 時，全隊傷害額外 ×1.95 並降下全體真實追擊！',
      fx: { combo7Mult: 1.95, combo7Followup: true }
    },
    {
      id: 'relic_berserker_brand', tier: 'epic', tierLabel: '史詩遺物', accent: '#fb7185',
      name: '狂戰士血印',
      desc: '高風險狂暴契約：敵人傷害 +25%，但全隊攻擊力直接 ×2.35！',
      fx: { atkMult: 2.35, enemyAtkMult: 1.25 }
    },
    {
      id: 'relic_blood_axe', tier: 'epic', tierLabel: '史詩遺物', accent: '#f43f5e',
      name: '嗜血星穹戰斧',
      desc: '每回合攻擊造成傷害後，自動汲取 22% 最大生命值維持戰線！',
      fx: { vampHealPct: 0.22, atkMult: 1.25 }
    },
    {
      id: 'relic_dragon_crown', tier: 'epic', tierLabel: '史詩遺物', accent: '#facc15',
      name: '諸神黃金冠冕',
      desc: '全隊生命力、攻擊力、回復力全面 ×1.55！',
      fx: { hpMult: 1.55, atkMult: 1.55, rcvMult: 1.55 }
    },
    {
      id: 'relic_instant_charge', tier: 'epic', tierLabel: '史詩遺物', accent: '#38bdf8',
      name: '極速充能矩陣',
      desc: '每踏入新樓層，全隊主動技冷卻 CD 直接歸 0（開局滿技爆發）！',
      fx: { startReadyCd: true }
    },
    {
      id: 'relic_holy_bell', tier: 'epic', tierLabel: '史詩遺物', accent: '#fef08a',
      name: '聖光淨化之鐘',
      desc: '每回合結束自動淨化盤面上全部燃燒／風化／電擊障礙珠，並補血 12%！',
      fx: { autoCleanse: true, endTurnHealPct: 0.12 }
    },

    // --- RARE (古代珍寶, 10) ---
    {
      id: 'relic_chrono_watch', tier: 'rare', tierLabel: '古代珍寶', accent: '#93c5fd',
      name: '時光砂漏懷錶',
      desc: '轉珠時間永久延長 +4.0 秒，從容規劃高連擊路徑！',
      fx: { moveTimeBonus: 4.0 }
    },
    {
      id: 'relic_dragoncraft_gem', tier: 'rare', tierLabel: '古代珍寶', accent: '#fde68a',
      name: '龍刻永輝水晶',
      desc: '每進入新樓層，星穹龍刻能量直接充能至 100%！',
      fx: { startFullSeal: true }
    },
    {
      id: 'relic_elf_aegis', tier: 'rare', tierLabel: '古代珍寶', accent: '#6ee7b7',
      name: '精靈護佑聖盾',
      desc: '全隊常駐獲得 25% 敵方傷害減免！',
      fx: { dmgRed: 0.25 }
    },
    {
      id: 'relic_thunder_boots', tier: 'rare', tierLabel: '古代珍寶', accent: '#7dd3fc',
      name: '雷霆先制之靴',
      desc: '每層開戰全體敵人行動倒數自動延遲 CD +1！',
      fx: { startEnemyDelay: 1 }
    },
    {
      id: 'relic_arcane_amp', tier: 'rare', tierLabel: '古代珍寶', accent: '#d8b4fe',
      name: '星穹魔導增幅',
      desc: '所有英雄主動技直接傷害威力 ×2.2，並附加全隊攻 +20%！',
      fx: { skillDmgMult: 2.2, atkMult: 1.20 }
    },
    {
      id: 'relic_twin_astrolabe', tier: 'rare', tierLabel: '古代珍寶', accent: '#fcd34d',
      name: '雙重連擊星盤',
      desc: '每次轉珠結算基礎 Combo 直接 +2（輕鬆突破高 Combo 護盾）！',
      fx: { baseComboBonus: 2 }
    },
    {
      id: 'relic_skyfall_array', tier: 'rare', tierLabel: '古代珍寶', accent: '#fef08a',
      name: '天降強化星陣',
      desc: '每回合結束自動將盤面 4 顆隨機符石升級為強化符石（+）！',
      fx: { autoEnhanceCount: 4 }
    },
    {
      id: 'relic_cluster_master', tier: 'rare', tierLabel: '古代珍寶', accent: '#fca5a5',
      name: '元素極致專精',
      desc: '單組消除 5 顆以上符石時，該屬性傷害額外 ×1.85！',
      fx: { size5Mult: 1.85 }
    },
    {
      id: 'relic_iron_bastion', tier: 'rare', tierLabel: '古代珍寶', accent: '#cbd5e1',
      name: '神鐵堡壘徽章',
      desc: '全隊最大生命力 +45%，且消除心珠時當回合再獲 25% 減傷！',
      fx: { hpMult: 1.45, heartShield: 0.25 }
    },
    {
      id: 'relic_dragon_soul', tier: 'rare', tierLabel: '古代珍寶', accent: '#c084fc',
      name: '古龍霸王之魂',
      desc: '每損失 10% 生命力，全隊攻擊額外 +25%（殘血絕地反殺）！',
      fx: { lowHpScale: 0.25, hpMult: 1.25 }
    }
  ];

  NS.getTowerRelicById = function (id) {
    return NS.TOWER_RELICS.find((r) => r.id === id) || null;
  };

  NS.rollTowerRelics = function (ownedIds = [], floorNum = 1, count = 3) {
    const owned = new Set(ownedIds || []);
    const pool = NS.TOWER_RELICS.filter((r) => !owned.has(r.id));
    if (pool.length <= count) return pool.slice();
    // Weighted draw: higher floors boost Epic & Mythic odds!
    const picked = [];
    const avail = pool.slice();
    for (let i = 0; i < count && avail.length > 0; i++) {
      const weights = avail.map((r) => {
        if (r.tier === 'mythic') return floorNum >= 8 ? 22 : floorNum >= 4 ? 14 : 7;
        if (r.tier === 'epic') return floorNum >= 5 ? 36 : 26;
        return 34;
      });
      const sum = weights.reduce((a, b) => a + b, 0);
      let roll = Math.random() * sum;
      let idx = 0;
      for (let k = 0; k < avail.length; k++) {
        roll -= weights[k];
        if (roll <= 0) { idx = k; break; }
      }
      picked.push(avail.splice(idx, 1)[0]);
    }
    return picked;
  };

  NS.computeTowerRelicAggregate = function (ownedIds = []) {
    const agg = {
      atkMult: 1.0,
      hpMult: 1.0,
      rcvMult: 1.0,
      moveTimeBonus: 0,
      baseComboBonus: 0,
      dmgRed: 0,
      enemyAtkMult: 1.0,
      skillDmgMult: 1.0,
      skillCdOnCast: 0,
      crossRowMult: 1.0,
      combo7Mult: 1.0,
      combo7Followup: false,
      size5Mult: 1.0,
      heartShield: 0,
      autoEnhanceCount: 0,
      autoCleanse: false,
      startFullSeal: false,
      startReadyCd: false,
      startEnemyDelay: 0,
      ignoreDefAndEnh: false,
      phoenixRevive: false,
      vampHealPct: 0,
      endTurnHealPct: 0,
      lowHpScale: 0,
      waterFireMutual: false,
      woodAsLightWater: false,
      darkAsAll: 0,
      elBonus: { water: 1, fire: 1, wood: 1, light: 1, dark: 1 }
    };
    for (const id of ownedIds || []) {
      const r = NS.getTowerRelicById(id);
      if (!r || !r.fx) continue;
      const fx = r.fx;
      if (fx.atkMult) agg.atkMult *= fx.atkMult;
      if (fx.hpMult) agg.hpMult *= fx.hpMult;
      if (fx.rcvMult) agg.rcvMult *= fx.rcvMult;
      if (fx.moveTimeBonus) agg.moveTimeBonus += fx.moveTimeBonus;
      if (fx.baseComboBonus) agg.baseComboBonus += fx.baseComboBonus;
      if (fx.dmgRed) agg.dmgRed = Math.min(0.60, agg.dmgRed + fx.dmgRed);
      if (fx.enemyAtkMult) agg.enemyAtkMult *= fx.enemyAtkMult;
      if (fx.skillDmgMult) agg.skillDmgMult *= fx.skillDmgMult;
      if (fx.skillCdOnCast) agg.skillCdOnCast += fx.skillCdOnCast;
      if (fx.crossRowMult) agg.crossRowMult *= fx.crossRowMult;
      if (fx.combo7Mult) agg.combo7Mult *= fx.combo7Mult;
      if (fx.combo7Followup) agg.combo7Followup = true;
      if (fx.size5Mult) agg.size5Mult *= fx.size5Mult;
      if (fx.heartShield) agg.heartShield = Math.max(agg.heartShield, fx.heartShield);
      if (fx.autoEnhanceCount) agg.autoEnhanceCount += fx.autoEnhanceCount;
      if (fx.autoCleanse) agg.autoCleanse = true;
      if (fx.startFullSeal) agg.startFullSeal = true;
      if (fx.startReadyCd) agg.startReadyCd = true;
      if (fx.startEnemyDelay) agg.startEnemyDelay += fx.startEnemyDelay;
      if (fx.ignoreDefAndEnh) agg.ignoreDefAndEnh = true;
      if (fx.phoenixRevive) agg.phoenixRevive = true;
      if (fx.vampHealPct) agg.vampHealPct += fx.vampHealPct;
      if (fx.endTurnHealPct) agg.endTurnHealPct += fx.endTurnHealPct;
      if (fx.lowHpScale) agg.lowHpScale += fx.lowHpScale;
      if (fx.waterFireMutual) agg.waterFireMutual = true;
      if (fx.woodAsLightWater) agg.woodAsLightWater = true;
      if (fx.darkAsAll) agg.darkAsAll = Math.max(agg.darkAsAll, fx.darkAsAll);
      if (fx.elBonus) {
        for (const [el, m] of Object.entries(fx.elBonus)) {
          if (agg.elBonus[el]) agg.elBonus[el] *= m;
        }
      }
    }
    return agg;
  };

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // Dynamically construct a tailored 1-to-2-wave Roguelike Floor Stage (Floors 1..15)
  NS.buildTowerFloorStage = function (floorNum) {
    const f = Math.max(1, Math.min(NS.TOWER_MAX_FLOORS, floorNum));
    const isBossFloor = f === 5 || f === 10 || f === 15;
    const isFinalBoss = f === 15;

    // Collect rich enemy pool from ALL_CARDS (all 120 HD Gemini CGs!)
    const allCards = (NS.ALL_CARDS || []).filter((c) => c && c.portrait);
    const mobCards = allCards.filter((c) => String(c.id || '').includes('mob_'));
    const bossCards = allCards.filter((c) => String(c.rarity || '').includes('黑金') || String(c.rarity || '').includes('魔王'));
    const safeMobs = mobCards.length >= 6 ? mobCards : allCards;
    const safeBosses = bossCards.length >= 3 ? bossCards : allCards;

    // Calibrated smooth 30-Floor Roguelike curve (F1-15 builds core synergies; F16-30 scales steadily for Relic-stacked god builds!)
    const baseHp = f <= 15
      ? Math.round(280000 * Math.pow(1.36, f - 1))
      : Math.round(280000 * Math.pow(1.36, 14) * Math.pow(1.16, f - 15));
    const baseAtk = Math.min(78000, Math.round(9500 + (f - 1) * 2600));
    const baseDef = Math.round(800 + (f - 1) * 1200);

    const makeEnemyFromCard = (card, idx, opts = {}) => {
      const hp = Math.round(baseHp * (opts.hpMult || 1));
      const atk = Math.round(baseAtk * (opts.atkMult || 1));
      const cdMax = opts.cdMax || (opts.isBoss ? 2 : (idx % 2 === 0 ? 2 : 3));
      const mobEntry = {
        id: `tower_f${f}_e${idx}_${Math.random().toString(36).slice(2, 6)}`,
        cardId: card.id,
        name: opts.nameOverride || card.name,
        race: card.race || '星穹守衛',
        element: card.element || 'dark',
        portrait: card.portrait,
        hp,
        maxHp: hp,
        atk,
        def: Math.round(baseDef * (opts.defMult || 1)),
        cd: opts.startCd || cdMax,
        cdMax,
        isBoss: !!opts.isBoss,
        isHellBoss: !!opts.isFinalBoss,
        doubleStrike: !!opts.doubleStrike,
        escalatingFury: !!opts.escalatingFury,
        canCharge: !!opts.isBoss,
        chargeEvery: f >= 10 ? 2 : 3,
        breakCombo: f >= 15 ? 8 : f >= 10 ? 7 : 6,
        shield: opts.shield || null,
        attackSkill: opts.attackSkill || null,
        bossSkills: opts.bossSkills || null,
        phase2: opts.phase2 || null,
        desc: `無盡星穹塔第 ${f} 層鎮守強敵，擊敗可挑選古代聖遺物！`
      };
      return mobEntry;
    };

    const hazardSkills = [
      { name: '星塔灼焰', effects: [{ kind: 'burn', count: 2 }], desc: '點燃 2 顆燃燒符石！' },
      { name: '極寒霜鎖', effects: [{ kind: 'freeze', count: 2 }], desc: '凍結 2 顆符石！' },
      { name: '超載電弧', effects: [{ kind: 'shock', count: 2 }], desc: '降下 2 顆電擊符石！' },
      { name: '虛空風蝕', effects: [{ kind: 'weather', count: 1 }, { kind: 'obscure', count: 2 }], desc: '生成 1 顆風化與 2 顆迷霧符石！' }
    ];

    const waves = [];
    if (!isBossFloor) {
      // Standard Floor: 1 crisp high-intensity tactical encounter (2 distinct guardians)
      const c1 = pickRandom(safeMobs);
      let c2 = pickRandom(safeMobs);
      if (c2.id === c1.id && safeMobs.length > 1) c2 = safeMobs[(safeMobs.indexOf(c1) + 1) % safeMobs.length];
      const shieldOpt = f >= 21
        ? (f % 3 === 0
            ? { type: 'monochrome', minCombo: 6, label: '黑白棋盾（6+C）', desc: '深層星塔試煉：黑白灰階盤面且達 6+ Combo！' }
            : f % 3 === 1
              ? { type: 'elements', elements: ['water', 'fire', 'wood', 'light', 'dark'], label: '五屬結晶盾', desc: '須於同回合消除五種屬性符石！' }
              : { type: 'combo', minCombo: 7, label: '7+ Combo 盾', desc: '單回合須達 7 Combo 以上才可造成傷害！' })
        : f >= 11
          ? { type: 'combo', minCombo: 6, label: '6+ Combo 盾', desc: '單回合須達 6 Combo 以上才可造成傷害！' }
          : f >= 6
            ? (f % 2 === 0
                ? { type: 'enhanced', label: '強化符石盾', desc: '須消除強化符石(+)方可破防！' }
                : { type: 'combo', minCombo: 5, label: '5+ Combo 盾', desc: '單回合須達 5 Combo 以上才可造成傷害！' })
            : null;
      waves.push({
        waveNum: 1,
        isBossWave: false,
        title: `無盡星穹塔・第 ${f} 層`,
        enemies: [
          makeEnemyFromCard(c1, 0, { hpMult: 1.0, cdMax: 2, shield: shieldOpt, attackSkill: f >= 3 ? pickRandom(hazardSkills) : null }),
          makeEnemyFromCard(c2, 1, { hpMult: 0.92, cdMax: 3, doubleStrike: f >= 8, attackSkill: f >= 6 ? pickRandom(hazardSkills) : null })
        ]
      });
    } else {
      // Boss Floor (5 / 10 / 15): 1 Epic Mythic Boss (Floor 10 & 15 have dramatic Phase-2 Awakening!)
      const bCard = isFinalBoss
        ? ((NS.CARD_CATALOG && (NS.CARD_CATALOG.blackgold_uranus || NS.CARD_CATALOG.boss_nidhogg)) || pickRandom(safeBosses))
        : pickRandom(safeBosses);
      const bossMinC = isFinalBoss ? 7 : f === 10 ? 6 : 5;
      const p2 = f >= 10 ? {
        hp: Math.round(baseHp * (isFinalBoss ? 3.2 : 2.4)),
        atk: Math.min(72000, Math.round(baseAtk * 1.35)),
        cdMax: 2,
        banner: isFinalBoss ? '創世星穹終焉覺醒!!' : '深淵星核狂暴二階段!!',
        shield: isFinalBoss
          ? { type: 'combo', minCombo: 8, label: '8+ Combo 終極盾', desc: '單回合達 8+ Combo 或開破盾技方可擊穿！' }
          : { type: 'enhanced', label: '狂暴強化盾', desc: '消除強化符石(+)或潛能解放英雄破防！' },
        skill: pickRandom(hazardSkills)
      } : null;

      waves.push({
        waveNum: 1,
        isBossWave: true,
        title: isFinalBoss ? '👑 無盡星穹塔・頂層終極決戰' : `👑 無盡星穹塔・第 ${f} 層魔王`,
        enemies: [
          makeEnemyFromCard(bCard, 0, {
            nameOverride: isFinalBoss ? `星穹主宰・${bCard.shortName || bCard.name}` : `塔層魔王・${bCard.shortName || bCard.name}`,
            hpMult: isFinalBoss ? 2.8 : 2.1,
            atkMult: 1.18,
            defMult: 1.35,
            cdMax: 2,
            isBoss: true,
            isFinalBoss,
            doubleStrike: f >= 10,
            escalatingFury: true,
            shield: { type: 'combo', minCombo: bossMinC, label: `${bossMinC}+ Combo 盾`, desc: `單回合達 ${bossMinC} Combo 以上才可破防！` },
            bossSkills: hazardSkills,
            phase2: p2
          })
        ]
      });
    }

    return {
      id: `tower_floor_${f}`,
      shortTitle: `無盡星穹塔・第 ${f} / ${NS.TOWER_MAX_FLOORS} 層`,
      isTowerFloor: true,
      towerFloor: f,
      isBossStage: isBossFloor,
      isSpecial: true,
      clearExp: Math.round(600 + f * 320),
      floorStones: isFinalBoss ? 30 : (f === 15 || f === 25) ? 12 : isBossFloor ? 6 : 2,
      bgKey: f >= 21 ? 9 : f >= 11 ? 7 : f >= 6 ? 6 : 'hell',
      bgmTrack: isBossFloor ? 'boss' : 'tower',
      waves
    };
  };
})(window.AetherSpire);
