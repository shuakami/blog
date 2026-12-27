'use client';

import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';

const wrap = (n: number, length: number) => ((n % length) + length) % length;
const relative = (n: number, length: number) => wrap(n + length / 2, length) - length / 2;
const clamp = (limit: number, value: number) => Math.min(limit, Math.max(-limit, value));
const buffer = 9;

type Grip = {
  id: number;
  start: number;
  origin: number;
  step: number;
  last: number;
  time: number;
  speed: number;
  moved: boolean;
};

// Continuous coordinates around the playlist. Keep a few decoded sleeves past
// each edge. Only the two ends of the window change as we cross a record.
export function useCoverFlow(
  index: number,
  length: number,
  choose: (index: number) => void,
  active: boolean,
) {
  const root = useRef<HTMLDivElement>(null);
  const grip = useRef<Grip | null>(null);
  const pending = useRef(0);
  const radius = useRef(buffer);
  const slots = useRef<{ node: HTMLButtonElement; shade: HTMLElement; at: number }[]>([]);
  const anchor = useRef(index);
  const suppress = useRef(false);
  const fling = useRef<number | null>(null);
  const reduced = useReducedMotion();
  const position = useMotionValue(index);
  const [center, setCenter] = useState(index);
  const count = Math.min(length, 2 * buffer + 1);
  const first = center - Math.floor((count - 1) / 2);
  const entries = Array.from({ length: count }, (_, n) => wrap(first + n, length));

  function paint(value: number) {
    if (!root.current) return;
    for (const { node, shade, at } of slots.current) {
      const pos = relative(at - value, length);
      const d = Math.abs(pos);
      const edge = Math.min(length / 2, radius.current);
      const opacity = length < 3 ? 1 : Math.min(1, Math.max(0, (edge - d) * 2));
      const style = node.style;
      if (node.inert !== (opacity === 0)) node.inert = opacity === 0;
      if (!opacity && style.opacity === '0') continue;
      const alpha = String(opacity);
      if (style.opacity !== alpha) style.opacity = alpha;
      if (!opacity) continue;

      // Separate the two leading edges just before they exchange depth.
      const turn = Math.min(1, d);
      const side = Math.sign(pos);
      const x = side * (turn * 69 + 10 * Math.sin(Math.PI * turn) + Math.max(0, d - 1) * 32.5);
      const scale = 1 - turn * 0.145 - d * 0.041;
      const angle = side * (turn * 36 + d * 2);
      style.transform = `translate3d(${x}%,${turn * 3.2 + d * 0.13}%,0) perspective(calc(var(--record) * 3.2)) rotateY(${angle}deg) scale(${scale})`;
      const layer = String(30 - Math.round(d * 2));
      if (style.zIndex !== layer) style.zIndex = layer;
      if (root.current.dataset.opening === 'true') style.setProperty('--fan', String(-x * 0.73) + '%');
      shade.style.opacity = Math.min(0.54, turn * 0.105 + d * 0.079).toFixed(3);
    }
    // Recycle only offscreen records. Never force layout during a pointer move.
    const slack = Math.max(1.5, buffer - radius.current - 1);
    if (length > count && Math.abs(value - anchor.current) >= slack) {
      anchor.current = Math.round(value);
      setCenter(anchor.current);
    }
  }

  useMotionValueEvent(position, 'change', paint);
  useLayoutEffect(() => {
    const strip = root.current;
    if (!strip || !active) return;
    const measure = () => {
      const size = strip.firstElementChild?.clientWidth;
      if (!size) return;
      // Cull offscreen transforms, while keeping those images ready for a fling.
      radius.current = Math.min(buffer, Math.ceil(strip.clientWidth / size / 0.65) + 2);
      paint(position.get());
    };
    const resize = new ResizeObserver(measure);
    resize.observe(strip);
    measure();
    return () => resize.disconnect();
  }, [length, active]);
  useLayoutEffect(() => {
    if (!root.current) return;
    slots.current = Array.from(root.current.querySelectorAll<HTMLButtonElement>('.cover-slot'), (node) => ({
      node,
      at: Number(node.dataset.index),
      shade: node.querySelector<HTMLElement>('.cover-shade i')!,
    }));
    paint(position.get());
  }, [center, length]);

  function settle(target: number, velocity = 0) {
    const strip = root.current;
    if (!strip) return;
    if (reduced || (Math.abs(target - position.get()) < 0.0003 && !velocity)) {
      position.jump(target);
      delete strip.dataset.moving;
      return;
    }
    strip.dataset.moving = 'true';
    const distance = Math.abs(target - position.get());
    const onComplete = () => {
      delete strip.dataset.moving;
    };
    // A fixed spring launches a distant cover at several times the speed of
    // a neighbouring one. Budget travel time for the intermediate covers.
    if (distance > 1.35) {
      animate(position, target, {
        type: 'tween',
        duration: Math.min(.83, .32 + distance * .076),
        ease: [.24, .08, .24, 1],
        onComplete,
      });
      return;
    }
    animate(position, target, {
      onComplete,
      type: 'spring',
      stiffness: 370,
      damping: 29,
      mass: 0.89,
      restDelta: 0.0003,
      restSpeed: 0.005,
      velocity,
    });
  }

  useLayoutEffect(() => {
    // External changes (keys, player or auto-advance) take the shortest path.
    if (!active) {
      grip.current = null;
      cancelAnimationFrame(pending.current);
      pending.current = 0;
      if (root.current) {
        root.current.dataset.drag = 'false';
        delete root.current.dataset.moving;
      }
      position.jump(index);
      return;
    }
    if (grip.current?.moved) return;
    const launch = fling.current ?? position.getVelocity();
    fling.current = null;
    const from = position.get();
    const distance = relative(index - from, length);
    if (Math.abs(distance) > buffer) {
      // A shuffle beyond the mounted deck can skip only the invisible middle.
      position.jump(index - clamp(3, distance));
    }
    if (position.get() !== index || root.current?.dataset.moving) {
      const target = position.get() + relative(index - position.get(), length);
      settle(target, clamp(7, launch));
    }
  }, [index, length, reduced, active]);

  useLayoutEffect(
    () => () => {
      cancelAnimationFrame(pending.current);
      pending.current = 0;
      position.stop();
      grip.current = null;
    },
    [position],
  );

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || length < 2) return;
    suppress.current = false;
    const step = Math.max(110, e.currentTarget.firstElementChild!.clientWidth * 0.72);
    grip.current = {
      id: e.pointerId,
      start: e.clientX,
      origin: position.get(),
      step,
      last: e.clientX,
      time: e.timeStamp,
      speed: 0,
      moved: false,
    };
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const g = grip.current;
    if (!g || e.pointerId !== g.id) return;
    if (!g.moved) {
      if (Math.abs(e.clientX - g.start) < 5) return;
      g.moved = suppress.current = true;
      position.stop();
      g.origin = position.get();
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.drag = 'true';
      e.currentTarget.dataset.moving = 'true';
    }
    const dt = e.timeStamp - g.time;
    if (dt > 0) {
      const velocity = ((g.last - e.clientX) * 1000) / (g.step * dt);
      g.speed += (clamp(12, velocity) - g.speed) * (1 - Math.exp(-dt / 42));
    }
    g.last = e.clientX;
    g.time = e.timeStamp;
    if (!pending.current)
      pending.current = requestAnimationFrame(() => {
        pending.current = 0;
        position.set(g.origin + (g.start - g.last) / g.step);
      });
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    const g = grip.current;
    if (!g || e.pointerId !== g.id) return;
    grip.current = null;
    if (!g.moved) return;
    cancelAnimationFrame(pending.current);
    pending.current = 0;
    e.currentTarget.dataset.drag = 'false';
    const value = g.origin + (g.start - g.last) / g.step;
    position.set(value);
    const speed = g.speed * Math.exp(-Math.max(0, e.timeStamp - g.time) / 65);
    const target =
      e.type === 'pointerup'
        ? Math.round(value + clamp(1.35, speed * 0.16))
        : value + relative(index - value, length);
    const next = wrap(Math.round(target), length);
    if (next === index) settle(target, speed);
    else {
      fling.current = speed;
      choose(next);
    }
  }

  return {
    root,
    entries,
    events: {
      onPointerDown,
      onPointerMove,
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
      onClickCapture(e: React.MouseEvent) {
        if (suppress.current && e.detail) e.stopPropagation();
      },
    },
  };
}
