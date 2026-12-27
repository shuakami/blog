'use client';
import { rememberWork, useWorkMotion } from './useWorkMotion';
import Link from 'next/link';
import { Artwork } from './Artwork';
import { collection } from './Collection';

export function Shelf() {
  useWorkMotion('wall');
  return (
    <section className="work-wall" aria-label="Works">
      <h1 className="sr-only">Works</h1>
      {collection.map(([slug, title, description, year], i) => (
        <Link
          href={`/works/${slug}`}
          key={slug}
          id={slug}
          className="work-tile"
          onNavigate={() => rememberWork(slug, 'detail')}
          data-art={slug}
          onPointerMove={(event) => {
            if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            const node = event.currentTarget;
            const rect = node.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;
            node.style.setProperty('--pitch', -y * 10 + 'deg');
            node.style.setProperty('--turn', x * 13 + 'deg');
            node.style.setProperty('--shift', x * 36 + 'em');
          }}
          onPointerLeave={(event) => {
            event.currentTarget.style.removeProperty('--turn');
            event.currentTarget.style.removeProperty('--shift');
            event.currentTarget.style.removeProperty('--pitch');
          }}
          style={{ '--delay': Math.min(7, i) * 34 + 'ms' } as React.CSSProperties}
        >
          <div className="work-frame">
            <div className="showpiece">
              <Artwork slug={slug} />
            </div>
          </div>
          <div className="tile-caption">
            <span>{title}</span>
            <small>{description}</small>
          </div>
          <time className="sr-only">{year}</time>
        </Link>
      ))}
    </section>
  );
}
