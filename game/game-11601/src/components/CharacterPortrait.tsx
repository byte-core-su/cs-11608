import React from 'react';
import { motion } from 'framer-motion';
import { CharacterId, ExpressionType } from '../types/game';
import { getCharacterPortraitSrc, getCharacterStandeeSrc } from '../data/avatars';

const CHARACTER_ACCENTS: Record<
  CharacterId,
  { border: string; glow: string }
> = {
  commander_lin: { border: 'border-blue-500', glow: 'shadow-blue-200/80' },
  admin_chen: { border: 'border-emerald-500', glow: 'shadow-emerald-200/80' },
  student_boy: { border: 'border-amber-400', glow: 'shadow-amber-200/80' },
  liru: { border: 'border-pink-400', glow: 'shadow-pink-200/80' },
  dazhi: { border: 'border-orange-400', glow: 'shadow-orange-200/80' },
  xiaobo: { border: 'border-rose-400', glow: 'shadow-rose-200/80' },
  aqiang: { border: 'border-rose-500', glow: 'shadow-rose-200/80' },
  xiaomei: { border: 'border-fuchsia-400', glow: 'shadow-fuchsia-200/80' },
  xiaohua: { border: 'border-sky-400', glow: 'shadow-sky-200/80' },
  lingling: { border: 'border-amber-400', glow: 'shadow-amber-200/80' },
  toby: { border: 'border-violet-400', glow: 'shadow-violet-200/80' },
  coach_wu: { border: 'border-emerald-500', glow: 'shadow-emerald-200/80' },
  hacker_zero: { border: 'border-indigo-500', glow: 'shadow-indigo-300/80' },
  judge_ai: { border: 'border-blue-500', glow: 'shadow-blue-200/80' },
};

const EXPRESSION_META: Record<
  ExpressionType,
  {
    badgeText: string;
    badgeClass: string;
    dotClass: string;
    imgFilter: string;
  }
> = {
  serious: {
    badgeText: '專注推理',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-300',
    dotClass: 'bg-blue-500',
    imgFilter: 'contrast-[1.03] saturate-[1.04]',
  },
  confident: {
    badgeText: '自信滿滿',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    dotClass: 'bg-amber-500',
    imgFilter: 'brightness-[1.04] saturate-[1.08]',
  },
  nervous: {
    badgeText: '心虛冒汗',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
    dotClass: 'bg-sky-500',
    imgFilter: 'saturate-[0.88] contrast-[1.03]',
  },
  shocked: {
    badgeText: '證言破防',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
    dotClass: 'bg-rose-500',
    imgFilter: 'contrast-[1.12] saturate-[1.14]',
  },
  happy: {
    badgeText: '完美過關',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    dotClass: 'bg-emerald-500',
    imgFilter: 'brightness-[1.06] saturate-[1.1]',
  },
};

interface CharacterPortraitProps {
  characterId: CharacterId;
  expression?: ExpressionType;
  name?: string;
  role?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** 'standee' 使用透明去背破框半身立繪；'framed' 使用圓角頭像卡 */
  variant?: 'framed' | 'standee';
}

export const CharacterPortrait: React.FC<CharacterPortraitProps> = ({
  characterId,
  expression = 'serious',
  name,
  role,
  size = 'md',
  variant = 'framed',
}) => {
  const accent = CHARACTER_ACCENTS[characterId] || CHARACTER_ACCENTS.commander_lin;
  const exp = EXPRESSION_META[expression] || EXPRESSION_META.serious;
  const isStandee = variant === 'standee';
  const portraitSrc = isStandee
    ? getCharacterStandeeSrc(characterId)
    : getCharacterPortraitSrc(characterId, expression);

  const dimClass = isStandee
    ? size === 'xl'
      ? 'w-44 h-44 sm:w-56 sm:h-56'
      : size === 'lg'
      ? 'w-36 h-36 sm:w-44 sm:h-44'
      : size === 'md'
      ? 'w-28 h-28 sm:w-36 sm:h-36'
      : 'w-16 h-16'
    : size === 'sm'
    ? 'w-12 h-12'
    : size === 'lg' || size === 'xl'
    ? 'w-32 h-32 md:w-36 md:h-36'
    : 'w-20 h-20 md:w-24 md:h-24';

  return (
    <div className="flex flex-col items-center shrink-0">
      <motion.div
        key={`${characterId}_${expression}_${variant}`}
        initial={
          expression === 'shocked'
            ? { x: -10, scale: 1.08 }
            : expression === 'nervous'
            ? { y: -3 }
            : { scale: 0.96, opacity: 0.92 }
        }
        animate={
          expression === 'shocked'
            ? { x: [0, -8, 8, -5, 5, 0], scale: 1 }
            : expression === 'nervous'
            ? { y: [0, 2.5, 0] }
            : { scale: 1, opacity: 1 }
        }
        transition={{ duration: 0.35 }}
        className={
          isStandee
            ? `relative ${dimClass} overflow-visible select-none`
            : `relative ${dimClass} rounded-2xl border-[3px] ${accent.border} bg-sky-50 overflow-hidden shadow-md ${accent.glow} ring-2 ring-white`
        }
      >
        <img
          src={portraitSrc}
          alt={name || characterId}
          draggable={false}
          className={`w-full h-full ${
            isStandee
              ? 'object-contain object-bottom drop-shadow-[0_12px_18px_rgba(15,23,42,0.42)]'
              : 'object-cover object-top'
          } select-none transition-all duration-300 ${
            size !== 'sm' && expression !== 'shocked' ? 'animate-breathe' : ''
          } ${exp.imgFilter}`}
        />

        {/* Manga Nervous Gloom Lines + Hand-Crafted Glossy Anime Sweatdrop */}
        {expression === 'nervous' && size !== 'sm' && (
          <>
            {!isStandee && (
              <div className="absolute inset-x-0 top-0 h-9 bg-gradient-to-b from-indigo-950/45 to-transparent pointer-events-none" />
            )}
            <svg
              viewBox="0 0 64 28"
              className={`absolute ${isStandee ? 'top-2 left-4' : 'top-0 left-1.5'} w-12 h-6 opacity-75 pointer-events-none`}
            >
              <path
                d="M6 2 V18 M13 2 V22 M20 2 V16 M27 2 V20"
                stroke="#1e293b"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
            <svg
              viewBox="0 0 24 30"
              className={`absolute ${isStandee ? 'top-4 right-5 w-6 h-7' : 'top-1.5 right-1.5 w-5 h-6'} animate-bounce drop-shadow pointer-events-none`}
            >
              <path
                d="M12 2 C12 2 21 13 21 19 C21 24 17 28 12 28 C7 28 3 24 3 19 C3 13 12 2 12 2 Z"
                fill="#38bdf8"
                stroke="#0369a1"
                strokeWidth="2"
              />
              <ellipse cx="9" cy="18" rx="2" ry="4" fill="#e0f2fe" />
            </svg>
          </>
        )}

        {/* Manga Shocked Impact Speed-Lines + Crisp Anime Lightning Burst */}
        {expression === 'shocked' && size !== 'sm' && (
          <>
            {!isStandee && (
              <div className="absolute inset-0 ring-4 ring-inset ring-rose-400/75 bg-rose-500/12 pointer-events-none" />
            )}
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full opacity-70 pointer-events-none"
            >
              <path
                d="M50 0 L48 16 M85 8 L73 21 M100 42 L84 45 M92 86 L78 74 M12 10 L25 22 M0 46 L16 48 M10 88 L23 75"
                stroke="#fef08a"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>
            <svg
              viewBox="0 0 28 32"
              className={`absolute ${isStandee ? 'top-2 right-4 w-7 h-8' : 'top-1 right-1 w-6 h-7'} animate-bounce drop-shadow pointer-events-none`}
            >
              <polygon
                points="17,2 4,18 13,18 10,30 24,13 15,13"
                fill="#fde047"
                stroke="#b91c1c"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </>
        )}

        {/* Crisp Vector Confident Twin Sparkles */}
        {expression === 'confident' && size !== 'sm' && (
          <svg
            viewBox="0 0 28 28"
            className={`absolute ${isStandee ? 'top-2 right-5 w-7 h-7' : 'top-1 right-1 w-6 h-6'} drop-shadow pointer-events-none`}
          >
            <path
              d="M17 2 L19 9 L26 11 L19 13 L17 20 L15 13 L8 11 L15 9 Z"
              fill="#fde047"
              stroke="#b45309"
              strokeWidth="1.2"
            />
            <path
              d="M7 16 L8.2 20 L12 21.2 L8.2 22.4 L7 26 L5.8 22.4 L2 21.2 L5.8 20 Z"
              fill="#ffffff"
              stroke="#2563eb"
              strokeWidth="0.9"
            />
          </svg>
        )}

        {/* Crisp Vector Happy Star Halo */}
        {expression === 'happy' && size !== 'sm' && (
          <svg
            viewBox="0 0 28 28"
            className={`absolute ${isStandee ? 'top-2 right-5 w-7 h-7' : 'top-1 right-1 w-6 h-6'} drop-shadow pointer-events-none`}
          >
            <polygon
              points="14,2 17.5,9.5 25.8,10.5 19.6,16 21.2,24.2 14,20 6.8,24.2 8.4,16 2.2,10.5 10.5,9.5"
              fill="#fde047"
              stroke="#d97706"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </motion.div>

      {size !== 'sm' && (name || role) && (
        <div
          className={`mt-2 text-center ${
            isStandee
              ? 'px-3 py-1 rounded-xl bg-white/90 backdrop-blur-xs border border-slate-200/90 shadow-sm'
              : ''
          }`}
        >
          {name && <div className="text-xs md:text-sm font-black text-slate-900">{name}</div>}
          {role && <div className="text-[11px] text-slate-600 font-bold">{role}</div>}
          <span
            className={`inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${exp.badgeClass}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${exp.dotClass}`} />
            {exp.badgeText}
          </span>
        </div>
      )}
    </div>
  );
};
