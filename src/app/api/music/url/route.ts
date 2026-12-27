import { NextRequest, NextResponse } from 'next/server';
import { MUSIC_API } from '@/lib/music-config';

const providers = [
  ['https://netease-api.mocn.top', true],
  ['https://music.goku.top', false],
  ['https://api-enhancedtestnagisaki.vercel.app', true],
  ['https://api-enhanced-virid-eight.vercel.app', true],
  ['https://api-enhanced-nine-cyan.vercel.app', true],
  [MUSIC_API, false],
] as const;

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id');
  const level = request.nextUrl.searchParams.get('level') || 'exhigh';
  if (!id || !/^\d+$/.test(id)) {
    return NextResponse.json({ error: '歌曲 ID 无效' }, { status: 400 });
  }

  // Try one provider at a time. A slow first host must leave time for the rest.
  const deadline = AbortSignal.timeout(14500);
  for (const [origin, randomCNIP] of providers) {
    if (deadline.aborted || request.signal.aborted) break;
    const query = new URLSearchParams({ id, level });
    if (randomCNIP) query.set('randomCNIP', 'true');
    try {
      const response = await fetch(origin + '/song/url/v1?' + query, {
        cache: 'no-store',
        signal: AbortSignal.any([request.signal, deadline, AbortSignal.timeout(2400)]),
      });
      if (!response.ok) continue;
      const data = await response.json();
      const item = data.data?.[0];
      if (data.code !== 200 || !item?.url || (item.id != null && String(item.id) !== id)) continue;
      const link = new URL(item.url);
      if (!['https:', 'http:'].includes(link.protocol) || link.username || link.password) continue;
      link.protocol = 'https:';
      return NextResponse.json(
        { success: true, url: { id: item.id ?? Number(id), url: link.href, br: item.br, level: item.level } },
        { headers: { 'Cache-Control': 'private, no-store' } },
      );
    } catch {
      // Timeouts, malformed JSON and invalid URLs are local to this provider.
    }
  }
  return NextResponse.json({ error: '获取播放地址失败' }, { status: 502 });
}
