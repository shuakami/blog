'use client';

import { useSelectedLayoutSegment } from 'next/navigation';
import { Casebook } from '@/components/pocket/Casebook';
import { collection } from '@/components/pocket/Collection';

// Keep the controls and artwork stage mounted across sibling projects.
// The leaf page still owns validation, static paths and per-project metadata.
export default function WorksLayout({ children }: { children: React.ReactNode }) {
  const slug = useSelectedLayoutSegment();
  const index = collection.findIndex(([id]) => id === slug);
  return (
    <>
      {index >= 0 && <Casebook index={index} />}
      {children}
    </>
  );
}
