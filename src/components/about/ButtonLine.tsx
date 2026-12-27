'use client';
// The cat rides the design key. Its jump sends a wave of color through the sentence.
import { useRef } from 'react';
import { Cat } from '@/components/pocket/Cat';

const colors = ['var(--signal)', '#ca5479', '#9364d2', '#3884cc', '#25927d'];

export function ButtonLine() {
  const line = useRef<HTMLParagraphElement>(null);
  const running = useRef<Animation[]>([]);
  function bounce() {
    if (!line.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (running.current[0]?.playState === 'running') return;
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
            { transform: 'translateY(-.32em)', color: colors[i], offset: 0.32 },
            { transform: 'translateY(.05em)', color: colors[i], offset: 0.67 },
            { transform: 'none' },
          ],
          { duration: 490, delay: 75 + i * 48, easing: 'ease-in-out' },
        ),
      ),
    ];
  }
  return (
    <p ref={line}>
      嗯！你好，我很喜欢做
      <button type="button" className="sample-key" onClick={bounce} aria-label="设计，让小猫跳一下">
        <span className="key-top">
          设计
          <Cat />
        </span>
      </button>
      ，<span className="keep-together">不管是高并发后端</span>，还是<span className="keep-together">场景建模</span>、
      <span className="key-echo">
        {Array.from('动画和色彩', (s) => (
          <span key={s}>{s}</span>
        ))}
        <svg aria-hidden viewBox="0 0 92 10" fill="none">
          <path
            d="M2 7Q42 .5 89 4Q81 4 73 8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      ，我都很喜欢！
    </p>
  );
}
