'use client';

import * as Menu from '@radix-ui/react-dropdown-menu';
import Link from './PageLink';
import { Ellipsis, Images, Gamepad2, Files, Music, MessageCircle } from '@/components/Kubai';
import { ENABLED_NAV_ITEMS } from '@/lib/navigation';
import { warmMusicCovers } from '@/hooks/use-music-player';

const warm = { onPointerEnter: warmMusicCovers, onFocus: warmMusicCovers, onTouchStart: warmMusicCovers };
const menuIcons: Partial<Record<string, typeof Images>> = {
  Designs: Images,
  Games: Gamepad2,
  Resources: Files,
  Music,
  Friends: MessageCircle,
};

export default function MobileMenu({ defaultOpen }: { defaultOpen: boolean }) {
  return (
    <Menu.Root modal={false} defaultOpen={defaultOpen}>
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
                    {...(item.href === '/music' ? warm : {})}
                  >
                    {Icon && <Icon size={17} />}
                    {item.label}
                  </Link>
                </Menu.Item>
              );
            },
          )}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
