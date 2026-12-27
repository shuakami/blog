'use client';

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTheme } from 'next-themes';
import { Moon, Sun } from '@/components/KubaiCore';
import { triggerHaptic, HapticFeedback } from '@/utils/haptics';

let reveal: ViewTransition | undefined;

export function ThemeToggle({ className = '' }: { className?: string }) {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === 'dark';

  return (
    <button
      type="button"
      className={`pill pill-icon ${className}`}
      aria-label={isDark ? 'Switch to light' : 'Switch to dark'}
      onClick={(event) => {
        triggerHaptic(HapticFeedback.Light);
        const next = isDark ? 'light' : 'dark';
        const root = document.documentElement;
        if (matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.crossfade) {
          setTheme(next);
          return;
        }
        if (!document.startViewTransition) {
          setTheme(next);
          document.body.animate([{ opacity: .8 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
          return;
        }
        const box = event.currentTarget.getBoundingClientRect();
        const x = box.left + box.width / 2;
        const y = box.top + box.height / 2;
        const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        const radial = typeof KeyframeEffect !== 'undefined' && 'pseudoElement' in KeyframeEffect.prototype;
        reveal?.skipTransition();
        root.dataset.sunrise = radial ? 'radial' : 'fade';
        const change = document.startViewTransition(() => flushSync(() => setTheme(next)));
        reveal = change;

        // Keep the clip on the snapshot alone. Its edge clears the farthest
        // corner before the browser releases the unmasked live page.
        if (radial) {
          void change.ready.then(() => {
            if (reveal !== change) return;
            const circle = (r: number) => `circle(${r}px at ${x}px ${y}px)`;
            root.animate(
              { clipPath: [circle(0), circle(Math.ceil(radius * 1.055) + 2)] },
              {
                pseudoElement: '::view-transition-new(root)',
                duration: 410,
                easing: 'cubic-bezier(.28,.08,.24,1)',
              },
            );
          }).catch(() => change.skipTransition());
        }
        const clear = () => {
          if (reveal !== change) return;
          reveal = undefined;
          delete root.dataset.sunrise;
        };
        void change.finished.then(clear, clear);
      }}
    >
      <span className="relative block h-3.5 w-3.5">
        <Sun
          className="absolute inset-0 h-3.5 w-3.5 transition-all duration-300 ease-quint"
          style={{ opacity: isDark ? 0 : 1, transform: isDark ? 'rotate(-90deg) scale(0.6)' : 'none' }}
          strokeWidth={1.75}
        />
        <Moon
          className="absolute inset-0 h-3.5 w-3.5 transition-all duration-300 ease-quint"
          style={{ opacity: isDark ? 1 : 0, transform: isDark ? 'none' : 'rotate(90deg) scale(0.6)' }}
          strokeWidth={1.75}
        />
      </span>
    </button>
  );
}
