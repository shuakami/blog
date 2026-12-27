import { NextRequest, NextResponse } from 'next/server'

import { MUSIC_API, PLAYLIST_ID } from '@/lib/music-config'

/**
 * GET - 获取歌单歌曲列表
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  try {
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 1000 || !Number.isSafeInteger(offset) || offset < 0) {
      return NextResponse.json({ error: '歌单分页参数无效' }, { status: 400 })
    }

    // 请求网易云 API
    const url = `${MUSIC_API}/playlist/track/all?id=${PLAYLIST_ID}&limit=${limit}&offset=${offset}`
    const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(12000) })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()

    if (!Array.isArray(data.songs)) {
      return NextResponse.json({ error: '获取歌单失败' }, { status: 502 })
    }

    // 转换为统一格式
    const songs = data.songs.map((song: any) => ({
      id: song.id,
      title: song.name,
      artist: song.ar.map((a: any) => a.name).join(', '),
      album: song.al.name,
      coverUrl: song.al.picUrl,
      duration: Math.floor(song.dt / 1000),
    }))

    // Only public playlist metadata is shared. Never cache errors or media URLs.
    return NextResponse.json({ success: true, songs }, {
      headers: { 'Cache-Control': 'public, max-age=30, s-maxage=60, stale-while-revalidate=120' },
    })
  } catch (error) {
    console.error('[!] 获取歌单失败:', error)
    return NextResponse.json(
      { error: '获取失败，请稍后重试' },
      { status: 500 }
    )
  }
}
