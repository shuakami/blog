// Project the soft light on the Tracks wall through a curved pane.
// Trace three wavelengths through the exit face. Regenerate from the
// project root with node scripts/music-optics.mjs.
import sharp from 'sharp';

const { sin, atan, asin, tan, exp, PI } = Math;
let seed = 1670829897;
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;

async function render() {
  const width = 1680;
  const height = 1120;
  const energy = new Float32Array(width * height * 3);
  const samples = 14560;
  const ior = [1.508, 1.517, 1.533];
  for (let j = 0; j < height; j++) {
    const y = (j + 0.5) / height;
    const d = 0.37 + y * 0.24;
    const drop = (1 - y ** 1.65) ** 2;
    for (let k = 0; k < samples; k++) {
      const u = (k + rand()) / samples;
      // The pinched flutes rotate along the height of the pane.
      const a = 4 * PI * u;
      const slope =
        0.21 * sin(a + 2.6 * y) + 0.135 * sin(2.46 * a + 1.3 * y) + 0.042 * sin(5.75 * a - y);
      const normal = atan(slope);
      const incident = (rand() + rand() - 1) * (0.008 + 0.022 * y);
      const aperture = -0.04 + u * (0.46 + 0.36 * y);
      const origin = aperture + 0.064 - 0.59 * y + 0.40 * y * y;
      const intensity = drop * exp(-((u - 0.52) ** 2) * 8);
      for (let c = 0; c < 3; c++) {
        const transmitted = normal + asin(ior[c] * sin(incident - normal));
        const x = (origin + d * tan(transmitted)) * width;
        if (x < 0 || x >= width - 1) continue;
        const p = (j * width + Math.floor(x)) * 3 + c;
        const fraction = x % 1;
        energy[p] += intensity * (1 - fraction);
        energy[p + 3] += intensity * fraction;
      }
    }
  }
  const rgb = Buffer.from(energy.map(e => Math.round(255 * (1 - exp(-e / 47)))));
  const raw = { width, height, channels: 3 };
  const source = sharp(rgb, { raw });
  const blur = radius => source.clone().blur(radius).raw().toBuffer();
  const [focus, penumbra, haze] = await Promise.all([blur(1.85), blur(10), blur(46)]);
  for (let i = 0; i < rgb.length; i++) {
    const x = (i / 3) % width / width;
    const fade = Math.min(1, (0.75 - x) / 0.23);
    rgb[i] = Math.max(0, Math.min(255, Math.round((0.85 * focus[i] + 0.38 * penumbra[i] + 0.66 * haze[i]) * fade)));
  }
  await sharp(rgb, { raw }).webp({ quality: 96, smartSubsample: true })
    .toFile('public/music/arc.webp');
}
await render();
