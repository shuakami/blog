// At the tip of each spring twig the petiole meets the branch at (256,502).
// A maple has five serrated lobes radiating from one junction and a curved
// stalk. Bake veins, pigment and surface variation before the wind starts.
export function randomStream(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

export function leafMaterial(maple: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const random = randomStream(19);
  const joint = maple ? 326 : 426;
  ctx.translate(256, joint);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(maple ? 29 : -5, (502 - joint) * 0.53, maple ? -23 : 0, 502 - joint);
  ctx.strokeStyle = '#280909';
  ctx.lineWidth = maple ? 5 : 7;
  ctx.stroke();

  function lobe(angle: number, length: number, breadth: number, teeth: number) {
    const lean = (random() - 0.5) * length * 0.13;
    const spine = (s: number) => lean * s * s;
    const width = (s: number) =>
      breadth * Math.pow(Math.max(0, Math.sin(Math.PI * s)), 0.81) * (1.26 - 0.69 * s);
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (const sign of [1, -1]) {
      for (let step = 0; step < teeth; step++) {
        const i = sign === 1 ? step : teeth - 1 - step;
        const u = i / teeth,
          v = (i + 1) / teeth;
        const middle = (u + v) * 0.5;
        const barb = maple ? 1.08 + random() * 0.35 : 1.018 + random() * 0.045;
        ctx.lineTo(
          spine(middle) + sign * width(middle) * barb,
          -length * (middle + (maple ? 0.67 : 0.18) / teeth),
        );
        const end = sign === 1 ? v : u;
        ctx.lineTo(spine(end) + sign * width(end), -length * end);
      }
    }
    ctx.closePath();
    const color = ctx.createLinearGradient(0, 0, 0, -length);
    color.addColorStop(0, '#700000');
    color.addColorStop(0.48, '#ab0000');
    color.addColorStop(1, '#fc0000');
    ctx.fillStyle = color;
    ctx.fill();
    ctx.clip();
    // Opposite slopes of the midrib catch different amounts of light.
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(0, -length * 0.5, lean, -length);
    ctx.lineTo(-breadth * 2, -length);
    ctx.lineTo(-breadth * 2, 0);
    ctx.fillStyle = '#30000044';
    ctx.fill();
    for (const sign of [-1, 1]) {
      const rows = maple ? 12 : 18;
      for (let i = 1; i < rows; i++) {
        const u = i / rows;
        const start = u * 0.88 - 0.04 + random() * 0.035;
        const x = spine(start),
          target = spine(u) + sign * width(u) * 1.14;
        ctx.beginPath();
        ctx.moveTo(x, -length * start);
        ctx.quadraticCurveTo(target * 0.7, -length * (u - 0.045), target, -length * (u + 0.035));
        ctx.lineWidth = (maple ? 1.6 : 2.3) * (1 - u * 0.7);
        ctx.strokeStyle = '#caad2899';
        ctx.stroke();
        for (let k = 1; k < 6; k++) {
          const f = k / 6;
          ctx.beginPath();
          ctx.moveTo(x + (target - x) * f, -length * (start + (u - start) * f));
          ctx.lineTo(x + (target - x) * (f + 0.11), -length * (start + (u - start) * f + 0.041));
          ctx.lineWidth = 0.8;
          ctx.strokeStyle = '#b8c00042';
          ctx.stroke();
        }
      }
    }
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(0, -length * 0.5, lean, -length * 0.98);
    ctx.lineWidth = maple ? 2.7 : 4.2;
    ctx.strokeStyle = '#cdf06aca';
    ctx.stroke();
    ctx.restore();
  }
  if (maple) {
    for (const side of [-1, 1]) {
      lobe(side * 1.72, 169, 44, 7);
      lobe(side * 0.88, 267, 58, 10);
    }
    lobe(0, 307, 62, 11);
  } else {
    lobe(0, 406, 108, 27);
  }

  const image = ctx.getImageData(0, 0, 512, 512);
  for (let i = 0; i < image.data.length; i += 4) {
    if (!image.data[i + 3]) continue;
    image.data[i] += (random() - 0.5) * 28;
    image.data[i + 2] = random() * 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

// Distant foliage is out of focus. Bake the light mask once and sample its
// mip chain at varying apertures to give the two planes different parallax.
export function canopy() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext('2d')!;
  const random = randomStream(9342);
  for (let i = 0; i < 54; i++) {
    const x = random() * c.width;
    const y = random() * c.height;
    if (x > 205 && x < 790 && y > 60 && y < 595) continue;
    for (let n = 0; n < 23; n++) {
      const a = random() * 6.28;
      const r = random() * 110;
      ctx.globalAlpha = 0.19 + random() * 0.5;
      ctx.beginPath();
      ctx.ellipse(
        x + Math.cos(a) * r,
        y + Math.sin(a) * r,
        11 + random() * 30,
        6 + random() * 13,
        a,
        0,
        2 * Math.PI,
      );
      ctx.fill();
    }
  }
  const blurred = document.createElement('canvas');
  blurred.width = c.width;
  blurred.height = c.height;
  const pen = blurred.getContext('2d')!;
  pen.filter = 'blur(13px)';
  pen.drawImage(c, 0, 0);
  return blurred;
}
