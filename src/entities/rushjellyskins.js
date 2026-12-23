import { TAU } from '../engine/math.js';

export function drawJellySkin(ctx, key, r, pose = {}) {
  const age = pose.age ?? 0;
  if (key === 'balljelly') {
    const squash = 1 + Math.sin(age * 6) * 0.1;
    ctx.save();
    ctx.scale(squash, 2 - squash);
    const grad = ctx.createLinearGradient(0, -r, 0, r);
    grad.addColorStop(0, '#ff9ec4');
    grad.addColorStop(1, '#c9366f');
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.1, 0, TAU);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#5c1232';
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.stroke();
    ctx.fillStyle = '#ffe0ec';
    ctx.fillRect(-r * 1.1, -r * 0.22, r * 2.2, r * 0.44);
    ctx.strokeStyle = '#5c1232';
    ctx.lineWidth = Math.max(1.2, r * 0.06);
    ctx.strokeRect(-r * 1.1, -r * 0.22, r * 2.2, r * 0.44);
    ctx.fillStyle = '#3c0d22';
    ctx.beginPath();
    ctx.arc(-r * 0.32, -r * 0.48, Math.max(1.5, r * 0.12), 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(r * 0.32, -r * 0.48, Math.max(1.5, r * 0.12), 0, TAU);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (key === 'domejelly') {
    const pulse = 1 + Math.sin(age * 5) * 0.08;
    ctx.save();
    ctx.fillStyle = 'rgba(140, 230, 255, 0.32)';
    ctx.strokeStyle = '#8fe6ff';
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.15, r * 1.12 * pulse, r * 0.86, 0, Math.PI, TAU);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d8f7ff';
    ctx.fillRect(-r * 1.02, -r * 0.16, r * 2.04, r * 0.26);
    ctx.strokeStyle = '#4fb6d6';
    ctx.lineWidth = Math.max(1.2, r * 0.06);
    ctx.strokeRect(-r * 1.02, -r * 0.16, r * 2.04, r * 0.26);
    ctx.strokeStyle = '#8fe6ff';
    ctx.lineWidth = Math.max(1.5, r * 0.09);
    for (let i = 0; i < 4; i += 1) {
      const x = -r * 0.75 + i * r * 0.5;
      ctx.beginPath();
      ctx.moveTo(x, r * 0.12);
      ctx.quadraticCurveTo(x + Math.sin(age * 6 + i) * r * 0.12, r * 0.55, x, r * 0.95);
      ctx.stroke();
      ctx.fillStyle = '#d8f7ff';
      ctx.beginPath();
      ctx.arc(x, r * 1.0, Math.max(1.2, r * 0.09), 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#10323a';
    ctx.beginPath();
    ctx.arc(-r * 0.25, -r * 0.3, Math.max(1.2, r * 0.1), 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(r * 0.25, -r * 0.3, Math.max(1.2, r * 0.1), 0, TAU);
    ctx.fill();
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.15, 0, TAU);
  ctx.fillStyle = '#191a33';
  ctx.fill();
  ctx.strokeStyle = '#7f8bff';
  ctx.lineWidth = Math.max(2, r * 0.1);
  ctx.stroke();
  for (let i = 0; i < 3; i += 1) {
    const t = ((age * 0.6 + i / 3) % 1 + 1) % 1;
    const rad = r * (0.3 + t * 0.9);
    ctx.strokeStyle = `rgba(160, 175, 255, ${0.25 + 0.75 * (1 - t)})`;
    ctx.lineWidth = Math.max(1.5, r * 0.12 * (1 - t * 0.6));
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, TAU);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8ecff';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.26, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#191a33';
  ctx.beginPath();
  ctx.arc(-r * 0.09, -r * 0.04, r * 0.07, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.09, -r * 0.04, r * 0.07, 0, TAU);
  ctx.fill();
  ctx.restore();
}
