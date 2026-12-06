import React, { useState } from 'react';
import { MISSIONS } from '../data/missions';
import { MissionMeta, RecordsMap, TeacherConfig } from '../types/game';
import { getMissionStatus } from '../utils/missionUnlock';
import { soundFX } from '../utils/soundManager';
import { BookOpen, CheckCircle2, Lock, Navigation, Sparkles, X } from 'lucide-react';

interface DetectiveNotebookModalProps {
  isOpen: boolean;
  records: RecordsMap;
  teacherConfig: TeacherConfig;
  onClose: () => void;
  onJumpToMission: (mission: MissionMeta) => void;
}

export const DetectiveNotebookModal: React.FC<DetectiveNotebookModalProps> = ({
  isOpen,
  records,
  teacherConfig,
  onClose,
  onJumpToMission,
}) => {
  const [tab, setTab] = useState<'ALL' | 'L04' | 'L05' | 'L06' | 'SIDE'>('ALL');

  if (!isOpen) return null;

  const completedCount = MISSIONS.filter((m) => Boolean(records[m.id])).length;

  const filtered = MISSIONS.filter((m) => {
    if (tab === 'ALL') return true;
    if (tab === 'SIDE') return m.type === 'SIDE';
    if (tab === 'L04') return m.type === 'MAIN' && m.category === 'L04_CODE';
    if (tab === 'L05') return m.type === 'MAIN' && m.category === 'L05_SOCIAL';
    if (tab === 'L06')
      return m.type === 'MAIN' && (m.category === 'L06_ALGO' || m.category === 'M20_BOSS');
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-[#241409]/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] rounded-2xl rpg-panel overflow-hidden flex flex-col text-[#3b2314]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Wooden Header */}
        <div className="px-5 py-3.5 rpg-wood-bar flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#fcd34d]" />
            <div>
              <h3 className="text-base font-black text-[#fffbeb]">
                📓 偵探手札：課本重點復盤筆記本
              </h3>
              <p className="text-[11px] text-[#f5dec0]">
                已解鎖收錄 {completedCount} / {MISSIONS.length} 份破案觀念筆記（段考前可隨時翻閱複習）
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#3c210f] hover:bg-[#7f1d1d] text-[#fef3c7] border border-[#b8824c] cursor-pointer"
            title="關閉筆記本 (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Chapter Filter Tabs */}
        <div className="px-4 py-2.5 bg-[#ead5b0] border-b-2 border-[#c89d6c] flex items-center gap-1.5 overflow-x-auto shrink-0">
          {[
            { id: 'ALL', label: `全部筆記 (${completedCount}/${MISSIONS.length})` },
            { id: 'L04', label: '第 4 章 模組化與副程式' },
            { id: 'L05', label: '第 5 章 媒體與社會議題' },
            { id: 'L06', label: '第 6 章 演算法與期末塔' },
            { id: 'SIDE', label: '⭐ 選修進階支線' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundFX.play('click');
                setTab(t.id as typeof tab);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-extrabold shrink-0 cursor-pointer transition ${
                tab === t.id
                  ? 'bg-[#5c381e] text-[#fffbeb] shadow-xs'
                  : 'bg-[#fffaf0] text-[#5c381e] border border-[#cfa977] hover:bg-[#f5e6c8]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Notes Grid */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3 bg-[#fdf6e7]">
          {filtered.map((m) => {
            const rec = records[m.id];
            const st = getMissionStatus(m, records, teacherConfig);

            return (
              <div
                key={m.id}
                className={`rounded-xl p-4 border-2 transition ${
                  rec
                    ? 'bg-[#fffdf8] border-[#16a34a]/60 shadow-xs'
                    : 'bg-[#f4e7cd]/70 border-[#cfa977]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-black ${
                        m.type === 'SIDE'
                          ? 'bg-[#fef3c7] text-[#92400e] border border-[#f59e0b]'
                          : 'bg-[#e6f4ea] text-[#166534] border border-[#4ade80]'
                      }`}
                    >
                      {m.id}
                    </span>
                    <h4 className="text-sm font-black text-[#2c1810]">{m.title}</h4>
                    <span className="text-[11px] font-bold text-[#7a5638]">（{m.textbookPages}）</span>
                  </div>

                  {rec ? (
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#15803d]">
                      <span>{rec.score} 分</span>
                      <span className="text-[#d97706]">
                        {'★'.repeat(rec.stars)}
                        {'☆'.repeat(3 - rec.stars)}
                      </span>
                    </div>
                  ) : st.unlocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.play('portal');
                        onClose();
                        onJumpToMission(m);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>前往破案解鎖筆記</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8c6b48]">
                      <Lock className="w-3 h-3" />
                      <span>尚未開放</span>
                    </span>
                  )}
                </div>

                {rec ? (
                  <div className="space-y-2">
                    {m.keyFormulaOrRule && (
                      <div className="px-3 py-1.5 rounded-lg bg-[#fef3c7] border border-[#f59e0b] text-xs font-extrabold text-[#78350f] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#d97706] shrink-0" />
                        <span>口訣：{m.keyFormulaOrRule}</span>
                      </div>
                    )}
                    <ul className="space-y-1 text-xs text-[#3b2314] leading-relaxed">
                      {m.reviewPoints.map((pt, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16a34a] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="text-xs text-[#7a5638] italic">
                    🔒 完成 {m.id}《{m.title}》後，將自動解鎖完整課本重點與破案口訣收錄於此！
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
