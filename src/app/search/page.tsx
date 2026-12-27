import { getAllBlogPosts } from '@/utils/posts';
import { still } from '../games/stills';
import { games } from '../games/games';
import SearchNotes from './SearchNotes';
export default async function SearchPage() {
  const posts = await getAllBlogPosts();
  return (
    <SearchNotes
      notes={posts.map(({ slug, title, date, category, excerpt }) => ({ slug, title, date, category, excerpt }))}
      games={games.map(({ id, title }, i) => ({ id, title, photo: still(i, 0) }))}
    />
  );
}
