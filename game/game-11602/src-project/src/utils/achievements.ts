import { MISSIONS } from '../data/missions';
import { RecordsMap } from '../types/game';

export interface DetectiveRankInfo {
  level: number;
  title: string;
  badgeColor: string;
  completedTotal: number;
  nextRankAt: number | null;
  progressPct: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  tier: 'bronze' | 'silver' | 'gold' | 'legend';
  iconKind: 'badge' | 'eye' | 'code' | 'shield' | 'cards' | 'crown' | 'compass' | 'star' | 'trophy' | 'spark';
  check: (records: RecordsMap) => boolean;
}

const RANK_TIERS = [
  { level: 1, min: 0, title: '見習偵探員', badgeColor: '#a87544' },
  { level: 2, min: 4, title: '校園巡查官', badgeColor: '#16a34a' },
  { level: 3, min: 9, title: '銅徽邏輯師', badgeColor: '#d97706' },
  { level: 4, min: 14, title: '銀徽查核官', badgeColor: '#0284c7' },
  { level: 5, min: 19, title: '金徽演算法大師', badgeColor: '#9333ea' },
  { level: 6, min: 23, title: '傳說首席神探', badgeColor: '#eab308' },
];

export function getDetectiveRank(records: RecordsMap): DetectiveRankInfo {
  const completedTotal = MISSIONS.filter((m) => Boolean(records[m.id])).length;
  let idx = 0;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (completedTotal >= RANK_TIERS[i].min) idx = i;
  }
  const cur = RANK_TIERS[idx];
  const next = RANK_TIERS[idx + 1] || null;
  const progressPct = next
    ? Math.min(100, Math.round(((completedTotal - cur.min) / (next.min - cur.min)) * 100))
    : 100;

  return {
    level: cur.level,
    title: cur.title,
    badgeColor: cur.badgeColor,
    completedTotal,
    nextRankAt: next ? next.min : null,
    progressPct,
  };
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_case',
    title: '初試啼聲',
    desc: '完成任意 1 件校園委託案件',
    tier: 'bronze',
    iconKind: 'badge',
    check: (r) => Object.keys(r).length >= 1,
  },
  {
    id: 'flawless_eye',
    title: '零失誤神探',
    desc: '在任意 1 關中獲得 100 分滿分三星評價',
    tier: 'silver',
    iconKind: 'eye',
    check: (r) => Object.values(r).some((rec) => rec && rec.score >= 100),
  },
  {
    id: 'l04_master',
    title: '模組化架構師',
    desc: '全數破解第 4 章主線（M01～M06）',
    tier: 'silver',
    iconKind: 'code',
    check: (r) => ['M01', 'M02', 'M03', 'M04', 'M05', 'M06'].every((id) => Boolean(r[id as keyof RecordsMap])),
  },
  {
    id: 'l05_guardian',
    title: '1953 校園守護者',
    desc: '全數破解第 5 章媒體素養與反霸凌（M07～M12）',
    tier: 'silver',
    iconKind: 'shield',
    check: (r) => ['M07', 'M08', 'M09', 'M10', 'M11', 'M12'].every((id) => Boolean(r[id as keyof RecordsMap])),
  },
  {
    id: 'l06_grandmaster',
    title: '排序搜尋大師',
    desc: '全數破解第 6 章排序與二元搜尋（M13～M19）',
    tier: 'gold',
    iconKind: 'cards',
    check: (r) =>
      ['M13', 'M14', 'M15', 'M16', 'M17', 'M18', 'M19'].every((id) => Boolean(r[id as keyof RecordsMap])),
  },
  {
    id: 'truth_savior',
    title: '真相核心守護神',
    desc: '在校長室核心塔通關期末總驗收（M20）',
    tier: 'gold',
    iconKind: 'crown',
    check: (r) => Boolean(r.M20),
  },
  {
    id: 'side_explorer',
    title: '支線探秘者',
    desc: '完成任意 2 關選修進階支線（S01～S06）',
    tier: 'bronze',
    iconKind: 'compass',
    check: (r) =>
      ['S01', 'S02', 'S03', 'S04', 'S05', 'S06'].filter((id) => Boolean(r[id as keyof RecordsMap])).length >= 2,
  },
  {
    id: 'side_legend',
    title: '全支線收藏家',
    desc: '完成全部 6 關選修進階支線（S01～S06）',
    tier: 'gold',
    iconKind: 'spark',
    check: (r) => ['S01', 'S02', 'S03', 'S04', 'S05', 'S06'].every((id) => Boolean(r[id as keyof RecordsMap])),
  },
  {
    id: 'star_collector',
    title: '星辰收集家',
    desc: '累計收集 30 顆以上偵探星（★）',
    tier: 'silver',
    iconKind: 'star',
    check: (r) => Object.values(r).reduce((s, rec) => s + (rec?.stars || 0), 0) >= 30,
  },
  {
    id: 'grand_detective',
    title: '傳奇完美神探',
    desc: '完成全部 20 關主線且主線平均達 90 分以上',
    tier: 'legend',
    iconKind: 'trophy',
    check: (r) => {
      const mainIds = MISSIONS.filter((m) => m.type === 'MAIN').map((m) => m.id);
      if (!mainIds.every((id) => Boolean(r[id]))) return false;
      const avg = mainIds.reduce((s, id) => s + (r[id]?.score || 0), 0) / mainIds.length;
      return avg >= 90;
    },
  },
];

export function getUnlockedAchievementIds(records: RecordsMap): string[] {
  return ACHIEVEMENTS.filter((a) => a.check(records)).map((a) => a.id);
}
