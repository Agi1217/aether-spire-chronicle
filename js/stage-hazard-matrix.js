/* =====================================================================
   Aether Spire - Centralized Stage Hazard & Terrain Matrix (v=20270101_282)
   - Covers ALL 100 Main Stages (Ch1-Ch10 x 1-10), ALL 100 CNY Waves (10x10),
     Special Stages (Soul Ruins, Hell Nidhogg, Daily Trials) & Endless Tower.
   - Strict design law: ALWAYS 0..2 distinct mechanic types per wave/stage.
   - Hellfire (instant death) is STRICTLY restricted to 4 endgame boss fights:
     Ch10-10 Boss, CNY-10 W10 Jade Emperor, Hell Nidhogg Boss, Tower 40F+ Boss,
     and pinned to safe top-right corner [0, 5] (max 1 tile).
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const OB_LABELS = {
    blood: '化血符石',
    obscure: '隱藏符石',
    shock: '電擊符石',
    weather: '風化符石',
    freeze: '凍結(3T)',
    bomb: '引爆符石',
    petrify: '石化(2重)',
    weaken: '弱化符石',
    vine: '枯藤(禁補)',
    bubble: '泡沫之護',
    burn: '燃燒珠',
    lock: '鎖定符石',
    miasma: '瘴氣珠'
  };

  function makePlan(tier, obstacles = [], terrains = null) {
    const obs = Array.isArray(obstacles) ? obstacles.filter((o) => o && o.kind && o.count > 0) : [];
    const ter = terrains ? { ...terrains } : {};
    const labels = [];

    // Hard safety cap: never exceed 2 distinct mechanic types total!
    let used = 0;
    const cappedObs = [];
    for (const o of obs) {
      if (used >= 2) break;
      cappedObs.push(o);
      labels.push(`${OB_LABELS[o.kind] || o.kind}×${o.count}`);
      used++;
    }
    const cappedTer = {};
    const terKeys = ['sticky', 'burnTile', 'hellfire', 'fog', 'orderPath', 'shiftZones'];
    for (const k of terKeys) {
      if (used >= 2) break;
      const val = ter[k];
      if (!val) continue;
      if (k === 'orderPath' && val.start && val.end) {
        cappedTer.orderPath = val;
        labels.push('起結有序(綠→紅)');
        used++;
      } else if (k === 'shiftZones' && Array.isArray(val) && val.length > 0) {
        cappedTer.shiftZones = val;
        const el = val[0].element;
        const elN = (NS.ELEMENTS && NS.ELEMENTS[el] && NS.ELEMENTS[el].name) || el;
        labels.push(`幻界(${elN})`);
        used++;
      } else if (Array.isArray(val) && val.length > 0) {
        // Strict hellfire safety: max 1 corner tile [0, 5]
        if (k === 'hellfire') {
          cappedTer.hellfire = [[0, 5]];
          labels.push('煉獄之火(即死・右上角)');
        } else {
          cappedTer[k] = val;
          const tName = k === 'sticky' ? '黏腐地形' : k === 'burnTile' ? '燃燒地形' : '迷霧';
          labels.push(`${tName}×${val.length}`);
        }
        used++;
      }
    }

    return {
      tier: used === 0 ? 0 : tier,
      obstacles: cappedObs,
      terrains: Object.keys(cappedTer).length > 0 ? cappedTer : null,
      labels,
      totalKinds: used
    };
  }

  function pickCells(coords) {
    return coords.map(([r, c]) => [r, c]);
  }

  const FOG_4 = pickCells([[1, 2], [1, 3], [2, 2], [2, 3]]);
  const FOG_6 = pickCells([[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [2, 3]]);
  const FOG_8 = pickCells([[1, 1], [1, 2], [1, 3], [1, 4], [2, 1], [2, 2], [2, 3], [2, 4]]);
  const ORDER_STD = { start: { r: 4, c: 0 }, end: { r: 0, c: 5 } };
  const ORDER_WITH_HELLFIRE = { start: { r: 4, c: 0 }, end: { r: 4, c: 5 } }; // Safe from top-right hellfire [0, 5]
  const SHIFT = (el, n = 2) => [{
    element: el,
    cells: n >= 3 ? [[2, 1], [2, 2], [2, 3]] : [[2, 2], [2, 3]]
  }];

  // =====================================================================
  // 1. MAIN STORY: 10 Chapters x 10 Stages = 100 Stages (Tier 0 -> Tier 3)
  // =====================================================================
  NS.getMainStageHazardPlan = function (chapterIdx, stageIdx, waveIdx = 0, totalWaves = 1) {
    const ch = Math.max(0, Math.min(9, Number(chapterIdx) || 0)) + 1; // 1..10
    const st = Math.max(0, Math.min(9, Number(stageIdx) || 0)) + 1;   // 1..10
    const isBossWave = waveIdx >= totalWaves - 1;

    // Gentle early wave breathing room on multi-wave normal stages (only apply full boss combo on final wave!)
    const bossOr = (bossPlan, normalPlan) => (isBossWave ? bossPlan : normalPlan);

    switch (ch) {
      case 1: // 第一章《灰燼邊境》
        if (st <= 7) return makePlan(0);
        if (st <= 9) return bossOr(makePlan(1, [{ kind: 'obscure', count: 2 }]), makePlan(0));
        return bossOr(makePlan(1, [{ kind: 'weaken', count: 2 }]), makePlan(0));

      case 2: // 第二章《翠葉迷森》
        if (st <= 3) return makePlan(0);
        if (st <= 6) return bossOr(makePlan(1, [{ kind: 'vine', count: 1 }]), makePlan(0));
        if (st === 7) return bossOr(makePlan(1, [{ kind: 'weather', count: 1 }]), makePlan(1, [{ kind: 'vine', count: 1 }]));
        if (st === 8) return bossOr(makePlan(1, [{ kind: 'vine', count: 2 }]), makePlan(1, [{ kind: 'vine', count: 1 }]));
        if (st === 9) return bossOr(makePlan(1, [{ kind: 'weather', count: 2 }]), makePlan(1, [{ kind: 'vine', count: 1 }]));
        return bossOr(makePlan(2, [{ kind: 'vine', count: 2 }, { kind: 'weather', count: 1 }]), makePlan(1, [{ kind: 'vine', count: 1 }]));

      case 3: // 第三章《赤焰古堡》
        if (st <= 3) return makePlan(1, [{ kind: 'weaken', count: 2 }]);
        if (st <= 6) return makePlan(1, [], { burnTile: [[2, 2]] });
        if (st === 7) return makePlan(1, [], { burnTile: [[1, 2], [3, 3]] });
        if (st === 8) return makePlan(1, [{ kind: 'bomb', count: 1 }]);
        if (st === 9) return makePlan(1, [], { burnTile: [[1, 1], [3, 4]] });
        return bossOr(makePlan(2, [{ kind: 'bomb', count: 1 }], { burnTile: [[1, 2], [3, 3]] }), makePlan(1, [], { burnTile: [[2, 2]] }));

      case 4: // 第四章《蒼穹神殿》
        if (st <= 3) return makePlan(1, [{ kind: 'obscure', count: 3 }]);
        if (st <= 6) return makePlan(1, [], { shiftZones: SHIFT('light', 2) });
        if (st === 7) return makePlan(1, [{ kind: 'bubble', count: 3 }]);
        if (st === 8) return makePlan(1, [], { shiftZones: SHIFT('light', 3) });
        if (st === 9) return bossOr(makePlan(2, [{ kind: 'obscure', count: 3 }], { shiftZones: SHIFT('light', 2) }), makePlan(1, [{ kind: 'obscure', count: 2 }]));
        return bossOr(makePlan(2, [{ kind: 'bubble', count: 3 }, { kind: 'weaken', count: 3 }]), makePlan(1, [{ kind: 'weaken', count: 2 }]));

      case 5: // 第五章《深淵冰海聖殿》
        if (st <= 3) return makePlan(1, [{ kind: 'freeze', count: 1 }]);
        if (st <= 6) return makePlan(1, [{ kind: 'freeze', count: 2 }]);
        if (st === 7) return makePlan(1, [], { fog: FOG_4 });
        if (st === 8) return bossOr(makePlan(2, [{ kind: 'freeze', count: 2 }], { shiftZones: SHIFT('water', 2) }), makePlan(1, [{ kind: 'freeze', count: 1 }]));
        if (st === 9) return bossOr(makePlan(2, [{ kind: 'bubble', count: 3 }], { fog: FOG_6 }), makePlan(1, [], { fog: FOG_4 }));
        return bossOr(makePlan(2, [{ kind: 'freeze', count: 2 }, { kind: 'bubble', count: 3 }]), makePlan(1, [{ kind: 'freeze', count: 2 }]));

      case 6: // 第六章《雷霆機械神都》
        if (st <= 3) return makePlan(1, [{ kind: 'shock', count: 1 }]);
        if (st <= 6) return makePlan(1, [{ kind: 'petrify', count: 1 }]);
        if (st === 7) return makePlan(1, [{ kind: 'shock', count: 1 }]);
        if (st === 8) return bossOr(makePlan(2, [{ kind: 'petrify', count: 2 }, { kind: 'shock', count: 1 }]), makePlan(1, [{ kind: 'petrify', count: 1 }]));
        if (st === 9) return bossOr(makePlan(2, [{ kind: 'shock', count: 1 }], { sticky: [[1, 1], [3, 4]] }), makePlan(1, [], { sticky: [[2, 2]] }));
        return bossOr(makePlan(2, [{ kind: 'shock', count: 1 }, { kind: 'petrify', count: 2 }]), makePlan(1, [{ kind: 'shock', count: 1 }]));

      case 7: // 第七章《永夜冥淵死國》
        if (st <= 3) return makePlan(1, [], { fog: FOG_6 });
        if (st <= 6) return makePlan(1, [{ kind: 'blood', count: 1 }]);
        if (st === 7) return bossOr(makePlan(2, [{ kind: 'obscure', count: 3 }], { fog: FOG_6 }), makePlan(1, [], { fog: FOG_4 }));
        if (st === 8) return bossOr(makePlan(2, [{ kind: 'vine', count: 2 }, { kind: 'blood', count: 1 }]), makePlan(1, [{ kind: 'vine', count: 1 }]));
        if (st === 9) return bossOr(makePlan(2, [], { sticky: [[1, 2], [3, 3]], fog: FOG_6 }), makePlan(1, [], { fog: FOG_6 }));
        return bossOr(makePlan(2, [{ kind: 'blood', count: 2 }, { kind: 'bubble', count: 3 }]), makePlan(1, [{ kind: 'blood', count: 1 }]));

      case 8: // 第八章《黃金烈日神域》
        if (st <= 3) return makePlan(1, [], { burnTile: [[1, 2], [3, 3]] });
        if (st <= 6) return makePlan(2, [{ kind: 'weaken', count: 3 }], { burnTile: [[1, 2], [3, 3]] });
        if (st === 7) return bossOr(makePlan(2, [{ kind: 'bomb', count: 2 }], { shiftZones: SHIFT('fire', 2) }), makePlan(1, [{ kind: 'bomb', count: 1 }]));
        if (st === 8) return bossOr(makePlan(2, [{ kind: 'petrify', count: 2 }], { burnTile: [[1, 1], [3, 4]] }), makePlan(1, [{ kind: 'petrify', count: 1 }]));
        if (st === 9) return bossOr(makePlan(2, [{ kind: 'vine', count: 2 }, { kind: 'bomb', count: 2 }]), makePlan(1, [{ kind: 'bomb', count: 1 }]));
        return bossOr(makePlan(2, [], { burnTile: [[1, 2], [3, 3]], orderPath: ORDER_STD }), makePlan(1, [], { burnTile: [[2, 2]] }));

      case 9: // 第九章《翠星幻夢仙境》
        if (st <= 3) return makePlan(1, [], { shiftZones: SHIFT('wood', 3) });
        if (st <= 6) return makePlan(2, [], { sticky: [[1, 1], [3, 4]], fog: FOG_6 });
        if (st === 7) return bossOr(makePlan(2, [{ kind: 'bubble', count: 3 }, { kind: 'freeze', count: 2 }]), makePlan(1, [{ kind: 'freeze', count: 2 }]));
        if (st === 8) return bossOr(makePlan(2, [], { orderPath: ORDER_STD, shiftZones: SHIFT('wood', 2) }), makePlan(1, [], { shiftZones: SHIFT('wood', 2) }));
        if (st === 9) return bossOr(makePlan(2, [{ kind: 'weather', count: 2 }, { kind: 'shock', count: 1 }]), makePlan(1, [{ kind: 'weather', count: 1 }]));
        return bossOr(makePlan(2, [], { orderPath: ORDER_STD, fog: FOG_8 }), makePlan(1, [], { fog: FOG_6 }));

      case 10: // 第十章《創世星穹聖塔之巔》
      default:
        if (st <= 3) return makePlan(1, [{ kind: 'weaken', count: 3 }]);
        if (st <= 6) return makePlan(2, [{ kind: 'petrify', count: 2 }, { kind: 'blood', count: 2 }]);
        if (st === 7) return bossOr(makePlan(2, [{ kind: 'shock', count: 1 }, { kind: 'bomb', count: 2 }]), makePlan(1, [{ kind: 'bomb', count: 1 }]));
        if (st === 8) return bossOr(makePlan(2, [], { sticky: [[1, 1], [2, 3], [3, 4]], orderPath: ORDER_STD }), makePlan(1, [], { sticky: [[1, 2], [3, 3]] }));
        if (st === 9) return bossOr(makePlan(2, [{ kind: 'blood', count: 2 }, { kind: 'bomb', count: 2 }]), makePlan(1, [{ kind: 'blood', count: 1 }]));
        // Ch10-10 Final Boss: ONLY main stage allowed Hellfire (1 safe corner cell [0, 5]); end vortex moved to [4, 5]!
        return bossOr(makePlan(3, [], { hellfire: [[0, 5]], orderPath: ORDER_WITH_HELLFIRE }), makePlan(2, [{ kind: 'blood', count: 2 }, { kind: 'weaken', count: 3 }]));
    }
  };

  // =====================================================================
  // 2. CNY EVENT: 10 Stages x 10 Waves = 100 Waves (Golden Ram W2 = 0!)
  // =====================================================================
  NS.getCnyStageHazardPlan = function (order, waveNum) {
    const o = Math.max(1, Math.min(10, Number(order) || 1));
    const w = Math.max(1, Math.min(10, Number(waveNum) || 1));
    // Golden Ram bonus wave (W2) stays pure 0 hazards so players can always catch it joyfully!
    if (w === 2) return makePlan(0);

    switch (o) {
      case 1: // 司命灶神殿（火）
        if (w <= 3) return w === 1 ? makePlan(0) : makePlan(1, [], { burnTile: [[2, 2]] });
        if (w <= 6) return makePlan(1, [], { burnTile: [[1, 2], [3, 3]] });
        if (w <= 8) return makePlan(1, [{ kind: 'bomb', count: 1 }]);
        if (w === 9) return makePlan(2, [{ kind: 'weaken', count: 2 }], { burnTile: [[1, 2], [3, 3]] });
        return makePlan(2, [{ kind: 'bomb', count: 1 }], { burnTile: [[1, 2], [3, 3]] });

      case 2: // 鎮宅雙門神（木/光）
        if (w <= 3) return w === 1 ? makePlan(0) : makePlan(1, [{ kind: 'obscure', count: 2 }]);
        if (w <= 6) return makePlan(1, [{ kind: 'petrify', count: 1 }]);
        if (w <= 8) return makePlan(1, [{ kind: 'obscure', count: 3 }]);
        if (w === 9) return makePlan(2, [{ kind: 'petrify', count: 1 }, { kind: 'obscure', count: 2 }]);
        return makePlan(2, [{ kind: 'petrify', count: 2 }], { sticky: [[1, 1], [3, 4]] });

      case 3: // 福德土地公（木）
        if (w <= 3) return makePlan(1, [{ kind: 'vine', count: 1 }]);
        if (w <= 6) return makePlan(1, [{ kind: 'weather', count: 1 }]);
        if (w <= 8) return makePlan(2, [{ kind: 'vine', count: 1 }, { kind: 'weather', count: 1 }]);
        if (w === 9) return makePlan(2, [{ kind: 'petrify', count: 2 }, { kind: 'vine', count: 1 }]);
        return makePlan(2, [{ kind: 'vine', count: 2 }], { shiftZones: SHIFT('wood', 2) });

      case 4: // 文昌帝君閣（光・黑金）
        if (w <= 3) return makePlan(1, [{ kind: 'obscure', count: 3 }]);
        if (w <= 6) return makePlan(1, [], { fog: FOG_4 });
        if (w <= 8) return makePlan(2, [{ kind: 'shock', count: 1 }], { fog: FOG_4 });
        if (w === 9) return makePlan(2, [{ kind: 'weaken', count: 3 }, { kind: 'obscure', count: 3 }]);
        return makePlan(2, [], { fog: FOG_6, orderPath: ORDER_STD });

      case 5: // 伏魔鍾馗壇（暗・黑金）
        if (w <= 3) return makePlan(1, [{ kind: 'weaken', count: 2 }]);
        if (w <= 6) return makePlan(1, [{ kind: 'blood', count: 1 }]);
        if (w <= 8) return makePlan(2, [{ kind: 'weaken', count: 2 }], { sticky: [[1, 2], [3, 3]] });
        if (w === 9) return makePlan(2, [{ kind: 'blood', count: 1 }, { kind: 'shock', count: 1 }]);
        return makePlan(2, [{ kind: 'blood', count: 2 }], { fog: FOG_6 });

      case 6: // 觀世音菩薩（水・黑金）
        if (w <= 3) return makePlan(1, [], { shiftZones: SHIFT('water', 2) });
        if (w <= 6) return makePlan(1, [{ kind: 'bubble', count: 3 }]);
        if (w <= 8) return makePlan(2, [{ kind: 'freeze', count: 1 }, { kind: 'bubble', count: 3 }]);
        if (w === 9) return makePlan(2, [{ kind: 'freeze', count: 2 }], { fog: FOG_4 });
        return makePlan(2, [{ kind: 'bubble', count: 3 }, { kind: 'freeze', count: 2 }]);

      case 7: // 天上聖母媽祖（水・黑金）
        if (w <= 3) return makePlan(1, [{ kind: 'weather', count: 1 }]);
        if (w <= 6) return makePlan(1, [{ kind: 'freeze', count: 2 }]);
        if (w <= 8) return makePlan(2, [{ kind: 'weather', count: 2 }], { shiftZones: SHIFT('water', 2) });
        if (w === 9) return makePlan(2, [{ kind: 'bubble', count: 3 }], { sticky: [[1, 1], [3, 4]] });
        return makePlan(2, [{ kind: 'freeze', count: 2 }], { orderPath: ORDER_STD });

      case 8: // 忠義關聖帝君（木・黑金）
        if (w <= 3) return makePlan(1, [{ kind: 'petrify', count: 1 }]);
        if (w <= 6) return makePlan(2, [{ kind: 'weaken', count: 3 }, { kind: 'petrify', count: 1 }]);
        if (w <= 8) return makePlan(2, [{ kind: 'shock', count: 1 }], { burnTile: [[1, 2], [3, 3]] });
        if (w === 9) return makePlan(2, [{ kind: 'petrify', count: 2 }, { kind: 'bomb', count: 2 }]);
        return makePlan(2, [{ kind: 'shock', count: 1 }, { kind: 'bomb', count: 2 }]);

      case 9: // 五路財神（光・黑金）
        if (w <= 3) return makePlan(1, [{ kind: 'bomb', count: 1 }]);
        if (w <= 6) return makePlan(2, [{ kind: 'blood', count: 1 }], { shiftZones: SHIFT('light', 2) });
        if (w <= 8) return makePlan(2, [{ kind: 'bomb', count: 2 }], { sticky: [[1, 1], [3, 4]] });
        if (w === 9) return makePlan(2, [{ kind: 'blood', count: 2 }], { orderPath: ORDER_STD });
        return makePlan(2, [{ kind: 'blood', count: 2 }], { orderPath: ORDER_STD });

      case 10: // 黑金玉皇大帝（光・黑金）
      default:
        if (w <= 3) return makePlan(1, [], { fog: FOG_6 });
        if (w <= 6) return makePlan(2, [{ kind: 'weaken', count: 3 }], { orderPath: ORDER_STD });
        if (w <= 8) return makePlan(2, [{ kind: 'shock', count: 1 }, { kind: 'petrify', count: 2 }]);
        if (w === 9) return makePlan(2, [{ kind: 'blood', count: 2 }, { kind: 'bomb', count: 2 }]);
        // CNY-10 W10 Final Emperor Boss: 1 corner Hellfire [0, 5] + non-overlapping Order Path [4,0 -> 4,5]!
        return makePlan(3, [], { hellfire: [[0, 5]], orderPath: ORDER_WITH_HELLFIRE });
    }
  };

  // =====================================================================
  // 3. SPECIAL STAGES (Soul Ruins = 0, Hell Nidhogg = 2, Daily Trials = 1)
  // =====================================================================
  NS.getSpecialHazardPlan = function (specialStageId, waveNum = 1, totalWaves = 1) {
    if (!specialStageId) return null;
    if (specialStageId.startsWith('train_')) return null; // Training Lab controls its own exact presets!
    if (specialStageId === 'special_soul_ruins') return makePlan(0);

    if (specialStageId === 'special_hell_nidhogg') {
      if (waveNum >= totalWaves) return makePlan(3, [{ kind: 'blood', count: 2 }], { hellfire: [[0, 5]] });
      if (waveNum === 2) return makePlan(2, [{ kind: 'blood', count: 2 }, { kind: 'shock', count: 1 }]);
      return makePlan(2, [{ kind: 'vine', count: 2 }], { fog: FOG_6 });
    }

    if (specialStageId.startsWith('special_cny_')) {
      const m = specialStageId.match(/(\d+)$/);
      const order = m ? Number(m[1]) : 1;
      return NS.getCnyStageHazardPlan(order, waveNum);
    }

    // Modular Series Expansion Pack custom 0..2 wave hazards (strictly capped by makePlan!)
    if (NS.SeriesEngine && typeof NS.SeriesEngine.getHazardPlan === 'function') {
      const sp = NS.SeriesEngine.getHazardPlan(specialStageId, waveNum);
      if (sp) return makePlan(sp.tier || 2, sp.obstacles || [], sp.terrains || null);
    }

    if (specialStageId.startsWith('special_trial_') || specialStageId.startsWith('daily_')) {
      if (specialStageId.includes('water')) return makePlan(1, [{ kind: 'freeze', count: 2 }]);
      if (specialStageId.includes('fire'))  return makePlan(1, [], { burnTile: [[2, 2], [2, 3]] });
      if (specialStageId.includes('wood'))  return makePlan(1, [{ kind: 'vine', count: 2 }]);
      if (specialStageId.includes('light')) return makePlan(1, [], { shiftZones: SHIFT('light', 2) });
      if (specialStageId.includes('dark'))  return makePlan(1, [], { fog: FOG_4 });
      return makePlan(1, [{ kind: 'weaken', count: 2 }]);
    }

    return null;
  };

  // =====================================================================
  // 4. ENDLESS TOWER (0F-5F pure -> 6-15F 1 -> 16-39F 1-2 -> 40F+ Boss Hellfire)
  // =====================================================================
  NS.getTowerFloorHazardPlan = function (floor) {
    const f = Math.max(1, Number(floor) || 1);
    if (f <= 5) return makePlan(0);
    if (f <= 15) {
      const pool = [
        () => makePlan(1, [{ kind: 'obscure', count: 2 }]),
        () => makePlan(1, [{ kind: 'vine', count: 2 }]),
        () => makePlan(1, [{ kind: 'weaken', count: 2 }]),
        () => makePlan(1, [{ kind: 'freeze', count: 2 }]),
        () => makePlan(1, [], { burnTile: [[2, 2]] })
      ];
      return pool[f % pool.length]();
    }
    if (f >= 40 && f % 10 === 0) {
      return makePlan(3, [{ kind: 'blood', count: 2 }], { hellfire: [[0, 5]] });
    }
    const midPool = [
      () => makePlan(2, [{ kind: 'bubble', count: 3 }, { kind: 'freeze', count: 2 }]),
      () => makePlan(2, [{ kind: 'shock', count: 1 }, { kind: 'petrify', count: 2 }]),
      () => makePlan(2, [{ kind: 'blood', count: 2 }, { kind: 'bomb', count: 1 }]),
      () => makePlan(2, [], { sticky: [[1, 1], [3, 4]], fog: FOG_6 }),
      () => makePlan(2, [], { orderPath: ORDER_STD, shiftZones: SHIFT(['water','fire','wood','light','dark'][f % 5], 2) })
    ];
    return midPool[f % midPool.length]();
  };
})(window.AetherSpire);
