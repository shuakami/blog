'use client';

import { uapi } from '@/lib/project-metrics';
import { Cat } from './Cat';
import Link from '@/components/shell/PageLink';
import { Artwork } from './Artwork';
import { collection } from './Collection';
import { Mail, Rss } from '@/components/Kubai';

import { formatShortDate } from '@/lib/format';

const SELECTED_WORK = [
  { year: '2025', title: 'Ciallo Agent', note: 'Answereth issues with pull requests', index: 2 },
  { year: '', title: 'QQ Chat Exporter', note: 'Old chatter, saved from oblivion', index: 1 },
  { year: '', title: 'MCP Mail and SSH', note: 'Two servants for tired hands', index: 7 },
  { year: '2024', title: 'Uapi', note: `${uapi.endpoints} doors, all open`, index: 0 },
  { year: '', title: 'THE FINALS Bot', note: 'A bot that serveth four masters', index: 3 },
  { year: '', title: 'Clipzy', note: 'Paste it, share it, forget it', index: 6 },
];

type Writing = { slug: string; title: string; date: string };

export function Desk({ posts }: { posts: Writing[] }) {
  return (
    <div className="desk landing">
      <div className="desk-left">
        <section
          className="hello"
          onPointerEnter={event => {
            if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            const line = event.currentTarget.querySelector('.play-link path');
            if (!line || line.getAnimations().some(a => a.playState === 'running')) return;
            line.animate(
              [{ strokeDashoffset: '0' }, { strokeDashoffset: '-2' }],
              { duration: 520, easing: 'cubic-bezier(.44,0,.22,1)' },
            );
          }}
        >
          <h1>
            My name is{' '}
            <span className="hello-name">
              Shuakami
              <button
                type="button"
                className="cat-landing"
                data-away="true"
                aria-label="让小猫跳一下"
                onClick={(event) => {
                  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                  const cat = event.currentTarget.querySelector('svg');
                  if (!cat || cat.getAnimations().some((a) => a.id === 'cat-hop')) return;
                  // The feet stay planted through anticipation and landing. Split the
                  // flight at its apex so the vertical velocity reaches zero only there.
                  cat.animate(
                    [
                      { transform: 'none', easing: 'ease-in-out' },
                      { offset: 0.17, transform: 'scale(1.06,.87)', easing: 'ease-in' },
                      { offset: 0.24, transform: 'scale(.97,1.045)', easing: 'cubic-bezier(.33,.67,.67,1)' },
                      { offset: 0.49, transform: 'translateY(-42%) rotate(-2deg)', easing: 'cubic-bezier(.33,0,.67,.33)' },
                      { offset: 0.74, transform: 'scale(.985,1.025)', easing: 'ease-out' },
                      { offset: 0.81, transform: 'scale(1.055,.90)', easing: 'cubic-bezier(.22,.85,.32,1.2)' },
                      { transform: 'none' },
                    ],
                    { id: 'cat-hop', duration: 590 },
                  );
                }}
              >
                <Cat />
              </button>
            </span>
            ,
          </h1>
          <p>
            pronounced{' '}
            <span className="play-link">
              /ʃwɑːkɑːmiː/
              <svg key="stroke" viewBox="0 0 105 18" aria-hidden>
                <path
                  pathLength="1"
                  d="M3 13Q44 -1 101 6Q62 6 39 14"
                  stroke="currentColor"
                  strokeWidth="3.4"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </p>
        </section>
        <div className="bio">
          <p>
            I love creating beautiful, simple, and delightful <Link href="/designs">UI/UX</Link> with a passion for
            animations
          </p>
          <p>My favorite design style is the Geist Design System by Vercel</p>
          <p>
            I enjoy playing <Link href="/games">games</Link> like Cyberpunk 2077, The Last of Us, THE FINALS, Honor of
            Kings, and PUBG Mobile
          </p>
          <p>
            I&rsquo;m usually quite busy, so my maintenance of <Link href="/works">open-source projects</Link> might
            be a bit slow. But rest assured, I will still read and address the issues
          </p>
          <p>
            I finally did what I&rsquo;ve always dreamed of, I created a design system! Feel free to check it out{' '}
            <a href="https://design.sdjz.wiki/">design.sdjz.wiki</a>
          </p>
          <p>
            I&rsquo;m working on a new project, <a href="https://github.com/shuakami/timetable">嘎嘎课程表</a>!
          </p>
        </div>
        <section className="desk-section">
          <h2>
            Writings
            <Link href="/archive">All of it</Link>
          </h2>
          {posts.length ? (
            posts.map(({ slug, title, date }) => (
              <Link key={slug} className="writing" href={`/post/${slug}`}>
                <span key="title">{title}</span>
                <time key="date" dateTime={date}>
                  {formatShortDate(date)}
                </time>
              </Link>
            ))
          ) : (
            <p>Nothing yet is writ. The ink is dry, the page is patient.</p>
          )}
        </section>
        <section className="desk-section desk-projects">
          <h2>
            Works<Link href="/works">All of it</Link>
          </h2>
          {SELECTED_WORK.map(({ index, title, note: description, year }) => {
            const id = collection[index][0];
            return (
              <Link className="desk-project" key={id} href={index === 7 ? '/works' : `/works/${id}`}>
                <div className="showpiece">
                  <Artwork slug={id} />
                </div>
                <span key="name">{title}</span>
                <small key="description">{description}</small>
                <time key="year">{year}</time>
              </Link>
            );
          })}
        </section>
        <footer className="desk-footer">
          <a href="https://github.com/shuakami" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            GitHub
          </a>
          <a href="https://x.com/luoxiaohei_2333" target="_blank" rel="noopener noreferrer" aria-label="X">
            Twitter
          </a>
          <a href="mailto:shuakami@sdjz.wiki" target="_blank" rel="noopener noreferrer" aria-label="邮件">
            <Mail />
          </a>
          <a href="/rss" target="_blank" rel="noopener noreferrer" aria-label="RSS">
            <Rss />
          </a>
          <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">桂ICP备2023016069号-2</a>
        </footer>
      </div>
    </div>
  );
}
