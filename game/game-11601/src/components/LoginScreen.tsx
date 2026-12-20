import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Play,
  Zap,
  Settings,
  Volume2,
  VolumeX,
  Music,
  KeyRound,
  X,
  UserCheck,
  Check,
} from 'lucide-react';
import { PlayerAvatarId, StudentProfile } from '../types/game';
import {
  PLAYER_AVATAR_OPTIONS,
  getCharacterPortraitSrc,
  getPlayerAvatarOption,
} from '../data/avatars';
import { getConfiguredGasUrl } from '../services/gasApi';
import { soundEngine } from '../utils/sound';

interface LoginScreenProps {
  initialProfile: StudentProfile | null;
  onLogin: (profile: StudentProfile) => Promise<void>;
  loading: boolean;
  errorMsg: string;
  onOpenSettings: () => void;
  onOpenHandbook: (tab?: string) => void;
  muted: boolean;
  onToggleMute: () => void;
  bgmEnabled: boolean;
  onToggleBgm: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  initialProfile,
  onLogin,
  loading,
  errorMsg,
  onOpenSettings,
  muted,
  onToggleMute,
  bgmEnabled,
  onToggleBgm,
}) => {
  const [idTerminalOpen, setIdTerminalOpen] = useState(Boolean(errorMsg));
  const [classId, setClassId] = useState(initialProfile?.classId || '801');
  const [seatNo, setSeatNo] = useState(String(initialProfile?.seatNo || 12));
  const [studentName, setStudentName] = useState(initialProfile?.studentName || '');
  const [passcode, setPasscode] = useState(initialProfile?.passcode || '');
  const [avatarId, setAvatarId] = useState<PlayerAvatarId>(
    initialProfile?.avatarId || 'agent_01'
  );
  const [localErr, setLocalErr] = useState('');

  const hasCloudUrl = !!getConfiguredGasUrl();
  const commanderSrc = getCharacterPortraitSrc('commander_lin');
  const currentAvatar = getPlayerAvatarOption(avatarId);

  useEffect(() => {
    if (!idTerminalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIdTerminalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [idTerminalOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalErr('');
    const trimmedClass = classId.trim();
    const trimmedName = studentName.trim();
    const parsedSeat = parseInt(seatNo, 10);

    if (!trimmedClass) {
      soundEngine.playSfx('error');
      setLocalErr('請輸入班級（如 801）');
      return;
    }
    if (isNaN(parsedSeat) || parsedSeat < 1 || parsedSeat > 45) {
      soundEngine.playSfx('error');
      setLocalErr('座號請填 1 ～ 45');
      return;
    }
    if (!trimmedName) {
      soundEngine.playSfx('error');
      setLocalErr('請輸入姓名');
      return;
    }

    soundEngine.playObjectionSting();
    await onLogin({
      classId: trimmedClass,
      seatNo: parsedSeat,
      studentName: trimmedName,
      passcode: passcode.trim(),
      avatarId,
    });
  };

  const handleQuickDemo = async () => {
    soundEngine.playObjectionSting();
    await onLogin({
      classId: '801',
      seatNo: 12,
      studentName: '王小明（體驗）',
      passcode: '',
      avatarId,
    });
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between select-none">
      {/* Illustrated Bright Japanese Academy Courtyard Backdrop */}
      <img
        src="./assets/bg/bg_academy_title.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
      />
      {/* Bright Japanese Academy Sky & Sunshine Ribbon Scrim */}
      <div className="academy-sky-deco" />

      {/* Blue-Archive-style Floating Academy Sky Light Particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        {[
          { left: '12%', top: '24%', size: 'w-3 h-3', color: 'bg-blue-400/45', delay: '0s' },
          { left: '84%', top: '20%', size: 'w-4 h-4', color: 'bg-amber-400/55', delay: '1.1s' },
          { left: '22%', top: '72%', size: 'w-3.5 h-3.5', color: 'bg-sky-400/50', delay: '2.2s' },
          { left: '76%', top: '68%', size: 'w-3 h-3', color: 'bg-blue-500/40', delay: '0.6s' },
          { left: '62%', top: '16%', size: 'w-2.5 h-2.5', color: 'bg-amber-300/70', delay: '1.8s' },
          { left: '34%', top: '18%', size: 'w-2.5 h-2.5', color: 'bg-sky-300/70', delay: '2.8s' },
        ].map((p, idx) => (
          <span
            key={idx}
            style={{ left: p.left, top: p.top, animationDelay: p.delay }}
            className={`academy-spark absolute ${p.size} ${p.color} rounded-full blur-[0.5px]`}
          />
        ))}
      </div>

      {/* Minimal Top Corner Bar */}
      <header className="relative z-20 w-full px-6 py-5 flex items-center justify-between">
        <span className="px-3.5 py-1 rounded-full bg-white/90 border-2 border-blue-200 text-xs font-extrabold text-blue-700 shadow-sm">
          {hasCloudUrl ? '🟢 雲端連線' : '☀️ 單機展示'}
        </span>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleBgm}
            className={`p-2.5 rounded-full border-2 shadow-sm transition cursor-pointer ${
              bgmEnabled && !muted
                ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-700'
                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-400'
            }`}
            title={bgmEnabled ? '背景配樂：開啟' : '背景配樂：關閉'}
          >
            <Music className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="p-2.5 rounded-full bg-white hover:bg-blue-50 border-2 border-blue-200 text-blue-600 shadow-sm transition cursor-pointer"
            title={muted ? '開啟音效' : '靜音'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('click');
              onOpenSettings();
            }}
            className="p-2.5 rounded-full bg-white hover:bg-amber-50 border-2 border-blue-200 text-slate-700 shadow-sm transition cursor-pointer"
            title="教師設定"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Clean, Bright Center Game Title Stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 text-center -mt-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col items-center space-y-6 max-w-xl w-full"
        >
          {/* Bright Academy Detective Emblem */}
          <div className="relative animate-breathe">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-blue-500 ring-4 ring-white bg-gradient-to-b from-sky-100 via-white to-amber-100 shadow-[0_12px_30px_rgba(37,99,235,0.22)] overflow-hidden">
              <img
                src={commanderSrc}
                alt="資安特勤局 林嵐局長"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-3.5 py-0.5 rounded-full bg-amber-400 border-2 border-white text-slate-900 text-xs font-black tracking-wider whitespace-nowrap flex items-center gap-1 shadow-md">
              <Sparkles className="w-3.5 h-3.5 text-amber-900" />
              11601 資訊科技
            </div>
          </div>

          {/* Crisp Royal Blue + Sunshine Amber Logo Lockup */}
          <div className="space-y-3 pt-1">
            <h1 className="text-5xl sm:text-6xl font-black tracking-widest game-title-pop">
              資安特勤局
            </h1>
            <div className="inline-block px-6 py-1.5 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 border-2 border-amber-500 text-slate-900 font-black text-xl sm:text-2xl tracking-[0.18em] shadow-md">
              數位秩序防衛戰
            </div>
          </div>

          {/* Focused 2-Button Game Start Menu */}
          <div className="w-full max-w-xs space-y-3.5 pt-3">
            {initialProfile ? (
              <>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => onLogin(initialProfile)}
                  className="game-btn-primary w-full py-4 px-6 flex items-center justify-center gap-2.5 font-black text-lg tracking-widest cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-amber-300 text-amber-300" />
                  繼續遊戲
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSfx('click');
                    setIdTerminalOpen(true);
                  }}
                  className="game-btn-secondary w-full py-2.5 px-5 font-black text-sm tracking-wider cursor-pointer flex items-center justify-center gap-2"
                >
                  <img
                    src={getPlayerAvatarOption(initialProfile.avatarId).src}
                    alt="探員頭像"
                    className="w-5 h-5 rounded-full object-cover object-top border border-amber-700/40"
                  />
                  切換帳號／頭像（{initialProfile.classId}-{initialProfile.seatNo} {initialProfile.studentName}）
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSfx('confirm');
                    setIdTerminalOpen(true);
                  }}
                  className="game-btn-primary w-full py-4 px-6 flex items-center justify-center gap-3 font-black text-lg tracking-widest cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-amber-300 text-amber-300" />
                  開始遊戲
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleQuickDemo}
                  className="game-btn-secondary w-full py-3 px-5 flex items-center justify-center gap-2 font-black text-sm tracking-wider cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-amber-800" />
                  快速體驗（免登入）
                </button>
              </>
            )}
          </div>
        </motion.div>
      </main>

      {/* Clean Subtle Footer */}
      <footer className="relative z-20 py-3 flex justify-center">
        <span className="px-4 py-1 rounded-full bg-white/80 backdrop-blur-md border border-blue-200/80 text-xs font-extrabold text-slate-600 tracking-wider shadow-xs">
          八年級上學期《資訊科技》隨堂闖關系統
        </span>
      </footer>

      {/* Bright Student Detective Card Modal with Anime Avatar Selector */}
      <AnimatePresence>
        {idTerminalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="學園偵探學生證登錄"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIdTerminalOpen(false)}
            className="fixed inset-0 z-40 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.93, y: 12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="cyber-panel w-full max-w-lg p-6 relative max-h-[92vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSfx('click');
                  setIdTerminalOpen(false);
                }}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-600 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3.5 mb-4">
                <div className="relative w-16 h-16 rounded-2xl border-[3px] border-blue-500 ring-2 ring-amber-300 bg-sky-50 overflow-hidden shrink-0 shadow-md">
                  <img
                    src={currentAvatar.src}
                    alt={currentAvatar.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-800 flex items-center gap-1.5">
                    <UserCheck className="w-5 h-5 text-blue-600" />
                    學園偵探學生證登錄
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    已選形象：
                    <span className="font-extrabold text-blue-700 ml-1">
                      {currentAvatar.name}（{currentAvatar.roleTag}）
                    </span>
                  </p>
                </div>
              </div>

              {/* Selectable Anime Detective Avatar Strip */}
              <div className="mb-4 p-3 rounded-2xl bg-blue-50/75 border border-blue-200/90 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-blue-800">
                    ✨ 點選切換探員頭像：
                  </span>
                  <span className="text-[11px] font-bold text-slate-500">
                    共 {PLAYER_AVATAR_OPTIONS.length} 款日系角色
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {PLAYER_AVATAR_OPTIONS.map((opt) => {
                    const selected = opt.id === avatarId;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playSfx('select');
                          setAvatarId(opt.id);
                        }}
                        className={`group relative flex flex-col items-center p-1.5 rounded-xl border-2 transition cursor-pointer ${
                          selected
                            ? 'bg-white border-blue-600 ring-2 ring-amber-300 shadow-sm scale-105'
                            : 'bg-white/75 border-slate-200 hover:border-blue-400 hover:bg-white'
                        }`}
                        title={`${opt.name}（${opt.roleTag}）`}
                      >
                        <div className="w-11 h-11 rounded-lg overflow-hidden bg-sky-50">
                          <img
                            src={opt.src}
                            alt={opt.name}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <span
                          className={`mt-1 text-[10px] leading-tight font-extrabold whitespace-nowrap text-center ${
                            selected ? 'text-blue-700' : 'text-slate-700'
                          }`}
                        >
                          {opt.name}
                        </span>
                        {selected && (
                          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 border border-white text-slate-900 flex items-center justify-center shadow">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-700 mb-1">班級</label>
                    <input
                      type="text"
                      value={classId}
                      onChange={(e) => setClassId(e.target.value)}
                      placeholder="801"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-blue-500 focus:bg-white outline-none text-sm font-black text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-slate-700 mb-1">座號</label>
                    <input
                      type="number"
                      min={1}
                      max={45}
                      value={seatNo}
                      onChange={(e) => setSeatNo(e.target.value)}
                      placeholder="12"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-blue-500 focus:bg-white outline-none text-sm font-black text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">姓名</label>
                  <input
                    type="text"
                    autoFocus
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="請輸入真實姓名"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-blue-500 focus:bg-white outline-none text-sm font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                    通行碼（選填）
                  </label>
                  <input
                    type="text"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="未設定請留空"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-blue-500 focus:bg-white outline-none text-xs text-slate-800"
                  />
                </div>

                {(localErr || errorMsg) && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border-2 border-rose-300 text-xs text-rose-700 font-bold">
                    ⚠️ {localErr || errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="game-btn-primary w-full py-3.5 px-4 font-black text-base tracking-wider cursor-pointer mt-1"
                >
                  {loading ? '連線中...' : '出發闖關 ➔'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
