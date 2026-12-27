/* =========================================================================
   Aether Spire - Gemini AI Painted Gothic Jewel Icon Suite (v=20261228_210)
   100% replaces legacy inline SVG icons with unified painted PNG/WebP icons!
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  const V_COMMON = '20261228_210';
  const V_SET = '20261227_90';
  const V_TITLE = '20261227_88';
  const V_MDL = '20261227_94';
  const V_HUB = '20261226_76';
  const V_HUB3 = '20261227_168';

  const img = (src, alt) =>
    `<img class="tos-ai-ico-img" src="${src}" alt="${alt}" draggable="false" loading="lazy" decoding="async" />`;

  const RAW_ICONS = {
    spire_crest: img(`assets/title_ui/ts_ico_map_compass.webp?v=${V_TITLE}`, '星穹聖塔'),
    world_map:   img(`assets/title_ui/ts_ico_map_compass.webp?v=${V_TITLE}`, '世界地圖'),
    party:       img(`assets/title_ui/ts_ico_party_shield.webp?v=${V_TITLE}`, '隊伍編隊'),
    dex:         img(`assets/settings_ui/set_ico_cards.webp?v=${V_SET}`, '卡片一覽'),
    fusion:      img(`assets/gacha_crystal/crystal_hero_violet.webp?v=20261226_87`, '融合進化'),
    gacha:       img(`assets/hub_ui_v3/nav_gacha_orb_v3.webp?v=${V_HUB3}`, '古神召喚'),
    battle:      img(`assets/victory_ui/vic_ico_crossed_swords.webp?v=20261227_92`, '戰鬥'),
    bgm_on:      img(`assets/title_ui/ts_ico_bgm.webp?v=${V_TITLE}`, '音樂'),
    audio_off:   img(`assets/title_ui/ts_ico_bgm.webp?v=${V_TITLE}`, '靜音'),
    sfx_on:      img(`assets/settings_ui/set_ico_speaker.webp?v=${V_SET}`, '音效'),
    restart:     img(`assets/settings_ui/set_ico_restart.webp?v=${V_SET}`, '重試'),
    hint:        img(`assets/hub_ui/seal_star.png?v=${V_HUB}`, '指引'),
    stone:       `<img class="magic-stone-ico" src="assets/gacha_crystal/magic_stone_crystal.webp?v=20261227_145" alt="魔法石" draggable="false" />`,
    hell_crest:  img(`assets/ui_common/sort_skill.webp?v=${V_COMMON}`, '地獄級'),
    scroll_log:  img(`assets/ui_common/sort_no.webp?v=${V_COMMON}`, '戰報紀錄'),
    timer:       img(`assets/settings_ui/set_ico_hourglass.webp?v=${V_SET}`, '轉珠時間'),
    lock:        img(`assets/modal_ui/mdl_ico_lock_closed.webp?v=${V_MDL}`, '已上鎖'),
    unlock:      img(`assets/modal_ui/mdl_ico_lock_open.webp?v=${V_MDL}`, '未上鎖'),
    zoom:        img(`assets/ui_common/ico_search.webp?v=${V_COMMON}`, '檢視'),
    crown:       img(`assets/ui_common/ico_crown.webp?v=${V_COMMON}`, '黑金皇冠'),
    story:       img(`assets/hub_ui/nav_compendium.webp?v=${V_HUB}`, '過場劇情'),
    save:        img(`assets/settings_ui/set_ico_save.webp?v=${V_SET}`, '存檔管理'),
    shield:      img(`assets/ui_common/sort_def.webp?v=${V_COMMON}`, '護盾'),
    target:      img(`assets/status_icons/debuff_vuln.webp?v=${V_COMMON}`, '鎖定目標'),
    close:       img(`assets/ui_common/ico_close.webp?v=${V_COMMON}`, '關閉'),
    back:        img(`assets/ui_common/ico_back.webp?v=${V_COMMON}`, '返回'),
    gear:        img(`assets/ui_common/ico_gear.webp?v=${V_COMMON}`, '設定'),
    warn:        img(`assets/ui_common/ico_warn.webp?v=${V_COMMON}`, '警告'),
    star:        img(`assets/ui_common/ico_star.webp?v=${V_COMMON}`, '星芒'),
    trophy:      img(`assets/ui_common/ico_trophy.webp?v=${V_COMMON}`, '成就獎盃'),
    filter:      img(`assets/ui_common/ico_filter.webp?v=${V_COMMON}`, '篩選'),
    calendar:    img(`assets/ui_common/ico_calendar.webp?v=${V_COMMON}`, '每日試煉'),
    vfx:         img(`assets/ui_common/ico_vfx.webp?v=${V_COMMON}`, '特效畫質'),
    next:        img(`assets/ui_common/ico_next.webp?v=${V_COMMON}`, '下一關'),
    ascend:      img(`assets/ui_common/sort_ascend.webp?v=${V_COMMON}`, '昇華突破'),
    exit:        img(`assets/settings_ui/set_ico_exit.png?v=20261227_163`, '結束遊戲')
  };

  function getSvg(name, size = 18) {
    const raw = RAW_ICONS[name] || RAW_ICONS.spire_crest;
    const muteCls = name === 'audio_off' ? ' is-muted-ico' : '';
    return `<span class="tos-svg-ico${muteCls}" style="width:${size}px;height:${size}px;" aria-hidden="true">${raw}</span>`;
  }

  function hydrateDom(root = document) {
    root.querySelectorAll('[data-tos-ico]').forEach((el) => {
      const name = el.dataset.tosIco;
      const size = parseInt(el.dataset.icoSize || '18', 10);
      const raw = RAW_ICONS[name] || RAW_ICONS.spire_crest;
      el.innerHTML = raw;
      el.classList.toggle('is-muted-ico', name === 'audio_off');
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
    });
  }

  NS.UiIcons = { svg: getSvg, icon: getSvg, hydrate: hydrateDom };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => hydrateDom(document));
  } else {
    hydrateDom(document);
  }
})(window.AetherSpire);
