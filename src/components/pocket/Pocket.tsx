'use client';

import { Dream } from '../summer/Dream';
import { useRef, useState, useEffect } from 'react';
import { Sun, Sunset, Moon, X, Pause, Play } from '@/components/Kubai';
import { Artwork } from './Artwork';
import type { collection } from './Collection';
import { Scenery } from './Scenery';
import { triggerHaptic, HapticFeedback } from '@/utils/haptics';

function Charm() {
  return (
    <svg className="charm" viewBox="0 0 176 326" fill="none" aria-hidden>
      <defs>
        <linearGradient id="string" x2="1" y2=".2">
          <stop stopColor="#b32e08" />
          <stop offset=".36" stopColor="#ff5711" />
          <stop offset=".8" stopColor="#ff8420" />
          <stop offset="1" stopColor="#dd3502" />
        </linearGradient>
        <linearGradient id="chrome" x2="1" y2=".3">
          {['#4b515b', '#ccd4d8', '#ffffff', '#9999a5', '#292b34', '#fefeff', '#676570'].map((color, i) => (
            <stop key={i} offset={i / 6} stopColor={color} />
          ))}
        </linearGradient>
        <linearGradient id="gold" x2=".5" y2="1">
          <stop stopColor="#ffed70" />
          <stop offset=".5" stopColor="#ffcc17" />
          <stop offset="1" stopColor="#ff9010" />
        </linearGradient>
        <path
          id="cord"
          d="M7 88C80 -43 159 41 116 161C103 204 106 205 105 218 M8 92C115 -29 150 30 111 160Q99 202 101 218"
        />
        <path
          id="star"
          d="M105 235Q110 235 112 241L120 259 141 261Q153 262 145 272L130 287 133 307Q135 317 124 313L105 303 86 313Q75 317 77 306L80 287 65 272Q57 263 68 261L90 259 98 241Q100 235 105 235Z"
        />
      </defs>
      <use href="#cord" stroke="#983300" strokeWidth="5" />
      <use href="#cord" stroke="url(#string)" strokeWidth="4" />
      <use href="#cord" stroke="#ffd5a1" strokeWidth="2" strokeDasharray="1 2.5" opacity=".58" />
      <rect x="95" y="201" width="17" height="23" rx="4" fill="url(#chrome)" />
      <path d="M96 216h15m-15 3h15" stroke="#26262c" opacity=".5" />
      <ellipse cx="104" cy="233" rx="9" ry="13" stroke="url(#chrome)" strokeWidth="4" />
      <use href="#star" y="4" x="-1" fill="#e96a00" stroke="#c85f05" strokeWidth="4" />
      <use href="#star" fill="url(#gold)" stroke="#ffdf66" strokeWidth="3" />
      <path d="M70 268L93 265 103 244" stroke="#fff5c3" strokeWidth="4" strokeLinecap="round" />
      <path d="M92 279v6m22-6v6" stroke="#572f24" strokeWidth="5" strokeLinecap="round" />
      <path d="M100 285q3 4 6 0" stroke="#572f24" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="105" cy="245" r="3" fill="#892f05" />
      <path d="M103 245q-9-4-6-17" stroke="url(#chrome)" strokeWidth="4" />
    </svg>
  );
}

type PocketProps = {
  preview: (typeof collection)[number][0] | null;
  returning: boolean;
  playful: boolean;
  away: boolean;
  setAway: (value: boolean) => void;
};

export function Pocket({ preview, playful, away, setAway, returning }: PocketProps) {
  const [lastPreview, setLastPreview] = useState(preview);
  useEffect(() => {
    if (preview) {
      setLastPreview(preview);
      return;
    }
    const id = window.setTimeout(() => setLastPreview(null), 230);
    return () => clearTimeout(id);
  }, [preview]);
  const shown = preview || lastPreview;
  const cinema = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  function expand() {
    const el = cinema.current;
    const screen = device.current?.querySelector('.panel');
    if (!el || !screen) return;
    setAway(false);
    const r = screen.getBoundingClientRect();
    el.style.setProperty('--source-x', r.x + r.width / 2 + 'px');
    el.style.setProperty('--source-y', r.y + r.height / 2 + 'px');
    el.style.setProperty('--source-r', r.height / 2 + 'px');
    setExpanded(true);
    el.showModal();
  }
  function shrink() {
    const el = cinema.current;
    if (!el?.open) return;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) {
      el.close();
      return;
    }
    const out = el.animate(
      [
        { clipPath: 'circle(150vmax at var(--source-x) var(--source-y))' },
        { clipPath: 'circle(var(--source-r) at var(--source-x) var(--source-y))' },
      ],
      { duration: 410, easing: 'cubic-bezier(.54,0,.18,1)' },
    );
    out.onfinish = () => el.close();
  }
  const [scene, setScene] = useState(0);
  const [leap, setLeap] = useState(0);
  const [paused, setPaused] = useState(false);
  const device = useRef<HTMLDivElement>(null);
  function press(action: string) {
    triggerHaptic(HapticFeedback.Light);
    if (action === 'jump') {
      setPaused(false);
      const heading = document.querySelector('.hello-name')?.getBoundingClientRect();
      if (!expanded && (away || (heading && heading.top > 48))) {
        setAway(!away);
      } else {
        setLeap((v) => v + 1);
      }
    }
    if (action === 'pause') setPaused((v) => !v);
    if (action === 'next' || action === 'prev') {
      setPaused(false);
      setScene((v) => (v + (action === 'next' ? 1 : 2)) % 3);
    }
    if (action === 'reset') {
      setPaused(false);
      setAway(false);
      setScene(0);
    }
  }
  function controls(action: string, label: string) {
    return {
      'aria-label': label,
      onClick: () => press(action),
    };
  }
  return (
    <aside className="stage" aria-label="掌机" data-preview={!!preview} data-play={playful}>
      {shown && (
        <div className="desk-exhibit showpiece" key={shown}>
          <Artwork slug={shown} />
        </div>
      )}
      <div
        className="rig"
        ref={device}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          const r = e.currentTarget.getBoundingClientRect();
          device.current?.style.setProperty('--ry', ((e.clientX - r.x) / r.width - 0.5) * 9 + 'deg');
          device.current?.style.setProperty('--rx', ((e.clientY - r.y) / r.height - 0.5) * -8 + 'deg');
        }}
        onPointerLeave={() => {
          device.current?.style.removeProperty('--rx');
          device.current?.style.removeProperty('--ry');
        }}
        onKeyDown={(e) => {
          const key = { ArrowLeft: 'prev', ArrowRight: 'next', ArrowUp: 'jump', ArrowDown: 'pause' }[e.key];
          if (key) {
            e.preventDefault();
            press(key);
          }
        }}
      >
        <div className="machine">
          <Dream className="wish" label="点亮星星，去湖边">
            <Charm />
            <i />
          </Dream>
          <div className="shell">
            <div className="top-notch" />
            <div className="power-switch" />
            <div className="glass">
              <i className="led" />
              <button type="button" className="panel" onClick={expand} aria-label="展开掌机里的海岸">
                <i className="cat-origin" />
                <Scenery mood={scene} leap={leap} paused={paused || expanded} hideCat={away || returning} />
                {paused && (
                  <span className="lcd-caption">
                    <span>PAUSE</span>
                  </span>
                )}
              </button>
              <div className="model">
                <strong>Shuakami</strong>
                <i>POCKET</i>
              </div>
            </div>
            <div className="d-pad">
              <div className="cross" />
              <button className="north" {...controls('jump', away ? '让小猫回到掌机' : '让小猫跳出屏幕')} />
              <button className="south" {...controls('pause', paused ? '继续' : '暂停')} />
              <button className="west" {...controls('prev', '上一个时段')} />
              <button className="east" {...controls('next', '下一个时段')} />
            </div>
            <div className="ab">
              <button {...controls('reset', '回到晴天')}>
                <b>B</b>
              </button>
              <button {...controls('jump', away ? '让小猫回到掌机' : '让小猫跳出屏幕')}>
                <b>A</b>
              </button>
            </div>
            <div className="transport">
              <button {...controls('next', '切换时段')}>
                <span>SELECT</span>
              </button>
              <button {...controls('pause', paused ? '继续' : '暂停')}>
                <span>START</span>
              </button>
            </div>
            <div className="speaker">
              {Array.from({ length: 6 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
            <div className="jack">PHONES</div>
          </div>
        </div>
      </div>
      <dialog
        ref={cinema}
        className="coast"
        aria-label="海岸"
        onClose={() => setExpanded(false)}
        onCancel={(e) => {
          e.preventDefault();
          shrink();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            press(e.key === 'ArrowLeft' ? 'prev' : 'next');
          }
        }}
      >
        {expanded && (
          <>
            <button className="coast-view" aria-label="小猫跳一下" onClick={() => press('jump')}>
              <Scenery key={scene} mood={scene} leap={leap} paused={paused} />
            </button>
            <button className="coast-close" onClick={shrink} aria-label="收起海岸">
              <X size={20} />
            </button>
            <div className="sky-controls">
              {[Sun, Sunset, Moon].map((Icon, i) => (
                <button
                  key={i}
                  aria-label={['白天', '日落', '夜晚'][i]}
                  aria-pressed={scene === i}
                  onClick={() => setScene(i)}
                >
                  <Icon size={20} />
                </button>
              ))}
              <button aria-label={paused ? '继续' : '暂停'} onClick={() => press('pause')}>
                {paused ? <Play size={17} /> : <Pause size={17} />}
              </button>
            </div>
          </>
        )}
      </dialog>
    </aside>
  );
}
