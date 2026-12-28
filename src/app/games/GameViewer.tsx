'use client';

import { useEffect, useLayoutEffect, useRef, useState, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, Volume2, VolumeX, X } from '@/components/Kubai';
import { games } from './games';
import { still } from './stills';

type Frame = { index: number; shot: number };

export function useSwipe(move: (amount: number) => void) {
  const origin = useRef<React.Touch | null>(null);
  return {
    onTouchStart(e: TouchEvent) {
      origin.current = e.touches.length === 1 ? e.touches[0] : null;
    },
    onTouchCancel() {
      origin.current = null;
    },
    onTouchEnd(e: TouchEvent) {
      const start = origin.current;
      if (!start) return;
      origin.current = null;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.35)) move(dx < 0 ? 1 : -1);
    },
  };
}

// Keep the opaque base in place until the new frame covers it. When a swipe
// interrupts a dissolve, the whole visible composite becomes the next base.
export function Still({ index, shot, large = false }: Frame & { large?: boolean }) {
  const [layers, setLayers] = useState([{ id: 0, shot }]);
  const sequence = useRef(0);
  const front = layers[layers.length - 1];
  useEffect(() => {
    if (front.shot === shot) return;
    const next = new Image();
    next.src = still(index, shot);
    let current = true;
    next.decode().then(() => {
      if (!current) return;
      const layer = { id: ++sequence.current, shot };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) setLayers([layer]);
      else setLayers((old) => [...old, layer]);
    }).catch(() => {
      // Leave the last complete frame on screen when a still is unavailable.
    });
    return () => { current = false; };
  }, [index, shot, front.shot]);

  return (
    <span className="game-frames">
      {layers.map((layer, i) => (
        <img
          key={layer.id}
          decoding="async"
          fetchPriority={large || index === 0 ? 'high' : 'auto'}
          src={still(index, layer.shot)}
          alt={layer === front ? games[index].title + ' 截图 ' + (layer.shot + 1) : ''}
          loading={large || index === 0 || i ? 'eager' : 'lazy'}
          draggable={false}
          data-dissolve={i > 0}
          onAnimationEnd={() => {
            setLayers((old) => old[old.length - 1] === layer ? [layer] : old);
          }}
        />
      ))}
    </span>
  );
}

type ViewerProps = Frame & {
  startOn: 'stills' | 'trailer';
  move: (step: number) => void;
  select: (n: number) => void;
  close: () => void;
};

// Sample a few colours from the local still rather than enlarging its shapes.
// Keep the previous light until the next image is ready, just like the stills.
function ViewerLight({ index, shot }: Frame) {
  const [lights, setLights] = useState<{ id: number; background: string }[]>([]);
  const sequence = useRef(0);

  useEffect(() => {
    let active = true;
    const image = new Image();
    image.src = still(index, shot);
    image.decode().then(() => {
      if (!active) return;
      const canvas = document.createElement('canvas');
      canvas.width = 4;
      canvas.height = 3;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) return;
      context.drawImage(image, 0, 0, 4, 3);
      const pixels = context.getImageData(0, 0, 4, 3).data;
      const sample = (columns: number[], alpha: number) => {
        let best = 0;
        let score = -1;
        for (let row = 0; row < 3; row++) for (const column of columns) {
          const at = (row * 4 + column) * 4;
          const channels = [pixels[at], pixels[at + 1], pixels[at + 2]];
          const candidate = Math.max(...channels) + (Math.max(...channels) - Math.min(...channels)) * .5;
          if (candidate > score) { score = candidate; best = at; }
        }
        const peak = Math.max(pixels[best], pixels[best + 1], pixels[best + 2], 1);
        const gain = Math.min(2.5, Math.max(1, 125 / peak));
        const channel = (offset: number) => Math.min(200, Math.round(pixels[best + offset] * gain));
        return `rgba(${channel(0)}, ${channel(1)}, ${channel(2)}, ${alpha})`;
      };
      const background = [
        `radial-gradient(ellipse 58% 56% at 17% 32%, ${sample([0, 1], 0.46)}, transparent 75%)`,
        `radial-gradient(ellipse 58% 56% at 84% 32%, ${sample([2, 3], 0.46)}, transparent 75%)`,
        `radial-gradient(ellipse 64% 44% at 50% 88%, ${sample([1, 2], 0.32)}, transparent 76%)`,
        '#101117',
      ].join(', ');
      const light = { id: ++sequence.current, background };
      setLights((previous) => [...previous.slice(-1), light]);
    }).catch(() => { /* Keep the last complete light if the image cannot load. */ });
    return () => { active = false; };
  }, [index, shot]);

  return (
    <div className="game-glow" aria-hidden="true">
      {lights.map((light) => (
        <span key={light.id} className="game-glow-layer" style={{ background: light.background }}
          onAnimationEnd={() => setLights((previous) => previous.at(-1)?.id === light.id ? [light] : previous)} />
      ))}
    </div>
  );
}

export function GameViewer({ index, shot, startOn, move, select, close }: ViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [film, setFilm] = useState(startOn === 'trailer');
  const game = games[index];
  const swipe = useSwipe(move);
  useLayoutEffect(() => {
    const node = dialog.current!;
    const root = document.documentElement;
    const gutter = root.style.scrollbarGutter;
    // Only reserve space for an actual, non-overlay scrollbar before scroll lock.
    const reserve = window.innerWidth > root.clientWidth && !getComputedStyle(root).scrollbarGutter?.includes('stable');
    if (reserve) root.style.scrollbarGutter = 'stable';
    node.showModal();
    return () => {
      node.close();
      if (reserve) root.style.scrollbarGutter = gutter;
    };
  }, []);
  const dismiss = () => {
    const node = dialog.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return close();
    if (node.dataset.closing) return;
    node.dataset.closing = 'true';
    node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, fill: 'forwards' }).onfinish = close;
  };
  return (
    <dialog
      ref={dialog}
      className="game-viewer"
      aria-label={game.title}
      onCancel={(e) => { e.preventDefault(); dismiss(); }}
      onClick={(e) => { if (e.target === e.currentTarget) dismiss(); }}
      onKeyDown={(e) => {
        if (film || e.altKey || e.metaKey || e.ctrlKey) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          move(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
    >
      <ViewerLight index={index} shot={shot} />
      <header className="viewer-title">
        <strong>{game.title}</strong>
        <button aria-label="关闭" onClick={dismiss}><X size={21} /></button>
      </header>
      <div className="viewer-frame" {...(film ? {} : swipe)}>
        <Still index={index} shot={shot} large />
        {film ? (
          <Trailer index={index} shot={shot} />
        ) : (
          <>
            <button className="viewer-back" aria-label="上一张" onClick={() => move(-1)}><ChevronLeft size={25} /></button>
            <button className="viewer-forward" aria-label="下一张" onClick={() => move(1)}><ChevronRight size={25} /></button>
          </>
        )}
      </div>
      <nav className="viewer-strip" aria-label="切换截图和预告片">
        {[0, 1, 2].map((n) => (
          <button
            key={n}
            aria-label={game.title + ' 截图 ' + (n + 1)}
            aria-pressed={!film && shot === n}
            onClick={() => { setFilm(false); select(n); }}
          >
            <img src={still(index, n)} alt="" draggable={false} />
          </button>
        ))}
        <button className="viewer-preview" aria-label="预告片" aria-pressed={film} onClick={() => setFilm(true)}>
          <img src={still(index, 0)} alt="" draggable={false} />
          <Play size={19} />
        </button>
      </nav>
    </dialog>
  );
}

const time = (s: number) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

function Trailer({ index, shot }: Frame) {
  const game = games[index];
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, fail] = useState(false);
  const [playing, play] = useState(false);
  const [muted, mute] = useState(true);
  const [duration, setDuration] = useState(0);
  const [elapsed, seek] = useState(0);
  const [idle, setIdle] = useState(false);
  const hide = useRef<number | undefined>(undefined);
  function reveal() {
    setIdle(false);
    clearTimeout(hide.current);
    hide.current = window.setTimeout(() => setIdle(true), 2300);
  }
  useEffect(() => () => clearTimeout(hide.current), []);
  function toggle() {
    const el = video.current;
    if (!el) return;
    if (el.paused) void el.play().catch(() => play(false));
    else el.pause();
  }
  function fullscreen() {
    const el = video.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (document.fullscreenEnabled) void el.parentElement?.requestFullscreen();
    else el.webkitEnterFullscreen?.();
  }
  return (
    <div
      className="game-player"
      data-ready={ready}
      data-idle={idle && playing}
      onPointerMove={reveal}
      onPointerDown={reveal}
      onFocus={reveal}
      onMouseLeave={() => setIdle(true)}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement) return;
        if (e.key === ' ' && e.target === video.current) { e.preventDefault(); toggle(); }
        if (video.current && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
          e.preventDefault();
          video.current.currentTime += e.key === 'ArrowRight' ? 5 : -5;
          reveal();
        }
      }}
    >
      {failed ? (
        <div className="trailer-fallback">
          <p>预告片暂时无法播放</p>
          <a href={game.steam || game.link?.url} target="_blank" rel="noreferrer">
            前往 {game.steam ? 'Steam' : game.link?.label} 查看 <ChevronRight size={16} />
          </a>
        </div>
      ) : (
        <>
          <video
            ref={video}
            poster={still(index, shot)}
            src={game.video}
            autoPlay
            playsInline
            muted={muted}
            tabIndex={0}
            aria-label={game.title + ' 预告片'}
            onClick={toggle}
            onDoubleClick={fullscreen}
            onPlay={() => { play(true); reveal(); }}
            onPause={() => play(false)}
            onError={() => fail(true)}
            onCanPlay={() => setReady(true)}
            onLoadedMetadata={(e) => {
              const media = e.currentTarget;
              if (Number.isFinite(media.duration)) setDuration(media.duration);
              if (game.startTime && game.startTime < media.duration) media.currentTime = game.startTime;
            }}
            onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
          />
          {!ready && <span className="trailer-loading" role="status" aria-label="载入预告片" />}
          <div className="trailer-controls">
            <button aria-label={playing ? '暂停' : '播放'} onClick={toggle}>{playing ? <Pause /> : <Play />}</button>
            <span>{time(elapsed)}</span>
            <input type="range" aria-label="播放进度" min={0} max={duration} step={0.1} value={elapsed}
              style={{ backgroundSize: (duration ? elapsed / duration * 100 : 0) + '% 3px' }}
              onChange={(e) => {
                if (video.current) video.current.currentTime = Number(e.target.value);
                seek(Number(e.target.value));
              }}
            />
            <span>{time(duration)}</span>
            <button aria-label={muted ? '打开声音' : '静音'} onClick={() => mute(!muted)}>
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
            <button aria-label="切换全屏" onClick={fullscreen}><Maximize2 /></button>
          </div>
        </>
      )}
    </div>
  );
}
