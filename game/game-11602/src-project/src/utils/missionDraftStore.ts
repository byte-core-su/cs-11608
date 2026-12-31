/**
 * 跨重整斷點存檔（localStorage）：
 * 即使學生在解題中途不小心按到 F5 或關掉分頁，
 * 重新登入後仍會在頁首看到「解到一半」提示，走回該 NPC 即可直接還原填好的積木！
 */

export interface SlotDraftSnapshot {
  values: string[];
  signatures: string[];
  updatedAt: number;
}

const PAUSED_PREFIX = 'cd11602_paused_mission_';
const DRAFT_PREFIX = 'cd11602_slot_draft_';

export function savePausedMissionId(studentKey: string, missionId: string | null): void {
  try {
    if (!missionId) {
      localStorage.removeItem(PAUSED_PREFIX + studentKey);
    } else {
      localStorage.setItem(PAUSED_PREFIX + studentKey, missionId);
    }
  } catch {
    // ignore storage quota / private mode
  }
}

export function loadPausedMissionId(studentKey: string): string | null {
  try {
    return localStorage.getItem(PAUSED_PREFIX + studentKey);
  } catch {
    return null;
  }
}

export function saveSlotDraft(storageKey: string, values: string[], signatures: string[]): void {
  try {
    const payload: SlotDraftSnapshot = {
      values,
      signatures,
      updatedAt: Date.now(),
    };
    localStorage.setItem(DRAFT_PREFIX + storageKey, JSON.stringify(payload));
  } catch {
    // ignore
  }
}

export function loadSlotDraft(storageKey: string): SlotDraftSnapshot | null {
  try {
    const raw = localStorage.getItem(DRAFT_PREFIX + storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SlotDraftSnapshot;
    if (!Array.isArray(parsed?.values) || !Array.isArray(parsed?.signatures)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSlotDraft(storageKey: string): void {
  try {
    localStorage.removeItem(DRAFT_PREFIX + storageKey);
  } catch {
    // ignore
  }
}
