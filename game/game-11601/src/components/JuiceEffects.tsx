import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Flame, Sparkles, Zap } from 'lucide-react';
import { AgentRankInfo, AvatarFrameDef } from '../data/cosmetics';

export interface FloatingScorePop {
  id: number;
  text: string;
  subtext?: string;
  tone: 'blue' | 'gold' | 'emerald' | 'crimson' | 'rainbow';
}

const POP_STYLE: Record<FloatingScorePop['tone'], string> = {
  blue: 'from-blue-600 to-sky-400 border-white text-white',
  gold: 'from-amber-400 via-yellow-300 to-orange-400 border-white text-slate-950',
  emerald: 'from-emerald-500 to-teal-400 border-white text-white',
  crimson: 'from-rose-600 to-red-500 border-rose-200 text-white',
  rainbow: 'from-blue-600 via-fuchsia-500 to-amber-400 border-yellow-200 text-white',
};

/**
 * Balatro / Peggle inspired floating score & combo popups
 */
export const FloatingScoreLayer: React.FC<{ pops: FloatingScorePop[] }> = ({ pops }) => {
  return (
    <div
      aria-live="polite"
      className="fixed inset-x-0 top-24 z-[74] pointer-events-none flex flex-col items-center gap-2 px-4"
    >
      <AnimatePresence>
        {pops.map((pop) => (
          <motion.div
            key={pop.id}
            initial={{ opacity: 0, y: 24, scale: 0.6, rotate: -4 }}
            animate={{ opacity: 1, y: -12, scale: 1.08, rotate: 0 }}
            exit={{ opacity: 0, y: -56, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            className={`px-5 py-2 rounded-2xl border-2 bg-gradient-to-r ${POP_STYLE[pop.tone]} shadow-[0_12px_30px_rgba(15,23,42,0.28)] flex items-center gap-2`}
          >
            <span className="text-lg sm:text-xl font-black italic tracking-wider drop-shadow-xs">
              {pop.text}
            </span>
            {pop.subtext && (
              <span className="text-xs font-extrabold opacity-95">{pop.subtext}</span>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

/**
 * Crisp Hit-Stop Comic Impact Flash (150ms radial burst on verdict break / clear)
 */
export const HitStopFlash: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[73] pointer-events-none hitstop-burst"
    />
  );
};

/**
 * Live Combo Pill displayed in MissionRunner HUD
 */
export const ComboGaugePill: React.FC<{ combo: number }> = ({ combo }) => {
  if (combo <= 0) return null;
  const isFever = combo >= 3;
  const isHot = combo === 2;

  return (
    <motion.div
      key={combo}
      initial={{ scale: 0.72, rotate: -6 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 460, damping: 18 }}
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border-2 text-xs font-black tracking-wide shadow-sm ${
        isFever
          ? 'bg-gradient-to-r from-blue-600 via-fuchsia-500 to-amber-400 border-amber-200 text-white animate-pulse'
          : isHot
          ? 'bg-gradient-to-r from-amber-400 to-orange-400 border-amber-200 text-slate-950'
          : 'bg-sky-100 border-sky-300 text-sky-900'
      }`}
      title="連續正確答題連擊倍率（失誤會歸零）"
    >
      {isFever ? (
        <Zap className="w-3.5 h-3.5 fill-yellow-200 text-yellow-200" />
      ) : (
        <Flame className={`w-3.5 h-3.5 ${isHot ? 'fill-rose-600 text-rose-700' : 'text-blue-600'}`} />
      )}
      <span>
        {isFever ? `${combo}× FEVER!!` : `${combo}× COMBO`}
      </span>
    </motion.div>
  );
};

/**
 * Zero-Penalty Speed Bonus Bar (rewards quick & accurate clears with S+ rank, never deducts base score)
 */
export const SpeedBonusBar: React.FC<{
  stepElapsedSec: number;
  targetSec?: number;
}> = ({ stepElapsedSec, targetSec = 45 }) => {
  const remaining = Math.max(0, targetSec - stepElapsedSec);
  const pct = Math.max(0, Math.min(100, Math.round((remaining / targetSec) * 100)));
  const active = remaining > 0;

  return (
    <div className="px-3.5 py-2 rounded-2xl bg-white/90 border-2 border-blue-200/90 shadow-xs flex items-center gap-3">
      <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-black whitespace-nowrap">
        <Zap
          className={`w-3.5 h-3.5 ${
            active ? 'fill-amber-400 text-amber-500 animate-pulse' : 'text-slate-400'
          }`}
        />
        <span className={active ? 'text-blue-800' : 'text-slate-500'}>
          {active ? `速攻加分窗口 ${remaining}s` : '穩定推理模式（不扣基本分）'}
        </span>
      </div>

      <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          style={{ width: `${pct}%` }}
          className={`h-full rounded-full transition-all duration-700 ${
            pct > 50
              ? 'bg-gradient-to-r from-blue-500 via-sky-400 to-amber-400'
              : pct > 20
              ? 'bg-gradient-to-r from-amber-400 to-orange-500'
              : 'bg-rose-400'
          }`}
        />
      </div>

      <span
        className={`text-[10px] sm:text-[11px] font-black px-2 py-0.5 rounded-full whitespace-nowrap ${
          active
            ? 'bg-amber-100 text-amber-800 border border-amber-300'
            : 'bg-slate-100 text-slate-500'
        }`}
      >
        {active ? '達標享 S+ 評價' : '穩紮穩打'}
      </span>
    </div>
  );
};

/**
 * Celebratory Agent Rank-Up & Unlocked Frame Ceremony Modal
 */
export interface RankUpPayload {
  prevRank?: AgentRankInfo;
  newRank?: AgentRankInfo;
  unlockedFrames: AvatarFrameDef[];
}

export const RankUpModal: React.FC<{
  payload: RankUpPayload | null;
  onDismiss: () => void;
}> = ({ payload, onDismiss }) => {
  useEffect(() => {
    if (!payload) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') onDismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [payload, onDismiss]);

  return (
    <AnimatePresence>
      {payload && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="探員晉升與限定外觀解鎖"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onDismiss}
          className="fixed inset-0 z-[85] bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
        >
          <motion.div
            initial={{ scale: 0.82, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-md w-full rounded-3xl border-4 border-amber-300 bg-gradient-to-b from-blue-700 via-indigo-800 to-slate-900 text-white p-6 sm:p-7 text-center shadow-[0_24px_70px_rgba(37,99,235,0.55)] overflow-hidden"
          >
            <div className="cutin-speedlines absolute inset-0 opacity-20 pointer-events-none" />

            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black tracking-[0.2em] uppercase shadow">
                <Sparkles className="w-3.5 h-3.5" />
                {payload.newRank ? 'AGENT RANK UP!!' : 'COSMETIC UNLOCKED!!'}
              </div>

              {payload.newRank && (
                <div className="space-y-2">
                  <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-500 border-4 border-white shadow-xl flex items-center justify-center text-slate-950">
                    <span className="text-4xl font-black italic">{payload.newRank.tier}</span>
                  </div>
                  <h3 className="text-2xl font-black tracking-wide">
                    探員段位晉升！
                  </h3>
                  <div className="text-sm font-extrabold text-amber-200 flex items-center justify-center gap-2">
                    {payload.prevRank && (
                      <span className="opacity-70 line-through">{payload.prevRank.shortTitle}</span>
                    )}
                    {payload.prevRank && <span>➔</span>}
                    <span className="text-base text-amber-300">{payload.newRank.title}</span>
                  </div>
                </div>
              )}

              {payload.unlockedFrames.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-white/10 border border-white/25 space-y-2">
                  <div className="text-xs font-black text-amber-300 flex items-center justify-center gap-1.5">
                    <Award className="w-4 h-4" />
                    解鎖全新限定頭像邊框！
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {payload.unlockedFrames.map((fr) => (
                      <span
                        key={fr.id}
                        className="px-3 py-1 rounded-xl bg-white text-slate-900 text-xs font-black shadow"
                      >
                        ✨ {fr.name}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-sky-200 font-medium">
                    回到大廳點選左上角頭像即可立即裝配，並同步印上結業證書！
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={onDismiss}
                className="game-btn-secondary w-full py-3 font-black text-sm tracking-wider cursor-pointer"
              >
                收下榮譽，繼續出擊！
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
