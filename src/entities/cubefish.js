import { TAU } from '../engine/math.js';

export function drawCubefish(ctx, radius, pose = {}) {
  const r = radius;
  const spin = pose.spin ?? 0;
  const body = pose.body ?? '#ff9d3c';
  const accent = pose.accent ?? '#ffd166';
  const belly = pose.belly ?? '#ffe9b0';
  const line = '#7a3d10';
  const s = r * 0.95;

  ctx.save();
  ctx.rotate(spin);

  ctx.fillStyle = accent;
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(1.5, s * 0.08);

  ctx.beginPath();
  ctx.moveTo(-s * 0.45, -s);
  ctx.lineTo(0, -s * 1.5);
  ctx.lineTo(s * 0.45, -s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-s * 0.35, s);
  ctx.lineTo(0, s * 1.42);
  ctx.lineTo(s * 0.35, s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-s, -s * 0.32);
  ctx.lineTo(-s * 1.6, 0);
  ctx.lineTo(-s, s * 0.32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const grad = ctx.createLinearGradient(0, -s, 0, s);
  grad.addColorStop(0, accent);
  grad.addColorStop(0.5, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.fillRect(-s, -s, s * 2, s * 2);
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(2, s * 0.11);
  ctx.strokeRect(-s, -s, s * 2, s * 2);

  const faceLine = '#101014';
  for (const side of [-1, 1]) {
    const ex = side * s * 0.43;
    const ew = s * 0.72;
    const eh = s * 0.72;
    const ey = -s * 0.42;
    ctx.fillStyle = '#2ec4ff';
    ctx.fillRect(ex - ew / 2, ey - eh / 2, ew, eh);
    ctx.strokeStyle = faceLine;
    ctx.lineWidth = Math.max(1.8, s * 0.075);
    ctx.strokeRect(ex - ew / 2, ey - eh / 2, ew, eh);
    ctx.fillStyle = faceLine;
    ctx.beginPath();
    ctx.arc(ex + s * 0.05, ey + s * 0.08, Math.max(1.5, s * 0.17), 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + s * 0.0, ey + s * 0.01, Math.max(1, s * 0.065), 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + s * 0.12, ey + s * 0.16, Math.max(0.8, s * 0.03), 0, TAU);
    ctx.fill();
  }

  const my = s * 0.38;
  const mh = s * 0.32;
  const mw = s * 1.0;
  ctx.fillStyle = '#2ec4ff';
  ctx.fillRect(-mw / 2, my - mh / 2, mw, mh);
  ctx.strokeStyle = faceLine;
  ctx.lineWidth = Math.max(1.8, s * 0.075);
  ctx.strokeRect(-mw / 2, my - mh / 2, mw, mh);

  ctx.restore();
}
