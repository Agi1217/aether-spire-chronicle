/* =========================================================================
   Aether Spire - Gilded Gothic Jewel SVG Icon Suite (精雕燙金哥德寶石 ICON)
   Replaces flat OS emojis across Top Bar, Title Screen, Hub Dock & Battle HUD
   with multi-gradient metallic gold & faceted gemstone vector crests!
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  let uidCounter = 0;

  const RAW_ICONS = {
    // 1. Starlight Spire Brand Crest (星穹聖塔徽章)
    spire_crest: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="45%" stop-color="#fde047"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
          <radialGradient id="gC" cx="50%" cy="45%" r="50%"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="60%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#1d4ed8"/></radialGradient>
        </defs>
        <polygon points="16,2 19.5,11 29,11.5 21.5,17.5 24,27 16,21.5 8,27 10.5,17.5 3,11.5 12.5,11" fill="url(#gG)" stroke="#78350f" stroke-width="1"/>
        <polygon points="16,6 18.5,13.5 26,16 18.5,18.5 16,26 13.5,18.5 6,16 13.5,13.5" fill="#fffbeb" opacity="0.55"/>
        <polygon points="16,10.5 20.5,16 16,21.5 11.5,16" fill="url(#gC)" stroke="#fffbeb" stroke-width="1.2"/>
      </svg>`,

    // 2. World Map: Antique Gilded Astrolabe Compass & Parchment (世界地圖)
    world_map: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
          <radialGradient id="gB" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="70%" stop-color="#0f172a"/><stop offset="100%" stop-color="#020617"/></radialGradient>
        </defs>
        <circle cx="16" cy="16" r="13.5" fill="url(#gB)" stroke="url(#gG)" stroke-width="2.2"/>
        <circle cx="16" cy="16" r="10" stroke="#fde68a" stroke-width="0.9" stroke-dasharray="2.5 2" opacity="0.75"/>
        <polygon points="16,4.5 19.2,13.2 27.5,16 19.2,18.8 16,27.5 12.8,18.8 4.5,16 12.8,13.2" fill="url(#gG)" stroke="#451a03" stroke-width="0.7"/>
        <polygon points="16,5.5 18.2,13.8 16,16 13.8,13.8" fill="#38bdf8"/>
        <circle cx="16" cy="16" r="2.6" fill="#fffbeb" stroke="#b45309" stroke-width="1"/>
      </svg>`,

    // 3. Party / Team Builder: Heraldic Shield & Crossed Paladin Blades (背包編隊)
    party: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
          <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient>
        </defs>
        <path d="M5 6L27 26M27 6L5 26" stroke="#e2e8f0" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M4.5 9.5L9.5 4.5M22.5 4.5L27.5 9.5" stroke="url(#gG)" stroke-width="2" stroke-linecap="round"/>
        <path d="M16 4.5L25 8.2V16.2C25 22 21 26.2 16 28.5C11 26.2 7 22 7 16.2V8.2L16 4.5Z" fill="url(#gS)" stroke="url(#gG)" stroke-width="2.1"/>
        <path d="M16 8.5L18.5 14.5L22 15.5L18.5 17.5L16 23.5L13.5 17.5L10 15.5L13.5 14.5Z" fill="url(#gG)"/>
      </svg>`,

    // 4. All-Cards Compendium / Gallery: Gilded Grimoire Tome (卡片一覽)
    dex: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="50%" stop-color="#eab308"/><stop offset="100%" stop-color="#854d0e"/></linearGradient>
          <linearGradient id="gB" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0e7490"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient>
        </defs>
        <rect x="6" y="4" width="20" height="24" rx="3" fill="url(#gB)" stroke="url(#gG)" stroke-width="2"/>
        <path d="M10 4V28" stroke="url(#gG)" stroke-width="1.8"/>
        <polygon points="18,10 22,16 18,22 14,16" fill="#38bdf8" stroke="#fef08a" stroke-width="1.3"/>
        <circle cx="18" cy="16" r="2.2" fill="#fffbeb"/>
        <path d="M23 9H26M23 23H26" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,

    // 5. Fusion & Potential Evolution: Arcane Alchemy Forge Crystal (融合進化)
    fusion: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="60%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
          <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f0abfc"/><stop offset="50%" stop-color="#a855f7"/><stop offset="100%" stop-color="#4c1d95"/></linearGradient>
        </defs>
        <circle cx="16" cy="17" r="11" stroke="url(#gG)" stroke-width="1.6" stroke-dasharray="4 2.5" opacity="0.85"/>
        <polygon points="16,4 23,14 19,27 13,27 9,14" fill="url(#gP)" stroke="url(#gG)" stroke-width="1.8"/>
        <polygon points="16,7 20,14 16,23 12,14" fill="#faf5ff" opacity="0.45"/>
        <path d="M6 9L8 11M26 9L24 11M16 1.5V3.5" stroke="#fef08a" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,

    // 6. Ancient Seal Gacha: Sealed Relic Sword in Summoning Stone (古神封印)
    gacha: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="#facc15"/><stop offset="100%" stop-color="#a16207"/></linearGradient>
          <radialGradient id="gV" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#e879f9"/><stop offset="65%" stop-color="#7e22ce"/><stop offset="100%" stop-color="#1e1b4b"/></radialGradient>
        </defs>
        <polygon points="16,13 27,21 23,29 9,29 5,21" fill="url(#gV)" stroke="url(#gG)" stroke-width="1.8"/>
        <path d="M16 2.5L18.2 12V24.5L16 27L13.8 24.5V12L16 2.5Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.9"/>
        <path d="M10 10.5H22" stroke="url(#gG)" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="16" cy="5.5" r="2.2" fill="url(#gG)"/>
        <circle cx="16" cy="10.5" r="2" fill="#f43f5e" stroke="#fef08a" stroke-width="0.8"/>
      </svg>`,

    // 7. Battle / Start Adventure: Blazing Crossed War Swords (開始冒險 / 返回戰鬥)
    battle: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="#facc15"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
          <linearGradient id="gB" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#64748b"/></linearGradient>
        </defs>
        <path d="M5 5L11 7L26 22L22 26L7 11L5 5Z" fill="url(#gB)" stroke="#334155" stroke-width="0.9"/>
        <path d="M27 5L21 7L6 22L10 26L25 11L27 5Z" fill="url(#gB)" stroke="#334155" stroke-width="0.9"/>
        <path d="M7 19L13 25M25 19L19 25" stroke="url(#gG)" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="16" cy="14" r="3" fill="#f97316" stroke="#fef08a" stroke-width="1.2"/>
      </svg>`,

    // 8. BGM Music On: Golden Celestial Harp / Musical Note Crest (音樂)
    bgm_on: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient>
        </defs>
        <path d="M13 22V8.5L25 5.5V19" stroke="url(#gG)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M13 13L25 10" stroke="#fef08a" stroke-width="1.6"/>
        <ellipse cx="10" cy="23" rx="4.2" ry="3.2" fill="url(#gG)" stroke="#fef9c3" stroke-width="1"/>
        <ellipse cx="22" cy="20" rx="4.2" ry="3.2" fill="url(#gG)" stroke="#fef9c3" stroke-width="1"/>
      </svg>`,

    // 9. BGM / SFX Muted: Dimmed Slashed Crest
    audio_off: `
      <svg viewBox="0 0 32 32" fill="none">
        <path d="M13 22V8.5L24 6V18" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/>
        <ellipse cx="10" cy="23" rx="3.8" ry="2.8" fill="#64748b"/>
        <ellipse cx="21" cy="20" rx="3.8" ry="2.8" fill="#64748b"/>
        <path d="M5 6L27 26" stroke="#fb7185" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`,

    // 10. SFX Sound On: Golden Acoustic Crystal Wave Crest (音效)
    sfx_on: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="60%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
        </defs>
        <path d="M5 12.5H10.5L17.5 6.5V25.5L10.5 19.5H5V12.5Z" fill="url(#gG)" stroke="#fef9c3" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M21.5 11.5C23.5 13.5 23.5 18.5 21.5 20.5" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M24.8 8.2C28.2 12.2 28.2 19.8 24.8 23.8" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/>
      </svg>`,

    // 11. Restart / Chrono Loop: Gilded Arcane Cycle Arrow (重試)
    restart: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
        </defs>
        <path d="M25.5 16A9.5 9.5 0 1 1 22.5 9" stroke="url(#gG)" stroke-width="2.8" stroke-linecap="round"/>
        <polygon points="24,4.5 25.5,12 18,10.5" fill="#fef08a" stroke="#92400e" stroke-width="0.9"/>
        <circle cx="16" cy="16" r="2.8" fill="#38bdf8" stroke="#fef08a" stroke-width="1"/>
      </svg>`,

    // 12. Starlight Hint: Radiant 4-Point Compass Spark (指引)
    hint: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <radialGradient id="gL" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#fde047"/><stop offset="100%" stop-color="#d97706"/></radialGradient>
        </defs>
        <path d="M16 2.5C17.2 11.5 20.5 14.8 29.5 16C20.5 17.2 17.2 20.5 16 29.5C14.8 20.5 11.5 17.2 2.5 16C11.5 14.8 14.8 11.5 16 2.5Z" fill="url(#gL)" stroke="#92400e" stroke-width="1"/>
        <circle cx="24" cy="8" r="2.2" fill="#7dd3fc"/>
        <circle cx="8" cy="24" r="1.8" fill="#fef08a"/>
      </svg>`,

    // 13. Magic Stone Gem (統一使用中央紫水晶去背縮圖!)
    stone: `<img class="magic-stone-ico" src="assets/gacha_crystal/magic_stone_crystal.webp?v=20261227_145" alt="魔法石" draggable="false" />`,

    // 14. Hell Boss / Abyssal Flame Dragon Crest (地獄級 / 黑金)
    hell_crest: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gF" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#f97316"/><stop offset="100%" stop-color="#991b1b"/></linearGradient>
        </defs>
        <path d="M16 3C20 8 26 11 26 18.5C26 24.5 21.5 29 16 29C10.5 29 6 24.5 6 18.5C6 13 10 9.5 12 7C12.5 10.5 14 11.5 14.5 9.5C15.2 7 15.5 5 16 3Z" fill="url(#gF)" stroke="#fde047" stroke-width="1.4"/>
        <polygon points="16,13 20,20 16,25 12,20" fill="#fffbeb" opacity="0.85"/>
      </svg>`,

    // 15. Chronicle Scroll / Battle Log Drawer Crest (戰報 / 紀錄)
    scroll_log: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="55%" stop-color="#d4af37"/><stop offset="100%" stop-color="#854d0e"/></linearGradient>
        </defs>
        <path d="M9 5.5H23C24.4 5.5 25.5 6.6 25.5 8V24C25.5 25.4 24.4 26.5 23 26.5H9C7.6 26.5 6.5 25.4 6.5 24V8C6.5 6.6 7.6 5.5 9 5.5Z" fill="#13192c" stroke="url(#gG)" stroke-width="1.9"/>
        <path d="M11 11.5H21M11 16H21M11 20.5H17.5" stroke="url(#gG)" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,

    // 16. Hourglass / Move Timer Crest (轉珠時間)
    timer: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="55%" stop-color="#d4af37"/><stop offset="100%" stop-color="#854d0e"/></linearGradient>
        </defs>
        <path d="M9 5H23M9 27H23" stroke="url(#gG)" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M10.5 5.5C10.5 11.5 16 14 16 16C16 18 10.5 20.5 10.5 26.5H21.5C21.5 20.5 16 18 16 16C16 14 21.5 11.5 21.5 5.5H10.5Z" fill="rgba(212,175,55,0.16)" stroke="url(#gG)" stroke-width="1.7" stroke-linejoin="round"/>
        <polygon points="13.5,24.5 18.5,24.5 16,20.5" fill="#fde047"/>
      </svg>`,

    // 17. Forged Lock (已上鎖)
    lock: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="60%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
        </defs>
        <path d="M11 14V10.5C11 7.7 13.2 5.5 16 5.5C18.8 5.5 21 7.7 21 10.5V14" stroke="url(#gG)" stroke-width="2.4" stroke-linecap="round"/>
        <rect x="7.5" y="13.5" width="17" height="13" rx="3" fill="#231910" stroke="url(#gG)" stroke-width="2"/>
        <circle cx="16" cy="19.5" r="2" fill="#fef08a"/>
      </svg>`,

    // 18. Forged Unlock (未上鎖)
    unlock: `
      <svg viewBox="0 0 32 32" fill="none">
        <path d="M11 14V10.5C11 7.7 13.2 5.5 16 5.5C18.2 5.5 20 6.9 20.7 8.8" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="7.5" y="13.5" width="17" height="13" rx="3" fill="rgba(15,23,42,0.85)" stroke="#94a3b8" stroke-width="1.8"/>
        <circle cx="16" cy="19.5" r="1.8" fill="#cbd5e1"/>
      </svg>`,

    // 19. Forged Lens / Inspect Card (放大檢視)
    zoom: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="55%" stop-color="#d4af37"/><stop offset="100%" stop-color="#854d0e"/></linearGradient>
        </defs>
        <circle cx="14" cy="14" r="7.5" fill="rgba(56,189,248,0.14)" stroke="url(#gG)" stroke-width="2.1"/>
        <path d="M19.8 19.8L26.5 26.5" stroke="url(#gG)" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M11.2 14H16.8M14 11.2V16.8" stroke="#fef08a" stroke-width="1.7" stroke-linecap="round"/>
      </svg>`,

    // 20. Royal Crown (黑金 / 隊長)
    crown: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="#facc15"/><stop offset="100%" stop-color="#a16207"/></linearGradient>
        </defs>
        <path d="M4.5 23.5L7 10.5L12.5 16L16 8L19.5 16L25 10.5L27.5 23.5H4.5Z" fill="url(#gG)" stroke="#78350f" stroke-width="1.4" stroke-linejoin="round"/>
        <rect x="5" y="23.5" width="22" height="3.2" rx="1.2" fill="#d97706" stroke="#fef08a" stroke-width="0.9"/>
      </svg>`,

    // 21. Story Chronicle Book (過場劇情)
    story: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="60%" stop-color="#d4af37"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
        </defs>
        <path d="M16 8.5C13 6.5 8.5 6.5 5 8V24C8.5 22.5 13 22.5 16 24.5C19 22.5 23.5 22.5 27 24V8C23.5 6.5 19 6.5 16 8.5Z" fill="#141a2e" stroke="url(#gG)" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M16 8.5V24.5" stroke="url(#gG)" stroke-width="1.6"/>
      </svg>`,

    // 22. Save Seal Crest (存檔管理)
    save: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="60%" stop-color="#d4af37"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
        </defs>
        <path d="M6 6.5H22.5L26 10V25.5H6V6.5Z" fill="#141a2e" stroke="url(#gG)" stroke-width="1.9" stroke-linejoin="round"/>
        <rect x="10.5" y="6.5" width="10" height="7" fill="rgba(212,175,55,0.28)" stroke="url(#gG)" stroke-width="1.3"/>
        <rect x="10" y="17.5" width="12" height="8" rx="1.2" fill="rgba(56,189,248,0.22)" stroke="#fde68a" stroke-width="1.2"/>
      </svg>`,

    // 23. Shield Crest (護盾 / 減傷)
    shield: `
      <svg viewBox="0 0 32 32" fill="none">
        <defs>
          <linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="55%" stop-color="#d4af37"/><stop offset="100%" stop-color="#854d0e"/></linearGradient>
        </defs>
        <path d="M16 4L25.5 7.8V15.8C25.5 22 21.4 26.4 16 28.5C10.6 26.4 6.5 22 6.5 15.8V7.8L16 4Z" fill="rgba(30,41,59,0.9)" stroke="url(#gG)" stroke-width="2"/>
        <path d="M16 8.5V24" stroke="rgba(254,240,138,0.55)" stroke-width="1.5"/>
      </svg>`,

    // 24. Target Reticle Crest (鎖定目標)
    target: `
      <svg viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="9.5" stroke="#fb7185" stroke-width="2"/>
        <circle cx="16" cy="16" r="3.5" fill="#fef08a"/>
        <path d="M16 3V8.5M16 23.5V29M3 16H8.5M23.5 16H29" stroke="#fb7185" stroke-width="2" stroke-linecap="round"/>
      </svg>`
  };

  function getSvg(name, size = 18) {
    const raw = RAW_ICONS[name] || RAW_ICONS.spire_crest;
    const uid = ++uidCounter;
    const safe = raw
      .replace(/id="([a-zA-Z0-9_]+)"/g, `id="$1_ic${uid}"`)
      .replace(/url\(#([a-zA-Z0-9_]+)\)/g, `url(#$1_ic${uid})`);
    return `<span class="tos-svg-ico" style="width:${size}px;height:${size}px;" aria-hidden="true">${safe}</span>`;
  }

  function hydrateDom(root = document) {
    root.querySelectorAll('[data-tos-ico]').forEach((el) => {
      const name = el.dataset.tosIco;
      const size = parseInt(el.dataset.icoSize || '18', 10);
      const raw = RAW_ICONS[name] || RAW_ICONS.spire_crest;
      const uid = ++uidCounter;
      el.innerHTML = raw
        .replace(/id="([a-zA-Z0-9_]+)"/g, `id="$1_ic${uid}"`)
        .replace(/url\(#([a-zA-Z0-9_]+)\)/g, `url(#$1_ic${uid})`);
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
    });
  }

  NS.UiIcons = { svg: getSvg, hydrate: hydrateDom };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => hydrateDom(document));
  } else {
    hydrateDom(document);
  }
})(window.AetherSpire);
