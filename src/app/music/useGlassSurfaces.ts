'use client';

// Look through the camera at a polished, slightly crowned acrylic face.
// Only the reflected light is rendered here. The artwork stays in the DOM.
import { useLayoutEffect, useRef } from 'react';

function trace(canvas: HTMLCanvasElement, box: DOMRect, eyeX: number, eyeY: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !box.width || !box.height) return;
  // The light sources are soft. A small radiance buffer suffices even on HiDPI.
  const w = Math.ceil(box.width / 3);
  const h = Math.ceil(box.height / 3);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const pixels = ctx.createImageData(w, h);
  const focal = Math.max(innerWidth * 0.76, 700);
  const narrow = box.width < box.height * 0.45;
  const sx = box.width / focal;
  const sy = box.height / focal;
  const ox = (box.left - eyeX) / focal;
  const oy = (box.top - eyeY) / focal;
  const normals = new Float32Array(w);
  const n = narrow ? 19 : 134;
  for (let i = 0; i < w; i++) {
    const u = (i + 0.5) / w;
    normals[i] = (u - 0.5) * (narrow ? 0.077 : 0.025) + 0.34 * (u ** n - (1 - u) ** n);
  }
  for (let j = 0; j < h; j++) {
    const v = (j + 0.5) / h;
    const y = oy + v * sy;
    const ny = (v - 0.5) * 0.046 + 0.35 * (v ** 156 - (1 - v) ** 156);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      const x = ox + u * sx;
      const nx = normals[i];
      // Incident ray (x,y,-1), surface normal (nx,ny,1).
      const dot = 1 - x * nx - y * ny;
      const len = 1 + nx * nx + ny * ny;
      const k = 2 * dot / len;
      if (k <= 1) continue;
      const rx = (x + k * nx) / (k - 1);
      const ry = (y + k * ny) / (k - 1);
      // Intersect the reflected ray with two sloping strip lights and
      // a high window. Roll off at the sides of the studio softboxes.
      const s = rx + 0.54 * ry;
      const left = (s + 0.43) / 0.083;
      const right = (s - 0.32) / 0.044;
      const sky = (ry + 0.49) / 0.13;
      const key = 3.1 / (1 + left ** 4) + 2.1 / (1 + right ** 4);
      const light = key / (1 + ((ry + 0.215) * 3.5) ** 4) + 3.1 / (1 + sky ** 4);
      const cosine = dot / Math.sqrt(len * (1 + x * x + y * y));
      const fresnel = 0.04 + 0.96 * (1 - cosine) ** 5;
      const offset = 4 * (j * w + i);
      pixels.data[offset] = 211;
      pixels.data[offset + 1] = 230;
      pixels.data[offset + 2] = 255;
      pixels.data[offset + 3] = 255 * Math.min(0.45, fresnel * light);
    }
  }
  ctx.putImageData(pixels, 0, 0);
}

// All visible sleeves share a camera and one on-demand animation loop.
export function useGlassSurfaces(count: number) {
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const scene = stage.current;
    if (!scene) return;
    const visible = new Set<HTMLCanvasElement>();
    const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let x = 0.5;
    let y = 0.5;
    let tx = x;
    let ty = y;
    let frame = 0;
    let last = 0;
    function schedule() {
      if (visible.size && !frame) frame = requestAnimationFrame(paint);
    }
    function paint(time: number) {
      frame = 0;
      const t = 1 - Math.exp(-Math.min(34, time - last) / 112);
      last = time;
      x += (tx - x) * t;
      y += (ty - y) * t;
      const eyeX = innerWidth * (0.39 + 0.22 * x);
      const eyeY = innerHeight * (0.4 + 0.2 * y);
      const boxes = Array.from(visible, canvas => ({ canvas, rect: canvas.getBoundingClientRect() }));
      for (const { canvas, rect } of boxes) trace(canvas, rect, eyeX, eyeY);
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.002) schedule();
    }
    function aim(event: PointerEvent) {
      if (!motion.matches || event.pointerType !== 'mouse') return;
      tx = event.clientX / innerWidth;
      ty = event.clientY / innerHeight;
      schedule();
    }
    const resize = new ResizeObserver(schedule);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const canvas = entry.target as HTMLCanvasElement;
        if (entry.isIntersecting) visible.add(canvas);
        else visible.delete(canvas);
      }
      schedule();
    });
    for (const canvas of scene.querySelectorAll<HTMLCanvasElement>('canvas.specular')) {
      observer.observe(canvas);
      resize.observe(canvas);
    }
    window.addEventListener('pointermove', aim, { passive: true });
    window.addEventListener('resize', schedule);
    scene.addEventListener('scroll', schedule, { passive: true });
    scene.addEventListener('transitionend', schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener('pointermove', aim);
      window.removeEventListener('resize', schedule);
      scene.removeEventListener('scroll', schedule);
      scene.removeEventListener('transitionend', schedule);
    };
  }, [count]);
  return stage;
}
