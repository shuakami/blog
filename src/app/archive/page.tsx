import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getAllBlogPosts } from '@/utils/posts';
import ArchiveClientPage from '@/components/ArchiveClientPage';

export const metadata: Metadata = {
  title: 'Archive',
  description: 'Every note, filed by year.',
};

export default async function ArchivePage() {
  const posts = (await getAllBlogPosts()).map(({ slug, title, date, wordCount, category, tags }) => ({
    slug, title, date, wordCount, category: category || tags?.[0],
  }));

  return (
    <Suspense fallback={null}>
      <ArchiveClientPage posts={posts} />
    </Suspense>
  );
}
