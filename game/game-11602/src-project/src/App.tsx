import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AchievementModal } from './components/AchievementModal';
import { CampusRpgCanvas } from './components/CampusRpgCanvas';
import { CertificateModal } from './components/CertificateModal';
import { DetectiveNotebookModal } from './components/DetectiveNotebookModal';
import { LoginScreen } from './components/LoginScreen';
import { MissionHandbook } from './components/MissionHandbook';
import { MissionRunnerModal } from './components/MissionRunnerModal';
import { TeacherSettingsModal } from './components/TeacherSettingsModal';
import { WardrobeModal } from './components/WardrobeModal';
import { MISSIONS } from './data/missions';
import {
  flushPendingQueue,
  getLocalDemoConfig,
  getPendingQueue,
  initStudentSession,
  loadLocalRecords,
  submitMissionScore,
} from './services/gasApi';
import {
  CampusZoneId,
  MissionMeta,
  RecordsMap,
  StudentSession,
  TeacherConfig,
} from './types/game';
import {
  ACHIEVEMENTS,
  getDetectiveRank,
  getUnlockedAchievementIds,
} from './utils/achievements';
import { getMissionStatus } from './utils/missionUnlock';
import {
  clearSlotDraft,
  loadPausedMissionId,
  savePausedMissionId,
} from './utils/missionDraftStore';
import { DetectivePortrait } from './components/DetectivePortrait';
import {
  DEFAULT_PLAYER_STYLE,
  loadPlayerStyle,
  PET_FOLLOWERS,
  PetFollowerDef,
  PlayerStyleConfig,
  savePlayerStyle,
} from './utils/playerCustomization';
import { soundFX } from './utils/soundManager';
import {
  Award,
  BookMarked,
  Flame,
  LogOut,
  Menu,
  Music,
  Palette,
  RefreshCw,
  Settings,
  SlidersHorizontal,
  Trophy,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
  ZoomIn,
} from 'lucide-react';

/** 暫時對學生隱藏「教師設定」入口；教師本機或線上需要時可在網址加上 ?teacher=1 開啟 */
const SHOW_TEACHER_SETTINGS_UI =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('teacher') === '1';

export const App: React.FC = () => {
  const [session, setSession] = useState<StudentSession | null>(null);
  const [teacherConfig, setTeacherConfig] = useState<TeacherConfig>(() => getLocalDemoConfig());
  const [records, setRecords] = useState<RecordsMap>({});
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [currentZone, setCurrentZone] = useState<CampusZoneId>('admin_lab');
  const [teleportTarget, setTeleportTarget] = useState<{
    zone: CampusZoneId;
    x: number;
    y: number;
    nonce: number;
  } | null>(null);

  const [activeMission, setActiveMission] = useState<MissionMeta | null>(null);
  // 解題途中離開：關卡先收起來，回來找同一位 NPC 就能接續（跨重整也會保留在 localStorage）
  const [pausedMission, setPausedMission] = useState<MissionMeta | null>(null);
  const [resumeToPuzzle, setResumeToPuzzle] = useState(false);
  const solvingRef = useRef(false);
  const handleSolvingChange = useCallback((solving: boolean) => {
    solvingRef.current = solving;
  }, []);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [handbookOpen, setHandbookOpen] = useState(false);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [systemMenuOpen, setSystemMenuOpen] = useState(false);
  const [playerStyle, setPlayerStyle] = useState<PlayerStyleConfig>(() => ({ ...DEFAULT_PLAYER_STYLE }));
  const [streakState, setStreakState] = useState<{ current: number; best: number }>({
    current: 0,
    best: 0,
  });
  const [unlockedToast, setUnlockedToast] = useState<{ title: string; desc: string } | null>(null);
  const [unlockedPetToast, setUnlockedPetToast] = useState<PetFollowerDef | null>(null);
  const [pendingCount, setPendingCount] = useState(() => getPendingQueue().length);
  const [syncingPending, setSyncingPending] = useState(false);
  const [muted, setMuted] = useState(() => soundFX.isMuted());
  const [bgmOn, setBgmOn] = useState(() => soundFX.isBgmEnabled());
  const [projectorMode, setProjectorMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cb116_projector_mode') === '1';
    } catch {
      return false;
    }
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('projector-mode', projectorMode);
    try {
      localStorage.setItem('cb116_projector_mode', projectorMode ? '1' : '0');
    } catch {
      // ignore
    }
  }, [projectorMode]);

  const studentKey = session ? `${session.classId}_${session.seatNo}` : '';

  useEffect(() => {
    if (!studentKey) return;
    setPlayerStyle(loadPlayerStyle(studentKey));
    try {
      const raw = localStorage.getItem(`ccd_11602_streak_v1_${studentKey}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { current?: number; best?: number };
        setStreakState({ current: parsed.current || 0, best: parsed.best || 0 });
      } else {
        setStreakState({ current: 0, best: 0 });
      }
    } catch {
      setStreakState({ current: 0, best: 0 });
    }
  }, [studentKey]);

  const handleUpdatePlayerStyle = useCallback(
    (next: PlayerStyleConfig) => {
      setPlayerStyle(next);
      if (studentKey) {
        savePlayerStyle(studentKey, next);
      }
    },
    [studentKey]
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const openMission = (m: MissionMeta) => {
    const resumingSame = Boolean(pausedMission && pausedMission.id === m.id);
    if (pausedMission && pausedMission.id !== m.id) {
      showToast(`${pausedMission.id} 的解題進度已結束，改接 ${m.id}`);
      if (studentKey) {
        savePausedMissionId(studentKey, null);
      }
    }
    setResumeToPuzzle(resumingSame);
    setPausedMission(null);
    setActiveMission(m);
  };

  const closeMission = () => {
    if (activeMission && solvingRef.current) {
      setPausedMission(activeMission);
      if (studentKey) {
        savePausedMissionId(studentKey, activeMission.id);
      }
      showToast(`已保留 ${activeMission.id} 的進度（重新整理也不會遺失），再找${activeMission.npcName}就能接續`);
    }
    setActiveMission(null);
  };

  // Global keyboard shortcuts: Esc closes modals/drawers; M toggles handbook; N toggles notebook
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeMission) {
          closeMission();
        } else if (certificateOpen) {
          setCertificateOpen(false);
        } else if (wardrobeOpen) {
          setWardrobeOpen(false);
        } else if (systemMenuOpen) {
          setSystemMenuOpen(false);
        } else if (achievementsOpen) {
          setAchievementsOpen(false);
        } else if (notebookOpen) {
          setNotebookOpen(false);
        } else if (settingsOpen) {
          setSettingsOpen(false);
        } else if (handbookOpen) {
          setHandbookOpen(false);
        }
        return;
      }

      if (!session || activeMission || settingsOpen) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === 'm') {
        e.preventDefault();
        soundFX.play('click');
        setHandbookOpen((o) => !o);
      } else if (k === 'n') {
        e.preventDefault();
        soundFX.play('click');
        setNotebookOpen((o) => !o);
      } else if (k === 'a') {
        e.preventDefault();
        soundFX.play('click');
        setAchievementsOpen((o) => !o);
      } else if (k === 'c') {
        e.preventDefault();
        soundFX.play('click');
        setWardrobeOpen((o) => !o);
      }
    };

    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [session, activeMission, settingsOpen, notebookOpen, handbookOpen, achievementsOpen, wardrobeOpen, certificateOpen, systemMenuOpen]);

  const handleManualFlushPending = async () => {
    if (syncingPending) return;
    soundFX.play('click');
    setSyncingPending(true);
    const { flushed, remaining } = await flushPendingQueue();
    setSyncingPending(false);
    setPendingCount(remaining);
    if (flushed > 0) {
      soundFX.play('confirm');
      showToast(`☁️ 已成功補傳 ${flushed} 筆離線成績至雲端試算表！`);
    } else if (remaining > 0) {
      soundFX.play('error');
      showToast(`⚠️ 目前仍無法連線雲端，尚有 ${remaining} 筆成績保存在本機待補傳`);
    }
  };

  const handleLogin = async (info: {
    classId: string;
    seatNo: number;
    studentName: string;
    passcode: string;
    forceDemo?: boolean;
  }) => {
    setLoginLoading(true);
    setLoginError(null);

    if (info.forceDemo) {
      const demoCfg = getLocalDemoConfig();
      const localRecs = loadLocalRecords(info.classId, info.seatNo);
      setTeacherConfig(demoCfg);
      setRecords(localRecs);
      const savedPausedId = loadPausedMissionId(`${info.classId}_${info.seatNo}`);
      const restoredPaused = savedPausedId
        ? MISSIONS.find((m) => m.id === savedPausedId) ?? null
        : null;
      setPausedMission(restoredPaused);
      setSession({
        classId: info.classId,
        seatNo: info.seatNo,
        studentName: info.studentName,
        passcode: '',
        isOfflineDemo: true,
        demoOnly: true,
      });
      setLoginLoading(false);
      if (restoredPaused) {
        showToast(`💾 偵測到上次解到一半的【${restoredPaused.id}】，找 ${restoredPaused.npcName} 即可接著做！`);
      }
      return;
    }

    const res = await initStudentSession({
      classId: info.classId,
      seatNo: info.seatNo,
      studentName: info.studentName,
      passcode: info.passcode,
    });

    setLoginLoading(false);
    if (!res.ok) {
      setLoginError(res.errorMsg || '登入驗證失敗');
      return;
    }

    setTeacherConfig(res.config);
    setRecords(res.records);
    setPendingCount(getPendingQueue().length);
    const savedPausedId = loadPausedMissionId(`${info.classId}_${info.seatNo}`);
    const restoredPaused = savedPausedId
      ? MISSIONS.find((m) => m.id === savedPausedId) ?? null
      : null;
    setPausedMission(restoredPaused);
    setSession({
      classId: info.classId,
      seatNo: info.seatNo,
      studentName: info.studentName,
      passcode: info.passcode,
      isOfflineDemo: !res.isCloudSynced,
    });

    if (res.errorMsg) {
      showToast(res.errorMsg);
    } else if (res.flushedCount && res.flushedCount > 0) {
      showToast(`☁️ 已自動補傳 ${res.flushedCount} 筆離線暫存成績！`);
    } else if (restoredPaused) {
      showToast(`💾 偵測到上次解到一半的【${restoredPaused.id}】，找 ${restoredPaused.npcName} 即可接著做！`);
    }
  };

  const handleTeleportToMission = (mission: MissionMeta, startImmediately: boolean) => {
    const st = getMissionStatus(mission, records, teacherConfig);
    if (!st.unlocked) {
      showToast(st.lockReason || '此任務尚未開放');
      return;
    }

    setCurrentZone(mission.zone);
    const standY = Math.min(13, mission.mapY + 1);
    setTeleportTarget({
      zone: mission.zone,
      x: mission.mapX,
      y: standY,
      nonce: Date.now(),
    });
    setHandbookOpen(false);

    if (startImmediately) {
      openMission(mission);
    } else {
      showToast(`🧭 已移動至【${mission.id} ${mission.npcName}】面前！`);
    }
  };

  const handleSwitchZone = (zone: CampusZoneId, spawnX?: number, spawnY?: number) => {
    setCurrentZone(zone);
    if (spawnX !== undefined && spawnY !== undefined) {
      setTeleportTarget({
        zone,
        x: spawnX,
        y: spawnY,
        nonce: Date.now(),
      });
    } else {
      setTeleportTarget(null);
    }
    setHandbookOpen(false);
  };

  const handleFinishMission = async (
    mission: MissionMeta,
    score: number,
    stars: 1 | 2 | 3,
    durationSec: number,
    wrongTags: string[]
  ) => {
    if (!session) {
      return { syncedToCloud: false, message: '未登入狀態' };
    }
    const prevUnlocked = new Set(getUnlockedAchievementIds(records));
    const prevUnlockedPets = new Set(
      PET_FOLLOWERS.filter((p) => p.id !== 'none' && p.isUnlocked(records)).map((p) => p.id)
    );
    const res = await submitMissionScore({
      session,
      missionId: mission.id,
      missionType: mission.type,
      score,
      stars,
      durationSec,
      wrongTags,
    });
    setRecords(res.updatedRecords);
    setPendingCount(getPendingQueue().length);
    if (studentKey) {
      clearSlotDraft(`${studentKey}_${mission.id}`);
      if (loadPausedMissionId(studentKey) === mission.id) {
        savePausedMissionId(studentKey, null);
      }
    }
    setPausedMission((prev) => (prev?.id === mission.id ? null : prev));
    setResumeToPuzzle(false);

    // Update high-score consecutive win streak (🔥)
    setStreakState((prev) => {
      const nextCurrent = score >= 90 ? prev.current + 1 : 0;
      const nextBest = Math.max(prev.best, nextCurrent);
      const nextState = { current: nextCurrent, best: nextBest };
      if (studentKey) {
        try {
          localStorage.setItem(`ccd_11602_streak_v1_${studentKey}`, JSON.stringify(nextState));
        } catch {
          // ignore
        }
      }
      return nextState;
    });

    // Detect newly unlocked Pet Follower for instant 1-click equip toast!
    const newlyUnlockedPet = PET_FOLLOWERS.find(
      (p) => p.id !== 'none' && p.isUnlocked(res.updatedRecords) && !prevUnlockedPets.has(p.id)
    );
    if (newlyUnlockedPet) {
      setUnlockedPetToast(newlyUnlockedPet);
    }

    // Detect newly unlocked Steam-style achievements & fire celebration banner!
    const nextUnlocked = getUnlockedAchievementIds(res.updatedRecords);
    const newlyEarnedId = nextUnlocked.find((id) => !prevUnlocked.has(id));
    if (newlyEarnedId) {
      const def = ACHIEVEMENTS.find((a) => a.id === newlyEarnedId);
      if (def) {
        soundFX.playBadgeUnlock();
        setUnlockedToast({ title: def.title, desc: def.desc });
        window.setTimeout(() => {
          setUnlockedToast((cur) => (cur?.title === def.title ? null : cur));
        }, 4200);
      }
    }

    return {
      syncedToCloud: res.syncedToCloud,
      message: res.message,
    };
  };

  const handleGoNextMission = (current: MissionMeta) => {
    const sameTypeList = MISSIONS.filter((m) => m.type === current.type);
    const idx = sameTypeList.findIndex((m) => m.id === current.id);
    const next = sameTypeList[idx + 1];
    if (!next) {
      setActiveMission(null);
      showToast('🎉 已完成此系列最後一關！可自由探索校園或挑戰支線委託！');
      return;
    }
    const st = getMissionStatus(next, records, teacherConfig);
    if (!st.unlocked) {
      setActiveMission(null);
      showToast(st.lockReason || '下一關尚未開放');
      return;
    }
    handleTeleportToMission(next, true);
  };

  const stats = useMemo(() => {
    const mainMissions = MISSIONS.filter((m) => m.type === 'MAIN');
    const sideMissions = MISSIONS.filter((m) => m.type === 'SIDE');
    const mainDone = mainMissions.filter((m) => records[m.id]);
    const sideDone = sideMissions.filter((m) => records[m.id]);
    const mainAvg =
      mainDone.length > 0
        ? Math.round(
            mainDone.reduce((sum, m) => sum + (records[m.id]?.score || 0), 0) / mainDone.length
          )
        : 0;
    const rank = getDetectiveRank(records);
    const unlockedAchievements = getUnlockedAchievementIds(records).length;
    return {
      mainDoneCount: mainDone.length,
      sideDoneCount: sideDone.length,
      mainAvg,
      rank,
      unlockedAchievements,
    };
  }, [records]);

  if (!session) {
    return (
      <>
        <LoginScreen
          onLogin={handleLogin}
          onOpenSettings={SHOW_TEACHER_SETTINGS_UI ? () => setSettingsOpen(true) : undefined}
          loading={loginLoading}
          errorMsg={loginError}
        />
        <TeacherSettingsModal
          isOpen={settingsOpen}
          config={teacherConfig}
          onClose={() => setSettingsOpen(false)}
          onUpdateConfig={setTeacherConfig}
        />
      </>
    );
  }

  const activePet = PET_FOLLOWERS.find((p) => p.id === playerStyle.petId) || PET_FOLLOWERS[0];

  return (
    <div className="h-screen w-screen flex flex-col bg-[#ead7b7] text-[#2a170c] overflow-hidden">
      {/* Streamlined Game-First Stardew Wooden HUD */}
      <header className="no-print h-13 px-3 sm:px-4 rpg-wood-bar flex items-center justify-between gap-2 shrink-0 z-30 relative">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              setWardrobeOpen(true);
            }}
            className="relative group shrink-0 cursor-pointer rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fde047]"
            title="點擊開啟「偵探更衣室 ＆ 跟班小夥伴」(快捷鍵 C)"
          >
            <DetectivePortrait
              seed={`${session.classId}-${session.seatNo}-${session.studentName}`}
              alt="玩家頭像"
              mood="happy"
              customStyle={playerStyle}
              className="w-9 h-9 rounded-lg border-2 border-[#f3cfa0] group-hover:border-[#fde047] transition shadow"
            />
            <span className="absolute -bottom-1 -right-1 text-[11px] leading-none bg-[#3c210f] border border-[#fde047] rounded-full px-0.5 py-0.5 shadow">
              {activePet.emoji}
            </span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-black text-[#fffbeb] truncate">
                《校園數位偵探社》
              </h1>
              <span className="hidden lg:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#3c210f]/90 border border-[#d9a066]/70 text-[11px] font-extrabold text-[#fef3c7] shrink-0">
                <span>主線</span>
                <span className="w-16 h-1.5 rounded-full bg-[#6b3e26] overflow-hidden inline-block">
                  <span
                    className="block h-full bg-gradient-to-r from-[#fbbf24] to-[#4ade80]"
                    style={{ width: `${Math.round((stats.mainDoneCount / 20) * 100)}%` }}
                  />
                </span>
                <span className="text-[#86efac] font-black">{stats.mainDoneCount}/20</span>
              </span>
              {streakState.current >= 2 && (
                <span
                  className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-[#dc2626] to-[#f59e0b] border border-[#fef08a] text-white text-[11px] font-black shadow-xs shrink-0"
                  title={`連續獲得三星破關 ${streakState.current} 次（最高紀錄 ${streakState.best} 連勝）`}
                >
                  <Flame className="w-3 h-3 fill-current text-[#fef08a]" />
                  <span>{streakState.current} 連勝</span>
                </span>
              )}
            </div>
            <div className="text-xs text-[#fff3dc] truncate flex items-center gap-1.5">
              <span>
                {session.classId} 班 {session.seatNo} 號・<strong className="text-white">{session.studentName}</strong>
              </span>
              <span className="hidden sm:inline-block px-1.5 py-0.2 rounded bg-[#3c210f]/85 border border-[#d9a066]/70 text-[11px] font-bold text-[#fde68a]">
                Lv.{stats.rank.level} {stats.rank.title}
              </span>
            </div>
          </div>
        </div>

        {/* Clean 4-Action Gamer Controls + Consolidated System Menu */}
        <div className="flex items-center gap-1.5 shrink-0">
          {pendingCount > 0 && (
            <button
              type="button"
              onClick={handleManualFlushPending}
              disabled={syncingPending}
              className="px-2.5 py-1.5 rounded-lg bg-[#b45309] hover:bg-[#92400e] text-[#fffbeb] border border-[#fde68a] text-xs font-extrabold flex items-center gap-1 cursor-pointer disabled:opacity-60"
              title="點擊立即補傳離線期間暫存的成績至 Google 試算表"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingPending ? 'animate-spin' : ''}`} />
              <span>待補傳 ({pendingCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              setWardrobeOpen(true);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 border transition cursor-pointer shadow-xs ${
              wardrobeOpen
                ? 'bg-[#6b21a8] text-[#fffbeb] border-[#e9d5ff]'
                : 'bg-[#472914] hover:bg-[#5c381e] text-[#fef3c7] border-[#d9a066]/85'
            }`}
            title="自訂偵探造型與選擇跟班小夥伴 (快捷鍵 C)"
          >
            <Palette className="w-3.5 h-3.5 text-[#fde047]" />
            <span className="hidden sm:inline">換裝</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              setAchievementsOpen((o) => !o);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 border transition cursor-pointer shadow-xs ${
              achievementsOpen
                ? 'bg-[#581c87] text-[#fef3c7] border-[#e9d5ff]'
                : 'bg-[#7c2d12] hover:bg-[#9a3412] text-[#fef3c7] border-[#fcd34d]/80'
            }`}
            title="開啟偵探勳章與校園人物誌 (快捷鍵 A)"
          >
            <Trophy className="w-3.5 h-3.5 text-[#fcd34d]" />
            <span className="hidden sm:inline">勳章圖鑑</span>
            <span className="hidden md:inline text-[11px] opacity-90">({stats.unlockedAchievements}/10)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              setNotebookOpen((o) => !o);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 border transition cursor-pointer shadow-xs ${
              notebookOpen
                ? 'bg-[#7c2d12] hover:bg-[#5c1f0c] text-[#fef3c7] border-[#fcd34d]'
                : 'bg-[#d97706] hover:bg-[#b45309] text-white border-[#fde68a]'
            }`}
            title="開啟課本重點復盤筆記本 (快捷鍵 N)"
          >
            <BookMarked className="w-4 h-4" />
            <span className="hidden sm:inline">筆記本</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              setHandbookOpen((o) => !o);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 border transition cursor-pointer shadow-xs ${
              handbookOpen
                ? 'bg-[#d97706] hover:bg-[#b45309] text-white border-[#fef08a]'
                : 'bg-gradient-to-b from-[#277c52] to-[#1b5d3c] hover:brightness-105 text-[#fffbeb] border-[#86efac]/70'
            }`}
            title={handbookOpen ? '隱藏右側委託佈告欄 (快捷鍵 M)' : '展開快速傳送委託佈告欄 (快捷鍵 M)'}
          >
            {handbookOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span className="hidden sm:inline">{handbookOpen ? '隱藏委託欄' : `委託欄 (${stats.mainDoneCount}/20)`}</span>
            <span className="sm:hidden">委託</span>
          </button>

          {/* Consolidated System / Teacher Utility Popover */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={systemMenuOpen}
              onClick={() => {
                soundFX.play('click');
                setSystemMenuOpen((o) => !o);
              }}
              className={`p-2 rounded-lg border transition cursor-pointer ${
                systemMenuOpen
                  ? 'bg-[#d97706] text-white border-[#fef08a]'
                  : 'bg-[#472914] hover:bg-[#351e0e] text-[#fef3c7] border-[#b8824c]'
              }`}
              title="系統選單（音樂／音效／大字模式／證書／登出）"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {systemMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setSystemMenuOpen(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-64 z-50">
                  <div className="rounded-2xl rpg-panel journal-open-anim p-2.5 space-y-1.5 text-[#2a170c] shadow-2xl">
                  <div className="px-2.5 py-1.5 rounded-lg bg-[#f3e3c3] border border-[#d9a066] flex items-center justify-between text-xs font-extrabold">
                    <span className="flex items-center gap-1.5">
                      {session.isOfflineDemo ? (
                        <WifiOff className="w-3.5 h-3.5 text-[#b45309]" />
                      ) : (
                        <Wifi className="w-3.5 h-3.5 text-[#15803d]" />
                      )}
                      <span>{session.isOfflineDemo ? '本機手札模式' : '雲端試算表連線'}</span>
                    </span>
                    <span className="text-[11px] text-[#7a5638]">11602</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setBgmOn(soundFX.toggleBgm())}
                    className="w-full px-2.5 py-2 rounded-lg hover:bg-[#f5e6c8] text-xs font-extrabold flex items-center justify-between cursor-pointer transition"
                  >
                    <span className="flex items-center gap-2">
                      <Music className="w-4 h-4 text-[#b45309]" />
                      <span>8-bit 校園背景音樂</span>
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-black ${bgmOn && !muted ? 'bg-[#dcfce7] text-[#166534]' : 'bg-[#e7d4b3] text-[#5c381e]'}`}>
                      {bgmOn && !muted ? '開啟' : '關閉'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMuted(soundFX.toggleMute())}
                    className="w-full px-2.5 py-2 rounded-lg hover:bg-[#f5e6c8] text-xs font-extrabold flex items-center justify-between cursor-pointer transition"
                  >
                    <span className="flex items-center gap-2">
                      {muted ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4 text-[#b45309]" />}
                      <span>遊戲互動音效</span>
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-black ${!muted ? 'bg-[#dcfce7] text-[#166534]' : 'bg-rose-100 text-rose-700'}`}>
                      {muted ? '靜音' : '開啟'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundFX.play('click');
                      setProjectorMode((p) => !p);
                    }}
                    className="w-full px-2.5 py-2 rounded-lg hover:bg-[#f5e6c8] text-xs font-extrabold flex items-center justify-between cursor-pointer transition"
                  >
                    <span className="flex items-center gap-2">
                      <ZoomIn className="w-4 h-4 text-[#1d4ed8]" />
                      <span>教室投影大字模式</span>
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-black ${projectorMode ? 'bg-[#dbeafe] text-[#1d4ed8]' : 'bg-[#e7d4b3] text-[#5c381e]'}`}>
                      {projectorMode ? '開啟' : '關閉'}
                    </span>
                  </button>

                  <div className="border-t border-[#d6b892] my-1" />

                  <button
                    type="button"
                    onClick={() => {
                      soundFX.play('click');
                      setSystemMenuOpen(false);
                      setCertificateOpen(true);
                    }}
                    className="w-full px-2.5 py-2 rounded-lg hover:bg-[#dcfce7] text-[#14532d] text-xs font-extrabold flex items-center gap-2 cursor-pointer transition"
                  >
                    <Award className="w-4 h-4 text-[#15803d]" />
                    <span>下載專屬偵探證書 PNG</span>
                  </button>

                  {SHOW_TEACHER_SETTINGS_UI && (
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.play('click');
                        setSystemMenuOpen(false);
                        setSettingsOpen(true);
                      }}
                      className="w-full px-2.5 py-2 rounded-lg hover:bg-[#f5e6c8] text-xs font-extrabold flex items-center gap-2 cursor-pointer transition"
                    >
                      <Settings className="w-4 h-4 text-[#5c381e]" />
                      <span>教師連線與進度設定</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      soundFX.play('click');
                      setSystemMenuOpen(false);
                      setSession(null);
                      setActiveMission(null);
                      setPausedMission(null);
                      setNotebookOpen(false);
                      setHandbookOpen(false);
                      setAchievementsOpen(false);
                      setWardrobeOpen(false);
                    }}
                    className="w-full px-2.5 py-2 rounded-lg hover:bg-rose-100 text-rose-700 text-xs font-extrabold flex items-center gap-2 cursor-pointer transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>登出切換學生</span>
                  </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Split Workspace: 2D Campus RPG Map + Wooden Quest Noticeboard */}
      <div className="no-print flex-1 flex overflow-hidden relative">
        <main className="flex-1 h-full relative overflow-hidden">
          <CampusRpgCanvas
            zoneId={currentZone}
            playerTeleportTarget={teleportTarget}
            records={records}
            teacherConfig={teacherConfig}
            isModalOpen={
              Boolean(activeMission) ||
              settingsOpen ||
              notebookOpen ||
              achievementsOpen ||
              wardrobeOpen ||
              certificateOpen
            }
            pausedMissionId={pausedMission?.id ?? null}
            studentName={session.studentName}
            playerStyle={playerStyle}
            onChangeZone={(z, sx, sy) => handleSwitchZone(z, sx, sy)}
            onTriggerMission={openMission}
            onLockedNotice={(msg) => showToast(`🔒 ${msg}`)}
          />

          {/* Floating Wooden Toast Sign */}
          {toastMsg && (
            <div className="absolute top-[94px] left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-xl bg-[#4e2c1a]/95 border-2 border-[#f3cfa0] text-[#fffbeb] text-xs font-extrabold shadow-xl whitespace-nowrap">
              {toastMsg}
            </div>
          )}
        </main>

        {/* Collapsible Quest Noticeboard Drawer (Toggleable on ALL screen sizes, hidden by default for full-screen map!) */}
        {handbookOpen && (
          <>
            <div
              className="lg:hidden fixed inset-0 top-14 bg-black/30 z-30"
              onClick={() => setHandbookOpen(false)}
            />
            <div className="absolute lg:relative inset-y-0 right-0 z-40 w-80 sm:w-84 xl:w-92 max-w-full h-full shrink-0 shadow-2xl">
              <MissionHandbook
                currentZone={currentZone}
                records={records}
                teacherConfig={teacherConfig}
                onTeleportToMission={handleTeleportToMission}
                onSwitchZone={(z) => handleSwitchZone(z)}
                onClose={() => setHandbookOpen(false)}
              />
            </div>
          </>
        )}
      </div>

      {/* Mission Dialog / Puzzle / Debrief Modal */}
      <MissionRunnerModal
        mission={activeMission ?? pausedMission}
        visible={Boolean(activeMission)}
        studentKey={studentKey}
        completedMissionIds={Object.keys(records)}
        winStreak={streakState.current}
        resumeToPuzzle={resumeToPuzzle}
        projectorMode={projectorMode}
        onToggleProjectorMode={() => {
          soundFX.play('click');
          setProjectorMode((p) => !p);
        }}
        onSolvingChange={handleSolvingChange}
        onClose={closeMission}
        onFinishMission={handleFinishMission}
        onGoNextMission={handleGoNextMission}
      />

      {/* Detective Review Notebook Modal */}
      <DetectiveNotebookModal
        isOpen={notebookOpen}
        studentLabel={`${session.classId} 班 ${session.seatNo} 號・${session.studentName}`}
        records={records}
        teacherConfig={teacherConfig}
        onOpenCertificate={() => setCertificateOpen(true)}
        onClose={() => setNotebookOpen(false)}
        onJumpToMission={(m) => handleTeleportToMission(m, false)}
      />

      {/* Detective Achievement & Rank Trophy Room Modal */}
      <AchievementModal
        isOpen={achievementsOpen}
        studentName={session.studentName}
        records={records}
        playerStyle={playerStyle}
        onOpenCertificate={() => setCertificateOpen(true)}
        onClose={() => setAchievementsOpen(false)}
      />

      {/* Detective Wardrobe & Pet Follower Customization Modal */}
      <WardrobeModal
        isOpen={wardrobeOpen}
        studentName={session.studentName}
        studentSeed={`${session.classId}-${session.seatNo}-${session.studentName}`}
        style={playerStyle}
        records={records}
        onChangeStyle={handleUpdatePlayerStyle}
        onClose={() => setWardrobeOpen(false)}
      />

      {/* Personalized Detective Certificate PNG & CSV Export Modal */}
      <CertificateModal
        isOpen={certificateOpen}
        classId={session.classId}
        seatNo={session.seatNo}
        studentName={session.studentName}
        records={records}
        playerStyle={playerStyle}
        bestStreak={streakState.best}
        onClose={() => setCertificateOpen(false)}
      />

      {/* Newly Unlocked Pet Follower 1-Click Equip Interactive Toast */}
      {unlockedPetToast && !activeMission && (
        <div className="fixed bottom-5 left-5 z-[80] max-w-sm">
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#563219] via-[#7c2d12] to-[#563219] border-2 border-[#fde047] shadow-2xl flex items-center gap-3 text-[#fffbeb]">
            <div className="w-11 h-11 rounded-xl bg-[#fef3c7] border-2 border-[#f59e0b] flex items-center justify-center text-2xl shrink-0">
              {unlockedPetToast.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-black text-[#fde047]">🐾 解鎖全新校園跟班！</div>
              <div className="text-sm font-black truncate">{unlockedPetToast.name}</div>
              <div className="flex items-center gap-1.5 mt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playBadgeUnlock();
                    handleUpdatePlayerStyle({ ...playerStyle, petId: unlockedPetToast.id });
                    showToast(`🐾 已換上全新跟班【${unlockedPetToast.name}】，快在校園跑跑看！`);
                    setUnlockedPetToast(null);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#277c52] hover:brightness-110 border border-[#86efac] text-white text-xs font-black cursor-pointer transition"
                >
                  立即帶著走 ➔
                </button>
                <button
                  type="button"
                  onClick={() => setUnlockedPetToast(null)}
                  className="px-2 py-1 rounded-lg bg-black/30 hover:bg-black/45 text-[#fde68a] text-xs font-bold cursor-pointer"
                >
                  稍後
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Steam-Style Golden Achievement Unlocked Banner (Bottom-Right so it never covers Top HUD or Zone Header!) */}
      {unlockedToast && (
        <div className="fixed bottom-5 right-5 z-[80] pointer-events-none">
          <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#563219] via-[#78350f] to-[#563219] border-2 border-[#fcd34d] shadow-2xl flex items-center gap-3 text-[#fffbeb] max-w-sm">
            <div className="w-9 h-9 rounded-xl bg-[#eab308] border-2 border-[#fef08a] flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-[#3c210f]" />
            </div>
            <div>
              <div className="text-[10px] font-black text-[#fde047] tracking-wider uppercase">
                🏆 解鎖偵探榮譽勳章！
              </div>
              <div className="text-xs sm:text-sm font-black">{unlockedToast.title}</div>
              <div className="text-[11px] text-[#f5dec0]">{unlockedToast.desc}</div>
            </div>
          </div>
        </div>
      )}

      {/* Teacher Settings Modal */}
      <TeacherSettingsModal
        isOpen={settingsOpen}
        config={teacherConfig}
        onClose={() => setSettingsOpen(false)}
        onUpdateConfig={setTeacherConfig}
      />
    </div>
  );
};

export default App;
