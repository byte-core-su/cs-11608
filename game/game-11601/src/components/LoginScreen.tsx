import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createAvatar } from '@dicebear/core';
import { adventurer } from '@dicebear/collection';
import {
  Sparkles,
  Play,
  Zap,
  Settings,
  Volume2,
  VolumeX,
  KeyRound,
  X,
  UserCheck,
} from 'lucide-react';
import { StudentProfile } from '../types/game';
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
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  initialProfile,
  onLogin,
  loading,
  errorMsg,
  onOpenSettings,
  muted,
  onToggleMute,
}) => {
  const [idTerminalOpen, setIdTerminalOpen] = useState(Boolean(errorMsg));
  const [classId, setClassId] = useState(initialProfile?.classId || '801');
  const [seatNo, setSeatNo] = useState(String(initialProfile?.seatNo || 12));
  const [studentName, setStudentName] = useState(initialProfile?.studentName || '');
  const [passcode, setPasscode] = useState(initialProfile?.passcode || '');
  const [localErr, setLocalErr] = useState('');

  const hasCloudUrl = !!getConfiguredGasUrl();

  const commanderUri = useMemo(
    () =>
      createAvatar(adventurer, {
        seed: 'CommanderLin11501',
        size: 160,
        hair: ['long14'],
        hairColor: ['1e293b'],
        skinColor: ['f2d3b1'],
        glasses: ['variant02'],
        glassesProbability: 100,
        eyes: ['variant01'],
        eyebrows: ['variant01'],
        mouth: ['variant01'],
      }).toDataUri(),
    []
  );

  const agentAvatarUri = useMemo(() => {
    const seed = `Agent_${classId}_${seatNo}_${studentName || 'Recruit'}`;
    return createAvatar(adventurer, {
      seed,
      size: 128,
      skinColor: ['f2d3b1', 'ecad80'],
    }).toDataUri();
  }, [classId, seatNo, studentName]);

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
    });
  };

  const handleQuickDemo = async () => {
    soundEngine.playObjectionSting();
    await onLogin({
      classId: '801',
      seatNo: 12,
      studentName: '王小明（體驗）',
      passcode: '',
    });
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between select-none">
      {/* Bright Japanese Academy Sky & Sunshine Ribbon Backdrop */}
      <div className="academy-sky-deco" />

      {/* Minimal Top Corner Bar */}
      <header className="relative z-20 w-full px-6 py-5 flex items-center justify-between">
        <span className="px-3.5 py-1 rounded-full bg-white/90 border-2 border-blue-200 text-xs font-extrabold text-blue-700 shadow-sm">
          {hasCloudUrl ? '🟢 雲端連線' : '☀️ 單機展示'}
        </span>

        <div className="flex items-center gap-2.5">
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
          <div className="relative">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-blue-500 ring-4 ring-white bg-gradient-to-b from-sky-100 via-white to-amber-100 shadow-[0_12px_30px_rgba(37,99,235,0.2)] overflow-hidden">
              <img
                src={commanderUri}
                alt="資安特勤局"
                className="w-full h-full object-cover"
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
                  className="game-btn-secondary w-full py-2.5 px-5 font-black text-sm tracking-wider cursor-pointer"
                >
                  切換帳號（{initialProfile.classId}-{initialProfile.seatNo} {initialProfile.studentName}）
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
      <footer className="relative z-20 py-3 text-center text-xs font-bold text-slate-400 tracking-wider">
        八年級上學期《資訊科技》隨堂闖關系統
      </footer>

      {/* Bright Student Detective Card Modal */}
      <AnimatePresence>
        {idTerminalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.93, y: 12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="cyber-panel w-full max-w-md p-6 relative"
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

              <div className="flex items-center gap-3.5 mb-5">
                <div className="w-14 h-14 rounded-2xl border-2 border-blue-500 bg-sky-50 overflow-hidden shrink-0 shadow-sm">
                  <img src={agentAvatarUri} alt="頭像" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-800 flex items-center gap-1.5">
                    <UserCheck className="w-5 h-5 text-blue-600" />
                    學園偵探學生證登錄
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">輸入班級與座號記錄闖關進度</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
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
