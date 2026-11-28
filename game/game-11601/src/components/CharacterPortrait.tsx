import React, { useMemo } from 'react';
import { createAvatar } from '@dicebear/core';
import { adventurer, bottts } from '@dicebear/collection';
import { motion } from 'framer-motion';
import { CharacterId, ExpressionType } from '../types/game';

interface CharacterVisualSpec {
  seed: string;
  isBot?: boolean;
  hair?: (
    | 'short01'
    | 'short02'
    | 'short04'
    | 'short07'
    | 'short12'
    | 'short16'
    | 'long01'
    | 'long04'
    | 'long08'
    | 'long14'
    | 'long19'
  )[];
  hairColor?: string[];
  skinColor?: string[];
  glasses?: ('variant01' | 'variant02' | 'variant03' | 'variant04')[];
  glassesProbability?: number;
  bgGradient: string;
  accentBorder: string;
}

const CHARACTER_SPECS: Record<CharacterId, CharacterVisualSpec> = {
  commander_lin: {
    seed: 'CommanderLin11501',
    hair: ['long14'],
    hairColor: ['1e293b'],
    skinColor: ['f2d3b1'],
    glasses: ['variant02'],
    glassesProbability: 100,
    bgGradient: 'from-sky-100 via-blue-50 to-amber-50',
    accentBorder: 'border-blue-500',
  },
  admin_chen: {
    seed: 'SysAdminChen',
    hair: ['short04'],
    hairColor: ['334155'],
    skinColor: ['ecad80'],
    glasses: ['variant01'],
    glassesProbability: 100,
    bgGradient: 'from-emerald-100 via-teal-50 to-white',
    accentBorder: 'border-emerald-500',
  },
  student_boy: {
    seed: 'CuriousBoy801',
    hair: ['short02'],
    hairColor: ['3f2a1d'],
    skinColor: ['f2d3b1'],
    bgGradient: 'from-amber-100 via-yellow-50 to-white',
    accentBorder: 'border-amber-400',
  },
  liru: {
    seed: 'LiruNetiquette',
    hair: ['long08'],
    hairColor: ['581c87'],
    skinColor: ['f2d3b1'],
    bgGradient: 'from-pink-100 via-rose-50 to-white',
    accentBorder: 'border-pink-400',
  },
  dazhi: {
    seed: 'DazhiGamer',
    hair: ['short07'],
    hairColor: ['78350f'],
    skinColor: ['ecad80'],
    bgGradient: 'from-orange-100 via-amber-50 to-white',
    accentBorder: 'border-orange-400',
  },
  xiaobo: {
    seed: 'XiaoboCreator',
    hair: ['long19'],
    hairColor: ['9a3412'],
    skinColor: ['f2d3b1'],
    glasses: ['variant04'],
    glassesProbability: 100,
    bgGradient: 'from-rose-100 via-pink-50 to-white',
    accentBorder: 'border-rose-400',
  },
  aqiang: {
    seed: 'AqiangSkinBuyer',
    hair: ['short16'],
    hairColor: ['451a03'],
    skinColor: ['ecad80'],
    bgGradient: 'from-red-100 via-orange-50 to-white',
    accentBorder: 'border-rose-500',
  },
  xiaomei: {
    seed: 'XiaomeiCopycat',
    hair: ['long01'],
    hairColor: ['1e1b4b'],
    skinColor: ['f2d3b1'],
    bgGradient: 'from-fuchsia-100 via-pink-50 to-white',
    accentBorder: 'border-fuchsia-400',
  },
  xiaohua: {
    seed: 'XiaohuaMonitor',
    hair: ['long04'],
    hairColor: ['3b0764'],
    skinColor: ['f2d3b1'],
    bgGradient: 'from-sky-100 via-indigo-50 to-white',
    accentBorder: 'border-sky-400',
  },
  lingling: {
    seed: 'LinglingSeller',
    hair: ['long08'],
    hairColor: ['7c2d12'],
    skinColor: ['f2d3b1'],
    bgGradient: 'from-amber-100 via-orange-50 to-white',
    accentBorder: 'border-amber-400',
  },
  toby: {
    seed: 'TobyTelecomStaff',
    hair: ['short12'],
    hairColor: ['1f2937'],
    skinColor: ['ecad80'],
    glasses: ['variant03'],
    glassesProbability: 100,
    bgGradient: 'from-violet-100 via-purple-50 to-white',
    accentBorder: 'border-violet-400',
  },
  coach_wu: {
    seed: 'CoachWuPE',
    hair: ['short01'],
    hairColor: ['111827'],
    skinColor: ['d08b5b'],
    bgGradient: 'from-emerald-100 via-green-50 to-white',
    accentBorder: 'border-emerald-500',
  },
  hacker_zero: {
    seed: 'PhantomZeroHacker11501',
    isBot: true,
    bgGradient: 'from-rose-100 via-purple-100 to-slate-100',
    accentBorder: 'border-rose-500',
  },
  judge_ai: {
    seed: 'CyberJudgeCoreAI',
    isBot: true,
    bgGradient: 'from-blue-100 via-sky-50 to-amber-50',
    accentBorder: 'border-blue-500',
  },
};

const EXPRESSION_MAP: Record<
  ExpressionType,
  {
    eyes: ('variant01' | 'variant02' | 'variant09' | 'variant14' | 'variant19' | 'variant23')[];
    eyebrows: ('variant01' | 'variant03' | 'variant06' | 'variant09' | 'variant12')[];
    mouth: ('variant01' | 'variant05' | 'variant11' | 'variant16' | 'variant24' | 'variant28')[];
    badgeText: string;
    badgeClass: string;
  }
> = {
  serious: {
    eyes: ['variant02'],
    eyebrows: ['variant03'],
    mouth: ['variant11'],
    badgeText: '🔍 專注推理',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-300',
  },
  confident: {
    eyes: ['variant01'],
    eyebrows: ['variant01'],
    mouth: ['variant01'],
    badgeText: '✨ 自信滿滿',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  nervous: {
    eyes: ['variant14'],
    eyebrows: ['variant09'],
    mouth: ['variant16'],
    badgeText: '💧 心虛冒汗',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
  },
  shocked: {
    eyes: ['variant23'],
    eyebrows: ['variant12'],
    mouth: ['variant28'],
    badgeText: '⚡ 證言破防',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
  },
  happy: {
    eyes: ['variant09'],
    eyebrows: ['variant06'],
    mouth: ['variant05'],
    badgeText: '🌟 完美過關',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
};

interface CharacterPortraitProps {
  characterId: CharacterId;
  expression?: ExpressionType;
  name?: string;
  role?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const CharacterPortrait: React.FC<CharacterPortraitProps> = ({
  characterId,
  expression = 'serious',
  name,
  role,
  size = 'md',
}) => {
  const spec = CHARACTER_SPECS[characterId] || CHARACTER_SPECS.commander_lin;
  const exp = EXPRESSION_MAP[expression] || EXPRESSION_MAP.serious;

  const svgDataUri = useMemo(() => {
    if (spec.isBot) {
      const botAvatar = createAvatar(bottts, {
        seed: `${spec.seed}_${expression}`,
        size: 160,
      });
      return botAvatar.toDataUri();
    }
    const humanAvatar = createAvatar(adventurer, {
      seed: spec.seed,
      size: 160,
      hair: spec.hair,
      hairColor: spec.hairColor,
      skinColor: spec.skinColor,
      glasses: spec.glasses,
      glassesProbability: spec.glassesProbability ?? 0,
      eyes: exp.eyes,
      eyebrows: exp.eyebrows,
      mouth: exp.mouth,
    });
    return humanAvatar.toDataUri();
  }, [spec, exp, expression]);

  const dimClass =
    size === 'sm'
      ? 'w-12 h-12'
      : size === 'lg'
      ? 'w-32 h-32 md:w-36 md:h-36'
      : 'w-20 h-20 md:w-24 md:h-24';

  return (
    <div className="flex flex-col items-center shrink-0">
      <motion.div
        key={`${characterId}_${expression}`}
        initial={
          expression === 'shocked'
            ? { x: -10, scale: 1.08 }
            : expression === 'nervous'
            ? { y: -3 }
            : { scale: 0.96, opacity: 0.9 }
        }
        animate={
          expression === 'shocked'
            ? { x: [0, -8, 8, -5, 5, 0], scale: 1 }
            : expression === 'nervous'
            ? { y: [0, 2, 0] }
            : { scale: 1, opacity: 1 }
        }
        transition={{ duration: 0.35 }}
        className={`relative ${dimClass} rounded-2xl border-[3px] ${spec.accentBorder} bg-gradient-to-b ${spec.bgGradient} overflow-hidden shadow-md ring-2 ring-white`}
      >
        <img
          src={svgDataUri}
          alt={name || characterId}
          className="w-full h-full object-cover select-none"
        />
        {expression === 'nervous' && size !== 'sm' && (
          <span className="absolute top-1.5 right-1.5 text-base animate-bounce drop-shadow">💧</span>
        )}
        {expression === 'shocked' && size !== 'sm' && (
          <span className="absolute top-1 right-1 text-lg animate-ping">⚡</span>
        )}
        {expression === 'happy' && size !== 'sm' && (
          <span className="absolute top-1 right-1.5 text-base">🌟</span>
        )}
      </motion.div>

      {size !== 'sm' && (name || role) && (
        <div className="mt-2 text-center">
          {name && <div className="text-xs md:text-sm font-black text-slate-800">{name}</div>}
          {role && <div className="text-[11px] text-slate-500 font-medium">{role}</div>}
          <span
            className={`inline-block mt-1 px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${exp.badgeClass}`}
          >
            {exp.badgeText}
          </span>
        </div>
      )}
    </div>
  );
};
