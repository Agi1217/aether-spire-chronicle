/* =====================================================================
   Aether Spire - Keyword Skill Search (關鍵字搜技) & Enemy-Skill Training Lab (敵技練習場)
   (v=20261227_185)
   - Instant keyword search across card name, ID, race, element, rarity,
     active skill(s), and leader skill with smart ToS synonym matching.
   - 6 zero-stamina, real-engine Training Lab scenarios (DPS dummy, Puzzle,
     Five-Element, 7+ Combo, Monochrome, Freeze+Weather+Burn traps).
   ===================================================================== */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const QUICK_KEYWORDS = ['無視全盾', '解鎖', '轉珠', '加C', '減傷', '延遲', '固版', '黑金'];
  NS.SKILL_SEARCH_CHIPS = QUICK_KEYWORDS;

  const SYNONYMS = {
    '無視全盾': ['無視全盾', '無視一切', '無視護盾', '貫穿全盾', '無視所有護盾'],
    '破盾': ['無視', '破防', '破盾', '貫穿', '護盾'],
    '解鎖': ['解鎖', '淨化', '清除', '解除', '障礙', '鎖定'],
    '轉珠': ['轉珠', '秒', '自由排珠', '停滯', '延時'],
    '加c': ['加c', '+1c', '+2c', '+3c', 'combo', '連擊', '追加'],
    '減傷': ['減傷', '護盾', '聖盾', '減免'],
    '延遲': ['延遲', 'cd+', '冰凍', '凍結'],
    '固版': ['固版', '橫六', '方陣', '固定版面', '排珠', '十字', '外框'],
    '追打': ['追打', '連攜', '角色珠', '雙擊'],
    '黑金': ['黑金']
  };

  function getCardSearchBlob(card) {
    if (!card) return '';
    if (card._searchBlobCache) return card._searchBlobCache;
    const elName = (NS.ELEMENTS && NS.ELEMENTS[card.element] && NS.ELEMENTS[card.element].name) || card.element || '';
    const parts = [
      card.name, card.shortName, card.cardNo, card.race, elName, card.rarity,
      card.leaderSkillName, card.leaderSkillDesc,
      card.skillName, card.skillTag, card.skillDesc
    ];
    if (Array.isArray(card.skills)) {
      card.skills.forEach((sk) => {
        if (!sk) return;
        parts.push(sk.name, sk.tag, sk.desc);
      });
    }
    const blob = parts.filter(Boolean).join(' ').toLowerCase();
    card._searchBlobCache = blob;
    return blob;
  }

  NS.matchCardKeyword = function (card, rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    if (!q) return true;
    const blob = getCardSearchBlob(card);
    const tokens = q.split(/\s+/).filter(Boolean);
    return tokens.every((tok) => {
      if (blob.includes(tok)) return true;
      const syns = SYNONYMS[tok];
      if (Array.isArray(syns)) {
        return syns.some((s) => blob.includes(s.toLowerCase()));
      }
      return false;
    });
  };

  NS.renderSkillSearchBar = function (container, initialValue, onQueryChange, placeholder = '搜技：如 無視全盾、解鎖、轉珠、加C、黑金') {
    if (!container) return;
    container.innerHTML = `
      <div class="sk-search-row">
        <input type="search" class="sk-search-input" value="${String(initialValue || '').replace(/"/g, '&quot;')}" placeholder="${placeholder}" autocomplete="off" autocorrect="off" spellcheck="false" />
        <button type="button" class="sk-search-clear ${initialValue ? '' : 'hidden'}" aria-label="清除搜尋"><img class="ui-pill-ai-ico" src="assets/ui_common/ico_close.webp?v=20261228_210" alt="清除" draggable="false" /></button>
      </div>
      <div class="sk-chip-strip">
        ${QUICK_KEYWORDS.map((kw) => `<button type="button" class="sk-chip-btn ${String(initialValue || '').trim() === kw ? 'is-active' : ''}" data-kw="${kw}">${kw}</button>`).join('')}
      </div>
    `;
    const input = container.querySelector('.sk-search-input');
    const clearBtn = container.querySelector('.sk-search-clear');
    const syncActive = (val) => {
      const trimmed = String(val || '').trim();
      if (clearBtn) clearBtn.classList.toggle('hidden', !trimmed);
      container.querySelectorAll('.sk-chip-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.kw === trimmed);
      });
    };

    let debounceTimer = null;
    if (input) {
      input.addEventListener('input', () => {
        const val = input.value;
        syncActive(val);
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => onQueryChange(val), 90);
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          input.value = '';
          syncActive('');
          onQueryChange('');
        }
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (input) input.value = '';
        syncActive('');
        onQueryChange('');
      });
    }
    container.querySelectorAll('.sk-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kw = btn.dataset.kw || '';
        const nextVal = (input && input.value.trim() === kw) ? '' : kw;
        if (input) input.value = nextVal;
        syncActive(nextVal);
        if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
        onQueryChange(nextVal);
      });
    });
  };

  // =====================================================================
  // 6 Zero-Stamina Enemy-Skill Training Lab Scenarios
  // =====================================================================
  const TRAINING_LIST = [
    {
      id: 'train_dps',
      title: '木樁・DPS 測傷',
      badge: '無盾・高血量',
      accent: '#facc15',
      desc: '1,000 萬 HP 無防禦不反擊木樁，適合測試隊伍爆發、雙隊長倍率與武裝龍刻！',
      bgTheme: 'ch4',
      enemy: {
        id: 'dummy_dps', cardId: 'card_soul_slime_gold', name: '星穹訓練木樁', race: '強化素材', element: 'dark',
        hp: 10000000, atk: 1, def: 0, cdMax: 99, cd: 99,
        portrait: 'assets/mob_rune_golem_cg.jpg',
        desc: '無防禦、不反擊的 DPS 測試木樁，盡情測試連擊、角色珠追打與武裝龍刻！'
      }
    },
    {
      id: 'train_puzzle',
      title: '2×2 拼圖盾特訓',
      badge: '拼圖盾',
      accent: '#38bdf8',
      desc: '練習以同色符石精準填滿中央 2×2 拼圖框格破除護盾！',
      bgTheme: 'ch2',
      enemy: {
        id: 'dummy_puzzle', cardId: 'card_mob_cerberus', name: '拼圖試煉守衛', race: '古龍', element: 'water',
        hp: 5000000, atk: 1, def: 500, cdMax: 99, cd: 99,
        portrait: 'assets/mob_flame_dragon_cg.jpg',
        shield: {
          type: 'puzzle',
          puzzle: (NS.PUZZLE_PATTERNS && NS.PUZZLE_PATTERNS.square2x2) || { name: '2×2 聖方', cells: [[1, 2], [1, 3], [2, 2], [2, 3]] },
          label: '2×2 拼圖盾',
          desc: '須以同色符石填滿 2×2 拼圖框格方可破防！'
        },
        desc: '練習排拼圖與運用固版技能／無視拼圖盾黑金卡！'
      }
    },
    {
      id: 'train_five_el',
      title: '五屬性盾特訓',
      badge: '五屬盾',
      accent: '#a78bfa',
      desc: '須同時首消水、火、木、光、暗五種屬性才能擊破護盾！',
      bgTheme: 'ch5',
      enemy: {
        id: 'dummy_five_el', cardId: 'card_mob_emerald_dragon', name: '五靈試煉像', race: '神族', element: 'light',
        hp: 5000000, atk: 1, def: 500, cdMax: 99, cd: 99,
        portrait: 'assets/mob_emerald_dragon_cg.jpg',
        shield: {
          type: 'five_el',
          label: '五屬性盾',
          desc: '須於單回合內同時消除水、火、木、光、暗五種屬性珠！'
        },
        desc: '適合練習全盤轉珠規劃與五屬兼屬／破盾隊伍！'
      }
    },
    {
      id: 'train_combo',
      title: '7+ Combo 盾特訓',
      badge: '7C 盾',
      accent: '#fb923c',
      desc: '單回合須達 7 Combo 以上才能破防（可搭配「冥淵・破封魔典」-2C 實測）！',
      bgTheme: 'ch3',
      enemy: {
        id: 'dummy_combo', cardId: 'card_mob_eclipse_dragon', name: '高連擊試煉龍', race: '古龍', element: 'fire',
        hp: 5000000, atk: 1, def: 500, cdMax: 99, cd: 99,
        portrait: 'assets/mob_hellhound_cg.jpg',
        shield: {
          type: 'combo',
          minCombo: 7,
          label: '7+ Combo 盾',
          desc: '單回合須達 7 Combo 以上方可造成傷害！'
        },
        desc: '練習高連擊切珠路徑與測試加 C／降 C 門檻武裝龍刻！'
      }
    },
    {
      id: 'train_monochrome',
      title: '黑白棋盾特訓',
      badge: '黑白盤面',
      accent: '#cbd5e1',
      desc: '全盤符石轉為黑白灰階，僅能靠寶石形狀辨識並達 4+ Combo！',
      bgTheme: 'ch1',
      enemy: {
        id: 'dummy_mono', cardId: 'card_mob_lich', name: '灰影試煉者', race: '魔族', element: 'dark',
        hp: 5000000, atk: 1, def: 500, cdMax: 99, cd: 99,
        portrait: 'assets/mob_lich_cg.jpg',
        shield: {
          type: 'monochrome',
          minCombo: 4,
          label: '黑白棋盾',
          desc: '盤面全珠轉為黑白灰階，僅能靠形狀辨識（並達 4+ Combo）！'
        },
        desc: '訓練在不依賴顏色下快速辨識六色寶石形狀！'
      }
    },
    {
      id: 'train_traps',
      title: '冰凍／風化／燃燒特訓',
      badge: '複合陷阱',
      accent: '#34d399',
      desc: '開場佈置凍結×3、霜凍風化×3、燃燒×3，實測下拉角色珠免疫清除！',
      bgTheme: 'soul',
      initialObstacles: [
        { kind: 'freeze', count: 3 },
        { kind: 'weather', count: 3 },
        { kind: 'burn', count: 3 }
      ],
      enemy: {
        id: 'dummy_traps', cardId: 'card_mob_ice_whale', name: '陷阱試煉機關', race: '機械', element: 'water',
        hp: 5000000, atk: 1, def: 200, cdMax: 99, cd: 99,
        portrait: 'assets/mob_vulcan_mech_cg.jpg',
        desc: '進場即附加凍結(3T)／風化(觸碰停轉)／燃燒珠，練習下拉角色珠無損清除！'
      }
    },
    {
      id: 'train_tos_hazards_a',
      title: '12 大妨礙・符石組（化血／電擊／引爆／石化／弱化）',
      badge: '新妨礙①',
      accent: '#f43f5e',
      desc: '一次測試化血×2、電擊×1、引爆×2、石化(二重)×2、弱化×3、隱藏×2，親手體驗全部新規則與粒子特效！',
      bgTheme: 'hell',
      initialObstacles: [
        { kind: 'blood', count: 2 },
        { kind: 'shock', count: 1 },
        { kind: 'bomb', count: 2 },
        { kind: 'petrify', count: 2 },
        { kind: 'weaken', count: 3 },
        { kind: 'obscure', count: 2 }
      ],
      enemy: {
        id: 'dummy_tos_a', cardId: 'card_boss_ch1_dracula', name: '幻境試煉魔導', race: '魔族', element: 'dark',
        hp: 8000000, atk: 1, def: 100, cdMax: 99, cd: 99,
        portrait: 'assets/boss_ch1_dracula_cg.jpg',
        desc: '化血未消會把傷害轉敵回血；電擊未消傷害歸 0；引爆敵存會炸傷；石化首消四側解一重；弱化每粒減攻 -10%！'
      }
    },
    {
      id: 'train_tos_hazards_b',
      title: '12 大妨礙・地形組（黏腐／燃燒地形／起結有序／幻界）',
      badge: '新地形②',
      accent: '#38bdf8',
      desc: '同時體驗固定黏腐×2、固定燃燒地形×2、起結有序（綠起→紅結）、水／火雙幻變空間！',
      bgTheme: 'soul',
      initialTerrains: {
        sticky: [[1, 1], [3, 4]],
        burnTile: [[1, 4], [3, 1]],
        orderPath: { start: { r: 4, c: 0 }, end: { r: 0, c: 5 } },
        shiftZones: [
          { element: 'water', cells: [[2, 1], [2, 2]] },
          { element: 'fire',  cells: [[2, 3], [2, 4]] }
        ]
      },
      enemy: {
        id: 'dummy_tos_b', cardId: 'card_dragon_quetzal', name: '星陣試煉守衛', race: '古龍', element: 'light',
        hp: 8000000, atk: 1, def: 100, cdMax: 99, cd: 99,
        portrait: 'assets/dragon_quetzal_cg.jpg',
        desc: '黏腐碰觸停轉；燃燒地形每踏一次扣 8%；起結有序須從綠漩渦起手並於紅漩渦結束；經過幻界立即轉屬！'
      }
    },
    {
      id: 'train_tos_hazards_c',
      title: '進階場景組③（迷霧／枯藤／泡沫之護／煉獄之火）',
      badge: '新場景③',
      accent: '#a855f7',
      desc: '含局部迷霧 8 格（滑過撥霧）、枯藤×2（未消禁補）、泡沫之護×3（全消迴避敵攻）、煉獄之火×1（右上角即死警告，請繞開！）',
      bgTheme: 'hell',
      initialObstacles: [
        { kind: 'vine', count: 2 },
        { kind: 'bubble', count: 3 }
      ],
      initialTerrains: {
        fog: [[1,1],[1,2],[1,3],[1,4],[2,1],[2,2],[2,3],[2,4]],
        hellfire: [[0,5]]
      },
      enemy: {
        id: 'dummy_tos_c', cardId: 'card_bg_hades', name: '冥霧試煉守衛', race: '魔族', element: 'dark',
        hp: 8000000, atk: 12000, def: 100, cdMax: 1, cd: 1,
        portrait: 'assets/bg_hades_cg.jpg',
        desc: '每回合 CD1 攻擊，可實測「全消泡沫符石迴避敵攻」；未消枯藤則無法回血；觸碰右上角煉獄之火會即時陣亡！'
      }
    }
  ];

  NS.TRAINING_SCENARIOS = TRAINING_LIST;

  NS.registerTrainingStages = function () {
    NS.SPECIAL_STAGES = NS.SPECIAL_STAGES || {};
    TRAINING_LIST.forEach((sc) => {
      NS.SPECIAL_STAGES[sc.id] = {
        id: sc.id,
        bgTheme: sc.bgTheme,
        title: `敵技練習場・${sc.title}`,
        shortTitle: `練習・${sc.badge}`,
        isBossStage: false,
        isSpecial: true,
        isTraining: true,
        clearExp: 0,
        firstClearStones: 0,
        repeatClearStones: 0,
        waves: [
          {
            waveNum: 1,
            title: `敵技練習場：${sc.title}`,
            subtitle: sc.desc,
            initialObstacles: sc.initialObstacles || null,
            initialTerrains: sc.initialTerrains || null,
            enemies: [sc.enemy]
          }
        ]
      };
    });
  };
  NS.registerTrainingStages();

  function closeTrainingModal() {
    const el = document.getElementById('training-lab-backdrop');
    if (el) el.classList.add('hidden');
  }

  NS.openTrainingLabModal = function (game) {
    if (!game) return;
    NS.registerTrainingStages();
    let el = document.getElementById('training-lab-backdrop');
    if (!el) {
      el = document.createElement('div');
      el.id = 'training-lab-backdrop';
      el.className = 'tqm-backdrop hidden';
      el.innerHTML = `
        <div class="tqm-card is-training-modal" role="dialog" aria-modal="true" aria-label="敵技練習場與木樁測傷">
          <div class="tqm-head">
            <strong>敵技練習場・木樁 DPS 測傷（0 體力）</strong>
            <button type="button" class="tqm-close-btn" id="tlab-close" aria-label="關閉">✕</button>
          </div>
          <div class="tqm-body" id="tlab-body"></div>
        </div>
      `;
      document.body.appendChild(el);
      el.addEventListener('click', (e) => { if (e.target === el) closeTrainingModal(); });
      el.querySelector('#tlab-close').addEventListener('click', closeTrainingModal);
    }

    const body = el.querySelector('#tlab-body');
    const craftCnt = Array.isArray(game.teamCrafts) ? game.teamCrafts.filter(Boolean).length : 0;
    const leaderName = (game.heroes && game.heroes[0] && game.heroes[0].shortName) || '主力隊';
    body.innerHTML = `
      <div class="tlab-info-pill">目前出戰隊伍：<b>${leaderName}</b>（武裝龍刻 ${craftCnt}/6）・不耗體力・不影響主線進度</div>
      <div class="tlab-grid">
        ${TRAINING_LIST.map((sc) => `
          <button type="button" class="tlab-card" data-train-id="${sc.id}" style="--tlab-accent:${sc.accent}">
            <div class="tlab-card-top">
              <strong>${sc.title}</strong>
              <span class="tlab-badge">${sc.badge}</span>
            </div>
            <p>${sc.desc}</p>
            <span class="tlab-go">立即進入練習 ▸</span>
          </button>
        `).join('')}
      </div>
    `;

    body.querySelectorAll('.tlab-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.trainId;
        if (!id) return;
        if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
        closeTrainingModal();
        game.startSpecialStage(id);
      });
    });

    el.classList.remove('hidden');
    if (NS.sound && typeof NS.sound.starClick === 'function') NS.sound.starClick();
  };
})(window.AetherSpire);
