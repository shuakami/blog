'use client';

import { useEffect, useState, useLayoutEffect, useCallback, useMemo, startTransition } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MusicWait } from './MusicWait';
import { useMusicNavigation } from '@/components/shell/RouteMotion';
import Link from 'next/link';
import { RotateCcw, Shuffle } from '@/components/Kubai';
import { useMusicPlayer } from '@/hooks/use-music-player';
import { triggerHaptic, HapticFeedback } from '@/utils/haptics';
import { Fullscreen, Light, PlayerBar, usePlaybackTime } from './AlbumPlayer';
import { Covers, Shelf, Tracks } from './Collection';

const views = { Covers, Shelf, Tracks };
type View = keyof typeof views;
const names = Object.keys(views) as View[];
const glide = { type: 'spring', stiffness: 365, damping: 26, mass: 0.84 } as const;
export default function MusicPage() {
  const transition = useMusicNavigation();
  const {
    initializePlayer,
    playlist,
    currentSong,
    isPlaying,
    isLoading,
    currentSongIndex,
    handleSongChange,
    handleNextSong,
    handlePrevSong,
    handleTogglePlay,
    audioRef,
    hasMore,
    loadMoreSongsForUI,
  } = useMusicPlayer();
  const [mounted, setMounted] = useState(false);
  const [more, setMore] = useState(false);
  const reduced = useReducedMotion();
  const [view, setView] = useState<View>('Covers');
  const [ready, setReady] = useState(false);
  const tab = names.indexOf(view);
  const spring = reduced ? { duration: 0 } : glide;
  const song = mounted ? currentSong : null;
  const { elapsed, duration, seek, playing } = usePlaybackTime(audioRef, song?.url);
  // Prepare the other layouts after the first fan-out. Keeping their image
  // nodes alive also preserves decoded artwork and each panel's scroll state.
  const available = !!song;
  useEffect(() => {
    if (!available || ready) return;
    const timer = window.setTimeout(() => startTransition(() => setReady(true)), 880);
    return () => clearTimeout(timer);
  }, [available, ready]);

  useLayoutEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!song) return;
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey || event.repeat) return;
      const target = event.target as HTMLElement;
      if (
        target.closest('input,textarea,dialog,[contenteditable=true]') ||
        document.querySelector('dialog[open]')
      )
        return;
      if (event.key === 'ArrowRight') handleNextSong();
      else if (event.key === 'ArrowLeft') handlePrevSong();
      else if (event.key === ' ' && !target.closest('button,a')) {
        event.preventDefault();
        handleTogglePlay();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [song, handleNextSong, handlePrevSong, handleTogglePlay]);

  const pick = useCallback(
    (index: number) => {
      triggerHaptic(HapticFeedback.Light);
      if (index === currentSongIndex) handleTogglePlay();
      else {
        handleSongChange(index);
        if (!isPlaying) handleTogglePlay();
      }
    },
    [currentSongIndex, handleSongChange, handleTogglePlay, isPlaying],
  );

  const moreButton = useMemo(
    () =>
      hasMore && (
        <button
          type="button"
          className="audio-more"
          disabled={more || isLoading}
          onClick={async () => {
            setMore(true);
            try {
              await loadMoreSongsForUI();
            } finally {
              setMore(false);
            }
          }}
        >
          {more ? 'Loading…' : 'More'}
        </button>
      ),
    [hasMore, more, isLoading, loadMoreSongsForUI],
  );

  return (
    <div className="audio-room" data-view={view}>
      <Light song={song} />
      <header className="music-top">
        <Link className="music-brand" href="/" onNavigate={transition('/')} aria-label="返回 Shuakami 首页">
          <img width="35" height="35" alt="" src="/friends/assets/avatars/shuakami.jpg" />
          <h1>Music</h1>
        </Link>
        {song && (
          <nav aria-label="显示方式" className="music-switch">
            <motion.span
              aria-hidden
              className="music-indicator"
              initial={false}
              animate={{ x: tab * 100 + '%' }}
              transition={spring}
            >
              <motion.span
                className="indicator-labels"
                initial={false}
                animate={{ x: -tab * 100 + '%' }}
                transition={spring}
              >
                {names.map((name) => (
                  <span key={name}>{name}</span>
                ))}
              </motion.span>
            </motion.span>
            {names.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={view === name}
                onClick={() => {
                  if (name !== view) {
                    setReady(true);
                    setView(name);
                  }
                }}
              >
                {name}
              </button>
            ))}
          </nav>
        )}
        <div className="music-tools">
          {song && playlist.length > 1 && (
            <button
              className="audio-tool"
              aria-label="随机播放一首"
              onClick={() =>
                pick(
                  (currentSongIndex + 1 + Math.floor(Math.random() * (playlist.length - 1))) %
                    playlist.length,
                )
              }
            >
              <Shuffle size={19} />
            </button>
          )}
          <Fullscreen />
        </div>
      </header>
      {song ? (
        <>
          <div className="music-body">
            {names.map((name, i) => {
              const Gallery = views[name];
              const active = view === name;
              if (!active && !ready) return null;
              return (
                <div
                  key={name}
                  className="music-panel"
                  data-panel={name}
                  inert={!active}
                  data-side={Math.sign(i - tab)}
                >
                  <Gallery
                    tracks={playlist}
                    index={currentSongIndex}
                    playing={playing}
                    choose={pick}
                    active={active}
                  >
                    {name === 'Tracks' && moreButton}
                  </Gallery>
                </div>
              );
            })}
          </div>
          <PlayerBar
            song={song}
            audioRef={audioRef}
            elapsed={elapsed}
            duration={duration || song.duration}
            requested={isPlaying}
            seekable={duration > 0}
            onPlay={handleTogglePlay}
            onPrev={handlePrevSong}
            onNext={handleNextSong}
            onSeek={seek}
          />
        </>
      ) : !mounted || isLoading ? (
        <MusicWait />
      ) : (
        <div className="music-message" role="status">
          <p>The band has not arrived. Check back later.</p>
          <button onClick={() => void initializePlayer()}>
            <RotateCcw size={16} />
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
