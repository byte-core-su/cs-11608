import React, { useEffect, useRef, useState } from 'react';
import { Eraser, PenLine, X } from 'lucide-react';

/** 互動草稿紙：可直接在 Scratch 積木或推理法庭畫面上圈選、列算式；收起保留筆跡，換步驟清空。 */
export const DraftPad: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const [color, setColor] = useState('#2563eb');

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fit = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h || (canvas.width === w && canvas.height === h)) return;
      const old = document.createElement('canvas');
      old.width = canvas.width;
      old.height = canvas.height;
      old.getContext('2d')?.drawImage(canvas, 0, 0);
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d')?.drawImage(old, 0, 0);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [open]);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const from = lastRef.current;
    const ctx = canvasRef.current?.getContext('2d');
    if (!from || !ctx) return;
    const to = point(e);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    lastRef.current = to;
  };

  const clear = () => {
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div
      className={`fixed inset-0 z-40 ${open ? '' : 'hidden'}`}
      data-testid="draft-pad"
      role="region"
      aria-label="互動草稿紙"
    >
      <canvas
        ref={canvasRef}
        aria-label="草稿紙畫布"
        className="absolute inset-0 w-full h-full bg-white/45 cursor-crosshair touch-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          lastRef.current = point(e);
          draw(e);
        }}
        onPointerMove={draw}
        onPointerUp={() => (lastRef.current = null)}
        onPointerCancel={() => (lastRef.current = null)}
      />
      <div className="fixed top-4 right-4 z-50 flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900/95 border-2 border-blue-400 shadow-2xl">
        {[
          { c: '#2563eb', name: '藍筆' },
          { c: '#e11d48', name: '紅筆' },
          { c: '#059669', name: '綠筆' },
        ].map((p) => (
          <button
            key={p.c}
            type="button"
            aria-label={p.name}
            aria-pressed={color === p.c}
            onClick={() => setColor(p.c)}
            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer text-white transition ${
              color === p.c ? 'ring-3 ring-amber-300 scale-105' : 'opacity-70 hover:opacity-100'
            }`}
            style={{ background: p.c }}
          >
            <PenLine className="w-4 h-4" />
          </button>
        ))}
        <button
          type="button"
          onClick={clear}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-black cursor-pointer"
        >
          <Eraser className="w-4 h-4" />
          擦掉
        </button>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black cursor-pointer"
        >
          <X className="w-4 h-4" />
          收起
        </button>
      </div>
    </div>
  );
};
