import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { MissionMeta } from '../types/game';
import { getPixelAvatarUrl } from '../utils/pixelAvatar';
import { soundFX } from '../utils/soundManager';
import { L04PuzzleRouter, PuzzleCompletionPayload } from '../puzzles/L04Puzzles';
import { L05PuzzleRouter } from '../puzzles/L05Puzzles';
import { L06PuzzleRouter } from '../puzzles/L06Puzzles';
import { ArrowRight, Award, BookOpen, CheckCircle2, Cloud, MessageSquare, Sparkles, X } from 'lucide-react';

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

  useEffect(() => {
    if (mission) {
      setPhase('DIALOGUE');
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

  // Classic RPG Typewriter Effect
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

  const advanceDialogue = () => {
    if (!mission || !currentLine) return;
    // First click while typing reveals full line immediately (classic RPG UX)
    if (typedLen < currentLine.text.length) {
      soundFX.play('click', 0.25);
      setTypedLen(currentLine.text.length);
      return;
    }
    soundFX.play('click');
    if (dlgIdx + 1 < mission.introDialogues.length) {
      setDlgIdx(dlgIdx + 1);
    } else {
      soundFX.play('bookOpen');
      setPhase('PUZZLE');
    }
  };

  // Allow Space / Enter to advance RPG dialogue naturally
  useEffect(() => {
    if (!mission || phase !== 'DIALOGUE') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        advanceDialogue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!mission || !currentLine) return null;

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
      // ignore if canvas-confetti fails in headless
    }

    setFinalResult({
      score: payload.score,
      stars,
      durationSec,
      syncMsg: '正在同步偵探成績檔案...',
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
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-2xl rpg-panel overflow-hidden flex flex-col max-h-[94vh]">
        {/* Top Mission Bar */}
        <div className="px-4 py-3 bg-slate-900 border-b border-cyan-500/30 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`px-2 py-0.5 rounded font-black text-xs shrink-0 ${
                mission.type === 'SIDE'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-cyan-500 text-slate-950'
              }`}
            >
              {mission.type === 'SIDE' ? `⭐ ${mission.id}` : mission.id}
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold text-white truncate">
                {mission.title}
              </h2>
              <p className="text-[11px] text-cyan-300/90 truncate">
                {mission.chapter}（{mission.textbookPages}）
              </p>
            </div>
          </div>

          {/* 3-Step Indicator */}
          <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold">
            <span
              className={`px-2 py-0.5 rounded ${
                phase === 'DIALOGUE' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              1. 現場委託
            </span>
            <span className="text-slate-600">➔</span>
            <span
              className={`px-2 py-0.5 rounded ${
                phase === 'PUZZLE' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              2. 機關解謎
            </span>
            <span className="text-slate-600">➔</span>
            <span
              className={`px-2 py-0.5 rounded ${
                phase === 'DEBRIEF' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              3. 偵探復盤
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer shrink-0"
            title="返回校園地圖"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {phase === 'DIALOGUE' && (
            <div className="space-y-4 py-2 select-none">
              <div
                role="button"
                tabIndex={0}
                onClick={advanceDialogue}
                className="rpg-dialog-box rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5 cursor-pointer transition hover:border-cyan-200 relative group"
              >
                {/* Top-Right Subtle RPG Skip Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    soundFX.play('bookOpen');
                    setPhase('PUZZLE');
                  }}
                  className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-slate-800/90 hover:bg-slate-700 border border-slate-600 text-[11px] font-bold text-slate-300 hover:text-cyan-300 transition cursor-pointer"
                >
                  ⏭ 跳過劇情
                </button>

                {/* NPC Pixel Portrait */}
                <div className="shrink-0 flex flex-col items-center">
                  <img
                    src={getPixelAvatarUrl(currentLine.avatarSeed, '0f172a')}
                    alt={currentLine.speaker}
                    className="w-24 h-24 rounded-xl border-2 border-cyan-400 pixelated shadow-lg"
                  />
                  <div className="mt-2 flex gap-1">
                    {mission.introDialogues.map((_, i) => (
                      <span
                        key={i}
                        className={`h-1.5 rounded-full transition-all ${
                          i === dlgIdx ? 'w-4 bg-cyan-400' : 'w-1.5 bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Classic RPG Speech Area */}
                <div className="flex-1 w-full flex flex-col justify-between min-h-[132px]">
                  <div>
                    {/* RPG Speaker Nameplate */}
                    <div className="inline-flex items-center gap-2 mb-2.5">
                      <span className="px-3 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-xs sm:text-sm font-black tracking-wide">
                        {currentLine.speaker}
                      </span>
                      {currentLine.roleTitle && (
                        <span className="text-xs text-amber-300/90 font-bold">
                          ｜{currentLine.roleTitle}
                        </span>
                      )}
                    </div>

                    {/* Typewriter Text */}
                    <p className="text-sm sm:text-base text-slate-100 leading-relaxed font-medium pr-2 min-h-[56px]">
                      {currentLine.text.slice(0, typedLen)}
                      {isTyping && (
                        <span className="inline-block w-2 h-4 ml-0.5 align-middle bg-cyan-400 animate-pulse" />
                      )}
                    </p>
                  </div>

                  {/* Bottom-Right RPG Blinking Prompt */}
                  <div className="pt-3 flex items-center justify-between border-t border-slate-800/80 mt-2">
                    <span className="text-[11px] text-slate-500">
                      點擊對話框或按 <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">Space</kbd> 繼續
                    </span>

                    {isTyping ? (
                      <span className="text-xs font-bold text-cyan-400/80">顯示全部 ▾</span>
                    ) : dlgIdx + 1 < mission.introDialogues.length ? (
                      <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-cyan-300 animate-bounce">
                        <span>繼續</span>
                        <span>▼</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-extrabold text-xs sm:text-sm shadow-lg group-hover:scale-105 transition">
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
            <div>
              {mission.category === 'L04_CODE' && (
                <L04PuzzleRouter missionId={mission.id} onComplete={handlePuzzleComplete} />
              )}
              {mission.category === 'L05_SOCIAL' && (
                <L05PuzzleRouter missionId={mission.id} onComplete={handlePuzzleComplete} />
              )}
              {(mission.category === 'L06_ALGO' || mission.category === 'M20_BOSS') && (
                <L06PuzzleRouter missionId={mission.id} onComplete={handlePuzzleComplete} />
              )}
            </div>
          )}

          {phase === 'DEBRIEF' && finalResult && (
            <div className="space-y-4">
              {/* Score Banner */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-cyan-950/80 to-slate-900 border-2 border-emerald-400/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-300">
                    <Award className="w-9 h-9" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-emerald-300">🎉 任務破案結算</div>
                    <div className="text-2xl sm:text-3xl font-black text-white flex items-center gap-3">
                      <span>{finalResult.score} 分</span>
                      <span className="text-amber-300 text-xl tracking-widest">
                        {'★'.repeat(finalResult.stars)}
                        {'☆'.repeat(3 - finalResult.stars)}
                      </span>
                    </div>
                    <div className="text-xs text-slate-300 mt-0.5">
                      通關耗時：{finalResult.durationSec} 秒
                    </div>
                  </div>
                </div>

                <div className="px-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-700 text-xs flex items-center gap-2">
                  <Cloud
                    className={`w-4 h-4 ${
                      finalResult.syncedToCloud ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  />
                  <span className="text-slate-200 font-semibold">{finalResult.syncMsg}</span>
                </div>
              </div>

              {/* Detective Notebook Textbook Review Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-cyan-500/40 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="text-sm font-extrabold text-cyan-300 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    <span>📓 偵探筆記復盤卡（對應 {mission.textbookPages}）</span>
                  </h3>
                  <span className="text-xs text-slate-400">{mission.chapter}</span>
                </div>

                {mission.keyFormulaOrRule && (
                  <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-400/50 text-xs font-extrabold text-amber-200 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>核心口訣：{mission.keyFormulaOrRule}</span>
                  </div>
                )}

                <ul className="space-y-2 text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {mission.reviewPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm cursor-pointer"
                >
                  返回校園繼續探索
                </button>
                {onGoNextMission && (
                  <button
                    type="button"
                    onClick={() => onGoNextMission(mission)}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                  >
                    <span>瞬移前往下一個任務</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
