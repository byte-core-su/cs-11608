import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, AlertTriangle } from 'lucide-react';
import { MissionDefinition } from '../types/game';

export interface CutInPayload {
  id: number;
  headline: string;
  subline: string;
  portraitSrc: string;
  tone: 'blue' | 'crimson' | 'emerald' | 'gold';
}

interface AnimeCutInOverlayProps {
  cutIn: CutInPayload | null;
}

const CUTIN_GRADIENT: Record<CutInPayload['tone'], string> = {
  blue: 'from-blue-700 via-sky-500 to-blue-600 border-amber-300',
  crimson: 'from-rose-700 via-red-600 to-amber-500 border-amber-300',
  emerald: 'from-emerald-700 via-teal-500 to-sky-500 border-amber-300',
  gold: 'from-amber-500 via-yellow-400 to-orange-500 border-white',
};

export const AnimeCutInOverlay: React.FC<AnimeCutInOverlayProps> = ({ cutIn }) => {
  return (
    <AnimatePresence>
      {cutIn && (
        <motion.div
          key={cutIn.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[70] pointer-events-none flex items-center justify-center overflow-hidden bg-slate-950/35 backdrop-blur-[2px]"
        >
          {/* Diagonal Anime Speed-Line Ribbon */}
          <motion.div
            initial={{ x: '-100%', skewY: -4, scaleY: 0.5 }}
            animate={{ x: '0%', skewY: -4, scaleY: 1 }}
            exit={{ x: '100%', skewY: -4, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className={`relative w-[120%] py-5 sm:py-7 bg-gradient-to-r ${CUTIN_GRADIENT[cutIn.tone]} border-y-4 shadow-[0_20px_60px_rgba(15,23,42,0.55)] flex items-center justify-center gap-5 sm:gap-8 overflow-hidden`}
          >
            {/* Dynamic comic speed streaks */}
            <div className="cutin-speedlines absolute inset-0 opacity-30" />

            <motion.div
              initial={{ x: -60, scale: 0.85, opacity: 0 }}
              animate={{ x: 0, scale: 1.06, opacity: 1 }}
              transition={{ duration: 0.28, delay: 0.04 }}
              className="relative z-10 w-24 h-24 sm:w-32 sm:h-32 rounded-2xl border-4 border-white bg-sky-50 overflow-hidden shadow-2xl shrink-0"
            >
              <img
                src={cutIn.portraitSrc}
                alt="Cut-In"
                className="w-full h-full object-cover object-top"
              />
            </motion.div>

            <motion.div
              initial={{ x: 70, scale: 1.2, opacity: 0 }}
              animate={{ x: 0, scale: 1, opacity: 1 }}
              transition={{ duration: 0.26, delay: 0.05 }}
              className="relative z-10 text-left pr-6"
            >
              <div className="text-xs sm:text-sm font-black tracking-[0.25em] uppercase text-amber-200 drop-shadow">
                {cutIn.subline}
              </div>
              <div className="text-3xl sm:text-5xl font-black italic tracking-wider text-white drop-shadow-[0_4px_0_rgba(15,23,42,0.75)] mt-0.5">
                {cutIn.headline}
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface EpisodeTitleCardProps {
  mission: MissionDefinition;
  visible: boolean;
  onFinish: () => void;
}

export const EpisodeTitleCard: React.FC<EpisodeTitleCardProps> = ({
  mission,
  visible,
  onFinish,
}) => {
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(() => {
      onFinishRef.current();
    }, 1250);
    return () => window.clearTimeout(t);
  }, [visible]);

  const isBoss = mission.chapter === 'FINAL';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          onClick={onFinish}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[65] flex items-center justify-center cursor-pointer overflow-hidden bg-slate-950/75 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ scale: 0.88, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 1.06, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className={`relative max-w-2xl w-full p-7 sm:p-9 rounded-3xl border-4 text-center overflow-hidden shadow-2xl ${
              isBoss
                ? 'bg-gradient-to-br from-rose-950 via-slate-900 to-indigo-950 border-amber-400 text-white'
                : 'bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 border-amber-300 text-white'
            }`}
          >
            <div className="cutin-speedlines absolute inset-0 opacity-20" />
            <div className="relative z-10 space-y-3">
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black tracking-[0.2em] uppercase shadow">
                {isBoss ? (
                  <>
                    <AlertTriangle className="w-4 h-4" />
                    WARNING // FINAL BOSS MISSION
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    CASE FILE {mission.id} // {mission.sectionCode}
                  </>
                )}
              </div>

              <h2 className="text-3xl sm:text-4xl font-black tracking-widest drop-shadow-[0_4px_0_rgba(15,23,42,0.5)]">
                《{mission.title}》
              </h2>

              <p className="text-xs sm:text-sm text-blue-100 font-bold max-w-lg mx-auto">
                {mission.subtitle}
              </p>

              <div className="pt-2 text-[11px] font-mono text-amber-200/90 tracking-wider">
                📖 {mission.bookPages} ｜ 點擊任意處立即開始
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export interface AcademyMedalPayload {
  id: 'L01' | 'L02' | 'L03' | 'M20_BOSS' | 'SIDE_ALL' | 'GRAND_ALL';
  badgeCode: string;
  title: string;
  subtitle: string;
  flavorText: string;
  shieldTop: string;
  shieldBottom: string;
  ribbonMain: string;
  ribbonShadow: string;
  glyph: string;
}

const ACADEMY_SETS: Record<string, string[]> = {
  L01: ['M01', 'M02', 'M03', 'M04'],
  L02: ['M05', 'M06', 'M07', 'M08', 'M09', 'M10', 'M11', 'M12', 'M13', 'M14'],
  L03: ['M15', 'M16', 'M17', 'M18', 'M19'],
  SIDE: ['S01', 'S02', 'S03', 'S04', 'S05', 'S06'],
  ALL_MAIN: Array.from({ length: 20 }, (_, i) => `M${String(i + 1).padStart(2, '0')}`),
};

export function evaluateAcademyMedalCeremony(
  justClearedId: string,
  prevCompletedIds: string[]
): AcademyMedalPayload | null {
  const prevSet = new Set(prevCompletedIds);
  const nextSet = new Set([...prevCompletedIds, justClearedId]);
  const newlyCompleted = (ids: string[]) =>
    ids.includes(justClearedId) &&
    ids.every((id) => nextSet.has(id)) &&
    !ids.every((id) => prevSet.has(id));

  if (newlyCompleted(ACADEMY_SETS.ALL_MAIN)) {
    return {
      id: 'GRAND_ALL',
      badgeCode: 'GRAND MASTER // 全 20 主線制霸',
      title: '資安特勤局首席審判長金盾',
      subtitle: '資訊倫理 ✕ Scratch 程式設計 ✕ 資訊法律 ✕ M20 總決戰全數通關！',
      flavorText: '林嵐總指揮官親授最高榮譽金盾勳章，肯定你完整掌握八上資訊科技核心素養！',
      shieldTop: '#fef08a',
      shieldBottom: '#d97706',
      ribbonMain: '#4f46e5',
      ribbonShadow: '#312e81',
      glyph: '冠',
    };
  }

  if (justClearedId === 'M20') {
    return {
      id: 'M20_BOSS',
      badgeCode: 'FINAL BOSS CLEAR // 幽靈駭客 Zero 終結',
      title: '資安全面防衛英雄勳章',
      subtitle: '跨章節期末總決戰完美獲勝，成功瓦解跨國網軍危機！',
      flavorText: '你以嚴謹法條與防禦邏輯守住全校與公務系統安全，榮膺特勤局最高英雄徽章！',
      shieldTop: '#fde047',
      shieldBottom: '#ea580c',
      ribbonMain: '#dc2626',
      ribbonShadow: '#7f1d1d',
      glyph: '衛',
    };
  }

  if (newlyCompleted(ACADEMY_SETS.L01)) {
    return {
      id: 'L01',
      badgeCode: 'CHAPTER 1 CLEAR // 資訊倫理全制霸',
      title: '數位秩序守護者勳章',
      subtitle: '第一章《資訊倫理與素養》（M01～M04）全數破關！',
      flavorText: 'PAPA 四大原則、網路禮儀、合理使用與創用 CC 授權皆已銘記於心！',
      shieldTop: '#bae6fd',
      shieldBottom: '#2563eb',
      ribbonMain: '#1d4ed8',
      ribbonShadow: '#1e3a8a',
      glyph: '盾',
    };
  }

  if (newlyCompleted(ACADEMY_SETS.L02)) {
    return {
      id: 'L02',
      badgeCode: 'CHAPTER 2 CLEAR // Scratch 程式設計全制霸',
      title: 'Scratch 首席工程師勳章',
      subtitle: '第二章《進階程式設計》（M05～M14）全數破關！',
      flavorText: '清單、分身編號、戰車王與學園電子琴演算法全數完美實作！',
      shieldTop: '#a7f3d0',
      shieldBottom: '#059669',
      ribbonMain: '#047857',
      ribbonShadow: '#064e3b',
      glyph: '碼',
    };
  }

  if (newlyCompleted(ACADEMY_SETS.L03)) {
    return {
      id: 'L03',
      badgeCode: 'CHAPTER 3 CLEAR // 資訊科技法律全制霸',
      title: '鐵面無私審判長勳章',
      subtitle: '第三章《資訊科技與法律》（M15～M19）全數破關！',
      flavorText: '刑法電腦犯罪、著作權法、個資法與 AI 法規檢索皆已精準掌握！',
      shieldTop: '#fde68a',
      shieldBottom: '#d97706',
      ribbonMain: '#b45309',
      ribbonShadow: '#78350f',
      glyph: '法',
    };
  }

  if (newlyCompleted(ACADEMY_SETS.SIDE)) {
    return {
      id: 'SIDE_ALL',
      badgeCode: 'ALL SIDE QUESTS // 六大榮譽支線全征服',
      title: '榮譽支線全探索勳章',
      subtitle: 'S01～S06 進階挑戰全數完美收齊！',
      flavorText: '雙清單洗牌術、電子琴黑鍵跨空位與進階法規挑戰全數達標！',
      shieldTop: '#e9d5ff',
      shieldBottom: '#7c3aed',
      ribbonMain: '#6d28d9',
      ribbonShadow: '#4c1d95',
      glyph: '星',
    };
  }

  return null;
}

export const MedalCeremonyOverlay: React.FC<{
  medal: AcademyMedalPayload;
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
      className="fixed inset-0 z-[85] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 cursor-pointer overflow-hidden"
    >
      {/* Rotating Radiant Academy Sunburst */}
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
              fill={i % 2 === 0 ? '#fde047' : '#38bdf8'}
              transform={`rotate(${i * 22.5})`}
            />
          ))}
        </g>
      </svg>

      {/* Academy Crest Ceremony Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-lg rounded-3xl cyber-panel-gold p-6 sm:p-8 text-center shadow-2xl medal-unfurl overflow-hidden"
      >
        <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-blue-700 border border-amber-300 text-amber-200 text-xs font-black tracking-wider mb-4 shadow">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{medal.badgeCode}</span>
        </div>

        {/* Custom Multi-Layered SVG Academy Crest Shield Medal */}
        <div className="relative mx-auto w-40 h-44 flex items-center justify-center my-1">
          <svg
            viewBox="0 0 180 196"
            className="w-40 h-44 drop-shadow-[0_14px_24px_rgba(30,58,138,0.4)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`acadMedal_${medal.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={medal.shieldTop} />
                <stop offset="52%" stopColor="#ffffff" stopOpacity="0.92" />
                <stop offset="100%" stopColor={medal.shieldBottom} />
              </linearGradient>
              <clipPath id={`acadClip_${medal.id}`}>
                <path d="M90 18 L142 38 L136 98 C132 126 114 146 90 158 C66 146 48 126 44 98 L38 38 Z" />
              </clipPath>
            </defs>

            {/* Ceremonial Ribbons */}
            <polygon points="56,120 34,188 64,172 78,190 88,128" fill={medal.ribbonMain} stroke="#1e293b" strokeWidth="3" />
            <polygon points="124,120 146,188 116,172 102,190 92,128" fill={medal.ribbonShadow} stroke="#1e293b" strokeWidth="3" />

            {/* Laurel Wreath */}
            <path d="M32 106 C18 82, 20 50, 42 30" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
            <path d="M148 106 C162 82, 160 50, 138 30" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
            {[
              [24, 82, -30], [22, 62, -16], [30, 44, -4],
              [156, 82, 30], [158, 62, 16], [150, 44, 4],
            ].map(([lx, ly, rot], idx) => (
              <ellipse
                key={idx}
                cx={lx}
                cy={ly}
                rx="8"
                ry="4"
                fill="#fde047"
                stroke="#b45309"
                strokeWidth="1.5"
                transform={`rotate(${rot} ${lx} ${ly})`}
              />
            ))}

            {/* Academy Shield Medallion */}
            <path
              d="M90 14 L146 36 L140 100 C136 130 116 150 90 163 C64 150 44 130 40 100 L34 36 Z"
              fill="#1e3a8a"
              stroke="#fde047"
              strokeWidth="3.5"
            />
            <path
              d="M90 22 L138 41 L133 98 C129 124 112 141 90 153 C68 141 51 124 47 98 L42 41 Z"
              fill={`url(#acadMedal_${medal.id})`}
              stroke="#1e40af"
              strokeWidth="2.5"
            />
            <circle cx="90" cy="86" r="32" fill="#1e3a8a" stroke="#fde047" strokeWidth="2.5" />
            <text x="90" y="99" textAnchor="middle" fontSize="34" fontWeight="900" fill="#fef08a">
              {medal.glyph}
            </text>
            <text x="90" y="45" textAnchor="middle" fontSize="13" fill="#1e3a8a" fontWeight="900">
              ★ ★ ★
            </text>

            {/* Foil Sheen Sweep */}
            <g clipPath={`url(#acadClip_${medal.id})`}>
              <rect
                x="10"
                y="14"
                width="36"
                height="155"
                fill="rgba(255,255,255,0.58)"
                className="medal-sheen-sweep"
              />
            </g>
          </svg>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-wide mt-1">
          {medal.title}
        </h2>
        <p className="text-sm font-extrabold text-blue-700 mt-1.5">{medal.subtitle}</p>
        <p className="text-xs sm:text-sm text-slate-600 font-medium mt-2 leading-relaxed">
          {medal.flavorText}
        </p>

        <div className="mt-4 inline-flex items-center gap-3 px-4 py-1.5 rounded-xl bg-amber-50 border-2 border-amber-300">
          <span className="text-sm font-black text-slate-800">本關成績 {score} 分</span>
          <span className="text-lg text-amber-500 tracking-widest">
            {'★'.repeat(stars)}
            {'☆'.repeat(3 - stars)}
          </span>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={onDismiss}
            className="game-btn-primary px-7 py-2.5 font-black text-sm sm:text-base cursor-pointer"
          >
            🏅 領取特勤榮譽勳章
          </button>
        </div>
      </div>
    </div>
  );
};
