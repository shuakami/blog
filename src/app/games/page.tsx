'use client';
import { useState, useRef } from 'react';
import { X, Play, ChevronLeft, ChevronRight } from '@/components/Kubai';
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
  const start = useRef<[number, number] | null>(null);

  const [keepsake, display] = useState(false);
  const [video, load] = useState(false);
  const [error, fail] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const gallery = useRef<HTMLDialogElement>(null);
  const [shot, select] = useState(0);
  const move = (step: number) => select((n) => (n + step + 3) % 3);
  const open = () => gallery.current?.showModal();
  const game = games[index];
  function trailer() {
    fail(false);
    load(true);
    ref.current?.showModal();
  }
  const store = (
    <a href={game.steam || game.link?.url} target="_blank" rel="noreferrer">
      {game.steam ? <SteamMark /> : <XboxMark />}
      <span>{game.link?.label || 'Steam'}</span>
    </a>
  );

  return (
    <article id={game.id} className="game-entry game-room" lang="zh-CN">
      <div className="game-visual">
        {keepsake ? (
          <div className="paper-stage">
            <button
              key={index}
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
              onClick={() => display(false)}
            >
              <Ticket shot={shot} index={index} title={game.title} />
            </button>
          </div>
        ) : (
          <div
            className="stills"
            onTouchStart={(e) => {
              start.current = [e.touches[0].clientX, e.touches[0].clientY];
            }}
            onTouchEnd={(e) => {
              if (!start.current) return;
              const dx = e.changedTouches[0].clientX - start.current[0],
                dy = e.changedTouches[0].clientY - start.current[1];
              if (Math.abs(dx) > Math.max(32, Math.abs(dy))) move(dx < 0 ? 1 : -1);
            }}
          >
            <button className="still-main" onClick={open} aria-label={game.title + ' 截图'}>
              <img src={still(index, shot)} key={shot} alt={game.title} loading={index === 0 ? 'eager' : 'lazy'} />
            </button>
            <button className="still-prev" aria-label="上一张" onClick={() => move(-1)}>
              <ChevronLeft size={22} />
            </button>
            <button className="still-next" aria-label="下一张" onClick={() => move(1)}>
              <ChevronRight size={22} />
            </button>
          </div>
        )}
      </div>
      <div className="game-description">
        <header>
          <h2>{game.title}</h2>
          <button
            type="button"
            className="game-object-toggle"
            aria-label={keepsake ? '返回游戏截图' : '展开' + game.title + '收藏'}
            aria-pressed={keepsake}
            onClick={() => display(!keepsake)}
          >
            {keepsake ? (
              <img className="game-photo-thumb" src={still(index, shot)} alt="" />
            ) : (
              <span className="souvenir tiny-souvenir" aria-hidden>
                <Ticket index={index} title={game.title} shot={shot} />
              </span>
            )}
          </button>
          <button onClick={trailer}>
            <Play size={14} />
            预告片
          </button>
          {store}
        </header>
        <p className="game-quote">{game.quote}</p>
        <p>{game.description}</p>
      </div>
      <dialog
        ref={gallery}
        className="game-stills"
        aria-label={game.title + '截图'}
        onClick={(e) => {
          if (e.target === e.currentTarget) gallery.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') move(-1);
          if (e.key === 'ArrowRight') move(1);
        }}
      >
        <img src={still(index, shot)} alt={game.title + ' 截图 ' + (shot + 1)} />
        <footer>
          <span>{game.title}</span>
          <button aria-label="上一张" onClick={() => move(-1)}>
            <ChevronLeft />
          </button>

          <button aria-label="下一张" onClick={() => move(1)}>
            <ChevronRight />
          </button>
          <button aria-label="关闭" onClick={() => gallery.current?.close()}>
            <X />
          </button>
        </footer>
      </dialog>
      <dialog className="film" ref={ref} onClose={() => load(false)}>
        <button onClick={() => ref.current?.close()} aria-label="关闭">
          <X size={20} />
        </button>
        {video &&
          (error ? (
            <div>暂时无法播放，可以前往 {store} 查看。</div>
          ) : (
            <video
              src={game.video}
              autoPlay
              muted
              playsInline
              controls
              onError={() => fail(true)}
              onLoadedMetadata={(e) => {
                e.currentTarget.currentTime = game.startTime || 0;
              }}
            />
          ))}
      </dialog>
    </article>
  );
}
