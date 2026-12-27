import { NextRequest, NextResponse } from 'next/server'

import { MUSIC_API } from '@/lib/music-config'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET - 获取歌词
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id || !/^\d+$/.test(id)) {
      return NextResponse.json(
        { error: '歌曲 ID 无效' },
        { status: 400 }
      )
    }

    // 请求歌词 API
    const url = `${MUSIC_API}/lyric?id=${encodeURIComponent(id)}`

    const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(12000) })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()

    if (data.code !== 200) {
      return NextResponse.json(
        { error: '获取歌词失败' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      lyric: {
        lrc: data.lrc?.lyric || data.data?.lrc || '',
        tlyric: data.tlyric?.lyric || data.data?.tlyric || '',
      },
    })
  } catch (error) {
    console.error('[!] 获取歌词失败:', error)
    return NextResponse.json(
      { error: '获取失败，请稍后重试' },
      { status: 500 }
    )
  }
}
