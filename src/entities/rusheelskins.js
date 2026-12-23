import { TAU } from '../engine/math.js';

function trailAngle(trail, i) {
  const a = trail[i];
  const b = trail[Math.min(trail.length - 1, i + 1)];
  return Math.atan2(a.y - b.y, a.x - b.x);
}

export function drawRushEel(ctx, key, radius, trail, time = 0) {
  const r = radius;
  const pts = trail.length >= 2 ? trail : [{ x: 4, y: 0 }, { x: -6, y: 0 }];
  const n = pts.length;
  if (key === 'chevrongeel') {
    for (let i = n - 1; i >= 1; i -= 1) {
      const p = pts[i];
      const t = 1 - i / (n - 1);
      const w = r * (0.5 + t * 0.6);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(trailAngle(pts, Math.max(0, i - 1)));
      ctx.beginPath();
      ctx.moveTo(-w * 0.55, 0);
      ctx.lineTo(w * 0.35, -w * 0.6);
      ctx.lineTo(w * 0.75, 0);
      ctx.lineTo(w * 0.35, w * 0.6);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? '#3fd6c2' : '#e6fffb';
      ctx.fill();
      ctx.strokeStyle = '#0f4d47';
      ctx.lineWidth = Math.max(1, r * 0.1);
      ctx.stroke();
      ctx.restore();
    }
    const head = pts[0];
    ctx.save();
    ctx.translate(head.x, head.y);
    ctx.rotate(trailAngle(pts, 0));
    ctx.beginPath();
    ctx.moveTo(r * 1.1, 0);
    ctx.lineTo(-r * 0.45, -r * 0.6);
    ctx.lineTo(-r * 0.15, 0);
    ctx.lineTo(-r * 0.45, r * 0.6);
    ctx.closePath();
    ctx.fillStyle = '#3fd6c2';
    ctx.fill();
    ctx.strokeStyle = '#0f4d47';
    ctx.lineWidth = Math.max(1.5, r * 0.12);
    ctx.stroke();
    ctx.fillStyle = '#0b2421';
    ctx.beginPath();
    ctx.arc(r * 0.45, -r * 0.17, Math.max(1.2, r * 0.12), 0, TAU);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (key === 'zigzageel') {
    ctx.save();
    ctx.lineJoin = 'miter';
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass += 1) {
      ctx.beginPath();
      for (let i = n - 1; i >= 0; i -= 1) {
        const p = pts[i];
        const t = 1 - i / (n - 1);
        const w = r * (0.25 + t * 0.75);
        const ang = trailAngle(pts, Math.max(0, i - 1));
        const nx = -Math.sin(ang);
        const ny = Math.cos(ang);
        const side = i % 2 === 0 ? 1 : -1;
        const x = p.x + nx * side * w * 0.5;
        const y = p.y + ny * side * w * 0.5;
        if (i === n - 1) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pass === 0 ? '#1d1a4a' : '#b9b3ff';
      ctx.lineWidth = pass === 0 ? Math.max(4, r * 0.42) : Math.max(2, r * 0.2);
      ctx.stroke();
    }
    const head = pts[0];
    ctx.translate(head.x, head.y);
    ctx.rotate(trailAngle(pts, 0));
    ctx.beginPath();
    ctx.moveTo(r * 1.05, 0);
    ctx.lineTo(r * 0.1, -r * 0.5);
    ctx.lineTo(-r * 0.35, 0);
    ctx.lineTo(r * 0.1, r * 0.5);
    ctx.closePath();
    ctx.fillStyle = '#e9e6ff';
    ctx.fill();
    ctx.strokeStyle = '#1d1a4a';
    ctx.lineWidth = Math.max(1.5, r * 0.12);
    ctx.stroke();
    ctx.restore();
    return;
  }
  const segments = Math.max(3, Math.min(10, n - 1));
  for (let i = segments; i >= 1; i -= 1) {
    const idx = Math.min(n - 1, Math.round((i / segments) * (n - 1)));
    const p = pts[idx];
    const t = i / segments;
    const rad = r * (0.18 + t * 0.42);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rad, rad * 0.82, 0, 0, TAU);
    ctx.fillStyle = i % 2 === 0 ? '#e2413f' : '#3f6fe2';
    ctx.fill();
    ctx.strokeStyle = '#141a30';
    ctx.lineWidth = Math.max(1.2, r * 0.1);
    ctx.stroke();
  }
  const head = pts[0];
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(trailAngle(pts, 0));
  const puff = 0.5 + 0.5 * Math.sin(time * 9);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, TAU);
  ctx.fillStyle = '#e2413f';
  ctx.fill();
  ctx.strokeStyle = '#141a30';
  ctx.lineWidth = Math.max(1.5, r * 0.12);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, -Math.PI / 2, Math.PI / 2);
  ctx.closePath();
  ctx.fillStyle = '#3f6fe2';
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 245, 190, ${0.35 + 0.65 * puff})`;
  ctx.lineWidth = Math.max(1.2, r * 0.1);
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.22);
  ctx.lineTo(r * 0.12, 0);
  ctx.lineTo(-r * 0.1, r * 0.05);
  ctx.lineTo(0, r * 0.24);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(r * 0.22, -r * 0.2, Math.max(1, r * 0.11), 0, TAU);
  ctx.fill();
  ctx.restore();
}
