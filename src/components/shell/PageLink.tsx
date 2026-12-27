'use client';

import Link, { type LinkProps } from 'next/link';
import { useRouteNavigation } from './RouteMotion';

export default function PageLink<T extends string>(props: LinkProps<T>) {
  const navigate = useRouteNavigation();
  const { href, onNavigate, replace, scroll } = props;
  const internal = typeof href === 'string' && /^\/(?!\/)/.test(href);
  const transition = internal && !replace && scroll !== false ? navigate(href) : undefined;
  // Warm the main routes in view, and defer the full fetch for individual
  // articles and projects until hover or touch intent.
  const primary = internal && ['/', '/about', '/archive', '/works', '/search'].includes(href);
  // The typed routes wrapper omits the App Router's intent-prefetch option.
  const intent = { unstable_dynamicOnHover: internal };
  return (
    <Link<T>
      {...intent}
      {...props}
      prefetch={props.prefetch ?? (primary ? 'navigation' : 'auto')}
      onNavigate={onNavigate ?? transition}
    />
  );
}
