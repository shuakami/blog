import type { Metadata } from 'next';
import { Shelf } from '@/components/pocket/Shelf';

export const metadata: Metadata = {
  title: 'Works',
  description: 'Things made by Shuakami, starred four hundred times and used by seven thousand souls.',
  openGraph: {
    title: 'Works',
    description: 'Things made by Shuakami, starred four hundred times and used by seven thousand souls.',
  },
};

export default function WorksPage() {
  return <Shelf />;
}
