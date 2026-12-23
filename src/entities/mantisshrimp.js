import { TAU } from '../engine/math.js';

const TEAL = '#1fb3a8';
const TEAL_MID = '#16968e';
const TEAL_DARK = '#0c6b66';
const TEAL_LIGHT = '#7fe6da';
const RED = '#e0362c';
const RED_DARK = '#8f1b16';
const LIME = '#a6ff2e';
const BLACK = '#12100c';

function teardropPath(ctx, len, wid) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(wid * 0.5, len * 0.28, wid, len * 0.6, wid * 0.8, len * 0.86);
  ctx.bezierCurveTo(wid * 0.5, len * 1.02, -wid * 0.5, len * 1.02, -wid * 0.8, len * 0.86);
  ctx.bezierCurveTo(-wid, len * 0.6, -wid * 0.5, len * 0.28, 0, 0);
  ctx.closePath();
}

export function drawMantisShrimpBody(ctx, radius, pose = {}) {
  const r = radius;
  const legPhase = pose.legPhase ?? pose.armPhase ?? 0;
  const swim = Boolean(pose.swim ?? pose.boost ?? false);
  const bodyRx = r * 0.86;
  const bodyRy = r * 0.6;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const tailSegs = 5;
  for (let i = tailSegs - 1; i >= 0; i -= 1) {
    const t = (i + 1) / tailSegs;
    const sx = -bodyRx * 0.6 - t * r * 1.25;
    const sy = Math.sin(legPhase * 0.5 + i * 0.55) * r * 0.05 * t + t * t * r * 0.34;
    const rx = r * (0.46 - t * 0.2);
    const ry = r * (0.52 - t * 0.22);
    ctx.fillStyle = i % 2 === 0 ? TEAL : TEAL_MID;
    ctx.strokeStyle = TEAL_DARK;
    ctx.lineWidth = r * 0.055;
    ctx.beginPath();
    ctx.ellipse(sx, sy, rx, ry, 0.12 - t * 0.25, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }

  const fanSway = Math.sin(legPhase * 0.5 + (tailSegs - 1) * 0.55) * r * 0.05;
  const fanX = -bodyRx * 0.6 - r * 1.45;
  const fanY = fanSway + r * 0.34;
  for (const spread of [-0.55, 0, 0.55]) {
    ctx.save();
    ctx.translate(fanX, fanY);
    ctx.rotate(Math.PI + spread);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.45, -r * 0.22, r * 0.85, 0);
    ctx.quadraticCurveTo(r * 0.45, r * 0.22, 0, 0);
    ctx.closePath();
    ctx.fillStyle = spread === 0 ? TEAL : TEAL_MID;
    ctx.fill();
    ctx.strokeStyle = TEAL_DARK;
    ctx.lineWidth = r * 0.05;
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = TEAL;
  ctx.strokeStyle = TEAL_DARK;
  ctx.lineWidth = r * 0.07;
  ctx.beginPath();
  ctx.ellipse(0, 0, bodyRx, bodyRy, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = TEAL_LIGHT;
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.3, bodyRx * 0.72, r * 0.2, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;

  const legR = r * 0.13;
  const restHeadTop = r * 0.2;
  const legLen = r * 1.05 - (restHeadTop + legR);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i += 1) {
      const baseX = side * r * (0.34 + i * 0.42);
      const phase = legPhase + i * (side > 0 ? Math.PI : 0) + (side > 0 ? Math.PI * 0.5 : 0);
      const dx = -Math.cos(phase) * r * 0.22;
      const lift = Math.max(0, Math.sin(phase)) * r * 0.22;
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
      ctx.fillStyle = RED;
      ctx.fill();
      ctx.strokeStyle = RED_DARK;
      ctx.lineWidth = r * 0.05;
      ctx.stroke();
    }
  }

  for (let i = 0; i < 4; i += 1) {
    const sx = -bodyRx * 0.9 - i * r * 0.26;
    const paddle = swim ? Math.sin(legPhase * 4 + i * 1.6) : 0;
    ctx.save();
    ctx.translate(sx, r * (0.52 + i * 0.03));
    ctx.rotate(paddle * 0.5);
    ctx.strokeStyle = RED;
    ctx.lineWidth = r * 0.04;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, r * 0.2);
    ctx.stroke();
    ctx.fillStyle = RED;
    ctx.strokeStyle = RED_DARK;
    ctx.lineWidth = r * 0.03;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.27, r * 0.055, r * 0.1, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  for (const side of [-1, 1]) {
    const bob = Math.sin(legPhase + (side > 0 ? 1 : 0)) * r * 0.08;
    const baseX = side * r * 0.62;
    const baseY = r * 0.1;
    const cx = side * r * 1.35;
    const cy = r * 0.42 + bob;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.lineTo(cx, cy);
    ctx.strokeStyle = RED_DARK;
    ctx.lineWidth = r * 0.18;
    ctx.stroke();
    ctx.strokeStyle = RED;
    ctx.lineWidth = r * 0.1;
    ctx.stroke();
    const ang = Math.atan2(cy - baseY, cx - baseX);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.fillStyle = RED;
    ctx.strokeStyle = RED_DARK;
    ctx.lineWidth = r * 0.06;
    ctx.beginPath();
    ctx.ellipse(r * 0.2, 0, r * 0.4, r * 0.24, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * r * 0.3, -r * 0.5);
    ctx.rotate(Math.PI + side * 0.18);
    teardropPath(ctx, r * 0.56, r * 0.24);
    ctx.fillStyle = RED;
    ctx.fill();
    ctx.strokeStyle = RED_DARK;
    ctx.lineWidth = r * 0.06;
    ctx.stroke();
    ctx.fillStyle = BLACK;
    ctx.beginPath();
    ctx.arc(0, r * 0.4, r * 0.09, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * r * 0.48, -r * 0.42);
    ctx.rotate(-side * 0.4);
    teardropPath(ctx, r * 0.64, r * 0.34);
    ctx.fillStyle = LIME;
    ctx.fill();
    ctx.strokeStyle = RED;
    ctx.lineWidth = r * 0.1;
    ctx.stroke();
    ctx.fillStyle = BLACK;
    ctx.beginPath();
    ctx.arc(0, r * 0.46, r * 0.11, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  for (const side of [-1, 1]) {
    ctx.strokeStyle = RED;
    ctx.lineWidth = r * 0.045;
    ctx.beginPath();
    ctx.moveTo(side * r * 0.46, -r * 0.46);
    ctx.quadraticCurveTo(side * r * 0.92, -r * 0.82, side * r * 1.2, -r * 1.22);
    ctx.stroke();
  }

  ctx.restore();
}
