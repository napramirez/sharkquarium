import { TAU } from '../engine/math.js';

export function drawCreepyFace(ctx, x, y, s, t = 0, opts = {}) {
  const grin = 0.5 + 0.5 * Math.sin(t * 1.6);
  const leaf = opts.leafEyes === true;
  if (leaf) {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(x + side * s * 0.24, y - s * 0.22);
      ctx.beginPath();
      ctx.moveTo(-s * 0.24, 0);
      ctx.quadraticCurveTo(0, -s * 0.2, s * 0.24, 0);
      ctx.quadraticCurveTo(0, s * 0.2, -s * 0.24, 0);
      ctx.closePath();
      ctx.fillStyle = '#05070a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = Math.max(1, s * 0.03);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.035, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  } else {
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#05070a';
      ctx.beginPath();
      ctx.ellipse(x + side * s * 0.34, y - s * 0.22, s * 0.2, s * 0.28, side * 0.15, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = Math.max(1, s * 0.03);
      ctx.stroke();
    }
  }
  if (opts.ovalMouth === true) {
    const baseRy = s * 0.78;
    const jitter = Math.sin(t * 46) * s * 0.05;
    const ry = baseRy + jitter;
    const cy = y + s * 0.6 - baseRy + ry;
    ctx.beginPath();
    ctx.ellipse(x, cy, s * 0.28, ry, 0, 0, TAU);
    ctx.fillStyle = '#000000';
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x - s * 0.6, y + s * 0.1);
  ctx.quadraticCurveTo(x, y + s * (0.5 + grin * 0.25), x + s * 0.6, y + s * 0.1);
  ctx.quadraticCurveTo(x, y + s * 0.28, x - s * 0.6, y + s * 0.1);
  ctx.closePath();
  ctx.fillStyle = '#0a0d12';
  ctx.fill();
  ctx.fillStyle = '#e8eef2';
  for (let i = 0; i < 6; i += 1) {
    const u = i / 5;
    const tx = x - s * 0.5 + u * s;
    const ty = y + s * (0.16 + Math.sin(u * Math.PI) * (0.18 + grin * 0.12));
    ctx.beginPath();
    ctx.moveTo(tx - s * 0.05, ty);
    ctx.lineTo(tx + s * 0.05, ty);
    ctx.lineTo(tx, ty + s * 0.12);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawShard(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.5, -size * 0.1);
  ctx.lineTo(size * 0.2, size * 0.9);
  ctx.lineTo(-size * 0.4, size * 0.6);
  ctx.lineTo(-size * 0.55, -size * 0.3);
  ctx.closePath();
  ctx.fillStyle = 'rgba(180, 220, 240, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(200, 235, 255, 0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-size * 0.1, -size * 0.8);
  ctx.lineTo(-size * 0.32, size * 0.35);
  ctx.stroke();
  ctx.restore();
}

export function drawGrimshard(ctx, r, pose = {}) {
  const t = pose.age ?? 0;
  const screech = pose.screech ?? 0;
  const s = r;
  const pale = '#e6ecf2';
  const line = '#aab6c0';
  ctx.save();
  ctx.translate(0, -r * 0.45);
  ctx.fillStyle = pale;
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(1, s * 0.025);
  ctx.beginPath();
  ctx.moveTo(-s * 0.55, -s * 0.5);
  ctx.lineTo(s * 0.55, -s * 0.5);
  ctx.lineTo(s * 0.55, -s * 0.22);
  ctx.lineTo(s * 0.16, -s * 0.22);
  ctx.lineTo(s * 0.16, s * 0.7);
  ctx.quadraticCurveTo(0, s * 0.82, -s * 0.16, s * 0.7);
  ctx.lineTo(-s * 0.16, -s * 0.22);
  ctx.lineTo(-s * 0.55, -s * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -s * 0.22, s * 0.55, 0, Math.PI, false);
  ctx.closePath();
  ctx.fillStyle = pale;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(1, s * 0.025);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(150, 168, 184, 0.5)';
  ctx.lineWidth = Math.max(1, s * 0.02);
  for (let i = 0; i < 3; i += 1) {
    const ry = s * 0.02 + i * s * 0.22;
    ctx.beginPath();
    ctx.moveTo(-s * 0.13, ry);
    ctx.quadraticCurveTo(0, ry + s * 0.05, s * 0.13, ry);
    ctx.stroke();
  }
  const cavityHands = 7;
  const originY = s * 0.5;
  for (let i = 0; i < cavityHands; i += 1) {
    const a = Math.PI * 0.12 + (i / (cavityHands - 1)) * Math.PI * 0.76;
    const reach = s * (0.36 + Math.sin(t * 5 + i * 1.7) * 0.09);
    const hx = Math.cos(a) * reach;
    const hy = originY + Math.sin(a) * reach * 0.9;
    ctx.strokeStyle = pale;
    ctx.lineWidth = s * 0.045;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.fillStyle = pale;
    ctx.beginPath();
    ctx.arc(hx, hy, s * 0.08, 0, TAU);
    ctx.fill();
    const curl = Math.sin(t * 5 + i * 1.3);
    ctx.strokeStyle = '#dfe6ea';
    ctx.lineWidth = Math.max(1, s * 0.035);
    for (let f = 0; f < 4; f += 1) {
      const base = a - 0.45 + f * 0.3;
      const fr = s * 0.24;
      const tipx = hx + Math.cos(base) * fr;
      const tipy = hy + Math.sin(base) * fr;
      const perp = base + Math.PI / 2;
      const bend = s * 0.09 * curl;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.quadraticCurveTo(
        hx + Math.cos(base) * fr * 0.5 + Math.cos(perp) * bend,
        hy + Math.sin(base) * fr * 0.5 + Math.sin(perp) * bend,
        tipx,
        tipy,
      );
      ctx.stroke();
    }
  }
  ctx.strokeStyle = pale;
  ctx.lineWidth = s * 0.12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.5);
  ctx.lineTo(0, -s * 0.7);
  ctx.stroke();
  for (const side of [-1, 1]) {
    const step = Math.sin(t * 6 + (side > 0 ? 0 : Math.PI));
    const shx = side * s * 0.55;
    const shy = -s * 0.36;
    const elbowX = side * s * 0.95;
    const elbowY = s * 0.05 + step * s * 0.1 - screech * s * 0.3;
    const handX = side * s * 1.0;
    const handY = s * 0.5 + step * s * 0.16 - screech * s * 1.1;
    ctx.strokeStyle = pale;
    ctx.lineWidth = s * 0.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shx, shy);
    ctx.lineTo(elbowX, elbowY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    ctx.fillStyle = pale;
    ctx.beginPath();
    ctx.arc(elbowX, elbowY, s * 0.07, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#dfe6ea';
    ctx.lineWidth = Math.max(1, s * 0.045);
    for (let f = 0; f < 4; f += 1) {
      const ph = t * 7 + f * 1.3 + (side > 0 ? 0 : Math.PI);
      const spread = -0.7 + f * 0.42;
      const reach = s * (0.52 + Math.sin(ph) * 0.14);
      const fx = handX + side * Math.cos(spread) * reach;
      const fy = handY + Math.abs(Math.sin(spread)) * reach + Math.sin(ph) * s * 0.12;
      ctx.beginPath();
      ctx.moveTo(handX, handY);
      ctx.quadraticCurveTo(
        (handX + fx) / 2 + side * s * 0.12,
        (handY + fy) / 2 - s * 0.08,
        fx,
        fy,
      );
      ctx.stroke();
    }
  }
  const n = Math.sin(t * 15) + Math.sin(t * 33) * 0.5;
  const tilt = n > 0.95
    ? -Math.PI / 2 - Math.abs(Math.sin(t * 95)) * 0.16
    : n > 0.7
      ? -0.34
      : 0;
  ctx.save();
  ctx.translate(0, -s * 0.63);
  ctx.rotate(tilt);
  ctx.translate(0, s * 0.63);
  ctx.fillStyle = '#eef2f6';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.95, s * 0.26, s * 0.32, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(1, s * 0.025);
  ctx.stroke();
  drawCreepyFace(ctx, 0, -s * 0.95, s * 0.56, t, { leafEyes: true, ovalMouth: true });
  ctx.restore();
  ctx.restore();
}

export function drawReflectre(ctx, r, pose = {}) {
  const t = pose.age ?? 0;
  const hpFrac = pose.hpFrac ?? 1;
  const s = r;
  ctx.save();
  ctx.globalAlpha = Math.min(1, Math.max(0.2, 0.25 + hpFrac * 0.75));
  ctx.rotate(Math.sin(t * 2 + s) * 0.12);
  ctx.fillStyle = 'rgba(228, 238, 248, 0.85)';
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(s * 0.8, -s * 0.2, s * 0.5, s);
  ctx.quadraticCurveTo(0, s * 1.35, -s * 0.5, s);
  ctx.quadraticCurveTo(-s * 0.8, -s * 0.2, 0, -s);
  ctx.closePath();
  ctx.fill();
  drawCreepyFace(ctx, 0, -s * 0.1, s * 0.9, t);
  ctx.restore();
}
