'use client';

import { useEffect, useRef, useState } from 'react';
import { MusicWait } from '../MusicWait';
import { useMusicNavigation } from '@/components/shell/RouteMotion';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronLeft, RotateCcw } from '@/components/Kubai';
import { useMusicPlayer } from '@/hooks/use-music-player';
import { getLyric, getMusicUrl, getSongDetail } from '@/lib/music';
import type { LyricLine, UnifiedSong } from '@/lib/types';
import { Artwork, CoverTitle, Fullscreen, Light, PlayerBar, usePlaybackTime } from '../AlbumPlayer';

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
  const { id } = useParams<{ id: string }>();
  // Reset the standalone player when navigating directly between shared tracks.
  return <SharedTrack key={id} id={id} />;
}

function SharedTrack({ id }: { id: string }) {
  const transition = useMusicNavigation();
  const { isPlaying: playlistPlaying, handleTogglePlay: togglePlaylist } = useMusicPlayer();
  const [song, setSong] = useState<UnifiedSong | null>(null);
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [attempt, retry] = useState(0);
  const [requested, setRequested] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const activeLyric = useRef<HTMLButtonElement>(null);
  const { elapsed, duration, playing, seek } = usePlaybackTime(audioRef, song?.url);
  const currentLine = lyrics.findLastIndex((line) => line.time <= elapsed);
  const canPlay = !!song?.url && !mediaError;

  useEffect(() => {
    let active = true;
    setLoading(true);
    async function loadTrack() {
      try {
        const key = Number(id);
        if (!Number.isSafeInteger(key) || key <= 0) return;
        const detail = await getSongDetail(key);
        if (!active || !detail) return;
        const [audio, lines] = await Promise.allSettled([getMusicUrl(key), getLyric(key)]);
        if (!active) return;
        setSong({
          id,
          title: detail.name,
          artist: detail.ar?.map((artist) => artist.name).join(', ') || detail.singer || 'Unknown',
          album: detail.al?.name || detail.album || '',
          coverUrl: detail.al?.picUrl || detail.picimg || '',
          duration: detail.dt ? Math.floor(detail.dt / 1000) : 0,
          url: audio.status === 'fulfilled' ? audio.value?.url : undefined,
        });
        setLyrics(lines.status === 'fulfilled' ? parseLyrics(lines.value?.lrc || '') : []);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadTrack().catch(() => {});
    return () => {
      active = false;
    };
  }, [id, attempt]);

  useEffect(() => {
    if (playlistPlaying) audioRef.current?.pause();
  }, [playlistPlaying]);

  useEffect(() => {
    if (!playing) return;
    const row = activeLyric.current;
    const list = row?.parentElement?.parentElement;
    if (!list || !row) return;
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    list.scrollTo({ top: row.offsetTop - list.clientHeight / 3, behavior });
  }, [currentLine, playing]);

  function start() {
    if (!canPlay || !audioRef.current) return;
    if (playlistPlaying) togglePlaylist();
    void audioRef.current.play().catch(() => setRequested(false));
  }

  function toggle() {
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
        ref={audioRef}
        src={song?.url}
        preload="metadata"
        onPlay={() => setRequested(true)}
        onPause={() => setRequested(false)}
        onEnded={() => setRequested(false)}
        onError={() => {
          setRequested(false);
          setMediaError(true);
        }}
      />
      {song ? (
        <>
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
          <div className="music-body">
            <div className="track-view" data-lyrics={lyrics.length > 0}>
              <div className="track-feature">
                <button
                  className="large-art"
                  disabled={!canPlay}
                  onClick={toggle}
                  aria-label={requested ? '暂停' : '播放'}
                >
                  <Artwork song={song} />
                </button>
                <CoverTitle shared song={song}>
                  {song.album && song.title !== song.album && <small>{song.album}</small>}
                </CoverTitle>
                {!canPlay && <p role="status">暂时无法播放</p>}
              </div>
              <section className="single-lyrics" aria-label="歌词">
                {lyrics.length ? (
                  <ul>
                    {lyrics.map((line, index) => (
                      <li key={line.time + '-' + index}>
                        <button
                          type="button"
                          ref={index === currentLine ? activeLyric : undefined}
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
                  <p>暂无歌词</p>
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
