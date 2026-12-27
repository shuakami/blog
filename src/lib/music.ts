import type { UnifiedSong } from './types';

interface SongDetail {
  name: string;
  singer?: string;
  album?: string;
  picimg?: string;
  ar?: { name: string }[];
  al?: { name?: string; picUrl?: string };
  dt?: number;
}

interface MusicUrl {
  url?: string;
}

interface Lyric {
  lrc: string;
  tlyric: string;
}

// 所有音乐 API 现在通过我们的服务端代理

async function fetcher<T>(url: string): Promise<T> {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    return await res.json();
  } catch (error) {
    console.error(`Fetch error for ${url}:`, error);
    throw error;
  }
}

export async function getPlaylistSongs(limit = 20, offset = 0): Promise<UnifiedSong[]> {
  const url = `/api/music/songs?limit=${limit}&offset=${offset}`;
  const load = async () => (await fetcher<{ success: boolean; songs: UnifiedSong[] }>(url)).songs || [];
  // Share the first metadata request between navigation intent and mount.
  if (offset !== 0) return load();
  return (await firstPage.load(url, load)) ?? [];
}

// A route change can happen while the music room is still loading. Share
// pending requests as well as successful results, never a rejected promise.
function resource<T>(ttl: number) {
  const values = new Map<string, { value: T; expires: number }>();
  const pending = new Map<string, Promise<T | null>>();
  function read(key: string) {
    const hit = values.get(key);
    if (hit && hit.expires > Date.now()) return hit.value;
    values.delete(key);
    return null;
  }
  function load(key: string, run: () => Promise<T | null>) {
    const hit = read(key);
    if (hit) return Promise.resolve(hit);
    const existing = pending.get(key);
    if (existing) return existing;
    const task = run()
      .then((value) => {
        if (value) {
          if (values.size >= 80) values.delete(values.keys().next().value!);
          values.set(key, { value, expires: Date.now() + ttl });
        }
        return value;
      })
      .finally(() => pending.delete(key));
    pending.set(key, task);
    return task;
  }
  return { load, read, forget: (key: string) => values.delete(key) };
}

const firstPage = resource<UnifiedSong[]>(60_000);
const details = resource<SongDetail>(30 * 60_000);
const lines = resource<Lyric>(30 * 60_000);
const links = resource<MusicUrl>(5 * 60_000);

export function getSongDetail(id: number) {
  return details.load(String(id), async () => {
    const res = await fetcher<{ success: boolean; detail: SongDetail }>(`/api/music/detail?id=${id}`);
    return res.success ? res.detail : null;
  });
}

export function getMusicUrl(id: number, level = 'exhigh') {
  return links.load(id + ':' + level, async () => {
    const url = `/api/music/url?id=${id}&level=${encodeURIComponent(level)}`;
    const res = await fetcher<{ success: boolean; url: MusicUrl }>(url);
    return res.success && res.url?.url ? res.url : null;
  });
}

export function invalidateMusicUrl(id: string | number) {
  links.forget(id + ':exhigh');
}

export function getLyric(id: number) {
  return lines.load(String(id), async () => {
    const res = await fetcher<{ success: boolean; lyric: Lyric }>(`/api/music/lyric?id=${id}`);
    return res.success ? res.lyric : null;
  });
}

export function cachedTrack(id: string) {
  return { detail: details.read(id), lyric: lines.read(id), url: links.read(id + ':exhigh')?.url };
}

// Fill the same cache read on the first render of a track. Close neighbours
// start first, and fast scrubbing cancels the remaining work without aborting
// an in-flight request that the newly selected track may have joined.
export function prefetchNearbyLyrics(playlist: UnifiedSong[], index: number, hasMore: boolean) {
  const size = playlist.length;
  if (size < 2 || !playlist[index]) return;
  const seen = new Set([playlist[index].id]);
  const timers: number[] = [];
  for (const distance of [1, 2, 3]) {
    for (const position of [index + distance, index - distance]) {
      if (position >= size && hasMore) continue;
      const track = playlist[((position % size) + size) % size];
      if (seen.has(track.id)) continue;
      seen.add(track.id);
      const id = Number(track.id);
      if (!Number.isSafeInteger(id) || id <= 0 || track.lyrics?.original !== undefined || lines.read(track.id)) continue;
      timers.push(window.setTimeout(() => {
        void getLyric(id).catch(() => {});
      }, 150 + (distance - 1) * 320));
    }
  }
  return () => timers.forEach(timer => window.clearTimeout(timer));
}
