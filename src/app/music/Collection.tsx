'use client';
import { memo, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { useAlbumIntent } from './useAlbumIntent';
import { useCoverFlow } from './useCoverFlow';
import { useGlassSurfaces } from './useGlassSurfaces';
import type { UnifiedSong } from '@/lib/types';
import { DiscAction, Artwork, CoverTitle, formatTime } from './AlbumPlayer';

type CollectionProps = {
  tracks: UnifiedSong[];
  children?: React.ReactNode;
  active: boolean;
  index: number;
  playing: boolean;
  choose: (index: number) => void;
};

export const Covers = memo(function Covers({ tracks, index, playing, choose, active }: CollectionProps) {
  const { root, entries, events } = useCoverFlow(index, tracks.length, choose, active);
  useAlbumIntent(root, active, index);
  const [opening, setOpening] = useState(active);
  return (
    <div className="cover-view">
      <div
        ref={root}
        className="cover-run"
        data-drag="false"
        data-opening={opening}
        onAnimationEnd={(e) => {
          if (e.animationName === 'fan-records') setOpening(false);
        }}
        role="group"
        aria-label="浏览封面"
        {...events}
        onPointerDown={(e) => {
          if (opening) setOpening(false);
          events.onPointerDown(e);
        }}
      >
        {entries.map((at) => {
          const song = tracks[at];
          const main = at === index;
          const gap = Math.abs(at - index);
          const priority = main ? 'high' : Math.min(gap, tracks.length - gap) > 4 ? 'low' : 'auto';
          return (
            <button
              key={song.id + '-' + at}
              type="button"
              className="cover-slot"
              data-index={at}
              data-main={main}
              aria-pressed={main}
              aria-label={
                main ? (playing ? '暂停' : '播放') + song.title : '切换到 ' + song.title + '，' + song.artist
              }
              onClick={() => choose(at)}
            >
              <span className="cover-face">
                <Artwork song={song} priority={priority} />
                <span className="cover-shade" aria-hidden>
                  <i />
                </span>
              </span>
              <span aria-hidden className="art-reflection">
                <Artwork song={song} priority={priority} />
              </span>
              {main && <DiscAction playing={playing} />}
            </button>
          );
        })}
      </div>
      <CoverTitle song={tracks[index]} />
    </div>
  );
});

// Downsample the cover once on load. Only the small texture is scaled as
// the sleeve opens. Drawing, without reading pixels, also works for CDN art.
function tintSleeve(image: HTMLImageElement) {
  const cell = image.closest('.shelf-cell');
  if (!cell) return;
  // Give the blur a full margin of pigment. Transparent pixels outside a
  // 16px canvas used to darken both sides of every spine like a raised bevel.
  const sample = document.createElement('canvas');
  sample.width = sample.height = 48;
  const ctx = sample.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 16, 16, 16, 16);
  for (const x of [0, 32]) ctx.drawImage(sample, x ? 31 : 16, 16, 1, 16, x, 16, 16, 16);
  for (const y of [0, 32]) ctx.drawImage(sample, 0, y ? 31 : 16, 48, 1, 0, y, 48, 16);
  const texture = document.createElement('canvas');
  texture.width = texture.height = 16;
  const brush = texture.getContext('2d');
  if (!brush) return;
  if ('filter' in brush) brush.filter = 'blur(5px) saturate(1.15)';
  brush.drawImage(sample, -16, -16);
  for (const surface of cell.querySelectorAll<HTMLCanvasElement>('.sleeve-tint')) {
    const out = surface.getContext('2d');
    if (!out) continue;
    out.clearRect(0, 0, 16, 16);
    out.drawImage(texture, 0, 0);
    if (!('filter' in brush)) {
      surface.style.filter = 'blur(6px)';
      surface.style.width = 'calc(100% + 32px)';
      surface.style.height = 'calc(100% + 32px)';
    }
  }
}

export const Shelf = memo(function Shelf({
  tracks,
  index,
  choose,
  playing,
  active: visible,
}: CollectionProps) {
  const shelf = useGlassSurfaces(visible ? tracks.length : 0);
  useAlbumIntent(shelf, visible, index);
  const active = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; start: number; left: number; moved: boolean } | null>(null);
  const previous = useRef(index);
  const pendingScroll = useRef(0);
  const scrollTo = useRef(0);
  useLayoutEffect(() => () => {
    cancelAnimationFrame(pendingScroll.current);
    pendingScroll.current = 0;
    drag.current = null;
  }, [visible]);
  useLayoutEffect(() => {
    const rack = shelf.current;
    const sleeve = active.current;
    if (!rack || !sleeve) return;
    const changed = previous.current !== index && visible;
    previous.current = index;
    function center(smooth: boolean) {
      if (!rack || !sleeve || (drag.current?.moved && drag.current.id !== -1)) return;
      const css = getComputedStyle(rack);
      // Measure a closed spine, not the changing width of the opening record.
      const rule = rack.querySelector<HTMLElement>('.shelf-rule')!.getBoundingClientRect();
      const stride = rule.width + parseFloat(css.columnGap);
      const left = parseFloat(css.paddingInlineStart) + index * stride + (rule.height - rack.clientWidth) / 2;
      rack.scrollTo({
        left,
        behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant',
      });
    }
    center(changed);
    let width: number | undefined;
    const observer = new ResizeObserver((entries) => {
      if (width !== undefined && entries[0].contentRect.width !== width) center(false);
      width = entries[0].contentRect.width;
    });
    observer.observe(rack);
    return () => observer.disconnect();
  }, [index, tracks.length, shelf]);
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    const delta = e.clientX - g.start;
    if (!g.moved && Math.abs(delta) < 5) return;
    if (!g.moved) {
      g.moved = true;
      e.currentTarget.setPointerCapture(g.id);
      e.currentTarget.dataset.drag = 'true';
    }
    scrollTo.current = g.left - delta;
    if (!pendingScroll.current) {
      pendingScroll.current = requestAnimationFrame(() => {
        pendingScroll.current = 0;
        if (shelf.current) shelf.current.scrollLeft = scrollTo.current;
      });
    }
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== e.pointerId) return;
    drag.current.id = -1;
    e.currentTarget.dataset.drag = 'false';
  }
  return (
    <div className="audio-shelf">
      <div
        ref={shelf}
        className="shelf-scroll"
        role="group"
        aria-label="唱片架"
        onPointerDown={(e) => {
          drag.current =
            e.pointerType === 'mouse' && e.button === 0
              ? { id: e.pointerId, start: e.clientX, left: e.currentTarget.scrollLeft, moved: false }
              : null;
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        onClickCapture={(e) => {
          if (drag.current?.moved && e.detail) e.stopPropagation();
        }}
      >
        <span aria-hidden className="shelf-rule" />
        {tracks.map((song, i) => {
          const selected = i === index;
          const sleeve = (
            <>
              <canvas className="sleeve-tint" width={16} height={16} aria-hidden />
              <span className="sleeve-art">
                <Artwork song={song} lazy={Math.abs(i - index) > 12}
                  priority={selected ? 'high' : 'low'} />
              </span>
            </>
          );
          return (
            <div
              className="shelf-cell"
              key={song.id + '-' + i}
              ref={selected ? active : undefined}
              data-open={selected}
            >
              <button
                type="button"
                aria-pressed={selected}
                aria-label={(selected && playing ? '暂停 ' : '播放 ') + song.title + '，' + song.artist}
                className="album-sleeve"
                onLoadCapture={(event) => {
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
                    <DiscAction playing={playing} />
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
});

export const Tracks = memo(function Tracks({
  tracks,
  index,
  choose,
  playing,
  children,
  active: visible,
}: CollectionProps) {
  const feature = useGlassSurfaces(visible ? 1 : 0);
  const current = tracks[index];
  const active = useRef<HTMLButtonElement>(null);
  const rows = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const list = rows.current;
    if (!list) return;
    // The two edge fades have constant cost even for a very long playlist.
    function feather() {
      if (!list) return;
      const start = list.scrollTop;
      const end = list.scrollHeight - list.clientHeight - start;
      list.parentElement?.style.setProperty('--head', Math.max(0, Math.min(68, start)) + 'px');
      list.parentElement?.style.setProperty('--tail', Math.max(0, Math.min(72, end)) + 'px');
    }
    const observer = new ResizeObserver(feather);
    observer.observe(list);
    list.addEventListener('scroll', feather, { passive: true });
    feather();
    return () => {
      observer.disconnect();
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
          <Artwork song={current} />
          <canvas className="specular" aria-hidden />
          <DiscAction playing={playing} />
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
                <Artwork song={song} lazy={Math.abs(i - index) > 6} />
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
});
