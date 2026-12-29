import { useEffect, useState } from 'react';

export interface BoardFitResult {
  width: number;
  height: number;
}

/**
 * Measures a flex-1 min-h-0 game container with ResizeObserver + visualViewport
 * listeners and returns the largest pixel width/height preserving
 * `aspectCols / aspectRows` so game boards never trigger scrolling or overflow
 * on native apps OR mobile/tablet browsers (portrait and landscape).
 */
export function useBoardFit(
  ref: React.RefObject<HTMLElement | null>,
  aspectCols: number,
  aspectRows: number,
  padX = 12,
  padY = 12,
  maxWidth = 680,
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
    const raf1 = typeof window !== 'undefined' ? window.requestAnimationFrame(compute) : 0;
    const settleTimer =
      typeof window !== 'undefined' ? window.setTimeout(compute, 140) : 0;

    const onViewportChange = () => {
      compute();
      window.requestAnimationFrame(compute);
    };

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(compute) : null;
    observer?.observe(el);

    window.addEventListener('resize', onViewportChange);
    window.addEventListener('orientationchange', onViewportChange);
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    vv?.addEventListener('resize', onViewportChange);
    vv?.addEventListener('scroll', onViewportChange);

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (settleTimer) window.clearTimeout(settleTimer);
      observer?.disconnect();
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
      vv?.removeEventListener('resize', onViewportChange);
      vv?.removeEventListener('scroll', onViewportChange);
    };
  }, [ref, aspectCols, aspectRows, padX, padY, maxWidth, enabled]);

  return size;
}
