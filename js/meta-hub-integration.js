/* =====================================================================
   Aether Spire - Overhaul Master Bridge (v=20261228_210)
   Cleanly wires:
   1. Minimal Settings v2 controls (icon-click mute + VFX Quality toggle)
   2. BattleJuiceVfx (Drag ribbon trail, shield-break shatter, 4-tier
      Combo Heat aura, attack volley beams, ripple orb transforms)
   3. Replayability Meta Ribbon inside Hub/World Map:
      - 每日試煉 & 每週雙詞綴聖塔裂隙
      - 卡片昇華突破 I~IV 階 (CD-1 / 追打強化 / 常駐+1C)
      - 武裝龍刻鍛造 Lv.1~3 + 滿能主動爆發技預覽
      - 19 項成就里程碑 + 榮譽稱號裝備
   Zero invasive bloating of game.js!
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const V = '20261228_210';

  function getGame() {
    return NS.game || null;
  }

  // -------------------------------------------------------------------
  // 1. Minimal Settings v2 Controls (icon mute + VFX quality toggle)
  // -------------------------------------------------------------------
  function bindSettingsV2() {
    const bgmMuteBtn = document.getElementById('btn-bgm-ico-mute');
    const sfxMuteBtn = document.getElementById('btn-sfx-ico-mute');
    const vfxBtn = document.getElementById('btn-vfx-quality');

    if (bgmMuteBtn) {
      bgmMuteBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const legacy = document.getElementById('btn-bgm');
        if (legacy) legacy.click();
        else if (NS.bgm) NS.bgm.toggle();
        const g = getGame();
        if (g && g._syncAudioSlidersUi) g._syncAudioSlidersUi();
      });
    }
    if (sfxMuteBtn) {
      sfxMuteBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const legacy = document.getElementById('btn-mute');
        if (legacy) legacy.click();
        else if (NS.sound) NS.sound.toggleMute();
        const g = getGame();
        if (g && g._syncAudioSlidersUi) g._syncAudioSlidersUi();
      });
    }

    const syncVfxBtn = () => {
      if (!vfxBtn || !NS.battleJuice) return;
      const q = NS.battleJuice.getQuality();
      const isUltra = q === 'ultra';
      vfxBtn.classList.toggle('is-on', isUltra);
      vfxBtn.classList.toggle('is-off', !isUltra);
      const valEl = document.getElementById('val-vfx-mode');
      if (valEl) valEl.textContent = isUltra ? '華麗' : '標準';
      const b = vfxBtn.querySelector('b');
      if (b) b.textContent = isUltra ? '華麗' : '標準';
    };
    if (vfxBtn) {
      vfxBtn.addEventListener('click', () => {
        if (!NS.battleJuice) return;
        const next = NS.battleJuice.getQuality() === 'ultra' ? 'standard' : 'ultra';
        NS.battleJuice.setQuality(next);
        if (NS.sound && NS.sound.starClick) NS.sound.starClick();
        syncVfxBtn();
      });
    }
    syncVfxBtn();
  }

  // -------------------------------------------------------------------
  // 2. Battle Juice VFX Hooks (Drag Trail, Shield Break, Combo Heat,
  //    Attack Volley Beams, Ripple Transforms, Low-HP Danger Glow)
  // -------------------------------------------------------------------
  function bindBattleJuice() {
    if (!NS.BattleJuiceVfx) return;
    const juice = new NS.BattleJuiceVfx();
    NS.battleJuice = juice;

    // A. Drag Ribbon Trail on #orb-board
    let dragging = false;
    let dragEl = 'gold';
    const board = document.getElementById('orb-board');
    if (board) {
      const detectOrbEl = (target) => {
        if (!target || !target.closest) return 'gold';
        const orb = target.closest('.runestone');
        if (!orb) return 'gold';
        const cls = orb.className || '';
        const m = cls.match(/\bel-(water|fire|wood|light|dark|heart)\b/) || cls.match(/\b(water|fire|wood|light|dark|heart)\b/);
        return m ? m[1] : 'gold';
      };
      board.addEventListener('pointerdown', (e) => {
        dragging = true;
        dragEl = detectOrbEl(e.target);
        juice.pushDragPoint(e.clientX, e.clientY, dragEl);
      }, { passive: true });
      board.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        juice.pushDragPoint(e.clientX, e.clientY, dragEl);
      }, { passive: true });
      const endDrag = () => {
        dragging = false;
        juice.clearTrail();
      };
      window.addEventListener('pointerup', endDrag, { passive: true });
      window.addEventListener('pointercancel', endDrag, { passive: true });
    }

    // B. Lightweight Combo readout hook (throttled RAF — avoids DOM thrashing!)
    const comboEl = document.getElementById('combo-display') || document.getElementById('combo-num');
    if (comboEl && typeof MutationObserver !== 'undefined') {
      let comboCheckPending = false;
      const obs = new MutationObserver(() => {
        if (comboCheckPending) return;
        comboCheckPending = true;
        requestAnimationFrame(() => {
          comboCheckPending = false;
          const txt = comboEl.textContent || '';
          const n = parseInt(txt.replace(/[^\d]/g, ''), 10) || 0;
          if (n >= 2) {
            juice.setComboHeat(n);
            if (NS.Achievements) NS.Achievements.bumpStat('bestCombo', n, 'max');
          } else {
            juice.clearComboHeat();
          }
        });
      });
      obs.observe(comboEl, { childList: true, characterData: true, subtree: true });
    }

    // C. Lightweight Enemy Row shield-break & low-HP hook (childList only + RAF throttle — NO expensive style attribute observation!)
    const enemyRow = document.getElementById('enemy-row');
    let prevShieldCount = 0;
    const syncEnemyDangerStates = () => {
      if (!enemyRow) return;
      const shields = enemyRow.querySelectorAll('.tos-skill-ico-wrap').length;
      if (prevShieldCount > 0 && shields < prevShieldCount) {
        const fig = enemyRow.querySelector('.enemy-figure, .enemy-card');
        juice.playShieldBreak(fig || enemyRow, 'gold');
        if (NS.Achievements) NS.Achievements.bumpStat('shieldBreaks', 1, 'add');
      }
      prevShieldCount = shields;
      enemyRow.querySelectorAll('.enemy-hp-fill').forEach((bar) => {
        const w = parseFloat(bar.style.width || '100');
        bar.classList.toggle('is-low-danger', !isNaN(w) && w > 0 && w <= 30);
      });
    };
    NS._syncEnemyDangerStates = syncEnemyDangerStates;
    if (enemyRow && typeof MutationObserver !== 'undefined') {
      let enemySyncPending = false;
      const obsEnemy = new MutationObserver(() => {
        if (enemySyncPending) return;
        enemySyncPending = true;
        requestAnimationFrame(() => {
          enemySyncPending = false;
          syncEnemyDangerStates();
        });
      });
      obsEnemy.observe(enemyRow, { childList: true });
    }

    // D. Hook board.transformOrbs to emit Ripple Sparkles!
    const tryHookGameMethods = () => {
      const g = getGame();
      if (!g) {
        setTimeout(tryHookGameMethods, 400);
        return;
      }

      if (g.board && typeof g.board.transformOrbs === 'function' && !g.board._juiceHooked) {
        const origTransform = g.board.transformOrbs.bind(g.board);
        g.board.transformOrbs = async function (...args) {
          const res = await origTransform(...args);
          try {
            const cells = [];
            document.querySelectorAll('#orb-board .runestone').forEach((el, idx) => {
              if (idx % 2 === 0) {
                const r = el.getBoundingClientRect();
                if (r.width > 0) cells.push({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
              }
            });
            juice.playRippleFlash(cells.slice(0, 15), 'light');
          } catch {}
          return res;
        };
        g.board._juiceHooked = true;
      }

      // Hook party hero attack animation -> Fire Attack Volley Beams!
      if (typeof g._launchHeroAttackVfx === 'function' && !g._volleyHooked) {
        const origAtk = g._launchHeroAttackVfx.bind(g);
        g._launchHeroAttackVfx = function (fromEl, enemyId, hero, style, isWeak, isAoE) {
          try {
            const targetEl = document.querySelector(`[data-enemy-id="${enemyId}"]`) || document.querySelector('#enemy-row .enemy-figure, #enemy-row .enemy-card');
            if (fromEl && targetEl) {
              juice.fireAttackVolley(fromEl, targetEl, (hero && hero.element) || 'light', !!isWeak);
            }
          } catch {}
          return origAtk(fromEl, enemyId, hero, style, isWeak, isAoE);
        };
        g._volleyHooked = true;
      }

      // Hook dragon resonance launch -> apply Armed Leader Craft Active Burst Effect!
      if (typeof g.startResonanceMinigame === 'function' && !g._craftActiveHooked) {
        const origRes = g.startResonanceMinigame.bind(g);
        g.startResonanceMinigame = function (...args) {
          try {
            const leaderCraftId = Array.isArray(g.teamCrafts) ? g.teamCrafts[0] : null;
            const activeEff = leaderCraftId && NS.CRAFT_ACTIVE_EFFECTS && NS.CRAFT_ACTIVE_EFFECTS[leaderCraftId];
            if (activeEff && NS.CardAscension) {
              const lv = NS.CardAscension.getCraftLevel(leaderCraftId);
              const mult = NS.CardAscension.getCraftMultiplier(leaderCraftId);
              if (g.log) g.log(`龍刻爆發【${activeEff.name} Lv.${lv}】：${activeEff.desc}`, 'gold');
              if (activeEff.healPct && typeof g.maxHp === 'number' && typeof g.hp === 'number') {
                g.hp = Math.min(g.maxHp, Math.round(g.hp + g.maxHp * activeEff.healPct));
                if (typeof g._updateHpBar === 'function') g._updateHpBar();
              }
              const roster = Array.isArray(g.heroes) ? g.heroes : (Array.isArray(g.party) ? g.party : null);
              if (activeEff.cdReduce && roster) {
                roster.forEach((h) => { if (h && h.cd > 0) h.cd = Math.max(0, h.cd - activeEff.cdReduce); });
                if (typeof g._renderParty === 'function') g._renderParty();
              }
              if (g.buffs) {
                if (activeEff.atkBoost) g.buffs.teamAtkBoost = Math.max(g.buffs.teamAtkBoost || 1, activeEff.atkBoost * (1 + (mult - 1) * 0.2));
                if (activeEff.defBreak) g.buffs.ignoreDef = true;
                if (activeEff.ignoreShields) g.buffs.ignoreAllShields = true;
                if (activeEff.moveTime) g.buffs.timeBonus = Math.max(g.buffs.timeBonus || 0, activeEff.moveTime);
                if (activeEff.shieldPct) g.buffs.damageReduction = Math.max(g.buffs.damageReduction || 0, activeEff.shieldPct);
                if (activeEff.comboAdd) g.buffs.bonusCombo = (g.buffs.bonusCombo || 0) + activeEff.comboAdd;
              }
              if (Array.isArray(g.enemies)) {
                if (activeEff.delayTurns) {
                  g.enemies.forEach((e) => { if (e && e.alive) e.cd = (e.cd || 1) + activeEff.delayTurns; });
                }
                if (activeEff.nukeDmg) {
                  const dmg = Math.round(activeEff.nukeDmg * mult);
                  g.enemies.forEach((e) => {
                    if (e && e.alive) {
                      e.hp = Math.max(1, e.hp - dmg);
                    }
                  });
                }
                if (typeof g._renderEnemies === 'function') g._renderEnemies();
              }
            }
          } catch {}
          return origRes(...args);
        };
        g._craftActiveHooked = true;
      }

      // Track equipped title from Achievements
      if (NS.Achievements) {
        const pill = document.getElementById('hub-title-pill');
        const t = NS.Achievements.getState().equippedTitle;
        if (pill && t) pill.textContent = t;
      }

      // Hook real _showResultModal(isVictory) -> trial/rift rewards & achievement milestones!
      if (typeof g._showResultModal === 'function' && !g._metaWinHooked) {
        const origResModal = g._showResultModal.bind(g);
        g._showResultModal = function (isVictory) {
          try {
            if (isVictory) {
              if (NS._pendingTrialKind && NS.DailyTrials) {
                const rw = NS.DailyTrials.recordTrialWin(NS._pendingTrialKind);
                if (rw.magicStones > 0) {
                  g.magicStones = (g.magicStones || 0) + rw.magicStones;
                  if (g._saveMagicStones) g._saveMagicStones();
                  if (g._updateBackpackBadges) g._updateBackpackBadges();
                }
                if (g.log) {
                  g.log(`試煉通關獎勵：魔法石 +${rw.magicStones}・昇華魂石 +${rw.stones}・龍刻熔石 +${rw.craftMats}`, 'gold');
                }
                NS._pendingTrialKind = null;
              }
              if (NS.Achievements) {
                const clearedCnt = g.clearedChapters ? Object.keys(g.clearedChapters).length : 0;
                NS.Achievements.bumpStat('maxStage', clearedCnt, 'max');
                if (g.towerBestFloor) NS.Achievements.bumpStat('towerBest', g.towerBestFloor, 'max');
              }
              syncMetaBadgeCounts();
            } else {
              NS._pendingTrialKind = null;
            }
          } catch {}
          return origResModal(isVictory);
        };
        g._metaWinHooked = true;
      }
    };
    tryHookGameMethods();
  }

  // -------------------------------------------------------------------
  // 3. Hub Meta Ribbon (Daily Trials / Ascension / Craft Forge / Achievements)
  // -------------------------------------------------------------------
  function syncMetaBadgeCounts() {
    const g = getGame();
    const achDot = document.getElementById('hmr-ach-dot');
    if (achDot && NS.Achievements) {
      const cnt = NS.Achievements.getClaimableCount(g);
      achDot.textContent = String(cnt);
      achDot.classList.toggle('hidden', cnt <= 0);
    }
    const trialDot = document.getElementById('hmr-trial-dot');
    if (trialDot && NS.DailyTrials) {
      const t = NS.DailyTrials.getTodayTrial();
      const r = NS.DailyTrials.getWeeklyRift();
      const rem = (!t.clearedToday ? 1 : 0) + (!r.clearedThisWeek ? 1 : 0);
      trialDot.textContent = String(rem);
      trialDot.classList.toggle('hidden', rem <= 0);
    }
  }

  function renderUtilityFrame(titleText, bodyHtml) {
    const modal = document.getElementById('hub-utility-modal');
    const title = document.getElementById('hum-title');
    const body = document.getElementById('hum-body');
    if (!modal || !title || !body) return;
    title.innerHTML = titleText;
    body.innerHTML = bodyHtml;
    modal.classList.remove('hidden');
    if (NS.sound && NS.sound.starClick) NS.sound.starClick();
  }

  function openDailyTrialsModal() {
    if (!NS.DailyTrials || !NS.CardAscension) return;
    const g = getGame();
    const t = NS.DailyTrials.getTodayTrial();
    const r = NS.DailyTrials.getWeeklyRift();
    const stones = NS.CardAscension.getStones();
    const mats = NS.CardAscension.getCraftMats();

    const raidRec = NS.BossRaidChallenge ? NS.BossRaidChallenge.getRecord() : null;
    const towerBestF = (g && g.towerBestFloor) ? g.towerBestFloor : 0;
    const maxTowerF = NS.TOWER_MAX_FLOORS || 30;
    const html = `
      <div class="meta-res-bar">
        <span><img src="assets/ui_common/sort_ascend.webp?v=${V}" alt="" />昇華魂石 <b>${stones}</b></span>
        <span><img src="assets/craft_icons/craft_dragonfang.webp?v=${V}" alt="" />龍刻熔石 <b>${mats}</b></span>
      </div>
      <div class="meta-card is-claimable cny-hub-feature">
        <div class="meta-card-head">
          <strong>🏮 《天官賜福・十層寶塔》新春高難 10 連戰副本</strong>
          <span class="meta-badge">${NS.CnyEvent ? `${Object.keys(NS.CnyEvent.getClears()).length}/10 大關` : '高難賀歲'}</span>
        </div>
        <small>10 大關 × 10 小關極限試煉！10 位中國神明（含 7 位黑金主神）＋年獸王全部「單體強敵」鎮守，擊破各約 30% 機率隨機掉卡！</small>
        <div class="meta-card-foot">
          <small>第 10 關【滅世年獸王 → 黑金・玉皇大帝】雙血條終焉決戰！</small>
          <button type="button" class="gothic-btn gold-btn meta-act-btn" id="btn-open-cny-event">進入新春關卡</button>
        </div>
      </div>
      <div class="meta-card is-claimable">
        <div class="meta-card-head">
          <strong><img src="assets/victory_ui/vic_ico_crossed_swords.webp?v=${V}" alt="" />星穹創世魔像・5回合極限打樁</strong>
          <span class="meta-badge">${raidRec && raidRec.bestTotal > 0 ? `最高 ${raidRec.bestTier.label}` : '終局試刀'}</span>
        </div>
        <small>不死木樁 5 回合全開爆發飆傷害！歷史最高：<b>${raidRec ? raidRec.bestTotal.toLocaleString() : '0'}</b>（單回合極限：${raidRec ? raidRec.bestTurn.toLocaleString() : '0'}）</small>
        <div class="meta-card-foot">
          <small>${raidRec && raidRec.weeklyClaimed ? '本週段位獎已領・可隨時刷新紀錄' : '每週首次達 EX 創世級最高 +8 魔法石＋5 魂石！'}</small>
          <button type="button" class="gothic-btn gold-btn meta-act-btn" id="btn-launch-boss-raid">立即打樁</button>
        </div>
      </div>
      <div class="meta-card is-claimable">
        <div class="meta-card-head">
          <strong><img src="assets/ui_common/ico_trophy.webp?v=${V}" alt="" />無盡星穹塔（Roguelike ${maxTowerF} 層）</strong>
          <span class="meta-badge">最高 ${towerBestF}/${maxTowerF}F</span>
        </div>
        <small>每層通關三選一 24 種逆天神級聖遺物，打造無限開技／嗜血狂戰／十連星爆流派！</small>
        <div class="meta-card-foot">
          <small>每 5 層魔王關加贈大量魔法石、昇華魂石與龍刻熔石！</small>
          <button type="button" class="gothic-btn gold-btn meta-act-btn" id="btn-launch-endless-tower">挑戰星穹塔</button>
        </div>
      </div>
      <div class="meta-card ${t.clearedToday ? 'is-done' : 'is-claimable'}">
        <div class="meta-card-head">
          <strong><img src="assets/ui_common/ico_calendar.webp?v=${V}" alt="" />${t.title}</strong>
          <span class="meta-badge">${t.clearedToday ? '今日已通關' : '首通雙倍'}</span>
        </div>
        <small>獎勵：${t.rewardDesc}（第 2 波 100% 出現黃金魂石史萊姆！）</small>
        <div class="meta-card-foot">
          <small>推薦挑戰關卡：第 ${t.stageId} 關（屬性 +35% 攻特化）</small>
          <button type="button" class="gothic-btn gold-btn meta-act-btn" id="btn-launch-daily-trial">${t.clearedToday ? '再次挑戰' : '立即出戰'}</button>
        </div>
      </div>
      <div class="meta-card ${r.clearedThisWeek ? 'is-done' : 'is-claimable'}">
        <div class="meta-card-head">
          <strong><img src="assets/ui_common/ico_warn.webp?v=${V}" alt="" />${r.title}</strong>
          <span class="meta-badge">${r.clearedThisWeek ? '本週已制霸' : '每週裂隙'}</span>
        </div>
        <small>本週實裝詞綴：${r.affixes.map((a) => `【${a.name}】${a.desc}`).join(' ／ ')}</small>
        <div class="meta-card-foot">
          <small>獎勵：魔法石 +${r.rewards.magicStones}・魂石 +${r.rewards.stones}・熔石 +${r.rewards.craftMats}</small>
          <button type="button" class="gothic-btn gold-btn meta-act-btn" id="btn-launch-weekly-rift">${r.clearedThisWeek ? '重溫挑戰' : '挑戰裂隙'}</button>
        </div>
      </div>
    `;
    renderUtilityFrame(`<img class="ui-btn-ai-ico" src="assets/ui_common/ico_calendar.webp?v=${V}" alt="" />試煉・裂隙・30層塔・打樁`, html);

    const launch = (kind, stageId) => {
      NS._pendingTrialKind = kind;
      NS._activeDailyTrial = kind === 'daily' ? t : null;
      NS._activeRiftAffixes = kind === 'rift' ? (r.affixes || []) : null;
      const modal = document.getElementById('hub-utility-modal');
      if (modal) modal.classList.add('hidden');
      const hub = document.getElementById('chapter-modal');
      if (hub) hub.classList.add('hidden');
      if (g && typeof g.startStage === 'function') {
        const total = Math.max(1, Math.min(100, Number(stageId || 10)));
        const chIdx = Math.floor((total - 1) / 10);
        const stIdx = (total - 1) % 10;
        g.startStage(chIdx, stIdx, false);
      }
    };
    const bCny = document.getElementById('btn-open-cny-event');
    const bRaid = document.getElementById('btn-launch-boss-raid');
    const bTower = document.getElementById('btn-launch-endless-tower');
    const b1 = document.getElementById('btn-launch-daily-trial');
    const b2 = document.getElementById('btn-launch-weekly-rift');
    if (bCny) bCny.addEventListener('click', openCnyEventModal);
    if (bRaid) {
      bRaid.addEventListener('click', () => {
        const modal = document.getElementById('hub-utility-modal');
        if (modal) modal.classList.add('hidden');
        const hub = document.getElementById('chapter-modal');
        if (hub) hub.classList.add('hidden');
        if (g && typeof g.startBossRaidChallenge === 'function') g.startBossRaidChallenge();
      });
    }
    if (bTower) {
      bTower.addEventListener('click', () => {
        const modal = document.getElementById('hub-utility-modal');
        if (modal) modal.classList.add('hidden');
        const hub = document.getElementById('chapter-modal');
        if (hub) hub.classList.add('hidden');
        if (g && typeof g.startEndlessTower === 'function') g.startEndlessTower();
      });
    }
    if (b1) b1.addEventListener('click', () => launch('daily', t.stageId));
    if (b2) b2.addEventListener('click', () => launch('rift', r.stageId));
  }

  function getBackpackOwnedCount(g, cid) {
    if (!g) return 1;
    const bp = Array.isArray(g.backpack) ? g.backpack.find((c) => c && c.cardId === cid) : null;
    const bpCnt = bp ? Number(bp.count || 0) : 0;
    const unlocked = g.unlockedCards && g.unlockedCards.has(cid) ? 1 : 0;
    return Math.max(unlocked, unlocked + Math.max(0, bpCnt - 1), bpCnt);
  }

  function openAscensionModal() {
    if (!NS.CardAscension) return;
    const g = getGame();
    const stones = NS.CardAscension.getStones();
    const teamIds = (g && Array.isArray(g.teamIds)) ? g.teamIds : [];
    const cardsHtml = teamIds.map((cid, idx) => {
      const card = NS.CARD_CATALOG && NS.CARD_CATALOG[cid];
      if (!card) return '';
      const curTier = NS.CardAscension.getTier(cid);
      const next = NS.CardAscension.getNextTierInfo(cid);
      const owned = getBackpackOwnedCount(g, cid);
      const dups = Math.max(0, owned - 1);
      return `
        <div class="meta-card ${curTier >= 4 ? 'is-done' : ''}">
          <div class="meta-card-head">
            <strong><img src="assets/ui_common/sort_ascend.webp?v=${V}" alt="" />#${idx + 1} ${card.shortName || card.name}</strong>
            <span class="meta-badge">${curTier >= 4 ? '昇華 IV（滿階）' : `昇華 ${curTier} / 4`}</span>
          </div>
          <small>${next ? `下一階【${next.label}】：${next.desc}（需魂石 ${next.stoneCost}${next.dupCost ? `・重複卡 ${next.dupCost} 或多付 ${next.dupCost * 4} 魂石` : ''}）` : '已解鎖全部 4 階昇華突破榮光！'}</small>
          <div class="meta-card-foot">
            <small>持有數量：${owned} 張（可用重複：${dups}）</small>
            ${next ? `<button type="button" class="gothic-btn gold-btn meta-act-btn" data-asc-card="${cid}">突破 ${next.label}</button>` : `<span class="meta-badge">MAX</span>`}
          </div>
        </div>
      `;
    }).join('');

    const html = `
      <div class="meta-res-bar">
        <span><img src="assets/ui_common/sort_ascend.webp?v=${V}" alt="" />可用昇華魂石 <b>${stones}</b></span>
      </div>
      ${cardsHtml || '<small>請先編組隊伍成員</small>'}
    `;
    renderUtilityFrame(`<img class="ui-btn-ai-ico" src="assets/ui_common/sort_ascend.webp?v=${V}" alt="" />隊伍昇華突破（I～IV 階）`, html);

    document.querySelectorAll('[data-asc-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.ascCard;
        const countProxy = { [cid]: getBackpackOwnedCount(g, cid) };
        const res = NS.CardAscension.tryAscend(cid, countProxy);
        if (!res.ok) {
          if (NS.showToast) NS.showToast(res.reason || '無法昇華突破', 'warn');
          return;
        }
        if (res.dupUsed > 0 && g && Array.isArray(g.backpack)) {
          const bp = g.backpack.find((c) => c && c.cardId === cid);
          if (bp) {
            bp.count = Math.max(0, Number(bp.count || 0) - res.dupUsed);
            if (bp.count <= 0) g.backpack = g.backpack.filter((c) => c !== bp);
            if (g._saveBackpack) g._saveBackpack();
          }
        }
        if (NS.sound && NS.sound.fusionSuccess) NS.sound.fusionSuccess();
        if (g && g._applyTeamChange) g._applyTeamChange();
        if (g && g._writeSaveSlot) g._writeSaveSlot();
        syncMetaBadgeCounts();
        openAscensionModal();
      });
    });
  }

  let craftForgeFilter = 'all';

  function openCraftForgeModal() {
    if (!NS.CardAscension || !Array.isArray(NS.ARMED_DRAGON_CRAFTS)) return;
    const mats = NS.CardAscension.getCraftMats();
    const elMetaMap = NS.CRAFT_ELEMENT_META || {
      all: { label: '全部', color: '#e2e8f0' },
      water: { label: '水屬', color: '#38bdf8' },
      fire: { label: '火屬', color: '#fb7185' },
      wood: { label: '木屬', color: '#4ade80' },
      light: { label: '光屬', color: '#fde047' },
      dark: { label: '暗屬', color: '#c084fc' },
      neutral: { label: '通用', color: '#cbd5e1' }
    };
    const filterBar = ['all', 'water', 'fire', 'wood', 'light', 'dark', 'neutral'].map((fk) => {
      const m = elMetaMap[fk];
      const cnt = fk === 'all'
        ? NS.ARMED_DRAGON_CRAFTS.length
        : NS.ARMED_DRAGON_CRAFTS.filter((c) => (c.element || 'neutral') === fk).length;
      return `<button type="button" class="tb-craft-filter-btn ${craftForgeFilter === fk ? 'is-active' : ''}" data-forge-filter="${fk}" style="--fcol:${m.color}">${m.label}<span>${cnt}</span></button>`;
    }).join('');
    const shown = craftForgeFilter === 'all'
      ? NS.ARMED_DRAGON_CRAFTS
      : NS.ARMED_DRAGON_CRAFTS.filter((c) => (c.element || 'neutral') === craftForgeFilter);
    const listHtml = shown.map((c) => {
      const lv = NS.CardAscension.getCraftLevel(c.id);
      const act = NS.CRAFT_ACTIVE_EFFECTS && NS.CRAFT_ACTIVE_EFFECTS[c.id];
      const cost = lv === 1 ? 3 : lv === 2 ? 6 : 0;
      const elKey = c.element || 'neutral';
      const elMeta = elMetaMap[elKey] || elMetaMap.neutral;
      return `
        <div class="meta-card ${lv >= 3 ? 'is-done' : ''}">
          <div class="meta-card-head">
            <strong>${c.glyph || ''}${c.name}<span class="craft-lv-pill">Lv.${lv}</span>${elKey !== 'neutral' ? `<em class="tbc-el-tag" style="--fcol:${elMeta.color}">${elMeta.label.slice(0, 1)}</em>` : ''}</strong>
            <span class="meta-badge">${c.short}</span>
          </div>
          <small>裝備效果：${c.statsText}（目前倍率 ×${NS.CardAscension.getCraftMultiplier(c.id)}）</small>
          ${act ? `<small style="color:#bae6fd">滿能主動【${act.name}】：${act.desc}</small>` : ''}
          <div class="meta-card-foot">
            <small>${lv < 3 ? `升級需龍刻熔石 ${cost} 顆` : '已鍛造至最高神匠 Lv.3'}</small>
            ${lv < 3 ? `<button type="button" class="gothic-btn gold-btn meta-act-btn" data-upgrade-craft="${c.id}">熔煉 Lv.${lv + 1}</button>` : `<span class="meta-badge">MAX</span>`}
          </div>
        </div>
      `;
    }).join('');

    const html = `
      <div class="meta-res-bar">
        <span><img src="assets/craft_icons/craft_dragonfang.webp?v=${V}" alt="" />可用龍刻熔石 <b>${mats}</b>｜共 <b>${NS.ARMED_DRAGON_CRAFTS.length}</b> 件</span>
      </div>
      <div class="tb-craft-filter-bar" style="margin-bottom:8px;">${filterBar}</div>
      ${listHtml}
    `;
    renderUtilityFrame(`<img class="ui-btn-ai-ico" src="assets/craft_icons/craft_excalibur.webp?v=${V}" alt="" />武裝龍刻鍛造・主動技`, html);

    document.querySelectorAll('[data-forge-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (NS.sound && NS.sound.starClick) NS.sound.starClick();
        craftForgeFilter = btn.dataset.forgeFilter || 'all';
        openCraftForgeModal();
      });
    });

    document.querySelectorAll('[data-upgrade-craft]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = NS.CardAscension.upgradeCraft(btn.dataset.upgradeCraft);
        if (!res.ok) {
          if (NS.showToast) NS.showToast(res.reason || '升級失敗', 'warn');
          return;
        }
        if (NS.sound && NS.sound.fusionSuccess) NS.sound.fusionSuccess();
        const g = getGame();
        if (g && g._applyTeamChange) g._applyTeamChange();
        syncMetaBadgeCounts();
        openCraftForgeModal();
      });
    });
  }

  function openAchievementsModal() {
    if (!NS.Achievements) return;
    const g = getGame();
    const list = NS.Achievements.getAllWithProgress(g);
    const equipped = NS.Achievements.getState().equippedTitle;
    const rowsHtml = list.map((a) => `
      <div class="meta-card ${a.claimable ? 'is-claimable' : a.claimed ? 'is-done' : ''}">
        <div class="meta-card-head">
          <strong><img src="assets/ui_common/ico_trophy.webp?v=${V}" alt="" />${a.title}</strong>
          <span class="meta-badge">${a.group}・${Math.min(a.cur, a.target)}/${a.target}</span>
        </div>
        <small>${a.desc}（獎：魔法石+${a.magic} / 魂石+${a.stones} / 熔石+${a.craftMats}）</small>
        <div class="meta-card-foot">
          ${a.done
            ? `<button type="button" class="gothic-btn secondary-btn meta-act-btn" data-equip-title="${a.title}">${equipped === a.title ? '使用中稱號' : '裝備稱號'}</button>`
            : '<small>尚未達成</small>'}
          ${a.claimable
            ? `<button type="button" class="gothic-btn gold-btn meta-act-btn" data-claim-ach="${a.id}">領取獎勵</button>`
            : a.claimed ? '<span class="meta-badge">已領取</span>' : ''}
        </div>
      </div>
    `).join('');

    renderUtilityFrame(`<img class="ui-btn-ai-ico" src="assets/ui_common/ico_trophy.webp?v=${V}" alt="" />榮譽成就與稱號`, rowsHtml);

    document.querySelectorAll('[data-claim-ach]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = NS.Achievements.claim(btn.dataset.claimAch, g);
        if (res.ok && NS.sound && NS.sound.cardDrop) NS.sound.cardDrop();
        syncMetaBadgeCounts();
        openAchievementsModal();
      });
    });
    document.querySelectorAll('[data-equip-title]').forEach((btn) => {
      btn.addEventListener('click', () => {
        NS.Achievements.equipTitle(btn.dataset.equipTitle);
        if (NS.sound && NS.sound.starClick) NS.sound.starClick();
        openAchievementsModal();
      });
    });
  }

  function openCnyEventModal() {
    if (!NS.CNY_EVENT_STAGES || !NS.CnyEvent) return;
    const g = getGame();
    const clears = NS.CnyEvent.getClears();
    const clearedCnt = NS.CNY_EVENT_STAGES.filter((st) => !!clears[st.id]).length;
    const totalStages = NS.CNY_EVENT_STAGES.length;
    const stageCards = NS.CNY_EVENT_STAGES.map((st) => {
      const done = !!clears[st.id];
      const rewardCard = NS.CARD_CATALOG && NS.CARD_CATALOG[st.rewardCardId];
      const thumb = rewardCard ? (NS.getCardThumbUrl ? NS.getCardThumbUrl(rewardCard.portrait) : rewardCard.portrait) : '';
      const diffBadge = st.diffTag ? `<span class="meta-badge" style="background:rgba(185,28,28,0.85);color:#fef08a;margin-right:4px;">${st.diffTag}</span>` : '';
      return `
        <div class="meta-card cny-stage-card ${done ? 'is-done' : 'is-claimable'}">
          <div class="meta-card-head">
            <strong>${st.title}</strong>
            <span>${diffBadge}<span class="meta-badge">${done ? '✓ 已首通' : `第 ${st.order}/${totalStages} 關`}</span></span>
          </div>
          <small>${st.subtitle}</small>
          <div class="meta-card-foot cny-stage-foot">
            <div class="cny-reward-chip">
              ${thumb ? `<img src="${thumb}?v=20261231_254" alt="" />` : ''}
              <span>${st.rewardLabel}</span>
            </div>
            <button type="button" class="gothic-btn gold-btn meta-act-btn" data-launch-cny="${st.id}">${done ? '再次挑戰' : '立即出戰'}</button>
          </div>
        </div>
      `;
    }).join('');

    const html = `
      <div class="cny-event-banner">
        <strong>🏮 天官賜福・十神終局 10 大關 × 10 連戰（共 100 波）</strong>
        <p>全面升級 <b>10 大關 × 10 小關（Wave 1/10～10/10）</b>超高難終局副本！前 9 波由 <b>10 大中國神兵／鬼神（25%～35% 掉卡）</b>與專屬單體小魔王把關，第 10 波直面 <b>10 位中國神明雙血條大魔王（30% 隨機掉卡，進王關切換新春魔王交響曲）</b>！大關 3／7 固定必遇且全關卡 40% 奇遇亂入頂級練等神獸 <b>🐑【金福羊】</b>！</p>
        <div class="cny-progress-pill">制霸進度：<b>${clearedCnt} / ${totalStages} 大關</b>（制霸大關 10 或全破 10 關獲稱號「天官賜福・歲除英雄」＋海量魔法石＆魂石）</div>
      </div>
      ${stageCards}
    `;
    renderUtilityFrame('🏮 《歲除迎神錄》新春十神終局 10 大關', html);
    document.querySelectorAll('[data-launch-cny]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.launchCny;
        const modal = document.getElementById('hub-utility-modal');
        if (modal) modal.classList.add('hidden');
        const hub = document.getElementById('chapter-modal');
        if (hub) hub.classList.add('hidden');
        if (NS.bgm && NS.bgm.enabled) NS.bgm.unlockAndStart();
        if (g && typeof g.startSpecialStage === 'function') {
          g.startSpecialStage(sid);
        }
      });
    });
  }

  function injectMetaRibbon() {
    const mapView = document.getElementById('hub-view-map');
    if (!mapView || document.getElementById('hub-meta-ribbon')) return;
    const extraCount = (NS.SeriesEngine && typeof NS.SeriesEngine.listPackIds === 'function')
      ? NS.SeriesEngine.listPackIds().length
      : 0;
    const totalSeries = 1 + extraCount;
    const entryLabel = extraCount > 0 ? `✦資料片(${totalSeries})` : '🏮新春神祇';
    const entryTitle = extraCount > 0 ? '點擊選擇：新春神祇 ／ 諸神黃昏・北歐神話等限定資料片' : '天官賜福・新春神祇賀歲典藏';
    const bar = document.createElement('div');
    bar.id = 'hub-meta-ribbon';
    bar.className = 'hub-meta-ribbon';
    bar.setAttribute('aria-label', '資料片、試煉、昇華、龍刻與成就快捷列');
    bar.innerHTML = `
      <button type="button" class="hmr-chip is-cny-festive" id="btn-meta-cny" title="${entryTitle}">${entryLabel}${extraCount > 0 ? '<em class="hmr-dot">NEW</em>' : ''}</button>
      <button type="button" class="hmr-chip" id="btn-meta-trials"><img src="assets/ui_common/ico_calendar.webp?v=${V}" alt="" />每日裂隙<em id="hmr-trial-dot" class="hmr-dot hidden">1</em></button>
      <button type="button" class="hmr-chip" id="btn-meta-ascend"><img src="assets/ui_common/sort_ascend.webp?v=${V}" alt="" />昇華突破</button>
      <button type="button" class="hmr-chip" id="btn-meta-forge"><img src="assets/craft_icons/craft_excalibur.webp?v=${V}" alt="" />龍刻鍛造</button>
      <button type="button" class="hmr-chip" id="btn-meta-ach"><img src="assets/ui_common/ico_trophy.webp?v=${V}" alt="" />榮譽成就<em id="hmr-ach-dot" class="hmr-dot hidden">0</em></button>
    `;
    mapView.insertBefore(bar, mapView.firstChild);

    bar.querySelector('#btn-meta-cny').addEventListener('click', () => {
      if (NS.SeriesEngine && typeof NS.SeriesEngine.listPackIds === 'function' && NS.SeriesEngine.listPackIds().length > 0) {
        NS.SeriesEngine.openHubSeriesDrawer(() => {
          if (NS.CnyPagodaMap && typeof NS.CnyPagodaMap.open === 'function') NS.CnyPagodaMap.open(undefined, true);
          else openCnyEventModal();
        });
      } else if (NS.CnyPagodaMap && typeof NS.CnyPagodaMap.open === 'function') {
        NS.CnyPagodaMap.open();
      } else {
        openCnyEventModal();
      }
    });
    bar.querySelector('#btn-meta-trials').addEventListener('click', openDailyTrialsModal);
    bar.querySelector('#btn-meta-ascend').addEventListener('click', openAscensionModal);
    bar.querySelector('#btn-meta-forge').addEventListener('click', openCraftForgeModal);
    bar.querySelector('#btn-meta-ach').addEventListener('click', openAchievementsModal);
    syncMetaBadgeCounts();
  }

  // Expose API cleanly
  NS.MetaHub = {
    openCnyEvent: () => {
      if (NS.CnyPagodaMap && typeof NS.CnyPagodaMap.open === 'function') NS.CnyPagodaMap.open();
      else openCnyEventModal();
    },
    openCnyListModal: openCnyEventModal,
    openDailyTrials: openDailyTrialsModal,
    openAscension: openAscensionModal,
    openCraftForge: openCraftForgeModal,
    openAchievements: openAchievementsModal,
    syncBadges: syncMetaBadgeCounts
  };

  function boot() {
    bindSettingsV2();
    bindBattleJuice();
    injectMetaRibbon();
    setTimeout(syncMetaBadgeCounts, 1200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.AetherSpire);
