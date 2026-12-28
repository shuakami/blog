// A March willow shoot lit through the crown, and a Japanese maple in
// October. The leaf stalk starts at (256,502). Branching veins run to
// the teeth of each blade. Bake pigment, veins and relief into RGB.
export function randomStream(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// Vary the pigment in patches at several scales. Interpolating small
// noise fields avoids per-pixel trig during page entry.
function mottling(random: () => number) {
  const field = new Float32Array(512 * 512);
  for (const period of [64, 24, 9, 3]) {
    const stride = Math.ceil(512 / period) + 1;
    const grid = Float32Array.from({ length: stride * stride }, () => random() - 0.5);
    for (let y = 0; y < 512; y++) {
      const v = (y % period) / period;
      const row = Math.floor(y / period) * stride;
      for (let x = 0; x < 512; x++) {
        const u = (x % period) / period;
        const i = row + Math.floor(x / period);
        const a = grid[i] + u * (grid[i + 1] - grid[i]);
        const b = grid[i + stride] + u * (grid[i + stride + 1] - grid[i + stride]);
        field[512 * y + x] += a + v * (b - a);
      }
    }
  }
  return field;
}

export function leafMaterial(maple: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const rng = randomStream(319);
  const joint = maple ? 296 : 449;
  ctx.translate(256, joint);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(maple ? -41 : 4, (502 - joint) * 0.52, maple ? 17 : 0, 502 - joint);
  ctx.lineWidth = maple ? 5 : 6;
  ctx.strokeStyle = '#430873';
  ctx.stroke();
  ctx.lineWidth = 1.7;
  ctx.strokeStyle = '#b54e91';
  ctx.stroke();

  function blade(angle: number, length: number, breadth: number, bend: number, teeth: number) {
    ctx.save();
    ctx.rotate(angle);
    const spine = (u: number) => bend * u * (1.94 - u) + breadth * 0.075 * Math.sin(u * 6.28);
    const width = (u: number) =>
      breadth *
      Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.84) *
      (1.51 - 1.14 * u) *
      (1 + 0.045 * Math.sin(u * 11.6 + angle));
    const path = new Path2D();
    path.moveTo(0, 0);
    const veins: number[][] = [];
    for (const sign of [1, -1]) {
      const points = [[0, 0]];
      const lean = 1 + sign * (0.09 * Math.sin(3 * angle) + 0.04);
      for (let i = 1; i < teeth; i++) {
        const u = (i + rng() * 0.5 - 0.25) / teeth;
        const w = width(u) * lean;
        const barb = maple ? 0.064 + rng() * 0.178 : 0.022 + rng() * 0.062;
        const x = spine(u) + sign * w * (1 + barb);
        const y = -length * (u + (maple ? 0.77 : 0.35) / teeth);
        points.push([x, y], [spine(u) + sign * w * 0.96, -length * u]);
        if (maple || i % 2 === 0) {
          const v = Math.max(0, u * (maple ? 0.82 : 0.89) - 0.08 + rng() * 0.027);
          veins.push([spine(v), -length * v, x, y, u]);
        }
      }
      points.push([spine(1), -length]);
      for (const [x, y] of sign > 0 ? points : points.reverse()) path.lineTo(x, y);
    }
    path.closePath();
    const fill = ctx.createLinearGradient(0, 0, 0, -length);
    fill.addColorStop(0, '#550071');
    fill.addColorStop(0.32, '#84008e');
    fill.addColorStop(0.76, '#b90078');
    fill.addColorStop(1, '#e50068');
    ctx.fillStyle = fill;
    ctx.fill(path);
    ctx.strokeStyle = '#e25a64a6';
    ctx.lineWidth = 2;
    ctx.stroke(path);
    ctx.clip(path);
    // A shallow keel and tiny ridges between adjacent vein pairs.
    for (let i = 0; i < length; i++) {
      const x = spine(i / length);
      const cross = ctx.createLinearGradient(x - breadth, 0, x + breadth, 0);
      cross.addColorStop(0, '#e1006b66');
      cross.addColorStop(0.46, '#cf00be55');
      cross.addColorStop(0.51, '#18005085');
      cross.addColorStop(0.95, '#6300a123');
      ctx.fillStyle = cross;
      ctx.fillRect(-180, -i - 1, 360, 1);
    }
    for (const [x, y, tx, ty, u] of veins) {
      const vein = new Path2D();
      const dx = tx - x,
        dy = ty - y;
      vein.moveTo(x, y);
      vein.quadraticCurveTo(x + 0.76 * dx, y + 0.3 * dy, tx, ty);
      ctx.lineWidth = (maple ? 5 : 9) * (1 - u * 0.6);
      ctx.strokeStyle = '#36004144';
      ctx.stroke(vein);
      ctx.lineWidth = (maple ? 1.6 : 2.7) * (1 - u * 0.54);
      ctx.strokeStyle = '#ccb4caaa';
      ctx.stroke(vein);
      for (let j = 1; j <= 6; j++) {
        const v = j / 7;
        const sx = x + dx * v * (1.52 - 0.52 * v),
          sy = y + dy * v * (0.6 + 0.4 * v);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + 0.04 * dx, sy - 5, sx + 0.21 * dx, sy - 7 - rng() * 10);
        ctx.lineWidth = maple ? 0.78 : 1.23;
        ctx.strokeStyle = '#c6ada566';
        ctx.stroke();
      }
    }
    for (let i = 0; i < 32; i++) {
      ctx.beginPath();
      ctx.moveTo(spine(i / 32), (-length * i) / 32);
      ctx.lineTo(spine((i + 1) / 32), (-length * (i + 1)) / 32);
      ctx.lineWidth = (maple ? 4.2 : 6) * (1 - i / 38);
      ctx.strokeStyle = '#e5f5e2';
      ctx.stroke();
    }
    ctx.restore();
  }
  if (maple) {
    blade(-1.99, 128, 30, -13, 9);
    blade(2.07, 119, 28, 14, 8);
    blade(-1.35, 221, 43, -15, 13);
    blade(1.38, 230, 45, 10, 15);
    blade(-0.663, 273, 48, -7, 17);
    blade(0.71, 257, 47, 8, 16);
    blade(0.041, 284, 50, -18, 19);
  } else {
    blade(0, 429, 74, 56, 33);
  }
  const image = ctx.getImageData(0, 0, 512, 512);
  const pixels = image.data;
  const noise = mottling(rng);
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const fleck = noise[i / 4];
    const grain = rng() - 0.5;
    pixels[i] += fleck * (maple ? 59 : 40) + grain * 36 - (fleck < -0.99 ? 46 : 0);
    pixels[i + 2] += fleck * 19 + grain * 24;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

// Two depths of defocused sun through the same tree, with broken gaps
// between sprays rather than a mirrored vignette around the page.
export function canopy() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext('2d')!;
  const rng = randomStream(29);
  for (let i = 0; i < 48; i++) {
    const x = 1024 - 490 * rng(),
      y = rng() ** 2 * 490;
    if (x < 670 + y * 0.68) continue;
    const tilt = 2.4 + rng() * 1.3;
    for (let n = 0; n < 15; n++) {
      const length = rng() * 170;
      const a = tilt + (rng() - 0.5) * 2.5;
      ctx.globalAlpha = 0.35 + 0.6 * rng();
      ctx.beginPath();
      ctx.ellipse(
        x + Math.cos(a) * length,
        y + Math.sin(a) * length,
        17 + rng() * 28,
        4 + rng() * 8,
        a,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
  const blurred = document.createElement('canvas');
  blurred.width = c.width;
  blurred.height = c.height;
  const pen = blurred.getContext('2d')!;
  pen.filter = 'blur(7px)';
  pen.drawImage(c, 0, 0);
  return blurred;
}
