import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createAvatar } from '@dicebear/core';
import { adventurer } from '@dicebear/collection';
import {
  Scale,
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
        hairColor: ['2c1e16'],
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
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between select-none bg-gradient-to-b from-[#1e2538] via-[#241d22] to-[#171210]">
      {/* Subtle Courtroom Floor & Warm Spotlight */}
      <div className="courtroom-marble-floor" />
      <div className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[760px] h-[440px] rounded-full bg-amber-500/15 blur-3xl" />

      {/* Minimal Top-Right Corner Controls ONLY */}
      <header className="relative z-20 w-full px-6 py-5 flex items-center justify-between">
        <span className="px-3 py-1 rounded-full bg-black/30 border border-amber-400/30 text-[11px] font-bold text-amber-200/80">
          {hasCloudUrl ? '🟢 雲端連線' : '📜 單機／展示'}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            className="p-2.5 rounded-full bg-black/35 hover:bg-black/55 border border-amber-400/40 text-amber-200 transition cursor-pointer"
            title={muted ? '開啟音效' : '靜音'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('click');
              onOpenSettings();
            }}
            className="p-2.5 rounded-full bg-black/35 hover:bg-black/55 border border-amber-400/40 text-amber-200 transition cursor-pointer"
            title="教師設定"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Pure, Iconic Center Game Title Stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 text-center -mt-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col items-center space-y-6 max-w-xl w-full"
        >
          {/* Central Crest Medallion */}
          <div className="relative">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-[#d99b38] bg-gradient-to-b from-[#faeed7] to-[#d9b578] shadow-[0_10px_35px_rgba(0,0,0,0.55)] overflow-hidden">
              <img
                src={commanderUri}
                alt="資安特勤局"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#3a2618] border-2 border-[#d99b38] text-amber-200 text-[11px] font-black tracking-widest whitespace-nowrap flex items-center gap-1 shadow">
              <Scale className="w-3 h-3 text-amber-400" />
              11601 資訊科技
            </div>
          </div>

          {/* Bold Game Logo Lockup */}
          <div className="space-y-2.5 pt-1">
            <h1 className="text-5xl sm:text-6xl font-black tracking-widest text-[#fff8eb] game-title-glow">
              資安特勤局
            </h1>
            <div className="inline-block px-6 py-1.5 rounded-xl bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#b45309] border-2 border-amber-300 text-amber-50 font-black text-xl sm:text-2xl tracking-[0.2em] shadow-xl">
              數位秩序防衛戰
            </div>
          </div>

          {/* Clean 2-Button Console Start Menu */}
          <div className="w-full max-w-xs space-y-3 pt-3">
            {initialProfile ? (
              <>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => onLogin(initialProfile)}
                  className="game-btn-primary w-full py-4 px-6 flex items-center justify-center gap-2.5 text-white font-black text-lg tracking-widest cursor-pointer"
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
                  className="game-btn-secondary w-full py-2.5 px-5 text-amber-100 font-bold text-sm tracking-wider cursor-pointer"
                >
                  切換帳號（目前：{initialProfile.classId}-{initialProfile.seatNo} {initialProfile.studentName}）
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
                  className="game-btn-primary w-full py-4 px-6 flex items-center justify-center gap-3 text-white font-black text-lg tracking-widest cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-amber-300 text-amber-300" />
                  開始遊戲
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleQuickDemo}
                  className="game-btn-secondary w-full py-3 px-5 flex items-center justify-center gap-2 text-amber-100 hover:text-white font-bold text-sm tracking-wider cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-amber-400" />
                  快速體驗（免登入）
                </button>
              </>
            )}
          </div>
        </motion.div>
      </main>

      {/* Subtle Single-Line Credit */}
      <footer className="relative z-20 py-3 text-center text-[11px] text-amber-100/45 tracking-wider">
        PRESS START ‧ 八年級上學期隨堂闖關系統
      </footer>

      {/* Clean, Compact Login Modal */}
      <AnimatePresence>
        {idTerminalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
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
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-[#3a2a21] hover:bg-rose-900 text-amber-100 border border-[#b8863b]/50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 mb-5">
                <div className="w-14 h-14 rounded-2xl border-2 border-[#d99b38] bg-[#f5e6c8] overflow-hidden shrink-0">
                  <img src={agentAvatarUri} alt="頭像" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-amber-50 flex items-center gap-1.5">
                    <UserCheck className="w-5 h-5 text-amber-400" />
                    登錄搜查官身分
                  </h2>
                  <p className="text-xs text-amber-200/70">輸入班級座號以記錄闖關成績</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-amber-200 mb-1">班級</label>
                    <input
                      type="text"
                      value={classId}
                      onChange={(e) => setClassId(e.target.value)}
                      placeholder="801"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#18120f] border-2 border-[#b8863b]/60 focus:border-amber-400 outline-none text-sm font-black text-amber-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-amber-200 mb-1">座號</label>
                    <input
                      type="number"
                      min={1}
                      max={45}
                      value={seatNo}
                      onChange={(e) => setSeatNo(e.target.value)}
                      placeholder="12"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#18120f] border-2 border-[#b8863b]/60 focus:border-amber-400 outline-none text-sm font-black text-amber-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-amber-200 mb-1">姓名</label>
                  <input
                    type="text"
                    autoFocus
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="請輸入姓名"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#18120f] border-2 border-[#b8863b]/60 focus:border-amber-400 outline-none text-sm font-bold text-amber-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-amber-200/70 mb-1 flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                    通行碼（選填）
                  </label>
                  <input
                    type="text"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="未設定請留空"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#18120f] border border-[#8c6732]/50 focus:border-amber-400 outline-none text-xs text-amber-50"
                  />
                </div>

                {(localErr || errorMsg) && (
                  <div className="p-2.5 rounded-xl bg-rose-950 border border-rose-400 text-xs text-rose-100 font-bold">
                    ⚠️ {localErr || errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="game-btn-primary w-full py-3.5 px-4 text-white font-black text-base tracking-wider cursor-pointer mt-1"
                >
                  {loading ? '連線中...' : '進入遊戲 ➔'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
