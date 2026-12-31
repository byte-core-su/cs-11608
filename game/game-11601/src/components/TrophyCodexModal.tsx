import React, { useState, useEffect } from 'react';
import { Trophy, Users, X, Lock, CheckCircle2, Sparkles } from 'lucide-react';
import { ACHIEVEMENTS, CHARACTER_CODEX } from '../data/achievements';
import { getCharacterPortraitSrc } from '../data/avatars';
import { soundEngine } from '../utils/sound';

interface TrophyCodexModalProps {
  isOpen: boolean;
  onClose: () => void;
  unlockedAchievementIds: string[];
  initialTab?: 'achievements' | 'codex';
}

const TIER_LABEL: Record<string, { text: string; badge: string }> = {
  bronze: { text: '銅牌', badge: 'bg-orange-100 text-orange-800 border-orange-300' },
  silver: { text: '銀牌', badge: 'bg-sky-100 text-sky-800 border-sky-300' },
  gold: { text: '金牌', badge: 'bg-amber-100 text-amber-900 border-amber-400' },
  legend: { text: '傳說', badge: 'bg-indigo-100 text-indigo-800 border-indigo-400' },
};

export const TrophyCodexModal: React.FC<TrophyCodexModalProps> = ({
  isOpen,
  onClose,
  unlockedAchievementIds,
  initialTab = 'achievements',
}) => {
  const [tab, setTab] = useState<'achievements' | 'codex'>(initialTab);

  useEffect(() => {
    if (isOpen) setTab(initialTab);
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unlockedSet = new Set(unlockedAchievementIds);
  const pct = Math.round((unlockedSet.size / ACHIEVEMENTS.length) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="榮譽成就館與角色檔案庫"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cyber-panel w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-400 text-slate-900 shadow">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black tracking-wide">
                🏆 資安特勤局・榮譽成就館 ＆ 角色檔案庫
              </h3>
              <p className="text-xs text-blue-100">
                已解鎖 {unlockedSet.size} / {ACHIEVEMENTS.length} 項榮譽成就（{pct}%）｜收錄 {CHARACTER_CODEX.length} 位學園角色立繪
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('click');
              onClose();
            }}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between flex-wrap gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playSfx('switch');
                setTab('achievements');
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs md:text-sm font-black transition cursor-pointer ${
                tab === 'achievements'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-400'
              }`}
            >
              <Trophy className="w-4 h-4" />
              榮譽成就牆 ({unlockedSet.size}/{ACHIEVEMENTS.length})
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playSfx('switch');
                setTab('codex');
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs md:text-sm font-black transition cursor-pointer ${
                tab === 'codex'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-400'
              }`}
            >
              <Users className="w-4 h-4" />
              學園角色圖鑑 ({CHARACTER_CODEX.length})
            </button>
          </div>

          {tab === 'achievements' && (
            <div className="flex items-center gap-2 text-xs font-extrabold text-blue-700">
              <span>總達成率</span>
              <div className="w-28 h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div
                  style={{ width: `${pct}%` }}
                  className="h-full bg-gradient-to-r from-amber-400 to-blue-600 transition-all duration-500"
                />
              </div>
              <span>{pct}%</span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#f8fbff]">
          {tab === 'achievements' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = unlockedSet.has(ach.id);
                const tier = TIER_LABEL[ach.tier];
                return (
                  <div
                    key={ach.id}
                    className={`p-4 rounded-2xl border-2 flex items-center gap-3.5 transition ${
                      unlocked
                        ? 'bg-white border-amber-400 shadow-md shadow-amber-200/40'
                        : 'bg-slate-100/80 border-slate-200 opacity-75'
                    }`}
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center text-2xl shrink-0 ${
                        unlocked
                          ? 'bg-gradient-to-br from-amber-100 to-yellow-200 border-amber-400 shadow-inner'
                          : 'bg-slate-200 border-slate-300 grayscale'
                      }`}
                    >
                      {unlocked ? ach.icon : <Lock className="w-5 h-5 text-slate-400" />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-black text-sm text-slate-800">{ach.title}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${tier.badge}`}
                        >
                          {tier.text}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{ach.description}</p>
                      <div className="mt-1.5 text-[11px] font-extrabold">
                        {unlocked ? (
                          <span className="text-emerald-600 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            已解鎖榮譽徽章
                          </span>
                        ) : (
                          <span className="text-slate-400">尚未解鎖</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CHARACTER_CODEX.map((ch) => (
                <div
                  key={ch.id}
                  className="p-4 rounded-2xl bg-white border-2 border-blue-100 hover:border-blue-400 shadow-xs transition flex gap-3.5 items-start"
                >
                  <div className="w-20 h-20 rounded-2xl border-2 border-blue-400 bg-sky-50 overflow-hidden shrink-0 shadow-sm">
                    <img
                      src={getCharacterPortraitSrc(ch.id)}
                      alt={ch.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-sm font-black text-slate-800">{ch.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[10px] font-extrabold text-blue-700">
                        {ch.chapter}
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-amber-700 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      {ch.title}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{ch.bio}</p>
                    <div className="text-[11px] text-blue-800 font-bold bg-blue-50/80 px-2.5 py-1 rounded-lg border border-blue-100">
                      {ch.quote}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
