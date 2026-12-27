import { getBlogPosts } from '@/utils/posts';
import { Desk } from '@/components/pocket/Desk';

export default async function Page() {
  const { posts } = await getBlogPosts(1);
  return (
    <>
      <link rel="preload" href="/type/front.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <Desk posts={posts.slice(0, 5).map(({ slug, title, date }) => ({ slug, title, date }))} />
    </>
  );
}
