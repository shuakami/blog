import { Cat } from '@/components/pocket/Cat';

export function MusicWait() {
  return (
    <span className="music-wait" role="status" aria-label="正在载入音乐">
      <Cat />
      <span className="cat-meter" aria-hidden>
        <i /><i /><i /><i /><i />
      </span>
    </span>
  );
}

export function MusicLoading() {
  return <span className="music-loading sr-only" role="status">正在载入音乐</span>;
}
