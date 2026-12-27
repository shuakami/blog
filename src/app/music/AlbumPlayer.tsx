'use client';

import {
  createContext,
  useEffect,
  useState,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
  type RefObject,
} from 'react';
import { Music, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, Maximize2, X } from '@/components/Kubai';
import type { UnifiedSong } from '@/lib/types';
import { useRouteNavigation } from '@/components/shell/RouteMotion';
import Link from 'next/link';
import { coverSrc } from '@/lib/cover-src';
import './music.css';

export { formatTime, usePlaybackTime } from '@/hooks/use-playback-time';
import { formatTime } from '@/hooks/use-playback-time';

// The current track can change before the lyrics route finishes replacing its URL.
export const FollowingTrack = createContext<string | null>(null);

export function DiscAction({ playing }: { playing: boolean }) {
  return (
    <span className="disc-action" data-playing={playing} aria-hidden>
      <Play size={48} />
      <Pause size={48} />
    </span>
  );
}

export function Artwork({
  song,
  lazy = false,
  priority,
  palette = false,
}: {
  song: UnifiedSong;
  lazy?: boolean;
  priority?: 'high' | 'low' | 'auto';
  palette?: boolean;
}) {
  const [plain, setPlain] = useState('');
  const [broken, setBroken] = useState('');
  if (!song.coverUrl || broken === song.coverUrl)
    return (
      <span className="art-blank">
        <Music size={32} />
      </span>
    );
  return (
    <img
      key={plain === song.coverUrl ? 'plain' : 'cover'}
      className="art-image"
      draggable={false}
      alt=""
      crossOrigin={palette && plain !== song.coverUrl ? 'anonymous' : undefined}
      src={coverSrc(song.coverUrl)}
      decoding={lazy ? 'async' : 'auto'}
      onLoad={(event) => {
        // Finish decoding nearby art before a hidden panel is brought forward.
        if (!lazy) void event.currentTarget.decode().catch(() => {});
      }}
      fetchPriority={priority}
      loading={lazy ? 'lazy' : 'eager'}
      onError={() => (palette && plain !== song.coverUrl ? setPlain(song.coverUrl) : setBroken(song.coverUrl))}
    />
  );
}

// Keep the last decoded cover underneath the incoming one until it settles.
export function ChangingArt({ song }: { song: UnifiedSong }) {
  const [layers, setLayers] = useState([song]);
  const current = layers.at(-1)!;
  useEffect(() => {
    if (song.coverUrl === current.coverUrl) return;
    let active = true;
    const next = new Image();
    next.src = coverSrc(song.coverUrl || '');
    next.decode().then(
      () => {
        if (active)
          setLayers((old) =>
            matchMedia('(prefers-reduced-motion: reduce)').matches ? [song] : [...old.slice(-1), song],
          );
      },
      () => {
        if (active) setLayers([song]);
      },
    );
    return () => {
      active = false;
    };
  }, [song.coverUrl, current.coverUrl]);
  return layers.map((item, i) => (
    <span
      key={item.coverUrl || item.id}
      className="art-layer"
      data-incoming={i > 0}
      onAnimationEnd={() => setLayers((old) => (old.at(-1) === item ? [item] : old))}
    >
      <Artwork song={item} />
    </span>
  ));
}

export { Light } from './RoomLight';

export function Fullscreen() {
  const [supported, setSupported] = useState(false);
  const [full, setFull] = useState(false);
  useEffect(() => {
    setSupported(document.fullscreenEnabled);
    function update() {
      setFull(!!document.fullscreenElement);
    }
    update();
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);
  if (!supported) return null;
  return (
    <button
      className="audio-tool"
      aria-label={full ? '退出全屏' : '全屏'}
      onClick={() => {
        const request = document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen();
        void request.catch(() => setSupported(false));
      }}
    >
      {full ? <X size={20} /> : <Maximize2 size={21} />}
    </button>
  );
}

function Slider({ value, max, ...props }: InputHTMLAttributes<HTMLInputElement> & { value: number; max: number }) {
  const fraction = Math.max(0, Math.min(1, value / max));
  return (
    <span className="audio-slider" style={{ '--level': fraction } as CSSProperties}>
      <input {...props} type="range" min={0} max={max} value={value} />
    </span>
  );
}

function Volume({ audioRef }: { audioRef: RefObject<HTMLAudioElement | null> }) {
  const [volume, setVolume] = useState(1);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const sync = () => setVolume(audio.muted ? 0 : audio.volume);
    sync();
    audio.addEventListener('volumechange', sync);
    return () => audio.removeEventListener('volumechange', sync);
  }, [audioRef]);
  return (
    <div className="audio-volume">
      <button
        aria-label={volume ? '静音' : '取消静音'}
        onClick={() => {
          const audio = audioRef.current;
          if (!audio) return;
          if (!audio.volume) audio.volume = 1;
          audio.muted = !!volume;
        }}
      >
        {volume ? <Volume2 size={20} /> : <VolumeX size={20} />}
      </button>
      <Slider
        aria-label="音量"
        max={1}
        step={0.01}
        value={volume}
        onChange={(e) => {
          const audio = audioRef.current;
          if (!audio) return;
          audio.muted = false;
          audio.volume = Number(e.target.value);
        }}
      />
    </div>
  );
}

export function PlayerBar({
  song,
  audioRef,
  elapsed,
  duration,
  requested,
  playable = true,
  seekable,
  onSeek,
  onPlay,
  onPrev,
  onNext,
  shared = false,
}: {
  song: UnifiedSong;
  audioRef: RefObject<HTMLAudioElement | null>;
  elapsed: number;
  duration: number;
  requested: boolean;
  playable?: boolean;
  seekable: boolean;
  onSeek: (seconds: number) => void;
  onPlay: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  shared?: boolean;
}) {
  const transition = useRouteNavigation();
  const identity = (
    <>
      <span className="bar-art">
        <ChangingArt song={song} />
      </span>
      <span className="bar-copy" key={song.id}>
        <strong>{song.title}</strong>
        <span>{song.artist}</span>
      </span>
    </>
  );
  return (
    <div className="audio-dock">
      <section className="audio-bar" aria-label="播放控制">
        {song.coverUrl && (
          <span
            className="bar-wash"
            key={song.coverUrl}
            aria-hidden
            style={{
              backgroundImage: 'url(' + JSON.stringify(coverSrc(song.coverUrl)) + ')',
            }}
          />
        )}
        {shared ? (
          <div className="bar-identity">{identity}</div>
        ) : (
          <Link
            className="bar-identity"
            href={`/music/${song.id}` as never}
            onNavigate={transition(`/music/${song.id}`)}
            aria-label={song.title + ' 单曲与歌词'}
          >
            {identity}
          </Link>
        )}
        <div className="audio-keys">
          {onPrev && (
            <button type="button" onClick={onPrev} aria-label="上一首">
              <SkipBack size={32} />
            </button>
          )}
          <button
            type="button"
            className="audio-main"
            data-playing={requested}
            onClick={onPlay}
            disabled={!playable}
            aria-label={requested ? '暂停' : '播放'}
          >
            <Play size={35} />
            <Pause size={35} />
          </button>
          {onNext && (
            <button type="button" onClick={onNext} aria-label="下一首">
              <SkipForward size={32} />
            </button>
          )}
        </div>
        <div className="audio-seek">
          <time>{formatTime(elapsed)}</time>
          <Slider
            max={duration || 1}
            value={elapsed}
            step={0.1}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="播放进度"
            aria-valuetext={formatTime(elapsed) + ' / ' + formatTime(duration)}
            disabled={!seekable}
          />
          <time>{duration ? formatTime(duration) : '–:––'}</time>
        </div>
        <Volume audioRef={audioRef} />
      </section>
    </div>
  );
}

export function CoverTitle({
  song,
  shared = false,
  children,
}: {
  song: UnifiedSong;
  shared?: boolean;
  children?: ReactNode;
}) {
  const transition = useRouteNavigation();
  const Heading = shared ? 'h1' : 'h2';
  return (
    <div className="cover-title" key={song.id}>
      <Heading>
        {shared ? (
          song.title
        ) : (
          <Link href={`/music/${song.id}` as never} onNavigate={transition(`/music/${song.id}`)}>
            {song.title}
          </Link>
        )}
      </Heading>
      <p>{song.artist}</p>
      {children}
    </div>
  );
}
