import React from 'react';
import { RecordsMap } from '../types/game';
import {
  ACHIEVEMENTS,
  AchievementDef,
  getDetectiveRank,
  getUnlockedAchievementIds,
} from '../utils/achievements';
import { Award, Lock, Trophy, X } from 'lucide-react';

interface AchievementModalProps {
  isOpen: boolean;
  studentName: string;
  records: RecordsMap;
  onClose: () => void;
}

const MedalSvg: React.FC<{ kind: AchievementDef['iconKind']; tier: AchievementDef['tier']; unlocked: boolean }> = ({
  kind,
  tier,
  unlocked,
}) => {
  const fillMap = {
    bronze: '#d97706',
    silver: '#0284c7',
    gold: '#eab308',
    legend: '#9333ea',
  };
  const bg = unlocked ? fillMap[tier] : '#cbb28c';
  const stroke = unlocked ? '#3c210f' : '#8c6b48';
  const glyph = {
    badge: '偵',
    eye: '百',
    code: '碼',
    shield: '盾',
    cards: '牌',
    crown: '冠',
    compass: '探',
    spark: '秘',
    star: '★',
    trophy: '神',
  }[kind];

  return (
    <svg width="44" height="44" viewBox="0 0 44 44" className="shrink-0 drop-shadow-xs" aria-hidden="true">
      <polygon points="15,32 10,43 18,39 22,43 22,32" fill={unlocked ? '#dc2626' : '#a89070'} />
      <polygon points="29,32 34,43 26,39 22,43 22,32" fill={unlocked ? '#b91c1c' : '#8c765a'} />
      <circle cx="22" cy="20" r="15" fill={bg} stroke={stroke} strokeWidth="2.5" />
      <circle cx="22" cy="20" r="11" fill="none" stroke={unlocked ? '#fef08a' : '#e2d1b5'} strokeWidth="1.5" strokeDasharray="3 2" />
      <text
        x="22"
        y="25"
        textAnchor="middle"
        fontSize="13"
        fontWeight="900"
        fill={unlocked ? '#fffbeb' : '#7a5638'}
      >
        {unlocked ? glyph : '?'}
      </text>
    </svg>
  );
};

export const AchievementModal: React.FC<AchievementModalProps> = ({
  isOpen,
  studentName,
  records,
  onClose,
}) => {
  if (!isOpen) return null;

  const rank = getDetectiveRank(records);
  const unlockedSet = new Set(getUnlockedAchievementIds(records));

  return (
    <div
      className="fixed inset-0 z-50 bg-[#241409]/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] rounded-2xl rpg-panel overflow-hidden flex flex-col text-[#3b2314]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Wooden Header */}
        <div className="px-5 py-3.5 rpg-wood-bar flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-[#fcd34d]" />
            <div>
              <h3 className="text-base font-black text-[#fffbeb]">
                🏆 偵探榮譽勳章陳列室
              </h3>
              <p className="text-[11px] text-[#f5dec0]">
                {studentName} 的偵探階級與 Steam 風格收藏成就（已解鎖 {unlockedSet.size} / {ACHIEVEMENTS.length} 枚）
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#3c210f] hover:bg-[#7f1d1d] text-[#fef3c7] border border-[#b8824c] cursor-pointer"
            title="關閉勳章室 (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 bg-[#fdf6e7]">
          {/* Detective Rank Showcase */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#fef9ee] via-[#f5e6c8] to-[#fef3c7] border-2 border-[#d9a066] flex flex-col sm:flex-row items-center gap-4 shadow-xs">
            <div
              className="w-16 h-16 rounded-2xl border-3 border-[#5c381e] flex flex-col items-center justify-center text-[#fffbeb] shadow-md shrink-0"
              style={{ backgroundColor: rank.badgeColor }}
            >
              <Award className="w-7 h-7 text-[#fef08a]" />
              <span className="text-[10px] font-black">Lv.{rank.level}</span>
            </div>
            <div className="flex-1 w-full text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-[#7a5638]">目前偵探階級</span>
                  <h4 className="text-lg font-black text-[#2c1810]">{rank.title}</h4>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#fffdf8] border border-[#cfa977] text-xs font-extrabold text-[#5c381e]">
                  累計完成 {rank.completedTotal} / 26 件委託
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#e2c799] border border-[#b88b58] overflow-hidden mt-2">
                <div
                  className="h-full bg-gradient-to-r from-[#d97706] via-[#f59e0b] to-[#16a34a] transition-all duration-500"
                  style={{ width: `${rank.progressPct}%` }}
                />
              </div>
              <div className="text-[11px] font-bold text-[#6e4b2b] mt-1">
                {rank.nextRankAt !== null
                  ? `距離下一階級還差 ${Math.max(0, rank.nextRankAt - rank.completedTotal)} 件委託！`
                  : '🌟 已晉升最高榮譽「傳說首席神探」階級！'}
              </div>
            </div>
          </div>

          {/* 10 Collectible Medals Grid */}
          <div className="grid sm:grid-cols-2 gap-2.5">
            {ACHIEVEMENTS.map((a) => {
              const unlocked = unlockedSet.has(a.id);
              return (
                <div
                  key={a.id}
                  className={`p-3 rounded-xl border-2 flex items-center gap-3 transition ${
                    unlocked
                      ? 'bg-[#fffdf8] border-[#d97706] shadow-xs'
                      : 'bg-[#f3e5c9]/75 border-[#cfa977] opacity-75'
                  }`}
                >
                  <MedalSvg kind={a.iconKind} tier={a.tier} unlocked={unlocked} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs sm:text-sm font-black text-[#2c1810] truncate">
                        {a.title}
                      </span>
                      {unlocked ? (
                        <span className="px-1.5 py-0.5 rounded bg-[#dcfce7] text-[#166534] border border-[#4ade80] text-[10px] font-black shrink-0">
                          已解鎖
                        </span>
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-[#8c6b48] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#6e4b2b] mt-0.5 leading-snug">{a.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
