import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Footprints, Pause, Play, RotateCcw } from 'lucide-react';
import type { AlgoTraceFrame } from '../utils/programSim';

/**
 * 單步執行追蹤器 + Scratch 3.0 橘色即時變數監視窗（可選展開，絕不阻擋快速作答）
 */
export const StepTraceViewer: React.FC<{
  title: string;
  frames: AlgoTraceFrame[];
  defaultOpen?: boolean;
}> = ({ title, frames, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setIdx(frames.length > 0 ? frames.length - 1 : 0);
    setPlaying(false);
  }, [frames]);

  useEffect(() => {
    if (!playing || !open) return;
    if (idx >= frames.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setIdx((i) => Math.min(frames.length - 1, i + 1));
    }, 620);
    return () => window.clearTimeout(timer);
  }, [playing, open, idx, frames.length]);

  if (frames.length === 0) return null;
  const frame = frames[Math.min(idx, frames.length - 1)];

  return (
    <div
      data-testid="step-trace-viewer"
      className="rounded-xl bg-[#fff8eb] border-2 border-[#d97706]/60 p-3 space-y-2.5 text-xs shadow-xs"
    >
      {/* Compact Scratch Orange Variable Monitor Bar (always visible once run!) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-extrabold text-[#92400e] flex items-center gap-1 mr-1">
            <Footprints className="w-3.5 h-3.5 text-[#d97706]" />
            {title}
          </span>
          {frame.vars.map((v) => (
            <span
              key={v.name}
              className="inline-flex items-center gap-1.5 pl-2 pr-1 py-0.5 rounded-md bg-[#e8eef7] border border-[#b6c4d6] text-[#1e293b] font-bold shadow-2xs"
            >
              <span className="text-[11px]">{v.name}</span>
              <span className="px-1.5 py-0.2 rounded bg-[#FF8C1A] text-white font-mono font-black text-[11px]">
                {v.value}
              </span>
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            if (!open) {
              setIdx(0);
              setPlaying(false);
            }
            setOpen((o) => !o);
          }}
          className="px-2.5 py-1 rounded-lg bg-[#4e2c1a] hover:bg-[#6b3e26] text-[#fef3c7] font-extrabold text-[11px] cursor-pointer shrink-0"
        >
          {open ? '▲ 收合單步追蹤' : `👣 一步一步看過程（共 ${frames.length} 步）`}
        </button>
      </div>

      {open && (
        <div className="pt-2 border-t border-[#e7cba4] space-y-2.5">
          {/* Action Description */}
          <div
            className={`p-2 rounded-lg font-bold border ${
              frame.status === 'error'
                ? 'bg-[#fee2e2] border-[#dc2626] text-[#7f1d1d]'
                : frame.status === 'done' || frame.status === 'hit'
                ? 'bg-[#dcfce7] border-[#16a34a] text-[#14532d]'
                : 'bg-white border-[#d9a066] text-[#3b2314]'
            }`}
          >
            <span className="font-mono text-[11px] opacity-75 mr-1.5">
              [{idx + 1}/{frames.length}]
            </span>
            {frame.action}
          </div>

          {/* Scratch List Monitors */}
          <div className="grid sm:grid-cols-2 gap-2">
            {frame.raw && (
              <div className="p-2 rounded-lg bg-[#e8eef7] border border-[#b6c4d6]">
                <div className="text-[11px] font-black text-[#334155] mb-1">
                  原始資料（長度 {frame.raw.length}）
                </div>
                <div className="flex flex-wrap gap-1">
                  {frame.raw.length === 0 ? (
                    <span className="text-[11px] text-slate-500 italic">(empty)</span>
                  ) : (
                    frame.raw.map((val, i) => {
                      const pos1 = i + 1;
                      const hi = frame.highlightRawIdx === pos1;
                      return (
                        <span
                          key={`${pos1}-${val}`}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono font-bold text-[11px] ${
                            hi
                              ? 'bg-[#dc2626] text-white ring-2 ring-[#fde047] scale-105'
                              : 'bg-[#FF661A] text-white'
                          }`}
                        >
                          <span className="opacity-75 text-[10px]">#{pos1}</span>
                          <span>{val === '' ? '空' : val}</span>
                        </span>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {frame.sorted && (
              <div className="p-2 rounded-lg bg-[#e8eef7] border border-[#b6c4d6]">
                <div className="text-[11px] font-black text-[#334155] mb-1">
                  已排序資料（長度 {frame.sorted.length}）
                </div>
                <div className="flex flex-wrap gap-1">
                  {frame.sorted.length === 0 ? (
                    <span className="text-[11px] text-slate-500 italic">(empty)</span>
                  ) : (
                    frame.sorted.map((val, i) => {
                      const pos1 = i + 1;
                      const hi = frame.highlightSortedIdx === pos1;
                      return (
                        <span
                          key={`${pos1}-${val}`}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono font-bold text-[11px] ${
                            hi
                              ? 'bg-[#15803d] text-white ring-2 ring-[#fde047] scale-105'
                              : 'bg-[#FF661A] text-white'
                          }`}
                        >
                          <span className="opacity-75 text-[10px]">#{pos1}</span>
                          <span>{val === '' ? '空' : val}</span>
                        </span>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Step Playback Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setIdx(0);
                }}
                disabled={idx === 0}
                className="px-2 py-1 rounded-lg bg-white border border-[#b88b58] text-[#4e2c1a] font-bold disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重頭
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setIdx((i) => Math.max(0, i - 1));
                }}
                disabled={idx === 0}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#b88b58] text-[#4e2c1a] font-bold disabled:opacity-40 cursor-pointer flex items-center gap-0.5"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                上一步
              </button>
              <button
                type="button"
                onClick={() => {
                  if (idx >= frames.length - 1) setIdx(0);
                  setPlaying((p) => !p);
                }}
                className="px-3 py-1 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white font-extrabold cursor-pointer flex items-center gap-1"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? '暫停' : '自動播放'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setIdx((i) => Math.min(frames.length - 1, i + 1));
                }}
                disabled={idx >= frames.length - 1}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#b88b58] text-[#4e2c1a] font-bold disabled:opacity-40 cursor-pointer flex items-center gap-0.5"
              >
                下一步
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <span className="font-mono text-[11px] font-bold text-[#78350f]">
              步驟 {idx + 1} / {frames.length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
