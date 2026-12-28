'use client';

import { useEffect, useRef } from 'react';
import type { Frame } from './gl';

type Renderer = {
  draw: (frame: Frame) => void;
  dispose: () => void;
};

// Share one document clock with winter. After the breeze settles, retain
// the last sunlit frame without running the GPU. A tap stirs the scene.
export default function Scene({ create }: { create: (gl: WebGL2RenderingContext) => Renderer | undefined }) {
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = surface.current!;
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    const studio = canvas.closest<HTMLElement>('.studio')!;
    const frame: Frame = {
      width: 0,
      height: 0,
      time: 0,
      dark: false,
      home: studio.dataset.page === 'index',
      touch: new Float32Array([0, 0, 10]),
    };
    let scene: Renderer | undefined;
    // Do not enqueue more frames while a slow GPU is still finishing the
    // previous one. Resize and theme changes bypass this back-pressure.
    const gpu = gl;
    let pending: WebGLSync | null = null;
    let raf = 0,
      last = 0,
      tap = -10000;
    function draw(now: number) {
      raf = 0;
      if (!scene || document.hidden || !frame.width) return;
      const moving = !reduced.matches && (now < 45000 || now - tap < 2500);
      if (moving) raf = requestAnimationFrame(draw);
      if (moving && now - last < 1000 / 40 - 1) return;
      if (pending) {
        if (last && moving && gpu.clientWaitSync(pending, 0, 0) === gpu.TIMEOUT_EXPIRED) return;
        gpu.deleteSync(pending);
        pending = null;
      }
      last = now;
      // Ease the clock to rest over the last five seconds.
      const seconds = Math.min(45, now / 1000);
      frame.time = reduced.matches ? 2 : seconds - 0.1 * Math.max(0, seconds - 40) ** 2;
      frame.touch[2] = reduced.matches ? 10 : (now - tap) / 1000;
      scene.draw(frame);
      if (moving) pending = gpu.fenceSync(gpu.SYNC_GPU_COMMANDS_COMPLETE, 0);
    }
    function refresh() {
      cancelAnimationFrame(raf);
      frame.home = studio.dataset.page === 'index';
      frame.dark = root.classList.contains('dark');
      last = 0;
      draw(performance.now());
    }
    function resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h || (w === frame.width && h === frame.height)) return;
      frame.width = w;
      frame.height = h;
      const ratio = Math.min(devicePixelRatio, 1.75, Math.sqrt(2800000 / (w * h)));
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      refresh();
    }
    function stir(event: PointerEvent) {
      if (reduced.matches || !event.isPrimary || event.button) return;
      tap = performance.now();
      frame.touch.set([event.clientX, event.clientY, 0]);
      if (!raf) refresh();
    }
    function lost(event: Event) {
      event.preventDefault();
      cancelAnimationFrame(raf);
      pending = null;
      scene = undefined;
    }
    function restore() {
      scene = create(gpu);
      refresh();
    }
    scene = create(gl);
    resize();
    const bounds = new ResizeObserver(resize);
    bounds.observe(canvas);
    const theme = new MutationObserver(refresh);
    theme.observe(root, { attributes: true, attributeFilter: ['class'] });
    theme.observe(studio, { attributes: true, attributeFilter: ['data-page'] });
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restore);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pointerdown', stir, { passive: true });
    reduced.addEventListener('change', refresh);
    return () => {
      cancelAnimationFrame(raf);
      bounds.disconnect();
      theme.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restore);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('pointerdown', stir);
      reduced.removeEventListener('change', refresh);
      gl.deleteSync(pending);
      gl.useProgram(null);
      scene?.dispose();
    };
  }, [create]);
  return <canvas className="season-scene" ref={surface} aria-hidden="true" />;
}
