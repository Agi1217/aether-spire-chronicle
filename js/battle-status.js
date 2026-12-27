/* =========================================================================
   Aether Spire - Tower of Saviors Combat Buff & Enemy Debuff System
   - 11 Iconic Party Buffs (rendered vertically to the LEFT of the Party HP Bar)
   - 7 Iconic Enemy Damage-Amp / Control Debuffs (rendered at TOP-RIGHT of each Enemy Card)
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const STATUS_ICO_VER = '20261228_210';
  const sImg = (file, alt) =>
    `<img class="status-ai-ico-img" src="assets/status_icons/${file}?v=${STATUS_ICO_VER}" alt="${alt}" draggable="false" loading="lazy" decoding="async" />`;
  const ICONS = {
    atk_up:        sImg('buff_atk_up.webp', '界王增傷'),
    el_up:         sImg('buff_el_up.webp', '屬性界王'),
    dmg_red:       sImg('buff_dmg_red.webp', '聖盾減傷'),
    pierce_shield: sImg('buff_pierce_shield.webp', '破防破盾'),
    time_ext:      sImg('buff_time_ext.webp', '延時操控'),
    combo_add:     sImg('buff_combo_add.webp', '額外加康'),
    regen:         sImg('buff_regen.webp', '持續再生'),
    vamp:          sImg('buff_vamp.webp', '嗜血汲取'),
    double_strike: sImg('buff_double_strike.webp', '雙倍追打'),
    drop_up:       sImg('buff_drop_up.webp', '屬性天降'),
    carry_all:     sImg('buff_carry_all.webp', '符石兼具'),

    // Enemy Damage-Amp & Control Debuff AI Icons
    vuln:          sImg('debuff_vuln.webp', '易傷印記'),
    def_break:     sImg('debuff_def_break.webp', '破甲歸零'),
    shock:         sImg('debuff_shock.webp', '感電增傷'),
    burn:          sImg('debuff_burn.webp', '烈焰灼燒'),
    poison:        sImg('debuff_poison.webp', '深淵劇毒'),
    weaken:        sImg('debuff_weaken.webp', '虛弱降攻'),
    freeze_delay:  sImg('debuff_freeze_delay.webp', '冰封延遲')
  };

  NS.PARTY_STATUS_DEFS = {
    atk_up:        { name: '界王增傷', color: '#f59e0b', bg: 'rgba(180,83,9,0.55)',    icon: ICONS.atk_up,        desc: '全隊攻擊力大幅倍率提升' },
    el_up:         { name: '屬性界王', color: '#fde047', bg: 'rgba(161,98,7,0.55)',    icon: ICONS.el_up,         desc: '指定屬性成員傷害倍率爆發' },
    dmg_red:       { name: '聖盾減傷', color: '#38bdf8', bg: 'rgba(3,105,161,0.55)',   icon: ICONS.dmg_red,       desc: '大幅減免敵方造成的傷害' },
    pierce_shield: { name: '破防破盾', color: '#fbbf24', bg: 'rgba(146,64,14,0.62)',   icon: ICONS.pierce_shield, desc: '無視敵方防禦力與特殊護盾' },
    time_ext:      { name: '延時操控', color: '#60a5fa', bg: 'rgba(30,64,175,0.58)',   icon: ICONS.time_ext,      desc: '延長轉珠時間或自由排珠狀態' },
    combo_add:     { name: '額外加康', color: '#facc15', bg: 'rgba(133,77,14,0.6)',    icon: ICONS.combo_add,     desc: '轉珠結算時額外追加基礎 Combo' },
    regen:         { name: '持續再生', color: '#34d399', bg: 'rgba(6,95,70,0.6)',      icon: ICONS.regen,         desc: '每回合結束自動回復 20% 最大生命力' },
    vamp:          { name: '嗜血汲取', color: '#fb7185', bg: 'rgba(159,18,57,0.6)',    icon: ICONS.vamp,          desc: '攻擊造成傷害時自動回復 20% 生命力' },
    double_strike: { name: '雙倍追打', color: '#fb923c', bg: 'rgba(154,52,18,0.6)',    icon: ICONS.double_strike, desc: '全隊攻擊後追加 50% 無視防禦連攜追擊' },
    drop_up:       { name: '屬性天降', color: '#f97316', bg: 'rgba(154,52,18,0.55)',   icon: ICONS.drop_up,       desc: '指定屬性符石掉落機率大幅提升' },
    carry_all:     { name: '符石兼具', color: '#c084fc', bg: 'rgba(107,33,168,0.58)',  icon: ICONS.carry_all,     desc: '特定符石同時兼具其他屬性攻擊效果' }
  };

  NS.ENEMY_STATUS_DEFS = {
    vuln:         { name: '易傷印記', color: '#fb7185', bg: 'rgba(159,18,57,0.78)',   icon: ICONS.vuln,         short: '+50%', desc: '敵人受到我方所有傷害提升 +50%（×1.5）' },
    def_break:    { name: '破甲歸零', color: '#fb923c', bg: 'rgba(154,52,18,0.78)',   icon: ICONS.def_break,    short: '防0',  desc: '敵人防禦力降為 0，全傷害直擊要害' },
    shock:        { name: '感電增傷', color: '#38bdf8', bg: 'rgba(7,89,133,0.78)',    icon: ICONS.shock,        short: '+30%', desc: '敵人陷入感電狀態，受到我方傷害額外 +30%' },
    burn:         { name: '烈焰灼燒', color: '#f97316', bg: 'rgba(180,83,9,0.8)',     icon: ICONS.burn,         short: '灼傷', desc: '每回合結束承受烈焰持續傷害（無視防禦）' },
    poison:       { name: '深淵劇毒', color: '#c084fc', bg: 'rgba(107,33,168,0.82)',  icon: ICONS.poison,       short: '劇毒', desc: '每回合結束承受深淵劇毒持續傷害（無視防禦）' },
    weaken:       { name: '虛弱降攻', color: '#60a5fa', bg: 'rgba(30,58,138,0.78)',   icon: ICONS.weaken,       short: '-35%', desc: '敵人攻擊力下降 35%' },
    freeze_delay: { name: '冰封延遲', color: '#7dd3fc', bg: 'rgba(12,74,110,0.82)',   icon: ICONS.freeze_delay, short: '控場', desc: '敵人行動受到時空／寒冰控場延遲' }
  };

  // Map every active skill cast to authentic Tower of Saviors party buffs & enemy damage-amp debuffs!
  NS.getSkillStatusGrants = function (hero, skillId) {
    const el = (hero && hero.element) || 'light';
    const id = String(skillId || '');
    const party = [];
    const enemy = [];

    // 1. Burst / Shield-Break / God-King Skills -> Vuln (+50% dmg taken) & Def Break (DEF 0)
    if (
      id.includes('light') || id.includes('zeus') || id.includes('excalibur') ||
      id.includes('metatron') || id.includes('hyperion') || id.includes('uranus') ||
      id.includes('double_t') || id.includes('five_el')
    ) {
      party.push({ id: 'combo_add', value: 3, turns: 2 });
      enemy.push({ id: 'vuln', turns: 3 });
      enemy.push({ id: 'def_break', turns: 3 });
    } else if (
      id.includes('fire') || id.includes('asura') || id.includes('inferno') ||
      id.includes('surtur') || id.includes('suzaku') || id.includes('amaterasu') ||
      id.includes('ignis') || id.includes('brunhild') || id.includes('x_slash')
    ) {
      party.push({ id: 'double_strike', turns: 2 });
      enemy.push({ id: 'burn', turns: 3, atkRef: (hero && hero.atk) || 2500 });
      enemy.push({ id: 'vuln', turns: 3 });
    } else if (
      id.includes('water') || id.includes('thor') || id.includes('thunder') ||
      id.includes('poseidon') || id.includes('cocytus') || id.includes('undine') ||
      id.includes('seiryu') || id.includes('order_board')
    ) {
      party.push({ id: 'combo_add', value: 2, turns: 2 });
      enemy.push({ id: 'shock', turns: 3 });
      enemy.push({ id: 'def_break', turns: 2 });
    } else if (
      id.includes('dark') || id.includes('fafnir') || id.includes('hades') ||
      id.includes('lucifer') || id.includes('odin') || id.includes('nyarla') ||
      id.includes('nidhogg') || id.includes('dragon_roar') || id.includes('void')
    ) {
      party.push({ id: 'vamp', turns: 2 });
      party.push({ id: 'double_strike', turns: 2 });
      enemy.push({ id: 'poison', turns: 3, atkRef: (hero && hero.atk) || 2500 });
      enemy.push({ id: 'vuln', turns: 3 });
    } else if (
      id.includes('chronos') || id.includes('artemis') || id.includes('time')
    ) {
      party.push({ id: 'combo_add', value: 3, turns: 2 });
      enemy.push({ id: 'freeze_delay', turns: 2 });
      enemy.push({ id: 'vuln', turns: 2 });
    } else if (
      id.includes('elise') || id.includes('nature') || id.includes('wood') ||
      id.includes('gaia') || id.includes('oberon') || id.includes('byakko') ||
      id.includes('world_mech') || id.includes('armor_shield') || id.includes('twin_square')
    ) {
      party.push({ id: 'regen', turns: 3 });
      enemy.push({ id: 'weaken', turns: 3 });
      enemy.push({ id: 'def_break', turns: 2 });
    } else {
      // Fallback by element so EVERY hero/mob card skill grants rich ToS tactical statuses!
      if (el === 'fire') {
        party.push({ id: 'double_strike', turns: 2 });
        enemy.push({ id: 'burn', turns: 3, atkRef: (hero && hero.atk) || 2200 });
        enemy.push({ id: 'vuln', turns: 2 });
      } else if (el === 'water') {
        party.push({ id: 'combo_add', value: 2, turns: 2 });
        enemy.push({ id: 'shock', turns: 3 });
      } else if (el === 'wood') {
        party.push({ id: 'regen', turns: 3 });
        enemy.push({ id: 'weaken', turns: 3 });
      } else if (el === 'dark') {
        party.push({ id: 'vamp', turns: 2 });
        enemy.push({ id: 'poison', turns: 3, atkRef: (hero && hero.atk) || 2200 });
        enemy.push({ id: 'vuln', turns: 2 });
      } else {
        party.push({ id: 'combo_add', value: 2, turns: 2 });
        enemy.push({ id: 'vuln', turns: 3 });
        enemy.push({ id: 'def_break', turns: 2 });
      }
    }

    return { party, enemy };
  };

  // =====================================================================
  // Authentic Tower of Saviors Gemini AI Shield & Enemy Disruption Icons
  // (20 crisp 128x128 RGBA WebP assets in assets/shield_icons/ — 115 KB total)
  // =====================================================================
  const TOS_ICON_VER = '20261227_175';
  const TOS_ICON_BASE = 'assets/shield_icons';
  const TOS_DISRUPT_META = {
    burn:            { file: 'ico_burn_orb.webp',        name: '燃燒符石',     tip: '觸碰燃燒符石會損失生命值' },
    freeze:          { file: 'ico_freeze_orb.webp',      name: '冰凍符石',     tip: '冰封符石無法移動，須消除解凍' },
    lock:            { file: 'ico_lock_orb.webp',        name: '鎖定符石',     tip: '符石被鎖鏈封印，須消除解除' },
    weather:         { file: 'ico_weather_orb.webp',     name: '風化符石',     tip: '觸碰風化珠會受損並中斷轉珠' },
    shock:           { file: 'ico_shock_orb.webp',       name: '電擊符石',     tip: '帶電符石會干擾轉珠與造成麻痺傷害' },
    obscure:         { file: 'ico_hidden_orb.webp',      name: '隱藏符石',     tip: '符石變為問號隱藏，需辨識屬性' },
    time_penalty:    { file: 'ico_time_down.webp',       name: '減少轉珠時間', tip: '大幅縮短本回合手轉符石時間' },
    miasma:          { file: 'ico_poison_orb.webp',      name: '毒霧瘴氣',     tip: '毒沼符石殘留盤面並造成中毒扣血' },
    monochrome:      { file: 'ico_monochrome.webp',      name: '黑白符石',     tip: '符石轉為黑白灰階，需靠圖案分辨' },
    step_dmg:        { file: 'ico_step_dmg.webp',        name: '一步一傷',     tip: '每移動一格符石便會承受傷害' },
    skill_lock:      { file: 'shield_act_lock.webp',     name: '封鎖技能',     tip: '封鎖隊員主動技能，暫時無法施放', badge: 'ACT' },
    clear_all_light: { file: 'ico_clear_all_light.webp', name: '全消光符石',   tip: '須一次消除場上所有光屬性符石' },
    charge:          { file: 'ico_boss_charge.webp',     name: '蓄力必殺',     tip: '魔王正在蓄力大招，達成指定連擊可打斷' }
  };
  NS.TOS_DISRUPT_META = TOS_DISRUPT_META;

  NS.renderTosShieldIcon = function (shield, extraCls = '') {
    if (!shield) return '';
    const t = String(shield.type || '').toLowerCase();
    const cls = `tos-skill-ico-wrap ${extraCls}`.trim();
    if (t === 'combo') {
      const n = Number(shield.minCombo || 5);
      return `<span class="${cls} is-combo-badge"><img src="${TOS_ICON_BASE}/shield_combo.webp?v=${TOS_ICON_VER}" alt="連擊盾" draggable="false" /><b class="tos-combo-ov"><em>≥${n}</em><small>COM</small></b></span>`;
    }
    if (t === 'fixed_combo') {
      const n = Number(shield.exactCombo || shield.minCombo || 6);
      return `<span class="${cls} is-fixed-badge"><img src="${TOS_ICON_BASE}/shield_fixed_combo.webp?v=${TOS_ICON_VER}" alt="固定首批連擊" draggable="false" /><b class="tos-fixed-ov">${n}</b></span>`;
    }
    if (t === 'elements') {
      const els = Array.isArray(shield.elements) ? shield.elements : [];
      const fn = els.length >= 4 ? 'shield_five_attr.webp' : 'shield_three_attr.webp';
      const lbl = els.length >= 4 ? '五屬盾' : '三屬盾';
      return `<span class="${cls}"><img src="${TOS_ICON_BASE}/${fn}?v=${TOS_ICON_VER}" alt="${lbl}" draggable="false" /></span>`;
    }
    if (t === 'enhanced') {
      return `<span class="${cls}"><img src="${TOS_ICON_BASE}/shield_enhanced.webp?v=${TOS_ICON_VER}" alt="強化盾" draggable="false" /></span>`;
    }
    if (t === 'puzzle') {
      return `<span class="${cls}"><img src="${TOS_ICON_BASE}/shield_puzzle.webp?v=${TOS_ICON_VER}" alt="拼圖盾" draggable="false" /></span>`;
    }
    if (t === 'forbid_element') {
      const fe = String(shield.forbidEl || shield.element || 'fire').toLowerCase();
      return `<span class="${cls} is-forbid-badge"><img class="tos-forbid-gem" src="assets/elemental_gems/${fe}_enhanced.png?v=20261227_192" alt="${fe}" draggable="false" /><img class="tos-forbid-ring" src="${TOS_ICON_BASE}/shield_forbid.webp?v=${TOS_ICON_VER}" alt="禁消" draggable="false" /></span>`;
    }
    if (t === 'skill_lock') {
      return `<span class="${cls} is-act-badge"><img src="${TOS_ICON_BASE}/shield_act_lock.webp?v=${TOS_ICON_VER}" alt="封鎖技能" draggable="false" /><b class="tos-act-ov">ACT</b></span>`;
    }
    if (t === 'step_dmg') {
      return `<span class="${cls}"><img src="${TOS_ICON_BASE}/ico_step_dmg.webp?v=${TOS_ICON_VER}" alt="一步一傷" draggable="false" /></span>`;
    }
    if (t === 'monochrome') {
      return `<span class="${cls}"><img src="${TOS_ICON_BASE}/ico_monochrome.webp?v=${TOS_ICON_VER}" alt="黑白符石" draggable="false" /></span>`;
    }
    if (t === 'clear_all_light' || t === 'clear_all_el') {
      const reqEl = String(shield.element || 'light').toLowerCase();
      return `<span class="${cls} is-clear-all-badge el-${reqEl}"><img src="${TOS_ICON_BASE}/ico_clear_all_light.webp?v=${TOS_ICON_VER}" alt="全消屬性盾" draggable="false" /></span>`;
    }
    if (t === 'weather_shield') {
      return `<span class="${cls}"><img src="${TOS_ICON_BASE}/ico_weather_orb.webp?v=${TOS_ICON_VER}" alt="風化盾" draggable="false" /></span>`;
    }
    return `<span class="${cls}"><img src="${TOS_ICON_BASE}/shield_enhanced.webp?v=${TOS_ICON_VER}" alt="特殊護盾" draggable="false" /></span>`;
  };

  // Full-body Monster Shield VFX Overlays (Gemini AI WebP, assets/shield_vfx/ — 456 KB total)
  const TOS_VFX_VER = '20261227_176';
  const TOS_VFX_BASE = 'assets/shield_vfx';
  NS.renderTosShieldAura = function (shield, enemyEl = 'wood') {
    if (!shield) return '';
    const t = String(shield.type || '').toLowerCase();
    if (t === 'elements') {
      return `<div class="enemy-shield-vfx-layer is-five-attr" aria-hidden="true"><img src="${TOS_VFX_BASE}/vfx_five_attr_ring.webp?v=${TOS_VFX_VER}" alt="" draggable="false" /></div>`;
    }
    if (t === 'monochrome') {
      return `<div class="enemy-shield-vfx-layer is-monochrome" aria-hidden="true"><img src="${TOS_VFX_BASE}/vfx_monochrome_veil.webp?v=${TOS_VFX_VER}" alt="" draggable="false" /></div>`;
    }
    if (t === 'clear_all_el' || t === 'clear_all_light') {
      const rawEl = String(shield.element || enemyEl || 'wood').toLowerCase();
      const safeEl = ['fire', 'water', 'wood', 'light', 'dark'].includes(rawEl) ? rawEl : 'light';
      return `<div class="enemy-shield-vfx-layer is-elem-circle is-el-${safeEl}" aria-hidden="true"><img src="${TOS_VFX_BASE}/vfx_shield_${safeEl}.webp?v=${TOS_VFX_VER}" alt="" draggable="false" /></div>`;
    }
    return '';
  };

  NS.renderTosDisruptIcon = function (kind, extraCls = '') {
    const meta = TOS_DISRUPT_META[kind];
    if (!meta) return '';
    const cls = `tos-skill-ico-wrap ${meta.badge ? 'is-act-badge' : ''} ${extraCls}`.trim();
    const badgeHtml = meta.badge ? `<b class="tos-act-ov">${meta.badge}</b>` : '';
    return `<span class="${cls}"><img src="${TOS_ICON_BASE}/${meta.file}?v=${TOS_ICON_VER}" alt="${meta.name}" draggable="false" />${badgeHtml}</span>`;
  };

  NS.renderTosChargeIcon = function (extraCls = '') {
    return NS.renderTosDisruptIcon('charge', extraCls);
  };

  NS.getEnemyDisruptKinds = function (enemy) {
    if (!enemy) return [];
    const out = [];
    const push = (k) => { if (k && TOS_DISRUPT_META[k] && !out.includes(k)) out.push(k); };
    const scanSkill = (sk) => {
      if (!sk || !Array.isArray(sk.effects)) return;
      for (const ef of sk.effects) {
        if (ef && ef.kind) push(ef.kind);
      }
    };
    if (Array.isArray(enemy.bossSkills)) enemy.bossSkills.forEach(scanSkill);
    if (enemy.attackSkill) scanSkill(enemy.attackSkill);
    return out;
  };
})(window.AetherSpire);
