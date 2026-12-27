import type { Metadata } from 'next';
import { Letter } from '@/components/summer/Letter';

export const metadata: Metadata = { title: 'Friends', description: 'The good company Shuakami keeps.' };

export default function FriendsPage() {
  return <Letter />;
}
