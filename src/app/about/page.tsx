import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { ButtonLine } from '@/components/about/ButtonLine';
import { Signature } from '@/components/about/Prints';
import { FRIENDS } from '@/app/friends/data';
import { ChevronRight, Gamepad2 } from '@/components/Kubai';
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

function FriendLink({ id, children }: { id: string; children: string }) {
  const friend = FRIENDS.find((person) => person.id === id);
  if (!friend) return children;
  return (
    <Link className="intro-friend" href={`/friends/${friend.id}`}>
      <img src={friend.avatar} alt="" width={22} height={22} draggable={false} />
      {children}
    </Link>
  );
}

export default function AboutPage() {
  return (
    <div className="desk about-desk">
      <div className="desk-left">
        <div className="about-copy" lang="zh-CN">
          <header className="about-title">
            <h1>
              <span>Shuakami</span>
            </h1>
            <p>/ʃwɑːkɑːmiː/</p>
          </header>
          <section className="intro-copy">
            <ButtonLine />
            <p>
              我很喜欢 Vercel 的 <a href="https://vercel.com/geist/introduction">Geist</a>，
              <span className="keep-together">也很喜欢 Linear 的</span>{' '}
              <a href="https://emilkowal.ski/">Emil Kowalski</a>！
              <span className="keep-together">他们对我的设计</span>产生了深远的影响。
            </p>
            <p>
              我目前在 Axt team 参与 <Link href="/works/uapi">Uapi</Link> <span className="keep-together">项目的开发</span>和维护工作。
            </p>
            <p>
              我最好的朋友是 <FriendLink id="xiaoyueyoqwq">Xiaoyueyoqwq</FriendLink> 和{' '}
              <FriendLink id="darf">Darf</FriendLink>，他们帮助我渡过了许多难关，也在现实生活中常常帮助我。当然我也还有很多
              <Link href="/friends">好朋友</Link>！他们都是很厉害的人。
            </p>
            <p>
              我目前常玩{' '}
              <Link className="intro-game" href="/games#the-finals">
                <Gamepad2 size={20} />
                THE FINALS
              </Link>
              、CS2 和 PUBG。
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
