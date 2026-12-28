import { useEffect, useState } from 'react';

const day = 86_400_000;
const beijingOffset = 8 * 3_600_000;
const quarters = ['winter', 'spring', 'summer', 'autumn'] as const;

// Resolve after hydration so a cached or statically built page cannot freeze
// the season. All visitors observe the same boundary at midnight in Beijing.
export function useSeason(setting: string) {
  const [season, setSeason] = useState(setting);
  useEffect(() => {
    if (setting !== 'auto') return;
    let timer: number;
    function refresh() {
      clearTimeout(timer);
      const now = Date.now() + beijingOffset;
      const month = new Date(now).getUTCMonth() + 1;
      const current = quarters[Math.floor(month / 3) % 4];
      document.body.dataset.season = current;
      setSeason(current);
      timer = window.setTimeout(refresh, day - (now % day));
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, [setting]);
  return setting === 'auto' ? season : setting;
}
