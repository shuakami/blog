import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { collection } from '@/components/pocket/Collection';
export function generateStaticParams() {
  return collection.map(([slug]) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const row = collection.find((c) => c[0] === slug);
  const description = slug === 'bridge'
    ? 'Bridge brings cloud and local AI agents into one conversation to share files, review work, and collaborate.'
    : row?.[2];
  return { title: row?.[1], description };
}
export default function Project(props: Props) {
  return <Suspense fallback={null}><ValidateProject {...props} /></Suspense>;
}

async function ValidateProject({ params }: Props) {
  const { slug } = await params;
  const index = collection.findIndex((c) => c[0] === slug);
  if (index < 0) notFound();
  return null;
}
