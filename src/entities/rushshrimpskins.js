import { TAU } from '../engine/math.js';

export function drawShrimpSkin(ctx, key, r, pose = {}) {
  const age = pose.age ?? 0;
  const swim = Boolean(pose.swim);
  if (key === 'robotshrimp') {
    const stretch = swim ? 1.35 : 1;
    ctx.strokeStyle = '#1d2a33';
    ctx.lineWidth = Math.max(1.5, r * 0.08);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.5, -r * 1.02);
      ctx.lineTo(side * r * 0.75, -r * (1.35 + 0.1 * stretch));
      ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(side * r * 0.75, -r * (1.35 + 0.1 * stretch), Math.max(1.2, r * 0.1), 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = '#1d2a33';
    ctx.lineWidth = Math.max(2, r * 0.1);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      const baseY = r * 0.62;
      const footY = baseY + r * 0.38 * stretch;
      ctx.moveTo(side * r * 0.42, baseY);
      ctx.lineTo(side * r * 0.55, (baseY + footY) / 2);
      ctx.lineTo(side * r * 0.4, footY);
      ctx.stroke();
    }
    const grad = ctx.createLinearGradient(0, -r, 0, r);
    grad.addColorStop(0, '#c6d2dc');
    grad.addColorStop(1, '#7e8f9e');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#1d2a33';
    ctx.lineWidth = Math.max(2, r * 0.11);
    ctx.beginPath();
    ctx.rect(-r * 0.82, -r * 0.86, r * 1.64, r * 1.56);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    for (const [bx, by] of [[-0.6, -0.66], [0.6, -0.66], [-0.6, 0.5], [0.6, 0.5]]) {
      ctx.beginPath();
      ctx.arc(bx * r, by * r, Math.max(1, r * 0.09), 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#e8f6ff';
    ctx.strokeStyle = '#1d2a33';
    ctx.lineWidth = Math.max(1.2, r * 0.07);
    ctx.fillRect(-r * 0.5, -r * 0.34, r * 0.42, r * 0.32);
    ctx.strokeRect(-r * 0.5, -r * 0.34, r * 0.42, r * 0.32);
    ctx.fillRect(r * 0.08, -r * 0.34, r * 0.42, r * 0.32);
    ctx.strokeRect(r * 0.08, -r * 0.34, r * 0.42, r * 0.32);
    ctx.fillStyle = '#10232a';
    ctx.fillRect(-r * 0.38, -r * 0.26, r * 0.18, r * 0.16);
    ctx.fillRect(r * 0.2, -r * 0.26, r * 0.18, r * 0.16);
    return;
  }
  if (key === 'pistonshrimp') {
    const extend = 0.5 + 0.5 * Math.sin(age * (swim ? 14 : 5));
    for (const side of [-1, 1]) {
      ctx.strokeStyle = '#1d2a33';
      ctx.lineWidth = Math.max(2.5, r * 0.2);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(side * r * 0.72, 0);
      ctx.lineTo(side * r * (1.05 + extend * 0.5), 0);
      ctx.stroke();
      ctx.fillStyle = '#e2e8ef';
      ctx.strokeStyle = '#1d2a33';
      ctx.lineWidth = Math.max(1.5, r * 0.08);
      ctx.beginPath();
      ctx.arc(side * r * (1.25 + extend * 0.5), 0, r * 0.26, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    const grad = ctx.createLinearGradient(0, -r, 0, r);
    grad.addColorStop(0, '#dfe7ee');
    grad.addColorStop(1, '#8d9dab');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#1d2a33';
    ctx.lineWidth = Math.max(2, r * 0.11);
    ctx.beginPath();
    ctx.rect(-r * 0.86, -r * 0.72, r * 1.72, r * 1.44);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(-r * 0.68, -r * 0.2, r * 1.36, r * 0.18);
    ctx.fillStyle = '#10232a';
    ctx.beginPath();
    ctx.arc(-r * 0.32, -r * 0.36, r * 0.11, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(r * 0.32, -r * 0.36, r * 0.11, 0, TAU);
    ctx.fill();
    return;
  }
  const open = 0.5 + 0.5 * Math.sin(age * 7 + (swim ? 3 : 0));
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * r * 0.85, r * 0.1);
    ctx.rotate((side > 0 ? 1 : -1) * (0.3 + open * 0.3));
    ctx.strokeStyle = '#1d2a33';
    ctx.lineWidth = Math.max(2, r * 0.14);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(side * r * 0.5, 0);
    ctx.stroke();
    ctx.fillStyle = '#c9d2d8';
    ctx.strokeStyle = '#1d2a33';
    ctx.lineWidth = Math.max(1.5, r * 0.08);
    ctx.beginPath();
    ctx.arc(side * r * 0.62, -r * 0.16, r * 0.2, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(side * r * 0.56, r * 0.18, r * 0.16, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  const grad = ctx.createLinearGradient(0, -r, 0, r);
  grad.addColorStop(0, '#d9c7a0');
  grad.addColorStop(1, '#9c8458');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#1d2a33';
  ctx.lineWidth = Math.max(2, r * 0.11);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.86, r * 0.72, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4a3d24';
  ctx.beginPath();
  ctx.arc(-r * 0.28, -r * 0.24, r * 0.12, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.28, -r * 0.24, r * 0.12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-r * 0.24, -r * 0.28, r * 0.04, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.32, -r * 0.28, r * 0.04, 0, TAU);
  ctx.fill();
}
