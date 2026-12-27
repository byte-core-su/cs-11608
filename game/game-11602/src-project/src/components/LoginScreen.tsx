import React, { useState } from 'react';
import {
  applyUrlBootstrapParams,
  getStoredGasUrl,
  loadLastStudentProfile,
} from '../services/gasApi';
import { DetectivePortrait } from './DetectivePortrait';
import { CampusKeyArtBanner } from './CampusKeyArtBanner';
import { soundFX } from '../utils/soundManager';
import { Play, Settings, Sparkles, Wifi, WifiOff } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (info: {
    classId: string;
    seatNo: number;
    studentName: string;
    passcode: string;
    forceDemo?: boolean;
  }) => Promise<void>;
  onOpenSettings?: () => void;
  loading: boolean;
  errorMsg: string | null;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLogin,
  onOpenSettings,
  loading,
  errorMsg,
}) => {
  const [bootstrap] = useState(() => applyUrlBootstrapParams());
  const [savedProfile] = useState(() => loadLastStudentProfile());
  const [classId, setClassId] = useState(
    () => bootstrap.prefillClassId || savedProfile?.classId || '801'
  );
  const [seatNo, setSeatNo] = useState(() => (savedProfile ? String(savedProfile.seatNo) : '12'));
  const [studentName, setStudentName] = useState(() => savedProfile?.studentName || '');
  const [passcode, setPasscode] = useState('');

  const gasUrl = getStoredGasUrl();
  const isCloudConfigured = Boolean(gasUrl);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    soundFX.play('click');
    const seat = Math.min(45, Math.max(1, parseInt(seatNo, 10) || 1));
    await onLogin({
      classId: classId.trim() || '801',
      seatNo: seat,
      studentName: studentName.trim() || '見習偵探',
      passcode: passcode.trim(),
    });
  };

  const handleQuickDemo = async () => {
    soundFX.play('confirm');
    await onLogin({
      classId: '801',
      seatNo: 1,
      studentName: '展示偵探員',
      passcode: '',
      forceDemo: true,
    });
  };

  return (
    <div
      className="h-full w-full overflow-y-auto relative"
      style={{
        backgroundColor: '#e5cfa9',
        backgroundImage:
          'radial-gradient(circle at 20% 20%, rgba(255, 248, 231, 0.75) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(217, 160, 102, 0.35) 0%, transparent 50%)',
      }}
    >
      <div className="min-h-full w-full flex items-center justify-center p-3 sm:p-5">
      <div className="relative z-10 w-full max-w-4xl grid md:grid-cols-12 rounded-2xl overflow-hidden rpg-panel my-auto">
        {/* Left Wooden Signboard Hero Column — Pixel RPG Title Cover */}
        <div className="md:col-span-6 p-5 md:p-6 bg-gradient-to-b from-[#6e4223] via-[#5a351b] to-[#472914] text-[#fef6e4] border-b-4 md:border-b-0 md:border-r-4 border-[#3c210f] flex flex-col justify-between relative overflow-hidden">
          {/* Subtle Pixel Campus Skyline Silhouette & Floating Fireflies */}
          <svg
            viewBox="0 0 420 120"
            preserveAspectRatio="xMidYMax slice"
            className="absolute inset-x-0 bottom-0 h-28 w-full opacity-15 pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M0 120 L0 84 L32 84 L32 62 L64 62 L64 84 L96 84 L96 52 L148 52 L148 84 L182 84 L182 32 L210 14 L238 32 L238 84 L274 84 L274 56 L326 56 L326 84 L362 84 L362 66 L398 66 L398 84 L420 84 L420 120 Z"
              fill="#fde68a"
            />
          </svg>
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <span className="rpg-sparkle top-10 right-10" style={{ animationDelay: '0s' }} />
            <span className="rpg-sparkle top-28 right-24" style={{ animationDelay: '1.1s' }} />
            <span className="rpg-sparkle bottom-28 left-8" style={{ animationDelay: '0.6s' }} />
          </div>

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3c210f]/80 border border-[#d9a066] text-[#fde68a] text-xs font-bold shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>116 學年度八年級下學期（11602）資訊科技</span>
              </div>
              {/* Custom Pixel Detective Crest Emblem */}
              <svg width="38" height="38" viewBox="0 0 36 36" className="shrink-0 drop-shadow" aria-hidden="true">
                <polygon points="18,2 33,9 30,27 18,34 6,27 3,9" fill="#3c210f" stroke="#fcd34d" strokeWidth="2" />
                <circle cx="16.5" cy="15.5" r="6" fill="#fef3c7" stroke="#d97706" strokeWidth="2.2" />
                <line x1="21" y1="20" x2="26.5" y2="25.5" stroke="#fcd34d" strokeWidth="3" strokeLinecap="round" />
                <circle cx="14.5" cy="13.5" r="1.5" fill="#ffffff" />
              </svg>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-[#fffbeb] leading-tight tracking-wide mb-1 drop-shadow">
              校園數位偵探社：
              <span className="block text-[#fcd34d]">演算法迷宮</span>
            </h1>
            <p className="text-xs text-[#e7cba4] font-mono mb-2.5">
              Campus Cyber Detectives: Algorithm Maze
            </p>

            {/* Quick Enter Strip on Narrow/Split-Pane Viewports (< 768px) */}
            <div className="md:hidden flex items-center gap-2 mb-3">
              <button
                type="button"
                onClick={handleQuickDemo}
                disabled={loading}
                className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#277c52] to-[#1b5d3c] border border-[#86efac]/70 border-b-4 border-b-[#0e3321] text-[#fffbeb] font-black text-sm flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>立即試玩進入校園！</span>
              </button>
              <a
                href="#student-login-form"
                className="px-3 py-2.5 rounded-xl bg-[#3c210f] border border-[#d9a066] text-[#fde68a] font-extrabold text-xs shrink-0"
              >
                填資料報到 ↓
              </a>
            </div>

            {/* Live Animated Pixel-Handcrafted Campus Key Art Cover */}
            <CampusKeyArtBanner />

            {/* Bespoke Illustrated Character Cast on Parchment Plaque */}
            <div className="grid grid-cols-4 gap-2.5 my-3 bg-[#fcf3df] p-3 rounded-xl border-2 border-[#d9a066] shadow-inner text-[#3b2314]">
              {[
                { name: '偵探社員', seed: 'detective-hero-11502', tag: '主角', mood: 'happy' as const },
                { name: '阿顯', seed: 'ah-xian-11502', tag: 'L04 程式', mood: 'think' as const },
                { name: '小米', seed: 'xiaomi-11502', tag: 'L05 素養', mood: 'normal' as const },
                { name: '麗娜大師', seed: 'master-lina-11502', tag: 'L06 排序', mood: 'happy' as const },
              ].map((c) => (
                <div key={c.name} className="flex flex-col items-center text-center group">
                  <DetectivePortrait
                    seed={c.seed}
                    alt={c.name}
                    mood={c.mood}
                    className="w-13 h-13 rounded-xl border-2 border-[#8b5a2b] mb-1 shadow-xs group-hover:-translate-y-0.5 transition-transform"
                  />
                  <span className="text-xs font-extrabold text-[#3b2314]">{c.name}</span>
                  <span className="text-[10px] font-bold text-[#9a5b13]">{c.tag}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 text-center mt-2">
              <div className="p-2 rounded-xl bg-[#3c210f]/75 border border-[#d9a066]/65">
                <div className="text-base leading-none mb-1">🗺️</div>
                <div className="text-xs font-black text-[#fde68a]">4 大校區</div>
                <div className="text-[11px] text-[#fff3dc]">自由跑圖解謎</div>
              </div>
              <div className="p-2 rounded-xl bg-[#3c210f]/75 border border-[#d9a066]/65">
                <div className="text-base leading-none mb-1">🐾</div>
                <div className="text-xs font-black text-[#86efac]">換裝＆跟班</div>
                <div className="text-[11px] text-[#fff3dc]">破關解鎖寵物</div>
              </div>
              <div className="p-2 rounded-xl bg-[#3c210f]/75 border border-[#d9a066]/65">
                <div className="text-base leading-none mb-1">🏆</div>
                <div className="text-xs font-black text-[#fcd34d]">26 關圖鑑</div>
                <div className="text-[11px] text-[#fff3dc]">23 位全校角色</div>
              </div>
            </div>
          </div>

          {/* Connection Status Footer */}
          <div className="relative z-10 mt-4 pt-3 border-t border-[#8b5a2b]/60 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              {isCloudConfigured ? (
                <>
                  <Wifi className="w-4 h-4 text-[#86efac]" />
                  <span className="text-[#bbf7d0] font-bold">已連線 Google 試算表雲端同步</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-[#fde68a]" />
                  <span className="text-[#fde68a] font-bold">本機展示／離線手札模式（全關卡開放）</span>
                </>
              )}
            </div>
            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#3c210f] hover:bg-[#2a1609] text-[#fef3c7] border border-[#d9a066]/70 font-bold transition cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>教師設定</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Parchment Registration Form */}
        <div
          id="student-login-form"
          className="md:col-span-6 p-5 md:p-6 bg-[#fdf6e7] text-[#2a170c] flex flex-col justify-center"
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <h2 className="text-lg font-black text-[#241309]">🕵️ 領取偵探證・報到入場</h2>
            {savedProfile && (
              <span className="px-2 py-0.5 rounded-full bg-[#e6f4ea] border border-[#4ade80] text-[11px] font-extrabold text-[#166534]">
                📌 已帶入上次資料
              </span>
            )}
          </div>
          <p className="text-[13px] text-[#4a2e16] mb-4 leading-relaxed">
            輸入班級、座號與名字即可保存專屬換裝、跟班與破關紀錄！
          </p>

          {bootstrap.appliedGasUrl && (
            <div className="mb-4 p-2.5 rounded-lg bg-[#e6f4ea] border-2 border-[#16a34a] text-[#14532d] text-xs font-extrabold">
              🔗 已透過教師專屬連結自動串接 Google 試算表！直接填寫姓名座號即可開始。
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-rose-100 border-2 border-rose-500 text-rose-900 text-xs font-bold">
              ⚠️ {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-[#4a2e16] mb-1">班級代號</label>
                <input
                  type="text"
                  required
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  placeholder="例如：801"
                  className="w-full px-3 py-2 rounded-lg bg-[#fffdf9] border-2 border-[#cfa977] text-[#2c1810] font-bold text-sm focus:outline-none focus:border-[#8b5a2b]"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-[#4a2e16] mb-1">座號 (1～45)</label>
                <input
                  type="number"
                  min={1}
                  max={45}
                  required
                  value={seatNo}
                  onChange={(e) => setSeatNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#fffdf9] border-2 border-[#cfa977] text-[#2c1810] font-bold text-sm focus:outline-none focus:border-[#8b5a2b]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#4a2e16] mb-1">學生姓名</label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="請輸入真實姓名（如：王小明）"
                className="w-full px-3 py-2 rounded-lg bg-[#fffdf9] border-2 border-[#cfa977] text-[#2c1810] font-bold text-sm focus:outline-none focus:border-[#8b5a2b]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#4a2e16] mb-1">
                班級通行碼 <span className="text-[#8c6b48] font-normal">（選填，依教師公告輸入）</span>
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="未設定可留空"
                className="w-full px-3 py-2 rounded-lg bg-[#fffdf9] border-2 border-[#cfa977] text-[#2c1810] font-bold text-sm focus:outline-none focus:border-[#8b5a2b]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-b from-[#277c52] to-[#1b5d3c] hover:brightness-105 border border-[#13442c] border-b-4 border-b-[#0e3321] text-[#fffbeb] font-black text-base tracking-wide shadow-lg flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{loading ? '翻開偵探手札中...' : 'START・踏入校園開始冒險！'}</span>
            </button>
          </form>

          <div className="relative my-3.5 flex items-center justify-center">
            <div className="border-t border-[#dec39b] w-full" />
            <span className="bg-[#fdf6e7] px-3 text-xs font-bold text-[#7a5638] shrink-0">
              或直接試玩
            </span>
            <div className="border-t border-[#dec39b] w-full" />
          </div>

          <button
            type="button"
            onClick={handleQuickDemo}
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-[#f5e3c3] hover:bg-[#ebd1a7] text-[#7c2d12] border-2 border-[#b45309]/55 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#d97706]" />
            <span>⚡ 免填資料・一鍵進入自由探索模式</span>
          </button>
        </div>
      </div>
      </div>
    </div>
  );
};
