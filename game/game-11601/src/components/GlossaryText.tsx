import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, X } from 'lucide-react';
import { GLOSSARY_MAP, GLOSSARY_REGEX, GlossaryEntry } from '../data/glossary';
import { soundEngine } from '../utils/sound';

interface GlossaryTextProps {
  text: string;
  className?: string;
}

const CAT_BADGE: Record<GlossaryEntry['category'], string> = {
  倫理: 'bg-sky-100 text-sky-800 border-sky-300',
  程式: 'bg-amber-100 text-amber-800 border-amber-300',
  法律: 'bg-indigo-100 text-indigo-800 border-indigo-300',
};

/**
 * 自動偵測文字中的八年級課本專有名詞，點擊（或觸控點一下）彈出 1 句白話翻譯氣泡，
 * 不跳離答題畫面、也不劇透題目答案。
 */
export const GlossaryText: React.FC<GlossaryTextProps> = ({ text, className }) => {
  const [activeEntry, setActiveEntry] = useState<GlossaryEntry | null>(null);
  const containerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!activeEntry) return;
    const onOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActiveEntry(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveEntry(null);
    };
    window.addEventListener('pointerdown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [activeEntry]);

  const parts = text.split(GLOSSARY_REGEX);
  const seen = new Set<string>();

  return (
    <span ref={containerRef} className={`relative ${className || ''}`}>
      {parts.map((part, idx) => {
        const entry = GLOSSARY_MAP.get(part);
        // Only highlight first occurrence of each term per block so text stays clean & readable
        if (!entry || seen.has(part)) {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }
        seen.add(part);
        const isOpen = activeEntry?.term === entry.term;
        return (
          <span
            key={idx}
            role="button"
            tabIndex={0}
            title={`點擊查看「${entry.term}」白話解釋`}
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playSfx('select', 0.35);
              setActiveEntry(isOpen ? null : entry);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                soundEngine.playSfx('select', 0.35);
                setActiveEntry(isOpen ? null : entry);
              }
            }}
            className={`inline cursor-pointer rounded px-0.5 font-extrabold underline decoration-dotted decoration-2 underline-offset-4 transition ${
              isOpen
                ? 'bg-amber-200/90 text-slate-950 decoration-amber-600'
                : 'text-blue-700 decoration-blue-400 hover:bg-blue-100/80'
            }`}
          >
            {part}
          </span>
        );
      })}

      {activeEntry && (
        <span
          onClick={(e) => e.stopPropagation()}
          className="block mt-2 p-2.5 rounded-xl bg-white border-2 border-blue-400 shadow-lg text-left text-xs text-slate-700 font-medium leading-relaxed"
        >
          <span className="flex items-center justify-between gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 font-black text-blue-900">
              <BookOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>白話小百科：{activeEntry.term}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full border text-[10px] font-extrabold ${CAT_BADGE[activeEntry.category]}`}
              >
                {activeEntry.category}
              </span>
            </span>
            <button
              type="button"
              aria-label="關閉白話提示"
              onClick={(e) => {
                e.stopPropagation();
                setActiveEntry(null);
              }}
              className="p-0.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
          <span className="block">{activeEntry.plainDesc}</span>
        </span>
      )}
    </span>
  );
};
