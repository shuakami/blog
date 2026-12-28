'use client';

import { useEffect, useRef, useState } from 'react';
import { createSnow } from './snow';
import { letterSnow } from './letter-snow';
import './winter.css';

// One passing flurry per document. performance.now() keeps the same origin
// through App Router navigation, including routes that unmount the canvas.
const duration = 45_000;
const clearing = 10_000;
const desktopQuery = '(min-width: 961px) and (hover: hover) and (pointer: fine)';

export default function Winter() {
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setFinished(true), Math.max(0, duration - performance.now()));
    return () => clearTimeout(timer);
  }, []);
  return finished ? null : <Snowfall />;
}

function Snowfall() {
  const letters = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (performance.now() >= duration) return;
    const canvas = surface.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = matchMedia(desktopQuery);
    const root = document.documentElement;
    const caps = letterSnow(letters.current!);
    const puff = new Float32Array([0, 0, 2]);
    let snow: ReturnType<typeof createSnow>;
    let dark = root.classList.contains('dark');
    let last = 0, frame = 0;

    function draw(now = performance.now()) {
      const remaining = Math.max(0, Math.min(1, (duration - now) / clearing));
      const t = reduce.matches ? 0 : now / 1000;
      snow?.draw(t, dark, puff, remaining);
      if (!reduce.matches) caps.draw(t, dark, remaining);
    }

    function animate(now: number) {
      if (now >= duration) return;
      const elapsed = Math.min((now - last) / 1000, .05);
      last = now;
      puff[2] += elapsed;
      draw(now);
      frame = requestAnimationFrame(animate);
    }

    function resume() {
      cancelAnimationFrame(frame);
      if (!snow || document.hidden || performance.now() >= duration) return;
      last = performance.now();
      puff[2] = 2;
      draw(last);
      if (!reduce.matches) frame = requestAnimationFrame(animate);
    }
    function resize() {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      snow?.resize(clientWidth, clientHeight);
      draw();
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
    function restore() {
      snow?.dispose();
      snow = createSnow(canvas, desktop.matches);
      resize();
      resume();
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
    desktop.addEventListener('change', restore);
    window.addEventListener('click', lift);
    restore();

    return () => {
      cancelAnimationFrame(frame);
      bounds.disconnect();
      caps.dispose();
      theme.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restore);
      document.removeEventListener('visibilitychange', resume);
      reduce.removeEventListener('change', resume);
      desktop.removeEventListener('change', restore);
      window.removeEventListener('click', lift);
      snow?.dispose();
    };
  }, []);

  return (
    <>
      <canvas ref={surface} className="winter" aria-hidden="true" />
      <div ref={letters} className="snow-letters" aria-hidden="true" />
    </>
  );
}
