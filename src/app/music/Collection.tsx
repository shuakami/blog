'use client';
import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { useGlassSurfaces } from './useGlassSurfaces';
import { Pause, Play } from '@/components/Kubai';
import type { UnifiedSong } from '@/lib/types';
import { Artwork, CoverTitle, formatTime } from './AlbumPlayer';

type CollectionProps = {
  tracks: UnifiedSong[];
  children?: React.ReactNode;
  index: number;
  playing: boolean;
  choose: (index: number) => void;
};

export function Covers({ tracks, index, playing, choose }: CollectionProps) {
  const drag = useRef<{ x: number; id: number; moved: boolean } | null>(null);
  const [opening, setOpening] = useState(true);
  const [offset, move] = useState(0);
  const [dragging, setDragging] = useState(false);
  const length = tracks.length;
  const wrap = (value: number) => ((value % length) + length) % length;
  const reach = Math.min(5, Math.floor(length / 2));
  const start = -Math.min(reach, Math.floor((length - 1) / 2));
  function onMove(event: PointerEvent<HTMLDivElement>) {
    const down = drag.current;
    if (!down || down.id !== event.pointerId) return;
    const dx = event.clientX - down.x;
    if (!down.moved && Math.abs(dx) < 6) return;
    if (!down.moved) {
      down.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    const step = Math.min(195, event.currentTarget.clientWidth * 0.28);
    move(Math.min(1, Math.max(-1, dx / step)));
  }
  function release(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current.id = -1;
    if (drag.current.moved && event.type === 'pointerup' && Math.abs(offset) > 0.26 && length > 1)
      choose(wrap(index - Math.sign(offset)));
    setDragging(false);
    move(0);
  }
  return (
    <div className="cover-view">
      <div
        className="cover-run"
        data-drag={dragging}
        data-opening={opening}
        onAnimationEnd={(event) => {
          if (event.animationName === 'fan-records') setOpening(false);
        }}
        role="group"
        aria-label="浏览封面"
        onPointerDown={(e) => {
          setOpening(false);
          if (e.isPrimary && e.button === 0) drag.current = { x: e.clientX, id: e.pointerId, moved: false };
        }}
        onPointerMove={onMove}
        onPointerUp={release}
        onPointerCancel={release}
        onClickCapture={(e) => {
          if (e.detail && drag.current?.moved) e.stopPropagation();
        }}
      >
        {Array.from({ length: reach - start + 1 }, (_, n) => {
          const slot = start + n;
          const at = wrap(index + slot);
          const song = tracks[at];
          const pos = slot + offset;
          const distance = Math.abs(pos);
          const side = Math.sign(pos);
          const turn = Math.min(1, distance);
          // The centre sleeve is flat. Further sleeves step back along an arc.
          const x = side * (turn * 0.69 + Math.max(0, distance - 1) * 0.325);
          const style = {
            '--place': x * 100 + '%',
            '--fall': Math.min(13, turn * 3.2 + distance * 0.13) + '%',
            '--yaw': side * (turn * 36 + distance * 2) + 'deg',
            '--size': 1 - turn * 0.145 - distance * 0.041,
            '--cut-left': pos > 0 && distance > 1 ? '25%' : '0%',
            '--cut-right': pos < 0 && distance > 1 ? '25%' : '0%',
            '--shade': Math.max(0.46, 1 - turn * 0.105 - distance * 0.079),
            zIndex: Math.round(100 - 10 * distance),
          } as CSSProperties;
          return (
            <button
              key={song.id + '-' + at}
              type="button"
              className="cover-slot"
              style={style}
              data-main={slot === 0}
              aria-pressed={slot === 0}
              aria-label={
                slot === 0 ? (playing ? '暂停' : '播放') + song.title : '切换到 ' + song.title + '，' + song.artist
              }
              onClick={() => choose(at)}
            >
              <span className="cover-face">
                <Artwork song={song} />
              </span>
              <span aria-hidden className="art-reflection">
                <Artwork song={song} />
              </span>
              {slot === 0 && <span className="disc-action">{playing ? <Pause size={43} /> : <Play size={43} />}</span>}
            </button>
          );
        })}
      </div>
      <CoverTitle song={tracks[index]} />
    </div>
  );
}

// Downsample the cover once on load. Only the small texture is scaled as
// the sleeve opens. Drawing, without reading pixels, also works for CDN art.
function tintSleeve(image: HTMLImageElement) {
  const cell = image.closest('.shelf-cell');
  if (!cell) return;
  const sample = document.createElement('canvas');
  sample.width = sample.height = 16;
  const ctx = sample.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, 16, 16);
  const texture = document.createElement('canvas');
  texture.width = texture.height = 16;
  const brush = texture.getContext('2d');
  if (!brush) return;
  const finish = 'blur(3.65px) saturate(1.68) contrast(1.12)';
  const nativeFilter = 'filter' in brush;
  if (nativeFilter) brush.filter = finish;
  brush.drawImage(sample, 0, 0);
  for (const surface of cell.querySelectorAll<HTMLCanvasElement>('.sleeve-tint')) {
    const out = surface.getContext('2d');
    if (!out) continue;
    out.clearRect(0, 0, 16, 16);
    out.drawImage(texture, 0, 0);
    if (!nativeFilter) surface.style.filter = finish;
  }
}

export function Shelf({ tracks, index, choose, playing }: CollectionProps) {
  const shelf = useGlassSurfaces(tracks.length);
  const active = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const sleeve = active.current;
    const rack = sleeve?.parentElement;
    if (!sleeve || !rack) return;
    // Centre the opened sleeve inside its own scroller, even after a resize.
    const observer = new ResizeObserver(() => {
      rack.scrollLeft = sleeve.offsetLeft + (sleeve.offsetWidth - rack.clientWidth) / 2;
    });
    observer.observe(sleeve);
    observer.observe(rack);
    return () => observer.disconnect();
  }, [index]);
  return (
    <div className="audio-shelf">
      <div ref={shelf} className="shelf-scroll" role="group" aria-label="唱片架">
        {tracks.map((song, i) => {
          const selected = i === index;
          const sleeve = (
            <>
              <canvas className="sleeve-tint" width={16} height={16} aria-hidden />
              <span className="sleeve-art">
                <Artwork song={song} lazy={!selected} />
              </span>
            </>
          );
          return (
            <div className="shelf-cell" key={song.id + '-' + i} ref={selected ? active : undefined} data-open={selected}>
              <button
                type="button"
                aria-pressed={selected}
                aria-label={(selected && playing ? '暂停 ' : '播放 ') + song.title + '，' + song.artist}
                className="album-sleeve"
                onLoadCapture={event => {
                  if (event.target instanceof HTMLImageElement) tintSleeve(event.target);
                }}
                onClick={() => choose(i)}
              >
                {sleeve}
                <span className="sleeve-spine">
                  <b>{song.title}</b>
                  <span>{song.artist}</span>
                </span>
                {selected && (
                  <span className="sleeve-caption">
                    <span>
                      <strong>{song.title}</strong>
                      <small>{song.artist}</small>
                    </span>
                    <span className="disc-action">{playing ? <Pause size={32} /> : <Play size={32} />}</span>
                  </span>
                )}
                <canvas className="specular" aria-hidden />
              </button>
              <div className="shelf-mirror" aria-hidden>
                <div className="album-sleeve">{sleeve}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Tracks({ tracks, index, choose, playing, children }: CollectionProps) {
  const feature = useGlassSurfaces(1);
  const current = tracks[index];
  const active = useRef<HTMLButtonElement>(null);
  const rows = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const list = rows.current;
    if (!list) return;
    // Mask only the rows crossing a viewport edge. A mask on the whole
    // scroll container isolates every title from the coloured backdrop.
    const faded = new Set<HTMLElement>();
    function feather() {
      if (!list) return;
      const height = list.clientHeight;
      const start = list.scrollTop;
      const end = list.scrollHeight - height - start;
      const head = Math.max(0, Math.min(68, start));
      const tail = Math.max(0, Math.min(72, end));
      const edge = [];
      for (const row of list.children) {
        if (!(row instanceof HTMLElement)) continue;
        const y = row.offsetTop - start;
        if (y >= height) break;
        const h = row.offsetHeight;
        if (y + h > 0 && (y < head || y + h > height - tail)) edge.push({ row, y });
      }
      const frame = list.parentElement;
      frame?.style.setProperty('--head', head + 'px');
      frame?.style.setProperty('--tail', tail + 'px');
      for (const row of faded) row.style.removeProperty('mask-image');
      faded.clear();
      for (const { row, y } of edge) {
        row.style.maskImage = `linear-gradient(to bottom, transparent ${-y}px, black ${head - y}px, black ${height - y - tail}px, transparent ${height - y}px)`;
        faded.add(row);
      }
    }
    const observer = new ResizeObserver(feather);
    observer.observe(list);
    list.addEventListener('scroll', feather, { passive: true });
    feather();
    return () => {
      observer.disconnect();
      for (const row of faded) row.style.removeProperty('mask-image');
      list.removeEventListener('scroll', feather);
    };
  }, [tracks.length, !!children]);
  useLayoutEffect(() => {
    const row = active.current;
    const list = rows.current;
    if (!list || !row || list.scrollHeight <= list.clientHeight) return;
    const top = row.offsetTop - list.scrollTop;
    if (top < 60 || top + row.offsetHeight > list.clientHeight - 60)
      list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
  }, [index]);
  return (
    <div className="track-view">
      <div className="track-feature" ref={feature}>
        <button
          className="large-art"
          onClick={() => choose(index)}
          aria-label={playing ? '暂停当前歌曲' : '播放当前歌曲'}
        >
          <Artwork key={current.coverUrl} song={current} />
          <canvas className="specular" aria-hidden />
          <span className="disc-action">{playing ? <Pause size={43} /> : <Play size={43} />}</span>
        </button>
        <CoverTitle song={current}>
          {current.album && current.title !== current.album && <small>{current.album}</small>}
        </CoverTitle>
      </div>
      <section className="track-list" aria-label="曲目">
        <div className="track-rows" ref={rows}>
          {tracks.map((song, i) => (
            <button
              key={song.id + '-' + i}
              type="button"
              className="song-row"
              aria-current={i === index || undefined}
              ref={i === index ? active : null}
              onClick={() => choose(i)}
              aria-label={(i === index && playing ? '暂停 ' : '播放 ') + song.title + '，' + song.artist}
            >
              <span className="row-art">
                <Artwork song={song} lazy />
              </span>
              <span className="row-title">
                <strong>{song.title}</strong>
                <small>{song.artist}</small>
              </span>
              {i === index && playing && (
                <span aria-hidden className="live-bars">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              )}
              <time>{formatTime(song.duration)}</time>
            </button>
          ))}
          {children}
        </div>
      </section>
    </div>
  );
}
