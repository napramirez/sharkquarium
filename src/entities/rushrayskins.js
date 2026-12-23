import { TAU } from '../engine/math.js';

export function drawSaucerRay(ctx, radius, pose = {}) {
  const r = radius;
  const age = pose.age ?? 0;
  const bob = Math.sin(age * 4) * r * 0.06;
  ctx.save();
  ctx.translate(0, bob);
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#8ff4ea';
  ctx.beginPath();
  ctx.moveTo(-r * 0.42, r * 0.1);
  ctx.lineTo(r * 0.42, r * 0.1);
  ctx.lineTo(r * 0.95, r * 1.5);
  ctx.lineTo(-r * 0.95, r * 1.5);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  const rim = ctx.createLinearGradient(-r, 0, r, 0);
  rim.addColorStop(0, '#5c7d8c');
  rim.addColorStop(0.5, '#cfe6ef');
  rim.addColorStop(1, '#5c7d8c');
  ctx.fillStyle = rim;
  ctx.strokeStyle = '#1d2e36';
  ctx.lineWidth = Math.max(1.8, r * 0.08);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.3, r * 0.42, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  const dome = ctx.createLinearGradient(0, -r * 0.9, 0, 0);
  dome.addColorStop(0, '#b8fff7');
  dome.addColorStop(1, '#3fb6ab');
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.12, r * 0.62, r * 0.6, 0, Math.PI, TAU);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 5; i += 1) {
    const a = Math.PI + (i + 1) * (Math.PI / 6);
    const pulse = 0.5 + 0.5 * Math.sin(age * 7 + i);
    ctx.fillStyle = `rgba(255, 240, 150, ${0.35 + 0.65 * pulse})`;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 1.12, r * 0.08 + Math.sin(a) * r * 0.1, Math.max(1.2, r * 0.07), 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#10323a';
  ctx.beginPath();
  ctx.arc(-r * 0.16, -r * 0.28, r * 0.12, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.16, -r * 0.28, r * 0.12, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawRingRay(ctx, radius, pose = {}) {
  const r = radius;
  const age = pose.age ?? 0;
  ctx.save();
  ctx.strokeStyle = '#7f5bd6';
  ctx.lineWidth = Math.max(3, r * 0.3);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.05, r * 0.86, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = '#d9c8ff';
  ctx.lineWidth = Math.max(1.5, r * 0.1);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.05, r * 0.86, 0, 0, TAU);
  ctx.stroke();
  const pulse = 0.6 + 0.4 * Math.sin(age * 6);
  ctx.fillStyle = `rgba(255, 245, 190, ${0.5 + 0.4 * pulse})`;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.42, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#5b3aa8';
  ctx.lineWidth = Math.max(1.5, r * 0.08);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#c9b3ff';
    ctx.lineWidth = Math.max(1.5, r * 0.12);
    ctx.beginPath();
    ctx.moveTo(-r * 0.9, side * r * 0.25);
    ctx.quadraticCurveTo(-r * (1.5 + pulse * 0.15), side * r * (0.4 + pulse * 0.2), -r * (2.0 + pulse * 0.2), side * r * 0.15);
    ctx.stroke();
  }
  ctx.fillStyle = '#1b1230';
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.16, r * 0.1, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.3, -r * 0.16, r * 0.1, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawAnchorRay(ctx, radius, pose = {}) {
  const r = radius;
  const age = pose.age ?? 0;
  ctx.save();
  ctx.rotate(Math.sin(age * 5) * 0.05);
  ctx.strokeStyle = '#223540';
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.9, 0);
  ctx.lineTo(-r * 1.75, 0);
  ctx.stroke();
  ctx.fillStyle = '#5a7684';
  ctx.strokeStyle = '#223540';
  ctx.lineWidth = Math.max(1.6, r * 0.08);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-r * 1.72, 0);
    ctx.quadraticCurveTo(-r * 2.05, side * r * 0.5, -r * 2.35, side * r * 0.15);
    ctx.quadraticCurveTo(-r * 1.95, side * r * 0.15, -r * 1.72, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(-r * 1.75, 0, r * 0.16, 0, TAU);
  ctx.fill();
  ctx.stroke();
  const grad = ctx.createLinearGradient(0, -r * 0.7, 0, r * 0.7);
  grad.addColorStop(0, '#bcd6e2');
  grad.addColorStop(0.55, '#4b7488');
  grad.addColorStop(1, '#27414f');
  ctx.beginPath();
  ctx.moveTo(r * 1.35, 0);
  ctx.quadraticCurveTo(r * 0.75, -r * 0.68, -r * 0.5, -r * 0.62);
  ctx.quadraticCurveTo(-r * 0.95, 0, -r * 0.5, r * 0.62);
  ctx.quadraticCurveTo(r * 0.75, r * 0.68, r * 1.35, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#10232e';
  ctx.beginPath();
  ctx.arc(r * 0.42, -r * 0.16, r * 0.13, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(r * 0.46, -r * 0.21, r * 0.05, 0, TAU);
  ctx.fill();
  ctx.restore();
}
