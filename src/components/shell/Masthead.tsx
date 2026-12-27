'use client';

import { useRouteNavigation } from '@/components/shell/RouteMotion';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import * as Menu from '@radix-ui/react-dropdown-menu';
import { Ellipsis, Search, Images, Gamepad2, Files, Music, MessageCircle } from '@/components/Kubai';
import { GlassSwitch } from './GlassSwitch';
import { ThemeToggle } from './ThemeToggle';
import { ListeningCat } from './ListeningCat';
import { NowPlayingRow } from './NowPlayingRow';
import { warmMusicCovers } from '@/hooks/use-music-player';
import { ENABLED_NAV_ITEMS } from '@/lib/navigation';

const warm = { onPointerEnter: warmMusicCovers, onFocus: warmMusicCovers, onTouchStart: warmMusicCovers };
const menuIcons: Partial<Record<string, typeof Images>> = {
  Designs: Images,
  Games: Gamepad2,
  Resources: Files,
  Music,
  Friends: MessageCircle,
};

export function Masthead() {
  const transition = useRouteNavigation();
  const path = usePathname();
  const article = path.startsWith('/post/');
  return (
    <header className={article ? 'mast in-post' : 'mast'}>
      <Link href="/" aria-label="Shuakami" className="site-avatar">
        <Image src="/friends/assets/avatars/shuakami.jpg" alt="Shuakami" width={80} height={80} priority />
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
            onNavigate={transition(i.href)}
            {...(i.href === '/music' ? warm : {})}
          >
            {i.label}
          </Link>
        ))}
        <Menu.Root modal={false}>
          <Menu.Trigger className="menu-button" aria-label="More">
            <Ellipsis size={19} />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Content align="end" sideOffset={6} className="more-menu">
              {ENABLED_NAV_ITEMS.filter((item) => !['/', '/archive', '/works', '/about'].includes(item.href)).map(
                (item) => {
                  const Icon = menuIcons[item.label];
                  return (
                    <Menu.Item key={item.href} asChild>
                      <Link
                        href={item.href as never}
                        onNavigate={transition(item.href)}
                        {...(item.href === '/music' ? warm : {})}
                      >
                        {Icon && <Icon size={17} />}
                        {item.label}
                      </Link>
                    </Menu.Item>
                  );
                },
              )}
              <NowPlayingRow />
            </Menu.Content>
          </Menu.Portal>
        </Menu.Root>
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
