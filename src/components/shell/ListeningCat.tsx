'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMusicPlayer } from '@/hooks/use-music-player';
import { formatTime, usePlaybackTime } from '@/hooks/use-playback-time';
import { rememberListeningOrigin } from '@/lib/nav-trail';
import { coverSrc } from '@/lib/cover-src';
import { Cat } from '../pocket/Cat';
import { Pause, Play, SkipBack, SkipForward } from '../KubaiCore';
import { useRouteNavigation } from './RouteMotion';
import './listening.css';

export function ListeningCat() {
  const { currentSong, isPlaying } = useMusicPlayer();
  const id = useId();
  const path = usePathname();
  const shell = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState<'idle' | 'open' | 'closed'>('idle');
  const open = state === 'open';

  useEffect(() => {
    setState((prev) => prev === 'open' ? 'closed' : prev);
  }, [path]);

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!shell.current?.contains(event.target as Node)) setState('closed');
    }
    function dismiss(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setState('closed');
      trigger.current?.focus({ preventScroll: true });
    }
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', dismiss);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', dismiss);
    };
  }, [open]);

  if (!currentSong || (!isPlaying && state === 'idle')) return null;
  return (
    <div className="listening-cat" ref={shell} data-playing={isPlaying}>
      <button
        ref={trigger}
        type="button"
        className="cat-radio"
        aria-expanded={open}
        aria-controls={id}
        aria-label={'播放控制，' + currentSong.title}
        onClick={() => setState(open ? 'closed' : 'open')}
      >
        <Cat />
        <span aria-hidden>
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      </button>
      <section id={id} className="cat-player" data-open={open} inert={!open} aria-label="迷你播放器">
        {state !== 'idle' && <MiniPlayer active={open} />}
      </section>
    </div>
  );
}

function MiniPlayer({ active }: { active: boolean }) {
  const {
    currentSong: song,
    audioRef,
    isPlaying,
    handleTogglePlay,
    handleNextSong,
    handlePrevSong,
  } = useMusicPlayer();
  const { elapsed, duration, seek } = usePlaybackTime(audioRef, song?.url, active ? 'clock' : 'idle');
  const navigate = useRouteNavigation();
  if (!song) return null;
  const total = duration || song.duration || 0;
  const art = coverSrc(song.coverUrl || '');
  const href = '/music/' + song.id;
  return (
    <div className="cat-stack">
      {art && <img key={art} className="cat-scene" src={art} alt="" />}
      <div aria-hidden className="radio-horizon">
        <svg viewBox="0 0 282 40" preserveAspectRatio="none">
          <path d="M0 21 Q30 21 42 17 T68 22 T91 14 T115 19 Q122 21 141 21 T170 18 T192 25 T210 14 T237 22 T282 21" />
          <path d="M0 21 Q35 21 52 25 T74 18 T93 27 T113 22 Q115 21 141 21 T164 24 T186 14 T216 22 T244 19 T282 21" />
        </svg>
        <Cat />
      </div>
      <Link
        href={href as never}
        onNavigate={(event) => {
          rememberListeningOrigin();
          navigate(href)?.(event);
        }}
        className="cat-track"
        key={song.id}
      >
        {art && <img src={art} alt="" />}
        <span>
          <strong>{song.title}</strong>
          <small>{song.artist}</small>
        </span>
      </Link>
      <div className="cat-time">
        <time>{formatTime(elapsed)}</time>
        <input
          type="range"
          aria-label="播放进度"
          aria-valuetext={formatTime(elapsed) + ' / ' + formatTime(total)}
          min={0}
          max={total || 1}
          step={0.1}
          disabled={!duration}
          value={elapsed}
          onChange={(e) => seek(e.target.valueAsNumber)}
          style={{ '--played': (elapsed / (total || 1)) * 100 + '%' } as CSSProperties}
        />
        <time>−{formatTime(total - elapsed)}</time>
      </div>
      <div className="cat-keys">
        <button type="button" aria-label="上一首" onClick={handlePrevSong}>
          <SkipBack size={32} />
        </button>
        <button type="button" aria-label={isPlaying ? '暂停' : '播放'} onClick={handleTogglePlay}>
          <Play size={40} />
          <Pause size={40} />
        </button>
        <button type="button" aria-label="下一首" onClick={handleNextSong}>
          <SkipForward size={32} />
        </button>
      </div>
    </div>
  );
}
