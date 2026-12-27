/* =========================================================================
   Aether Spire - Milestone 2: 5 Rule-Bending Party Archetypes (五大種族／屬性流派)
   1) 純色天降流 (Mono-Element Cascade)
   2) 古龍壓血背水流 (Dragon Vengeance)
   3) 機械蓄能過載流 (Mecha Overdrive)
   4) 精靈溢補反擊流 (Fairy Overheal Aegis)
   5) 魔族獻祭極限流 (Demon Blood Pact)
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  function countRaceMatches(heroes, regex) {
    let n = 0;
    for (const h of heroes) {
      if (h && regex.test(String(h.race || ''))) n++;
    }
    return n;
  }

  NS.getDragonVengeanceMult = function (hp, maxHp) {
    if (!maxHp || maxHp <= 0) return 1.15;
    const ratio = Math.max(0, Math.min(1, hp / maxHp));
    // 100% HP -> 1.15x | 50% HP -> 2.05x | <= 25% HP -> 3.50x!
    if (ratio <= 0.25) return 3.5;
    const t = (1 - ratio) / 0.75; // 0..1
    return Number((1.15 + Math.pow(t, 1.35) * 2.35).toFixed(2));
  };

  NS.evaluatePartyArchetypes = function (heroes) {
    const list = Array.isArray(heroes) ? heroes.filter(Boolean) : [];
    const active = [];
    const flags = {
      monoElement: null,         // 'water' | 'fire' | 'wood' | 'light' | 'dark'
      dragonVengeance: false,
      mechaOverdrive: false,
      fairyOverheal: false,
      demonBloodPact: false
    };

    // 1. 純色天降流 (同屬性 >= 4 名)
    const elCounts = {};
    for (const h of list) {
      if (h.element) elCounts[h.element] = (elCounts[h.element] || 0) + 1;
    }
    for (const [el, cnt] of Object.entries(elCounts)) {
      if (cnt >= 4) {
        const elName = (NS.ELEMENTS && NS.ELEMENTS[el] && NS.ELEMENTS[el].name) || el;
        flags.monoElement = el;
        active.push({
          id: 'mono_cascade',
          name: `純色天降流（${elName}×${cnt}）`,
          short: `純${elName}天降`,
          accent: (NS.ELEMENTS && NS.ELEMENTS[el] && NS.ELEMENTS[el].color) || '#facc15',
          desc: `${elName}屬性攻擊 +25%；首消單組 ≥ 5 顆${elName}珠時，額外於盤面生成 2 顆${elName}強化符石（+）！`
        });
        break;
      }
    }

    // 2. 古龍壓血背水流 (龍族／古龍 >= 2 名)
    const dragonCnt = countRaceMatches(list, /龍|古龍/);
    if (dragonCnt >= 2) {
      flags.dragonVengeance = true;
      active.push({
        id: 'dragon_vengeance',
        name: `古龍壓血背水流（龍×${dragonCnt}）`,
        short: '古龍背水',
        accent: '#c084fc',
        desc: '血量越低全隊攻擊倍率越高（滿血 1.15× → 半血 2.05× → 殘血 25% 以下高達 3.5× 毀滅爆發）！'
      });
    }

    // 3. 機械蓄能過載流 (機械 >= 2 名)
    const mechaCnt = countRaceMatches(list, /機械/);
    if (mechaCnt >= 2) {
      flags.mechaOverdrive = true;
      active.push({
        id: 'mecha_overdrive',
        name: `機械蓄能過載流（機×${mechaCnt}）`,
        short: '機械過載',
        accent: '#38bdf8',
        desc: '每消除 1 Combo 累積 10% 過載核心；充能達 100% 自動發動「軌道離子齊射」，對全體造成無視防禦真實傷害！'
      });
    }

    // 4. 精靈溢補反擊流 (精靈／妖精 >= 2 名)
    const fairyCnt = countRaceMatches(list, /精靈|妖精/);
    if (fairyCnt >= 2) {
      flags.fairyOverheal = true;
      active.push({
        id: 'fairy_overheal',
        name: `精靈溢補反擊流（靈×${fairyCnt}）`,
        short: '精靈溢補',
        accent: '#34d399',
        desc: '治療超出生命上限的溢補量自動轉化為「聖靈護盾」（下回合減傷最高 35%），並降下全體「聖靈反擊光波」！'
      });
    }

    // 5. 魔族獻祭極限流 (魔族／惡魔 >= 2 名)
    const demonCnt = countRaceMatches(list, /魔|惡魔/);
    if (demonCnt >= 2) {
      flags.demonBloodPact = true;
      active.push({
        id: 'demon_bloodpact',
        name: `魔族獻祭極限流（魔×${demonCnt}）`,
        short: '魔族血誓',
        accent: '#fb7185',
        desc: '每回合出手自動獻祭 12% 生命（不致死），換取常駐無視敵人 60% 防禦，且 6+ Combo 額外 1.85× 血誓爆傷！'
      });
    }

    return { active, flags };
  };
})(window.AetherSpire);
