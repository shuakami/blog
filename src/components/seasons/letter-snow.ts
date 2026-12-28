// A flurry over the lettering. Read the upper contour once per layout,
// then let grains settle on the shoulders and roll off the steep edges.
const selector =
  'main h1:not(.sr-only), main .desk-section h2, main .about-copy h2, main .reader .markdown-body h2';
const scale = 2;
// Build steadily until the flurry starts clearing. Brushed strokes get
// the same snowfall rate after a short pause, even late in the flurry.
const buildupSeconds = 35;
const bareSeconds = 2;
const top = 96;
const left = 8;
type Seat = { x: number; y: number; slope: number; depth: number; cleared?: number };

function ledges(heading: HTMLElement, width: number, height: number) {
  const mask = document.createElement('canvas');
  mask.width = width * scale;
  mask.height = height * scale;
  const ctx = mask.getContext('2d', { willReadFrequently: true })!;
  ctx.scale(scale, scale);
  const box = heading.getBoundingClientRect();
  const range = document.createRange();
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const lines: number[] = [];
  const em = parseFloat(getComputedStyle(heading).fontSize);
  // Ranges preserve real line breaks, nested spans, and kerning. Render
  // whole runs together so ligatures are not broken up at letter boundaries.
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement!;
    if (parent.closest('button, svg, a, [aria-hidden=true]')) continue;
    const text = node.textContent || '';
    if (!text.trim()) continue;
    const style = getComputedStyle(parent);
    ctx.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
    ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
    const metrics = ctx.measureText('Hg');
    let start = 0;
    while (start < text.length) {
      range.setStart(node, start);
      range.setEnd(node, text.length);
      const rects = range.getClientRects();
      if (!rects.length) break;
      const line = rects[0];
      let end = text.length;
      if (rects.length > 1) {
        let lo = start + 1;
        while (lo < end) {
          const mid = Math.ceil((lo + end) / 2);
          range.setEnd(node, mid);
          if (range.getClientRects().length > 1) end = mid - 1;
          else lo = mid;
        }
      }
      const baseline =
        line.top - box.top + (line.height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
      ctx.fillText(text.slice(start, end).trimStart(), line.left - box.left, baseline);
      if (!lines.some((y) => Math.abs(y - baseline) < 4)) lines.push(baseline);
      start = end;
    }
  }
  const seats: Seat[] = [];
  const pixels = ctx.getImageData(0, 0, mask.width, mask.height).data;
  let first = 0;
  for (const baseline of lines.sort((a, b) => a - b)) {
    const limit = Math.min(mask.height, Math.round((baseline - em * 0.32) * scale));
    const contour = new Float32Array(mask.width).fill(NaN);
    for (let x = 0; x < mask.width; x++) {
      for (let y = first; y < limit; y++) {
        if (pixels[(y * mask.width + x) * 4 + 3] > 105) {
          contour[x] = y / scale;
          break;
        }
      }
    }
    for (let i = 1; i < contour.length - 1; i++) {
      const y = contour[i];
      const slope = contour[i + 1] - contour[i - 1];
      if (!Number.isFinite(y + slope) || Math.abs(slope) > 1.6) continue;
      const x = i / scale;
      const depth = (1 + 0.27 * Math.sin(x * 0.37) + 0.17 * Math.cos(x * 0.83 + y)) / (1 + slope * slope);
      seats.push({ x: x + left, y: y + top, slope, depth });
    }
    first = Math.round(baseline * scale);
  }
  return seats;
}

function cap(heading: HTMLElement, host: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'snow-cap';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d')!;
  const bank = document.createElement('canvas');
  const paint = bank.getContext('2d')!;
  let seats: Seat[] = [];
  let size = 0,
    stamp = -1,
    night = false,
    visible = false;
  const crumbs: { x: number; y: number; vx: number; vy: number; born: number; r: number }[] = [];
  let previous: PointerEvent | undefined;
  let recoveringUntil = 0,
    tick = 0;
  const refill = (seat: Seat, t: number) => {
    if (seat.cleared === undefined) return 1;
    const elapsed = Math.max(0, t - seat.cleared - bareSeconds);
    return Math.min(1, elapsed / Math.min(t, buildupSeconds));
  };

  // Test the entire stroke between samples, including fast passes over narrow letters.
  function brush(e: PointerEvent) {
    if (!visible || !seats.length || stamp < 1 || (e.target instanceof Element && e.target.closest('button,a')))
      return;
    const last = previous;
    previous = e;
    if (!last || e.pointerId !== last.pointerId || e.timeStamp - last.timeStamp > 120) return;
    const dx = e.clientX - last.clientX,
      dy = e.clientY - last.clientY;
    const length2 = dx * dx + dy * dy;
    if (!length2 || (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx))) return;
    const rect = canvas.getBoundingClientRect();
    const x = last.clientX - rect.left,
      y = last.clientY - rect.top;
    const radius = e.pointerType === 'touch' ? 13 : 7;
    const t = performance.now() / 1000;
    let cleared = 0;
    for (const seat of seats) {
      const h = ((seat.depth * size * stamp) / 80) * refill(seat, t);
      if (h < 0.3) continue;
      const u = seat.x - x,
        v = seat.y - h / 2 - y;
      const k = Math.min(1, Math.max(0, (u * dx + v * dy) / length2));
      if ((u - dx * k) ** 2 + (v - dy * k) ** 2 > radius * radius) continue;
      seat.cleared = t;
      recoveringUntil = t + bareSeconds + buildupSeconds;
      tick = -1;
      if (cleared++ % 5 === 0 && crumbs.length < 72) {
        crumbs.push({
          x: seat.x,
          y: seat.y - h * 0.55,
          born: t,
          r: Math.min(1.75, h * 0.45 + 0.25),
          vx: Math.sign(dx) * (18 + Math.random() * 42),
          vy: -12 - Math.random() * 52,
        });
      }
    }
  }
  const reset = () => {
    previous = undefined;
  };
  heading.addEventListener('pointermove', brush, { passive: true });
  heading.addEventListener('pointerdown', brush, { passive: true });
  heading.addEventListener('pointerleave', reset);
  heading.addEventListener('pointercancel', reset);
  function measure() {
    crumbs.length = 0;
    const w = heading.clientWidth,
      h = heading.clientHeight;
    seats = [];
    if (!visible) return;
    place();
    canvas.width = bank.width = 0;
    if (!w || !h || w * h > 450000) return;
    size = Math.min(6, parseFloat(getComputedStyle(heading).fontSize) * 0.157);
    seats = ledges(heading, w, h);
    canvas.width = bank.width = (w + 2 * left) * scale;
    canvas.height = bank.height = (h + top) * scale;
    canvas.style.width = canvas.width / scale + 'px';
    canvas.style.height = canvas.height / scale + 'px';
    ctx.scale(scale, scale);
    paint.scale(scale, scale);
    stamp = -1;
  }
  function place() {
    if (!visible) return;
    const rect = heading.getBoundingClientRect();
    const origin = host.getBoundingClientRect();
    canvas.style.transform = 'translate(' + (rect.left - origin.left) + 'px,' + (rect.top - origin.top) + 'px)';
  }
  const bounds = new ResizeObserver(measure);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    canvas.hidden = !visible;
    if (visible) measure();
    else canvas.width = bank.width = 0;
  });
  canvas.hidden = true;
  host.append(canvas);
  bounds.observe(heading);
  view.observe(heading);

  function draw(t: number, dark: boolean, fade: number) {
    if (!visible || !seats.length) return;
    // A thin blue-grey contact seam under translucent powder and a broken
    // rim of direct light. Cache the deposit between changes in snow depth.
    const level = Math.round(80 * Math.min(1, t / buildupSeconds) * fade);
    const nextTick = Math.floor(Math.min(t, recoveringUntil) * 3);
    if (level !== stamp || dark !== night || tick !== nextTick) {
      tick = nextTick;
      stamp = level;
      night = dark;
      paint.clearRect(0, 0, bank.width, bank.height);
      const colors = dark ? ['#62738a', '#adbed1', '#e4edf8'] : ['#8194a9', '#ccdbea', '#f7fbff'];
      // Overlapping lobes soften the raster steps of the type mask.
      for (const [layer, color] of colors.entries()) {
        paint.fillStyle = color;
        paint.beginPath();
        for (const seat of seats) {
          const { x, y, depth } = seat;
          const h = ((size * depth * level) / 80) * refill(seat, t);
          if (h < 0.25) continue;
          const grain = Math.sin(x * 726.31 + y * 17.3);
          const radius = Math.min(1.65, 0.42 + h * 0.36);
          const rx = radius * (1 - layer * 0.12);
          const ry = h * [0.49, 0.415, 0.22][layer];
          const cy = y + 0.4 - h * [0.46, 0.64, 0.87][layer] + grain * 0.13;
          paint.moveTo(x + rx, cy);
          paint.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2);
        }
        paint.fill();
      }
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = Math.min(1, fade * 3);
    ctx.drawImage(bank, 0, 0, bank.width / scale, bank.height / scale);
    ctx.fillStyle = dark ? '#dce8f7' : '#a5bcd5';
    for (let i = crumbs.length - 1; i >= 0; i--) {
      const c = crumbs[i],
        age = Math.max(0, t - c.born);
      if (age > 0.38) {
        crumbs.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = fade * (1 - (age / 0.38) ** 2);
      ctx.beginPath();
      ctx.arc(c.x + c.vx * age, c.y + c.vy * age + 245 * age * age, c.r, 0, 2 * Math.PI);
      ctx.fill();
    }
    // Stagger the final approach. A grain either packs into the cap or
    // breaks loose and accelerates down the outside of a curved stroke.
    const streams = Math.min(10, Math.ceil(seats.length / 46));
    for (let i = 0; i < streams; i++) {
      const phase = t / (2.1 + i * 0.073) + i * 0.618;
      const age = (phase - Math.floor(phase)) * (2.1 + i * 0.073) - 1.32;
      const seat = seats[(Math.floor(phase) * 137 + i * 83) % seats.length];
      const roll = Math.abs(seat.slope) > 0.4 && age > 0;
      const dt = Math.max(0, age - 0.08);
      const x =
        seat.x + (roll ? Math.sign(seat.slope) * dt * 23 : 3 * (Math.sin(Math.min(age, 0) * 3 + i) - Math.sin(i)));
      const y =
        seat.y -
        ((seat.depth * size * level) / 80) * refill(seat, t) +
        Math.min(age, 0) * 65 +
        (roll ? dt * dt * 174 : 0);
      ctx.globalAlpha = fade * Math.max(0, Math.min(1, (age + 1.32) * 3, 1 - age / (roll ? 0.48 : 0.31)));
      ctx.fillStyle = dark ? '#dae6f5' : '#adbed1';
      ctx.beginPath();
      ctx.arc(x, y, Math.min(size * 0.43, 1.1 + (i % 3) * 0.28), 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  return {
    draw,
    measure,
    place,
    canvas,
    dispose() {
      heading.removeEventListener('pointermove', brush);
      heading.removeEventListener('pointerdown', brush);
      heading.removeEventListener('pointerleave', reset);
      heading.removeEventListener('pointercancel', reset);
      bounds.disconnect();
      view.disconnect();
      canvas.remove();
    },
  };
}

export function letterSnow(host: HTMLElement) {
  const caps = new Map<HTMLElement, ReturnType<typeof cap>>();
  const main = document.querySelector('.studio > main')!;
  function sync() {
    for (const [heading, layer] of caps) {
      if (!main.contains(heading) || !layer.canvas.isConnected) {
        layer.dispose();
        caps.delete(heading);
      }
    }
    for (const heading of main.querySelectorAll<HTMLElement>(selector)) {
      if (!caps.has(heading)) caps.set(heading, cap(heading, host));
    }
  }
  const fonts = () => caps.forEach((layer) => layer.measure());
  const observer = new MutationObserver((records) => {
    for (const change of records) {
      if (change.type === 'characterData') {
        const heading = change.target.parentElement?.closest<HTMLElement>('h1,h2');
        if (heading) caps.get(heading)?.measure();
      } else if (
        [...change.addedNodes, ...change.removedNodes].some(
          (n) => n instanceof Element && (n.matches('h1,h2') || n.querySelector('h1,h2')),
        )
      ) {
        sync();
        break;
      }
    }
  });
  const place = () => caps.forEach((layer) => layer.place());
  const layout = new ResizeObserver(place);
  layout.observe(main);
  window.addEventListener('resize', place);
  main.addEventListener('animationend', place);
  sync();
  observer.observe(main, { subtree: true, childList: true, characterData: true });
  document.fonts.addEventListener('loadingdone', fonts);
  return {
    draw(t: number, dark: boolean, fade: number) {
      caps.forEach((layer) => layer.draw(t, dark, fade));
    },
    dispose() {
      window.removeEventListener('resize', place);
      main.removeEventListener('animationend', place);
      layout.disconnect();
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', fonts);
      caps.forEach((layer) => layer.dispose());
    },
  };
}
