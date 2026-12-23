import { useEffect } from 'react';

const EDGE = 140; // px from the top/bottom of the window where scrolling starts
const MIN_SPEED = 8; // px per frame as soon as the pointer enters that zone
const MAX_SPEED = 40; // px per frame, reached at the very edge

// The page uses `scroll-behavior: smooth`, which would restart an animation every frame, so scroll instantly.
const scrollBy = (dy) => window.scrollBy({ top: Math.round(dy), left: 0, behavior: 'instant' });

/** While `active` (a drag is in progress), scroll the page when the pointer is near the top or bottom edge. */
export function useDragAutoScroll(active) {
  useEffect(() => {
    if (!active) return undefined;
    let y = null;
    let raf = 0;
    const onOver = (e) => { y = e.clientY; };
    const tick = () => {
      if (y != null) {
        const h = window.innerHeight;
        const speed = (depth) => MIN_SPEED + Math.min(1, Math.max(0, depth / EDGE)) * (MAX_SPEED - MIN_SPEED);
        if (y < EDGE) scrollBy(-speed(EDGE - y));
        else if (y > h - EDGE) scrollBy(speed(y - (h - EDGE)));
      }
      raf = requestAnimationFrame(tick);
    };
    document.addEventListener('dragover', onOver, true);
    raf = requestAnimationFrame(tick);
    return () => {
      document.removeEventListener('dragover', onOver, true);
      cancelAnimationFrame(raf);
    };
  }, [active]);
}
