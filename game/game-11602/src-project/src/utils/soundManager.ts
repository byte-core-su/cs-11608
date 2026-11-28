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
  private audioPool = new Map<SoundKey, HTMLAudioElement>();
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

  public play(key: SoundKey, volume = 0.45): void {
    if (this.muted || typeof window === 'undefined') return;

    if (key === 'step') {
      const now = performance.now();
      if (now - this.lastStepAt < 210) return;
      this.lastStepAt = now;
      volume = 0.2;
    }

    try {
      let base = this.audioPool.get(key);
      if (!base) {
        base = new Audio(SOUND_FILES[key]);
        base.preload = 'auto';
        this.audioPool.set(key, base);
      }
      const clone = base.cloneNode() as HTMLAudioElement;
      clone.volume = Math.min(1, Math.max(0, volume));
      clone.play().catch(() => {
        // Ignore browser autoplay restrictions before first interaction
      });
    } catch {
      // Ignore audio errors gracefully
    }
  }
}

export const soundFX = new SoundManager();
