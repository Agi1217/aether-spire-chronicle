/* =====================================================================
   Aether Spire - Team Presets (5組預設隊伍) & Armed Dragon Crafts (6件武裝龍刻)
   (v=20261227_183)
   - Multi-team presets: 5 independent saved lineups (teamIds + teamCrafts + name)
     persisted in localStorage ('aether_team_presets_v1') and inside Save Slots.
   - 6 Equipable Armed Dragon Crafts (武裝龍刻): equipped per team slot (0..5),
     providing tangible combat stats (HP%, ATK%, RCV%, Move Time, CD-1, Def Pierce,
     Ignore Enhanced Shield, Combo Shield -2C, Team DmgRed, Extra Hero Rune Chase!).
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const PRESET_SAVE_KEY = 'aether_team_presets_v1';
  const CRAFT_SAVE_KEY = 'aether_team_crafts_v1';
  const PRESET_COUNT = 5;
  NS.TEAM_PRESET_COUNT = PRESET_COUNT;

  function craftSvg(kind) {
    switch (kind) {
      case 'sword':
        return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#fde047" d="M19.8 3.2l-5.6 1.2L5.5 13.1l-2.3-.5-1.1 1.1 3.3 3.3-2.5 2.5 1.4 1.4 2.5-2.5 3.3 3.3 1.1-1.1-.5-2.3 8.7-8.7 1.2-5.6-.8-.8zm-8.5 11.4l-1.9-1.9 6.2-6.2 1.9 1.9-6.2 6.2z"/></svg>';
      case 'clock':
        return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#67e8f9" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8zm1-13h-2v6l5 3 1-1.7-4-2.3z"/></svg>';
      case 'shield':
        return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#6ee7b7" d="M12 2L4 5v6.1c0 5 3.4 9.7 8 10.9 4.6-1.2 8-5.9 8-10.9V5l-8-3zm0 17.9c-3.4-1-6-4.7-6-8.8V6.4l6-2.2 6 2.2v4.7c0 4.1-2.6 7.8-6 8.8z"/><path fill="#a7f3d0" d="M11 8h2v3h3v2h-3v3h-2v-3H8v-2h3z"/></svg>';
      case 'fang':
        return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#fb923c" d="M12 2c2.5 3.6 6 6.2 6 11a6 6 0 1 1-12 0c0-2.6 1.2-5 2.7-6.8-.2 2 .8 3.6 2 4.1C11.4 7.7 12.2 5 12 2zm0 16a3 3 0 0 0 3-3c0-1.5-.8-2.9-1.9-4.1-.4 1.3-1.2 2.2-2.2 2.6-.5-1.1-.7-2.2-.6-3.2A5.3 5.3 0 0 0 9 15a3 3 0 0 0 3 3z"/></svg>';
      case 'chalice':
        return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#e879f9" d="M6 3h12v3a5.9 5.9 0 0 1-5 5.9V16h4v2H7v-2h4v-4.1A5.9 5.9 0 0 1 6 6V3zm2 2v1a4 4 0 0 0 8 0V5H8z"/><circle cx="12" cy="8" r="1.4" fill="#fef08a"/></svg>';
      case 'grimoire':
      default:
        return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#a78bfa" d="M5 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14v-2H5V5h1v12h13a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5zm7 3.2l1.2 2.5 2.8.4-2 2 .5 2.7-2.5-1.3-2.5 1.3.5-2.7-2-2 2.8-.4L12 6.2z"/></svg>';
    }
  }

  // 6 Distinct Armed Dragon Crafts (可裝備武裝龍刻)
  NS.ARMED_DRAGON_CRAFTS = [
    {
      id: 'craft_excalibur',
      name: '聖劍・星穹斷罪',
      short: '破防・強攻',
      accent: '#facc15',
      glyph: craftSvg('sword'),
      statsText: '生命+6%・攻擊+12%・無視25%防禦',
      hpPct: 0.06,
      atkPct: 0.12,
      rcvPct: 0,
      moveTimeBonus: 0,
      cdReduce: 0,
      dmgRed: 0,
      comboBonus: 0,
      defPierce: 0.25,
      ignoreEnh: false,
      comboShieldReduce: 0,
      combo7Bonus: 0,
      heroRuneBonus: 0
    },
    {
      id: 'craft_chronos',
      name: '時輪・永恆懷錶',
      short: '延時・減CD',
      accent: '#38bdf8',
      glyph: craftSvg('clock'),
      statsText: '轉珠+1.5秒・進場CD-1・攻擊+8%',
      hpPct: 0,
      atkPct: 0.08,
      rcvPct: 0,
      moveTimeBonus: 1.5,
      cdReduce: 1,
      dmgRed: 0,
      comboBonus: 0,
      defPierce: 0,
      ignoreEnh: false,
      comboShieldReduce: 0,
      combo7Bonus: 0,
      heroRuneBonus: 0
    },
    {
      id: 'craft_aegis',
      name: '神盾・蒼穹庇護',
      short: '減傷・增血',
      accent: '#34d399',
      glyph: craftSvg('shield'),
      statsText: '生命+12%・回復+10%・全隊減傷8%',
      hpPct: 0.12,
      atkPct: 0,
      rcvPct: 0.10,
      moveTimeBonus: 0,
      cdReduce: 0,
      dmgRed: 0.08,
      comboBonus: 0,
      defPierce: 0,
      ignoreEnh: false,
      comboShieldReduce: 0,
      combo7Bonus: 0,
      heroRuneBonus: 0
    },
    {
      id: 'craft_dragonfang',
      name: '龍牙・焚天之戟',
      short: '破強化・高爆發',
      accent: '#fb923c',
      glyph: craftSvg('fang'),
      statsText: '攻擊+15%・無視強化盾・7C以上再+12%',
      hpPct: 0,
      atkPct: 0.15,
      rcvPct: 0,
      moveTimeBonus: 0,
      cdReduce: 0,
      dmgRed: 0,
      comboBonus: 0,
      defPierce: 0,
      ignoreEnh: true,
      comboShieldReduce: 0,
      combo7Bonus: 0.12,
      heroRuneBonus: 0
    },
    {
      id: 'craft_echo',
      name: '星鈴・迴響聖杯',
      short: '+1C・追打強化',
      accent: '#e879f9',
      glyph: craftSvg('chalice'),
      statsText: '回復+18%・結算+1C・角色珠再+25%追打',
      hpPct: 0,
      atkPct: 0,
      rcvPct: 0.18,
      moveTimeBonus: 0,
      cdReduce: 0,
      dmgRed: 0,
      comboBonus: 1,
      defPierce: 0,
      ignoreEnh: false,
      comboShieldReduce: 0,
      combo7Bonus: 0,
      heroRuneBonus: 0.25
    },
    {
      id: 'craft_abyss',
      name: '冥淵・破封魔典',
      short: '減CD・降Combo盾',
      accent: '#a78bfa',
      glyph: craftSvg('grimoire'),
      statsText: '攻擊+10%・進場CD-1・Combo盾門檻-2C',
      hpPct: 0,
      atkPct: 0.10,
      rcvPct: 0,
      moveTimeBonus: 0,
      cdReduce: 1,
      dmgRed: 0,
      comboBonus: 0,
      defPierce: 0,
      ignoreEnh: false,
      comboShieldReduce: 2,
      combo7Bonus: 0,
      heroRuneBonus: 0
    }
  ];

  NS.getArmedCraftById = function (id) {
    if (!id) return null;
    return NS.ARMED_DRAGON_CRAFTS.find((c) => c.id === id) || null;
  };

  NS.normalizeTeamCrafts = function (raw) {
    const out = [null, null, null, null, null, null];
    if (Array.isArray(raw)) {
      for (let i = 0; i < 6; i++) {
        out[i] = NS.getArmedCraftById(raw[i]) ? raw[i] : null;
      }
    }
    return out;
  };

  NS.getSlotArmedCraft = function (teamCrafts, slotIdx) {
    if (!Array.isArray(teamCrafts) || slotIdx < 0 || slotIdx > 5) return null;
    return NS.getArmedCraftById(teamCrafts[slotIdx]);
  };

  NS.computeArmedCraftAggregate = function (teamCrafts) {
    const agg = {
      count: 0,
      hpPct: 0,
      rcvPct: 0,
      moveTimeBonus: 0,
      dmgRed: 0,
      comboBonus: 0,
      summaryParts: []
    };
    if (!Array.isArray(teamCrafts)) return agg;
    for (let i = 0; i < 6; i++) {
      const c = NS.getArmedCraftById(teamCrafts[i]);
      if (!c) continue;
      agg.count++;
      agg.hpPct += c.hpPct || 0;
      agg.rcvPct += c.rcvPct || 0;
      agg.moveTimeBonus += c.moveTimeBonus || 0;
      agg.dmgRed += c.dmgRed || 0;
      agg.comboBonus += c.comboBonus || 0;
      agg.summaryParts.push(`#${i + 1} ${c.name}`);
    }
    // Cap aggregate team passives fairly so stacking 6 identical crafts remains balanced
    agg.hpPct = Math.min(0.60, agg.hpPct);
    agg.rcvPct = Math.min(0.65, agg.rcvPct);
    agg.moveTimeBonus = Math.min(6.0, agg.moveTimeBonus);
    agg.dmgRed = Math.min(0.32, agg.dmgRed);
    agg.comboBonus = Math.min(3, agg.comboBonus);
    return agg;
  };

  // =====================================================================
  // Preset Persistence Helpers
  // =====================================================================
  NS.createDefaultPresets = function (initialTeamIds, initialCrafts, initialSealId) {
    const validTeam = (Array.isArray(initialTeamIds) && initialTeamIds.length === 6 && initialTeamIds.every((id) => NS.CARD_CATALOG && NS.CARD_CATALOG[id]))
      ? initialTeamIds.slice()
      : ((NS.DEFAULT_TEAM_IDS || (NS.HEROES || []).map((h) => h.id)).slice(0, 6));
    const list = [];
    for (let i = 0; i < PRESET_COUNT; i++) {
      if (i === 0) {
        list.push({
          name: '主力隊',
          teamIds: validTeam.slice(),
          teamCrafts: NS.normalizeTeamCrafts(initialCrafts),
          sealId: initialSealId || 'dawn_seal'
        });
      } else {
        list.push({
          name: `預設 ${i + 1}`,
          teamIds: null,
          teamCrafts: [null, null, null, null, null, null],
          sealId: 'dawn_seal'
        });
      }
    }
    return list;
  };

  NS.normalizePresets = function (rawList, fallbackTeamIds, fallbackCrafts, fallbackSealId) {
    const base = NS.createDefaultPresets(fallbackTeamIds, fallbackCrafts, fallbackSealId);
    if (!Array.isArray(rawList)) return base;
    for (let i = 0; i < PRESET_COUNT; i++) {
      const p = rawList[i];
      if (!p || typeof p !== 'object') continue;
      const cleanName = String(p.name || base[i].name).trim().slice(0, 10) || base[i].name;
      const validIds = Array.isArray(p.teamIds) && p.teamIds.length === 6 && p.teamIds.every((id) => NS.CARD_CATALOG && NS.CARD_CATALOG[id])
        ? p.teamIds.slice()
        : (i === 0 ? base[0].teamIds : null);
      base[i] = {
        name: cleanName,
        teamIds: validIds,
        teamCrafts: NS.normalizeTeamCrafts(p.teamCrafts),
        sealId: (typeof p.sealId === 'string' && p.sealId) ? p.sealId : 'dawn_seal'
      };
    }
    return base;
  };

  NS.loadTeamCrafts = function () {
    try {
      const raw = localStorage.getItem(CRAFT_SAVE_KEY);
      if (!raw) return [null, null, null, null, null, null];
      return NS.normalizeTeamCrafts(JSON.parse(raw));
    } catch {
      return [null, null, null, null, null, null];
    }
  };

  NS.saveTeamCrafts = function (teamCrafts) {
    try {
      localStorage.setItem(CRAFT_SAVE_KEY, JSON.stringify(NS.normalizeTeamCrafts(teamCrafts)));
    } catch {}
  };

  NS.loadTeamPresets = function (fallbackTeamIds, fallbackCrafts, fallbackSealId) {
    try {
      const raw = localStorage.getItem(PRESET_SAVE_KEY);
      if (!raw) return NS.createDefaultPresets(fallbackTeamIds, fallbackCrafts, fallbackSealId);
      const parsed = JSON.parse(raw);
      return NS.normalizePresets(parsed, fallbackTeamIds, fallbackCrafts, fallbackSealId);
    } catch {
      return NS.createDefaultPresets(fallbackTeamIds, fallbackCrafts, fallbackSealId);
    }
  };

  NS.saveTeamPresets = function (presets) {
    try {
      localStorage.setItem(PRESET_SAVE_KEY, JSON.stringify(presets));
    } catch {}
  };

  // =====================================================================
  // Team Builder UI Renderers
  // =====================================================================
  NS.renderTeamPresetBar = function (container, game) {
    if (!container || !game) return;
    if (!Array.isArray(game.teamPresets) || game.teamPresets.length !== PRESET_COUNT) {
      game.teamPresets = NS.loadTeamPresets(game.teamIds, game.teamCrafts, game.selectedSealId);
    }
    if (typeof game.activeTeamPresetIdx !== 'number' || game.activeTeamPresetIdx < 0 || game.activeTeamPresetIdx >= PRESET_COUNT) {
      game.activeTeamPresetIdx = 0;
    }

    const tabsHtml = game.teamPresets.map((p, idx) => {
      const isAct = idx === game.activeTeamPresetIdx;
      const filled = Array.isArray(p.teamIds) && p.teamIds.length === 6;
      const leader = filled ? NS.CARD_CATALOG[p.teamIds[0]] : null;
      const thumb = leader ? (NS.getCardThumbUrl ? NS.getCardThumbUrl(leader.portrait) : leader.portrait) : '';
      const craftCnt = Array.isArray(p.teamCrafts) ? p.teamCrafts.filter(Boolean).length : 0;
      return `
        <button type="button" class="tb-preset-btn ${isAct ? 'is-active' : ''} ${filled ? '' : 'is-empty'}" data-preset-idx="${idx}" title="${filled ? `${p.name}（點選立即切換）` : `空白預設 ${idx + 1}（點選存入目前隊伍）`}">
          <span class="tbp-avatar">${thumb ? `<img src="${thumb}" alt="${leader.shortName}" loading="lazy" />` : '＋'}</span>
          <span class="tbp-meta">
            <b>${idx + 1}. ${p.name}</b>
            <small>${filled ? (craftCnt > 0 ? `武裝 ${craftCnt}/6` : '已儲存') : '空白可存'}</small>
          </span>
        </button>
      `;
    }).join('');

    container.innerHTML = `
      <div class="tb-preset-head">
        <span class="tb-preset-title">隊伍預設（5 組獨立隊伍＋武裝配置）</span>
        <div class="tb-preset-actions">
          <button type="button" class="tbp-act-btn" id="btn-preset-save" title="將目前隊伍與武裝覆寫儲存到此預設">儲存</button>
          <button type="button" class="tbp-act-btn" id="btn-preset-rename" title="重新命名目前預設隊伍">改名</button>
          <button type="button" class="tbp-act-btn" id="btn-preset-copy" title="複製目前隊伍到下一個空白預設">複製</button>
        </div>
      </div>
      <div class="tb-preset-strip">${tabsHtml}</div>
    `;

    container.querySelectorAll('.tb-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.presetIdx);
        const target = game.teamPresets[idx];
        if (!target) return;
        if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();

        if (!Array.isArray(target.teamIds) || target.teamIds.length !== 6) {
          // Empty slot -> save current lineup straight into it and switch active index
          target.teamIds = game.teamIds.slice(0, 6);
          target.teamCrafts = NS.normalizeTeamCrafts(game.teamCrafts);
          target.sealId = game.selectedSealId || 'dawn_seal';
          if (target.name === `預設 ${idx + 1}`) {
            const lead = NS.CARD_CATALOG[target.teamIds[0]];
            if (lead && lead.shortName) target.name = `${lead.shortName.slice(0, 4)}隊`;
          }
          game.activeTeamPresetIdx = idx;
          NS.saveTeamPresets(game.teamPresets);
          if (game._writeSaveSlot) game._writeSaveSlot();
          if (game.log) game.log(`💾 已將目前隊伍儲存至預設 ${idx + 1}【${target.name}】！`, 'gold');
          game._renderHubPartyView();
          return;
        }

        game.activeTeamPresetIdx = idx;
        game.teamIds = target.teamIds.slice(0, 6);
        game.teamCrafts = NS.normalizeTeamCrafts(target.teamCrafts);
        if (target.sealId) game.selectedSealId = target.sealId;
        NS.saveTeamCrafts(game.teamCrafts);
        NS.saveTeamPresets(game.teamPresets);
        if (game._renderStarSealPicker) game._renderStarSealPicker();
        game._applyTeamChange();
        game._renderHubPartyView();
        if (game.log) game.log(`⇄ 已切換至預設 ${idx + 1}【${target.name}】！`, 'gold');
      });
    });

    const saveBtn = container.querySelector('#btn-preset-save');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const idx = game.activeTeamPresetIdx;
        const p = game.teamPresets[idx];
        if (!p) return;
        p.teamIds = game.teamIds.slice(0, 6);
        p.teamCrafts = NS.normalizeTeamCrafts(game.teamCrafts);
        p.sealId = game.selectedSealId || 'dawn_seal';
        NS.saveTeamPresets(game.teamPresets);
        if (game._writeSaveSlot) game._writeSaveSlot();
        if (NS.sound && typeof NS.sound.fusionSuccess === 'function') NS.sound.fusionSuccess();
        if (game.log) game.log(`💾 已覆寫儲存至預設 ${idx + 1}【${p.name}】（含武裝龍刻配置）！`, 'gold');
        game._renderHubPartyView();
      });
    }

    const renameBtn = container.querySelector('#btn-preset-rename');
    if (renameBtn) {
      renameBtn.addEventListener('click', () => {
        const idx = game.activeTeamPresetIdx;
        const p = game.teamPresets[idx];
        if (!p) return;
        const next = window.prompt(`請輸入預設 ${idx + 1} 的隊伍名稱（最多 10 字）：`, p.name);
        if (next === null) return;
        const trimmed = next.trim().slice(0, 10);
        if (!trimmed) return;
        p.name = trimmed;
        NS.saveTeamPresets(game.teamPresets);
        if (game._writeSaveSlot) game._writeSaveSlot();
        if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
        game._renderHubPartyView();
      });
    }

    const copyBtn = container.querySelector('#btn-preset-copy');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        let destIdx = game.teamPresets.findIndex((p, i) => i !== game.activeTeamPresetIdx && !Array.isArray(p.teamIds));
        if (destIdx === -1) destIdx = (game.activeTeamPresetIdx + 1) % PRESET_COUNT;
        const srcName = game.teamPresets[game.activeTeamPresetIdx]?.name || '主力隊';
        game.teamPresets[destIdx] = {
          name: `${srcName.slice(0, 6)}複製`,
          teamIds: game.teamIds.slice(0, 6),
          teamCrafts: NS.normalizeTeamCrafts(game.teamCrafts),
          sealId: game.selectedSealId || 'dawn_seal'
        };
        game.activeTeamPresetIdx = destIdx;
        NS.saveTeamPresets(game.teamPresets);
        if (game._writeSaveSlot) game._writeSaveSlot();
        if (NS.sound && typeof NS.sound.fusionSuccess === 'function') NS.sound.fusionSuccess();
        if (game.log) game.log(`📋 已將【${srcName}】複製到預設 ${destIdx + 1}！`, 'gold');
        game._renderHubPartyView();
      });
    }
  };

  NS.renderArmedCraftPanel = function (container, game) {
    if (!container || !game) return;
    game.teamCrafts = NS.normalizeTeamCrafts(game.teamCrafts);
    const slotIdx = Math.max(0, Math.min(5, game.selectedTeamSlot || 0));
    const slotHero = (game.heroes && game.heroes[slotIdx]) || null;
    const currentCraftId = game.teamCrafts[slotIdx];
    const agg = NS.computeArmedCraftAggregate(game.teamCrafts);
    const roleTag = slotIdx === 0 ? '隊長' : slotIdx === 5 ? '戰友' : `隊員 ${slotIdx + 1}`;

    const summaryChips = [];
    if (agg.hpPct > 0) summaryChips.push(`生命+${Math.round(agg.hpPct * 100)}%`);
    if (agg.rcvPct > 0) summaryChips.push(`回復+${Math.round(agg.rcvPct * 100)}%`);
    if (agg.moveTimeBonus > 0) summaryChips.push(`轉珠+${agg.moveTimeBonus.toFixed(1)}s`);
    if (agg.dmgRed > 0) summaryChips.push(`減傷${Math.round(agg.dmgRed * 100)}%`);
    if (agg.comboBonus > 0) summaryChips.push(`+${agg.comboBonus}C`);

    const cardsHtml = NS.ARMED_DRAGON_CRAFTS.map((c) => {
      const isEquippedHere = currentCraftId === c.id;
      const equippedSlots = [];
      game.teamCrafts.forEach((cid, i) => { if (cid === c.id) equippedSlots.push(i + 1); });
      return `
        <button type="button" class="tb-craft-card ${isEquippedHere ? 'is-equipped' : ''}" data-craft-id="${c.id}" style="--craft-accent:${c.accent}">
          <span class="tbc-craft-glyph">${c.glyph}</span>
          <span class="tbc-craft-body">
            <span class="tbc-craft-title">
              <b>${c.name}</b>
              ${isEquippedHere ? '<em class="tbc-eq-tag">已裝</em>' : (equippedSlots.length > 0 ? `<em class="tbc-used-tag">#${equippedSlots.join(',')}</em>` : '')}
            </span>
            <small>${c.statsText}</small>
          </span>
        </button>
      `;
    }).join('');

    container.innerHTML = `
      <div class="tb-craft-head">
        <span class="tb-craft-title">武裝龍刻（為【${roleTag}${slotHero ? `・${slotHero.shortName}` : ''}】裝備）</span>
        <div class="tb-craft-head-right">
          <span class="tb-craft-count">已裝 ${agg.count}/6</span>
          ${currentCraftId ? '<button type="button" class="tbp-act-btn is-danger" id="btn-craft-unequip">卸下</button>' : ''}
          <button type="button" class="tbp-act-btn is-back-pool" id="btn-craft-back-pool">返回卡池</button>
        </div>
      </div>
      ${summaryChips.length > 0 ? `<div class="tb-craft-summary">全隊武裝加成：${summaryChips.map((s) => `<span>${s}</span>`).join('')}</div>` : ''}
      <div class="tb-craft-grid">${cardsHtml}</div>
    `;

    const backPoolBtn = container.querySelector('#btn-craft-back-pool');
    if (backPoolBtn) {
      backPoolBtn.addEventListener('click', () => {
        if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
        game.tbSubMode = 'cards';
        game._renderHubPartyView();
      });
    }

    const syncPresetCrafts = () => {
      NS.saveTeamCrafts(game.teamCrafts);
      if (Array.isArray(game.teamPresets) && game.teamPresets[game.activeTeamPresetIdx]) {
        game.teamPresets[game.activeTeamPresetIdx].teamCrafts = game.teamCrafts.slice();
        NS.saveTeamPresets(game.teamPresets);
      }
      if (game._writeSaveSlot) game._writeSaveSlot();
      game._recalcPartyVitals(false);
      game._renderParty();
      game._renderBuffs();
      game._renderHubPartyView();
    };

    const unequipBtn = container.querySelector('#btn-craft-unequip');
    if (unequipBtn) {
      unequipBtn.addEventListener('click', () => {
        game.teamCrafts[slotIdx] = null;
        if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
        if (game.log) game.log(`已卸下 ${roleTag}${slotHero ? `・${slotHero.shortName}` : ''} 的武裝龍刻。`, 'muted');
        syncPresetCrafts();
      });
    }

    container.querySelectorAll('.tb-craft-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.craftId;
        const craft = NS.getArmedCraftById(cid);
        if (!craft) return;
        if (game.teamCrafts[slotIdx] === cid) {
          game.teamCrafts[slotIdx] = null;
          if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
          if (game.log) game.log(`已卸下 ${roleTag} 的【${craft.name}】。`, 'muted');
        } else {
          game.teamCrafts[slotIdx] = cid;
          if (NS.sound && typeof NS.sound.fusionSuccess === 'function') NS.sound.fusionSuccess();
          if (game.log) game.log(`⚔ ${roleTag}${slotHero ? `・${slotHero.shortName}` : ''} 已裝備武裝龍刻【${craft.name}】（${craft.statsText}）！`, 'gold');
        }
        syncPresetCrafts();
      });
    });
  };
})(window.AetherSpire);
