import React from 'react';

/* ============================================================================
 * 共用像素手札風 SVG 情境插畫元件庫（L05 媒體素養與社會議題 ＋ L04/L06 重點關卡）
 * ============================================================================ */

/** M07: 傳播媒體演進 7 時期博物館微縮插畫 */
export const MediaEraIcon: React.FC<{ eraId: string; active?: boolean }> = ({ eraId, active }) => {
  const stroke = active ? '#166534' : '#5c381e';
  const accent = active ? '#16a34a' : '#d97706';
  switch (eraId) {
    case 'e1': // 報紙
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
          <rect x="4" y="5" width="24" height="22" rx="3" fill="#fef3c7" stroke={stroke} strokeWidth="2" />
          <rect x="7" y="8" width="18" height="4" rx="1" fill={accent} />
          <rect x="7" y="14" width="8" height="9" rx="1" fill="#fde68a" stroke={stroke} strokeWidth="1.2" />
          <line x1="17" y1="15.5" x2="25" y2="15.5" stroke={stroke} strokeWidth="1.6" />
          <line x1="17" y1="19" x2="25" y2="19" stroke={stroke} strokeWidth="1.6" />
          <line x1="17" y1="22.5" x2="23" y2="22.5" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case 'e2': // 雜誌
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
          <path d="M4 7 Q10 5 16 8 L16 26 Q10 23 4 25 Z" fill="#fffbeb" stroke={stroke} strokeWidth="1.8" />
          <path d="M28 7 Q22 5 16 8 L16 26 Q22 23 28 25 Z" fill="#fef3c7" stroke={stroke} strokeWidth="1.8" />
          <rect x="7" y="11" width="6" height="6" rx="1" fill="#f59e0b" />
          <line x1="19" y1="12" x2="25" y2="12" stroke={stroke} strokeWidth="1.6" />
          <line x1="19" y1="16" x2="25" y2="16" stroke={stroke} strokeWidth="1.6" />
          <line x1="19" y1="20" x2="24" y2="20" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case 'e3': // 廣播
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
          <line x1="9" y1="10" x2="23" y2="4" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <rect x="4" y="10" width="24" height="17" rx="3" fill="#b45309" stroke={stroke} strokeWidth="2" />
          <circle cx="11.5" cy="18.5" r="4.5" fill="#fde68a" stroke={stroke} strokeWidth="1.5" />
          <rect x="18.5" y="14" width="6.5" height="3.5" rx="1" fill="#fef3c7" />
          <circle cx="20" cy="22" r="1.6" fill="#fef3c7" />
          <circle cx="24" cy="22" r="1.6" fill="#fef3c7" />
        </svg>
      );
    case 'e4': // 電視
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
          <path d="M11 4 L16 9 L21 4" stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
          <rect x="4" y="9" width="24" height="18" rx="3" fill="#78350f" stroke={stroke} strokeWidth="2" />
          <rect x="7" y="12" width="13" height="12" rx="2" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.4" />
          <circle cx="23.5" cy="15" r="1.6" fill="#fde68a" />
          <circle cx="23.5" cy="20" r="1.6" fill="#f59e0b" />
        </svg>
      );
    case 'e5': // 網際網路
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
          <circle cx="16" cy="16" r="11" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
          <ellipse cx="16" cy="16" rx="5" ry="11" fill="none" stroke="#1d4ed8" strokeWidth="1.5" />
          <line x1="5" y1="16" x2="27" y2="16" stroke="#1d4ed8" strokeWidth="1.5" />
          <line x1="7" y1="10.5" x2="25" y2="10.5" stroke="#3b82f6" strokeWidth="1.2" />
          <line x1="7" y1="21.5" x2="25" y2="21.5" stroke="#3b82f6" strokeWidth="1.2" />
        </svg>
      );
    case 'e6': // Web 2.0 參與互動
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
          <rect x="4" y="6" width="16" height="12" rx="4" fill="#e9d5ff" stroke="#6b21a8" strokeWidth="1.8" />
          <rect x="12" y="14" width="16" height="12" rx="4" fill="#dcfce7" stroke="#15803d" strokeWidth="1.8" />
          <circle cx="17" cy="20" r="1.5" fill="#15803d" />
          <circle cx="20.5" cy="20" r="1.5" fill="#15803d" />
          <circle cx="24" cy="20" r="1.5" fill="#15803d" />
        </svg>
      );
    default: // e7 自媒體與 AI
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
          <rect x="8" y="4" width="16" height="24" rx="3" fill="#312e81" stroke="#1e1b4b" strokeWidth="2" />
          <rect x="10.5" y="7" width="11" height="16" rx="1.5" fill="#fef3c7" />
          <polygon points="14.5,11.5 14.5,18.5 19.5,15" fill="#dc2626" />
          <path d="M25 6 L26.2 9 L29 10.2 L26.2 11.4 L25 14.4 L23.8 11.4 L21 10.2 L23.8 9 Z" fill="#facc15" stroke="#92400e" strokeWidth="0.8" />
        </svg>
      );
  }
};

/** M08: 社群貼文情境精繪圖示卡（T牌鹽誤傳 / AI 精品合成 / 咖啡廳琉璃燈公審） */
export const SocialPostIllustration: React.FC<{ postId: string }> = ({ postId }) => {
  if (postId === 'p1') {
    return (
      <svg viewBox="0 0 144 104" className="w-30 h-22 sm:w-36 sm:h-26 shrink-0 rounded-xl border-2 border-[#d9a066] shadow-sm" aria-hidden="true">
        <defs>
          <linearGradient id="p1Wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef9ee" />
            <stop offset="100%" stopColor="#dcfce7" />
          </linearGradient>
        </defs>
        <rect width="144" height="104" fill="url(#p1Wall)" />
        {/* Kitchen tile backsplash */}
        <path d="M0 24 H144 M0 46 H144 M36 0 V68 M72 0 V68 M108 0 V68" stroke="#bbf7d0" strokeWidth="1" opacity="0.65" />
        {/* Wooden counter */}
        <rect x="0" y="68" width="144" height="36" fill="#d6b88e" />
        <line x1="0" y1="68" x2="144" y2="68" stroke="#8b5a2b" strokeWidth="2.5" />
        {/* Jar shadow */}
        <ellipse cx="72" cy="82" rx="28" ry="6" fill="#78350f" opacity="0.22" />
        {/* Salt jar with glossy highlight */}
        <rect x="48" y="24" width="48" height="54" rx="8" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2.4" />
        <rect x="53" y="14" width="38" height="11" rx="3" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.8" />
        <rect x="54" y="28" width="6" height="44" rx="3" fill="#eff6ff" opacity="0.9" />
        <rect x="53" y="38" width="38" height="24" rx="3" fill="#dbeafe" stroke="#60a5fa" strokeWidth="1.2" />
        <text x="72" y="53" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1e3a8a">T 牌鹽</text>
        <text x="72" y="60.5" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#2563eb">食用精鹽</text>
        {/* Forwarded viral badge */}
        <circle cx="118" cy="24" r="16" fill="#fef08a" stroke="#b45309" strokeWidth="2" />
        <text x="118" y="28" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#92400e">瘋傳!</text>
      </svg>
    );
  }
  if (postId === 'p2') {
    return (
      <svg viewBox="0 0 144 104" className="w-30 h-22 sm:w-36 sm:h-26 shrink-0 rounded-xl border-2 border-rose-400 shadow-sm" aria-hidden="true">
        <defs>
          <linearGradient id="p2Bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#581c87" />
          </linearGradient>
        </defs>
        <rect width="144" height="104" fill="url(#p2Bg)" />
        {/* Glitch scanlines */}
        {[16, 32, 48, 64, 80, 94].map((y) => (
          <line key={y} x1="0" y1={y} x2="144" y2={y} stroke="#c084fc" strokeWidth="1" opacity="0.16" />
        ))}
        {/* Deepfake face-swap reticle */}
        <rect x="14" y="12" width="116" height="80" rx="8" fill="#0f172a" fillOpacity="0.6" stroke="#c084fc" strokeWidth="2" strokeDasharray="6 3" />
        <path d="M52 24 H44 V32 M92 24 H100 V32 M52 50 H44 V42 M92 50 H100 V42" stroke="#38bdf8" strokeWidth="2.2" fill="none" />
        {/* Stylized celebrity silhouette + forged luxury jacket */}
        <circle cx="72" cy="36" r="12" fill="#fde68a" stroke="#78350f" strokeWidth="1.6" />
        <path d="M46 86 Q50 52 72 52 Q94 52 98 86 Z" fill="#e11d48" stroke="#fecdd3" strokeWidth="2" />
        <path d="M62 54 L72 68 L82 54" fill="none" stroke="#fde047" strokeWidth="2" />
        <text x="72" y="77" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fffbeb">X 精品</text>
        {/* AI Tag */}
        <rect x="8" y="6" width="52" height="18" rx="4" fill="#dc2626" stroke="#fecaca" strokeWidth="1.2" />
        <text x="34" y="18.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">AI 合成</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 144 104" className="w-30 h-22 sm:w-36 sm:h-26 shrink-0 rounded-xl border-2 border-amber-500 shadow-sm" aria-hidden="true">
      <defs>
        <linearGradient id="p3Bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#29150a" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <radialGradient id="lampHalo" cx="50%" cy="42%" r="48%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="144" height="104" fill="url(#p3Bg)" />
      <circle cx="72" cy="44" r="46" fill="url(#lampHalo)" />
      {/* Vintage Tiffany Stained-Glass Lamp */}
      <line x1="72" y1="0" x2="72" y2="16" stroke="#fcd34d" strokeWidth="2.8" />
      <path d="M42 48 Q72 8 102 48 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2.2" />
      <path d="M54 48 Q72 16 90 48 Z" fill="#38bdf8" opacity="0.88" />
      <path d="M64 48 Q72 22 80 48 Z" fill="#f43f5e" opacity="0.85" />
      <line x1="42" y1="48" x2="102" y2="48" stroke="#fef3c7" strokeWidth="2.4" />
      {/* 1-star review bomb bar */}
      <rect x="12" y="72" width="120" height="22" rx="6" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
      <text x="72" y="86.5" textAnchor="middle" fontSize="11" fontWeight="900" fill="#dc2626">★☆☆☆☆ 惡意洗版</text>
    </svg>
  );
};

/** M09: 事實查核雷達與三不二要盾牌橫幅 */
export const FactCheckConsoleBanner: React.FC<{ scannedCount: number; total: number }> = ({
  scannedCount,
  total,
}) => {
  const pct = Math.round((scannedCount / total) * 100);
  return (
    <div className="p-3 rounded-xl bg-gradient-to-r from-[#fef9ee] via-[#f5e6c8] to-[#e6f4ea] border-2 border-[#b88b58] flex items-center gap-3">
      <svg width="52" height="52" viewBox="0 0 56 56" className="shrink-0" aria-hidden="true">
        <circle cx="28" cy="28" r="24" fill="#1f4732" stroke="#8b5a2b" strokeWidth="3" />
        <circle cx="28" cy="28" r="16" fill="none" stroke="#4ade80" strokeWidth="1.4" strokeDasharray="3 3" />
        <circle cx="28" cy="28" r="8" fill="none" stroke="#86efac" strokeWidth="1.2" />
        <line x1="28" y1="28" x2="42" y2="16" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="28" cy="28" r="3.2" fill="#fde047" />
        <circle cx="38" cy="20" r="2.6" fill="#f87171" />
      </svg>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between text-xs font-black text-[#3b2314]">
          <span>📡 Cofacts 真的假的 ＆ MyGoPen 事實查核控制台</span>
          <span className="text-[#15803d]">已掃描 {scannedCount} / {total} 則</span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-[#e2c799] border border-[#b88b58] overflow-hidden mt-1.5">
          <div
            className="h-full bg-gradient-to-r from-[#16a34a] to-[#22c55e] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="text-[11px] text-[#6e4b2b] mt-1">
          口訣 <strong>「三不二要」</strong>：不輕信・不散播・不製造・要查證・要澄清（課本 p.168–169）
        </div>
      </div>
    </div>
  );
};

/** M10: 言論自由與名譽權天秤插畫 */
export const SpeechJusticeBanner: React.FC = () => (
  <div className="p-3 rounded-xl bg-gradient-to-r from-[#fef9ee] to-[#f3e3c3] border-2 border-[#b88b58] flex items-center gap-3.5">
    <svg width="64" height="52" viewBox="0 0 68 54" className="shrink-0" aria-hidden="true">
      {/* Base & pillar */}
      <rect x="20" y="46" width="28" height="5" rx="2" fill="#5c381e" />
      <rect x="31" y="10" width="6" height="36" fill="#8b5a2b" />
      <circle cx="34" cy="9" r="4" fill="#fcd34d" stroke="#78350f" strokeWidth="1.5" />
      {/* Balance beam */}
      <line x1="12" y1="16" x2="56" y2="16" stroke="#5c381e" strokeWidth="3" strokeLinecap="round" />
      {/* Left pan: Speech */}
      <line x1="14" y1="16" x2="8" y2="32" stroke="#92400e" strokeWidth="1.4" />
      <line x1="14" y1="16" x2="20" y2="32" stroke="#92400e" strokeWidth="1.4" />
      <path d="M6 32 Q14 40 22 32 Z" fill="#38bdf8" stroke="#1e3a8a" strokeWidth="1.5" />
      {/* Right pan: Reputation */}
      <line x1="54" y1="16" x2="48" y2="32" stroke="#92400e" strokeWidth="1.4" />
      <line x1="54" y1="16" x2="60" y2="32" stroke="#92400e" strokeWidth="1.4" />
      <path d="M46 32 Q54 40 62 32 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
    </svg>
    <div className="text-xs leading-relaxed">
      <div className="font-black text-[#5c381e]">⚖️ 校園數位法治天秤：言論自由 ✕ 尊重他人名譽</div>
      <div className="text-[11px] text-[#6e4b2b] mt-0.5">
        憲法保障發表意見的自由，但<strong>網路並非匿名法外之地</strong>：抽象謾罵觸犯「公然侮辱」，捏造具體事實連私訊也構成「誹謗」！
      </div>
    </div>
  </div>
);

/** M11: 反網路霸凌情境插畫（四大類型圖示 ＋ 1953 守護盾牌） */
export const BullyTypeIcon: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'b1': // 圖像騷擾
      return (
        <svg width="34" height="34" viewBox="0 0 34 34" className="shrink-0" aria-hidden="true">
          <rect x="3" y="5" width="28" height="24" rx="4" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
          <circle cx="12" cy="14" r="3" fill="#f59e0b" />
          <path d="M6 25 L14 17 L20 22 L24 18 L28 25 Z" fill="#16a34a" />
          <path d="M20 7 L30 17 M30 7 L20 17" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'b2': // 訊息恐嚇
      return (
        <svg width="34" height="34" viewBox="0 0 34 34" className="shrink-0" aria-hidden="true">
          <rect x="8" y="3" width="18" height="28" rx="3.5" fill="#3b2314" stroke="#1c1917" strokeWidth="1.8" />
          <rect x="10.5" y="7" width="13" height="19" rx="1.5" fill="#fee2e2" />
          <path d="M17 10 L17 17" stroke="#dc2626" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="17" cy="21" r="1.6" fill="#dc2626" />
        </svg>
      );
    case 'b3': // 文字嘲弄
      return (
        <svg width="34" height="34" viewBox="0 0 34 34" className="shrink-0" aria-hidden="true">
          <rect x="4" y="6" width="26" height="18" rx="5" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" />
          <polygon points="10,24 16,24 11,30" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.6" />
          <text x="17" y="19" textAnchor="middle" fontSize="11" fontWeight="900" fill="#991b1b">#@!</text>
        </svg>
      );
    default: // b4 社交孤立
      return (
        <svg width="34" height="34" viewBox="0 0 34 34" className="shrink-0" aria-hidden="true">
          <circle cx="10" cy="12" r="4" fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
          <circle cx="19" cy="12" r="4" fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
          <path d="M5 24 Q14.5 16 24 24" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5" />
          <line x1="23.5" y1="6" x2="23.5" y2="28" stroke="#dc2626" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="29" cy="16" r="3.5" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" />
        </svg>
      );
  }
};

export const RescueShieldBanner: React.FC<{ rescued: boolean; sopCount: number }> = ({
  rescued,
  sopCount,
}) => (
  <div
    className={`p-3 rounded-xl border-2 flex items-center gap-3.5 transition-all ${
      rescued
        ? 'bg-gradient-to-r from-[#dcfce7] via-[#fef9c3] to-[#dcfce7] border-[#16a34a]'
        : 'bg-gradient-to-r from-[#fef9ee] to-[#f5e6c8] border-[#d9a066]'
    }`}
  >
    <svg width="56" height="56" viewBox="0 0 56 56" className="shrink-0" aria-hidden="true">
      <path
        d="M28 4 L48 12 L46 31 C44 42 36 49 28 52 C20 49 12 42 10 31 L8 12 Z"
        fill={rescued ? '#16a34a' : '#d97706'}
        stroke={rescued ? '#14532d' : '#78350f'}
        strokeWidth="3"
      />
      <text x="28" y="31" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fffbeb">
        {rescued ? '1953' : '????'}
      </text>
      <text x="28" y="42" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#fef08a">
        反霸凌守護
      </text>
    </svg>
    <div className="text-xs">
      <div className="font-black text-[#3b2314]">
        {rescued ? '🌈 1953 守護盾牌已全面啟動！小米重拾笑容！' : '🛡️ 溫暖輔導室：啟動反霸凌四步驟救援'}
      </div>
      <div className="text-[11px] text-[#6e4b2b] mt-0.5">
        SOP 進度：<strong>{sopCount} / 4 步</strong>（先截圖保留證據 → 再封鎖 → 告知師長父母 → 撥打 <strong>4 碼教育部反霸凌專線</strong>）
      </div>
    </div>
  </div>
);

/** M12: 健康中心每週上網時數視覺長條圖（直覺呈現 40 小時風險警戒線） */
export const ScreenTimeChartVisual: React.FC = () => {
  const data = [
    { name: '小安', hrs: 11.5, color: '#16a34a', tag: '11.5 hr' },
    { name: '小廷', hrs: 35.5, color: '#d97706', tag: '35.5 hr' },
    { name: '小凱', hrs: 58, color: '#dc2626', tag: '58 hr' },
  ];
  const maxHr = 65;
  const lineX = 58 + (40 / maxHr) * 230;

  return (
    <div className="p-3 rounded-xl bg-[#fffdf8] border-2 border-[#5b8a72]/60">
      <div className="text-[11px] font-black text-[#166534] mb-1.5">
        📈 校園健康中心：三位同學「每週上網時數」檢測長條圖
      </div>
      <svg viewBox="0 0 340 108" className="w-full max-w-xl h-auto" aria-hidden="true">
        {/* Background scale grid */}
        <rect x="58" y="8" width="230" height="82" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
        {/* 40-hour red danger threshold line */}
        <line x1={lineX} y1="6" x2={lineX} y2="92" stroke="#dc2626" strokeWidth="2" strokeDasharray="4 3" />
        <rect x={lineX - 28} y="1" width="56" height="14" rx="3" fill="#fee2e2" stroke="#dc2626" strokeWidth="1" />
        <text x={lineX} y="11" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#991b1b">
          警戒線 ? hr
        </text>
        {data.map((d, i) => {
          const y = 20 + i * 24;
          const w = Math.max(12, (d.hrs / maxHr) * 230);
          return (
            <g key={d.name}>
              <text x="52" y={y + 12} textAnchor="end" fontSize="11" fontWeight="800" fill="#3b2314">
                {d.name}
              </text>
              <rect x="58" y={y} width={w} height="16" rx="4" fill={d.color} />
              <text x={58 + w + 6} y={y + 12} fontSize="10" fontWeight="900" fill={d.color}>
                {d.tag}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/** S02: 法務偵探法典徽章橫幅 */
export const LegalDetectiveBanner: React.FC = () => (
  <div className="p-3 rounded-xl bg-gradient-to-r from-[#fef3c7] to-[#f5e6c8] border-2 border-[#d97706]/70 flex items-center gap-3">
    <svg width="48" height="48" viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
      <rect x="8" y="6" width="32" height="36" rx="4" fill="#7c2d12" stroke="#3c210f" strokeWidth="2.2" />
      <rect x="13" y="6" width="24" height="36" rx="2" fill="#9a3412" />
      <rect x="16" y="13" width="18" height="11" rx="2" fill="#fef3c7" stroke="#fcd34d" strokeWidth="1.2" />
      <text x="25" y="21.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#7c2d12">六法</text>
      <circle cx="25" cy="33" r="4" fill="#fcd34d" />
    </svg>
    <div className="text-xs">
      <div className="font-black text-[#7c2d12]">⚖️ 校園法務諮詢室：網路霸凌與假訊息特別法典（p.165, p.177）</div>
      <div className="text-[11px] text-[#6e4b2b] mt-0.5">
        精準區辨個資法、無故入侵電腦罪、傷害罪、誹謗／民法 195 條、社維法 63 條與動物傳染病防治條例！
      </div>
    </div>
  </div>
);

/** S03: AI 探照燈神經晶片與放大鏡橫幅 */
export const AiSpotlightBanner: React.FC<{ stage: 1 | 2 }> = ({ stage }) => (
  <div className="p-3 rounded-xl bg-gradient-to-r from-[#f3e8ff] via-[#fef9ee] to-[#e0f2fe] border-2 border-[#8b5a2b]/60 flex items-center gap-3">
    <svg width="52" height="52" viewBox="0 0 54 54" className="shrink-0" aria-hidden="true">
      <rect x="11" y="11" width="32" height="32" rx="6" fill="#4c1d95" stroke="#a855f7" strokeWidth="2.5" />
      <text x="27" y="31" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fde047">AI</text>
      {[18, 27, 36].map((p) => (
        <g key={p} stroke="#7c3aed" strokeWidth="2.2" strokeLinecap="round">
          <line x1={p} y1="4" x2={p} y2="11" />
          <line x1={p} y1="43" x2={p} y2="50" />
          <line x1="4" y1={p} x2="11" y2={p} />
          <line x1="43" y1={p} x2="50" y2={p} />
        </g>
      ))}
    </svg>
    <div className="text-xs">
      <div className="font-black text-[#581c87]">
        {stage === 1 ? '🤖 AI 探照燈（一）：認識課本 AIGC 生成工具圖鑑' : '🔍 AI 探照燈（二）：紅筆揪出 AI 幻覺假事實'}
      </div>
      <div className="text-[11px] text-[#5c3d24] mt-0.5">
        AI 是強大的創作助手，但也可能一本正經地「胡說八道（AI 幻覺）」，務必交叉查證！
      </div>
    </div>
  </div>
);

/** M13: 臺北 ➔ 高雄衛武營雙交通演算法路線圖 */
export const TaiwanRailRouteVisual: React.FC<{ xianChoice: string; xingChoice: string }> = ({
  xianChoice,
  xingChoice,
}) => {
  const traActive = xianChoice === 'tra' || xingChoice === 'tra';
  const thsrActive = xianChoice === 'thsr' || xingChoice === 'thsr';
  return (
    <div className="p-3 rounded-xl chalkboard-stage">
      <div className="text-[11px] font-extrabold text-[#fef08a] mb-1.5 flex items-center justify-between">
        <span>🗺️ 臺北車站 ➔ 高雄衛武營：雙交通演算法成本比較圖（課本 p.185）</span>
        <span className="text-[#bbf7d0]">時間成本 vs 金錢成本</span>
      </div>
      <svg viewBox="0 0 460 105" className="w-full h-auto" aria-hidden="true">
        {/* Start & End nodes */}
        <circle cx="48" cy="52" r="18" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
        <text x="48" y="56" textAnchor="middle" fontSize="11" fontWeight="900" fill="#3b2314">臺北</text>
        <circle cx="410" cy="52" r="20" fill="#dcfce7" stroke="#16a34a" strokeWidth="3" />
        <text x="410" y="50" textAnchor="middle" fontSize="10" fontWeight="900" fill="#14532d">高雄</text>
        <text x="410" y="62" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#166534">衛武營</text>

        {/* Top Route: HSR (Fast, Higher Cost) */}
        <path
          d="M66 44 Q230 4 390 44"
          fill="none"
          stroke={thsrActive ? '#fbbf24' : '#f59e0b'}
          strokeWidth={thsrActive ? 4.5 : 2.8}
          strokeDasharray={thsrActive ? 'none' : '6 4'}
        />
        <rect x="150" y="7" width="160" height="24" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
        <text x="230" y="23" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#92400e">
          🚄 高鐵 1h34m｜$1,490（省時）
        </text>

        {/* Bottom Route: TRA (Cheaper, Longer Time) */}
        <path
          d="M66 60 Q230 100 390 60"
          fill="none"
          stroke={traActive ? '#38bdf8' : '#7dd3fc'}
          strokeWidth={traActive ? 4.5 : 2.8}
          strokeDasharray={traActive ? 'none' : '6 4'}
        />
        <rect x="148" y="74" width="164" height="24" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.8" />
        <text x="230" y="90" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0c4a6e">
          🚆 臺鐵 4h36m｜$824（省錢）
        </text>
      </svg>
    </div>
  );
};

/** M20: 校長室中央真相核心三層護盾 Boss 戰史詩舞台（多層旋轉能量環＋裂紋／淨化光輝） */
export const TruthCoreBossVisual: React.FC<{ wave: 1 | 2 | 3; victory: boolean }> = ({
  wave,
  victory,
}) => {
  const s1 = wave >= 2 || victory;
  const s2 = wave >= 3 || victory;
  const s3 = victory;
  const powerPct = victory ? 100 : wave === 3 ? 67 : wave === 2 ? 34 : 8;
  return (
    <div className="relative overflow-hidden p-4 rounded-2xl border-3 border-[#d9a066] bg-gradient-to-r from-[#0f172a] via-[#1e1b4b] to-[#172554] text-[#fef3c7] shadow-xl flex flex-col sm:flex-row items-center gap-4">
      {/* Subtle Arcane Starfield Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(#fde047 1px, transparent 1px), radial-gradient(#38bdf8 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          backgroundPosition: '0 0, 13px 13px',
        }}
      />

      <svg width="132" height="132" viewBox="0 0 132 132" className="relative z-10 shrink-0 drop-shadow-[0_0_16px_rgba(56,189,248,0.45)]" aria-hidden="true">
        <defs>
          <radialGradient id="bossCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={victory ? '#fde047' : '#38bdf8'} stopOpacity="0.55" />
            <stop offset="65%" stopColor={victory ? '#4ade80' : '#a855f7'} stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="crystalFacet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={victory ? '#fef9c3' : '#e0f2fe'} />
            <stop offset="50%" stopColor={victory ? '#fbbf24' : '#38bdf8'} />
            <stop offset="100%" stopColor={victory ? '#16a34a' : '#6366f1'} />
          </linearGradient>
        </defs>

        <circle cx="66" cy="66" r="62" fill="url(#bossCoreGlow)" />

        {/* Outer Ring 3: L06 Algorithm Gold (slow spin) */}
        <g className="boss-ring-cw">
          <circle
            cx="66"
            cy="66"
            r="56"
            fill="none"
            stroke={s3 ? '#fde047' : '#64748b'}
            strokeWidth={s3 ? 4 : 2.2}
            strokeDasharray={s3 ? '18 6' : '6 6'}
          />
          {[0, 90, 180, 270].map((deg) => (
            <circle
              key={deg}
              cx={66 + 56 * Math.cos((deg * Math.PI) / 180)}
              cy={66 + 56 * Math.sin((deg * Math.PI) / 180)}
              r="3.2"
              fill={s3 ? '#fde047' : '#94a3b8'}
            />
          ))}
        </g>

        {/* Middle Ring 2: L05 Literacy Emerald (counter-spin) */}
        <g className="boss-ring-ccw">
          <circle
            cx="66"
            cy="66"
            r="44"
            fill="none"
            stroke={s2 ? '#4ade80' : '#64748b'}
            strokeWidth={s2 ? 3.8 : 2}
            strokeDasharray={s2 ? '12 5' : '5 5'}
          />
        </g>

        {/* Inner Ring 1: L04 Modular Cyan */}
        <g className="boss-ring-cw">
          <circle
            cx="66"
            cy="66"
            r="32"
            fill="none"
            stroke={s1 ? '#38bdf8' : '#f43f5e'}
            strokeWidth={s1 ? 3.5 : 2.2}
            strokeDasharray={s1 ? 'none' : '4 4'}
          />
        </g>

        {/* Multi-faceted Floating Truth Core Crystal */}
        <g className="boss-crystal-float">
          <polygon
            points="66,28 86,66 66,104 46,66"
            fill="url(#crystalFacet)"
            stroke="#fffbeb"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <polygon points="66,28 76,66 66,104 56,66" fill="#ffffff" opacity="0.34" />
          <line x1="46" y1="66" x2="86" y2="66" stroke="#ffffff" strokeWidth="1.4" opacity="0.55" />
          {/* Chaos crack before victory */}
          {!victory && (
            <path
              d="M59 46 L68 58 L61 69 L72 82"
              fill="none"
              stroke="#fb7185"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          )}
        </g>
      </svg>

      <div className="relative z-10 flex-1 text-xs space-y-2 text-center sm:text-left">
        <div className="text-[10px] font-mono tracking-[0.22em] text-sky-300 uppercase">
          FINAL BOSS ARENA // TRUTH CORE INTEGRITY {powerPct}%
        </div>
        <div className="text-sm sm:text-base font-black text-[#fef08a]">
          {victory ? '🏆 校園真相核心已全面淨化！三層演算法護盾啟動！' : `⚡ 校園真相核心危機：第 ${wave} / 3 道防線修復中`}
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-800 border border-slate-600 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              victory
                ? 'bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-400'
                : 'bg-gradient-to-r from-sky-400 via-indigo-400 to-amber-300'
            }`}
            style={{ width: `${powerPct}%` }}
          />
        </div>
        <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 text-[11px] font-extrabold">
          <span className={`px-2.5 py-0.5 rounded-md ${s1 ? 'bg-sky-500/30 text-sky-200 border border-sky-300' : 'bg-black/35 text-slate-300 border border-slate-600'}`}>
            {s1 ? '✓' : '①'} L04 模組護盾
          </span>
          <span className={`px-2.5 py-0.5 rounded-md ${s2 ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-300' : 'bg-black/35 text-slate-300 border border-slate-600'}`}>
            {s2 ? '✓' : '②'} L05 素養護盾
          </span>
          <span className={`px-2.5 py-0.5 rounded-md ${s3 ? 'bg-amber-500/30 text-amber-200 border border-amber-300' : 'bg-black/35 text-slate-300 border border-slate-600'}`}>
            {s3 ? '✓' : '③'} L06 演算法光束
          </span>
        </div>
      </div>
    </div>
  );
};

/** M01: 電腦主機板 PCB 即時模組裝配透視圖 */
export const MotherboardSchematicVisual: React.FC<{ installed: Record<string, string> }> = ({
  installed,
}) => (
  <svg
    viewBox="0 0 320 112"
    className="w-full h-auto rounded-xl border-2 border-[#166534] bg-[#14532d] shadow-inner"
    aria-hidden="true"
  >
    {/* Gold PCB traces */}
    <path d="M98 46 H162 M98 62 H140 V82 H190 M220 46 H260" stroke="#4ade80" strokeWidth="1.6" opacity="0.45" fill="none" />
    {/* CPU Socket */}
    <rect
      x="28"
      y="20"
      width="68"
      height="68"
      rx="6"
      fill={installed.cpu ? '#fde68a' : '#1f4732'}
      stroke={installed.cpu ? '#f59e0b' : '#86efac'}
      strokeWidth="2.2"
      strokeDasharray={installed.cpu ? 'none' : '4 3'}
    />
    <text x="62" y="51" textAnchor="middle" fontSize="11" fontWeight="900" fill={installed.cpu ? '#78350f' : '#bbf7d0'}>
      CPU
    </text>
    <text x="62" y="66" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={installed.cpu ? '#92400e' : '#86efac'}>
      {installed.cpu ? '✓ 已就位' : '運算腳座'}
    </text>

    {/* RAM Long Slots */}
    <rect
      x="114"
      y="16"
      width="24"
      height="78"
      rx="3"
      fill={installed.ram ? '#38bdf8' : '#1f4732'}
      stroke={installed.ram ? '#e0f2fe' : '#86efac'}
      strokeWidth="2"
      strokeDasharray={installed.ram ? 'none' : '4 3'}
    />
    <text x="126" y="58" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={installed.ram ? '#0c4a6e' : '#bbf7d0'}>
      RAM
    </text>

    {/* GPU PCIe x16 Slot */}
    <rect
      x="156"
      y="20"
      width="142"
      height="32"
      rx="5"
      fill={installed.gpu ? '#c084fc' : '#1f4732'}
      stroke={installed.gpu ? '#f3e8ff' : '#86efac'}
      strokeWidth="2"
      strokeDasharray={installed.gpu ? 'none' : '4 3'}
    />
    <text x="227" y="40" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={installed.gpu ? '#3b0764' : '#bbf7d0'}>
      {installed.gpu ? '✓ GPU PCIe 顯卡就位' : 'PCIe x16 顯示卡槽'}
    </text>

    {/* SSD Storage Slot */}
    <rect
      x="156"
      y="64"
      width="142"
      height="30"
      rx="5"
      fill={installed.ssd ? '#4ade80' : '#1f4732'}
      stroke={installed.ssd ? '#dcfce7' : '#86efac'}
      strokeWidth="2"
      strokeDasharray={installed.ssd ? 'none' : '4 3'}
    />
    <text x="227" y="83" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={installed.ssd ? '#14532d' : '#bbf7d0'}>
      {installed.ssd ? '✓ SSD 儲存硬碟就位' : 'M.2 / SATA 儲存埠'}
    </text>
  </svg>
);
