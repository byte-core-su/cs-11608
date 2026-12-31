import { CampusZoneId } from '../types/game';

type SoundKey =
  | 'click'
  | 'confirm'
  | 'error'
  | 'step'
  | 'portal'
  | 'cardPlace'
  | 'cardSlide'
  | 'cardShuffle'
  | 'bookOpen'
  | 'questOpen';

export type StepMaterial = 'wood' | 'stone' | 'grass' | 'carpet';

const SOUND_FILES: Record<SoundKey, string> = {
  click: './assets/kenney/audio/click_001.ogg',
  confirm: './assets/kenney/audio/confirmation_001.ogg',
  error: './assets/kenney/audio/error_001.ogg',
  step: './assets/kenney/audio/footstep00.ogg',
  portal: './assets/kenney/audio/doorOpen_1.ogg',
  cardPlace: './assets/kenney/audio/cardPlace1.ogg',
  cardSlide: './assets/kenney/audio/cardSlide1.ogg',
  cardShuffle: './assets/kenney/audio/cardShuffle.ogg',
  bookOpen: './assets/kenney/audio/bookOpen.ogg',
  questOpen: './assets/kenney/audio/maximize_001.ogg',
};

// Gentle 8-bit / cozy chiptune melodies per zone (Hz, 0 = rest)
const ZONE_BGM_MELODIES: Record<CampusZoneId, { tempoMs: number; notes: number[]; bass: number[] }> = {
  admin_lab: {
    tempoMs: 260,
    notes: [523.25, 0, 587.33, 659.25, 783.99, 0, 659.25, 587.33, 523.25, 0, 440, 523.25, 587.33, 0, 659.25, 0],
    bass: [261.63, 0, 261.63, 0, 196.0, 0, 196.0, 0, 220.0, 0, 220.0, 0, 196.0, 0, 246.94, 0],
  },
  library_counseling: {
    tempoMs: 320,
    notes: [440, 0, 523.25, 0, 659.25, 587.33, 523.25, 0, 392, 0, 440, 523.25, 493.88, 0, 440, 0],
    bass: [174.61, 0, 0, 0, 220.0, 0, 0, 0, 196.0, 0, 0, 0, 164.81, 0, 0, 0],
  },
  boardgame_arena: {
    tempoMs: 220,
    notes: [587.33, 659.25, 783.99, 0, 880, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 880, 0, 783.99, 0],
    bass: [293.66, 0, 220.0, 0, 293.66, 0, 220.0, 0, 261.63, 0, 196.0, 0, 293.66, 0, 220.0, 0],
  },
  principal_tower: {
    tempoMs: 210,
    notes: [440, 523.25, 659.25, 880, 783.99, 659.25, 587.33, 659.25, 440, 523.25, 659.25, 783.99, 880, 0, 987.77, 880],
    bass: [146.83, 146.83, 220.0, 0, 130.81, 130.81, 196.0, 0, 146.83, 146.83, 220.0, 0, 164.81, 0, 220.0, 0],
  },
};

const PENTATONIC_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

class SoundManager {
  private muted = false;
  private bgmEnabled = false;
  private currentZone: CampusZoneId = 'admin_lab';
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  private ctx: AudioContext | null = null;
  private bufferCache = new Map<SoundKey, AudioBuffer>();
  private loadingKeys = new Set<SoundKey>();
  private lastStepAt = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      this.muted = localStorage.getItem('ccd_11502_muted') === '1';
      // Classroom-safe default: BGM stays OFF until player clicks the BGM toggle
      this.bgmEnabled = localStorage.getItem('ccd_11502_bgm') === '1';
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
    if (typeof window !== 'undefined') {
      localStorage.setItem('ccd_11502_muted', this.muted ? '1' : '0');
    }
    if (this.muted) {
      this.stopBgmLoop();
    } else if (this.bgmEnabled) {
      this.startBgmLoop();
    }
    return this.muted;
  }

  public toggleBgm(): boolean {
    this.bgmEnabled = !this.bgmEnabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('ccd_11502_bgm', this.bgmEnabled ? '1' : '0');
    }
    if (this.bgmEnabled && !this.muted) {
      this.ensureContext();
      this.startBgmLoop();
    } else {
      this.stopBgmLoop();
    }
    return this.bgmEnabled;
  }

  public setBgmZone(zone: CampusZoneId): void {
    if (this.currentZone === zone) return;
    this.currentZone = zone;
    this.bgmStep = 0;
    if (this.bgmEnabled && !this.muted) {
      this.stopBgmLoop();
      this.startBgmLoop();
    }
  }

  private startBgmLoop(): void {
    if (typeof window === 'undefined' || this.bgmTimer !== null) return;
    const theme = ZONE_BGM_MELODIES[this.currentZone];
    const tick = () => {
      if (!this.bgmEnabled || this.muted) {
        this.stopBgmLoop();
        return;
      }
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'running') {
        const curTheme = ZONE_BGM_MELODIES[this.currentZone];
        const idx = this.bgmStep % curTheme.notes.length;
        const lead = curTheme.notes[idx];
        const bass = curTheme.bass[idx];
        const now = ctx.currentTime;
        if (lead > 0) {
          this.playSynthTone(ctx, lead, now, 0.19, 'triangle', 0.045);
        }
        if (bass > 0) {
          this.playSynthTone(ctx, bass, now, 0.24, 'sine', 0.038);
        }
        this.bgmStep += 1;
      }
    };
    this.bgmTimer = window.setInterval(tick, theme.tempoMs);
  }

  private stopBgmLoop(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore until user gesture
      });
    }
    return this.ctx;
  }

  private playSynthTone(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peakGain), startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playBuffer(
    ctx: AudioContext,
    buf: AudioBuffer,
    volume: number,
    playbackRate = 1.0,
    lowpassHz?: number
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = playbackRate;
    const gain = ctx.createGain();
    gain.gain.value = Math.min(1, Math.max(0, volume));

    if (lowpassHz) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowpassHz;
      src.connect(filter);
      filter.connect(gain);
    } else {
      src.connect(gain);
    }
    gain.connect(ctx.destination);
    src.start(0);
  }

  /** 依地板材質微調音色與音高的擬真腳步聲（木板／石磚／草地／地毯） */
  public playStep(material: StepMaterial = 'stone'): void {
    if (this.muted || typeof window === 'undefined') return;
    const now = performance.now();
    if (now - this.lastStepAt < 205) return;
    this.lastStepAt = now;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const jitter = (Math.random() - 0.5) * 0.08;
    const profile: Record<StepMaterial, { rate: number; vol: number; lp?: number }> = {
      stone: { rate: 1.08 + jitter, vol: 0.2 },
      wood: { rate: 0.88 + jitter, vol: 0.22, lp: 1800 },
      grass: { rate: 1.24 + jitter, vol: 0.14, lp: 1200 },
      carpet: { rate: 0.78 + jitter, vol: 0.13, lp: 900 },
    };
    const p = profile[material];

    const cached = this.bufferCache.get('step');
    if (cached) {
      this.playBuffer(ctx, cached, p.vol, p.rate, p.lp);
      return;
    }
    this.play('step', p.vol);
  }

  /** 《Balatro》風連擊 Combo 遞增音階音效 */
  public playCombo(comboCount: number): void {
    if (this.muted || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const idx = Math.min(PENTATONIC_SCALE.length - 1, Math.max(0, comboCount - 1));
    const freq = PENTATONIC_SCALE[idx];
    const now = ctx.currentTime;
    this.playSynthTone(ctx, freq, now, 0.18, 'triangle', 0.16);
    this.playSynthTone(ctx, freq * 1.5, now + 0.04, 0.22, 'sine', 0.11);
  }

  /** 《Papers, Please》實體油墨印章重擊音效 */
  public playStamp(): void {
    if (this.muted || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.11);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
    this.playSynthTone(ctx, 520, now + 0.02, 0.07, 'square', 0.05);
  }

  /** 《逆轉裁判》風破綻識破／異議成立衝擊和弦 */
  public playObjection(): void {
    if (this.muted || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [293.66, 440, 587.33, 880].forEach((f, i) => {
      this.playSynthTone(ctx, f, now + i * 0.025, 0.34, i % 2 === 0 ? 'sawtooth' : 'triangle', 0.09);
    });
  }

  /** 《Pokémon / OMORI》風 Boss 戰開戰號角 */
  public playBossIntro(): void {
    if (this.muted || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const seq = [329.63, 392.0, 440.0, 587.33, 659.25];
    seq.forEach((f, i) => {
      this.playSynthTone(ctx, f, now + i * 0.08, 0.22, 'sawtooth', 0.08);
    });
  }

  /** 《Stardew Valley》風成就勳章解鎖清脆琶音 */
  public playBadgeUnlock(): void {
    if (this.muted || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.playSynthTone(ctx, f, now + i * 0.085, 0.3, 'triangle', 0.14);
    });
  }

  /** 過關星星逐顆彈出清脆音階 */
  public playStarChime(starIndex: number): void {
    if (this.muted || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const scale = [659.25, 783.99, 1046.5];
    const freq = scale[Math.min(scale.length - 1, Math.max(0, starIndex))];
    const now = ctx.currentTime;
    this.playSynthTone(ctx, freq, now, 0.24, 'triangle', 0.12);
    this.playSynthTone(ctx, freq * 1.5, now + 0.03, 0.22, 'sine', 0.06);
  }

  /** 章節全制霸／M20 期末 Boss 獎牌展開慶賀號角 */
  public playMedalCeremony(): void {
    if (this.muted || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const fanfare = [
      { f: 392.0, t: 0, d: 0.16, g: 0.11 },
      { f: 523.25, t: 0.11, d: 0.16, g: 0.12 },
      { f: 659.25, t: 0.22, d: 0.18, g: 0.13 },
      { f: 783.99, t: 0.34, d: 0.24, g: 0.14 },
      { f: 1046.5, t: 0.48, d: 0.55, g: 0.16 },
    ];
    fanfare.forEach((n) => {
      this.playSynthTone(ctx, n.f, now + n.t, n.d, 'triangle', n.g);
      this.playSynthTone(ctx, n.f * 0.5, now + n.t, n.d * 1.05, 'sine', n.g * 0.55);
    });
  }

  /** 角色專屬 RPG 對話打字語音 Blip（依角色個性微調音高與音色，標點自動停頓） */
  public playVoiceBlip(avatarSeed: string, ch?: string): void {
    if (this.muted || typeof window === 'undefined') return;
    if (ch && /[\s，。！？：、；「」『』（）()—….!?]/.test(ch)) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const voiceMap: Record<string, { freq: number; wave: OscillatorType; dur: number }> = {
      'director-chen-11502': { freq: 270, wave: 'triangle', dur: 0.048 },
      'principal-lin-11502': { freq: 255, wave: 'triangle', dur: 0.052 },
      'teacher-zhijie-11502': { freq: 295, wave: 'triangle', dur: 0.046 },
      'lawyer-haoran-11502': { freq: 280, wave: 'triangle', dur: 0.048 },
      'chief-eng-11502': { freq: 260, wave: 'triangle', dur: 0.046 },
      'ah-xian-11502': { freq: 410, wave: 'triangle', dur: 0.04 },
      'watson-11502': { freq: 390, wave: 'triangle', dur: 0.042 },
      'kevin-algo-11502': { freq: 350, wave: 'sine', dur: 0.042 },
      'ai-maker-allen-11502': { freq: 370, wave: 'sawtooth', dur: 0.036 },
      'euclid-side-11502': { freq: 330, wave: 'triangle', dur: 0.046 },
      'xing-er-11502': { freq: 590, wave: 'sine', dur: 0.038 },
      'xiaomi-11502': { freq: 560, wave: 'sine', dur: 0.04 },
      'art-officer-yun-11502': { freq: 545, wave: 'sine', dur: 0.038 },
      'app-inventor-kui-11502': { freq: 610, wave: 'sine', dur: 0.036 },
      'master-lina-11502': { freq: 470, wave: 'triangle', dur: 0.046 },
      'librarian-lin-11502': { freq: 440, wave: 'sine', dur: 0.045 },
      'counselor-wen-11502': { freq: 485, wave: 'sine', dur: 0.046 },
      'nurse-chang-11502': { freq: 520, wave: 'sine', dur: 0.042 },
      'civic-teacher-11502': { freq: 455, wave: 'triangle', dur: 0.044 },
    };
    const prof = voiceMap[avatarSeed] || { freq: 430, wave: 'triangle' as OscillatorType, dur: 0.04 };
    const now = ctx.currentTime;
    const jitter = (Math.random() - 0.5) * 32;
    this.playSynthTone(ctx, prof.freq + jitter, now, prof.dur, prof.wave, prof.wave === 'sawtooth' ? 0.024 : 0.038);
  }

  public play(key: SoundKey, volume = 0.45): void {
    if (this.muted || typeof window === 'undefined') return;

    if (key === 'step') {
      const now = performance.now();
      if (now - this.lastStepAt < 210) return;
      this.lastStepAt = now;
      volume = 0.2;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    const cached = this.bufferCache.get(key);
    if (cached) {
      this.playBuffer(ctx, cached, volume);
      return;
    }

    if (this.loadingKeys.has(key)) return;
    this.loadingKeys.add(key);

    fetch(SOUND_FILES[key])
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('HTTP error'))))
      .then((arr) => ctx.decodeAudioData(arr))
      .then((buf) => {
        this.bufferCache.set(key, buf);
        this.loadingKeys.delete(key);
        if (!this.muted) {
          this.playBuffer(ctx, buf, volume);
        }
      })
      .catch(() => {
        this.loadingKeys.delete(key);
      });
  }
}

export const soundFX = new SoundManager();
