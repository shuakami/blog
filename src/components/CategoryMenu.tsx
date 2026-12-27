'use client';

import * as Menu from '@radix-ui/react-dropdown-menu';
import { Check, ChevronDown } from './Kubai';

type CategoryMenuProps = {
  label: string;
  value: string;
  total: number;
  options: readonly (readonly [string, number])[];
  onChange: (value: string) => void;
};

function revealSelection(menu: HTMLDivElement | null) {
  if (!menu) return;
  requestAnimationFrame(() => {
    const selected = menu.querySelector<HTMLElement>('[aria-checked="true"]');
    if (selected) menu.scrollTop = selected.offsetTop - (menu.clientHeight - selected.offsetHeight) / 2;
  });
}

export function CategoryMenu({ label, value, total, options, onChange }: CategoryMenuProps) {
  const items = [['', total] as const, ...options];
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="category-filter" aria-label={label + ', ' + (value || 'All')}>
        <span>{value || 'All'}</span>
        <ChevronDown size={15} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          className="category-menu"
          align="end"
          sideOffset={7}
          collisionPadding={14}
          aria-label={label}
          ref={revealSelection}
        >
          <Menu.RadioGroup value={value} onValueChange={onChange}>
            {items.map(([name, count]) => (
              <Menu.RadioItem key={name} value={name} textValue={name || 'All'}>
                <span>{name || 'All'}</span>
                <small>{count}</small>
                <Menu.ItemIndicator>
                  <Check size={16} />
                </Menu.ItemIndicator>
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
