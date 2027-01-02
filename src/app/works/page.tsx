import type { Metadata } from 'next';
import { Shelf } from '@/components/pocket/Shelf';

export const metadata: Metadata = {
  title: 'Works',
  description: 'Things made by Shuakami, including Bridge, Uapi, QQ Chat Exporter and Ciallo Agent.',
  openGraph: {
    title: 'Works',
    description: 'Things made by Shuakami, including Bridge, Uapi, QQ Chat Exporter and Ciallo Agent.',
  },
};

export default function WorksPage() {
  return <Shelf />;
}
