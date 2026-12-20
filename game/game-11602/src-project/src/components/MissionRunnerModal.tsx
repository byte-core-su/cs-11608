import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { MissionMeta } from '../types/game';
import { getPixelAvatarUrl } from '../utils/pixelAvatar';
import { soundFX } from '../utils/soundManager';
import { BossEncounterSplash, InkStampOverlay } from './GameFeelFX';
import type { PuzzleCompletionPayload } from '../puzzles/L04Puzzles';
import { ArrowRight, Award, BookOpen, CheckCircle2, Cloud, Loader2, Sparkles, X } from 'lucide-react';

const L04PuzzleRouter = lazy(() =>
  import('../puzzles/L04Puzzles').then((m) => ({ default: m.L04PuzzleRouter }))
);
const L05PuzzleRouter = lazy(() =>
  import('../puzzles/L05Puzzles').then((m) => ({ default: m.L05PuzzleRouter }))
);
const L06PuzzleRouter = lazy(() =>
  import('../puzzles/L06Puzzles').then((m) => ({ default: m.L06PuzzleRouter }))
);

interface MissionRunnerModalProps {
  mission: MissionMeta | null;
  onClose: () => void;
  onFinishMission: (
    mission: MissionMeta,
    score: number,
    stars: 1 | 2 | 3,
    durationSec: number,
    wrongTags: string[]
  ) => Promise<{ syncedToCloud: boolean; message: string }>;
  onGoNextMission?: (current: MissionMeta) => void;
}

export const MissionRunnerModal: React.FC<MissionRunnerModalProps> = ({
  mission,
  onClose,
  onFinishMission,
  onGoNextMission,
}) => {
  const [phase, setPhase] = useState<'DIALOGUE' | 'PUZZLE' | 'DEBRIEF'>('DIALOGUE');
  const [showBossIntro, setShowBossIntro] = useState(false);
  const [dlgIdx, setDlgIdx] = useState(0);
  const [typedLen, setTypedLen] = useState(0);
  const [finalResult, setFinalResult] = useState<{
    score: number;
    stars: 1 | 2 | 3;
    durationSec: number;
    syncMsg: string;
    syncedToCloud: boolean;
  } | null>(null);

  const startTimeRef = useRef<number>(Date.now());
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bodyScrollRef.current?.scrollTo({ top: 0 });
  }, [mission, phase]);

  useEffect(() => {
    if (mission) {
      setPhase('DIALOGUE');
      setShowBossIntro(false);
      setDlgIdx(0);
      setTypedLen(0);
      setFinalResult(null);
      startTimeRef.current = Date.now();
    }
  }, [mission]);

  const currentLine = mission
    ? mission.introDialogues[dlgIdx] || mission.introDialogues[0]
    : null;
  const fullText = currentLine?.text || '';
  const isTyping = phase === 'DIALOGUE' && typedLen < fullText.length;

  useEffect(() => {
    if (phase !== 'DIALOGUE' || !currentLine) return;
    setTypedLen(0);
    const interval = window.setInterval(() => {
      setTypedLen((prev) => {
        if (prev >= currentLine.text.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 22);
    return () => window.clearInterval(interval);
  }, [phase, dlgIdx, currentLine]);

  const enterPuzzlePhase = () => {
    if (mission?.id === 'M20') {
      soundFX.playBossIntro();
      setShowBossIntro(true);
    } else {
      soundFX.play('bookOpen');
    }
    setPhase('PUZZLE');
  };

  const advanceDialogue = () => {
    if (!mission || !currentLine) return;
    if (typedLen < currentLine.text.length) {
      soundFX.play('click', 0.25);
      setTypedLen(currentLine.text.length);
      return;
    }
    soundFX.play('click');
    if (dlgIdx + 1 < mission.introDialogues.length) {
      setDlgIdx(dlgIdx + 1);
    } else {
      enterPuzzlePhase();
    }
  };

  const advanceDialogueRef = useRef<() => void>(() => {});
  advanceDialogueRef.current = advanceDialogue;

  useEffect(() => {
    if (!mission || phase !== 'DIALOGUE') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        advanceDialogueRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mission, phase]);

  if (!mission || !currentLine) return null;

  // Dynamic dialogue mood expression badge (《OMORI / Pokémon》 style)
  const dialogueMood = /危機|糟糕|霸凌|病毒|恐怖|假|觸法|警報/.test(currentLine.text)
    ? { icon: '⚡', label: '警急', bg: 'bg-[#dc2626] text-white' }
    : /恭喜|太棒|歡迎|厲害|成功|守護|微笑/.test(currentLine.text)
    ? { icon: '✨', label: '振奮', bg: 'bg-[#16a34a] text-white' }
    : /？|思考|比較|步驟|演算法|原理|副程式/.test(currentLine.text)
    ? { icon: '💡', label: '推理', bg: 'bg-[#d97706] text-white' }
    : { icon: '💬', label: '委託', bg: 'bg-[#6b3e26] text-[#fef3c7]' };

  const handlePuzzleComplete = async (payload: PuzzleCompletionPayload) => {
    const durationSec = Math.max(5, Math.round((Date.now() - startTimeRef.current) / 1000));
    const stars: 1 | 2 | 3 = payload.score >= 90 ? 3 : payload.score >= 75 ? 2 : 1;

    soundFX.play('confirm');
    try {
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }

    setFinalResult({
      score: payload.score,
      stars,
      durationSec,
      syncMsg: '正在寫入偵探委託手札...',
      syncedToCloud: false,
    });
    setPhase('DEBRIEF');

    const syncRes = await onFinishMission(
      mission,
      payload.score,
      stars,
      durationSec,
      payload.wrongTags
    );
    setFinalResult((prev) =>
      prev
        ? {
            ...prev,
            syncMsg: syncRes.message,
            syncedToCloud: syncRes.syncedToCloud,
          }
        : null
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#241409]/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-2xl rpg-panel overflow-hidden flex flex-col max-h-[94vh]">
        {/* Wooden Plaque Header */}
        <div className="px-4 py-3 rpg-wood-bar flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`px-2.5 py-0.5 rounded font-black text-xs shrink-0 border ${
                mission.type === 'SIDE'
                  ? 'bg-[#f59e0b] text-[#2c1810] border-[#fef3c7]'
                  : 'bg-[#16a34a] text-white border-[#bbf7d0]'
              }`}
            >
              {mission.type === 'SIDE' ? `⭐ ${mission.id}` : mission.id}
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold text-[#fffbeb] truncate">
                {mission.title}
              </h2>
              <p className="text-[11px] text-[#f5dec0] truncate">
                {mission.chapter}（{mission.textbookPages}）
              </p>
            </div>
          </div>

          {/* 3-Step Indicator */}
          <div className="hidden md:flex items-center gap-1.5 text-[11px] font-extrabold">
            <span
              className={`px-2 py-0.5 rounded ${
                phase === 'DIALOGUE'
                  ? 'bg-[#fcd34d] text-[#2c1810]'
                  : 'bg-[#3c210f]/70 text-[#d6b892]'
              }`}
            >
              1. 現場委託
            </span>
            <span className="text-[#d9a066]">➔</span>
            <span
              className={`px-2 py-0.5 rounded ${
                phase === 'PUZZLE'
                  ? 'bg-[#fcd34d] text-[#2c1810]'
                  : 'bg-[#3c210f]/70 text-[#d6b892]'
              }`}
            >
              2. 機關解謎
            </span>
            <span className="text-[#d9a066]">➔</span>
            <span
              className={`px-2 py-0.5 rounded ${
                phase === 'DEBRIEF'
                  ? 'bg-[#16a34a] text-white'
                  : 'bg-[#3c210f]/70 text-[#d6b892]'
              }`}
            >
              3. 手札復盤
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#3c210f] hover:bg-[#7f1d1d] text-[#fef3c7] border border-[#b8824c] cursor-pointer shrink-0"
            title="返回校園地圖"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Parchment Body */}
        <div ref={bodyScrollRef} className="p-4 sm:p-6 overflow-y-auto flex-1 text-[#3b2314]">
          {phase === 'DIALOGUE' && (
            <div className="space-y-4 py-2 select-none">
              <div
                role="button"
                tabIndex={0}
                onClick={advanceDialogue}
                className="rpg-dialog-box rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5 cursor-pointer transition hover:brightness-[1.01] relative group"
              >
                {/* Top-Right Subtle RPG Skip Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    enterPuzzlePhase();
                  }}
                  className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#efe0c2] hover:bg-[#e3cca1] border border-[#b88b58] text-[11px] font-extrabold text-[#5c381e] transition cursor-pointer"
                >
                  ⏭ 跳過劇情
                </button>

                {/* NPC Pixel Portrait with Expressive Mood Badge & Bounce Entrance */}
                <div key={`${mission.id}-${dlgIdx}`} className="shrink-0 flex flex-col items-center relative portrait-pop">
                  <div className="relative">
                    <img
                      src={getPixelAvatarUrl(currentLine.avatarSeed, 'f3e3c3')}
                      alt={currentLine.speaker}
                      className="w-24 h-24 rounded-xl border-3 border-[#6b3e26] bg-[#f3e3c3] pixelated shadow-md"
                    />
                    <span
                      className={`absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full text-[10px] font-black shadow border border-[#fffbeb] ${dialogueMood.bg}`}
                    >
                      {dialogueMood.icon} {dialogueMood.label}
                    </span>
                  </div>
                  <div className="mt-2 flex gap-1">
                    {mission.introDialogues.map((_, i) => (
                      <span
                        key={i}
                        className={`h-1.5 rounded-full transition-all ${
                          i === dlgIdx ? 'w-4 bg-[#b45309]' : 'w-1.5 bg-[#d6b892]'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Classic RPG Speech Area */}
                <div className="flex-1 w-full flex flex-col justify-between min-h-[132px]">
                  <div>
                    <div className="inline-flex items-center gap-2 mb-2.5">
                      <span className="px-3 py-0.5 rounded-md bg-[#6b3e26] text-[#fffbeb] text-xs sm:text-sm font-black tracking-wide shadow-xs">
                        {currentLine.speaker}
                      </span>
                      {currentLine.roleTitle && (
                        <span className="text-xs text-[#9a5b13] font-extrabold">
                          ｜{currentLine.roleTitle}
                        </span>
                      )}
                    </div>

                    <p className="text-sm sm:text-base text-[#2c1810] leading-relaxed font-bold pr-2 min-h-[56px]">
                      {currentLine.text.slice(0, typedLen)}
                      {isTyping && (
                        <span className="inline-block w-2 h-4 ml-0.5 align-middle bg-[#b45309] animate-pulse" />
                      )}
                    </p>
                  </div>

                  <div className="pt-3 flex items-center justify-between border-t border-[#e2c799] mt-2">
                    <span className="text-[11px] font-semibold text-[#8c6b48]">
                      點擊對話框或按{' '}
                      <kbd className="px-1.5 py-0.5 rounded bg-[#efe0c2] border border-[#c89d6c] text-[#4a2e16] font-mono">
                        Space
                      </kbd>{' '}
                      繼續
                    </span>

                    {isTyping ? (
                      <span className="text-xs font-extrabold text-[#b45309]">顯示全部 ▾</span>
                    ) : dlgIdx + 1 < mission.introDialogues.length ? (
                      <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-[#b45309] animate-bounce">
                        <span>繼續</span>
                        <span>▼</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#16a34a] border-b-3 border-[#14532d] text-white font-extrabold text-xs sm:text-sm shadow group-hover:scale-105 transition">
                        <span>🔍 展開現場調查</span>
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {phase === 'PUZZLE' && (
            <Suspense
              fallback={
                <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#5c381e]">
                  <Loader2 className="w-7 h-7 animate-spin text-[#b45309]" />
                  <span className="text-sm font-extrabold">正在開啟現場調查機關...</span>
                </div>
              }
            >
              {mission.category === 'L04_CODE' && (
                <L04PuzzleRouter missionId={mission.id} onComplete={handlePuzzleComplete} />
              )}
              {mission.category === 'L05_SOCIAL' && (
                <L05PuzzleRouter missionId={mission.id} onComplete={handlePuzzleComplete} />
              )}
              {(mission.category === 'L06_ALGO' || mission.category === 'M20_BOSS') && (
                <L06PuzzleRouter missionId={mission.id} onComplete={handlePuzzleComplete} />
              )}
            </Suspense>
          )}

          {phase === 'DEBRIEF' && finalResult && (
            <div className="space-y-4">
              {/* Warm Parchment & Wax Seal Score Banner */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-[#fef9ee] to-[#f4e3c1] border-3 border-[#16a34a] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#dcfce7] border-2 border-[#16a34a] flex items-center justify-center text-[#15803d]">
                    <Award className="w-9 h-9" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-[#15803d]">🎉 委託破案結算</div>
                    <div className="text-2xl sm:text-3xl font-black text-[#2c1810] flex items-center gap-3">
                      <span>{finalResult.score} 分</span>
                      <span className="text-[#d97706] text-xl tracking-widest">
                        {'★'.repeat(finalResult.stars)}
                        {'☆'.repeat(3 - finalResult.stars)}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#6e4b2b] mt-0.5">
                      調查耗時：{finalResult.durationSec} 秒
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <InkStampOverlay label="CASE CLOSED" sublabel="委託破案歸檔" color="emerald" />
                  <div className="px-3.5 py-1.5 rounded-xl bg-[#fffdf9] border-2 border-[#cfa977] text-xs flex items-center gap-2">
                    <Cloud
                      className={`w-4 h-4 ${
                        finalResult.syncedToCloud ? 'text-[#16a34a]' : 'text-[#d97706]'
                      }`}
                    />
                    <span className="text-[#3b2314] font-bold">{finalResult.syncMsg}</span>
                  </div>
                </div>
              </div>

              {/* Detective Notebook Textbook Review Card */}
              <div className="p-4 sm:p-5 rounded-2xl parchment-card space-y-3">
                <div className="flex items-center justify-between border-b border-[#e2c799] pb-2">
                  <h3 className="text-sm font-black text-[#5c381e] flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#b45309]" />
                    <span>偵探手札復盤筆記（對應 {mission.textbookPages}）</span>
                  </h3>
                  <span className="text-xs font-bold text-[#8c6b48]">{mission.chapter}</span>
                </div>

                {mission.keyFormulaOrRule && (
                  <div className="p-2.5 rounded-xl bg-[#fef3c7] border-2 border-[#f59e0b] text-xs font-extrabold text-[#78350f] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#d97706] shrink-0" />
                    <span>破案口訣：{mission.keyFormulaOrRule}</span>
                  </div>
                )}

                <ul className="space-y-2 text-xs sm:text-sm text-[#2c1810] font-medium leading-relaxed">
                  {mission.reviewPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#16a34a] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#efe0c2] hover:bg-[#e3cca1] border-2 border-[#b88b58] text-[#4a2e16] font-extrabold text-sm cursor-pointer"
                >
                  返回校園繼續探索
                </button>
                {onGoNextMission && (
                  <button
                    type="button"
                    onClick={() => onGoNextMission(mission)}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] border-b-4 border-[#14532d] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow cursor-pointer"
                  >
                    <span>前往下一件委託</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* M20 Final Boss Split-Screen Encounter Splash */}
      {showBossIntro && <BossEncounterSplash onComplete={() => setShowBossIntro(false)} />}
    </div>
  );
};
