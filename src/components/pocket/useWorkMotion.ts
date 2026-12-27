'use client';

import { useLayoutEffect, useRef } from 'react';

type View = 'detail' | 'wall';
type Flight = { id: string; to: View; rect: DOMRect; time: number };
let leaving: Flight | undefined;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Cache Components can keep previously visited details mounted but hidden.
function findObject(id: string, view: View) {
  const selector =
    view === 'wall'
      ? '.work-wall [data-art="' + CSS.escape(id) + '"] .exhibit'
      : '.work-page[data-work="' + CSS.escape(id) + '"] .case-object .case-layer:not([inert]) .exhibit';
  return Array.from(document.querySelectorAll<HTMLElement>(selector)).find(
    (node) => node.getClientRects().length,
  );
}
export function rememberWork(id: string, to: View) {
  leaving = undefined;
  if (reduce()) return;
  const rect = findObject(id, to === 'detail' ? 'wall' : 'detail')?.getBoundingClientRect();
  if (rect?.width && rect.bottom > 0 && rect.top < innerHeight)
    leaving = { id, to, rect, time: performance.now() };
}

export function useWorkMotion(view: View, slug?: string) {
  const current = useRef(slug);
  useLayoutEffect(() => {
    current.current = slug;
    if (!slug) return;
    function back() {
      if (slug && location.pathname === '/works') rememberWork(slug, 'wall');
    }
    function link(e: MouseEvent) {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest('a') : null;
      if (slug && a?.origin === location.origin && a.pathname === '/works') rememberWork(slug, 'wall');
    }
    window.addEventListener('popstate', back, true);
    document.addEventListener('click', link, true);
    return () => {
      window.removeEventListener('popstate', back, true);
      document.removeEventListener('click', link, true);
    };
  }, [slug]);

  useLayoutEffect(() => {
    // The frame is shared by all detail pages. A turn during the opening
    // flight replaces its contents without snapping the frame to its seat.
    const slug = current.current;
    const flight = leaving;
    if (!flight || flight.to !== view || (slug && flight.id !== slug)) return;
    if (reduce() || performance.now() - flight.time > 2400) return;
    const opening = view === 'detail';
    let animation: Animation | undefined;
    let retry = 0;

    function start({ id, rect: from }: Flight) {
      const obj = findObject(id, view);
      const tile = obj?.closest<HTMLElement>('.work-tile,.work-page');
      const frame = obj?.closest<HTMLElement>('.work-frame,.case-object');
      if (!obj || !tile || !frame) return false;
      leaving = undefined;
      tile.dataset.flight = view;
      if (opening) window.scrollTo({ top: 0, behavior: 'instant' });
      else {
        tile.style.zIndex = '4';
        tile.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }

      // Animate the outer frame only. Its child keeps the pointer tilt and
      // the design's optical scale, so neither snaps back on the last frame.
      const to = obj.getBoundingClientRect();
      const dx = from.left - to.left + (from.width - to.width) / 2;
      const dy = from.top - to.top + (from.height - to.height) / 2;
      const ratio = from.width / Math.max(to.width, 1);
      const frames = Array.from({ length: 31 }, (_, step) => {
        const t = step / 30;
        const arc = Math.sin(Math.PI * t);
        // On return let the object leave its seat before it folds into the grid.
        const size = opening ? t : t * t * (3 - 2 * t);
        const scale = ratio + (1 - ratio) * size;
        return {
          transform: `translate3d(${dx * (1 - t)}px,${dy * (1 - t) - 14 * arc}px,0) rotate(${Math.sign(dx) * 1.6 * arc}deg) scale(${scale})`,
        };
      });
      animation = frame.animate(frames, {
        duration: opening ? 540 : 610,
        easing: opening ? 'cubic-bezier(.21,.82,.23,1)' : 'cubic-bezier(.33,.03,.23,1)',
      });
      const clear = () => {
        if (!opening) tile.style.removeProperty('z-index');
      };
      animation.onfinish = animation.oncancel = () => {
        clear();
        if (opening) delete tile.dataset.flight;
      };
      return true;
    }
    if (!start(flight)) retry = requestAnimationFrame(() => start(flight));
    return () => {
      cancelAnimationFrame(retry);
      animation?.cancel();
    };
  }, [view]);
}
