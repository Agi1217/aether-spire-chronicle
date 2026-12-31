/* =========================================================================
   Aether Spire - Upper Battlefield Regional Atmospheric Background Engine
   Subtle, Low-Saturation, Low-Luminance HTML/SVG/Canvas Matte Backdrops
   Designed specifically to frame & spotlight Enemy Cards without competing!
   Supports all 10 Chapters + Endless Aether Spire + Hell Lair + Soul Ruins,
   plus subtle stage-depth atmospheric shifts (Early / Mid / Deep / Boss).
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  // 13 Detailed, Low-Saturation Atmospheric Biome Definitions
  // Layered far/mid/near terrain silhouettes + crisp rim-light highlights so regional
  // geography is clearly legible behind enemy cards while keeping enemy art the focal point!
  const BIOMES = {
    // 🏮 新春特別關卡：凌霄紅金天宮 (Lunar New Year Celestial Palace)
    cny: {
      name: '凌霄天宮・新春賀歲',
      sky: 'linear-gradient(180deg, #24070c 0%, #4b1015 54%, #6a1d17 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 88%, rgba(250, 204, 21, 0.32), transparent 66%)',
      mistColor: 'rgba(239, 68, 68, 0.22)',
      particleType: 'embers',
      pColors: ['rgba(254, 240, 138, 0.65)', 'rgba(248, 113, 113, 0.55)', 'rgba(251, 191, 36, 0.58)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <defs>
            <linearGradient id="cnyRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3f0d12"/><stop offset="100%" stop-color="#190407"/></linearGradient>
          </defs>
          <circle cx="400" cy="68" r="46" fill="rgba(254,240,138,0.14)" stroke="rgba(250,204,21,0.34)" stroke-width="1.4"/>
          <path d="M120,162 Q220,130 320,162 L300,260 L140,260 Z M480,162 Q580,130 680,162 L660,260 L500,260 Z" fill="url(#cnyRoof)" opacity="0.9"/>
          <path d="M260,126 Q400,82 540,126 L516,260 L284,260 Z" fill="#23060a" opacity="0.94"/>
          <path d="M244,132 Q400,76 556,132" stroke="rgba(250,204,21,0.52)" stroke-width="2.2" fill="none"/>
          <circle cx="172" cy="186" r="10" fill="rgba(239,68,68,0.75)" stroke="#facc15" stroke-width="1.4"/>
          <circle cx="628" cy="186" r="10" fill="rgba(239,68,68,0.75)" stroke="#facc15" stroke-width="1.4"/>
        </svg>`
    },

    // 第1章：灰燼邊境 (Ashen Frontier — layered crags, ruined citadel towers, broken stone bridge & distant embers)
    ch1: {
      name: '灰燼邊境',
      sky: 'linear-gradient(180deg, #131823 0%, #1f2430 52%, #2d2628 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 94%, rgba(188, 138, 114, 0.28), transparent 66%)',
      mistColor: 'rgba(166, 158, 166, 0.20)',
      particleType: 'ash',
      pColors: ['rgba(206, 198, 194, 0.44)', 'rgba(176, 168, 164, 0.34)', 'rgba(218, 154, 118, 0.36)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <defs>
            <linearGradient id="e1Far" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2c3240"/><stop offset="100%" stop-color="#171b24"/></linearGradient>
            <linearGradient id="e1Mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#20232d"/><stop offset="100%" stop-color="#11141c"/></linearGradient>
            <linearGradient id="e1Near" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#14161e"/><stop offset="100%" stop-color="#090b10"/></linearGradient>
          </defs>
          <!-- Pale clouded ash-moon & horizon haze -->
          <circle cx="400" cy="54" r="24" fill="rgba(218,208,198,0.12)" stroke="rgba(224,212,202,0.22)" stroke-width="1"/>
          <path d="M90,74 Q220,56 350,72 T680,66" stroke="rgba(186,180,192,0.12)" stroke-width="10" stroke-linecap="round" fill="none"/>
          <!-- Far jagged mountain range -->
          <path d="M0,260 L0,152 L58,122 L108,144 L172,96 L228,136 L296,112 L354,142 L434,98 L496,134 L568,94 L640,130 L722,106 L800,138 L800,260 Z" fill="url(#e1Far)" opacity="0.9"/>
          <path d="M0,152 L58,122 L108,144 L172,96 L228,136 L296,112 L354,142 L434,98 L496,134 L568,94 L640,130 L722,106 L800,138" stroke="rgba(210,196,188,0.26)" stroke-width="1.2" fill="none"/>
          <!-- Mid ruined gothic viaduct arches & distant watchtowers -->
          <path d="M0,260 L0,178 L112,178 L112,146 L138,146 L138,178 L215,178 L215,212 Q245,184 275,212 L275,182 L322,182 L322,216 Q356,186 390,216 L390,184 L455,184 L455,214 Q488,186 520,214 L520,178 L652,178 L652,140 L678,140 L678,178 L800,178 L800,260 Z" fill="url(#e1Mid)" opacity="0.92"/>
          <!-- Foreground broken gothic battlements, spire & watchtower -->
          <path d="M0,260 L0,184 L38,184 L38,128 L52,128 L52,142 L66,142 L66,128 L80,128 L80,142 L94,142 L94,128 L108,128 L108,182 L162,182 L162,164 L182,164 L182,182 L248,196 L332,208 L468,206 L552,186 L574,124 L592,102 L610,124 L624,178 L674,178 L674,160 L696,160 L696,178 L734,172 L734,136 L752,136 L752,150 L768,150 L768,136 L784,136 L784,150 L800,150 L800,260 Z" fill="url(#e1Near)" opacity="0.97"/>
          <!-- Warm dim beacon slits & stone rim highlights -->
          <rect x="68" y="154" width="6" height="16" rx="2" fill="rgba(224,146,96,0.48)"/>
          <rect x="589" y="132" width="6" height="18" rx="2" fill="rgba(224,146,96,0.52)"/>
          <rect x="758" y="160" width="5" height="14" rx="2" fill="rgba(224,146,96,0.42)"/>
          <path d="M38,128 L108,128 M162,164 L182,164 M574,124 L592,102 L610,124 M674,160 L696,160 M734,136 L800,136" stroke="rgba(216,198,188,0.34)" stroke-width="1.4" fill="none"/>
        </svg>`
    },

    // 第2章：永夜密林 (Eternal Night Forest — moonbeams, layered pine & ancient oak canopy, vines & ferns)
    ch2: {
      name: '永夜密林',
      sky: 'linear-gradient(180deg, #0d181a 0%, #162829 52%, #1d332d 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 84%, rgba(114, 174, 146, 0.26), transparent 66%)',
      mistColor: 'rgba(132, 184, 162, 0.22)',
      particleType: 'fireflies',
      pColors: ['rgba(182, 224, 168, 0.48)', 'rgba(142, 198, 178, 0.38)', 'rgba(216, 232, 182, 0.36)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <defs>
            <linearGradient id="e2Far" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e3533"/><stop offset="100%" stop-color="#101f1e"/></linearGradient>
            <linearGradient id="e2Mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#152725"/><stop offset="100%" stop-color="#0c1716"/></linearGradient>
          </defs>
          <!-- Soft slanted moonbeam rays piercing forest canopy -->
          <polygon points="150,0 235,0 140,260 65,260" fill="rgba(164,214,192,0.085)"/>
          <polygon points="360,0 440,0 375,260 305,260" fill="rgba(164,214,192,0.06)"/>
          <polygon points="540,0 640,0 520,260 440,260" fill="rgba(164,214,192,0.08)"/>
          <!-- Far layered misty pine treeline -->
          <path d="M0,260 L0,138 L24,104 L46,134 L76,88 L108,136 L146,98 L184,140 L236,108 L280,144 L346,114 L400,146 L464,104 L512,138 L568,90 L614,132 L668,94 L714,136 L760,98 L800,130 L800,260 Z" fill="url(#e2Far)" opacity="0.92"/>
          <path d="M0,138 L24,104 L46,134 L76,88 L108,136 L146,98 L184,140 L236,108 L280,144 L346,114 L400,146 L464,104 L512,138 L568,90 L614,132 L668,94 L714,136 L760,98 L800,130" stroke="rgba(156,204,182,0.28)" stroke-width="1.2" fill="none"/>
          <!-- Mid-ground woodland hills & standing tree trunks -->
          <path d="M0,260 L0,174 Q190,148 395,182 T800,168 L800,260 Z" fill="url(#e2Mid)" opacity="0.94"/>
          <path d="M126,260 L132,126 L144,126 L150,260 Z M264,260 L269,144 L278,144 L283,260 Z M522,260 L527,140 L536,140 L541,260 Z M654,260 L660,122 L672,122 L678,260 Z" fill="#0d1918" opacity="0.88"/>
          <!-- Foreground gnarled ancient tree trunks & boughs framing edges -->
          <path d="M0,260 L0,24 C40,56 76,84 114,106 C74,98 46,108 32,144 L54,260 Z" fill="#091312" opacity="0.96"/>
          <path d="M800,260 L800,20 C756,52 722,82 684,104 C724,96 752,110 768,148 L746,260 Z" fill="#091312" opacity="0.96"/>
          <!-- Hanging mossy vines & glowing forest rim edges -->
          <path d="M44,0 Q54,48 38,94 M92,0 Q84,42 98,78 M142,0 Q138,34 148,62 M664,0 Q672,38 660,72 M714,0 Q724,48 708,90 M760,0 Q750,42 764,78" stroke="rgba(144,196,168,0.34)" stroke-width="1.6" fill="none"/>
        </svg>`
    },

    // 第3章：赤焰火山 (Crimson Caldera — twin obsidian volcanic peaks, glowing magma rivers & basalt cliffs)
    ch3: {
      name: '赤焰火山',
      sky: 'linear-gradient(180deg, #160e12 0%, #27171a 52%, #3a1f1b 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 96%, rgba(214, 102, 66, 0.34), transparent 64%)',
      mistColor: 'rgba(186, 108, 82, 0.22)',
      particleType: 'embers',
      pColors: ['rgba(232, 146, 94, 0.50)', 'rgba(214, 104, 76, 0.42)', 'rgba(242, 198, 132, 0.38)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <defs>
            <linearGradient id="e3Far" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#351e20"/><stop offset="100%" stop-color="#1a1012"/></linearGradient>
            <linearGradient id="e3Near" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1d1214"/><stop offset="100%" stop-color="#0c0709"/></linearGradient>
          </defs>
          <!-- Glowing volcanic plume behind twin calderas -->
          <ellipse cx="268" cy="86" rx="76" ry="34" fill="rgba(214,104,64,0.16)"/>
          <ellipse cx="540" cy="74" rx="86" ry="38" fill="rgba(214,104,64,0.18)"/>
          <!-- Distant volcanic caldera peaks -->
          <path d="M0,260 L0,154 L88,120 L166,144 L236,84 L294,84 L356,142 L442,126 L508,72 L566,72 L636,138 L718,112 L800,144 L800,260 Z" fill="url(#e3Far)" opacity="0.92"/>
          <path d="M236,84 L294,84 M508,72 L566,72" stroke="rgba(244,144,88,0.62)" stroke-width="2.4" fill="none"/>
          <path d="M0,154 L88,120 L166,144 L236,84 M294,84 L356,142 L442,126 L508,72 M566,72 L636,138 L718,112 L800,144" stroke="rgba(216,134,104,0.32)" stroke-width="1.3" fill="none"/>
          <!-- Glowing magma streams descending caldera slopes -->
          <path d="M262,88 Q250,124 274,154 T252,202 M538,76 Q552,118 524,152 T548,200" stroke="rgba(232,112,62,0.44)" stroke-width="2" fill="none"/>
          <!-- Foreground jagged obsidian basalt cliffs -->
          <path d="M0,260 L0,174 L68,146 L138,186 L218,170 L316,204 L484,204 L582,170 L664,188 L734,144 L800,174 L800,260 Z" fill="url(#e3Near)" opacity="0.96"/>
          <path d="M0,174 L68,146 L138,186 L218,170 L316,204 L484,204 L582,170 L664,188 L734,144 L800,174" stroke="rgba(222,124,84,0.34)" stroke-width="1.3" fill="none"/>
          <!-- Branching magma fissure cracks along valley floor -->
          <path d="M104,228 Q195,212 296,232 T452,226 M490,232 Q582,212 696,228" stroke="rgba(236,120,66,0.48)" stroke-width="1.8" fill="none"/>
        </svg>`
    },

    // 第4章：聖輝神殿 (Sanctuary of Dawn — grand gothic cathedral rose window, vaulted arches, columns & light shafts)
    ch4: {
      name: '聖輝神殿',
      sky: 'linear-gradient(180deg, #161824 0%, #242636 54%, #302a26 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 24%, rgba(226, 204, 156, 0.24), transparent 66%)',
      mistColor: 'rgba(214, 198, 166, 0.18)',
      particleType: 'dust',
      pColors: ['rgba(234, 218, 178, 0.44)', 'rgba(208, 196, 176, 0.34)', 'rgba(244, 236, 214, 0.36)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <!-- Soft cathedral light shafts descending from rose window -->
          <polygon points="318,0 482,0 590,260 210,260" fill="rgba(234,214,168,0.085)"/>
          <polygon points="104,0 184,0 240,260 130,260" fill="rgba(234,214,168,0.045)"/>
          <polygon points="616,0 696,0 670,260 560,260" fill="rgba(234,214,168,0.045)"/>
          <!-- Ornate gothic rose window filigree -->
          <g stroke="rgba(224,206,166,0.34)" stroke-width="1.4" fill="none" transform="translate(400,74)">
            <circle r="56" fill="rgba(224,206,166,0.05)"/><circle r="40"/><circle r="22"/><circle r="9"/>
            <line x1="-56" y1="0" x2="56" y2="0"/><line x1="0" y1="-56" x2="0" y2="56"/>
            <line x1="-40" y1="-40" x2="40" y2="40"/><line x1="40" y1="-40" x2="-40" y2="40"/>
          </g>
          <!-- Recessed distant cathedral nave colonnade -->
          <path d="M230,136 Q272,72 314,136 L314,230 L298,230 L298,142 Q272,96 246,142 L246,230 L230,230 Z" fill="#1e202d" opacity="0.88"/>
          <path d="M486,136 Q528,72 570,136 L570,230 L554,230 L554,142 Q528,96 502,142 L502,230 L486,230 Z" fill="#1e202d" opacity="0.88"/>
          <!-- Main gothic pointed arches & fluted foreground pillars -->
          <path d="M0,260 L0,0 L66,0 L66,260 Z M734,260 L734,0 L800,0 L800,260 Z" fill="#11131d" opacity="0.92"/>
          <path d="M66,94 Q148,14 230,94 L230,260 L204,260 L204,104 Q148,46 92,104 L92,260 L66,260 Z" fill="#181a26" opacity="0.92"/>
          <path d="M570,94 Q652,14 734,94 L734,260 L708,260 L708,104 Q652,46 596,104 L596,260 L570,260 Z" fill="#181a26" opacity="0.92"/>
          <path d="M66,94 Q148,14 230,94 M570,94 Q652,14 734,94 M230,136 Q272,72 314,136 M486,136 Q528,72 570,136" stroke="rgba(222,204,166,0.32)" stroke-width="1.3" fill="none"/>
          <!-- Stepped marble sanctuary dais -->
          <path d="M180,224 L620,224 L620,238 L180,238 Z" fill="#151722" opacity="0.9"/>
          <path d="M0,238 L800,238 L800,260 L0,260 Z" fill="#0d0f17" opacity="0.95"/>
          <line x1="180" y1="224" x2="620" y2="224" stroke="rgba(224,206,166,0.3)" stroke-width="1.2"/>
        </svg>`
    },

    // 第5章：凍結星海 (Frozen Starlight Sea — arctic aurora bands, crystalline glacier spires & frozen sea ridge)
    ch5: {
      name: '凍結星海',
      sky: 'linear-gradient(180deg, #0d1726 0%, #16293d 54%, #1d364a 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 24%, rgba(132, 198, 224, 0.26), transparent 66%)',
      mistColor: 'rgba(156, 202, 226, 0.22)',
      particleType: 'snow',
      pColors: ['rgba(218, 238, 250, 0.48)', 'rgba(174, 212, 234, 0.38)', 'rgba(236, 246, 255, 0.40)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <defs>
            <linearGradient id="e5Far" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#223b52"/><stop offset="100%" stop-color="#122232"/></linearGradient>
            <linearGradient id="e5Near" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#142638"/><stop offset="100%" stop-color="#0a1420"/></linearGradient>
          </defs>
          <!-- Flowing arctic aurora veils -->
          <path d="M20,54 Q210,12 390,46 T780,28 L780,66 Q575,92 390,68 T20,88 Z" fill="rgba(128,214,224,0.14)"/>
          <path d="M90,34 Q280,8 470,38 T750,22" stroke="rgba(166,232,240,0.28)" stroke-width="1.6" fill="none"/>
          <!-- Far jagged crystal glacier mountains -->
          <path d="M0,260 L0,144 L70,92 L134,138 L216,74 L288,136 L382,116 L464,142 L554,80 L630,130 L718,88 L800,140 L800,260 Z" fill="url(#e5Far)" opacity="0.92"/>
          <!-- Faceted glacier light slopes -->
          <path d="M70,92 L104,136 L134,138 Z M216,74 L248,134 L288,136 Z M554,80 L588,132 L630,130 Z M718,88 L748,138 L800,140 Z" fill="rgba(164,214,238,0.14)"/>
          <path d="M0,144 L70,92 L134,138 L216,74 L288,136 L382,116 L464,142 L554,80 L630,130 L718,88 L800,140" stroke="rgba(196,232,248,0.38)" stroke-width="1.3" fill="none"/>
          <!-- Foreground crystalline ice ridge & shards -->
          <path d="M0,260 L0,178 L84,148 L152,188 L244,168 L334,202 L466,202 L558,166 L648,190 L724,146 L800,178 L800,260 Z" fill="url(#e5Near)" opacity="0.96"/>
          <path d="M84,148 L112,186 M244,168 L272,200 M558,166 L592,196 M724,146 L752,184" stroke="rgba(192,228,246,0.34)" stroke-width="1.2" fill="none"/>
          <line x1="120" y1="226" x2="680" y2="226" stroke="rgba(176,220,240,0.22)" stroke-width="1"/>
        </svg>`
    },

    // 第6章：雷霆機械神都 (Thunder Clockwork Citadel — rotating giant spoked gears, steel viaducts & Tesla spires)
    ch6: {
      name: '雷霆機械神都',
      sky: 'linear-gradient(180deg, #111722 0%, #1d2534 54%, #252e3e 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 82%, rgba(148, 178, 214, 0.26), transparent 64%)',
      mistColor: 'rgba(156, 176, 204, 0.20)',
      particleType: 'rain',
      pColors: ['rgba(186, 208, 236, 0.38)', 'rgba(154, 182, 216, 0.28)', 'rgba(214, 228, 246, 0.32)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <!-- Slow rotating colossal brass-steel clockwork gears with spokes -->
          <g class="env-spin-slow" style="transform-origin:178px 122px" stroke="rgba(176,198,224,0.30)" stroke-width="2.2" fill="none">
            <circle cx="178" cy="122" r="62" stroke-dasharray="11 8"/>
            <circle cx="178" cy="122" r="46"/>
            <circle cx="178" cy="122" r="15"/>
            <line x1="178" y1="76" x2="178" y2="168"/><line x1="132" y1="122" x2="224" y2="122"/>
            <line x1="145" y1="89" x2="211" y2="155"/><line x1="211" y1="89" x2="145" y2="155"/>
          </g>
          <g class="env-spin-rev" style="transform-origin:622px 112px" stroke="rgba(176,198,224,0.28)" stroke-width="2.2" fill="none">
            <circle cx="622" cy="112" r="68" stroke-dasharray="12 9"/>
            <circle cx="622" cy="112" r="50"/>
            <circle cx="622" cy="112" r="17"/>
            <line x1="622" y1="62" x2="622" y2="162"/><line x1="572" y1="112" x2="672" y2="112"/>
            <line x1="586" y1="76" x2="658" y2="148"/><line x1="658" y1="76" x2="586" y2="148"/>
          </g>
          <!-- Distant steel citadel & suspension truss -->
          <path d="M0,186 L800,186 L800,196 L0,196 Z" fill="#1b2332" opacity="0.9"/>
          <path d="M180,186 L230,148 L280,186 L330,148 L380,186 L430,148 L480,186 L530,148 L580,186 L620,148" stroke="rgba(166,188,216,0.26)" stroke-width="1.4" fill="none"/>
          <!-- Industrial gothic steel citadel spires & lightning rods -->
          <path d="M0,260 L0,154 L36,154 L52,86 L68,154 L110,154 L110,132 L156,132 L156,174 L256,194 L380,204 L544,194 L644,174 L644,132 L690,132 L690,154 L732,154 L748,82 L764,154 L800,154 L800,260 Z" fill="#101621" opacity="0.96"/>
          <path d="M52,64 L52,86 M748,60 L748,82 M110,132 L156,132 M644,132 L690,132" stroke="rgba(192,216,244,0.42)" stroke-width="1.5" fill="none"/>
          <circle cx="52" cy="64" r="3" fill="rgba(148,218,255,0.65)"/><circle cx="748" cy="60" r="3" fill="rgba(148,218,255,0.65)"/>
          <rect x="122" y="146" width="8" height="12" fill="rgba(142,202,248,0.34)"/><rect x="138" y="146" width="8" height="12" fill="rgba(142,202,248,0.34)"/>
          <rect x="654" y="146" width="8" height="12" fill="rgba(142,202,248,0.34)"/><rect x="670" y="146" width="8" height="12" fill="rgba(142,202,248,0.34)"/>
        </svg>`
    },

    // 第7章：永夜冥淵死國 (Necropolis of the Abyss — eclipsed silver moon, gothic mausoleums & obelisks)
    ch7: {
      name: '永夜冥淵死國',
      sky: 'linear-gradient(180deg, #110e1d 0%, #1d1830 54%, #29203b 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 30%, rgba(164, 142, 208, 0.26), transparent 62%)',
      mistColor: 'rgba(164, 148, 202, 0.22)',
      particleType: 'wisps',
      pColors: ['rgba(198, 178, 232, 0.44)', 'rgba(164, 152, 206, 0.34)', 'rgba(218, 204, 244, 0.36)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <!-- Glowing eclipsed moon with silver-violet corona -->
          <circle cx="400" cy="64" r="42" fill="rgba(182,162,226,0.12)"/>
          <circle cx="400" cy="64" r="30" fill="#131020" stroke="rgba(212,196,244,0.48)" stroke-width="2"/>
          <!-- Far crypt cathedrals & carved obelisks -->
          <path d="M0,260 L0,162 L54,146 L70,96 L86,146 L146,160 L188,132 L202,84 L216,132 L272,172 L528,172 L584,132 L598,84 L612,132 L654,160 L714,146 L730,96 L746,146 L800,162 L800,260 Z" fill="#1d182d" opacity="0.92"/>
          <path d="M70,96 L70,154 M202,84 L202,158 M598,84 L598,158 M730,96 L730,154" stroke="rgba(196,178,232,0.34)" stroke-width="1.3" fill="none"/>
          <!-- Foreground cemetery ridge & wrought-iron fence pickets -->
          <path d="M0,260 L0,192 L120,184 L240,208 L560,208 L680,184 L800,192 L800,260 Z" fill="#0f0c18" opacity="0.96"/>
          <path d="M24,192 L24,174 M52,190 L52,172 M80,188 L80,170 M108,186 L108,168 M692,186 L692,168 M720,188 L720,170 M748,190 L748,172 M776,192 L776,174" stroke="rgba(184,168,216,0.32)" stroke-width="1.6"/>
        </svg>`
    },

    // 第8章：黃金烈日神域 (Sunlit Desert Citadel — veiled desert sun, twin pyramids, sandstone temple & sweeping dunes)
    ch8: {
      name: '黃金烈日神域',
      sky: 'linear-gradient(180deg, #1b140d 0%, #2c2015 54%, #3c2b1c 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 68%, rgba(224, 178, 114, 0.28), transparent 64%)',
      mistColor: 'rgba(208, 176, 128, 0.22)',
      particleType: 'sand',
      pColors: ['rgba(232, 202, 152, 0.44)', 'rgba(204, 172, 126, 0.34)', 'rgba(244, 222, 182, 0.36)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <!-- Veiled golden desert sun disk & halo -->
          <circle cx="400" cy="76" r="52" fill="rgba(226,184,118,0.10)"/>
          <circle cx="400" cy="76" r="34" fill="rgba(226,184,118,0.16)" stroke="rgba(238,204,142,0.36)" stroke-width="1.4"/>
          <!-- Far twin grand pyramids with lit faces -->
          <path d="M0,260 L0,174 L132,96 L264,174 L536,174 L668,102 L800,174 L800,260 Z" fill="#2b2015" opacity="0.92"/>
          <polygon points="132,96 264,174 166,174" fill="rgba(234,196,138,0.13)"/>
          <polygon points="668,102 800,174 702,174" fill="rgba(234,196,138,0.13)"/>
          <path d="M0,174 L132,96 L264,174 M536,174 L668,102 L800,174" stroke="rgba(232,196,138,0.34)" stroke-width="1.3" fill="none"/>
          <!-- Ancient sandstone temple obelisks -->
          <path d="M56,260 L62,116 L76,102 L90,116 L96,260 Z M704,260 L710,116 L724,102 L738,116 L744,260 Z" fill="#1c140d" opacity="0.94"/>
          <path d="M76,102 L76,204 M724,102 L724,204" stroke="rgba(226,188,132,0.32)" stroke-width="1.2"/>
          <!-- Sweeping twilight desert dunes with sunlit crests -->
          <path d="M0,260 L0,192 Q185,160 368,196 T800,186 L800,260 Z" fill="#140f0a" opacity="0.96"/>
          <path d="M0,192 Q185,160 368,196 T800,186" stroke="rgba(234,198,142,0.34)" stroke-width="1.4" fill="none"/>
        </svg>`
    },

    // 第9章：翠星幻夢仙境 (Emerald Dream Fae Realm — floating crystal islands, crescent moon & misty glade arch)
    ch9: {
      name: '翠星幻夢仙境',
      sky: 'linear-gradient(180deg, #0d1a22 0%, #162b34 54%, #1e3b3e 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 68%, rgba(118, 198, 184, 0.28), transparent 64%)',
      mistColor: 'rgba(142, 208, 198, 0.22)',
      particleType: 'pollen',
      pColors: ['rgba(168, 232, 216, 0.48)', 'rgba(198, 236, 206, 0.38)', 'rgba(218, 244, 238, 0.36)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <!-- Pale dream crescent moon -->
          <path d="M408,34 A26,26 0 1,0 408,86 A20,20 0 1,1 408,34 Z" fill="rgba(192,238,228,0.30)"/>
          <!-- Floating rune crystal shards & islands -->
          <polygon points="146,66 164,32 182,66 164,104" fill="#1e3c42" stroke="rgba(166,226,216,0.44)" stroke-width="1.4"/>
          <polygon points="618,60 636,28 654,60 636,98" fill="#1e3c42" stroke="rgba(166,226,216,0.44)" stroke-width="1.4"/>
          <polygon points="278,86 288,68 298,86 288,108" fill="#1b363c" stroke="rgba(166,226,216,0.36)" stroke-width="1.1"/>
          <polygon points="502,82 512,64 522,82 512,104" fill="#1b363c" stroke="rgba(166,226,216,0.36)" stroke-width="1.1"/>
          <!-- Misty rolling fairy glade hills & arched stone bridge -->
          <path d="M0,260 L0,164 Q195,124 400,166 T800,154 L800,260 Z" fill="#162e34" opacity="0.92"/>
          <path d="M0,164 Q195,124 400,166 T800,154" stroke="rgba(168,226,214,0.32)" stroke-width="1.3" fill="none"/>
          <path d="M0,260 L0,198 Q240,174 480,206 T800,192 L800,260 Z" fill="#0d1d22" opacity="0.96"/>
          <path d="M0,198 Q240,174 480,206 T800,192" stroke="rgba(156,216,204,0.28)" stroke-width="1.2" fill="none"/>
        </svg>`
    },

    // 第10章：聖塔之巔 (Apex of the Aether Spire — triple-ring rotating astrolabe, floating pillars & cloud sea)
    ch10: {
      name: '聖塔之巔',
      sky: 'linear-gradient(180deg, #0d0f1e 0%, #191d36 54%, #25233e 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 44%, rgba(176, 166, 224, 0.26), transparent 64%)',
      mistColor: 'rgba(182, 174, 222, 0.20)',
      particleType: 'stars',
      pColors: ['rgba(226, 222, 248, 0.48)', 'rgba(206, 194, 236, 0.38)', 'rgba(242, 226, 186, 0.36)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <!-- Colossal rotating celestial astrolabe -->
          <g class="env-spin-slow" style="transform-origin:400px 116px" stroke="rgba(208,198,242,0.32)" stroke-width="1.5" fill="none">
            <circle cx="400" cy="116" r="98" stroke-dasharray="14 8"/>
            <circle cx="400" cy="116" r="74"/>
            <ellipse cx="400" cy="116" rx="98" ry="32"/>
            <ellipse cx="400" cy="116" rx="32" ry="98"/>
          </g>
          <!-- Distant cloud-sea peaks -->
          <path d="M0,260 L0,188 Q140,162 280,186 T560,182 T800,188 L800,260 Z" fill="#181a2d" opacity="0.88"/>
          <!-- Broken celestial sanctuary fluted columns -->
          <path d="M32,260 L32,78 L66,94 L66,260 Z M108,260 L108,128 L138,116 L138,260 Z M662,260 L662,116 L692,128 L692,260 Z M734,260 L734,94 L768,78 L768,260 Z" fill="#111322" opacity="0.94"/>
          <path d="M32,78 L66,94 M108,128 L138,116 M662,116 L692,128 M734,94 L768,78" stroke="rgba(216,206,244,0.38)" stroke-width="1.5" fill="none"/>
          <path d="M0,260 L0,212 L800,212 L800,260 Z" fill="#0b0d18" opacity="0.96"/>
          <line x1="0" y1="212" x2="800" y2="212" stroke="rgba(204,196,238,0.28)" stroke-width="1.2"/>
        </svg>`
    },

    // 無盡星穹塔 (Endless Aether Spire — soaring cathedral monolith arches & astral vault)
    tower: {
      name: '無盡星穹塔',
      sky: 'linear-gradient(180deg, #0f1224 0%, #1b203a 54%, #242946 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 84%, rgba(154, 178, 228, 0.28), transparent 64%)',
      mistColor: 'rgba(164, 182, 226, 0.20)',
      particleType: 'stars',
      pColors: ['rgba(204, 222, 250, 0.46)', 'rgba(216, 202, 244, 0.38)', 'rgba(236, 224, 190, 0.36)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <!-- Infinite soaring spire vault arches -->
          <g stroke="rgba(186,204,242,0.34)" stroke-width="1.6" fill="none">
            <path d="M110,260 L110,74 Q400,-24 690,74 L690,260"/>
            <path d="M196,260 L196,98 Q400,22 604,98 L604,260"/>
            <path d="M282,260 L282,126 Q400,66 518,126 L518,260"/>
          </g>
          <path d="M0,260 L0,0 L74,0 L74,260 Z M726,260 L726,0 L800,0 L800,260 Z" fill="#0f1220" opacity="0.92"/>
          <path d="M0,260 L0,214 L800,214 L800,260 Z" fill="#0b0d18" opacity="0.96"/>
          <line x1="74" y1="214" x2="726" y2="214" stroke="rgba(196,214,248,0.34)" stroke-width="1.3"/>
        </svg>`
    },

    // 地獄級・黑龍王 (Abyssal Dragon Lair — obsidian stalactites, dragon-bone cavern ribs & molten rift)
    hell: {
      name: '深淵龍窟',
      sky: 'linear-gradient(180deg, #150c18 0%, #241422 54%, #32181e 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 94%, rgba(196, 86, 98, 0.32), transparent 64%)',
      mistColor: 'rgba(176, 96, 112, 0.22)',
      particleType: 'embers',
      pColors: ['rgba(224, 122, 112, 0.48)', 'rgba(192, 118, 176, 0.38)', 'rgba(232, 192, 134, 0.36)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <!-- Hanging obsidian cavern stalactites -->
          <path d="M0,0 L800,0 L800,52 L742,18 L688,68 L634,22 L578,48 L512,14 L440,38 L362,16 L298,52 L232,18 L170,70 L112,24 L54,60 L0,30 Z" fill="#120a14" opacity="0.94"/>
          <path d="M0,30 L54,60 L112,24 L170,70 L232,18 L298,52 L362,16 L440,38 L512,14 L578,48 L634,22 L688,68 L742,18 L800,52" stroke="rgba(206,118,132,0.32)" stroke-width="1.3" fill="none"/>
          <!-- Deep cavern ridge & molten abyssal crack -->
          <path d="M0,260 L0,170 L110,136 L208,186 L320,204 L480,204 L592,186 L690,136 L800,170 L800,260 Z" fill="#120b14" opacity="0.96"/>
          <path d="M134,226 Q256,210 398,230 T668,224" stroke="rgba(226,96,104,0.46)" stroke-width="1.8" fill="none"/>
        </svg>`
    },

    // 古靈魂之遺跡 (Ancient Soul Ruins — runic standing monoliths, stone arch & glowing spirit mist)
    soul: {
      name: '古靈魂之遺跡',
      sky: 'linear-gradient(180deg, #0d1620 0%, #172532 54%, #1f323c 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 80%, rgba(124, 188, 198, 0.28), transparent 64%)',
      mistColor: 'rgba(144, 196, 208, 0.22)',
      particleType: 'wisps',
      pColors: ['rgba(172, 224, 232, 0.46)', 'rgba(190, 208, 238, 0.38)', 'rgba(218, 244, 248, 0.36)'],
      svg: () => `
        <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" class="env-svg-scene">
          <path d="M68,260 L78,104 L114,96 L124,260 Z M202,260 L210,144 L238,136 L246,260 Z M554,260 L562,136 L590,144 L598,260 Z M676,260 L686,96 L722,104 L732,260 Z" fill="#172532" opacity="0.94"/>
          <path d="M96,120 L96,192 M224,154 L224,200 M576,154 L576,200 M704,120 L704,192" stroke="rgba(164,224,232,0.42)" stroke-width="1.6" stroke-dasharray="6 5"/>
          <path d="M0,260 L0,198 Q200,176 400,202 T800,194 L800,260 Z" fill="#0d161e" opacity="0.96"/>
          <path d="M0,198 Q200,176 400,202 T800,194" stroke="rgba(164,218,228,0.32)" stroke-width="1.3" fill="none"/>
        </svg>`
    }
  };

  class StageEnvBackdrop {
    constructor() {
      this.rootEl = document.getElementById('stage-env-backdrop');
      this.skyEl = document.getElementById('stage-env-sky');
      this.sceneryEl = document.getElementById('stage-env-scenery');
      this.mistEl = document.getElementById('stage-env-mist');
      this.canvas = document.getElementById('stage-env-canvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;

      this.currentKey = null;
      this.currentDepth = 'early'; // 'early' | 'mid' | 'deep' | 'boss'
      this.particles = [];
      this.rafId = null;
      this.lastTs = 0;
      this.w = 0;
      this.h = 0;

      if (this.canvas) {
        this._resize();
        window.addEventListener('resize', () => this._resize());
      }
    }

    _resize() {
      if (!this.canvas || !this.rootEl) return;
      const rect = this.rootEl.getBoundingClientRect();
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || (window.innerWidth || 999) <= 520;
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      this.w = Math.max(320, Math.round(rect.width || 560));
      this.h = Math.max(160, Math.round(rect.height || 220));
      this.canvas.width = Math.floor(this.w * dpr);
      this.canvas.height = Math.floor(this.h * dpr);
      if (this.ctx) this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resolveBiomeKey(bgKey, specialStageId = null, towerRun = null) {
      if (towerRun) return 'tower';
      if ((specialStageId && specialStageId.startsWith('special_cny')) || bgKey === 'cny') return 'cny';
      if (specialStageId === 'special_hell_nidhogg' || specialStageId === 'special_hell_dragon' || bgKey === 'hell') return 'hell';
      if (specialStageId === 'special_soul_ruins' || bgKey === 'soul') return 'soul';
      if (typeof bgKey === 'number' && bgKey >= 0 && bgKey <= 9) return `ch${bgKey + 1}`;
      if (typeof bgKey === 'string' && BIOMES[bgKey]) return bgKey;
      return 'ch1';
    }

    setEnvironment(bgKey, opts = {}) {
      if (!this.rootEl) return;
      const key = this.resolveBiomeKey(bgKey, opts.specialStageId, opts.towerRun);
      const stageIdx = typeof opts.stageIndex === 'number' ? opts.stageIndex : 0;
      const depth = opts.isBossWave
        ? 'boss'
        : stageIdx >= 7
          ? 'deep'
          : stageIdx >= 3
            ? 'mid'
            : 'early';

      const biome = BIOMES[key] || BIOMES.ch1;
      const biomeChanged = key !== this.currentKey;
      this.currentKey = key;
      this.currentDepth = depth;

      this.rootEl.dataset.biome = key;
      this.rootEl.dataset.stageDepth = depth;

      if (this.skyEl) {
        this.skyEl.style.background = `${biome.horizonGlow}, ${biome.sky}`;
      }
      if (this.mistEl) {
        this.mistEl.style.setProperty('--env-mist-color', biome.mistColor);
      }
      if (biomeChanged && this.sceneryEl) {
        this.sceneryEl.innerHTML = biome.svg();
      }

      this._resize();
      if (biomeChanged || this.particles.length === 0) {
        this._seedParticles(biome, depth);
      }
      this._ensureLoop();
    }

    _seedParticles(biome, depth) {
      const count = depth === 'boss' ? 38 : depth === 'deep' ? 34 : 28;
      const type = biome.particleType;
      const colors = biome.pColors;
      this.particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * (this.w || 580),
        y: Math.random() * (this.h || 220),
        r: type === 'rain' ? (0.8 + Math.random() * 0.7) : (0.9 + Math.random() * 1.9),
        len: type === 'rain' ? (10 + Math.random() * 14) : 0,
        vx: type === 'sand' ? (18 + Math.random() * 24)
          : type === 'rain' ? -(14 + Math.random() * 10)
          : (Math.random() - 0.5) * 10,
        vy: type === 'embers' || type === 'wisps' ? -(7 + Math.random() * 14)
          : type === 'snow' ? (8 + Math.random() * 14)
          : type === 'rain' ? (88 + Math.random() * 52)
          : type === 'ash' ? (4 + Math.random() * 8)
          : (Math.random() - 0.5) * 6,
        phase: Math.random() * Math.PI * 2,
        twinkleSpd: 0.9 + Math.random() * 1.8,
        color: colors[i % colors.length]
      }));
    }

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.canvas) {
        this.canvas.width = 1;
        this.canvas.height = 1;
        this.w = 0;
        this.h = 0;
      }
    }

    _ensureLoop() {
      if (this.rafId || !this.ctx) return;
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || (window.innerWidth || 999) <= 520;
      if (isMobile) {
        // Avoid running a 2nd simultaneous ambient canvas loop on mobile (battle-ambient-vfx handles atmosphere!)
        if (this.canvas) {
          this.canvas.width = 1;
          this.canvas.height = 1;
          this.canvas.style.display = 'none';
        }
        return;
      }
      if (!this._visBound) {
        this._visBound = true;
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) {
            if (this.rafId) {
              cancelAnimationFrame(this.rafId);
              this.rafId = null;
            }
          } else if (this.rootEl && !this.rafId) {
            const stage = document.getElementById('stage-frame');
            if (stage && !stage.classList.contains('hidden')) {
              this._ensureLoop();
            }
          }
        });
      }
      if (!this.w || !this.h) {
        try { if (typeof this.resize === 'function') this.resize(); } catch {}
      }
      this.lastTs = performance.now();
      const step = (now) => {
        if (!this.ctx || !this.rootEl || document.hidden) {
          this.rafId = null;
          return;
        }
        const stage = document.getElementById('stage-frame');
        if (stage && stage.classList.contains('hidden')) {
          this.stop();
          return;
        }
        const dt = Math.min(0.05, Math.max(0.008, (now - this.lastTs) / 1000));
        this.lastTs = now;
        this._renderFrame(dt, now * 0.001);
        this.rafId = requestAnimationFrame(step);
      };
      this.rafId = requestAnimationFrame(step);
    }

    _renderFrame(dt, sec) {
      const ctx = this.ctx;
      const w = this.w;
      const h = this.h;
      if (!w || !h) return;
      const biome = BIOMES[this.currentKey] || BIOMES.ch1;
      const type = biome.particleType;

      ctx.clearRect(0, 0, w, h);

      // Subtle atmospheric dim cloud-lightning glimmer for Thunder Citadel (ch6)
      if (type === 'rain' && Math.sin(sec * 0.7) > 0.985) {
        ctx.fillStyle = 'rgba(148, 168, 202, 0.045)';
        ctx.fillRect(0, 0, w, h);
      }

      for (const p of this.particles) {
        if (type === 'fireflies' || type === 'pollen' || type === 'wisps') {
          p.x += (p.vx + Math.sin(sec * 0.8 + p.phase) * 6) * dt;
          p.y += (p.vy + Math.cos(sec * 0.65 + p.phase) * 4) * dt;
        } else if (type === 'ash' || type === 'snow') {
          p.x += (p.vx + Math.sin(sec * 1.1 + p.phase) * 7) * dt;
          p.y += p.vy * dt;
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }

        // Seamless wrap-around
        if (p.x < -12) p.x = w + 10;
        if (p.x > w + 12) p.x = -10;
        if (p.y < -12) p.y = h + 10;
        if (p.y > h + 12) p.y = -10;

        const pulse = 0.55 + 0.45 * Math.sin(sec * p.twinkleSpd + p.phase);

        if (type === 'rain') {
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = 0.65 * pulse;
          ctx.lineWidth = p.r;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 0.14, p.y + p.len);
          ctx.stroke();
        } else if (type === 'stars' && p.r > 1.7) {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = pulse;
          const s = p.r * 1.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - s);
          ctx.lineTo(p.x + s * 0.3, p.y);
          ctx.lineTo(p.x, p.y + s);
          ctx.lineTo(p.x - s * 0.3, p.y);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = pulse;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
  }

  NS.StageEnvBackdrop = StageEnvBackdrop;
  NS.STAGE_ENV_BIOMES = BIOMES;
})(window.AetherSpire);
