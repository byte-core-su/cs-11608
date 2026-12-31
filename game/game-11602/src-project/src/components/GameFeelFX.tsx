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

export interface ChapterMedalPayload {
  id: 'L04' | 'L05' | 'L06' | 'M20_BOSS' | 'SIDE_ALL' | 'GRAND_ALL';
  badgeCode: string;
  title: string;
  subtitle: string;
  flavorText: string;
  coinTop: string;
  coinBottom: string;
  ribbonMain: string;
  ribbonShadow: string;
  glyph: string;
}

const CHAPTER_SETS: Record<string, string[]> = {
  L04: ['M01', 'M02', 'M03', 'M04', 'M05', 'M06'],
  L05: ['M07', 'M08', 'M09', 'M10', 'M11', 'M12'],
  L06: ['M13', 'M14', 'M15', 'M16', 'M17', 'M18', 'M19'],
  SIDE: ['S01', 'S02', 'S03', 'S04', 'S05', 'S06'],
  ALL_MAIN: Array.from({ length: 20 }, (_, i) => `M${String(i + 1).padStart(2, '0')}`),
};

export function evaluateChapterMedalCeremony(
  justClearedId: string,
  prevCompletedIds: string[]
): ChapterMedalPayload | null {
  const prevSet = new Set(prevCompletedIds);
  const nextSet = new Set([...prevCompletedIds, justClearedId]);
  const newlyCompleted = (ids: string[]) =>
    ids.includes(justClearedId) &&
    ids.every((id) => nextSet.has(id)) &&
    !ids.every((id) => prevSet.has(id));

  if (newlyCompleted(CHAPTER_SETS.ALL_MAIN)) {
    return {
      id: 'GRAND_ALL',
      badgeCode: 'GRAND MASTER // 全主線 20 關制霸',
      title: '校園傳奇首席神探金徽',
      subtitle: 'L04 模組化 ✕ L05 媒體素養 ✕ L06 演算法 ✕ M20 真相核心全數破關！',
      flavorText: '你已完整掌握八年級下學期資訊科技全冊核心素養，榮獲偵探社最高榮譽！',
      coinTop: '#fef08a',
      coinBottom: '#d97706',
      ribbonMain: '#9333ea',
      ribbonShadow: '#581c87',
      glyph: '神',
    };
  }

  if (justClearedId === 'M20') {
    return {
      id: 'M20_BOSS',
      badgeCode: 'FINAL BOSS CLEAR // 期末總驗收通關',
      title: '真相核心守護神大獎牌',
      subtitle: '三道核心防線啟動完成，成功淨化混沌演算法病毒！',
      flavorText: '林校長親頒真相核心水晶榮譽徽章，感謝你守護校園數位秩序！',
      coinTop: '#fde047',
      coinBottom: '#ea580c',
      ribbonMain: '#dc2626',
      ribbonShadow: '#7f1d1d',
      glyph: '核',
    };
  }

  if (newlyCompleted(CHAPTER_SETS.L04)) {
    return {
      id: 'L04',
      badgeCode: 'CHAPTER 4 CLEAR // 第 4 章全制霸',
      title: '模組化架構師榮譽勳章',
      subtitle: '行政大樓與資訊研發室（M01～M06）全數破關！',
      flavorText: '你已精通模組化分工、參數副程式、資料型態與結構化程式設計！',
      coinTop: '#bae6fd',
      coinBottom: '#0284c7',
      ribbonMain: '#1d4ed8',
      ribbonShadow: '#1e3a8a',
      glyph: '碼',
    };
  }

  if (newlyCompleted(CHAPTER_SETS.L05)) {
    return {
      id: 'L05',
      badgeCode: 'CHAPTER 5 CLEAR // 第 5 章全制霸',
      title: '1953 校園守護者榮譽勳章',
      subtitle: '圖書媒體館與溫暖輔導室（M07～M12）全數破關！',
      flavorText: '你已建立堅實的媒體識讀、反網路霸凌與 3010 健康上網防線！',
      coinTop: '#bbf7d0',
      coinBottom: '#15803d',
      ribbonMain: '#047857',
      ribbonShadow: '#064e3b',
      glyph: '盾',
    };
  }

  if (newlyCompleted(CHAPTER_SETS.L06)) {
    return {
      id: 'L06',
      badgeCode: 'CHAPTER 6 CLEAR // 第 6 章全制霸',
      title: '演算法排序搜尋大師勳章',
      subtitle: '桌遊社與演算法競技館（M13～M19）全數破關！',
      flavorText: '選擇排序、插入排序、循序與二元搜尋全數難不倒你，準備進軍核心塔！',
      coinTop: '#fde68a',
      coinBottom: '#b45309',
      ribbonMain: '#d97706',
      ribbonShadow: '#78350f',
      glyph: '算',
    };
  }

  if (newlyCompleted(CHAPTER_SETS.SIDE)) {
    return {
      id: 'SIDE_ALL',
      badgeCode: 'ALL SIDE QUESTS // 六大隱藏支線制霸',
      title: '全支線傳奇收藏家勳章',
      subtitle: 'S01～S06 全部進階挑戰任務完美收齊！',
      flavorText: '從正多邊形外角到 AI 素養與 App Inventor，你展現了無懈可擊的探索精神！',
      coinTop: '#f5d0fe',
      coinBottom: '#9333ea',
      ribbonMain: '#7e22ce',
      ribbonShadow: '#4c1d95',
      glyph: '秘',
    };
  }

  return null;
}

/**
 * Boss 戰與全章節制霸專屬 SVG 榮譽獎牌展開儀式
 */
export const ChapterMedalCeremony: React.FC<{
  medal: ChapterMedalPayload;
  score: number;
  stars: number;
  onDismiss: () => void;
}> = ({ medal, score, stars, onDismiss }) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={medal.title}
      onClick={onDismiss}
      className="fixed inset-0 z-[85] bg-[#1a0d05]/82 backdrop-blur-xs flex items-center justify-center p-4 cursor-pointer overflow-hidden"
    >
      {/* Slowly Rotating Ceremonial Sunburst Rays */}
      <svg
        viewBox="0 0 400 400"
        className="pointer-events-none absolute w-[540px] h-[540px] sm:w-[680px] sm:h-[680px] opacity-25 medal-rays-spin"
        aria-hidden="true"
      >
        <g transform="translate(200,200)">
          {Array.from({ length: 16 }, (_, i) => (
            <polygon
              key={i}
              points="0,0 -14,-200 14,-200"
              fill={i % 2 === 0 ? '#fde047' : '#fb923c'}
              transform={`rotate(${i * 22.5})`}
            />
          ))}
        </g>
      </svg>

      {/* Ceremonial Wooden Crest Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-lg rounded-3xl rpg-panel p-6 sm:p-8 text-center shadow-2xl medal-unfurl overflow-hidden"
      >
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#3c210f] border border-[#fcd34d] text-[#fde047] text-xs font-black tracking-wider mb-4 shadow">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{medal.badgeCode}</span>
        </div>

        {/* Bespoke Multi-Layered Ceremonial SVG Crest Medal */}
        <div className="relative mx-auto w-40 h-44 flex items-center justify-center my-1">
          <svg
            viewBox="0 0 180 196"
            className="w-40 h-44 drop-shadow-[0_12px_20px_rgba(44,24,16,0.45)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`medalCoin_${medal.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={medal.coinTop} />
                <stop offset="55%" stopColor="#fffbeb" stopOpacity="0.88" />
                <stop offset="100%" stopColor={medal.coinBottom} />
              </linearGradient>
              <clipPath id={`medalClip_${medal.id}`}>
                <circle cx="90" cy="82" r="54" />
              </clipPath>
            </defs>

            {/* Velvet Ribbons */}
            <polygon points="56,118 36,188 64,172 78,190 88,124" fill={medal.ribbonMain} stroke="#3c210f" strokeWidth="3" />
            <polygon points="124,118 144,188 116,172 102,190 92,124" fill={medal.ribbonShadow} stroke="#3c210f" strokeWidth="3" />

            {/* Golden Laurel Branches */}
            <path d="M36 96 C20 72, 24 44, 46 28" fill="none" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
            <path d="M144 96 C160 72, 156 44, 134 28" fill="none" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
            {[
              [26, 76, -32], [24, 58, -18], [32, 42, -5],
              [154, 76, 32], [156, 58, 18], [148, 42, 5],
            ].map(([lx, ly, rot], idx) => (
              <ellipse
                key={idx}
                cx={lx}
                cy={ly}
                rx="8"
                ry="4"
                fill="#fcd34d"
                stroke="#92400e"
                strokeWidth="1.5"
                transform={`rotate(${rot} ${lx} ${ly})`}
              />
            ))}

            {/* Outer Starburst Medallion Rim */}
            <circle cx="90" cy="82" r="58" fill="#5c381e" stroke="#fde68a" strokeWidth="3" />
            <circle cx="90" cy="82" r="52" fill={`url(#medalCoin_${medal.id})`} stroke="#78350f" strokeWidth="3" />
            <circle cx="90" cy="82" r="42" fill="none" stroke="#78350f" strokeWidth="2" strokeDasharray="5 3" opacity="0.7" />

            {/* Embossed Center Emblem */}
            <circle cx="90" cy="82" r="34" fill="#3c210f" stroke="#fde047" strokeWidth="2.5" />
            <text
              x="90"
              y="95"
              textAnchor="middle"
              fontSize="36"
              fontWeight="900"
              fill="#fef08a"
            >
              {medal.glyph}
            </text>

            {/* Crown Stars along top rim */}
            <text x="90" y="39" textAnchor="middle" fontSize="13" fill="#78350f" fontWeight="900">
              ★ ★ ★
            </text>

            {/* Metallic Foil Sheen Sweep */}
            <g clipPath={`url(#medalClip_${medal.id})`}>
              <rect
                x="10"
                y="18"
                width="36"
                height="130"
                fill="rgba(255,255,255,0.55)"
                className="medal-sheen-sweep"
              />
            </g>
          </svg>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-[#241309] tracking-wide mt-1">
          {medal.title}
        </h2>
        <p className="text-sm font-extrabold text-[#92400e] mt-1.5">{medal.subtitle}</p>
        <p className="text-xs sm:text-sm text-[#4a2e16] font-medium mt-2 leading-relaxed">
          {medal.flavorText}
        </p>

        {/* Final Clear Score Pill */}
        <div className="mt-4 inline-flex items-center gap-3 px-4 py-1.5 rounded-xl bg-[#fff8ea] border-2 border-[#d9a066]">
          <span className="text-sm font-black text-[#241309]">本關成績 {score} 分</span>
          <span className="text-lg text-[#d97706] tracking-widest">
            {'★'.repeat(stars)}
            {'☆'.repeat(3 - stars)}
          </span>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={onDismiss}
            className="w-full sm:w-auto px-7 py-2.5 rounded-xl bg-gradient-to-b from-[#277c52] to-[#1b5d3c] hover:brightness-105 border border-[#13442c] border-b-4 border-b-[#0e3321] text-[#fffbeb] font-black text-sm sm:text-base shadow-lg cursor-pointer transition"
          >
            🏅 收下榮譽獎牌並檢視復盤筆記
          </button>
        </div>
      </div>
    </div>
  );
};
