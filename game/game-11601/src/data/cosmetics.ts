import { MissionRecord, StudentProfile } from '../types/game';

export type AvatarFrameId =
  | 'classic'
  | 'ethics_emerald'
  | 'code_amber'
  | 'justice_gold'
  | 'phantom_holo';

export interface AvatarFrameDef {
  id: AvatarFrameId;
  name: string;
  badge: string;
  unlockHint: string;
  /** CSS ring/frame classes applied to avatar containers */
  frameClass: string;
  /** Badge strip colors underneath avatar */
  stripClass: string;
  /** Canvas gradient stroke colors for PNG certificate */
  canvasGradient: [string, string, string];
  isUnlocked: (records: Record<string, MissionRecord>, unlockedAchievementIds: string[]) => boolean;
}

export interface AgentRankInfo {
  tier: 'D' | 'C' | 'B' | 'A' | 'S';
  levelIndex: number;
  title: string;
  shortTitle: string;
  colorClass: string;
  minMainCleared: number;
}

export const AGENT_RANKS: AgentRankInfo[] = [
  {
    tier: 'D',
    levelIndex: 0,
    title: 'D 級・資安見習探員',
    shortTitle: 'D 級見習探員',
    colorClass: 'bg-slate-100 border-slate-300 text-slate-700',
    minMainCleared: 0,
  },
  {
    tier: 'C',
    levelIndex: 1,
    title: 'C 級・校園倫理搜查官',
    shortTitle: 'C 級倫理搜查官',
    colorClass: 'bg-sky-100 border-sky-300 text-sky-800',
    minMainCleared: 4,
  },
  {
    tier: 'B',
    levelIndex: 2,
    title: 'B 級・程式除錯特派員',
    shortTitle: 'B 級程式特派員',
    colorClass: 'bg-amber-100 border-amber-300 text-amber-800',
    minMainCleared: 8,
  },
  {
    tier: 'A',
    levelIndex: 3,
    title: 'A 級・首席資安檢察官',
    shortTitle: 'A 級首席檢察官',
    colorClass: 'bg-indigo-100 border-indigo-400 text-indigo-800',
    minMainCleared: 14,
  },
  {
    tier: 'S',
    levelIndex: 4,
    title: 'S 級・數位秩序大法官',
    shortTitle: 'S 級秩序大法官',
    colorClass: 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 border-amber-500 text-amber-950',
    minMainCleared: 20,
  },
];

export function countCompletedMain(records: Record<string, MissionRecord>): number {
  let count = 0;
  for (let i = 1; i <= 20; i++) {
    const id = `M${String(i).padStart(2, '0')}`;
    if (records[id]) count += 1;
  }
  return count;
}

export function getAgentRankInfo(records: Record<string, MissionRecord>): AgentRankInfo {
  const mainCleared = countCompletedMain(records);
  for (let i = AGENT_RANKS.length - 1; i >= 0; i--) {
    if (mainCleared >= AGENT_RANKS[i].minMainCleared) {
      return AGENT_RANKS[i];
    }
  }
  return AGENT_RANKS[0];
}

export const AVATAR_FRAMES: AvatarFrameDef[] = [
  {
    id: 'classic',
    name: '特勤藍銀框',
    badge: '預設',
    unlockHint: '所有探員預設配備',
    frameClass: 'border-[3px] border-blue-500 ring-2 ring-white shadow-sm',
    stripClass: 'bg-blue-600 text-white',
    canvasGradient: ['#2563eb', '#38bdf8', '#1d4ed8'],
    isUnlocked: () => true,
  },
  {
    id: 'ethics_emerald',
    name: '倫理翡翠框',
    badge: 'Ch.1',
    unlockHint: '通過第一章主線（M01～M04）或任 2 關滿分三星解鎖',
    frameClass: 'border-[3px] border-emerald-500 ring-2 ring-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.45)]',
    stripClass: 'bg-emerald-600 text-white',
    canvasGradient: ['#059669', '#34d399', '#0d9488'],
    isUnlocked: (records) => {
      const ch1Done = ['M01', 'M02', 'M03', 'M04'].every((id) => Boolean(records[id]));
      const threeStarCount = Object.values(records).filter((r) => r.stars >= 3).length;
      return ch1Done || threeStarCount >= 2;
    },
  },
  {
    id: 'code_amber',
    name: '電光琥珀框',
    badge: '12★',
    unlockHint: '累積獲得 12 顆星以上解鎖',
    frameClass: 'border-[3px] border-amber-400 ring-2 ring-amber-200 frame-amber-pulse',
    stripClass: 'bg-amber-500 text-slate-950',
    canvasGradient: ['#f59e0b', '#fde047', '#ea580c'],
    isUnlocked: (records) => {
      const stars = Object.values(records).reduce((s, r) => s + r.stars, 0);
      return stars >= 12;
    },
  },
  {
    id: 'justice_gold',
    name: '榮耀黃金框',
    badge: 'A級',
    unlockHint: '完成 10 關以上主線或累積 30 顆星解鎖',
    frameClass: 'border-[3px] border-yellow-400 ring-2 ring-amber-300 frame-gold-shimmer',
    stripClass: 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950',
    canvasGradient: ['#d97706', '#fef08a', '#b45309'],
    isUnlocked: (records) => {
      const mainDone = countCompletedMain(records);
      const stars = Object.values(records).reduce((s, r) => s + r.stars, 0);
      return mainDone >= 10 || stars >= 30;
    },
  },
  {
    id: 'phantom_holo',
    name: '全息彩虹框',
    badge: '傳說',
    unlockHint: '擊敗 M20 期末 Boss 或解鎖 6 項成就解鎖',
    frameClass: 'border-[3px] border-transparent frame-holo-prism',
    stripClass: 'bg-gradient-to-r from-blue-600 via-fuchsia-500 to-amber-400 text-white',
    canvasGradient: ['#2563eb', '#ec4899', '#fbbf24'],
    isUnlocked: (records, achIds) => Boolean(records['M20']) || achIds.length >= 6,
  },
];

export function getUnlockedFrameIds(
  records: Record<string, MissionRecord>,
  unlockedAchievementIds: string[]
): AvatarFrameId[] {
  return AVATAR_FRAMES.filter((f) => f.isUnlocked(records, unlockedAchievementIds)).map((f) => f.id);
}

export function getAvatarFrameDef(id?: AvatarFrameId | null): AvatarFrameDef {
  return AVATAR_FRAMES.find((f) => f.id === id) || AVATAR_FRAMES[0];
}

function frameStorageKey(profile: StudentProfile | null): string {
  return profile ? `cb11601_frame_${profile.classId}_${profile.seatNo}` : 'cb11601_frame_guest';
}

export function getSavedAvatarFrame(profile: StudentProfile | null): AvatarFrameId {
  try {
    const saved = localStorage.getItem(frameStorageKey(profile)) as AvatarFrameId | null;
    if (saved && AVATAR_FRAMES.some((f) => f.id === saved)) return saved;
  } catch {
    // ignore
  }
  return 'classic';
}

export function saveAvatarFrame(profile: StudentProfile | null, frameId: AvatarFrameId): void {
  try {
    localStorage.setItem(frameStorageKey(profile), frameId);
  } catch {
    // ignore
  }
}

export function clearAvatarFrame(profile: StudentProfile | null): void {
  try {
    localStorage.removeItem(frameStorageKey(profile));
  } catch {
    // ignore
  }
}
