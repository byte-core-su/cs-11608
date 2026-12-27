import React, { useMemo, useState } from 'react';
import { MISSIONS } from '../data/missions';
import { MissionMeta, RecordsMap, TeacherConfig } from '../types/game';
import { getMissionStatus } from '../utils/missionUnlock';
import { soundFX } from '../utils/soundManager';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  Lock,
  Navigation,
  Printer,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';

interface DetectiveNotebookModalProps {
  isOpen: boolean;
  studentLabel?: string;
  records: RecordsMap;
  teacherConfig: TeacherConfig;
  onOpenCertificate?: () => void;
  onClose: () => void;
  onJumpToMission: (mission: MissionMeta) => void;
}

export const DetectiveNotebookModal: React.FC<DetectiveNotebookModalProps> = ({
  isOpen,
  studentLabel,
  records,
  teacherConfig,
  onOpenCertificate,
  onClose,
  onJumpToMission,
}) => {
  const [tab, setTab] = useState<'ALL' | 'L04' | 'L05' | 'L06' | 'SIDE'>('ALL');

  const summary = useMemo(() => {
    const mainMissions = MISSIONS.filter((m) => m.type === 'MAIN');
    const sideMissions = MISSIONS.filter((m) => m.type === 'SIDE');
    const mainDone = mainMissions.filter((m) => Boolean(records[m.id]));
    const sideDone = sideMissions.filter((m) => Boolean(records[m.id]));
    const allDone = MISSIONS.filter((m) => Boolean(records[m.id]));
    const totalStars = allDone.reduce((sum, m) => sum + (records[m.id]?.stars || 0), 0);
    const avgScore =
      mainDone.length > 0
        ? Math.round(
            mainDone.reduce((sum, m) => sum + (records[m.id]?.score || 0), 0) / mainDone.length
          )
        : 0;

    const wrongTagCounts = new Map<string, number>();
    const tagToMission = new Map<string, MissionMeta>();
    for (const m of allDone) {
      const tags = records[m.id]?.wrongTags || [];
      for (const t of tags) {
        const clean = t.trim();
        if (!clean) continue;
        wrongTagCounts.set(clean, (wrongTagCounts.get(clean) || 0) + 1);
        if (!tagToMission.has(clean)) tagToMission.set(clean, m);
      }
    }
    const topWeakTags = Array.from(wrongTagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag]) => ({ tag, mission: tagToMission.get(tag) || null }));

    return {
      completedCount: allDone.length,
      mainDoneCount: mainDone.length,
      sideDoneCount: sideDone.length,
      totalStars,
      maxStars: MISSIONS.length * 3,
      avgScore,
      topWeakTags,
    };
  }, [records]);

  if (!isOpen) return null;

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
      className="print-notebook-backdrop fixed inset-0 z-50 bg-[#241409]/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="print-notebook-sheet w-full max-w-4xl max-h-[90vh] rounded-2xl rpg-panel journal-open-anim overflow-hidden flex flex-col text-[#2a170c]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Wooden Header */}
        <div className="px-5 py-3.5 rpg-wood-bar flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-5 h-5 text-[#fcd34d] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-base font-black text-[#fffbeb] truncate">
                📓 偵探手札：課本重點復盤筆記本
              </h3>
              <p className="text-[11px] text-[#f5dec0] truncate">
                {studentLabel ? `${studentLabel}｜` : ''}
                已解鎖收錄 {summary.completedCount} / {MISSIONS.length} 份破案觀念筆記（段考前可隨時翻閱或列印複習）
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 no-print">
            {onOpenCertificate && (
              <button
                type="button"
                onClick={() => {
                  soundFX.play('click');
                  onClose();
                  onOpenCertificate();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#277c52] hover:brightness-110 text-[#fffbeb] border border-[#86efac]/70 text-xs font-extrabold cursor-pointer transition"
                title="下載專屬偵探結業證書 PNG 與成績 CSV"
              >
                <span>🎓 證書 PNG</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundFX.play('bookOpen');
                window.print();
              }}
              className="px-3 py-1.5 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white border border-[#fde68a] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              title="列印或另存為 PDF 段考複習手札"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">列印 / 存 PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-[#3c210f] hover:bg-[#7f1d1d] text-[#fef3c7] border border-[#b8824c] cursor-pointer"
              title="關閉筆記本 (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Chapter Filter Tabs */}
        <div className="no-print px-4 py-2.5 bg-[#ead5b0] border-b-2 border-[#c89d6c] flex items-center gap-1.5 overflow-x-auto shrink-0">
          {[
            { id: 'ALL', label: `全部筆記 (${summary.completedCount}/${MISSIONS.length})` },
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

        {/* Learning Portfolio Summary + Notes Grid */}
        <div className="print-notebook-body p-4 overflow-y-auto flex-1 space-y-3 bg-[#fdf6e7]">
          {/* Learning Stats & Weakness Review Card */}
          <div className="rounded-xl p-3.5 bg-[#fffaf0] border-2 border-[#d9a066] space-y-2.5 break-inside-avoid">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="p-2 rounded-lg bg-[#f5e6c8]/70 border border-[#d9a066]/60">
                <div className="text-[10px] font-bold text-[#7a5638]">主線進度</div>
                <div className="text-sm font-black text-[#15803d]">{summary.mainDoneCount} / 20</div>
              </div>
              <div className="p-2 rounded-lg bg-[#f5e6c8]/70 border border-[#d9a066]/60">
                <div className="text-[10px] font-bold text-[#7a5638]">支線榮譽</div>
                <div className="text-sm font-black text-[#b45309]">{summary.sideDoneCount} / 6</div>
              </div>
              <div className="p-2 rounded-lg bg-[#f5e6c8]/70 border border-[#d9a066]/60">
                <div className="text-[10px] font-bold text-[#7a5638]">主線平均分</div>
                <div className="text-sm font-black text-[#2c1810]">
                  {summary.mainDoneCount > 0 ? `${summary.avgScore} 分` : '—'}
                </div>
              </div>
              <div className="p-2 rounded-lg bg-[#f5e6c8]/70 border border-[#d9a066]/60">
                <div className="text-[10px] font-bold text-[#7a5638]">累計偵探星</div>
                <div className="text-sm font-black text-[#d97706]">
                  ★ {summary.totalStars} / {summary.maxStars}
                </div>
              </div>
            </div>

            {summary.mainDoneCount === 20 && (
              <div className="px-3 py-2 rounded-lg bg-gradient-to-r from-[#fef3c7] to-[#dcfce7] border-2 border-[#16a34a] text-xs font-black text-[#14532d] flex items-center justify-center gap-2">
                <Trophy className="w-4 h-4 text-[#d97706] shrink-0" />
                <span>🏆 恭喜全數破解 20 件必學主線委託！榮獲「11602 校園數位偵探社榮譽結業徽章」</span>
                <Award className="w-4 h-4 text-[#16a34a] shrink-0" />
              </div>
            )}

            {summary.topWeakTags.length > 0 && (
              <div className="pt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="inline-flex items-center gap-1 font-extrabold text-[#9a3412]">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#d97706]" />
                  <span>🔥 弱點復仇重練（點擊直達原關，滿分即消除弱點）：</span>
                </span>
                {summary.topWeakTags.map(({ tag, mission }) =>
                  mission ? (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        soundFX.play('portal');
                        onClose();
                        onJumpToMission(mission);
                      }}
                      className="no-print px-2.5 py-0.5 rounded-full bg-[#fef3c7] hover:bg-[#f59e0b] border border-[#d97706] text-[#78350f] hover:text-white font-extrabold transition cursor-pointer"
                      title={`點擊直達 ${mission.id}《${mission.title}》復仇重練`}
                    >
                      ⚔️ {tag}（{mission.id}）
                    </button>
                  ) : (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-full bg-[#fef3c7] border border-[#f59e0b] text-[#78350f] font-bold"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            )}
          </div>

          {filtered.map((m) => {
            const rec = records[m.id];
            const st = getMissionStatus(m, records, teacherConfig);

            return (
              <div
                key={m.id}
                className={`rounded-xl p-4 border-2 transition break-inside-avoid ${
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
                      {rec.score < 100 && (
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.play('portal');
                            onClose();
                            onJumpToMission(m);
                          }}
                          className="no-print px-2 py-0.5 rounded-md bg-[#fef3c7] hover:bg-[#f59e0b] border border-[#d97706] text-[#92400e] hover:text-white text-[11px] font-extrabold transition cursor-pointer"
                          title="重練挑戰滿分並清除弱點標籤"
                        >
                          ⚔️ 復仇重練
                        </button>
                      )}
                    </div>
                  ) : st.unlocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.play('portal');
                        onClose();
                        onJumpToMission(m);
                      }}
                      className="no-print px-2.5 py-1 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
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
