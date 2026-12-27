'use client';

import { useLayoutEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

const isMusic = (path: string) => /^\/music(?:\/|$)/.test(path);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let pending: { finish: () => void } | undefined;
let navigation = 0;

// Let Next keep ownership of prefetch, history and scroll. Only intercept an
// actual client navigation, never middle clicks, downloads or new tabs.
export function useRouteNavigation() {
  const router = useRouter();
  return (to: string, turn?: 'prev' | 'next', back = false) => {
    return (event?: { preventDefault: () => void }) => {
      const path = location.pathname;
      const destination = to.split(/[?#]/)[0];
      if (path === destination) return;
      if (reduced() || !document.startViewTransition) {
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
      const music = isMusic(path) || isMusic(destination);
      root.dataset.crossfade = turn
        ? 'work-' + turn
        : isMusic(path) && isMusic(destination)
          ? 'record'
          : music
            ? 'music'
            : 'page';
      if (root.dataset.crossfade === 'page' && (back || destination === '/' || path.startsWith(destination + '/'))) {
        root.dataset.returning = '';
      } else {
        delete root.dataset.returning;
      }
      const transition = document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            if (id !== navigation) return resolve();
            const finish = () => {
              clearTimeout(timer);
              if (pending?.finish === finish) pending = undefined;
              resolve();
            };
            // Never freeze a slow route or wait for the playlist network request.
            const timer = setTimeout(finish, 340);
            pending = { finish };
            if (back) router.back();
            else router.push(to as never);
          }),
      );
      const done = () => {
        if (id !== navigation) return;
        delete root.dataset.crossfade;
        delete root.dataset.returning;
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
      // Don't capture a one-frame loading cat for a streaming route.
      // The same deadline still releases the snapshot on a slow network.
      if (main?.querySelector('.wake-up')) {
        const observer = new MutationObserver(() => {
          if (!main.querySelector('.wake-up')) {
            observer.disconnect();
            finish();
          }
        });
        observer.observe(main, { childList: true, subtree: true });
        return () => observer.disconnect();
      }
      finish();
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
    const enter = page.animate([{ opacity: 0.18 }, { opacity: 1 }], {
      duration: 345,
      easing: 'cubic-bezier(.26,.06,.22,1)',
    });
    return () => enter.cancel();
  }, [path]);
  return <div aria-hidden className="route-veil" />;
}
