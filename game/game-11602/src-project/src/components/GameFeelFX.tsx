import React, { useEffect } from 'react';
import { Flame, ShieldCheck, Sparkles, Zap } from 'lucide-react';

/**
 * 《逆轉裁判》風全畫面斜切動漫演出橫幅（破綻識破／異議成立／守護連線）
 */
export const DramaticSlashBanner: React.FC<{
  title: string;
  subtitle?: string;
  tone?: 'gold' | 'emerald' | 'crimson' | 'violet';
  onDone?: () => void;
  durationMs?: number;
}> = ({ title, subtitle, tone = 'gold', onDone, durationMs = 1150 }) => {
  useEffect(() => {
    if (!onDone) return;
    const t = window.setTimeout(onDone, durationMs);
    return () => window.clearTimeout(t);
  }, [onDone, durationMs]);

  const theme = {
    gold: 'from-[#78350f] via-[#d97706] to-[#f59e0b] border-[#fef08a] text-[#fffbeb]',
    emerald: 'from-[#14532d] via-[#16a34a] to-[#22c55e] border-[#bbf7d0] text-[#fffbeb]',
    crimson: 'from-[#7f1d1d] via-[#dc2626] to-[#f97316] border-[#fef08a] text-[#fffbeb]',
    violet: 'from-[#3b0764] via-[#7c3aed] to-[#a855f7] border-[#f5d0fe] text-[#fffbeb]',
  }[tone];

  return (
    <div className="fixed inset-0 z-[70] pointer-events-none flex items-center justify-center overflow-hidden">
      {/* Subtle speed-line burst backdrop */}
      <div className="absolute inset-0 bg-[#241409]/35 animate-pulse" />
      <div
        className={`relative w-[115%] -rotate-3 py-4 px-8 bg-gradient-to-r ${theme} border-y-4 shadow-2xl flex flex-col items-center justify-center slash-banner-in`}
      >
        <div className="flex items-center gap-3">
          <Zap className="w-7 h-7 sm:w-9 sm:h-9 text-[#fef08a] fill-current drop-shadow" />
          <span className="text-2xl sm:text-4xl font-black tracking-widest drop-shadow-md">
            {title}
          </span>
          <Zap className="w-7 h-7 sm:w-9 sm:h-9 text-[#fef08a] fill-current drop-shadow" />
        </div>
        {subtitle && (
          <span className="text-xs sm:text-sm font-extrabold text-[#fef9c3] mt-1 tracking-wide">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

/**
 * 《Papers, Please》實體油墨鑑定章印（砰！重擊蓋章動畫）
 */
export const InkStampOverlay: React.FC<{
  label: string;
  sublabel: string;
  color: 'sky' | 'rose' | 'amber' | 'emerald';
}> = ({ label, sublabel, color }) => {
  const styles = {
    sky: 'text-[#1d4ed8] border-[#1d4ed8] bg-[#eff6ff]/90',
    rose: 'text-[#b91c1c] border-[#b91c1c] bg-[#fef2f2]/90',
    amber: 'text-[#b45309] border-[#b45309] bg-[#fffbeb]/90',
    emerald: 'text-[#15803d] border-[#15803d] bg-[#f0fdf4]/90',
  }[color];

  return (
    <div
      className={`stamp-slam-in inline-flex flex-col items-center justify-center px-4 py-1.5 rounded-lg border-4 border-double shadow-lg select-none pointer-events-none ${styles}`}
    >
      <span className="text-sm sm:text-base font-black tracking-widest uppercase leading-tight">
        {label}
      </span>
      <span className="text-[10px] font-extrabold tracking-wider opacity-90">{sublabel}</span>
    </div>
  );
};

/**
 * 《Balatro》風火焰連擊計數徽章（排序／搜尋連續選對觸發）
 */
export const ComboMeterBadge: React.FC<{ combo: number }> = ({ combo }) => {
  if (combo < 2) return null;
  const hot = combo >= 4;
  return (
    <div
      key={combo}
      className={`combo-pop inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border-2 text-xs font-black shadow-md ${
        hot
          ? 'bg-gradient-to-r from-[#dc2626] to-[#f59e0b] border-[#fef08a] text-white'
          : 'bg-gradient-to-r from-[#d97706] to-[#f59e0b] border-[#fef3c7] text-white'
      }`}
    >
      {hot ? <Flame className="w-3.5 h-3.5 fill-current text-[#fef08a]" /> : <Sparkles className="w-3.5 h-3.5 text-[#fef08a]" />}
      <span>COMBO ×{combo}</span>
      {hot && <span className="text-[10px] px-1 rounded bg-black/25">神準!</span>}
    </div>
  );
};

/**
 * 《Pokémon / OMORI》風 M20 期末 Boss 戰開戰切屏演出
 */
export const BossEncounterSplash: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  useEffect(() => {
    const t = window.setTimeout(onComplete, 1650);
    return () => window.clearTimeout(t);
  }, [onComplete]);

  return (
    <div
      onClick={onComplete}
      className="fixed inset-0 z-[75] bg-[#1e1028]/90 backdrop-blur-xs flex items-center justify-center p-4 cursor-pointer"
    >
      <div className="w-full max-w-2xl rounded-2xl border-4 border-[#fcd34d] bg-gradient-to-r from-[#1e3a8a] via-[#4c1d95] to-[#7c2d12] p-6 sm:p-8 text-center shadow-2xl slash-banner-in relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/35 border border-[#fcd34d] text-[#fde047] text-xs font-black tracking-widest mb-3">
          <ShieldCheck className="w-4 h-4" />
          <span>FINAL BOSS ENCOUNTER・期末總驗收</span>
        </div>
        <div className="text-xl sm:text-3xl font-black text-[#fffbeb] tracking-wider drop-shadow-lg whitespace-nowrap">
          🕵️ 數位偵探社員 <span className="text-[#fcd34d] mx-1.5">VS</span> 混沌演算法病毒
        </div>
        <p className="text-xs sm:text-sm text-[#e9d5ff] font-bold mt-2">
          啟動 L04 模組防線 ✕ L05 素養護盾 ✕ L06 演算法光束 — 全面淨化校園真相核心！
        </p>
        <div className="mt-4 text-[11px] text-[#fde68a]/80 font-bold">（點擊任意處立即開戰）</div>
      </div>
    </div>
  );
};
