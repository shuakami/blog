import { getBlogPosts } from '@/utils/posts';
import { Desk } from '@/components/pocket/Desk';

export const revalidate = 30;

export default async function Page() {
  const { posts } = await getBlogPosts(1);
  return <Desk posts={posts.slice(0, 5).map(({ slug, title, date }) => ({ slug, title, date }))} />;
}
