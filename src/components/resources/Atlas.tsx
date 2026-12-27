'use client';
import { useState, useRef, useEffect } from 'react';
import { Search, X, ChevronLeft, ChevronUp, ChevronDown, Copy, Check } from '@/components/Kubai';
import type { Resource } from '@/utils/resources';
type City = {
  countryNameCn: string;
  countryNameEn: string;
  countryCode: string;
  cityNameCn: string;
  cityNameEn: string;
  cityCode: string;
  cityCodeFull: string;
};
const url = 'https://raw.githubusercontent.com/shuakami/Static/refs/heads/main/world_weather_city_codes.jsonl';
export function isAtlas(r: Resource) {
  return r.downloadUrl === url || r.slug === '全球天气城市代码';
}
export function Atlas({ onClose: close }: { onClose: () => void }) {
  const field = useRef<HTMLInputElement>(null);

  const [limit, more] = useState(50);
  const [cursor, point] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function pick(city: City) {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(city.cityCodeFull);
      copy(city.cityCodeFull);
    } catch {
      copy('failed');
    }
    timer.current = setTimeout(() => copy(''), 1550);
  }
  const [cities, set] = useState<City[]>([]),
    [query, search] = useState(''),
    [status, say] = useState(''),
    [copied, copy] = useState('');
  useEffect(() => {
    field.current?.focus({ preventScroll: true });
    const controller = new AbortController();
    async function load() {
      say('正在读取城市代码…');
      try {
        const request = await fetch(url, { signal: controller.signal, referrerPolicy: 'no-referrer' });
        if (!request.ok) throw Error();
        const records = (await request.text())
          .trim()
          .split(/\r?\n/)
          .map((s) => JSON.parse(s) as City);
        set(records);
        say('');
      } catch {
        if (!controller.signal.aborted) say('暂时无法读取数据，请稍后重试。');
      }
    }
    void load();
    return () => controller.abort();
  }, []);
  const match = query.trim().toLowerCase();
  const found = match ? cities.filter((city) => Object.values(city).join(' ').toLowerCase().includes(match)) : cities;
  return (
    <section
      className="city-lookup"
      aria-label="查询城市代码"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          close();
        }
      }}
    >
      <header>
        <button onClick={close}>
          <ChevronLeft size={16} />
          返回资源
        </button>
        <span aria-live="polite">
          {copied === 'failed'
            ? '复制失败'
            : copied
              ? '已复制 ' + copied
              : found.length.toLocaleString('en-US') + ' 个结果'}
        </span>
      </header>
      <label>
        <Search size={21} strokeWidth={1.8} />
        <input
          ref={field}
          type="search"
          value={query}
          aria-label="城市、国家或代码"
          placeholder="搜索城市、国家或代码"
          onChange={(e) => {
            search(e.target.value);
            point(0);
            more(50);
            list.current?.scrollTo(0, 0);
          }}
          onKeyDown={(e) => {
            if (!found.length || e.nativeEvent.isComposing) return;
            if (e.key === 'Enter') {
              e.preventDefault();
              pick(found[cursor]);
              return;
            }
            if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
            e.preventDefault();
            const n = Math.min(found.length - 1, Math.max(0, cursor + (e.key === 'ArrowDown' ? 1 : -1)));
            point(n);
            if (n >= limit - 2) more(limit + 50);
            requestAnimationFrame(() => list.current?.children[n]?.scrollIntoView({ block: 'nearest' }));
          }}
        />
        {query && (
          <button
            aria-label="清空"
            onClick={() => {
              search('');
              point(0);
              more(50);
              list.current?.scrollTo(0, 0);
              field.current?.focus();
            }}
          >
            <X size={16} />
          </button>
        )}
      </label>
      <div
        className="city-scroll"
        ref={list}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (el.scrollHeight - el.scrollTop - el.clientHeight < 220 && limit < found.length) more(limit + 50);
        }}
      >
        {status ? (
          <p>{status}</p>
        ) : found.length === 0 ? (
          <p>没有找到匹配的城市</p>
        ) : (
          found.slice(0, limit).map((c, i) => (
            <button
              key={c.cityCodeFull + i}
              data-active={cursor === i}
              onMouseMove={() => point(i)}
              onFocus={() => point(i)}
              onClick={() => pick(c)}
            >
              <span className="city-cn">
                {c.cityNameCn}
                <small>{c.cityNameEn}</small>
              </span>
              <span className="city-region">{c.countryNameCn}</span>
              <code>{c.cityCodeFull}</code>
              {copied === c.cityCodeFull ? <Check size={16} /> : <Copy size={15} />}
            </button>
          ))
        )}
      </div>
      <footer>
        点击城市复制代码
        <span>
          <kbd aria-label="向上">
            <ChevronUp size={13} />
          </kbd>
          <kbd aria-label="向下">
            <ChevronDown size={13} />
          </kbd>{' '}
          选择 <kbd>Enter</kbd> 复制
        </span>
      </footer>
    </section>
  );
}
