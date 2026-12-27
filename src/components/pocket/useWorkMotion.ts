'use client';

import { useLayoutEffect } from 'react';

type View = 'detail' | 'wall';
type Flight = { id: string; to: View; rect: DOMRect; time: number };
let leaving: Flight | undefined;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function findObject(id: string, view: View) {
  return document.querySelector<HTMLElement>(
    view === 'wall'
      ? '.work-wall [data-art="' + CSS.escape(id) + '"] .showpiece'
      : '.work-page .case-object .showpiece',
  );
}
// Only keep geometry across the route change. The artwork is live at both sizes.
export function rememberWork(id: string, to: View) {
  leaving = undefined;
  if (reduce()) return;
  const obj = findObject(id, to === 'detail' ? 'wall' : 'detail');
  if (!obj) return;
  const rect = obj.getBoundingClientRect();
  if (rect.width && rect.bottom > 0 && rect.top < innerHeight) leaving = { id, to, rect, time: performance.now() };
}
export function useWorkMotion(view: View, slug?: string) {
  useLayoutEffect(() => {
    const flight = leaving;
    if (!flight || flight.to !== view || (slug && flight.id !== slug)) return;
    leaving = undefined;
    if (reduce() || performance.now() - flight.time > 2400) return;
    const obj = findObject(flight.id, view);
    if (!obj) return;
    const tile = obj.closest<HTMLElement>('.work-tile,.work-page');
    if (!tile) return;
    const opening = view === 'detail';
    // This is an entry mode, not an in-flight flag. Removing it after landing
    // restarts appear-paper / wall-arrival from opacity zero.
    tile.dataset.flight = view;
    if (!opening) tile.style.zIndex = '4';
    if (opening) window.scrollTo({ top: 0, behavior: 'instant' });
    else tile.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    const to = obj.getBoundingClientRect();
    const from = flight.rect;
    const dx = from.x + from.width / 2 - to.x - to.width / 2;
    const dy = from.y + from.height / 2 - to.y - to.height / 2;
    const ratio = from.width / Math.max(to.width, 1);
    // Move the frame, leaving the artwork's own hover tilt uninterrupted.
    const frame = opening ? obj.closest<HTMLElement>('.case-object') ?? obj : obj;
    const animation = frame.animate(
      [
        { transform: 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + ratio + ')', offset: 0 },
        {
          transform:
            'translate3d(' +
            dx * 0.28 +
            'px,' +
            (dy * 0.28 - 18) +
            'px,0) rotate(' +
            (dx < 0 ? -2.4 : 2.4) +
            'deg) scale(' +
            (1 + (ratio - 1) * 0.28) +
            ')',
          offset: 0.72,
        },
        { transform: 'none', offset: 1 },
      ],
      { duration: opening ? 560 : 510, easing: 'cubic-bezier(.21,.82,.23,1)', composite: 'add' },
    );
    animation.onfinish = () => {
      if (!opening) tile.style.removeProperty('z-index');
    };
    animation.oncancel = animation.onfinish;
  }, [view, slug]);
}
