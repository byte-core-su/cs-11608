import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Clock,
  Star,
  BookOpen,
  CloudUpload,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { MissionDefinition, StudentProfile } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { CourtroomPanel } from './CourtroomPanel';
import { ScratchLabPanel } from './ScratchLabPanel';
import { submitMissionScore, SubmitScoreResult } from '../services/gasApi';
import { soundEngine } from '../utils/sound';

function renderInlineMarkdown(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-black text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-blue-100/80 border border-blue-200/80 text-blue-900 font-mono text-[0.9em] font-bold"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

interface MissionRunnerProps {
  mission: MissionDefinition;
  nextMission?: MissionDefinition | null;
  profile: StudentProfile;
  onExitToHub: () => void;
  onGoNextMission?: (mission: MissionDefinition) => void;
  onMissionFinished: (missionId: string, score: number, stars: number) => void;
  onOpenHandbook: (tab?: string) => void;
}

type RunnerPhase = 'BRIEFING' | 'CHALLENGE' | 'DEBRIEF';

export const MissionRunner: React.FC<MissionRunnerProps> = ({
  mission,
  nextMission,
  profile,
  onExitToHub,
  onGoNextMission,
  onMissionFinished,
  onOpenHandbook,
}) => {
  const [phase, setPhase] = useState<RunnerPhase>('BRIEFING');
  const [dialogIdx, setDialogIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [wrongTags, setWrongTags] = useState<string[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [finalScore, setFinalScore] = useState(100);
  const [finalStars, setFinalStars] = useState(3);
  const [uploadStatus, setUploadStatus] = useState<SubmitScoreResult | null>(null);
  const [uploading, setUploading] = useState(false);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    timerRef.current = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleRecordMistake = (tag: string) => {
    setMistakeCount((c) => c + 1);
    setWrongTags((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
  };

  const handleUseHint = () => {
    setHintsUsed((h) => h + 1);
  };

  const finishAllSteps = async () => {
    if (timerRef.current) clearInterval(timerRef.current);

    const rawScore = 100 - mistakeCount * 6 - hintsUsed * 3;
    const computedScore = Math.max(60, Math.min(100, rawScore));
    const computedStars = computedScore >= 90 ? 3 : computedScore >= 75 ? 2 : 1;

    setFinalScore(computedScore);
    setFinalStars(computedStars);
    setPhase('DEBRIEF');
    soundEngine.playSfx('victory', 0.65);

    try {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }

    onMissionFinished(mission.id, computedScore, computedStars);
    await triggerScoreUpload(computedScore, computedStars, elapsedSec, wrongTags);
  };

  const triggerScoreUpload = async (
    sc: number,
    st: number,
    dur: number,
    tags: string[]
  ) => {
    setUploading(true);
    const result = await submitMissionScore(profile, {
      missionId: mission.id,
      missionType: mission.type,
      score: sc,
      stars: st,
      durationSec: dur,
      wrongTags: tags,
    });
    setUploadStatus(result);
    setUploading(false);
  };

  const handleReplayMission = () => {
    soundEngine.playSfx('switch');
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase('CHALLENGE');
    setDialogIdx(0);
    setStepIdx(0);
    setElapsedSec(0);
    setMistakeCount(0);
    setWrongTags([]);
    setHintsUsed(0);
    setUploadStatus(null);
    timerRef.current = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
  };

  const handleStepComplete = () => {
    if (stepIdx + 1 < mission.steps.length) {
      setStepIdx((i) => i + 1);
    } else {
      finishAllSteps();
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentDialog = mission.briefing[dialogIdx];
  const currentStep = mission.steps[stepIdx];

  return (
    <div className="min-h-screen p-4 md:p-6 max-w-6xl mx-auto space-y-5">
      {/* Crisp White Academy Top Bar */}
      <header className="cyber-panel px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('click');
              onExitToHub();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 border border-slate-200 text-xs font-extrabold text-slate-700 hover:text-blue-700 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            返回大廳
          </button>

          <div>
            <div className="flex items-center gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-lg text-xs font-mono font-black ${
                  mission.type === 'SIDE'
                    ? 'bg-amber-400 text-slate-900'
                    : 'bg-blue-600 text-white'
                }`}
              >
                {mission.type === 'SIDE' ? `⭐ ${mission.id}` : mission.id}
              </span>
              <h2 className="text-sm md:text-base font-black text-slate-800">{mission.title}</h2>
            </div>
            <div className="text-[11px] text-slate-500 font-medium">
              📖 {mission.bookPages}（單元 {mission.sectionCode}）
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {phase === 'CHALLENGE' && (
            <div className="flex items-center gap-1.5">
              {mission.steps.map((_, idx) => (
                <span
                  key={idx}
                  className={`px-2.5 py-1 rounded-xl text-xs font-black ${
                    idx === stepIdx
                      ? 'bg-blue-600 text-white shadow-sm'
                      : idx < stepIdx
                      ? 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  Step {idx + 1}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-mono font-black text-blue-700">
            <Clock className="w-3.5 h-3.5" />
            {formatTime(elapsedSec)}
          </div>
        </div>
      </header>

      {/* PHASE 1: BRIEFING */}
      {phase === 'BRIEFING' && currentDialog && (
        <div className="cyber-panel p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-black tracking-wider text-blue-600 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              任務前導劇情（{dialogIdx + 1} / {mission.briefing.length}）
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playSfx('switch');
                setPhase('CHALLENGE');
              }}
              className="text-xs font-extrabold text-slate-400 hover:text-blue-600 underline cursor-pointer"
            >
              略過劇情直接挑戰 ➔
            </button>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-6 py-2">
            <CharacterPortrait
              characterId={currentDialog.speakerId}
              expression={currentDialog.expression}
              name={currentDialog.speakerName}
              role={currentDialog.speakerTitle}
              size="lg"
            />

            <div className="flex-1 parchment-card p-5 md:p-6 space-y-2.5 w-full">
              <div className="inline-block px-3 py-0.5 rounded-full bg-blue-600 text-white text-xs font-extrabold">
                {currentDialog.speakerName}
                {currentDialog.speakerTitle ? ` ‧ ${currentDialog.speakerTitle}` : ''}
              </div>
              <p className="text-base md:text-lg text-slate-800 leading-relaxed font-bold">
                「{currentDialog.text}」
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                soundEngine.playSfx('select');
                if (dialogIdx + 1 < mission.briefing.length) {
                  setDialogIdx((d) => d + 1);
                } else {
                  setPhase('CHALLENGE');
                }
              }}
              className="game-btn-primary flex items-center gap-2 px-6 py-3 font-black text-sm md:text-base cursor-pointer"
            >
              {dialogIdx + 1 < mission.briefing.length ? '下一句對話' : '⚡ 開始挑戰！'}
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* PHASE 2: INTERACTIVE CHALLENGE */}
      {phase === 'CHALLENGE' && currentStep && (
        <div>
          {currentStep.kind === 'scratch-lab' ? (
            <ScratchLabPanel
              step={currentStep}
              onStepComplete={handleStepComplete}
              onMistake={handleRecordMistake}
              onUseHint={handleUseHint}
              onOpenHandbook={onOpenHandbook}
            />
          ) : (
            <CourtroomPanel
              step={currentStep}
              onStepComplete={handleStepComplete}
              onMistake={handleRecordMistake}
              onUseHint={handleUseHint}
              onOpenHandbook={onOpenHandbook}
            />
          )}
        </div>
      )}

      {/* PHASE 3: DEBRIEF */}
      {phase === 'DEBRIEF' && (
        <div className="cyber-panel p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-4">
              <CharacterPortrait
                characterId="commander_lin"
                expression="happy"
                name="林嵐 總指揮"
                size="md"
              />
              <div>
                <div className="text-xs font-black tracking-widest text-blue-600">
                  STAGE CLEAR // 過關結算
                </div>
                <h3 className="text-2xl font-black text-slate-800 mt-1">
                  {mission.id}《{mission.title}》順利過關！
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  耗時：{formatTime(elapsedSec)} ｜ 失誤：{mistakeCount} 次 ｜ 提示：{hintsUsed} 次
                </p>
              </div>
            </div>

            <div className="text-center px-6 py-4 rounded-2xl bg-amber-50 border-2 border-amber-300">
              <div className="flex justify-center gap-1 text-amber-400 mb-1">
                {Array.from({ length: 3 }, (_, i) => (
                  <Star
                    key={i}
                    className={`w-7 h-7 ${
                      i < finalStars ? 'fill-amber-400 text-amber-500' : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
              <div className="text-3xl font-black text-slate-800">{finalScore} 分</div>
            </div>
          </div>

          <div className="parchment-card p-5 md:p-6 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-blue-200/70 pb-2">
              <h4 className="text-base font-black text-blue-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                📖 課本重點復盤卡：{mission.review.coreTitle}
              </h4>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-xs font-bold">
                {mission.review.bookPages}
              </span>
            </div>

            <ul className="list-disc pl-5 space-y-1.5 text-xs md:text-sm text-slate-700 font-medium leading-relaxed">
              {mission.review.bulletPoints.map((pt, idx) => (
                <li key={idx}>{renderInlineMarkdown(pt)}</li>
              ))}
            </ul>

            {mission.review.keyTermHighlight && (
              <div className="p-3 rounded-xl bg-amber-100/80 border border-amber-300 text-xs md:text-sm text-amber-950 font-black">
                🔑 必考關鍵句：{renderInlineMarkdown(mission.review.keyTermHighlight)}
              </div>
            )}
          </div>

          {wrongTags.length > 0 && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
              <div className="text-xs font-extrabold text-rose-700 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                本關曾觸發之易錯觀念提醒：
              </div>
              <div className="flex flex-wrap gap-2">
                {wrongTags.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-full bg-white border border-rose-300 text-xs text-rose-700 font-bold"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs md:text-sm">
              <CloudUpload className="w-5 h-5 text-blue-600 shrink-0" />
              {uploading ? (
                <span className="text-blue-700 font-bold">正在同步成績至 Google 試算表...</span>
              ) : uploadStatus ? (
                <span
                  className={
                    uploadStatus.synced ? 'text-emerald-700 font-bold' : 'text-slate-600 font-medium'
                  }
                >
                  {uploadStatus.synced && <CheckCircle2 className="w-4 h-4 inline mr-1" />}
                  {uploadStatus.message}
                </span>
              ) : null}
            </div>

            {uploadStatus && uploadStatus.mode === 'QUEUED_OFFLINE' && (
              <button
                type="button"
                onClick={() =>
                  triggerScoreUpload(finalScore, finalStars, elapsedSec, wrongTags)
                }
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-400 text-slate-900 text-xs font-black cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                重試上傳
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSfx('click');
                  onExitToHub();
                }}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-black text-sm cursor-pointer transition"
              >
                <ArrowLeft className="w-4 h-4" />
                返回關卡大廳
              </button>

              <button
                type="button"
                onClick={handleReplayMission}
                className="game-btn-secondary flex items-center gap-1.5 px-5 py-2.5 font-black text-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {finalStars < 3 ? '再挑戰衝三星' : '重新練習本關'}
              </button>
            </div>

            {nextMission && onGoNextMission && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playObjectionSting();
                  onGoNextMission(nextMission);
                }}
                className="game-btn-primary flex items-center gap-2 px-6 py-3 font-black text-sm md:text-base cursor-pointer"
              >
                下一關：{nextMission.id}《{nextMission.title}》
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
