// A cobalt afternoon above the coast. The ink cat plants its forepaws
// on the near fold of a paper glider, scarf blowing out behind it. Two
// banks of clouds, a looping flight path, the plane and the wordmark.
// After next build, run node scripts/social-card.mjs with sharp and Playwright.
import sharp from 'sharp';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync, readdirSync } from 'node:fs';
const width = 2400,
  height = 1260,
  tau = Math.PI * 2;
const { hypot, exp, sin, cos, floor, max, min, abs, sqrt, pow } = Math;
const clamp = (x) => min(1, max(0, x));
const mix = (a, b, u) => a + (b - a) * u;
const smooth = (t) => (3 - 2 * t) * t * t;
const ramp = (a, b, x) => smooth(clamp((x - a) / (b - a)));
let seed = 1948;
const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
const noise = Float32Array.from({ length: 256 * 256 }, () => random() - 0.5);
const at = (i, j) => noise[(i & 255) + ((j & 255) << 8)];
function n(x, y) {
  const i = floor(x),
    j = floor(y),
    u = smooth(x - i),
    v = smooth(y - j);
  return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
}
function fbm(x, y, count = 6) {
  let a = 0,
    w = 1;
  for (let i = 0; i < count; i++) {
    a += w * n(x, y);
    w *= 0.535;
    [x, y] = [x * 1.67 + y * 1.23 + 3.9, y * 1.67 - x * 1.23 + 21];
  }
  return a;
}
const colors = (a, b, u) => a.map((c, k) => mix(c, b[k], clamp(u)));
const screen = (x, y, p = 6) =>
  0.5 + 0.25 * (cos((tau * (0.93 * x + 0.368 * y)) / p) + cos((tau * (0.93 * y - 0.368 * x)) / p));
async function print(shader, grain = 6) {
  const pixels = Buffer.alloc(width * height * 3);
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++) {
      const rgb = shader((i * 3) / width, j / height, i, j);
      const g = (random() + random() - 1) * grain;
      for (let c = 0; c < 3; c++)
        pixels[(j * width + i) * 3 + c] = Math.round(255 * clamp((rgb[c] + g) / 255));
    }
  return sharp(pixels, { raw: { width, height, channels: 3 } })
    .png()
    .toBuffer();
}

// Accumulate a soft height field from lobes of cloud at different depths.
// Distort it before shading so the rim breaks into small sunlit turrets.
function clouds(centres) {
  const spheres = [];
  for (const [x, y, r] of centres) {
    spheres.push([x, y, r]);
    for (let k = 0; k < 12; k++) {
      let t = random() * tau,
        a = r * (0.55 + random() * 0.4);
      spheres.push([x + cos(t) * a, y + sin(t) * a, r * (0.09 + random() * 0.24)]);
    }
  }
  const field = new Float32Array(width * height);
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++) {
      const x = (i * 3) / width,
        y = (j / height - 0.26) / 0.74;
      if (y < 0.18) continue;
      const u = x + fbm(x * 10, y * 10) * 0.065 + fbm(50 * x, 50 * y, 4) * 0.017;
      const v = y + fbm(10 * x + 70, y * 10) * 0.076 + fbm(55 * x + 7, 55 * y, 4) * 0.016;
      let z = 0;
      for (const [cx, cy, r] of spheres) {
        const d = u - cx;
        if (d > r || d < -r) continue;
        const h = r * r - d * d - (v - cy) * (v - cy);
        if (h > 0) z = max(z, Math.sqrt(h) * 0.7 + r * 0.12);
      }
      if (z > 0) field[j * width + i] = z + 0.035 * fbm(21 * u, 21 * v);
    }
  return field;
}
const high = clouds([
  [0.42, 1.16, 0.235],
  [0.78, 1.14, 0.29],
  [1.04, 0.96, 0.21],
  [1.22, 0.96, 0.26],
  [1.3, 0.755, 0.315],
  [1.64, 0.97, 0.35],
  [1.98, 1.16, 0.27],
  [2.27, 1.15, 0.265],
  [2.58, 0.96, 0.23],
  [2.96, 0.89, 0.46],
  [3.06, 0.67, 0.27],
]);
const low = clouds([
  [-0.08, 1.11, 0.38],
  [0.28, 1.21, 0.32],
  [1.06, 1.12, 0.23],
  [1.36, 1.22, 0.25],
  [1.6, 1.2, 0.32],
  [1.98, 1.08, 0.29],
  [2.15, 1.22, 0.29],
  [2.5, 1.2, 0.33],
  [2.85, 1.06, 0.3],
]);
const sky = await print((x, y, i, j) => {
  let light = 0.018 + 0.135 * y * y + 0.034 * fbm(1.8 * x, y * 2.2);
  const q = j * width + i;
  const f = low[q] ? low : high;
  if (f[q]) {
    const tap = (dx, dy) => f[max(0, j + dy) * width + min(width - 1, max(0, i + dx))];
    const h = f[q];
    let shadow = 0;
    for (let k = 2; k < 210; k *= 2) shadow = max(shadow, (tap(k / 2, -k) - h) / (k / height + 0.075));
    const normal = (h - tap(5, -9)) * 14;
    light =
      0.84 - shadow * 0.5 + normal * 0.59 - 0.49 * ramp(0.46, 1.17, y) + 0.28 * (1 - ramp(0, 0.13, h));
    if (f === low) light += 0.05;
  }
  const ink = clamp(light);
  const tone = mix(ink, ramp(ink + 0.095, ink - 0.095, screen(i, j, 8.5)), 0.53);
  return colors(colors([17, 66, 194], [83, 149, 241], y * 0.7 + 0.08 * x), [255, 254, 246], tone);
}, 19);

const dir = '.next/static';
const css = readdirSync(dir + '/chunks')
  .filter((f) => f.endsWith('.css'))
  .map((f) => readFileSync(dir + '/chunks/' + f, 'utf8'))
  .join('');
const face = css.match(
  /@font-face\{font-family:Inter;font-style:normal;[^}]*?src:url\(\.\.\/media\/([^)]+)\)[^}]*unicode-range:U\+\?\?/,
);
const font = readFileSync(dir + '/media/' + face[1]).toString('base64');
const star = (x, y, z) =>
  `<path transform="translate(${x} ${y}) scale(${z})" fill="#fff" d="M-1 -7H1V-3H3V-1H7V1H3V3H1V7H-1V3H-3V1H-7V-1H-3V-3H-1Z"/>`;
const art = `<!doctype html><style>
@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font});font-weight:100 900}
body{margin:0;overflow:hidden;background:#214bc5 url(data:image/png;base64,${sky.toString('base64')}) 0 0/cover;color:white;font-family:Inter,sans-serif}
svg{display:block}
h1,p{position:absolute;margin:0}
h1{left:53px;top:38px;font-size:152px;line-height:1;letter-spacing:-.062em;font-weight:590;font-optical-sizing:auto}
p{left:63px;top:192px;font-size:32px;font-weight:450;letter-spacing:-.045em}
</style>
<h1>Shuakami</h1><p>sdjz.wiki</p>
<svg viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id="far" x2=".3" y2="1"><stop stop-color="#f9fcff"/><stop offset=".75" stop-color="#c0d9ff"/><stop offset="1" stop-color="#adcdfd"/></linearGradient>
  <linearGradient id="side" x2="1" y2=".5"><stop stop-color="#7aabf8"/><stop offset="1" stop-color="#e6f4ff"/></linearGradient>
  <linearGradient id="sheet" x1=".2" y1=".95" x2=".65" y2="0"><stop stop-color="#deecff"/><stop offset=".56" stop-color="#fffdfa"/></linearGradient>
  <pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(22)"><circle cx="2" cy="2" r=".87" fill="#1539ae"/></pattern>
 </defs>
 <path d="M-15 371 C134 273 161 466 319 410 C468 357 380 241 327 295 C264 359 470 378 688 316" stroke="#fff" opacity=".88" stroke-width="2.3" stroke-dasharray="9 9" fill="none"/>
 ${[
   [255, 288, 0.85],
   [534, 314, 0.7],
   [1050, 119, 1.24],
   [1104, 364, 1],
   [721, 194, 0.63],
   [153, 424, 0.65],
   [965, 490, 0.78],
 ]
   .map((a) => star(...a))
   .join('')}
 <g transform="rotate(-5 840 300)">
  <!-- Paper, rear wing and folded keel -->
  <path d="M625 280L1127 228L755 365Z" fill="url(#far)"/>
  <path d="M625 280L1127 228L705 298Z" fill="#fffdf6"/>
  <path d="M666 307L1127 228L755 365Z" fill="url(#dots)" opacity=".64"/>
  <path d="M749 343L1127 228L768 423Z" fill="url(#side)"/>
  <path d="M749 343L1127 228L768 423Z" fill="url(#dots)" opacity=".75"/>
  <path d="M768 423L1127 228L827 344Z" fill="#194cac"/>
  <!-- The tail, the windward ear, and the bent hind feet. -->
  <g transform="translate(745 208) scale(4.5)" fill="#0d1833">
    <path d="M10 23H5V21H1V19H-3V21H-1V23H1V24H5V26H10Z"/>
    <path d="M7 28V22H9V19H13V17H22V19H24V21H26V24H23V26H20V28Z"/>
    <path d="M11 17H9V11H11V2H13V4H15V6H22V4H24V2H26V10H28V16H26V18H24V20H13V18H11Z"/>
    <path fill="#304069" d="M12 6V4H13V6H14V8H12ZM24 6V5H25V9H23V6Z"/>
    <path fill="#ffe68a" d="M15 11H17V14H15ZM23 11H25V14H23Z"/>
    <path fill="#f6ae93" d="M19 14H21V15H19Z"/>
    <!-- The scarf breaks into the square pixels of the site's cat. -->
    <path fill="#b83030" d="M12 20H6V19H2V18H-3V19H-7V17H-4V16H3V17H7V18H12Z"/>
    <path fill="#ff5836" d="M12 18H24V20H11V19H7V17H3V14H-4V13H-9V14H-13V12H-10V11H-3V12H4V13H6V15H9V17H12Z"/>
    <path fill="#ff9667" d="M14 18H23V19H14Z"/>
  </g>
  <!-- Near wing in front of the haunches. -->
  <path d="M749 343L1127 228L854 450Z" fill="url(#sheet)"/>
  <path d="M812 365L848 352L853 356L817 370Z M823 376L859 362L864 366L828 381Z" fill="#377adc"/>
  <path d="M749 343L1127 228L756 349Z" fill="white"/>
  <path d="M854 450L1127 228L863 434Z" fill="#b9d4fc"/>
  <path fill="#0d1833" transform="translate(745 208) scale(4.5)" d="M16 22H19V26H20V28H16ZM23 21H26V22H27V24H28V26H24V24H23Z"/>
 </g>
</svg>`;
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--disable-dev-shm-usage'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
  await page.setContent(art);
  await page.evaluate(() => document.fonts.ready);
  const frame = await page.screenshot();
  await sharp(frame)
    .resize(1200, 630)
    .jpeg({ quality: 94, chromaSubsampling: '4:4:4', mozjpeg: true })
    .toFile('public/shuakami-social.jpg');
} finally {
  await browser.close();
}
