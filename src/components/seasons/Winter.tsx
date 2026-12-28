'use client';

import { useEffect, useRef } from 'react';
import { createSnow } from './snow';
import './winter.css';

// A flurry passes the reading column. Loose snow on the cat leaves its
// ears at takeoff and settles back while the wind brushes the lower edge.
export default function Winter() {
  const surface = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = surface.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    const wind = new Float32Array(3);
    const puff = new Float32Array([0, 0, 2]);
    let snow = createSnow(canvas);
    let dark = root.classList.contains('dark');
    let time = 0, last = 0, frame = 0;
    let x = 0, y = 0, gust = 0;

    function draw() {
      snow?.draw(time, dark, wind, puff);
    }

    function animate(now: number) {
      const elapsed = Math.min((now - last) / 1000, .05);
      last = now;
      time += elapsed;
      puff[2] += elapsed;
      const ease = 1 - Math.exp(-elapsed * 12);
      wind[0] += (x - wind[0]) * ease;
      wind[1] += (y - wind[1]) * ease;
      wind[2] += (gust - wind[2]) * ease;
      gust *= Math.exp(-elapsed * 3.2);
      draw();
      frame = requestAnimationFrame(animate);
    }

    function resume() {
      cancelAnimationFrame(frame);
      if (!snow || document.hidden) return;
      last = performance.now();
      wind[2] = gust = 0;
      puff[2] = 2;
      draw();
      if (!reduce.matches) frame = requestAnimationFrame(animate);
    }
    function resize() {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      snow?.resize(clientWidth, clientHeight);
      draw();
    }
    function move(event: PointerEvent) {
      if (!snow || reduce.matches || event.pointerType === 'touch') return;
      if (wind[2] < .01) {
        wind[0] = event.clientX;
        wind[1] = event.clientY;
      }
      x = event.clientX;
      y = event.clientY;
      gust = Math.min(1, gust + Math.hypot(event.movementX, event.movementY) * .012);
    }
    function lift(event: MouseEvent) {
      if (!snow || reduce.matches || !(event.target instanceof Element)) return;
      const cat = event.target.closest('.cat-landing');
      if (!cat || puff[2] < .45) return;
      const box = cat.getBoundingClientRect();
      puff.set([box.left + box.width * .4, box.top + 3, -.115]);
      cat.querySelector('.cat-snow')?.animate(
        [{ opacity: 1 }, { opacity: 0, offset: .06 }, { opacity: 0, offset: .48 }, { opacity: 1 }],
        { delay: 115, duration: 2300, easing: 'ease-out' },
      );
    }
    function lost(event: Event) {
      event.preventDefault();
      cancelAnimationFrame(frame);
      snow = undefined;
    }
    function start() {
      resize();
      resume();
    }
    function restore() {
      snow = createSnow(canvas);
      start();
    }
    const theme = new MutationObserver(() => {
      dark = root.classList.contains('dark');
      if (reduce.matches) draw();
    });
    theme.observe(root, { attributes: true, attributeFilter: ['class'] });
    const bounds = new ResizeObserver(resize);
    bounds.observe(canvas);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restore);
    document.addEventListener('visibilitychange', resume);
    reduce.addEventListener('change', resume);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('click', lift);
    start();

    return () => {
      cancelAnimationFrame(frame);
      bounds.disconnect();
      theme.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restore);
      document.removeEventListener('visibilitychange', resume);
      reduce.removeEventListener('change', resume);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('click', lift);
      snow?.dispose();
    };
  }, []);

  return <canvas ref={surface} className="winter" aria-hidden="true" />;
}
