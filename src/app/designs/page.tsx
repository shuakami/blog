'use client';

import { flushSync } from 'react-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, Shuffle, X, List, Images } from '@/components/Kubai';
import { CategoryMenu } from '@/components/CategoryMenu';
import designs from './designs-data.json';

type Design = (typeof designs)[number];
const types = [...new Set(designs.map((d) => d.type))].filter(Boolean);
const styles = [...new Set(designs.flatMap((d) => d.styles))].filter((s) => s && !types.includes(s));

const categories = [...types, ...styles].map(
  (name) => [name, designs.filter((d) => d.type === name || d.styles.includes(name)).length] as const,
);

type Turn = 'open' | 'close' | 'prev' | 'next' | 'notes' | 'front' | 'filter';
const source = (item: Design) => (Number(item.id) <= 36 ? '/designs/' + item.id + '.jpg' : item.url);

function Picture({ item, full = false }: { item: Design; full?: boolean }) {
  // The first twelve rows ship with the site. Keep credit links pointed at the original.
  const [src, setSrc] = useState(() => source(item));
  if (!src) return <span className="design-caption">{item.highlights[0] || item.tags.join('、')}</span>;
  return (
    <img
      src={src}
      alt={item.tags.join('、')}
      loading={full ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setSrc(src === item.url ? '' : item.url)}
    />
  );
}

export default function DesignsPage() {
  const [category, filter] = useState('');
  const [searching, setSearching] = useState(false);
  const [query, search] = useState('');
  const [index, setIndex] = useState<number | null>(null);
  const [back, flip] = useState(false);
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return designs.filter(
      (d) =>
        (!category || d.type === category || d.styles.includes(category)) &&
        (!q ||
          [d.type, d.user, d.user_name, d.mood, ...d.tags, ...d.styles, ...d.highlights]
            .join(' ')
            .toLowerCase()
            .includes(q)),
    );
  }, [category, query]);
  const item = index === null ? null : list[index];
  const grid = useRef<HTMLDivElement>(null);
  const returnTo = useRef(0);
  const prev = useRef(0);
  const swipe = useRef<[number, number] | null>(null);
  const skip = useRef(false);
  const sheet = useRef<HTMLButtonElement>(null);
  const sequence = useRef(0);

  function change(turn: Turn, update: () => void) {
    const root = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = ++sequence.current;
    let thumb: HTMLElement | null = null;
    function mark(i: number) {
      const el = grid.current?.children[i]?.querySelector<HTMLElement>('.design-image');
      if (!el) return;
      const box = el.getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= innerHeight) return;
      thumb = el;
      el.dataset.shared = '';
    }
    function apply() {
      flushSync(update);
      if (turn === 'open') window.scrollTo({ top: 0, behavior: 'instant' });
      if (turn === 'close') {
        window.scrollTo({ top: returnTo.current, behavior: 'instant' });
        (grid.current?.children[prev.current] as HTMLElement | undefined)?.focus({ preventScroll: true });
      }
    }
    // A document snapshot freezes live snow. Animate only the content while it falls.
    if (reduced || !document.startViewTransition || document.querySelector('canvas.winter[width]')) {
      apply();
      if (!reduced)
        (sheet.current || grid.current)?.animate([{ opacity: 0.25 }, { opacity: 1 }], {
          duration: 390,
          easing: 'ease-out',
        });
      return;
    }
    root.dataset.designMotion = turn;
    if (turn === 'open') mark(prev.current);
    const transition = document.startViewTransition(async () => {
      apply();
      if (turn === 'close' && index !== null && !back) mark(index);
      const picture = sheet.current?.querySelector('img');
      if (picture) {
        await Promise.race([picture.decode().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 180))]);
      }
    });
    function clear() {
      if (thumb) delete thumb.dataset.shared;
      if (id === sequence.current) delete root.dataset.designMotion;
    }
    void transition.finished.then(clear, clear);
  }

  function open(i: number) {
    returnTo.current = window.scrollY;
    prev.current = i;
    change('open', () => setIndex(i));
  }
  function close() {
    change('close', () => {
      setIndex(null);
      flip(false);
    });
  }
  function step(dir: number) {
    if (list.length < 2) return;
    change(dir < 0 ? 'prev' : 'next', () => {
      flip(false);
      setIndex((n) => (n === null ? null : (n + dir + list.length) % list.length));
    });
  }
  function turnOver() {
    change(back ? 'front' : 'notes', () => flip((v) => !v));
  }
  useEffect(() => {
    if (index === null || list.length < 2) return;
    for (const offset of [-1, 1]) {
      const next = new Image();
      next.referrerPolicy = 'no-referrer';
      next.src = source(list[(index + offset + list.length) % list.length]);
    }
  }, [index, list]);

  useEffect(() => {
    if (index === null) return;
    function keys(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        step(e.key === 'ArrowLeft' ? -1 : 1);
      }
      if (e.key === 'Enter' && !(e.target as HTMLElement).closest('button,a')) turnOver();
    }
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, [index, list.length, back]);
  // Retain the decoded grid and avoid rebuilding hundreds of buttons on each turn.
  const cards = useMemo(
    () =>
      list.map((d, i) => (
        <button key={d.id} onClick={() => open(i)} className="design-item">
          <span className="design-image">
            <Picture item={d} />
          </span>
          <span className="design-credit">
            <span>{d.user_name || d.user}</span>
            <span>{d.type}</span>
          </span>
        </button>
      )),
    [list],
  );
  return (
    <section className="design-library">
      {item && (
        <div className="design-focus">
          <header>
            <button onClick={close} autoFocus>
              <ChevronLeft size={16} /> Designs
            </button>
            <button onClick={turnOver} aria-label={back ? '点击翻回' : '详情'} title={back ? '点击翻回' : '详情'}>
              {back ? <Images size={17} /> : <List size={17} />}
            </button>
            <button onClick={() => step(-1)} aria-label="上一张">
              <ChevronLeft />
            </button>
            <button onClick={() => step(1)} aria-label="下一张">
              <ChevronRight />
            </button>
          </header>
          <button
            ref={sheet}
            aria-pressed={back}
            className="design-sheet"
            aria-label={back ? '点击翻回' : '详情'}
            onTouchStart={(e) => {
              swipe.current = [e.touches[0].clientX, e.touches[0].clientY];
              skip.current = false;
            }}
            onTouchEnd={(e) => {
              if (!swipe.current) return;
              const dx = e.changedTouches[0].clientX - swipe.current[0],
                dy = e.changedTouches[0].clientY - swipe.current[1];
              if (Math.abs(dx) > Math.max(40, Math.abs(dy))) {
                skip.current = true;
                step(dx < 0 ? 1 : -1);
              }
            }}
            onClick={(e) => {
              if (skip.current && e.detail) {
                skip.current = false;
                return;
              }
              turnOver();
            }}
          >
            {back ? (
              <span className="design-notes">
                <strong>{item.styles.join(' / ')}</strong>
                {item.highlights.map((h, i) => (
                  <span key={i}>{h}</span>
                ))}
                <small>{item.tags.join('　')}</small>
                <span>点击翻回</span>
              </span>
            ) : (
              <Picture key={item.id} item={item} full />
            )}
          </button>
          <div className="design-credit">
            <a href={item.url} target="_blank" rel="noreferrer">
              {item.user_name || item.user}
            </a>
            <span>{item.type}</span>
          </div>
        </div>
      )}
      <div hidden={!!item} className="design-index">
        <header className="design-bar">
          <h1>Designs</h1>
          <CategoryMenu
            label="分类"
            value={category}
            options={categories}
            total={designs.length}
            onChange={(value) => change('filter', () => filter(value))}
          />
          <button
            title="搜索"
            aria-label="搜索"
            aria-expanded={searching}
            onClick={() => {
              change('filter', () => {
                search('');
                setSearching(!searching);
              });
            }}
          >
            {searching ? <X size={17} /> : <Search size={17} />}
          </button>
          <button
            title="随机"
            aria-label="随机"
            disabled={!list.length}
            onClick={() => open(Math.floor(Math.random() * list.length))}
          >
            <Shuffle size={17} />
          </button>
        </header>
        {searching && (
          <input
            type="search"
            autoFocus
            value={query}
            placeholder="搜索类型、风格、标签..."
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                search('');
                setSearching(false);
              }
            }}
          />
        )}
        <div ref={grid} className="design-grid">
          {cards}
        </div>
        {!list.length && <p>没有找到相关设计</p>}
      </div>
    </section>
  );
}
