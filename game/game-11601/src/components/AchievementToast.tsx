import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { AchievementDef } from '../data/achievements';

interface AchievementToastProps {
  achievement: AchievementDef | null;
  onDismiss: () => void;
}

const TIER_STYLES: Record<AchievementDef['tier'], string> = {
  bronze: 'from-amber-700 to-orange-500 border-amber-300',
  silver: 'from-slate-500 to-sky-500 border-sky-200',
  gold: 'from-amber-400 to-yellow-500 border-yellow-200',
  legend: 'from-blue-600 via-indigo-600 to-amber-400 border-amber-300',
};

export const AchievementToast: React.FC<AchievementToastProps> = ({
  achievement,
  onDismiss,
}) => {
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] pointer-events-none px-3 max-w-full">
      <AnimatePresence>
        {achievement && (
          <motion.button
            key={achievement.id}
            type="button"
            onClick={onDismiss}
            initial={{ y: -64, opacity: 0, scale: 0.92 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -48, opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            title="點擊關閉通知"
            className="pointer-events-auto text-left flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-slate-900/95 text-white border-2 border-amber-400 shadow-[0_14px_40px_rgba(37,99,235,0.45)] max-w-sm cursor-pointer overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-amber-400/15 via-transparent to-blue-500/15 pointer-events-none" />
            <div
              className={`w-12 h-12 rounded-xl bg-gradient-to-br ${TIER_STYLES[achievement.tier]} border-2 flex items-center justify-center text-2xl shrink-0 shadow-lg`}
            >
              {achievement.icon}
            </div>
            <div className="relative z-10 min-w-0">
              <div className="text-[10px] font-black tracking-widest uppercase text-amber-300 flex items-center gap-1">
                <Trophy className="w-3 h-3" />
                ACHIEVEMENT UNLOCKED // 成就解鎖
              </div>
              <div className="text-sm font-black text-white truncate mt-0.5">
                {achievement.title}
              </div>
              <div className="text-[11px] text-slate-300 leading-snug">
                {achievement.description}
              </div>
            </div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
