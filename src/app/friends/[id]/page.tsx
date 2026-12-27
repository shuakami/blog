import type { Metadata } from 'next';
import { Profile } from '@/components/summer/Letter';
import { notFound } from 'next/navigation';

import { FRIENDS } from '../data';

type Params = { params: Promise<{ id: string }> };

const find = (id: string) => FRIENDS.find((f) => f.id === id.toLowerCase());

export function generateStaticParams() {
  return FRIENDS.map((f) => ({ id: f.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const friend = find((await params).id);
  if (!friend) return { title: 'Not found' };
  return { title: friend.name, openGraph: { title: friend.name } };
}

export default async function FriendPage({ params }: Params) {
  const friend = find((await params).id);
  if (!friend) notFound();

  return <Profile friend={friend} />;
}
