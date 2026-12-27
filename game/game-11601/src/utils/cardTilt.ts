import React from 'react';

/**
 * Lightweight Balatro-style 3D tilt + dynamic foil spotlight pointer handlers.
 * Sets CSS custom properties (--tilt-x, --tilt-y, --glare-x, --glare-y) on the element
 * without triggering React re-renders or interfering with pointerdown drag handlers.
 */
export function handleFoilPointerMove(e: React.PointerEvent<HTMLElement>): void {
  if (e.pointerType === 'touch') return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const px = (e.clientX - rect.left) / rect.width;
  const py = (e.clientY - rect.top) / rect.height;
  const tiltY = ((px - 0.5) * 9).toFixed(2);
  const tiltX = ((0.5 - py) * 7).toFixed(2);

  el.style.setProperty('--tilt-x', `${tiltX}deg`);
  el.style.setProperty('--tilt-y', `${tiltY}deg`);
  el.style.setProperty('--glare-x', `${Math.round(px * 100)}%`);
  el.style.setProperty('--glare-y', `${Math.round(py * 100)}%`);
}

export function handleFoilPointerLeave(e: React.PointerEvent<HTMLElement>): void {
  const el = e.currentTarget;
  el.style.setProperty('--tilt-x', '0deg');
  el.style.setProperty('--tilt-y', '0deg');
  el.style.setProperty('--glare-x', '50%');
  el.style.setProperty('--glare-y', '50%');
}
