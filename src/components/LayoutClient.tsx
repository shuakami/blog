'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Masthead, PageSwitch } from '@/components/shell/Masthead';
import { RouteMotion } from './shell/RouteMotion';
import { recordVisit } from '@/lib/nav-trail';

export function LayoutClient({ children, footerContent }: { children: React.ReactNode; footerContent: React.ReactNode }) {
  const path = usePathname() || '/';
  useEffect(() => recordVisit(window.location.pathname + window.location.search), [path]);
  const wall = path === '/works';
  const index = path === '/';
  const footer = !index && !['works', 'designs', 'music', 'about', 'search'].includes(path.split('/')[1]);
  return (
    <div className="studio" data-page={path.split('/')[1] || 'index'}>
      <RouteMotion path={path} />
      {!wall && <Masthead />}
      <main className={wall ? 'wall-page' : 'folio'}>{children}</main>
      {footer && footerContent}
      {(index || wall) && <PageSwitch wall={wall} />}
    </div>
  );
}
