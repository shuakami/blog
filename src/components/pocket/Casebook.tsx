'use client';
import { rememberWork, useWorkMotion } from './useWorkMotion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { startTransition, useEffect, useLayoutEffect, useOptimistic, useRef, useState } from 'react';
import { Globe, GitBranch, Search, ChevronLeft, ChevronRight, Link2 } from '@/components/Kubai';
import { Artwork } from './Artwork';
import { collection } from './Collection';
import { works } from './works';
import '../../app/style/cases.css';

const wrap = (index: number) => (index + collection.length) % collection.length;

// Retain each outgoing object for its short exit. A reversal picks up its
// running CSS transition instead of mounting another copy at the start.
function CaseArt({ index }: { index: number }) {
  const [stage, setStage] = useState({
    current: index,
    layers: [{ at: index, enter: 0, exit: 0 }],
  });
  if (stage.current !== index) {
    const direction = wrap(index - stage.current) <= collection.length / 2 ? 1 : -1;
    const layers = stage.layers.map(layer => {
      if (layer.at === index) return { ...layer, exit: 0 };
      if (layer.at === stage.current) return { ...layer, exit: -direction };
      return layer;
    });
    if (!layers.some(layer => layer.at === index)) layers.push({ at: index, enter: direction, exit: 0 });
    setStage({ current: index, layers });
  }

  useEffect(() => {
    if (stage.layers.length < 2) return;
    const timer = window.setTimeout(() => {
      setStage(old => old.current === index
        ? { current: index, layers: old.layers.filter(layer => layer.at === index) }
        : old);
    }, 240);
    return () => clearTimeout(timer);
  }, [index, stage.layers.length]);

  return stage.layers.map(({ at, enter, exit }) => (
    <div key={at} className="case-layer" data-enter={enter} data-exit={exit} inert={exit !== 0}>
      <div className="showpiece">
        <Artwork slug={collection[at][0]} />
      </div>
    </div>
  ));
}

export function Casebook({ index: routeIndex }: { index: number }) {
  const router = useRouter();
  const [index, select] = useOptimistic(routeIndex);
  const cursor = useRef(index);
  useLayoutEffect(() => { cursor.current = index; }, [index]);

  function turn(step: -1 | 1) {
    return (event: { preventDefault: () => void }) => {
      event.preventDefault();
      // Advance from the latest press, even if the previous route has not
      // committed yet. Next still owns history, metadata and back/forward.
      const target = wrap(cursor.current + step);
      cursor.current = target;
      startTransition(() => {
        select(target);
        router.push(`/works/${collection[target][0]}`, { scroll: false });
      });
    };
  }
  const [id, name, category] = collection[index];
  const info = works[id];
  useWorkMotion('detail', id);

  const previous = collection[wrap(index - 1)],
    next = collection[wrap(index + 1)];
  const [copied, set] = useState('');

  useLayoutEffect(() => {
    set('');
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
                await navigator.clipboard.writeText(new URL('/works/' + id, location.origin).href);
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
            onNavigate={turn(-1)}
            aria-label={'上一个项目 ' + previous[1]}
          >
            <ChevronLeft size={18} />
          </Link>

          <Link
            href={`/works/${next[0]}`}
            onNavigate={turn(1)}
            aria-label={'下一个项目 ' + next[1]}
          >
            <ChevronRight size={18} />
          </Link>
        </div>
        <div
          className="case-object"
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
          <CaseArt index={index} />
        </div>
        <header key={id}>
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
        {info.stats && !['ciallo-agent', 'vaiiya', 'clipzy'].includes(id) && (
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
        {id === 'bridge' && (
          <section className="bridge-gallery" aria-label="Bridge screenshots">
            {[
              ['chat1.webp', 'Choosing between the two covers'],
              ['files.jpg', 'The artwork and screenshots in one place'],
              ['chat0.webp', 'Reviewing the workspace previews'],
              ['chat2.webp', 'Sharing another shot in the thread'],
            ].map(([file, caption]) => (
              <figure key={caption}>
                <a href={`/works/bridge/${file}`} target="_blank" rel="noreferrer">
                  <img src={`/works/bridge/${file}`} alt={caption} width={2880} height={1880} loading="lazy" />
                </a>
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </section>
        )}
        <Link href={`/works/${next[0]}`} onNavigate={turn(1)} className="case-next">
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
