import { StudentProfile } from '../types/game';

/** 關卡中途存檔：離開或關掉網頁後，下次從同一個步驟繼續（失誤與提示次數一併保留） */
export interface MissionCheckpoint {
  stepIdx: number;
  mistakes: number;
  wrongTags: string[];
  hintsUsed: number;
  hp: number;
  elapsedSec: number;
}

type CheckpointMap = Record<string, MissionCheckpoint>;

export function checkpointKey(profile: StudentProfile): string {
  return `cb11601_checkpoint_${profile.classId}_${profile.seatNo}`;
}

export function loadCheckpoints(profile: StudentProfile): CheckpointMap {
  try {
    const parsed = JSON.parse(localStorage.getItem(checkpointKey(profile)) || '{}');
    return parsed && typeof parsed === 'object' ? (parsed as CheckpointMap) : {};
  } catch {
    return {};
  }
}

export function loadCheckpoint(
  profile: StudentProfile,
  missionId: string,
  stepCount: number
): MissionCheckpoint | null {
  const cp = loadCheckpoints(profile)[missionId];
  const isCount = (n: unknown) => Number.isInteger(n) && (n as number) >= 0;
  if (
    !cp ||
    !isCount(cp.stepIdx) ||
    cp.stepIdx >= stepCount ||
    !isCount(cp.mistakes) ||
    !isCount(cp.hintsUsed) ||
    !isCount(cp.elapsedSec) ||
    !isCount(cp.hp) ||
    !Array.isArray(cp.wrongTags)
  ) {
    return null;
  }
  return cp;
}

export function saveCheckpoint(
  profile: StudentProfile,
  missionId: string,
  cp: MissionCheckpoint | null
): void {
  try {
    const all = loadCheckpoints(profile);
    if (cp) all[missionId] = cp;
    else delete all[missionId];
    localStorage.setItem(checkpointKey(profile), JSON.stringify(all));
  } catch {
    // 存不了就當作沒有中途存檔
  }
}
