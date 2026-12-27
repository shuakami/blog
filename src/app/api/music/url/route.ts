import { NextRequest, NextResponse } from 'next/server'

import { MUSIC_API } from '@/lib/music-config'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET - 获取歌曲播放地址
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const level = searchParams.get('level') || 'exhigh'

    if (!id || !/^\d+$/.test(id)) {
      return NextResponse.json(
        { error: '歌曲 ID 无效' },
        { status: 400 }
      )
    }

    // 请求播放地址 API
    const url = `${MUSIC_API}/song/url/v1?id=${encodeURIComponent(id)}&level=${encodeURIComponent(level)}`

    const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(12000) })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()

    if (data.code !== 200 || !data.data?.[0]?.url) {
      return NextResponse.json(
        { error: '获取播放地址失败' },
        { status: 404 }
      )
    }

    const musicData = data.data[0]
    return NextResponse.json({
      success: true,
      url: {
        id: musicData.id,
        url: musicData.url?.replace(/^http:\/\//i, 'https://'),
        br: musicData.br,
        level: musicData.level,
      },
    })
  } catch (error) {
    console.error('[!] 获取播放地址失败:', error)
    return NextResponse.json(
      { error: '获取失败，请稍后重试' },
      { status: 500 }
    )
  }
}
