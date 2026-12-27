'use client';

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTheme } from 'next-themes';
import { Moon, Sun } from '@/components/KubaiCore';
import { triggerHaptic, HapticFeedback } from '@/utils/haptics';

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
        const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
        root.style.setProperty('--sun-center', x + 'px ' + y + 'px');
        root.style.setProperty('--sun-radius', radius + 'px');
        const stamp = String(event.timeStamp);
        root.dataset.sunrise = stamp;
        const change = document.startViewTransition(() => flushSync(() => setTheme(next)));
        const clear = () => {
          if (root.dataset.sunrise !== stamp) return;
          delete root.dataset.sunrise;
          root.style.removeProperty('--sun-center');
          root.style.removeProperty('--sun-radius');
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
