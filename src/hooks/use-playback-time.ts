'use client';

import { useEffect, useState, type RefObject } from 'react';

export function formatTime(seconds: number) {
  const time = Number.isFinite(seconds) ? Math.floor(Math.max(0, seconds)) : 0;
  return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`;
}

export function usePlaybackTime(audioRef: RefObject<HTMLAudioElement | null>, source?: string, mode: 'clock' | 'playing' | 'idle' = 'clock') {
  const [position, setPosition] = useState({
    source,
    elapsed: 0,
    duration: 0,
    playing: false,
  });
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || mode === 'idle') return;
    const expected = source && new URL(source, location.href).href;
    function update() {
      if (!audio) return;
      const matches = expected && (audio.currentSrc === expected || audio.src === expected);
      const duration = matches && Number.isFinite(audio.duration) ? audio.duration : 0;
      const elapsed = mode === 'clock' && matches ? Math.min(audio.currentTime, duration || Infinity) : 0;
      const playing = duration > 0 && !audio.paused && !audio.ended && audio.readyState >= 3;
      setPosition(prev => prev.source === source && prev.elapsed === elapsed &&
        prev.playing === playing && prev.duration === duration ? prev : { source, elapsed, duration, playing });
    }
    const events = [
      ...(mode === 'clock' ? ['timeupdate'] : []),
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
  }, [audioRef, source, mode]);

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
