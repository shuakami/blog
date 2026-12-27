'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { useRouteNavigation } from './RouteMotion';

export default function PageLink(props: ComponentProps<typeof Link>) {
  const navigate = useRouteNavigation();
  const { href, onNavigate, replace, scroll } = props;
  const internal = typeof href === 'string' && /^\/(?!\/)/.test(href);
  const transition = internal && !replace && scroll !== false ? navigate(href) : undefined;
  // Warm the main routes in view, and defer the full fetch for individual
  // articles and projects until hover or touch intent.
  const primary = internal && ['/', '/about', '/archive', '/works'].includes(href);
  return (
    <Link
      unstable_dynamicOnHover={internal}
      {...props}
      prefetch={props.prefetch ?? (primary ? 'navigation' : 'auto')}
      onNavigate={onNavigate ?? transition}
    />
  );
}
