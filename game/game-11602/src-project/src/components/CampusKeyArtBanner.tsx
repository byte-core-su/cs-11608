import React from 'react';

/**
 * 登入首頁專屬《雷頓教授 × 星露谷》暮光星夜暖燈校園主視覺橫幅（0 外部圖片負擔）
 * 採深靛暮光→暖琥珀漸層、多層剪影鐘樓、暖金窗燈光暈、復古路燈與背光偵探剪影，
 * 與核桃木、黃銅與奶油羊皮紙外框 100% 統一色溫。
 */
export const CampusKeyArtBanner: React.FC = () => (
  <div className="relative w-full rounded-xl overflow-hidden border-2 border-[#d9a066] shadow-[0_8px_22px_rgba(24,12,5,0.45)] mb-3 bg-[#1e1526]">
    <svg
      viewBox="0 0 460 136"
      className="w-full h-auto block"
      role="img"
      aria-label="暮光星夜與暖燈下的校園數位偵探社主視覺插畫"
    >
      <defs>
        {/* Twilight Dusk-to-Amber Storybook Sky */}
        <linearGradient id="laytonSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b1834" />
          <stop offset="38%" stopColor="#382546" />
          <stop offset="72%" stopColor="#854234" />
          <stop offset="93%" stopColor="#d98a4c" />
          <stop offset="100%" stopColor="#f3c57b" />
        </linearGradient>

        {/* Warm Moon & Clock Glows */}
        <radialGradient id="moonHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.92" />
          <stop offset="38%" stopColor="#fcd34d" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="lampHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.88" />
          <stop offset="45%" stopColor="#fbbf24" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="truthBeacon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#7dd3fc" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>

        {/* Soft Volumetric Twilight Light Shaft */}
        <linearGradient id="duskRay" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.20" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </linearGradient>

        {/* Vintage Storybook Edge Vignette */}
        <radialGradient id="bannerVignette" cx="50%" cy="52%" r="64%">
          <stop offset="62%" stopColor="#1c0f08" stopOpacity="0" />
          <stop offset="100%" stopColor="#1c0f08" stopOpacity="0.52" />
        </radialGradient>

        <linearGradient id="cobblePath" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8f5d38" />
          <stop offset="100%" stopColor="#5c381e" />
        </linearGradient>
      </defs>

      {/* 1. Deep Twilight-to-Amber Sky */}
      <rect width="460" height="136" fill="url(#laytonSky)" />

      {/* Subtle Diagonal Golden Searchlight / Dusk Rays */}
      <polygon points="348,0 404,0 296,136 226,136" fill="url(#duskRay)" />
      <polygon points="94,0 132,0 198,136 144,136" fill="url(#duskRay)" opacity="0.65" />

      {/* Twinkling Evening Stars */}
      {[
        [36, 18, 1.3],
        [78, 28, 1.1],
        [124, 14, 1.4],
        [168, 26, 1.0],
        [278, 16, 1.3],
        [314, 30, 1.0],
        [424, 22, 1.2],
        [442, 42, 0.9],
      ].map(([sx, sy, sr], idx) => (
        <circle key={idx} cx={sx} cy={sy} r={sr} fill="#fef3c7" opacity={0.45 + (idx % 3) * 0.22} />
      ))}

      {/* Golden Crescent Moon + Halo */}
      <circle cx="386" cy="34" r="34" fill="url(#moonHalo)" />
      <path
        d="M389 21 A13 13 0 1 0 398 41 A10.5 10.5 0 1 1 389 21 Z"
        fill="#fffbeb"
        opacity="0.95"
      />

      {/* Translucent Evening Mist Clouds */}
      <g className="keyart-cloud-slow" opacity="0.22" fill="#fde68a">
        <rect x="44" y="34" width="66" height="7" rx="3.5" />
        <rect x="58" y="29" width="38" height="6" rx="3" />
        <rect x="292" y="46" width="74" height="7" rx="3.5" />
        <rect x="310" y="41" width="36" height="5" rx="2.5" />
      </g>

      {/* 2. Far Distant Rolling Hills & Horizon Glow */}
      <path
        d="M0 100 Q82 76 172 94 T352 84 L460 94 L460 136 L0 136 Z"
        fill="#2b1b2d"
        opacity="0.72"
      />
      <path
        d="M0 107 Q115 92 225 102 T460 98 L460 136 L0 136 Z"
        fill="#362024"
        opacity="0.86"
      />

      {/* 3. Storybook Detective Academy & Central Clock Tower Silhouette */}
      <g>
        {/* Far-Right Distant Truth Core Spire Beacon */}
        <path d="M352 104 L356 66 L362 56 L368 66 L372 104 Z" fill="#2a1826" />
        <circle cx="362" cy="54" r="14" fill="url(#truthBeacon)" />
        <polygon points="362,48 365,54 362,60 359,54" fill="#e0f2fe" />

        {/* Left & Right Brick-Timber Academy Wings */}
        <rect x="76" y="70" width="102" height="44" fill="#46251c" stroke="#26120c" strokeWidth="1.6" />
        <polygon points="68,71 128,50 182,71" fill="#2e1612" stroke="#1c0c09" strokeWidth="1.6" />
        {/* Warm sunlit roof rim */}
        <line x1="128" y1="51" x2="180" y2="70" stroke="#e2a562" strokeWidth="1.2" opacity="0.55" />
        {/* Chimney silhouette */}
        <rect x="92" y="48" width="9" height="16" fill="#2e1612" />

        <rect x="282" y="70" width="102" height="44" fill="#46251c" stroke="#26120c" strokeWidth="1.6" />
        <polygon points="278,71 332,50 392,71" fill="#2e1612" stroke="#1c0c09" strokeWidth="1.6" />
        <line x1="280" y1="70" x2="332" y2="51" stroke="#e2a562" strokeWidth="1.2" opacity="0.55" />

        {/* Central Grand Clock Tower */}
        <rect x="174" y="42" width="112" height="72" fill="#593121" stroke="#26120c" strokeWidth="2" />
        {/* Brick horizontal trim & sunlit rim */}
        <line x1="176" y1="68" x2="284" y2="68" stroke="#d9a066" strokeWidth="1.3" opacity="0.55" />
        {/* Steep Gothic Clock Tower Roof + Spire */}
        <polygon points="164,44 230,12 296,44" fill="#2b1410" stroke="#1a0b08" strokeWidth="2" />
        <line x1="230" y1="12" x2="230" y2="4" stroke="#fcd34d" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="230" cy="4" r="2" fill="#fde68a" />
        <line x1="230" y1="13" x2="294" y2="43" stroke="#e8a863" strokeWidth="1.3" opacity="0.6" />

        {/* Illuminated Golden Clock Face */}
        <circle cx="230" cy="36" r="17" fill="url(#lampHalo)" opacity="0.7" />
        <circle cx="230" cy="36" r="10.5" fill="#fef3c7" stroke="#5c381e" strokeWidth="2.2" />
        <line x1="230" y1="36" x2="230" y2="29.5" stroke="#2c1810" strokeWidth="1.9" strokeLinecap="round" />
        <line x1="230" y1="36" x2="235.5" y2="38" stroke="#b45309" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="230" cy="36" r="1.4" fill="#3c210f" />

        {/* Warm Glowing Arched & Paned Classroom Windows */}
        {[92, 118, 144, 298, 324, 350].map((wx, idx) => (
          <g key={wx}>
            <circle cx={wx + 7} cy="86" r="15" fill="url(#lampHalo)" opacity={idx % 2 === 0 ? 0.55 : 0.35} />
            <path
              d={`M${wx} 94 L${wx} 81 Q${wx + 7} 75 ${wx + 14} 81 L${wx + 14} 94 Z`}
              fill={idx === 2 || idx === 4 ? '#fde68a' : '#fbbf24'}
              stroke="#26120c"
              strokeWidth="1.5"
            />
            <line x1={wx + 7} y1="77" x2={wx + 7} y2="94" stroke="#5c381e" strokeWidth="1.1" />
            <line x1={wx} y1="86" x2={wx + 14} y2="86" stroke="#5c381e" strokeWidth="1.1" />
          </g>
        ))}

        {/* Tower Upper Detective-Club Signboard */}
        <rect x="190" y="51" width="80" height="15" rx="3" fill="#2c160b" stroke="#e2a864" strokeWidth="1.3" />
        <text
          x="230"
          y="61.5"
          textAnchor="middle"
          fontSize="9"
          fontWeight="900"
          letterSpacing="0.8"
          fill="#fef3c7"
        >
          校園數位偵探社
        </text>

        {/* Warm Arched Main Entryway spilling golden light onto path */}
        <ellipse cx="230" cy="112" rx="34" ry="9" fill="url(#lampHalo)" opacity="0.65" />
        <path
          d="M214 112 L214 88 Q230 74 246 88 L246 112 Z"
          fill="#f59e0b"
          stroke="#26120c"
          strokeWidth="2"
        />
        <path
          d="M218 112 L218 90 Q230 80 242 90 L242 112 Z"
          fill="#fef3c7"
          opacity="0.82"
        />
      </g>

      {/* 4. Deep Earthy Moss-Evergreen Campus Trees Framing Both Sides */}
      <g className="keyart-tree-sway">
        <path d="M-4 118 L18 64 L40 118 Z" fill="#182b23" />
        <path d="M16 118 L36 74 L58 118 Z" fill="#223b2f" />
        <path d="M36 118 L52 84 L70 118 Z" fill="#1c3227" />
      </g>
      <g className="keyart-tree-sway" style={{ animationDelay: '1.6s' }}>
        <path d="M392 118 L410 82 L430 118 Z" fill="#1c3227" />
        <path d="M406 118 L428 70 L452 118 Z" fill="#223b2f" />
        <path d="M428 118 L448 60 L468 118 Z" fill="#162720" />
      </g>

      {/* 5. Cozy Dusk Courtyard & Flagstone Walkway */}
      <rect x="0" y="110" width="460" height="26" fill="#233329" />
      <rect x="0" y="110" width="460" height="3" fill="#3a4c3b" opacity="0.65" />
      <polygon points="204,110 256,110 284,136 176,136" fill="url(#cobblePath)" stroke="#3c210f" strokeWidth="1.5" />
      {/* Subtle stepping stone dividers */}
      <line x1="196" y1="118" x2="264" y2="118" stroke="#3c210f" strokeWidth="1" opacity="0.45" />
      <line x1="186" y1="127" x2="274" y2="127" stroke="#3c210f" strokeWidth="1" opacity="0.45" />

      {/* Vintage Brass Campus Streetlamp (Left of Walkway) */}
      <g>
        <circle cx="158" cy="84" r="26" fill="url(#lampHalo)" opacity="0.72" />
        <rect x="156.5" y="86" width="3" height="30" fill="#241309" />
        <rect x="153" y="113" width="10" height="4" rx="1.5" fill="#3c210f" />
        <polygon points="153,86 163,86 161,79 155,79" fill="#fef08a" stroke="#3c210f" strokeWidth="1.2" />
        <polygon points="152,79 164,79 158,74" fill="#3c210f" />
      </g>

      {/* 6. Backlit Detective Hero + Companion Orange Cat Silhouette */}
      <g transform="translate(216, 93)">
        {/* Detective Hat & Rim Highlight */}
        <ellipse cx="9" cy="6" rx="9" ry="2.4" fill="#241309" />
        <rect x="3.5" y="1.5" width="11" height="4.5" rx="2" fill="#3c210f" />
        <rect x="3.5" y="4.2" width="11" height="1.3" fill="#fbbf24" />
        {/* Head & Trench Coat Silhouette */}
        <circle cx="9" cy="9.5" r="4.2" fill="#241309" stroke="#fde68a" strokeWidth="0.6" strokeOpacity="0.6" />
        <path d="M3.5 14 Q9 12.5 14.5 14 L16 26 L2 26 Z" fill="#241309" stroke="#e2a864" strokeWidth="0.7" strokeOpacity="0.45" />
      </g>
      {/* Cute Companion Orange Cat Sitting Beside Hero */}
      <g transform="translate(238, 108)">
        <ellipse cx="6" cy="8" rx="4.5" ry="4" fill="#c2410c" stroke="#241309" strokeWidth="1" />
        <circle cx="6" cy="3.5" r="3.4" fill="#ea580c" stroke="#241309" strokeWidth="1" />
        <polygon points="3,1.5 4.2,-1.2 5.8,1.2" fill="#c2410c" />
        <polygon points="6.2,1.2 7.8,-1.2 9,1.5" fill="#c2410c" />
        <path d="M10 9 Q14 6 12.5 3" fill="none" stroke="#ea580c" strokeWidth="1.6" strokeLinecap="round" />
      </g>

      {/* Floating Golden Fireflies / Dusk Dust Motes */}
      {[
        [136, 98],
        [176, 68],
        [286, 86],
        [330, 102],
        [68, 86],
      ].map(([fx, fy], idx) => (
        <circle key={idx} cx={fx} cy={fy} r="1.6" fill="#fef08a" opacity={0.55 + (idx % 2) * 0.35} />
      ))}

      {/* 7. Vintage Storybook Vignette + Inner Gold Hairline Frame + Corner Brass Rivets */}
      <rect width="460" height="136" fill="url(#bannerVignette)" pointerEvents="none" />
      <rect
        x="3"
        y="3"
        width="454"
        height="130"
        rx="7"
        fill="none"
        stroke="#e6b87d"
        strokeWidth="1"
        opacity="0.45"
        pointerEvents="none"
      />
      {[
        [8, 8],
        [452, 8],
        [8, 128],
        [452, 128],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="2.6" fill="#fcd34d" stroke="#3c210f" strokeWidth="1.1" />
      ))}
    </svg>
  </div>
);
