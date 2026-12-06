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

class SoundManager {
  private muted = false;
  private ctx: AudioContext | null = null;
  private bufferCache = new Map<SoundKey, AudioBuffer>();
  private loadingKeys = new Set<SoundKey>();
  private lastStepAt = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      this.muted = localStorage.getItem('ccd_11502_muted') === '1';
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (typeof window !== 'undefined') {
      localStorage.setItem('ccd_11502_muted', this.muted ? '1' : '0');
    }
    return this.muted;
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

  private playBuffer(ctx: AudioContext, buf: AudioBuffer, volume: number): void {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = Math.min(1, Math.max(0, volume));
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start(0);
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
