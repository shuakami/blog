'use client';

// The album lights a dark listening room through rippled glass. A soft wash
// remains under the refraction pass. Both move together when the track changes.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { coverSrc } from '@/lib/cover-src';
import type { UnifiedSong } from '@/lib/types';

// Keep the direction consistent when returning to an album.
function lens(src: string) {
  let key = 0;
  for (const char of src.split('?')[0]) key = (key * 31 + char.charCodeAt(0)) >>> 0;
  return 1 + ((key % 9) - 4) * 0.024;
}

// Project only six colour samples. No full-size image or facial detail is
// present in either light pass, even when CSS filters are disabled.
function Pigment({ image, diffuse = false }: { image: HTMLImageElement; diffuse?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, 3, 2);
  }, [image]);
  return <canvas width={3} height={2} ref={canvas} className={diffuse ? 'room-diffuse' : undefined} />;
}

export function Light({ song }: { song?: UnifiedSong }) {
  const url = coverSrc(song?.coverUrl || '');
  const [layers, setLayers] = useState<HTMLImageElement[]>([]);
  const light = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!url) {
      setLayers([]);
      return;
    }
    let active = true;
    const image = new Image();
    image.decoding = 'async';
    image.src = url;
    // An unmodified URL works with third-party artwork. No pixel readback.
    image.decode().then(
      () => {
        if (!active) return;
        setLayers((old) => (old.at(-1)?.src === image.src ? old : [...old.slice(-1), image]));
      },
      () => {
        if (active) setLayers([]);
      },
    );
    return () => {
      active = false;
    };
  }, [url]);

  useEffect(() => {
    const node = light.current;
    if (!node) return;
    const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    function aim(event: PointerEvent) {
      if (!motion.matches || event.buttons || event.pointerType !== 'mouse' || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        node?.style.setProperty('--parallax', ((event.clientX / innerWidth - 0.5) * 4).toFixed(2) + '%');
      });
    }
    window.addEventListener('pointermove', aim, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', aim);
    };
  }, []);

  return (
    <div className="cover-light" ref={light} aria-hidden>
      {layers.map((image) => (
        <div
          key={image.src}
          className="room-exposure"
          style={{ '--angle': lens(image.src) } as CSSProperties}
          onAnimationEnd={(event) => {
            if (event.animationName === 'expose' && event.currentTarget === event.target) {
              setLayers((old) => (old.length > 1 && old.at(-1) === image ? [image] : old));
            }
          }}
        >
          <Pigment image={image} diffuse />
          <div className="room-arc" />
          <div className="room-refraction">
            <Pigment image={image} />
          </div>
        </div>
      ))}
    </div>
  );
}
