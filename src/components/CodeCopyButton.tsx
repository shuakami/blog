'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { Check, Copy, X } from '@/components/Kubai';
import { triggerHaptic, HapticFeedback } from '@/utils/haptics';

function languageOf(block: HTMLElement) {
  const code = block.querySelector('code');
  const lang =
    block.dataset.language ||
    code?.dataset.language ||
    (block.className + ' ' + code?.className).match(/(?:language-|lang-)([a-z0-9+#.-]+)/i)?.[1];
  return lang && !['text', 'plaintext', 'plain', 'none'].includes(lang) ? lang : '';
}

function CopyCode({ block }: { block: HTMLElement }) {
  const [result, show] = useState<'copy' | 'done' | 'error'>('copy');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const Icon = { copy: Copy, done: Check, error: X }[result];
  return (
    <button
      type="button"
      className="code-action"
      aria-label={{ copy: '复制代码', done: '已复制', error: '复制失败，请手动复制' }[result]}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(block.querySelector('code')?.textContent ?? block.textContent ?? '');
          show('done');
          triggerHaptic(HapticFeedback.Success);
        } catch {
          show('error');
        }
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => show('copy'), 1600);
      }}
    >
      <Icon size={15} />
    </button>
  );
}

export function CodeCopyButton() {
  const path = usePathname();
  const [blocks, setBlocks] = useState<HTMLElement[]>([]);
  useEffect(() => {
    const samples = Array.from(document.querySelectorAll<HTMLElement>('.markdown-body pre'));
    samples.forEach((block) => {
      const lang = languageOf(block);
      if (lang) block.dataset.syntax = lang;
    });
    setBlocks(samples);
  }, [path]);
  return blocks.map((block, i) => createPortal(<CopyCode block={block} />, block, String(i)));
}
