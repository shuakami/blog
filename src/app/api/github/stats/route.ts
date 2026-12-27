import { NextResponse } from 'next/server';
import { getGitHubStats, type GitHubStats } from '@/lib/github';

let cachedData: (GitHubStats & { updatedAt: string }) | null = null;
let cacheTime = 0;
const CACHE_DURATION = 60 * 60 * 1000;

export async function GET() {
  try {
    const now = Date.now();
    
    // 检查缓存
    if (cachedData && (now - cacheTime) < CACHE_DURATION) {
      return NextResponse.json({
        ...cachedData,
        cached: true,
      });
    }

    // 获取新数据
    const data = await getGitHubStats();
    if (!data) throw new Error('GitHub stats unavailable');
    const stats = { ...data, updatedAt: new Date(now).toISOString() };
    
    // 更新缓存
    cachedData = stats;
    cacheTime = now;

    return NextResponse.json({
      ...stats,
      cached: false,
    });
  } catch (error) {
    console.error('GitHub API error:', error);
    
    // 如果有缓存数据，返回缓存（即使过期）
    if (cachedData) {
      return NextResponse.json({
        ...cachedData,
        cached: true,
        stale: true,
      });
    }

    return NextResponse.json(
      { error: 'Failed to fetch GitHub stats' },
      { status: 500 }
    );
  }
}
