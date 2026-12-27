'use client';

// Five portraits share the same baseline as the address list. The cat's
// paws rest on the top rim of the selected portrait, including in close-up.
import Link from 'next/link';
import { useSelectedLayoutSegment } from 'next/navigation';
import {
  createContext,
  useContext,
  useRef,
  useState,
  useLayoutEffect,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { FRIENDS, hostOf, type Friend } from '@/app/friends/data';
import { ChevronLeft, ExternalLink, Cursor } from '@/components/Kubai';
import { Cat } from '@/components/pocket/Cat';

const FocusFriend = createContext<{ active: number | null; focus: (index: number | null) => void }>({
  active: null,
  focus: () => {},
});
const colors = ['#ea832e', '#638b86', '#ba706d', '#6586b9', '#896aba'];
const mid = Math.floor(FRIENDS.length / 2);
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

// Coordinates are percentages of the shared stage width, so the whole
// arrangement can shrink without changing its overlaps or the cat's perch.
function seat(i: number, hover: number | null, selected: number) {
  const count = FRIENDS.length;
  const close = selected >= 0;
  const place = close ? ((i - selected + mid + count) % count) - mid : i - (count - 1) / 2;
  const distance = Math.abs(place);
  const spacing = Math.min(16.8, 80 / Math.max(count - 1, 1));
  const hot = hover === i;
  const push = hover === null ? 0 : Math.sign(i - hover) * Math.max(0, 5 - Math.abs(i - hover) * 1.1);
  const x = 50 + (close ? Math.sign(place) * (distance * spacing * 0.8 + 6) : place * spacing + push);
  const y = close ? 1 + distance * 1.4 : distance ** 1.65 * 1.84 + (i % 2 ? -1.15 : 0) - (hot ? 2.4 : 0);
  const diameter = close ? (place === 0 ? 28 : hot ? 14 : 11.2) : (20.8 - distance * 0.95) * (hot ? 1.18 : 1);
  const tilt = close || hot ? 0 : [-9, 6, -3, 7, -7][i % 5];
  return {
    ...palette(i),
    '--x': x + '%',
    '--y': y + 'cqw',
    '--size': diameter + 'cqw',
    '--angle': tilt + 'deg',
    zIndex: hot ? 9 : close && place === 0 ? 8 : Math.max(1, 6 - Math.round(distance)),
  } as CSSProperties;
}

export function Portraits({ children }: { children: ReactNode }) {
  const segment = useSelectedLayoutSegment();
  const selected = FRIENDS.findIndex((f) => f.id === segment);
  const close = selected >= 0;
  const [hover, focus] = useState<number | null>(null);
  const perch = close ? selected : (hover ?? mid);
  const cat = useRef<HTMLSpanElement>(null);
  const last = useRef(perch);
  useLayoutEffect(() => {
    focus(null);
  }, [segment]);
  useLayoutEffect(() => {
    if (last.current === perch) return;
    last.current = perch;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const jump = cat.current?.animate(
      [
        { transform: 'translateY(0) scale(1.1,.8)', offset: 0, easing: 'cubic-bezier(.16,.65,.35,1)' },
        { transform: 'translateY(-95%) rotate(-7deg)', offset: 0.43, easing: 'cubic-bezier(.59,.01,.85,.45)' },
        { transform: 'translateY(0) scale(1.12,.79)', offset: 0.83 },
        { transform: 'none' },
      ],
      { duration: 390 },
    );
    return () => jump?.cancel();
  }, [perch]);

  return (
    <FocusFriend.Provider value={{ active: hover, focus }}>
      <section
        className="gathering"
        data-close={close}
        data-active={hover !== null}
        onPointerLeave={() => focus(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) focus(null);
        }}
      >
        <header>
          {close ? (
            <Link href="/friends">
              <ChevronLeft size={16} />
              Friends
            </Link>
          ) : (
            <h1>Friends</h1>
          )}
        </header>
        <div className="portrait-stage" onPointerLeave={() => focus(null)}>
          <div
            className="portrait-line"
            aria-label="Friends"
            role="group"
            onKeyDown={(e) => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey)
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
                style={seat(i, hover, selected)}
                aria-label={f.name}
                aria-current={i === selected ? 'page' : undefined}
                data-lit={i === hover}
                onFocus={(e) => {
                  if (e.currentTarget.matches(':focus-visible')) focus(i);
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') focus(i);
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
            <div className="portrait-perch" aria-hidden style={seat(perch, hover, selected)}>
              <span ref={cat}>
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
  const { active, focus } = useContext(FocusFriend);
  return (
    <ul className="friend-names" onPointerLeave={() => focus(null)}>
      {FRIENDS.map((f, i) => (
        <li
          key={f.id}
          style={palette(i)}
          data-person={f.id}
          data-lit={active === i}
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
