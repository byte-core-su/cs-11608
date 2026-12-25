import React, { useEffect, useRef, useState } from 'react';
import { Eraser, PenLine, X } from 'lucide-react';

/** 草稿紙：直接在題目上寫算式、做記號。收起後筆跡會留著，換關才清空。 */
export const DraftPad: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const [color, setColor] = useState('#1d4ed8');

  // 視窗大小改變時保留已經畫好的內容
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
    <div className={`absolute inset-0 z-30 ${open ? '' : 'hidden'}`} data-testid="draft-pad">
      <canvas
        ref={canvasRef}
        aria-label="草稿紙"
        className="absolute inset-0 w-full h-full bg-[#fffdf5]/45 cursor-crosshair touch-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          lastRef.current = point(e);
          draw(e);
        }}
        onPointerMove={draw}
        onPointerUp={() => (lastRef.current = null)}
        onPointerCancel={() => (lastRef.current = null)}
      />
      <div className="absolute top-2 right-2 flex gap-1.5 p-1.5 rounded-xl bg-[#3c210f] border-2 border-[#d9a066]">
        {[
          { c: '#1d4ed8', name: '藍筆' },
          { c: '#dc2626', name: '紅筆' },
        ].map((p) => (
          <button
            key={p.c}
            type="button"
            aria-label={p.name}
            aria-pressed={color === p.c}
            onClick={() => setColor(p.c)}
            className={`w-10 h-10 rounded-lg flex items-center justify-center cursor-pointer text-white ${
              color === p.c ? 'ring-3 ring-[#fde68a]' : 'opacity-70'
            }`}
            style={{ background: p.c }}
          >
            <PenLine className="w-4 h-4" />
          </button>
        ))}
        <button type="button" onClick={clear} className="puzzle-tool">
          <Eraser className="w-4 h-4" />
          擦掉
        </button>
        <button type="button" onClick={onClose} className="puzzle-tool">
          <X className="w-4 h-4" />
          收起
        </button>
      </div>
    </div>
  );
};
