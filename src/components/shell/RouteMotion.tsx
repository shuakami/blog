'use client';

import { useLayoutEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';

const isMusic = (path: string) => /^\/music(?:\/|$)/.test(path);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let pending: { finish: () => void } | undefined;
let navigation = 0;

// Let Next keep ownership of prefetch, history and scroll. Only intercept an
// actual client navigation, never middle clicks, downloads or new tabs.
export function useRouteNavigation() {
  const router = useRouter();
  const path = usePathname();
  return (to: string, turn?: 'prev' | 'next') => {
    if (!turn && !isMusic(to) && !isMusic(path)) return;
    return (event: { preventDefault: () => void }) => {
      if (location.pathname === to || reduced() || !document.startViewTransition) return;
      event.preventDefault();
      pending?.finish();
      const id = ++navigation;
      const root = document.documentElement;
      root.dataset.crossfade = turn ? 'work-' + turn : isMusic(path) && isMusic(to) ? 'record' : 'music';
      const transition = document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            const finish = () => {
              clearTimeout(timer);
              if (pending?.finish === finish) pending = undefined;
              resolve();
            };
            // Never freeze a slow route or wait for the playlist network request.
            const timer = setTimeout(finish, 340);
            pending = { finish };
            router.push(to as never);
          }),
      );
      const done = () => {
        if (id === navigation) delete root.dataset.crossfade;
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
    const captured = !!pending;
    pending?.finish();
    if (from === path || reduced()) return;
    if (isMusic(path) && isMusic(from)) return;
    if (isMusic(path) || isMusic(from)) {
      if (captured) return;
      // Back/forward, programmatic navigation and browsers without snapshots.
      const veil = document.querySelector<HTMLElement>('.route-veil');
      if (!veil) return;
      const fade = veil.animate(
        [{ opacity: 1, backgroundColor: isMusic(from) ? '#0b0b0e' : 'var(--bg)' }, { opacity: 0 }],
        { duration: 345, easing: 'cubic-bezier(.32,0,.18,1)' },
      );
      return () => fade.cancel();
    }
    // Text pages share a single content entrance when the actual page mounts.
    if (path === '/' || path.startsWith('/post/') || path.startsWith('/resources/')) return;
    if (from.startsWith('/works/') && path.startsWith('/works/')) return;
    // Works already moves the same object between the grid and its detail.
    if ((from === '/works' && path.startsWith('/works/')) || (path === '/works' && from.startsWith('/works/'))) return;
    const page = document.querySelector<HTMLElement>('.studio > main');
    if (!page || page.querySelector('.wake-up')) return;
    const enter = page.animate([{ opacity: 0.18 }, { opacity: 1 }], {
      duration: 240,
      easing: 'cubic-bezier(.2,.75,.25,1)',
    });
    return () => enter.cancel();
  }, [path]);
  return <div aria-hidden className="route-veil" />;
}
