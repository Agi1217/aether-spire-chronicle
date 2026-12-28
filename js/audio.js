/* =========================================================
   Aether Spire - Procedural Web Audio Synthesizer
   ========================================================= */
window.AetherSpire = window.AetherSpire || {};

(function (NS) {
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.muted = false;
      this.volume = 0.85;
      try {
        const saved = localStorage.getItem('aether_spire_sfx_vol_v1');
        if (saved !== null) {
          const parsed = parseFloat(saved);
          if (!Number.isNaN(parsed)) this.volume = Math.max(0, Math.min(1, parsed));
        }
      } catch (_) {}
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && !this.masterGain) {
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(
          this.muted ? 0.0001 : Math.max(0.0001, this.volume),
          this.ctx.currentTime
        );
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    _getOutputNode() {
      this.init();
      return this.masterGain || (this.ctx ? this.ctx.destination : null);
    }

    getVolume() {
      return this.volume;
    }

    setVolume(vol) {
      const v = Math.max(0, Math.min(1, Number(vol)));
      if (Number.isNaN(v)) return this.volume;
      this.volume = v;
      try { localStorage.setItem('aether_spire_sfx_vol_v1', String(v)); } catch (_) {}
      if (v > 0 && this.muted) {
        this.muted = false;
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(
          this.muted ? 0.0001 : Math.max(0.0001, this.volume),
          now,
          0.02
        );
      }
      return this.volume;
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(
          this.muted ? 0.0001 : Math.max(0.0001, this.volume),
          now,
          0.02
        );
      }
      return this.muted;
    }

    _playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.12, gain = 0.15, delay = 0 }) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(g);
      g.connect(this._getOutputNode());
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    pickup() {
      // Crisp faceted gemstone clink + subtle stone-socket lift
      this._playTone({ freq: 880, endFreq: 1320, type: 'sine', duration: 0.07, gain: 0.11 });
      this._playTone({ freq: 440, endFreq: 660, type: 'triangle', duration: 0.055, gain: 0.09, delay: 0.01 });
    }

    swap(chainCount = 0) {
      // 1. 符石換位「玉石輕叩聲」+ 連貫滑動微升調（神魔之塔手感！）
      if (this.muted) return;
      this.init();
      const lift = 1 + Math.min(18, Math.max(0, chainCount)) * 0.018;
      this._playTone({ freq: 1500 * lift, endFreq: 1340 * lift, type: 'sine', duration: 0.036, gain: 0.115 });
      this._playTone({ freq: 2380 * lift, endFreq: 2120 * lift, type: 'triangle', duration: 0.025, gain: 0.078, delay: 0.002 });
      this._playTone({ freq: 540 * lift, endFreq: 400 * lift, type: 'sine', duration: 0.03, gain: 0.068 });
      this._playNoiseBurst({ duration: 0.016, gain: 0.055, freq: 3800 * Math.min(1.3, lift), filterType: 'bandpass', delay: 0 });
    }

    orbLand(count = 1) {
      // Soft tactile gemstone drop clack on gravity landing
      if (this.muted) return;
      this.init();
      const g = Math.min(0.085, 0.038 + count * 0.006);
      this._playTone({ freq: 420, endFreq: 220, type: 'triangle', duration: 0.042, gain: g });
      this._playNoiseBurst({ duration: 0.022, gain: g * 0.65, freq: 2100, filterType: 'bandpass' });
    }

    tick(stepIdx = 0) {
      // 3. 轉珠倒數最後 2 秒「緊迫心跳 / 鐘擺滴答」: Alternating pendulum tick-tock + Lub-Dub heartbeat!
      if (this.muted) return;
      this.init();
      const isTock = (stepIdx % 2) === 1;
      const urgency = stepIdx > 0 && stepIdx <= 2 ? 1.25 : 1.0;
      // Crisp antique clockwork pendulum tick / tock
      this._playTone({
        freq: isTock ? 1160 : 1480,
        endFreq: isTock ? 780 : 1020,
        type: 'triangle',
        duration: 0.036,
        gain: 0.085 * urgency
      });
      this._playNoiseBurst({
        duration: 0.018,
        gain: 0.06 * urgency,
        freq: isTock ? 2600 : 3400,
        filterType: 'bandpass',
        delay: 0
      });
      // Visceral double-thump Lub-Dub heartbeat!
      this._playTone({ freq: 72, endFreq: 36, type: 'sine', duration: 0.11, gain: 0.19 * urgency, delay: 0 });
      this._playTone({ freq: 58, endFreq: 32, type: 'sine', duration: 0.12, gain: 0.15 * urgency, delay: 0.125 });
    }

    combo(comboIndex, isAoE = false, isSkyfall = false) {
      // 2. 消除爆破「水晶碎裂＋和聲升調」: Tower-of-Saviors bright crystalline ladder + skyfall chime + high-combo bass punch!
      if (this.muted) return;
      this.init();
      // Extended lush ascending major-pentatonic + octave ladder (up to 16 steps!)
      const scale = [
        293.66, 329.63, 369.99, 440.0, 493.88,
        587.33, 659.25, 739.99, 880.0, 987.77,
        1174.66, 1318.51, 1479.98, 1760.0, 1975.53, 2349.32
      ];
      const idx = Math.min(Math.max(0, comboIndex - 1), scale.length - 1);
      const base = scale[idx] * (isSkyfall ? 1.06 : 1.0);
      const energy = 1 + Math.min(10, comboIndex) * 0.04;

      // Layer A: Crisp percussive snap + crystalline glass shatter shards
      this._playTone({ freq: 185 + Math.min(12, comboIndex) * 18, endFreq: 68, type: 'triangle', duration: 0.065, gain: 0.14 * Math.min(1.35, energy) });
      this._playNoiseBurst({ duration: 0.075, gain: 0.105, freq: 4400 + comboIndex * 220, filterType: 'highpass', delay: 0 });
      const shards = [2480, 3420, 4680];
      shards.forEach((sf, i) => {
        const pitchBoost = 1 + Math.min(12, comboIndex) * 0.048;
        this._playTone({
          freq: sf * pitchBoost,
          endFreq: sf * pitchBoost * 0.94,
          type: 'sine',
          duration: 0.08,
          gain: 0.056 - i * 0.01,
          delay: i * 0.012
        });
      });

      // Layer B: Ascending harmonic crystal-bell chord (root + 5th + octave + celestial shimmer!)
      this._playTone({ freq: base, endFreq: base * 1.012, type: 'triangle', duration: 0.26, gain: 0.17 });
      this._playTone({ freq: base * 1.5, type: 'sine', duration: 0.27, gain: 0.115, delay: 0.016 });
      if (isAoE || comboIndex >= 4) {
        this._playTone({ freq: base * 2, type: 'sine', duration: 0.34, gain: 0.125, delay: 0.028 });
      }
      if (comboIndex >= 7) {
        // High-combo bass boom + radiant celestial sparkle!
        this._playTone({ freq: 112, endFreq: 42, type: 'sine', duration: 0.19, gain: 0.18 });
        this._playTone({ freq: base * 2.5, type: 'sine', duration: 0.4, gain: 0.1, delay: 0.046 });
      }
      if (isSkyfall) {
        // Extra crisp shimmering twinkle for 天降 (skyfall cascade)!
        this._playTone({ freq: base * 2.0, endFreq: base * 3.0, type: 'sine', duration: 0.22, gain: 0.095, delay: 0.02 });
      }
    }

    heroAttackCharge(stepIdx = 0, totalCombo = 1) {
      // 神魔之塔標誌性「集氣跳起叮聲」：隨攻擊順位與連擊數遞升音高！
      if (this.muted) return;
      this.init();
      const pitch = 1 + Math.min(8, stepIdx) * 0.08 + Math.min(10, totalCombo) * 0.025;
      this._playTone({ freq: 520 * pitch, endFreq: 980 * pitch, type: 'triangle', duration: 0.09, gain: 0.095 });
      this._playTone({ freq: 1040 * pitch, endFreq: 1420 * pitch, type: 'sine', duration: 0.075, gain: 0.06, delay: 0.015 });
    }

    heavyImpactPunch(isWeak = false, comboNum = 1, isKill = false) {
      // 物理重擊底音（拳拳到肉的子彈/刀劍命中低頻震擊＋弱點高音破防）
      if (this.muted) return;
      this.init();
      const intensity = isKill ? 1.45 : isWeak ? 1.25 : 1.0 + Math.min(10, comboNum) * 0.025;
      const pitchShift = 1 + Math.min(10, comboNum) * 0.02;
      // Sub-bass body thump (sells physical weight!)
      this._playTone({ freq: isKill ? 132 : 118, endFreq: 30, type: 'sine', duration: isKill ? 0.28 : 0.16, gain: Math.min(0.32, 0.21 * intensity) });
      // Mid-range crisp slap transient
      this._playNoiseBurst({ duration: isKill ? 0.12 : 0.06, gain: Math.min(0.24, 0.16 * intensity), freq: isWeak ? 2600 : 1450, filterType: 'bandpass' });
      // Weak-point critical metallic ring!
      if (isWeak) {
        this._playTone({ freq: 1320 * pitchShift, endFreq: 1760 * pitchShift, type: 'triangle', duration: 0.13, gain: 0.115, delay: 0.015 });
        this._playTone({ freq: 2640 * pitchShift, endFreq: 2280 * pitchShift, type: 'sine', duration: 0.11, gain: 0.075, delay: 0.025 });
      }
      if (isKill) {
        this._playTone({ freq: 620, endFreq: 185, type: 'sawtooth', duration: 0.22, gain: 0.12, delay: 0.01 });
      }
    }

    relicDraft() {
      // Mystical Ancient Relic shimmer chord when selecting a Tower Relic!
      const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
      notes.forEach((f, i) => {
        this._playTone({ freq: f, type: i % 2 === 0 ? 'triangle' : 'sine', duration: 0.48, gain: 0.11, delay: i * 0.055 });
      });
    }

    _playNoiseBurst({ duration = 0.2, gain = 0.14, freq = 1200, filterType = 'bandpass', delay = 0 }) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, now);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gain, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(g);
      g.connect(this._getOutputNode());
      src.start(now);
    }

    skillCutInDrama(element = 'light', isBlackGold = false) {
      if (this.muted) return;
      this.init();
      // 1. Immediate dramatic cinema sub-bass drop + high-velocity air-slash whoosh
      this._playTone({ freq: 155, endFreq: 34, type: 'sine', duration: 0.58, gain: 0.28, delay: 0 });
      this._playTone({ freq: 92, endFreq: 42, type: 'triangle', duration: 0.48, gain: 0.2, delay: 0.02 });
      this._playNoiseBurst({ duration: 0.34, gain: 0.18, freq: 2400, filterType: 'bandpass', delay: 0 });
      this._playNoiseBurst({ duration: 0.24, gain: 0.16, freq: 4200, filterType: 'highpass', delay: 0.14 });

      // 2. Elemental crystalline surge chord on portrait slam
      const chords = {
        light: [523.25, 659.25, 783.99, 1046.5, 1567.98],
        fire:  [392.00, 493.88, 587.33, 783.99, 1174.66],
        water: [440.00, 523.25, 659.25, 880.00, 1318.51],
        wood:  [349.23, 440.00, 523.25, 698.46, 1046.50],
        dark:  [311.13, 392.00, 466.16, 622.25, 932.33]
      };
      const notes = chords[element] || chords.light;
      notes.forEach((f, i) => {
        this._playTone({ freq: f, type: 'triangle', duration: 0.62, gain: 0.12, delay: 0.07 + i * 0.042 });
      });

      // 3. Extra transcendent divine chime shimmer for Black-Gold legends!
      if (isBlackGold) {
        [1046.5, 1318.51, 1567.98, 2093.0, 2637.02].forEach((f, i) => {
          this._playTone({ freq: f, type: 'sine', duration: 0.72, gain: 0.1, delay: 0.16 + i * 0.045 });
        });
      }
    }

    _playAncientCircleBloom() {
      // 4. 技能發動「古神法陣展開轟鳴」: Deep altar sub-rumble + mystic sweeping vortex + sacred rune ring
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      // Sub-seismic ancient seal rumble
      this._playTone({ freq: 102, endFreq: 32, type: 'sine', duration: 0.72, gain: 0.26, delay: 0 });
      this._playTone({ freq: 146.83, endFreq: 73.42, type: 'triangle', duration: 0.65, gain: 0.16, delay: 0.02 });
      // Sweeping mystical magic-circle air expansion (bandpass filter sweep!)
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * 0.56));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.Q.value = 3.2;
      filt.frequency.setValueAtTime(240, now);
      filt.frequency.exponentialRampToValueAtTime(2600, now + 0.44);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);
      src.connect(filt); filt.connect(g); g.connect(this._getOutputNode());
      src.start(now);
      // Resonant ancient rune chime triad
      [293.66, 440.0, 587.33, 880.0].forEach((f, i) => {
        this._playTone({ freq: f, type: 'sine', duration: 0.58, gain: 0.09, delay: 0.04 + i * 0.038 });
      });
    }

    skillCast(skillType = '') {
      if (NS.bgm) NS.bgm.duck(1.3);
      // Always unleash the Ancient God Magic Circle Expansion Boom!
      this._playAncientCircleBloom();
      if (skillType === 'arthur_light_forge') {
        // Metallic Excalibur draw + radiant cathedral chord + golden shimmer
        this._playNoiseBurst({ duration: 0.24, gain: 0.14, freq: 3200, filterType: 'highpass', delay: 0 });
        this._playTone({ freq: 1320, endFreq: 2640, type: 'sawtooth', duration: 0.18, gain: 0.1 });
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          this._playTone({ freq: f, type: 'triangle', duration: 0.65, gain: 0.13, delay: 0.12 + i * 0.05 });
        });
        return;
      }
      if (skillType === 'elise_nature_grace') {
        // Shimmering fairy harp glissando + crystal wind chimes
        [523.25, 587.33, 659.25, 783.99, 987.77, 1174.66, 1318.5, 1567.98].forEach((f, i) => {
          this._playTone({ freq: f, type: 'sine', duration: 0.42, gain: 0.11, delay: i * 0.042 });
          this._playTone({ freq: f * 2, type: 'triangle', duration: 0.25, gain: 0.045, delay: i * 0.042 + 0.02 });
        });
        return;
      }
      if (skillType === 'asura_inferno_burst') {
        // Swirling soul-fire charge -> explosive volcanic detonation & crackling flames
        this._playTone({ freq: 220, endFreq: 720, type: 'sawtooth', duration: 0.3, gain: 0.12 });
        this._playNoiseBurst({ duration: 0.52, gain: 0.22, freq: 420, filterType: 'lowpass', delay: 0.26 });
        this._playTone({ freq: 135, endFreq: 34, type: 'sawtooth', duration: 0.55, gain: 0.24, delay: 0.26 });
        this._playNoiseBurst({ duration: 0.35, gain: 0.12, freq: 2400, filterType: 'bandpass', delay: 0.34 });
        return;
      }
      if (skillType === 'thor_order_board') {
        // High-voltage electric lightning arcs + deep rolling thunderclap
        [1975, 1480, 2349, 1175, 2637].forEach((f, i) => {
          this._playTone({ freq: f, endFreq: f * 0.4, type: 'square', duration: 0.08, gain: 0.09, delay: i * 0.06 });
        });
        this._playNoiseBurst({ duration: 0.55, gain: 0.2, freq: 260, filterType: 'lowpass', delay: 0.16 });
        this._playTone({ freq: 105, endFreq: 38, type: 'sawtooth', duration: 0.5, gain: 0.2, delay: 0.16 });
        return;
      }
      if (skillType === 'fafnir_dragon_roar') {
        // Deep primal dragon roar sweep + amethyst crystal cascade
        this._playNoiseBurst({ duration: 0.58, gain: 0.18, freq: 340, filterType: 'bandpass', delay: 0.04 });
        this._playTone({ freq: 180, endFreq: 48, type: 'sawtooth', duration: 0.62, gain: 0.22 });
        this._playTone({ freq: 92, endFreq: 42, type: 'triangle', duration: 0.62, gain: 0.18, delay: 0.05 });
        [1046.5, 1396.9, 1567.98, 2093].forEach((f, i) => {
          this._playTone({ freq: f, type: 'sine', duration: 0.32, gain: 0.09, delay: 0.22 + i * 0.055 });
        });
        return;
      }
      if (skillType === 'chronos_time_stop') {
        // Accelerating clockwork escapement ticks -> resonant time-freeze cathedral bell
        for (let i = 0; i < 7; i++) {
          this._playTone({ freq: 1100 + i * 130, type: 'square', duration: 0.032, gain: 0.08, delay: i * 0.058 });
        }
        this._playTone({ freq: 392, endFreq: 196, type: 'sine', duration: 0.78, gain: 0.2, delay: 0.44 });
        this._playTone({ freq: 784, type: 'triangle', duration: 0.78, gain: 0.12, delay: 0.45 });
        this._playTone({ freq: 784 * 2.756, type: 'sine', duration: 0.6, gain: 0.06, delay: 0.45 });
        return;
      }
      const notes = [392, 523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        this._playTone({ freq: f, type: 'triangle', duration: 0.22, gain: 0.13, delay: i * 0.045 });
      });
    }

    attackHit(isWeak = false) {
      this._playTone({ freq: isWeak ? 220 : 160, endFreq: 55, type: 'sawtooth', duration: 0.16, gain: isWeak ? 0.18 : 0.12 });
      if (isWeak) {
        this._playTone({ freq: 880, endFreq: 1320, type: 'triangle', duration: 0.12, gain: 0.11, delay: 0.03 });
      }
    }

    // Style-Specific Normal Attack SFX (刀劍斬擊 / 魔法爆裂重擊聲 + 連擊動態升調與重擊底音!)
    attackStyleHit(style = 'sword_swing', isWeak = false, comboNum = 1, hitOrder = 0) {
      if (this.muted) return;
      this.init();
      const boost = (isWeak ? 1.25 : 1.0) * (1 + Math.min(8, comboNum) * 0.02);
      const pitchShift = 1 + Math.min(6, hitOrder) * 0.045 + Math.min(10, comboNum) * 0.015;
      // Add punchy low-end hit weight across ALL styles!
      this._playTone({
        freq: (isWeak ? 148 : 122) * Math.min(1.2, pitchShift),
        endFreq: 34,
        type: 'sine',
        duration: isWeak ? 0.17 : 0.125,
        gain: Math.min(0.28, 0.165 * boost)
      });
      if (style === 'sword_swing' || style === 'slash') {
        // 6A. 刀劍斬擊重擊: Steel air-cleave whoosh + ringing broadsword edge + heavy impact slam!
        this._playNoiseBurst({ duration: 0.14, gain: 0.17 * boost, freq: 3400, filterType: 'highpass' });
        this._playTone({ freq: 2180, endFreq: 680, type: 'sawtooth', duration: 0.11, gain: 0.11 * boost });
        this._playTone({ freq: 3420, endFreq: 2890, type: 'sine', duration: 0.14, gain: 0.065 * boost, delay: 0.015 });
        this._playTone({ freq: 165, endFreq: 44, type: 'triangle', duration: 0.15, gain: 0.19 * boost, delay: 0.02 });
        this._playNoiseBurst({ duration: 0.12, gain: 0.15 * boost, freq: 4200, filterType: 'highpass', delay: 0.085 });
        this._playTone({ freq: 1860, endFreq: 520, type: 'sawtooth', duration: 0.1, gain: 0.1 * boost, delay: 0.085 });
      } else if (style === 'sword_qi') {
        // Anime greatsword unsheath SHING! + crescent blade-wind cleave + sub-slam
        this._playTone({ freq: 2560, endFreq: 3320, type: 'sine', duration: 0.16, gain: 0.12 * boost });
        this._playTone({ freq: 3940, endFreq: 4620, type: 'sine', duration: 0.13, gain: 0.06 * boost, delay: 0.01 });
        this._playNoiseBurst({ duration: 0.24, gain: 0.17 * boost, freq: 2800, filterType: 'bandpass', delay: 0.04 });
        this._playTone({ freq: 920, endFreq: 240, type: 'triangle', duration: 0.2, gain: 0.14 * boost, delay: 0.05 });
        this._playTone({ freq: 150, endFreq: 42, type: 'sine', duration: 0.18, gain: 0.18 * boost, delay: 0.055 });
      } else if (style === 'laser_cannon' || style === 'beam') {
        // Heavy arcane/plasma cannon blast + sub detonation
        this._playTone({ freq: 420, endFreq: 1860, type: 'sawtooth', duration: 0.12, gain: 0.1 * boost });
        this._playTone({ freq: 840, endFreq: 160, type: 'square', duration: 0.24, gain: 0.12 * boost, delay: 0.07 });
        this._playTone({ freq: 145, endFreq: 36, type: 'triangle', duration: 0.3, gain: 0.22 * boost, delay: 0.07 });
        this._playNoiseBurst({ duration: 0.26, gain: 0.17 * boost, freq: 1800, filterType: 'bandpass', delay: 0.07 });
      } else if (style === 'laser_gun') {
        [0, 0.065, 0.13, 0.195].forEach((d, idx) => {
          const f0 = 1980 + idx * 110;
          this._playTone({ freq: f0, endFreq: 480, type: 'sawtooth', duration: 0.075, gain: 0.1 * boost, delay: d });
          this._playTone({ freq: f0 * 0.65, endFreq: 240, type: 'square', duration: 0.06, gain: 0.065 * boost, delay: d });
        });
      } else if (style === 'magic_bubble') {
        [0, 0.055, 0.11, 0.165, 0.22].forEach((d, idx) => {
          const base = 520 + idx * 145;
          this._playTone({ freq: base, endFreq: base * 1.9, type: 'sine', duration: 0.08, gain: 0.11 * boost, delay: d });
        });
        this._playTone({ freq: 135, endFreq: 42, type: 'sine', duration: 0.22, gain: 0.16 * boost, delay: 0.12 });
        this._playNoiseBurst({ duration: 0.14, gain: 0.1 * boost, freq: 3600, filterType: 'highpass', delay: 0.14 });
      } else if (style === 'clock_gear' || style === 'magic') {
        // 6B. 魔法爆裂重擊: Arcane compression -> explosive elemental shockwave + sparkling crystal shrapnel!
        this._playTone({ freq: 155, endFreq: 32, type: 'sine', duration: 0.34, gain: 0.24 * boost, delay: 0.02 });
        this._playNoiseBurst({ duration: 0.28, gain: 0.2 * boost, freq: 620, filterType: 'lowpass', delay: 0.02 });
        this._playNoiseBurst({ duration: 0.18, gain: 0.13 * boost, freq: 4400, filterType: 'highpass', delay: 0.04 });
        [1046.5, 1318.51, 1567.98, 2093].forEach((f, i) => {
          this._playTone({ freq: f, type: 'sine', duration: 0.24, gain: 0.095 * boost, delay: 0.03 + i * 0.028 });
        });
      } else if (style === 'petal_arrow') {
        this._playTone({ freq: 620, endFreq: 980, type: 'triangle', duration: 0.09, gain: 0.11 * boost });
        [0.03, 0.085, 0.14].forEach((d) => {
          this._playNoiseBurst({ duration: 0.09, gain: 0.11 * boost, freq: 3400, filterType: 'bandpass', delay: d });
          this._playTone({ freq: 1480, endFreq: 760, type: 'sine', duration: 0.09, gain: 0.085 * boost, delay: d });
        });
      } else if (style === 'pierce') {
        this._playNoiseBurst({ duration: 0.13, gain: 0.17 * boost, freq: 4200, filterType: 'bandpass' });
        this._playTone({ freq: 2160, endFreq: 680, type: 'triangle', duration: 0.14, gain: 0.13 * boost });
        this._playTone({ freq: 175, endFreq: 48, type: 'sawtooth', duration: 0.16, gain: 0.18 * boost, delay: 0.02 });
      } else if (style === 'flame') {
        // 6B. 烈焰魔法爆裂重擊: Roaring fireball detonation + magma shockwave punch!
        this._playNoiseBurst({ duration: 0.32, gain: 0.22 * boost, freq: 480, filterType: 'lowpass' });
        this._playTone({ freq: 165, endFreq: 34, type: 'sawtooth', duration: 0.28, gain: 0.22 * boost });
        this._playTone({ freq: 96, endFreq: 28, type: 'sine', duration: 0.34, gain: 0.2 * boost, delay: 0.02 });
        this._playNoiseBurst({ duration: 0.2, gain: 0.13 * boost, freq: 2400, filterType: 'bandpass', delay: 0.05 });
      } else if (style === 'claw') {
        this._playNoiseBurst({ duration: 0.16, gain: 0.18 * boost, freq: 1950, filterType: 'bandpass' });
        this._playTone({ freq: 290, endFreq: 55, type: 'sawtooth', duration: 0.19, gain: 0.18 * boost });
        this._playTone({ freq: 460, endFreq: 130, type: 'sawtooth', duration: 0.11, gain: 0.11 * boost, delay: 0.055 });
      } else {
        this.attackHit(isWeak);
      }
      if (isWeak) {
        this._playTone({ freq: 1174.66, endFreq: 1760, type: 'triangle', duration: 0.14, gain: 0.11, delay: 0.04 });
      }
    }

    shieldBlock() {
      // 5. 護盾彈開「金屬盾牌格擋脆響」: Heavy steel shield clang + bright inharmonic iron partials + thud!
      if (this.muted) return;
      this.init();
      // Solid shield-arm low impact thud
      this._playTone({ freq: 168, endFreq: 62, type: 'triangle', duration: 0.1, gain: 0.18 });
      // Metallic steel spark strike transient
      this._playNoiseBurst({ duration: 0.065, gain: 0.16, freq: 3600, filterType: 'bandpass', delay: 0 });
      // Authentic inharmonic steel-plate clang ring!
      const metalPartials = [
        { f: 618,  d: 0.28, g: 0.13 },
        { f: 1094, d: 0.26, g: 0.11 },
        { f: 1845, d: 0.22, g: 0.085 },
        { f: 2910, d: 0.18, g: 0.065 },
        { f: 4220, d: 0.13, g: 0.045 }
      ];
      metalPartials.forEach((p, idx) => {
        this._playTone({
          freq: p.f,
          endFreq: p.f * 0.985,
          type: idx < 2 ? 'triangle' : 'sine',
          duration: p.d,
          gain: p.g,
          delay: 0.002
        });
      });
    }

    heal() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this._playTone({ freq: f, type: 'sine', duration: 0.25, gain: 0.11, delay: i * 0.05 });
      });
    }

    burnHurt() {
      this._playTone({ freq: 180, endFreq: 85, type: 'sawtooth', duration: 0.18, gain: 0.16 });
    }

    freezeHit() {
      this._playTone({ freq: 1320, endFreq: 880, type: 'sine', duration: 0.14, gain: 0.12 });
      this._playTone({ freq: 1760, endFreq: 1180, type: 'triangle', duration: 0.12, gain: 0.08, delay: 0.03 });
    }

    shockHit() {
      this._playTone({ freq: 1600, endFreq: 520, type: 'square', duration: 0.1, gain: 0.12 });
      this._playTone({ freq: 980, endFreq: 310, type: 'sawtooth', duration: 0.12, gain: 0.1, delay: 0.04 });
    }

    weatheredPop() {
      this._playTone({ freq: 240, endFreq: 50, type: 'sawtooth', duration: 0.28, gain: 0.22 });
      this._playTone({ freq: 620, endFreq: 110, type: 'square', duration: 0.16, gain: 0.12, delay: 0.03 });
    }

    mistReveal() {
      this._playTone({ freq: 580, endFreq: 860, type: 'sine', duration: 0.09, gain: 0.09 });
    }

    enemySkill() {
      this._playTone({ freq: 310, endFreq: 165, type: 'sawtooth', duration: 0.24, gain: 0.14 });
      this._playTone({ freq: 440, endFreq: 220, type: 'triangle', duration: 0.22, gain: 0.1, delay: 0.05 });
    }

    enemyHit() {
      this._playTone({ freq: 140, endFreq: 42, type: 'sawtooth', duration: 0.25, gain: 0.2 });
    }

    starClick() {
      this._playTone({ freq: 784, endFreq: 1174, type: 'sine', duration: 0.12, gain: 0.15 });
    }

    // Sparkling Multi-Layered Celestial Crystal Start Chime (點擊開始冒險專屬水晶音效!)
    crystalStart() {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;

      // Helper for pure glassy crystal bell harmonic partials (1x + 2.756x + 5.404x)
      const playCrystalBell = (freq, delay, dur, vol) => {
        const t = now + delay;
        const partials = [
          { ratio: 1.0, type: 'sine', amp: 1.0, d: dur },
          { ratio: 2.0, type: 'triangle', amp: 0.34, d: dur * 0.72 },
          { ratio: 2.756, type: 'sine', amp: 0.24, d: dur * 0.56 },
          { ratio: 5.404, type: 'sine', amp: 0.11, d: dur * 0.36 }
        ];
        partials.forEach((p) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = p.type;
          osc.frequency.setValueAtTime(freq * p.ratio, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(vol * p.amp, t + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t + p.d);
          osc.connect(g);
          g.connect(this._getOutputNode());
          osc.start(t);
          osc.stop(t + p.d + 0.03);
        });
      };

      // Layer 1: Initial Crystalline Impact Ping (D6 + A6 resonant glass strike)
      playCrystalBell(1174.66, 0.0, 1.35, 0.2);
      playCrystalBell(1760.0, 0.015, 1.15, 0.12);

      // Layer 2: Ascending Celestial D-Major-9 Crystal Chime Arpeggio Cascade
      const cascade = [587.33, 739.99, 880.0, 1108.73, 1174.66, 1318.51, 1479.98, 1760.0, 2349.32];
      cascade.forEach((f, i) => {
        playCrystalBell(f, 0.03 + i * 0.048, 0.92 - i * 0.03, 0.115 + (i === cascade.length - 1 ? 0.06 : 0));
      });

      // Layer 3: Shimmering Starlight Wind Chime Air + Warm Portal Resonance Anchor
      this._playNoiseBurst({ duration: 0.52, gain: 0.09, freq: 4200, filterType: 'highpass', delay: 0.04 });
      this._playTone({ freq: 293.66, endFreq: 293.66, type: 'sine', duration: 1.15, gain: 0.14, delay: 0.02 });
      this._playTone({ freq: 440.0, endFreq: 440.0, type: 'triangle', duration: 1.05, gain: 0.09, delay: 0.05 });
    }

    levelUp() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      notes.forEach((f, i) => {
        this._playTone({ freq: f, type: 'triangle', duration: 0.34, gain: 0.14, delay: i * 0.055 });
      });
    }

    cardDrop() {
      [880, 1174.66, 1567.98].forEach((f, i) => {
        this._playTone({ freq: f, type: 'sine', duration: 0.24, gain: 0.13, delay: i * 0.05 });
      });
    }

    fusionSuccess() {
      this._playNoiseBurst({ duration: 0.28, gain: 0.12, freq: 2400, filterType: 'highpass', delay: 0.05 });
      [392, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
        this._playTone({ freq: f, type: 'triangle', duration: 0.42, gain: 0.13, delay: i * 0.055 });
      });
    }

    bossWarning() {
      // 7. 魔王降臨「深淵低音號角（BRAAAM）」: Iconic Hans Zimmer / Dark Souls abyssal brass blast!
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      if (NS.bgm) NS.bgm.duck(1.65);

      const triggerBraam = (delaySec, baseFreq, durSec, peakVol) => {
        const t = this.ctx.currentTime + delaySec;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.Q.value = 3.4;
        filt.frequency.setValueAtTime(115, t);
        filt.frequency.exponentialRampToValueAtTime(1250, t + 0.18);
        filt.frequency.exponentialRampToValueAtTime(210, t + durSec);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(peakVol, t + 0.08);
        gain.gain.setValueAtTime(peakVol * 0.82, t + durSec * 0.56);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + durSec);

        const voices = [
          { f: baseFreq,        type: 'sawtooth' },
          { f: baseFreq * 1.006, type: 'sawtooth' },
          { f: baseFreq * 1.5,  type: 'sawtooth' }, // menacing power fifth
          { f: baseFreq * 0.5,  type: 'sine' }      // abyssal sub-octave rumble
        ];
        voices.forEach((v) => {
          const osc = this.ctx.createOscillator();
          osc.type = v.type;
          osc.frequency.setValueAtTime(v.f, t);
          osc.frequency.exponentialRampToValueAtTime(v.f * 0.96, t + durSec);
          osc.connect(filt);
          osc.start(t);
          osc.stop(t + durSec + 0.05);
        });
        filt.connect(gain);
        gain.connect(this._getOutputNode());
      };

      // First colossal abyssal BRAAAM (D2) + seismic impact + cathedral doom bell
      triggerBraam(0.0, 73.42, 1.05, 0.30);
      this._playNoiseBurst({ duration: 0.65, gain: 0.18, freq: 240, filterType: 'lowpass', delay: 0.0 });
      // Abyssal bronze doom bell toll
      [293.66, 587.33, 809.3].forEach((f, i) => {
        this._playTone({ freq: f, type: 'sine', duration: 1.35, gain: 0.10 / (i + 1), delay: 0.04 });
      });
      // Second lower menacing BRAAAM swell (C#2 tritone dread!)
      triggerBraam(0.76, 69.30, 1.12, 0.28);
    }

    puzzleBreak() {
      this._playNoiseBurst({ duration: 0.2, gain: 0.15, freq: 3400, filterType: 'highpass' });
      [659.25, 880, 1174.66, 1567.98, 2093].forEach((f, i) => {
        this._playTone({ freq: f, type: 'sine', duration: 0.32, gain: 0.14, delay: i * 0.04 });
      });
    }

    amelioration() {
      [587.33, 880, 1318.5].forEach((f, i) => {
        this._playTone({ freq: f, type: 'triangle', duration: 0.26, gain: 0.11, delay: i * 0.045 });
      });
    }

    gachaPull(tier = 'sr') {
      // Stone slab crack + ascending burst
      this._playNoiseBurst({ duration: 0.32, gain: 0.16, freq: 1400, filterType: 'bandpass' });
      const scale = tier === 'blackgold'
        ? [392, 493.88, 587.33, 783.99, 987.77, 1174.66, 1567.98, 1975.53]
        : tier === 'ssr'
          ? [440, 554.37, 659.25, 880, 1108.73, 1318.51]
          : [392, 493.88, 587.33, 783.99];
      scale.forEach((f, i) => {
        this._playTone({ freq: f, type: tier === 'blackgold' ? 'triangle' : 'sine', duration: 0.45, gain: 0.14, delay: 0.14 + i * 0.065 });
      });
    }

    gachaSwordDraw(tier = 'sr') {
      // 8. 抽卡拔劍「長劍出鞘金屬鳴響」: Stone seal crack + authentic swept metallic blade SHHHIIIING!
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // Layer 1: Ancient runic stone pedestal rumble & cracking rock
      this._playTone({ freq: 86, endFreq: 44, type: 'sawtooth', duration: 0.78, gain: 0.17, delay: 0 });
      this._playNoiseBurst({ duration: 0.42, gain: 0.15, freq: 380, filterType: 'lowpass', delay: 0.04 });

      // Layer 2: True steel-on-stone sword unsheathing metallic scrape (bandpass upward sweep!)
      const scrapeDur = 0.62;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * scrapeDur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 6.5;
      bp.frequency.setValueAtTime(1150, now + 0.16);
      bp.frequency.exponentialRampToValueAtTime(5400, now + 0.16 + scrapeDur);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.0001, now + 0.16);
      sg.gain.linearRampToValueAtTime(0.22, now + 0.32);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.16 + scrapeDur);
      src.connect(bp); bp.connect(sg); sg.connect(this._getOutputNode());
      src.start(now + 0.16);

      // Layer 3: Shimmering steel blade harmonics rising into radiant Excalibur ring!
      const steelRings = [
        { f0: 1180, f1: 2360, d: 0.72, g: 0.12, delay: 0.20 },
        { f0: 1890, f1: 3780, d: 0.68, g: 0.09, delay: 0.24 },
        { f0: 2940, f1: 4980, d: 0.64, g: 0.06, delay: 0.28 }
      ];
      steelRings.forEach((r) => {
        this._playTone({ freq: r.f0, endFreq: r.f1, type: 'sine', duration: r.d, gain: r.g, delay: r.delay });
      });

      // Layer 4: Extra mystic tension chord for SSR / Black-Gold!
      if (tier === 'blackgold' || tier === 'ssr') {
        [440, 659.25, 880, 1318.5, 1760].forEach((f, i) => {
          this._playTone({ freq: f, type: 'triangle', duration: 0.52, gain: 0.11, delay: 0.52 + i * 0.065 });
        });
      }
    }

    gachaSealFlash(tier = 'sr') {
      if (this.muted) return;
      this.init();
      // Massive blinding seal shatter + radiant crystal bloom
      this._playNoiseBurst({ duration: 0.55, gain: 0.22, freq: 2600, filterType: 'highpass', delay: 0 });
      this._playTone({ freq: 130.81, endFreq: 65.4, type: 'triangle', duration: 0.65, gain: 0.2, delay: 0 });
      const fanfare = tier === 'blackgold'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093, 2637.02]
        : tier === 'ssr'
          ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
          : [440, 554.37, 659.25, 880, 1108.73];
      fanfare.forEach((f, i) => {
        this._playTone({ freq: f, type: tier === 'blackgold' ? 'triangle' : 'sine', duration: 0.68, gain: 0.14, delay: 0.04 + i * 0.055 });
      });
    }

    gachaCardFlip(tier = 'r') {
      if (this.muted) return;
      this.init();
      // Crisp 3D card turn whoosh
      this._playNoiseBurst({ duration: 0.14, gain: 0.13, freq: 2200, filterType: 'bandpass', delay: 0 });
      if (tier === 'blackgold') {
        // Transcendent Black-Gold divine bell cascade!
        this._playTone({ freq: 146.83, endFreq: 73.42, type: 'triangle', duration: 0.55, gain: 0.18, delay: 0.06 });
        [587.33, 739.99, 880, 1174.66, 1479.98, 1760, 2349.32].forEach((f, i) => {
          this._playTone({ freq: f, type: 'triangle', duration: 0.62, gain: 0.14, delay: 0.07 + i * 0.05 });
        });
      } else if (tier === 'ssr') {
        [523.25, 659.25, 783.99, 1046.5, 1567.98].forEach((f, i) => {
          this._playTone({ freq: f, type: 'triangle', duration: 0.48, gain: 0.13, delay: 0.06 + i * 0.045 });
        });
      } else if (tier === 'sr') {
        [440, 554.37, 659.25, 880].forEach((f, i) => {
          this._playTone({ freq: f, type: 'sine', duration: 0.36, gain: 0.12, delay: 0.05 + i * 0.04 });
        });
      } else {
        this._playTone({ freq: 523.25, endFreq: 783.99, type: 'sine', duration: 0.24, gain: 0.11, delay: 0.05 });
      }
    }

    evolveBurst() {
      this._playNoiseBurst({ duration: 0.4, gain: 0.16, freq: 2800, filterType: 'highpass', delay: 0.08 });
      [261.63, 392, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
        this._playTone({ freq: f, type: 'triangle', duration: 0.55, gain: 0.14, delay: i * 0.06 });
      });
    }

    fusionCardStack(idx = 0) {
      if (this.muted) return;
      this.init();
      // Rising harmonic pitch as each sacrifice card flies onto the main hero card!
      const base = 360 * Math.pow(1.075, Math.min(idx, 10));
      this._playNoiseBurst({ duration: 0.11, gain: 0.12, freq: 1800 + idx * 140, filterType: 'bandpass', delay: 0 });
      this._playTone({ freq: base, endFreq: base * 1.48, type: 'triangle', duration: 0.18, gain: 0.14, delay: 0.01 });
      this._playTone({ freq: base * 2, type: 'sine', duration: 0.16, gain: 0.09, delay: 0.05 });
    }

    fusionCharge() {
      if (this.muted) return;
      this.init();
      // Converging sacred resonance swelling before the grand flash!
      this._playTone({ freq: 180, endFreq: 760, type: 'sawtooth', duration: 0.55, gain: 0.11, delay: 0 });
      this._playTone({ freq: 270, endFreq: 1140, type: 'triangle', duration: 0.55, gain: 0.13, delay: 0.04 });
      this._playNoiseBurst({ duration: 0.48, gain: 0.1, freq: 2200, filterType: 'bandpass', delay: 0.06 });
    }

    fusionFlashBurst(didLevelUp = false) {
      if (this.muted) return;
      this.init();
      // Blinding radiant flash burst + triumphant Tower of Saviors level-up fanfare!
      this._playTone({ freq: 140, endFreq: 48, type: 'triangle', duration: 0.45, gain: 0.24, delay: 0 });
      this._playNoiseBurst({ duration: 0.36, gain: 0.2, freq: 3200, filterType: 'highpass', delay: 0 });
      const notes = didLevelUp
        ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0]
        : [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((f, i) => {
        this._playTone({ freq: f, type: 'triangle', duration: 0.52, gain: 0.14, delay: 0.06 + i * 0.055 });
      });
    }

    formationTrigger(fmId) {
      if (fmId === 'cross') {
        [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) =>
          this._playTone({ freq: f, type: 'triangle', duration: 0.25, gain: 0.14, delay: i * 0.035 })
        );
      } else if (fmId === 'l_shape') {
        this._playTone({ freq: 440, endFreq: 660, type: 'sine', duration: 0.28, gain: 0.15 });
        this._playTone({ freq: 880, endFreq: 1320, type: 'triangle', duration: 0.24, gain: 0.11, delay: 0.05 });
      } else if (fmId === 'square2x2') {
        [587.33, 739.99, 880, 1174.66].forEach((f, i) =>
          this._playTone({ freq: f, type: 'sine', duration: 0.28, gain: 0.12, delay: i * 0.04 })
        );
      } else if (fmId === 't_shape') {
        [659.25, 987.77, 1318.51, 1975.53].forEach((f, i) =>
          this._playTone({ freq: f, type: 'sawtooth', duration: 0.16, gain: 0.09, delay: i * 0.03 })
        );
      } else if (fmId === 'row6') {
        this._playNoiseBurst({ duration: 0.18, gain: 0.15, freq: 2600, filterType: 'bandpass' });
        this._playTone({ freq: 880, endFreq: 1760, type: 'sawtooth', duration: 0.22, gain: 0.12, delay: 0.03 });
      } else {
        this._playTone({ freq: 740, endFreq: 1110, type: 'triangle', duration: 0.16, gain: 0.1 });
      }
    }

    shieldMitigate() {
      this._playTone({ freq: 520, endFreq: 380, type: 'triangle', duration: 0.22, gain: 0.15 });
      this._playTone({ freq: 1040, endFreq: 780, type: 'sine', duration: 0.18, gain: 0.11, delay: 0.04 });
    }

    dungeonAdvance(isNextBoss = false) {
      if (this.muted) return;
      this.init();
      // 4 rhythmic armored stone-corridor footsteps + rushing air whoosh!
      const stepTimes = [0.02, 0.25, 0.48, 0.71];
      stepTimes.forEach((d, i) => {
        // Low stone thud + subtle metallic armor clink
        this._playTone({ freq: 112 - i * 4, endFreq: 42, type: 'triangle', duration: 0.12, gain: 0.18, delay: d });
        this._playNoiseBurst({ duration: 0.08, gain: 0.11, freq: 520, filterType: 'lowpass', delay: d });
        this._playNoiseBurst({ duration: 0.05, gain: 0.05, freq: 2900, filterType: 'bandpass', delay: d + 0.02 });
      });
      // Corridor rushing wind draft
      this._playNoiseBurst({ duration: 0.78, gain: 0.08, freq: 920, filterType: 'bandpass', delay: 0.06 });
      if (isNextBoss) {
        // Ominous deep brass/stone resonance heralding the Boss Chamber ahead!
        this._playTone({ freq: 130.81, endFreq: 98.0, type: 'sawtooth', duration: 0.55, gain: 0.12, delay: 0.52 });
      }
    }

    dialogueBlip(isEnemy = false) {
      if (this.muted) return;
      this.init();
      if (isEnemy) {
        this._playTone({ freq: 195 + Math.random() * 25, endFreq: 165, type: 'triangle', duration: 0.045, gain: 0.045 });
      } else {
        this._playTone({ freq: 640 + Math.random() * 80, endFreq: 720, type: 'sine', duration: 0.038, gain: 0.032 });
      }
    }

    bossTransformCharge(themeKey = 'dracula') {
      if (this.muted) return;
      this.init();
      // First-bar shatter crack + ominous trembling ascending vortex!
      this._playNoiseBurst({ duration: 0.24, gain: 0.22, freq: 1900, filterType: 'bandpass', delay: 0 });
      this._playTone({ freq: 92, endFreq: 38, type: 'sawtooth', duration: 0.45, gain: 0.24, delay: 0.02 });
      const highPitch = themeKey === 'hyperion' ? 1480 : themeKey === 'leviathan' ? 1240 : themeKey === 'olympia' ? 1120 : 620;
      this._playTone({ freq: 140, endFreq: highPitch, type: 'sawtooth', duration: 1.15, gain: 0.14, delay: 0.25 });
      this._playTone({ freq: 210, endFreq: highPitch * 1.45, type: 'triangle', duration: 1.1, gain: 0.12, delay: 0.3 });
    }

    bossTransformBurst(themeKey = 'dracula') {
      if (this.muted) return;
      this.init();
      // Colossal awakening shockwave explosion + Boss roar + Phase 2 HP bar ignition!
      this._playTone({ freq: 130, endFreq: 28, type: 'sawtooth', duration: 0.9, gain: 0.3, delay: 0 });
      this._playTone({ freq: 72, endFreq: 24, type: 'triangle', duration: 0.95, gain: 0.28, delay: 0.04 });
      this._playNoiseBurst({ duration: 0.72, gain: 0.25, freq: 760, filterType: 'lowpass', delay: 0 });
      this._playNoiseBurst({ duration: 0.42, gain: 0.18, freq: 3200, filterType: 'highpass', delay: 0.06 });
      const chord = themeKey === 'olympia' || themeKey === 'oberon'
        ? [523.25, 659.25, 783.99, 1046.5]
        : themeKey === 'hyperion'
          ? [329.63, 493.88, 659.25, 987.77]
          : [146.83, 220, 277.18, 329.63];
      chord.forEach((f, idx) => {
        this._playTone({ freq: f, type: 'sawtooth', duration: 0.65, gain: 0.1, delay: 0.12 + idx * 0.05 });
      });
    }

    bossAttackImpact(style = 'claw') {
      if (this.muted) return;
      this.init();
      if (style === 'quake') {
        // Deep seismic earthquake rumble + cracking earth slabs
        this._playTone({ freq: 82, endFreq: 28, type: 'sawtooth', duration: 0.68, gain: 0.28, delay: 0 });
        this._playTone({ freq: 58, endFreq: 24, type: 'triangle', duration: 0.72, gain: 0.26, delay: 0.08 });
        this._playNoiseBurst({ duration: 0.62, gain: 0.24, freq: 240, filterType: 'lowpass', delay: 0.02 });
        this._playNoiseBurst({ duration: 0.28, gain: 0.16, freq: 980, filterType: 'bandpass', delay: 0.16 });
      } else if (style === 'beam') {
        // Roaring high-energy laser blast + plasma scorch
        this._playTone({ freq: 980, endFreq: 180, type: 'sawtooth', duration: 0.48, gain: 0.18, delay: 0 });
        this._playTone({ freq: 140, endFreq: 42, type: 'triangle', duration: 0.55, gain: 0.24, delay: 0.05 });
        this._playNoiseBurst({ duration: 0.45, gain: 0.22, freq: 1900, filterType: 'bandpass', delay: 0.02 });
      } else if (style === 'slash') {
        // Heavy demonic guillotine cleave + metallic ring
        this._playNoiseBurst({ duration: 0.26, gain: 0.22, freq: 3200, filterType: 'highpass', delay: 0 });
        this._playTone({ freq: 620, endFreq: 110, type: 'sawtooth', duration: 0.34, gain: 0.2, delay: 0.02 });
        this._playTone({ freq: 120, endFreq: 38, type: 'triangle', duration: 0.42, gain: 0.24, delay: 0.08 });
      } else if (style === 'nova') {
        // Cataclysmic void/inferno detonation
        this._playTone({ freq: 150, endFreq: 32, type: 'sawtooth', duration: 0.62, gain: 0.26, delay: 0 });
        this._playNoiseBurst({ duration: 0.54, gain: 0.24, freq: 520, filterType: 'lowpass', delay: 0.04 });
      } else {
        // 'claw': Savage triple-claw tear across hero row
        [0, 0.075, 0.15].forEach((d) => {
          this._playNoiseBurst({ duration: 0.14, gain: 0.2, freq: 2600, filterType: 'bandpass', delay: d });
          this._playTone({ freq: 360, endFreq: 95, type: 'sawtooth', duration: 0.16, gain: 0.16, delay: d });
        });
        this._playTone({ freq: 115, endFreq: 38, type: 'triangle', duration: 0.42, gain: 0.24, delay: 0.04 });
      }
    }

    enemyEnrage() {
      this._playTone({ freq: 145, endFreq: 72, type: 'sawtooth', duration: 0.36, gain: 0.16 });
      this._playTone({ freq: 215, endFreq: 118, type: 'square', duration: 0.28, gain: 0.11, delay: 0.06 });
    }

    enemyTelegraph(tier = 'mob') {
      if (this.muted) return;
      this.init();
      if (tier === 'charge') {
        // Menacing rising abyssal horn + sub-bass swell for charged lethal strikes
        this._playTone({ freq: 72, endFreq: 185, type: 'sawtooth', duration: 0.62, gain: 0.17 });
        this._playTone({ freq: 110, endFreq: 262, type: 'triangle', duration: 0.58, gain: 0.13, delay: 0.04 });
        this._playTone({ freq: 440, endFreq: 220, type: 'sine', duration: 0.18, gain: 0.09, delay: 0.44 });
      } else if (tier === 'boss') {
        // Deep ominous inhale swell before boss strikes
        this._playTone({ freq: 88, endFreq: 158, type: 'sawtooth', duration: 0.42, gain: 0.13 });
        this._playTone({ freq: 132, endFreq: 198, type: 'triangle', duration: 0.36, gain: 0.09, delay: 0.05 });
      } else {
        // Crisp short mob windup tick
        this._playTone({ freq: 190, endFreq: 295, type: 'triangle', duration: 0.18, gain: 0.08 });
      }
    }

    enemyCardShatter(isBoss = false) {
      // Crisp crystalline enemy card shatter sound (glass crack + sparkling shards + impact boom!)
      if (this.muted) return;
      this.init();
      // Deep punch on card break
      this._playTone({ freq: isBoss ? 140 : 185, endFreq: isBoss ? 28 : 46, type: 'sine', duration: isBoss ? 0.56 : 0.30, gain: isBoss ? 0.28 : 0.18 });
      // Sharp glass-card fracture burst
      this._playNoiseBurst({ duration: isBoss ? 0.34 : 0.22, gain: isBoss ? 0.24 : 0.17, freq: 3800, filterType: 'highpass', delay: 0.01 });
      this._playNoiseBurst({ duration: 0.16, gain: 0.14, freq: 1950, filterType: 'bandpass', delay: 0.04 });
      // Staggered glassy crystal shard tinkles flying outward!
      const shardFreqs = isBoss
        ? [2180, 2940, 3680, 4420, 5240, 3120, 4860]
        : [2420, 3260, 4180, 5020, 3580];
      shardFreqs.forEach((f, idx) => {
        this._playTone({
          freq: f,
          endFreq: f * 0.88,
          type: 'sine',
          duration: 0.14 + (idx % 3) * 0.04,
          gain: (isBoss ? 0.085 : 0.065) * (1 - idx * 0.08),
          delay: 0.025 + idx * 0.032
        });
      });
    }

    victory() {
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((f, i) => {
        this._playTone({ freq: f, type: 'triangle', duration: 0.55, gain: 0.14, delay: i * 0.09 });
      });
    }

    bossVictoryFanfare() {
      // Triumphant Epic Fantasy Boss Conquest Fanfare (War Horn + Brass + Cathedral Harp + Fireworks Chimes)
      this._playTone({ freq: 146.83, type: 'sawtooth', duration: 1.45, gain: 0.13, delay: 0.0 }); // D3 Horn Pedal
      this._playTone({ freq: 220.0, type: 'sawtooth', duration: 1.35, gain: 0.1, delay: 0.04 });   // A3 Fifth
      const brassLead = [
        { f: 293.66, d: 0.24, t: 0.05 },  // D4
        { f: 440.0,  d: 0.22, t: 0.22 },  // A4
        { f: 587.33, d: 0.28, t: 0.38 },  // D5
        { f: 659.25, d: 0.22, t: 0.58 },  // E5
        { f: 739.99, d: 0.42, t: 0.74 },  // F#5 (Major Triumph!)
        { f: 880.0,  d: 0.95, t: 1.02 },  // A5
        { f: 1174.66, d: 1.25, t: 1.18 }  // D6 Radiant Apex
      ];
      brassLead.forEach((n) => {
        this._playTone({ freq: n.f, type: 'triangle', duration: n.d, gain: 0.16, delay: n.t });
        this._playTone({ freq: n.f * 0.5, type: 'sawtooth', duration: n.d * 0.9, gain: 0.07, delay: n.t });
      });
      // Sparkling Starlight Chime Shower
      const chimes = [1174.66, 1479.98, 1760.0, 2349.32, 2959.96];
      chimes.forEach((f, i) => {
        this._playTone({ freq: f, type: 'sine', duration: 0.65, gain: 0.09, delay: 1.18 + i * 0.08 });
      });
    }

    defeat() {
      [330, 293.66, 261.63, 196].forEach((f, i) => {
        this._playTone({ freq: f, type: 'sawtooth', duration: 0.35, gain: 0.1, delay: i * 0.14 });
      });
    }
  }

  NS.sound = new SoundFX();
})(window.AetherSpire);
