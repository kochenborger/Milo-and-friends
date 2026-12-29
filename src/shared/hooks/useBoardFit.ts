import { useEffect, useState } from 'react';

export interface BoardFitResult {
  width: number;
  height: number;
}

/**
 * Measures a flex-1 min-h-0 game container with ResizeObserver and returns the
 * largest pixel width/height preserving `aspectCols / aspectRows` so game
 * boards never trigger scrolling or overflow on any screen ratio.
 */
export function useBoardFit(
  ref: React.RefObject<HTMLElement | null>,
  aspectCols: number,
  aspectRows: number,
  padX = 8,
  padY = 8,
  maxWidth = 600,
  enabled = true
): BoardFitResult {
  const [size, setSize] = useState<BoardFitResult>({ width: 0, height: 0 });

  useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (!el || aspectCols <= 0 || aspectRows <= 0) return;

    const compute = () => {
      const rect = el.getBoundingClientRect();
      const availW = Math.max(0, Math.min(rect.width - padX, maxWidth));
      const availH = Math.max(0, rect.height - padY);
      if (availW <= 0 || availH <= 0) return;

      const ratio = aspectCols / aspectRows;
      let width = availW;
      let height = width / ratio;
      if (height > availH) {
        height = availH;
        width = height * ratio;
      }

      const nextW = Math.floor(width);
      const nextH = Math.floor(height);
      setSize((prev) =>
        prev.width === nextW && prev.height === nextH
          ? prev
          : { width: nextW, height: nextH }
      );
    };

    compute();
    const raf = typeof window !== 'undefined' ? window.requestAnimationFrame(compute) : 0;

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', compute);
      return () => {
        if (raf) window.cancelAnimationFrame(raf);
        window.removeEventListener('resize', compute);
      };
    }

    const observer = new ResizeObserver(compute);
    observer.observe(el);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [ref, aspectCols, aspectRows, padX, padY, maxWidth, enabled]);

  return size;
}
