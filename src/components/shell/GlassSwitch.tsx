'use client';

import Link from 'next/link';
import { useRouteNavigation } from './RouteMotion';
import { useEffect, useLayoutEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { useMotionValueEvent, useReducedMotion, useSpring } from 'framer-motion';

type Item = { title: string; count?: number; href?: '/' | '/works' };
type Props = { items: Item[]; label: string; active: number; onChange?: (i: number) => void };
type Grip = { id: number; start: number; index: number; step: number; moved: boolean };
const clamp = (n: number, end: number) => Math.max(0, Math.min(n, end));

export function GlassSwitch({ items, label, active, onChange }: Props) {
  const navigate = useRouteNavigation();
  const reduced = useReducedMotion();
  const grip = useRef<Grip | null>(null);
  const skipClick = useRef(false);
  const bar = useRef<HTMLDivElement>(null);
  const last = items.length - 1;
  // Zero is still glass. Scrolling diffuses the backdrop and pressing brings it closer.
  const frost = useSpring(0, { stiffness: 200, damping: 27, mass: 0.82, restDelta: 0.002 });
  useEffect(() => {
    const node = bar.current;
    if (!node || reduced) return;
    let lastY = window.scrollY;
    let lastTime = performance.now();
    let timer: ReturnType<typeof setTimeout>;
    const unsubscribe = frost.on('change', (value) => {
      node.style.setProperty('--frost-motion', value.toFixed(3));
    });
    function scroll() {
      const now = performance.now();
      const speed = Math.abs(window.scrollY - lastY) / Math.max(8, now - lastTime);
      lastY = window.scrollY;
      lastTime = now;
      if (grip.current) return;
      frost.set(Math.min(1, speed / 0.95));
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!grip.current) frost.set(0);
      }, 90);
    }
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', scroll);
      unsubscribe();
      frost.jump(0);
      node.style.removeProperty('--frost-motion');
    };
  }, [frost, reduced]);

  const position = useSpring(active, { stiffness: 395, damping: 37, mass: 0.82, restDelta: 0.001 });
  const mark = useRef<HTMLDivElement>(null);
  const initial = useRef(active);
  useMotionValueEvent(position, 'change', value => {
    if (mark.current) mark.current.style.transform = 'translateX(' + value * 100 + '%)';
  });
  const settle = (i: number) => (reduced ? position.jump(i) : position.set(i));
  useLayoutEffect(() => {
    if (!grip.current) settle(active);
  }, [active, reduced]);

  function select(i: number) {
    settle(i);
    if (i === active) return;
    const href = items[i].href;
    if (href) navigate(href)();
    else onChange?.(i);
  }
  function down(e: PointerEvent<HTMLElement>, i: number) {
    if (!e.isPrimary || e.button !== 0 || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
    skipClick.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!reduced) frost.set(-1);
    grip.current = {
      id: e.pointerId,
      start: e.clientX,
      index: i,
      step: e.currentTarget.getBoundingClientRect().width,
      moved: false,
    };
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.start;
    if (!g.moved && Math.abs(dx) < 4) return;
    g.moved = true;
    const raw = g.index + dx / g.step;
    const bounded = clamp(raw, last);
    if (reduced) {
      settle(Math.round(bounded));
      return;
    }
    position.jump(bounded);
  }
  function finish(e: PointerEvent<HTMLDivElement>) {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    grip.current = null;
    if (!reduced) frost.set(0);

    if (e.type !== 'pointerup') {
      settle(active);
      return;
    }
    if (!g.moved) return;
    skipClick.current = true;
    select(clamp(Math.round(g.index + (e.clientX - g.start) / g.step), last));
  }
  return (
    <div
      ref={bar}
      role={onChange ? 'group' : 'navigation'}
      aria-label={label}
      className={'frost-switch page-switch' + (onChange ? ' resource-switch' : '')}
      style={{ '--choices': items.length } as CSSProperties}
      onPointerMove={move}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={finish}
      onKeyDown={(e) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        const n =
          e.key === 'Home' ? 0 : e.key === 'End' ? last : clamp(active + (e.key === 'ArrowRight' ? 1 : -1), last);
        bar.current?.querySelectorAll<HTMLElement>('.frost-option')[n]?.focus({ preventScroll: true });
        select(n);
      }}
    >
      <div className="frost-bed" aria-hidden>
        <div ref={mark} className="tab-mark" style={{ transform: `translateX(${initial.current * 100}%)` }} />
      </div>
      {items.map(({ title, count, href }, i) => {
        const selected = active === i;
        const content = (
          <>
            <span>{title}</span>
            {count != null && <small className="sr-only">{count}</small>}
          </>
        );
        const events = {
          className: 'frost-option',
          onDragStart: (e: React.DragEvent) => e.preventDefault(),
          onPointerDown: (e: PointerEvent<HTMLElement>) => down(e, i),
          onClick: (e: React.MouseEvent<HTMLElement>) => {
            if (skipClick.current && e.detail !== 0) {
              skipClick.current = false;
              e.preventDefault();
              return;
            }
            if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
            if (href) {
              settle(i);
              if (selected) e.preventDefault();
            } else select(i);
          },
        };
        return href ? (
          <Link
            key={title}
            href={href}
            prefetch="navigation"
            onNavigate={navigate(href)}
            aria-current={selected ? 'page' : undefined}
            {...events}
          >
            {content}
          </Link>
        ) : (
          <button type="button" key={title} aria-pressed={selected} {...events}>
            {content}
          </button>
        );
      })}
    </div>
  );
}
