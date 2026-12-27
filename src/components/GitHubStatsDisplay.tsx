'use client';

import { uapi } from '@/lib/project-metrics';
import { useGitHubStats, getRepoStats } from '@/hooks/useGitHubStats';

interface GitHubStatsHeaderProps {
  fallbackStars?: number;
  fallbackUsers?: string;
  fallbackContributions?: number;
}

export function GitHubStatsHeader({ 
  fallbackStars,
  fallbackUsers = uapi.users,
  fallbackContributions = 2132 
}: GitHubStatsHeaderProps) {
  const { stats, isLoading } = useGitHubStats();

  const totalStars = stats?.totalStars ?? fallbackStars ?? '6,900+';
  const contributions = stats?.contributions ?? fallbackContributions;

  return (
    <p className="mt-5 text-[15px] leading-[1.8] text-ink-2" aria-busy={isLoading}>
      GitHub 收到了 {totalStars.toLocaleString('en-US')} 颗星，工具有 {fallbackUsers} 位使用者，过去一年有 {contributions.toLocaleString('en-US')} 次贡献。
    </p>
  );
}

// 用于显示单个仓库的 stars
export function RepoStars({ repoName, fallback = 0 }: { repoName: string; fallback?: number }) {
  const { stats, isLoading } = useGitHubStats();
  const repoStats = getRepoStats(stats, repoName);
  const value = repoStats?.stars ?? fallback;

  return (
    <span className={isLoading ? 'opacity-50' : ''}>
      {value.toLocaleString()}
    </span>
  );
}

// 用于显示单个仓库的 forks
export function RepoForks({ repoName, fallback = 0 }: { repoName: string; fallback?: number }) {
  const { stats, isLoading } = useGitHubStats();
  const repoStats = getRepoStats(stats, repoName);
  const value = repoStats?.forks ?? fallback;

  return (
    <span className={isLoading ? 'opacity-50' : ''}>
      {value.toLocaleString()}
    </span>
  );
}