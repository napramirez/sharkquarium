import { TAU } from '../engine/math.js';

export function drawDartfish(ctx, radius, pose = {}) {
  const r = radius;
  const body = pose.body ?? '#4fd6c0';
  const accent = pose.accent ?? '#b8fff2';
  const belly = pose.belly ?? '#e6fffb';
  const line = '#0f4d47';
  ctx.save();
  ctx.fillStyle = accent;
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(1.5, r * 0.07);
  ctx.beginPath();
  ctx.moveTo(-r * 1.15, 0);
  ctx.lineTo(-r * 2.1, -r * 0.62);
  ctx.lineTo(-r * 1.75, 0);
  ctx.lineTo(-r * 2.1, r * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.3, -r * 0.82);
  ctx.lineTo(r * 0.35, -r * 1.42);
  ctx.lineTo(r * 0.5, -r * 0.66);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const grad = ctx.createLinearGradient(0, -r * 0.8, 0, r * 0.8);
  grad.addColorStop(0, accent);
  grad.addColorStop(0.5, body);
  grad.addColorStop(1, belly);
  ctx.beginPath();
  ctx.moveTo(r * 1.45, 0);
  ctx.lineTo(-r * 0.55, -r * 0.82);
  ctx.lineTo(-r * 1.15, 0);
  ctx.lineTo(-r * 0.55, r * 0.82);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(2, r * 0.09);
  ctx.stroke();
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1.5, r * 0.12);
  ctx.beginPath();
  ctx.moveTo(r * 0.35, -r * 0.38);
  ctx.lineTo(r * 0.9, 0);
  ctx.lineTo(r * 0.35, r * 0.38);
  ctx.stroke();
  ctx.fillStyle = '#0b2421';
  ctx.beginPath();
  ctx.arc(r * 0.72, -r * 0.18, Math.max(1.5, r * 0.15), 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(r * 0.77, -r * 0.24, Math.max(0.8, r * 0.055), 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawBeadfish(ctx, radius, pose = {}) {
  const r = radius;
  const age = pose.age ?? 0;
  const body = pose.body ?? '#e06aa8';
  const accent = pose.accent ?? '#ffb7d9';
  const belly = pose.belly ?? '#ffe1ef';
  const line = '#5c1b3c';
  ctx.save();
  ctx.rotate(Math.sin(age * 3) * 0.05);
  ctx.fillStyle = accent;
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(1.2, r * 0.06);
  for (let i = 0; i < 3; i += 1) {
    const x = -r * (1.35 + i * 0.5);
    const rad = r * (0.28 - i * 0.05);
    ctx.beginPath();
    ctx.arc(x, Math.sin(age * 4 + i) * r * 0.1, Math.max(1.2, rad), 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  const grad = ctx.createLinearGradient(0, -r, 0, r);
  grad.addColorStop(0, accent);
  grad.addColorStop(0.5, body);
  grad.addColorStop(1, belly);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(2, r * 0.09);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 0.32, -r * 0.12, r * 0.36, 0, TAU);
  ctx.fillStyle = belly;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(1.5, r * 0.07);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 0.42, -r * 0.12, r * 0.14, 0, TAU);
  ctx.fillStyle = line;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(r * 0.38, -r * 0.18, r * 0.05, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawCheckerfish(ctx, radius, pose = {}) {
  const r = radius;
  const age = pose.age ?? 0;
  const body = pose.body ?? '#6b7bd6';
  const accent = pose.accent ?? '#e8ecff';
  const belly = pose.belly ?? '#ffffff';
  const line = '#252c66';
  const s = r * 0.95;
  ctx.save();
  ctx.rotate(Math.sin(age * 3.5) * 0.04);
  ctx.fillStyle = accent;
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(1.5, r * 0.075);
  ctx.beginPath();
  ctx.moveTo(-s, 0);
  ctx.lineTo(-s * 1.6, -s * 0.45);
  ctx.lineTo(-s * 1.35, 0);
  ctx.lineTo(-s * 1.6, s * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, side * s);
    ctx.lineTo(0, side * s * 1.38);
    ctx.lineTo(s * 0.4, side * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  const cols = 2;
  for (let i = 0; i < cols; i += 1) {
    for (let j = 0; j < cols; j += 1) {
      ctx.fillStyle = (i + j) % 2 === 0 ? body : accent;
      ctx.fillRect(-s + i * s, -s + j * s, s, s);
    }
  }
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(2, r * 0.09);
  ctx.strokeRect(-s, -s, s * 2, s * 2);
  ctx.fillStyle = '#101a3a';
  ctx.fillRect(s * 0.22, -s * 0.62, s * 0.28, s * 0.3);
  ctx.fillRect(s * 0.22, s * 0.16, s * 0.55, s * 0.22);
  ctx.fillStyle = belly;
  ctx.fillRect(s * 0.26, -s * 0.58, s * 0.1, s * 0.1);
  ctx.restore();
}
