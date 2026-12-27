import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Gavel,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Send,
  ArrowUp,
  ArrowDown,
  GripVertical,
  ShieldCheck,
  MessageSquareWarning,
  Calculator,
  Sparkles,
} from 'lucide-react';
import {
  ChatInspectorStep,
  CourtVerdictStep,
  EmailComposerStep,
  ExpressionType,
  LegalCalcStep,
  MatrixSortStep,
  MissionStep,
  SequenceOrderStep,
} from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { GlossaryText } from './GlossaryText';
import { soundEngine } from '../utils/sound';
import { startPointerDrag } from '../utils/pointerDrag';
import { handleFoilPointerLeave, handleFoilPointerMove } from '../utils/cardTilt';

/**
 * 反盲猜 1.5 秒溫和冷靜計時：僅在實際答錯時啟動，引導國中生先看紅框診斷再重試
 */
function useMistakeCooldown(resetKey: unknown) {
  const [cooling, setCooling] = useState(false);
  const cdTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setCooling(false);
    return () => {
      if (cdTimerRef.current !== null) window.clearTimeout(cdTimerRef.current);
    };
  }, [resetKey]);

  const triggerCooldown = () => {
    if (cdTimerRef.current !== null) window.clearTimeout(cdTimerRef.current);
    setCooling(true);
    cdTimerRef.current = window.setTimeout(() => {
      setCooling(false);
      cdTimerRef.current = null;
    }, 1500);
  };

  return { cooling, triggerCooldown };
}

function shuffleItems<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface CourtroomPanelProps {
  step: Exclude<MissionStep, { kind: 'scratch-lab' }>;
  sceneBg?: string;
  onStepComplete: () => void;
  onMistake: (wrongTag: string) => void;
  onUseHint: () => void;
  onOpenHandbook: (tab?: string) => void;
  onComboHit?: (label?: string) => void;
  onTriggerCutIn?: (
    headline: string,
    subline: string,
    tone: 'blue' | 'crimson' | 'emerald' | 'gold'
  ) => void;
}

export const CourtroomPanel: React.FC<CourtroomPanelProps> = ({
  step,
  sceneBg,
  onStepComplete,
  onMistake,
  onUseHint,
  onOpenHandbook,
  onComboHit,
  onTriggerCutIn,
}) => {
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );
  const bottomFeedbackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setShowHint(false);
    setFeedback(null);
  }, [step]);

  useEffect(() => {
    if (feedback?.type === 'error') {
      bottomFeedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [feedback]);

  const handleToggleHint = () => {
    if (!showHint) {
      onUseHint();
      soundEngine.playSfx('clue');
    }
    setShowHint(true);
  };

  return (
    <div className="space-y-3">
      {/* Step Header — Legal Case Dossier Tab Style (Compact for 1366x768) */}
      <div className="dossier-folder p-3 sm:p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-700 text-white text-[11px] font-black tracking-wider mb-0.5 shadow-2xs">
            <Gavel className="w-3.5 h-3.5 text-amber-300" />
            CASE DOSSIER // 學園推理搜查庭
          </div>
          <h3 className="text-base md:text-lg font-black text-slate-800">{step.title}</h3>
          <p className="text-xs md:text-sm text-slate-600 mt-0.5">
            <GlossaryText text={step.instruction} />
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              soundEngine.playSfx('open');
              onOpenHandbook('handbookTab' in step ? step.handbookTab : 'ethics');
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-blue-50 border-2 border-blue-200 text-blue-700 text-xs font-extrabold transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-blue-600" />
            重點手冊
          </button>
          <button
            onClick={handleToggleHint}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-800 text-xs font-extrabold transition cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-amber-600" />
            提示
          </button>
        </div>
      </div>

      {/* Hint */}
      <AnimatePresence>
        {showHint && 'hint' in step && step.hint && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 text-xs md:text-sm font-medium flex items-start gap-2.5"
          >
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-black text-amber-800">【推理提示】：</span>
              {step.hint}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feedback is rendered cleanly at the synchronized bottom callout (scrolls into view on submit) */}

      {step.kind === 'court-verdict' && (
        <CourtVerdictSubEngine
          step={step}
          sceneBg={sceneBg}
          onStepComplete={onStepComplete}
          onMistake={onMistake}
          setFeedback={setFeedback}
          onComboHit={onComboHit}
          onTriggerCutIn={onTriggerCutIn}
        />
      )}
      {step.kind === 'chat-inspector' && (
        <ChatInspectorSubEngine
          step={step}
          onStepComplete={onStepComplete}
          onMistake={onMistake}
          setFeedback={setFeedback}
          onTriggerCutIn={onTriggerCutIn}
        />
      )}
      {step.kind === 'email-composer' && (
        <EmailComposerSubEngine
          step={step}
          onStepComplete={onStepComplete}
          onMistake={onMistake}
          setFeedback={setFeedback}
        />
      )}
      {step.kind === 'matrix-sort' && (
        <MatrixSortSubEngine
          step={step}
          onStepComplete={onStepComplete}
          onMistake={onMistake}
          setFeedback={setFeedback}
        />
      )}
      {step.kind === 'sequence-order' && (
        <SequenceOrderSubEngine
          step={step}
          onStepComplete={onStepComplete}
          onMistake={onMistake}
          setFeedback={setFeedback}
        />
      )}
      {step.kind === 'legal-calc' && (
        <LegalCalcSubEngine
          step={step}
          onStepComplete={onStepComplete}
          onMistake={onMistake}
          setFeedback={setFeedback}
        />
      )}

      {/* Synchronized bottom feedback callout so users scrolled to the Submit button never miss validation errors */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            ref={bottomFeedbackRef}
            key={`bottom_${feedback.type}_${feedback.text}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-3.5 rounded-2xl border-2 text-xs md:text-sm font-bold flex items-start gap-2.5 shadow-sm ${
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
    </div>
  );
};

/* 1. COURT VERDICT */
const CourtVerdictSubEngine: React.FC<{
  step: CourtVerdictStep;
  sceneBg?: string;
  onStepComplete: () => void;
  onMistake: (tag: string) => void;
  setFeedback: (f: { type: 'error' | 'success'; text: string } | null) => void;
  onComboHit?: (label?: string) => void;
  onTriggerCutIn?: (
    headline: string,
    subline: string,
    tone: 'blue' | 'crimson' | 'emerald' | 'gold'
  ) => void;
}> = ({ step, sceneBg, onStepComplete, onMistake, setFeedback, onComboHit, onTriggerCutIn }) => {
  const [caseIdx, setCaseIdx] = useState(0);
  const [pickedStatementId, setPickedStatementId] = useState<string | null>(null);
  const [pickedEvidenceId, setPickedEvidenceId] = useState<string | null>(null);
  const [pickedSecondaryId, setPickedSecondaryId] = useState<string | null>(null);
  const [caseMistakes, setCaseMistakes] = useState(0);
  const [expression, setExpression] = useState<ExpressionType>('confident');
  const [stamped, setStamped] = useState(false);
  const [flashActive, setFlashActive] = useState(false);

  const currentCase = step.cases[caseIdx];
  const { cooling, triggerCooldown } = useMistakeCooldown(currentCase?.id);

  useEffect(() => {
    setCaseIdx(0);
  }, [step]);

  useEffect(() => {
    if (!currentCase) return;
    setPickedStatementId(null);
    setPickedEvidenceId(null);
    setPickedSecondaryId(null);
    setCaseMistakes(0);
    setExpression(currentCase.initialExpression);
    setStamped(false);
    setFeedback(null);
  }, [caseIdx, currentCase, setFeedback]);

  if (!currentCase) return null;

  const handleVerdict = (
    statementId: string | null = pickedStatementId,
    evidenceId: string | null = pickedEvidenceId
  ) => {
    if (stamped || cooling) return;
    if (currentCase.requireStatementPick && !statementId) {
      soundEngine.playSfx('error');
      setFeedback({ type: 'error', text: '請先在上方對話框點選「有問題或違規的那句證言」！' });
      return;
    }

    if (!evidenceId) {
      soundEngine.playSfx('error');
      setFeedback({ type: 'error', text: '請從下方「證物／法條卡」選取正確依據再點擊舉證！' });
      return;
    }

    if (currentCase.secondaryQuestion && !pickedSecondaryId) {
      soundEngine.playSfx('error');
      setFeedback({ type: 'error', text: `請一併完成「${currentCase.secondaryQuestion.label}」選擇！` });
      return;
    }

    const statementOk =
      !currentCase.requireStatementPick ||
      currentCase.statements.find((s) => s.id === statementId)?.isContradiction;
    const evidenceOk = evidenceId === currentCase.correctEvidenceId;
    const secondaryOk =
      !currentCase.secondaryQuestion ||
      pickedSecondaryId === currentCase.secondaryQuestion.correctOptionId;

    if (!statementOk || !evidenceOk || !secondaryOk) {
      soundEngine.playSfx('error');
      triggerCooldown();
      const nextMistakes = caseMistakes + 1;
      setCaseMistakes(nextMistakes);
      setExpression('confident');
      onMistake(currentCase.wrongTag);
      const baseDiagnostic = !statementOk
        ? '上方對話框所選證言並非違規關鍵句，請重新檢視哪一句話違反了規範！'
        : !evidenceOk
        ? '所出示的法條或見解與本案構成要件不符！請重新比對選項內容，或開啟右上角「📘 重點手冊」查閱。'
        : '主法條選取正確，但下方的「刑事偵辦方式」判定有誤！請再確認是否須受害人提告。';
      setFeedback({
        type: 'error',
        text:
          nextMistakes >= 2
            ? `${baseDiagnostic} 引導提示：${currentCase.hint}`
            : baseDiagnostic,
      });
      return;
    }

    soundEngine.playObjectionSting();
    setFlashActive(true);
    setTimeout(() => setFlashActive(false), 320);
    setExpression(currentCase.stampTone === 'emerald' ? 'happy' : 'shocked');
    setStamped(true);
    onComboHit?.('舉證擊破');
    onTriggerCutIn?.(
      currentCase.stampTone === 'emerald'
        ? '裁決確立！CLEAR!!'
        : '⚡ 異議成立！BREAK!!',
      `【${currentCase.stampLabel}】`,
      currentCase.stampTone === 'emerald'
        ? 'emerald'
        : currentCase.stampTone === 'amber'
        ? 'gold'
        : 'crimson'
    );
    setFeedback({
      type: 'success',
      text: `⚡ 舉證成立！${currentCase.rebuttalQuote}`,
    });
  };

  /** 把法條卡拖到證言或證人身上，放開就等於舉證 */
  const presentEvidence = (evidenceId: string, statementId: string | null) => {
    if (stamped) return;
    setPickedEvidenceId(evidenceId);
    if (statementId) setPickedStatementId(statementId);
    if (currentCase.secondaryQuestion && !pickedSecondaryId) {
      soundEngine.playSfx('select');
      setFeedback({
        type: 'success',
        text: `法條卡已放上證物台，再選好「${currentCase.secondaryQuestion.label}」就可以判決。`,
      });
      return;
    }
    handleVerdict(statementId, evidenceId);
  };

  const handleNextCase = () => {
    soundEngine.playSfx('confirm');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (caseIdx + 1 < step.cases.length) {
      setCaseIdx((prev) => prev + 1);
    } else {
      onStepComplete();
    }
  };

  // Keyboard shortcuts: 1-4 pick evidence card, Enter submit verdict / advance case
  const keyHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyHandlerRef.current = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [role="dialog"]')) return;
    if (document.querySelector('[role="dialog"]')) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;

    if (!stamped && /^[1-4]$/.test(e.key)) {
      const ev = currentCase.evidenceOptions[Number(e.key) - 1];
      if (ev) {
        e.preventDefault();
        soundEngine.playSfx('select');
        setPickedEvidenceId(ev.id);
      }
      return;
    }

    if (e.key === 'Enter') {
      if (stamped) {
        e.preventDefault();
        handleNextCase();
      } else if (pickedEvidenceId && !cooling) {
        e.preventDefault();
        handleVerdict();
      }
    }
  };

  useEffect(() => {
    const listener = (e: KeyboardEvent) => keyHandlerRef.current(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  const courtBackdrop =
    currentCase.suspectId === 'hacker_zero'
      ? './assets/bg/bg_boss_server.jpg'
      : sceneBg || './assets/bg/bg_courtroom.jpg';
  const isBossSuspect = currentCase.suspectId === 'hacker_zero';

  return (
    <div className="relative space-y-4">
      {flashActive && (
        <div className="fixed inset-0 z-40 bg-amber-300/35 pointer-events-none transition-opacity" />
      )}

      {step.cases.length > 1 && (
        <div className="flex items-center gap-2 flex-wrap">
          {step.cases.map((c, idx) => (
            <span
              key={c.id}
              className={`px-3 py-1 rounded-full text-xs font-extrabold border ${
                idx === caseIdx
                  ? 'bg-blue-600 text-white border-blue-700 shadow-sm'
                  : idx < caseIdx
                  ? 'bg-emerald-100 text-emerald-700 border-emerald-300'
                  : 'bg-white text-slate-400 border-slate-200'
              }`}
            >
              {idx < caseIdx ? '✓ ' : ''}案件 {idx + 1}：{c.caseTitle}
            </span>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-4 items-start">
      {/* Illustrated AVG Courtroom Witness Stand Stage */}
      <div
        className="vn-stage-frame p-4 relative"
        data-court-drop={currentCase.requireStatementPick ? undefined : 'witness'}
      >
        <img
          src={courtBackdrop}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className={`pointer-events-none absolute inset-0 transition-all duration-500 ${
            isBossSuspect
              ? 'bg-gradient-to-r from-slate-950/78 via-indigo-950/52 to-slate-950/78'
              : stamped || expression === 'shocked'
              ? 'bg-gradient-to-r from-slate-950/58 via-indigo-950/32 to-slate-950/58'
              : 'bg-gradient-to-r from-white/75 via-sky-50/58 to-amber-50/68'
          }`}
        />

        {/* Dramatic Focused Witness Spotlight Cone (Activates on Verdict Break / Shocked / Boss!) */}
        {(stamped || expression === 'shocked' || expression === 'nervous' || isBossSuspect) && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              background: isBossSuspect
                ? 'radial-gradient(ellipse 42% 85% at 22% 42%, rgba(244, 63, 94, 0.30) 0%, rgba(56, 189, 248, 0.14) 45%, transparent 74%)'
                : 'radial-gradient(ellipse 46% 90% at 50% 34%, rgba(254, 249, 195, 0.44) 0%, rgba(251, 191, 36, 0.12) 48%, transparent 74%)',
            }}
          />
        )}

        {/* Subtle Floating Foreground Bokeh Orbs for Anime Depth-of-Field */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span
            className="stage-bokeh w-10 h-10 top-6 left-8"
            style={{
              background: isBossSuspect ? 'rgba(244,63,94,0.28)' : 'rgba(253,224,71,0.34)',
              animationDelay: '0s',
            }}
          />
          <span
            className="stage-bokeh w-6 h-6 bottom-12 right-12"
            style={{
              background: isBossSuspect ? 'rgba(56,189,248,0.3)' : 'rgba(147,197,253,0.4)',
              animationDelay: '1.8s',
            }}
          />
          <span
            className="stage-bokeh w-5 h-5 top-16 right-28"
            style={{
              background: 'rgba(255,255,255,0.42)',
              animationDelay: '3.2s',
            }}
          />
        </div>

        {stamped && (
          <>
            <svg width="0" height="0" className="absolute" aria-hidden="true">
              <filter id="inkRoughFilter">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" />
              </filter>
            </svg>
            <div
              style={{ filter: 'url(#inkRoughFilter)' }}
              className={`animate-stamp ink-stamp absolute top-3 right-3 z-20 px-4 py-1.5 rounded-xl font-black text-base md:text-lg tracking-widest pointer-events-none ${
                currentCase.stampTone === 'emerald'
                  ? 'border-emerald-600 text-emerald-700 bg-emerald-50/92'
                  : currentCase.stampTone === 'amber'
                  ? 'border-amber-600 text-amber-800 bg-amber-50/92'
                  : 'border-rose-600 text-rose-700 bg-rose-50/92'
              }`}
            >
              【{currentCase.stampLabel}】
            </div>
          </>
        )}

        <div className="relative z-10 flex flex-col md:flex-row gap-4 items-center md:items-start">
          <div className="shrink-0">
            <CharacterPortrait
              characterId={currentCase.suspectId}
              expression={expression}
              name={currentCase.suspectName}
              role={currentCase.suspectRole}
              size="lg"
              variant="standee"
            />
          </div>

          <div className="flex-1 w-full space-y-3">
            <div className="inline-block max-w-[76%] px-3.5 py-1 rounded-xl bg-white/92 backdrop-blur-sm border-2 border-blue-200 text-xs text-blue-900 font-extrabold shadow-xs">
              📂 案情摘要：<GlossaryText text={currentCase.sceneSummary} />
            </div>

            <div className="vn-dialogue-glass rounded-2xl p-4 space-y-2">
              <div className="text-xs font-extrabold text-blue-700">
                {currentCase.requireStatementPick
                  ? '👇 請點擊下方對話中「違反規範或出現矛盾」的那句證言：'
                  : '💬 當事人陳述證言：'}
              </div>
              {currentCase.statements.map((st) => {
                const selected = pickedStatementId === st.id;
                return (
                  <button
                    key={st.id}
                    data-court-drop={currentCase.requireStatementPick ? st.id : undefined}
                    type="button"
                    disabled={stamped || !currentCase.requireStatementPick}
                    onClick={() => {
                      soundEngine.playSfx('select');
                      setPickedStatementId(st.id);
                    }}
                    className={`w-full text-left p-3 rounded-xl border-2 text-sm font-bold transition ${
                      currentCase.requireStatementPick ? 'cursor-pointer' : 'cursor-default'
                    } ${
                      selected
                        ? 'bg-amber-100 border-amber-500 text-slate-900 shadow-sm'
                        : 'bg-white border-blue-100 text-slate-800 hover:border-blue-400'
                    }`}
                  >
                    「{st.text}」
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Evidence Bag — Legal Dossier Paper Styling */}
      <div className="dossier-folder p-4 space-y-3">
        <div className="text-sm font-black text-blue-700 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          {currentCase.promptQuestion}
        </div>
        <div className="text-xs font-bold text-slate-500">
          把卡片拖到{currentCase.requireStatementPick ? '有問題的那句證言' : '左邊的證人'}上直接舉證，或點選卡片（<span className="hidden md:inline">快捷鍵 1–4 選卡、Enter 送出</span><span className="md:hidden">點卡後按判決</span>）。
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {currentCase.evidenceOptions.map((ev, evIdx) => {
            const active = pickedEvidenceId === ev.id;
            return (
              <button
                key={ev.id}
                type="button"
                data-evidence={ev.id}
                disabled={stamped}
                onPointerDown={(e) =>
                  !stamped &&
                  startPointerDrag(e, {
                    label: `${ev.code}：${ev.title}`,
                    selector: '[data-court-drop]',
                    onStart: () => soundEngine.playSfx('select'),
                    onDrop: (el) =>
                      presentEvidence(
                        ev.id,
                        currentCase.requireStatementPick ? el.dataset.courtDrop || null : null
                      ),
                  })
                }
                onPointerMove={handleFoilPointerMove}
                onPointerLeave={handleFoilPointerLeave}
                onClick={() => {
                  soundEngine.playSfx('select');
                  setPickedEvidenceId(ev.id);
                }}
                className={`court-card foil-tilt-card text-left p-3 rounded-2xl border-2 transition ${
                  active
                    ? 'bg-blue-50 border-blue-600 text-slate-900 ring-2 ring-blue-300'
                    : 'bg-slate-50/80 border-slate-200 text-slate-700 hover:border-blue-400 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <kbd className="hidden md:inline-flex items-center justify-center w-5 h-5 rounded-md bg-slate-800 text-amber-300 font-mono text-[10px] font-black shadow-2xs">
                      {evIdx + 1}
                    </kbd>
                    <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-800 font-mono text-xs font-black">
                      {ev.code}
                    </span>
                  </span>
                  {ev.badge && (
                    <span className="text-[11px] text-blue-600 font-extrabold">{ev.badge}</span>
                  )}
                </div>
                <div className="font-black text-sm mt-1.5 text-slate-800">{ev.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{ev.summary}</div>
              </button>
            );
          })}
        </div>

        {currentCase.secondaryQuestion && (
          <div className="pt-3 border-t border-slate-200 space-y-2">
            <div className="text-xs md:text-sm font-black text-amber-700">
              ⚖️ {currentCase.secondaryQuestion.label}
            </div>
            <div className="flex flex-wrap gap-2.5">
              {currentCase.secondaryQuestion.options.map((opt) => {
                const active = pickedSecondaryId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={stamped}
                    onClick={() => {
                      soundEngine.playSfx('select');
                      setPickedSecondaryId(opt.id);
                    }}
                    className={`px-4 py-2 rounded-xl border-2 text-xs md:text-sm font-black transition cursor-pointer ${
                      active
                        ? 'bg-amber-400 text-slate-900 border-amber-500 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100">
          <div className="text-xs font-extrabold text-slate-500 flex items-center gap-2">
            {pickedEvidenceId ? (
              <span className="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-800">
                🎯 已裝填言彈：
                <strong className="text-blue-700 ml-1">
                  {currentCase.evidenceOptions.find((e) => e.id === pickedEvidenceId)?.code}
                </strong>
              </span>
            ) : (
              <span>💡 請先點選上方任一張法條／證物卡裝填言彈</span>
            )}
          </div>

          {!stamped ? (
            <button
              type="button"
              disabled={cooling}
              onClick={() => handleVerdict()}
              className="game-btn-secondary flex items-center justify-center gap-2 px-6 py-3 font-black text-sm md:text-base disabled:opacity-60 cursor-pointer"
            >
              <Gavel className="w-5 h-5" />
              {cooling ? '🛡️ 先看紅框診斷...' : '⚡ 舉證判決！'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNextCase}
              className="game-btn-primary flex items-center justify-center gap-2 px-6 py-3 font-black text-sm md:text-base cursor-pointer"
            >
              {caseIdx + 1 < step.cases.length ? '審理下一案 ➔' : '完成搜查庭裁決 ➔'}
            </button>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};

/* 2. CHAT INSPECTOR (Fake OS Forensic Window) */
const ChatInspectorSubEngine: React.FC<{
  step: ChatInspectorStep;
  onStepComplete: () => void;
  onMistake: (tag: string) => void;
  setFeedback: (f: { type: 'error' | 'success'; text: string } | null) => void;
  onTriggerCutIn?: (
    headline: string,
    subline: string,
    tone: 'blue' | 'crimson' | 'emerald' | 'gold'
  ) => void;
}> = ({ step, onStepComplete, onMistake, setFeedback, onTriggerCutIn }) => {
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [selectedFixes, setSelectedFixes] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<number | null>(null);
  const { cooling, triggerCooldown } = useMistakeCooldown(step);

  useEffect(() => {
    setFlaggedIds({});
    setSelectedFixes({});
    setSubmitting(false);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [step]);

  const toggleFlag = (msgId: string) => {
    if (submitting) return;
    soundEngine.playSfx('select');
    setFlaggedIds((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const handleVerifyChat = () => {
    if (submitting || cooling) return;
    const violations = step.messages.filter((m) => m.isViolation);
    const nonViolationsFlagged = step.messages.filter((m) => !m.isViolation && flaggedIds[m.id]);
    const missedViolations = violations.filter((m) => !flaggedIds[m.id]);

    if (nonViolationsFlagged.length > 0 || missedViolations.length > 0) {
      soundEngine.playSfx('error');
      triggerCooldown();
      onMistake(step.wrongTag);
      setFeedback({
        type: 'error',
        text: `群組違規標記尚未精確（共有 ${violations.length} 則不當訊息需圈選，請勿誤標正常訊息）！`,
      });
      return;
    }

    for (const v of violations) {
      if (v.fixOptions && v.correctFixId && selectedFixes[v.id] !== v.correctFixId) {
        soundEngine.playSfx('error');
        triggerCooldown();
        onMistake(step.wrongTag);
        setFeedback({
          type: 'error',
          text: `請為「${v.sender}」的違規發言選出符合網路禮儀的正確修正方式！`,
        });
        return;
      }
    }

    setSubmitting(true);
    soundEngine.playObjectionSting();
    onTriggerCutIn?.('調解成立！CLEARED!!', '全數違規與釣魚訊息已精準攔截', 'blue');
    setFeedback({
      type: 'success',
      text: '調解成功！你已精準攔截所有違反網路禮儀與資安原則的群組訊息！',
    });
    timerRef.current = window.setTimeout(onStepComplete, 850);
  };

  const flaggedCount = Object.values(flaggedIds).filter(Boolean).length;

  return (
    <div className="cyber-panel overflow-hidden">
      {/* Fake OS Forensic Desktop Window Bar */}
      <div className="px-4 py-2.5 bg-slate-900 text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2 text-xs font-mono font-bold text-sky-300 flex items-center gap-1.5">
            <MessageSquareWarning className="w-3.5 h-3.5 text-amber-300" />
            CYBER-AUDIT OS // {step.roomTitle}
          </span>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-blue-600/80 border border-sky-400/50 text-[11px] font-black text-white">
          🚩 已標記違規：{flaggedCount} 則
        </span>
      </div>

      <div className="p-5 space-y-4">

      <div className="space-y-3">
        {step.messages.map((msg) => {
          const isFlagged = !!flaggedIds[msg.id];
          return (
            <div
              key={msg.id}
              className={`p-3.5 rounded-2xl border-2 transition ${
                isFlagged
                  ? 'bg-rose-50/80 border-rose-300'
                  : 'bg-slate-50 border-slate-200 hover:border-blue-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <CharacterPortrait
                  characterId={msg.avatarId}
                  expression={isFlagged ? 'nervous' : 'confident'}
                  size="sm"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-700">
                      {msg.sender} <span className="text-slate-400 font-normal ml-1">{msg.time}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleFlag(msg.id)}
                      className={`px-3 py-1 rounded-full text-xs font-black transition cursor-pointer ${
                        isFlagged
                          ? 'bg-rose-500 text-white shadow-sm'
                          : 'bg-white border border-slate-300 text-slate-600 hover:border-blue-400'
                      }`}
                    >
                      {isFlagged ? '🚩 已標記違規' : '圈選違規'}
                    </button>
                  </div>
                  <p className="text-sm text-slate-800 font-medium mt-1.5 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
                    {msg.content}
                  </p>

                  {isFlagged && msg.fixOptions && (
                    <div className="mt-3 pl-3 border-l-4 border-amber-400 space-y-1.5">
                      <div className="text-xs font-black text-amber-800">
                        🔧 選擇正確的網路禮儀修正作法：
                      </div>
                      <div className="grid grid-cols-1 gap-1.5">
                        {msg.fixOptions.map((fo) => (
                          <button
                            key={fo.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playSfx('click');
                              setSelectedFixes((prev) => ({ ...prev, [msg.id]: fo.id }));
                            }}
                            className={`text-left px-3 py-2 rounded-xl text-xs border-2 transition cursor-pointer ${
                              selectedFixes[msg.id] === fo.id
                                ? 'bg-amber-100 border-amber-500 text-slate-900 font-black'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-amber-400'
                            }`}
                          >
                            {fo.text}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="button"
          disabled={submitting || cooling}
          onClick={handleVerifyChat}
          className="game-btn-primary px-6 py-3 font-black text-sm disabled:opacity-60 cursor-pointer"
        >
          {submitting
            ? '調解成立，推進中...'
            : cooling
            ? '🛡️ 先檢視紅框診斷...'
            : '送出群組調解報告 ➔'}
        </button>
      </div>
      </div>
    </div>
  );
};

/* 3. EMAIL COMPOSER */
const EmailComposerSubEngine: React.FC<{
  step: EmailComposerStep;
  onStepComplete: () => void;
  onMistake: (tag: string) => void;
  setFeedback: (f: { type: 'error' | 'success'; text: string } | null) => void;
}> = ({ step, onStepComplete, onMistake, setFeedback }) => {
  const [subjectId, setSubjectId] = useState('');
  const [bodyId, setBodyId] = useState('');
  const [sigId, setSigId] = useState('');
  const [checkedBeforeSend, setCheckedBeforeSend] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<number | null>(null);
  const { cooling, triggerCooldown } = useMistakeCooldown(step);

  useEffect(() => {
    setSubjectId('');
    setBodyId('');
    setSigId('');
    setCheckedBeforeSend(false);
    setSubmitting(false);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [step]);

  const handleSend = () => {
    if (submitting || cooling) return;
    const subOk = step.subjectOptions.find((o) => o.id === subjectId)?.isCorrect;
    const bodyOk = step.bodyOptions.find((o) => o.id === bodyId)?.isCorrect;
    const sigOk = step.signatureOptions.find((o) => o.id === sigId)?.isCorrect;
    const checkOk = !step.requirePreSendCheck || checkedBeforeSend;

    if (!subOk || !bodyOk || !sigOk || !checkOk) {
      soundEngine.playSfx('error');
      triggerCooldown();
      onMistake(step.wrongTag);
      const missing: string[] = [];
      if (!subOk) missing.push('明確的郵件主旨');
      if (!bodyOk) missing.push('清楚有禮貌的內文');
      if (!sigOk) missing.push('結尾務必署名');
      if (!checkOk) missing.push('寄出前勾選檢查確認');
      setFeedback({
        type: 'error',
        text: `正式書信格式尚有缺失：請確認【${missing.join('、')}】！`,
      });
      return;
    }

    setSubmitting(true);
    soundEngine.playSfx('confirm');
    setFeedback({
      type: 'success',
      text: '✉️ 正式郵件格式完全正確！主旨明確、用詞得體且完整署名！',
    });
    timerRef.current = window.setTimeout(onStepComplete, 700);
  };

  const pickedSubject = step.subjectOptions.find((o) => o.id === subjectId)?.text;
  const pickedBody = step.bodyOptions.find((o) => o.id === bodyId)?.text;
  const pickedSig = step.signatureOptions.find((o) => o.id === sigId)?.text;

  return (
    <div className="cyber-panel overflow-hidden">
      <div className="px-4 py-2.5 bg-slate-900 text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2 text-xs font-mono font-bold text-sky-300">
            ✉️ ACADEMY MAIL CLIENT // 正式書信撰寫視窗
          </span>
        </div>
        <span className="text-[11px] font-bold text-amber-300">草稿即時預覽</span>
      </div>

      <div className="p-5 space-y-4">
        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs font-bold text-blue-800">
          📌 情境任務：{step.scenarioContext}
        </div>

        {(pickedSubject || pickedBody || pickedSig) && (
          <div className="parchment-card p-3.5 space-y-1 text-xs">
            <div className="text-[11px] font-black text-blue-600">📄 郵件即時預覽：</div>
            <div>
              <strong>主旨：</strong>
              <span className="text-slate-800">{pickedSubject || '（尚未選擇）'}</span>
            </div>
            <div className="text-slate-700 pt-1">{pickedBody || '（尚未選擇內文）'}</div>
            <div className="text-right font-extrabold text-slate-800 pt-1">
              {pickedSig || '（尚未選擇署名）'}
            </div>
          </div>
        )}

      <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
        <div className="text-xs text-slate-500 border-b border-slate-200 pb-2">
          <strong>收件者：</strong>{' '}
          <span className="text-slate-800 font-mono font-bold">{step.recipientDisplay}</span>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-black text-blue-700">① 選擇郵件「主旨（Subject）」：</label>
          <div className="grid grid-cols-1 gap-1.5">
            {step.subjectOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  soundEngine.playSfx('select');
                  setSubjectId(opt.id);
                }}
                className={`text-left px-3 py-2 rounded-xl border-2 text-xs md:text-sm transition cursor-pointer ${
                  subjectId === opt.id
                    ? 'bg-blue-50 border-blue-600 text-blue-950 font-black'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400'
                }`}
              >
                {opt.text}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 pt-2">
          <label className="text-xs font-black text-blue-700">② 選擇郵件「正文內容」：</label>
          <div className="grid grid-cols-1 gap-1.5">
            {step.bodyOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  soundEngine.playSfx('select');
                  setBodyId(opt.id);
                }}
                className={`text-left px-3 py-2 rounded-xl border-2 text-xs md:text-sm transition cursor-pointer ${
                  bodyId === opt.id
                    ? 'bg-blue-50 border-blue-600 text-blue-950 font-black'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400'
                }`}
              >
                {opt.text}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 pt-2">
          <label className="text-xs font-black text-blue-700">③ 選擇郵件「結尾署名」：</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {step.signatureOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  soundEngine.playSfx('select');
                  setSigId(opt.id);
                }}
                className={`text-left px-3 py-2 rounded-xl border-2 text-xs transition cursor-pointer ${
                  sigId === opt.id
                    ? 'bg-blue-50 border-blue-600 text-blue-950 font-black'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400'
                }`}
              >
                {opt.text}
              </button>
            ))}
          </div>
        </div>

        {step.requirePreSendCheck && (
          <label className="flex items-center gap-2.5 pt-3 text-xs md:text-sm font-bold text-emerald-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={checkedBeforeSend}
              onChange={(e) => {
                soundEngine.playSfx('click');
                setCheckedBeforeSend(e.target.checked);
              }}
              className="w-4 h-4 accent-blue-600 rounded"
            />
            按下「傳送」鍵前，我已再次檢查主旨、用字遣詞與署名確認無誤！
          </label>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={submitting || cooling}
          onClick={handleSend}
          className="game-btn-primary flex items-center gap-2 px-6 py-3 font-black text-sm disabled:opacity-60 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          {submitting
            ? '信件傳送中...'
            : cooling
            ? '🛡️ 先檢視紅框診斷...'
            : '正式傳送信件'}
        </button>
      </div>
      </div>
    </div>
  );
};

/* 4. MATRIX SORT */
const MatrixSortSubEngine: React.FC<{
  step: MatrixSortStep;
  onStepComplete: () => void;
  onMistake: (tag: string) => void;
  setFeedback: (f: { type: 'error' | 'success'; text: string } | null) => void;
}> = ({ step, onStepComplete, onMistake, setFeedback }) => {
  const [shuffledCards, setShuffledCards] = useState(() => shuffleItems(step.cards));
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [wrongCardIds, setWrongCardIds] = useState<Record<string, boolean>>({});
  const [sortMistakes, setSortMistakes] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<number | null>(null);
  const { cooling, triggerCooldown } = useMistakeCooldown(step);

  useEffect(() => {
    const nextCards = shuffleItems(step.cards);
    setShuffledCards(nextCards);
    setAssignments({});
    setWrongCardIds({});
    setSortMistakes(0);
    setSubmitting(false);
    setSelectedCardId(nextCards[0]?.id ?? null);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [step]);

  const unassignedCards = shuffledCards.filter((c) => !assignments[c.id]);

  const assignToCategory = (categoryId: string, cardId?: string) => {
    if (submitting) return;
    const targetCardId = cardId || selectedCardId || unassignedCards[0]?.id;
    if (!targetCardId) return;
    soundEngine.playSfx('pop');
    const next = { ...assignments, [targetCardId]: categoryId };
    setAssignments(next);
    setWrongCardIds((prev) => ({ ...prev, [targetCardId]: false }));

    const nextUnassigned = shuffledCards.find((c) => c.id !== targetCardId && !next[c.id]);
    setSelectedCardId(nextUnassigned ? nextUnassigned.id : null);
  };

  const dragCard = (e: React.PointerEvent<HTMLElement>, cardId: string, label: string) => {
    if (submitting) return;
    startPointerDrag(e, {
      label,
      selector: '[data-sort-category]',
      onStart: () => soundEngine.playSfx('select'),
      onDrop: (el) => assignToCategory(el.dataset.sortCategory || '', cardId),
    });
  };

  const unassignCard = (cardId: string) => {
    if (submitting) return;
    soundEngine.playSfx('click');
    const copy = { ...assignments };
    delete copy[cardId];
    setAssignments(copy);
    setSelectedCardId(cardId);
  };

  const handleVerify = () => {
    if (submitting || cooling) return;
    if (Object.keys(assignments).length < shuffledCards.length) {
      soundEngine.playSfx('error');
      setFeedback({ type: 'error', text: '還有未分類的卡片！請先將所有卡片放入下方對應分類框。' });
      return;
    }

    const wrongs: Record<string, boolean> = {};
    let wrongCount = 0;
    shuffledCards.forEach((c) => {
      if (assignments[c.id] !== c.correctCategoryId) {
        wrongs[c.id] = true;
        wrongCount++;
      }
    });

    if (wrongCount > 0) {
      soundEngine.playSfx('error');
      triggerCooldown();
      const nextMistakes = sortMistakes + 1;
      setSortMistakes(nextMistakes);
      setWrongCardIds(wrongs);
      onMistake(step.wrongTag);
      setFeedback({
        type: 'error',
        text:
          nextMistakes >= 2
            ? `有 ${wrongCount} 張卡片分類有誤（已標紅框），點擊該卡片即可取回重分！引導提示：${step.hint}`
            : `有 ${wrongCount} 張卡片分類有誤（已標紅框），點擊紅框卡片即可取回重新歸類！可先查閱「📘 重點手冊」比對定義。`,
      });
      return;
    }

    setSubmitting(true);
    soundEngine.playObjectionSting();
    setFeedback({ type: 'success', text: '⚡ 全數精準歸類！驗證通過！' });
    timerRef.current = window.setTimeout(onStepComplete, 700);
  };

  return (
    <div className="space-y-4">
      <div className="cyber-panel p-4 space-y-2.5">
        <div className="text-xs font-black text-blue-700">
          📦 待分類卡片（拖到下方分類區，或先點卡片再點分類區）：
        </div>
        {unassignedCards.length === 0 ? (
          <div className="text-xs font-bold text-emerald-600 py-2">
            ✓ 所有卡片皆已放入分類區，請點擊右下角「確認分類結果」！
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {unassignedCards.map((card) => {
              const active = selectedCardId === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  data-sort-card={card.id}
                  onPointerDown={(e) => dragCard(e, card.id, card.label)}
                  onPointerMove={handleFoilPointerMove}
                  onPointerLeave={handleFoilPointerLeave}
                  onClick={() => {
                    soundEngine.playSfx('select');
                    setSelectedCardId(card.id);
                  }}
                  className={`drag-chip foil-tilt-card text-left px-3.5 py-2.5 rounded-xl border-2 text-xs md:text-sm transition cursor-pointer ${
                    active
                      ? 'bg-amber-100 border-amber-500 text-slate-900 ring-2 ring-amber-300 font-black'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-400 font-medium'
                  }`}
                >
                  <div>{card.label}</div>
                  {card.detail && <div className="text-[11px] text-slate-500 mt-0.5">{card.detail}</div>}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div
        className={`grid grid-cols-1 ${
          step.categories.length === 2
            ? 'md:grid-cols-2'
            : step.categories.length === 3
            ? 'md:grid-cols-3'
            : 'md:grid-cols-2 lg:grid-cols-4'
        } gap-3.5`}
      >
        {step.categories.map((cat) => {
          const assignedHere = shuffledCards.filter((c) => assignments[c.id] === cat.id);
          return (
            <div
              key={cat.id}
              data-sort-category={cat.id}
              onClick={() => assignToCategory(cat.id)}
              className="p-4 rounded-2xl bg-white border-2 border-dashed border-blue-300 hover:border-amber-500 shadow-xs transition flex flex-col justify-between min-h-[165px] cursor-pointer"
            >
              <div>
                <div className="text-sm font-black text-slate-800">{cat.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{cat.subtitle}</div>

                <div className="mt-3 space-y-1.5">
                  {assignedHere.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      data-sort-card={c.id}
                      onPointerDown={(e) => dragCard(e, c.id, c.label)}
                      onClick={(e) => {
                        e.stopPropagation();
                        unassignCard(c.id);
                      }}
                      className={`drag-chip w-full text-left px-2.5 py-1.5 rounded-xl text-sm border-2 transition ${
                        wrongCardIds[c.id]
                          ? 'bg-rose-50 border-rose-400 text-rose-800 font-black animate-pulse'
                          : 'bg-blue-50 border-blue-200 text-blue-900 font-bold hover:bg-blue-100'
                      }`}
                    >
                      {wrongCardIds[c.id] ? '❌ ' : '• '}
                      {c.label}
                      <span className="float-right text-[10px] text-slate-400">取回</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] font-bold text-blue-600 text-center">
                {selectedCardId ? '👇 點此放入選取卡片' : `已放入 ${assignedHere.length} 項`}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={submitting || cooling}
          onClick={handleVerify}
          className="game-btn-primary px-6 py-3 font-black text-sm disabled:opacity-60 cursor-pointer"
        >
          {submitting
            ? '歸類完成，推進中...'
            : cooling
            ? '🛡️ 先檢視紅框卡片...'
            : '⚡ 確認分類結果'}
        </button>
      </div>
    </div>
  );
};

/* 5. SEQUENCE ORDER */
const SequenceOrderSubEngine: React.FC<{
  step: SequenceOrderStep;
  onStepComplete: () => void;
  onMistake: (tag: string) => void;
  setFeedback: (f: { type: 'error' | 'success'; text: string } | null) => void;
}> = ({ step, onStepComplete, onMistake, setFeedback }) => {
  const [ordered, setOrdered] = useState(step.items);
  const [quizPick, setQuizPick] = useState<string>('');
  const [seqMistakes, setSeqMistakes] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<number | null>(null);
  const { cooling, triggerCooldown } = useMistakeCooldown(step);

  useEffect(() => {
    setOrdered([...step.items]);
    setQuizPick('');
    setSeqMistakes(0);
    setSubmitting(false);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [step]);

  const moveItem = (idx: number, dir: -1 | 1) => {
    if (submitting) return;
    const target = idx + dir;
    if (target < 0 || target >= ordered.length) return;
    soundEngine.playSfx('switch');
    const next = [...ordered];
    const tmp = next[idx];
    next[idx] = next[target];
    next[target] = tmp;
    setOrdered(next);
  };

  const moveItemTo = (itemId: string, targetIdx: number) => {
    if (submitting) return;
    const from = ordered.findIndex((it) => it.id === itemId);
    if (from < 0 || from === targetIdx) return;
    soundEngine.playSfx('switch');
    const next = [...ordered];
    const [moved] = next.splice(from, 1);
    next.splice(targetIdx, 0, moved);
    setOrdered(next);
  };

  const handleVerify = () => {
    if (submitting || cooling) return;
    const orderOk = ordered.every((item, idx) => item.correctOrder === idx + 1);
    const quizOk = !step.followUpQuiz || quizPick === step.followUpQuiz.correctId;

    if (!orderOk || !quizOk) {
      soundEngine.playSfx('error');
      triggerCooldown();
      const nextMistakes = seqMistakes + 1;
      setSeqMistakes(nextMistakes);
      onMistake(step.wrongTag);
      setFeedback({
        type: 'error',
        text: !orderOk
          ? nextMistakes >= 2
            ? `步驟順序尚未正確！引導提示：${step.hint}`
            : '步驟順序尚未正確！請依照運作先後邏輯上下調整，或點擊右上角「提示」查看引導。'
          : '上方順序完全正確，但下方的延伸確認題選取有誤，請重新檢視選項！',
      });
      return;
    }

    setSubmitting(true);
    soundEngine.playObjectionSting();
    setFeedback({ type: 'success', text: '✨ 步驟順序完全正確！' });
    timerRef.current = window.setTimeout(onStepComplete, 700);
  };

  return (
    <div className="cyber-panel p-5 space-y-4">
      <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs font-bold text-blue-800">
        🔬 {step.contextBanner}
      </div>

      <div className="space-y-2">
        {ordered.map((item, idx) => (
          <div
            key={item.id}
            data-seq-row={idx}
            className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200"
          >
            <div
              className="drag-chip flex flex-1 items-center gap-3"
              data-seq-item={item.id}
              onPointerDown={(e) =>
                !submitting &&
                startPointerDrag(e, {
                  label: item.label,
                  selector: '[data-seq-row]',
                  onStart: () => soundEngine.playSfx('select'),
                  onDrop: (el) => moveItemTo(item.id, Number(el.dataset.seqRow)),
                })
              }
            >
              <GripVertical className="w-5 h-5 text-slate-400 shrink-0" />
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-mono text-xs font-black flex items-center justify-center">
                {idx + 1}
              </span>
              <div>
                <div className="text-sm font-bold text-slate-800">{item.label}</div>
                {item.sublabel && <div className="text-xs text-slate-500">{item.sublabel}</div>}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={idx === 0}
                aria-label="往上移"
                onClick={() => moveItem(idx, -1)}
                className="p-2.5 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 disabled:opacity-30 text-slate-700 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={idx === ordered.length - 1}
                aria-label="往下移"
                onClick={() => moveItem(idx, 1)}
                className="p-2.5 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 disabled:opacity-30 text-slate-700 cursor-pointer"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {step.followUpQuiz && (
        <div className="pt-3 border-t border-slate-200 space-y-2">
          <div className="text-xs md:text-sm font-black text-amber-700">
            🎯 {step.followUpQuiz.question}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {step.followUpQuiz.options.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  soundEngine.playSfx('select');
                  setQuizPick(o.id);
                }}
                className={`text-left p-3 rounded-xl border-2 text-xs md:text-sm transition cursor-pointer ${
                  quizPick === o.id
                    ? 'bg-amber-100 border-amber-500 text-slate-900 font-black'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-400'
                }`}
              >
                {o.text}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          disabled={submitting || cooling}
          onClick={handleVerify}
          className="game-btn-primary px-6 py-3 font-black text-sm disabled:opacity-60 cursor-pointer"
        >
          {submitting
            ? '排序正確，推進中...'
            : cooling
            ? '🛡️ 先檢視紅框診斷...'
            : '確認排序 ➔'}
        </button>
      </div>
    </div>
  );
};

/* 6. LEGAL CALCULATOR */
const LegalCalcSubEngine: React.FC<{
  step: LegalCalcStep;
  onStepComplete: () => void;
  onMistake: (tag: string) => void;
  setFeedback: (f: { type: 'error' | 'success'; text: string } | null) => void;
}> = ({ step, onStepComplete, onMistake, setFeedback }) => {
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [calcMistakes, setCalcMistakes] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<number | null>(null);
  const { cooling, triggerCooldown } = useMistakeCooldown(step);

  useEffect(() => {
    setPicks({});
    setCalcMistakes(0);
    setSubmitting(false);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [step]);

  const handleVerify = () => {
    if (submitting || cooling) return;
    if (Object.keys(picks).length < step.problems.length) {
      soundEngine.playSfx('error');
      setFeedback({ type: 'error', text: '請完成所有法學精算題的選擇後再送出審核！' });
      return;
    }

    const wrongProb = step.problems.find((p) => picks[p.id] !== p.correctOptionId);
    if (wrongProb) {
      soundEngine.playSfx('error');
      triggerCooldown();
      const nextMistakes = calcMistakes + 1;
      setCalcMistakes(nextMistakes);
      onMistake(step.wrongTag);
      setFeedback({
        type: 'error',
        text:
          nextMistakes >= 2
            ? `「${wrongProb.badge}」計算有誤！解析引導：${wrongProb.explanation}`
            : `「${wrongProb.badge}」判定或金額核算有誤！請重新核對執行條件與折算日數，或開啟「📘 重點手冊」查閱。`,
      });
      return;
    }

    setSubmitting(true);
    soundEngine.playObjectionSting();
    setFeedback({ type: 'success', text: '⚖️ 法學精算全數正確！你已完全掌握易科／併科與團訟上限！' });
    timerRef.current = window.setTimeout(onStepComplete, 700);
  };

  return (
    <div className="space-y-4">
      {step.problems.map((prob) => (
        <div key={prob.id} className="cyber-panel p-5 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="px-3 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5 text-amber-600" />
              {prob.badge}
            </span>
            <span className="text-xs font-mono font-bold text-blue-600">{prob.formulaHint}</span>
          </div>
          <p className="text-sm text-slate-800 font-bold">
            <GlossaryText text={prob.scenario} />
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {prob.options.map((opt) => {
              const active = picks[prob.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playSfx('select');
                    setPicks((prev) => ({ ...prev, [prob.id]: opt.id }));
                  }}
                  className={`text-left p-3.5 rounded-xl border-2 transition cursor-pointer ${
                    active
                      ? 'bg-blue-50 border-blue-600 text-slate-900 ring-2 ring-blue-200'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-400'
                  }`}
                >
                  <div className="text-sm font-black">{opt.label}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{opt.detail}</div>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="flex justify-end">
        <button
          type="button"
          disabled={submitting || cooling}
          onClick={handleVerify}
          className="game-btn-secondary px-6 py-3 font-black text-sm disabled:opacity-60 cursor-pointer"
        >
          {submitting
            ? '審核完成，推進中...'
            : cooling
            ? '🛡️ 先檢視紅框診斷...'
            : '⚖️ 送出法學精算判決'}
        </button>
      </div>
    </div>
  );
};
