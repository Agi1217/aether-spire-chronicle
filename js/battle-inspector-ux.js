/* =====================================================================
   Aether Spire - Mobile Battle UX: Long-Press Inspector & Stage Intel
   (v=20261227_181)
   - 0.35s long-press on Enemy -> crisp full stats, ToS shield icon,
     disruptions, debuffs, and Phase 2 preview modal.
   - 0.35s long-press on Hero  -> live multiplier, active skill, leader
     skill (with Dual Leader Synergy!), and active party buffs modal.
   - Top-right "關資" button   -> previews ALL waves in current stage +
     upcoming Stage 9 Mini-Boss & Stage 10 Double-HP Boss shields!
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  function ensureOverlay() {
    let el = document.getElementById('tos-quick-modal-backdrop');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'tos-quick-modal-backdrop';
    el.className = 'tqm-backdrop hidden';
    el.innerHTML = `
      <div class="tqm-card" role="dialog" aria-modal="true">
        <div class="tqm-head">
          <strong id="tqm-title">詳情</strong>
          <button type="button" id="tqm-close" class="tqm-close-btn" aria-label="關閉"><img class="ui-btn-ai-ico" src="assets/ui_common/ico_close.webp?v=20261228_210" alt="關閉" draggable="false" /></button>
        </div>
        <div id="tqm-body" class="tqm-body"></div>
      </div>
    `;
    document.body.appendChild(el);
    el.addEventListener('click', (e) => {
      if (e.target === el) closeModal();
    });
    el.querySelector('#tqm-close').addEventListener('click', closeModal);
    return el;
  }

  function closeModal() {
    const el = document.getElementById('tos-quick-modal-backdrop');
    if (el) el.classList.add('hidden');
  }
  NS.closeTosQuickModal = closeModal;

  function showModal(title, html, modeCls = '') {
    const el = ensureOverlay();
    const card = el.querySelector('.tqm-card');
    card.className = `tqm-card ${modeCls}`.trim();
    el.querySelector('#tqm-title').textContent = title;
    el.querySelector('#tqm-body').innerHTML = html;
    el.classList.remove('hidden');
    if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
  }

  // Safe 0.35s long-press binding (works cleanly on iPhone touch & desktop mouse)
  NS.bindLongPress = function (el, onLongPress, durationMs = 350) {
    if (!el || typeof onLongPress !== 'function') return;
    let timer = null;
    let startX = 0;
    let startY = 0;
    let fired = false;

    const clear = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      el.classList.remove('is-longpressing');
    };

    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      fired = false;
      el.dataset.lpFired = '0';
      startX = e.clientX || 0;
      startY = e.clientY || 0;
      el.classList.add('is-longpressing');
      clearTimeout(timer);
      timer = setTimeout(() => {
        fired = true;
        el.dataset.lpFired = '1';
        el.classList.remove('is-longpressing');
        if (navigator.vibrate) {
          try { navigator.vibrate(18); } catch {}
        }
        onLongPress();
      }, durationMs);
    });
    el.addEventListener('pointermove', (e) => {
      if (!timer) return;
      const dx = (e.clientX || 0) - startX;
      const dy = (e.clientY || 0) - startY;
      if (Math.hypot(dx, dy) > 10) clear();
    });
    el.addEventListener('pointerup', clear);
    el.addEventListener('pointercancel', clear);
    el.addEventListener('pointerleave', clear);

    // Capture-phase click suppressor right after a long-press fired
    el.addEventListener('click', (e) => {
      if (fired || el.dataset.lpFired === '1') {
        e.stopImmediatePropagation();
        e.preventDefault();
        fired = false;
        el.dataset.lpFired = '0';
      }
    }, true);
  };

  // =====================================================================
  // 0. Pull-Down Hero Runestone (角色符石 / 角色珠) Gesture
  // Drag a party avatar DOWN into the 6x5 board -> spawns hero orb with
  // zero step cost & trap immunity; first-match triggers +100% chase strike
  // and 1-turn Fatigue (疲憊) on the next turn!
  // =====================================================================
  NS.bindHeroRuneDrag = function (cardEl, game, hero) {
    if (!cardEl || !game || !hero) return;
    let dragging = false;
    let armed = false;
    let startX = 0;
    let startY = 0;
    let ghost = null;
    let activePid = null;

    const cleanup = () => {
      armed = false;
      dragging = false;
      activePid = null;
      if (ghost) {
        ghost.remove();
        ghost = null;
      }
      if (game.board && game.board.boardEl) {
        game.board.boardEl.classList.remove('is-hero-rune-target');
      }
    };

    const moveGhost = (x, y) => {
      if (!ghost) return;
      ghost.style.transform = `translate3d(${x - 28}px, ${y - 28}px, 0)`;
    };

    const onMove = (e) => {
      if (!armed || (activePid !== null && e.pointerId !== activePid)) return;
      const dx = (e.clientX || 0) - startX;
      const dy = (e.clientY || 0) - startY;
      if (!dragging && dy > 16 && dy > Math.abs(dx) * 0.65) {
        dragging = true;
        // Suppress click & long-press modal while dragging hero rune!
        cardEl.dataset.lpFired = '1';
        cardEl.classList.remove('is-longpressing');
        ghost = document.createElement('div');
        ghost.className = `hero-rune-drag-ghost el-${hero.element || 'light'}`;
        ghost.innerHTML = `<img src="${hero.portrait || ''}" alt="${hero.shortName || hero.name}" draggable="false" />`;
        document.body.appendChild(ghost);
        if (game.board && game.board.boardEl) {
          game.board.boardEl.classList.add('is-hero-rune-target');
        }
        if (navigator.vibrate) {
          try { navigator.vibrate(14); } catch {}
        }
      }
      if (dragging) {
        e.preventDefault();
        moveGhost(e.clientX || 0, e.clientY || 0);
      }
    };

    const detachWindowListeners = () => {
      window.removeEventListener('pointermove', onMove, { passive: false });
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', onCancel);
    };

    const onCancel = () => {
      detachWindowListeners();
      cleanup();
    };

    const finishDrag = (e) => {
      if (!armed || (activePid !== null && e.pointerId !== activePid)) return;
      detachWindowListeners();
      if (dragging) {
        const bEl = game.board && game.board.boardEl;
        const rect = bEl ? bEl.getBoundingClientRect() : null;
        if (rect && (e.clientY || 0) >= rect.top - 26) {
          const spawned = game.board.spawnHeroRuneAtClient(e.clientX || 0, e.clientY || 0, hero);
          if (spawned) {
            hero._usedHeroRuneThisTurn = true;
            cardEl.classList.add('is-hero-rune-used');
            if (typeof game._spawnFloatingText === 'function') {
              game._spawnFloatingText(bEl, `角色珠！${hero.shortName || hero.name}`, 'levelup');
            }
            if (typeof game.log === 'function') {
              game.log(`✦ 【角色符石】拉下 ${hero.shortName || hero.name} 的角色珠（不計步數・免疫燃燒／風化；首消追加 100% 追打！）`, 'gold');
            }
          }
        }
        // Keep click suppressed for this release cycle
        setTimeout(() => { cardEl.dataset.lpFired = '0'; }, 80);
      }
      cleanup();
    };

    cardEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (game.busy || !game.board || !game.board.inputEnabled) return;
      if (hero.fatigueTurns > 0 || hero._usedHeroRuneThisTurn) return;
      armed = true;
      dragging = false;
      activePid = e.pointerId;
      startX = e.clientX || 0;
      startY = e.clientY || 0;
      window.addEventListener('pointermove', onMove, { passive: false });
      window.addEventListener('pointerup', finishDrag);
      window.addEventListener('pointercancel', onCancel);
    });
  };

  // =====================================================================
  // 1. Long-Press Enemy Inspector Modal
  // =====================================================================
  NS.openEnemyQuickModal = function (game, enemy) {
    if (!enemy) return;
    const elMeta = (NS.ELEMENTS && NS.ELEMENTS[enemy.element]) || { name: enemy.element };
    const roleTag = enemy.inPhase2
      ? '<span class="tqm-pill is-danger">狂暴二階段</span>'
      : enemy.isBoss || enemy.isHellBoss
        ? '<span class="tqm-pill is-boss">章節魔王</span>'
        : enemy.isMiniBoss
          ? '<span class="tqm-pill is-boss">守門小魔王</span>'
          : enemy.isSoloGiant
            ? '<span class="tqm-pill is-warn">大型巨獸</span>'
            : '';

    const shieldHtml = enemy.shield
      ? `<div class="tqm-box is-shield">
          <div class="tqm-box-row">
            ${typeof NS.renderTosShieldIcon === 'function' ? NS.renderTosShieldIcon(enemy.shield, 'is-insp-size') : ''}
            <div>
              <strong>${enemy.shield.label}</strong>
              <p>${enemy.shield.desc || '需達成指定條件方可造成有效傷害。'}</p>
            </div>
          </div>
        </div>`
      : '<div class="tqm-muted">目前無特殊護盾。</div>';

    const skills = Array.isArray(enemy.bossSkills) && enemy.bossSkills.length > 0
      ? enemy.bossSkills
      : enemy.attackSkill ? [enemy.attackSkill] : [];
    const skillsHtml = skills.length > 0
      ? `<div class="tqm-box is-disrupt">
          <h4>敵方干擾技</h4>
          ${skills.map((sk) => {
            const k0 = sk && Array.isArray(sk.effects) && sk.effects[0] && sk.effects[0].kind;
            const ic = (k0 && typeof NS.renderTosDisruptIcon === 'function') ? NS.renderTosDisruptIcon(k0, 'is-insp-mini') : '';
            return `<div class="tqm-skill-line">${ic}<div><b>${sk.name}</b><p>${sk.desc || ''}</p></div></div>`;
          }).join('')}
        </div>`
      : '';

    const debuffs = enemy.debuffs ? Object.entries(enemy.debuffs).filter(([, s]) => s && s.turns > 0) : [];
    const debuffHtml = (debuffs.length > 0 && NS.ENEMY_STATUS_DEFS)
      ? `<div class="tqm-box">
          <h4>目前負面狀態</h4>
          <div class="tqm-chip-wrap">${debuffs.map(([k, s]) => {
            const d = NS.ENEMY_STATUS_DEFS[k];
            return d ? `<span class="tqm-status-chip" style="border-color:${d.color};color:${d.color}">${d.name} ${d.short}・${s.turns}T</span>` : '';
          }).join('')}</div>
        </div>`
      : '';

    const phase2Html = (enemy.phase2 && !enemy.inPhase2)
      ? `<div class="tqm-box is-phase2">
          <h4>二階段狂暴預告</h4>
          <p>HP：${Number(enemy.phase2.hp || 0).toLocaleString()} ｜ 攻擊：${Number(enemy.phase2.atk || 0).toLocaleString()} ｜ CD：${enemy.phase2.cdMax || 1}</p>
          ${enemy.phase2.shield ? `<div class="tqm-box-row" style="margin-top:6px">${typeof NS.renderTosShieldIcon === 'function' ? NS.renderTosShieldIcon(enemy.phase2.shield, 'is-insp-mini') : ''}<p>變身後展開：<b>${enemy.phase2.shield.label}</b> — ${enemy.phase2.shield.desc || ''}</p></div>` : ''}
        </div>`
      : '';

    const html = `
      <div class="tqm-profile">
        <img src="${enemy.portrait}" alt="${enemy.name}" class="tqm-avatar" />
        <div class="tqm-prof-meta">
          <div class="tqm-name-row">${NS.renderElementGemBadge ? NS.renderElementGemBadge(enemy.element, 'el-chip') : ''}<strong>${enemy.name}</strong></div>
          <div class="tqm-sub">${enemy.race || '魔物'}・${elMeta.name}屬性・CD ${enemy.cd} ${roleTag}</div>
        </div>
      </div>
      <div class="tqm-stats-grid">
        <div><span>目前生命</span><b>${Number(enemy.hp || 0).toLocaleString()} / ${Number(enemy.maxHp || 0).toLocaleString()}</b></div>
        <div><span>攻擊力</span><b>${Number(enemy.atk || 0).toLocaleString()}</b></div>
        <div><span>防禦力</span><b>${Number(enemy.def || 0).toLocaleString()}</b></div>
        <div><span>擊殺經驗</span><b>+${Number(enemy.expReward || 0).toLocaleString()} EXP</b></div>
      </div>
      ${shieldHtml}
      ${skillsHtml}
      ${debuffHtml}
      ${phase2Html}
    `;
    showModal('敵方情報（長按查看）', html, 'is-enemy-modal');
  };

  // =====================================================================
  // 2. Long-Press Hero Inspector Modal
  // =====================================================================
  NS.openHeroQuickModal = function (game, hero) {
    if (!hero) return;
    const elMeta = (NS.ELEMENTS && NS.ELEMENTS[hero.element]) || { name: hero.element };
    const isLeader1 = game.heroes && game.heroes[0] && game.heroes[0].id === hero.id;
    const isLeader2 = game.heroes && game.heroes[5] && game.heroes[5].id === hero.id;
    const leaderRole = isLeader1 ? '<span class="tqm-pill is-boss">主隊長</span>' : isLeader2 ? '<span class="tqm-pill is-boss">副隊長</span>' : '';

    // Compute live attack multiplier from leaders + active buffs
    const dualFx = (game.dualLeaderFx || (game._getActiveLeaderEffects ? game._getActiveLeaderEffects() : {})) || {};
    let liveMult = dualFx.dualAtkMult || 1.0;
    const cleanRace = String(hero.race || '').replace(/類|族/g, '');
    [game.heroes?.[0]?.leaderRule, game.heroes?.[5]?.leaderRule].forEach((r) => {
      if (!r) return;
      if (r.teamAtk) liveMult *= r.teamAtk;
      if (r.elBoost && r.elBoost === hero.element && r.elMult) liveMult *= r.elMult;
      if (r.raceBoost && cleanRace && String(r.raceBoost).replace(/類|族/g, '') === cleanRace && r.raceMult) liveMult *= r.raceMult;
    });
    const heroKey = hero.instKey || hero.id;
    const heroIdx = Array.isArray(game.heroes) ? game.heroes.findIndex((h) => h && (h.instKey || h.id) === heroKey) : -1;
    const equippedCraft = (heroIdx >= 0 && NS.getSlotArmedCraft) ? NS.getSlotArmedCraft(game.teamCrafts, heroIdx) : null;
    if (equippedCraft && equippedCraft.atkPct) {
      liveMult *= (1 + equippedCraft.atkPct);
    }
    if (equippedCraft && equippedCraft.elemAtkPct && equippedCraft.element === hero.element) {
      liveMult *= (1 + equippedCraft.elemAtkPct);
    }
    const buffs = game.buffs || {};
    liveMult *= (buffs.teamAtkBoost || 1.0);
    if (hero.element === 'light') liveMult *= (buffs.lightBoost || 1.0);
    if (hero.element === 'fire') liveMult *= (buffs.fireBoost || 1.0);

    const activeSk = (Array.isArray(hero.skills) && hero.skills[0]) || { name: hero.skillName || '主動技能', desc: hero.skillDesc || '無說明', tag: hero.skillTag || '' };
    const dualTags = Array.isArray(dualFx.dualTags) ? dualFx.dualTags : [];
    const partyStates = [];
    if (equippedCraft) partyStates.push(`武裝龍刻：${equippedCraft.name}`);
    if (hero.fatigueTurns > 0) partyStates.push('疲憊中（本回合攻0・不可拉角色珠）');
    if (hero._usedHeroRuneThisTurn) partyStates.push('本回合已拉出角色珠');
    if ((buffs.teamAtkBoost || 1) > 1) partyStates.push(`全隊增傷 ×${buffs.teamAtkBoost.toFixed(1)}`);
    if ((buffs.damageReduction || 0) > 0) partyStates.push(`聖盾減傷 -${Math.round(buffs.damageReduction * 100)}%`);
    if (buffs.ignoreAllShields) partyStates.push('本回合無視全盾');
    else if (Array.isArray(buffs.ignoreShieldTypes) && buffs.ignoreShieldTypes.length > 0) partyStates.push(`精準破盾：${buffs.ignoreShieldTypes.join('／')}`);
    if ((buffs.bonusCombo || 0) > 0) partyStates.push(`連擊 +${buffs.bonusCombo}`);
    if ((buffs.timeBonus || 0) > 0) partyStates.push(`轉珠 +${buffs.timeBonus.toFixed(1)} 秒`);

    const html = `
      <div class="tqm-profile">
        <img src="${hero.portrait}" alt="${hero.name}" class="tqm-avatar" />
        <div class="tqm-prof-meta">
          <div class="tqm-name-row">${NS.renderElementGemBadge ? NS.renderElementGemBadge(hero.element, 'el-chip') : ''}<strong>${hero.name}</strong></div>
          <div class="tqm-sub">${hero.race || '英雄'}・${elMeta.name}・Lv.${hero.level || 1}・${hero.cd <= 0 ? '<b style="color:#4ade80">可發動</b>' : `CD ${hero.cd}`} ${leaderRole}</div>
        </div>
      </div>
      <div class="tqm-stats-grid">
        <div><span>即時總倍率</span><b style="color:#fde047">×${liveMult.toFixed(1)}</b></div>
        <div><span>生命力</span><b>${Number(hero.hp || 0).toLocaleString()}</b></div>
        <div><span>攻擊力</span><b>${Number(hero.atk || 0).toLocaleString()}</b></div>
        <div><span>回復力</span><b>${Number(hero.rcv || 0).toLocaleString()}</b></div>
      </div>
      <div class="tqm-box is-shield">
        <h4>主動技：${activeSk.name}（CD ${hero.cdMax || 5}）</h4>
        ${activeSk.tag ? `<div class="tqm-sk-tag">${activeSk.tag}</div>` : ''}
        <p>${activeSk.desc || ''}</p>
      </div>
      ${hero.leaderSkillName || hero.leaderSkillDesc ? `
        <div class="tqm-box">
          <h4>隊長技：${hero.leaderSkillName || '隊長祝福'}</h4>
          <p>${hero.leaderSkillDesc || ''}</p>
          ${dualTags.length > 0 && (isLeader1 || isLeader2) ? `<div class="tqm-chip-wrap" style="margin-top:6px">${dualTags.map((t) => `<span class="tqm-status-chip is-gold">${t}</span>`).join('')}</div>` : ''}
        </div>
      ` : ''}
      <div class="tqm-box">
        <h4>目前戰鬥增益狀態</h4>
        ${partyStates.length > 0
          ? `<div class="tqm-chip-wrap">${partyStates.map((s) => `<span class="tqm-status-chip is-cyan">${s}</span>`).join('')}</div>`
          : '<div class="tqm-muted">目前無額外回合增益。</div>'}
      </div>
    `;
    showModal('角色詳情（長按查看）', html, 'is-hero-modal');
  };

  // =====================================================================
  // 3. Stage Intel Modal ("關資" Button at Top-Right of Battle HUD)
  // =====================================================================
  NS.openStageIntelModal = function (game) {
    const ch = game.currentChapter;
    const st = game.currentStage;
    if (!st || !Array.isArray(st.waves)) return;

    const waveCards = st.waves.map((w, wi) => {
      const isNow = wi === game.waveIndex;
      const enemies = (typeof NS.transformWaveForRebalance === 'function' && !game.towerRun)
        ? NS.transformWaveForRebalance(w.enemies, game.chapterIndex, game.stageIndex, wi, st.waves.length, !!game.specialStageId)
        : (w.enemies || []);
      const rows = enemies.map((e) => {
        const shHtml = e.shield && typeof NS.renderTosShieldIcon === 'function'
          ? `${NS.renderTosShieldIcon(e.shield, 'is-insp-mini')} <b style="color:#fde047">${e.shield.label}</b>`
          : '<span class="tqm-muted">無盾</span>';
        const dKinds = typeof NS.getEnemyDisruptKinds === 'function' ? NS.getEnemyDisruptKinds(e).slice(0, 2) : [];
        const dHtml = dKinds.map((dk) => NS.renderTosDisruptIcon(dk, 'is-insp-mini')).join('');
        const roleBadge = e.isMiniBoss ? '<span class="tqm-pill is-boss">小魔王</span>' : e.isSoloGiant ? '<span class="tqm-pill is-warn">巨獸</span>' : e.isBoss ? '<span class="tqm-pill is-boss">魔王</span>' : '';
        const dropPct = typeof NS.getEnemyCardDropInfo === 'function'
          ? Math.round((NS.getEnemyCardDropInfo(e, game.chapterIndex).dropChance || 0) * 100)
          : null;
        const dropBadge = dropPct !== null ? `・掉卡 ${dropPct}%` : '';
        return `
          <div class="tqm-wave-enemy">
            <img src="${e.portrait}" alt="${e.name}" class="tqm-mini-avatar" loading="lazy" />
            <div class="tqm-we-info">
              <div class="tqm-we-top"><strong>${e.name}</strong> ${roleBadge}</div>
              <div class="tqm-we-stats">HP ${Number(e.hp || 0).toLocaleString()}・攻 ${Number(e.atk || 0).toLocaleString()}・CD ${e.cdMax || e.cd || 2}${dropBadge}</div>
              <div class="tqm-we-shields">${shHtml} ${dHtml}</div>
            </div>
          </div>
        `;
      }).join('');
      return `
        <div class="tqm-wave-block ${isNow ? 'is-current-wave' : ''}">
          <div class="tqm-wave-head">
            <span>WAVE ${wi + 1} / ${st.waves.length}</span>
            ${isNow ? '<em class="tqm-now-pill">目前所在</em>' : wi < game.waveIndex ? '<em class="tqm-done-pill">已突破</em>' : ''}
          </div>
          ${rows}
        </div>
      `;
    }).join('');

    // Upcoming Chapter Preview (Stage 9 Mini-Boss & Stage 10 Double-HP Boss!)
    let previewHtml = '';
    if (!game.specialStageId && !game.towerRun && ch && Array.isArray(ch.stages)) {
      const preItems = [];
      for (const pIdx of [8, 9]) {
        const pst = ch.stages[pIdx];
        if (!pst || !pst.waves || pst.waves.length === 0) continue;
        const lastW = pst.waves[pst.waves.length - 1];
        const pe = (typeof NS.transformWaveForRebalance === 'function')
          ? NS.transformWaveForRebalance(lastW.enemies, game.chapterIndex, pIdx, pst.waves.length - 1, pst.waves.length, false)[0]
          : lastW.enemies[0];
        if (!pe) continue;
        const p2Note = pe.phase2 && pe.phase2.shield ? ` → 二血：<b>${pe.phase2.shield.label}</b>` : '';
        preItems.push(`
          <div class="tqm-wave-enemy">
            <img src="${pe.portrait}" alt="${pe.name}" class="tqm-mini-avatar" loading="lazy" />
            <div class="tqm-we-info">
              <div class="tqm-we-top"><span class="tqm-pill ${pIdx === 9 ? 'is-boss' : 'is-warn'}">${pIdx === 9 ? '第10關魔王' : '第9關小魔王'}</span> <strong>${pe.name}</strong></div>
              <div class="tqm-we-shields">${pe.shield && typeof NS.renderTosShieldIcon === 'function' ? NS.renderTosShieldIcon(pe.shield, 'is-insp-mini') : ''} ${pe.shield ? `一血：<b>${pe.shield.label}</b>` : '無盾'}${p2Note}</div>
            </div>
          </div>
        `);
      }
      if (preItems.length > 0) {
        previewHtml = `<div class="tqm-wave-block is-preview-block"><div class="tqm-wave-head"><span>本章壓軸情報預覽</span></div>${preItems.join('')}</div>`;
      }
    }

    const tip = '<div class="tqm-tip">提示：戰鬥中長按敵人 0.35 秒看完整技能；長按我方角色 0.35 秒看即時倍率與狀態。</div>';
    showModal(`關卡情報・${st.shortTitle || '本關'}`, `${tip}${waveCards}${previewHtml}`, 'is-intel-modal');
  };
})(window.AetherSpire);
