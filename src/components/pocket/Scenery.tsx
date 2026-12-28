'use client';

// A summer stop on the coast at noon, sunset and night. The little ink cat
// sits on the breakwater at y=118, between the railway and the clover.
// Sky, banks of cloud, headlands, sea, wires and grass frame the cat.
// The cat's paws return to the same stone after every jump.
import { useEffect, useRef } from 'react';

const palettes = [
  [
    '#3195f7',
    '#9fe6ff',
    '#fffef3',
    '#d4efff',
    '#9fcaf0',
    '#537fc7',
    '#257ee3',
    '#56dce8',
    '#0c534d',
    '#89d539',
    '#377f3d',
  ],
  [
    '#7858cb',
    '#ffb895',
    '#ffedbc',
    '#ffb99d',
    '#de7ca4',
    '#825993',
    '#95579a',
    '#ffb983',
    '#392f5e',
    '#f99c4c',
    '#9b4c50',
  ],
  [
    '#0c1643',
    '#4766ca',
    '#bfcfff',
    '#657bcb',
    '#4255aa',
    '#293b83',
    '#213784',
    '#527ae6',
    '#152249',
    '#589fb3',
    '#244475',
  ],
];
const ink = '#152034';
const cat = [
  '  ##       ##  ',
  '  ###     ###  ',
  '  ####   ####  ',
  '  ###########  ',
  ' ############# ',
  ' ############# ',
  ' ############# ',
  ' ############# ',
  '  ############ ',
  '   #########   ',
  '   rrrrrrrrr   ',
  '  ##########   ',
  '  ###########  ',
  '  ###########  ',
  ' ############# ',
  ' ############# ',
  ' ############# ',
  ' ############# ',
  ' ############# ',
  '  ###########  ',
];

function paint(c: CanvasRenderingContext2D, mood: number, t: number, jump: number, hideCat: boolean, scarf: string) {
  let seed = 122;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const [blue, haze, white, light, shadow, far, sea, foam, dark, grass, leaf] = palettes[mood];
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function disc(x: number, y: number, r: number, color: string) {
    for (let j = -r; j <= r; j++) {
      const d = Math.round(Math.sqrt(r * r - j * j));
      box(x - d, y + j, d * 2 + 1, 1, color);
    }
  }
  const gradient = c.createLinearGradient(0, 0, 0, 88);
  gradient.addColorStop(0, blue);
  gradient.addColorStop(1, haze);
  c.fillStyle = gradient;
  c.fillRect(0, 0, 224, 133);
  if (mood === 2) {
    for (let i = 0; i < 46; i++) box(rand() * 224, rand() * 67, 1, 1, light);
    disc(149, 30, 11, '#fff5c1');
    disc(154, 26, 10, '#1c3072');
  }
  if (mood === 1) disc(134, 55, 17, '#fff7c1');
  // Billowing towers of cloud with cool, stepped shadow edges.
  function cloud(x: number, y: number, r: number) {
    for (let i = 0; i < 14; i++) {
      const a = (rand() - 0.5) * 3.7,
        d = Math.round((0.25 + rand() * 0.52) * r);
      const u = x + a * r,
        v = y + Math.abs(a) * r * 0.52 + rand() * r * 0.4;
      disc(u, v, d, shadow);
      disc(u - 1, v - 3, d, light);
      disc(u - 3, v - 5, Math.round(d * 0.89), white);
    }
    for (let i = 0; i < 28; i++)
      box(
        x + (rand() - 0.5) * r * 5,
        y + r * (rand() * 0.8 + 0.45),
        Math.ceil(rand() * 21),
        rand() > 0.7 ? 2 : 1,
        i % 3 ? light : white,
      );
  }
  const drift = Math.round(4 * Math.sin(t / 7));
  cloud(30 + drift, 45, 29);
  cloud(11 + drift, 65, 33);
  cloud(64 + drift, 63, 16);
  cloud(206 + drift, 55, 26);
  cloud(170 + drift, 70, 12);
  for (let i = 0; i < 20; i++) box(rand() * 224, 72 + rand() * 10, Math.ceil(5 + rand() * 24), 1, white);
  for (let x = 0; x < 224; x++) {
    const y = 77 + Math.sin(x / 15) * 4 + Math.sin(x / 5) * 1.2 + rand() * 2;
    box(x, y, 1, 16, shadow);
    box(x, y + 4 + Math.sin(x / 13) * 2, 1, 14, far);
  }
  box(0, 85, 224, 34, sea);
  box(0, 86, 224, 2, foam);
  for (let i = 0; i < 145; i++) {
    const x = rand() * 224;
    box(x + Math.sin(t + i) * 2, 88 + rand() * 20, 1 + Math.floor(rand() * 10), 1, i % 4 ? foam : white);
  }
  for (let x = 0; x < 224; x++) {
    const y = Math.min(103, 71 + x * 0.48, 66 + (224 - x) * 0.65) + rand() * 2;
    box(x, y, 1, 32, dark);
    box(x, y, 1, 3, leaf);
  }
  // Telegraph pole and wires
  for (const [x, top, w] of [
    [29, 26, 3],
    [177, 64, 2],
    [216, 52, 2],
  ]) {
    box(x, top, w, 112 - top, ink);
    box(x - 8, top + 5, 18, 2, ink);
    box(x - 5, top + 12, 12, 1, ink);
    for (const a of [-6, 0, 7]) {
      box(x + a, top + 2, 2, 4, ink);
      box(x + a, top + 2, 2, 1, far);
    }
    box(x + 1, top + 16, 1, 30, far);
  }
  for (let x = 0; x < 224; x++) {
    const a = (x - 29) / 148;
    const y = x < 177 ? 29 + a * 38 + 54 * a * (1 - a) : 67 - (x - 177) * 0.31 + Math.sin((x - 177) / 13) * 3;
    box(x, y, 1, 1, ink);
    box(x, y + 7, 1, 1, dark);
  }
  // Two gulls
  for (const [x, y] of [
    [100, 28],
    [114, 22],
    [127, 28],
  ]) {
    box(x - 3, y, 2, 1, ink);
    box(x - 1, y + 1, 2, 1, ink);
    box(x + 1, y, 2, 1, ink);
  }
  box(0, 110, 224, 23, ink);
  for (let x = 0; x < 224; x += 2) {
    const h = Math.max(0, Math.round(14 - 0.22 * Math.min(x, 224 - x) + rand() * 7));
    box(x, 111 - h, 2, 10, leaf);
    box(x, 109 - h, 2, 3, grass);
  }
  box(54, 118, 116, 3, shadow);
  box(54, 121, 116, 2, far);
  for (let i = 0; i < 430; i++) {
    const x = rand() * 224,
      y = rand() * 22 + 111;
    if (Math.abs(x - 112) < 44 && y < 126) continue;
    box(x, y - 4, 2, 5, i % 2 ? leaf : dark);
    box(x, y - 6, 2, 2, i % 18 === 0 ? '#ffec62' : grass);
    if (i % 22 === 0) box(x, y - 7, 2, 2, '#fffdee');
  }
  if (hideCat) return;
  const y = 98 - jump;
  for (let i = 0; i < 15; i++)
    box(117 + i, y + 17 + 2 * Math.sin(i / 3) - i * 0.22 + Math.sin(t * 2) * i * 0.22, 3, 3, ink);
  cat.forEach((line, j) =>
    [...line].forEach((v, i) => {
      if (v !== ' ') box(105 + i, y + j, 1, 1, v === 'r' ? scarf : ink);
    }),
  );
  box(105, y + 11, 4, 2, scarf);
  box(101, y + 12, 5, 2, scarf);
}

export function Scenery({
  mood,
  leap,
  paused,
  hideCat = false,
}: {
  mood: number;
  leap: number;
  paused: boolean;
  hideCat?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const lastLeap = useRef(0);
  useEffect(() => {
    const canvas = ref.current!;
    const c = canvas.getContext('2d')!;
    const scarf = getComputedStyle(canvas).getPropertyValue('--scarf').trim() || '#ff541c';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const jumping = lastLeap.current !== leap;
    lastLeap.current = leap;
    const start = performance.now();
    let frame = 0,
      prev = 0,
      visible = true;
    function draw(now: number) {
      const progress = Math.min(1, (now - start) / 580);
      if (now - prev > 70 || (jumping && progress < 1) || !prev) {
        const dy = !paused && jumping && !reduced.matches ? 104 * progress * (1 - progress) : 0;
        paint(c, mood, reduced.matches ? 0 : now / 1000, dy, hideCat, scarf);
        prev = now;
      }
      if (visible && !reduced.matches && !paused) frame = requestAnimationFrame(draw);
    }
    function restart() {
      cancelAnimationFrame(frame);
      prev = 0;
      draw(performance.now());
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) restart();
      else cancelAnimationFrame(frame);
    });
    io.observe(canvas);
    restart();
    reduced.addEventListener('change', restart);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', restart);
    };
  }, [mood, leap, paused, hideCat]);
  return <canvas width={224} height={133} ref={ref} aria-hidden />;
}
