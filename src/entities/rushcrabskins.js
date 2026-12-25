import { TAU } from '../engine/math.js';

export function drawCrabSkin(ctx, key, r, pose = {}) {
  const run = pose.run ?? 0;
  const tuck = pose.tuck ?? 1;
  if (key === 'spidercrab') {
    ctx.strokeStyle = '#2a120c';
    ctx.lineWidth = Math.max(2, r * 0.16);
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      for (let i = 0; i < 2; i += 1) {
        const phase = run + i * (side > 0 ? Math.PI : 0) + (side > 0 ? Math.PI * 0.5 : 0);
        const bx = side * r * (0.35 + i * 0.5);
        const kneeX = side * r * (0.95 + i * 0.45);
        const kneeY = -r * (0.55 + (i === 0 ? 0 : 0.1)) + Math.cos(phase) * r * 0.2 * tuck;
        const footX = side * r * (1.15 + i * 0.55);
        const footY = r * (0.85 - Math.sin(phase) * 0.25 * tuck) + (1 - tuck) * r * 0.35;
        ctx.beginPath();
        ctx.moveTo(bx, r * 0.05);
        ctx.lineTo(kneeX, kneeY);
        ctx.lineTo(footX, footY);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#6a4a3a';
    ctx.strokeStyle = '#2a120c';
    ctx.lineWidth = Math.max(2, r * 0.11);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.72, r * 0.56, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f0d9c2';
    ctx.beginPath();
    ctx.arc(-r * 0.24, -r * 0.18, r * 0.14, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.24, -r * 0.18, r * 0.14, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2a120c';
    ctx.beginPath();
    ctx.arc(-r * 0.24, -r * 0.18, r * 0.06, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(r * 0.24, -r * 0.18, r * 0.06, 0, TAU);
    ctx.fill();
    return;
  }
  if (key === 'rotorcrab') {
    const teeth = 10;
    ctx.save();
    ctx.rotate(run * 0.6);
    ctx.fillStyle = '#8c96a3';
    ctx.strokeStyle = '#2b333d';
    ctx.lineWidth = Math.max(1.5, r * 0.09);
    for (let i = 0; i < teeth; i += 1) {
      const a = (i / teeth) * TAU;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(r * 0.55, -r * 0.11, r * 0.3, r * 0.22);
      ctx.strokeRect(r * 0.55, -r * 0.11, r * 0.3, r * 0.22);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, 0, TAU);
    ctx.fillStyle = '#6e7785';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, TAU);
    ctx.fillStyle = '#c9d2dc';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    for (const side of [-1, 1]) {
      const ang = run * 1.6 + (side > 0 ? Math.PI * 0.5 : 0);
      const cx = side * r * 1.08;
      const cy = r * 0.2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(side > 0 ? ang : -ang);
      ctx.fillStyle = '#b9c3cf';
      ctx.strokeStyle = '#2b333d';
      ctx.lineWidth = Math.max(1.5, r * 0.08);
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.26, Math.sin(a) * r * 0.26);
        ctx.lineTo(Math.cos(a) * r * 0.46, Math.sin(a) * r * 0.46);
        ctx.lineTo(Math.cos(a + 0.5) * r * 0.3, Math.sin(a + 0.5) * r * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, TAU);
      ctx.fillStyle = '#8c96a3';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#2b333d';
    ctx.beginPath();
    ctx.arc(-r * 0.22, -r * 0.2, r * 0.08, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(r * 0.22, -r * 0.2, r * 0.08, 0, TAU);
    ctx.fill();
    return;
  }
  if (key === 'mecharachnid') {
    const lime = '#9be02f';
    const limeDark = '#7fb820';
    const line = '#24380a';
    const blue = '#2ec4ff';
    const oct = (cx, cy, radius) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * TAU;
        const x = cx + Math.cos(a) * radius;
        const y = cy + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };
    const grad = ctx.createLinearGradient(0, -r * 0.75, 0, r * 0.6);
    grad.addColorStop(0, '#b6f04a');
    grad.addColorStop(0.5, lime);
    grad.addColorStop(1, limeDark);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-r * 1.18, -r * 0.55);
    ctx.lineTo(r * 1.18, -r * 0.55);
    ctx.lineTo(r * 0.72, r * 0.55);
    ctx.lineTo(-r * 0.72, r * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = Math.max(2.4, r * 0.11);
    ctx.stroke();
    const restHeadTop = r * 0.2;
    const legR = r * 0.17;
    const footLimit = r / 0.78;
    const legLen = footLimit - (restHeadTop + legR);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 2; i += 1) {
        const baseX = side * r * (0.4 + i * 0.52);
        const phase = run + i * (side > 0 ? Math.PI : 0) + (side > 0 ? Math.PI * 0.5 : 0);
        const dx = -Math.cos(phase) * r * 0.22 * tuck;
        const lift = Math.max(0, Math.sin(phase)) * r * 0.22 * tuck + (1 - tuck) * r * 0.5;
        const headX = baseX + dx;
        const headY = restHeadTop + legR - lift;
        const tipX = headX;
        const tipY = headY + legLen;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(headX - legR, headY);
        ctx.arc(headX, headY, legR, Math.PI, 0, false);
        ctx.lineTo(tipX, tipY);
        ctx.closePath();
        ctx.fillStyle = lime;
        ctx.fill();
        ctx.strokeStyle = line;
        ctx.lineWidth = Math.max(2, r * 0.06);
        ctx.stroke();
      }
    }
    const pulse = 0.6 + 0.4 * Math.sin(run * 3);
    const ecx = r * 0.36;
    const ecy = -r * 0.14;
    const es = r * 0.27;
    oct(ecx, ecy, es * 1.55);
    ctx.fillStyle = `rgba(46, 196, 255, ${0.22 * pulse})`;
    ctx.fill();
    oct(ecx, ecy, es);
    ctx.fillStyle = blue;
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = Math.max(1.2, r * 0.05);
    ctx.stroke();
    oct(ecx - es * 0.28, ecy - es * 0.28, es * 0.28);
    ctx.fillStyle = 'rgba(214, 246, 255, 0.9)';
    ctx.fill();
    return;
  }
  const press = 0.75 + 0.25 * Math.sin(run * 4) * tuck;
  const spring = (x, len) => {
    ctx.strokeStyle = '#2a120c';
    ctx.lineWidth = Math.max(1.5, r * 0.08);
    ctx.beginPath();
    const coils = 4;
    ctx.moveTo(x, r * 0.42);
    for (let i = 1; i <= coils; i += 1) {
      const y = r * 0.42 + (i / coils) * len;
      ctx.lineTo(x + (i % 2 === 0 ? -1 : 1) * r * 0.2, y - len / coils / 2);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  };
  spring(-r * 0.42, r * 0.5 * press);
  spring(r * 0.42, r * 0.5 * press);
  ctx.fillStyle = '#f2a13c';
  ctx.strokeStyle = '#5c2d0c';
  ctx.lineWidth = Math.max(2, r * 0.1);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.75, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.44, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#2a120c';
  ctx.beginPath();
  ctx.arc(-r * 0.16, -r * 0.08, r * 0.09, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.16, -r * 0.08, r * 0.09, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#2a120c';
  ctx.lineWidth = Math.max(1.5, r * 0.07);
  ctx.beginPath();
  ctx.arc(0, r * 0.04, r * 0.2, 0.2, Math.PI - 0.2);
  ctx.stroke();
}
