import { TAU } from '../engine/math.js';

export function drawCuttleSkin(ctx, key, r, pose = {}) {
  const age = pose.age ?? 0;
  if (key === 'cluster') {
    const pull = 0.55 + 0.45 * Math.sin(age * 2.4);
    ctx.save();
    for (let i = 0; i < 9; i += 1) {
      const a = (i / 9) * TAU + age * 0.8;
      const ring = r * (0.5 + (i % 3) * 0.28) * (0.6 + 0.4 * pull);
      const size = r * (0.2 + (i % 2) * 0.07);
      ctx.save();
      ctx.translate(Math.cos(a) * ring, Math.sin(a) * ring * 0.8);
      ctx.rotate(a + age * (i % 2 === 0 ? 1 : -1) * 0.8);
      ctx.fillStyle = i % 3 === 0 ? '#ffb347' : i % 3 === 1 ? '#63d6c2' : '#f2f4f8';
      ctx.fillRect(-size, -size, size * 2, size * 2);
      ctx.strokeStyle = '#1b2b33';
      ctx.lineWidth = Math.max(1.2, r * 0.05);
      ctx.strokeRect(-size, -size, size * 2, size * 2);
      ctx.restore();
    }
    ctx.fillStyle = '#1b2b33';
    ctx.beginPath();
    ctx.arc(-r * 0.14, -r * 0.08, r * 0.07, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(r * 0.14, -r * 0.08, r * 0.07, 0, TAU);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (key === 'tilecuttle') {
    ctx.save();
    ctx.rotate(Math.sin(age * 3) * 0.05);
    const cols = 3;
    const size = (r * 1.9) / cols;
    for (let i = 0; i < cols; i += 1) {
      for (let j = 0; j < cols; j += 1) {
        const off = ((i + j) % 2 === 0 ? 1 : -1) * Math.sin(age * 4 + i + j) * r * 0.05;
        ctx.fillStyle = (i + j) % 2 === 0 ? '#6f8fd6' : '#d8e4ff';
        ctx.fillRect(-r * 0.95 + i * size + off, -r * 0.95 + j * size, size, size);
        ctx.strokeStyle = '#1b2b4a';
        ctx.lineWidth = Math.max(1.2, r * 0.06);
        ctx.strokeRect(-r * 0.95 + i * size + off, -r * 0.95 + j * size, size, size);
      }
    }
    ctx.fillStyle = '#1b2b4a';
    ctx.beginPath();
    ctx.arc(-r * 0.22, -r * 0.2, r * 0.09, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(r * 0.34, -r * 0.2, r * 0.09, 0, TAU);
    ctx.fill();
    ctx.restore();
    return;
  }
  const hue = (age * 60) % 360;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.15);
  ctx.lineTo(r * 0.85, -r * 0.1);
  ctx.lineTo(r * 0.55, r * 0.95);
  ctx.lineTo(0, r * 1.2);
  ctx.lineTo(-r * 0.55, r * 0.95);
  ctx.lineTo(-r * 0.85, -r * 0.1);
  ctx.closePath();
  const grad = ctx.createLinearGradient(-r, -r, r, r);
  grad.addColorStop(0, '#cfe8ff');
  grad.addColorStop(0.5, '#7a9ee0');
  grad.addColorStop(1, '#4a5fb0');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = `hsl(${hue}, 85%, 68%)`;
  ctx.lineWidth = Math.max(2.5, r * 0.12);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = Math.max(1.2, r * 0.05);
  for (const x of [-0.3, 0.05, 0.4]) {
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.05);
    ctx.lineTo(x * r, r * 1.1);
    ctx.stroke();
  }
  ctx.fillStyle = '#15223a';
  ctx.beginPath();
  ctx.arc(-r * 0.22, -r * 0.34, r * 0.1, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.22, -r * 0.34, r * 0.1, 0, TAU);
  ctx.fill();
  ctx.restore();
}
