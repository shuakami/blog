const GITHUB_USERNAME = 'shuakami';

interface RepoStats {
  name: string;
  stars: number;
  forks: number;
}

export interface GitHubStats {
  totalStars: number;
  totalForks: number;
  contributions: number;
  repos: RepoStats[];
}

const hour = { revalidate: 3600 };

async function publicRepos() {
  // The REST endpoint doesn't support sorting by stars. A single page can miss
  // even the most popular project, so follow pagination and count each id once.
  const repos = new Map<number, RepoStats>();
  for (let page = 1; ; page++) {
    const url = `https://api.github.com/users/${GITHUB_USERNAME}/repos?type=owner&per_page=100&page=${page}`;
    const options = { next: hour, signal: AbortSignal.timeout(7000) };
    const token = process.env.GITHUB_TOKEN;
    let res = await fetch(url, {
      ...options,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (token && res.status === 401) res = await fetch(url, options);
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const batch = await res.json();
    for (const repo of batch) {
      if (!repo.private) {
        repos.set(repo.id, { name: repo.name, stars: repo.stargazers_count, forks: repo.forks_count });
      }
    }
    if (!res.headers.get('link')?.includes('rel="next"')) break;
  }
  return Array.from(repos.values());
}

async function activity() {
  const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`, {
    next: hour,
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) return 0;
  const data = await res.json();
  return data.total?.last ?? data.contributions?.reduce((sum: number, day: { count: number }) => sum + day.count, 0) ?? 0;
}

export async function getGitHubStats(): Promise<GitHubStats | null> {
  const [repos, contributions] = await Promise.all([publicRepos().catch(() => null), activity().catch(() => 0)]);
  if (!repos) return null;
  return {
    repos,
    totalStars: repos.reduce((sum, repo) => sum + repo.stars, 0),
    totalForks: repos.reduce((sum, repo) => sum + repo.forks, 0),
    contributions,
  };
}
