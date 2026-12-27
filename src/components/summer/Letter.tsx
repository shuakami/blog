'use client';

// Five portraits share the same baseline as the address list. The cat's
// paws rest on the top rim of the selected portrait, including in close-up.
import Link from '@/components/shell/PageLink';
import { useSelectedLayoutSegment } from 'next/navigation';
import { createContext, useContext, useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { seat, usePortraitMotion } from './usePortraitMotion';
import { FRIENDS, hostOf, type Friend } from '@/app/friends/data';
import { ChevronLeft, ExternalLink, Cursor } from '@/components/Kubai';
import { friendOrigin } from '@/lib/nav-trail';
import { ENABLED_NAV_ITEMS } from '@/lib/navigation';
import { Cat } from '@/components/pocket/Cat';

const FocusFriend = createContext<(index: number | null) => void>(() => {});
const colors = ['var(--signal)', '#638b86', '#ba706d', '#6586b9', '#896aba'];
const palette = (i: number) => ({ '--friend-ink': colors[i % colors.length] }) as CSSProperties;

function Face({ friend: f }: { friend: Friend }) {
  const [failed, fail] = useState(false);
  return (
    <span className="portrait-print" aria-hidden>
      {failed ? (
        f.name[0]
      ) : (
        <img src={f.avatar} alt="" width={220} height={220} onError={() => fail(true)} draggable={false} />
      )}
    </span>
  );
}

function seatStyle(i: number, selected: number) {
  const { x, y, size, tilt, layer } = seat(i, selected);
  return {
    ...palette(i),
    '--x': x + '%',
    '--y': y + 'cqw',
    '--size': size + 'cqw',
    '--tilt': tilt + 'deg',
    zIndex: layer,
  } as CSSProperties;
}

function ProfileReturn() {
  const [href, setHref] = useState('/friends');
  useLayoutEffect(() => setHref(friendOrigin()), []);
  const base = href.split(/[?#]/)[0];
  const label =
    ENABLED_NAV_ITEMS.find((item) => base === item.href || base.startsWith(item.href + '/'))?.label ??
    (base === '/search' ? 'Search' : 'Back');
  return (
    <Link href={href as never}>
      <ChevronLeft size={16} />
      {label}
    </Link>
  );
}

export function Portraits({ children }: { children: ReactNode }) {
  const segment = useSelectedLayoutSegment();
  const selected = FRIENDS.findIndex((f) => f.id === segment);
  const close = selected >= 0;
  const { root, focus } = usePortraitMotion(selected);

  return (
    <FocusFriend.Provider value={focus}>
      <section
        ref={root}
        className="gathering"
        data-close={close}
        onPointerLeave={() => focus(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) focus(null);
        }}
      >
        <header>{close ? <ProfileReturn /> : <h1>Friends</h1>}</header>
        <div className="portrait-stage" onPointerLeave={() => focus(null)}>
          <div
            className="portrait-line"
            aria-label="Friends"
            role="group"
            onKeyDown={(e) => {
              if (
                !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) ||
                e.altKey ||
                e.ctrlKey ||
                e.metaKey
              )
                return;
              const links = Array.from(e.currentTarget.querySelectorAll<HTMLAnchorElement>('.portrait-seat'));
              const index = links.indexOf(document.activeElement as HTMLAnchorElement);
              if (index < 0) return;
              e.preventDefault();
              const next =
                e.key === 'Home'
                  ? 0
                  : e.key === 'End'
                    ? links.length - 1
                    : (index + (e.key === 'ArrowLeft' ? -1 : 1) + links.length) % links.length;
              links[next].focus({ preventScroll: true });
            }}
          >
            {FRIENDS.map((f, i) => (
              <Link
                key={f.id}
                href={`/friends/${f.id}` as never}
                className="portrait-seat"
                style={seatStyle(i, selected)}
                aria-label={f.name}
                aria-current={i === selected ? 'page' : undefined}
                onFocus={(e) => {
                  if (e.currentTarget.matches(':focus-visible')) focus(i);
                }}
                onPointerMove={(e) => {
                  if (e.pointerType === 'mouse') focus(i, e.clientX);
                }}
                onPointerDown={(e) => {
                  if (e.pointerType === 'touch') focus(i);
                }}
                onPointerCancel={() => focus(null)}
              >
                <Face friend={f} />
                <span className="visitor" aria-hidden>
                  <Cursor size={25} />
                  <span>{f.name}</span>
                </span>
              </Link>
            ))}
            <div className="portrait-perch" aria-hidden>
              <span>
                <Cat />
              </span>
            </div>
          </div>
        </div>
        <div className="portrait-copy">{children}</div>
      </section>
    </FocusFriend.Provider>
  );
}

function Site({ friend: f }: { friend: Friend }) {
  return (
    <a className="friend-site" href={f.link} target="_blank" rel="noopener noreferrer">
      {hostOf(f.link)}
      <ExternalLink size={15} />
    </a>
  );
}

export function Letter() {
  const focus = useContext(FocusFriend);
  return (
    <ul className="friend-names" onPointerLeave={() => focus(null)}>
      {FRIENDS.map((f, i) => (
        <li
          key={f.id}
          style={palette(i)}
          data-person={f.id}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') focus(i);
          }}
          onFocus={(e) => {
            if (e.target.matches(':focus-visible')) focus(i);
          }}
          onPointerDown={(e) => {
            if (e.pointerType === 'touch') focus(i);
          }}
          onPointerCancel={() => focus(null)}
        >
          <Link className="friend-name" href={`/friends/${f.id}` as never}>
            <span className="friend-sign">
              <Cursor size={18} />
            </span>
            <strong>
              {f.name}
              <svg aria-hidden viewBox="0 0 104 8" preserveAspectRatio="none">
                <path
                  d="M2 6Q50 1 102 4"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                  pathLength="1"
                />
              </svg>
            </strong>
            {f.note && <small>{f.note}</small>}
          </Link>
          <Site friend={f} />
        </li>
      ))}
    </ul>
  );
}

export function Profile({ friend: f }: { friend: Friend }) {
  return (
    <article className="portrait-profile">
      <h1>{f.name}</h1>
      {f.note && <p>{f.note}</p>}
      <Site friend={f} />
    </article>
  );
}
