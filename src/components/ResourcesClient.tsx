'use client';
import { useRef, useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Atlas, isAtlas } from './resources/Atlas';
import { LiveCodeRenderer } from './LiveCodeRenderer';
import type { Resource } from '@/utils/resources';
import { GlassSwitch } from './shell/GlassSwitch';
import { CodeFeedback } from './CodeFeedback';
import { Search, Download, ChevronDown, ChevronRight, X } from '@/components/Kubai';
import '../app/style/reference.css';

const groups = ['Resources', 'Commands', 'Designs'];
const keys = ['resources', 'commands', 'design'];
const category = (r: Resource) => (r.type === 'command' ? 1 : r.type === 'design' ? 2 : 0);
function source(r: Resource) {
  if (!r.sample || !category(r) || typeof document === 'undefined') return '';
  const el = document.createElement('template');
  el.innerHTML = r.sample;
  return (el.content.querySelector('pre code, pre') || el.content.querySelector('code'))?.textContent?.trim() || '';
}
function Detail({ item: r }: { item: Resource }) {
  const [code, set] = useState(''),
    [copied, copy] = useState('Copy'),
    [show, toggle] = useState(false);
  useEffect(() => set(source(r)), [r]);
  const [lookup, setLookup] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const city = isAtlas(r),
    component = category(r) === 2;
  const tags = Object.entries(r.details ?? {}).slice(0, 4);
  const text = r.description;
  return (
    <aside className={category(r) ? 'reading-desk' : 'reading-desk file-entry'} id={r.slug}>
      <div key={r.slug} className="reference-view">
        {city && lookup && (
          <Atlas
            onClose={() => {
              setLookup(false);
              requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
            }}
          />
        )}
        {component && !show && code ? (
          <div className="live-piece">
            <LiveCodeRenderer code={code} />
          </div>
        ) : code ? (
          <pre className="reference-source">
            <code>{code}</code>
          </pre>
        ) : null}
        <div className="reference-notes">
          {!category(r) && (
            <header className="file-heading">
              <h2>
                <Link href={`/resources/${encodeURIComponent(r.slug)}` as never}>{r.title}</Link>
              </h2>
              <span>{r.format}</span>
            </header>
          )}
          {text && <p>{text}</p>}
          {tags.length > 0 && (
            <dl>
              {tags.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{k === '数据量' && !isNaN(+v) ? Number(v).toLocaleString('en-US') : v}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="reference-links">
            {city && (
              <button ref={trigger} onClick={() => setLookup(true)}>
                <Search />
                查询城市
              </button>
            )}
            {r.downloadUrl && /^(https?:\/\/|\/)/i.test(r.downloadUrl) && (
              <a href={r.downloadUrl} target="_blank" rel="noreferrer" download>
                <Download />
                Download{r.size && ' ' + r.size}
              </a>
            )}
            {code && (
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(code);
                    copy('Copied');
                  } catch {
                    toggle(true);
                    copy('请手动复制');
                  }
                  setTimeout(() => copy('Copy'), 1500);
                }}
              >
                <CodeFeedback result={copied === 'Copied' ? 'done' : copied === 'Copy' ? 'copy' : 'error'} />
                {copied}
              </button>
            )}
            {component && code && <button onClick={() => toggle(!show)}>{show ? '看预览' : '看源码'}</button>}
            <Link href={`/resources/${encodeURIComponent(r.slug)}` as never}>
              Open
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}
export default function ResourcesClient({ resources }: { resources: Resource[] }) {
  const [tab, activate] = useState(0),
    [picked, select] = useState<string | null>(null),
    [query, search] = useState(''),
    [tag, filter] = useState('');
  const sections = useMemo(
    () =>
      resources.reduce<Resource[][]>(
        (acc, r) => {
          acc[category(r)].push(r);
          return acc;
        },
        [[], [], []],
      ),
    [resources],
  );
  useEffect(() => {
    const update = () => {
      const linked = resources.find((r) => location.hash === '#' + encodeURIComponent(r.slug));
      if (linked) {
        activate(category(linked));
        select(linked.slug);
        if (!category(linked))
          requestAnimationFrame(() => document.getElementById(linked.slug)?.scrollIntoView({ block: 'nearest' }));
        filter('');
        search('');
        return;
      }
      try {
        const prev = keys.indexOf(localStorage.getItem('resources-tab') || '');
        if (prev >= 0 && sections[prev].length) activate(prev);
      } catch {}
    };
    update();
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, [resources, sections]);
  function choose(i: number) {
    window.scrollTo({top:0,behavior:'instant'});
    activate(i);
    filter('');
    search('');
    select(null);
    history.replaceState(window.history.state, '', location.pathname + location.search);
    try {
      localStorage.setItem('resources-tab', keys[i]);
    } catch {}
  }
  const list = sections[tab].filter(
    (r) =>
      (!tag || r.tags?.includes(tag)) &&
      [r.title, r.description, ...(r.tags || []), r.format]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const active = picked === '' ? undefined : (list.find((r) => r.slug === picked) ?? list[0]);
  const tags = Array.from(new Set(sections[tab].flatMap((r) => r.tags || [])));
  return (
    <div className="desk reference">
      <div className="desk-left">
        <header className="shelf-heading">
          <h1 aria-live="polite">{groups[tab]}</h1>
        </header>
        <GlassSwitch
          label="资源分类"
          active={tab}
          onChange={choose}
          items={groups.map((title, i) => ({ title, count: sections[i].length }))}
        />
        {sections[tab].length > 4 && (
          <div className="reference-filter">
            <Search size={16} />
            <input
              value={query}
              type="search"
              placeholder={'Search ' + groups[tab]}
              aria-label="搜索名称或标签"
              onChange={(e) => {
                search(e.target.value);
                select(null);
              }}
            />
            {query && (
              <button onClick={() => search('')} aria-label="清空">
                <X size={16} />
              </button>
            )}
            {tab === 2 && tags.length > 0 && (
              <label>
                {tag || 'All'}
                <ChevronDown size={15} />
                <select
                  value={tag}
                  onChange={(e) => {
                    filter(e.target.value);
                    select(null);
                  }}
                  aria-label="标签"
                >
                  <option value="">All</option>
                  {tags.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
        )}
        <div className="reference-index" data-shelf={keys[tab]} key={tab}>
          {!list.length && (
            <p>{sections[tab].length ? 'Nothing answereth to that name.' : 'The shelves stand bare.'}</p>
          )}
          {tab === 0
            ? list.map((r) => <Detail key={r.slug} item={r} />)
            : list.map((r) => (
                <div key={r.slug}>
                  <button
                    aria-expanded={active === r}
                    onClick={() => {
                      const collapse = active === r;
                      select(collapse ? '' : r.slug);
                      history.replaceState(
                        window.history.state,
                        '',
                        collapse ? location.pathname + location.search : '#' + encodeURIComponent(r.slug),
                      );
                    }}
                  >
                    <span>{r.title}</span>
                    <small>{tab === 0 ? r.type : r.tags?.find((t) => !['组件', '交互组件'].includes(t))}</small>
                    <time>{r.format || r.lastUpdated?.replaceAll('/', '.')}</time>
                    <ChevronDown size={14} />
                  </button>
                  {active === r && (
                    <div className="mobile-page">
                      <Detail key={r.slug} item={r} />
                    </div>
                  )}
                </div>
              ))}
        </div>
      </div>
    </div>
  );
}
