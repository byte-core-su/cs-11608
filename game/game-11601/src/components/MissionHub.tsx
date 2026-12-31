import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  Star,
  Lock,
  Play,
  BookOpen,
  Settings,
  LogOut,
  Volume2,
  VolumeX,
  Music,
  Trophy,
  Sparkles,
  Unlock,
  Gavel,
  Cpu,
  Flame,
  Check,
  CloudUpload,
  ZoomIn,
} from 'lucide-react';
import {
  ChapterId,
  MissionDefinition,
  MissionRecord,
  PlayerAvatarId,
  StudentProfile,
  TeacherConfig,
} from '../types/game';
import { PLAYER_AVATAR_OPTIONS, getPlayerAvatarOption } from '../data/avatars';
import { loadCheckpoints } from '../utils/checkpoint';
import { flushPendingQueue, getPendingQueue } from '../services/gasApi';
import { CharacterPortrait } from './CharacterPortrait';
import { soundEngine } from '../utils/sound';
import { AVATAR_FRAMES, AvatarFrameId, getAvatarFrameDef } from '../data/cosmetics';
import { handleFoilPointerLeave, handleFoilPointerMove } from '../utils/cardTilt';

interface MissionHubProps {
  profile: StudentProfile;
  missions: MissionDefinition[];
  records: Record<string, MissionRecord>;
  config: TeacherConfig;
  syncMode: 'CLOUD' | 'LOCAL_DEMO' | 'OFFLINE_FALLBACK';
  onSelectMission: (mission: MissionDefinition) => void;
  onOpenSettings: () => void;
  onOpenHandbook: (tab?: string) => void;
  onOpenReport: () => void;
  onToggleFreePlay: () => void;
  onChangeAvatar: (avatarId: PlayerAvatarId) => void;
  avatarFrameId: AvatarFrameId;
  unlockedFrameIds: AvatarFrameId[];
  onChangeAvatarFrame: (frameId: AvatarFrameId) => void;
  onOpenTrophyCodex: (tab?: 'achievements' | 'codex') => void;
  unlockedAchievementCount: number;
  totalAchievementCount: number;
  onLogout: () => void;
  muted: boolean;
  onToggleMute: () => void;
  bgmEnabled: boolean;
  onToggleBgm: () => void;
  projectorMode: boolean;
  onToggleProjectorMode: () => void;
}

const CHAPTER_TABS: { id: ChapterId | 'ALL'; code: string; label: string }[] = [
  { id: 'L01', code: 'Ch.1', label: '資訊倫理 (4+1)' },
  { id: 'L02', code: 'Ch.2', label: 'Scratch 程式 (10+3)' },
  { id: 'L03', code: 'Ch.3', label: '資訊法律 (5+2)' },
  { id: 'FINAL', code: 'Boss', label: '期末總決戰 (1)' },
  { id: 'ALL', code: 'All', label: '全部關卡 (26)' },
];

export const MissionHub: React.FC<MissionHubProps> = ({
  profile,
  missions,
  records,
  config,
  syncMode,
  onSelectMission,
  onOpenSettings,
  onOpenHandbook,
  onOpenReport,
  onToggleFreePlay,
  onChangeAvatar,
  avatarFrameId,
  unlockedFrameIds,
  onChangeAvatarFrame,
  onOpenTrophyCodex,
  unlockedAchievementCount,
  totalAchievementCount,
  onLogout,
  muted,
  onToggleMute,
  bgmEnabled,
  onToggleBgm,
  projectorMode,
  onToggleProjectorMode,
}) => {
  const [chapterFilter, setChapterFilter] = useState<ChapterId | 'ALL' | 'WEAK'>('L01');
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState<number>(() => getPendingQueue().length);
  const checkpoints = useMemo(() => loadCheckpoints(profile), [profile, records]);
  const [flushing, setFlushing] = useState(false);

  useEffect(() => {
    setPendingCount(getPendingQueue().length);
  }, [records, syncMode]);

  useEffect(() => {
    if (!avatarPickerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAvatarPickerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [avatarPickerOpen]);

  const handleQuickFlush = async () => {
    setFlushing(true);
    soundEngine.playSfx('click');
    const res = await flushPendingQueue();
    setPendingCount(res.remaining);
    setFlushing(false);
    if (res.sent > 0) soundEngine.playSfx('confirm');
  };

  const mainMissions = missions.filter((m) => m.type === 'MAIN');
  const sideMissions = missions.filter((m) => m.type === 'SIDE');

  const completedMain = mainMissions.filter((m) => !!records[m.id]);
  const mainAvg =
    completedMain.length > 0
      ? Math.round(
          (completedMain.reduce((acc, m) => acc + (records[m.id]?.score || 0), 0) /
            completedMain.length) *
            10
        ) / 10
      : 0;

  const completedSide = sideMissions.filter((m) => !!records[m.id]);
  const sideBonus =
    Math.round(
      completedSide.reduce((acc, m) => acc + (records[m.id]?.score || 0) / 50, 0) * 10
    ) / 10;

  const totalStars = missions.reduce((acc, m) => acc + (records[m.id]?.stars || 0), 0);
  const playerLevel = 1 + completedMain.length + completedSide.length;

  const rankTitle =
    completedMain.length >= 20
      ? '👑 特勤首席審判長'
      : completedMain.length >= 14
      ? '🦅 王牌推理搜查官'
      : completedMain.length >= 5
      ? '🛡️ 正式學園探員'
      : '🔰 見習學園探員';

  const currentAvatar = getPlayerAvatarOption(profile.avatarId);
  const currentFrame = getAvatarFrameDef(avatarFrameId);
  const unlockedFrameSet = new Set(unlockedFrameIds);

  const isMissionUnlocked = (m: MissionDefinition): { unlocked: boolean; reason?: string } => {
    if (config.freePlayDemo) return { unlocked: true };

    if (m.type === 'MAIN') {
      const num = parseInt(m.id.replace('M', ''), 10);
      if (num > config.maxMainUnlocked) {
        return {
          unlocked: false,
          reason: `目前開放至 M${String(config.maxMainUnlocked).padStart(2, '0')}`,
        };
      }
      if (num === 1) return { unlocked: true };
      const prevId = `M${String(num - 1).padStart(2, '0')}`;
      if (!records[prevId]) {
        return { unlocked: false, reason: `需先完成 ${prevId}` };
      }
      return { unlocked: true };
    }

    if (!config.enableSideQuests) {
      return { unlocked: false, reason: '未開放支線' };
    }
    if (m.unlockAfterMainId && !records[m.unlockAfterMainId]) {
      return { unlocked: false, reason: `完成 ${m.unlockAfterMainId} 後解鎖` };
    }
    return { unlocked: true };
  };

  const nextRecommendedMission =
    mainMissions.find((m) => !records[m.id] && isMissionUnlocked(m).unlocked) ||
    sideMissions.find((s) => !records[s.id] && isMissionUnlocked(s).unlocked) ||
    mainMissions[mainMissions.length - 1];

  const visibleChapters: ChapterId[] =
    chapterFilter === 'ALL'
      ? ['L01', 'L02', 'L03', 'FINAL']
      : chapterFilter === 'WEAK'
      ? []
      : [chapterFilter];

  const weakMissions = useMemo(() => {
    return missions
      .filter((m) => {
        const rec = records[m.id];
        if (!rec) return false;
        return rec.stars < 3 || (rec.wrongTags && rec.wrongTags.length > 0);
      })
      .sort((a, b) => {
        const ra = records[a.id];
        const rb = records[b.id];
        return (ra?.score ?? 100) - (rb?.score ?? 100);
      });
  }, [missions, records]);

  const allWrongTags = useMemo(() => {
    const set = new Set<string>();
    weakMissions.forEach((m) => {
      records[m.id]?.wrongTags?.forEach((t) => set.add(t));
    });
    return Array.from(set);
  }, [weakMissions, records]);

  const chapterMeta: Record<
    ChapterId,
    { actCode: string; title: string; badge: string; accent: string; bgImg: string }
  > = {
    L01: {
      actCode: 'CHAPTER 01',
      title: '第一章：資訊倫理與數位包容（課本 p.136–153）',
      badge: '學園調解室',
      accent: 'from-blue-700/90 via-blue-600/85 to-sky-500/80',
      bgImg: './assets/bg/bg_courtroom.jpg',
    },
    L02: {
      actCode: 'CHAPTER 02',
      title: '第二章：Scratch 進階程式設計（課本 p.154–219）',
      badge: '程式除錯實驗室',
      accent: 'from-amber-600/90 via-orange-500/85 to-amber-500/80',
      bgImg: './assets/bg/bg_coding_lab.jpg',
    },
    L03: {
      actCode: 'CHAPTER 03',
      title: '第三章：資訊科技與相關法律（課本 p.220–237）',
      badge: '學園推理法庭',
      accent: 'from-indigo-700/92 via-blue-700/86 to-sky-600/80',
      bgImg: './assets/bg/bg_courtroom.jpg',
    },
    FINAL: {
      actCode: 'FINAL STAGE',
      title: '終局章：資安全面防衛總驗收（跨章三連戰）',
      badge: '期末大魔王',
      accent: 'from-rose-700/92 via-indigo-900/85 to-amber-600/85',
      bgImg: './assets/bg/bg_boss_server.jpg',
    },
  };

  return (
    <div className="min-h-screen p-3 sm:p-5 md:p-6 max-w-7xl mx-auto space-y-5">
      {/* 1. Bright Student Detective Top HUD */}
      <header className="cyber-panel p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4 relative">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('select');
              setAvatarPickerOpen((v) => !v);
            }}
            title={`點擊更換探員頭像與邊框（目前：${currentFrame.name}）`}
            className={`group relative w-14 h-14 rounded-2xl bg-sky-50 overflow-hidden shrink-0 transition cursor-pointer ${currentFrame.frameClass}`}
          >
            <img
              src={currentAvatar.src}
              alt={profile.studentName}
              className="w-full h-full object-cover object-top group-hover:scale-105 transition"
            />
            <span
              className={`absolute bottom-0 inset-x-0 group-hover:bg-amber-400 group-hover:text-slate-900 text-[10px] font-black text-center transition ${currentFrame.stripClass}`}
            >
              LV.{playerLevel} 換造型
            </span>
          </button>

          {avatarPickerOpen && (
            <>
              <div
                onClick={() => setAvatarPickerOpen(false)}
                className="fixed inset-0 z-20"
              />
              <div className="absolute top-20 left-4 z-30 p-3.5 rounded-2xl bg-white border-2 border-blue-400 shadow-2xl w-[360px] max-w-[92vw] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-blue-800">✨ 切換探員頭像 ＆ 限定榮譽邊框</span>
                  <button
                    type="button"
                    onClick={() => setAvatarPickerOpen(false)}
                    className="text-xs font-bold text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    關閉
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {PLAYER_AVATAR_OPTIONS.map((opt) => {
                    const active = opt.id === currentAvatar.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playSfx('confirm');
                          onChangeAvatar(opt.id);
                        }}
                        className={`relative flex flex-col items-center p-1.5 rounded-xl border-2 transition cursor-pointer ${
                          active
                            ? 'bg-blue-50 border-blue-600 ring-2 ring-amber-300'
                            : 'bg-slate-50 border-slate-200 hover:border-blue-400 hover:bg-white'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-sky-50">
                          <img
                            src={opt.src}
                            alt={opt.name}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <span className="mt-1 text-[11px] font-extrabold text-slate-800">
                          {opt.name}
                        </span>
                        <span className="text-[10px] text-slate-500">{opt.roleTag}</span>
                        {active && (
                          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-400 text-slate-900 flex items-center justify-center shadow">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Collectible Avatar Frames */}
                <div className="pt-2.5 border-t border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-amber-700">
                      🏅 限定頭像邊框（{unlockedFrameIds.length} / {AVATAR_FRAMES.length} 已解鎖）
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">可同步印上證書</span>
                  </div>

                  <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
                    {AVATAR_FRAMES.map((fr) => {
                      const unlocked = unlockedFrameSet.has(fr.id);
                      const equipped = fr.id === avatarFrameId;
                      return (
                        <button
                          key={fr.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => {
                            if (!unlocked) return;
                            soundEngine.playComboHit(3);
                            onChangeAvatarFrame(fr.id);
                          }}
                          className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl border-2 text-left transition ${
                            equipped
                              ? 'bg-amber-50 border-amber-400 ring-1 ring-amber-300'
                              : unlocked
                              ? 'bg-slate-50 border-slate-200 hover:border-blue-400 hover:bg-white cursor-pointer'
                              : 'bg-slate-100/80 border-slate-200 opacity-65 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-lg overflow-hidden bg-sky-50 shrink-0 ${fr.frameClass}`}
                            >
                              <img
                                src={currentAvatar.src}
                                alt=""
                                className={`w-full h-full object-cover object-top ${
                                  unlocked ? '' : 'grayscale'
                                }`}
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                                <span>{fr.name}</span>
                                <span className="px-1.5 py-0.2 rounded bg-blue-100 text-blue-700 text-[9px] font-extrabold">
                                  {fr.badge}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-500 truncate">
                                {unlocked ? '已解鎖・點擊裝配' : fr.unlockHint}
                              </div>
                            </div>
                          </div>

                          {equipped ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black shrink-0">
                              使用中
                            </span>
                          ) : unlocked ? (
                            <span className="text-[10px] font-extrabold text-blue-600 shrink-0">
                              裝配
                            </span>
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-base md:text-lg font-black text-slate-800">
                {profile.studentName}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-blue-50 border border-blue-200 text-xs font-extrabold text-blue-700">
                {profile.classId} 班 {String(profile.seatNo).padStart(2, '0')} 號
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-xs font-extrabold">
                {rankTitle}
              </span>
            </div>

            <div className="flex items-center gap-3.5 flex-wrap text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-600 font-extrabold">
                  主線 {completedMain.length}/20
                </span>
                <div className="w-28 sm:w-36 h-2.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    style={{ width: `${(completedMain.length / 20) * 100}%` }}
                    className="h-full bg-gradient-to-r from-blue-500 to-sky-400 transition-all"
                  />
                </div>
              </div>
              <span className="text-amber-600 font-extrabold flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                {totalStars} / 78
              </span>
              <span className="text-emerald-600 font-extrabold">平均 {mainAvg} 分</span>
              <span className="text-purple-600 font-extrabold flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                支線 +{sideBonus}
              </span>
            </div>
          </div>
        </div>

        {/* Right Toolbar — stays single-row on 1280px+ */}
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-1.5 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border whitespace-nowrap ${
              syncMode === 'CLOUD'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                syncMode === 'CLOUD'
                  ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.75)]'
                  : 'bg-amber-500'
              }`}
            />
            {syncMode === 'CLOUD' ? '雲端同步' : '單機模式'}
          </span>

          {pendingCount > 0 && (
            <button
              type="button"
              disabled={flushing}
              onClick={handleQuickFlush}
              title="點擊補傳暫存的離線成績"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-300 text-rose-700 text-[11px] font-extrabold cursor-pointer transition whitespace-nowrap"
            >
              <CloudUpload className={`w-3.5 h-3.5 ${flushing ? 'animate-bounce' : ''}`} />
              補傳 {pendingCount}
            </button>
          )}

          {syncMode !== 'CLOUD' && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playSfx('switch');
                onToggleFreePlay();
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border-2 text-[11px] font-extrabold transition cursor-pointer whitespace-nowrap ${
                config.freePlayDemo
                  ? 'bg-slate-800 border-slate-900 text-amber-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-blue-400'
              }`}
            >
              <Unlock className="w-3.5 h-3.5" />
              {config.freePlayDemo ? '跳關：開' : '跳關：關'}
            </button>
          )}

          <button
            type="button"
            aria-pressed={projectorMode}
            onClick={onToggleProjectorMode}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border-2 text-[11px] font-extrabold cursor-pointer transition whitespace-nowrap ${
              projectorMode
                ? 'bg-blue-600 border-blue-700 text-white shadow-sm'
                : 'bg-slate-50 hover:bg-blue-50 border-slate-200 text-slate-700'
            }`}
            title="切換教室投影大字模式（放大題目與積木文字）"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            {projectorMode ? '大字：開' : '大字'}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('open');
              onOpenReport();
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 border-2 border-blue-700 text-white text-[11px] font-extrabold cursor-pointer transition whitespace-nowrap shadow-xs"
            title="開啟學習戰報、匯出 Excel CSV 與結業證書 PNG"
          >
            <Award className="w-3.5 h-3.5 text-amber-300" />
            戰報證書
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('open');
              onOpenTrophyCodex('achievements');
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-900 text-[11px] font-extrabold cursor-pointer transition whitespace-nowrap"
            title="開啟榮譽成就牆與學園角色圖鑑"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            成就 ({unlockedAchievementCount}/{totalAchievementCount})
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('open');
              onOpenHandbook('ethics');
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 border-2 border-blue-200 text-blue-700 text-[11px] font-extrabold cursor-pointer whitespace-nowrap"
            title="開啟課本重點與法規程式手冊"
          >
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
            手冊
          </button>

          <button
            type="button"
            onClick={onToggleBgm}
            className={`p-2 rounded-xl border-2 cursor-pointer transition shrink-0 ${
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
            className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 border-2 border-slate-200 text-slate-600 cursor-pointer shrink-0"
            title={muted ? '開啟音效' : '靜音'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-blue-600" />}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('click');
              onOpenSettings();
            }}
            className="p-2 rounded-xl bg-slate-50 hover:bg-amber-50 border-2 border-slate-200 text-slate-600 cursor-pointer shrink-0"
            title="教師設定"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('click');
              onLogout();
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-rose-50 border-2 border-slate-200 hover:border-rose-300 text-[11px] font-extrabold text-slate-600 hover:text-rose-600 cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            回首頁
          </button>
        </div>
      </header>

      {/* 2. Illustrated Sunny Academy Spotlight Banner */}
      {completedMain.length >= 20 && completedSide.length >= 6 ? (
        <section className="vn-stage-frame p-5 flex flex-col md:flex-row items-center justify-between gap-5 border-amber-400">
          <img
            src="./assets/bg/bg_academy_title.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-amber-50/94 via-white/90 to-emerald-50/88" />

          <div className="relative z-10 flex items-center gap-4">
            <div className="hidden sm:block -my-4">
              <CharacterPortrait
                characterId="commander_lin"
                expression="happy"
                size="md"
                variant="standee"
              />
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-black shadow-xs">
                <Trophy className="w-3.5 h-3.5" />
                全 26 關制霸達成！
              </div>
              <h2 className="text-xl md:text-2xl font-black text-slate-800">
                恭喜完成《資安特勤局》全部主線 20 關＋支線 6 關！
              </h2>
              <p className="text-xs md:text-sm text-slate-700 font-bold max-w-2xl">
                主線平均 {mainAvg} 分・累計 ★ {totalStars} / 78 星，隨時可開啟戰報下載結業證書或重練刷新滿分！
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('confirm');
              onOpenReport();
            }}
            className="relative z-10 game-btn-secondary px-7 py-3.5 font-black text-sm md:text-base tracking-wider flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Award className="w-4 h-4" />
            開啟戰報與證書
          </button>
        </section>
      ) : nextRecommendedMission && (
        <section className="vn-stage-frame p-5 flex flex-col md:flex-row items-center justify-between gap-5">
          <img
            src="./assets/bg/bg_academy_title.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/92 via-sky-50/84 to-amber-50/76" />

          <div className="relative z-10 flex items-center gap-4">
            <div className="hidden sm:block -my-4">
              <CharacterPortrait
                characterId="commander_lin"
                expression="confident"
                size="md"
                variant="standee"
              />
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-400 text-slate-900 text-xs font-black shadow-xs">
                <Flame className="w-3.5 h-3.5" />
                下一關推薦挑戰
              </div>
              <h2 className="text-xl md:text-2xl font-black text-slate-800">
                {nextRecommendedMission.id}《{nextRecommendedMission.title}》
              </h2>
              <p className="text-xs md:text-sm text-slate-700 font-bold max-w-2xl">
                {nextRecommendedMission.subtitle}（{nextRecommendedMission.bookPages}）
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playObjectionSting();
              onSelectMission(nextRecommendedMission);
            }}
            className="relative z-10 game-btn-primary px-7 py-3.5 font-black text-sm md:text-base tracking-wider flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-amber-300 text-amber-300" />
            立即出發 ➔
          </button>
        </section>
      )}

      {/* 3. Crisp Academy Pill Tabs */}
      <nav className="flex flex-wrap gap-2">
        {CHAPTER_TABS.map((tab) => {
          const active = chapterFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundEngine.playSfx('switch');
                setChapterFilter(tab.id);
              }}
              className={`px-4 py-2 rounded-2xl text-xs md:text-sm font-black border-2 transition cursor-pointer flex items-center gap-2 ${
                active
                  ? 'bg-blue-600 text-white border-blue-700 shadow-md shadow-blue-500/20'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-blue-400'
              }`}
            >
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  active ? 'bg-amber-300 text-slate-900' : 'bg-blue-50 text-blue-600'
                }`}
              >
                {tab.code}
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}

        {/* Dedicated Exam-Prep Weak / Mistake Review Tab */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playSfx('switch');
            setChapterFilter('WEAK');
          }}
          className={`px-4 py-2 rounded-2xl text-xs md:text-sm font-black border-2 transition cursor-pointer flex items-center gap-2 ${
            chapterFilter === 'WEAK'
              ? 'bg-rose-600 text-white border-rose-700 shadow-md shadow-rose-500/20'
              : weakMissions.length > 0
              ? 'bg-rose-50 text-rose-700 border-rose-300 hover:border-rose-500'
              : 'bg-white text-slate-600 border-slate-200 hover:border-rose-400'
          }`}
        >
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
              chapterFilter === 'WEAK'
                ? 'bg-amber-300 text-slate-900'
                : weakMissions.length > 0
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            🎯 {weakMissions.length}
          </span>
          <span>待加強／錯題本</span>
        </button>
      </nav>

      {/* 4. Stage Cards */}
      <div className="space-y-8 pb-8">
        {chapterFilter === 'WEAK' && (
          <section className="space-y-4">
            <div className="cyber-panel p-5 border-rose-200 bg-gradient-to-r from-rose-50/75 via-white to-amber-50/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-rose-600 text-white text-xs font-black">
                  🎯 段考急救包 // 個人弱點特訓區
                </div>
                <h2 className="text-lg md:text-xl font-black text-slate-800">
                  {weakMissions.length > 0
                    ? `共收錄 ${weakMissions.length} 個未滿三星或曾答錯的關卡，重練拿滿分即可自動清零！`
                    : '目前沒有待補強的錯題關卡，表現超讚！'}
                </h2>
                {allWrongTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {allWrongTags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-white border border-rose-300 text-rose-700 text-[11px] font-extrabold"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {weakMissions.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playObjectionSting();
                    onSelectMission(weakMissions[0]);
                  }}
                  className="game-btn-primary px-6 py-3 font-black text-sm shrink-0 cursor-pointer"
                >
                  🚀 立即特訓 {weakMissions[0].id} ➔
                </button>
              )}
            </div>

            {weakMissions.length === 0 ? (
              <div className="cyber-panel p-8 text-center space-y-2">
                <div className="text-3xl">🎉</div>
                <div className="text-base font-black text-slate-800">
                  所有已挑戰關卡皆已完美過關、零紅字錯題！
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  之後在任何關卡只要答錯或未滿三星，系統都會自動幫你整理到這裡，方便段考前快速衝刺複習。
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {weakMissions.map((m) => {
                  const rec = records[m.id];
                  return (
                    <div
                      key={m.id}
                      onPointerMove={handleFoilPointerMove}
                      onPointerLeave={handleFoilPointerLeave}
                      onClick={() => {
                        soundEngine.playSfx('confirm');
                        onSelectMission(m);
                      }}
                      className="cyber-panel holo-card-sheen foil-tilt-card p-4 flex flex-col justify-between border-rose-200 hover:border-rose-400 cursor-pointer space-y-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-lg bg-rose-600 text-white font-mono text-xs font-black">
                            {m.id}
                          </span>
                          <span className="text-xs font-black text-amber-600">
                            {'★'.repeat(rec.stars)}
                            {'☆'.repeat(3 - rec.stars)} ｜ {rec.score} 分
                          </span>
                        </div>
                        <h3 className="text-base font-black text-slate-800">{m.title}</h3>
                        <p className="text-xs text-slate-500">{m.bookPages}</p>

                        {rec.wrongTags && rec.wrongTags.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {rec.wrongTags.map((t) => (
                              <span
                                key={t}
                                className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold"
                              >
                                #{t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex justify-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            soundEngine.playSfx('confirm');
                            onSelectMission(m);
                          }}
                          className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          重練衝滿分
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {visibleChapters.map((chId) => {
          const chMains = mainMissions.filter((m) => m.chapter === chId);
          const chSides = sideMissions.filter((m) => m.chapter === chId);
          const meta = chapterMeta[chId];

          return (
            <section key={chId} className="space-y-4">
              <div className="relative overflow-hidden p-4 rounded-2xl text-white flex flex-col md:flex-row md:items-center justify-between gap-2 shadow-md border-2 border-white/60">
                <img
                  src={meta.bgImg}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${meta.accent}`} />
                <div className="relative z-10">
                  <div className="text-[11px] font-mono font-black tracking-widest text-amber-200 drop-shadow">
                    {meta.actCode}
                  </div>
                  <h2 className="text-base md:text-lg font-black drop-shadow">{meta.title}</h2>
                </div>
                <span className="relative z-10 px-3 py-1 rounded-full bg-white/25 backdrop-blur-sm text-white text-xs font-extrabold border border-white/40 self-start md:self-auto">
                  {meta.badge}
                </span>
              </div>

              {/* Main Stage Nodes */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {chMains.map((m) => {
                  const rec = records[m.id];
                  const status = isMissionUnlocked(m);
                  const isCurrentTarget = nextRecommendedMission?.id === m.id && !rec;

                  return (
                    <div
                      key={m.id}
                      onPointerMove={status.unlocked ? handleFoilPointerMove : undefined}
                      onPointerLeave={status.unlocked ? handleFoilPointerLeave : undefined}
                      onClick={() => {
                        if (!status.unlocked) return;
                        soundEngine.playSfx('confirm');
                        onSelectMission(m);
                      }}
                      className={`cyber-panel holo-card-sheen ${
                        status.unlocked ? 'foil-tilt-card' : ''
                      } p-4 flex flex-col justify-between relative overflow-hidden transition ${
                        status.unlocked
                          ? 'hover:-translate-y-1 hover:border-blue-400 hover:shadow-lg cursor-pointer'
                          : 'opacity-60 grayscale-[25%]'
                      } ${isCurrentTarget ? 'ring-2 ring-amber-400' : ''}`}
                    >
                      {/* Subtle Chapter-Themed Line-Art Watermark */}
                      <svg
                        viewBox="0 0 80 80"
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-2 -bottom-2 w-20 h-20 opacity-[0.06] text-blue-900"
                      >
                        {chId === 'L01' ? (
                          <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
                            <line x1="40" y1="12" x2="40" y2="66" />
                            <line x1="16" y1="24" x2="64" y2="24" />
                            <path d="M10 44 Q18 54 26 44 Z M54 44 Q62 54 70 44 Z" />
                            <line x1="26" y1="66" x2="54" y2="66" />
                          </g>
                        ) : chId === 'L02' ? (
                          <path
                            d="M12 22 H26 L31 28 H43 L48 22 H68 V58 H48 L43 64 H31 L26 58 H12 Z"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="4"
                            strokeLinejoin="round"
                          />
                        ) : chId === 'L03' ? (
                          <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
                            <rect x="20" y="14" width="32" height="16" rx="4" transform="rotate(-35 36 22)" />
                            <line x1="38" y1="30" x2="64" y2="56" />
                            <line x1="14" y1="66" x2="48" y2="66" />
                          </g>
                        ) : (
                          <path
                            d="M40 8 L66 20 V42 C66 56 54 67 40 72 C26 67 14 56 14 42 V20 Z"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                        )}
                      </svg>
                      {rec && (
                        <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-700 text-[11px] font-black">
                          ✓ 過關
                        </div>
                      )}
                      {isCurrentTarget && (
                        <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-[11px] font-black animate-pulse">
                          當前目標
                        </div>
                      )}

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="agency-case-tag px-2.5 py-0.5 rounded-l-lg bg-gradient-to-r from-blue-700 to-blue-600 text-white font-mono text-xs font-black shadow-xs">
                            CASE // {m.id}
                          </span>
                          <span className="text-[11px] text-slate-500 font-bold flex items-center gap-1">
                            {m.panelMode === 'SCRATCH_LAB' ? (
                              <Cpu className="w-3.5 h-3.5 text-blue-500" />
                            ) : (
                              <Gavel className="w-3.5 h-3.5 text-amber-500" />
                            )}
                            {m.bookPages}
                          </span>
                        </div>

                        <h3 className="text-base font-black text-slate-800 mt-2.5">{m.title}</h3>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                          {m.subtitle}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        {rec ? (
                          <div className="flex items-center gap-2">
                            <div className="flex text-amber-400">
                              {Array.from({ length: 3 }, (_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < rec.stars ? 'fill-amber-400' : 'text-slate-200'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-xs font-black text-emerald-600">
                              {rec.score} 分
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-medium">約 10 分鐘</span>
                        )}

                        {status.unlocked ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              soundEngine.playSfx('confirm');
                              onSelectMission(m);
                            }}
                            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl font-black text-xs cursor-pointer transition ${
                              rec
                                ? 'bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200'
                                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm'
                            }`}
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            {checkpoints[m.id] ? '接續進度' : rec ? '再次挑戰' : '開始闖關'}
                          </button>
                        ) : (
                          <span className="flex items-center gap-1 text-[11px] text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                            <Lock className="w-3.5 h-3.5" />
                            {status.reason}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Sunshine Amber Side Quests */}
              {chSides.length > 0 && (
                <div className="pl-3 md:pl-6 border-l-4 border-amber-400 space-y-2.5 pt-1">
                  <div className="text-xs font-black text-amber-700 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    ⭐ 進階榮譽支線（選修加分・未完成不影響主線推進）
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {chSides.map((s) => {
                      const rec = records[s.id];
                      const status = isMissionUnlocked(s);
                      return (
                        <div
                          key={s.id}
                          onClick={() => {
                            if (!status.unlocked) return;
                            soundEngine.playSfx('confirm');
                            onSelectMission(s);
                          }}
                          className={`cyber-panel-gold p-4 flex flex-col justify-between ${
                            status.unlocked ? 'hover:-translate-y-0.5 transition cursor-pointer' : 'opacity-60'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-900 font-mono text-xs font-black">
                                ⭐ {s.id} 支線
                              </span>
                              <span className="text-[11px] text-amber-800/80 font-bold">
                                {s.bookPages}
                              </span>
                            </div>
                            <h3 className="text-base font-black text-slate-800 mt-2">{s.title}</h3>
                            <p className="text-xs text-slate-600 mt-1">{s.subtitle}</p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-amber-200/70 flex items-center justify-between">
                            {rec ? (
                              <span className="text-xs font-black text-amber-700">
                                ★ {rec.stars} 星 ｜ 最高 {rec.score} 分
                              </span>
                            ) : (
                              <span className="text-[11px] text-amber-800/70 font-medium">
                                完成 {s.unlockAfterMainId} 後解鎖
                              </span>
                            )}

                            {status.unlocked ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  soundEngine.playSfx('confirm');
                                  onSelectMission(s);
                                }}
                                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-black text-xs shadow-sm cursor-pointer"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                                {checkpoints[s.id] ? '接續進度' : rec ? '再次挑戰' : '挑戰支線'}
                              </button>
                            ) : (
                              <span className="flex items-center gap-1 text-[11px] text-amber-800/60 bg-amber-100/70 px-2.5 py-1 rounded-lg">
                                <Lock className="w-3.5 h-3.5" />
                                {status.reason}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
