import { useLayoutEffect, type RefObject } from 'react';

// Use the unmoving hit area, not the artwork that rises inside it. A sweep
// should pass silently, even if it crosses a dozen narrow spines.
export function useAlbumIntent(root: RefObject<HTMLDivElement | null>, active: boolean, index: number) {
  useLayoutEffect(() => {
    const strip = root.current;
    if (!strip || !active || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let target: HTMLElement | null = null;
    let timer = 0;
    let x = 0;
    let y = 0;
    let blockedUntil = 0;
    function clear() {
      clearTimeout(timer);
      if (target) delete target.dataset.preview;
      target = null;
    }
    function block() {
      clear();
      blockedUntil = performance.now() + 95;
    }
    function move(e: PointerEvent) {
      if (
        e.pointerType !== 'mouse' ||
        e.buttons ||
        !strip ||
        strip.dataset.moving ||
        performance.now() < blockedUntil
      )
        return;
      const tile = (e.target as Element).closest<HTMLElement>('.cover-slot, .shelf-cell');
      if (tile === target && (tile?.dataset.preview || Math.hypot(e.clientX - x, e.clientY - y) < 6)) return;
      clear();
      if (!tile) return;
      target = tile;
      x = e.clientX;
      y = e.clientY;
      timer = window.setTimeout(() => {
        if (!strip.dataset.moving && tile.matches(':hover')) tile.dataset.preview = 'true';
        else clear();
      }, 92);
    }
    strip.addEventListener('pointermove', move, { passive: true });
    strip.addEventListener('pointerdown', block);
    strip.addEventListener('pointerleave', clear);
    strip.addEventListener('scroll', block, { passive: true });
    return () => {
      clear();
      strip.removeEventListener('pointermove', move);
      strip.removeEventListener('pointerdown', block);
      strip.removeEventListener('pointerleave', clear);
      strip.removeEventListener('scroll', block);
    };
  }, [root, active, index]);
}
