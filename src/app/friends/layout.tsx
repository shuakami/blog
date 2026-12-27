import type { ReactNode } from 'react';
import { Portraits } from '@/components/summer/Letter';
import '../style/friends.css';

export default function FriendsLayout({ children }: { children: ReactNode }) {
  return <Portraits>{children}</Portraits>;
}
