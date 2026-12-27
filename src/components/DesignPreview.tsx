'use client';

import { Check, Copy } from '@/components/Kubai';
import { useState } from 'react';
import { LiveCodeRenderer } from './LiveCodeRenderer';

interface DesignPreviewProps {
  code: string;
  title: string;
}

// 解码 HTML 实体（纯 JS 实现，避免 SSR 问题）
function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&nbsp;/g, ' ');
}

// 从 HTML 内容中提取代码块
function extractCodeFromHtml(html: string): string {
  // 尝试匹配 <pre><code> 或单独的 <code>
  const preCodeMatch = html.match(/<pre[^>]*>\s*<code[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/);
  const codeMatch = html.match(/<code[^>]*>([\s\S]*?)<\/code>/);

  const match = preCodeMatch || codeMatch;
  if (match) {
    // 移除所有 HTML 标签（如 <span> 高亮标签）
    const code = match[1].replace(/<[^>]*>/g, '').trim();
    return decodeHtmlEntities(code);
  }
  return '';
}

export function DesignPreview({ code: htmlContent, title }: DesignPreviewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const code = extractCodeFromHtml(htmlContent);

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
            {copiedId === 'code' ? (
              <>
                <Check size={16} />
                已复制
              </>
            ) : (
              <>
                <Copy size={16} />
                复制代码
              </>
            )}
          </button>
        </header>
        <pre className="reference-source">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
