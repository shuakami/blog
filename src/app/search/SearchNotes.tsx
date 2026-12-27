'use client';

import Link from '@/components/shell/PageLink';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronRight, Search, X, RotateCcw } from '@/components/Kubai';
import { formatShortDate } from '@/lib/format';
import { collection } from '@/components/pocket/Collection';
import { Artwork } from '@/components/pocket/Artwork';
import { Cat } from '@/components/pocket/Cat';
import { FRIENDS, hostOf } from '../friends/data';
import './search.css';

type Note = { slug: string; title: string; date: string; excerpt?: string };
type Props = { recent: Note[]; games: { id: string; title: string; photo: string }[] };
type Reply = { term: string; posts: Note[]; failed?: boolean };
const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/[-_\s]+/g, ' ')
    .trim();

function highlighted(s: string, q: string) {
  if (!q) return s;
  const tokens = clean(q)
    .split(' ')
    .filter(Boolean)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!tokens.length) return s;
  return s
    .split(new RegExp('(' + tokens.join('|') + ')', 'ig'))
    .map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export default function SearchNotes({ recent, games }: Props) {
  const [query, change] = useState('');
  const [reply, setReply] = useState<Reply | null>(null);
  const [retry, again] = useState(0);
  const [composing, compose] = useState(false);
  const [cursor, point] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const term = query.trim();
  const pending = !!term && reply?.term !== term;
  const posts = term ? (pending ? [] : (reply?.posts ?? [])) : recent;
  const matches = (...text: string[]) =>
    clean(term)
      .split(' ')
      .every((t) => clean(text.join(' ')).includes(t));
  const works = term ? collection.filter(([id, title]) => matches(id, title)) : collection.slice(0, 5);
  const playing = term ? games.filter((g) => matches(g.title, g.id)) : [];
  const people = term ? FRIENDS.filter((f) => matches(f.id, f.name, hostOf(f.link), f.note ?? '')) : [];
  const total = posts.length + works.length + playing.length + people.length;
  useEffect(() => {
    const restore = () => {
      change(new URLSearchParams(location.search).get('q') || '');
      point(-1);
    };
    restore();
    window.addEventListener('popstate', restore);
    if (matchMedia('(pointer:fine)').matches) input.current?.focus({ preventScroll: true });
    return () => window.removeEventListener('popstate', restore);
  }, []);
  useEffect(() => {
    if (!term || composing) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/search?q=' + encodeURIComponent(term), { signal: controller.signal });
        if (!res.ok) throw Error('search');
        const data = await res.json();
        if (!controller.signal.aborted) {
          setReply({ posts: data.results || [], term });
          point(-1);
        }
      } catch {
        if (!controller.signal.aborted) setReply({ posts: [], term, failed: true });
      }
    }, 135);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [term, composing, retry]);

  function update(text: string) {
    point(-1);
    change(text);
    const url = new URL(location.href);
    if (text.trim()) url.searchParams.set('q', text.trim());
    else url.searchParams.delete('q');
    history.replaceState(history.state, '', url);
  }
  function clear() {
    update('');
    input.current?.focus();
  }
  function navigate(e: KeyboardEvent<HTMLElement>) {
    if (e.nativeEvent.isComposing || composing || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (e.key === 'Escape') {
      clear();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key) || e.target !== input.current) return;
    const links = Array.from(results.current?.querySelectorAll<HTMLAnchorElement>('a[data-hit]') ?? []).filter(
      (link) => link.getClientRects().length,
    );
    if (!links?.length) return;
    e.preventDefault();
    if (e.key === 'Enter') {
      if (cursor >= 0 || term) links[Math.max(0, cursor)]?.click();
      return;
    }
    const i =
      cursor === -1
        ? e.key === 'ArrowUp'
          ? links.length - 1
          : 0
        : (cursor + (e.key === 'ArrowUp' ? -1 : 1) + links.length) % links.length;
    point(i);
    links[i].scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
  let n = 0;
  const hit = () => {
    const i = n++;
    return { 'data-hit': i, 'data-picked': i === cursor, id: 'hit-' + i };
  };
  return (
    <section className="finder" onKeyDown={navigate}>
      <header>
        <h1>Search</h1>
        <Link href="/archive">
          Archive
          <ChevronRight size={15} />
        </Link>
      </header>
      <div className="finder-field" role="search" data-filled={!!term}>
        <span className="finder-cat" aria-hidden>
          <Cat />
        </span>
        <Search size={21} />
        <input
          ref={input}
          value={query}
          spellCheck={false}
          autoComplete="off"
          type="search"
          enterKeyHint="search"
          aria-label="Search"
          placeholder="Seek, and ye shall find"
          onCompositionStart={() => compose(true)}
          onCompositionEnd={(e) => {
            compose(false);
            update(e.currentTarget.value);
          }}
          onChange={(e) => (composing ? change(e.target.value) : update(e.target.value))}
          onBlur={() => point(-1)}
          aria-controls="finder-list"
          aria-activedescendant={cursor < 0 ? undefined : 'hit-' + cursor}
        />
        {query && (
          <button type="button" aria-label="Clear" onClick={clear}>
            <X size={17} />
          </button>
        )}
      </div>
      <div
        ref={results}
        className="finder-list"
        id="finder-list"
        aria-busy={pending}
        onPointerMove={() => {
          if (cursor >= 0) point(-1);
        }}
      >
        {term && (
          <div className="finder-state" role="status">
            {pending ? (
              'Searching'
            ) : reply?.failed ? (
              <button
                onClick={() => {
                  setReply(null);
                  again((i) => i + 1);
                }}
              >
                <RotateCcw size={14} />
                Retry
              </button>
            ) : total ? (
              total + (total === 1 ? ' entry' : ' entries')
            ) : (
              'Nothing answereth to that name.'
            )}
          </div>
        )}
        {posts.length > 0 && (
          <section className="finder-block">
            <h2>Writings</h2>
            {posts.map((post) => (
              <Link key={post.slug} className="finder-hit" href={`/post/${post.slug}` as never} {...hit()}>
                <span>{highlighted(post.title, term)}</span>
                <time dateTime={post.date}>{formatShortDate(post.date)}</time>
                {term && post.excerpt && (
                  <small>{highlighted(post.excerpt.replace(/^[\s>#*-]+/, '').replace(/\s+/g, ' '), term)}</small>
                )}
              </Link>
            ))}
          </section>
        )}
        {works.length > 0 && (
          <section className="finder-block">
            <h2>
              <Link href="/works">
                Works
                <ChevronRight size={14} />
              </Link>
            </h2>
            <div className={term ? 'finder-projects' : 'finder-shelf'}>
              {works.map(([id, title, year]) => (
                <Link
                  key={id}
                  className={term ? 'finder-hit finder-art' : 'finder-tile'}
                  href={`/works/${id}` as never}
                  {...hit()}
                >
                  <div className="showpiece">
                    <Artwork slug={id} />
                  </div>
                  <span>{highlighted(title, term)}</span>
                  {term && <time>{year}</time>}
                </Link>
              ))}
            </div>
          </section>
        )}
        {playing.length > 0 && (
          <section className="finder-block">
            <h2>Games</h2>
            {playing.map((g) => (
              <Link key={g.id} href={`/games#${g.id}` as never} className="finder-hit finder-art" {...hit()}>
                <img src={g.photo} alt="" />
                <span>{highlighted(g.title, term)}</span>
                <ChevronRight size={15} />
              </Link>
            ))}
          </section>
        )}
        {people.length > 0 && (
          <section className="finder-block">
            <h2>Friends</h2>
            {people.map((f) => (
              <Link key={f.id} href={`/friends/${f.id}` as never} className="finder-hit finder-person" {...hit()}>
                <img src={f.avatar} alt="" />
                <span>{highlighted(f.name, term)}</span>
                <span className="result-host">{hostOf(f.link)}</span>
              </Link>
            ))}
          </section>
        )}
      </div>
    </section>
  );
}
