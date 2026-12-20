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

/** M08: 社群貼文情境圖示卡（T牌鹽誤傳 / AI 精品合成 / 咖啡廳琉璃燈公審） */
export const SocialPostIllustration: React.FC<{ postId: string }> = ({ postId }) => {
  if (postId === 'p1') {
    return (
      <svg viewBox="0 0 130 96" className="w-28 h-22 sm:w-32 sm:h-24 shrink-0 rounded-xl border-2 border-[#d9a066] bg-gradient-to-b from-[#fef9ee] to-[#e7f5ea]" aria-hidden="true">
        <rect x="0" y="68" width="130" height="28" fill="#d6b88e" />
        {/* Salt jar */}
        <rect x="44" y="24" width="42" height="50" rx="6" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2.2" />
        <rect x="49" y="16" width="32" height="9" rx="2.5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.6" />
        <rect x="48" y="37" width="34" height="22" rx="2" fill="#dbeafe" />
        <text x="65" y="52" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1e3a8a">T 牌鹽</text>
        {/* Forwarded megaphone badge */}
        <circle cx="105" cy="24" r="14" fill="#fef08a" stroke="#b45309" strokeWidth="1.8" />
        <text x="105" y="28" textAnchor="middle" fontSize="11" fontWeight="900" fill="#92400e">轉傳</text>
      </svg>
    );
  }
  if (postId === 'p2') {
    return (
      <svg viewBox="0 0 130 96" className="w-28 h-22 sm:w-32 sm:h-24 shrink-0 rounded-xl border-2 border-rose-400 bg-gradient-to-b from-[#2e1065] to-[#4c1d95]" aria-hidden="true">
        {/* AI Glitch Frame */}
        <rect x="14" y="12" width="102" height="72" rx="6" fill="#1e1b4b" stroke="#c084fc" strokeWidth="2" strokeDasharray="5 3" />
        {/* Stylized silhouette + forged jacket */}
        <circle cx="65" cy="34" r="11" fill="#fde68a" />
        <path d="M44 74 Q48 48 65 48 Q82 48 86 74 Z" fill="#f43f5e" stroke="#fecdd3" strokeWidth="1.8" />
        <text x="65" y="66" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fffbeb">X 精品</text>
        {/* AI Deepfake Reticle */}
        <rect x="8" y="6" width="46" height="17" rx="4" fill="#dc2626" />
        <text x="31" y="18" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">AI 合成</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 130 96" className="w-28 h-22 sm:w-32 sm:h-24 shrink-0 rounded-xl border-2 border-amber-500 bg-gradient-to-b from-[#451a03] to-[#78350f]" aria-hidden="true">
      {/* Vintage Stained-Glass Lamp */}
      <line x1="65" y1="0" x2="65" y2="18" stroke="#fcd34d" strokeWidth="2.5" />
      <path d="M40 46 Q65 10 90 46 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2" />
      <path d="M52 46 Q65 20 78 46 Z" fill="#38bdf8" opacity="0.85" />
      <ellipse cx="65" cy="52" rx="28" ry="12" fill="#fde047" opacity="0.25" />
      {/* 1-star angry review bar */}
      <rect x="14" y="66" width="102" height="20" rx="5" fill="#fffbeb" stroke="#d97706" strokeWidth="1.5" />
      <text x="65" y="79" textAnchor="middle" fontSize="11" fontWeight="900" fill="#dc2626">★☆☆☆☆ 惡意洗版</text>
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

/** M20: 校長室中央真相核心三層護盾 Boss 戰舞台 */
export const TruthCoreBossVisual: React.FC<{ wave: 1 | 2 | 3; victory: boolean }> = ({
  wave,
  victory,
}) => {
  const s1 = wave >= 2 || victory;
  const s2 = wave >= 3 || victory;
  const s3 = victory;
  return (
    <div className="p-3 rounded-2xl chalkboard-stage flex flex-col sm:flex-row items-center gap-4">
      <svg width="112" height="112" viewBox="0 0 112 112" className="shrink-0" aria-hidden="true">
        {/* Outer Ring 3: L06 Algorithm Gold */}
        <circle
          cx="56"
          cy="56"
          r="50"
          fill="none"
          stroke={s3 ? '#fde047' : '#64748b'}
          strokeWidth={s3 ? 4 : 2}
          strokeDasharray={s3 ? 'none' : '6 4'}
        />
        {/* Middle Ring 2: L05 Literacy Emerald */}
        <circle
          cx="56"
          cy="56"
          r="39"
          fill="none"
          stroke={s2 ? '#4ade80' : '#64748b'}
          strokeWidth={s2 ? 4 : 2}
          strokeDasharray={s2 ? 'none' : '5 4'}
        />
        {/* Inner Ring 1: L04 Modular Cyan */}
        <circle
          cx="56"
          cy="56"
          r="28"
          fill="none"
          stroke={s1 ? '#38bdf8' : '#64748b'}
          strokeWidth={s1 ? 4 : 2}
          strokeDasharray={s1 ? 'none' : '4 4'}
        />
        {/* Radiant Glow when victorious */}
        {victory && <circle cx="56" cy="56" r="46" fill="#fde047" opacity="0.18" />}
        {/* Central Truth Core Crystal */}
        <polygon
          points="56,28 73,56 56,84 39,56"
          fill={victory ? '#fde047' : '#38bdf8'}
          stroke="#fffbeb"
          strokeWidth="2.5"
        />
        <polygon points="56,28 65,56 56,84 47,56" fill={victory ? '#fef9c3' : '#bae6fd'} opacity="0.7" />
      </svg>

      <div className="flex-1 text-xs space-y-1.5 text-center sm:text-left">
        <div className="text-sm font-black text-[#fef08a]">
          {victory ? '🏆 校園真相核心已全面淨化！三層演算法護盾啟動！' : `⚡ 校園真相核心危機：第 ${wave} / 3 道防線修復中`}
        </div>
        <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 text-[11px] font-extrabold">
          <span className={`px-2 py-0.5 rounded ${s1 ? 'bg-sky-500/30 text-sky-200 border border-sky-300' : 'bg-black/25 text-slate-300 border border-slate-500'}`}>
            {s1 ? '✓' : '①'} L04 模組護盾
          </span>
          <span className={`px-2 py-0.5 rounded ${s2 ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-300' : 'bg-black/25 text-slate-300 border border-slate-500'}`}>
            {s2 ? '✓' : '②'} L05 素養護盾
          </span>
          <span className={`px-2 py-0.5 rounded ${s3 ? 'bg-amber-500/30 text-amber-200 border border-amber-300' : 'bg-black/25 text-slate-300 border border-slate-500'}`}>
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
