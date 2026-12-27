'use client';
import { memo, useCallback, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { useAlbumIntent } from './useAlbumIntent';
import { useCoverFlow } from './useCoverFlow';
import { useGlassSurfaces, useShelfGlass } from './useGlassSurfaces';
import type { UnifiedSong } from '@/lib/types';
import { DiscAction, Artwork, ChangingArt, CoverTitle, formatTime } from './AlbumPlayer';

type CollectionProps = {
  tracks: UnifiedSong[];
  children?: React.ReactNode;
  active: boolean;
  index: number;
  playing: boolean;
  choose: (index: number) => void;
  onNearEnd?: () => Promise<boolean>;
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

// A base pigment keeps the spine legible. A one-pixel-wide colour field
// brings back the changing light at the top, middle and foot of the artwork.
function tintSleeve(image: HTMLImageElement) {
  const cell = image.closest<HTMLElement>('.shelf-cell');
  if (!cell) return;
  // Only the bottom few pixels of the jacket reach the mirror. Reuse the
  // decoded image rather than loading a second full-size cover for every row.
  const mirror = cell.querySelector<HTMLCanvasElement>('.shelf-mirror .sleeve-art');
  if (mirror) mirror.getContext('2d')?.drawImage(image, 0, 0, mirror.width, mirror.height);
  const sample = document.createElement('canvas');
  sample.width = sample.height = 8;
  const ctx = sample.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, 8, 8);
  for (const surface of cell.querySelectorAll<HTMLCanvasElement>('.sleeve-tint')) {
    const dye = surface.getContext('2d');
    if (!dye) continue;
    dye.imageSmoothingQuality = 'high';
    dye.drawImage(sample, 0, 0, 1, 3);
  }
  try {
    const pixels = ctx.getImageData(0, 0, 8, 8).data;
    let best = -Infinity;
    let chosen = [0, 0, 0];
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i],
        g = pixels[i + 1],
        b = pixels[i + 2];
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      let support = 0;
      for (let j = 0; j < pixels.length; j += 4) {
        const d = Math.abs(r - pixels[j]) + Math.abs(g - pixels[j + 1]) + Math.abs(b - pixels[j + 2]);
        support += Math.max(0, 1 - d / 154);
      }
      const score = Math.sqrt(support) + chroma / 28 - Math.abs((r + g + b) / 3 - 130) / 32;
      if (score > best) {
        chosen = [r, g, b];
        best = score;
      }
    }
    const tone = chosen.map((c) => Math.round(c * 0.81 + 25));
    // Estimate the colour under the title, including the upper wash, so
    // lighter jackets use dark ink without changing colour on pointer moves.
    const base = tone[0] * 0.25 + tone[1] * 0.65 + tone[2] * 0.1;
    let upper = 0;
    for (let i = 0; i < 32 * 4; i += 4) {
      upper += pixels[i] * 0.25 + pixels[i + 1] * 0.65 + pixels[i + 2] * 0.1;
    }
    let lower = 0;
    for (let i = 32 * 4; i < pixels.length; i += 4) {
      lower += pixels[i] * 0.25 + pixels[i + 1] * 0.65 + pixels[i + 2] * 0.1;
    }
    // Leave room for a moving highlight even on almost-white artwork.
    // Scale all channels together so pale jackets keep their original hue.
    const scale = 1 - Math.max(0, base - 168) ** 2 / 29000;
    const stock = tone.map((channel) => Math.round(channel * scale));
    const wash = base * scale * 0.6;
    cell.style.setProperty('--ink-stock', 'rgb(' + stock.join(' ') + ')');
    cell.style.setProperty('--ink-print', wash + upper / 80 > 116 ? '#17191e' : '#fcfcfe');
    cell.toggleAttribute('data-light-caption', wash + lower / 80 > 132);
  } catch {
    // Cross-origin images can still supply the colour field without readback.
    cell.style.removeProperty('--ink-stock');
    cell.style.removeProperty('--ink-print');
    cell.removeAttribute('data-light-caption');
  }
}

// Use actual visible records so the shelf and the mobile page can page
// forward even when the playing record hasn't changed.
function useMoreWhenVisible<T extends HTMLElement>(visible: boolean, load: CollectionProps['onNearEnd'], length: number) {
  const nearEnd = useRef<T>(null);
  useLayoutEffect(() => {
    const item = nearEnd.current;
    if (!item || !visible || !load) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void load();
    });
    observer.observe(item);
    return () => observer.disconnect();
  }, [length, visible, load]);
  return nearEnd;
}

// URL and lyric updates can replace the queue without changing any of the
// visible artwork. Only the two changing sleeves and their neighbours move.
const Sleeve = memo(function Sleeve({
  song, i, selected, shifted, playing, lazy, choose, nearEnd,
}: {
  song: UnifiedSong;
  i: number;
  selected: boolean;
  shifted: boolean;
  playing: boolean;
  lazy: boolean;
  choose: CollectionProps['choose'];
  nearEnd: React.Ref<HTMLButtonElement>;
}) {
  const sleeve = (
    <>
      <canvas className="sleeve-tint" width={1} height={3} aria-hidden />
      <span className="sleeve-art">
        <Artwork
          song={song}
          palette
          lazy={lazy}
          priority={selected ? 'high' : 'low'}
        />
      </span>
    </>
  );
  return (
    <div
      className="shelf-cell"
      data-open={selected}
      data-shifted={shifted}
    >
      <button
        type="button"
        aria-pressed={selected}
        aria-label={(selected && playing ? '暂停 ' : '播放 ') + song.title + '，' + song.artist}
        ref={nearEnd}
        className="album-sleeve"
        onLoadCapture={(event) => {
          if (event.target instanceof HTMLImageElement) tintSleeve(event.target);
        }}
        onClick={() => choose(i)}
      >
        {sleeve}
        <span className="sleeve-spine">
          <span className="spine-title">{song.title}</span>
          <span className="spine-artist">{song.artist}</span>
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
        <span className="spine-light" aria-hidden />
        {selected && <canvas className="specular" aria-hidden />}
      </button>
      <div className="shelf-mirror" aria-hidden>
        <div className="album-sleeve">
          <canvas className="sleeve-tint" width={1} height={3} />
          <canvas className="sleeve-art" width={80} height={80} />
        </div>
      </div>
    </div>
  );
});

export const Shelf = memo(function Shelf({ tracks, index, choose, playing, active: visible, onNearEnd }: CollectionProps) {
  const nearEnd = useMoreWhenVisible<HTMLButtonElement>(visible, onNearEnd, tracks.length);
  const shelf = useShelfGlass(visible ? tracks.length : 0, index);
  useAlbumIntent(shelf, visible, index);
  const chooseRef = useRef(choose);
  useLayoutEffect(() => { chooseRef.current = choose; }, [choose]);
  const select = useCallback((at: number) => chooseRef.current(at), []);
  const drag = useRef<{ id: number; start: number; left: number; moved: boolean } | null>(null);
  const selected = useRef(index);
  const metrics = useRef<{ stride: number; origin: number } | null>(null);
  const pendingScroll = useRef(0);
  const scrollTo = useRef(0);
  useLayoutEffect(
    () => () => {
      cancelAnimationFrame(pendingScroll.current);
      pendingScroll.current = 0;
      drag.current = null;
    },
    [visible],
  );
  useLayoutEffect(() => {
    const rack = shelf.current;
    if (!rack || !visible) return;
    const rule = rack.querySelector<HTMLElement>('.shelf-rule')!;
    function measure() {
      if (!rack) return;
      const css = getComputedStyle(rack);
      const { width, height } = rule.getBoundingClientRect();
      const stride = width + parseFloat(css.columnGap);
      const origin = parseFloat(css.paddingInlineStart) + (height - rack.clientWidth) / 2;
      const old = metrics.current;
      metrics.current = { stride, origin };
      rack.style.setProperty('--thumbnail', String((width - 12) / Math.max(1, height - 28)));
      if (old && old.stride === stride && old.origin === origin) return;
      rack.scrollTo({ left: origin + selected.current * stride, behavior: 'instant' });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(rack);
    observer.observe(rule);
    return () => {
      metrics.current = null;
      observer.disconnect();
    };
  }, [shelf, visible]);
  // Don't measure newly committed DOM on each selection. The grid stride is
  // independent of which sleeve opens, including during interrupted slides.
  useLayoutEffect(() => {
    const rack = shelf.current;
    const grid = metrics.current;
    const changed = selected.current !== index;
    selected.current = index;
    if (!changed || !rack || !visible || !grid || (drag.current?.moved && drag.current.id !== -1)) return;
    rack.scrollTo({
      left: grid.origin + index * grid.stride,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }, [index, shelf, visible]);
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
        <div className="shelf-lane">
          {tracks.map((song, i) => (
            <Sleeve
              key={song.id + '-' + i}
              song={song}
              i={i}
              selected={i === index}
              shifted={i > index}
              playing={i === index && playing}
              lazy={Math.abs(i - index) > 12}
              choose={select}
              nearEnd={i === tracks.length - 2 ? nearEnd : null}
            />
          ))}
        </div>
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
  onNearEnd,
}: CollectionProps) {
  const nearEnd = useMoreWhenVisible<HTMLSpanElement>(visible, onNearEnd, tracks.length);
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
    if (!visible || !list || !row || list.scrollHeight <= list.clientHeight) return;
    const top = row.offsetTop - list.scrollTop;
    if (top < 60 || top + row.offsetHeight > list.clientHeight - 60)
      list.scrollTo({
        top: row.offsetTop - (list.clientHeight - row.offsetHeight) / 2,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
  }, [index, visible]);
  const count = useRef(tracks.length);
  useLayoutEffect(() => {
    const first = count.current;
    count.current = tracks.length;
    const list = rows.current;
    if (!visible || !list || tracks.length <= first || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return;
    const next = list.children[first] as HTMLElement;
    if (list.clientHeight < list.scrollHeight && next.offsetTop <= list.scrollTop + list.clientHeight) {
      // Bring the first few new rows past the bottom fade, keeping context above them.
      list.scrollTo({ top: next.offsetTop - list.clientHeight * .56, behavior: 'smooth' });
    }
    for (let i = first; i < Math.min(first + 6, tracks.length); i++) {
      list.children[i].animate(
        [
          { opacity: 0, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 280, delay: (i - first) * 32, fill: 'backwards', easing: 'cubic-bezier(.2,.74,.25,1)' },
      );
    }
  }, [tracks.length, visible]);
  return (
    <div className="track-view">
      <div className="track-feature" ref={feature}>
        <button
          className="large-art"
          onClick={() => choose(index)}
          aria-label={playing ? '暂停当前歌曲' : '播放当前歌曲'}
        >
          <ChangingArt song={current} />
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
              <span className="row-art" ref={i === tracks.length - 3 ? nearEnd : null}>
                <Artwork song={song} lazy={Math.abs(i - index) > 6} />
              </span>
              <span className="row-title">
                <strong>{song.title}</strong>
                <small>{song.artist}</small>
              </span>
              {i === index && (
                <span aria-hidden className="live-bars" data-playing={playing}>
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
