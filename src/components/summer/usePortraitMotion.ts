import { useCallback, useLayoutEffect, useRef } from 'react';
import { FRIENDS } from '@/app/friends/data';

const middle = (FRIENDS.length - 1) / 2;
const spacing = Math.min(16.8, 80 / Math.max(FRIENDS.length - 1, 1));
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => x * x * (3 - 2 * x);

// The links stay still. Coordinates and cat contact points use the stage width.
export function seat(i: number, selected: number) {
  const count = FRIENDS.length;
  const close = selected >= 0;
  const mid = Math.floor(count / 2);
  const place = close ? ((i - selected + mid + count) % count) - mid : i - middle;
  const distance = Math.abs(place);
  const x = 50 + (close ? Math.sign(place) * (distance * spacing * 0.8 + 6) : place * spacing);
  const y = close ? 1 + distance * 1.4 : distance ** 1.65 * 1.84 + (i % 2 ? -1.15 : 0);
  const size = close ? (place === 0 ? 28 : 11.2) : 20.8 - distance * 0.95;
  const tilt = close ? 0 : [-9, 6, -3, 7, -7][i % 5];
  return { x, y, size, tilt, layer: close && place === 0 ? 8 : Math.max(1, 6 - Math.round(distance)) };
}

function channel(value: number) {
  return { value, velocity: 0 };
}

// Closed-form critically damped motion. Retargeting retains velocity, including
// when two pointer events arrive between frames or the refresh rate changes.
function follow(state: ReturnType<typeof channel>, goal: number, dt: number, rate: number) {
  const delta = state.value - goal;
  const slope = state.velocity + rate * delta;
  const decay = Math.exp(-rate * dt);
  state.value = goal + (delta + slope * dt) * decay;
  state.velocity = (state.velocity - rate * slope * dt) * decay;
  if (Math.abs(state.value - goal) < 0.0005 && Math.abs(state.velocity) < 0.01) {
    state.value = goal;
    state.velocity = 0;
  }
  return state.value;
}

type Focus = (index: number | null, clientX?: number) => void;

export function usePortraitMotion(selected: number) {
  const root = useRef<HTMLElement>(null);
  const steer = useRef<Focus>(() => {});
  const focus = useCallback<Focus>((index, x) => steer.current(index, x), []);
  const position = useRef(channel(middle));
  const altitude = useRef(channel(selected < 0 ? -10.4 : -13));

  useLayoutEffect(() => {
    const group = root.current!;
    const stage = group.querySelector<HTMLElement>('.portrait-line')!;
    const cat = group.querySelector<HTMLElement>('.portrait-perch')!;
    const close = selected >= 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const faces = Array.from(stage.querySelectorAll<HTMLElement>('.portrait-seat'), (link, i) => ({
      ...seat(i, selected),
      link,
      print: link.querySelector<HTMLElement>('.portrait-print')!,
      weight: channel(0),
      push: channel(0),
    }));
    const axis = position.current;
    const height = altitude.current;
    const lift = channel(0);
    let active: number | null = null;
    let leave: number | undefined;
    let marked: number | null = null;
    let frame = 0;
    let previous = 0;
    let bounds: DOMRect | undefined;

    function draw(now: number) {
      const dt = reduced.matches ? 1 : Math.min(0.05, Math.max(0.001, (now - previous) / 1000));
      previous = now;
      if (marked !== active) {
        if (marked !== null) mark(marked, false);
        if (active !== null) mark(active, true);
        marked = active;
      }
      // Aim at a stable seat, never the live pointer position within a face.
      const target = active ?? middle;
      const destination = close ? middle : target;
      const x = follow(axis, destination, dt, 21);
      const speed = Math.abs(axis.velocity);
      // Flight depends on current momentum, not a timer for each crossed face.
      const jump = follow(lift, reduced.matches ? 0 : 4.4 * clamp(speed / 9), dt, 25);
      let moving = x !== destination || axis.velocity !== 0 || lift.velocity !== 0;
      let rim = 0;
      for (let i = 0; i < faces.length; i++) {
        const face = faces[i];
        const distance = Math.abs(i - target);
        const strength = active === null || i === selected ? 0 : ease(clamp(1 - distance));
        const offset = close || active === null ? 0 :
          Math.sign(i - target) * ease(clamp(distance)) * Math.max(0, 5 - distance * 1.1);
        const weight = follow(face.weight, strength, dt, 25);
        const push = follow(face.push, offset, dt, 25);
        const rise = close ? 0 : -2.4 * weight;
        const scale = 1 + (close ? 0.25 : 0.18) * weight;
        const top = face.y + rise - (face.size * scale) / 2;
        rim += top * (close ? Number(i === selected) : ease(clamp(1 - Math.abs(x - i))));
        face.print.style.transform =
          `translate3d(${push}cqw,${rise}cqw,0) scale(${scale}) rotate(${face.tilt * (1 - weight)}deg)`;
        moving ||= face.weight.velocity !== 0 || face.push.velocity !== 0;
      }
      const y = follow(height, rim, dt, 60);
      const lean = Math.max(-7, Math.min(7, axis.velocity * 0.52));
      cat.style.transform = `translate3d(${50 + (x - middle) * spacing}cqw,${y - jump}cqw,0) rotate(${lean}deg)`;
      frame = moving || height.velocity !== 0 ? requestAnimationFrame(draw) : 0;
    }

    function wake() {
      if (frame) return;
      previous = performance.now() - 1000 / 120;
      frame = requestAnimationFrame(draw);
    }

    function mark(i: number, lit: boolean) {
      const face = faces[i];
      face.link.dataset.lit = String(lit);
      const name = group.querySelector<HTMLElement>(`[data-person="${FRIENDS[i].id}"]`);
      if (name) name.dataset.lit = String(lit);
    }

    function select(index: number | null) {
      if (active === index) return;
      active = index;
      wake();
    }

    steer.current = (index, clientX) => {
      window.clearTimeout(leave);
      if (index === null) {
        // Crossing the gap between the portraits and their labels is one move.
        leave = window.setTimeout(() => select(null), reduced.matches ? 0 : 85);
        bounds = undefined;
        return;
      }
      if (active === index) return;
      if (active !== null && clientX !== undefined && !close) {
        bounds ??= stage.getBoundingClientRect();
        const step = bounds.width * spacing / 100;
        const center = bounds.left + bounds.width / 2 + (active - middle) * step;
        // A narrow overlap keeps a resting cat from alternating across a seam.
        if (Math.abs(clientX - center) < step * 0.5 + 6) return;
      }
      select(index);
    };
    const invalidate = () => {
      bounds = undefined;
    };
    window.addEventListener('resize', invalidate);
    wake();
    return () => {
      window.removeEventListener('resize', invalidate);
      window.clearTimeout(leave);
      cancelAnimationFrame(frame);
      if (marked !== null) mark(marked, false);
    };
  }, [selected]);

  return { root, focus };
}
