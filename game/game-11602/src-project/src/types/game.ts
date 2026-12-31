export type MissionId =
  | 'M01' | 'M02' | 'M03' | 'M04' | 'M05'
  | 'M06' | 'M07' | 'M08' | 'M09' | 'M10'
  | 'M11' | 'M12' | 'M13' | 'M14' | 'M15'
  | 'M16' | 'M17' | 'M18' | 'M19' | 'M20'
  | 'S01' | 'S02' | 'S03' | 'S04' | 'S05' | 'S06';

export type MissionType = 'MAIN' | 'SIDE';

export type CampusZoneId =
  | 'admin_lab'
  | 'library_counseling'
  | 'boardgame_arena'
  | 'principal_tower';

export type PuzzleCategory = 'L04_CODE' | 'L05_SOCIAL' | 'L06_ALGO' | 'M20_BOSS';

export interface StudentSession {
  classId: string;
  seatNo: number;
  studentName: string;
  passcode: string;
  isOfflineDemo: boolean;
  /** 按「本機展示模式」進入：成績只留在本機，永遠不上傳 */
  demoOnly?: boolean;
}

export interface TeacherConfig {
  maxMainUnlocked: number;
  enableSideQuests: boolean;
}

export interface MissionRecord {
  score: number;
  stars: 1 | 2 | 3;
  completedAt: string;
  durationSec?: number;
  wrongTags?: string[];
}

export type RecordsMap = Partial<Record<MissionId, MissionRecord>>;

export interface DialogueLine {
  speaker: string;
  avatarSeed: string;
  roleTitle?: string;
  text: string;
}

export interface MissionMeta {
  id: MissionId;
  orderIndex: number; // 1..20 for MAIN, 1..6 for SIDE
  type: MissionType;
  title: string;
  subtitle: string;
  chapter: string;
  textbookPages: string;
  zone: CampusZoneId;
  category: PuzzleCategory;
  npcName: string;
  npcRole: string;
  npcSeed: string;
  mapX: number; // tile X in zone
  mapY: number; // tile Y in zone
  unlockAfter?: MissionId; // for side quests (e.g. 'M05') or sequential main quests
  introDialogues: DialogueLine[];
  reviewPoints: string[];
  keyFormulaOrRule?: string;
}

export type Direction = 'down' | 'left' | 'right' | 'up';

export interface PortalDef {
  x: number;
  y: number;
  targetZone: CampusZoneId;
  targetX: number;
  targetY: number;
  label: string;
}

export interface DecorationLabel {
  x: number;
  y: number;
  text: string;
  color?: string;
}
