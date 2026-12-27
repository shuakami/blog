// src/app/post/[slug]/page.tsx
import { wrapReadingTables } from '@/utils/reading-tables';
import { getBlogPosts, getPostBySlug } from '@/utils/posts';
import { calculateReadingTime } from '@/utils/readingTime';
import { extractHeadings, uniqueHeadingIds } from '@/utils/markdown';
import { verifyPostPassword } from '@/utils/post-encryption';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { formatFolioDate, toOldWords } from '@/lib/format';
import { Clock3, ChevronLeft, ChevronDown } from '@/components/Kubai';
import { CodeCopyButton } from '@/components/CodeCopyButton';
import { CopyUrlButton } from '@/components/CopyUrlButton';
import { LinkPreviewProvider } from '@/components/LinkPreviewProvider';
import PostNavigator from '@/components/PostNavigator';
import { PostBackLink } from '@/components/PostBackLink';
import { ImagePreview } from '@/components/ImagePreview';
import { resolveAuthorProfile } from '@/utils/author-profile';
import type { Metadata } from 'next';
import type { Viewport } from 'next';

export const revalidate = 30;

interface PageProps {
  params:
    | Promise<{
        slug: string;
      }>
    | {
        slug: string;
      };
  searchParams?:
    Promise<Record<string, string | string[] | undefined>> | Record<string, string | string[] | undefined>;
}

function extractEncryptParam(value?: string | string[]): string {
  if (!value) return '';
  if (Array.isArray(value)) {
    return value[0] || '';
  }
  return value;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await Promise.resolve(params);
  const post = await getPostBySlug(resolvedParams.slug, 'content');
  if (!post) {
    return {
      title: 'Not found',
      description: 'The page you were looking for is not here.',
    };
  }

  const description = post.excerpt || 'A note from Shuakami.';
  const authorProfile = resolveAuthorProfile(post.author, post.authorAvatar);

  return {
    title: post.title,
    description,
    openGraph: {
      title: post.title,
      description,
      type: 'article',
      publishedTime: post.date,
      authors: [authorProfile.name],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fcfcfc' },
    { media: '(prefers-color-scheme: dark)', color: '#161619' },
  ],
};

export default async function PostPage({ params, searchParams }: PageProps) {
  const resolvedParams = await Promise.resolve(params);
  const resolvedSearchParams = searchParams ? await Promise.resolve(searchParams) : undefined;
  const post = await getPostBySlug(resolvedParams.slug, 'content');

  if (!post) {
    notFound();
  }

  const encryptParam = extractEncryptParam(resolvedSearchParams?.encrypt);
  const isEncrypted = Boolean(post.encrypted && post.encryption?.hash);
  let authorized = true;

  if (isEncrypted) {
    if (!encryptParam) {
      authorized = false;
    } else if (!verifyPostPassword(post.slug, encryptParam, post.encryption!.hash)) {
      authorized = false;
    }
  }

  if (isEncrypted && !authorized) {
    notFound();
  }

  const readingTime = calculateReadingTime(post.content);
  const content = uniqueHeadingIds(post.content);
  const headings = extractHeadings(content);
  const authorProfile = resolveAuthorProfile(post.author, post.authorAvatar);

  return (
    <article className="reader" lang="zh-CN">
      <div className="reader-copy">
        <div className="reader-tools">
          <PostBackLink />
          <CopyUrlButton label="Copy link" />
        </div>
        <header className="reader-heading">
          <h1>{post.title}</h1>
          <div className="byline">
            <span className="signature-line">
              <span>Writ by</span>
              <Image
                src={
                  authorProfile.name.toLowerCase() === 'shuakami'
                    ? '/friends/assets/avatars/shuakami.jpg'
                    : authorProfile.avatar
                }
                alt={authorProfile.name}
                width={22}
                height={22}
                className="rounded-full"
              />
              <span>{authorProfile.name}</span>
            </span>

            <time dateTime={post.date}>{formatFolioDate(post.date)}</time>

            <span className="read-duration">
              <Clock3 size={14} />
              {toOldWords(readingTime)} {readingTime === 1 ? 'minute' : 'minutes'} of reading
            </span>
            {post.category && (
              <Link href={`/archive?category=${encodeURIComponent(post.category)}` as never}>{post.category}</Link>
            )}
          </div>
        </header>

        {headings.length > 1 && (
          <details className="chapter-list">
            <summary>
              Contents
              <ChevronDown size={14} />
            </summary>
            <nav aria-label="Contents">
              {headings.map((h) => (
                <a href={'#' + h.id} key={h.id} style={{ paddingLeft: h.level > 2 ? 14 : 0 }}>
                  {h.text}
                </a>
              ))}
            </nav>
          </details>
        )}
        <LinkPreviewProvider>
          <div className="markdown-body plain" dangerouslySetInnerHTML={{ __html: wrapReadingTables(content) }} />
        </LinkPreviewProvider>
        <CodeCopyButton />
        <p className="finis">Finis.</p>
        <footer className="reader-end">
          <Link href="/archive">
            <ChevronLeft size={15} />
            Archive
          </Link>
          <CopyUrlButton label="Share" />
        </footer>
      </div>
      <PostNavigator headings={headings} />
      <ImagePreview />
    </article>
  );
}

export async function generateStaticParams() {
  try {
    const { posts } = await getBlogPosts(1);
    return posts
      .filter((post) => post?.slug && typeof post.slug === 'string' && post.slug.trim().length > 0)
      .map((post) => ({
        slug: post.slug!,
      }));
  } catch (error) {
    console.error('[generateStaticParams] Error:', error);
    return [];
  }
}
