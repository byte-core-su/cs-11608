import { MISSIONS } from '../data/missions';
import { MissionId, MissionMeta, RecordsMap, TeacherConfig } from '../types/game';

export interface MissionStatusInfo {
  unlocked: boolean;
  completed: boolean;
  isCurrentRecommended: boolean;
  lockReason?: string;
  advisoryNote?: string;
}

export function getRecommendedNextMainId(
  records: RecordsMap,
  config: TeacherConfig
): MissionId | null {
  for (const m of MISSIONS) {
    if (m.type === 'MAIN' && m.orderIndex <= config.maxMainUnlocked) {
      if (!records[m.id]) {
        return m.id;
      }
    }
  }
  return null;
}

export function getMissionStatus(
  mission: MissionMeta,
  records: RecordsMap,
  config: TeacherConfig
): MissionStatusInfo {
  const completed = Boolean(records[mission.id]);
  const recommendedId = getRecommendedNextMainId(records, config);

  if (mission.type === 'MAIN') {
    if (mission.orderIndex > config.maxMainUnlocked) {
      return {
        unlocked: false,
        completed,
        isCurrentRecommended: false,
        lockReason: `教師目前開放至 M${String(config.maxMainUnlocked).padStart(2, '0')}（可由右上角教師設定調整）`,
      };
    }
    return {
      unlocked: true,
      completed,
      isCurrentRecommended: mission.id === recommendedId,
    };
  }

  // SIDE quest
  if (!config.enableSideQuests) {
    return {
      unlocked: false,
      completed,
      isCurrentRecommended: false,
      lockReason: '教師目前尚未開啟選修進階支線任務',
    };
  }

  const prereqId = mission.unlockAfter;
  const prereqDone = prereqId ? Boolean(records[prereqId]) : true;

  return {
    unlocked: true,
    completed,
    isCurrentRecommended: false,
    advisoryNote: !prereqDone && prereqId ? `建議完成 ${prereqId} 後挑戰` : undefined,
  };
}
