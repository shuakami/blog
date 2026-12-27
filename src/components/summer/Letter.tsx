'use client';

// Five portraits share the same baseline as the address list. The cat's
// paws rest on the top rim of the selected portrait, including in close-up.
import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion';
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

// Retarget from the current position and velocity, even halfway through a sweep.
function useFollow(target: number) {
  const reduced = useReducedMotion();
  const value = useSpring(target, { stiffness: 620, damping: 39, mass: 0.75, restDelta: 0.001 });
  useLayoutEffect(() => {
    if (reduced) value.jump(target);
    else value.set(target);
  }, [target, value, reduced]);
  return value;
}

function Face({ friend: f, pose }: { friend: Friend; pose: ReturnType<typeof seat> }) {
  const [failed, fail] = useState(false);
  const push = useFollow(pose.push);
  const rise = useFollow(pose.rise);
  const zoom = useFollow(pose.zoom);
  const tilt = useFollow(pose.tilt);
  const transform = useTransform(
    () => `translate3d(${push.get()}cqw, ${rise.get()}cqw, 0) scale(${zoom.get()}) rotate(${tilt.get()}deg)`,
  );
  return (
    <motion.span className="portrait-print" aria-hidden style={{ transform }}>
      {failed ? (
        f.name[0]
      ) : (
        <img src={f.avatar} alt="" width={220} height={220} onError={() => fail(true)} draggable={false} />
      )}
    </motion.span>
  );
}

function PerchedCat({ x, top }: { x: number; top: number }) {
  const reduced = useReducedMotion();
  const left = useFollow(x);
  const baseline = useFollow(top);
  const lift = useSpring(0, { stiffness: 630, damping: 25, mass: 0.68, restDelta: 0.001 });
  const previous = useRef(x);

  useLayoutEffect(() => {
    const distance = Math.abs(x - previous.current);
    previous.current = x;
    if (reduced) {
      lift.jump(0);
      return;
    }
    if (!distance) return;
    // A new destination postpones landing without restarting the jump.
    lift.set(4 + Math.min(3, distance * 0.05));
    const landing = window.setTimeout(() => lift.set(0), 112);
    return () => window.clearTimeout(landing);
  }, [x, lift, reduced]);

  const transform = useTransform(() => {
    const height = Math.max(0, lift.get());
    const squash = Math.min(0.13, Math.max(0, -lift.get()) * 0.24);
    return (
      `translate3d(${left.get()}cqw, ${baseline.get() - height}cqw, 0) ` +
      `rotate(${-height}deg) scale(${1 + squash}, ${1 - squash})`
    );
  });
  return (
    <motion.div className="portrait-perch" aria-hidden style={{ transform }}>
      <span>
        <Cat />
      </span>
    </motion.div>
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
  // Only the print moves on hover. Its link stays under the pointer.
  const x = 50 + (close ? Math.sign(place) * (distance * spacing * 0.8 + 6) : place * spacing);
  const y = close ? 1 + distance * 1.4 : distance ** 1.65 * 1.84 + (i % 2 ? -1.15 : 0);
  const diameter = close ? (place === 0 ? 28 : 11.2) : 20.8 - distance * 0.95;
  const push = close || hover === null ? 0 : Math.sign(i - hover) * Math.max(0, 5 - Math.abs(i - hover) * 1.1);
  const rise = hot && !close ? -2.4 : 0;
  const zoom = hot && i !== selected ? (close ? 1.25 : 1.18) : 1;
  const tilt = close || hot ? 0 : [-9, 6, -3, 7, -7][i % 5];
  return {
    x,
    top: y + rise - (diameter * zoom) / 2,
    push,
    rise,
    zoom,
    tilt,
    style: {
      ...palette(i),
      '--x': x + '%',
      '--y': y + 'cqw',
      '--size': diameter + 'cqw',
      zIndex: hot ? 9 : close && place === 0 ? 8 : Math.max(1, 6 - Math.round(distance)),
    } as CSSProperties,
  };
}

export function Portraits({ children }: { children: ReactNode }) {
  const segment = useSelectedLayoutSegment();
  const selected = FRIENDS.findIndex((f) => f.id === segment);
  const close = selected >= 0;
  const [hover, focus] = useState<number | null>(null);
  const perch = close ? selected : (hover ?? mid);
  const seats = FRIENDS.map((_, i) => seat(i, hover, selected));
  useLayoutEffect(() => {
    focus(null);
  }, [segment]);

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
                style={seats[i].style}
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
                <Face friend={f} pose={seats[i]} />
                <span className="visitor" aria-hidden>
                  <Cursor size={25} />
                  <span>{f.name}</span>
                </span>
              </Link>
            ))}
            <PerchedCat x={seats[perch].x} top={seats[perch].top} />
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
