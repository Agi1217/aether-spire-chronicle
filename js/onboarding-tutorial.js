/* =====================================================================
   Aether Spire - Onboarding Tutorial & Progressive Feature Unlock
   (v=20261228_236)
   - New-player Tutorial Choice Modal ("進入新手導引" / "跳過直接冒險")
   - Dedicated 2-Wave Interactive Tutorial Stage ("special_tutorial")
     with live non-blocking Coach Bar & +5 Magic Stone reward
   - Progressive Feature Unlocks (0 clears: 冒險 + 隊伍 + 圖鑑):
       * 1 main-story clear -> 解鎖「抽卡壇 (gacha)」
       * 2 main-story clears -> 解鎖「融合 / 背包 (bag)」
       * 3 main-story clears -> 解鎖「每日任務 (quests)」
   - Veteran saves (>=3 clears or >12 unlocked cards) stay 100% unlocked!
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const TUT_STATE_KEY = 'aether_tutorial_state_v1';
  const UNLOCK_REQS = {
    gacha:  { need: 1, label: '抽卡壇', badge: '1關解鎖' },
    bag:    { need: 2, label: '融合背包', badge: '2關解鎖' },
    quests: { need: 3, label: '每日任務', badge: '3關解鎖' }
  };

  function readState() {
    try {
      const raw = localStorage.getItem(TUT_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {}
    return { prompted: false, completed: false, skipped: false, announced: {} };
  }

  function writeState(st) {
    try {
      localStorage.setItem(TUT_STATE_KEY, JSON.stringify(st));
      if (NS.saveVault && typeof NS.saveVault.backupNow === 'function') {
        NS.saveVault.backupNow(false);
      }
    } catch (_) {}
  }

  function countMainStoryClears(game) {
    const cleared = (game && game.clearedChapters) || {};
    let n = 0;
    Object.keys(cleared).forEach((k) => {
      if (!cleared[k]) return;
      if (k.startsWith('special_')) return;
      n++;
    });
    return n;
  }

  function isVeteranBypass(game) {
    if (!game) return false;
    const cleared = countMainStoryClears(game);
    if (cleared >= 3) return true;
    const unlockedCount = game.unlockedCards ? game.unlockedCards.size : 0;
    return unlockedCount > 12;
  }

  function isFeatureUnlocked(feature, game) {
    const rule = UNLOCK_REQS[feature];
    if (!rule) return true;
    if (isVeteranBypass(game)) return true;
    return countMainStoryClears(game) >= rule.need;
  }

  function showToast(msg, tone = 'gold') {
    if (typeof document === 'undefined') return;
    let el = document.getElementById('onboarding-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'onboarding-toast';
      el.className = 'onboarding-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = `onboarding-toast is-visible is-${tone}`;
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('is-visible'), 3600);
  }

  // Register the 2-wave beginner tutorial stage inside NS.SPECIAL_STAGES
  function registerTutorialStage() {
    NS.SPECIAL_STAGES = NS.SPECIAL_STAGES || {};
    const slimeCard = (NS.CARD_CATALOG && NS.CARD_CATALOG.card_slime_king) || null;
    const dragonCard = (NS.CARD_CATALOG && NS.CARD_CATALOG.card_emerald_dragon) || null;
    const slimePortrait = (slimeCard && slimeCard.portrait) || 'assets/CG-cutout/mob_slime_king_cg.webp';
    const dragonPortrait = (dragonCard && dragonCard.portrait) || 'assets/CG-cutout/mob_dragon_emerald_cg.webp';

    NS.SPECIAL_STAGES.special_tutorial = {
      id: 'special_tutorial',
      bgTheme: 'dawn',
      title: '新手導引關卡・轉珠與技能教學',
      shortTitle: '新手導引',
      isBossStage: false,
      isSpecial: true,
      isTutorial: true,
      clearExp: 400,
      firstClearStones: 5,
      repeatClearStones: 0,
      waves: [
        {
          waveNum: 1,
          title: '導引 1/2：基礎轉珠連擊',
          subtitle: '按住任意符石滑動，連成 3 顆同色即可發動攻擊！',
          enemies: [
            {
              id: 'tut_w1_slime',
              cardId: 'card_slime_king',
              name: '訓練史萊姆王',
              race: '導引魔物',
              element: 'water',
              hp: 4500,
              atk: 220,
              def: 0,
              cdMax: 3,
              cd: 3,
              portrait: slimePortrait,
              desc: '溫和的新手訓練魔物，用來練習滑動轉珠與 3 消攻擊！'
            }
          ]
        },
        {
          waveNum: 2,
          title: '導引 2/2：連擊破盾與主動技',
          subtitle: '達成 2 Combo 以上破盾，並點擊發亮角色頭像試放絕招！',
          enemies: [
            {
              id: 'tut_w2_dragon',
              cardId: 'card_emerald_dragon',
              name: '導引守衛・翡翠幼龍',
              race: '導引古龍',
              element: 'wood',
              hp: 8500,
              atk: 320,
              def: 0,
              cdMax: 3,
              cd: 3,
              shield: { type: 'combo', minCombo: 2, label: '2+C 盾' },
              portrait: dragonPortrait,
              desc: '練習連出 2 Combo 以上擊碎護盾，體驗主動技爆發的爽快感！'
            }
          ]
        }
      ]
    };
  }

  function ensureChoiceModal() {
    let modal = document.getElementById('tutorial-choice-modal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'tutorial-choice-modal';
    modal.className = 'modal-backdrop tutorial-choice-backdrop hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', '新手導引選擇');
    modal.innerHTML = `
      <div class="gothic-modal tutorial-choice-card">
        <span class="tc-eyebrow">SUMMONER ONBOARDING</span>
        <h2 class="tc-title">歡迎來到《星穹聖塔》</h2>
        <p class="tc-desc">第一次踏入聖塔嗎？建議先體驗約 1 分鐘的<strong>新手導引關卡</strong>，快速掌握轉珠連擊、破盾與角色主動技（通關加贈 <strong>5 顆星穹魔法石</strong>）。</p>
        <div class="tc-roadmap" aria-label="功能解鎖進度">
          <div class="tc-step is-open"><b>初始開放</b><span>冒險・隊伍</span></div>
          <div class="tc-step"><b>通關 1 關</b><span>抽卡壇</span></div>
          <div class="tc-step"><b>通關 2 關</b><span>融合背包</span></div>
          <div class="tc-step"><b>通關 3 關</b><span>每日任務</span></div>
        </div>
        <div class="tc-actions">
          <button id="btn-tut-start" type="button" class="gothic-btn gold-btn tc-btn-primary">進入新手導引</button>
          <button id="btn-tut-skip" type="button" class="gothic-btn secondary-btn tc-btn-skip">跳過，直接冒險</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    return modal;
  }

  function removeCoachBar() {
    const bar = document.getElementById('tutorial-coach-bar');
    if (bar) bar.remove();
  }

  function ensureCoachBar(game) {
    const host = document.querySelector('#stage-frame .tos-battle-stage');
    if (!host) return null;
    let bar = document.getElementById('tutorial-coach-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'tutorial-coach-bar';
      bar.className = 'tutorial-coach-bar';
      bar.innerHTML = `
        <span class="tcb-badge">導引</span>
        <span id="tcb-text" class="tcb-text"></span>
        <button id="btn-tcb-skip" type="button" class="tcb-skip">跳過</button>
      `;
      host.appendChild(bar);
      const skipBtn = bar.querySelector('#btn-tcb-skip');
      if (skipBtn) {
        skipBtn.addEventListener('click', () => {
          const st = readState();
          st.prompted = true;
          st.skipped = true;
          writeState(st);
          removeCoachBar();
          if (game) {
            game.specialStageId = null;
            game.openHubModal('map');
          }
          showToast('已略過新手導引，隨時可開始第 1-1 關！');
        });
      }
    }
    return bar;
  }

  const onboarding = {
    resetForNewGame() {
      writeState({ prompted: false, completed: false, skipped: false, announced: {} });
    },

    isUnlocked(feature, game) {
      return isFeatureUnlocked(feature, game || NS.game);
    },

    guardFeature(feature, game) {
      const g = game || NS.game;
      if (isFeatureUnlocked(feature, g)) return true;
      const rule = UNLOCK_REQS[feature];
      const cur = countMainStoryClears(g);
      const left = Math.max(1, rule.need - cur);
      if (NS.sound && typeof NS.sound.shieldBlock === 'function') {
        try { NS.sound.shieldBlock(); } catch (_) {}
      }
      showToast(`再通關 ${left} 關主線即可解鎖【${rule.label}】（目前 ${cur}/${rule.need}）`, 'lock');
      return false;
    },

    syncHubLocks(game) {
      const g = game || NS.game;
      const targets = [
        { feature: 'gacha',  ids: ['hub-tab-gacha', 'btn-side-gacha'] },
        { feature: 'bag',    ids: ['hub-tab-bag', 'btn-side-bag'] },
        { feature: 'quests', ids: ['btn-hub-daily-quests', 'btn-hub-mail'] }
      ];
      targets.forEach(({ feature, ids }) => {
        const unlocked = isFeatureUnlocked(feature, g);
        const badgeText = UNLOCK_REQS[feature].badge;
        ids.forEach((id) => {
          const el = document.getElementById(id);
          if (!el) return;
          el.classList.toggle('is-prog-locked', !unlocked);
          let pill = el.querySelector('.prog-lock-pill');
          if (!unlocked) {
            if (!pill) {
              pill = document.createElement('span');
              pill.className = 'prog-lock-pill';
              el.appendChild(pill);
            }
            pill.textContent = badgeText;
          } else if (pill) {
            pill.remove();
          }
        });
      });
    },

    promptChoiceForNewPlayer(game, fallbackAction = 'map') {
      registerTutorialStage();
      const modal = ensureChoiceModal();
      modal.classList.remove('hidden');

      const btnStart = modal.querySelector('#btn-tut-start');
      const btnSkip = modal.querySelector('#btn-tut-skip');
      if (btnStart) {
        btnStart.onclick = () => {
          if (NS.sound && NS.sound.starClick) NS.sound.starClick();
          const st = readState();
          st.prompted = true;
          writeState(st);
          modal.classList.add('hidden');
          this.startTutorial(game);
        };
      }
      if (btnSkip) {
        btnSkip.onclick = () => {
          if (NS.sound && NS.sound.starClick) NS.sound.starClick();
          const st = readState();
          st.prompted = true;
          st.skipped = true;
          writeState(st);
          modal.classList.add('hidden');
          if (game) {
            if (game.titleScreenActive) {
              game._dismissTitleScreen(fallbackAction === 'adventure' ? 'map' : fallbackAction);
            } else {
              game.openHubModal('map');
            }
          }
          showToast('已進入聖塔！一開始開放「冒險」與「隊伍」，通關即可解鎖更多功能');
        };
      }
    },

    startTutorial(game) {
      const g = game || NS.game;
      if (!g) return;
      registerTutorialStage();
      if (g.dom && g.dom.chapterModal) g.dom.chapterModal.classList.add('hidden');
      if (g.titleScreenActive && g.dom && g.dom.titleScreen) {
        g.dom.titleScreen.classList.add('hidden');
        g.titleScreenActive = false;
        if (typeof g._stopTitleFxLoop === 'function') g._stopTitleFxLoop();
      }
      if (typeof g.startSpecialStage === 'function') {
        g.startSpecialStage('special_tutorial');
      }
      setTimeout(() => this.syncBattleCoach(g), 120);
    },

    syncBattleCoach(game) {
      const g = game || NS.game;
      if (!g || g.specialStageId !== 'special_tutorial') {
        removeCoachBar();
        return;
      }
      const bar = ensureCoachBar(g);
      if (!bar) return;
      const textEl = bar.querySelector('#tcb-text');
      if (!textEl) return;

      const anySkillReady = Array.isArray(g.heroes) && g.heroes.some((h) => h && h.cd === 0);
      if (g.waveIndex === 0) {
        if ((g.turnCount || 1) <= 1) {
          textEl.textContent = '按住任意符石滑動，連成 3 顆同色即可發動攻擊！';
        } else {
          textEl.textContent = '做得很好！一次連越多組 Combo，全隊攻擊力加成越高！';
        }
      } else {
        if (anySkillReady) {
          textEl.textContent = '角色頭像發亮跳起時點擊可施放主動技，並連出 2+ Combo 破盾！';
        } else {
          textEl.textContent = '滑動轉珠達成 2 Combo 以上，即可擊碎翡翠幼龍的護盾！';
        }
      }
    },

    onStageCleared(game, stageObj) {
      const g = game || NS.game;
      if (!stageObj) return;
      const st = readState();
      st.announced = st.announced || {};

      if (stageObj.isTutorial || stageObj.id === 'special_tutorial') {
        removeCoachBar();
        st.prompted = true;
        st.completed = true;
        writeState(st);
        showToast('新手導引完成！加贈 5 顆魔法石，現在開始第 1-1 關吧！');
        return;
      }

      const cleared = countMainStoryClears(g);
      const newlyUnlocked = [];
      Object.keys(UNLOCK_REQS).forEach((key) => {
        const rule = UNLOCK_REQS[key];
        if (cleared >= rule.need && !st.announced[key]) {
          st.announced[key] = true;
          newlyUnlocked.push(rule.label);
        }
      });
      if (newlyUnlocked.length > 0) {
        writeState(st);
        setTimeout(() => {
          showToast(`功能解鎖：已開放【${newlyUnlocked.join('、')}】！`);
        }, 420);
      }
      this.syncHubLocks(g);
    },

    shouldShowBanner() {
      const st = readState();
      return !st.completed;
    }
  };

  registerTutorialStage();
  NS.onboarding = onboarding;
  NS.TUTORIAL_UNLOCK_REQS = UNLOCK_REQS;
})(window.AetherSpire);
