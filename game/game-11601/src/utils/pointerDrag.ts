import type { PointerEvent as ReactPointerEvent } from 'react';

/**
 * 滑鼠／觸控／觸控筆共用的拖曳工具。
 * 按下後移動超過 6px 才算拖曳；沒有移動就維持原本的「點選」行為，所以點選操作永遠可用。
 */
export interface PointerDragOptions {
  /** 跟著游標移動的文字 */
  label: string;
  /** 可放置目標的 CSS 選擇器 */
  selector: string;
  /** 這個目標能不能放（不能放的不會亮起） */
  accepts?: (el: HTMLElement) => boolean;
  onStart?: () => void;
  onDrop: (el: HTMLElement) => void;
  /** 放在空白處或不相容的目標 */
  onMiss?: () => void;
}

const DRAG_THRESHOLD = 6;
const SNAP_DISTANCE = 44;
let dragActive = false;

function scrollParentOf(el: HTMLElement): HTMLElement | null {
  let node = el.parentElement;
  while (node) {
    const style = getComputedStyle(node);
    if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 4) return node;
    node = node.parentElement;
  }
  return null;
}

export function startPointerDrag(e: ReactPointerEvent<HTMLElement>, opts: PointerDragOptions): void {
  if (dragActive || (e.pointerType === 'mouse' && e.button !== 0)) return;

  const pointerId = e.pointerId;
  const startX = e.clientX;
  const startY = e.clientY;
  const source = e.currentTarget;
  let ghost: HTMLDivElement | null = null;
  let targets: HTMLElement[] = [];
  let hovered: HTMLElement | null = null;
  let lastX = startX;
  let lastY = startY;
  let scrollRaf = 0;
  dragActive = true;

  const findTarget = (x: number, y: number): HTMLElement | null => {
    const direct = document.elementFromPoint(x, y)?.closest<HTMLElement>(opts.selector) ?? null;
    if (direct && targets.includes(direct)) return direct;
    // 吸附：手指或游標只差一點點時，自動對到最近的空格
    let best: HTMLElement | null = null;
    let bestDist = SNAP_DISTANCE;
    for (const t of targets) {
      const r = t.getBoundingClientRect();
      const dx = Math.max(r.left - x, 0, x - r.right);
      const dy = Math.max(r.top - y, 0, y - r.bottom);
      const d = Math.hypot(dx, dy);
      if (d < bestDist) {
        best = t;
        bestDist = d;
      }
    }
    return best;
  };

  const setHovered = (next: HTMLElement | null) => {
    if (hovered === next) return;
    hovered?.classList.remove('drop-hover');
    next?.classList.add('drop-hover');
    hovered = next;
  };

  const autoScroll = () => {
    scrollRaf = 0;
    if (!ghost) return;
    const box = targets[0] ? scrollParentOf(targets[0]) : null;
    const top = box ? box.getBoundingClientRect().top : 0;
    const bottom = box ? box.getBoundingClientRect().bottom : window.innerHeight;
    let dy = 0;
    if (lastY < top + 48) dy = -9;
    else if (lastY > bottom - 48 && lastY < bottom + 12) dy = 9;
    if (dy) {
      (box ?? document.scrollingElement ?? document.documentElement).scrollBy(0, dy);
      setHovered(findTarget(lastX, lastY));
    }
    scrollRaf = requestAnimationFrame(autoScroll);
  };

  const begin = () => {
    opts.onStart?.();
    ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    ghost.textContent = opts.label;
    document.body.appendChild(ghost);
    document.body.classList.add('is-dragging');
    source.classList.add('drag-source');
    targets = Array.from(document.querySelectorAll<HTMLElement>(opts.selector)).filter(
      (t) => !opts.accepts || opts.accepts(t)
    );
    targets.forEach((t) => t.classList.add('drop-ok'));
    scrollRaf = requestAnimationFrame(autoScroll);
  };

  const cleanup = () => {
    dragActive = false;
    if (scrollRaf) cancelAnimationFrame(scrollRaf);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('blur', cleanup);
    targets.forEach((t) => t.classList.remove('drop-ok', 'drop-hover'));
    document.body.classList.remove('is-dragging');
    source.classList.remove('drag-source');
    ghost?.remove();
    ghost = null;
  };

  function onMove(ev: PointerEvent) {
    if (ev.pointerId !== pointerId) return;
    lastX = ev.clientX;
    lastY = ev.clientY;
    if (!ghost) {
      if (Math.hypot(lastX - startX, lastY - startY) < DRAG_THRESHOLD) return;
      begin();
    }
    ev.preventDefault();
    ghost!.style.transform = `translate(${lastX}px, ${lastY}px) translate(-50%, -115%) rotate(-2deg)`;
    setHovered(findTarget(lastX, lastY));
  }

  function onUp(ev: PointerEvent) {
    if (ev.pointerId !== pointerId) return;
    const wasDragging = Boolean(ghost);
    const target = wasDragging ? findTarget(ev.clientX, ev.clientY) : null;
    cleanup();
    if (!wasDragging) return;
    // 拖曳結束後瀏覽器仍可能送出 click，攔下來避免重複觸發點選
    const swallow = (ce: MouseEvent) => {
      ce.stopPropagation();
      ce.preventDefault();
    };
    window.addEventListener('click', swallow, true);
    window.setTimeout(() => window.removeEventListener('click', swallow, true), 0);
    if (target) opts.onDrop(target);
    else opts.onMiss?.();
  }

  function onCancel(ev: PointerEvent) {
    if (ev.pointerId === pointerId) cleanup();
  }

  window.addEventListener('pointermove', onMove, { passive: false });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onCancel);
  window.addEventListener('blur', cleanup);
}
