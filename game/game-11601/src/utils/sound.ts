// Commercial-grade Audio & Adaptive BGM Engine
// Combines Kenney CC0 SFX + Web Audio Scratch MIDI + Adaptive Scene BGM + Character Voice Blips

import { CharacterId } from '../types/game';

type SfxName =
  | 'click'
  | 'select'
  | 'confirm'
  | 'victory'
  | 'error'
  | 'stamp'
  | 'clue'
  | 'switch'
  | 'open'
  | 'pop';

export type BgmTheme = 'none' | 'hub' | 'court' | 'lab' | 'boss';

const SFX_PATHS: Record<SfxName, string> = {
  click: './assets/sfx/click.wav',
  select: './assets/sfx/select.wav',
  confirm: './assets/sfx/confirm.wav',
  victory: './assets/sfx/victory.wav',
  error: './assets/sfx/error.wav',
  stamp: './assets/sfx/stamp.wav',
  clue: './assets/sfx/clue.wav',
  switch: './assets/sfx/switch.wav',
  open: './assets/sfx/open.wav',
  pop: './assets/sfx/pop.wav',
};

interface BgmPattern {
  tempoMs: number;
  leadWave: OscillatorType;
  bassWave: OscillatorType;
  lead: (number | null)[];
  bass: (number | null)[];
  gain: number;
}

const BGM_PATTERNS: Record<Exclude<BgmTheme, 'none'>, BgmPattern> = {
  // Bright Japanese Academy Sky (C Major airy marimba/piano loop)
  hub: {
    tempoMs: 260,
    leadWave: 'triangle',
    bassWave: 'sine',
    lead: [72, null, 76, 79, 84, null, 79, 76, 74, null, 77, 81, 79, null, 76, null],
    bass: [48, null, null, 55, 53, null, null, 55, 50, null, null, 57, 55, null, 52, null],
    gain: 0.055,
  },
  // Detective Courtroom Cross-Examination (A Minor crisp pulse)
  court: {
    tempoMs: 210,
    leadWave: 'triangle',
    bassWave: 'triangle',
    lead: [69, null, 72, 76, 75, null, 72, null, 69, 71, 72, null, 76, null, 74, null],
    bass: [45, null, 45, null, 48, null, 48, null, 41, null, 41, null, 43, null, 40, null],
    gain: 0.052,
  },
  // Scratch Programming Lab (Bright Lo-Fi arpeggio)
  lab: {
    tempoMs: 225,
    leadWave: 'sine',
    bassWave: 'triangle',
    lead: [64, 67, 71, 76, 71, 67, 69, 72, 65, 69, 72, 77, 74, 71, 67, null],
    bass: [48, null, null, null, 45, null, null, null, 41, null, null, null, 43, null, null, null],
    gain: 0.055,
  },
  // Final Boss Battle vs Hacker Zero (D Minor high-energy chase)
  boss: {
    tempoMs: 155,
    leadWave: 'sawtooth',
    bassWave: 'square',
    lead: [62, 65, 69, 74, 73, null, 69, 65, 62, 65, 70, 76, 74, 72, 69, null],
    bass: [38, 38, 45, 38, 41, 41, 48, 41, 46, 46, 53, 46, 45, 45, 40, 45],
    gain: 0.042,
  },
};

interface CharacterVoiceProfile {
  freq: number;
  wave: OscillatorType;
  dur: number;
  cadence: number;
  pitchBend: number;
  harmonicRatio?: number;
  filterHz?: number;
  gain: number;
  glitch?: boolean;
}

const VOICE_PROFILE: Partial<Record<CharacterId, CharacterVoiceProfile>> = {
  // 林嵐總指揮：沉穩低沉、自信果斷的雙諧波指揮官語調
  commander_lin: {
    freq: 275,
    wave: 'triangle',
    dur: 0.056,
    cadence: 3,
    pitchBend: -14,
    harmonicRatio: 1.5,
    filterHz: 1550,
    gain: 0.052,
  },
  // 陳老師／吳老師：厚實可靠男中音
  admin_chen: {
    freq: 245,
    wave: 'triangle',
    dur: 0.054,
    cadence: 3,
    pitchBend: -10,
    filterHz: 1350,
    gain: 0.05,
  },
  coach_wu: {
    freq: 230,
    wave: 'triangle',
    dur: 0.052,
    cadence: 2,
    pitchBend: 18,
    filterHz: 1450,
    gain: 0.052,
  },
  // 智核 Judge-Core：莊嚴清脆的法庭 AI 鐘鳴合成雙音
  judge_ai: {
    freq: 690,
    wave: 'sine',
    dur: 0.062,
    cadence: 4,
    pitchBend: 0,
    harmonicRatio: 1.498,
    gain: 0.044,
  },
  // 幽靈駭客 Zero：冷冽電子干擾鋸齒波＋位元跳頻
  hacker_zero: {
    freq: 175,
    wave: 'sawtooth',
    dur: 0.05,
    cadence: 2,
    pitchBend: -32,
    filterHz: 1150,
    gain: 0.036,
    glitch: true,
  },
  // 女學生角色群：清亮柔和、富活力的輕快語速
  liru: { freq: 585, wave: 'sine', dur: 0.042, cadence: 3, pitchBend: 16, gain: 0.046 },
  xiaohua: { freq: 625, wave: 'sine', dur: 0.04, cadence: 3, pitchBend: 22, gain: 0.045 },
  xiaomei: { freq: 560, wave: 'sine', dur: 0.044, cadence: 2, pitchBend: 12, gain: 0.045 },
  lingling: { freq: 655, wave: 'sine', dur: 0.038, cadence: 2, pitchBend: 28, gain: 0.044 },
  // 男學生／職場角色群：明快少年音與性格節奏差異
  student_boy: { freq: 415, wave: 'triangle', dur: 0.042, cadence: 2, pitchBend: 14, gain: 0.046 },
  dazhi: { freq: 385, wave: 'triangle', dur: 0.044, cadence: 2, pitchBend: 18, gain: 0.046 },
  aqiang: { freq: 350, wave: 'triangle', dur: 0.046, cadence: 2, pitchBend: -12, gain: 0.048 },
  xiaobo: { freq: 445, wave: 'triangle', dur: 0.038, cadence: 2, pitchBend: 24, gain: 0.046 },
  toby: { freq: 325, wave: 'triangle', dur: 0.048, cadence: 3, pitchBend: -8, filterHz: 1650, gain: 0.046 },
};

class SoundEngine {
  private muted = false;
  private bgmEnabled = true;
  private ctx: AudioContext | null = null;
  private audioCache: Partial<Record<SfxName, HTMLAudioElement>> = {};
  private currentTheme: BgmTheme = 'none';
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private unlocked = false;

  constructor() {
    try {
      const saved = localStorage.getItem('cb11501_muted');
      this.muted = saved === 'true';
      const savedBgm = localStorage.getItem('cb11601_bgm');
      this.bgmEnabled = savedBgm !== 'false';
    } catch {
      this.muted = false;
      this.bgmEnabled = true;
    }

    if (typeof window !== 'undefined') {
      const unlockHandler = () => {
        this.unlocked = true;
        this.ensureContext();
        if (this.currentTheme !== 'none' && !this.bgmTimer && !this.muted && this.bgmEnabled) {
          this.startBgmLoop();
        }
        window.removeEventListener('pointerdown', unlockHandler);
        window.removeEventListener('keydown', unlockHandler);
      };
      window.addEventListener('pointerdown', unlockHandler, { once: true });
      window.addEventListener('keydown', unlockHandler, { once: true });
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      localStorage.setItem('cb11501_muted', String(this.muted));
    } catch {
      // ignore
    }
    if (this.muted) {
      this.stopBgmLoop();
    } else if (this.bgmEnabled && this.currentTheme !== 'none') {
      this.startBgmLoop();
    }
    return this.muted;
  }

  public toggleBgm(): boolean {
    this.bgmEnabled = !this.bgmEnabled;
    try {
      localStorage.setItem('cb11601_bgm', String(this.bgmEnabled));
    } catch {
      // ignore
    }
    if (!this.bgmEnabled || this.muted) {
      this.stopBgmLoop();
    } else if (this.currentTheme !== 'none') {
      this.unlocked = true;
      this.startBgmLoop();
    }
    return this.bgmEnabled;
  }

  public setBgmTheme(theme: BgmTheme): void {
    if (this.currentTheme === theme && this.bgmTimer !== null) return;
    this.currentTheme = theme;
    this.bgmStep = 0;
    this.stopBgmLoop();
    if (theme !== 'none' && !this.muted && this.bgmEnabled && this.unlocked) {
      this.startBgmLoop();
    }
  }

  private stopBgmLoop(): void {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private startBgmLoop(): void {
    if (typeof window === 'undefined' || this.currentTheme === 'none') return;
    this.stopBgmLoop();
    const theme = this.currentTheme;
    const pat = BGM_PATTERNS[theme];
    if (!pat) return;

    this.bgmTimer = window.setInterval(() => {
      if (this.muted || !this.bgmEnabled || document.hidden) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const idx = this.bgmStep % pat.lead.length;
      const leadMidi = pat.lead[idx];
      const bassMidi = pat.bass[idx];
      const now = ctx.currentTime;
      const dur = (pat.tempoMs / 1000) * 0.85;

      if (leadMidi !== null) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(theme === 'boss' ? 1400 : 2200, now);

        osc.type = pat.leadWave;
        osc.frequency.setValueAtTime(440 * Math.pow(2, (leadMidi - 69) / 12), now);
        gain.gain.setValueAtTime(0.0005, now);
        gain.gain.linearRampToValueAtTime(pat.gain, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + dur);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      }

      if (bassMidi !== null) {
        const bOsc = ctx.createOscillator();
        const bGain = ctx.createGain();
        const bFilter = ctx.createBiquadFilter();
        bFilter.type = 'lowpass';
        bFilter.frequency.setValueAtTime(520, now);

        bOsc.type = pat.bassWave;
        bOsc.frequency.setValueAtTime(440 * Math.pow(2, (bassMidi - 69) / 12), now);
        bGain.gain.setValueAtTime(0.0005, now);
        bGain.gain.linearRampToValueAtTime(pat.gain * 0.72, now + 0.015);
        bGain.gain.exponentialRampToValueAtTime(0.0005, now + dur * 1.1);

        bOsc.connect(bFilter);
        bFilter.connect(bGain);
        bGain.connect(ctx.destination);
        bOsc.start(now);
        bOsc.stop(now + dur * 1.15);
      }

      this.bgmStep++;
    }, pat.tempoMs);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playSfx(name: SfxName, volume = 0.45): void {
    this.unlocked = true;
    if (this.muted || typeof window === 'undefined') return;
    try {
      let base = this.audioCache[name];
      if (!base) {
        base = new Audio(SFX_PATHS[name]);
        this.audioCache[name] = base;
      }
      const clone = base.cloneNode() as HTMLAudioElement;
      clone.volume = Math.min(1, Math.max(0, volume));
      clone.play().catch(() => {
        this.playSynthFallback(name);
      });
    } catch {
      this.playSynthFallback(name);
    }
  }

  private playSynthFallback(name: SfxName): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (name === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.linearRampToValueAtTime(120, now + 0.22);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (name === 'stamp' || name === 'confirm') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.07);
    }
  }

  /**
   * 取得各角色專屬對話語音步距（說話節奏差異化）
   */
  public getVoiceCadence(characterId: CharacterId): number {
    return VOICE_PROFILE[characterId]?.cadence ?? 3;
  }

  /**
   * Visual-Novel Character Voice Blip for typewriter text
   * 依角色個性微調波形、音高、諧波、電子干擾與標點語氣停頓
   */
  public playVoiceBlip(characterId: CharacterId, ch?: string): void {
    if (this.muted) return;
    if (ch && /[\s，。、；：「」『』（）()—….,]/.test(ch)) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const prof: CharacterVoiceProfile = VOICE_PROFILE[characterId] || {
      freq: 460,
      wave: 'triangle',
      dur: 0.044,
      cadence: 3,
      pitchBend: 8,
      gain: 0.044,
    };

    const now = ctx.currentTime;
    const isExclaim = ch === '！' || ch === '!' || ch === '？' || ch === '?';
    const jitter = prof.glitch
      ? ([0, -28, 35, -18, 52][Math.floor(Math.random() * 5)])
      : (Math.random() - 0.5) * 32;
    const baseFreq = Math.max(95, (prof.freq + jitter) * (isExclaim ? 1.12 : 1));
    const endFreq = Math.max(85, baseFreq + prof.pitchBend);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = prof.wave;
    osc.frequency.setValueAtTime(baseFreq, now);
    if (prof.glitch) {
      osc.frequency.setValueAtTime(baseFreq * 1.24, now + prof.dur * 0.45);
      osc.frequency.setValueAtTime(endFreq, now + prof.dur * 0.72);
    } else {
      osc.frequency.linearRampToValueAtTime(endFreq, now + prof.dur);
    }

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(prof.gain, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + prof.dur);

    if (prof.filterHz) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(prof.filterHz, now);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + prof.dur + 0.01);

    if (prof.harmonicRatio) {
      const hOsc = ctx.createOscillator();
      const hGain = ctx.createGain();
      hOsc.type = 'sine';
      hOsc.frequency.setValueAtTime(baseFreq * prof.harmonicRatio, now);
      hGain.gain.setValueAtTime(prof.gain * 0.42, now);
      hGain.gain.exponentialRampToValueAtTime(0.0008, now + prof.dur * 1.15);
      hOsc.connect(hGain);
      hGain.connect(ctx.destination);
      hOsc.start(now);
      hOsc.stop(now + prof.dur * 1.2);
    }
  }

  /**
   * 過關星星逐顆彈出清脆音階
   */
  public playStarChime(starIndex: number): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const scale = [659.25, 783.99, 1046.5];
    const freq = scale[Math.min(scale.length - 1, Math.max(0, starIndex))];
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.13, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  /**
   * 章節全制霸／M20 期末 Boss 專屬特勤勳章展開慶賀號角
   */
  public playMedalCeremony(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [
      { f: 392.0, t: 0, d: 0.16, g: 0.12 },
      { f: 523.25, t: 0.11, d: 0.16, g: 0.13 },
      { f: 659.25, t: 0.22, d: 0.18, g: 0.14 },
      { f: 783.99, t: 0.34, d: 0.24, g: 0.15 },
      { f: 1046.5, t: 0.48, d: 0.56, g: 0.16 },
    ];
    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      sub.type = 'sine';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      sub.frequency.setValueAtTime(n.f * 0.5, now + n.t);
      gain.gain.setValueAtTime(0.001, now + n.t);
      gain.gain.linearRampToValueAtTime(n.g, now + n.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(gain);
      sub.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      sub.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.03);
      sub.stop(now + n.t + n.d + 0.03);
    });
  }

  /**
   * Scratch Step-by-Step Debugger ascending tick
   */
  public playStepTick(stepIdx: number): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
    const freq = scale[stepIdx % scale.length];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /**
   * Dramatic Ace-Attorney / Danganronpa Cut-in Break Sting
   */
  public playObjectionSting(): void {
    if (this.muted) return;
    this.playSfx('stamp', 0.72);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Punchy low impact + bright heroic chord fanfare
    const impact = ctx.createOscillator();
    const impGain = ctx.createGain();
    impact.type = 'sawtooth';
    impact.frequency.setValueAtTime(150, now);
    impact.frequency.exponentialRampToValueAtTime(48, now + 0.22);
    impGain.gain.setValueAtTime(0.18, now);
    impGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    impact.connect(impGain);
    impGain.connect(ctx.destination);
    impact.start(now);
    impact.stop(now + 0.26);

    [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.028);
      gain.gain.setValueAtTime(0.11, now + idx * 0.028);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.028);
      osc.stop(now + 0.45);
    });
  }

  /**
   * Steam-style Trophy Unlock Chime
   */
  public playAchievementChime(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 739.99, 880.0, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      gain.gain.setValueAtTime(0.12, now + i * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.4);
    });
  }

  /**
   * Plays an authentic Scratch 3.0 MIDI Note (60 = Middle C = 261.63 Hz)
   */
  public playMidiNote(midiNote: number, durationSec = 0.36): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freq = 440 * Math.pow(2, (midiNote - 69) / 12);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.22, now);

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(ctx.destination);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.26, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durationSec + 0.02);
    osc2.stop(now + durationSec + 0.02);
  }

  /**
   * Balatro / Peggle style pitch-escalating combo chime
   */
  public playComboHit(combo: number): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const baseIdx = Math.min(pentatonic.length - 1, Math.max(0, combo - 1));
    const baseFreq = pentatonic[baseIdx];
    const chord = combo >= 3 ? [baseFreq, baseFreq * 1.25, baseFreq * 1.5] : combo >= 2 ? [baseFreq, baseFreq * 1.5] : [baseFreq];

    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.032);
      gain.gain.setValueAtTime(0.001, now + i * 0.032);
      gain.gain.linearRampToValueAtTime(0.14 - i * 0.025, now + i * 0.032 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.032 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.032);
      osc.stop(now + i * 0.032 + 0.3);
    });
  }

  /**
   * Subtle descending tone when a streak/combo breaks
   */
  public playComboBreak(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.24);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  /**
   * Heroic Agent Rank-Up Fanfare (D -> C -> B -> A -> S)
   */
  public playRankUpFanfare(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [
      { f: 440.0, t: 0, d: 0.14 },
      { f: 554.37, t: 0.09, d: 0.14 },
      { f: 659.25, t: 0.18, d: 0.16 },
      { f: 880.0, t: 0.28, d: 0.22 },
      { f: 1108.73, t: 0.4, d: 0.48 },
    ];
    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.001, now + n.t);
      gain.gain.linearRampToValueAtTime(0.15, now + n.t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.03);
    });
  }

  /**
   * Tank cannon / explosion / bug spark synth SFX
   */
  public playCannonShot(isHit = false): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isHit ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(isHit ? 160 : 420, now);
    osc.frequency.exponentialRampToValueAtTime(isHit ? 42 : 95, now + (isHit ? 0.25 : 0.12));
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isHit ? 0.26 : 0.13));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (isHit ? 0.28 : 0.14));
  }
}

export const soundEngine = new SoundEngine();
