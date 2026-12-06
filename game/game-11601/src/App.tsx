import React, { useState } from 'react';
import {
  MissionDefinition,
  MissionRecord,
  StudentProfile,
  TeacherConfig,
} from './types/game';
import { ALL_MISSIONS } from './data/missionsIndex';
import {
  getDemoConfig,
  getLocalRecords,
  getSavedProfile,
  initStudentSession,
  saveDemoConfig,
  saveProfile,
} from './services/gasApi';
import { LoginScreen } from './components/LoginScreen';
import { MissionHub } from './components/MissionHub';
import { MissionRunner } from './components/MissionRunner';
import { TeacherSettingsModal } from './components/TeacherSettingsModal';
import { LawHandbookDrawer } from './components/LawHandbookDrawer';
import { soundEngine } from './utils/sound';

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
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());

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
  };

  const handleMissionFinished = (missionId: string, score: number, stars: number) => {
    setRecords((prev) => {
      const existing = prev[missionId];
      const bestScore = existing ? Math.max(existing.score, score) : score;
      const bestStars = existing ? Math.max(existing.stars, stars) : stars;
      return {
        ...prev,
        [missionId]: {
          score: bestScore,
          stars: bestStars,
          completedAt: new Date().toISOString(),
        },
      };
    });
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

  const handleOpenHandbook = (tab?: string) => {
    if (tab) setHandbookTab(tab);
    setHandbookOpen(true);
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
        />
      ) : activeMission ? (
        <MissionRunner
          key={activeMission.id}
          mission={activeMission}
          nextMission={getNextAvailableMission(activeMission)}
          profile={profile}
          onExitToHub={() => setActiveMission(null)}
          onGoNextMission={(m) => setActiveMission(m)}
          onMissionFinished={handleMissionFinished}
          onOpenHandbook={handleOpenHandbook}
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
          onToggleFreePlay={handleToggleFreePlay}
          onChangeAvatar={handleChangeAvatar}
          onLogout={handleLogout}
          muted={muted}
          onToggleMute={handleToggleMute}
        />
      )}

      <TeacherSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        config={config}
        onUpdateConfig={(nextCfg) => setConfig(nextCfg)}
      />

      <LawHandbookDrawer
        isOpen={handbookOpen}
        onClose={() => setHandbookOpen(false)}
        initialTab={handbookTab}
      />
    </div>
  );
};

export default App;
