'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useRouteNavigation } from './shell/RouteMotion';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ExternalLink, Globe, Check, Copy } from '@/components/Kubai';

interface LinkMetadata {
  page_url: string;
  title: string;
  description: string;
  favicon_url?: string;
}

interface LinkPreviewProviderProps {
  children: React.ReactNode;
}

interface Anchor {
  id: number;
  url: string;
  rect: DOMRect;
  label: string;
}

const previewCache = new Map<string, LinkMetadata | null>();
const pendingRequests = new Map<string, Promise<LinkMetadata | null>>();

async function fetchMetadata(url: string): Promise<LinkMetadata | null> {
  if (previewCache.has(url)) return previewCache.get(url) ?? null;
  const pending = pendingRequests.get(url);
  if (pending) return pending;

  const request = fetch(`/api/link-preview?url=${encodeURIComponent(url)}`)
    .then((res) => (res.ok ? res.json() : null))
    .catch(() => null)
    .then((data: LinkMetadata | null) => {
      previewCache.set(url, data);
      pendingRequests.delete(url);
      return data;
    });

  pendingRequests.set(url, request);
  return request;
}

function previewable(link: HTMLAnchorElement) {
  if (link.closest('.project-card-link') || link.querySelector('img')) return false;
  try {
    const url = new URL(link.href);
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname !== window.location.hostname;
  } catch {
    return false;
  }
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function pathOf(url: string) {
  try {
    const { pathname, search } = new URL(url);
    const path = decodeURIComponent(pathname + search).replace(/\/$/, '');
    return path || '/';
  } catch {
    return url;
  }
}

function lineRect(link: HTMLAnchorElement, x?: number, y?: number) {
  const rects = Array.from(link.getClientRects());
  if (rects.length === 0) return link.getBoundingClientRect();
  if (x === undefined || y === undefined) return rects[0];
  return rects.reduce((best, r) => {
    const d = (r: DOMRect) =>
      Math.abs(y - (r.top + r.height / 2)) + (x < r.left ? r.left - x : x > r.right ? x - r.right : 0);
    return d(r) < d(best) ? r : best;
  });
}

const SHOW_DELAY = 215;
const WARM_DELAY = 40;
const WAIT_FOR_DATA = 110;
const HIDE_DELAY = 160;
const GAP = 10;
const MARGIN = 12;
const WIDTH = 356;
const ROOM_NEEDED = 146;

const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Rendered Markdown contains plain anchors. Keep fragment jumps, downloads
// and non-page endpoints native, while letting Next reuse cached page trees.
function articleDestination(target: EventTarget | null) {
  const link = target instanceof Element ? target.closest('a[href]') : null;
  if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute('download') ||
      link.origin !== location.origin || link.pathname === location.pathname) return;
  if (!/^\/(?:$|(?:post|works|friends|resources|music|about|designs|search|games|archive|pricing|privacy)(?:\/|$))/.test(link.pathname)) return;
  return link.pathname + link.search + link.hash;
}

export function LinkPreviewProvider({ children }: LinkPreviewProviderProps) {
  const router = useRouter();
  const navigate = useRouteNavigation();
  function warm(event: React.SyntheticEvent) {
    const href = articleDestination(event.target);
    if (href && !href.includes('?')) router.prefetch(href as never);
  }

  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const [data, setData] = useState<LinkMetadata | null | undefined>(undefined);
  const anchorRef = useRef<Anchor | null>(null);
  const activeLink = useRef<HTMLAnchorElement | null>(null);
  const token = useRef(0);
  const showTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reduce = useReducedMotion();

  useEffect(() => setMounted(true), []);

  const cancelHide = useCallback(() => clearTimeout(hideTimer.current), []);

  const hide = useCallback(() => {
    clearTimeout(showTimer.current);
    clearTimeout(hideTimer.current);
    token.current++;
    activeLink.current = null;
    anchorRef.current = null;
    setAnchor(null);
  }, []);

  const scheduleHide = useCallback(() => {
    clearTimeout(showTimer.current);
    if (!anchorRef.current) {
      hide();
      return;
    }
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(hide, HIDE_DELAY);
  }, [hide]);

  const open = useCallback(
    (link: HTMLAnchorElement, x?: number, y?: number) => {
      if (activeLink.current === link && anchorRef.current?.url === link.href) {
        cancelHide();
        return;
      }
      cancelHide();
      clearTimeout(showTimer.current);
      activeLink.current = link;

      const id = ++token.current;
      const live = () => token.current === id && link.isConnected;
      const url = link.href;
      const target = url.split('#')[0];
      const request = fetchMetadata(target);
      let delayPassed = false;
      let revealed = false;

      const reveal = () => {
        if (!live() || revealed) return;
        revealed = true;
        const next = { id, url, label: link.textContent?.trim() || '', rect: lineRect(link, x, y) };
        anchorRef.current = next;
        setData(previewCache.has(target) ? (previewCache.get(target) ?? null) : undefined);
        setAnchor(next);
      };

      showTimer.current = setTimeout(
        () => {
          delayPassed = true;
          if (previewCache.has(target)) reveal();
          else showTimer.current = setTimeout(reveal, WAIT_FOR_DATA);
        },
        anchorRef.current ? WARM_DELAY : SHOW_DELAY,
      );

      request.then((result) => {
        if (!live() || !delayPassed) return;
        if (revealed) setData(result);
        else {
          clearTimeout(showTimer.current);
          reveal();
        }
      });
    },
    [cancelHide],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const linkFrom = (target: EventTarget | null) => {
      const link = target instanceof Element ? target.closest('a') : null;
      return link && previewable(link) ? link : null;
    };

    const onOver = (e: MouseEvent) => {
      if (!canHover() || e.buttons || !window.getSelection()?.isCollapsed) return;
      const link = linkFrom(e.target);
      if (link) open(link, e.clientX, e.clientY);
    };
    const onOut = (e: MouseEvent) => {
      const link = linkFrom(e.target);
      if (!link || link !== activeLink.current) return;
      if (e.relatedTarget instanceof Node && link.contains(e.relatedTarget)) return;
      scheduleHide();
    };
    const onFocusIn = (e: FocusEvent) => {
      const link = linkFrom(e.target);
      if (link && link.matches(':focus-visible')) open(link);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (linkFrom(e.target) === activeLink.current) scheduleHide();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && anchorRef.current) hide();
    };

    const dismiss = () => {
      if (!window.getSelection()?.isCollapsed) hide();
    };
    document.addEventListener('selectionchange', dismiss);
    container.addEventListener('pointerdown', hide);
    container.addEventListener('mouseover', onOver);
    container.addEventListener('mouseout', onOut);
    container.addEventListener('focusin', onFocusIn);
    container.addEventListener('focusout', onFocusOut);
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', hide, { capture: true, passive: true });
    window.addEventListener('resize', hide);

    return () => {
      document.removeEventListener('selectionchange', dismiss);
      container.removeEventListener('pointerdown', hide);
      container.removeEventListener('mouseover', onOver);
      container.removeEventListener('mouseout', onOut);
      container.removeEventListener('focusin', onFocusIn);
      container.removeEventListener('focusout', onFocusOut);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', hide, { capture: true });
      window.removeEventListener('resize', hide);
      clearTimeout(showTimer.current);
      clearTimeout(hideTimer.current);
    };
  }, [open, hide, scheduleHide]);

  return (
    <>
      <div
        ref={containerRef}
        className="link-preview-container"
        onFocus={warm}
        onPointerOver={warm}
        onClick={event => {
          if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const href = articleDestination(event.target);
          if (!href) return;
          event.preventDefault();
          navigate(href)();
        }}
      >
        {children}
      </div>
      {mounted &&
        createPortal(
          <AnimatePresence>
            {anchor && (
              <PreviewCard
                key={anchor.id}
                anchor={anchor}
                data={data}
                reduce={!!reduce}
                onEnter={cancelHide}
                onLeave={scheduleHide}
              />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

interface PreviewCardProps {
  anchor: Anchor;
  data: LinkMetadata | null | undefined;
  reduce: boolean;
  onEnter: () => void;
  onLeave: () => void;
}

function PreviewCard({ anchor, data, reduce, onEnter, onLeave }: PreviewCardProps) {
  const [vw, vh] = [window.innerWidth, window.innerHeight];
  const { rect, url } = anchor;
  const width = Math.min(WIDTH, vw - MARGIN * 2);
  const center = rect.left + rect.width / 2;
  const left = Math.min(Math.max(center - width / 2, MARGIN), vw - width - MARGIN);
  const below = vh - rect.bottom - GAP - MARGIN;
  const above = rect.top - GAP - MARGIN;
  const flip = below < ROOM_NEEDED && above > below;
  const room = flip ? above : below;
  const originX = Math.min(Math.max(center - left, 16), width - 16);
  const lift = flip ? 4 : -4;

  const host = hostOf(url);
  const label = anchor.label.startsWith('http') ? '' : anchor.label;
  const title = data?.title?.trim();
  const description = data?.description?.trim();
  const favicon = data?.favicon_url;
  const [failed, setFailed] = useState(false);
  return (
    <motion.aside
      aria-label="链接预览"
      className="reading-preview read-float"
      style={{
        left: Math.round(left),
        width,
        maxHeight: room,
        ...(flip ? { bottom: Math.round(vh - rect.top + GAP) } : { top: Math.round(rect.bottom + GAP) }),
        transformOrigin: `${originX}px ${flip ? '100%' : '0%'}`,
      }}
      initial={{ opacity: 0, scale: reduce ? 1 : 0.958, y: reduce ? 0 : lift }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: reduce ? 1 : 0.98, transition: { duration: 0.12 } }}
      transition={{ duration: reduce ? 0 : 0.23, ease: [0.18, 0.85, 0.22, 1] }}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <a href={url} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
        <span className="reading-source">
          {favicon && /^https?:\/\//i.test(favicon) && !failed ? (
            <img
              src={favicon}
              alt=""
              width={16}
              height={16}
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
            />
          ) : (
            <Globe size={17} />
          )}
          <span>{host}</span>
          <ExternalLink size={13} />
        </span>
        <strong>{title && title !== host ? title : label || pathOf(url)}</strong>
        {description && description !== '预览加载超时' && description !== title && (
          <span className="reading-excerpt">{description}</span>
        )}
      </a>
      <CopyLink url={url} />
    </motion.aside>
  );
}

function CopyLink({ url }: { url: string }) {
  const [message, setMessage] = useState('');
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      aria-label="复制链接"
      data-done={message === '已复制'}
      onMouseDown={(e) => e.preventDefault()}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setMessage('已复制');
        } catch {
          setMessage('复制失败');
        }
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setMessage(''), 1350);
      }}
    >
      <span key={message} className="read-action-icon">
        {message === '已复制' ? <Check size={17} /> : <Copy size={16} />}
      </span>
      <span aria-live="polite" className="sr-only">
        {message}
      </span>
    </button>
  );
}
