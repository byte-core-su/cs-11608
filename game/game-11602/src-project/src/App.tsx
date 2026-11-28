import React, { useMemo, useRef, useState } from 'react';
import { CampusRpgCanvas } from './components/CampusRpgCanvas';
import { LoginScreen } from './components/LoginScreen';
import { MissionHandbook } from './components/MissionHandbook';
import { MissionRunnerModal } from './components/MissionRunnerModal';
import { TeacherSettingsModal } from './components/TeacherSettingsModal';
import { MISSIONS } from './data/missions';
import {
  getLocalDemoConfig,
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
import { getMissionStatus } from './utils/missionUnlock';
import { getPixelAvatarUrl } from './utils/pixelAvatar';
import { soundFX } from './utils/soundManager';
import {
  BookOpenCheck,
  LogOut,
  Menu,
  Settings,
  Trophy,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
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
  const playerPosRef = useRef<{ x: number; y: number }>({ x: 3, y: 7 });
  const [externalWalkRequest, setExternalWalkRequest] = useState<{
    x: number;
    y: number;
    nonce: number;
  } | null>(null);

  const [activeMission, setActiveMission] = useState<MissionMeta | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileHandbookOpen, setMobileHandbookOpen] = useState(false);
  const [muted, setMuted] = useState(() => soundFX.isMuted());
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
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
      setSession({
        classId: info.classId,
        seatNo: info.seatNo,
        studentName: info.studentName,
        passcode: '',
        isOfflineDemo: true,
      });
      setLoginLoading(false);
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
    setSession({
      classId: info.classId,
      seatNo: info.seatNo,
      studentName: info.studentName,
      passcode: info.passcode,
      isOfflineDemo: !res.isCloudSynced,
    });

    if (res.errorMsg) {
      showToast(res.errorMsg);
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
    setMobileHandbookOpen(false);

    if (startImmediately) {
      setActiveMission(mission);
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
    setMobileHandbookOpen(false);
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
    return {
      mainDoneCount: mainDone.length,
      sideDoneCount: sideDone.length,
      mainAvg,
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
      <header className="h-14 px-3 sm:px-4 rpg-wood-bar flex items-center justify-between gap-2 shrink-0 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={getPixelAvatarUrl(`${session.classId}-${session.seatNo}-${session.studentName}`, 'f3e3c3')}
            alt="玩家頭像"
            className="w-9 h-9 rounded-lg border-2 border-[#f3cfa0] bg-[#f3e3c3] pixelated shrink-0 shadow"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xs sm:text-sm font-black text-[#fffbeb] truncate drop-shadow-sm">
                《校園數位偵探社：演算法迷宮》
              </h1>
              <span className="hidden md:inline-block text-[10px] font-extrabold px-2 py-0.5 rounded bg-[#3c210f] text-[#fde68a] border border-[#d9a066]/70">
                11602 下學期
              </span>
            </div>
            <div className="text-[11px] text-[#f5dec0] truncate">
              {session.classId} 班 {session.seatNo} 號・<strong>{session.studentName}</strong>
            </div>
          </div>
        </div>

        {/* Carved Wood Progress Badges */}
        <div className="hidden xl:flex items-center gap-2.5 text-xs">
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
            className={`hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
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
            onClick={() => setMuted(soundFX.toggleMute())}
            className="p-2 rounded-lg bg-[#472914] hover:bg-[#351e0e] text-[#fef3c7] border border-[#b8824c] cursor-pointer"
            title={muted ? '開啟音效' : '靜音'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-[#fde68a]" />}
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="p-2 rounded-lg bg-[#472914] hover:bg-[#351e0e] text-[#fef3c7] border border-[#b8824c] cursor-pointer"
            title="教師設定"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileHandbookOpen((o) => !o)}
            className="lg:hidden px-2.5 py-1.5 rounded-lg bg-[#16a34a] text-white text-xs font-extrabold flex items-center gap-1 border border-[#86efac] cursor-pointer"
          >
            {mobileHandbookOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>委託欄</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              setSession(null);
              setActiveMission(null);
            }}
            className="p-2 rounded-lg bg-[#472914] hover:bg-[#7f1d1d] text-[#fef3c7] border border-[#b8824c] cursor-pointer"
            title="登出切換學生"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Split Workspace: 2D Campus RPG Map + Wooden Quest Noticeboard */}
      <div className="flex-1 flex overflow-hidden relative">
        <main className="flex-1 h-full relative overflow-hidden">
          <CampusRpgCanvas
            zoneId={currentZone}
            playerTeleportTarget={teleportTarget}
            playerPosRef={playerPosRef}
            externalWalkRequest={externalWalkRequest}
            records={records}
            teacherConfig={teacherConfig}
            isModalOpen={Boolean(activeMission) || settingsOpen}
            studentName={session.studentName}
            onChangeZone={(z, sx, sy) => handleSwitchZone(z, sx, sy)}
            onTriggerMission={(m) => setActiveMission(m)}
            onLockedNotice={(msg) => showToast(`🔒 ${msg}`)}
          />

          {/* Floating Wooden Toast Sign */}
          {toastMsg && (
            <div className="absolute top-14 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-xl bg-[#4e2c1a]/95 border-2 border-[#f3cfa0] text-[#fffbeb] text-xs font-extrabold shadow-xl">
              {toastMsg}
            </div>
          )}
        </main>

        {/* Desktop Persistent Wooden Noticeboard Sidebar (with Top-Right Docked Mini-Map!) */}
        <div className="hidden lg:block w-84 xl:w-92 h-full shrink-0">
          <MissionHandbook
            currentZone={currentZone}
            playerPosRef={playerPosRef}
            records={records}
            teacherConfig={teacherConfig}
            onTeleportToMission={handleTeleportToMission}
            onSwitchZone={(z) => handleSwitchZone(z)}
            onWalkToTile={(tx, ty) => setExternalWalkRequest({ x: tx, y: ty, nonce: Date.now() })}
          />
        </div>

        {/* Mobile / Tablet Drawer Noticeboard */}
        {mobileHandbookOpen && (
          <div className="lg:hidden absolute inset-y-0 right-0 z-40 w-80 max-w-full shadow-2xl">
            <MissionHandbook
              currentZone={currentZone}
              playerPosRef={playerPosRef}
              records={records}
              teacherConfig={teacherConfig}
              onTeleportToMission={handleTeleportToMission}
              onSwitchZone={(z) => handleSwitchZone(z)}
              onWalkToTile={(tx, ty) => {
                setExternalWalkRequest({ x: tx, y: ty, nonce: Date.now() });
                setMobileHandbookOpen(false);
              }}
            />
          </div>
        )}
      </div>

      {/* Mission Dialog / Puzzle / Debrief Modal */}
      <MissionRunnerModal
        mission={activeMission}
        onClose={() => setActiveMission(null)}
        onFinishMission={handleFinishMission}
        onGoNextMission={handleGoNextMission}
      />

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
