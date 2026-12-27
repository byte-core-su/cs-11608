import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { MissionMeta } from '../types/game';
import { DetectivePortrait, PortraitMood } from './DetectivePortrait';
import { soundFX } from '../utils/soundManager';
import { BlockKitProvider, BlockTray } from './BlockKit';
import { DraftPad } from './DraftPad';
import {
  autoAdvanceDelay,
  DialoguePrefs,
  loadDialoguePrefs,
  nextTextSpeed,
  saveDialoguePrefs,
  TEXT_SPEED_LABEL,
  TEXT_SPEED_MS,
} from '../utils/dialoguePrefs';
import {
  BossEncounterSplash,
  ChapterMedalCeremony,
  ChapterMedalPayload,
  evaluateChapterMedalCeremony,
  InkStampOverlay,
} from './GameFeelFX';
import type { PuzzleCompletionPayload } from '../puzzles/L04Puzzles';
import { ArrowRight, Award, BookOpen, CheckCircle2, Cloud, Lightbulb, Loader2, MessageSquare, PenLine, Sparkles, X, Zap, ZoomIn } from 'lucide-react';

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
  /** false 時只是先收起來，解題進度全部保留 */
  visible: boolean;
  studentKey?: string;
  completedMissionIds?: string[];
  winStreak?: number;
  resumeToPuzzle?: boolean;
  projectorMode?: boolean;
  onToggleProjectorMode?: () => void;
  /** 是否正在解題（離開時需要保留進度） */
  onSolvingChange: (solving: boolean) => void;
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
  visible,
  studentKey,
  completedMissionIds = [],
  winStreak = 0,
  resumeToPuzzle = false,
  projectorMode = false,
  onToggleProjectorMode,
  onSolvingChange,
  onClose,
  onFinishMission,
  onGoNextMission,
}) => {
  const [phase, setPhase] = useState<'DIALOGUE' | 'PUZZLE' | 'DEBRIEF'>('DIALOGUE');
  const [showBossIntro, setShowBossIntro] = useState(false);
  const [slowMoFlash, setSlowMoFlash] = useState(false);
  const [medalCeremony, setMedalCeremony] = useState<ChapterMedalPayload | null>(null);
  const [dlgIdx, setDlgIdx] = useState(0);
  const [typedLen, setTypedLen] = useState(0);
  const [finalResult, setFinalResult] = useState<{
    score: number;
    stars: 1 | 2 | 3;
    durationSec: number;
    syncMsg: string;
    syncedToCloud: boolean;
  } | null>(null);

  const [prefs, setPrefs] = useState(loadDialoguePrefs);
  const [logOpen, setLogOpen] = useState(false);
  const [draftOpen, setDraftOpen] = useState(false);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [hintOpen, setHintOpen] = useState(false);
  const lastErrSigRef = useRef<string>('');
  const lastRepeatRef = useRef(0);
  const skipTypeOnceRef = useRef(false);
  const startTimeRef = useRef<number>(Date.now());

  // 收起來的時間不算進調查耗時
  useEffect(() => {
    if (visible) return;
    const hiddenAt = Date.now();
    return () => {
      startTimeRef.current += Date.now() - hiddenAt;
    };
  }, [visible]);

  useEffect(() => {
    onSolvingChange(Boolean(mission) && phase === 'PUZZLE');
  }, [mission, phase, onSolvingChange]);

  const updatePrefs = (patch: Partial<DialoguePrefs>) => {
    soundFX.play('click', 0.3);
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveDialoguePrefs(next);
      return next;
    });
  };
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bodyScrollRef.current?.scrollTo({ top: 0 });
  }, [mission, phase]);

  // 較高的積木題驗證通過後，自動將新出現的「完成／領取」按鈕捲入視線，避免藏在積木盒後方
  useEffect(() => {
    if (!visible || phase !== 'PUZZLE') return;
    const container = bodyScrollRef.current;
    if (!container) return;
    let scrolledBtn: Element | null = null;
    const checkAndScroll = () => {
      const candidates = container.querySelectorAll<HTMLButtonElement>('.puzzle-readable button');
      for (const btn of candidates) {
        const txt = (btn.textContent || '').trim();
        if (
          /^(✅|⭐|🏆|完成 |通過麗娜|主機開機檢測通過|儲藏櫃完全解碼)/.test(txt) &&
          btn !== scrolledBtn
        ) {
          scrolledBtn = btn;
          window.setTimeout(() => {
            btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 80);
          break;
        }
      }
    };
    // 監測作答錯誤次數：同一關連錯 2 次自動點亮「💡 偵探提示燈」防卡關
    const checkErrors = () => {
      const errNodes = container.querySelectorAll<HTMLElement>(
        '.puzzle-readable div.text-\\[\\#7f1d1d\\], .puzzle-readable div.text-rose-900, .puzzle-readable div.text-rose-800, .puzzle-readable div.bg-rose-100'
      );
      if (errNodes.length === 0) {
        lastErrSigRef.current = '';
        return;
      }
      const combined = Array.from(errNodes)
        .map((n) => (n.textContent || '').trim())
        .filter(Boolean)
        .join('|');
      if (combined && combined !== lastErrSigRef.current) {
        lastErrSigRef.current = combined;
        setMistakeCount((c) => c + 1);
      }
    };
    const obs = new MutationObserver(() => {
      checkAndScroll();
      checkErrors();
    });
    obs.observe(container, { childList: true, subtree: true, characterData: true });
    return () => obs.disconnect();
  }, [visible, phase, mission?.id]);

  const prevMissionIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!mission) {
      prevMissionIdRef.current = null;
      return;
    }
    const isSameMission = prevMissionIdRef.current === mission.id;
    prevMissionIdRef.current = mission.id;
    if (isSameMission) {
      if (resumeToPuzzle && phase === 'DIALOGUE') {
        setPhase('PUZZLE');
      }
      return;
    }
    setPhase(resumeToPuzzle ? 'PUZZLE' : 'DIALOGUE');
    setLogOpen(false);
    setDraftOpen(false);
    setMistakeCount(0);
    setHintOpen(false);
    lastErrSigRef.current = '';
    setShowBossIntro(false);
    setSlowMoFlash(false);
    setMedalCeremony(null);
    setDlgIdx(0);
    setTypedLen(0);
    setFinalResult(null);
    startTimeRef.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mission?.id, resumeToPuzzle]);

  const currentLine = mission
    ? mission.introDialogues[dlgIdx] || mission.introDialogues[0]
    : null;
  const fullText = currentLine?.text || '';
  const isTyping = phase === 'DIALOGUE' && typedLen < fullText.length;

  useEffect(() => {
    if (phase !== 'DIALOGUE' || !currentLine) return;
    if (skipTypeOnceRef.current) {
      skipTypeOnceRef.current = false;
      setTypedLen(currentLine.text.length);
      return;
    }
    const charMs = TEXT_SPEED_MS[prefs.speed];
    if (charMs === 0) {
      setTypedLen(currentLine.text.length);
      return;
    }
    setTypedLen(0);
    let idxCount = 0;
    const interval = window.setInterval(() => {
      idxCount += 1;
      setTypedLen(idxCount);
      if (idxCount % 3 === 1 && idxCount <= currentLine.text.length) {
        soundFX.playVoiceBlip(currentLine.avatarSeed, currentLine.text[idxCount - 1]);
      }
      if (idxCount >= currentLine.text.length) {
        window.clearInterval(interval);
      }
    }, charMs);
    return () => window.clearInterval(interval);
  }, [phase, dlgIdx, currentLine, prefs.speed]);

  // 自動播放：說完停一下再換下一句，最後一句停住等學生自己開始
  const lineCount = mission?.introDialogues.length ?? 0;
  const onLastLine = dlgIdx + 1 >= lineCount;
  useEffect(() => {
    if (!visible || phase !== 'DIALOGUE' || logOpen || !prefs.auto || onLastLine) return;
    if (!fullText || typedLen < fullText.length) return;
    const id = window.setTimeout(() => setDlgIdx(dlgIdx + 1), autoAdvanceDelay(fullText));
    return () => window.clearTimeout(id);
  }, [visible, phase, logOpen, prefs.auto, onLastLine, fullText, typedLen, dlgIdx]);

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
  const atEndRef = useRef(false);
  atEndRef.current = onLastLine && typedLen >= fullText.length;

  // 先攔下 Esc：只關掉對話紀錄或草稿紙，不會連關卡一起離開
  useEffect(() => {
    if (!visible || (!logOpen && !draftOpen)) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      if (logOpen) setLogOpen(false);
      else setDraftOpen(false);
    };
    window.addEventListener('keydown', onEsc, true);
    return () => window.removeEventListener('keydown', onEsc, true);
  }, [visible, logOpen, draftOpen]);

  useEffect(() => {
    if (!mission || !visible || phase !== 'DIALOGUE' || logOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.tagName === 'BUTTON') return;
      if (e.key === ' ' || e.key === 'Enter') {
        // 按住可以快轉劇情，但停在最後一句，不會衝進解謎
        if (e.repeat) {
          e.preventDefault();
          if (atEndRef.current || e.timeStamp - lastRepeatRef.current < 110) return;
          lastRepeatRef.current = e.timeStamp;
        }
        e.preventDefault();
        e.stopPropagation();
        advanceDialogueRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mission, visible, phase, logOpen]);

  if (!mission || !currentLine) return null;

  // Dynamic dialogue mood expression badge (《OMORI / Pokémon》 style)
  const dialogueMood: { icon: string; label: string; bg: string; key: PortraitMood } =
    /危機|糟糕|霸凌|病毒|恐怖|假|觸法|警報/.test(currentLine.text)
      ? { icon: '⚡', label: '警急', bg: 'bg-[#dc2626] text-white', key: 'urgent' }
      : /恭喜|太棒|歡迎|厲害|成功|守護|微笑/.test(currentLine.text)
      ? { icon: '✨', label: '振奮', bg: 'bg-[#16a34a] text-white', key: 'happy' }
      : /？|思考|比較|步驟|演算法|原理|副程式/.test(currentLine.text)
      ? { icon: '💡', label: '推理', bg: 'bg-[#d97706] text-white', key: 'think' }
      : { icon: '💬', label: '委託', bg: 'bg-[#6b3e26] text-[#fef3c7]', key: 'normal' };

  const handlePuzzleComplete = async (payload: PuzzleCompletionPayload) => {
    const durationSec = Math.max(5, Math.round((Date.now() - startTimeRef.current) / 1000));
    const stars: 1 | 2 | 3 = payload.score >= 90 ? 3 : payload.score >= 75 ? 2 : 1;
    const earnedMedal = evaluateChapterMedalCeremony(mission.id, completedMissionIds);

    soundFX.play('confirm');
    setSlowMoFlash(true);
    window.setTimeout(() => setSlowMoFlash(false), 620);

    // Staggered ascending star reveal chimes
    for (let s = 0; s < stars; s++) {
      window.setTimeout(() => soundFX.playStarChime(s), 160 + s * 160);
    }

    if (earnedMedal) {
      window.setTimeout(() => {
        soundFX.playMedalCeremony();
        setMedalCeremony(earnedMedal);
      }, 420);
    }

    try {
      confetti({
        particleCount: earnedMedal ? 120 : 75,
        spread: earnedMedal ? 95 : 65,
        origin: { y: 0.6 },
      });
      if (earnedMedal) {
        window.setTimeout(() => {
          confetti({ particleCount: 65, angle: 60, spread: 55, origin: { x: 0.08, y: 0.62 } });
          confetti({ particleCount: 65, angle: 120, spread: 55, origin: { x: 0.92, y: 0.62 } });
        }, 420);
      }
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

  const draftStorageKey = studentKey && mission ? `${studentKey}_${mission.id}` : undefined;

  return (
    <div style={visible ? undefined : { display: 'none' }} className="fixed inset-0 z-50 bg-[#241409]/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <BlockKitProvider key={mission.id} storageKey={draftStorageKey}>
      <div className="w-full max-w-6xl rounded-2xl rpg-panel journal-open-anim overflow-hidden flex flex-col max-h-[96dvh]">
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
              <h2 className="text-base sm:text-lg font-black text-[#fffbeb] truncate">
                {mission.title}
              </h2>
              <p className="text-xs text-[#fff3dc] truncate">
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

          {phase !== 'DIALOGUE' && (
            <button type="button" onClick={() => setLogOpen(true)} className="puzzle-tool shrink-0">
              <span className="hidden sm:inline">回顧</span>劇情
            </button>
          )}
          {phase === 'PUZZLE' && mistakeCount >= 2 && (
            <button
              type="button"
              aria-pressed={hintOpen}
              onClick={() => {
                soundFX.play('click');
                setHintOpen((o) => !o);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#f59e0b] hover:bg-[#d97706] text-[#241309] border border-[#fef08a] text-xs font-black shadow cursor-pointer shrink-0 animate-pulse"
              title="卡關了嗎？點此查看課本解題方向提示（不會直接劇透答案）"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>偵探提示</span>
            </button>
          )}
          {phase === 'PUZZLE' && (
            <button
              type="button"
              aria-pressed={draftOpen}
              onClick={() => setDraftOpen((o) => !o)}
              className="puzzle-tool shrink-0"
            >
              <PenLine className="w-4 h-4" />
              草稿紙
            </button>
          )}
          {onToggleProjectorMode && (
            <button
              type="button"
              aria-pressed={projectorMode}
              onClick={onToggleProjectorMode}
              className="puzzle-tool shrink-0"
              title="切換教室投影大字模式"
            >
              <ZoomIn className="w-4 h-4" />
              <span className="hidden sm:inline">{projectorMode ? '大字開' : '大字'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="返回校園地圖"
            className="p-1.5 rounded-lg bg-[#3c210f] hover:bg-[#7f1d1d] text-[#fef3c7] border border-[#b8824c] cursor-pointer shrink-0"
            title="返回校園地圖"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Parchment Body */}
        <div className="relative flex-1 min-h-0 flex flex-col">
        {phase === 'PUZZLE' && (
          <DraftPad key={mission.id} open={draftOpen} onClose={() => setDraftOpen(false)} />
        )}
        <div ref={bodyScrollRef} className="p-4 sm:p-6 overflow-y-auto flex-1 text-[#3b2314]">
          {phase === 'DIALOGUE' && (
            <div className="space-y-4 py-2 select-none">
              <div className="relative">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={advanceDialogue}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      advanceDialogue();
                    }
                  }}
                  className="rpg-dialog-box rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5 cursor-pointer transition hover:brightness-[1.01] group"
                >

                {/* Bespoke Hand-Crafted Portrait with Live Expression & Natural Blink */}
                <div key={`${mission.id}-${dlgIdx}`} className="shrink-0 flex flex-col items-center relative portrait-pop">
                  <div className="relative">
                    <DetectivePortrait
                      seed={currentLine.avatarSeed}
                      alt={currentLine.speaker}
                      mood={dialogueMood.key}
                      className="w-24 h-24 rounded-xl border-3 border-[#6b3e26] shadow-md"
                    />
                    <span
                      className={`absolute -top-2 -right-2 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-black shadow border border-[#fffbeb] ${dialogueMood.bg}`}
                    >
                      {dialogueMood.key === 'urgent' ? (
                        <Zap className="w-2.5 h-2.5" />
                      ) : dialogueMood.key === 'happy' ? (
                        <Sparkles className="w-2.5 h-2.5" />
                      ) : dialogueMood.key === 'think' ? (
                        <Lightbulb className="w-2.5 h-2.5" />
                      ) : (
                        <MessageSquare className="w-2.5 h-2.5" />
                      )}
                      <span>{dialogueMood.label}</span>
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

                    <p className="text-base sm:text-lg text-[#241309] leading-relaxed font-semibold pr-2 min-h-[56px]">
                      {currentLine.text.slice(0, typedLen)}
                      {isTyping && (
                        <span className="inline-block w-2 h-4 ml-0.5 align-middle bg-[#b45309] animate-pulse" />
                      )}
                    </p>
                  </div>

                  <div className="pt-3 flex items-center justify-between border-t border-[#e2c799] mt-2">
                    <span className="text-xs font-bold text-[#6e4b2b]">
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
                      <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-b from-[#277c52] to-[#1b5d3c] border border-[#13442c] border-b-3 border-b-[#0e3321] text-[#fffbeb] font-extrabold text-xs sm:text-sm shadow group-hover:scale-105 transition">
                        <span>🔍 展開現場調查</span>
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                </div>
                </div>
                <button
                  type="button"
                  onClick={enterPuzzlePhase}
                  className="absolute top-3 right-3 z-10 px-3 py-1.5 rounded-md bg-[#efe0c2] hover:bg-[#e3cca1] border border-[#b88b58] text-sm font-extrabold text-[#5c381e] transition cursor-pointer"
                >
                  ⏭ 跳過劇情
                </button>
              </div>
            </div>
          )}

          {phase === 'DIALOGUE' && (
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                disabled={dlgIdx === 0}
                onClick={() => {
                  soundFX.play('click', 0.3);
                  skipTypeOnceRef.current = true;
                  setDlgIdx(dlgIdx - 1);
                }}
                className="puzzle-tool"
              >
                上一句
              </button>
              <button type="button" onClick={() => setLogOpen(true)} className="puzzle-tool">
                對話紀錄
              </button>
              <button
                type="button"
                aria-pressed={prefs.auto}
                onClick={() => updatePrefs({ auto: !prefs.auto })}
                className="puzzle-tool"
              >
                自動播放：{prefs.auto ? '開' : '關'}
              </button>
              <button
                type="button"
                onClick={() => updatePrefs({ speed: nextTextSpeed(prefs.speed) })}
                className="puzzle-tool"
              >
                文字速度：{TEXT_SPEED_LABEL[prefs.speed]}
              </button>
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
              <div className="puzzle-readable">
              {hintOpen && (
                <div className="mb-4 p-3.5 rounded-2xl bg-[#fef3c7] border-2 border-[#d97706] text-[#451a03] shadow-sm space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-black flex items-center gap-1.5 text-[#92400e]">
                      <Lightbulb className="w-4 h-4 text-[#d97706]" />
                      <span>偵探社思考方向提示（參考 {mission.textbookPages}）</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setHintOpen(false)}
                      className="text-xs font-black text-[#92400e] hover:underline cursor-pointer"
                    >
                      收起
                    </button>
                  </div>
                  {mission.keyFormulaOrRule && (
                    <div className="text-xs sm:text-sm font-black text-[#78350f]">
                      🔑 關鍵心法：{mission.keyFormulaOrRule}
                    </div>
                  )}
                  {mission.reviewPoints[0] && (
                    <div className="text-xs font-bold text-[#5c381e] leading-relaxed">
                      📌 {mission.reviewPoints[0]}
                    </div>
                  )}
                </div>
              )}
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
            </Suspense>
          )}

          {phase === 'DEBRIEF' && finalResult && (
            <div className="space-y-4 victory-settle-in">
              {/* Warm Parchment & Wax Seal Score Banner */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-[#fef9ee] to-[#f4e3c1] border-3 border-[#277c52] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#dcfce7] border-2 border-[#277c52] flex items-center justify-center text-[#1b5d3c]">
                    <Award className="w-9 h-9" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-[#1b5d3c]">🎉 委託破案結算</div>
                    <div className="text-2xl sm:text-3xl font-black text-[#241309] flex items-center gap-3">
                      <span>{finalResult.score} 分</span>
                      <span className="text-[#d97706] text-2xl tracking-widest inline-flex items-center gap-0.5">
                        {Array.from({ length: 3 }, (_, idx) => (
                          <span
                            key={idx}
                            className={idx < finalResult.stars ? 'star-pop-in text-[#d97706]' : 'text-[#cbb28c]'}
                            style={idx < finalResult.stars ? { animationDelay: `${140 + idx * 160}ms` } : undefined}
                          >
                            {idx < finalResult.stars ? '★' : '☆'}
                          </span>
                        ))}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#593a1f] mt-0.5 flex flex-wrap items-center gap-2">
                      <span>調查耗時：{finalResult.durationSec} 秒</span>
                      {winStreak >= 2 && (
                        <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#dc2626] to-[#f59e0b] text-white text-[11px] font-black shadow-xs">
                          🔥 神探 {winStreak} 連勝！
                        </span>
                      )}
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
        {phase === 'PUZZLE' && <BlockTray />}
      </div>
      </BlockKitProvider>

      {logOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="對話紀錄"
          data-dialogue-log
          onClick={() => setLogOpen(false)}
          className="fixed inset-0 z-50 bg-[#241409]/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="rpg-dialog-box w-full max-w-2xl max-h-[85dvh] flex flex-col rounded-2xl p-5 gap-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-[#4a2e16]">對話紀錄</h3>
              <button type="button" autoFocus onClick={() => setLogOpen(false)} className="puzzle-tool">
                關閉
              </button>
            </div>
            <ul className="overflow-y-auto space-y-3">
              {mission.introDialogues
                .slice(0, phase === 'DIALOGUE' ? dlgIdx + 1 : undefined)
                .map((line, i) => (
                  <li key={i} className="text-base leading-relaxed text-[#2c1810]">
                    <span className="font-black text-[#92400e]">{line.speaker}：</span>
                    {line.text}
                  </li>
                ))}
            </ul>
          </div>
        </div>
      )}

      {/* Slow-Motion Golden Victory Flash */}
      {slowMoFlash && (
        <div className="fixed inset-0 z-[80] pointer-events-none bg-gradient-to-tr from-[#fef08a]/85 via-[#fffbeb]/90 to-[#fde68a]/80 victory-slowmo-flash" />
      )}

      {/* Chapter Clear / M20 Final Boss Ceremonial SVG Medal Reveal */}
      {medalCeremony && finalResult && (
        <ChapterMedalCeremony
          medal={medalCeremony}
          score={finalResult.score}
          stars={finalResult.stars}
          onDismiss={() => {
            soundFX.play('click');
            setMedalCeremony(null);
          }}
        />
      )}

      {/* M20 Final Boss Split-Screen Encounter Splash */}
      {showBossIntro && <BossEncounterSplash onComplete={() => setShowBossIntro(false)} />}
    </div>
  );
};
