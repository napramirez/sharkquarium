import { TAU } from '../engine/math.js';

const BODY_A = '#8a5a2e';
const BODY_B = '#d8c7a0';
const HEAD = '#e2d3ad';
const OUTLINE = '#f7f5ee';
const FLECK = '#111113';
const FANG = '#0b0b0e';

function rainbowGradient(ctx, x0, x1, time, offset) {
  const h = (((time * 70 + offset) % 360) + 360) % 360;
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, `hsl(${h}, 90%, 68%)`);
  g.addColorStop(0.33, `hsl(${(h + 100) % 360}, 90%, 68%)`);
  g.addColorStop(0.66, `hsl(${(h + 200) % 360}, 90%, 68%)`);
  g.addColorStop(1, `hsl(${(h + 290) % 360}, 90%, 68%)`);
  return g;
}

export function drawBobbit(ctx, rect, time = 0, seed = 0) {
  const w = rect.w;
  const h = rect.h;
  const cx = rect.x + w / 2;
  const baseY = rect.y + h;
  const headRx = Math.max(10, w * 0.3);
  const headRy = Math.max(5, Math.min(11, h * 0.12));
  const headY = rect.y + headRy + Math.max(2, h * 0.04);
  const bodyW = w * 0.68;
  const bodyTop = headY + headRy * 0.2;
  const bodyH = Math.max(4, baseY - bodyTop);
  const segs = Math.max(3, Math.min(12, Math.round(bodyH / 20)));
  const segH = bodyH / segs;
  const outlineW = Math.max(2.5, w * 0.03);

  ctx.save();
  ctx.lineJoin = 'round';
  for (let i = 0; i < segs; i += 1) {
    const yb = baseY - i * segH;
    const yt = yb - segH * 1.18;
    const taper = i / Math.max(1, segs - 1);
    const wb = bodyW * (0.86 - taper * 0.12);
    const wt = wb * 0.84;
    ctx.beginPath();
    ctx.moveTo(cx - wt / 2, yt);
    ctx.lineTo(cx + wt / 2, yt);
    ctx.lineTo(cx + wb / 2, yb);
    ctx.lineTo(cx - wb / 2, yb);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? BODY_A : BODY_B;
    ctx.fill();

    ctx.fillStyle = FLECK;
    const flecks = [
      [i % 2 === 0 ? -0.24 : 0.24, 0.62, 0.13, 0.17, 0.35],
      [i % 2 === 0 ? 0.22 : -0.22, 0.28, 0.1, 0.14, -0.4],
    ];
    for (const [fx, fy, frx, fry, rot] of flecks) {
      ctx.beginPath();
      ctx.ellipse(
        cx + fx * wb,
        yb - fy * segH,
        Math.max(1.5, wb * frx),
        Math.max(1.5, segH * fry),
        rot,
        0,
        TAU,
      );
      ctx.fill();
    }
    ctx.save();
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = rainbowGradient(ctx, cx - wb * 0.42, cx + wb * 0.42, time + seed * 0.21, i * 47);
    ctx.beginPath();
    ctx.ellipse(cx, yb - segH * 0.55, Math.max(1.5, wb * 0.34), Math.max(1.2, segH * 0.3), 0.12, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  const fangLen = Math.max(16, w * 0.27);
  const fangH = Math.max(10, fangLen * 0.56);
  const baseA = { x: 0, y: fangH * 0.35 };
  const tipB = { x: fangLen * 0.62, y: -fangH * 1.05 };
  const outerC = { x: fangLen * 1.12, y: -fangH * 0.1 };
  const innerC = { x: fangLen * 0.55, y: -fangH * 0.55 };
  const qPoint = (t) => {
    const mt = 1 - t;
    return {
      x: mt * mt * tipB.x + 2 * mt * t * innerC.x + t * t * baseA.x,
      y: mt * mt * tipB.y + 2 * mt * t * innerC.y + t * t * baseA.y,
    };
  };
  const qTangent = (t) => {
    const mt = 1 - t;
    return {
      x: 2 * mt * (innerC.x - tipB.x) + 2 * t * (baseA.x - innerC.x),
      y: 2 * mt * (innerC.y - tipB.y) + 2 * t * (baseA.y - innerC.y),
    };
  };
  const cycle = 1.8;
  const u = ((((time + seed * 0.137) % cycle) + cycle) % cycle) / cycle;
  let chomp = 0;
  if (u < 0.5) chomp = u / 0.5;
  else if (u < 0.72) chomp = 1 - (u - 0.5) / 0.22;
  chomp = Math.max(0, Math.min(1, chomp));
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(cx + side * headRx * 0.82, headY - headRy * 0.1);
    ctx.scale(side, 1);
    ctx.rotate(-2.0 + chomp * 2.55);
    ctx.fillStyle = FANG;
    ctx.beginPath();
    ctx.moveTo(baseA.x, baseA.y);
    ctx.quadraticCurveTo(outerC.x, outerC.y, tipB.x, tipB.y);
    const teeth = 4;
    for (let k = 1; k <= teeth; k += 1) {
      const tp = (k - 0.5) / teeth;
      const tv = k / teeth;
      const p = qPoint(tp);
      const d = qTangent(tp);
      const dl = Math.hypot(d.x, d.y) || 1;
      let nx = -d.y / dl;
      let ny = d.x / dl;
      const inwardX = fangLen * 0.15 - p.x;
      const inwardY = -fangH * 0.2 - p.y;
      if (nx * inwardX + ny * inwardY < 0) {
        nx = -nx;
        ny = -ny;
      }
      ctx.lineTo(p.x + nx * fangH * 0.5, p.y + ny * fangH * 0.5);
      const v = qPoint(tv);
      ctx.lineTo(v.x, v.y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = HEAD;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = outlineW;
  ctx.beginPath();
  ctx.ellipse(cx, headY, headRx, headRy, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = FLECK;
  for (const [fx, fy, frx, fry] of [[-0.45, 0.08, 0.22, 0.42], [0.16, -0.14, 0.2, 0.38], [0.66, 0.22, 0.17, 0.34]]) {
    ctx.beginPath();
    ctx.ellipse(
      cx + fx * headRx,
      headY + fy * headRy,
      Math.max(1.5, headRx * frx),
      Math.max(1.5, headRy * fry),
      0.2,
      0,
      TAU,
    );
    ctx.fill();
  }
  ctx.save();
  ctx.globalAlpha = 0.38;
  ctx.fillStyle = rainbowGradient(ctx, cx - headRx, cx + headRx, time + seed * 0.21, 130);
  ctx.beginPath();
  ctx.ellipse(cx, headY - headRy * 0.1, headRx * 0.66, Math.max(1.2, headRy * 0.5), 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  for (const [offset, angle] of [[-1, -0.35], [0, 0], [1, 0.35]]) {
    const len = Math.max(24, w * 0.42);
    const half = Math.max(1.8, headRx * 0.075);
    ctx.save();
    ctx.translate(cx + offset * headRx * 0.45, headY - headRy * 0.75);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-half, 0);
    ctx.lineTo(0, -len);
    ctx.lineTo(half, 0);
    ctx.closePath();
    ctx.fillStyle = HEAD;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = Math.max(1.2, w * 0.01);
    ctx.stroke();
    ctx.strokeStyle = '#7a4f28';
    ctx.lineWidth = Math.max(1.2, half * 0.6);
    for (const t of [0.28, 0.5, 0.72]) {
      const y = -len * t;
      const hw = half * (1 - t);
      ctx.beginPath();
      ctx.moveTo(-hw * 0.9, y);
      ctx.lineTo(hw * 0.9, y);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
