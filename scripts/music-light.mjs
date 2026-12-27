// Project a narrow window through fluted glass onto the listening room.
// The lens and diffuser are fixed. The current sleeve supplies the colour at runtime.
// Run from blog/ with node scripts/music-light.mjs to regenerate the alpha mask.
import sharp from 'sharp';
const w = 1536,
  h = 864;
const energy = new Float32Array(w * h);
let seed = 802;
const rand = () => (seed = Math.imul(48271, seed) >>> 0) / 4294967296;
const gaussian = (x) => Math.exp(-x * x * 0.5);
const { sin, atan, asin, tan } = Math;
// For a small rectangular light, integrate over aperture, incident angle and
// height. Refract each ray out of a rippled glass surface (index 1.51) to air.
// Work in screen widths. Neighbouring rays bunch together at the caustics.
function project(center, aperture, slant, spread, phase, power) {
  for (let i = 0; i < 15000; i++) {
    const u = rand() * 2 - 1;
    const weight = gaussian(u * 2.2) * power;
    const angle = (rand() + rand() - 1) * 0.043;
    const freq = 6.7 * u + phase;
    const fine = sin(43 * u + phase) * 0.012 + sin(89 * u) * 0.008;
    for (let j = 0; j < 640; j++) {
      const y = (j + rand()) / h;
      const slope =
        0.25 * sin(freq - 3.97 * y) + 0.092 * sin(2.37 * freq + 3 * y) + fine + 0.049 * sin(4 * freq - 1.7 * y);
      const normal = atan(slope);
      const out = normal + asin(1.51 * sin(angle - normal));
      const x = center + u * (aperture + y * spread) + slant * y + (0.35 + y * 0.38) * tan(out);
      const a = (x * w) | 0;
      if (a < 0 || a >= w) continue;
      energy[j * w + a] += weight * (1 - y / 0.75) ** 2;
    }
  }
}
project(0.382, 0.19, -0.73, 0.45, 1.57, 1.1);
project(0.88, 0.22, -0.325, 0.28, 3.32, 0.48);
const density = Buffer.alloc(w * h);
for (let i = 0; i < density.length; i++) density[i] = Math.round(255 * (1 - Math.exp(-energy[i] / 26)));
const base = sharp(density, { raw: { width: w, height: h, channels: 1 } });
const defocus = (radius) => base.clone().blur(radius).greyscale().raw().toBuffer();
const [sharpEdge, body, bloom] = await Promise.all([defocus(2.2), defocus(12), defocus(54)]);
const mask = Buffer.alloc(w * h * 4, 255);
for (let i = 0; i < w * h; i++) {
  const value = sharpEdge[i] * 0.53 + body[i] * 0.57 + bloom[i] * 0.72;
  mask[i * 4 + 3] = Math.min(255, Math.round(value + rand() * 0.45));
}
await sharp(mask, { raw: { width: w, height: h, channels: 4 } })
  .webp({ lossless: true, effort: 5 })
  .toFile('public/music/refraction.webp');
