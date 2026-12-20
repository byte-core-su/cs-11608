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

const VOICE_PROFILE: Partial<Record<CharacterId, { freq: number; wave: OscillatorType }>> = {
  commander_lin: { freq: 580, wave: 'triangle' },
  admin_chen: { freq: 340, wave: 'triangle' },
  coach_wu: { freq: 300, wave: 'triangle' },
  judge_ai: { freq: 760, wave: 'sine' },
  hacker_zero: { freq: 210, wave: 'sawtooth' },
  liru: { freq: 640, wave: 'sine' },
  xiaohua: { freq: 660, wave: 'sine' },
  xiaomei: { freq: 620, wave: 'sine' },
  lingling: { freq: 680, wave: 'sine' },
  student_boy: { freq: 430, wave: 'triangle' },
  dazhi: { freq: 410, wave: 'triangle' },
  aqiang: { freq: 390, wave: 'triangle' },
  xiaobo: { freq: 470, wave: 'triangle' },
  toby: { freq: 360, wave: 'triangle' },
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
   * Visual-Novel Character Voice Blip for typewriter text
   */
  public playVoiceBlip(characterId: CharacterId): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const prof = VOICE_PROFILE[characterId] || { freq: 500, wave: 'triangle' as OscillatorType };
    const now = ctx.currentTime;
    const jitter = (Math.random() - 0.5) * 40;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = prof.wave;
    osc.frequency.setValueAtTime(prof.freq + jitter, now);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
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
