'use client';

import { useEffect, useState, type RefObject } from 'react';

export function formatTime(seconds: number) {
  const time = Number.isFinite(seconds) ? Math.floor(Math.max(0, seconds)) : 0;
  return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`;
}

export function usePlaybackTime(audioRef: RefObject<HTMLAudioElement | null>, source?: string) {
  const [position, setPosition] = useState({
    source,
    elapsed: 0,
    duration: 0,
    playing: false,
  });
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    function update() {
      if (!audio) return;
      const expected = source && new URL(source, location.href).href;
      const matches = expected && (audio.currentSrc === expected || audio.src === expected);
      const duration = matches && Number.isFinite(audio.duration) ? audio.duration : 0;
      setPosition({
        source,
        elapsed: matches ? Math.min(audio.currentTime, duration || Infinity) : 0,
        duration,
        playing: duration > 0 && !audio.paused && !audio.ended && audio.readyState >= 3,
      });
    }
    const events = [
      'timeupdate',
      'loadedmetadata',
      'playing',
      'pause',
      'waiting',
      'seeking',
      'seeked',
      'durationchange',
      'emptied',
      'ended',
      'error',
    ];
    events.forEach((event) => audio.addEventListener(event, update));
    update();
    return () => events.forEach((event) => audio.removeEventListener(event, update));
  }, [audioRef, source]);

  function seek(seconds: number) {
    const audio = audioRef.current;
    if (!audio || source !== position.source || position.duration <= 0) return;
    audio.currentTime = Math.max(0, Math.min(seconds, position.duration));
    setPosition((current) => ({ ...current, elapsed: audio.currentTime }));
  }

  return {
    ...(position.source === source ? position : { elapsed: 0, duration: 0, playing: false }),
    seek,
  };
}
