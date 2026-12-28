'use client';
import { useEffect, useState, type FormEvent } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { Masthead, PageSwitch } from '@/components/shell/Masthead';
import { RouteMotion } from './shell/RouteMotion';
import { recordVisit } from '@/lib/nav-trail';
import { useSeason } from './seasons/use-season';

const Winter = dynamic(() => import('./seasons/Winter'), { ssr: false });
const Grove = dynamic(() => import('./seasons/Grove'), { ssr: false });
const Pool = dynamic(() => import('./seasons/Pool'), { ssr: false });
const seasons = new Map([
  ['spring', <Grove key="spring" autumn={false} />],
  ['summer', <Pool key="summer" />],
  ['autumn', <Grove key="autumn" autumn />],
  ['winter', <Winter key="winter" />],
]);

// Only a freshly entered 67 counts. Deleting text, restoring history and
// changing the playback sliders must never move the page.
function sixSeven(event: FormEvent<HTMLDivElement>) {
  const field = event.target;
  const input = event.nativeEvent as InputEvent;
  if (!(field instanceof HTMLInputElement) || field.type !== 'search' ||
      input.isComposing || !input.inputType?.startsWith('insert')) return;
  const end = field.selectionStart ?? 0;
  if (end < 2 || field.value.slice(end - 2, end) !== '67' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Move the visible sections separately so fixed navigation stays pinned.
  const sections = event.currentTarget.querySelectorAll<HTMLElement>(
    ':scope > .mast > :is(.site-avatar, nav, .utilities), :scope > footer, .finder, .design-index, .reference > .desk-left > *',
  );
  for (const section of sections) {
    const previous = section.getAnimations().find(animation => animation.id === 'six-seven');
    const start = previous ? getComputedStyle(section).translate : '0px';
    previous?.cancel();
    section.animate(
      [start, '-9px', '8px', '-5px', '3px', '0px'].map(translate => ({ translate, easing: 'ease-in-out' })),
      { id: 'six-seven', duration: 280 },
    );
  }
}

export function LayoutClient({ children, footerContent, season }: {
  children: React.ReactNode;
  footerContent: React.ReactNode;
  season: string;
}) {
  const path = usePathname() || '/';
  const currentSeason = useSeason(season);
  useEffect(() => recordVisit(window.location.pathname + window.location.search), [path]);
  const wall = path === '/works';
  const index = path === '/';
  // The shell lives across client navigations. Only a document that opens
  // on Home gets the greeting, including when its posts stream in later.
  const [greeting, setGreeting] = useState(index);
  useEffect(() => {
    if (!index) setGreeting(false);
  }, [index]);
  const footer = !index && !['works', 'designs', 'music', 'about', 'search'].includes(path.split('/')[1]);
  return (
    <div className="studio" onInput={sixSeven} data-greeting={greeting && index ? '' : undefined} data-page={path.split('/')[1] || 'index'}>
      <RouteMotion path={path} />
      {!path.startsWith('/music') && seasons.get(currentSeason)}
      {!wall && <Masthead />}
      <main className={wall ? 'wall-page' : 'folio'}>{children}</main>
      {footer && footerContent}
      {(index || wall) && <PageSwitch wall={wall} />}
    </div>
  );
}
