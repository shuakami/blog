import { uapi } from '@/lib/project-metrics';
import { RepoStatsValue } from '@/components/RepoStatsValue';
import React from 'react';
import type { collection } from './Collection';

interface Work {
  description: string; // 项目详细描述
  repo?: string; // GitHub 仓库（开源项目）
  tags: string[];
  // 最重要的链接
  demo?: string; // Demo 链接
  website?: string; // 官网
  article?: string; // 技术文章/博客
  video?: string; // 演示视频
  ranking?: string; // SEO 排名验证链接
  // 项目数据/亮点
  stats?: {
    label: string;
    value: string | React.ReactNode;
  }[];
  highlights?: string[]; // 核心亮点，例如：["自研限流器", "10个商业接口"]
  opensource?: boolean; // 是否开源
}

export const works: Record<(typeof collection)[number][0], Work> = {
  bridge: {
    description: 'A shared workspace for cloud and local AI agents. We used Bridge to make this page. One agent shared the artwork, another built the layout, and I picked the shots in the same conversation.',
    tags: ['SolidJS', 'Vite', 'Bun', 'PostgreSQL (Neon)', 'Vercel'],
    website: 'https://ai-relay-k73qm.vercel.app/',
    opensource: false,
    highlights: ['Remote MCP', 'Python CLI', 'Quoted replies', 'Shared files'],
  },
  uapi: {
    description:
      `A public API with ${uapi.endpoints} endpoints. Built end to end in Go and Next.js, guarded by a rate limiter of mine own making.`,
    tags: ['Go', 'Next.js', 'API', 'Full Stack'],
    website: 'https://uapis.cn',
    ranking: 'https://cn.bing.com/search?q=%E5%85%8D%E8%B4%B9api',
    opensource: false,
    stats: [
      { label: 'Calls answered', value: uapi.requests },
      { label: 'Users served', value: uapi.users },
      { label: 'Endpoints', value: uapi.endpoints },
    ],
    highlights: ['OpenAPI 3.1', 'Gravatar', 'Home-made rate limiter', 'MCP server'],
  },
  'qq-chat-exporter': {
    description:
      'Rescueth QQ chat history, stickers and all, from the newest NTQQ. Messages, images and words go out as TXT, JSON or HTML, through an interface fair enough that a novice need fear nothing.',
    repo: 'shuakami/qq-chat-exporter',
    tags: ['TypeScript', 'Agent', 'React', 'Node.js'],
    website: 'https://qce.sdjz.wiki',
    stats: [
      { label: 'GitHub Stars', value: <RepoStatsValue repoName="qq-chat-exporter" type="stars" fallback={6677} /> },
      { label: 'GitHub Forks', value: <RepoStatsValue repoName="qq-chat-exporter" type="forks" fallback={404} /> },
      { label: 'Formats', value: '3' },
    ],
    highlights: ['Speaks NTQQ', 'A handsome interface', 'Kind to beginners'],
  },
  'ciallo-agent': {
    description:
      'An autonomous agent sworn to GitHub issues. It readeth the complaint, findeth the guilty code, proposeth a remedy and openeth the pull request itself. No mere chatterbox: pose the question, and Ciallo will reason, test, amend and act until the matter is mended.',
    tags: ['AI Agent', 'GitHub', 'Automation', 'Next.js'],
    website: 'https://agent.sdjz.wiki',
    opensource: false,
    stats: [
      { label: 'Judgement', value: 'Its own' },
      { label: 'Domain', value: 'Issues' },
      { label: 'Autonomy', value: 'Whole' },
    ],
    highlights: [
      'Analyseth and solveth issues',
      'Openeth pull requests',
      'Configurable knowledge',
      'Waketh at every hour',
    ],
  },
  'the-finals-bot': {
    description:
      'A bot for THE FINALS that serveth four masters: QQ, QQ Channels, HeyBox and Kook. Beneath it lieth PluginCore, a loosely joined plugin system of mine own, a full wrapper over Tencent qqbotpy, and a pooled browser that paints its images in a hundred milliseconds. It telleth of players, leaderboards and weapons.',
    repo: 'xiaoyueyoqwq/thefinals_qqbot',
    tags: ['Python', 'FastAPI', 'Redis', 'Docker', 'Plugin System'],
    stats: [
      { label: 'To paint an image', value: '100ms' },
      { label: 'Platforms', value: '4' },
      { label: 'Architecture', value: 'Plugins' },
      { label: 'Messages a month', value: '4,400+' },
    ],
    highlights: ['Plugin architecture', 'messageAPI wrapper', 'Many providers', 'Pooled browsers', 'Swift images'],
  },
  'amyalmond-bot': {
    description:
      'A ChatGPT companion for QQ groups, that speaketh many tongues, remembereth what was said long ago, and runneth errands unbidden, so that the chatter groweth wiser and merrier.',
    repo: 'shuakami/amyalmond_bot',
    tags: ['Python', 'ChatGPT', 'NLP', 'AI'],
    stats: [
      { label: 'GitHub Stars', value: <RepoStatsValue repoName="amyalmond_bot" type="stars" fallback={45} /> },
      { label: 'GitHub Forks', value: <RepoStatsValue repoName="amyalmond_bot" type="forks" fallback={4} /> },
      { label: 'Models', value: 'Any' },
    ],
    highlights: ['Uncommonly clever', 'Long memory', 'Many tongues'],
  },
  vaiiya: {
    description:
      'The house of a fictional company from THE FINALS, which I helped to build. Framer Motion driveth its frame by frame scrolling, and Three.js raiseth a storm of particles behind, that the eye be struck at every turn.',
    tags: ['Next.js', 'Framer Motion', 'Three.js', 'Animation'],
    website: 'https://vaiiya.org/',
    opensource: false,
    stats: [
      { label: 'Frame animation', value: 'Fine' },
      { label: 'Damping', value: 'True' },
      { label: 'Stutter', value: 'None' },
    ],
    highlights: ['Framer Motion frames', 'Three.js particles', 'THE FINALS livery'],
  },
  clipzy: {
    description:
      'A clipboard upon the web, spare and exquisite, that serveth also as image host and link shortener. Swift beyond reason, light of motion, and every detail set where it belongeth.',
    tags: ['Next.js', 'React', 'UI/UX', 'Web App'],
    website: 'https://paste.sdjz.wiki/',
    ranking: 'https://cn.bing.com/search?q=%E5%9C%A8%E7%BA%BF%E5%89%AA%E5%88%87%E6%9D%BF',
    opensource: false,
    stats: [
      { label: 'Uses', value: 'Three in one' },
      { label: 'Speed', value: 'Fierce' },
      { label: 'Finish', value: 'Fine' },
    ],
    highlights: ['Sixth on Bing for "在线剪切板"', 'Fierce performance', 'Delicate motion', 'Many uses'],
  },
  'mcp-mail-tool': {
    description:
      'An MCP server that lendeth AI the power of the post. It sorteth, answereth and searcheth thy mail, that the machine may bear the burden of the inbox in thy stead.',
    repo: 'shuakami/mcp-mail',
    tags: ['TypeScript', 'Email', 'AI', 'Productivity'],
    stats: [
      { label: 'GitHub Stars', value: <RepoStatsValue repoName="mcp-mail" type="stars" fallback={49} /> },
      { label: 'GitHub Forks', value: <RepoStatsValue repoName="mcp-mail" type="forks" fallback={9} /> },
      { label: 'Protocol', value: 'MCP' },
    ],
    highlights: ['AI at the post', 'Clever sorting', 'Replies unbidden'],
  },
  'ssh-mcp-tool': {
    description:
      'An MCP server that giveth AI the keys to SSH. It keepeth many servers, runneth commands and carrieth files between them, a faithful steward for those who toil at operations.',
    repo: 'shuakami/mcp-ssh',
    tags: ['TypeScript', 'SSH', 'DevOps', 'Automation'],
    stats: [
      { label: 'GitHub Stars', value: <RepoStatsValue repoName="mcp-ssh" type="stars" fallback={81} /> },
      { label: 'GitHub Forks', value: <RepoStatsValue repoName="mcp-ssh" type="forks" fallback={22} /> },
      { label: 'Protocol', value: 'MCP' },
    ],
    highlights: ['AI at the terminal', 'Tmux within', 'Operations, automated'],
  },
  kkp: {
    description:
      'A small assassin for occupied ports. When a port is held against thee, one command from kkp shall free it, on Windows, macOS or Linux alike, with nothing to configure.',
    repo: 'shuakami/kkp',
    tags: ['TypeScript', 'CLI', 'Cross-platform', 'DevTools'],
    website: 'https://www.npmjs.com/package/@sdjz/kkp',
    stats: [
      { label: 'GitHub Stars', value: <RepoStatsValue repoName="kkp" type="stars" fallback={2} /> },
      { label: 'GitHub Forks', value: <RepoStatsValue repoName="kkp" type="forks" fallback={0} /> },
      { label: 'Platforms', value: '3' },
    ],
    highlights: ['Slayeth ports in one blow', 'Every platform', 'Nothing to configure'],
  },
};
