'use client';

import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useMusicPlayer } from '@/hooks/use-music-player';
import { prefetchNearbyLyrics } from '@/lib/music';
import { MusicWait } from './MusicWait';
import { FollowingTrack, PlayerBar, usePlaybackTime } from './AlbumPlayer';

// This control surface stays mounted through list, lyrics and loading states.
// Direct links to a different recording still use that recording's local audio.
export default function MusicLayout({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { currentSong, currentSongIndex, playlist, hasMore, isPlaying, activate } = useMusicPlayer();
  useEffect(activate, [activate]);
  const [following, setFollowing] = useState<string | null>(null);
  const id = currentSong ? String(currentSong.id) : null;
  const detail = path !== '/music';
  const attached = detail && id && (path === '/music/' + id || following === path);
  // The global player warms its queue during playback. Also cover paused
  // browsing and a shared link that points at a different song in this list.
  useEffect(() => {
    const detached = detail && !attached;
    if (isPlaying && !detached) return;
    const index = detached ? playlist.findIndex(song => '/music/' + song.id === path) : currentSongIndex;
    return prefetchNearbyLyrics(playlist, index, hasMore);
  }, [playlist, currentSongIndex, hasMore, isPlaying, detail, attached, path]);

  useLayoutEffect(() => {
    if (!attached) {
      setFollowing(null);
      return;
    }
    setFollowing(path);
    if (path !== '/music/' + id) router.replace(('/music/' + id) as never, { scroll: false });
  }, [attached, id, path, router]);

  return (
    <FollowingTrack.Provider value={attached ? id : null}>
      <div className="loading-stage music-stage" aria-hidden><MusicWait /></div>
      {children}
      {(!detail || attached) && <PlaylistDock detail={detail} />}
    </FollowingTrack.Provider>
  );
}

function PlaylistDock({ detail }: { detail: boolean }) {
  const { currentSong, audioRef, isPlaying, handleTogglePlay, handlePrevSong, handleNextSong } = useMusicPlayer();
  const [mounted, setMounted] = useState(false);
  useLayoutEffect(() => setMounted(true), []);
  const { elapsed, duration, seek } = usePlaybackTime(audioRef, currentSong?.url);
  if (!mounted || !currentSong) return null;

  return (
    <PlayerBar
      shared={detail}
      song={currentSong}
      audioRef={audioRef}
      elapsed={elapsed}
      duration={duration || currentSong.duration}
      requested={isPlaying}
      seekable={duration > 0}
      onPlay={handleTogglePlay}
      onPrev={handlePrevSong}
      onNext={handleNextSong}
      onSeek={seek}
    />
  );
}
