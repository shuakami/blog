'use client';

import { useLayoutEffect, useRef } from 'react';
import { Cat } from './Cat';

// Travel between the cat's feet in the LCD and the cap height in the greeting.
// The sprite rests in the heading's coordinate system, so scrolling carries it too.
export function Leaper({
  away,
  recall,
  onReturn,
}: {
  away: boolean;
  onReturn: (returning: boolean) => void;
  recall: () => void;
}) {
  const anchor = useRef<HTMLButtonElement>(null);
  const last = useRef(away);
  useLayoutEffect(() => {
    const node = anchor.current;
    const origin = document.querySelector('.stage .cat-origin');
    if (!node || !origin || away === last.current) return;
    last.current = away;
    onReturn(false);
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const end = node.getBoundingClientRect(),
      start = origin.getBoundingClientRect();
    const dx = start.left - (end.left + end.width * 0.4),
      dy = start.top - end.bottom;
    const lift = Math.max(30, Math.min(176, end.top * 0.8, Math.abs(dx) * 0.26 + 45));
    const pose = (t: number) => {
      const arch = 4 * t * (1 - t);
      return `translate(${(1 - t) * dx}px,${(1 - t) * dy - lift * arch}px) rotate(${-19 * arch}deg) scale(${0.46 + 0.54 * t + arch * 0.85})`;
    };
    const arc = Array.from({ length: 31 }, (_, i) => ({
      transform: pose(i / 30),
      offset: (i / 30) * 0.88,
      opacity: 1,
    }));
    const sprite = node.querySelector('svg')!;
    const jump = sprite.animate(
      [...arc, { transform: 'scale(1.18,.78)', offset: 0.93, opacity: 1 }, { transform: 'scale(1)', opacity: 1 }],
      { duration: 820, direction: away ? 'normal' : 'reverse' },
    );
    if (!away) {
      onReturn(true);
      jump.onfinish = () => onReturn(false);
    }
    const stars = Array.from(node.querySelectorAll('i')).map((star, i) => {
      const t = (i + 1) / 11,
        angle = (i % 2 ? 1 : -1) * 30;
      return star.animate(
        [
          { transform: pose(t) + ' scale(.1)', opacity: 0 },
          { transform: pose(t) + ' translateY(' + angle + 'px)', opacity: 1, offset: 0.36 },
          { transform: pose(t) + ' translateY(' + angle * 1.6 + 'px) scale(.05)', opacity: 0 },
        ],
        { duration: 460, delay: 740 * (away ? t : 1 - t) },
      );
    });
    return () => {
      jump.cancel();
      stars.forEach((s) => s.cancel());
    };
  }, [away, onReturn]);
  return (
    <button
      className="cat-landing"
      ref={anchor}
      data-away={away}
      tabIndex={away ? 0 : -1}
      aria-hidden={!away}
      aria-label="让小猫回到掌机"
      onClick={recall}
    >
      <Cat />
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} />
      ))}
    </button>
  );
}
