'use client';
import { rememberWork, useWorkMotion } from './useWorkMotion';
import Link from 'next/link';
import { useRouteNavigation } from '@/components/shell/RouteMotion';
import { useLayoutEffect, useState } from 'react';
import { Globe, GitBranch, Search, ChevronLeft, ChevronRight, Link2 } from '@/components/Kubai';
import { Artwork } from './Artwork';
import { collection } from './Collection';
import { works } from './works';
import '../../app/style/cases.css';

export function Casebook({ index }: { index: number }) {
  const [id, name, category] = collection[index];
  const info = works[id];
  useWorkMotion('detail', id);
  const navigate = useRouteNavigation();

  const previous = collection[(index + collection.length - 1) % collection.length],
    next = collection[(index + 1) % collection.length];
  const [copied, set] = useState('');

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [id]);
  return (
    <div className="work-page" data-work={id}>
      <article>
        <div className="case-turn">
          <Link onNavigate={() => rememberWork(id, 'wall')} scroll={false} href={`/works#${id}`}>
            <ChevronLeft size={16} />
            Works
          </Link>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href);
                set('Copied');
              } catch {
                set('请复制地址栏链接');
              }
              setTimeout(() => set(''), 1800);
            }}
            aria-label="复制链接"
          >
            {copied || <Link2 size={17} />}
          </button>
          <Link
            href={`/works/${previous[0]}`}
            onNavigate={navigate('/works/' + previous[0], 'prev')}
            aria-label={'上一个项目 ' + previous[1]}
          >
            <ChevronLeft size={18} />
          </Link>

          <Link
            href={`/works/${next[0]}`}
            onNavigate={navigate('/works/' + next[0], 'next')}
            aria-label={'下一个项目 ' + next[1]}
          >
            <ChevronRight size={18} />
          </Link>
        </div>
        <div
          className="case-object"
          key={id}
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            const el = e.currentTarget;
            const box = el.getBoundingClientRect();
            el.style.setProperty('--yaw', ((e.clientX - box.left - box.width / 2) / box.width) * 13 + 'deg');
            el.style.setProperty('--pitch', ((box.top + box.height / 2 - e.clientY) / box.height) * 11 + 'deg');
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty('--yaw');
            e.currentTarget.style.removeProperty('--pitch');
          }}
        >
          <div className="showpiece">
            <Artwork slug={id} />
          </div>
        </div>
        <header>
          <div className="case-title">
            <h1>{name}</h1>

            <time>{category}</time>
          </div>
          <p>{info.description}</p>
          <div className="case-links">
            {info.website && (
              <a href={info.website} target="_blank" rel="noreferrer">
                <Globe />
                Visit
              </a>
            )}
            {info.repo && (
              <a target="_blank" rel="noreferrer" href={'https://github.com/' + info.repo}>
                <GitBranch />
                Source
              </a>
            )}
            {info.ranking && (
              <a href={info.ranking} target="_blank" rel="noreferrer">
                <Search />
                Bing
              </a>
            )}
          </div>
        </header>
        {info.stats && ![2, 5, 6].includes(index) && (
          <dl className="case-stats" data-count={info.stats.length}>
            {info.stats.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <dl className="case-details">
          <div>
            <dt>Stack</dt>
            <dd>
              {info.tags.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </dd>
          </div>
          {info.highlights?.length ? (
            <div>
              <dt>Highlights</dt>
              <dd>
                {info.highlights.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </dd>
            </div>
          ) : null}
        </dl>
        <Link href={`/works/${next[0]}`} onNavigate={navigate('/works/' + next[0], 'next')} className="case-next">
          <span className="showpiece">
            <Artwork slug={next[0]} />
          </span>
          <span>Next</span>
          {next[1]}
          <ChevronRight />
        </Link>
      </article>
    </div>
  );
}
