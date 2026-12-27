'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Search, Shuffle, X, List, Images } from '@/components/Kubai';
import designs from './designs-data.json';

type Design = (typeof designs)[number];
const types = [...new Set(designs.map((d) => d.type))].filter(Boolean);
const styles = [...new Set(designs.flatMap((d) => d.styles))].filter((s) => s && !types.includes(s));

function Picture({ item, full = false }: { item: Design; full?: boolean }) {
  // The first twelve rows ship with the site. Keep credit links pointed at the original.
  const [src, setSrc] = useState(() => (Number(item.id) <= 36 ? '/designs/' + item.id + '.jpg' : item.url));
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
  function open(i: number) {
    returnTo.current = window.scrollY;
    prev.current = i;
    setIndex(i);
    flip(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function close() {
    setIndex(null);
    flip(false);
    requestAnimationFrame(() => {
      window.scrollTo({ top: returnTo.current, behavior: 'instant' });
      grid.current?.querySelectorAll('button')[prev.current]?.focus({ preventScroll: true });
    });
  }
  function step(dir: number) {
    flip(false);
    setIndex((n) => (n === null ? null : (n + dir + list.length) % list.length));
  }
  useEffect(() => {
    if (index === null) return;
    function keys(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        step(e.key === 'ArrowLeft' ? -1 : 1);
      }
      if (e.key === 'Enter' && !(e.target as HTMLElement).closest('button,a')) flip((v) => !v);
    }
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, [index, list.length]);
  return (
    <section className="design-library">
      {item ? (
        <div className="design-focus">
          <header>
            <button onClick={close} autoFocus>
              <ChevronLeft size={16} /> Designs
            </button>
            <button
              onClick={() => flip(!back)}
              aria-label={back ? '点击翻回' : '详情'}
              title={back ? '点击翻回' : '详情'}
            >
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
            key={item.id}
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
              flip(!back);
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
      ) : (
        <>
          <header className="design-bar">
            <h1>Designs</h1>
            <label>
              {category || 'All'}
              <ChevronDown size={14} />
              <select value={category} aria-label="分类" onChange={(e) => filter(e.target.value)}>
                <option value="">All</option>
                {[...types, ...styles].map((t) => (
                  <option value={t} key={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <button
              title="搜索"
              aria-label="搜索"
              aria-expanded={searching}
              onClick={() => {
                search('');
                setSearching(!searching);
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
            {list.map((d, i) => (
              <button key={d.id} onClick={() => open(i)} className="design-item">
                <span className="design-image">
                  <Picture item={d} />
                </span>
                <span className="design-credit">
                  <span>{d.user_name || d.user}</span>
                  <span>{d.type}</span>
                </span>
              </button>
            ))}
          </div>
          {!list.length && <p>没有找到相关设计</p>}
        </>
      )}
    </section>
  );
}
