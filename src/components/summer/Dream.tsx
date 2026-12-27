'use client';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Pause, Play, X, Download, RotateCcw } from '@/components/KubaiCore';
import { lake, type Touch } from './lake';

export function SummerPrint({ aspect = 1.5, time = 0 }: { aspect?: number; time?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    lake(ref.current!, aspect).play(time);
  }, [aspect, time]);
  return <canvas ref={ref} className="summer-print" aria-hidden />;
}

export function printLake(aspect: number = 16 / 9, source?: HTMLCanvasElement) {
  const el = source ?? document.createElement('canvas');
  if (!source) lake(el, aspect).play(0);
  const high = document.createElement('canvas');
  const zoom = Math.ceil(2300 / Math.max(el.width, el.height));
  high.width = el.width * zoom;
  high.height = el.height * zoom;
  const c = high.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  c.drawImage(el, 0, 0, high.width, high.height);
  high.toBlob((blob) => {
    if (!blob) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'Shuakami-Summer-' + high.width + 'x' + high.height + '.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  });
}
type Origin = { x: number; y: number };
export function Dream({
  children,
  className,
  label = '打开夏日湖畔',
}: {
  children: ReactNode;
  className: string;
  label?: string;
}) {
  const [origin, set] = useState<Origin | null>(null);
  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={label}
        aria-haspopup="dialog"
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          set({
            x: e.detail ? e.clientX : box.left + box.width / 2,
            y: e.detail ? e.clientY : box.top + box.height / 2,
          });
        }}
      >
        {children}
      </button>
      {origin && createPortal(<Summer origin={origin} done={() => set(null)} />, document.body)}
    </>
  );
}
function Summer({ origin, done }: { origin: Origin; done: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [paused, toggle] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const time = useRef(0),
    events = useRef<Touch[]>([]),
    freeze = useRef(paused);
  const closing = useRef(false);
  function star(radius: number) {
    const { x, y } = origin;
    return (
      'polygon(' +
      Array.from({ length: 10 }, (_, i) => {
        const a = (i * Math.PI) / 5 - Math.PI / 2,
          r = radius * (i % 2 ? 0.52 : 1);
        return x + Math.cos(a) * r + 'px ' + (y + Math.sin(a) * r) + 'px';
      }).join(',') +
      ')'
    );
  }
  function leave() {
    if (closing.current) return;
    closing.current = true;
    const d = dialog.current!;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) {
      d.close();
      return;
    }
    d.animate([{ clipPath: star(3 * Math.max(innerWidth, innerHeight)) }, { clipPath: star(0) }], {
      duration: 510,
      easing: 'cubic-bezier(.5,0,.3,1)',
      fill: 'forwards',
    }).onfinish = () => d.close();
  }
  useLayoutEffect(() => {
    const d = dialog.current!,
      el = canvas.current!;
    d.showModal();
    const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const extent = Math.max(innerWidth, innerHeight);
    if (!reduce)
      d.animate(
        [
          { clipPath: star(1) },
          { clipPath: star(86), offset: 0.19 },
          { clipPath: star(extent * 0.22), offset: 0.38 },
          { clipPath: star(extent * 0.56), offset: 0.56 },
          { clipPath: star(extent * 1.36), offset: 0.78 },
          { clipPath: star(3 * Math.max(innerWidth, innerHeight)) },
        ],
        { duration: 1040, easing: 'cubic-bezier(.32,.15,.51,.97)' },
      );
    let scene = lake(el, innerWidth / innerHeight);
    scene.play(0);
    let frame = 0,
      prev = performance.now();
    const resize = () => {
      scene = lake(el, d.clientWidth / d.clientHeight);
      events.current = [];
      scene.play(time.current);
    };
    const tick = (now: number) => {
      if (now - prev >= 1000 / 30) {
        if (!freeze.current && !document.hidden) {
          time.current += Math.min(0.1, (now - prev) * 0.001);
          scene.play(time.current, events.current);
        }
        prev = now;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);
  useEffect(() => {
    freeze.current = paused;
  }, [paused]);
  function launch(px: number, py: number) {
    const el = canvas.current!,
      x = px * el.width,
      y = py * el.height;
    const water = y > 187 && y < 253 && !(px < 0.46 && y < 203);
    events.current = [
      ...events.current.filter((v) => time.current - v.at < 5).slice(-6),
      { x, y, water, at: time.current },
    ];
    toggle(false);
  }
  return (
    <dialog
      ref={dialog}
      className="daydream"
      aria-label="夏日湖畔"
      onClose={done}
      onCancel={(e) => {
        e.preventDefault();
        leave();
      }}
    >
      <button
        type="button"
        className="lake-window"
        aria-label="点天空放纸飞机，点湖面打水漂"
        onClick={(e) => launch(e.detail ? e.clientX / innerWidth : 0.25, e.detail ? e.clientY / innerHeight : 0.48)}
      >
        <canvas ref={canvas} />
      </button>
      <div className="lake-controls">
        <button aria-label={paused ? '继续' : '暂停'} onClick={() => toggle(!paused)}>
          {paused ? <Play /> : <Pause />}
        </button>
        <button
          aria-label="重新开始"
          onClick={() => {
            time.current = 0;
            events.current = [];
            toggle(false);
          }}
        >
          <RotateCcw />
        </button>
        <button aria-label="保存这一帧" onClick={() => printLake(1, canvas.current!)}>
          <Download />
        </button>
        <button aria-label="返回博客" onClick={leave}>
          <X />
        </button>
      </div>
    </dialog>
  );
}
