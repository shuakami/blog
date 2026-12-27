'use client';

import { useId, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { useMusicPlayer } from '@/hooks/use-music-player';
import { formatTime, usePlaybackTime } from '@/hooks/use-playback-time';
import { coverSrc } from '@/lib/cover-src';
import { Cat } from '../pocket/Cat';
import { Pause, Play, SkipBack, SkipForward } from '../Kubai';
import { useRouteNavigation } from './RouteMotion';
import './listening.css';

export function ListeningCat() {
  const { currentSong, isPlaying } = useMusicPlayer();
  const id = useId();
  const [listened, setListened] = useState(false);
  if (!currentSong || !(isPlaying || listened)) return null;
  return (
    <div className="listening-cat" data-playing={isPlaying}>
      <button type="button" className="cat-radio" popoverTarget={id} aria-label={'播放控制，' + currentSong.title}>
        <Cat />
        <span aria-hidden>
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      </button>
      <section
        id={id}
        className="cat-player"
        popover="auto"
        aria-label="迷你播放器"
        onToggle={(event) => {
          const visible = event.currentTarget.matches(':popover-open');
          if (visible) setListened(true);
        }}
      >
        {listened && <MiniPlayer />}
      </section>
    </div>
  );
}

function MiniPlayer() {
  const {
    currentSong: song,
    audioRef,
    isPlaying,
    handleTogglePlay,
    handleNextSong,
    handlePrevSong,
  } = useMusicPlayer();
  const { elapsed, duration, seek } = usePlaybackTime(audioRef, song?.url);
  const navigate = useRouteNavigation();
  if (!song) return null;
  const total = duration || song.duration || 0;
  const art = coverSrc(song.coverUrl || '');
  const href = '/music/' + song.id;
  return (
    <>
      {art && <img key={art} className="cat-scene" src={art} alt="" />}
      <div aria-hidden className="radio-horizon">
        <svg viewBox="0 0 282 40" preserveAspectRatio="none">
          <path d="M0 21 Q30 21 42 17 T68 22 T91 14 T115 19 Q122 21 141 21 T170 18 T192 25 T210 14 T237 22 T282 21" />
          <path d="M0 21 Q35 21 52 25 T74 18 T93 27 T113 22 Q115 21 141 21 T164 24 T186 14 T216 22 T244 19 T282 21" />
        </svg>
        <Cat />
      </div>
      <Link href={href as never} onNavigate={navigate(href)} className="cat-track" key={song.id}>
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
    </>
  );
}
