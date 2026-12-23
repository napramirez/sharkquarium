import { TAU } from '../engine/math.js';

export function drawUrchinSkin(ctx, key, r, pose = {}) {
  const age = pose.age ?? 0;
  if (key === 'sawblade') {
    const teeth = 14;
    ctx.save();
    ctx.rotate(age * 3);
    ctx.fillStyle = '#b8c2cf';
    ctx.strokeStyle = '#1c232c';
    ctx.lineWidth = Math.max(1.5, r * 0.09);
    for (let i = 0; i < teeth; i += 1) {
      const a = (i / teeth) * TAU;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(r * 0.78, -r * 0.16);
      ctx.lineTo(r * 1.25, -r * 0.04);
      ctx.lineTo(r * 1.1, r * 0.16);
      ctx.lineTo(r * 0.78, r * 0.12);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? '#e2e8ef' : '#92a0b0';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.82, 0, TAU);
    ctx.fillStyle = '#7f8c9b';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, 0, TAU);
    ctx.fillStyle = '#1c232c';
    ctx.fill();
    ctx.restore();
    return;
  }
  if (key === 'starurchin') {
    ctx.save();
    ctx.rotate(Math.sin(age * 3) * 0.15);
    ctx.beginPath();
    const points = 5;
    for (let i = 0; i < points * 2; i += 1) {
      const a = (i / (points * 2)) * TAU - Math.PI / 2;
      const rad = i % 2 === 0 ? r * 1.28 : r * 0.5;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffcf4a';
    ctx.fill();
    ctx.strokeStyle = '#6b4508';
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.stroke();
    const pulse = 0.6 + 0.4 * Math.sin(age * 7);
    ctx.fillStyle = `rgba(255, 250, 210, ${0.5 + 0.5 * pulse})`;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.34, 0, TAU);
    ctx.fill();
    ctx.restore();
    return;
  }
  ctx.fillStyle = '#3a3f45';
  ctx.strokeStyle = '#14171a';
  ctx.lineWidth = Math.max(2, r * 0.1);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.88, 0, TAU);
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = '#5a626b';
    ctx.fillRect(r * 0.74, -r * 0.12, r * 0.38, r * 0.24);
    ctx.strokeRect(r * 0.74, -r * 0.12, r * 0.38, r * 0.24);
    ctx.restore();
  }
  const pulse = 0.5 + 0.5 * Math.sin(age * 8);
  ctx.fillStyle = `rgba(255, 60, 50, ${0.35 + 0.65 * pulse})`;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.3, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.15, 0, TAU);
  ctx.fill();
}
