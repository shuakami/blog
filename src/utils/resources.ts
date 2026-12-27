import { cache } from 'react';
import { cacheLife, cacheTag } from 'next/cache';
import { parseFragment, type DefaultTreeAdapterMap } from 'parse5';
import { getPostBySlug, publishedIndex } from './posts';
import type { BlogPost } from '@/types/post';

export interface Resource {
  slug: string;
  title: string;
  description: string;
  type: string;
  format?: string;
  size?: string;
  tags: string[];
  downloadUrl?: string;
  lastUpdated?: string;
  details: Record<string, string>;
  sample?: string;
  usage: string[];
}

// Read the published index once. A detail page must never collect every
// other resource's HTML just to resolve a URL or its metadata.
export const resourceSlugs = cache(async () => {
  const index = await publishedIndex();
  return (index?.posts ?? []).filter(post => post.resource && post.slug).map(post => post.slug);
});

function asResource(post: BlogPost): Resource {
  return {
    slug: post.slug,
    title: post.title,
    description: post.excerpt || post.content?.replace(/<[^>]*>/g, '').substring(0, 150) || '',
    type: post.resourceType || '数据集',
    format: post.format,
    size: post.size,
    tags: post.tags || [],
    downloadUrl: post.downloadUrl,
    lastUpdated: post.date ? new Date(post.date).toLocaleDateString('zh-CN') : undefined,
    details: post.resourceDetails || {},
    sample: post.content,
    usage: post.usage || [],
  };
}

export const getResourceBySlug = cache(async (slug: string): Promise<Resource | null> => {
  const slugs = await resourceSlugs();
  let decoded = slug;
  try { decoded = decodeURIComponent(slug); } catch { /* literal percent in a slug */ }
  const key = slugs.find(item => item === slug || item === decoded);
  if (!key) return null;
  const post = await getPostBySlug<BlogPost>(key);
  return post ? asResource(post) : null;
});

function textOf(node: DefaultTreeAdapterMap['node']): string {
  if ('value' in node) return node.value;
  return 'childNodes' in node ? node.childNodes.map(textOf).join('') : '';
}

// Match the old template.querySelector('pre') || querySelector('code').
// Strip the syntax-highlighting spans once, before serialization to the client.
export function previewCode(html: string) {
  const stack = [...parseFragment(html).childNodes].reverse();
  let inline: string | undefined;
  while (stack.length) {
    const node = stack.pop()!;
    if (!('tagName' in node)) continue;
    if (node.tagName === 'pre') return textOf(node).trim();
    if (node.tagName === 'code') inline ??= textOf(node).trim();
    for (let i = node.childNodes.length - 1; i >= 0; i--) stack.push(node.childNodes[i]);
  }
  return inline ?? '';
}

export type ResourceSummary = Omit<Resource, 'sample'> & { code?: string };

export async function getResources(): Promise<ResourceSummary[]> {
  'use cache';
  cacheLife({ stale: 300, revalidate: 30, expire: 3600 });
  cacheTag('obsidian', 'posts', 'obsidian-index');
  const slugs = await resourceSlugs();
  const posts = await Promise.all(slugs.map(slug => getPostBySlug<BlogPost>(slug)));
  return posts.flatMap(post => {
    if (!post) return [];
    const { sample, ...summary } = asResource(post);
    const showCode = summary.type === 'command' || summary.type === 'design';
    return [{ ...summary, code: showCode && sample ? previewCode(sample) : undefined }];
  });
}
