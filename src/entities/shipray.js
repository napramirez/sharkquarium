import { TAU } from '../engine/math.js';

export function drawShipray(ctx, radius, pose = {}) {
  const r = radius;
  const age = pose.age ?? 0;
  const flap = Math.sin(age * 5) * 0.12;
  const body = pose.body ?? '#3d5a6c';
  const accent = pose.accent ?? '#ffb347';
  const belly = pose.belly ?? '#bcd6e2';
  const line = '#132029';

  ctx.save();
  ctx.rotate(Math.sin(age * 3) * 0.05);

  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(r * 0.55, side * r * 0.15);
    ctx.quadraticCurveTo(r * 0.05, side * r * (0.95 + flap * 0.5), -r * 0.55, side * r * (0.8 + flap * 0.3));
    ctx.quadraticCurveTo(-r * 0.35, side * r * 0.35, -r * 0.5, side * r * 0.12);
    ctx.closePath();
    ctx.fillStyle = '#2c4454';
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = Math.max(1.5, r * 0.08);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(-r * 0.75, 0);
  ctx.lineTo(-r * 1.36, -r * 0.42);
  ctx.lineTo(-r * 1.18, 0);
  ctx.lineTo(-r * 1.36, r * 0.42);
  ctx.closePath();
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(1.5, r * 0.08);
  ctx.stroke();

  const grad = ctx.createLinearGradient(0, -r * 0.5, 0, r * 0.5);
  grad.addColorStop(0, belly);
  grad.addColorStop(0.55, body);
  grad.addColorStop(1, '#22333f');
  ctx.beginPath();
  ctx.moveTo(r * 1.35, 0);
  ctx.quadraticCurveTo(r * 0.55, -r * 0.5, -r * 0.65, -r * 0.34);
  ctx.lineTo(-r * 0.95, 0);
  ctx.lineTo(-r * 0.65, r * 0.34);
  ctx.quadraticCurveTo(r * 0.55, r * 0.5, r * 1.35, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(2, r * 0.09);
  ctx.stroke();

  const pulse = 0.65 + 0.35 * Math.sin(age * 6);
  ctx.fillStyle = `rgba(143, 244, 234, ${0.28 * pulse})`;
  ctx.beginPath();
  ctx.ellipse(r * 0.42, -r * 0.06, r * 0.4, r * 0.34, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#8ff4ea';
  ctx.beginPath();
  ctx.ellipse(r * 0.42, -r * 0.06, r * 0.24, r * 0.2, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#10323a';
  ctx.beginPath();
  ctx.ellipse(r * 0.48, -r * 0.06, r * 0.1, r * 0.13, 0, 0, TAU);
  ctx.fill();

  ctx.fillStyle = '#22333f';
  ctx.strokeStyle = line;
  ctx.lineWidth = Math.max(1.2, r * 0.06);
  ctx.beginPath();
  ctx.ellipse(-r * 0.82, r * 0.18, r * 0.22, r * 0.14, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();

  const flare = 0.75 + 0.25 * Math.sin(age * 22);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-r * 1.0, r * 0.18 - r * 0.11);
  ctx.lineTo(-r * (1.32 + flare * 0.22), r * 0.18);
  ctx.lineTo(-r * 1.0, r * 0.18 + r * 0.11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff2c8';
  ctx.beginPath();
  ctx.moveTo(-r * 1.0, r * 0.18 - r * 0.05);
  ctx.lineTo(-r * (1.16 + flare * 0.1), r * 0.18);
  ctx.lineTo(-r * 1.0, r * 0.18 + r * 0.05);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}
