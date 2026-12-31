import React from 'react';
import { PlayerStyleConfig, resolvePlayerPalette } from '../utils/playerCustomization';

export type PortraitMood = 'normal' | 'think' | 'urgent' | 'happy';

type HairStyle =
  | 'spiky'
  | 'bob'
  | 'ponytail'
  | 'short'
  | 'bun'
  | 'wavy'
  | 'slick'
  | 'curly'
  | 'sidepart';

type Accessory =
  | 'none'
  | 'detective_hat'
  | 'glasses'
  | 'round_glasses'
  | 'headset'
  | 'beret'
  | 'nurse_cap'
  | 'goggles'
  | 'star_pin'
  | 'tie'
  | 'bowtie'
  | 'scarf';

interface CharacterDesign {
  bgTop: string;
  bgBottom: string;
  skin: string;
  blush: string;
  hair: string;
  hairHi: string;
  hairStyle: HairStyle;
  eyeColor: string;
  outfitMain: string;
  outfitTrim: string;
  shirt: string;
  accessory: Accessory;
}

const CHARACTER_SHEETS: Record<string, CharacterDesign> = {
  'detective-hero-11502': {
    bgTop: '#fef3c7',
    bgBottom: '#fde68a',
    skin: '#fde0c4',
    blush: '#fca5a5',
    hair: '#3b2416',
    hairHi: '#6b4228',
    hairStyle: 'spiky',
    eyeColor: '#2563eb',
    outfitMain: '#92400e',
    outfitTrim: '#fbbf24',
    shirt: '#fffbeb',
    accessory: 'detective_hat',
  },
  'ah-xian-11502': {
    bgTop: '#dbeafe',
    bgBottom: '#bfdbfe',
    skin: '#fde2c4',
    blush: '#fda4af',
    hair: '#1e293b',
    hairHi: '#475569',
    hairStyle: 'spiky',
    eyeColor: '#0369a1',
    outfitMain: '#1d4ed8',
    outfitTrim: '#93c5fd',
    shirt: '#f8fafc',
    accessory: 'goggles',
  },
  'xing-er-11502': {
    bgTop: '#fce7f3',
    bgBottom: '#fbcfe8',
    skin: '#ffe4cc',
    blush: '#fb7185',
    hair: '#581c87',
    hairHi: '#9333ea',
    hairStyle: 'ponytail',
    eyeColor: '#7e22ce',
    outfitMain: '#be185d',
    outfitTrim: '#fde047',
    shirt: '#fff1f2',
    accessory: 'star_pin',
  },
  'xiaomi-11502': {
    bgTop: '#dcfce7',
    bgBottom: '#bbf7d0',
    skin: '#ffe4cc',
    blush: '#fda4af',
    hair: '#78350f',
    hairHi: '#b45309',
    hairStyle: 'bob',
    eyeColor: '#15803d',
    outfitMain: '#047857',
    outfitTrim: '#fef08a',
    shirt: '#f0fdf4',
    accessory: 'beret',
  },
  'master-lina-11502': {
    bgTop: '#fef3c7',
    bgBottom: '#fed7aa',
    skin: '#f8d7b6',
    blush: '#f87171',
    hair: '#7f1d1d',
    hairHi: '#dc2626',
    hairStyle: 'wavy',
    eyeColor: '#b45309',
    outfitMain: '#4c1d95',
    outfitTrim: '#fbbf24',
    shirt: '#fef3c7',
    accessory: 'bowtie',
  },
  'director-chen-11502': {
    bgTop: '#e0e7ff',
    bgBottom: '#c7d2fe',
    skin: '#f6d1ad',
    blush: '#fca5a5',
    hair: '#334155',
    hairHi: '#64748b',
    hairStyle: 'slick',
    eyeColor: '#1e293b',
    outfitMain: '#334155',
    outfitTrim: '#cbd5e1',
    shirt: '#ffffff',
    accessory: 'glasses',
  },
  'teacher-zhijie-11502': {
    bgTop: '#e0f2fe',
    bgBottom: '#bae6fd',
    skin: '#f7d5b2',
    blush: '#fca5a5',
    hair: '#292524',
    hairHi: '#57534e',
    hairStyle: 'sidepart',
    eyeColor: '#0f172a',
    outfitMain: '#0f766e',
    outfitTrim: '#99f6e4',
    shirt: '#f8fafc',
    accessory: 'tie',
  },
  'lab-ta-11502': {
    bgTop: '#ecfeff',
    bgBottom: '#cffafe',
    skin: '#fde2c4',
    blush: '#fda4af',
    hair: '#0f4c81',
    hairHi: '#3b82f6',
    hairStyle: 'short',
    eyeColor: '#0284c7',
    outfitMain: '#e2e8f0',
    outfitTrim: '#38bdf8',
    shirt: '#0369a1',
    accessory: 'headset',
  },
  'bio-leader-11502': {
    bgTop: '#d1fae5',
    bgBottom: '#a7f3d0',
    skin: '#f5cfa8',
    blush: '#fb923c',
    hair: '#14532d',
    hairHi: '#22c55e',
    hairStyle: 'curly',
    eyeColor: '#166534',
    outfitMain: '#3f6212',
    outfitTrim: '#bef264',
    shirt: '#fefce8',
    accessory: 'scarf',
  },
  'euclid-side-11502': {
    bgTop: '#fef9c3',
    bgBottom: '#fde047',
    skin: '#f8d7b6',
    blush: '#fca5a5',
    hair: '#4338ca',
    hairHi: '#818cf8',
    hairStyle: 'curly',
    eyeColor: '#312e81',
    outfitMain: '#1e1b4b',
    outfitTrim: '#facc15',
    shirt: '#eef2ff',
    accessory: 'round_glasses',
  },
  'librarian-lin-11502': {
    bgTop: '#ffedd5',
    bgBottom: '#fed7aa',
    skin: '#fde2c4',
    blush: '#fda4af',
    hair: '#5c381e',
    hairHi: '#9a5b2c',
    hairStyle: 'bun',
    eyeColor: '#78350f',
    outfitMain: '#9a3412',
    outfitTrim: '#fde68a',
    shirt: '#fffbeb',
    accessory: 'round_glasses',
  },
  'editor-yu-11502': {
    bgTop: '#fef3c7',
    bgBottom: '#fde68a',
    skin: '#fde0c4',
    blush: '#fb7185',
    hair: '#451a03',
    hairHi: '#92400e',
    hairStyle: 'sidepart',
    eyeColor: '#1e3a8a',
    outfitMain: '#b45309',
    outfitTrim: '#fef3c7',
    shirt: '#ffffff',
    accessory: 'beret',
  },
  'art-officer-yun-11502': {
    bgTop: '#fae8ff',
    bgBottom: '#f5d0fe',
    skin: '#ffe4cc',
    blush: '#f472b6',
    hair: '#86198f',
    hairHi: '#d946ef',
    hairStyle: 'bob',
    eyeColor: '#701a75',
    outfitMain: '#7e22ce',
    outfitTrim: '#f9a8d4',
    shirt: '#fdf4ff',
    accessory: 'beret',
  },
  'civic-teacher-11502': {
    bgTop: '#e0f2fe',
    bgBottom: '#c7d2fe',
    skin: '#fde2c4',
    blush: '#fda4af',
    hair: '#1e293b',
    hairHi: '#475569',
    hairStyle: 'bun',
    eyeColor: '#1e3a8a',
    outfitMain: '#1e3a8a',
    outfitTrim: '#fcd34d',
    shirt: '#f8fafc',
    accessory: 'glasses',
  },
  'counselor-wen-11502': {
    bgTop: '#dcfce7',
    bgBottom: '#fef3c7',
    skin: '#ffe2c6',
    blush: '#fda4af',
    hair: '#6b3e26',
    hairHi: '#a16207',
    hairStyle: 'wavy',
    eyeColor: '#15803d',
    outfitMain: '#15803d',
    outfitTrim: '#bbf7d0',
    shirt: '#fffbeb',
    accessory: 'scarf',
  },
  'nurse-chang-11502': {
    bgTop: '#ffe4e6',
    bgBottom: '#fecdd3',
    skin: '#ffe4cc',
    blush: '#fb7185',
    hair: '#4c1d95',
    hairHi: '#7c3aed',
    hairStyle: 'bun',
    eyeColor: '#9f1239',
    outfitMain: '#ffffff',
    outfitTrim: '#f43f5e',
    shirt: '#fff1f2',
    accessory: 'nurse_cap',
  },
  'lawyer-haoran-11502': {
    bgTop: '#e2e8f0',
    bgBottom: '#cbd5e1',
    skin: '#f6d1ad',
    blush: '#fca5a5',
    hair: '#0f172a',
    hairHi: '#334155',
    hairStyle: 'slick',
    eyeColor: '#0f172a',
    outfitMain: '#1e293b',
    outfitTrim: '#f59e0b',
    shirt: '#ffffff',
    accessory: 'tie',
  },
  'ai-maker-allen-11502': {
    bgTop: '#ede9fe',
    bgBottom: '#ddd6fe',
    skin: '#fde0c4',
    blush: '#fda4af',
    hair: '#0c4a6e',
    hairHi: '#0ea5e9',
    hairStyle: 'spiky',
    eyeColor: '#6d28d9',
    outfitMain: '#5b21b6',
    outfitTrim: '#38bdf8',
    shirt: '#f5f3ff',
    accessory: 'goggles',
  },
  'kevin-algo-11502': {
    bgTop: '#cffafe',
    bgBottom: '#a5f3fc',
    skin: '#f8d7b6',
    blush: '#fca5a5',
    hair: '#1e3a8a',
    hairHi: '#3b82f6',
    hairStyle: 'short',
    eyeColor: '#0369a1',
    outfitMain: '#0f172a',
    outfitTrim: '#22d3ee',
    shirt: '#e0f2fe',
    accessory: 'headset',
  },
  'chief-eng-11502': {
    bgTop: '#dbeafe',
    bgBottom: '#93c5fd',
    skin: '#f3caa2',
    blush: '#fca5a5',
    hair: '#475569',
    hairHi: '#94a3b8',
    hairStyle: 'slick',
    eyeColor: '#1e293b',
    outfitMain: '#1e3a8a',
    outfitTrim: '#fbbf24',
    shirt: '#f8fafc',
    accessory: 'glasses',
  },
  'watson-11502': {
    bgTop: '#fef3c7',
    bgBottom: '#fde68a',
    skin: '#f6d1ad',
    blush: '#fb923c',
    hair: '#713f12',
    hairHi: '#a16207',
    hairStyle: 'sidepart',
    eyeColor: '#78350f',
    outfitMain: '#78350f',
    outfitTrim: '#fbbf24',
    shirt: '#fef3c7',
    accessory: 'bowtie',
  },
  'app-inventor-kui-11502': {
    bgTop: '#ffedd5',
    bgBottom: '#fed7aa',
    skin: '#ffe4cc',
    blush: '#fb7185',
    hair: '#9a3412',
    hairHi: '#ea580c',
    hairStyle: 'ponytail',
    eyeColor: '#c2410c',
    outfitMain: '#ea580c',
    outfitTrim: '#fef08a',
    shirt: '#fff7ed',
    accessory: 'star_pin',
  },
  'principal-lin-11502': {
    bgTop: '#fef08a',
    bgBottom: '#fed7aa',
    skin: '#f5cfa8',
    blush: '#fca5a5',
    hair: '#64748b',
    hairHi: '#cbd5e1',
    hairStyle: 'slick',
    eyeColor: '#334155',
    outfitMain: '#581c87',
    outfitTrim: '#fde047',
    shirt: '#fffbeb',
    accessory: 'round_glasses',
  },
};

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

function getDesign(seed: string): CharacterDesign {
  if (CHARACTER_SHEETS[seed]) return CHARACTER_SHEETS[seed];
  // Deterministic bespoke detective avatar for any logged-in student
  const h = hashSeed(seed);
  const hairPalette = [
    ['#2c1810', '#5c381e'],
    ['#1e293b', '#475569'],
    ['#4c1d95', '#7c3aed'],
    ['#7c2d12', '#c2410c'],
    ['#0f4c81', '#2563eb'],
  ];
  const outfitPalette = [
    ['#92400e', '#fbbf24'],
    ['#1d4ed8', '#93c5fd'],
    ['#15803d', '#bbf7d0'],
    ['#6b21a8', '#fde047'],
    ['#b91c1c', '#fde68a'],
  ];
  const styles: HairStyle[] = ['spiky', 'bob', 'ponytail', 'sidepart', 'short'];
  const hp = hairPalette[h % hairPalette.length];
  const op = outfitPalette[(h >>> 3) % outfitPalette.length];
  return {
    bgTop: '#fef3c7',
    bgBottom: '#f5dec0',
    skin: '#fde2c4',
    blush: '#fda4af',
    hair: hp[0],
    hairHi: hp[1],
    hairStyle: styles[(h >>> 6) % styles.length],
    eyeColor: '#1e3a8a',
    outfitMain: op[0],
    outfitTrim: op[1],
    shirt: '#fffbeb',
    accessory: 'detective_hat',
  };
}

export interface CharacterSpritePalette {
  hair: string;
  hairHi: string;
  outfitMain: string;
  outfitTrim: string;
  isLongHair: boolean;
}

/** Exports exact hair/outfit palette synced 1-to-1 with 2D Campus RPG pixel sprites (skin locked natural!) */
export function getCharacterSpritePalette(seed: string): CharacterSpritePalette {
  const d = getDesign(seed);
  return {
    hair: d.hair,
    hairHi: d.hairHi,
    outfitMain: d.outfitMain,
    outfitTrim: d.outfitTrim,
    isLongHair:
      d.hairStyle === 'ponytail' ||
      d.hairStyle === 'bob' ||
      d.hairStyle === 'wavy' ||
      d.hairStyle === 'bun',
  };
}

interface DetectivePortraitProps {
  seed: string;
  alt?: string;
  mood?: PortraitMood;
  customStyle?: PlayerStyleConfig;
  className?: string;
}

/**
 * 專為《校園數位偵探社》手刻的《星露谷／OMORI》暖系像素插畫風角色肖像
 * 內建 23 位角色專屬外型、玩家自訂換裝、4 種對話動態表情與自然眨眼動畫
 */
export const DetectivePortrait: React.FC<DetectivePortraitProps> = ({
  seed,
  alt,
  mood = 'normal',
  customStyle,
  className = 'w-24 h-24 rounded-xl border-3 border-[#6b3e26]',
}) => {
  const baseDesign = getDesign(seed);
  const d: CharacterDesign = customStyle
    ? (() => {
        const pal = resolvePlayerPalette(customStyle);
        return {
          ...baseDesign,
          hair: pal.hair,
          hairHi: pal.hairHi,
          hairStyle: pal.hairStyle,
          outfitMain: pal.outfitMain,
          outfitTrim: pal.outfitTrim,
          accessory: pal.accessory,
        };
      })()
    : baseDesign;
  const gradId = `bg_${hashSeed(seed)}`;
  const bgMotif = /librarian|civic|editor|art-officer|teacher|lawyer/.test(seed)
    ? 'books'
    : /ah-xian|lab|kevin|chief-eng|ai-maker|app-inventor|euclid|director/.test(seed)
    ? 'circuit'
    : /lina|watson/.test(seed)
    ? 'cards'
    : /nurse|counselor|bio/.test(seed)
    ? 'botanical'
    : 'stars';

  return (
    <svg
      viewBox="0 0 96 96"
      role="img"
      aria-label={alt || seed}
      className={`overflow-hidden shrink-0 select-none ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={d.bgTop} />
          <stop offset="100%" stopColor={d.bgBottom} />
        </linearGradient>
      </defs>

      {/* Warm Studio Parchment Backdrop with Role-Specific Mini-Scene Silhouette */}
      <rect width="96" height="96" fill={`url(#${gradId})`} />
      <circle cx="48" cy="46" r="38" fill="#ffffff" opacity="0.28" />
      {bgMotif === 'books' && (
        <g opacity="0.14" fill="#78350f">
          <rect x="4" y="10" width="9" height="44" rx="1" />
          <rect x="15" y="16" width="8" height="38" rx="1" />
          <rect x="75" y="12" width="8" height="42" rx="1" />
          <rect x="85" y="18" width="7" height="36" rx="1" />
          <rect x="0" y="54" width="96" height="4" />
        </g>
      )}
      {bgMotif === 'circuit' && (
        <g opacity="0.16" stroke="#1e3a8a" strokeWidth="1.6" fill="none">
          <path d="M6 18 H22 L28 24 M90 22 H74 L68 28 M8 64 H20 M88 60 H76" />
          <circle cx="28" cy="24" r="2.2" fill="#1e3a8a" />
          <circle cx="68" cy="28" r="2.2" fill="#1e3a8a" />
        </g>
      )}
      {bgMotif === 'cards' && (
        <g opacity="0.16" fill="#9a3412">
          <polygon points="14,14 20,22 14,30 8,22" />
          <polygon points="82,16 88,24 82,32 76,24" />
          <circle cx="14" cy="64" r="4" />
          <circle cx="82" cy="62" r="4" />
        </g>
      )}
      {bgMotif === 'botanical' && (
        <g opacity="0.15" fill="#15803d">
          <ellipse cx="12" cy="22" rx="7" ry="12" transform="rotate(-24 12 22)" />
          <ellipse cx="84" cy="24" rx="7" ry="12" transform="rotate(24 84 24)" />
        </g>
      )}
      {bgMotif === 'stars' && (
        <g opacity="0.22" fill="#d97706">
          <circle cx="14" cy="18" r="2.2" />
          <circle cx="82" cy="16" r="2.5" />
          <circle cx="18" cy="60" r="1.8" />
          <circle cx="80" cy="58" r="1.8" />
        </g>
      )}
      <rect x="0" y="78" width="96" height="18" fill="#6b3e26" opacity="0.09" />

      {/* Back Hair Layer (ponytail / wavy / bob / bun) */}
      {d.hairStyle === 'wavy' && (
        <path
          d="M22 40 C16 54 18 72 24 80 L72 80 C78 72 80 54 74 40 Z"
          fill={d.hair}
          stroke="#2c1810"
          strokeWidth="2.4"
        />
      )}
      {d.hairStyle === 'bob' && (
        <path
          d="M23 38 C20 52 21 63 27 67 L69 67 C75 63 76 52 73 38 Z"
          fill={d.hair}
          stroke="#2c1810"
          strokeWidth="2.4"
        />
      )}
      {d.hairStyle === 'ponytail' && (
        <path
          d="M68 38 C82 40 85 56 76 70 C72 64 70 54 66 48 Z"
          fill={d.hair}
          stroke="#2c1810"
          strokeWidth="2.4"
        />
      )}
      {d.hairStyle === 'bun' && (
        <circle cx="48" cy="17" r="10" fill={d.hair} stroke="#2c1810" strokeWidth="2.4" />
      )}

      {/* Shoulders & Outfit */}
      <path
        d="M16 96 C18 74 30 68 48 68 C66 68 78 74 80 96 Z"
        fill={d.outfitMain}
        stroke="#2c1810"
        strokeWidth="2.6"
      />
      {/* Collar / Shirt V-neck */}
      <polygon points="36,69 48,84 60,69" fill={d.shirt} stroke="#2c1810" strokeWidth="1.8" />
      {/* Jacket Lapels / Trim */}
      <path
        d="M35 69 L45 84 L38 86 L30 74 Z M61 69 L51 84 L58 86 L66 74 Z"
        fill={d.outfitTrim}
        opacity="0.92"
      />

      {/* Tie / Bowtie / Scarf */}
      {d.accessory === 'tie' && (
        <polygon points="46,74 50,74 52,92 48,96 44,92" fill="#dc2626" stroke="#2c1810" strokeWidth="1.4" />
      )}
      {d.accessory === 'bowtie' && (
        <g stroke="#2c1810" strokeWidth="1.4">
          <polygon points="48,77 39,73 39,81" fill="#f59e0b" />
          <polygon points="48,77 57,73 57,81" fill="#f59e0b" />
          <circle cx="48" cy="77" r="2.4" fill="#fde047" />
        </g>
      )}
      {d.accessory === 'scarf' && (
        <path
          d="M30 69 Q48 77 66 69 L68 78 Q48 85 28 78 Z"
          fill="#f59e0b"
          stroke="#78350f"
          strokeWidth="2"
        />
      )}

      {/* Neck & Face with Cel-Shaded Chin & Hairline Depth Shadows */}
      <rect x="42" y="61" width="12" height="12" rx="4" fill={d.skin} stroke="#2c1810" strokeWidth="2" />
      <path d="M42 63 Q48 69 54 63 L54 69 Q48 71 42 69 Z" fill="#b45309" opacity="0.24" />
      {/* Ears */}
      <circle cx="25" cy="48" r="5" fill={d.skin} stroke="#2c1810" strokeWidth="2.2" />
      <circle cx="71" cy="48" r="5" fill={d.skin} stroke="#2c1810" strokeWidth="2.2" />
      {/* Head */}
      <rect
        x="26"
        y="24"
        width="44"
        height="43"
        rx="19"
        fill={d.skin}
        stroke="#2c1810"
        strokeWidth="2.6"
      />
      {/* Soft Forehead Hairline Cast Shadow + Tiny Nose Dot */}
      <path d="M29 36 Q48 41 67 36 L67 31 Q48 35 29 31 Z" fill="#9a5b2c" opacity="0.18" />
      <circle cx="48" cy="51.5" r="1.15" fill="#9a5b2c" opacity="0.55" />

      {/* Rosy Cheeks */}
      <ellipse cx="34" cy="53" rx="4.5" ry="2.4" fill={d.blush} opacity={mood === 'happy' ? 0.65 : 0.4} />
      <ellipse cx="62" cy="53" rx="4.5" ry="2.4" fill={d.blush} opacity={mood === 'happy' ? 0.65 : 0.4} />

      {/* Eyes (animated natural blink via CSS!) */}
      <g className="portrait-eyes">
        {mood === 'happy' ? (
          <>
            <path d="M34 47 Q38.5 41.5 43 47" fill="none" stroke="#2c1810" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M53 47 Q57.5 41.5 62 47" fill="none" stroke="#2c1810" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="38.5" cy="46.5" rx={mood === 'urgent' ? 4.4 : 3.8} ry={mood === 'urgent' ? 5.2 : 4.6} fill="#ffffff" stroke="#2c1810" strokeWidth="1.8" />
            <ellipse cx="57.5" cy="46.5" rx={mood === 'urgent' ? 4.4 : 3.8} ry={mood === 'urgent' ? 5.2 : 4.6} fill="#ffffff" stroke="#2c1810" strokeWidth="1.8" />
            <circle cx={mood === 'think' ? 39.6 : 38.5} cy={mood === 'think' ? 45.5 : 46.8} r={mood === 'urgent' ? 2.1 : 2.6} fill={d.eyeColor} />
            <circle cx={mood === 'think' ? 58.6 : 57.5} cy={mood === 'think' ? 45.5 : 46.8} r={mood === 'urgent' ? 2.1 : 2.6} fill={d.eyeColor} />
            <circle cx="37.4" cy="45.1" r="1.1" fill="#ffffff" />
            <circle cx="56.4" cy="45.1" r="1.1" fill="#ffffff" />
          </>
        )}
      </g>

      {/* Eyebrows (expression driven!) */}
      {mood === 'urgent' ? (
        <>
          <line x1="33" y1="38" x2="43" y2="41" stroke="#2c1810" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="63" y1="38" x2="53" y2="41" stroke="#2c1810" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : mood === 'think' ? (
        <>
          <line x1="33" y1="40" x2="43" y2="39" stroke="#2c1810" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="53" y1="40.5" x2="63" y2="37.5" stroke="#2c1810" strokeWidth="2.2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M34 39.5 Q38.5 37.5 43 39.5" fill="none" stroke="#2c1810" strokeWidth="2" strokeLinecap="round" />
          <path d="M53 39.5 Q57.5 37.5 62 39.5" fill="none" stroke="#2c1810" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {/* Mouth (expression driven!) */}
      {mood === 'happy' ? (
        <path d="M42 56 Q48 63 54 56 Z" fill="#f43f5e" stroke="#2c1810" strokeWidth="1.8" strokeLinejoin="round" />
      ) : mood === 'urgent' ? (
        <ellipse cx="48" cy="58" rx="4.2" ry="3.4" fill="#991b1b" stroke="#2c1810" strokeWidth="1.8" />
      ) : mood === 'think' ? (
        <path d="M44 58 Q48 56.5 52 58" fill="none" stroke="#2c1810" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <path d="M43 56.5 Q48 60.5 53 56.5" fill="none" stroke="#2c1810" strokeWidth="2.2" strokeLinecap="round" />
      )}

      {/* Front Hair / Bangs */}
      {d.hairStyle === 'spiky' && (
        <path
          d="M23 41 C22 25 32 16 48 16 C64 16 74 25 73 41 L66 33 L60 39 L53 30 L45 39 L37 31 L30 38 Z"
          fill={d.hair}
          stroke="#2c1810"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      {(d.hairStyle === 'bob' || d.hairStyle === 'wavy' || d.hairStyle === 'ponytail') && (
        <path
          d="M23 42 C23 24 33 17 48 17 C63 17 73 24 73 42 C67 34 62 33 56 36 C51 31 45 31 40 36 C34 33 29 34 23 42 Z"
          fill={d.hair}
          stroke="#2c1810"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      {(d.hairStyle === 'short' || d.hairStyle === 'sidepart' || d.hairStyle === 'bun') && (
        <path
          d="M24 41 C24 24 34 18 48 18 C62 18 72 24 72 41 C65 33 55 31 44 35 C37 30 30 33 24 41 Z"
          fill={d.hair}
          stroke="#2c1810"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      {d.hairStyle === 'slick' && (
        <path
          d="M24 40 C24 22 35 17 48 17 C61 17 72 22 72 40 C66 30 58 27 48 28 C38 27 30 30 24 40 Z"
          fill={d.hair}
          stroke="#2c1810"
          strokeWidth="2.4"
        />
      )}
      {d.hairStyle === 'curly' && (
        <path
          d="M23 40 C19 30 25 18 35 19 C40 13 56 13 61 19 C71 18 77 30 73 40 C66 34 59 35 54 32 C49 36 42 35 37 32 C32 35 27 35 23 40 Z"
          fill={d.hair}
          stroke="#2c1810"
          strokeWidth="2.4"
        />
      )}
      {/* Hair Highlight Ribbon */}
      <path d="M35 26 Q48 22 61 26" fill="none" stroke={d.hairHi} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />

      {/* Glasses / Round Glasses */}
      {d.accessory === 'glasses' && (
        <g fill="rgba(224,242,254,0.32)" stroke="#1e293b" strokeWidth="2.1">
          <rect x="31" y="42" width="14" height="9.5" rx="2.5" />
          <rect x="51" y="42" width="14" height="9.5" rx="2.5" />
          <line x1="45" y1="46.5" x2="51" y2="46.5" />
        </g>
      )}
      {d.accessory === 'round_glasses' && (
        <g fill="rgba(254,243,199,0.3)" stroke="#78350f" strokeWidth="2">
          <circle cx="38.5" cy="46.5" r="6.2" />
          <circle cx="57.5" cy="46.5" r="6.2" />
          <line x1="44.7" y1="46.5" x2="51.3" y2="46.5" />
        </g>
      )}

      {/* Headgear & Signature Accessories */}
      {d.accessory === 'detective_hat' && (
        <g stroke="#2c1810" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M22 27 Q48 18 74 27 Q48 31 22 27 Z" fill="#78350f" />
          <path d="M29 25 C31 11 65 11 67 25 Z" fill="#b45309" />
          <rect x="30" y="21" width="36" height="4" fill="#fbbf24" stroke="none" />
        </g>
      )}
      {d.accessory === 'beret' && (
        <g stroke="#2c1810" strokeWidth="2.2">
          <ellipse cx="51" cy="20" rx="22" ry="9" transform="rotate(-8 51 20)" fill={d.outfitMain} />
          <line x1="51" y1="11" x2="53" y2="7" strokeLinecap="round" />
        </g>
      )}
      {d.accessory === 'nurse_cap' && (
        <g stroke="#9f1239" strokeWidth="1.8">
          <path d="M32 22 L37 11 L59 11 L64 22 Z" fill="#ffffff" />
          <line x1="48" y1="13.5" x2="48" y2="19.5" stroke="#e11d48" strokeWidth="2.4" />
          <line x1="45" y1="16.5" x2="51" y2="16.5" stroke="#e11d48" strokeWidth="2.4" />
        </g>
      )}
      {d.accessory === 'goggles' && (
        <g stroke="#2c1810" strokeWidth="2">
          <rect x="26" y="21" width="44" height="5" rx="2" fill="#475569" />
          <circle cx="38" cy="23.5" r="6" fill="#38bdf8" />
          <circle cx="58" cy="23.5" r="6" fill="#38bdf8" />
          <circle cx="36.5" cy="22" r="1.8" fill="#e0f2fe" stroke="none" />
          <circle cx="56.5" cy="22" r="1.8" fill="#e0f2fe" stroke="none" />
        </g>
      )}
      {d.accessory === 'headset' && (
        <g stroke="#0f172a" strokeWidth="2.2">
          <path d="M23 45 C22 20 74 20 73 45" fill="none" stroke="#334155" strokeWidth="3.2" />
          <rect x="19" y="40" width="7" height="14" rx="3" fill="#0ea5e9" />
          <rect x="70" y="40" width="7" height="14" rx="3" fill="#0ea5e9" />
          <path d="M72 52 Q65 59 56 59" fill="none" stroke="#334155" strokeWidth="2" />
        </g>
      )}
      {d.accessory === 'star_pin' && (
        <polygon
          points="66,28 68,32 72,32.5 69,35.2 69.8,39 66,37 62.2,39 63,35.2 60,32.5 64,32"
          fill="#fde047"
          stroke="#92400e"
          strokeWidth="1.2"
        />
      )}

      {/* Expressive Manga Micro-Badges inside corner */}
      {mood === 'urgent' && (
        <path
          d="M80 12 L74 22 L79 22 L75 31 L86 19 L81 19 Z"
          fill="#facc15"
          stroke="#b91c1c"
          strokeWidth="1.4"
        />
      )}
      {mood === 'think' && (
        <g fill="#f59e0b" stroke="#78350f" strokeWidth="1.2">
          <circle cx="80" cy="18" r="5" fill="#fef08a" />
          <rect x="78" y="23" width="4" height="3" rx="1" fill="#d97706" />
        </g>
      )}
      {mood === 'happy' && (
        <path
          d="M80 11 L82 16 L87 18 L82 20 L80 25 L78 20 L73 18 L78 16 Z"
          fill="#fde047"
          stroke="#b45309"
          strokeWidth="1.2"
        />
      )}
    </svg>
  );
};
