import type { PersistStorage, StorageValue } from 'zustand/middleware';
import type { UnifiedSong } from '@/lib/types';

type Snapshot = {
  playlist: UnifiedSong[];
  currentSongIndex: number;
  volume: number;
  savedTime: number;
  offset: number;
  hasMore: boolean;
};

let connection: Promise<IDBDatabase> | undefined;
function database() {
  return connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('music-player-db', 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        connection = undefined;
        db.close();
      };
      db.onclose = () => { connection = undefined; };
      resolve(db);
    };
    request.onerror = () => {
      connection = undefined;
      reject(request.error);
    };
  });
}

function transaction<T>(db: IDBDatabase, mode: IDBTransactionMode, work: (store: IDBObjectStore) => () => T) {
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction('kv', mode);
    tx.onabort = () => reject(tx.error);
    const result = work(tx.objectStore('kv'));
    tx.oncomplete = () => {
      try { resolve(result()); } catch (error) { reject(error); }
    };
  });
}

// Read the original v1 snapshot too. Transport ticks update only a small
// companion record. A concurrent tab must never seek into a different song.
let previous: Snapshot | undefined;
export const playerStorage: PersistStorage<Snapshot> = {
  async getItem(key) {
    try {
      return await transaction(await database(), 'readonly', store => {
        const queue = store.get(key);
        const cursor = store.get(key + ':cursor');
        return () => {
          if (!queue.result) return null;
          const saved: StorageValue<Snapshot> = typeof queue.result === 'string'
            ? JSON.parse(queue.result) : queue.result;
          const progress = cursor.result;
          if (progress && saved.state.playlist[progress.currentSongIndex]?.id === progress.songId) {
            const { songId, ...fields } = progress;
            Object.assign(saved.state, fields);
          }
          return saved;
        };
      });
    } catch {
      return null;
    }
  },
  async setItem(key, { state, version }) {
    try {
      const db = await database();
      const { playlist, ...fields } = state;
      const last = previous;
      if (last && last.playlist === playlist && last.currentSongIndex === state.currentSongIndex &&
          last.savedTime === state.savedTime && last.volume === state.volume &&
          last.offset === state.offset && last.hasMore === state.hasMore) return;
      previous = state;
      await transaction(db, 'readwrite', store => {
        if (last?.playlist !== playlist) {
          // Signed source URLs are short-lived. Keep only metadata and lyrics.
          const metadata = playlist.map(({ url, ...song }) => song);
          store.put({ version, state: { ...fields, playlist: metadata } }, key);
          store.delete(key + ':cursor');
        } else {
          store.put({ ...fields, songId: playlist[state.currentSongIndex]?.id }, key + ':cursor');
        }
        return () => undefined;
      });
    } catch {
      // Playback should also work in private mode or with a full disk.
      previous = undefined;
    }
  },
  async removeItem(key) {
    previous = undefined;
    await transaction(await database(), 'readwrite', store => {
      store.delete(key);
      store.delete(key + ':cursor');
      return () => undefined;
    });
  },
};
