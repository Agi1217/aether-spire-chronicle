/* =========================================================================
   Aether Spire - Milestone 3: Ultra-Lightweight CG Art & Backdrop Bridge
   Replaces ~3,200 lines of legacy offscreen Canvas card painters
   (tos-art.js + art-expansion.js + expansion-art.js) now that all 120/120
   cards & dual world maps run on genuine Gemini HD .jpg CGs!
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  NS.ANIME_ART = NS.ANIME_ART || {};
  NS.TOS_ART = NS.TOS_ART || {};
  NS.GEMINI_CG_MANIFEST = NS.GEMINI_CG_MANIFEST || {};

  // 1. Direct Base 16 Authentic Gemini CG Mappings (zero Canvas painting on boot!)
  const BASE_CGS = {
    hero_arthur: 'assets/hero_arthur_cg.jpg',
    hero_elise: 'assets/hero_elise_cg.jpg',
    hero_asura: 'assets/hero_asura_cg.jpg',
    hero_thor: 'assets/hero_thor_cg.jpg',
    hero_fafnir: 'assets/hero_fafnir_cg.jpg',
    hero_chronos: 'assets/hero_chronos_cg.jpg',
    boss_ch1_dracula: 'assets/boss_ch1_dracula_cg.jpg',
    boss_ch2_lilith: 'assets/boss_ch2_lilith_cg.jpg',
    boss_ch3_bahamut: 'assets/boss_ch3_bahamut_cg.jpg',
    boss_ch4_lucifer: 'assets/boss_ch4_lucifer_cg.jpg',
    boss_ch5_alexander: 'assets/boss_ch5_leviathan_cg.jpg',
    hell_nidhogg: 'assets/boss_hell_nidhogg_cg.jpg',
    mob_hellhound: 'assets/mob_hellhound_cg.jpg',
    mob_cerberus: 'assets/mob_cerberus_cg.jpg',
    mob_dragon_void: 'assets/mob_dragon_void_cg.jpg'
  };
  Object.assign(NS.ANIME_ART, BASE_CGS, NS.GEMINI_CG_MANIFEST);
  Object.assign(NS.TOS_ART, BASE_CGS, NS.GEMINI_CG_MANIFEST);

  // 2. Fast Lightweight Cathedral Battlefield Backdrops (12 themes -> instant SVG Data URIs!)
  function makeCathedralBgUri(topHex, midHex, botHex, glowHex) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${topHex}"/>
          <stop offset="56%" stop-color="${midHex}"/>
          <stop offset="100%" stop-color="${botHex}"/>
        </linearGradient>
        <radialGradient id="aura" cx="50%" cy="32%" r="48%">
          <stop offset="0%" stop-color="${glowHex}" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="${botHex}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="960" height="540" fill="url(#sky)"/>
      <rect width="960" height="540" fill="url(#aura)"/>
      <g fill="rgba(4,6,14,0.62)">
        <rect x="44" y="68" width="42" height="472"/><rect x="196" y="102" width="38" height="438"/>
        <rect x="726" y="102" width="38" height="438"/><rect x="874" y="68" width="42" height="472"/>
        <path d="M234 120 Q480 18 726 120 L726 84 Q480 -14 234 84 Z"/>
      </g>
      <circle cx="480" cy="196" r="136" fill="none" stroke="${glowHex}" stroke-opacity="0.18" stroke-width="2" stroke-dasharray="10 8"/>
      <circle cx="480" cy="196" r="96" fill="none" stroke="${glowHex}" stroke-opacity="0.14" stroke-width="1.4"/>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  NS.CHAPTER_BG_URLS = {
    0: makeCathedralBgUri('#16081d', '#2b0f2e', '#070610', '#f43f5e'),
    1: makeCathedralBgUri('#061d17', '#0d3629', '#050b0a', '#34d399'),
    2: makeCathedralBgUri('#260908', '#52150e', '#0c0506', '#fb923c'),
    3: makeCathedralBgUri('#111834', '#263464', '#080b18', '#fde047'),
    4: makeCathedralBgUri('#061a2e', '#0d3a5c', '#050a14', '#38bdf8'),
    5: makeCathedralBgUri('#0b1120', '#1e293b', '#070a12', '#38bdf8'),
    6: makeCathedralBgUri('#0f041a', '#2e1065', '#080310', '#c084fc'),
    7: makeCathedralBgUri('#2a0a05', '#6b1d0d', '#120504', '#fb923c'),
    8: makeCathedralBgUri('#051f14', '#144a2a', '#040e0a', '#4ade80'),
    9: makeCathedralBgUri('#0d061f', '#3b0764', '#05020d', '#facc15'),
    hell: makeCathedralBgUri('#1a0414', '#450a2c', '#07020a', '#e879f9'),
    soul: makeCathedralBgUri('#0b1630', '#1d3a6e', '#060a18', '#fef08a'),
    cny: makeCathedralBgUri('#2d070a', '#6f1417', '#180406', '#facc15')
  };

  // 3. Battle Party Close-Up Avatar Resolver (assets/<name>.jpg -> assets/CG-S/<name>-S.jpg)
  NS.CNY_ART_VER = '20270101_266';
  NS.HERO_ART_VER = '20270101_274';

  NS.getBattleAvatarUrl = function (portraitUrl) {
    if (!portraitUrl || typeof portraitUrl !== 'string') return portraitUrl;
    const clean = portraitUrl.split('?')[0];
    const m = clean.match(/^assets\/([^/]+)\.jpg$/i);
    if (!m) return portraitUrl;
    const ver = m[1].startsWith('cny_') ? `?v=${NS.CNY_ART_VER}` : '';
    return `assets/CG-S/${m[1]}-S.jpg${ver}`;
  };

  // 3b. Crisp Mipmapped 240x240 Grid Thumbnail Resolver (eliminates 13x downscale moire noise!)
  NS.getCardThumbUrl = function (portraitUrl) {
    if (!portraitUrl || typeof portraitUrl !== 'string') return portraitUrl;
    const clean = portraitUrl.split('?')[0];
    const m = clean.match(/^assets\/([^/]+)\.jpg$/i);
    if (!m) return portraitUrl;
    const ver = m[1].startsWith('cny_') ? `?v=${NS.CNY_ART_VER}` : '';
    return `assets/CG-T/${m[1]}-S.jpg${ver}`;
  };

  // 3c. High-Res Redrawn Full-Body Transparent PNG Enemy Sprites (priority over legacy cutout WebPs)
  NS.ENEMY_PNG_SET = new Set([
    'beast_fenrir_cg',
    'bg_amaterasu_cg',
    'bg_artemis_cg',
    'bg_belial_cg',
    'bg_brunhild_cg',
    'bg_byakko_cg',
    'bg_cocytus_cg',
    'bg_excalibur_cg',
    'bg_gaia_cg',
    'bg_hades_cg',
    'bg_hyperion_mech_cg',
    'bg_ignis_dragon_cg',
    'bg_lucifer_fallen_cg',
    'bg_metatron_cg',
    'bg_nyarlathotep_cg',
    'bg_oberon_cg',
    'bg_odin_cg',
    'bg_poseidon_cg',
    'bg_seiryu_cg',
    'bg_surtur_cg',
    'bg_suzaku_cg',
    'bg_undine_queen_cg',
    'bg_uranus_cg',
    'bg_world_mech_cg',
    'bg_zeus_cg',
    'boss_ch1_dracula_cg',
    'boss_ch2_lilith_cg',
    'boss_ch3_bahamut_cg',
    'boss_ch4_lucifer_cg',
    'boss_ch5_leviathan_cg',
    'boss_dracula',
    'boss_hell_nidhogg_cg',
    'cny_doorgods_cg',
    'cny_golden_ram_cg',
    'cny_guanyin_cg',
    'cny_guanyu_cg',
    'cny_heibai_wuchang_cg',
    'cny_horse_face_cg',
    'cny_jade_emperor_cg',
    'cny_juling_general_cg',
    'cny_mazu_cg',
    'cny_nian_boss_cg',
    'cny_ox_head_cg',
    'cny_sea_yaksha_cg',
    'cny_sky_halberd_cg',
    'cny_star_dragon_guard_cg',
    'cny_terracotta_general_cg',
    'cny_thunder_god_cg',
    'cny_tudigong_cg',
    'cny_wealth_god_cg',
    'cny_wenchang_cg',
    'cny_wind_spirit_cg',
    'cny_zaojun_cg',
    'cny_zhongkui_cg',
    'dragon_quetzal_cg',
    'fairy_titania_cg',
    'hero_arthur_cg',
    'hero_asura_cg',
    'hero_chronos',
    'hero_chronos_cg',
    'hero_elise',
    'hero_elise_cg',
    'hero_fafnir_cg',
    'hero_thor_cg',
    'human_merlin_cg',
    'mech_aegis_cg',
    'mob_abyss_diver_cg',
    'mob_alraune_witch_cg',
    'mob_anubis_cg',
    'mob_astral_wolf_cg',
    'mob_beholder_cg',
    'mob_bone_druid_cg',
    'mob_cerberus_cg',
    'mob_clockwork_cg',
    'mob_coral_crab_cg',
    'mob_crimson_vamp_cg',
    'mob_crystal_sphinx_cg',
    'mob_cthulhu_spawn_cg',
    'mob_dark_gargoyle_cg',
    'mob_dracolich_cg',
    'mob_dragon_frost_cg',
    'mob_dragon_void_cg',
    'mob_druid_mech_cg',
    'mob_dullahan_cg',
    'mob_eclipse_dragon_cg',
    'mob_elf_archer_cg',
    'mob_ember_sylph_cg',
    'mob_emerald_dragon_cg',
    'mob_flame_dragon_cg',
    'mob_forest_stag_cg',
    'mob_frost_mage_cg',
    'mob_frost_mammoth_cg',
    'mob_garuda_fire_cg',
    'mob_ghost_captain_cg',
    'mob_glacier_hydra_cg',
    'mob_golden_bee_cg',
    'mob_griffin_cg',
    'mob_halo_mech_cg',
    'mob_harp_fairy_cg',
    'mob_hellhound_cg',
    'mob_holy_inquisitor_cg',
    'mob_holy_pegasus_cg',
    'mob_ice_whale_cg',
    'mob_ifrit_titan_cg',
    'mob_ignis_knight_cg',
    'mob_inferno_mino_cg',
    'mob_jade_centipede_cg',
    'mob_jelly_queen_cg',
    'mob_kraken_cg',
    'mob_kyubi_fox_cg',
    'mob_lich_cg',
    'mob_magma_beetle_cg',
    'mob_magma_rex_cg',
    'mob_mantis_cg',
    'mob_mist_nymph_cg',
    'mob_morgan_witch_cg',
    'mob_moss_tortoise_cg',
    'mob_obsidian_tiger_cg',
    'mob_phoenix_cg',
    'mob_reaper_charon_cg',
    'mob_rune_golem_cg',
    'mob_scarlet_dancer_cg',
    'mob_seraph_guard_cg',
    'mob_shadow_ninja_cg',
    'mob_shark_samurai_cg',
    'mob_siren_cg',
    'mob_skoll_wolf_cg',
    'mob_slime_king_cg',
    'mob_solar_chariot_cg',
    'mob_solar_dragon_cg',
    'mob_solar_lion_cg',
    'mob_star_owl_cg',
    'mob_sun_scarab_cg',
    'mob_thorn_knight_cg',
    'mob_tide_knight_cg',
    'mob_treant_cg',
    'mob_venom_hydra_cg',
    'mob_venom_moth_cg',
    'mob_void_arachne_cg',
    'mob_void_sniper_cg',
    'mob_vulcan_mech_cg',
    'mob_wind_wyvern_cg',
    'mob_yukionna_cg',
    'mob_zephyr_lion_cg',
    'soul_slime_gold_cg'
  ]);
  // 3d. Boss Phase-2 Awakened Berserk Demon Form Cutout Map (ALL 11/11 Bosses + CNY Year Beast!)
  NS.BOSS_PHASE2_MAP = {
    boss_ch1_dracula_cg:  'boss_ch1_dracula_p2',
    boss_dracula:         'boss_ch1_dracula_p2',
    boss_ch2_lilith_cg:   'boss_ch2_lilith_p2',
    boss_ch3_bahamut_cg:  'boss_ch3_bahamut_p2',
    boss_ch4_lucifer_cg:  'boss_ch4_lucifer_p2',
    boss_ch5_leviathan_cg:'boss_ch5_leviathan_p2',
    bg_hyperion_mech_cg:  'bg_hyperion_mech_p2',
    bg_hades_cg:          'bg_hades_p2',
    bg_surtur_cg:         'bg_surtur_p2',
    bg_oberon_cg:         'bg_oberon_p2',
    bg_nyarlathotep_cg:   'bg_nyarlathotep_p2',
    boss_hell_nidhogg_cg: 'boss_hell_nidhogg_p2',
    cny_nian_boss_cg:     'cny_nian_boss_p2'
  };

  NS.ENEMY_ART_VER_OVERRIDES = {
    mob_cerberus_cg:       '20270101_284',
    bg_uranus_cg:          '20270101_285',
    mob_star_owl_cg:       '20270101_285',
    mob_mist_nymph_cg:     '20270101_285',
    boss_dracula:          '20270101_285',
    bg_excalibur_cg:       '20270101_285',
    bg_byakko_cg:          '20270101_285',
    bg_undine_queen_cg:    '20270101_285',
    bg_hyperion_mech_cg:   '20270101_285',
    bg_cocytus_cg:         '20270101_285',
    mob_obsidian_tiger_cg: '20270101_285',
    bg_zeus_cg:            '20270101_285',
    mob_jelly_queen_cg:    '20270101_285',
    human_merlin_cg:       '20270101_285',
    bg_artemis_cg:         '20270101_285',
    bg_amaterasu_cg:       '20270101_285',
    mob_dullahan_cg:       '20270101_285',
    mob_reaper_charon_cg:  '20270101_285',
    mob_ghost_captain_cg:  '20270101_285',
    boss_ch2_lilith_p2:    '20270101_285',
    mob_thorn_knight_cg:   '20270101_285',
    mob_mantis_cg:         '20270101_285',
    mob_shadow_ninja_cg:   '20270101_285',
    mob_kraken_cg:         '20270101_285'
  };

  NS.getEnemyCutoutUrl = function (portraitUrl, isPhase2 = false) {
    if (!portraitUrl || typeof portraitUrl !== 'string') return portraitUrl;
    const clean = portraitUrl.split('?')[0];
    const m = clean.match(/^assets\/([^/]+)\.jpg$/i);
    if (!m) return portraitUrl;
    if (isPhase2 && NS.BOSS_PHASE2_MAP && NS.BOSS_PHASE2_MAP[m[1]]) {
      const p2Stem = NS.BOSS_PHASE2_MAP[m[1]];
      const ver = (NS.ENEMY_ART_VER_OVERRIDES && NS.ENEMY_ART_VER_OVERRIDES[p2Stem])
        || (p2Stem.startsWith('cny_') ? NS.CNY_ART_VER : '20261231_248');
      return `assets/CG-cutout/${p2Stem}.webp?v=${ver}`;
    }
    if (NS.ENEMY_PNG_SET && NS.ENEMY_PNG_SET.has(m[1])) {
      const ver = (NS.ENEMY_ART_VER_OVERRIDES && NS.ENEMY_ART_VER_OVERRIDES[m[1]])
        || (m[1].startsWith('cny_')
          ? NS.CNY_ART_VER
          : (m[1].startsWith('hero_') ? NS.HERO_ART_VER : '20261231_248'));
      return `assets/CG-cutout/${m[1]}.webp?v=${ver}`;
    }
    return `assets/CG-cutout/${m[1]}.webp?v=20261230_243`;
  };

  // 4. Zero-Cost Compatibility Shim for expansion-100.js (resolves directly to synced Gemini CGs!)
  NS.ExpansionArt = {
    registerBlackGold(spec) {
      const url = (NS.GEMINI_CG_MANIFEST && NS.GEMINI_CG_MANIFEST[spec.artKey]) || NS.ANIME_ART[spec.artKey] || 'assets/bg_zeus_cg.jpg';
      NS.ANIME_ART[spec.artKey] = url;
      NS.TOS_ART[spec.artKey] = url;
      return url;
    },
    registerMonster(spec) {
      const url = (NS.GEMINI_CG_MANIFEST && NS.GEMINI_CG_MANIFEST[spec.artKey]) || NS.ANIME_ART[spec.artKey] || 'assets/mob_dragon_void_cg.jpg';
      NS.ANIME_ART[spec.artKey] = url;
      NS.TOS_ART[spec.artKey] = url;
      return url;
    }
  };
})(window.AetherSpire);
