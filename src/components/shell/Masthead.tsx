'use client';

import Link from '@/components/shell/PageLink';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Ellipsis, Search } from '@/components/KubaiCore';
import { GlassSwitch } from './GlassSwitch';
import { ThemeToggle } from './ThemeToggle';
import { ListeningCat } from './ListeningCat';
import { warmMusicCovers } from '@/hooks/use-music-player';
import { ENABLED_NAV_ITEMS } from '@/lib/navigation';

const warm = { onPointerEnter: warmMusicCovers, onFocus: warmMusicCovers, onTouchStart: warmMusicCovers };

// Desktop already shows every link. Only fetch the dropdown when it can
// actually be opened, retaining any first tap while its chunk is in flight.
function CompactMenu() {
  const [Menu, setMenu] = useState<typeof import('./MobileMenu').default | null>(null);
  const [requested, request] = useState(false);
  useEffect(() => {
    if (Menu) return;
    let active = true;
    const compact = matchMedia('(max-width: 960px)');
    const load = () => {
      if (compact.matches || requested) {
        void import('./MobileMenu').then(module => {
          if (active) setMenu(() => module.default);
        }).catch(() => { if (active) request(false); });
      }
    };
    load();
    compact.addEventListener('change', load);
    return () => {
      active = false;
      compact.removeEventListener('change', load);
    };
  }, [Menu, requested]);
  if (Menu) return <Menu defaultOpen={requested} />;
  return (
    <button className="menu-button" aria-label="More" aria-haspopup="menu" onClick={() => request(true)}>
      <Ellipsis size={19} />
    </button>
  );
}

export function Masthead() {
  const path = usePathname();
  const article = path.startsWith('/post/');
  return (
    <header className={article ? 'mast in-post' : 'mast'}>
      <Link href="/" aria-label="Shuakami" className="site-avatar">
        <Image src="/friends/assets/avatars/shuakami.jpg" alt="Shuakami" width={32} height={32} preload />
      </Link>
      <nav aria-label="Site">
        {ENABLED_NAV_ITEMS.filter((i) => i.href !== '/').map((i) => (
          <Link
            key={i.href}
            className={['/archive', '/about', '/works'].includes(i.href) ? 'primary-link' : 'secondary-link'}
            aria-current={
              path === i.href || path.startsWith(i.href + '/') || (article && i.href === '/archive')
                ? 'page'
                : undefined
            }
            href={i.href as never}
            {...(i.href === '/music' ? warm : {})}
          >
            {i.label}
          </Link>
        ))}
        <CompactMenu />
      </nav>
      {(path === '/' || article) && <ListeningCat />}
      <div className="utilities">
        <Link href="/search" aria-label="Search">
          <Search size={18} strokeWidth={1.8} />
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}

export function PageSwitch({ wall }: { wall: boolean }) {
  return (
    <GlassSwitch
      label="Page switcher"
      active={wall ? 1 : 0}
      items={[
        { href: '/', title: 'Home' },
        { href: '/works', title: 'Works' },
      ]}
    />
  );
}
