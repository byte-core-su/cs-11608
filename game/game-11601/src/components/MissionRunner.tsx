import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Award,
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
  Shield,
  Flame,
  Music,
  Volume2,
  VolumeX,
  PenLine,
  ZoomIn,
} from 'lucide-react';
import { MissionDefinition, StudentProfile } from '../types/game';
import { COMMANDER_ACTION_PORTRAIT, getPlayerAvatarOption } from '../data/avatars';
import { CharacterPortrait } from './CharacterPortrait';
import { CourtroomPanel } from './CourtroomPanel';
import { ScratchLabPanel } from './ScratchLabPanel';
import { DraftPad } from './DraftPad';
import {
  AcademyMedalPayload,
  AnimeCutInOverlay,
  CutInPayload,
  EpisodeTitleCard,
  evaluateAcademyMedalCeremony,
  MedalCeremonyOverlay,
} from './CinematicOverlay';
import {
  ComboGaugePill,
  FloatingScoreLayer,
  FloatingScorePop,
  HitStopFlash,
  SpeedBonusBar,
} from './JuiceEffects';
import { submitMissionScore, SubmitScoreResult } from '../services/gasApi';
import {
  autoAdvanceDelay,
  DialoguePrefs,
  loadDialoguePrefs,
  nextTextSpeed,
  saveDialoguePrefs,
  TEXT_SPEED_LABEL,
  TEXT_SPEED_MS,
} from '../utils/dialoguePrefs';
import { loadCheckpoint, saveCheckpoint } from '../utils/checkpoint';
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

export interface MissionCompletionStats {
  missionId: string;
  score: number;
  stars: number;
  durationSec: number;
  mistakes: number;
  hintsUsed: number;
  wrongTags: string[];
}

interface MissionRunnerProps {
  mission: MissionDefinition;
  nextMission?: MissionDefinition | null;
  profile: StudentProfile;
  completedMissionIds?: string[];
  onExitToHub: () => void;
  onGoNextMission?: (mission: MissionDefinition) => void;
  onMissionFinished: (stats: MissionCompletionStats) => void;
  onOpenHandbook: (tab?: string) => void;
  onOpenReport?: () => void;
  muted: boolean;
  onToggleMute: () => void;
  bgmEnabled: boolean;
  onToggleBgm: () => void;
  projectorMode?: boolean;
  onToggleProjectorMode?: () => void;
}

type RunnerPhase = 'BRIEFING' | 'CHALLENGE' | 'DEBRIEF';

const MAX_HP = 5;

export const MissionRunner: React.FC<MissionRunnerProps> = ({
  mission,
  nextMission,
  profile,
  completedMissionIds = [],
  onExitToHub,
  onGoNextMission,
  onMissionFinished,
  onOpenHandbook,
  onOpenReport,
  muted,
  onToggleMute,
  bgmEnabled,
  onToggleBgm,
  projectorMode = false,
  onToggleProjectorMode,
}) => {
  // 有中途存檔就直接回到上次的步驟
  const [resumeFrom, setResumeFrom] = useState(() =>
    loadCheckpoint(profile, mission.id, mission.steps.length)
  );
  const [showEpisodeCard, setShowEpisodeCard] = useState(!resumeFrom);
  const [phase, setPhase] = useState<RunnerPhase>(resumeFrom ? 'CHALLENGE' : 'BRIEFING');
  const [dialoguePrefs, setDialoguePrefs] = useState(loadDialoguePrefs);
  const [runKey, setRunKey] = useState(0);
  const [logOpen, setLogOpen] = useState(false);
  const [draftOpen, setDraftOpen] = useState(false);
  const [dialogIdx, setDialogIdx] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const skipTypeOnceRef = useRef(false);
  const [stepIdx, setStepIdx] = useState(resumeFrom?.stepIdx ?? 0);
  const [elapsedSec, setElapsedSec] = useState(resumeFrom?.elapsedSec ?? 0);
  const [hp, setHp] = useState(resumeFrom?.hp ?? MAX_HP);
  const [hpSupportNotice, setHpSupportNotice] = useState(false);
  const [mistakeCount, setMistakeCount] = useState(resumeFrom?.mistakes ?? 0);
  const [wrongTags, setWrongTags] = useState<string[]>(resumeFrom?.wrongTags ?? []);
  const [hintsUsed, setHintsUsed] = useState(resumeFrom?.hintsUsed ?? 0);
  const [finalScore, setFinalScore] = useState(100);
  const [finalStars, setFinalStars] = useState(3);
  const [uploadStatus, setUploadStatus] = useState<SubmitScoreResult | null>(null);
  const [uploading, setUploading] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [cutIn, setCutIn] = useState<CutInPayload | null>(null);
  const [slowMoFlash, setSlowMoFlash] = useState(false);
  const [wipeKey, setWipeKey] = useState<number | null>(null);
  const [medalCeremony, setMedalCeremony] = useState<AcademyMedalPayload | null>(null);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [stepElapsedSec, setStepElapsedSec] = useState(0);
  const [speedHits, setSpeedHits] = useState(0);
  const [scorePops, setScorePops] = useState<FloatingScorePop[]>([]);
  const [hitStopActive, setHitStopActive] = useState(false);

  const timerRef = useRef<number | null>(null);
  const lastRepeatRef = useRef(0);
  const comboRef = useRef(0);
  comboRef.current = combo;
  const stepElapsedRef = useRef(0);
  stepElapsedRef.current = stepElapsedSec;
  const hitCountedForStepRef = useRef(-1);
  const isBoss = mission.chapter === 'FINAL';
  const currentDialog = mission.briefing[dialogIdx];
  const currentStep = mission.steps[stepIdx];
  const playerAvatarSrc = getPlayerAvatarOption(profile.avatarId).src;
  const sceneBg = isBoss
    ? './assets/bg/bg_boss_server.jpg'
    : mission.chapter === 'L02' || currentStep?.kind === 'scratch-lab'
    ? './assets/bg/bg_coding_lab.jpg'
    : './assets/bg/bg_courtroom.jpg';

  const handleCloseEpisodeCard = useCallback(() => {
    setShowEpisodeCard(false);
  }, []);

  // Scroll smoothly back to top whenever phase or step changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [phase, stepIdx]);

  // Adaptive BGM per scene/phase
  useEffect(() => {
    if (isBoss) {
      soundEngine.setBgmTheme('boss');
    } else if (phase === 'CHALLENGE' && currentStep?.kind === 'scratch-lab') {
      soundEngine.setBgmTheme('lab');
    } else if (phase === 'DEBRIEF') {
      soundEngine.setBgmTheme('hub');
    } else {
      soundEngine.setBgmTheme('court');
    }
  }, [isBoss, phase, currentStep]);

  // 中途存檔：有進度或有失誤才存，過關後清除
  useEffect(() => {
    if (phase === 'DEBRIEF') {
      saveCheckpoint(profile, mission.id, null);
    } else if (phase === 'CHALLENGE' && (stepIdx > 0 || mistakeCount > 0 || hintsUsed > 0)) {
      saveCheckpoint(profile, mission.id, {
        stepIdx,
        mistakes: mistakeCount,
        wrongTags,
        hintsUsed,
        hp,
        elapsedSec,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.classId, profile.seatNo, mission.id, phase, stepIdx, mistakeCount, wrongTags, hintsUsed, hp, elapsedSec]);

  const updateDialoguePrefs = (patch: Partial<DialoguePrefs>) => {
    soundEngine.playSfx('switch');
    setDialoguePrefs((prev) => {
      const next = { ...prev, ...patch };
      saveDialoguePrefs(next);
      return next;
    });
  };

  // Reset per-step speed bonus clock when advancing steps
  useEffect(() => {
    setStepElapsedSec(0);
    hitCountedForStepRef.current = -1;
  }, [stepIdx, runKey]);

  // Elapsed mission clock (paused during Episode Title Card and Debrief)
  useEffect(() => {
    if (showEpisodeCard || phase === 'DEBRIEF') {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    timerRef.current = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
      if (phase === 'CHALLENGE') {
        setStepElapsedSec((st) => st + 1);
      }
    }, 1000);
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [showEpisodeCard, phase]);

  // Visual-Novel Typewriter effect for Briefing dialog
  useEffect(() => {
    if (phase !== 'BRIEFING' || !currentDialog || showEpisodeCard) return;
    const fullLen = currentDialog.text.length;
    if (skipTypeOnceRef.current) {
      skipTypeOnceRef.current = false;
      setTypedChars(fullLen);
      return;
    }
    const charMs = TEXT_SPEED_MS[dialoguePrefs.speed];
    if (charMs === 0) {
      setTypedChars(fullLen);
      return;
    }
    setTypedChars(0);
    let count = 0;
    const cadence = soundEngine.getVoiceCadence(currentDialog.speakerId);
    const id = window.setInterval(() => {
      count += 1;
      setTypedChars(count);
      if (count % cadence === 1 && count <= fullLen) {
        soundEngine.playVoiceBlip(currentDialog.speakerId, currentDialog.text[count - 1]);
      }
      if (count >= fullLen) {
        window.clearInterval(id);
      }
    }, charMs);
    return () => window.clearInterval(id);
  }, [phase, dialogIdx, currentDialog, showEpisodeCard, dialoguePrefs.speed]);

  const triggerShake = useCallback(() => {
    setShaking(false);
    window.setTimeout(() => setShaking(true), 10);
    window.setTimeout(() => setShaking(false), 480);
  }, []);

  const triggerSceneWipe = useCallback(() => {
    const id = Date.now();
    setWipeKey(id);
    window.setTimeout(() => {
      setWipeKey((cur) => (cur === id ? null : cur));
    }, 520);
  }, []);

  const triggerCutIn = useCallback(
    (payload: Omit<CutInPayload, 'id'>) => {
      const id = Date.now();
      setCutIn({ ...payload, id });
      triggerShake();
      window.setTimeout(() => {
        setCutIn((prev) => (prev && prev.id === id ? null : prev));
      }, 880);
    },
    [triggerShake]
  );

  const pushScorePop = useCallback(
    (text: string, tone: FloatingScorePop['tone'], subtext?: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setScorePops((prev) => [...prev.slice(-2), { id, text, subtext, tone }]);
      window.setTimeout(() => {
        setScorePops((prev) => prev.filter((p) => p.id !== id));
      }, 1150);
    },
    []
  );

  const triggerHitStop = useCallback(() => {
    setHitStopActive(false);
    window.setTimeout(() => setHitStopActive(true), 8);
    window.setTimeout(() => setHitStopActive(false), 250);
  }, []);

  const triggerComboHit = useCallback(
    (label = '精準判斷') => {
      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      hitCountedForStepRef.current = stepIdx;
      soundEngine.playComboHit(nextCombo);
      triggerHitStop();

      const bonusPts = 100 + (nextCombo - 1) * 50;
      if (nextCombo >= 3) {
        pushScorePop(`🔥 ${nextCombo}× FEVER!!`, 'rainbow', `+${bonusPts} ${label}`);
      } else if (nextCombo === 2) {
        pushScorePop(`⚡ 2× COMBO!`, 'gold', `+${bonusPts} ${label}`);
      } else {
        pushScorePop(`+${bonusPts} PERFECT!`, 'blue', label);
      }
    },
    [stepIdx, pushScorePop, triggerHitStop]
  );

  const handleRecordMistake = (tag: string) => {
    if (comboRef.current >= 2) {
      soundEngine.playComboBreak();
      pushScorePop('COMBO BREAK', 'crimson', '連擊歸零・冷靜推理！');
    }
    comboRef.current = 0;
    setCombo(0);
    setMistakeCount((c) => c + 1);
    setWrongTags((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
    triggerShake();
    setHp((prev) => {
      if (prev <= 1) {
        // Emergency Director support so classroom learners never get kicked out
        setHpSupportNotice(true);
        window.setTimeout(() => setHpSupportNotice(false), 2600);
        return 2;
      }
      return prev - 1;
    });
  };

  const handleUseHint = () => {
    setHintsUsed((h) => h + 1);
  };

  const finishAllSteps = async () => {
    if (timerRef.current) clearInterval(timerRef.current);

    const rawScore = 100 - mistakeCount * 6 - hintsUsed * 3;
    const computedScore = Math.max(60, Math.min(100, rawScore));
    const computedStars = computedScore >= 90 ? 3 : computedScore >= 75 ? 2 : 1;
    const earnedMedal = evaluateAcademyMedalCeremony(mission.id, completedMissionIds);

    setFinalScore(computedScore);
    setFinalStars(computedStars);
    setSlowMoFlash(true);
    window.setTimeout(() => setSlowMoFlash(false), 600);
    setPhase('DEBRIEF');
    soundEngine.playSfx('victory', 0.65);

    for (let s = 0; s < computedStars; s++) {
      window.setTimeout(() => soundEngine.playStarChime(s), 160 + s * 160);
    }

    if (earnedMedal) {
      window.setTimeout(() => {
        soundEngine.playMedalCeremony();
        setMedalCeremony(earnedMedal);
      }, 420);
    }

    try {
      confetti({
        particleCount: isBoss || earnedMedal ? 150 : 95,
        spread: isBoss || earnedMedal ? 105 : 72,
        origin: { y: 0.58 },
        colors: ['#2563eb', '#fbbf24', '#38bdf8', '#f43f5e', '#10b981'],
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

    onMissionFinished({
      missionId: mission.id,
      score: computedScore,
      stars: computedStars,
      durationSec: elapsedSec,
      mistakes: mistakeCount,
      hintsUsed,
      wrongTags,
    });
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
    saveCheckpoint(profile, mission.id, null);
    try {
      sessionStorage.removeItem('cb11601_m08_grades_imported');
    } catch {
      // ignore
    }
    setResumeFrom(null);
    setDraftOpen(false);
    setRunKey((k) => k + 1);
    setShowEpisodeCard(false);
    setPhase('CHALLENGE');
    setDialogIdx(0);
    setStepIdx(0);
    setElapsedSec(0);
    setStepElapsedSec(0);
    setCombo(0);
    setMaxCombo(0);
    setSpeedHits(0);
    setScorePops([]);
    setHp(MAX_HP);
    setMistakeCount(0);
    setWrongTags([]);
    setHintsUsed(0);
    setUploadStatus(null);
  };

  const handleStepComplete = () => {
    // Award speed bonus if step cleared within 45s window (zero penalty if slower)
    if (stepElapsedRef.current <= 45) {
      setSpeedHits((s) => s + 1);
      if (hitCountedForStepRef.current === stepIdx) {
        pushScorePop('⚡ 速攻加成！', 'emerald', `${stepElapsedRef.current} 秒完成`);
      }
    }
    // Fire combo pop for engines that don't emit per-case combo hits (matrix-sort, email, sequence, legal-calc)
    if (hitCountedForStepRef.current !== stepIdx) {
      triggerComboHit(stepElapsedRef.current <= 45 ? '速攻過關' : '驗證通過');
    }

    if (stepIdx + 1 < mission.steps.length) {
      if (isBoss) {
        triggerCutIn({
          headline: `PHASE ${stepIdx + 1} BREAK!!`,
          subline: '幽靈駭客 ZERO 防禦護盾碎裂！',
          portraitSrc: COMMANDER_ACTION_PORTRAIT,
          tone: 'crimson',
        });
      } else {
        triggerSceneWipe();
      }
      setStepIdx((i) => i + 1);
    } else {
      finishAllSteps();
    }
  };

  const handleAdvanceBriefing = useCallback(() => {
    if (!currentDialog) return;
    if (typedChars < currentDialog.text.length) {
      setTypedChars(currentDialog.text.length);
      return;
    }
    soundEngine.playSfx('select');
    if (dialogIdx + 1 < mission.briefing.length) {
      setDialogIdx(dialogIdx + 1);
    } else {
      triggerSceneWipe();
      setPhase('CHALLENGE');
    }
  }, [currentDialog, typedChars, dialogIdx, mission.briefing.length, triggerSceneWipe]);

  const handlePrevDialog = () => {
    if (dialogIdx === 0) return;
    soundEngine.playSfx('select');
    skipTypeOnceRef.current = true;
    setDialogIdx(dialogIdx - 1);
  };

  // 自動播放：整句顯示完後停一下再換下一句，最後一句停住等學生自己開始
  const lineFinished = !!currentDialog && typedChars >= currentDialog.text.length;
  const isLastLine = dialogIdx + 1 >= mission.briefing.length;
  useEffect(() => {
    if (phase !== 'BRIEFING' || showEpisodeCard || logOpen) return;
    if (!dialoguePrefs.auto || !lineFinished || isLastLine) return;
    const id = window.setTimeout(
      () => setDialogIdx(dialogIdx + 1),
      autoAdvanceDelay(currentDialog.text)
    );
    return () => window.clearTimeout(id);
  }, [phase, showEpisodeCard, logOpen, dialoguePrefs.auto, lineFinished, isLastLine, currentDialog, dialogIdx]);

  // Close draft pad on Esc or when leaving challenge phase
  useEffect(() => {
    if (phase !== 'CHALLENGE') setDraftOpen(false);
  }, [phase, stepIdx]);

  useEffect(() => {
    if (!draftOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDraftOpen(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [draftOpen]);

  // Keyboard support (Enter / Space) for advancing visual novel dialogue
  useEffect(() => {
    if (phase !== 'BRIEFING' || showEpisodeCard || logOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        // 按住可以快轉劇情，但停在最後一句，不會衝進挑戰
        if (e.repeat) {
          if (lineFinished && isLastLine) return;
          if (e.timeStamp - lastRepeatRef.current < 110) return;
          lastRepeatRef.current = e.timeStamp;
        }
        handleAdvanceBriefing();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, showEpisodeCard, logOpen, lineFinished, isLastLine, handleAdvanceBriefing]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const bossRemainingShields = Math.max(0, mission.steps.length - stepIdx);

  return (
    <div
      className={`min-h-screen ${
        phase === 'CHALLENGE' ? 'p-2.5 md:p-4 space-y-2.5' : 'p-4 md:p-6 space-y-4'
      } max-w-6xl mx-auto ${
        shaking ? 'animate-screen-shake' : ''
      }`}
    >
      <EpisodeTitleCard
        mission={mission}
        visible={showEpisodeCard}
        onFinish={handleCloseEpisodeCard}
      />

      <AnimeCutInOverlay cutIn={cutIn} />

      {/* Crisp White Academy Top Bar with Trust HP Bar (Compact during CHALLENGE for 1366x768) */}
      <header
        className={`cyber-panel ${
          phase === 'CHALLENGE' ? 'px-3.5 py-2' : 'px-4 py-3'
        } flex flex-wrap items-center justify-between gap-2.5`}
      >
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
                  isBoss
                    ? 'bg-rose-600 text-white'
                    : mission.type === 'SIDE'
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

        <div className="flex flex-wrap items-center gap-2.5">
          {phase === 'CHALLENGE' && (
            <>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSfx('open');
                  setLogOpen(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-xs font-black text-slate-700 cursor-pointer"
              >
                回顧劇情
              </button>
              <button
                type="button"
                aria-pressed={draftOpen}
                onClick={() => {
                  soundEngine.playSfx('switch');
                  setDraftOpen((o) => !o);
                }}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-black cursor-pointer transition ${
                  draftOpen
                    ? 'bg-blue-600 border-blue-700 text-white shadow-sm'
                    : 'bg-slate-50 hover:bg-blue-50 border-slate-200 text-slate-700'
                }`}
                title="開啟透明草稿紙，直接在題目上做記號或列算式"
              >
                <PenLine className="w-3.5 h-3.5" />
                草稿紙
              </button>
              {/* Ace Attorney Credibility Shield Gauge */}
              <div
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border-2 text-xs font-black transition ${
                  hp <= 2
                    ? 'bg-rose-50 border-rose-400 text-rose-700 animate-pulse'
                    : 'bg-sky-50 border-blue-200 text-blue-800'
                }`}
                title="特勤信譽護盾（失誤會消耗信譽值）"
              >
                <span className="text-[11px] mr-0.5">信譽</span>
                {Array.from({ length: MAX_HP }, (_, i) => (
                  <Shield
                    key={i}
                    className={`w-3.5 h-3.5 transition-transform ${
                      i < hp
                        ? hp <= 2
                          ? 'fill-rose-500 text-rose-600 scale-100'
                          : 'fill-blue-500 text-blue-600 scale-100'
                        : 'text-slate-300 scale-75'
                    }`}
                  />
                ))}
              </div>

              <ComboGaugePill combo={combo} />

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
            </>
          )}

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-mono font-black text-blue-700">
            <Clock className="w-3.5 h-3.5" />
            {formatTime(elapsedSec)}
          </div>

          {onToggleProjectorMode && (
            <button
              type="button"
              aria-pressed={projectorMode}
              onClick={onToggleProjectorMode}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border-2 text-xs font-black cursor-pointer transition ${
                projectorMode
                  ? 'bg-blue-600 border-blue-700 text-white shadow-sm'
                  : 'bg-slate-50 hover:bg-blue-50 border-slate-200 text-slate-700'
              }`}
              title="切換教室投影大字模式"
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{projectorMode ? '大字開' : '大字'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleBgm}
            className={`p-1.5 rounded-xl border-2 cursor-pointer transition ${
              bgmEnabled && !muted
                ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-700'
                : 'bg-slate-50 hover:bg-blue-50 border-slate-200 text-slate-400'
            }`}
            title={bgmEnabled ? '背景配樂：開啟' : '背景配樂：關閉'}
          >
            <Music className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="p-1.5 rounded-xl bg-slate-50 hover:bg-blue-50 border-2 border-slate-200 text-slate-600 cursor-pointer transition"
            title={muted ? '開啟音效' : '靜音'}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-rose-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-blue-600" />
            )}
          </button>
        </div>
      </header>

      {/* Emergency Director Support Notice */}
      {hpSupportNotice && (
        <div className="p-3 rounded-2xl bg-blue-600 text-white border-2 border-amber-300 text-xs md:text-sm font-black flex items-center justify-center gap-2 shadow-lg animate-bounce">
          🛡️ 林嵐局長緊急通訊支援：已為探員回充 2 格信譽護盾！冷靜閱讀線索繼續反擊！
        </div>
      )}

      {/* Boss Multi-Phase Shield Bar for M20 */}
      {isBoss && phase === 'CHALLENGE' && (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-rose-950 border-2 border-rose-500/70 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-amber-400 animate-pulse shrink-0" />
            <div>
              <div className="text-[10px] font-black tracking-[0.2em] text-rose-300 uppercase">
                FINAL BOSS // PHANTOM HACKER ZERO
              </div>
              <div className="text-xs sm:text-sm font-black">
                幽靈駭客 Zero 核心防火牆（剩餘 {bossRemainingShields} / {mission.steps.length} 層護盾）
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {['L01 釣魚防線', 'L02 病毒清剿', 'L03 公訴定罪'].map((lbl, idx) => {
              const broken = idx < stepIdx;
              const current = idx === stepIdx;
              return (
                <span
                  key={lbl}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black border ${
                    broken
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300 line-through'
                      : current
                      ? 'bg-rose-600 border-amber-300 text-white shadow'
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  {broken ? '💥 ' : current ? '⚔️ ' : '🔒 '}
                  {lbl}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* PHASE 1: ILLUSTRATED AVG VISUAL NOVEL BRIEFING STAGE (Dual-Cast Spotlight + Chapter Mood Lighting) */}
      {phase === 'BRIEFING' && currentDialog && (() => {
        // Find most recent DIFFERENT speaker so the stage displays a true 2-character visual novel conversation!
        const coStarDialog = mission.briefing
          .slice(0, dialogIdx)
          .reverse()
          .find((d) => d.speakerId !== currentDialog.speakerId) ||
          mission.briefing.slice(dialogIdx + 1).find((d) => d.speakerId !== currentDialog.speakerId);

        const moodOverlayClass = isBoss
          ? 'bg-gradient-to-b from-slate-950/75 via-indigo-950/40 to-rose-950/85'
          : mission.chapter === 'L01'
          ? 'bg-gradient-to-tr from-sky-950/45 via-amber-100/12 to-sky-400/20'
          : mission.chapter === 'L02'
          ? 'bg-gradient-to-b from-slate-900/45 via-cyan-500/10 to-blue-950/60'
          : 'bg-gradient-to-b from-indigo-950/50 via-blue-900/15 to-slate-950/65';

        return (
        <div className="vn-stage-frame min-h-[395px] sm:min-h-[430px] flex flex-col justify-between p-4 sm:p-6">
          {/* Illustrated Anime Scene Backdrop */}
          <img
            src={sceneBg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
          />
          <div className={`pointer-events-none absolute inset-0 ${moodOverlayClass}`} />
          {/* Chapter-Specific Atmospheric Layer (Halftone Manga Dots / Cyber Scanlines / Courtroom Spotlight) */}
          {isBoss ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(244,63,94,0.35) 0px, rgba(244,63,94,0.35) 1px, transparent 1px, transparent 5px)',
              }}
            />
          ) : mission.chapter === 'L03' ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 52% 68% at 24% 48%, rgba(254, 249, 195, 0.24) 0%, transparent 72%)',
              }}
            />
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 vn-halftone opacity-25"
            />
          )}

          {/* Soft Foreground Bokeh Light Particles for Cinematic Anime Depth */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <span
              className="stage-bokeh w-12 h-12 top-12 left-10"
              style={{
                background: isBoss ? 'rgba(244,63,94,0.28)' : 'rgba(253,224,71,0.34)',
                animationDelay: '0s',
              }}
            />
            <span
              className="stage-bokeh w-8 h-8 top-24 right-16"
              style={{
                background: isBoss ? 'rgba(56,189,248,0.3)' : 'rgba(147,197,253,0.38)',
                animationDelay: '1.6s',
              }}
            />
            <span
              className="stage-bokeh w-6 h-6 bottom-28 left-1/3"
              style={{
                background: 'rgba(255,255,255,0.42)',
                animationDelay: '3s',
              }}
            />
          </div>

          {/* Top Visual Novel HUD Strip */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="px-3.5 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/25 text-xs font-black tracking-wider text-amber-300 flex items-center gap-1.5 shadow">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              任務前導劇情（{dialogIdx + 1} / {mission.briefing.length}）
            </span>
            <div className="flex flex-wrap items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playSfx('open');
                setLogOpen(true);
              }}
              className="px-3 py-1.5 rounded-full bg-slate-900/75 border border-white/40 text-white text-xs font-black shadow cursor-pointer"
            >
              對話紀錄
            </button>
            <button
              type="button"
              aria-pressed={dialoguePrefs.auto}
              onClick={() => updateDialoguePrefs({ auto: !dialoguePrefs.auto })}
              className={`px-3 py-1.5 rounded-full border text-xs font-black shadow cursor-pointer ${
                dialoguePrefs.auto
                  ? 'bg-amber-300 border-amber-500 text-slate-900'
                  : 'bg-slate-900/75 border-white/40 text-white'
              }`}
            >
              自動播放：{dialoguePrefs.auto ? '開' : '關'}
            </button>
            <button
              type="button"
              onClick={() => updateDialoguePrefs({ speed: nextTextSpeed(dialoguePrefs.speed) })}
              className="px-3 py-1.5 rounded-full bg-slate-900/75 border border-white/40 text-white text-xs font-black shadow cursor-pointer"
            >
              文字速度：{TEXT_SPEED_LABEL[dialoguePrefs.speed]}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playSfx('switch');
                triggerSceneWipe();
                setPhase('CHALLENGE');
              }}
              className="px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-amber-300 text-slate-800 border border-white/70 text-xs font-black shadow cursor-pointer transition"
            >
              略過劇情直接挑戰 ➔
            </button>
            </div>
          </div>

          {/* Center-Bottom Dual-Cast Frameless Standee Stage + Floating Glass Dialogue Box */}
          <div className="relative z-10 mt-2">
            {/* Frameless Transparent Character Standee Row (Anchored Directly Behind Glass Dialogue Box!) */}
            <div className="flex items-end justify-between px-2 sm:px-6 -mb-5 sm:-mb-7 pointer-events-none">
              <div className="relative z-10 shrink-0 transition-all duration-300 scale-105">
                <CharacterPortrait
                  characterId={currentDialog.speakerId}
                  expression={currentDialog.expression}
                  size="xl"
                  variant="standee"
                />
              </div>

              {coStarDialog && (
                <div className="hidden sm:block relative z-0 shrink-0 transition-all duration-300 opacity-75 scale-90 brightness-75 saturate-75 -translate-y-1">
                  <CharacterPortrait
                    characterId={coStarDialog.speakerId}
                    expression="serious"
                    size="lg"
                    variant="standee"
                  />
                </div>
              )}
            </div>

            <div className="relative z-20 w-full space-y-1.5">
              {/* Angled Anime Speaker Nameplate */}
              <div className="inline-flex items-center gap-2 pl-4 pr-7 py-1.5 vn-nameplate bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 text-white text-xs sm:text-sm font-black tracking-wider shadow-lg">
                <span>{currentDialog.speakerName}</span>
                {currentDialog.speakerTitle && (
                  <span className="text-amber-200 font-bold text-[11px]">
                    ‧ {currentDialog.speakerTitle}
                  </span>
                )}
              </div>

              <div
                onClick={handleAdvanceBriefing}
                className="vn-dialogue-glass rounded-2xl p-5 sm:p-6 w-full cursor-pointer relative min-h-[126px] transition hover:border-blue-500"
                title="點擊加速顯示或繼續下一句"
              >
                <p className="text-base md:text-lg text-slate-800 leading-relaxed font-bold pr-2">
                  「{currentDialog.text.slice(0, typedChars)}
                  {typedChars < currentDialog.text.length ? (
                    <span className="inline-block w-2 h-5 ml-0.5 align-middle bg-blue-600 animate-pulse" />
                  ) : (
                    '」'
                  )}
                </p>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-400">
                    {typedChars >= currentDialog.text.length
                      ? '點擊或按空白鍵繼續，按住可快轉 ▼'
                      : '點擊可立即顯示完整台詞'}
                  </span>
                  {dialogIdx > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrevDialog();
                      }}
                      className="ml-auto px-4 py-2 rounded-xl bg-white border-2 border-slate-300 text-slate-700 text-xs sm:text-sm font-black cursor-pointer"
                    >
                      上一句
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAdvanceBriefing();
                    }}
                    className="game-btn-primary flex items-center gap-1.5 px-5 py-2 font-black text-xs sm:text-sm cursor-pointer"
                  >
                    {typedChars < currentDialog.text.length
                      ? '顯示完整對話'
                      : dialogIdx + 1 < mission.briefing.length
                      ? '下一句對話'
                      : '⚡ 開始挑戰！'}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        );
      })()}

      {logOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="對話紀錄"
          onClick={() => setLogOpen(false)}
          onKeyDown={(e) => e.key === 'Escape' && setLogOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cyber-panel w-full max-w-2xl max-h-[85vh] flex flex-col p-5 gap-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-800">對話紀錄</h3>
              <button
                type="button"
                autoFocus
                onClick={() => setLogOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 border border-slate-300 text-sm font-black text-slate-700 cursor-pointer"
              >
                關閉
              </button>
            </div>
            <ul className="overflow-y-auto space-y-3">
              {mission.briefing.slice(0, phase === 'BRIEFING' ? dialogIdx + 1 : undefined).map((d, i) => (
                <li key={i} className="text-base text-slate-800 leading-relaxed">
                  <span className="font-black text-blue-700">{d.speakerName}：</span>
                  {d.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* PHASE 2: INTERACTIVE CHALLENGE */}
      {phase === 'CHALLENGE' && (
        <DraftPad
          key={`${mission.id}_${stepIdx}_${runKey}`}
          open={draftOpen}
          onClose={() => setDraftOpen(false)}
        />
      )}
      {phase === 'CHALLENGE' && resumeFrom && (
        <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-sm font-bold text-emerald-900 flex flex-wrap items-center justify-between gap-2">
          <span>已接續上次進度（失誤 {resumeFrom.mistakes} 次、提示 {resumeFrom.hintsUsed} 次）</span>
          <span className="flex gap-2">
            <button
              type="button"
              onClick={() => setResumeFrom(null)}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-sm font-black cursor-pointer"
            >
              繼續
            </button>
            <button
              type="button"
              onClick={handleReplayMission}
              className="px-3 py-1.5 rounded-xl bg-white border border-emerald-400 text-sm font-black cursor-pointer"
            >
              從頭開始
            </button>
          </span>
        </div>
      )}

      {phase === 'CHALLENGE' && currentStep && (
        <div key={runKey} className="space-y-3">
          <SpeedBonusBar stepElapsedSec={stepElapsedSec} targetSec={45} />

          {currentStep.kind === 'scratch-lab' ? (
            <ScratchLabPanel
              step={currentStep}
              onStepComplete={handleStepComplete}
              onMistake={handleRecordMistake}
              onUseHint={handleUseHint}
              onOpenHandbook={onOpenHandbook}
              onTriggerCutIn={() => {
                triggerComboHit('程式過關');
                triggerCutIn({
                  headline: 'CODE CLEAR!!',
                  subline: '程式邏輯逐行驗證完美通過',
                  portraitSrc: playerAvatarSrc,
                  tone: 'blue',
                });
              }}
            />
          ) : (
            <CourtroomPanel
              step={currentStep}
              sceneBg={sceneBg}
              onStepComplete={handleStepComplete}
              onMistake={handleRecordMistake}
              onUseHint={handleUseHint}
              onOpenHandbook={onOpenHandbook}
              onComboHit={triggerComboHit}
              onTriggerCutIn={(headline, subline, tone) =>
                triggerCutIn({
                  headline,
                  subline,
                  portraitSrc:
                    tone === 'crimson' || tone === 'gold'
                      ? COMMANDER_ACTION_PORTRAIT
                      : playerAvatarSrc,
                  tone,
                })
              }
            />
          )}
        </div>
      )}

      {/* PHASE 3: DEBRIEF */}
      {phase === 'DEBRIEF' && (
        <div className="cyber-panel p-6 md:p-8 space-y-6 victory-settle-in">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-4">
              <CharacterPortrait
                characterId="commander_lin"
                expression="happy"
                name="林嵐 總指揮"
                size="md"
                variant="standee"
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
                  {maxCombo > 0 && ` ｜ 最高連擊：${maxCombo}×`}
                  {speedHits > 0 && ` ｜ 速攻：${speedHits}/${mission.steps.length}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Animated Detective Grade Stamp (S+ / S / A / B) */}
              {(() => {
                const grade =
                  finalScore === 100 && speedHits >= mission.steps.length
                    ? {
                        code: 'S+',
                        label: '傳說速攻',
                        cls: 'from-blue-600 via-fuchsia-500 to-amber-400 border-yellow-200 text-white',
                      }
                    : finalScore >= 95
                    ? {
                        code: 'S',
                        label: '完美搜查',
                        cls: 'from-amber-400 via-yellow-300 to-orange-400 border-amber-500 text-slate-950',
                      }
                    : finalScore >= 85
                    ? {
                        code: 'A',
                        label: '優秀探員',
                        cls: 'from-blue-600 to-sky-400 border-blue-200 text-white',
                      }
                    : {
                        code: 'B',
                        label: '合格過關',
                        cls: 'from-emerald-500 to-teal-400 border-emerald-200 text-white',
                      };
                return (
                  <div
                    className={`rank-stamp-slam px-4 py-3 rounded-2xl border-4 bg-gradient-to-br ${grade.cls} shadow-lg text-center min-w-[82px]`}
                  >
                    <div className="text-3xl font-black italic leading-none">{grade.code}</div>
                    <div className="text-[10px] font-black tracking-wider mt-1 opacity-95">
                      {grade.label}
                    </div>
                  </div>
                );
              })()}

              <div className="text-center px-6 py-4 rounded-2xl bg-amber-50 border-2 border-amber-300 shadow-sm">
              <div className="flex justify-center gap-1 text-amber-400 mb-1">
                {Array.from({ length: 3 }, (_, i) => (
                  <span
                    key={i}
                    className={i < finalStars ? 'star-pop-in' : undefined}
                    style={i < finalStars ? { animationDelay: `${140 + i * 160}ms` } : undefined}
                  >
                    <Star
                      className={`w-7 h-7 ${
                        i < finalStars ? 'fill-amber-400 text-amber-500' : 'text-slate-200'
                      }`}
                    />
                  </span>
                ))}
              </div>
              <div className="text-3xl font-black text-slate-800">{finalScore} 分</div>
              </div>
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

            <div className="flex flex-wrap items-center gap-2.5">
              {onOpenReport && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSfx('open');
                    onOpenReport();
                  }}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-300 text-emerald-800 font-black text-sm cursor-pointer transition"
                >
                  <Award className="w-4 h-4 text-emerald-600" />
                  學習戰報／下載證書
                </button>
              )}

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
        </div>
      )}
      {/* Floating Score / Combo Popups & Hit-Stop Burst */}
      <FloatingScoreLayer pops={scorePops} />
      <HitStopFlash active={hitStopActive} />

      {/* Tactile Crimson Screen-Edge Damage Vignette on Mistake */}
      {shaking && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[72] pointer-events-none damage-vignette"
        />
      )}

      {/* Sleek Diagonal Anime Scene Wipe Transition */}
      {wipeKey && (
        <div
          key={wipeKey}
          aria-hidden="true"
          className="fixed inset-0 z-[76] pointer-events-none overflow-hidden"
        >
          <div className="anime-wipe-bar absolute -inset-y-10 -inset-x-24 bg-gradient-to-r from-blue-800 via-sky-500 to-amber-300 border-x-8 border-white shadow-2xl" />
        </div>
      )}

      {/* Slow-Motion Golden-Blue Victory Impact Flash */}
      {slowMoFlash && (
        <div className="fixed inset-0 z-[80] pointer-events-none bg-gradient-to-tr from-sky-200/80 via-white/90 to-amber-200/85 victory-slowmo-flash" />
      )}

      {/* Chapter Clear / M20 Final Boss Ceremonial SVG Medal Reveal */}
      {medalCeremony && (
        <MedalCeremonyOverlay
          medal={medalCeremony}
          score={finalScore}
          stars={finalStars}
          onDismiss={() => {
            soundEngine.playSfx('click');
            setMedalCeremony(null);
          }}
        />
      )}
    </div>
  );
};
