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
} from 'lucide-react';
import { ScratchCategory, ScratchLabStep } from '../types/game';
import { LabStageWidgets } from './LabStageWidgets';
import { soundEngine } from '../utils/sound';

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
  const [isStepping, setIsStepping] = useState(false);
  const [runningLineIdx, setRunningLineIdx] = useState<number | null>(null);
  const [bugLineIdx, setBugLineIdx] = useState<number | null>(null);
  const [runSpeed, setRunSpeed] = useState<1 | 2>(1);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  const stepTimerRef = useRef<number | null>(null);

  const clearStepTimer = () => {
    if (stepTimerRef.current !== null) {
      window.clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
  };

  useEffect(() => {
    clearStepTimer();
    setSlotValues({});
    setActiveSlotId(step.slots[0]?.slotId ?? null);
    setShuffledBank(shuffleList(step.wordBank));
    setStepMistakes(0);
    setBlocksVerified(false);
    setRunCount(0);
    setInteractiveGoalMet(!step.requireInteractiveGoal);
    setShowHint(false);
    setIsStepping(false);
    setRunningLineIdx(null);
    setBugLineIdx(null);
    setFeedback(null);
    return clearStepTimer;
  }, [step]);

  const handlePickChip = (word: string) => {
    if (isStepping) return;
    soundEngine.playSfx('pop');
    const targetSlot =
      activeSlotId ||
      step.slots.find((s) => !slotValues[s.slotId])?.slotId ||
      step.slots[0]?.slotId;
    if (!targetSlot) return;

    const next = { ...slotValues, [targetSlot]: word };
    setSlotValues(next);
    setBlocksVerified(false);
    setBugLineIdx(null);

    const nextEmpty = step.slots.find((s) => s.slotId !== targetSlot && !next[s.slotId]);
    setActiveSlotId(nextEmpty ? nextEmpty.slotId : targetSlot);
  };

  const handleClearActiveSlot = () => {
    if (isStepping || !activeSlotId || !slotValues[activeSlotId]) return;
    soundEngine.playSfx('click');
    const copy = { ...slotValues };
    delete copy[activeSlotId];
    setSlotValues(copy);
    setBlocksVerified(false);
    setBugLineIdx(null);
  };

  const handleClearSlots = () => {
    clearStepTimer();
    soundEngine.playSfx('click');
    setSlotValues({});
    setActiveSlotId(step.slots[0]?.slotId ?? null);
    setBlocksVerified(false);
    setIsStepping(false);
    setRunningLineIdx(null);
    setBugLineIdx(null);
    setFeedback(null);
  };

  const handleRunTest = () => {
    if (isStepping) return;

    const missing = step.slots.filter((s) => !slotValues[s.slotId]);
    if (missing.length > 0) {
      soundEngine.playSfx('error');
      setFeedback({
        type: 'error',
        text: `尚有 ${missing.length} 個積木參數空格未填入！請點選右側積木白框並點擊下方積木膠囊填入。`,
      });
      return;
    }

    // Build line-by-line error lookup for Human-Resource-Machine style step execution
    const wrongSlots = step.slots.filter((s) => {
      const val = (slotValues[s.slotId] || '').trim();
      const validList = [s.correctValue, ...(s.acceptedValues || [])];
      return !validList.includes(val);
    });
    const wrongSlotIds = new Set(wrongSlots.map((s) => s.slotId));

    setIsStepping(true);
    setBugLineIdx(null);
    setFeedback(null);

    const delayMs = runSpeed === 2 ? 75 : 155;
    let idx = 0;

    const executeNextLine = () => {
      if (idx >= step.blocks.length) {
        // Every single line executed cleanly!
        setIsStepping(false);
        setRunningLineIdx(null);
        soundEngine.playSfx('confirm');
        setBlocksVerified(true);
        setRunCount((c) => c + 1);

        if (step.requireInteractiveGoal && !interactiveGoalMet) {
          setFeedback({
            type: 'success',
            text: `逐行驗證完全正確！請在左側模擬舞台完成互動實作：「${
              step.interactiveGoalLabel || '點擊左側舞台互動按鈕'
            }」！`,
          });
          return;
        }

        onTriggerCutIn?.();
        setFeedback({
          type: 'success',
          text: `🎉 逐行驗證全數通過！${step.successRunMessage}`,
        });
        return;
      }

      setRunningLineIdx(idx);
      const line = step.blocks[idx];

      // Check if any slot on THIS block line is wrong
      const failingSeg = line.segments.find(
        (seg): seg is { slotId: string } =>
          typeof seg === 'object' && wrongSlotIds.has(seg.slotId)
      );

      if (failingSeg) {
        const failedSpec = step.slots.find((s) => s.slotId === failingSeg.slotId) || wrongSlots[0];
        soundEngine.playCannonShot(true);
        soundEngine.playSfx('error');
        const nextMistakes = stepMistakes + 1;
        setStepMistakes(nextMistakes);
        setIsStepping(false);
        setBugLineIdx(idx);
        onMistake(step.wrongTag);
        setActiveSlotId(failedSpec.slotId);
        setFeedback({
          type: 'error',
          text:
            nextMistakes >= 2 || showHint
              ? `💥 第 ${idx + 1} 行積木執行異常（請檢查「${failedSpec.placeholder}」格）！引導提示：${step.hint}`
              : `💥 程式執行至第 ${idx + 1} 行發生 Bug 中斷（共 ${wrongSlots.length} 處參數異常，已鎖定該行紅框）！請對照舞台邏輯重新推理，或點擊「📘 程式手冊」／「除錯提示」。`,
        });
        return;
      }

      soundEngine.playStepTick(idx);
      idx += 1;
      stepTimerRef.current = window.setTimeout(executeNextLine, delayMs);
    };

    executeNextLine();
  };

  return (
    <div className="space-y-4">
      <div className="vn-stage-frame p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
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
            學園程式除錯實驗室（Scratch 3.0 逐行執行器 ＆ 模擬舞台）
          </div>
          <h3 className="text-base md:text-lg font-black text-slate-800 mt-0.5">{step.title}</h3>
          <p className="text-xs md:text-sm text-slate-700 font-medium mt-0.5">{step.instruction}</p>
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

      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className={`p-3.5 rounded-2xl border-2 text-xs md:text-sm font-bold flex items-start gap-2.5 ${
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
            <div>{feedback.text}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Stage */}
        <div className="lg:col-span-5 cyber-panel p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-black text-blue-700">🖥️ 即時視覺模擬舞台</span>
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
        </div>

        {/* Right: Authentic Scratch 3.0 Step-by-Step Workspace */}
        <div className="lg:col-span-7 cyber-panel p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2 flex-wrap gap-2">
            <span className="text-xs font-black text-blue-700">
              🧩 Scratch 3.0 積木工作區（支援逐行除錯追蹤）
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSfx('switch');
                  setRunSpeed((s) => (s === 1 ? 2 : 1));
                }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-black transition cursor-pointer ${
                  runSpeed === 2
                    ? 'bg-amber-100 border-amber-400 text-amber-900'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-blue-400'
                }`}
                title="切換逐行執行速度"
              >
                <FastForward className="w-3 h-3" />
                {runSpeed}× 速度
              </button>

              {activeSlotId && slotValues[activeSlotId] && (
                <button
                  type="button"
                  onClick={handleClearActiveSlot}
                  className="text-xs font-bold text-blue-600 hover:text-rose-600 cursor-pointer"
                >
                  清除此格
                </button>
              )}

              <button
                type="button"
                onClick={handleClearSlots}
                className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-rose-600 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                清空重填
              </button>
            </div>
          </div>

          {/* Scratch Blocks Canvas */}
          <div className="p-4 rounded-2xl bg-[#f4f8ff] border-2 border-blue-200/80 space-y-1.5 overflow-x-auto shadow-inner">
            {step.blocks.map((line, lineIdx) => {
              const isRunningNow = runningLineIdx === lineIdx && bugLineIdx !== lineIdx;
              const isBugLine = bugLineIdx === lineIdx;
              const isPassedLine =
                blocksVerified || (runningLineIdx !== null && lineIdx < runningLineIdx);

              return (
                <div
                  key={line.id}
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
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 text-amber-300 text-[10px] font-black">
                      ▶ 執行中
                    </span>
                  )}
                  {isBugLine && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black">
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
                        onClick={() => {
                          if (isStepping) return;
                          soundEngine.playSfx('select');
                          setActiveSlotId(seg.slotId);
                        }}
                        className={`px-2.5 py-0.5 rounded-full text-xs font-black transition cursor-pointer ${
                          val
                            ? 'bg-white text-slate-900 shadow-inner ring-2 ring-slate-900/15'
                            : 'bg-black/35 text-amber-200 border border-dashed border-white/80'
                        } ${isFocused ? 'ring-2 ring-blue-600 scale-105' : ''}`}
                      >
                        {val || `［${spec?.placeholder || '？'}］`}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-black text-slate-700">
              🧰 候選積木與參數膠囊庫（點擊填入目前選取空格）：
            </div>
            <div className="flex flex-wrap gap-2">
              {shuffledBank.map((word, idx) => (
                <button
                  key={`${word}_${idx}`}
                  type="button"
                  disabled={isStepping}
                  onClick={() => handlePickChip(word)}
                  className="px-3.5 py-1.5 rounded-full bg-blue-50 hover:bg-blue-600 hover:text-white disabled:opacity-50 text-blue-900 border-2 border-blue-200 hover:border-blue-600 text-xs font-extrabold transition shadow-xs cursor-pointer"
                >
                  {word}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              disabled={isStepping}
              onClick={handleRunTest}
              className="game-btn-secondary flex items-center gap-2 px-5 py-2.5 font-black text-sm disabled:opacity-60 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {isStepping ? '逐行執行中...' : '▶ 逐行執行測試'}
            </button>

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

          {/* Synchronized bottom feedback strip so students scrolled to bottom always see bug/clear status */}
          {feedback && (
            <div
              className={`p-3 rounded-xl border-2 text-xs font-bold flex items-start gap-2 ${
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
        </div>
      </div>
    </div>
  );
};
