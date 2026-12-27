'use client';
// In the margin of the introduction, the little cat sits on the keycap.
// A press sinks both together. On release the cat springs up and the
// characters describing the rebound follow with successively smaller hops.
import { useRef } from 'react';
import { Cat } from '@/components/pocket/Cat';

export function ButtonLine() {
  const line = useRef<HTMLParagraphElement>(null);
  const running = useRef<Animation[]>([]);
  function bounce() {
    if (!line.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    running.current.forEach((a) => a.cancel());
    const cat = line.current.querySelector<SVGElement>('.ink-cat');
    if (!cat) return;
    const jump = cat.animate(
      [
        { transform: 'translateY(0) scale(1.14,.76)', offset: 0, easing: 'cubic-bezier(.19,.72,.32,1)' },
        {
          transform: 'translateY(-29px) scale(.93,1.04) rotate(-7deg)',
          offset: 0.41,
          easing: 'cubic-bezier(.56,0,.89,.54)',
        },
        { transform: 'translateY(0) scale(1.16,.75)', offset: 0.77, easing: 'ease-out' },
        { transform: 'translateY(-3px) scale(.95,1.05)', offset: 0.89 },
        { transform: 'none' },
      ],
      { duration: 585 },
    );
    running.current = [
      jump,
      ...Array.from(line.current.querySelectorAll('.key-echo span'), (letter, i) =>
        letter.animate(
          [
            { transform: 'translateY(0)' },
            { transform: 'translateY(-.36em)', offset: 0.32 },
            { transform: 'translateY(.07em)', offset: 0.67 },
            { transform: 'none' },
          ],
          { duration: 372, delay: 55 + i * 49, easing: 'ease-in-out' },
        ),
      ),
    ];
  }
  return (
    <p ref={line}>
      我写代码，也做设计。一个
      <button type="button" className="sample-key" onClick={bounce}>
        <span className="key-top">
          按钮
          <Cat />
        </span>
      </button>
      按下去该沉多少，
      <span className="spring-clause">
        松开时该
        <span className="key-echo">
          {Array.from('弹多快', (s) => (
            <span key={s}>{s}</span>
          ))}
          <svg aria-hidden viewBox="0 0 62 12" fill="none">
            <path
              d="M2 7C16 4 37 2 58 4C47 5 39 7 35 9"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        ，
      </span>
      <span className="key-aside">这种小事我能琢磨很久。</span>
    </p>
  );
}
