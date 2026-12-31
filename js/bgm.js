/* =========================================================================
   Aether Spire - Medieval Knight War Epic Film-Score Orchestral Engine v4.0
   Inspired by Kingdom of Heaven, Gladiator, Lord of the Rings, Game of Thrones,
   Braveheart, King Arthur, The Witcher 3, The Last Kingdom, Dark Souls & Carmina Burana.

   27 Distinct Non-Repeating Symphonic Movements + Per-Stage Orchestration Variants:
   - title         : 開頭史詩序曲（優先掛載外部 HD 交響音檔 bgm_title.m4a，附電影管弦備援）
   - map           : 世界地圖／背包／編隊／圖鑑（中土騎士遠征悲歌：獨奏大提琴 × 魯特琴 × 遠方號角）
   - gacha         : 古神封印抽卡壇（聖殿大教堂神諭儀典：管風琴 × 天籟星琴 × 拉丁聖詠合唱）
   - ch1_a .. ch10_b : 10 大章節各有「前段圍城／行軍樂章」與「後段騎兵總攻／死戰樂章」（20 首完全獨立戰曲！）
   - tower         : 無盡星穹塔（宿命騎士試煉 6/8 奔騰交響）
   - boss          : 章節魔王戰（166 BPM 悲壯戰鼓 × 拉丁戰詠 × 刀劍交鋒 × 狂暴銅管）
   - boss_final    : 終焉／地獄級大魔王戰（172 BPM 諸神黃昏末日安魂曲）
   - dragoncraft   : 星穹龍刻 8 秒共鳴神界覺醒

   Acoustic Architecture v4.0:
   - Custom Fourier PeriodicWave harmonic spectra (Warm French Horns, Bowed Strings,
     Glottal SATB Choir, Highland Warpipes, Gut-String Lute — zero harsh raw sawtooth buzz!)
   - True Abbey Road Stereo Orchestral Seating (StereoPannerNode per orchestral section)
   - Multi-Vowel Chanting Latin Choir (cycles AH / OH / EH / OO formant triads per chord!)
   - Dual-Stage Reverb (Early Hall Reflections + 3.4s Warm Stone Cathedral Convolver)
   - Analog Tape Saturation Glue + Cinematic Sub-Bass Warmth + Mastering Compressor
   ========================================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  function m2f(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Authentic Medieval & Film-Score Modes (semitones from tonic)
  const SCALES = {
    aeolian:  [0, 2, 3, 5, 7, 8, 10],   // Tragic heroic minor (Gladiator / GoT / LotR)
    dorian:   [0, 2, 3, 5, 7, 9, 10],   // Noble medieval knight / Celtic (Braveheart / King Arthur)
    phrygian: [0, 1, 3, 5, 7, 8, 10],   // Dark ominous siege war (Witcher 3 / Dark Souls)
    harmonic: [0, 2, 3, 5, 7, 8, 11],   // Dramatic Gothic cathedral battle (Carmina Burana / Bloodborne)
    hijaz:    [0, 1, 4, 5, 7, 8, 10],   // Crusade desert war (Kingdom of Heaven / Dune)
    mixolyd:  [0, 2, 4, 5, 7, 9, 10],   // Dawn cavalry charge glory (Ride of the Rohirrim)
    locrian:  [0, 1, 3, 5, 6, 8, 10]    // Abyssal doom (Mordor / Hell Boss)
  };

  function degToMidi(rootMidi, scaleName, degree, octaveShift = 0) {
    const sc = SCALES[scaleName] || SCALES.aeolian;
    const len = sc.length;
    const d = Math.floor(degree);
    const oct = Math.floor(d / len) + octaveShift;
    const idx = ((d % len) + len) % len;
    return rootMidi + oct * 12 + sc[idx];
  }

  // Stage-level battlefield orchestration profiles (subtle non-repeating focus across stages 1..9!)
  const STAGE_VARIATIONS = [
    { tag: '鐵盾序陣', semi: 0,  leadSwap: null,       percBoost: 1.0,  warpipeBias: false, swordFx: false },
    { tag: '血誓行軍', semi: 1,  leadSwap: 'cello',    percBoost: 1.06, warpipeBias: false, swordFx: true  },
    { tag: '破曉號角', semi: -1, leadSwap: 'horn',     percBoost: 1.08, warpipeBias: false, swordFx: false },
    { tag: '高地戰笛', semi: 2,  leadSwap: 'warpipe',  percBoost: 1.10, warpipeBias: true,  swordFx: true  },
    { tag: '騎士衝鋒', semi: 0,  leadSwap: 'horn',     percBoost: 1.14, warpipeBias: false, swordFx: true  },
    { tag: '孤城血戰', semi: -2, leadSwap: 'cello',    percBoost: 1.12, warpipeBias: false, swordFx: true  },
    { tag: '聖旗決死', semi: 1,  leadSwap: 'both',     percBoost: 1.16, warpipeBias: true,  swordFx: true  },
    { tag: '殘陽斬殺', semi: -1, leadSwap: 'both',     percBoost: 1.18, warpipeBias: false, swordFx: true  },
    { tag: '終局前哨', semi: 2,  leadSwap: 'both',     percBoost: 1.22, warpipeBias: true,  swordFx: true  }
  ];

  // Compose a rich 32-to-40-bar 4-movement symphonic arc:
  // Section 0 (A): Storm Gathering / Tragic Prelude
  // Section 1 (B): Heroic Knight Theme / Marching Horns
  // Section 2 (C): Fierce Battlefield Counterpoint / Cavalry Gallop
  // Section 3 (D): Full Choir & Brass Cataclysmic Climax!
  function composeMedievalEpic(cfg) {
    const stepsPerBar = cfg.meter === 6 ? 6 : 8; // 6/8 cavalry gallop OR 4/4 cinematic war march
    const prog = cfg.chords;
    const totalBars = cfg.totalBars || 32;
    const steps = [];

    for (let bar = 0; bar < totalBars; bar++) {
      const sectionIdx = Math.floor((bar / totalBars) * 4); // 0=A, 1=B, 2=C, 3=D
      const phraseBar = bar % prog.length;
      const chordDeg = prog[phraseBar];
      const rootLow = degToMidi(cfg.root - 12, cfg.scale, chordDeg, 0);
      const fifthLow = degToMidi(cfg.root - 12, cfg.scale, chordDeg + 4, 0);
      const triad = [
        degToMidi(cfg.root, cfg.scale, chordDeg, 0),
        degToMidi(cfg.root, cfg.scale, chordDeg + 2, 0),
        degToMidi(cfg.root, cfg.scale, chordDeg + 4, 0)
      ];
      const choirTriad = [
        degToMidi(cfg.root + 12, cfg.scale, chordDeg, 0),
        degToMidi(cfg.root + 12, cfg.scale, chordDeg + 2, 0),
        degToMidi(cfg.root + 12, cfg.scale, chordDeg + 4, 0)
      ];

      const motifBank = cfg.motifs[sectionIdx % cfg.motifs.length];
      const barMotif = motifBank[bar % motifBank.length] || [];
      const vowelIdx = (bar + sectionIdx) % 4; // 0:AH, 1:OH, 2:EH, 3:OO

      for (let beat = 0; beat < stepsPerBar; beat++) {
        const st = {
          bar,
          beat,
          section: sectionIdx,
          vowelIdx,
          root: rootLow,
          fifth: fifthLow,
          chord: null,
          choir: null,
          organ: null,
          horn: null,
          cello: null,
          warpipe: null,
          pipeDrone: null,
          leadDur: 2,
          ostinato: null,
          ost16: false,
          harp: null,
          bell: null,
          braam: false,
          taiko: 0,
          snare: 0,
          timp: 0,
          anvil: 0,
          sword: 0,
          cymbal: 0
        };

        // 1. Harmonic Strings, Chanting Latin Choir, Cathedral Organ & Warpipe Drone
        if (beat === 0) {
          st.chord = triad;
          if (cfg.useChoir && (sectionIdx >= 2 || cfg.choirAlways || (sectionIdx === 1 && bar % 2 === 0))) {
            st.choir = choirTriad;
          }
          if (cfg.useOrgan && (sectionIdx >= 1 || cfg.organAlways)) {
            st.organ = [rootLow, triad[0], triad[2]];
          }
          if (cfg.useWarpipe && sectionIdx >= 1) {
            st.pipeDrone = [cfg.root - 12, cfg.root - 5]; // authentic fifth highland drone!
          }
          if (cfg.useBraam && (phraseBar === 0 || (sectionIdx === 3 && bar % 2 === 0))) {
            st.braam = true;
          }
          if (cfg.useBell && (phraseBar === 0 || (sectionIdx === 3 && phraseBar === 4))) {
            st.bell = degToMidi(cfg.root + 12, cfg.scale, chordDeg, 0);
          }
        }

        // 2. Hollywood Bowed Spiccato Action String Ostinato
        if (cfg.ostinato && cfg.ostinato.length) {
          const pat = cfg.ostinato[beat % cfg.ostinato.length];
          if (pat !== null && pat !== undefined) {
            const octShift = (sectionIdx === 3 && beat % 2 === 1) ? 1 : 0;
            st.ostinato = degToMidi(cfg.root, cfg.scale, chordDeg + pat, octShift);
            if (cfg.action16 && (sectionIdx >= 2 || cfg.always16) && (beat === 2 || beat === 5 || beat === 6)) {
              st.ost16 = true;
            }
          }
        }

        // 3. Medieval Lute / Celtic Harp / Celesta Arpeggio Layer
        if (cfg.harpPattern && cfg.harpPattern.length) {
          const hp = cfg.harpPattern[beat % cfg.harpPattern.length];
          if (hp !== null && hp !== undefined) {
            st.harp = degToMidi(cfg.root + 12, cfg.scale, chordDeg + hp, 0);
          }
        }

        // 4. Heroic Lead Melody: Distributed across French War Horns, Tragic Solo Cello, and Highland Warpipes!
        const mNote = barMotif[beat];
        if (mNote !== null && mNote !== undefined) {
          const deg = typeof mNote === 'object' ? mNote.d : mNote;
          const dur = typeof mNote === 'object' ? (mNote.len || 2) : 2;
          const midiNote = degToMidi(cfg.root + 12, cfg.scale, deg, 0);
          st.leadDur = dur;

          if (cfg.leadVoice === 'warpipe') {
            st.warpipe = midiNote;
            if (sectionIdx >= 2) st.horn = midiNote - 12;
          } else if (cfg.leadVoice === 'cello') {
            st.cello = midiNote - (sectionIdx === 0 ? 12 : 0);
            if (sectionIdx >= 2) st.horn = midiNote - 12;
          } else if (cfg.leadVoice === 'horn') {
            st.horn = midiNote - 12;
            if (sectionIdx >= 2) st.cello = midiNote;
          } else if (cfg.leadVoice === 'sacred') {
            st.cello = midiNote;
            if (sectionIdx >= 1) st.horn = midiNote - 12;
          } else {
            // 'epic_hybrid' — tragic cello in A, war horn anthem in B, full dual-voice in C/D!
            if (sectionIdx === 0) {
              st.cello = midiNote - 12;
            } else if (sectionIdx === 1) {
              st.horn = midiNote - 12;
            } else {
              st.horn = midiNote - 12;
              st.cello = midiNote;
              if (cfg.useWarpipe && sectionIdx === 3) st.warpipe = midiNote;
            }
          }
        }

        // 5. Medieval War Percussion & Battlefield Steel Accents
        const pStyle = cfg.percStyle || 'war_march';
        const intensity = 0.72 + sectionIdx * 0.14;

        if (pStyle === 'noble_council') {
          // World Map / War Council: Distant solemn bodhrán & muffled timpani
          if (beat === 0) st.taiko = 0.44 * intensity;
          if (beat === 4 && sectionIdx >= 1) st.timp = 0.36 * intensity;
          if (beat === 6 && sectionIdx >= 2) st.taiko = 0.32 * intensity;
        } else if (pStyle === 'sacred_ritual') {
          // Ancient Seal Gacha Altar: Deep sanctuary timpani & ceremonial cymbal swells
          if (beat === 0 && bar % 2 === 0) st.timp = 0.42 * intensity;
          if (beat === 0 && phraseBar === 0 && sectionIdx >= 2) st.cymbal = 0.42;
        } else if (pStyle === 'siege_iron') {
          // Kingdom of Heaven / Isengard Siege: Heavy iron-hammer war drums + anvil clashes!
          if (beat === 0 || beat === 3) st.taiko = 0.94 * intensity;
          if (beat === 4) { st.anvil = 0.78 * intensity; st.timp = 0.72 * intensity; }
          if (beat === 6 || (sectionIdx >= 2 && beat === 7)) st.snare = 0.68 * intensity;
          if (beat === 0 && phraseBar === 0 && sectionIdx >= 1) st.cymbal = 0.76;
          if (sectionIdx >= 2 && beat === 2 && bar % 2 === 1) st.sword = 0.56 * intensity;
        } else if (pStyle === 'cavalry_gallop_6') {
          // 6/8 Horse-Hoof Cavalry Gallop (Ride of the Rohirrim / Vikings / Endless Tower)
          if (beat === 0) { st.taiko = 1.0 * intensity; st.timp = 0.76 * intensity; }
          if (beat === 2 || beat === 5) st.snare = 0.66 * intensity;
          if (beat === 3) st.taiko = 0.78 * intensity;
          if (beat === 4 && sectionIdx >= 1) st.timp = 0.62 * intensity;
          if (sectionIdx >= 2 && beat === 3 && bar % 2 === 0) st.sword = 0.62 * intensity;
          if (beat === 0 && phraseBar === 0) st.cymbal = 0.78;
        } else if (pStyle === 'cavalry_charge') {
          // 4/4 High-Speed Knight Cavalry Charge (Gladiator / Braveheart / King Arthur)
          if (beat === 0 || beat === 3 || beat === 6) st.taiko = 0.96 * intensity;
          if (beat === 2 || beat === 4 || beat === 7) st.snare = 0.72 * intensity;
          if (beat === 0 || beat === 4) st.timp = 0.74 * intensity;
          if (sectionIdx >= 2 && (beat === 4 && bar % 2 === 1)) st.sword = 0.68 * intensity;
          if (beat === 0 && phraseBar === 0) st.cymbal = 0.82;
        } else if (pStyle === 'crusade_desert') {
          // Kingdom of Heaven Crusade: Syncopated Middle-Eastern war frame-drums & steel clashes
          if (beat === 0 || beat === 3 || beat === 5) st.taiko = 0.92 * intensity;
          if (beat === 2 || beat === 6 || beat === 7) st.snare = 0.68 * intensity;
          if (beat === 4) st.anvil = 0.64 * intensity;
          if (sectionIdx >= 2 && beat === 1 && bar % 2 === 0) st.sword = 0.54 * intensity;
          if (beat === 0 && phraseBar === 0) st.cymbal = 0.72;
        } else if (pStyle === 'gothic_requiem') {
          // Dark Souls / Bloodborne Cataclysm: Doom timpani rolls + cathedral anvil + fierce snare
          if (beat === 0 || beat === 4) { st.taiko = 0.95 * intensity; st.timp = 0.85 * intensity; }
          if (beat === 2 || beat === 6) st.anvil = 0.68 * intensity;
          if (beat === 3 || beat === 5 || beat === 7) st.snare = 0.72 * intensity;
          if (beat === 0 && phraseBar === 0) st.cymbal = 0.84;
        } else if (pStyle === 'boss_cataclysm') {
          // BOSS / FINAL BOSS: Relentless war taiko + double-time snare + sword-steel + timpani thunder!
          if (beat === 0 || beat === 2 || beat === 3 || beat === 5 || beat === 6) st.taiko = 1.0 * intensity;
          if (beat === 1 || beat === 3 || beat === 4 || beat === 6 || beat === 7) st.snare = 0.82 * intensity;
          if (beat === 0 || beat === 4) st.timp = 0.94 * intensity;
          if (beat === 2 || beat === 6) st.anvil = (sectionIdx >= 1 ? 0.8 : 0.45) * intensity;
          if (sectionIdx >= 1 && beat === 4 && bar % 2 === 0) st.sword = 0.74 * intensity;
          if (beat === 0 && (phraseBar === 0 || (sectionIdx === 3 && phraseBar === 4))) st.cymbal = 0.95;
        } else {
          // Default 'war_march' — Classic Medieval War March
          if (beat === 0 || beat === 3) st.taiko = 0.9 * intensity;
          if (beat === 2 || beat === 6) st.snare = 0.66 * intensity;
          if (beat === 4) st.timp = 0.72 * intensity;
          if (sectionIdx >= 2 && beat === 7) st.snare = 0.62 * intensity;
          if (beat === 0 && phraseBar === 0 && sectionIdx >= 1) st.cymbal = 0.75;
        }

        steps.push(st);
      }
    }

    return {
      title: cfg.title,
      shortMovieRef: cfg.movieRef || '',
      bpm: cfg.bpm,
      stepsPerBar,
      totalBars,
      isBoss: !!cfg.isBoss,
      harpMode: cfg.harpMode || 'lute',
      useWarpipe: !!cfg.useWarpipe,
      steps
    };
  }

  // =========================================================================
  // 27 COMPLETELY DISTINCT MEDIEVAL KNIGHT WAR SYMPHONIC COMPOSITIONS!
  // =========================================================================
  const TRACKS = {
    // 1. OPENING TITLE SCREEN (HD Suno Symphony primary + Kingdom of Heaven / LotR Orchestral Fallback)
    title: composeMedievalEpic({
      title: '👑 星穹聖塔・聖劍加冕史詩序曲',
      movieRef: 'Kingdom of Heaven × Lord of the Rings',
      root: 50, // D3
      scale: 'aeolian',
      bpm: 116,
      totalBars: 32,
      chords: [0, 5, 2, 6, 0, 3, 5, 4],
      ostinato: [0, 4, 7, 4, 0, 4, 5, 4],
      harpPattern: [0, null, 2, null, 4, null, 7, null],
      harpMode: 'lute',
      leadVoice: 'epic_hybrid',
      useChoir: true,
      choirAlways: true,
      useOrgan: true,
      useBraam: true,
      useBell: true,
      action16: true,
      percStyle: 'war_march',
      motifs: [
        [[{d:0,len:4},null,null,null,{d:4,len:4},null,null,null], [{d:5,len:3},null,null,{d:4,len:1},{d:2,len:4},null,null,null], [{d:3,len:2},null,{d:2,len:2},null,{d:0,len:4},null,null,null], [{d:-1,len:4},null,null,null,{d:0,len:4},null,null,null]],
        [[{d:7,len:3},null,null,{d:6,len:1},{d:4,len:4},null,null,null], [{d:5,len:2},null,{d:7,len:2},null,{d:8,len:4},null,null,null], [{d:7,len:2},null,{d:5,len:2},null,{d:4,len:2},null,{d:2,len:2},null], [{d:4,len:6},null,null,null,null,null,{d:2,len:2},null]],
        [[{d:7,len:2},null,{d:9,len:2},null,{d:11,len:4},null,null,null], [{d:9,len:2},null,{d:7,len:2},null,{d:6,len:4},null,null,null], [{d:7,len:2},null,{d:5,len:2},null,{d:4,len:2},null,{d:5,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:4},null,null,null,{d:9,len:2},null,{d:7,len:2},null], [{d:8,len:4},null,null,null,{d:7,len:4},null,null,null], [{d:5,len:2},null,{d:7,len:2},null,{d:9,len:4},null,null,null], [{d:7,len:8},null,null,null,null,null,null,null]]
      ]
    }),

    // 2. WORLD MAP / BACKPACK / PARTY / CARD COMPENDIUM (Game of Thrones × Gladiator War Camp)
    map: composeMedievalEpic({
      title: '🗺 聖塔星圖・騎士遠征前夕悲歌',
      movieRef: 'Game of Thrones × Gladiator',
      root: 48, // C3
      scale: 'dorian',
      bpm: 108,
      totalBars: 32,
      chords: [0, 6, 3, 4, 0, 5, 6, 0],
      ostinato: [0, null, 4, null, 2, null, 4, null],
      harpPattern: [0, 2, 4, 7, 4, 2, 0, 4],
      harpMode: 'lute',
      leadVoice: 'cello',
      useChoir: true,
      useBell: true,
      percStyle: 'noble_council',
      motifs: [
        [[{d:4,len:4},null,null,null,{d:2,len:2},null,{d:0,len:2},null], [{d:6,len:4},null,null,null,{d:4,len:4},null,null,null], [{d:3,len:3},null,null,{d:2,len:1},{d:0,len:4},null,null,null], [{d:1,len:4},null,null,null,{d:2,len:4},null,null,null]],
        [[{d:7,len:4},null,null,null,{d:5,len:2},null,{d:4,len:2},null], [{d:6,len:3},null,null,{d:4,len:1},{d:2,len:4},null,null,null], [{d:4,len:2},null,{d:5,len:2},null,{d:7,len:4},null,null,null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:2},null,{d:8,len:2},null,{d:9,len:4},null,null,null], [{d:7,len:2},null,{d:6,len:2},null,{d:4,len:4},null,null,null], [{d:5,len:2},null,{d:4,len:2},null,{d:2,len:2},null,{d:4,len:2},null], [{d:0,len:8},null,null,null,null,null,null,null]],
        [[{d:9,len:4},null,null,null,{d:7,len:2},null,{d:6,len:2},null], [{d:7,len:4},null,null,null,{d:4,len:4},null,null,null], [{d:5,len:2},null,{d:4,len:2},null,{d:2,len:4},null,null,null], [{d:4,len:8},null,null,null,null,null,null,null]]
      ]
    }),

    // 3. ANCIENT SEAL GACHA ALTAR (Templar Cathedral Sacred Summoning)
    gacha: composeMedievalEpic({
      title: '🔮 古神封印壇・聖殿大教堂神諭儀典',
      movieRef: 'Templar Cathedral × Holy Grail Liturgy',
      root: 52, // E3
      scale: 'harmonic',
      bpm: 100,
      totalBars: 32,
      chords: [0, 5, 3, 4, 0, 5, 6, 4],
      ostinato: [0, null, 2, 4, null, 4, 2, null],
      harpPattern: [0, 4, 7, 9, 11, 9, 7, 4],
      harpMode: 'celesta',
      leadVoice: 'sacred',
      useChoir: true,
      choirAlways: true,
      useOrgan: true,
      organAlways: true,
      useBell: true,
      percStyle: 'sacred_ritual',
      motifs: [
        [[{d:4,len:4},null,null,null,{d:7,len:4},null,null,null], [{d:6,len:4},null,null,null,{d:4,len:4},null,null,null], [{d:5,len:2},null,{d:4,len:2},null,{d:3,len:4},null,null,null], [{d:2,len:4},null,null,null,{d:4,len:4},null,null,null]],
        [[{d:7,len:3},null,null,{d:9,len:1},{d:11,len:4},null,null,null], [{d:10,len:2},null,{d:9,len:2},null,{d:7,len:4},null,null,null], [{d:6,len:2},null,{d:7,len:2},null,{d:4,len:4},null,null,null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:4},null,null,null,{d:9,len:2},null,{d:7,len:2},null], [{d:8,len:4},null,null,null,{d:6,len:4},null,null,null], [{d:7,len:2},null,{d:6,len:2},null,{d:4,len:2},null,{d:2,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:2},null,{d:12,len:2},null,{d:14,len:4},null,null,null], [{d:11,len:4},null,null,null,{d:9,len:4},null,null,null], [{d:7,len:4},null,null,null,{d:6,len:4},null,null,null], [{d:7,len:8},null,null,null,null,null,null,null]]
      ]
    }),

    // ===== CHAPTER 1: 灰燼邊境 (Siege of Jerusalem × Gladiator Battle) =====
    ch1_a: composeMedievalEpic({
      title: '⚔ 第一章・灰燼邊境・黑鐵圍城守衛戰',
      movieRef: 'Kingdom of Heaven: Siege of Jerusalem',
      root: 50, // D3
      scale: 'aeolian',
      bpm: 142,
      totalBars: 32,
      chords: [0, 0, 5, 6, 0, 3, 5, 4],
      ostinato: [0, 0, 4, 0, 5, 0, 4, 2],
      harpPattern: [0, null, 4, null, 7, null, 4, null],
      harpMode: 'lute',
      leadVoice: 'horn',
      useChoir: true,
      useBraam: true,
      action16: true,
      percStyle: 'siege_iron',
      motifs: [
        [[{d:0,len:2},null,{d:4,len:2},null,{d:5,len:3},null,null,{d:4,len:1}], [{d:2,len:2},null,{d:0,len:2},null,{d:-1,len:4},null,null,null], [{d:0,len:2},null,{d:2,len:2},null,{d:3,len:2},null,{d:4,len:2},null], [{d:4,len:6},null,null,null,null,null,{d:2,len:2},null]],
        [[{d:7,len:2},null,{d:7,len:1},{d:5,len:1},{d:4,len:4},null,null,null], [{d:5,len:2},null,{d:4,len:2},null,{d:2,len:4},null,null,null], [{d:3,len:2},null,{d:5,len:2},null,{d:7,len:2},null,{d:5,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:2},null,{d:9,len:2},null,{d:10,len:2},null,{d:9,len:2},null], [{d:7,len:2},null,{d:5,len:2},null,{d:4,len:4},null,null,null], [{d:5,len:1},{d:4,len:1},{d:2,len:2},null,{d:4,len:2},null,{d:5,len:2},null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:4},null,null,null,{d:9,len:2},null,{d:7,len:2},null], [{d:10,len:4},null,null,null,{d:7,len:4},null,null,null], [{d:5,len:2},null,{d:7,len:2},null,{d:9,len:4},null,null,null], [{d:7,len:8},null,null,null,null,null,null,null]]
      ]
    }),
    ch1_b: composeMedievalEpic({
      title: '⚔ 第一章・灰燼邊境・破城騎士血戰反擊',
      movieRef: 'Gladiator: The Might of Rome',
      root: 52, // E3
      scale: 'aeolian',
      bpm: 152,
      totalBars: 32,
      chords: [0, 5, 6, 4, 0, 2, 5, 4],
      ostinato: [0, 4, 0, 5, 0, 4, 7, 4],
      harpPattern: [null, 4, null, 7, null, 4, null, 2],
      harpMode: 'lute',
      leadVoice: 'epic_hybrid',
      useChoir: true,
      useBraam: true,
      action16: true,
      always16: true,
      percStyle: 'cavalry_charge',
      motifs: [
        [[{d:4,len:2},null,{d:4,len:1},{d:5,len:1},{d:7,len:4},null,null,null], [{d:5,len:2},null,{d:4,len:2},null,{d:2,len:4},null,null,null], [{d:0,len:2},null,{d:2,len:2},null,{d:4,len:2},null,{d:5,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:3},null,null,{d:9,len:1},{d:11,len:4},null,null,null], [{d:9,len:2},null,{d:7,len:2},null,{d:5,len:4},null,null,null], [{d:4,len:2},null,{d:5,len:2},null,{d:7,len:4},null,null,null], [{d:9,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:2},null,{d:9,len:2},null,{d:7,len:2},null,{d:9,len:2},null], [{d:7,len:2},null,{d:5,len:2},null,{d:4,len:4},null,null,null], [{d:2,len:2},null,{d:4,len:2},null,{d:5,len:2},null,{d:7,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:4},null,null,null,{d:12,len:2},null,{d:11,len:2},null], [{d:9,len:4},null,null,null,{d:7,len:4},null,null,null], [{d:5,len:2},null,{d:7,len:2},null,{d:9,len:4},null,null,null], [{d:11,len:8},null,null,null,null,null,null,null]]
      ]
    }),

    // ===== CHAPTER 2: 永夜密林 (The Witcher 3 × The Last Kingdom) =====
    ch2_a: composeMedievalEpic({
      title: '⚔ 第二章・永夜密林・荒野戰笛伏擊曲',
      movieRef: 'The Witcher 3: Steel for Humans',
      root: 52, // E3
      scale: 'dorian',
      bpm: 148,
      totalBars: 32,
      chords: [0, 6, 0, 3, 0, 6, 5, 4],
      ostinato: [0, 2, 4, 2, 0, 4, 6, 4],
      harpPattern: [0, 4, 6, 4, 0, 2, 4, 2],
      harpMode: 'lute',
      leadVoice: 'warpipe',
      useWarpipe: true,
      useChoir: true,
      action16: true,
      percStyle: 'cavalry_charge',
      motifs: [
        [[{d:4,len:1},{d:5,len:1},{d:6,len:2},null,{d:4,len:2},null,{d:2,len:2},null], [{d:0,len:2},null,{d:2,len:2},null,{d:4,len:4},null,null,null], [{d:6,len:2},null,{d:4,len:2},null,{d:2,len:2},null,{d:0,len:2},null], [{d:2,len:4},null,null,null,{d:4,len:4},null,null,null]],
        [[{d:7,len:2},null,{d:6,len:1},{d:4,len:1},{d:6,len:2},null,{d:7,len:2},null], [{d:9,len:3},null,null,{d:7,len:1},{d:6,len:4},null,null,null], [{d:4,len:2},null,{d:6,len:2},null,{d:7,len:2},null,{d:6,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:9,len:2},null,{d:7,len:2},null,{d:6,len:2},null,{d:4,len:2},null], [{d:6,len:2},null,{d:7,len:2},null,{d:9,len:4},null,null,null], [{d:7,len:1},{d:6,len:1},{d:4,len:2},null,{d:2,len:2},null,{d:4,len:2},null], [{d:0,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:2},null,{d:9,len:2},null,{d:7,len:4},null,null,null], [{d:9,len:2},null,{d:7,len:2},null,{d:6,len:4},null,null,null], [{d:4,len:2},null,{d:6,len:2},null,{d:7,len:2},null,{d:9,len:2},null], [{d:7,len:8},null,null,null,null,null,null,null]]
      ]
    }),
    ch2_b: composeMedievalEpic({
      title: '⚔ 第二章・永夜密林・狼騎兵血月突圍戰',
      movieRef: 'The Last Kingdom × Saxon Shieldwall',
      root: 49, // C#3
      scale: 'phrygian',
      bpm: 154,
      totalBars: 32,
      meter: 6,
      chords: [0, 1, 0, 6, 0, 1, 3, 1],
      ostinato: [0, 0, 4, 1, 0, 4],
      harpPattern: [0, 4, 7, 1, 4, 7],
      harpMode: 'lute',
      leadVoice: 'cello',
      useWarpipe: true,
      useChoir: true,
      useBraam: true,
      action16: true,
      percStyle: 'cavalry_gallop_6',
      motifs: [
        [[{d:0,len:2},null,{d:1,len:1},{d:4,len:3},null,null], [{d:5,len:2},null,{d:4,len:1},{d:1,len:3},null,null], [{d:0,len:3},null,null,{d:3,len:3},null,null], [{d:1,len:6},null,null,null,null,null]],
        [[{d:7,len:2},null,{d:8,len:1},{d:7,len:3},null,null], [{d:5,len:2},null,{d:4,len:1},{d:1,len:3},null,null], [{d:4,len:2},null,{d:5,len:1},{d:7,len:3},null,null], [{d:4,len:6},null,null,null,null,null]],
        [[{d:8,len:2},null,{d:7,len:1},{d:5,len:3},null,null], [{d:4,len:2},null,{d:1,len:1},{d:0,len:3},null,null], [{d:1,len:2},null,{d:4,len:1},{d:5,len:3},null,null], [{d:7,len:6},null,null,null,null,null]],
        [[{d:11,len:3},null,null,{d:8,len:3},null,null], [{d:7,len:3},null,null,{d:5,len:3},null,null], [{d:4,len:2},null,{d:5,len:2},null,{d:7,len:2},null], [{d:7,len:6},null,null,null,null,null]]
      ]
    }),

    // ===== CHAPTER 3: 赤焰火山 (300 × King Arthur Legend of the Sword) =====
    ch3_a: composeMedievalEpic({
      title: '⚔ 第三章・赤焰火山・焦土斯巴達重甲衝鋒',
      movieRef: '300: Returns a King',
      root: 45, // A2
      scale: 'phrygian',
      bpm: 154,
      totalBars: 32,
      chords: [0, 1, 0, 6, 0, 1, 5, 1],
      ostinato: [0, 0, 1, 0, 4, 0, 1, 0],
      harpPattern: [null, null, 0, null, null, null, 1, null],
      harpMode: 'lute',
      leadVoice: 'horn',
      useChoir: true,
      useBraam: true,
      action16: true,
      always16: true,
      percStyle: 'siege_iron',
      motifs: [
        [[{d:0,len:2},null,{d:1,len:2},null,{d:4,len:4},null,null,null], [{d:5,len:2},null,{d:4,len:2},null,{d:1,len:4},null,null,null], [{d:0,len:2},null,{d:1,len:2},null,{d:3,len:2},null,{d:1,len:2},null], [{d:0,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:2},null,{d:8,len:2},null,{d:7,len:2},null,{d:5,len:2},null], [{d:4,len:2},null,{d:5,len:2},null,{d:4,len:4},null,null,null], [{d:1,len:2},null,{d:4,len:2},null,{d:5,len:2},null,{d:4,len:2},null], [{d:1,len:8},null,null,null,null,null,null,null]],
        [[{d:8,len:2},null,{d:7,len:2},null,{d:5,len:2},null,{d:4,len:2},null], [{d:5,len:2},null,{d:7,len:2},null,{d:8,len:4},null,null,null], [{d:7,len:2},null,{d:5,len:2},null,{d:4,len:2},null,{d:1,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:4},null,null,null,{d:8,len:2},null,{d:7,len:2},null], [{d:8,len:4},null,null,null,{d:5,len:4},null,null,null], [{d:4,len:2},null,{d:5,len:2},null,{d:7,len:4},null,null,null], [{d:7,len:8},null,null,null,null,null,null,null]]
      ]
    }),
    ch3_b: composeMedievalEpic({
      title: '⚔ 第三章・赤焰火山・熔岩要塞狂劍死鬥',
      movieRef: 'King Arthur: Growing Up Londinium',
      root: 47, // B2
      scale: 'dorian',
      bpm: 160,
      totalBars: 32,
      chords: [0, 0, 2, 3, 0, 6, 5, 4],
      ostinato: [0, 4, 0, 0, 6, 4, 2, 0],
      harpPattern: [0, null, 4, null, 6, null, 7, null],
      harpMode: 'lute',
      leadVoice: 'warpipe',
      useWarpipe: true,
      useChoir: true,
      useBraam: true,
      action16: true,
      always16: true,
      percStyle: 'cavalry_charge',
      motifs: [
        [[{d:0,len:1},{d:2,len:1},{d:4,len:2},null,{d:6,len:2},null,{d:4,len:2},null], [{d:2,len:2},null,{d:4,len:2},null,{d:0,len:4},null,null,null], [{d:4,len:2},null,{d:6,len:2},null,{d:7,len:4},null,null,null], [{d:6,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:2},null,{d:9,len:2},null,{d:7,len:2},null,{d:6,len:2},null], [{d:4,len:2},null,{d:6,len:2},null,{d:7,len:4},null,null,null], [{d:9,len:2},null,{d:7,len:2},null,{d:6,len:2},null,{d:4,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:2},null,{d:9,len:2},null,{d:7,len:2},null,{d:9,len:2},null], [{d:6,len:2},null,{d:7,len:2},null,{d:9,len:4},null,null,null], [{d:7,len:2},null,{d:6,len:2},null,{d:4,len:2},null,{d:2,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:4},null,null,null,{d:9,len:2},null,{d:7,len:2},null], [{d:9,len:4},null,null,null,{d:6,len:4},null,null,null], [{d:7,len:2},null,{d:9,len:2},null,{d:11,len:4},null,null,null], [{d:11,len:8},null,null,null,null,null,null,null]]
      ]
    }),

    // ===== CHAPTER 4: 聖輝神殿 (Braveheart × Carmina Burana Holy Crusade) =====
    ch4_a: composeMedievalEpic({
      title: '⚔ 第四章・聖輝神殿・蘇格蘭高地聖戰行軍',
      movieRef: 'Braveheart: Bannockburn Charge',
      root: 53, // F3
      scale: 'dorian',
      bpm: 138,
      totalBars: 32,
      chords: [0, 6, 3, 0, 5, 6, 0, 4],
      ostinato: [0, 4, 2, 4, 0, 4, 6, 4],
      harpPattern: [0, 2, 4, 7, 4, 2, 0, 4],
      harpMode: 'lute',
      leadVoice: 'warpipe',
      useWarpipe: true,
      useChoir: true,
      useBell: true,
      percStyle: 'war_march',
      motifs: [
        [[{d:4,len:3},null,null,{d:2,len:1},{d:0,len:4},null,null,null], [{d:2,len:2},null,{d:4,len:2},null,{d:6,len:4},null,null,null], [{d:7,len:3},null,null,{d:6,len:1},{d:4,len:4},null,null,null], [{d:2,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:4},null,null,null,{d:9,len:2},null,{d:7,len:2},null], [{d:6,len:2},null,{d:4,len:2},null,{d:2,len:4},null,null,null], [{d:4,len:2},null,{d:6,len:2},null,{d:7,len:4},null,null,null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:9,len:2},null,{d:11,len:2},null,{d:9,len:2},null,{d:7,len:2},null], [{d:6,len:2},null,{d:7,len:2},null,{d:9,len:4},null,null,null], [{d:7,len:2},null,{d:6,len:2},null,{d:4,len:2},null,{d:2,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:4},null,null,null,{d:9,len:2},null,{d:7,len:2},null], [{d:7,len:4},null,null,null,{d:6,len:4},null,null,null], [{d:4,len:2},null,{d:6,len:2},null,{d:7,len:4},null,null,null], [{d:7,len:8},null,null,null,null,null,null,null]]
      ]
    }),
    ch4_b: composeMedievalEpic({
      title: '⚔ 第四章・聖輝神殿・審判聖詠大合唱激戰',
      movieRef: 'Carmina Burana: O Fortuna',
      root: 53, // F3
      scale: 'harmonic',
      bpm: 150,
      totalBars: 32,
      chords: [0, 5, 3, 4, 0, 6, 5, 4],
      ostinato: [0, 4, 7, 4, 0, 5, 7, 5],
      harpPattern: [0, 4, 7, 11, 7, 4, 0, 4],
      harpMode: 'harpsichord',
      leadVoice: 'epic_hybrid',
      useChoir: true,
      choirAlways: true,
      useOrgan: true,
      useBell: true,
      useBraam: true,
      action16: true,
      percStyle: 'gothic_requiem',
      motifs: [
        [[{d:7,len:2},null,{d:7,len:2},null,{d:6,len:2},null,{d:4,len:2},null], [{d:5,len:4},null,null,null,{d:4,len:4},null,null,null], [{d:3,len:2},null,{d:4,len:2},null,{d:5,len:2},null,{d:6,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:2},null,{d:9,len:2},null,{d:11,len:4},null,null,null], [{d:10,len:2},null,{d:9,len:2},null,{d:7,len:4},null,null,null], [{d:6,len:2},null,{d:7,len:2},null,{d:9,len:4},null,null,null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:2},null,{d:11,len:1},{d:12,len:1},{d:14,len:4},null,null,null], [{d:11,len:2},null,{d:9,len:2},null,{d:7,len:4},null,null,null], [{d:6,len:2},null,{d:7,len:2},null,{d:9,len:2},null,{d:6,len:2},null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:14,len:4},null,null,null,{d:12,len:2},null,{d:11,len:2},null], [{d:9,len:4},null,null,null,{d:11,len:4},null,null,null], [{d:7,len:2},null,{d:9,len:2},null,{d:11,len:4},null,null,null], [{d:14,len:8},null,null,null,null,null,null,null]]
      ]
    }),

    // ===== CHAPTER 5: 凍結星海 (Vikings Naval Charge × Game of Thrones Battle of the Bastards) =====
    ch5_a: composeMedievalEpic({
      title: '⚔ 第五章・凍結星海・極北維京戰艦破浪曲',
      movieRef: 'Vikings × Pirates Storm Armada',
      root: 46, // Bb2
      scale: 'aeolian',
      bpm: 148,
      meter: 6,
      totalBars: 32,
      chords: [0, 5, 6, 4, 0, 2, 5, 6],
      ostinato: [0, 4, 7, 0, 5, 7],
      harpPattern: [0, 2, 4, 7, 4, 2],
      harpMode: 'lute',
      leadVoice: 'horn',
      useChoir: true,
      useBraam: true,
      action16: true,
      percStyle: 'cavalry_gallop_6',
      motifs: [
        [[{d:0,len:2},null,{d:2,len:1},{d:4,len:3},null,null], [{d:5,len:2},null,{d:4,len:1},{d:2,len:3},null,null], [{d:3,len:2},null,{d:4,len:1},{d:5,len:3},null,null], [{d:4,len:6},null,null,null,null,null]],
        [[{d:7,len:2},null,{d:5,len:1},{d:4,len:3},null,null], [{d:5,len:2},null,{d:7,len:1},{d:8,len:3},null,null], [{d:7,len:2},null,{d:5,len:1},{d:4,len:3},null,null], [{d:2,len:6},null,null,null,null,null]],
        [[{d:7,len:2},null,{d:9,len:1},{d:10,len:3},null,null], [{d:9,len:2},null,{d:7,len:1},{d:5,len:3},null,null], [{d:4,len:2},null,{d:5,len:1},{d:7,len:3},null,null], [{d:4,len:6},null,null,null,null,null]],
        [[{d:11,len:3},null,null,{d:9,len:3},null,null], [{d:10,len:3},null,null,{d:7,len:3},null,null], [{d:5,len:2},null,{d:7,len:2},null,{d:9,len:2},null], [{d:7,len:6},null,null,null,null,null]]
      ]
    }),
    ch5_b: composeMedievalEpic({
      title: '⚔ 第五章・凍結星海・凜冬冰原血戰悲歌',
      movieRef: 'Game of Thrones: Battle of the Bastards',
      root: 48, // C3
      scale: 'aeolian',
      bpm: 156,
      totalBars: 32,
      chords: [0, 5, 3, 6, 0, 5, 4, 4],
      ostinato: [0, 0, 2, 4, 0, 0, 5, 4],
      harpPattern: [0, null, 7, null, 5, null, 4, null],
      harpMode: 'celesta',
      leadVoice: 'cello',
      useChoir: true,
      useBraam: true,
      action16: true,
      always16: true,
      percStyle: 'cavalry_charge',
      motifs: [
        [[{d:4,len:4},null,null,null,{d:5,len:2},null,{d:4,len:2},null], [{d:2,len:4},null,null,null,{d:0,len:4},null,null,null], [{d:3,len:2},null,{d:2,len:2},null,{d:0,len:2},null,{d:-1,len:2},null], [{d:0,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:4},null,null,null,{d:8,len:2},null,{d:7,len:2},null], [{d:5,len:4},null,null,null,{d:4,len:4},null,null,null], [{d:5,len:2},null,{d:4,len:2},null,{d:2,len:2},null,{d:4,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:9,len:2},null,{d:8,len:2},null,{d:7,len:4},null,null,null], [{d:8,len:2},null,{d:7,len:2},null,{d:5,len:4},null,null,null], [{d:4,len:2},null,{d:5,len:2},null,{d:7,len:2},null,{d:8,len:2},null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:4},null,null,null,{d:9,len:2},null,{d:8,len:2},null], [{d:7,len:4},null,null,null,{d:5,len:4},null,null,null], [{d:4,len:2},null,{d:5,len:2},null,{d:7,len:4},null,null,null], [{d:7,len:8},null,null,null,null,null,null,null]]
      ]
    }),

    // ===== CHAPTER 6: 雷霆機械神都 (LotR Isengard Iron War × Attack on Titan) =====
    ch6_a: composeMedievalEpic({
      title: '⚔ 第六章・雷霆神都・艾辛格鐵砧攻城行軍',
      movieRef: 'Lord of the Rings: Isengard Unleashed',
      root: 47, // B2
      scale: 'phrygian',
      bpm: 148,
      totalBars: 32,
      chords: [0, 0, 1, 0, 3, 1, 5, 4],
      ostinato: [0, 4, 0, 5, 0, 4, 1, 0],
      harpPattern: [0, null, 4, null, 5, null, 1, null],
      harpMode: 'harpsichord',
      leadVoice: 'horn',
      useChoir: true,
      useBraam: true,
      action16: true,
      percStyle: 'siege_iron',
      motifs: [
        [[{d:0,len:2},null,{d:0,len:1},{d:1,len:1},{d:4,len:4},null,null,null], [{d:3,len:2},null,{d:1,len:2},null,{d:0,len:4},null,null,null], [{d:4,len:2},null,{d:5,len:2},null,{d:7,len:4},null,null,null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:2},null,{d:7,len:1},{d:8,len:1},{d:7,len:2},null,{d:4,len:2},null], [{d:5,len:2},null,{d:4,len:2},null,{d:1,len:4},null,null,null], [{d:0,len:2},null,{d:4,len:2},null,{d:5,len:2},null,{d:7,len:2},null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:8,len:2},null,{d:7,len:2},null,{d:5,len:2},null,{d:7,len:2},null], [{d:4,len:2},null,{d:5,len:2},null,{d:4,len:4},null,null,null], [{d:1,len:2},null,{d:4,len:2},null,{d:5,len:2},null,{d:4,len:2},null], [{d:0,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:2},null,{d:8,len:2},null,{d:7,len:4},null,null,null], [{d:8,len:2},null,{d:7,len:2},null,{d:5,len:4},null,null,null], [{d:4,len:2},null,{d:5,len:2},null,{d:7,len:4},null,null,null], [{d:7,len:8},null,null,null,null,null,null,null]]
      ]
    }),
    ch6_b: composeMedievalEpic({
      title: '⚔ 第六章・雷霆神都・斷劍聖騎誓死突圍',
      movieRef: 'Attack on Titan: Vogel im Käfig Battle',
      root: 49, // C#3
      scale: 'harmonic',
      bpm: 158,
      totalBars: 32,
      chords: [0, 5, 2, 6, 3, 0, 5, 4],
      ostinato: [0, 7, 4, 7, 0, 7, 5, 4],
      harpPattern: [0, 4, 7, 11, 7, 4, 2, 4],
      harpMode: 'harpsichord',
      leadVoice: 'epic_hybrid',
      useChoir: true,
      choirAlways: true,
      useBraam: true,
      action16: true,
      always16: true,
      percStyle: 'cavalry_charge',
      motifs: [
        [[{d:7,len:2},null,{d:6,len:2},null,{d:4,len:4},null,null,null], [{d:5,len:2},null,{d:7,len:2},null,{d:9,len:4},null,null,null], [{d:7,len:2},null,{d:6,len:2},null,{d:4,len:2},null,{d:2,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:3},null,null,{d:9,len:1},{d:7,len:4},null,null,null], [{d:8,len:2},null,{d:7,len:2},null,{d:6,len:4},null,null,null], [{d:4,len:2},null,{d:6,len:2},null,{d:7,len:4},null,null,null], [{d:9,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:2},null,{d:12,len:2},null,{d:14,len:4},null,null,null], [{d:11,len:2},null,{d:9,len:2},null,{d:7,len:4},null,null,null], [{d:6,len:2},null,{d:7,len:2},null,{d:9,len:2},null,{d:7,len:2},null], [{d:6,len:8},null,null,null,null,null,null,null]],
        [[{d:14,len:4},null,null,null,{d:12,len:2},null,{d:11,len:2},null], [{d:9,len:4},null,null,null,{d:7,len:4},null,null,null], [{d:6,len:2},null,{d:7,len:2},null,{d:11,len:4},null,null,null], [{d:11,len:8},null,null,null,null,null,null,null]]
      ]
    }),

    // ===== CHAPTER 7: 永夜冥淵死國 (Dark Souls × Bloodborne Cathedral War) =====
    ch7_a: composeMedievalEpic({
      title: '⚔ 第七章・永夜冥淵・亡靈騎士黑死挽歌',
      movieRef: 'Dark Souls III: Abyss Watchers',
      root: 45, // A2
      scale: 'harmonic',
      bpm: 138,
      totalBars: 32,
      chords: [0, 5, 3, 4, 0, 5, 1, 4],
      ostinato: [0, 4, 3, 4, 0, 5, 4, 2],
      harpPattern: [0, 2, 4, 6, 7, 6, 4, 2],
      harpMode: 'harpsichord',
      leadVoice: 'cello',
      useChoir: true,
      choirAlways: true,
      useOrgan: true,
      organAlways: true,
      useBell: true,
      percStyle: 'gothic_requiem',
      motifs: [
        [[{d:4,len:4},null,null,null,{d:3,len:2},null,{d:2,len:2},null], [{d:0,len:4},null,null,null,{d:-1,len:4},null,null,null], [{d:0,len:2},null,{d:2,len:2},null,{d:4,len:2},null,{d:6,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:3},null,null,{d:6,len:1},{d:4,len:4},null,null,null], [{d:5,len:2},null,{d:4,len:2},null,{d:3,len:4},null,null,null], [{d:2,len:2},null,{d:4,len:2},null,{d:6,len:4},null,null,null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:2},null,{d:9,len:2},null,{d:7,len:4},null,null,null], [{d:8,len:2},null,{d:7,len:2},null,{d:6,len:4},null,null,null], [{d:4,len:2},null,{d:6,len:2},null,{d:7,len:2},null,{d:6,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:4},null,null,null,{d:10,len:2},null,{d:9,len:2},null], [{d:7,len:4},null,null,null,{d:6,len:4},null,null,null], [{d:4,len:2},null,{d:6,len:2},null,{d:7,len:4},null,null,null], [{d:7,len:8},null,null,null,null,null,null,null]]
      ]
    }),
    ch7_b: composeMedievalEpic({
      title: '⚔ 第七章・永夜冥淵・血月聖堂斬殺急板',
      movieRef: 'Bloodborne: Ludwig the Holy Blade',
      root: 46, // Bb2
      scale: 'harmonic',
      bpm: 158,
      meter: 6,
      totalBars: 32,
      chords: [0, 5, 3, 4, 0, 6, 5, 4],
      ostinato: [0, 4, 7, 6, 4, 2],
      harpPattern: [0, 4, 7, 11, 7, 4],
      harpMode: 'harpsichord',
      leadVoice: 'epic_hybrid',
      useChoir: true,
      choirAlways: true,
      useOrgan: true,
      useBell: true,
      useBraam: true,
      action16: true,
      percStyle: 'cavalry_gallop_6',
      motifs: [
        [[{d:7,len:2},null,{d:6,len:1},{d:4,len:3},null,null], [{d:5,len:2},null,{d:4,len:1},{d:2,len:3},null,null], [{d:4,len:2},null,{d:6,len:1},{d:7,len:3},null,null], [{d:6,len:6},null,null,null,null,null]],
        [[{d:11,len:2},null,{d:9,len:1},{d:7,len:3},null,null], [{d:8,len:2},null,{d:7,len:1},{d:6,len:3},null,null], [{d:7,len:2},null,{d:9,len:1},{d:11,len:3},null,null], [{d:7,len:6},null,null,null,null,null]],
        [[{d:11,len:3},null,null,{d:12,len:3},null,null], [{d:14,len:3},null,null,{d:11,len:3},null,null], [{d:9,len:2},null,{d:7,len:2},null,{d:6,len:2},null], [{d:7,len:6},null,null,null,null,null]],
        [[{d:14,len:3},null,null,{d:11,len:3},null,null], [{d:12,len:3},null,null,{d:9,len:3},null,null], [{d:7,len:2},null,{d:9,len:2},null,{d:11,len:2},null], [{d:14,len:6},null,null,null,null,null]]
      ]
    }),

    // ===== CHAPTER 8: 黃金烈日神域 (Kingdom of Heaven Saladin × Gladiator Desert Cavalry) =====
    ch8_a: composeMedievalEpic({
      title: '⚔ 第八章・黃金烈日・十字軍聖城沙漠遠征',
      movieRef: 'Kingdom of Heaven: Kerak Desert Cavalry',
      root: 50, // D3
      scale: 'hijaz',
      bpm: 152,
      totalBars: 32,
      chords: [0, 1, 0, 6, 0, 1, 3, 1],
      ostinato: [0, 1, 2, 1, 0, 4, 2, 1],
      harpPattern: [0, 2, 4, 5, 4, 2, 1, 0],
      harpMode: 'lute',
      leadVoice: 'horn',
      useChoir: true,
      useBraam: true,
      action16: true,
      percStyle: 'crusade_desert',
      motifs: [
        [[{d:2,len:2},null,{d:4,len:2},null,{d:5,len:2},null,{d:4,len:2},null], [{d:2,len:2},null,{d:1,len:2},null,{d:0,len:4},null,null,null], [{d:1,len:2},null,{d:2,len:2},null,{d:4,len:2},null,{d:2,len:2},null], [{d:1,len:4},null,null,null,{d:0,len:4},null,null,null]],
        [[{d:7,len:2},null,{d:5,len:2},null,{d:4,len:2},null,{d:5,len:2},null], [{d:7,len:3},null,null,{d:8,len:1},{d:7,len:4},null,null,null], [{d:5,len:2},null,{d:4,len:2},null,{d:2,len:2},null,{d:1,len:2},null], [{d:2,len:8},null,null,null,null,null,null,null]],
        [[{d:8,len:2},null,{d:7,len:2},null,{d:5,len:2},null,{d:4,len:2},null], [{d:5,len:2},null,{d:4,len:2},null,{d:2,len:4},null,null,null], [{d:1,len:2},null,{d:2,len:2},null,{d:4,len:2},null,{d:5,len:2},null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:9,len:4},null,null,null,{d:8,len:2},null,{d:7,len:2},null], [{d:5,len:4},null,null,null,{d:4,len:4},null,null,null], [{d:2,len:2},null,{d:4,len:2},null,{d:5,len:4},null,null,null], [{d:7,len:8},null,null,null,null,null,null,null]]
      ]
    }),
    ch8_b: composeMedievalEpic({
      title: '⚔ 第八章・黃金烈日・獅心王狂沙鐵騎總攻',
      movieRef: 'Gladiator × Dune War Horns',
      root: 52, // E3
      scale: 'hijaz',
      bpm: 162,
      totalBars: 32,
      chords: [0, 1, 2, 1, 0, 5, 6, 1],
      ostinato: [0, 0, 2, 4, 5, 4, 2, 1],
      harpPattern: [0, 4, 7, 5, 4, 2, 1, 0],
      harpMode: 'lute',
      leadVoice: 'epic_hybrid',
      useChoir: true,
      useBraam: true,
      action16: true,
      always16: true,
      percStyle: 'crusade_desert',
      motifs: [
        [[{d:4,len:2},null,{d:5,len:2},null,{d:7,len:4},null,null,null], [{d:8,len:2},null,{d:7,len:2},null,{d:5,len:4},null,null,null], [{d:4,len:2},null,{d:2,len:2},null,{d:1,len:2},null,{d:2,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:2},null,{d:8,len:2},null,{d:9,len:4},null,null,null], [{d:8,len:2},null,{d:7,len:2},null,{d:5,len:4},null,null,null], [{d:4,len:2},null,{d:5,len:2},null,{d:7,len:4},null,null,null], [{d:8,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:2},null,{d:9,len:2},null,{d:8,len:2},null,{d:7,len:2},null], [{d:5,len:2},null,{d:7,len:2},null,{d:8,len:4},null,null,null], [{d:7,len:2},null,{d:5,len:2},null,{d:4,len:2},null,{d:2,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:4},null,null,null,{d:9,len:2},null,{d:8,len:2},null], [{d:7,len:4},null,null,null,{d:8,len:4},null,null,null], [{d:5,len:2},null,{d:7,len:2},null,{d:9,len:4},null,null,null], [{d:11,len:8},null,null,null,null,null,null,null]]
      ]
    }),

    // ===== CHAPTER 9: 翠星幻夢仙境 (Arthurian Legend × Ride of the Rohirrim) =====
    ch9_a: composeMedievalEpic({
      title: '⚔ 第九章・翠星仙境・圓桌騎士神話征途',
      movieRef: 'Excalibur × Merlin Arthurian War',
      root: 50, // D3
      scale: 'dorian',
      bpm: 144,
      totalBars: 32,
      chords: [0, 3, 6, 2, 0, 5, 3, 4],
      ostinato: [0, 4, 7, 4, 2, 4, 6, 4],
      harpPattern: [0, 2, 4, 6, 7, 6, 4, 2],
      harpMode: 'celesta',
      leadVoice: 'warpipe',
      useWarpipe: true,
      useChoir: true,
      useBell: true,
      action16: true,
      percStyle: 'war_march',
      motifs: [
        [[{d:4,len:2},null,{d:6,len:2},null,{d:7,len:4},null,null,null], [{d:6,len:2},null,{d:4,len:2},null,{d:2,len:4},null,null,null], [{d:0,len:2},null,{d:2,len:2},null,{d:4,len:2},null,{d:6,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:3},null,null,{d:9,len:1},{d:11,len:4},null,null,null], [{d:9,len:2},null,{d:7,len:2},null,{d:6,len:4},null,null,null], [{d:7,len:2},null,{d:6,len:2},null,{d:4,len:2},null,{d:2,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:2},null,{d:9,len:2},null,{d:7,len:2},null,{d:6,len:2},null], [{d:7,len:2},null,{d:9,len:2},null,{d:11,len:4},null,null,null], [{d:9,len:2},null,{d:7,len:2},null,{d:6,len:2},null,{d:4,len:2},null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:14,len:4},null,null,null,{d:11,len:2},null,{d:9,len:2},null], [{d:7,len:4},null,null,null,{d:9,len:4},null,null,null], [{d:6,len:2},null,{d:7,len:2},null,{d:9,len:4},null,null,null], [{d:11,len:8},null,null,null,null,null,null,null]]
      ]
    }),
    ch9_b: composeMedievalEpic({
      title: '⚔ 第九章・翠星仙境・洛汗重騎破曉背水衝鋒',
      movieRef: 'Lord of the Rings: Ride of the Rohirrim',
      root: 55, // G3
      scale: 'mixolyd',
      bpm: 156,
      meter: 6,
      totalBars: 32,
      chords: [0, 6, 3, 0, 4, 6, 3, 4],
      ostinato: [0, 4, 7, 4, 0, 4],
      harpPattern: [0, 4, 7, 9, 7, 4],
      harpMode: 'lute',
      leadVoice: 'horn',
      useWarpipe: true,
      useChoir: true,
      useBraam: true,
      action16: true,
      percStyle: 'cavalry_gallop_6',
      motifs: [
        [[{d:0,len:2},null,{d:4,len:1},{d:7,len:3},null,null], [{d:6,len:2},null,{d:4,len:1},{d:2,len:3},null,null], [{d:3,len:2},null,{d:4,len:1},{d:6,len:3},null,null], [{d:4,len:6},null,null,null,null,null]],
        [[{d:7,len:2},null,{d:9,len:1},{d:11,len:3},null,null], [{d:9,len:2},null,{d:7,len:1},{d:6,len:3},null,null], [{d:7,len:2},null,{d:6,len:1},{d:4,len:3},null,null], [{d:4,len:6},null,null,null,null,null]],
        [[{d:11,len:2},null,{d:9,len:1},{d:7,len:3},null,null], [{d:9,len:2},null,{d:11,len:1},{d:14,len:3},null,null], [{d:11,len:2},null,{d:9,len:1},{d:7,len:3},null,null], [{d:9,len:6},null,null,null,null,null]],
        [[{d:14,len:3},null,null,{d:11,len:3},null,null], [{d:9,len:3},null,null,{d:7,len:3},null,null], [{d:6,len:2},null,{d:7,len:2},null,{d:9,len:2},null], [{d:11,len:6},null,null,null,null,null]]
      ]
    }),

    // ===== CHAPTER 10: 聖塔之巔 (Two Steps From Hell × LotR Battle of the Black Gate) =====
    ch10_a: composeMedievalEpic({
      title: '⚔ 第十章・聖塔之巔・天界諸神圍城戰歌',
      movieRef: 'Two Steps From Hell: Victory / Heart of Courage',
      root: 48, // C3
      scale: 'aeolian',
      bpm: 158,
      totalBars: 40,
      chords: [0, 5, 2, 6, 3, 5, 6, 4],
      ostinato: [0, 0, 4, 7, 0, 0, 5, 4],
      harpPattern: [0, 4, 7, 11, 7, 4, 2, 4],
      harpMode: 'celesta',
      leadVoice: 'epic_hybrid',
      useChoir: true,
      choirAlways: true,
      useOrgan: true,
      useBraam: true,
      useBell: true,
      action16: true,
      always16: true,
      percStyle: 'cavalry_charge',
      motifs: [
        [[{d:7,len:4},null,null,null,{d:5,len:2},null,{d:4,len:2},null], [{d:2,len:4},null,null,null,{d:4,len:4},null,null,null], [{d:5,len:2},null,{d:4,len:2},null,{d:2,len:2},null,{d:0,len:2},null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:2},null,{d:9,len:2},null,{d:11,len:4},null,null,null], [{d:10,len:2},null,{d:9,len:2},null,{d:7,len:4},null,null,null], [{d:5,len:2},null,{d:7,len:2},null,{d:9,len:2},null,{d:7,len:2},null], [{d:6,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:2},null,{d:12,len:2},null,{d:14,len:4},null,null,null], [{d:12,len:2},null,{d:11,len:2},null,{d:9,len:4},null,null,null], [{d:7,len:2},null,{d:9,len:2},null,{d:11,len:2},null,{d:9,len:2},null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:14,len:4},null,null,null,{d:12,len:2},null,{d:11,len:2},null], [{d:10,len:4},null,null,null,{d:9,len:4},null,null,null], [{d:7,len:2},null,{d:9,len:2},null,{d:11,len:4},null,null,null], [{d:14,len:8},null,null,null,null,null,null,null]]
      ]
    }),
    ch10_b: composeMedievalEpic({
      title: '⚔ 第十章・聖塔之巔・黑門死戰終局大反攻',
      movieRef: 'Lord of the Rings: Battle of the Black Gate',
      root: 50, // D3
      scale: 'harmonic',
      bpm: 164,
      totalBars: 40,
      chords: [0, 5, 6, 4, 0, 3, 5, 4],
      ostinato: [0, 4, 7, 4, 0, 5, 7, 6],
      harpPattern: [0, 4, 7, 11, 7, 4, 0, 7],
      harpMode: 'harpsichord',
      leadVoice: 'epic_hybrid',
      useWarpipe: true,
      useChoir: true,
      choirAlways: true,
      useOrgan: true,
      useBraam: true,
      useBell: true,
      action16: true,
      always16: true,
      percStyle: 'boss_cataclysm',
      motifs: [
        [[{d:7,len:2},null,{d:7,len:1},{d:9,len:1},{d:11,len:4},null,null,null], [{d:9,len:2},null,{d:7,len:2},null,{d:6,len:4},null,null,null], [{d:4,len:2},null,{d:6,len:2},null,{d:7,len:4},null,null,null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:3},null,null,{d:12,len:1},{d:14,len:4},null,null,null], [{d:12,len:2},null,{d:11,len:2},null,{d:9,len:4},null,null,null], [{d:7,len:2},null,{d:9,len:2},null,{d:11,len:4},null,null,null], [{d:9,len:8},null,null,null,null,null,null,null]],
        [[{d:14,len:2},null,{d:12,len:2},null,{d:11,len:2},null,{d:9,len:2},null], [{d:11,len:2},null,{d:9,len:2},null,{d:7,len:4},null,null,null], [{d:6,len:2},null,{d:7,len:2},null,{d:9,len:2},null,{d:11,len:2},null], [{d:11,len:8},null,null,null,null,null,null,null]],
        [[{d:14,len:4},null,null,null,{d:15,len:2},null,{d:14,len:2},null], [{d:12,len:4},null,null,null,{d:11,len:4},null,null,null], [{d:9,len:2},null,{d:11,len:2},null,{d:14,len:4},null,null,null], [{d:14,len:8},null,null,null,null,null,null,null]]
      ]
    }),

    // ===== ENDLESS AETHER SPIRE (Arthurian Ascension 6/8 Gallop) =====
    tower: composeMedievalEpic({
      title: '🗼 無盡星穹塔・騎士宿命登頂交響曲',
      movieRef: 'Two Steps From Hell × Arthurian Gauntlet',
      root: 47, // B2
      scale: 'aeolian',
      bpm: 154,
      meter: 6,
      totalBars: 36,
      chords: [0, 5, 6, 4, 0, 3, 5, 4],
      ostinato: [0, 4, 7, 4, 5, 7],
      harpPattern: [0, 4, 7, 11, 7, 4],
      harpMode: 'celesta',
      leadVoice: 'epic_hybrid',
      useWarpipe: true,
      useChoir: true,
      useBraam: true,
      action16: true,
      percStyle: 'cavalry_gallop_6',
      motifs: [
        [[{d:4,len:2},null,{d:5,len:1},{d:7,len:3},null,null], [{d:5,len:2},null,{d:4,len:1},{d:2,len:3},null,null], [{d:0,len:2},null,{d:2,len:1},{d:4,len:3},null,null], [{d:4,len:6},null,null,null,null,null]],
        [[{d:7,len:2},null,{d:9,len:1},{d:11,len:3},null,null], [{d:9,len:2},null,{d:7,len:1},{d:5,len:3},null,null], [{d:4,len:2},null,{d:5,len:1},{d:7,len:3},null,null], [{d:7,len:6},null,null,null,null,null]],
        [[{d:11,len:2},null,{d:9,len:1},{d:7,len:3},null,null], [{d:8,len:2},null,{d:7,len:1},{d:5,len:3},null,null], [{d:7,len:2},null,{d:9,len:1},{d:11,len:3},null,null], [{d:9,len:6},null,null,null,null,null]],
        [[{d:14,len:3},null,null,{d:11,len:3},null,null], [{d:10,len:3},null,null,{d:9,len:3},null,null], [{d:7,len:2},null,{d:9,len:2},null,{d:11,len:2},null], [{d:11,len:6},null,null,null,null,null]]
      ]
    }),

    // ===== CHAPTER BOSS BATTLE (Dark Souls × Pelennor Fields 166 BPM!) =====
    boss: composeMedievalEpic({
      title: '🔥 魔王降臨・黑鐵王座弒神審判交響曲',
      movieRef: 'Dark Souls × LotR Pelennor Fields × O Fortuna',
      root: 45, // A2
      scale: 'harmonic',
      bpm: 166,
      totalBars: 40,
      isBoss: true,
      chords: [0, 5, 1, 4, 0, 5, 6, 4],
      ostinato: [0, 0, 4, 7, 0, 1, 4, 6],
      harpPattern: [0, 4, 7, 11, 7, 4, 1, 4],
      harpMode: 'harpsichord',
      leadVoice: 'epic_hybrid',
      useChoir: true,
      choirAlways: true,
      useOrgan: true,
      organAlways: true,
      useBraam: true,
      useBell: true,
      action16: true,
      always16: true,
      percStyle: 'boss_cataclysm',
      motifs: [
        [[{d:7,len:2},null,{d:7,len:1},{d:6,len:1},{d:4,len:4},null,null,null], [{d:5,len:2},null,{d:4,len:2},null,{d:1,len:4},null,null,null], [{d:0,len:2},null,{d:4,len:2},null,{d:6,len:2},null,{d:7,len:2},null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:2},null,{d:11,len:1},{d:9,len:1},{d:7,len:4},null,null,null], [{d:8,len:2},null,{d:7,len:2},null,{d:6,len:4},null,null,null], [{d:4,len:2},null,{d:6,len:2},null,{d:7,len:2},null,{d:9,len:2},null], [{d:11,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:1},{d:12,len:1},{d:14,len:2},null,{d:11,len:2},null,{d:9,len:2},null], [{d:8,len:2},null,{d:7,len:2},null,{d:6,len:4},null,null,null], [{d:7,len:2},null,{d:6,len:2},null,{d:4,len:2},null,{d:6,len:2},null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:14,len:4},null,null,null,{d:12,len:2},null,{d:11,len:2},null], [{d:9,len:4},null,null,null,{d:11,len:4},null,null,null], [{d:7,len:2},null,{d:9,len:2},null,{d:11,len:4},null,null,null], [{d:14,len:8},null,null,null,null,null,null,null]]
      ]
    }),

    // ===== FINAL / HELL BOSS BATTLE (Apocalyptic Ragnarök 172 BPM!) =====
    boss_final: composeMedievalEpic({
      title: '💀 終焉魔王・諸神黃昏末日拉丁安魂曲',
      movieRef: 'Two Steps From Hell × Bloodborne × Ragnarök',
      root: 43, // G2 (ultra-heavy sub-bass power!)
      scale: 'phrygian',
      bpm: 172,
      totalBars: 40,
      isBoss: true,
      chords: [0, 1, 5, 4, 0, 1, 6, 4],
      ostinato: [0, 1, 4, 7, 8, 7, 4, 1],
      harpPattern: [0, 4, 8, 11, 8, 4, 1, 4],
      harpMode: 'harpsichord',
      leadVoice: 'epic_hybrid',
      useWarpipe: true,
      useChoir: true,
      choirAlways: true,
      useOrgan: true,
      organAlways: true,
      useBraam: true,
      useBell: true,
      action16: true,
      always16: true,
      percStyle: 'boss_cataclysm',
      motifs: [
        [[{d:0,len:2},null,{d:1,len:2},null,{d:4,len:2},null,{d:7,len:2},null], [{d:8,len:4},null,null,null,{d:7,len:4},null,null,null], [{d:5,len:2},null,{d:4,len:2},null,{d:1,len:4},null,null,null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:2},null,{d:8,len:2},null,{d:11,len:4},null,null,null], [{d:12,len:2},null,{d:11,len:2},null,{d:8,len:4},null,null,null], [{d:7,len:2},null,{d:8,len:2},null,{d:11,len:4},null,null,null], [{d:8,len:8},null,null,null,null,null,null,null]],
        [[{d:14,len:2},null,{d:12,len:2},null,{d:11,len:2},null,{d:8,len:2},null], [{d:7,len:2},null,{d:8,len:2},null,{d:11,len:4},null,null,null], [{d:8,len:2},null,{d:7,len:2},null,{d:5,len:2},null,{d:4,len:2},null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:14,len:4},null,null,null,{d:15,len:2},null,{d:14,len:2},null], [{d:12,len:4},null,null,null,{d:11,len:4},null,null,null], [{d:8,len:2},null,{d:11,len:2},null,{d:14,len:4},null,null,null], [{d:14,len:8},null,null,null,null,null,null,null]]
      ]
    }),

    // ===== VICTORY CELEBRATION (Triumphant Medieval Coronation Anthem!) =====
    victory: composeMedievalEpic({
      title: '🏆 凱旋歸來・騎士榮耀加冕慶典曲',
      movieRef: 'Lord of the Rings: Return of the King × Coronation Fanfare',
      root: 50, // D3
      scale: 'mixolyd',
      bpm: 122,
      totalBars: 24,
      chords: [0, 3, 4, 0, 5, 3, 4, 0],
      ostinato: [0, 4, 7, 4, 2, 4, 7, 4],
      harpPattern: [0, 2, 4, 7, 9, 7, 4, 2],
      harpMode: 'celesta',
      leadVoice: 'horn',
      useChoir: true,
      choirAlways: true,
      useBell: true,
      percStyle: 'noble_council',
      motifs: [
        [[{d:0,len:2},null,{d:2,len:2},null,{d:4,len:4},null,null,null], [{d:6,len:2},null,{d:7,len:2},null,{d:4,len:4},null,null,null], [{d:5,len:2},null,{d:4,len:2},null,{d:2,len:4},null,null,null], [{d:4,len:8},null,null,null,null,null,null,null]],
        [[{d:7,len:3},null,null,{d:9,len:1},{d:11,len:4},null,null,null], [{d:9,len:2},null,{d:7,len:2},null,{d:6,len:4},null,null,null], [{d:7,len:2},null,{d:9,len:2},null,{d:7,len:4},null,null,null], [{d:7,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:4},null,null,null,{d:9,len:2},null,{d:7,len:2},null], [{d:6,len:4},null,null,null,{d:7,len:4},null,null,null], [{d:9,len:2},null,{d:11,len:2},null,{d:14,len:4},null,null,null], [{d:14,len:8},null,null,null,null,null,null,null]]
      ]
    }),

    // ===== DRAGONCRAFT RESONANCE BURST (170 BPM Holy Sword Awakening!) =====
    dragoncraft: composeMedievalEpic({
      title: '✦ 星穹龍刻共鳴・神界聖劍超限覺醒 ✦',
      movieRef: 'Holy Grail Burst Fanfare',
      root: 52, // E3
      scale: 'dorian',
      bpm: 170,
      totalBars: 16,
      isBoss: true,
      chords: [0, 3, 6, 4, 0, 5, 6, 4],
      ostinato: [0, 4, 7, 11, 7, 4, 7, 11],
      harpPattern: [0, 4, 7, 11, 14, 11, 7, 4],
      harpMode: 'celesta',
      leadVoice: 'horn',
      useChoir: true,
      choirAlways: true,
      useBraam: true,
      action16: true,
      always16: true,
      percStyle: 'boss_cataclysm',
      motifs: [
        [[{d:7,len:2},null,{d:9,len:2},null,{d:11,len:4},null,null,null], [{d:9,len:2},null,{d:7,len:2},null,{d:6,len:4},null,null,null], [{d:4,len:2},null,{d:6,len:2},null,{d:7,len:2},null,{d:11,len:2},null], [{d:11,len:8},null,null,null,null,null,null,null]],
        [[{d:11,len:2},null,{d:11,len:1},{d:12,len:1},{d:14,len:4},null,null,null], [{d:12,len:2},null,{d:11,len:2},null,{d:9,len:4},null,null,null], [{d:7,len:2},null,{d:9,len:2},null,{d:11,len:4},null,null,null], [{d:14,len:8},null,null,null,null,null,null,null]]
      ]
    })
  };

  // Backwards-compatible chapter aliases (ch1..ch10 -> ch1_a..ch10_a) & Stage-10 Boss aliases (end_ch1..end_ch10)
  const CHAPTER_NAMES_ZH = [
    '灰燼邊境', '翠葉迷森', '赤焰古堡', '蒼穹神殿', '深淵冰海',
    '雷霆機械神都', '永夜冥淵死國', '黃金烈日神域', '翠星幻夢仙境', '創世星穹聖塔之巔'
  ];
  for (let i = 1; i <= 10; i++) {
    TRACKS[`ch${i}`] = TRACKS[`ch${i}_a`];
    const baseBoss = i >= 9 ? TRACKS.boss_final : TRACKS.boss;
    TRACKS[`end_ch${i}`] = {
      ...baseBoss,
      title: `第${i}章《${CHAPTER_NAMES_ZH[i - 1]}》・終關魔王決戰`
    };
  }

  // Chinese New Year Event Expansion Tracks (primary: Gemini Lyria MP3s cny_normal.mp3 & cny_boss.mp3)
  TRACKS.cny_normal = {
    ...TRACKS.ch4_a,
    title: '🏮 天官賜福・新春神祇賀歲慶典曲',
    shortMovieRef: 'Gemini Lyria Festive Chinese New Year',
    isBoss: false
  };
  TRACKS.cny_boss = {
    ...TRACKS.boss_final,
    title: '🔥 赤焰太歲・天宮年獸決戰交響曲',
    shortMovieRef: 'Gemini Lyria Celestial Jade Gate Boss',
    isBoss: true
  };

  // Group mapping: supports both custom scene-named MP3s (OPEN, city, 1..10, end-1..end-10)
  // and general fallback groups, crossfading smoothly over 2.0s!
  const AUDIO_GROUP_FALLBACK = {
    title:       ['title'],
    map:         ['map', 'city'],
    gacha:       ['gacha', 'city', 'map', 'battle_mystic'],
    victory:     ['victory', 'map', 'city'],
    tower:       ['tower', 'battle_mystic', 'battle_dark'],
    boss:        ['boss', 'boss_epic'],
    boss_final:  ['boss_final', 'boss_epic', 'boss'],
    dragoncraft: ['dragoncraft', 'boss_epic', 'boss'],
    ch1_a: ['ch1_a', 'ch1', 'battle_dark'],
    ch1_b: ['ch1_b', 'ch1', 'battle_dark'],
    ch2_a: ['ch2_a', 'ch2', 'battle_mystic'],
    ch2_b: ['ch2_b', 'ch2', 'battle_dark'],
    ch3_a: ['ch3_a', 'ch3', 'battle_dark'],
    ch3_b: ['ch3_b', 'ch3', 'battle_dark'],
    ch4_a: ['ch4_a', 'ch4', 'battle_mystic'],
    ch4_b: ['ch4_b', 'ch4', 'battle_mystic'],
    ch5_a: ['ch5_a', 'ch5', 'battle_dark'],
    ch5_b: ['ch5_b', 'ch5', 'battle_dark'],
    ch6_a: ['ch6_a', 'ch6', 'battle_dark'],
    ch6_b: ['ch6_b', 'ch6', 'battle_dark'],
    ch7_a: ['ch7_a', 'ch7', 'battle_dark'],
    ch7_b: ['ch7_b', 'ch7', 'battle_dark'],
    ch8_a: ['ch8_a', 'ch8', 'battle_mystic'],
    ch8_b: ['ch8_b', 'ch8', 'battle_dark'],
    ch9_a: ['ch9_a', 'ch9', 'battle_mystic'],
    ch9_b: ['ch9_b', 'ch9', 'battle_mystic'],
    ch10_a: ['ch10_a', 'ch10', 'battle_mystic'],
    ch10_b: ['ch10_b', 'ch10', 'battle_dark'],
    end_ch1:  ['end_ch1', 'boss', 'boss_epic'],
    end_ch2:  ['end_ch2', 'boss', 'boss_epic'],
    end_ch3:  ['end_ch3', 'boss', 'boss_epic'],
    end_ch4:  ['end_ch4', 'boss', 'boss_epic'],
    end_ch5:  ['end_ch5', 'boss', 'boss_epic'],
    end_ch6:  ['end_ch6', 'boss', 'boss_epic'],
    end_ch7:  ['end_ch7', 'boss', 'boss_epic'],
    end_ch8:  ['end_ch8', 'boss', 'boss_epic'],
    end_ch9:  ['end_ch9', 'boss_final', 'boss_epic', 'boss'],
    end_ch10: ['end_ch10', 'boss_final', 'boss_epic', 'boss'],
    cny_normal: ['cny_normal', 'ch4_a', 'ch4', 'battle_mystic'],
    cny_boss:   ['cny_boss', 'end_ch8', 'boss_final', 'boss']
  };

  // Authentic Latin Vowel Formant Triads (F1, F2, F3 in Hz) for Chanting SATB Choir
  const LATIN_VOWELS = [
    [680, 1180, 2600], // "AH" (Rex / Gloria)
    [450,  860, 2450], // "OH" (Fortuna / Dominus)
    [520, 1850, 2550], // "EH" (Deus / Bellum)
    [340,  760, 2300]  // "OO" (Crux / Lux)
  ];

  // =========================================================================
  // HOLLYWOOD STEREO FOURIER ORCHESTRAL ENGINE v4.0
  // =========================================================================
  class DarkMedievalBgmEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicBus = null;
      this.compressor = null;
      this.reverbNode = null;
      this.earlyRefNode = null;
      this.noiseBuffer = null;
      this.waves = null;

      this.enabled = true;
      this.isPlaying = false;
      this._unlocked = false;
      this._needsAutoUnlock = false;
      this._unlockBound = false;
      this.onPlaybackStateChange = null;
      this.currentTrackKey = 'title';
      this.transposeSemi = 0;
      this.stageVariant = -1; // -1 = none, 0..8 = per-stage orchestration variation
      this.stepIndex = 0;
      this.nextNoteTime = 0;
      this.schedulerTimer = null;
      this.onTrackChange = null;
      this.volumeRatio = 0.75;
      try {
        const savedVol = localStorage.getItem('aether_spire_bgm_vol_v1');
        if (savedVol !== null) {
          const parsed = parseFloat(savedVol);
          if (!Number.isNaN(parsed)) this.volumeRatio = Math.max(0, Math.min(1, parsed));
        }
      } catch (_) {}
      this.baseVolume = Math.max(0.0001, 0.60 * this.volumeRatio);

      this._extAudio = null;
      this._extUrl = null;
      this._extBaseVol = Math.max(0, Math.min(1, 0.75 * this.volumeRatio));
      this._extDucked = false;
      this._extDuckTimer = null;
      this._extHeartbeatTimer = null;
      this._synthFadeTimer = null;
      this._tensionActive = false;
      this.tensionRate = 1.0;
      this.tensionShelf = null;
      this.tensionLowpass = null;
      this.onTensionChange = null;
      this.crossfadeMs = 2000; // True 2.0-second equal-power crossfade!

      // Hybrid Sampled Audio URL Mount Table (auto-loaded from js/audio-manifest.js!)
      this.audioTrackUrls = Object.assign(
        {},
        NS.AUDIO_BGM_MANIFEST || {},
        NS.AUDIO_TRACK_URLS || {}
      );
      this._failedAudioUrls = new Set();
    }

    registerAudioTrackUrls(urlMap) {
      if (!urlMap || typeof urlMap !== 'object') return this.audioTrackUrls;
      Object.assign(this.audioTrackUrls, urlMap);
      return this.audioTrackUrls;
    }

    getAudioTrackUrls() {
      return Object.assign({}, this.audioTrackUrls);
    }

    get isTensionActive() {
      return !!this._tensionActive;
    }

    get playbackRate() {
      return this._tensionActive ? 1.06 : 1.0;
    }

    getVolume() {
      return this.volumeRatio;
    }

    setVolume(vol) {
      const v = Math.max(0, Math.min(1, Number(vol)));
      if (Number.isNaN(v)) return this.volumeRatio;
      this.volumeRatio = v;
      this.baseVolume = Math.max(0.0001, 0.60 * v);
      this._extBaseVol = Math.max(0, Math.min(1, 0.75 * v));
      try { localStorage.setItem('aether_spire_bgm_vol_v1', String(v)); } catch (_) {}

      if (v > 0 && !this.enabled) {
        this.enabled = true;
        const extUrl = this._resolveExternalAudioUrl(this.currentTrackKey);
        if (extUrl) {
          this._crossfadeExternalAudio(extUrl);
        } else if (this._ensureContext() && !this.isPlaying) {
          this._startScheduler();
        }
      }

      if (this.masterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(
          this.enabled ? this.baseVolume : 0.0001,
          now,
          0.025
        );
      }
      if (this._extAudio) {
        try {
          const target = this.enabled ? (this._extDucked ? this._extBaseVol * 0.3 : this._extBaseVol) : 0;
          this._extAudio.volume = Math.max(0, Math.min(1, target));
        } catch (_) {}
      }
      return this.volumeRatio;
    }

    get started() {
      return !!(this.isPlaying || this._extAudio || this._unlocked);
    }

    set started(val) {
      this._unlocked = !!val;
    }

    _buildFourierWaves() {
      const makeWave = (amps) => {
        const real = new Float32Array(amps.length + 1);
        const imag = new Float32Array(amps.length + 1);
        for (let i = 0; i < amps.length; i++) imag[i + 1] = amps[i];
        return this.ctx.createPeriodicWave(real, imag, { disableNormalization: false });
      };
      return {
        // Warm Orchestral French Horn / Brass (strong 1-6 harmonics, smooth velvet roll-off)
        brass:   makeWave([1.0, 0.88, 0.68, 0.46, 0.30, 0.18, 0.10, 0.05, 0.025, 0.01]),
        // Bowed Cello & String Ensemble (natural violin Helmholtz harmonic balance)
        strings: makeWave([1.0, 0.62, 0.48, 0.36, 0.25, 0.18, 0.13, 0.09, 0.06, 0.04, 0.025, 0.015]),
        // Warm Glottal Human Choir Voice (rich low-mid vocal fold warmth)
        choir:   makeWave([1.0, 0.72, 0.55, 0.38, 0.26, 0.16, 0.10, 0.06, 0.03, 0.015]),
        // Medieval Highland Warpipe / Hurdy-Gurdy Chanter (nasal odd-strong reed harmonics)
        warpipe: makeWave([0.9, 0.45, 0.92, 0.35, 0.78, 0.28, 0.52, 0.18, 0.30, 0.12, 0.16]),
        // Gut-String Medieval Lute & Harp (soft warm pluck)
        lute:    makeWave([1.0, 0.52, 0.28, 0.14, 0.07, 0.035, 0.015]),
        // Cathedral Pipe Organ Principal + Mixtures
        organ:   makeWave([1.0, 0.82, 0.48, 0.65, 0.22, 0.35, 0.12, 0.26, 0.08, 0.12])
      };
    }

    _makeTapeSaturationCurve(amount = 14) {
      const n = 2048;
      const curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
      }
      return curve;
    }

    _ensureContext() {
      if (!this.ctx) {
        if (NS.sound && NS.sound.ctx) {
          this.ctx = NS.sound.ctx;
        } else {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return false;
          this.ctx = new AudioCtx();
          if (NS.sound) NS.sound.ctx = this.ctx;
        }
      }
      if (!this.masterGain && this.ctx) {
        this.waves = this._buildFourierWaves();

        // Film-Score Mastering Chain:
        // Stereo Bus -> Early Stage Reflections + 3.4s Cathedral Hall Convolver ->
        // Sub-Rumble Guard -> Warm Sub-Bass Shelf -> Presence Air Shelf ->
        // Subtle Analog Tape Glue -> Mastering Compressor -> Master Gain
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 32;

        const warmth = this.ctx.createBiquadFilter();
        warmth.type = 'lowshelf';
        warmth.frequency.value = 155;
        warmth.gain.value = 3.6;

        const air = this.ctx.createBiquadFilter();
        air.type = 'highshelf';
        air.frequency.value = 3600;
        air.gain.value = 1.8;

        // Dynamic Combat Tension Brightness Filters (calm -> Boss Wave / HP < 30% bright & razor sharp!)
        this.tensionLowpass = this.ctx.createBiquadFilter();
        this.tensionLowpass.type = 'lowpass';
        this.tensionLowpass.frequency.value = this._tensionActive ? 19000 : 11200;

        this.tensionShelf = this.ctx.createBiquadFilter();
        this.tensionShelf.type = 'highshelf';
        this.tensionShelf.frequency.value = 2200;
        this.tensionShelf.gain.value = this._tensionActive ? 5.8 : 0.0;

        const tape = this.ctx.createWaveShaper();
        tape.curve = this._makeTapeSaturationCurve(8);
        tape.oversample = '2x';

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -13;
        this.compressor.knee.value = 16;
        this.compressor.ratio.value = 3.8;
        this.compressor.attack.value = 0.008;
        this.compressor.release.value = 0.22;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.enabled ? this.baseVolume : 0.0001, this.ctx.currentTime);

        this.earlyRefNode = this._createCathedralReverb(0.45, 3.8, 0.42);
        this.reverbNode = this._createCathedralReverb(3.4, 2.35, 0.72);

        const dryGain = this.ctx.createGain();
        dryGain.gain.value = 0.82;
        const earlyGain = this.ctx.createGain();
        earlyGain.gain.value = 0.22;
        const wetGain = this.ctx.createGain();
        wetGain.gain.value = 0.40;

        this.musicBus = this.ctx.createGain();
        this.musicBus.gain.value = 1.0;

        this.musicBus.connect(dryGain);
        this.musicBus.connect(this.earlyRefNode);
        this.musicBus.connect(this.reverbNode);

        this.earlyRefNode.connect(earlyGain);
        this.reverbNode.connect(wetGain);

        dryGain.connect(hp);
        earlyGain.connect(hp);
        wetGain.connect(hp);

        hp.connect(warmth);
        warmth.connect(air);
        air.connect(this.tensionLowpass);
        this.tensionLowpass.connect(this.tensionShelf);
        this.tensionShelf.connect(tape);
        tape.connect(this.compressor);
        this.compressor.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this.noiseBuffer = this._createNoiseBuffer(1.3);
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return !!this.ctx;
    }

    _connectOut(node, pan = 0) {
      if (typeof this.ctx.createStereoPanner === 'function' && Math.abs(pan) > 0.01) {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-1, Math.min(1, pan));
        node.connect(panner);
        panner.connect(this.musicBus);
      } else {
        node.connect(this.musicBus);
      }
    }

    _createNoiseBuffer(durationSec) {
      const sampleRate = this.ctx.sampleRate;
      const len = Math.floor(sampleRate * durationSec);
      const buf = this.ctx.createBuffer(1, len, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buf;
    }

    _createCathedralReverb(durationSec, decay, damping = 0.68) {
      const rate = this.ctx.sampleRate;
      const length = Math.floor(rate * durationSec);
      const impulse = this.ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const channel = impulse.getChannelData(ch);
        let lp = 0;
        const preDelay = Math.floor(rate * (ch === 0 ? 0.016 : 0.022));
        for (let i = 0; i < length; i++) {
          if (i < preDelay) { channel[i] = 0; continue; }
          const n = (i - preDelay) / Math.max(1, length - preDelay);
          const env = Math.pow(1 - n, decay) * (i - preDelay < 320 ? (i - preDelay) / 320 : 1);
          const white = Math.random() * 2 - 1;
          lp = lp * damping + white * (1 - damping);
          channel[i] = lp * env;
        }
      }
      const convolver = this.ctx.createConvolver();
      convolver.buffer = impulse;
      return convolver;
    }

    _resolveExternalAudioUrl(trackKey) {
      // Check runtime audioTrackUrls (merged with NS.AUDIO_BGM_MANIFEST / NS.AUDIO_TRACK_URLS)
      const table = Object.assign(
        {},
        NS.AUDIO_BGM_MANIFEST || {},
        NS.AUDIO_TRACK_URLS || {},
        this.audioTrackUrls || {}
      );
      const candidates = AUDIO_GROUP_FALLBACK[trackKey] || [trackKey];
      for (const k of candidates) {
        const url = table[k];
        if (url && !this._failedAudioUrls.has(url)) {
          return url;
        }
      }
      return null;
    }

    _syncExtTensionHeartbeat() {
      if (this._extHeartbeatTimer) {
        clearInterval(this._extHeartbeatTimer);
        this._extHeartbeatTimer = null;
      }
      if (!this._tensionActive || !this._extAudio || !this.enabled) return;
      // Layer sub-bass Lub-Dub heartbeat drum over real sampled .mp3/.ogg during Boss / Low-HP tension!
      const fireBeat = () => {
        if (!this._tensionActive || !this._extAudio || !this.enabled) return;
        if (!this._ensureContext() || this.ctx.state !== 'running') return;
        this._playTensionHeartbeat(this.ctx.currentTime + 0.02, 0.22);
      };
      fireBeat();
      this._extHeartbeatTimer = setInterval(fireBeat, 760);
    }

    _stopExternalAudio(fadeMs = 2000) {
      const active = this._extAudio;
      this._extAudio = null;
      this._extUrl = null;
      this._syncExtTensionHeartbeat();
      if (!active) return;
      const startVol = active.volume;
      const t0 = performance.now();
      const stepFade = () => {
        const p = Math.min(1, (performance.now() - t0) / Math.max(120, fadeMs));
        const outCurve = Math.cos(p * Math.PI * 0.5); // smooth equal-power fade-out
        try { active.volume = Math.max(0, startVol * outCurve); } catch (_) {}
        if (p < 1) requestAnimationFrame(stepFade);
        else { try { active.onerror = null; active.pause(); active.src = ''; } catch (_) {} }
      };
      requestAnimationFrame(stepFade);
    }

    _crossfadeExternalAudio(url) {
      if (!url || !this.enabled) return false;
      if (this._extAudio && this._extUrl === url) {
        if (this._extAudio.paused) {
          this._attemptExternalPlay(this._extAudio);
        } else if (this._extAudio.volume < 0.05 && this.enabled) {
          const target = this._extDucked ? this._extBaseVol * 0.3 : this._extBaseVol;
          try { this._extAudio.volume = Math.min(1, target); } catch (_) {}
        }
        this._syncExtTensionHeartbeat();
        return true;
      }

      const fadeMs = this._extAudio ? (this.crossfadeMs || 2000) : 850;
      // Smoothly crossfade OUT WebAudio synth over 2.0s if it was active!
      if (this.isPlaying && this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + fadeMs / 1000);
        clearTimeout(this._synthFadeTimer);
        this._synthFadeTimer = setTimeout(() => {
          if (this._extAudio) this._stopScheduler();
        }, fadeMs + 60);
      } else {
        this._stopScheduler();
      }

      const prev = this._extAudio;
      const next = new Audio(url);
      next.loop = true;
      next.preload = 'auto';
      next.setAttribute('playsinline', '');
      next.volume = 0;
      next.playbackRate = this._tensionActive ? 1.06 : 1.0;
      this._extAudio = next;
      this._extUrl = url;
      this._extBaseVol = Math.max(0, Math.min(1, 0.75 * this.volumeRatio));

      next.onerror = () => {
        // Ignore abort errors on superseded/stopped tracks when user switched scenes rapidly
        if (this._extAudio !== next) return;
        this._failedAudioUrls.add(url);
        this._extAudio = null;
        this._extUrl = null;
        this._syncExtTensionHeartbeat();
        // Seamless auto-fallback to built-in Medieval Orchestral WebAudio Synth!
        if (this.enabled && this._ensureContext()) {
          this._fadeInSynth(fadeMs);
        }
        if (this.onTrackChange) {
          const tr = TRACKS[this.currentTrackKey] || TRACKS.ch1_a;
          this.onTrackChange(this.getCurrentTrackTitle(), !!tr.isBoss);
        }
      };

      this._attemptExternalPlay(next);
      this._syncExtTensionHeartbeat();

      // Equal-power cosine/sine crossfade (crisp 850ms audible entry on fresh boot; 2.0s between tracks!)
      const prevStart = prev ? prev.volume : 0;
      const bootFloor = prev ? 0 : 0.28;
      const t0 = performance.now();
      const ramp = () => {
        const p = Math.min(1, (performance.now() - t0) / Math.max(120, fadeMs));
        const inCurve = bootFloor + (1 - bootFloor) * Math.sin(p * Math.PI * 0.5);
        const outCurve = Math.cos(p * Math.PI * 0.5);
        if (this._extAudio === next && this.enabled && !next.paused) {
          const target = this._extDucked ? this._extBaseVol * 0.3 : this._extBaseVol;
          try { next.volume = Math.min(1, target * inCurve); } catch (_) {}
        }
        if (prev) {
          try { prev.volume = Math.max(0, prevStart * outCurve); } catch (_) {}
        }
        if (p < 1) {
          requestAnimationFrame(ramp);
        } else if (prev) {
          try { prev.onerror = null; prev.pause(); prev.removeAttribute('src'); prev.load(); } catch (_) {}
        }
      };
      requestAnimationFrame(ramp);
      return true;
    }

    _attemptExternalPlay(audioEl) {
      if (!audioEl || !this.enabled) return;
      const target = this._extDucked ? this._extBaseVol * 0.3 : this._extBaseVol;
      try {
        if (audioEl.volume < 0.05 && target > 0) {
          audioEl.volume = Math.min(1, target * 0.32);
        }
      } catch (_) {}
      const p = audioEl.play();
      const onOk = () => {
        this._unlocked = true;
        this._needsAutoUnlock = false;
        this._removeAutoUnlockListeners();
        try {
          if (this._extAudio === audioEl && this.enabled && audioEl.volume < target * 0.85) {
            audioEl.volume = Math.min(1, target);
          }
        } catch (_) {}
        if (typeof this.onPlaybackStateChange === 'function') {
          try { this.onPlaybackStateChange(true); } catch (_) {}
        }
      };
      const onBlocked = () => {
        this._needsAutoUnlock = true;
        this._bindAutoUnlockListeners();
        if (typeof this.onPlaybackStateChange === 'function') {
          try { this.onPlaybackStateChange(false); } catch (_) {}
        }
      };
      if (p && typeof p.then === 'function') {
        p.then(onOk).catch(onBlocked);
      } else if (!audioEl.paused) {
        onOk();
      } else {
        onBlocked();
      }
    }

    _bindAutoUnlockListeners() {
      if (this._unlockBound || typeof window === 'undefined') return;
      this._unlockBound = true;
      this._unlockHandler = () => {
        if (!this.enabled) return;
        this.unlockAndStart();
      };
      const opts = { capture: true, passive: true };
      ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'].forEach((ev) => {
        window.addEventListener(ev, this._unlockHandler, opts);
      });
    }

    _removeAutoUnlockListeners() {
      if (!this._unlockBound || typeof window === 'undefined' || !this._unlockHandler) return;
      this._unlockBound = false;
      const opts = { capture: true, passive: true };
      ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'].forEach((ev) => {
        window.removeEventListener(ev, this._unlockHandler, opts);
      });
    }

    _bindVisibilityResume() {
      if (this._visBound || typeof document === 'undefined') return;
      this._visBound = true;
      const resume = () => {
        if (document.hidden || !this.enabled || !this.started) return;
        if (this._extAudio && this._extAudio.paused) {
          this._attemptExternalPlay(this._extAudio);
        } else if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      };
      document.addEventListener('visibilitychange', resume);
      if (typeof window !== 'undefined') window.addEventListener('pageshow', resume);
    }

    _fadeInSynth(fadeMs = 2000) {
      clearTimeout(this._synthFadeTimer);
      if (!this._ensureContext() || !this.masterGain) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0.0001, now);
      this.masterGain.gain.linearRampToValueAtTime(this.baseVolume, now + fadeMs / 1000);
      if (!this.isPlaying) {
        this.stepIndex = 0;
        this._startScheduler();
      }
    }

    setTensionMode(isTense) {
      const nextState = !!isTense;
      if (this._tensionActive === nextState) return;
      this._tensionActive = nextState;
      this.tensionRate = nextState ? 1.06 : 1.0;

      if (this._extAudio) {
        try { this._extAudio.playbackRate = this.tensionRate; } catch (_) {}
        this._syncExtTensionHeartbeat();
      }
      if (this.ctx) {
        const now = this.ctx.currentTime;
        if (this.tensionShelf) {
          this.tensionShelf.gain.cancelScheduledValues(now);
          this.tensionShelf.gain.setTargetAtTime(nextState ? 5.8 : 0.0, now, 0.35);
        }
        if (this.tensionLowpass) {
          this.tensionLowpass.frequency.cancelScheduledValues(now);
          this.tensionLowpass.frequency.setTargetAtTime(nextState ? 19000 : 11200, now, 0.35);
        }
      }
      if (typeof this.onTensionChange === 'function') {
        try { this.onTensionChange(nextState, this.tensionRate); } catch (_) {}
      }
    }

    unlockAndStart() {
      this.started = true;
      this._bindVisibilityResume();
      if (!this.enabled) return;
      const extUrl = this._resolveExternalAudioUrl(this.currentTrackKey);
      if (extUrl) {
        this._crossfadeExternalAudio(extUrl);
        return;
      }
      if (!this._ensureContext()) {
        this._bindAutoUnlockListeners();
        return;
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this._bindAutoUnlockListeners();
        this.ctx.resume().then(() => {
          if (this.ctx.state === 'running') {
            this._removeAutoUnlockListeners();
            if (typeof this.onPlaybackStateChange === 'function') {
              try { this.onPlaybackStateChange(true); } catch (_) {}
            }
          }
        }).catch(() => {});
      }
      if (!this.isPlaying && this.enabled) {
        this._startScheduler();
      }
    }

    setTrack(trackKey, transposeSemi = 0, stageVariant = -1) {
      const validKey = (TRACKS[trackKey] || AUDIO_GROUP_FALLBACK[trackKey]) ? trackKey : 'ch1_a';
      const varIdx = typeof stageVariant === 'number' && stageVariant >= 0
        ? (stageVariant % STAGE_VARIATIONS.length)
        : -1;
      const changed = validKey !== this.currentTrackKey
        || transposeSemi !== this.transposeSemi
        || varIdx !== this.stageVariant;

      this.currentTrackKey = validKey;
      this.transposeSemi = transposeSemi;
      this.stageVariant = varIdx;

      const extUrl = this._resolveExternalAudioUrl(validKey);
      if (this.onTrackChange) {
        const title = this.getCurrentTrackTitle();
        this.onTrackChange(title, !!(TRACKS[validKey] && TRACKS[validKey].isBoss));
      }

      if (this.started && this.enabled) {
        if (extUrl) {
          this._crossfadeExternalAudio(extUrl);
          return;
        }
        if (this._extAudio) {
          const fadeMs = this.crossfadeMs || 2000;
          this._stopExternalAudio(fadeMs);
          this._fadeInSynth(fadeMs);
          return;
        }
        if (!this.isPlaying && this._ensureContext()) {
          this._fadeInSynth(800);
          return;
        }
      }

      if (changed && this.isPlaying && this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.02, now, 0.045);
        this.masterGain.gain.setTargetAtTime(this.baseVolume, now + 0.14, 0.09);
        this.stepIndex = 0;
        this.nextNoteTime = now + 0.12;
      }
    }

    getCurrentTrackTitle() {
      const tr = TRACKS[this.currentTrackKey] || TRACKS.ch1_a;
      const extUrl = this._resolveExternalAudioUrl(this.currentTrackKey);
      if (extUrl) return `${tr.title} [HD交響]`;
      if (this.stageVariant >= 0 && STAGE_VARIATIONS[this.stageVariant] && !tr.isBoss) {
        return `${tr.title}・${STAGE_VARIATIONS[this.stageVariant].tag}`;
      }
      return tr.title;
    }

    getTrackInfo(trackKey) {
      const key = trackKey || this.currentTrackKey;
      const tr = TRACKS[key] || TRACKS.ch1_a;
      const durationSec = Math.round(tr.steps.length * (60 / tr.bpm / 2));
      return {
        key,
        title: tr.title,
        movieRef: tr.shortMovieRef || '',
        bpm: tr.bpm,
        bars: tr.totalBars,
        steps: tr.steps.length,
        durationSec,
        externalUrl: this._resolveExternalAudioUrl(key)
      };
    }

    getAllTrackKeys() {
      // Return all 30 distinct canonical track keys (excluding legacy ch1..ch10 aliases)
      return [
        'title', 'map', 'gacha', 'victory',
        'ch1_a', 'ch1_b', 'ch2_a', 'ch2_b', 'ch3_a', 'ch3_b', 'ch4_a', 'ch4_b', 'ch5_a', 'ch5_b',
        'ch6_a', 'ch6_b', 'ch7_a', 'ch7_b', 'ch8_a', 'ch8_b', 'ch9_a', 'ch9_b', 'ch10_a', 'ch10_b',
        'tower', 'boss', 'boss_final', 'dragoncraft',
        'cny_normal', 'cny_boss'
      ];
    }

    // Resolve the ideal non-repeating medieval track for any chapter/stage/wave
    resolveStageTrack(chapterIndex, stageIndex, isBossWave = false, specialStageId = null, towerRun = null) {
      const bossKeys = [0, 2, -2, 3, -3, 1, -1, 4, -4, 5];
      if (towerRun) {
        if (isBossWave) {
          const isFinal = towerRun.floor >= 15;
          return { key: isFinal ? 'boss_final' : 'boss', semi: isFinal ? 0 : (towerRun.floor % 3 - 1), variant: -1 };
        }
        const v = (towerRun.floor - 1) % STAGE_VARIATIONS.length;
        return { key: 'tower', semi: STAGE_VARIATIONS[v].semi, variant: v };
      }
      if (specialStageId && String(specialStageId).startsWith('special_cny')) {
        const stObj = NS.SPECIAL_STAGES && NS.SPECIAL_STAGES[specialStageId];
        const isCnyBoss = specialStageId === 'special_cny_5' || !!(stObj && stObj.isBossStage);
        return isCnyBoss
          ? { key: 'cny_boss', semi: 0, variant: -1 }
          : { key: 'cny_normal', semi: 0, variant: -1 };
      }
      if (specialStageId === 'special_soul_ruins') {
        return isBossWave
          ? { key: 'boss', semi: 0, variant: -1 }
          : { key: 'ch4_b', semi: 0, variant: 5 };
      }
      if (specialStageId === 'special_hell_nidhogg') {
        return isBossWave
          ? { key: 'boss_final', semi: -1, variant: -1 }
          : { key: 'ch7_b', semi: -1, variant: 7 };
      }
      const chNum = Math.max(1, Math.min(10, (chapterIndex || 0) + 1));
      const stIdx = Math.max(0, stageIndex || 0);
      // Stages X-10 (stageIndex === 9) use end-1.mp3 ~ end-10.mp3; Stages X-1..X-9 use 1.mp3 ~ 10.mp3
      if (stIdx === 9) {
        return {
          key: `end_ch${chNum}`,
          semi: bossKeys[chapterIndex] || 0,
          variant: -1
        };
      }
      const half = stIdx >= 4 ? 'b' : 'a';
      const vIdx = stIdx % STAGE_VARIATIONS.length;
      return {
        key: `ch${chNum}_${half}`,
        semi: STAGE_VARIATIONS[vIdx].semi,
        variant: vIdx
      };
    }

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        const extUrl = this._resolveExternalAudioUrl(this.currentTrackKey);
        if (extUrl) {
          this._crossfadeExternalAudio(extUrl);
        } else if (this._ensureContext()) {
          this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
          this.masterGain.gain.setTargetAtTime(this.baseVolume, this.ctx.currentTime, 0.07);
          if (!this.isPlaying) this._startScheduler();
        }
      } else {
        if (this._extAudio) this._stopExternalAudio(350);
        if (this.masterGain && this.ctx) {
          this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
          this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.07);
        }
        this._stopScheduler();
      }
      return this.enabled;
    }

    duck(durationSec = 1.15) {
      if (!this.enabled) return;
      if (this._extAudio) {
        this._extDucked = true;
        try { this._extAudio.volume = (this._extBaseVol || 0.56) * 0.28; } catch (_) {}
        clearTimeout(this._extDuckTimer);
        this._extDuckTimer = setTimeout(() => {
          this._extDucked = false;
          if (this._extAudio && this.enabled) {
            try { this._extAudio.volume = this._extBaseVol || 0.56; } catch (_) {}
          }
        }, Math.round(durationSec * 1000));
        return;
      }
      if (!this.masterGain || !this.ctx) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.baseVolume * 0.34, now, 0.05);
      this.masterGain.gain.setTargetAtTime(this.baseVolume, now + durationSec, 0.24);
    }

    _startScheduler() {
      if (this.isPlaying || !this.ctx) return;
      this.isPlaying = true;
      this.nextNoteTime = this.ctx.currentTime + 0.08;
      const lookaheadMs = 30;
      const scheduleAheadSec = 0.20;

      const tick = () => {
        if (!this.isPlaying || !this.enabled || !this.ctx) return;
        const tr = TRACKS[this.currentTrackKey] || TRACKS.ch1_a;
        const tensionRate = this._tensionActive ? 1.06 : 1.0;
        const eighthDur = (60 / (tr.bpm * tensionRate)) / 2;

        while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadSec) {
          const st = tr.steps[this.stepIndex % tr.steps.length];
          this._scheduleStep(tr, st, this.nextNoteTime, eighthDur);
          this.nextNoteTime += eighthDur;
          this.stepIndex = (this.stepIndex + 1) % tr.steps.length;
        }
      };

      this.schedulerTimer = setInterval(tick, lookaheadMs);
      tick();
    }

    _stopScheduler() {
      this.isPlaying = false;
      if (this.schedulerTimer) {
        clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
      }
    }

    _scheduleStep(tr, st, time, eighth) {
      const semi = this.transposeSemi || 0;
      const barDur = eighth * (tr.stepsPerBar || 8);
      const intense = this._tensionActive || tr.isBoss;
      const vProfile = this.stageVariant >= 0 ? STAGE_VARIATIONS[this.stageVariant] : null;
      const percMul = vProfile ? vProfile.percBoost : 1.0;

      // 1. Sub-Bass Contrabass Pulse & Wide Stereo Low String Ensemble
      if (st.beat === 0) {
        this._playContrabass(m2f(st.root + semi), time, barDur * 0.98, 0.30);
        if (st.chord) {
          st.chord.forEach((n, idx) => {
            const pan = idx === 0 ? -0.35 : idx === 1 ? 0.0 : 0.35;
            this._playLowStringPad(m2f(n + semi), time, barDur * 1.02, 0.09, pan);
          });
        }
        if (st.pipeDrone) {
          this._playWarpipeDrone(m2f(st.pipeDrone[0] + semi), m2f(st.pipeDrone[1] + semi), time, barDur * 0.98, 0.055);
        }
      } else if (st.beat === 4 && tr.stepsPerBar === 8) {
        this._playContrabass(m2f(st.fifth + semi), time, eighth * 3.6, 0.21);
      }

      // 2. Stereo Double-Tracked Spiccato Action Strings (8th + 16th bowings!)
      if (st.ostinato !== null) {
        const fOst = m2f(st.ostinato + semi);
        const accent = st.beat === 0 || st.beat === 3 ? 0.16 : 0.115;
        const pan = (st.beat % 2 === 0) ? -0.26 : 0.26;
        this._playSpiccatoString(fOst, time, eighth * 0.72, accent, pan);
        if (st.ost16 || (this._tensionActive && st.beat % 2 === 0)) {
          this._playSpiccatoString(fOst, time + eighth * 0.5, eighth * 0.44, accent * 0.74, -pan);
        }
      }

      // 3. Lead Voices (with Stage-Variation Orchestration Rotation!)
      const rawLeadNote = st.horn !== null ? (st.horn + 12) : st.cello !== null ? st.cello : st.warpipe;
      const leadDurSec = Math.max(0.24, st.leadDur * eighth * 0.96);

      if (rawLeadNote !== null && vProfile && vProfile.leadSwap && !tr.isBoss) {
        if (vProfile.leadSwap === 'cello') {
          this._playTragicCello(m2f(rawLeadNote - 12 + semi), time, leadDurSec, 0.21, -0.32);
          if (st.section >= 2) this._playKnightWarHorn(m2f(rawLeadNote - 12 + semi), time, leadDurSec, 0.17, 0.30);
        } else if (vProfile.leadSwap === 'warpipe') {
          this._playMedievalWarpipe(m2f(rawLeadNote + semi), time, leadDurSec, 0.13, -0.18);
          if (st.section >= 1) this._playKnightWarHorn(m2f(rawLeadNote - 12 + semi), time, leadDurSec, 0.19, 0.30);
        } else if (vProfile.leadSwap === 'horn') {
          this._playKnightWarHorn(m2f(rawLeadNote - 12 + semi), time, leadDurSec, 0.25, 0.28);
          if (st.section >= 2) this._playTragicCello(m2f(rawLeadNote + semi), time, leadDurSec, 0.16, -0.34);
        } else {
          // 'both' — full cinematic hero ensemble!
          this._playKnightWarHorn(m2f(rawLeadNote - 12 + semi), time, leadDurSec, 0.23, 0.30);
          this._playTragicCello(m2f(rawLeadNote + semi), time, leadDurSec, 0.18, -0.32);
        }
      } else {
        if (st.horn !== null) {
          this._playKnightWarHorn(m2f(st.horn + semi), time, leadDurSec, intense ? 0.26 : 0.22, 0.28);
        }
        if (st.cello !== null) {
          this._playTragicCello(m2f(st.cello + semi), time, leadDurSec, 0.19, -0.34);
        }
        if (st.warpipe !== null) {
          this._playMedievalWarpipe(m2f(st.warpipe + semi), time, leadDurSec, 0.13, -0.18);
        }
      }

      // 4. Multi-Vowel Chanting SATB Latin Choir (Wide Stereo Cathedral Spread!)
      if (st.choir) {
        st.choir.forEach((n, idx) => {
          const pan = idx === 0 ? -0.48 : idx === 1 ? 0.0 : 0.48;
          this._playChantingLatinChoir(m2f(n + semi), time, barDur * 1.04, intense ? 0.115 : 0.088, st.vowelIdx, pan);
        });
        if (this._tensionActive) {
          this._playChantingLatinChoir(m2f(st.choir[0] + 12 + semi), time, barDur * 0.98, 0.075, (st.vowelIdx + 1) % 4, 0);
        }
      }

      // 5. Cathedral Pipe Organ
      if (st.organ) {
        for (const n of st.organ) {
          this._playCathedralOrgan(m2f(n + semi), time, barDur * 0.98, 0.068);
        }
      }

      // 6. Medieval Lute / Celtic Harp / Celesta / Harpsichord
      if (st.harp !== null) {
        const fHarp = m2f(st.harp + semi);
        if (tr.harpMode === 'celesta') {
          this._playCelesta(fHarp, time, eighth * 2.3, 0.095, -0.42);
        } else if (tr.harpMode === 'harpsichord') {
          this._playHarpsichord(fHarp, time, eighth * 1.15, 0.085, 0.40);
        } else {
          this._playMedievalLute(fHarp, time, eighth * 2.5, 0.125, -0.40);
        }
      }

      // 7. Cathedral Doom Bell & Cinematic War-Horn BRAAAM
      if (st.bell !== null) {
        this._playCathedralBell(m2f(st.bell + semi), time, barDur * 1.4, 0.15, 0.22);
      }
      if (st.braam) {
        this._playCinematicBraam(m2f(st.root + semi), time, eighth * 4.4, intense ? 0.28 : 0.22);
      }

      // 8. Medieval War Percussion & Battlefield Steel Sword Clashes!
      if (st.taiko > 0) {
        this._playWarTaiko(time, Math.min(0.46, st.taiko * 0.40 * percMul));
      }
      if (st.timp > 0) {
        this._playTimpani(m2f(st.root + semi), time, eighth * 1.5, Math.min(0.38, st.timp * 0.34 * percMul), -0.15);
      }
      if (st.snare > 0) {
        this._playCavalrySnare(time, Math.min(0.26, st.snare * 0.21 * percMul), 0.14);
        if (this._tensionActive || (tr.isBoss && st.section >= 2 && st.beat % 2 === 1)) {
          this._playCavalrySnare(time + eighth * 0.5, st.snare * 0.14, 0.14);
        }
      }
      if (st.anvil > 0) {
        this._playForgeAnvil(time, st.anvil * 0.19, 0.26);
      }
      if (st.sword > 0 || (vProfile && vProfile.swordFx && st.section >= 2 && st.beat === 4 && st.bar % 4 === 2)) {
        const swVol = st.sword > 0 ? st.sword * 0.16 : 0.10;
        this._playSwordClash(time, swVol, (st.bar % 2 === 0 ? -0.35 : 0.35));
      }
      if (st.cymbal > 0) {
        this._playCrashCymbal(time, st.cymbal * 0.21);
      }

      // 9. Dynamic Combat Tension Sub-Bass Lub-Dub Heartbeat War Drum (Boss Wave / HP < 30%!)
      if (this._tensionActive) {
        const hbBeat = tr.stepsPerBar === 6 ? (st.beat === 0 || st.beat === 3) : (st.beat === 0 || st.beat === 4);
        if (hbBeat) {
          this._playTensionHeartbeat(time, eighth);
        }
      }
    }

    _playTensionHeartbeat(time, eighth) {
      // Deep chest-thumping double-beat Lub-Dub sub-bass heartbeat drum!
      const dubDelay = Math.min(0.16, eighth * 0.62);
      const beats = [
        { t: time,            f0: 66, f1: 34, vol: 0.34, dur: 0.16 },
        { t: time + dubDelay, f0: 56, f1: 30, vol: 0.26, dur: 0.19 }
      ];
      beats.forEach((b) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(b.f0, b.t);
        osc.frequency.exponentialRampToValueAtTime(b.f1, b.t + b.dur * 0.85);
        gain.gain.setValueAtTime(0.0001, b.t);
        gain.gain.linearRampToValueAtTime(b.vol, b.t + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, b.t + b.dur);
        osc.connect(gain);
        this._connectOut(gain, 0);
        osc.start(b.t);
        osc.stop(b.t + b.dur + 0.03);
      });
    }

    // ==================== FILM-SCORE FOURIER ORCHESTRAL INSTRUMENTS ====================

    _playContrabass(freq, time, dur, vol) {
      const osc = this.ctx.createOscillator();
      const sub = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.setPeriodicWave(this.waves.strings);
      osc.frequency.setValueAtTime(freq, time);
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq * 0.5, time);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(240, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.055);
      gain.gain.setValueAtTime(vol * 0.85, time + dur * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(filt); sub.connect(filt); filt.connect(gain);
      this._connectOut(gain, 0);
      osc.start(time); sub.start(time);
      osc.stop(time + dur + 0.04); sub.stop(time + dur + 0.04);
    }

    _playLowStringPad(freq, time, dur, vol, pan = 0) {
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      o1.setPeriodicWave(this.waves.strings);
      o2.setPeriodicWave(this.waves.strings);
      o1.frequency.setValueAtTime(freq * 0.9965, time);
      o2.frequency.setValueAtTime(freq * 1.0035, time);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(640, time);
      filt.frequency.linearRampToValueAtTime(1280, time + dur * 0.48);
      filt.frequency.linearRampToValueAtTime(560, time + dur);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + Math.min(0.36, dur * 0.28));
      gain.gain.setValueAtTime(vol * 0.88, time + dur * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      o1.connect(filt); o2.connect(filt); filt.connect(gain);
      this._connectOut(gain, pan);
      o1.start(time); o2.start(time);
      o1.stop(time + dur + 0.05); o2.stop(time + dur + 0.05);
    }

    _playSpiccatoString(freq, time, dur, vol, pan = 0) {
      // Crisp Abbey Road spiccato bowed ensemble using custom string Fourier wave
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      o1.setPeriodicWave(this.waves.strings);
      o2.setPeriodicWave(this.waves.strings);
      o1.frequency.setValueAtTime(freq * 0.9975, time);
      o2.frequency.setValueAtTime(freq * 1.0025, time);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(Math.min(2900, freq * 4.2), time);
      filt.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 1.6), time + dur);
      filt.Q.value = 1.4;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      o1.connect(filt); o2.connect(filt); filt.connect(gain);
      this._connectOut(gain, pan);
      o1.start(time); o2.start(time);
      o1.stop(time + dur + 0.02); o2.stop(time + dur + 0.02);
    }

    _playKnightWarHorn(freq, time, dur, vol, pan = 0.28) {
      // Heroic French Horn & Gondor War-Horn section with subtle authentic lip-scoop & brass bloom!
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const o3 = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      o1.setPeriodicWave(this.waves.brass);
      o2.setPeriodicWave(this.waves.brass);
      o3.type = 'triangle';

      // Subtle natural brass attack scoop (-1.2% -> 100% over 35ms)
      o1.frequency.setValueAtTime(freq * 0.988, time);
      o1.frequency.exponentialRampToValueAtTime(freq, time + 0.036);
      o2.frequency.setValueAtTime(freq * 0.992, time);
      o2.frequency.exponentialRampToValueAtTime(freq * 1.0042, time + 0.038);
      o3.frequency.setValueAtTime(freq * 0.5, time);

      filt.type = 'lowpass';
      filt.Q.value = 1.65;
      filt.frequency.setValueAtTime(Math.max(360, freq * 1.1), time);
      filt.frequency.exponentialRampToValueAtTime(Math.min(3400, freq * 4.2), time + Math.min(0.16, dur * 0.34));
      filt.frequency.exponentialRampToValueAtTime(Math.max(440, freq * 1.85), time + dur);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.06);
      gain.gain.setValueAtTime(vol * 0.86, time + dur * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      o1.connect(filt); o2.connect(filt); o3.connect(filt); filt.connect(gain);
      this._connectOut(gain, pan);
      o1.start(time); o2.start(time); o3.start(time);
      o1.stop(time + dur + 0.05); o2.stop(time + dur + 0.05); o3.stop(time + dur + 0.05);
    }

    _playTragicCello(freq, time, dur, vol, pan = -0.34) {
      // Expressive weeping Game of Thrones / Gladiator Solo Cello with delayed natural vibrato!
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const bodyFilt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      o1.setPeriodicWave(this.waves.strings);
      o2.setPeriodicWave(this.waves.strings);
      o1.frequency.setValueAtTime(freq * 0.994, time);
      o1.frequency.exponentialRampToValueAtTime(freq, time + 0.045);
      o2.frequency.setValueAtTime(freq * 1.0028, time);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(5.2, time);
      lfoGain.gain.setValueAtTime(0.0001, time);
      lfoGain.gain.linearRampToValueAtTime(freq * 0.0075, time + Math.min(0.24, dur * 0.4));
      lfo.connect(lfoGain);
      lfoGain.connect(o1.frequency);

      bodyFilt.type = 'lowpass';
      bodyFilt.frequency.setValueAtTime(Math.min(2600, freq * 3.6), time);
      bodyFilt.Q.value = 1.4;

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.085);
      gain.gain.setValueAtTime(vol * 0.84, time + dur * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      o1.connect(bodyFilt); o2.connect(bodyFilt); bodyFilt.connect(gain);
      this._connectOut(gain, pan);
      o1.start(time); o2.start(time); lfo.start(time);
      o1.stop(time + dur + 0.05); o2.stop(time + dur + 0.05); lfo.stop(time + dur + 0.05);
    }

    _playMedievalWarpipe(freq, time, dur, vol, pan = -0.18) {
      // Highland Battle Bagpipe / Uilleann Chanter (Braveheart / Witcher 3) with crisp grace-note ornament!
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const nasal = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.setPeriodicWave(this.waves.warpipe);
      // Iconic Celtic grace-note snap (+2 semitones for 24ms into target note!)
      osc.frequency.setValueAtTime(freq * 1.122, time);
      osc.frequency.setValueAtTime(freq, time + 0.024);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(6.0, time);
      lfoGain.gain.setValueAtTime(freq * 0.005, time);
      lfo.connect(lfoGain); lfoGain.connect(osc.frequency);

      nasal.type = 'bandpass';
      nasal.frequency.setValueAtTime(Math.min(2400, freq * 2.2), time);
      nasal.Q.value = 1.9;

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.025);
      gain.gain.setValueAtTime(vol * 0.88, time + dur * 0.8);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(nasal); nasal.connect(gain);
      this._connectOut(gain, pan);
      osc.start(time); lfo.start(time);
      osc.stop(time + dur + 0.03); lfo.stop(time + dur + 0.03);
    }

    _playWarpipeDrone(fRoot, fFifth, time, dur, vol) {
      // Authentic Medieval Bagpipe / Hurdy-Gurdy Open-Fifth Drone!
      [fRoot, fFifth].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const filt = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.setPeriodicWave(this.waves.warpipe);
        osc.frequency.setValueAtTime(f, time);
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(520, time);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(vol * (idx === 0 ? 1.0 : 0.65), time + 0.25);
        gain.gain.setValueAtTime(vol * (idx === 0 ? 0.9 : 0.58), time + dur * 0.8);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
        osc.connect(filt); filt.connect(gain);
        this._connectOut(gain, idx === 0 ? -0.22 : 0.22);
        osc.start(time); osc.stop(time + dur + 0.05);
      });
    }

    _playChantingLatinChoir(freq, time, dur, vol, vowelIdx = 0, pan = 0) {
      // 3-Formant Stereo SATB Latin Choir ("AH", "OH", "EH", "OO" cycling per chord!)
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const o3 = this.ctx.createOscillator();
      o1.setPeriodicWave(this.waves.choir);
      o2.setPeriodicWave(this.waves.choir);
      o3.setPeriodicWave(this.waves.choir);
      o1.frequency.setValueAtTime(freq * 0.995, time);
      o2.frequency.setValueAtTime(freq * 1.005, time);
      o3.frequency.setValueAtTime(freq * 0.5005, time); // Baritone/Bass choir warmth!

      const formants = LATIN_VOWELS[vowelIdx % LATIN_VOWELS.length];
      const f1 = this.ctx.createBiquadFilter();
      const f2 = this.ctx.createBiquadFilter();
      const f3 = this.ctx.createBiquadFilter();
      f1.type = 'bandpass'; f1.frequency.setValueAtTime(formants[0], time); f1.Q.value = 4.4;
      f2.type = 'bandpass'; f2.frequency.setValueAtTime(formants[1], time); f2.Q.value = 5.4;
      f3.type = 'bandpass'; f3.frequency.setValueAtTime(formants[2], time); f3.Q.value = 6.5;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + Math.min(0.42, dur * 0.34));
      gain.gain.setValueAtTime(vol * 0.86, time + dur * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      [o1, o2, o3].forEach((o) => {
        o.connect(f1); o.connect(f2); o.connect(f3);
      });
      f1.connect(gain); f2.connect(gain); f3.connect(gain);
      this._connectOut(gain, pan);

      o1.start(time); o2.start(time); o3.start(time);
      o1.stop(time + dur + 0.06); o2.stop(time + dur + 0.06); o3.stop(time + dur + 0.06);
    }

    _playCathedralOrgan(freq, time, dur, vol) {
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      o1.setPeriodicWave(this.waves.organ);
      o1.frequency.setValueAtTime(freq, time);
      o2.setPeriodicWave(this.waves.organ);
      o2.frequency.setValueAtTime(freq * 2, time);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(1750, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.07);
      gain.gain.setValueAtTime(vol * 0.88, time + dur * 0.82);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      o1.connect(filt); o2.connect(filt); filt.connect(gain);
      this._connectOut(gain, 0);
      o1.start(time); o2.start(time);
      o1.stop(time + dur + 0.05); o2.stop(time + dur + 0.05);
    }

    _playMedievalLute(freq, time, dur, vol, pan = -0.40) {
      const osc = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.setPeriodicWave(this.waves.lute);
      osc.frequency.setValueAtTime(freq, time);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(Math.min(3600, freq * 4.5), time);
      filt.frequency.exponentialRampToValueAtTime(Math.max(360, freq * 1.25), time + dur);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.007);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(filt); filt.connect(gain);
      this._connectOut(gain, pan);
      osc.start(time); osc.stop(time + dur + 0.03);
    }

    _playCelesta(freq, time, dur, vol, pan = -0.42) {
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      o1.type = 'sine'; o1.frequency.setValueAtTime(freq * 2, time);
      o2.type = 'sine'; o2.frequency.setValueAtTime(freq * 4, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      o1.connect(gain); o2.connect(gain);
      this._connectOut(gain, pan);
      o1.start(time); o2.start(time);
      o1.stop(time + dur + 0.03); o2.stop(time + dur + 0.03);
    }

    _playHarpsichord(freq, time, dur, vol, pan = 0.40) {
      const osc = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.setPeriodicWave(this.waves.lute);
      osc.frequency.setValueAtTime(freq, time);
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(Math.min(3400, freq * 3.0), time);
      filt.Q.value = 1.2;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(filt); filt.connect(gain);
      this._connectOut(gain, pan);
      osc.start(time); osc.stop(time + dur + 0.03);
    }

    _playCathedralBell(freq, time, dur, vol, pan = 0.22) {
      const ratios = [1, 2.0, 2.756, 4.07];
      const amps = [1.0, 0.44, 0.26, 0.14];
      ratios.forEach((r, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * r, time);
        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(vol * amps[idx], time + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, time + dur / (1 + idx * 0.45));
        osc.connect(g);
        this._connectOut(g, pan);
        osc.start(time); osc.stop(time + dur + 0.05);
      });
    }

    _playCinematicBraam(freq, time, dur, vol) {
      // Massive Cinema War-Horn BRAAAM (sub tuba + trombones)
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const o3 = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      o1.setPeriodicWave(this.waves.brass); o1.frequency.setValueAtTime(freq * 0.5, time);
      o2.setPeriodicWave(this.waves.brass); o2.frequency.setValueAtTime(freq * 0.5035, time);
      o3.type = 'sine';                     o3.frequency.setValueAtTime(freq * 0.25, time);
      filt.type = 'lowpass';
      filt.Q.value = 2.6;
      filt.frequency.setValueAtTime(135, time);
      filt.frequency.exponentialRampToValueAtTime(920, time + 0.16);
      filt.frequency.exponentialRampToValueAtTime(210, time + dur);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.075);
      gain.gain.setValueAtTime(vol * 0.78, time + dur * 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      o1.connect(filt); o2.connect(filt); o3.connect(filt); filt.connect(gain);
      this._connectOut(gain, 0.12);
      o1.start(time); o2.start(time); o3.start(time);
      o1.stop(time + dur + 0.05); o2.stop(time + dur + 0.05); o3.stop(time + dur + 0.05);
    }

    _playWarTaiko(time, vol) {
      // Deep Battlefield War Drum (Taiko / Medieval Davul) + leather impact
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(116, time);
      osc.frequency.exponentialRampToValueAtTime(40, time + 0.24);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.36);
      osc.connect(gain);
      this._connectOut(gain, 0);
      osc.start(time); osc.stop(time + 0.38);

      if (this.noiseBuffer) {
        const n = this.ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const f = this.ctx.createBiquadFilter();
        f.type = 'bandpass'; f.frequency.setValueAtTime(380, time); f.Q.value = 1.1;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(vol * 0.42, time);
        ng.gain.exponentialRampToValueAtTime(0.0001, time + 0.085);
        n.connect(f); f.connect(ng);
        this._connectOut(ng, 0);
        n.start(time); n.stop(time + 0.095);
      }
    }

    _playTimpani(freq, time, dur, vol, pan = -0.15) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const pitch = Math.max(52, Math.min(128, freq));
      osc.frequency.setValueAtTime(pitch * 1.16, time);
      osc.frequency.exponentialRampToValueAtTime(pitch, time + 0.065);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(0.48, dur));
      osc.connect(gain);
      this._connectOut(gain, pan);
      osc.start(time); osc.stop(time + 0.50);
    }

    _playCavalrySnare(time, vol, pan = 0.14) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(1850, time);
      filt.Q.value = 1.15;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.115);
      src.connect(filt); filt.connect(gain);
      this._connectOut(gain, pan);
      src.start(time); src.stop(time + 0.125);
    }

    _playForgeAnvil(time, vol, pan = 0.26) {
      const freqs = [1080, 1720, 2640];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, time);
        g.gain.setValueAtTime(vol * (0.5 / (idx + 1)), time);
        g.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);
        osc.connect(g);
        this._connectOut(g, pan);
        osc.start(time); osc.stop(time + 0.26);
      });
    }

    _playSwordClash(time, vol, pan = -0.35) {
      // Metallic Medieval Broadsword Ring + High-Steel Scrape Transient!
      const freqs = [2420, 3890, 5410];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, time);
        osc.frequency.exponentialRampToValueAtTime(f * 0.985, time + 0.28);
        g.gain.setValueAtTime(vol * (0.38 / (idx + 1)), time);
        g.gain.exponentialRampToValueAtTime(0.0001, time + 0.30);
        osc.connect(g);
        this._connectOut(g, pan);
        osc.start(time); osc.stop(time + 0.32);
      });
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass'; hp.frequency.setValueAtTime(5200, time);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(vol * 0.36, time);
        ng.gain.exponentialRampToValueAtTime(0.0001, time + 0.065);
        src.connect(hp); hp.connect(ng);
        this._connectOut(ng, pan);
        src.start(time); src.stop(time + 0.075);
      }
    }

    _playCrashCymbal(time, vol) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(4600, time);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.15);
      src.connect(hp); hp.connect(gain);
      this._connectOut(gain, 0);
      src.start(time); src.stop(time + 1.2);
    }
  }

  NS.bgm = new DarkMedievalBgmEngine();
})(window.AetherSpire);
