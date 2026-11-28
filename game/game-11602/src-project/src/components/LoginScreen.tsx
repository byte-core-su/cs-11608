import React, { useState } from 'react';
import { getStoredGasUrl } from '../services/gasApi';
import { getPixelAvatarUrl } from '../utils/pixelAvatar';
import { soundFX } from '../utils/soundManager';
import { BookOpen, Play, Settings, ShieldCheck, Sparkles, Wifi, WifiOff } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (info: {
    classId: string;
    seatNo: number;
    studentName: string;
    passcode: string;
    forceDemo?: boolean;
  }) => Promise<void>;
  onOpenSettings: () => void;
  loading: boolean;
  errorMsg: string | null;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLogin,
  onOpenSettings,
  loading,
  errorMsg,
}) => {
  const [classId, setClassId] = useState('801');
  const [seatNo, setSeatNo] = useState('12');
  const [studentName, setStudentName] = useState('');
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
    <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center p-4 relative overflow-y-auto">
      {/* Cyber Grid Decorative Background */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, #0284c7 0%, transparent 45%), radial-gradient(circle at 80% 75%, #7c3aed 0%, transparent 45%)',
        }}
      />

      <div className="relative z-10 w-full max-w-4xl grid md:grid-cols-12 rounded-2xl overflow-hidden rpg-panel">
        {/* Left Hero Column */}
        <div className="md:col-span-6 p-6 md:p-8 bg-gradient-to-br from-slate-900 via-cyan-950/60 to-slate-950 border-b md:border-b-0 md:border-r border-cyan-500/30 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs font-bold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>116 學年度八年級下學期（11602）資訊科技</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-white leading-tight tracking-wide mb-2">
              校園數位偵探社：
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-400 to-amber-300">
                演算法迷宮
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-mono mb-5">
              Campus Cyber Detectives: Algorithm Maze
            </p>

            {/* Pixel Character Cast Showcase */}
            <div className="grid grid-cols-4 gap-2.5 my-5 bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
              {[
                { name: '偵探社員', seed: 'detective-hero-11502', tag: '主角' },
                { name: '阿顯', seed: 'ah-xian-11502', tag: 'L04 程式' },
                { name: '小米', seed: 'xiaomi-11502', tag: 'L05 素養' },
                { name: '麗娜大師', seed: 'master-lina-11502', tag: 'L06 排序' },
              ].map((c) => (
                <div key={c.name} className="flex flex-col items-center text-center">
                  <img
                    src={getPixelAvatarUrl(c.seed, '0f172a')}
                    alt={c.name}
                    className="w-12 h-12 rounded-lg border border-cyan-400/40 pixelated mb-1"
                  />
                  <span className="text-xs font-bold text-slate-200">{c.name}</span>
                  <span className="text-[10px] text-cyan-400">{c.tag}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs text-slate-300 leading-relaxed">
              <div className="flex items-start gap-2">
                <BookOpen className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  涵蓋第 4 章<strong>模組化副程式與參數</strong>、第 5 章<strong>資訊失序與反霸凌 1953</strong>、第 6 章<strong>雙清單選擇／插入排序與二元搜尋</strong>。
                </span>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  20 關必學主線（M01～M20）＋ 6 關選修進階支線（⭐ S01～S06，不影響主線推進），支援校園自由探索與一鍵快速傳送！
                </span>
              </div>
            </div>
          </div>

          {/* Connection Status Footer */}
          <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              {isCloudConfigured ? (
                <>
                  <Wifi className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300 font-semibold">已連線 Google 試算表雲端同步</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-amber-400" />
                  <span className="text-amber-300 font-semibold">本機展示／離線快取模式（全關卡開放）</span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 transition cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>教師設定</span>
            </button>
          </div>
        </div>

        {/* Right Login Form Column */}
        <div className="md:col-span-6 p-6 md:p-8 bg-slate-950/90 flex flex-col justify-center">
          <h2 className="text-lg font-extrabold text-white mb-1">🕵️ 偵探社員報到登錄</h2>
          <p className="text-xs text-slate-400 mb-5">
            請輸入班級、座號與姓名以同步闖關進度；課堂展示亦可直接點擊下方「一鍵進入離線展示模式」。
          </p>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-medium">
              ⚠️ {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">班級代號</label>
                <input
                  type="text"
                  required
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  placeholder="例如：801"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">座號 (1～45)</label>
                <input
                  type="number"
                  min={1}
                  max={45}
                  required
                  value={seatNo}
                  onChange={(e) => setSeatNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">學生姓名</label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="請輸入真實姓名（如：王小明）"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                班級通行碼 <span className="text-slate-500 font-normal">（選填，依教師公告輸入）</span>
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="未設定可留空"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-sm shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{loading ? '同步偵探檔案中...' : '登入校園並開始探索'}</span>
            </button>
          </form>

          <div className="relative my-4 flex items-center justify-center">
            <div className="border-t border-slate-800 w-full" />
            <span className="bg-slate-950 px-3 text-[11px] text-slate-500 shrink-0">或快速體驗</span>
            <div className="border-t border-slate-800 w-full" />
          </div>

          <button
            type="button"
            onClick={handleQuickDemo}
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-amber-300 border border-amber-400/40 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>⚡ 一鍵進入本機展示／離線模式（直接測試全地圖與 26 關）</span>
          </button>
        </div>
      </div>
    </div>
  );
};
