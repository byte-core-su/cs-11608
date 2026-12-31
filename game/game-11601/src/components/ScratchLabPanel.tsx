import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  RotateCcw,
  HelpCircle,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Sparkles,
  FastForward,
  Pause,
  Redo2,
  Square,
  StepBack,
  StepForward,
  Undo2,
} from 'lucide-react';
import { ScratchCategory, ScratchLabStep } from '../types/game';
import { LabStageWidgets } from './LabStageWidgets';
import { GlossaryText } from './GlossaryText';
import { soundEngine } from '../utils/sound';
import { LabRunResult, runLab } from '../utils/labSim';
import { startPointerDrag } from '../utils/pointerDrag';

const CATEGORY_COLORS: Record<ScratchCategory, string> = {
  event: '#FFBF00',
  control: '#FFAB19',
  motion: '#4C97FF',
  looks: '#9966FF',
  sound: '#CF63CF',
  pen: '#0FBD8C',
  sensing: '#5CB1D6',
  operator: '#59C059',
  variable: '#FF8C1A',
  list: '#FF661A',
  appinv: '#7C3AED',
};

interface ScratchLabPanelProps {
  step: ScratchLabStep;
  onStepComplete: () => void;
  onMistake: (wrongTag: string) => void;
  onUseHint: () => void;
  onOpenHandbook: (tab?: string) => void;
  onTriggerCutIn?: () => void;
}

function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface RunState {
  list: PlayStep[];
  pos: number;
  paused: boolean;
}

/** 執行速度：每行停留的毫秒數，0 代表直接看結果 */
const SPEEDS = [
  { label: '0.5× 速度', ms: 420 },
  { label: '1× 速度', ms: 170 },
  { label: '2× 速度', ms: 75 },
  { label: '直接看結果', ms: 0 },
];

interface PlayStep {
  lineIdx: number;
  round?: number;
}

/** 逐行執行的播放順序：迴圈內容示範跑 2 圈，讓學生看到「回到開頭再跑一次」 */
function buildPlaylist(step: ScratchLabStep, values: Record<string, string>): PlayStep[] {
  const list: PlayStep[] = [];
  const lineText = (idx: number) =>
    step.blocks[idx].segments
      .map((seg) => (typeof seg === 'string' ? seg : values[seg.slotId] || ''))
      .join('');
  const walk = (from: number, to: number, round?: number) => {
    let i = from;
    while (i < to) {
      list.push({ lineIdx: i, round });
      const line = step.blocks[i];
      let end = i + 1;
      while (end < to && step.blocks[end].indent > line.indent) end += 1;
      const text = lineText(i);
      if (end > i + 1 && /^\s*重複/.test(text)) {
        const skipped = /^\s*重複\s*\(?\s*0\s*\)?\s*次/.test(text);
        if (!skipped) {
          walk(i + 1, end, 1);
          walk(i + 1, end, 2);
        }
        i = end;
      } else {
        i += 1;
      }
    }
  };
  walk(0, step.blocks.length);
  return list;
}

export const ScratchLabPanel: React.FC<ScratchLabPanelProps> = ({
  step,
  onStepComplete,
  onMistake,
  onUseHint,
  onOpenHandbook,
  onTriggerCutIn,
}) => {
  const [slotValues, setSlotValues] = useState<Record<string, string>>({});
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [shuffledBank, setShuffledBank] = useState<string[]>(() => shuffleList(step.wordBank));
  const [stepMistakes, setStepMistakes] = useState(0);
  const [blocksVerified, setBlocksVerified] = useState(false);
  const [runCount, setRunCount] = useState(0);
  const [interactiveGoalMet, setInteractiveGoalMet] = useState(!step.requireInteractiveGoal);
  const [showHint, setShowHint] = useState(false);
  const [past, setPast] = useState<Record<string, string>[]>([]);
  const [future, setFuture] = useState<Record<string, string>[]>([]);
  const [run, setRun] = useState<RunState | null>(null);
  const isStepping = run !== null;
  const runningLineIdx = run ? run.list[run.pos].lineIdx : null;
  const loopRound = run?.list[run.pos].round ?? null;
  const [runResult, setRunResult] = useState<{ mine: LabRunResult; goal: LabRunResult } | null>(
    null
  );
  const [bugLineIdx, setBugLineIdx] = useState<number | null>(null);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  const noteTimersRef = useRef<number[]>([]);
  const resultRef = useRef<HTMLDivElement | null>(null);

  const stopNotes = () => {
    noteTimersRef.current.forEach((t) => window.clearTimeout(t));
    noteTimersRef.current = [];
  };

  /** 音樂關：把學生的程式彈出來聽 */
  const playNotes = (notes: number[]) => {
    noteTimersRef.current = notes.map((midi, i) =>
      window.setTimeout(() => {
        if (midi >= 21 && midi <= 108) soundEngine.playMidiNote(midi, 0.35);
      }, 500 + i * 380)
    );
  };

  useEffect(() => {
    stopNotes();
    setSlotValues({});
    setPast([]);
    setFuture([]);
    setActiveSlotId(step.slots[0]?.slotId ?? null);
    setShuffledBank(shuffleList(step.wordBank));
    setStepMistakes(0);
    setBlocksVerified(false);
    setRunCount(0);
    setInteractiveGoalMet(!step.requireInteractiveGoal);
    setShowHint(false);
    setRun(null);
    setBugLineIdx(null);
    setRunResult(null);
    setFeedback(null);
    return stopNotes;
  }, [step]);

  /** 所有積木變動都走這裡，才能復原 */
  const commitSlots = (next: Record<string, string>) => {
    setPast((h) => [...h.slice(-49), slotValues]);
    setFuture([]);
    setSlotValues(next);
    setBlocksVerified(false);
    setBugLineIdx(null);
  };

  const undo = () => {
    if (isStepping || past.length === 0) return;
    soundEngine.playSfx('switch');
    setFuture((f) => [slotValues, ...f]);
    setSlotValues(past[past.length - 1]);
    setPast((h) => h.slice(0, -1));
    setBlocksVerified(false);
    setBugLineIdx(null);
  };

  const redo = () => {
    if (isStepping || future.length === 0) return;
    soundEngine.playSfx('switch');
    setPast((h) => [...h, slotValues]);
    setSlotValues(future[0]);
    setFuture((f) => f.slice(1));
    setBlocksVerified(false);
    setBugLineIdx(null);
  };

  const removeFromSlot = (slotId: string) => {
    if (isStepping || !slotValues[slotId]) return;
    soundEngine.playSfx('click');
    const copy = { ...slotValues };
    delete copy[slotId];
    commitSlots(copy);
    setActiveSlotId(slotId);
  };

  /** 把一格的積木拖到另一格：對方有積木就互換 */
  const moveSlot = (from: string, to: string) => {
    if (isStepping || from === to) return;
    soundEngine.playSfx('pop');
    const next = { ...slotValues, [to]: slotValues[from] };
    if (slotValues[to]) next[from] = slotValues[to];
    else delete next[from];
    commitSlots(next);
  };

  const placeWord = (targetSlot: string, word: string) => {
    if (isStepping) return;
    soundEngine.playSfx('pop');
    const next = { ...slotValues, [targetSlot]: word };
    commitSlots(next);

    const nextEmpty = step.slots.find((s) => s.slotId !== targetSlot && !next[s.slotId]);
    setActiveSlotId(nextEmpty ? nextEmpty.slotId : targetSlot);
  };

  const handlePickChip = (word: string) => {
    const targetSlot =
      activeSlotId ||
      step.slots.find((s) => !slotValues[s.slotId])?.slotId ||
      step.slots[0]?.slotId;
    if (targetSlot) placeWord(targetSlot, word);
  };

  const handleClearSlots = () => {
    if (isStepping || Object.keys(slotValues).length === 0) return;
    stopNotes();
    soundEngine.playSfx('click');
    commitSlots({});
    setActiveSlotId(step.slots[0]?.slotId ?? null);
    setRunResult(null);
    setFeedback(null);
  };

  const handleRunTest = (startPaused = false) => {
    if (isStepping) return;

    const missing = step.slots.filter((s) => !slotValues[s.slotId]);
    if (missing.length > 0) {
      soundEngine.playSfx('error');
      setFeedback({
        type: 'error',
        text: `尚有 ${missing.length} 個積木參數空格未填入！把下方的積木拖進空格，或先點空格再點積木。`,
      });
      return;
    }

    setBugLineIdx(null);
    setRunResult(null);
    setFeedback(null);
    const list = buildPlaylist(step, slotValues);
    if (SPEEDS[speedIdx].ms === 0 && !startPaused) {
      finishRun();
      return;
    }
    soundEngine.playStepTick(0);
    setRun({ list, pos: 0, paused: startPaused });
  };

  const finishRun = () => {
    setRun(null);
    const wrongSlots = step.slots.filter((s) => {
      const val = (slotValues[s.slotId] || '').trim();
      return ![s.correctValue, ...(s.acceptedValues || [])].includes(val);
    });
    if (wrongSlots.length > 0) {
      reportWrongRun(wrongSlots.map((s) => s.slotId));
      return;
    }

    soundEngine.playSfx('confirm');
    setBlocksVerified(true);
    setRunCount((c) => c + 1);

    if (step.requireInteractiveGoal && !interactiveGoalMet) {
      setFeedback({
        type: 'success',
        text: `程式跑出來和目標一樣！接著請在模擬舞台完成互動實作：「${
          step.interactiveGoalLabel || '點擊舞台互動按鈕'
        }」！`,
      });
      return;
    }

    onTriggerCutIn?.();
    setFeedback({
      type: 'success',
      text: `🎉 執行結果和目標完全一樣！${step.successRunMessage}`,
    });
  };

  /** 往前或往後走一行；走過最後一行就結算 */
  const stepTo = (delta: 1 | -1) => {
    if (!run) return;
    const pos = run.pos + delta;
    if (pos < 0) return;
    if (pos >= run.list.length) {
      finishRun();
      return;
    }
    soundEngine.playStepTick(pos);
    setRun({ ...run, pos });
  };
  const stepToRef = useRef(stepTo);
  stepToRef.current = stepTo;

  // 播放中：每隔一段時間往下走一行；暫停時停在原地等按「下一步」
  useEffect(() => {
    if (!run || run.paused) return;
    const id = window.setTimeout(() => stepToRef.current(1), Math.max(30, SPEEDS[speedIdx].ms));
    return () => window.clearTimeout(id);
  }, [run, speedIdx]);

  useEffect(() => {
    if (runningLineIdx === null) return;
    document
      .querySelector(`[data-lab-line="${runningLineIdx}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [runningLineIdx]);

  const handleKey = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [role="dialog"]')) return;
    if (document.querySelector('[role="dialog"]')) return;
    const key = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (key === 'z' || key === 'y')) {
      e.preventDefault();
      if (key === 'y' || e.shiftKey) redo();
      else undo();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (run) {
      if (key === 'arrowright') stepTo(1);
      else if (key === 'arrowleft') stepTo(-1);
      else if (key === 'p') setRun({ ...run, paused: !run.paused });
      else return;
      e.preventDefault();
      return;
    }
    if (/^[1-9]$/.test(key) && !e.repeat) {
      const word = shuffledBank[Number(key) - 1];
      if (word) handlePickChip(word);
    } else if ((key === 'backspace' || key === 'delete') && activeSlotId) {
      e.preventDefault();
      removeFromSlot(activeSlotId);
    } else if (key === 'enter' && !e.repeat) {
      if (blocksVerified && interactiveGoalMet) {
        e.preventDefault();
        soundEngine.playSfx('confirm');
        onStepComplete();
      } else if (step.slots.every((s) => Boolean(slotValues[s.slotId]))) {
        e.preventDefault();
        handleRunTest();
      }
    } else if (key === 'r' && !e.repeat) {
      handleRunTest();
    }
  };
  const handleKeyRef = useRef(handleKey);
  handleKeyRef.current = handleKey;
  useEffect(() => {
    const listener = (e: KeyboardEvent) => handleKeyRef.current(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  /** 跑完但結果不對：第 1 次只給結果讓學生推理，第 2 次標出那一行，第 3 次起給提示 */
  const reportWrongRun = (wrongSlotIds: string[]) => {
    soundEngine.playCannonShot(true);
    soundEngine.playSfx('error');
    const nextMistakes = stepMistakes + 1;
    setStepMistakes(nextMistakes);
    onMistake(step.wrongTag);

    const mine = runLab(slotValues);
    const goal = runLab(Object.fromEntries(step.slots.map((s) => [s.slotId, s.correctValue])));
    const looksSame = Boolean(mine && goal && mine.lines.join('\n') === goal.lines.join('\n'));
    setRunResult(mine && goal ? { mine, goal } : null);
    if (mine?.notes) playNotes(mine.notes);

    const bugIdx = step.blocks.findIndex((line) =>
      line.segments.some((seg) => typeof seg === 'object' && wrongSlotIds.includes(seg.slotId))
    );
    const bugSlot = step.slots.find((s) =>
      step.blocks[bugIdx]?.segments.some(
        (seg) => typeof seg === 'object' && seg.slotId === s.slotId && wrongSlotIds.includes(s.slotId)
      )
    );
    const revealLine = nextMistakes >= 2 || looksSame || !mine;
    if (revealLine && bugSlot) {
      setBugLineIdx(bugIdx);
      setActiveSlotId(bugSlot.slotId);
    }

    let text = '程式跑完了，但結果和目標不一樣。比較下面兩邊，推理是哪一塊積木造成的。';
    if (looksSame) {
      text = `這次結果碰巧和目標一樣，但第 ${bugIdx + 1} 行「${bugSlot?.placeholder}」放的積木不適合，換一份資料就會出錯。`;
    } else if (revealLine) {
      text = `結果還是和目標不一樣。Bug 在第 ${bugIdx + 1} 行「${bugSlot?.placeholder}」這一格（已框紅）。`;
    }
    if (nextMistakes >= 3 || showHint) text += ` 提示：${step.hint}`;
    setFeedback({ type: 'error', text });
    window.setTimeout(
      () => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
      80
    );
  };

  return (
    <div className="space-y-3">
      <div className="vn-stage-frame p-3 sm:p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <img
          src="./assets/bg/bg_coding_lab.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-white/90 to-sky-50/84" />

        <div className="relative z-10">
          <div className="text-xs font-black uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-amber-500" />
            學園程式除錯實驗室（真的執行你的積木 ＆ 模擬舞台）
          </div>
          <h3 className="text-base md:text-lg font-black text-slate-800">{step.title}</h3>
          <p className="text-xs md:text-sm text-slate-700 font-medium mt-0.5">
            <GlossaryText text={step.instruction} />
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('open');
              onOpenHandbook('scratch');
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border-2 border-blue-200 text-blue-700 text-xs font-extrabold transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-blue-600" />
            📘 程式手冊
          </button>

          <button
            type="button"
            onClick={() => {
              if (!showHint) {
                onUseHint();
                soundEngine.playSfx('clue');
              }
              setShowHint(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-800 text-xs font-extrabold transition cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-amber-600" />
            除錯提示
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 text-xs md:text-sm font-medium flex items-start gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-black text-amber-800">【除錯提示】：</span>
              {step.hint}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Stage */}
        <div className="lg:col-span-5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto cyber-panel p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-black text-blue-700">{blocksVerified ? '🖥️ 模擬舞台' : '🖥️ 模擬舞台（還沒修好的樣子）'}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-[11px] text-amber-800 font-extrabold">
              角色：{step.spriteBadge}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900 text-slate-100">
            <LabStageWidgets
              key={`${step.visualType}_${step.title}`}
              visualType={step.visualType}
              blocksVerified={blocksVerified}
              runCount={runCount}
              interactiveGoalMet={interactiveGoalMet}
              onInteractiveGoalMet={() => {
                setInteractiveGoalMet(true);
                if (blocksVerified) {
                  onTriggerCutIn?.();
                  setFeedback({
                    type: 'success',
                    text: `🎉 舞台互動與積木驗證雙重通過！${step.successRunMessage}`,
                  });
                }
              }}
            />
          </div>

          {step.requireInteractiveGoal && (
            <div
              className={`p-2.5 rounded-xl border-2 text-xs font-extrabold flex items-center gap-2 ${
                interactiveGoalMet
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-amber-50 border-amber-300 text-amber-800'
              }`}
            >
              <span>{interactiveGoalMet ? '✓' : '🎯'}</span>
              <span>舞台實作目標：{step.interactiveGoalLabel}</span>
            </div>
          )}

          {feedback && (
            <div
              className={`p-3 rounded-xl border-2 text-sm font-bold flex items-start gap-2 ${
                feedback.type === 'error'
                  ? 'bg-rose-50 border-rose-300 text-rose-800'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-800'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {runResult && (
            <div ref={resultRef} data-testid="lab-result" className="space-y-2.5">
              {runResult.mine.vars && runResult.mine.vars.length > 0 && (
                <div
                  data-testid="scratch-var-watch"
                  className="p-2.5 rounded-xl bg-[#e8eef7] border-2 border-[#b6c4d6] flex flex-wrap items-center gap-2"
                >
                  <span className="text-[11px] font-black text-slate-600">📊 變數監視窗：</span>
                  {runResult.mine.vars.map((v) => (
                    <span
                      key={v.name}
                      className="inline-flex items-center gap-1.5 pl-2 pr-1 py-0.5 rounded-md bg-white border border-slate-300 text-slate-800 text-xs font-extrabold shadow-2xs"
                    >
                      <span>{v.name}</span>
                      <span className="px-1.5 py-0.2 rounded bg-[#FF8C1A] text-white font-mono font-black">
                        {v.value}
                      </span>
                    </span>
                  ))}
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-2.5">
                {(
                  [
                    ['🖥️ 你的程式跑出來', runResult.mine, 'border-rose-300 bg-rose-50'],
                    ['🎯 目標結果', runResult.goal, 'border-emerald-300 bg-emerald-50'],
                  ] as const
                ).map(([title, result, tone]) => (
                  <div key={title} className={`p-3 rounded-xl border-2 ${tone}`}>
                    <div className="text-sm font-black text-slate-800 mb-1.5">{title}</div>
                    <ul className="space-y-1 text-sm font-bold text-slate-700 break-words">
                      {result.lines.map((line, i) => (
                        <li
                          key={i}
                          className={
                            line !== (result === runResult.mine ? runResult.goal : runResult.mine).lines[i]
                              ? 'bg-white rounded-lg px-2 py-0.5 text-slate-900 ring-1 ring-slate-300'
                              : 'px-2 py-0.5'
                          }
                        >
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Authentic Scratch 3.0 Step-by-Step Workspace */}
        <div className="lg:col-span-7 cyber-panel p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2 flex-wrap gap-2">
            <span className="text-xs font-black text-blue-700">
              🧩 Scratch 3.0 積木工作區（支援逐行除錯追蹤）
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="復原上一個動作"
                title="復原（Ctrl+Z）"
                disabled={isStepping || past.length === 0}
                onClick={undo}
                className="lab-tool"
              >
                <Undo2 className="w-4 h-4" />
                復原
              </button>
              <button
                type="button"
                aria-label="重做"
                title="重做（Ctrl+Y）"
                disabled={isStepping || future.length === 0}
                onClick={redo}
                className="lab-tool"
              >
                <Redo2 className="w-4 h-4" />
                重做
              </button>
              <button
                type="button"
                disabled={isStepping || Object.keys(slotValues).length === 0}
                onClick={handleClearSlots}
                className="lab-tool"
              >
                <RotateCcw className="w-4 h-4" />
                清空
              </button>
            </div>
          </div>

          {/* Scratch Blocks Blueprint Workspace Canvas */}
          <div className="p-4 rounded-2xl blueprint-canvas border-2 border-blue-200/90 space-y-1.5 overflow-x-auto shadow-inner">
            {step.blocks.map((line, lineIdx) => {
              const isRunningNow = runningLineIdx === lineIdx && bugLineIdx !== lineIdx;
              const isBugLine = bugLineIdx === lineIdx;
              const isPassedLine =
                blocksVerified || (loopRound === null && runningLineIdx !== null && lineIdx < runningLineIdx);

              return (
                <div
                  key={line.id}
                  data-lab-line={lineIdx}
                  style={{
                    marginLeft: `${line.indent * 22}px`,
                    backgroundColor: CATEGORY_COLORS[line.category],
                  }}
                  className={`scratch-block ${
                    line.isHat ? 'scratch-hat mt-2.5' : ''
                  } flex flex-wrap items-center gap-1.5 transition-all duration-150 ${
                    isRunningNow
                      ? 'ring-4 ring-amber-300 scale-[1.02] shadow-lg brightness-110'
                      : isBugLine
                      ? 'ring-4 ring-rose-500 animate-pulse shadow-lg'
                      : isPassedLine
                      ? 'ring-2 ring-emerald-300/80'
                      : ''
                  }`}
                >
                  {isRunningNow && (
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 text-amber-300 text-[10px] font-black whitespace-nowrap shrink-0">
                      ▶ {loopRound ? `第 ${loopRound} 圈${loopRound === 2 ? '…' : ''}` : '執行中'}
                    </span>
                  )}
                  {isBugLine && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black whitespace-nowrap shrink-0">
                      💥 BUG
                    </span>
                  )}

                  {line.segments.map((seg, i) => {
                    if (typeof seg === 'string') {
                      return <span key={i}>{seg}</span>;
                    }
                    const spec = step.slots.find((s) => s.slotId === seg.slotId);
                    const val = slotValues[seg.slotId];
                    const isFocused = activeSlotId === seg.slotId;
                    return (
                      <button
                        key={i}
                        type="button"
                        data-lab-slot={seg.slotId}
                        data-lab-value={val || ''}
                        onPointerDown={(e) =>
                          val &&
                          !isStepping &&
                          startPointerDrag(e, {
                            label: val,
                            selector: '[data-lab-slot]',
                            accepts: (el) => el.dataset.labSlot !== seg.slotId,
                            onStart: () => soundEngine.playSfx('select'),
                            onDrop: (el) => moveSlot(seg.slotId, el.dataset.labSlot || ''),
                            onMiss: () => removeFromSlot(seg.slotId),
                          })
                        }
                        aria-label={
                          val
                            ? `已放入 ${val}，再點一下可清空退回`
                            : `空格：${spec?.placeholder || ''}`
                        }
                        title={val ? '已選取時再點一下可直接清空退回' : `點選填入「${spec?.placeholder || ''}」`}
                        onClick={() => {
                          if (isStepping) return;
                          if (val && isFocused) {
                            removeFromSlot(seg.slotId);
                            return;
                          }
                          soundEngine.playSfx('select');
                          setActiveSlotId(seg.slotId);
                        }}
                        className={`inline-flex items-center gap-1 px-3 py-1 min-h-9 rounded-full text-sm font-black transition cursor-pointer ${
                          val
                            ? 'drag-chip bg-white text-slate-900 shadow-inner ring-2 ring-slate-900/15'
                            : 'bg-black/35 text-amber-200 border border-dashed border-white/80'
                        } ${isFocused ? 'ring-4 ring-amber-300 scale-105' : ''}`}
                      >
                        <span>{val || `［${spec?.placeholder || '？'}］`}</span>
                        {val && isFocused && (
                          <span
                            aria-hidden="true"
                            className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-rose-100 text-rose-600 text-[11px] font-black leading-none"
                          >
                            ×
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <div className="space-y-2 sticky bottom-0 z-10 -mx-3.5 px-3.5 py-2 bg-white/95 border-t-2 border-blue-200">
            <div className="text-xs sm:text-sm font-black text-slate-700">
              🧰 積木盒（拖進空格，或先點空格再點積木；點已選取的空格可退回
              <span className="hidden md:inline">，支援數字鍵 1–9 與 Enter 執行</span>）
            </div>
            <div className="flex flex-wrap gap-2 max-h-[24vh] overflow-y-auto">
              {shuffledBank.map((word, idx) => (
                <button
                  key={`${word}_${idx}`}
                  type="button"
                  data-lab-word={word}
                  disabled={isStepping}
                  onPointerDown={(e) =>
                    !isStepping &&
                    startPointerDrag(e, {
                      label: word,
                      selector: '[data-lab-slot]',
                      onStart: () => soundEngine.playSfx('select'),
                      onDrop: (el) => placeWord(el.dataset.labSlot || '', word),
                    })
                  }
                  onClick={() => handlePickChip(word)}
                  className="drag-chip px-4 py-2 rounded-full bg-blue-50 hover:bg-blue-600 hover:text-white disabled:opacity-50 text-blue-900 border-2 border-blue-300 hover:border-blue-600 text-sm font-extrabold transition shadow-xs"
                >
                  {idx < 9 && (
                    <kbd className="hidden md:inline mr-1.5 text-xs font-bold opacity-60">{idx + 1}</kbd>
                  )}
                  {word}
                </button>
              ))}
            </div>
          <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100">
            {run ? (
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="執行控制">
                <span className="text-sm font-bold text-slate-600">
                  第 {run.list[run.pos].lineIdx + 1} 行
                </span>
                <button type="button" disabled={run.pos === 0} onClick={() => {
                  stepTo(-1);
                  setRun((r) => r && { ...r, paused: true });
                }} className="lab-tool">
                  <StepBack className="w-4 h-4" />
                  上一步
                </button>
                <button
                  type="button"
                  onClick={() => setRun({ ...run, paused: !run.paused })}
                  className="lab-tool"
                >
                  {run.paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                  {run.paused ? '播放' : '暫停'}
                </button>
                <button type="button" onClick={() => stepTo(1)} className="lab-tool">
                  <StepForward className="w-4 h-4" />
                  下一步
                </button>
                <button type="button" onClick={() => setRun(null)} className="lab-tool">
                  <Square className="w-4 h-4" />
                  停止
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  title="切換執行速度"
                  onClick={() => {
                    soundEngine.playSfx('switch');
                    setSpeedIdx((i) => (i + 1) % SPEEDS.length);
                  }}
                  className="lab-tool"
                >
                  <FastForward className="w-4 h-4" />
                  {SPEEDS[speedIdx].label}
                </button>
                <button type="button" onClick={() => handleRunTest(true)} className="lab-tool">
                  <StepForward className="w-4 h-4" />
                  一步一步執行
                </button>
                <button
                  type="button"
                  title="執行（R）"
                  onClick={() => handleRunTest()}
                  className="game-btn-secondary flex items-center gap-2 px-5 py-2.5 font-black text-sm cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  執行我的程式
                </button>
              </>
            )}

            {blocksVerified && interactiveGoalMet && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSfx('confirm');
                  onStepComplete();
                }}
                className="game-btn-primary px-6 py-2.5 font-black text-sm cursor-pointer animate-bounce"
              >
                通過驗證，下一步 ➔
              </button>
            )}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};
