'use client';

import { useEffect, useState, useLayoutEffect } from 'react';
import { useMusicNavigation } from '@/components/shell/RouteMotion';
import Link from 'next/link';
import { RotateCcw, Shuffle } from '@/components/Kubai';
import { useMusicPlayer } from '@/hooks/use-music-player';
import { triggerHaptic, HapticFeedback } from '@/utils/haptics';
import { Fullscreen, Light, PlayerBar, usePlaybackTime } from './AlbumPlayer';
import { Covers, Shelf, Tracks } from './Collection';

const views = { Covers, Shelf, Tracks };
type View = keyof typeof views;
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
  const [view, setView] = useState<View>('Covers');
  const song = mounted ? currentSong : null;
  const { elapsed, duration, seek, playing } = usePlaybackTime(audioRef, song?.url);
  const Gallery = views[view];

  useLayoutEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!song) return;
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey || event.repeat) return;
      const target = event.target as HTMLElement;
      if (target.closest('input,textarea,dialog,[contenteditable=true]') || document.querySelector('dialog[open]'))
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

  function pick(index: number) {
    triggerHaptic(HapticFeedback.Light);
    if (index === currentSongIndex) handleTogglePlay();
    else {
      handleSongChange(index);
      if (!isPlaying) handleTogglePlay();
    }
  }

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
            {(Object.keys(views) as View[]).map((name) => (
              <button key={name} type="button" aria-pressed={view === name} onClick={() => setView(name)}>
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
                pick((currentSongIndex + 1 + Math.floor(Math.random() * (playlist.length - 1))) % playlist.length)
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
          <div className="music-body" key={view}>
            <Gallery tracks={playlist} index={currentSongIndex} playing={playing} choose={pick}>
              {view === 'Tracks' && hasMore && (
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
              )}
            </Gallery>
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
      ) : (
        <div className="music-message" role="status">
          <p>{!mounted || isLoading ? 'Loading…' : 'The band has not arrived. Check back later.'}</p>
          {mounted && !isLoading && (
            <button onClick={() => void initializePlayer()}>
              <RotateCcw size={16} />
              Retry
            </button>
          )}
        </div>
      )}
    </div>
  );
}
