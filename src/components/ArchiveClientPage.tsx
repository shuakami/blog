'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import * as Menu from '@radix-ui/react-dropdown-menu';
import { Check, ChevronDown, ChevronRight, Search } from '@/components/Kubai';
import { useSearchParams } from 'next/navigation';
import { formatShortDate, toOldWords } from '@/lib/format';
import { triggerHaptic, HapticFeedback } from '@/utils/haptics';
import { replaceVisit } from '@/lib/nav-trail';

interface ArchivePostLite {
  slug: string;
  title: string;
  date: string;
  excerpt?: string;
  wordCount?: number;
  category?: string;
  tags?: string[];
}

interface ArchiveClientPageProps {
  posts: ArchivePostLite[];
}

const yearFormat = new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Shanghai' });
const categoryOf = (post: ArchivePostLite) => post.category || post.tags?.[0] || null;

export default function ArchiveClientPage({ posts }: ArchiveClientPageProps) {
  const params = useSearchParams();
  const [selected, setSelected] = useState<string | null>(params?.get('category') ?? null);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      const c = categoryOf(post);
      if (c) counts.set(c, (counts.get(c) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [posts]);

  const filtered = useMemo(
    () => (selected ? posts.filter((p) => categoryOf(p) === selected) : posts),
    [posts, selected],
  );

  const byYear = useMemo(() => {
    const groups = new Map<string, ArchivePostLite[]>();
    for (const post of filtered) {
      const y = yearFormat.format(new Date(post.date));
      groups.set(y, [...(groups.get(y) ?? []), post]);
    }
    return [...groups.entries()].sort((a, b) => Number(b[0]) - Number(a[0]));
  }, [filtered]);

  const words = useMemo(() => posts.reduce((n, p) => n + (p.wordCount ?? 0), 0), [posts]);

  const pick = (c: string | null) => {
    triggerHaptic(HapticFeedback.Light);
    setSelected(c);
    const url = c ? `/archive?category=${encodeURIComponent(c)}` : '/archive';
    window.history.replaceState(window.history.state, '', url);
    replaceVisit(url);
  };

  return (
    <div className="site-column archive-list">
      <header>
        <div className="index-title">
          <h1>Archive</h1>
          <span>
            {toOldWords(posts.length).replace(/^./, (c) => c.toUpperCase())}{' '}
            {posts.length === 1 ? 'entry' : 'entries'}
            {words > 0 && `, some ${words.toLocaleString('en-US')} words in all`}.
          </span>
          {categories.length > 1 && (
            <Menu.Root modal={false}>
              <Menu.Trigger className="archive-filter" aria-label={'Category, ' + (selected || 'All')}>
                <span>{selected || 'All'}</span>
                <ChevronDown size={15} />
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Content className="category-menu" align="end" sideOffset={7} collisionPadding={14}>
                  <Menu.RadioGroup value={selected ?? ''} onValueChange={(value) => pick(value || null)}>
                    {([['', posts.length], ...categories] as [string, number][]).map(([name, count]) => (
                      <Menu.RadioItem key={name} value={name} textValue={name || 'All'}>
                        <span>{name || 'All'}</span>
                        <small>{count}</small>
                        <Menu.ItemIndicator>
                          <Check size={16} />
                        </Menu.ItemIndicator>
                      </Menu.RadioItem>
                    ))}
                  </Menu.RadioGroup>
                </Menu.Content>
              </Menu.Portal>
            </Menu.Root>
          )}
          <Link href="/search" aria-label="Search">
            <Search size={17} />
          </Link>
        </div>
      </header>
      {byYear.length === 0 ? (
        <p className="mt-12 text-ink-3">Nothing is filed under that name.</p>
      ) : (
        <div className="years">
          {byYear.map(([year, list]) => (
            <section key={year}>
              <h2>{year}</h2>
              <ul>
                {list.map((post, i) => {
                  const date = formatShortDate(post.date);
                  const previous = i > 0 ? formatShortDate(list[i - 1].date) : '';
                  return (
                    <li key={post.slug} data-new-month={!!previous && date.slice(0, 3) !== previous.slice(0, 3)}>
                      <Link href={`/post/${post.slug}`} className="post-row">
                        <time className="post-date" dateTime={post.date}>
                          <span className={date === previous ? 'sr-only' : ''}>{date}</span>
                        </time>
                        <span className="post-title">{post.title}</span>
                        <ChevronRight size={15} aria-hidden />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
