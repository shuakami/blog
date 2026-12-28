// Late morning under a tree, or maple branches outside an October window.
// Only their projected shadows reach the page. Bake two independent depths
// of foliage and one loose maple into a single mask atlas.
function randomStream(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

function mapleShape() {
  const path = new Path2D();
  path.moveTo(0, 20);
  path.quadraticCurveTo(-2, 51, 9, 68);
  path.quadraticCurveTo(-5, 51, -3, 19);
  // Unequal lobes that open out from the petiole.
  const lobes = [
    [-43, 39, -32, 17],
    [-68, 5, -33, -4],
    [-51, -44, -15, -16],
    [3, -69, 16, -17],
    [48, -49, 31, -3],
    [70, -2, 30, 14],
    [40, 38, 0, 20],
  ];
  for (const [x, y, ex, ey] of lobes) {
    path.quadraticCurveTo(0.79 * x + 0.14 * y, 0.79 * y - 0.14 * x + 8, x, y);
    path.quadraticCurveTo(0.78 * x - 0.14 * y, 0.78 * y + 0.14 * x + 7, ex, ey);
  }
  path.closePath();
  return path;
}

export function canopy(autumn: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(0.5, 0.5);
  const rng = randomStream(autumn ? 975 : 4846);
  const shape = mapleShape();
  const bud = new Path2D('M0 0 C-3 -21 -24 -34 -42 -43 C-38 -8 -19 -2 0 0');
  function leaf(x: number, y: number, angle: number, scale: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale * (0.53 + 0.63 * rng()), scale);
    ctx.globalAlpha = 0.52 + 0.48 * rng();
    if (autumn) {
      ctx.scale(0.6, 0.6);
      ctx.translate(0, -66);
    }
    ctx.fill(autumn ? shape : bud);
    ctx.restore();
  }
  // Grow from the edges inwards. Trunks and shoots are part of the
  // same continuous curves, so the shadows stay connected in a gust.
  function branch(x: number, y: number, a: number, length: number, order: number) {
    const bend = (rng() - 0.5) * 0.77;
    for (let i = 1; i <= 7; i++) {
      const f = i / 7;
      a += bend / 7 + (rng() - 0.5) * 0.14;
      const dx = (Math.cos(a) * length) / 7,
        dy = (Math.sin(a) * length) / 7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      x += dx;
      y += dy;
      ctx.lineTo(x, y);
      ctx.lineWidth = (1.13 - f * 0.45) * [1.9, 4, 8.5][order];
      ctx.stroke();
      const side = i % 2 === 0 ? 1 : -1;
      if (order > 0 && i > 2) {
        branch(x, y, a + side * (0.35 + 0.89 * rng()), length * (0.28 + rng() * 0.39), order - 1);
      } else if (order === 0) {
        const size = (0.47 + 0.79 * rng()) * (autumn ? 0.97 : 1.14);
        leaf(x, y, a + (autumn ? 1.57 : 2.35) + side * (0.55 + 0.8 * rng()), size);
      }
    }
  }
  function plane(index: number) {
    ctx.save();
    ctx.translate((index % 2) * 1024, Math.floor(index / 2) * 1024);
    ctx.beginPath();
    ctx.rect(0, 0, 1024, 1024);
    ctx.clip();
    ctx.lineCap = 'round';
    if (index === 0) {
      branch(-50, 810, -0.94, 483, 2);
      branch(230, -45, 2.02, 328, 2);
      branch(635, -34, 2.29, 228, 2);
    } else if (index === 1) {
      branch(851, -73, 2.5, 535, 2);
      branch(-60, 345, -0.25, 451, 2);
      branch(41, 987, -1.12, 401, 2);
    } else {
      ctx.translate(512, 512);
      ctx.scale(6.5, 6.5);
      ctx.fill(shape);
    }
    ctx.restore();
  }
  plane(0);
  plane(1);
  if (autumn) plane(2);
  return canvas;
}
