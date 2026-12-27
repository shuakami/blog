'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { useRouteNavigation } from './RouteMotion';

export default function PageLink(props: ComponentProps<typeof Link>) {
  const navigate = useRouteNavigation();
  const { href, onNavigate, replace, scroll } = props;
  const internal = typeof href === 'string' && /^\/(?!\/)/.test(href);
  const transition = internal && !replace && scroll !== false ? navigate(href) : undefined;
  return <Link {...props} onNavigate={onNavigate ?? transition} />;
}
