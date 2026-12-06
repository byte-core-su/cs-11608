import React, { useState, useEffect } from 'react';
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
}) => {
  const [slotValues, setSlotValues] = useState<Record<string, string>>({});
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [shuffledBank, setShuffledBank] = useState<string[]>(() => shuffleList(step.wordBank));
  const [stepMistakes, setStepMistakes] = useState(0);
  const [blocksVerified, setBlocksVerified] = useState(false);
  const [runCount, setRunCount] = useState(0);
  const [interactiveGoalMet, setInteractiveGoalMet] = useState(!step.requireInteractiveGoal);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  useEffect(() => {
    setSlotValues({});
    setActiveSlotId(step.slots[0]?.slotId ?? null);
    setShuffledBank(shuffleList(step.wordBank));
    setStepMistakes(0);
    setBlocksVerified(false);
    setRunCount(0);
    setInteractiveGoalMet(!step.requireInteractiveGoal);
    setShowHint(false);
    setFeedback(null);
  }, [step]);

  const handlePickChip = (word: string) => {
    soundEngine.playSfx('pop');
    const targetSlot =
      activeSlotId ||
      step.slots.find((s) => !slotValues[s.slotId])?.slotId ||
      step.slots[0]?.slotId;
    if (!targetSlot) return;

    const next = { ...slotValues, [targetSlot]: word };
    setSlotValues(next);
    setBlocksVerified(false);

    const nextEmpty = step.slots.find((s) => s.slotId !== targetSlot && !next[s.slotId]);
    setActiveSlotId(nextEmpty ? nextEmpty.slotId : targetSlot);
  };

  const handleClearSlots = () => {
    soundEngine.playSfx('click');
    setSlotValues({});
    setActiveSlotId(step.slots[0]?.slotId ?? null);
    setBlocksVerified(false);
    setFeedback(null);
  };

  const handleRunTest = () => {
    const missing = step.slots.filter((s) => !slotValues[s.slotId]);
    if (missing.length > 0) {
      soundEngine.playSfx('error');
      setFeedback({
        type: 'error',
        text: `尚有 ${missing.length} 個積木參數空格未填入！請點選右側積木白框並點擊下方積木膠囊填入。`,
      });
      return;
    }

    const wrongSlots = step.slots.filter((s) => {
      const val = (slotValues[s.slotId] || '').trim();
      const validList = [s.correctValue, ...(s.acceptedValues || [])];
      return !validList.includes(val);
    });

    if (wrongSlots.length > 0) {
      soundEngine.playSfx('error');
      const nextMistakes = stepMistakes + 1;
      setStepMistakes(nextMistakes);
      onMistake(step.wrongTag);
      setActiveSlotId(wrongSlots[0].slotId);
      setFeedback({
        type: 'error',
        text:
          nextMistakes >= 2 || showHint
            ? `程式邏輯測試發現異常（請檢查「${wrongSlots[0].placeholder}」格）！引導提示：${step.hint}`
            : `程式邏輯測試發現異常（共有 ${wrongSlots.length} 個空格數值或積木不符，已聚焦至第 1 處待檢查格）！請對照舞台邏輯重新推理，或點擊右上角「提示」。`,
      });
      return;
    }

    soundEngine.playSfx('confirm');
    setBlocksVerified(true);
    setRunCount((c) => c + 1);

    if (step.requireInteractiveGoal && !interactiveGoalMet) {
      setFeedback({
        type: 'success',
        text: `積木語法完全正確！請在左側模擬舞台完成互動驗證：「${
          step.interactiveGoalLabel || '點擊左側舞台互動按鈕'
        }」！`,
      });
      return;
    }

    setFeedback({
      type: 'success',
      text: `▶ 執行成功！${step.successRunMessage}`,
    });
  };

  return (
    <div className="space-y-4">
      <div className="cyber-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-black uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-amber-500" />
            學園程式除錯實驗室（Scratch 3.0 ＆ 模擬舞台）
          </div>
          <h3 className="text-base md:text-lg font-black text-slate-800 mt-0.5">{step.title}</h3>
          <p className="text-xs md:text-sm text-slate-600 mt-0.5">{step.instruction}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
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
        {/* Left: Stage (kept dark slate inside the canvas card so bright sprites/monitors pop!) */}
        <div className="lg:col-span-5 cyber-panel p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-black text-blue-700">🖥️ 即時視覺模擬舞台</span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-[11px] text-amber-800 font-extrabold">
              角色：{step.spriteBadge}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900 text-slate-100">
            <LabStageWidgets
              visualType={step.visualType}
              blocksVerified={blocksVerified}
              runCount={runCount}
              interactiveGoalMet={interactiveGoalMet}
              onInteractiveGoalMet={() => {
                setInteractiveGoalMet(true);
                if (blocksVerified) {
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

        {/* Right: Authentic Scratch 3.0 Light Workspace */}
        <div className="lg:col-span-7 cyber-panel p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-black text-blue-700">
              🧩 Scratch 3.0 積木組裝區（點選空格填入參數）
            </span>
            <button
              type="button"
              onClick={handleClearSlots}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重置空格
            </button>
          </div>

          <div className="space-y-1.5 p-3.5 rounded-2xl bg-[#F9FBFF] border-2 border-blue-100 overflow-x-auto shadow-inner">
            {step.blocks.map((line) => (
              <div
                key={line.id}
                style={{
                  marginLeft: `${line.indent * 22}px`,
                  backgroundColor: CATEGORY_COLORS[line.category],
                }}
                className={`scratch-block ${
                  line.isHat ? 'scratch-hat' : ''
                } flex flex-wrap items-center gap-1.5`}
              >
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
            ))}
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
                  onClick={() => handlePickChip(word)}
                  className="px-3.5 py-1.5 rounded-full bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-900 border-2 border-blue-200 hover:border-blue-600 text-xs font-extrabold transition shadow-xs cursor-pointer"
                >
                  {word}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleRunTest}
              className="game-btn-secondary flex items-center gap-2 px-5 py-2.5 font-black text-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              ▶ 執行測試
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
        </div>
      </div>
    </div>
  );
};
