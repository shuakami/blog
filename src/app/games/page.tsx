'use client';
import { useRef, useState } from 'react';
import { Play, ChevronLeft, ChevronRight } from '@/components/Kubai';
import { GameViewer, Still, useSwipe } from './GameViewer';
import { still } from './stills';
import { Ticket } from '@/components/summer/Ticket';
import { games } from './games';
import { SteamMark, XboxMark } from './StoreMarks';
import './games.css';

export default function GamesPage() {
  return (
    <div className="games-log">
      <header>
        <h1>Games</h1>
      </header>
      {games.map((game, i) => (
        <GameEntry key={game.title} index={i} />
      ))}
    </div>
  );
}
function GameEntry({ index }: { index: number }) {
  const toggle = useRef<HTMLButtonElement>(null);
  const [keepsake, display] = useState(false);
  const [viewer, open] = useState<'stills' | 'trailer' | null>(null);
  const [shot, select] = useState(0);
  const move = (step: number) => select((n) => (n + step + 3) % 3);
  const swipe = useSwipe(move);
  const game = games[index];
  const store = (
    <a href={game.steam || game.link?.url} target="_blank" rel="noreferrer">
      {game.steam ? <SteamMark /> : <XboxMark />}
      <span>{game.link?.label || 'Steam'}</span>
    </a>
  );

  return (
    <article id={game.id} className="game-entry game-room" lang="zh-CN">
      <div className="game-visual" data-object={keepsake}>
        <div className="paper-stage" inert={!keepsake}>
          <button
            className="souvenir"
            onPointerMove={(e) => {
              if (e.pointerType !== 'mouse') return;
              const b = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty('--tiltX', (0.5 - (e.clientY - b.top) / b.height) * 12 + 'deg');
              e.currentTarget.style.setProperty('--tiltY', ((e.clientX - b.left) / b.width - 0.5) * 15 + 'deg');
            }}
            onPointerLeave={(e) => {
              e.currentTarget.style.removeProperty('--tiltX');
              e.currentTarget.style.removeProperty('--tiltY');
            }}
            aria-label={'查看游戏截图，' + game.title}
            onClick={() => {
              toggle.current?.focus({ preventScroll: true });
              display(false);
            }}
          >
            <Ticket shot={shot} index={index} title={game.title} />
          </button>
        </div>
        <div className="stills" inert={keepsake} {...swipe}>
          <button className="still-main" onClick={() => open('stills')} aria-label={game.title + ' 截图'}>
            <Still index={index} shot={shot} />
          </button>
          <button className="still-prev" aria-label="上一张" onClick={() => move(-1)}>
            <ChevronLeft size={22} />
          </button>
          <button className="still-next" aria-label="下一张" onClick={() => move(1)}>
            <ChevronRight size={22} />
          </button>
        </div>
      </div>
      <div className="game-description">
        <header>
          <h2>{game.title}</h2>
          <button
            type="button"
            ref={toggle}
            className="game-object-toggle"
            aria-label={keepsake ? '返回游戏截图' : '展开' + game.title + '收藏'}
            aria-pressed={keepsake}
            onClick={() => display(!keepsake)}
          >
            <img className="game-photo-thumb" src={still(index, shot)} alt="" />
            <span className="souvenir tiny-souvenir" aria-hidden>
              <Ticket index={index} title={game.title} shot={shot} />
            </span>
          </button>
          <button onClick={() => open('trailer')}>
            <Play size={14} />
            预告片
          </button>
          {store}
        </header>
        <p className="game-quote">{game.quote}</p>
        <p>{game.description}</p>
      </div>
      {viewer && (
        <GameViewer
          index={index}
          shot={shot}
          select={select}
          move={move}
          startOn={viewer}
          close={() => open(null)}
        />
      )}
    </article>
  );
}
