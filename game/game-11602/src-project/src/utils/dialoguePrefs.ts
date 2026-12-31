/** 劇情對話的個人偏好（文字速度、自動播放），下次進遊戲仍保留 */
export type TextSpeed = 'normal' | 'fast' | 'instant';

export interface DialoguePrefs {
  speed: TextSpeed;
  auto: boolean;
}

const KEY = 'cb116_dialogue_prefs';

export const TEXT_SPEED_LABEL: Record<TextSpeed, string> = {
  normal: '一般',
  fast: '快速',
  instant: '立即',
};

/** 每個字的間隔毫秒；0 代表整句直接出現 */
export const TEXT_SPEED_MS: Record<TextSpeed, number> = { normal: 24, fast: 9, instant: 0 };

export function nextTextSpeed(speed: TextSpeed): TextSpeed {
  return speed === 'normal' ? 'fast' : speed === 'fast' ? 'instant' : 'normal';
}

export function loadDialoguePrefs(): DialoguePrefs {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<DialoguePrefs>;
    const speed = raw.speed && raw.speed in TEXT_SPEED_MS ? raw.speed : 'normal';
    return { speed, auto: raw.auto === true };
  } catch {
    return { speed: 'normal', auto: false };
  }
}

export function saveDialoguePrefs(prefs: DialoguePrefs): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // 無痕模式等情況存不了，不影響遊戲
  }
}

/** 自動播放時，一句話顯示完後停留的時間：字越多停越久 */
export function autoAdvanceDelay(text: string): number {
  return Math.min(6000, 1200 + text.length * 70);
}
