'use client';

import { CodeFeedback } from './CodeFeedback';
import { useState } from 'react';
import dynamic from 'next/dynamic';

const LiveCodeRenderer = dynamic(() => import('./LiveCodeRenderer').then(mod => mod.LiveCodeRenderer));

interface DesignPreviewProps {
  code: string;
  title: string;
}

export function DesignPreview({ code, title }: DesignPreviewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId('code');
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  if (!code) return null;

  return (
    <div aria-label={title}>
      <div className="example-stage">
        <LiveCodeRenderer code={code} />
      </div>
      <div className="example-code">
        <header>
          <span>代码</span>
          <button onClick={copyToClipboard}>
            <CodeFeedback result={copiedId === 'code' ? 'done' : 'copy'} />
            {copiedId === 'code' ? '已复制' : '复制代码'}
          </button>
        </header>
        <pre className="reference-source">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
