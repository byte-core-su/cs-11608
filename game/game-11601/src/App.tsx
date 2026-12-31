import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  MissionDefinition,
  MissionRecord,
  StudentProfile,
  TeacherConfig,
} from './types/game';
import { ALL_MISSIONS } from './data/missionsIndex';
import {
  ACHIEVEMENTS,
  AchievementDef,
  evaluateAchievements,
  getPlayerMetaStats,
  getUnlockedAchievementIds,
  savePlayerMetaStats,
  saveUnlockedAchievementIds,
} from './data/achievements';
import {
  clearLocalStudentData,
  getDemoConfig,
  getLocalRecords,
  getSavedProfile,
  initStudentSession,
  saveDemoConfig,
  saveProfile,
} from './services/gasApi';
import { LoginScreen } from './components/LoginScreen';
import { MissionHub } from './components/MissionHub';
import { MissionCompletionStats, MissionRunner } from './components/MissionRunner';
import { TeacherSettingsModal } from './components/TeacherSettingsModal';
import { LawHandbookDrawer } from './components/LawHandbookDrawer';
import { TrophyCodexModal } from './components/TrophyCodexModal';
import { ReportExportModal } from './components/ReportExportModal';
import { AchievementToast } from './components/AchievementToast';
import { RankUpModal, RankUpPayload } from './components/JuiceEffects';
import {
  AVATAR_FRAMES,
  AvatarFrameId,
  clearAvatarFrame,
  getAgentRankInfo,
  getSavedAvatarFrame,
  getUnlockedFrameIds,
  saveAvatarFrame,
} from './data/cosmetics';
import { soundEngine } from './utils/sound';
import confetti from 'canvas-confetti';

function studentAchKey(p: StudentProfile | null): string {
  return p ? `${p.classId}_${p.seatNo}` : 'guest';
}

export const App: React.FC = () => {
  const [profile, setProfile] = useState<StudentProfile | null>(() => getSavedProfile());
  const [records, setRecords] = useState<Record<string, MissionRecord>>(() => {
    const saved = getSavedProfile();
    return saved ? getLocalRecords(saved) : {};
  });
  const [config, setConfig] = useState<TeacherConfig>(() => getDemoConfig());
  const [syncMode, setSyncMode] = useState<'CLOUD' | 'LOCAL_DEMO' | 'OFFLINE_FALLBACK'>(
    'LOCAL_DEMO'
  );
  const [activeMission, setActiveMission] = useState<MissionDefinition | null>(null);
  const [loadingLogin, setLoadingLogin] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [handbookOpen, setHandbookOpen] = useState(false);
  const [handbookTab, setHandbookTab] = useState<string>('ethics');
  const [codexOpen, setCodexOpen] = useState(false);
  const [codexTab, setCodexTab] = useState<'achievements' | 'codex'>('achievements');
  const [reportOpen, setReportOpen] = useState(false);
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [bgmEnabled, setBgmEnabled] = useState<boolean>(() => soundEngine.isBgmEnabled());
  const [projectorMode, setProjectorMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cb116_projector_mode') === '1';
    } catch {
      return false;
    }
  });
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>(() =>
    getUnlockedAchievementIds(studentAchKey(getSavedProfile()))
  );
  const [avatarFrameId, setAvatarFrameId] = useState<AvatarFrameId>(() =>
    getSavedAvatarFrame(getSavedProfile())
  );
  const [rankUpPayload, setRankUpPayload] = useState<RankUpPayload | null>(null);
  const [toastQueue, setToastQueue] = useState<AchievementDef[]>([]);
  const recordsRef = useRef<Record<string, MissionRecord>>(records);
  recordsRef.current = records;
  const achRef = useRef<string[]>(unlockedAchievements);
  achRef.current = unlockedAchievements;

  useEffect(() => {
    document.documentElement.classList.toggle('projector-mode', projectorMode);
    try {
      localStorage.setItem('cb116_projector_mode', projectorMode ? '1' : '0');
    } catch {
      // ignore
    }
  }, [projectorMode]);

  const handleToggleProjectorMode = () => {
    soundEngine.playSfx('switch');
    setProjectorMode((p) => !p);
  };

  // Scroll cleanly to top whenever switching screens or missions
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeMission?.id, profile?.classId, profile?.seatNo]);

  // Hub / Title Screen BGM
  useEffect(() => {
    if (!activeMission) {
      soundEngine.setBgmTheme('hub');
    }
  }, [activeMission]);

  // Auto-dismiss current Steam achievement toast after 3.8s
  useEffect(() => {
    if (toastQueue.length === 0) return;
    const t = window.setTimeout(() => {
      setToastQueue((prev) => prev.slice(1));
    }, 3800);
    return () => window.clearTimeout(t);
  }, [toastQueue]);

  const checkAndUnlockAchievements = useCallback(
    (
      nextProfile: StudentProfile | null,
      nextRecords: Record<string, MissionRecord>,
      latestRun?: { score: number; durationSec: number; mistakes: number; hintsUsed: number }
    ) => {
      const key = studentAchKey(nextProfile);
      const prevIds = getUnlockedAchievementIds(key);
      const prevSet = new Set(prevIds);
      const evaluated = evaluateAchievements(nextRecords, getPlayerMetaStats(), latestRun);
      const newlyUnlocked = evaluated.filter((id) => !prevSet.has(id));

      if (newlyUnlocked.length > 0) {
        const merged = Array.from(new Set([...prevIds, ...newlyUnlocked]));
        saveUnlockedAchievementIds(key, merged);
        setUnlockedAchievements(merged);
        soundEngine.playAchievementChime();
        const defs = newlyUnlocked
          .map((id) => ACHIEVEMENTS.find((a) => a.id === id))
          .filter((a): a is AchievementDef => Boolean(a));
        setToastQueue((q) => [...q, ...defs]);
      } else {
        setUnlockedAchievements(prevIds);
      }
    },
    []
  );

  const handleLogin = async (nextProfile: StudentProfile) => {
    setLoadingLogin(true);
    setLoginError('');
    const res = await initStudentSession(nextProfile);
    setLoadingLogin(false);

    if (!res.ok) {
      setLoginError(res.message || '登入驗證失敗');
      return;
    }

    saveProfile(nextProfile);
    setProfile(nextProfile);
    setRecords(res.records);
    setConfig(res.config);
    setSyncMode(res.mode);
    setAvatarFrameId(getSavedAvatarFrame(nextProfile));
    checkAndUnlockAchievements(nextProfile, res.records);
  };

  const handleLogout = () => {
    saveProfile(null);
    setProfile(null);
    setActiveMission(null);
  };

  const handleChangeAvatar = (nextAvatarId: StudentProfile['avatarId']) => {
    if (!profile) return;
    const updated: StudentProfile = { ...profile, avatarId: nextAvatarId };
    saveProfile(updated);
    setProfile(updated);
    const meta = getPlayerMetaStats();
    savePlayerMetaStats({ ...meta, avatarChanged: true });
    checkAndUnlockAchievements(updated, records);
  };

  const handleChangeAvatarFrame = (nextFrameId: AvatarFrameId) => {
    setAvatarFrameId(nextFrameId);
    saveAvatarFrame(profile, nextFrameId);
  };

  const handleMissionFinished = (stats: MissionCompletionStats) => {
    const prev = recordsRef.current;
    const prevAch = achRef.current;
    const prevRank = getAgentRankInfo(prev);
    const prevFrames = new Set(getUnlockedFrameIds(prev, prevAch));

    const existing = prev[stats.missionId];
    const bestScore = existing ? Math.max(existing.score, stats.score) : stats.score;
    const bestStars = existing ? Math.max(existing.stars, stats.stars) : stats.stars;
    const nextWrongTags =
      existing && existing.score > stats.score
        ? existing.wrongTags
        : stats.score >= 100 && stats.wrongTags.length === 0
        ? []
        : stats.wrongTags;
    const nextRecords: Record<string, MissionRecord> = {
      ...prev,
      [stats.missionId]: {
        score: bestScore,
        stars: bestStars,
        completedAt: new Date().toISOString(),
        wrongTags: nextWrongTags,
      },
    };
    recordsRef.current = nextRecords;
    setRecords(nextRecords);
    checkAndUnlockAchievements(profile, nextRecords, {
      score: stats.score,
      durationSec: stats.durationSec,
      mistakes: stats.mistakes,
      hintsUsed: stats.hintsUsed,
    });

    const nextAch = getUnlockedAchievementIds(studentAchKey(profile));
    achRef.current = nextAch;
    const nextRank = getAgentRankInfo(nextRecords);
    const nextFrameIds = getUnlockedFrameIds(nextRecords, nextAch);
    const newlyUnlockedFrames = nextFrameIds
      .filter((id) => !prevFrames.has(id))
      .map((id) => AVATAR_FRAMES.find((f) => f.id === id))
      .filter((f): f is (typeof AVATAR_FRAMES)[number] => Boolean(f));

    const rankedUp = nextRank.levelIndex > prevRank.levelIndex;
    if (rankedUp || newlyUnlockedFrames.length > 0) {
      window.setTimeout(() => {
        soundEngine.playRankUpFanfare();
        try {
          confetti({
            particleCount: 110,
            spread: 88,
            origin: { y: 0.5 },
            colors: ['#2563eb', '#fbbf24', '#ec4899', '#10b981'],
          });
        } catch {
          // ignore
        }
        setRankUpPayload({
          prevRank: rankedUp ? prevRank : undefined,
          newRank: rankedUp ? nextRank : undefined,
          unlockedFrames: newlyUnlockedFrames,
        });
      }, 950);
    }
  };

  const handleToggleFreePlay = () => {
    const nextCfg: TeacherConfig = {
      ...config,
      freePlayDemo: !config.freePlayDemo,
    };
    setConfig(nextCfg);
    saveDemoConfig(nextCfg);
  };

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  };

  const handleToggleBgm = () => {
    const nextBgm = soundEngine.toggleBgm();
    setBgmEnabled(nextBgm);
  };

  const handleOpenHandbook = (tab?: string) => {
    if (tab) setHandbookTab(tab);
    setHandbookOpen(true);
    const meta = getPlayerMetaStats();
    savePlayerMetaStats({ ...meta, handbookOpens: meta.handbookOpens + 1 });
    if (profile) {
      checkAndUnlockAchievements(profile, records);
    }
  };

  const handleOpenTrophyCodex = (tab: 'achievements' | 'codex' = 'achievements') => {
    setCodexTab(tab);
    setCodexOpen(true);
  };

  const handleResetLocalProgress = () => {
    clearLocalStudentData(profile);
    clearAvatarFrame(profile);
    recordsRef.current = {};
    achRef.current = [];
    setRecords({});
    setUnlockedAchievements([]);
    setAvatarFrameId('classic');
    setRankUpPayload(null);
    setToastQueue([]);
  };

  const getNextAvailableMission = (current: MissionDefinition): MissionDefinition | null => {
    if (current.type === 'MAIN') {
      const num = parseInt(current.id.replace('M', ''), 10);
      const nextNum = num + 1;
      if (nextNum <= 20 && (config.freePlayDemo || nextNum <= config.maxMainUnlocked)) {
        const nextMainId = `M${String(nextNum).padStart(2, '0')}`;
        return ALL_MISSIONS.find((m) => m.id === nextMainId) || null;
      }
      return null;
    }
    const sideList = ALL_MISSIONS.filter((m) => m.type === 'SIDE');
    const idx = sideList.findIndex((s) => s.id === current.id);
    if (idx >= 0 && idx + 1 < sideList.length && (config.freePlayDemo || config.enableSideQuests)) {
      const candidate = sideList[idx + 1];
      if (config.freePlayDemo || !candidate.unlockAfterMainId || records[candidate.unlockAfterMainId]) {
        return candidate;
      }
    }
    return null;
  };

  return (
    <div className="min-h-screen text-slate-800">
      {!profile ? (
        <LoginScreen
          initialProfile={getSavedProfile()}
          onLogin={handleLogin}
          loading={loadingLogin}
          errorMsg={loginError}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenHandbook={handleOpenHandbook}
          muted={muted}
          onToggleMute={handleToggleMute}
          bgmEnabled={bgmEnabled}
          onToggleBgm={handleToggleBgm}
        />
      ) : activeMission ? (
        <MissionRunner
          key={activeMission.id}
          mission={activeMission}
          nextMission={getNextAvailableMission(activeMission)}
          profile={profile}
          completedMissionIds={Object.keys(records)}
          onExitToHub={() => setActiveMission(null)}
          onGoNextMission={(m) => setActiveMission(m)}
          onMissionFinished={handleMissionFinished}
          onOpenHandbook={handleOpenHandbook}
          onOpenReport={() => setReportOpen(true)}
          muted={muted}
          onToggleMute={handleToggleMute}
          bgmEnabled={bgmEnabled}
          onToggleBgm={handleToggleBgm}
          projectorMode={projectorMode}
          onToggleProjectorMode={handleToggleProjectorMode}
        />
      ) : (
        <MissionHub
          profile={profile}
          missions={ALL_MISSIONS}
          records={records}
          config={config}
          syncMode={syncMode}
          onSelectMission={(m) => setActiveMission(m)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenHandbook={handleOpenHandbook}
          onOpenReport={() => setReportOpen(true)}
          onToggleFreePlay={handleToggleFreePlay}
          onChangeAvatar={handleChangeAvatar}
          avatarFrameId={avatarFrameId}
          unlockedFrameIds={getUnlockedFrameIds(records, unlockedAchievements)}
          onChangeAvatarFrame={handleChangeAvatarFrame}
          onOpenTrophyCodex={handleOpenTrophyCodex}
          unlockedAchievementCount={unlockedAchievements.length}
          totalAchievementCount={ACHIEVEMENTS.length}
          onLogout={handleLogout}
          muted={muted}
          onToggleMute={handleToggleMute}
          bgmEnabled={bgmEnabled}
          onToggleBgm={handleToggleBgm}
          projectorMode={projectorMode}
          onToggleProjectorMode={handleToggleProjectorMode}
        />
      )}

      <TeacherSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        config={config}
        onUpdateConfig={(nextCfg) => setConfig(nextCfg)}
        onResetLocalProgress={profile ? handleResetLocalProgress : undefined}
      />

      <LawHandbookDrawer
        isOpen={handbookOpen}
        onClose={() => setHandbookOpen(false)}
        initialTab={handbookTab}
      />

      <TrophyCodexModal
        isOpen={codexOpen}
        onClose={() => setCodexOpen(false)}
        unlockedAchievementIds={unlockedAchievements}
        initialTab={codexTab}
      />

      {profile && (
        <ReportExportModal
          isOpen={reportOpen}
          onClose={() => setReportOpen(false)}
          profile={profile}
          missions={ALL_MISSIONS}
          records={records}
          unlockedAchievementIds={unlockedAchievements}
          avatarFrameId={avatarFrameId}
          onJumpToMission={(m) => {
            setReportOpen(false);
            setActiveMission(m);
          }}
        />
      )}

      <RankUpModal
        payload={rankUpPayload}
        onDismiss={() => {
          soundEngine.playSfx('click');
          setRankUpPayload(null);
        }}
      />

      <AchievementToast
        achievement={toastQueue[0] || null}
        onDismiss={() => setToastQueue((prev) => prev.slice(1))}
      />
    </div>
  );
};

export default App;
