'use client';

import { useLayoutEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

const isMusic = (path: string) => /^\/music(?:\/|$)/.test(path);
// These local entrances are useful on a direct load, but stacking them
// beneath a route fade makes the next page nearly transparent at handoff.
const entrances = new Set(['wall-arrival', 'friends-in', 'type-in', 'shelf-in', 'appear-paper']);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let pending: { finish: () => void } | undefined;
let navigation = 0;

// Let Next keep ownership of prefetch, history and scroll. Only intercept an
// actual client navigation, never middle clicks, downloads or new tabs.
export function useRouteNavigation() {
  const router = useRouter();
  return (to: string, back = false) => {
    return (event?: { preventDefault: () => void }) => {
      const path = location.pathname;
      const destination = to.split(/[?#]/)[0];
      if (path === destination) return;
      // A document snapshot freezes live snow. Animate only the content while it falls.
      if (reduced() || !document.startViewTransition || document.querySelector('canvas.winter[width]')) {
        if (back) {
          event?.preventDefault();
          router.back();
        } else if (!event) router.push(to as never);
        return;
      }
      event?.preventDefault();
      pending?.finish();
      const id = ++navigation;
      const root = document.documentElement;
      const started = performance.now();
      const page = !isMusic(path) && !isMusic(destination);
      root.dataset.crossfade = isMusic(path) && isMusic(destination) ? 'record' : page ? 'page' : 'music';
      const transition = document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            if (id !== navigation) return resolve();
            const finish = () => {
              if (pending?.finish !== finish) return;
              clearTimeout(timer);
              pending = undefined;
              // Count the route wait toward the handoff. A slower response
              // shouldn't be followed by another full-length animation.
              if (page && id === navigation) {
                const elapsed = performance.now() - started;
                const duration = Math.round(Math.max(150, Math.min(210, 240 - elapsed)));
                root.style.setProperty('--page-time', duration + 'ms');
              }
              resolve();
            };
            // Never freeze a slow route or wait for the playlist network request.
            const timer = setTimeout(finish, page ? 100 : 180);
            pending = { finish };
            if (back) router.back();
            else router.push(to as never);
          }),
      );
      const done = () => {
        if (id !== navigation) return;
        delete root.dataset.crossfade;
        root.style.removeProperty('--page-time');
      };
      void transition.finished.then(done, done);
    };
  };
}

export function RouteMotion({ path }: { path: string }) {
  const last = useRef(path);
  useLayoutEffect(() => {
    const from = last.current;
    last.current = path;
    if (from === path) return;
    if (pending) {
      const { finish } = pending;
      const main = document.querySelector('.studio > main');
      function ready() {
        if (pending?.finish !== finish) return;
        if (
          document.documentElement.dataset.crossfade === 'page' &&
          /^\/(?:works|friends|about|resources|pricing|privacy)(?:\/|$)/.test(path)
        ) {
          for (const animation of main?.getAnimations({ subtree: true }) ?? []) {
            if (animation instanceof CSSAnimation && entrances.has(animation.animationName)) animation.finish();
          }
        }
        finish();
      }
      // Don't capture a one-frame loading cat for a streaming route.
      // The same deadline still releases the snapshot on a slow network.
      const loading = () => main?.querySelector('.wake-up:not([hidden] *, [style*="display: none"] *, [style*="display: none"])');
      if (main && loading()) {
        const observer = new MutationObserver(() => {
          if (!loading()) {
            observer.disconnect();
            ready();
          }
        });
        observer.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'style'] });
        return () => observer.disconnect();
      }
      ready();
      return;
    }
    if (reduced()) return;
    if (isMusic(path) && isMusic(from)) return;
    if (isMusic(path) || isMusic(from)) {
      // Back/forward, programmatic navigation and browsers without snapshots.
      const veil = document.querySelector<HTMLElement>('.route-veil');
      if (!veil) return;
      const fade = veil.animate(
        [{ opacity: 1, backgroundColor: isMusic(from) ? '#0b0b0e' : 'var(--bg)' }, { opacity: 0 }],
        { duration: 345, easing: 'cubic-bezier(.32,0,.18,1)' },
      );
      return () => fade.cancel();
    }
    if (from.startsWith('/works/') && path.startsWith('/works/')) return;
    // Works already moves the same object between the grid and its detail.
    if ((from === '/works' && path.startsWith('/works/')) || (path === '/works' && from.startsWith('/works/')))
      return;
    const page = document.querySelector<HTMLElement>('.studio > main');
    if (!page || page.querySelector('.wake-up')) return;
    const enter = page.animate([{ opacity: 0.8 }, { opacity: 1 }], {
      duration: 180,
      easing: 'ease-out',
    });
    return () => enter.cancel();
  }, [path]);
  return <div aria-hidden className="route-veil" />;
}
