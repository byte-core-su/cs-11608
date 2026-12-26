import React from 'react';

/**
 * 登入首頁專屬「活體校園數位偵探社」動態像素手繪主視覺橫幅（0 外部圖片負擔）
 */
export const CampusKeyArtBanner: React.FC = () => (
  <div className="relative w-full rounded-xl overflow-hidden border-3 border-[#d9a066] shadow-lg mb-4 bg-[#3c210f]">
    <svg
      viewBox="0 0 460 132"
      className="w-full h-auto block"
      role="img"
      aria-label="暖陽下的校園數位偵探社主視覺插畫"
    >
      <defs>
        <linearGradient id="campusSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="48%" stopColor="#93c5fd" />
          <stop offset="82%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#fdba74" />
        </linearGradient>
        <linearGradient id="sunGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Golden Afternoon Sky */}
      <rect width="460" height="132" fill="url(#campusSky)" />

      {/* Warm Sun + Halo */}
      <circle cx="388" cy="36" r="34" fill="url(#sunGlow)" />
      <circle cx="388" cy="36" r="15" fill="#fffbeb" opacity="0.92" />

      {/* Drifting Pixel Clouds */}
      <g className="keyart-cloud-slow" opacity="0.88" fill="#fffdf8">
        <rect x="42" y="18" width="44" height="10" rx="5" />
        <rect x="52" y="12" width="24" height="9" rx="4" />
        <rect x="248" y="24" width="52" height="10" rx="5" />
        <rect x="260" y="18" width="28" height="9" rx="4" />
      </g>

      {/* Distant Rolling Campus Hills */}
      <path d="M0 98 Q90 68 185 92 T380 86 L460 94 L460 132 L0 132 Z" fill="#65a30d" opacity="0.55" />
      <path d="M0 106 Q120 84 240 100 T460 96 L460 132 L0 132 Z" fill="#4d7c0f" opacity="0.65" />

      {/* Main Timber & Brick School Building + Clock Tower */}
      <g>
        {/* Left Wing */}
        <rect x="78" y="64" width="96" height="46" fill="#d97706" stroke="#5c381e" strokeWidth="2" />
        <polygon points="72,64 126,44 180,64" fill="#7c2d12" stroke="#3c210f" strokeWidth="2" />
        {/* Right Wing */}
        <rect x="286" y="64" width="96" height="46" fill="#d97706" stroke="#5c381e" strokeWidth="2" />
        <polygon points="280,64 334,44 388,64" fill="#7c2d12" stroke="#3c210f" strokeWidth="2" />

        {/* Central Clock & Detective Club Tower */}
        <rect x="172" y="42" width="116" height="68" fill="#fef3c7" stroke="#5c381e" strokeWidth="2.4" />
        <polygon points="164,44 230,14 296,44" fill="#9a3412" stroke="#3c210f" strokeWidth="2.4" />
        {/* Tower Clock */}
        <circle cx="230" cy="36" r="11" fill="#fffbeb" stroke="#78350f" strokeWidth="2.2" />
        <line x1="230" y1="36" x2="230" y2="29" stroke="#3c210f" strokeWidth="2" strokeLinecap="round" />
        <line x1="230" y1="36" x2="236" y2="38" stroke="#b45309" strokeWidth="1.8" strokeLinecap="round" />

        {/* Glowing Warm Classroom Windows */}
        {[92, 118, 144, 300, 326, 352].map((wx) => (
          <g key={wx}>
            <rect x={wx} y="74" width="16" height="16" rx="2" fill="#fef08a" stroke="#5c381e" strokeWidth="1.6" />
            <line x1={wx + 8} y1="74" x2={wx + 8} y2="90" stroke="#78350f" strokeWidth="1.2" />
            <line x1={wx} y1="82" x2={wx + 16} y2="82" stroke="#78350f" strokeWidth="1.2" />
          </g>
        ))}

        {/* Wooden Club Signboard */}
        <rect x="190" y="54" width="80" height="16" rx="3" fill="#5c381e" stroke="#fcd34d" strokeWidth="1.5" />
        <text x="230" y="65.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fef3c7">
          校園數位偵探社
        </text>

        {/* Arched Entrance Door */}
        <path d="M214 110 L214 86 Q230 74 246 86 L246 110 Z" fill="#6b3e26" stroke="#3c210f" strokeWidth="2" />
        <circle cx="238" cy="96" r="2" fill="#fcd34d" />
      </g>

      {/* Swaying Campus Oak Trees */}
      {[
        { x: 38, s: 1 },
        { x: 422, s: 0.95 },
      ].map((t, idx) => (
        <g key={idx} transform={`translate(${t.x}, 0)`} className="keyart-tree-sway">
          <rect x="-5" y="84" width="10" height="28" fill="#6b3e26" stroke="#3c210f" strokeWidth="1.6" />
          <circle cx="0" cy="70" r="22" fill="#15803d" stroke="#14532d" strokeWidth="2" />
          <circle cx="-12" cy="78" r="14" fill="#16a34a" />
          <circle cx="12" cy="76" r="14" fill="#22c55e" />
          <circle cx="-4" cy="62" r="10" fill="#4ade80" opacity="0.6" />
        </g>
      ))}

      {/* Cobblestone Walkway & Meadow Foreground */}
      <rect x="0" y="108" width="460" height="24" fill="#22c55e" />
      <polygon points="204,108 256,108 282,132 178,132" fill="#e7cba4" stroke="#b88b58" strokeWidth="1.6" />

      {/* Tiny Walking Pixel Detective Duo */}
      <g transform="translate(212, 95)">
        <circle cx="8" cy="6" r="5" fill="#fde2c4" stroke="#2c1810" strokeWidth="1.5" />
        <path d="M2 5 Q8 0 14 5 Z" fill="#92400e" />
        <rect x="4" y="11" width="8" height="10" rx="2" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.3" />
      </g>
      <g transform="translate(232, 97)">
        <circle cx="8" cy="6" r="4.8" fill="#ffe4cc" stroke="#2c1810" strokeWidth="1.5" />
        <path d="M3 5 Q8 0 13 5 Z" fill="#7e22ce" />
        <rect x="4" y="11" width="8" height="9" rx="2" fill="#be185d" stroke="#831843" strokeWidth="1.3" />
      </g>

      {/* Subtle Corner Brass Rivets */}
      {[
        [7, 7],
        [453, 7],
        [7, 125],
        [453, 125],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="2.6" fill="#fcd34d" stroke="#5c381e" strokeWidth="1" />
      ))}
    </svg>
  </div>
);
