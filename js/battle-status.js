/* =========================================================================
   Aether Spire - Tower of Saviors Combat Buff & Enemy Debuff System
   - 11 Iconic Party Buffs (rendered vertically to the LEFT of the Party HP Bar)
   - 7 Iconic Enemy Damage-Amp / Control Debuffs (rendered at TOP-RIGHT of each Enemy Card)
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const ICONS = {
    atk_up: `<svg viewBox="0 0 24 24" fill="none"><path d="M5 19L16 8M13 5l6 6M15 4l5 1-1 5M7 15l2 2" stroke="#fef08a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 19L9 9" stroke="#fb923c" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    el_up: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.5l2.4 6.1 6.1 2.4-6.1 2.4L12 19.5l-2.4-6.1L3.5 11l6.1-2.4L12 2.5z" fill="#fde047" stroke="#ffffff" stroke-width="1.2"/></svg>`,
    dmg_red: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3L5 6v6c0 4.6 3 8.1 7 9.5 4-1.4 7-4.9 7-9.5V6l-7-3z" fill="rgba(56,189,248,0.28)" stroke="#7dd3fc" stroke-width="2"/><path d="M12 7v8M8.5 11h7" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round"/></svg>`,
    pierce_shield: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3L6 6v5.5c0 3.7 2.4 6.8 6 8.2 3.6-1.4 6-4.5 6-8.2V6l-6-3z" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="3 2"/><path d="M4 20L20 4M15 4h5v5" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    time_ext: `<svg viewBox="0 0 24 24" fill="none"><path d="M7 3h10M7 21h10M8 3v4l4 4-4 4v6M16 3v4l-4 4 4 4v6" stroke="#93c5fd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="17" r="1.5" fill="#fef08a"/></svg>`,
    combo_add: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 13l5-9 2.5 5H17l-6 11 1.5-6H4z" fill="rgba(250,204,21,0.35)" stroke="#fde047" stroke-width="1.9" stroke-linejoin="round"/><path d="M18 5v4M16 7h4" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    regen: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z" fill="rgba(52,211,153,0.35)" stroke="#6ee7b7" stroke-width="1.9"/><path d="M12 8.5v5M9.5 11h5" stroke="#ecfdf5" stroke-width="2" stroke-linecap="round"/></svg>`,
    vamp: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.5C9 8 6.5 10.8 6.5 14a5.5 5.5 0 0011 0c0-3.2-2.5-6-5.5-10.5z" fill="rgba(244,63,94,0.45)" stroke="#fda4af" stroke-width="1.9"/><path d="M9.5 14.5a2.5 2.5 0 002.5 2.5" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    double_strike: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 17L15 6M9 20L20 9" stroke="#facc15" stroke-width="2.4" stroke-linecap="round"/><path d="M11 6h4v4M16 9h4v4" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    drop_up: `<svg viewBox="0 0 24 24" fill="none"><circle cx="8" cy="8" r="3" fill="#fb923c"/><circle cx="16" cy="7" r="2.5" fill="#fde047"/><circle cx="12" cy="14" r="3.4" fill="#f97316" stroke="#fff7ed" stroke-width="1.2"/><path d="M12 18v3m-2.5-1.5L12 21.5l2.5-2" stroke="#fde047" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    carry_all: `<svg viewBox="0 0 24 24" fill="none"><circle cx="9.5" cy="12" r="5.2" stroke="#c084fc" stroke-width="2"/><circle cx="14.5" cy="12" r="5.2" stroke="#fde047" stroke-width="2"/></svg>`,

    // Enemy Damage-Amp & Control Debuff Icons
    vuln: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="7.5" stroke="#fb7185" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="#f43f5e"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="#ffe4e6" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    def_break: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3L5.5 6v5.5c0 4 2.7 7.2 6.5 8.8 3.8-1.6 6.5-4.8 6.5-8.8V6L12 3z" fill="rgba(251,146,60,0.25)" stroke="#fdba74" stroke-width="1.9"/><path d="M13 6.5L10 12h3.5L11 17.5" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    shock: `<svg viewBox="0 0 24 24" fill="none"><path d="M13.5 2.5L5.5 13h5.5l-1 8.5 8.5-11h-5.5l.5-8z" fill="rgba(56,189,248,0.4)" stroke="#7dd3fc" stroke-width="1.9" stroke-linejoin="round"/></svg>`,
    burn: `<svg viewBox="0 0 24 24" fill="none"><path d="M12.5 3c.5 3.2-2.2 4.8-2.2 7.2 0 1.4 1 2.3 2.2 2.3 1.4 0 2.5-1.3 2.3-3.2 2.4 1.8 3.7 4.2 3.7 6.7a6.5 6.5 0 11-13 0c0-3.8 2.6-7.6 7-13z" fill="rgba(249,115,22,0.48)" stroke="#fdba74" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    poison: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="10.5" r="5.8" fill="rgba(168,85,247,0.42)" stroke="#e9d5ff" stroke-width="1.8"/><circle cx="10" cy="10" r="1.2" fill="#ffffff"/><circle cx="14" cy="10" r="1.2" fill="#ffffff"/><path d="M9.5 16.5v3M12 16.5v3.5M14.5 16.5v3" stroke="#d8b4fe" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    weaken: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 4v13M7 12.5L12 18l5-5.5" stroke="#93c5fd" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 20h12" stroke="#60a5fa" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    freeze_delay: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" stroke="#bae6fd" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="2.6" fill="#38bdf8"/></svg>`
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
