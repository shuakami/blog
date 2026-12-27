// src/utils/posts.ts - Obsidian/Redis 数据源
import { cache } from 'react';
import type { BlogPost, ArchivePost } from '@/types/post';
import { getObsidianIndex, getObsidianPost } from '@/lib/redis';
import { slugify } from './slug';
import { cacheLife, cacheTag } from 'next/cache';

// Only cache reads for the published site. Webhook writers still read Redis directly.
export async function publishedIndex() {
  'use cache';
  cacheLife({ stale: 300, revalidate: 30, expire: 3600 });
  cacheTag('obsidian', 'obsidian-index', 'posts', 'posts-index');
  return getObsidianIndex();
}

async function publishedPost(slug: string) {
  'use cache';
  cacheLife({ stale: 30, revalidate: 30, expire: 3600 });
  cacheTag('obsidian', 'posts');
  if (slug.length <= 251) cacheTag(`post-${slug}`);
  return getObsidianPost(slug);
}

const PER_PAGE = 10 as const; // 每页文章数

// Sort once per published index, even when the archive spans many pages.
export async function getAllBlogPosts(): Promise<BlogPost[]> {
  'use cache';
  cacheLife({ stale: 300, revalidate: 30, expire: 3600 });
  cacheTag('obsidian', 'posts', 'obsidian-index', 'posts-index');
  const index = await publishedIndex();
  return (index?.posts ?? [])
    .filter(p => !p.resource && typeof p.slug === 'string' && p.slug.trim())
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .map(p => ({
      slug: p.slug,
      title: p.title ?? 'Untitled',
      date: new Date(p.date).toISOString(),
      excerpt: p.excerpt ?? '',
      tags: [...(p.category ? [p.category] : []), ...(p.tags ?? [])],
      category: p.category,
      coverImage: null,
      author: 'Shuakami',
      content: '',
      wordCount: p.wordCount,
      source: 'obsidian' as const,
    }));
}

export const getBlogPosts = cache(async (page = 1) => {
  const posts = await getAllBlogPosts();
  const end = page * PER_PAGE;
  return { posts: posts.slice(end - PER_PAGE, end), total: posts.length, hasMore: end < posts.length };
});

export const getArchivePosts = cache(async (page = 1) => {
  const result = await getBlogPosts(page);
  return { ...result, posts: result.posts.map(post => ({ ...post, wordCount: 0 })) };
});

/**
 * 按 slug 获取单篇文章（从 Redis/Obsidian）
 */
export const getPostBySlug = cache(async <T extends BlogPost | ArchivePost>(
  slug: string,
  _path?: string 
): Promise<T | null> => {
  if (!slug || typeof slug !== 'string') {
    return null;
  }

  // 尝试多种方式查找文章，以处理 URL 编码和特殊字符
  let obsidianPost = await publishedPost(slug);
  if (obsidianPost) {
    return obsidianPost as T;
  }

  // 尝试 URL 解码
  let decodedSlug: string | null = null;
  try {
    decodedSlug = decodeURIComponent(slug);
    if (decodedSlug !== slug) {
      obsidianPost = await publishedPost(decodedSlug);
      if (obsidianPost) {
        return obsidianPost as T;
      }
    }
  } catch (e) {
    // 忽略解码错误
  }

  // 尝试 slugify 规范化（存储时使用了 slugify）
  const normalized = slugify(slug);
  if (normalized && normalized !== slug) {
    obsidianPost = await publishedPost(normalized);
    if (obsidianPost) {
      return obsidianPost as T;
    }
  }

  // 尝试先解码再 slugify
  if (decodedSlug && decodedSlug !== slug) {
    const normalizedDecoded = slugify(decodedSlug);
    if (normalizedDecoded && normalizedDecoded !== normalized && normalizedDecoded !== slug && normalizedDecoded !== decodedSlug) {
      obsidianPost = await publishedPost(normalizedDecoded);
      if (obsidianPost) {
        return obsidianPost as T;
      }
    }
  }

  return null;
});

/**
 * 生成静态路径（用于 SSG）
 */
export async function generateStaticParams() {
  const obsidianIndex = await publishedIndex();
  if (!obsidianIndex || obsidianIndex.posts.length === 0) {
    return [];
  }
  
  return obsidianIndex.posts
    .filter((post) => post.slug && typeof post.slug === 'string')
    .map((post) => ({
      slug: post.slug,
    }));
}


