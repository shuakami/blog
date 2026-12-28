// Lake shore, late July, 2pm. An ink-blue cat waits for a vermilion local train.
// White towers of cloud, ultramarine hills, a turquoise lake, lime grass, daisies.
// The rail wheels meet y=175, piers descend into water, paws and tail touch the
// sunlit bank. One clock drives the scarf, glints, train, wind and paper gliders.
type Point = [number, number];
export type Touch = { x: number; y: number; at: number; water: boolean };
const { round: R, floor: F, sin: S, cos: C, PI, abs: A, max, min } = Math;
const ink = '#142044';
const paper = '#fffef4';
const mod = (n: number, w: number) => ((n % w) + w) % w;

export function lake(canvas: HTMLCanvasElement, aspect: number) {
  const scarf = getComputedStyle(canvas).getPropertyValue('--scarf').trim();
  const highlight = scarf ? `color-mix(in srgb, ${scarf} 55%, white)` : '#ff9e32';
  const fold = scarf ? `color-mix(in srgb, ${scarf} 85%, #142044)` : '#ed3625';
  const w = (canvas.width = max(154, min(880, R(312 * aspect)))),
    h = (canvas.height = 312);
  const layer = () => {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    return el;
  };
  let seed = 703;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const pick = (a: string[]) => a[F(rand() * a.length)];
  const sky = layer(),
    shore = layer(),
    grass = layer();
  const ctx = canvas.getContext('2d', { alpha: false })!;
  let c = sky.getContext('2d')!;
  function rect(x: number, y: number, b: number, d: number, col: string | CanvasGradient) {
    c.fillStyle = col;
    c.fillRect(R(x), R(y), R(b), R(d));
  }
  function line(x: number, y: number, u: number, v: number, col: string) {
    const n = max(A(R(u) - R(x)), A(R(v) - R(y)), 1);
    for (let i = 0; i <= n; i++) rect(x + ((u - x) * i) / n, y + ((v - y) * i) / n, 1, 1, col);
  }
  function dot(x: number, y: number, r: number, ry: number, col: string) {
    for (let i = -F(ry); i <= ry; i++) {
      const b = R(r * Math.sqrt(1 - (i / ry) ** 2));
      rect(x - b, y + i, 2 * b + 1, 1, col);
    }
  }
  function gradient(top: number, bottom: number, colors: string[]) {
    const g = c.createLinearGradient(0, top, 0, bottom);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    rect(0, top, w, bottom - top, g);
  }
  gradient(0, 195, ['#174bca', '#147fea', '#38baff', '#81e4fc', '#fffed3']);
  const halo = c.createRadialGradient(w * 0.16, 42, 3, w * 0.16, 42, 112);
  halo.addColorStop(0, '#fffcd1cc');
  halo.addColorStop(1, '#c5fcff00');
  rect(0, 0, w, 172, halo);
  dot(w * 0.16, 42, 8, 8, paper);
  // Thin ice clouds and a far-away jet trail
  for (let i = 0; i < 95; i++) {
    const x = rand() * w,
      y = 75 + rand() * 75;
    for (let j = 0; j < 9; j++) rect(x + rand() * 53, y - rand() * 3, rand() * 20, 1, '#f2ffff32');
  }
  for (let i = 0; i < w * 0.365; i++) {
    const x = w * 0.02 + i,
      y = 104 - (i * 105) / (w * 0.55);
    rect(x, y, 1, 1, '#f5ffffbc');
    if (i < w * 0.28) rect(x, y + 1 + rand(), 1, 1, '#ffffff68');
  }
  const jetX = w * 0.385,
    jetY = 34;
  rect(jetX, jetY, 6, 1, paper);
  rect(jetX + 3, jetY - 1, 5, 1, paper);
  line(jetX + 3, jetY, jetX + 1, jetY - 2, paper);
  line(jetX + 4, jetY, jetX + 3, jetY + 3, paper);
  // Build rounded cloud towers from banks of overlapping, self-shadowing lobes.
  function cloud(cx: number, base: number, s: number) {
    const tones = ['#80aff4', '#a4cbff', '#c3e3ff', '#e4f6ff', '#fffef9'];
    function puff(x: number, y: number, r: number, flat: number, lit: number) {
      const lobes = Array.from({ length: 21 }, (_, i) => {
        const a = (2 * PI * i) / 21,
          dist = r * (0.67 + 0.23 * rand());
        return [x + dist * C(a), y + flat * dist * S(a), r * (0.15 + 0.22 * rand())];
      });
      lobes.unshift([x, y, r * 0.93]);
      for (let k = 0; k < 5; k++) {
        for (const [u, v, b] of lobes) {
          const depth = (v - y + (u - x) * 0.52) / (flat * r);
          const f = k === 0 ? 1 : max(0, 1 - k * 0.163 * max(0.13, depth + lit + 0.33));
          if (f * b < 0.78) continue;
          dot(u - k * r * 0.048, v - k * r * 0.071, b * f, max(0.75, b * flat * f), tones[k]);
        }
      }
    }
    const p = (x: number, y: number, r: number, flat = 1, lit = 0.64) =>
      puff(cx + x * s, base - y * s, r * s, flat, lit);
    p(5, 15, 115, 0.21, 1.3);
    p(-12, 50, 58, 0.72);
    p(7, 82, 39, 0.94, 0.32);
    p(-21, 96, 24, 1, 0.38);
    p(-42, 72, 21, 0.86, 0.4);
    p(41, 64, 28);
    p(59, 42, 23);
    p(-60, 39, 34, 0.95);
    p(-89, 26, 27, 0.7);
    p(6, 47, 36, 0.83, 0.65);
    p(-30, 31, 31, 0.86, 0.9);
    p(38, 27, 26, 0.84, 1);
    p(86, 24, 32, 0.56, 0.73);
    p(-116, 10, 29, 0.53);
    p(0, 8, 84, 0.18, 1.3);
    p(112, 11, 21, 0.68, 0.9);
    for (let i = 0; i < 46; i++) {
      const off = rand() * 245 - 120;
      p(off, 8 + rand() * (1 - A(off) / 140) * 28, 3 + rand() * 9, 0.4 + rand() * 0.24, rand());
    }
  }
  cloud(w * 0.34, 162, 0.34);
  cloud(w * 0.03, 161, 0.65);
  cloud(w * 0.98, 158, 0.72);
  cloud(w * 0.74, 162, w < 260 ? 0.83 : 1.08);
  cloud(w * 0.48, 164, 0.38);
  c = shore.getContext('2d')!;
  const waterline = 185;
  for (let band = 0; band < 3; band++) {
    let noise = 0;
    for (let x = 0; x < w; x++) {
      noise = noise * 0.91 + rand() * 2 - 1;
      const a = x / w;
      const y = R(
        147 +
          band * 10 +
          noise +
          S(a * 12 + 2 * band) * 9 +
          S(a * 25 + 1.4 * band) * 4 +
          S(a * 51) * 1.5 +
          12 * S(a * PI),
      );
      rect(x, y, 1, waterline - y, ['#81baf3', '#568cd7', '#3776ae'][band]);
      if (band === 2) {
        rect(x, y, 1, rand() * 4 + 2, '#48aaa9');
        rect(x, y + 3, 1, rand() * 7, '#3695a6');
      }
    }
  }
  for (let i = 0; i < w * 0.68; i++) {
    const x = rand() * w,
      y = 175 + rand() * 9,
      b = 2 + rand() * 6;
    if (rand() < 0.42) {
      dot(x, y, rand() * 3 + 1, rand() * 7 + 1, pick(['#2c7195', '#36799b', '#2d96a3']));
      continue;
    }
    rect(x, y, b, 185 - y, pick(['#b3cce9', '#f7f2cd', '#86afdc']));
    rect(x + b * 0.6, y, b * 0.4, 185 - y, '#6492bf');
    rect(x - 1, y - 1, b + 1, 1, pick(['#3d6092', '#e6957d', '#5380ae']));
    rect(x + 1, y + 2, 1, 1, '#406998');
  }
  gradient(185, 270, ['#5edcec', '#21b3f3', '#1484e5', '#26cfdf', '#75f0c4']);
  for (let y = 186; y < 264; y++) {
    const t = y - 185;
    c.globalAlpha = 0.63 - t * 0.006;
    c.drawImage(shore, 0, 184 - t, w, 1, R(S(y * 0.86) * 2 + rand() * 4 - 2), y, w, 1);
    c.globalAlpha = 1;
  }
  for (let i = 0; i < w * 2; i++)
    rect(
      rand() * w,
      186 + rand() * 75,
      1 + rand() * 14,
      1,
      pick(['#68f8fa70', '#1270cd4f', '#8bfefe6f', '#4156cb32']),
    );
  // Low steel trestle, with sun on its west face and dark reflections below.
  const start = R(w * 0.45);
  for (let x = start; x < w + 35; x += 47) {
    rect(x, 177, 7, 20, '#285079');
    rect(x, 179, 2, 17, '#98a8bc');
    rect(x - 2, 178, 11, 4, '#284273');
    rect(x - 1, 195, 9, 2, '#284273');
    rect(x - 4, 197, 15, 1, '#bafcff');
    for (let y = 198; y < 215; y++) rect(x + rand() * 5 - 3, y, rand() * 8 + 2, 1, '#2774ae94');
    for (let j = 0; j < 5; j++) {
      line(x + j * 9, 177, x + j * 9 + 4, 181, '#27608c');
      line(x + j * 9 + 4, 181, x + j * 9 + 9, 177, '#27608c');
    }
  }
  rect(start, 175, w - start, 4, '#1d3867');
  rect(start, 175, w - start, 1, '#b4785a');
  rect(start, 181, w - start, 1, '#295580');
  // A wooded headland conceals the approach to the bridge.
  function grove() {
    for (let x = 0; x < start + 23; x++) {
      const y = R(138 + (17 * x) / start + 30 * max(0, (x - start) / 23) + S(x * 0.09) * 2 + S(x * 0.13) * 3);
      rect(x, y, 1, 61 - (y - 138), '#105978');
      if (x % 2 === 0)
        for (let i = 0; i < 6; i++) {
          const v = y + rand() * (195 - y);
          dot(x, v, 2 + rand() * 5, 2 + rand() * 5, pick(['#126477', '#0d526d', '#167779', '#1d8980']));
          dot(x - 2, v - 3, 2 + rand() * 4, 1 + rand() * 3, pick(['#3b9d70', '#66b752', '#229779', '#197e73']));
        }
      rect(x, 199, 1, rand() * 6 + 1, '#157088');
      rect(x, 203, 1, rand() * 4, '#20aec2');
    }
  }
  const cape = layer();
  c = cape.getContext('2d')!;
  grove();
  const catX = R(w * (w < 284 ? 0.35 : 0.32));
  function hill(x: number) {
    const u = x / w;
    return R(236 + 41 * u + 5 * S(u * 7) - max(0, u - 0.72) * 145 + 2 * S(x * 0.08));
  }
  const foot = hill(catX) + 4;
  const greens = ['#073956', '#07524c', '#077548', '#35a740', '#85cc31', '#ceeb4a', '#fff379'];
  c = grass.getContext('2d')!;
  for (let x = 0; x < w; x++) {
    const y = hill(x);
    rect(x, y, 1, h - y, '#188749');
    rect(x, y, 1, 17, '#a7dd35');
  }
  for (let i = 0; i < w * 28; i++) {
    const x = rand() * w,
      y = hill(x) + rand() * 78;
    const tone = max(0, min(5, F(5.2 - (y - hill(x)) * 0.055 + S(x * 0.078 + y * 0.17) * 1.1 + rand() * 1.8)));
    line(x, y, x + rand() * 6, y - 1 - rand() * 5, greens[tone]);
  }
  const stems = Array.from({ length: w * 3 }, () => {
    const x = rand() * w,
      y = hill(x) + rand() * (h - hill(x) + 12);
    const size = 3 + rand() * (6 + max(0, A(x / w - 0.5) - 0.25) * 97);
    const tone = min(5, max(0, F(4.9 + rand() * 2.8 - (y - hill(x)) * 0.063 - 1)));
    return { x, y, size, tone, flower: rand() < 0.108 ? pick([paper, paper, '#ffcb24', '#ffe563']) : '' };
  }).sort((a, b) => a.y - b.y);
  const glints = Array.from({ length: w }, () => [rand() * w, 188 + rand() * 80, rand() * 7]);
  c = ctx;
  c.imageSmoothingEnabled = false;
  function train(t: number) {
    const x0 = R(start - 110 + mod(w * 0.22 + (w < 248 ? 38 : 64) + t * 11, w - start + 121));
    for (let k = 0; k < 2; k++) {
      const x = x0 + 53 * k;
      rect(x - 1, 171, 54, 2, ink);
      rect(x + 2, 171, 47, 4, '#253757');
      rect(x + 7, 173, 8, 1, ink);
      rect(x + 39, 173, 8, 1, ink);
      rect(x + 1, 159, 50, 13, '#d33832');
      rect(x, 161, 52, 10, '#ff5525');
      rect(x, 162, 52, 7, '#fff4cd');
      rect(x + 2, 159, 48, 1, '#fff8df');
      rect(x + 2, 158, 48, 1, '#b1c7d5');
      rect(x + 11, 156, 9, 2, '#8299af');
      rect(x + 32, 156, 9, 2, '#8299af');
      for (let j = 0; j < 8; j++) {
        const u = x + 2 + j * 6;
        rect(u, 163, 5, 5, '#173560');
        rect(u + 1, 164, 4, 3, '#226291');
        rect(u + 1, 164, 2, 1, '#6ecdea');
        if (j == 1 || j == 6) {
          rect(u - 1, 162, 1, 10, '#c78e77');
          rect(u + 5, 162, 1, 10, '#c78e77');
        }
      }
      rect(x + 50, 161, 2, 9, '#ba3025');
      rect(x + 50, 163, 2, 5, '#142e53');
      rect(x + 50, 169, 2, 1, '#fffc95');
      line(x + 23, 158, x + 28, 153, ink);
      line(x + 28, 153, x + 24, 150, ink);
      rect(x + 21, 150, 7, 1, ink);
    }
    for (let x = start + 16; x < w + 1; x += 94) {
      rect(x, 146, 2, 30, '#304275');
      rect(x - 3, 147, 8, 1, ink);
      rect(x, 148, 2, 2, '#a7b8c6');
      line(x - 3, 149, x + 3, 153, ink);
      for (let i = 0; i < 94; i++) rect(x + i, 149 + S((i / 94) * PI) * 2, 1, 1, '#284480ba');
    }
  }
  function cat(t: number) {
    const x = catX,
      y = foot;
    dot(x, y, 20, 2, '#236441');
    const tail = R(3 * S(t * 2));
    for (let i = 0; i <= 23; i++)
      dot(x + 7 + i, y - R(1 + (1 - C((i / 23) * PI)) * 4 + S(i * 0.22) * 2 + (i / 23) * tail), 2, 2, ink);
    dot(x, y - 10, 11, 11, ink);
    rect(x - 8, y - 26, 16, 22, ink);
    dot(x, y - 27, 12, 9, ink);
    for (let i = 0; i < 10; i++) {
      rect(x - 11, y - 42 + i, i + 1, 1, ink);
      rect(x + 11 - i, y - 41 + i, i + 1, 1, ink);
    }
    line(x - 11, y - 42, x - 11, y - 29, '#656396');
    line(x - 11, y - 42, x - 5, y - 36, '#656396');
    line(x + 3, y - 35, x + 11, y - 41, '#434881');
    rect(x - 9, y - 35, 7, 1, '#474779');
    rect(x - 11, y - 28, 1, 5, '#474779');
    rect(x - 10, y - 13, 1, 8, '#464378');
    for (let i = 0; i < 27; i++) {
      const u = i / 26;
      rect(x - 6 - i, y - 20 - u * 6 + S(i * 0.27 - t * 5) * u * 3, 1, 4 - u, scarf || '#ff5322');
      rect(x - 6 - i, y - 20 - u * 6 + S(i * 0.27 - t * 5) * u * 3, 1, 1, highlight);
    }
    rect(x - 9, y - 21, 19, 4, fold);
    rect(x - 8, y - 20, 15, 2, scarf || '#ff6024');
    rect(x - 10, y - 21, 5, 4, scarf ? highlight : '#ff7c22');
  }
  function meadow(t: number) {
    c.drawImage(grass, 0, 0);
    for (const { x, y, size, tone, flower } of stems) {
      if (A(x - catX) < 32 && y < foot + 15) continue;
      const wind = S(x * 0.052 + t * 2 + y * 0.073) * 0.18 + S(t * 3.8 + y) * 0.08;
      const u = x - size * (0.29 + wind),
        v = y - size;
      line(x, y, u, v, greens[tone]);
      line(x + 1, y, u + 1, v + size * 0.45, greens[tone]);
      if (size > 10) line(x, y - 3, x + size * 0.29, y - size * 0.68, greens[max(0, tone - 1)]);
      if (flower) {
        const b = size > 12 ? 2 : 1;
        rect(u - b, v, b * 2 + 1, b, flower);
        rect(u, v - b, b, b * 2 + 1, flower);
        rect(u, v, b, 1, '#ffb523');
      }
    }
  }
  function glider(x: number, y: number, a: number, size: number) {
    function vertex(dx: number, dy: number): Point {
      return [x + size * (dx * C(a) - dy * S(a)), y + size * (dy * C(a) + dx * S(a))];
    }
    const tip = vertex(15, 0);
    for (let i = -7; i < 8; i++) {
      const v = vertex(i < 0 ? -13 + i * 0.4 : -12 + i * 0.46, i);
      line(...v, ...tip, i < -2 ? '#ffffff' : i < 1 ? '#4770b9' : i < 5 ? '#deeefd' : '#fffdf3');
    }
    line(...vertex(-14, -7), ...tip, paper);
  }
  function play(t: number, touches: Touch[] = []) {
    c.drawImage(sky, 0, 0);
    for (let i = 0; i < 5; i++) {
      const x = mod(w * 0.35 + i * 17 + t * 5, w + 110) - 24,
        y = 87 + S(t * 0.7 + i) * 5 + S(i * 5) * 9;
      const dy = 2 * S(t * 3.6 + i);
      line(x, y, x - 3, y - 1 - dy, '#29558a');
      line(x, y, x + 3, y - 1 - dy, '#29558a');
    }
    c.drawImage(shore, 0, 0);
    for (const [x, y, a] of glints) {
      const l = S(a * 46 + t * 2.4 + y * 0.3),
        u = x + S(t + a) * 3;
      if (l > 0.21) rect(u, y, 1 + a * 0.72, 1, l > 0.82 ? '#fafff6' : '#77ffef');
      if (l > 0.995 && a > 5) {
        rect(u + 1, y - 2, 1, 5, paper);
        rect(u - 1, y, 5, 1, paper);
      }
    }
    train(t);
    c.drawImage(cape, 0, 0);
    for (const hit of touches) {
      const d = t - hit.at;
      if (hit.water && d < 2) {
        c.globalAlpha = 1 - d / 2;
        for (let i = 0; i < 3; i++) {
          const r = (d - i * 0.22) * 19;
          if (r > 0)
            for (let j = 0; j < 130; j++) rect(hit.x + C(j * 0.05) * r, hit.y + S(j * 0.05) * r * 0.25, 2, 1, paper);
        }
        c.globalAlpha = 1;
      }
    }
    meadow(t);
    for (let i = 0; i < 29; i++) {
      const x = mod(i * 161 - t * (8 + (i % 9)), w),
        y = 220 + S(t * 1.6 + i * 4) * 9 + C(i * 37) * 44;
      rect(x, y, 1 + (i % 3), 1, i % 3 ? '#ffffcd' : '#fbef65');
    }
    cat(t);
    for (const hit of touches) {
      const d = t - hit.at;
      if (hit.water || d >= 5) continue;
      const dir = hit.x > w * 0.52 ? -1 : 1;
      const path = (u: number): Point => [
        hit.x + dir * u * (w * 0.26) + S(u * 4) * 6,
        hit.y - (hit.y - 48) * (1 - Math.exp(-u * 1.85)) - S(u * 4) * 16,
      ];
      for (let i = 0; i < 36; i++) {
        if (d - i * 0.018 < 0) break;
        c.globalAlpha = 1 - i / 36;
        rect(...path(d - i * 0.018), 2, 1, paper);
      }
      c.globalAlpha = 1;
      const [x, y] = path(d),
        [xx, yy] = path(d + 0.01);
      glider(x, y, Math.atan2(yy - y, xx - x), min(1, 0.32 + d * 4) / (1 + d * 0.37));
    }
  }
  return { play, w, h };
}
