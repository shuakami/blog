import { getBlogPosts } from '@/utils/posts';
import { still } from '../games/stills';
import { games } from '../games/games';
import SearchNotes from './SearchNotes';
export const revalidate = 60;
export default async function SearchPage() {
  const { posts } = await getBlogPosts(1);
  return (
    <SearchNotes
      recent={posts.slice(0, 5).map(({ slug, title, date }) => ({ slug, title, date }))}
      games={games.map(({ id, title }, i) => ({ id, title, photo: still(i, 0) }))}
    />
  );
}
