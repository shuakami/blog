import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { ButtonLine } from '@/components/about/ButtonLine';
import { Signature } from '@/components/about/Prints';
import { ChevronRight } from '@/components/Kubai';
import { getGitHubStats } from '@/lib/github';

export const metadata: Metadata = {
  title: '关于我',
  description: '你好，我是 Shuakami。这里放着我的作品、常用工具和联系方式。',
};
export const revalidate = 3600;
type Day = { date: string; count: number };

const tools = [
  ['界面', ['TypeScript', 'React', 'Next.js', 'Tailwind', 'Framer Motion']],
  ['后端', ['Node.js', 'Go', 'Python', 'Redis', 'PostgreSQL']],
  ['自动化', ['LLM', 'MCP', '聊天机器人']],
  ['部署', ['Vercel', 'Docker', 'Linux', 'GitHub Actions']],
] as const;

async function activity(): Promise<Day[]> {
  try {
    const response = await fetch('https://github-contributions-api.jogruber.de/v4/shuakami?y=last', {
      next: { revalidate: 3600 },
    });
    if (!response.ok) return [];
    return (await response.json()).contributions ?? [];
  } catch {
    return [];
  }
}
async function Numbers() {
  const [stats, days] = await Promise.all([getGitHubStats(), activity()]);
  const contributions = days.reduce((sum, day) => sum + day.count, 0) || stats?.contributions;
  const numbers = [
    ['GitHub Stars', stats?.totalStars],
    ['过去一年贡献', contributions],
    ['使用者', '7,000+'],
    ['API 调用', '18.5M+'],
  ] as const;
  return (
    <>
      <dl>
        {numbers.map(([name, value]) =>
          value ? (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value.toLocaleString('en-US')}</dd>
            </div>
          ) : null,
        )}
      </dl>
    </>
  );
}

export default function AboutPage() {
  return (
    <div className="desk about-desk">
      <div className="desk-left">
        <div className="about-copy" lang="zh-CN">
          <header className="about-title">
            <h1>
              嗨，我是 <span>Shuakami</span>
            </h1>
            <p>/ʃwɑːkɑːmiː/</p>
          </header>
          <section className="intro-copy">
            <ButtonLine />
            <p>
              我很喜欢 Vercel 的 Geist。后来，我也做了一套自己的<a href="https://design.sdjz.wiki/">设计系统</a>
              。这个博客是我试验新交互的地方，试试点一下<Link href="/">首页</Link>那只猫。
            </p>
            <p>
              不写代码的时候，我会去《<Link href="/games">赛博朋克 2077</Link>》的夜之城兜风，或是打几局{' '}
              <span style={{ whiteSpace: 'nowrap' }}>THE FINALS</span>。也喜欢《最后生还者》、王者荣耀和 PUBG Mobile。
            </p>
          </section>

          <nav className="elsewhere" aria-label="联系方式">
            <a href="https://github.com/shuakami">GitHub</a>
            <a href="https://x.com/luoxiaohei_2333">Twitter</a>
            <a href="mailto:shuakami@sdjz.wiki">邮箱</a>
            <a href="https://qm.qq.com/q/S3ZfnvvL2K">QQ 群</a>
            <Signature />
          </nav>
          <section className="activity">
            <h2>
              开源与作品
              <Link href="/works">
                全部作品
                <ChevronRight size={15} />
              </Link>
            </h2>
            <Suspense fallback={<div className="stats-space" aria-busy="true" />}>
              <Numbers />
            </Suspense>
            <p>手上的事多时，开源项目更新得会慢一些。大家提的 Issue 我都会看。</p>
          </section>
          <section className="tool-list">
            <h2>常用工具</h2>
            <dl>
              {tools.map(([area, items]) => (
                <div key={area}>
                  <dt>{area}</dt>
                  <dd>
                    {items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <footer>
            <a href="mailto:shuakami@sdjz.wiki">shuakami@sdjz.wiki</a>
            <a href="https://beian.miit.gov.cn/">桂ICP备2023016069号-2</a>
          </footer>
        </div>
      </div>
    </div>
  );
}
