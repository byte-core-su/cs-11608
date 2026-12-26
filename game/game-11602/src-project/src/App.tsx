import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AchievementModal } from './components/AchievementModal';
import { CampusRpgCanvas } from './components/CampusRpgCanvas';
import { DetectiveNotebookModal } from './components/DetectiveNotebookModal';
import { LoginScreen } from './components/LoginScreen';
import { MissionHandbook } from './components/MissionHandbook';
import { MissionRunnerModal } from './components/MissionRunnerModal';
import { TeacherSettingsModal } from './components/TeacherSettingsModal';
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
import { soundFX } from './utils/soundManager';
import {
  BookMarked,
  BookOpenCheck,
  LogOut,
  Menu,
  Music,
  RefreshCw,
  Settings,
  Trophy,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
  ZoomIn,
} from 'lucide-react';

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
  const [unlockedToast, setUnlockedToast] = useState<{ title: string; desc: string } | null>(null);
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
      }
    };

    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [session, activeMission, settingsOpen, notebookOpen, handbookOpen, achievementsOpen]);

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
          onOpenSettings={() => setSettingsOpen(true)}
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

  return (
    <div className="h-screen w-screen flex flex-col bg-[#ead7b7] text-[#3b2314] overflow-hidden">
      {/* Top Stardew-Style Wooden Plaque HUD */}
      <header className="no-print h-14 px-3 sm:px-4 rpg-wood-bar flex items-center justify-between gap-2 shrink-0 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <DetectivePortrait
            seed={`${session.classId}-${session.seatNo}-${session.studentName}`}
            alt="玩家頭像"
            mood="happy"
            className="w-9 h-9 rounded-lg border-2 border-[#f3cfa0] shrink-0 shadow"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-black text-[#fffbeb] truncate">
                《校園數位偵探社：演算法迷宮》
              </h1>
              <span className="hidden md:inline-block shrink-0 whitespace-nowrap text-[11px] font-bold px-2 py-0.5 rounded bg-[#3c210f] text-[#fde68a] border border-[#d9a066]/80">
                11602 下學期
              </span>
            </div>
            <div className="text-xs text-[#fff3dc] truncate flex items-center gap-1.5">
              <span>
                {session.classId} 班 {session.seatNo} 號・<strong className="text-white">{session.studentName}</strong>
              </span>
              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-[#3c210f]/85 border border-[#d9a066]/70 text-[11px] font-bold text-[#fde68a]">
                Lv.{stats.rank.level} {stats.rank.title}
              </span>
            </div>
          </div>
        </div>

        {/* Carved Wood Progress Badges (2XL+ only so 1280/1366 classroom screens have generous title breathing room) */}
        <div className="hidden 2xl:flex items-center gap-2.5 text-xs shrink-0">
          <div className="px-3 py-1 rounded-lg bg-[#3c210f]/80 border border-[#b8824c] text-[#fef3c7] flex items-center gap-1.5">
            <BookOpenCheck className="w-4 h-4 text-[#86efac]" />
            <span>
              主線委託：<strong className="text-[#86efac]">{stats.mainDoneCount} / 20</strong>
            </span>
          </div>
          <div className="px-3 py-1 rounded-lg bg-[#3c210f]/80 border border-[#b8824c] text-[#fef3c7] flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-[#fcd34d]" />
            <span>
              支線榮譽：<strong className="text-[#fcd34d]">{stats.sideDoneCount} / 6</strong>
            </span>
            {stats.mainDoneCount > 0 && (
              <span className="text-[#e7cba4] ml-1">（平均 {stats.mainAvg} 分）</span>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div
            className={`hidden xl:flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
              session.isOfflineDemo
                ? 'bg-[#3c210f]/80 border-[#d9a066]/70 text-[#fde68a]'
                : 'bg-[#14532d]/90 border-[#86efac]/60 text-[#bbf7d0]'
            }`}
          >
            {session.isOfflineDemo ? (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                <span>本機手札模式</span>
              </>
            ) : (
              <>
                <Wifi className="w-3.5 h-3.5" />
                <span>雲端連線</span>
              </>
            )}
          </div>

          <button
            type="button"
            aria-pressed={projectorMode}
            onClick={() => {
              soundFX.play('click');
              setProjectorMode((p) => !p);
            }}
            className={`px-2 py-1.5 rounded-lg border text-xs font-extrabold flex items-center gap-1 cursor-pointer transition ${
              projectorMode
                ? 'bg-[#2563eb] border-[#93c5fd] text-white'
                : 'bg-[#472914] hover:bg-[#351e0e] text-[#fef3c7] border-[#b8824c]'
            }`}
            title="切換教室投影大字模式（放大題目與積木文字）"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            <span className="hidden md:inline text-[11px]">{projectorMode ? '大字開' : '大字'}</span>
          </button>

          <button
            type="button"
            onClick={() => setBgmOn(soundFX.toggleBgm())}
            className={`px-2 py-1.5 rounded-lg border text-xs font-extrabold flex items-center gap-1 cursor-pointer transition ${
              bgmOn && !muted
                ? 'bg-[#15803d] border-[#86efac] text-white'
                : 'bg-[#472914] hover:bg-[#351e0e] text-[#fef3c7] border-[#b8824c]'
            }`}
            title={bgmOn ? '關閉 8-bit 校園背景音樂' : '開啟 8-bit 校園背景音樂（適合配戴耳機）'}
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden md:inline text-[11px]">{bgmOn && !muted ? 'BGM 開' : 'BGM'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMuted(soundFX.toggleMute())}
            className="p-2 rounded-lg bg-[#472914] hover:bg-[#351e0e] text-[#fef3c7] border border-[#b8824c] cursor-pointer"
            title={muted ? '開啟音效' : '靜音'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-[#fde68a]" />}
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
            <span className="hidden sm:inline text-[11px] opacity-90">({stats.unlockedAchievements}/10)</span>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="p-2 rounded-lg bg-[#472914] hover:bg-[#351e0e] text-[#fef3c7] border border-[#b8824c] cursor-pointer"
            title="教師設定"
          >
            <Settings className="w-4 h-4" />
          </button>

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
            <span className="hidden sm:inline text-[11px] opacity-90">
              ({stats.mainDoneCount + stats.sideDoneCount}/{MISSIONS.length})
            </span>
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
                : 'bg-[#16a34a] hover:bg-[#15803d] text-white border-[#86efac]'
            }`}
            title={handbookOpen ? '隱藏右側委託佈告欄 (快捷鍵 M)' : '展開快速傳送委託佈告欄 (快捷鍵 M)'}
          >
            {handbookOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span className="hidden sm:inline">{handbookOpen ? '隱藏委託欄' : `委託欄 (${stats.mainDoneCount}/20)`}</span>
            <span className="sm:hidden">委託</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              setSession(null);
              setActiveMission(null);
              setPausedMission(null);
              setNotebookOpen(false);
              setHandbookOpen(false);
              setAchievementsOpen(false);
            }}
            className="p-2 rounded-lg bg-[#472914] hover:bg-[#7f1d1d] text-[#fef3c7] border border-[#b8824c] cursor-pointer"
            title="登出切換學生"
          >
            <LogOut className="w-4 h-4" />
          </button>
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
            isModalOpen={Boolean(activeMission) || settingsOpen || notebookOpen || achievementsOpen}
            pausedMissionId={pausedMission?.id ?? null}
            studentName={session.studentName}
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
        onClose={() => setNotebookOpen(false)}
        onJumpToMission={(m) => handleTeleportToMission(m, false)}
      />

      {/* Detective Achievement & Rank Trophy Room Modal */}
      <AchievementModal
        isOpen={achievementsOpen}
        studentName={session.studentName}
        records={records}
        onClose={() => setAchievementsOpen(false)}
      />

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
