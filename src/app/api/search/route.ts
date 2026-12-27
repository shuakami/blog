import { NextResponse } from 'next/server';
import { getAllBlogPosts } from '@/utils/posts';
import { cacheLife, cacheTag } from 'next/cache';
import { buildSearchIndex, searchPosts } from '@/lib/search';

async function publishedSearchIndex() {
  'use cache';
  cacheLife({ stale: 300, revalidate: 30, expire: 3600 });
  cacheTag('obsidian', 'posts', 'obsidian-index', 'posts-index');
  return buildSearchIndex(await getAllBlogPosts());
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  try {
    const query = searchParams.get('q') || '';
    
    // 降低最小长度限制，支持单字符搜索
    if (!query || query.length < 1) {
      return NextResponse.json({ results: [] });
    }

    // 构建/获取搜索索引
    const searchIndex = await publishedSearchIndex();
    
    // 执行智能搜索
    const results = searchPosts(searchIndex, query);
    
    return NextResponse.json({ 
      results,
      count: results.length,
      cached: searchIndex.length > 0
    });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json({ 
      error: 'Search failed', 
      message: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

