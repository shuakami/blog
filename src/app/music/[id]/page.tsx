'use client';

import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MusicWait } from '../MusicWait';
import { useRouteNavigation } from '@/components/shell/RouteMotion';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronLeft, RotateCcw } from '@/components/Kubai';
import { useMusicPlayer } from '@/hooks/use-music-player';
import { cachedTrack, getLyric, getMusicUrl, getSongDetail, invalidateMusicUrl } from '@/lib/music';
import type { LyricLine, UnifiedSong } from '@/lib/types';
import {
  FollowingTrack,
  DiscAction,
  Artwork,
  CoverTitle,
  Fullscreen,
  Light,
  PlayerBar,
  usePlaybackTime,
} from '../AlbumPlayer';

function parseLyrics(lrc: string): LyricLine[] {
  const lyrics: LyricLine[] = [];
  for (const line of lrc.split('\n')) {
    const timestamps = [...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
    const text = line.replace(/^(?:\[\d+:\d+(?:\.\d+)?\])+/, '').trim();
    if (!text) continue;
    for (const [, minutes, seconds] of timestamps) {
      lyrics.push({ time: Number(minutes) * 60 + Number(seconds), text });
    }
  }
  return lyrics.sort((a, b) => a.time - b.time);
}

export default function MusicSharePage() {
  const params = useParams<{ id: string }>();
  const id = useContext(FollowingTrack) ?? params.id;
  // Reset the standalone player when navigating directly between shared tracks.
  return <SharedTrack key={id} id={id} />;
}

function SharedTrack({ id }: { id: string }) {
  const transition = useRouteNavigation();
  const {
    playlist,
    currentSong,
    isPlaying: playlistPlaying,
    handleTogglePlay: togglePlaylist,
    audioRef: player,
    setPlaylist,
  } = useMusicPlayer();
  const shared = !!currentSong && String(currentSong.id) === id;
  const listed = playlist.find((track) => String(track.id) === id);
  const [data, setData] = useState(() => cachedTrack(id));
  const [loading, setLoading] = useState(true);
  const [attempt, retry] = useState(0);
  const [requested, setRequested] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const local = useRef<HTMLAudioElement>(null);
  const audioRef = shared ? player : local;
  const lyricPane = useRef<HTMLElement>(null);
  const { detail, lyric } = data;
  const url = shared ? currentSong?.url : data.url;
  const song: UnifiedSong | null = listed
    ? { ...listed, url }
    : detail
      ? {
          id,
          title: detail.name,
          artist: detail.ar?.map((artist) => artist.name).join(', ') || detail.singer || 'Unknown',
          album: detail.al?.name || detail.album || '',
          coverUrl: detail.al?.picUrl || detail.picimg || '',
          duration: detail.dt ? Math.floor(detail.dt / 1000) : 0,
          url,
        }
      : null;
  const lrc = listed?.lyrics?.original ?? lyric?.lrc;
  const lyrics = useMemo(() => parseLyrics(lrc || ''), [lrc]);
  const { elapsed, duration, seek } = usePlaybackTime(audioRef, url);
  const currentLine = lyrics.findLastIndex((line) => line.time <= elapsed);
  const canPlay = !!url && !mediaError;

  useEffect(() => {
    const key = Number(id);
    if (!Number.isSafeInteger(key) || key <= 0) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    async function hydrate() {
      const requests: Promise<void>[] = [];
      if (!listed && !detail)
        requests.push(
          getSongDetail(key).then((detail) => {
            if (active) setData((prev) => ({ ...prev, detail }));
          }),
        );
      if (lrc === undefined)
        requests.push(
          getLyric(key).then((lyric) => {
            if (active) setData((prev) => ({ ...prev, lyric }));
          }),
        );
      if (!url)
        requests.push(
          getMusicUrl(key).then((result) => {
            if (!active || !result?.url) return;
            if (shared) {
              setPlaylist((old) =>
                old.map((track) => (String(track.id) === id ? { ...track, url: result.url } : track)),
              );
            } else {
              setData((prev) => ({ ...prev, url: result.url }));
            }
          }),
        );
      await Promise.allSettled(requests);
      if (active) setLoading(false);
    }
    void hydrate();
    return () => {
      active = false;
    };
  }, [id, attempt, !!listed, !!detail, lrc !== undefined, !!url, shared, setPlaylist]);

  useEffect(() => {
    if (playlistPlaying) local.current?.pause();
    return () => local.current?.pause();
  }, [playlistPlaying]);

  useLayoutEffect(() => {
    const pane = lyricPane.current;
    const line = pane?.querySelector<HTMLElement>('button[aria-current]');
    if (!pane) return;
    if (!line) {
      pane.scrollTop = 0;
      return;
    }
    // The section scrolls. Its nested list is as tall as all the lyrics.
    function follow(instant: boolean) {
      if (!pane || !line) return;
      const top = line.offsetTop + line.offsetHeight / 2 - pane.clientHeight * 0.42;
      const jump =
        instant ||
        Math.abs(top - pane.scrollTop) > pane.clientHeight ||
        matchMedia('(prefers-reduced-motion: reduce)').matches;
      pane.scrollTo({ top, behavior: jump ? 'instant' : 'smooth' });
    }
    follow(false);
    let width = pane.clientWidth,
      height = pane.clientHeight,
      lineHeight = line.offsetHeight;
    const resize = new ResizeObserver(() => {
      if (width === pane.clientWidth && height === pane.clientHeight && lineHeight === line.offsetHeight) return;
      width = pane.clientWidth;
      height = pane.clientHeight;
      lineHeight = line.offsetHeight;
      follow(true);
    });
    resize.observe(pane);
    resize.observe(line);
    return () => resize.disconnect();
  }, [currentLine, lyrics, !!song]);

  function start() {
    if (!canPlay || !audioRef.current) return;
    if (shared) {
      if (!playlistPlaying) togglePlaylist();
      return;
    }
    if (playlistPlaying) togglePlaylist();
    void audioRef.current.play().catch(() => setRequested(false));
  }

  function toggle() {
    if (shared) return togglePlaylist();
    if (audioRef.current?.paused) start();
    else audioRef.current?.pause();
  }

  return (
    <div className="audio-room single-record">
      <Light song={song} />
      <header className="music-top">
        <Link href="/music" onNavigate={transition('/music')}>
          <ChevronLeft size={16} />
          Music
        </Link>
        <div className="music-tools">
          <Fullscreen />
        </div>
      </header>
      <audio
        ref={local}
        src={shared ? undefined : url}
        preload="metadata"
        onPlay={() => setRequested(true)}
        onPause={() => setRequested(false)}
        onEnded={() => setRequested(false)}
        onError={() => {
          setRequested(false);
          invalidateMusicUrl(id);
          setMediaError(true);
        }}
      />
      {song ? (
        <>
          {!shared && (
            <PlayerBar
              shared
              song={song}
              audioRef={audioRef}
              elapsed={elapsed}
              duration={duration || song.duration}
              playable={canPlay}
              requested={requested}
              seekable={duration > 0}
              onSeek={seek}
              onPlay={toggle}
            />
          )}
          <div className="music-body">
            <div className="track-view" data-lyrics={lyrics.length > 0}>
              <div className="track-feature">
                <button
                  className="large-art"
                  disabled={!canPlay}
                  onClick={toggle}
                  aria-label={(shared ? playlistPlaying : requested) ? '暂停' : '播放'}
                >
                  <Artwork song={song} />
                  <DiscAction playing={shared ? playlistPlaying : requested} />
                </button>
                <CoverTitle shared song={song}>
                  {song.album && song.title !== song.album && <small>{song.album}</small>}
                </CoverTitle>
                {!canPlay && !loading && (
                  <button
                    onClick={() => {
                      invalidateMusicUrl(id);
                      setMediaError(false);
                      setData((prev) => ({ ...prev, url: undefined }));
                      retry((n) => n + 1);
                    }}
                  >
                    重新获取播放地址
                  </button>
                )}
              </div>
              <section ref={lyricPane} className="single-lyrics" aria-label="歌词">
                {lyrics.length ? (
                  <ul>
                    {lyrics.map((line, index) => (
                      <li key={line.time + '-' + index}>
                        <button
                          type="button"
                          aria-current={index === currentLine || undefined}
                          disabled={!canPlay || !duration}
                          onClick={() => {
                            seek(line.time);
                            if (audioRef.current?.paused) start();
                          }}
                        >
                          {line.text}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  !loading && <p>暂无歌词</p>
                )}
              </section>
            </div>
          </div>
        </>
      ) : loading ? (
        <MusicWait />
      ) : (
        <div className="music-message" role="status">
          <p>暂时无法打开这首歌</p>
          <button type="button" onClick={() => retry((n) => n + 1)}>
            <RotateCcw size={15} /> Retry
          </button>
        </div>
      )}
    </div>
  );
}
