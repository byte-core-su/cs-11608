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
