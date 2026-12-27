import Link from 'next/link';
import type { ReactNode } from 'react';

import { GitBranch as Github, Mail } from '@/components/Kubai';
const ICONS = { github: Github, mail: Mail } as const;

interface InlineLinkProps {
  href: string;
  icon?: keyof typeof ICONS;
  children: ReactNode;
}

export function InlineLink({ href, icon, children }: InlineLinkProps) {
  const Icon = icon ? ICONS[icon] : null;
  const external = /^(https?:|mailto:)/.test(href);
  const className = 'group font-medium text-ink whitespace-nowrap';
  const body = (
    <>
      {Icon && <Icon className="mr-[0.3em] inline-block h-[0.78em] w-[0.78em] align-[-0.06em]" />}
      <span className="ink-link whitespace-normal">{children}</span>
    </>
  );

  if (external) {
    return (
      <a href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" className={className}>
        {body}
      </a>
    );
  }
  return (
    <Link href={href as never} className={className}>
      {body}
    </Link>
  );
}
