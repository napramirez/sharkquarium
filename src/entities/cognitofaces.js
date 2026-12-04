import { TAU } from '../engine/math.js';
import { drawCreepyFace } from './mirrorbeasts.js';

export function drawLid(ctx, r, open, t = 0) {
  const s = r;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, s, s * 0.68, 0, 0, TAU);
  ctx.fillStyle = '#efe9df';
  ctx.fill();
  const iris = 0.3 + open * 0.7;
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.5 * iris, 0, TAU);
  ctx.fillStyle = open > 0.5 ? '#1b2a20' : '#2a2a22';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.22 * iris, 0, TAU);
  ctx.fillStyle = '#05070a';
  ctx.fill();
  if (open > 0.4) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(-s * 0.16, -s * 0.16, s * 0.07, 0, TAU);
    ctx.fill();
  }
  const shut = 1 - open;
  ctx.fillStyle = '#cbb9a0';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.quadraticCurveTo(0, side * s * (0.1 + shut * 1.4), s, 0);
    ctx.quadraticCurveTo(0, side * s * 0.68, -s, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#9a8870';
  ctx.lineWidth = Math.max(2, s * 0.05);
  ctx.beginPath();
  ctx.ellipse(0, 0, s, s * 0.68, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

export function drawAudienceFace(ctx, r, t = 0, lit = 0) {
  const s = r;
  ctx.save();
  ctx.fillStyle = `rgba(210, 216, 224, ${0.7 + lit * 0.3})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.9, s * 1.1, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 130, 145, 0.8)';
  ctx.lineWidth = Math.max(1, s * 0.06);
  ctx.stroke();
  drawCreepyFace(ctx, 0, 0, s * 0.95, t);
  ctx.restore();
}

export function drawUnderstudy(ctx, r, t = 0, tail = 0) {
  const s = r;
  ctx.save();
  ctx.translate(0, Math.sin(t * 3) * s * 0.05);
  ctx.fillStyle = '#e6ecf2';
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 1.6, s * 0.7, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#9fb0bd';
  ctx.lineWidth = Math.max(1, s * 0.05);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-s * 1.4, 0);
  ctx.lineTo(-s * 2.4, sideY(tail) * s * 0.8);
  ctx.lineTo(-s * 1.9, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawCreepyFace(ctx, s * 0.6, -s * 0.1, s * 0.7, t);
  ctx.restore();
}

function sideY(v) {
  return Math.sin(v) > 0 ? 0.9 : -0.9;
}

export function drawFrame(ctx, r, t = 0, glow = 0) {
  const s = r;
  ctx.save();
  ctx.fillStyle = '#2a2320';
  ctx.fillRect(-s, -s * 1.2, s * 2, s * 2.4);
  ctx.fillStyle = `rgba(20, 14, 18, ${0.8 + glow * 0.2})`;
  ctx.fillRect(-s * 0.82, -s * 1.0, s * 1.64, s * 2.0);
  drawCreepyFace(ctx, 0, 0, s * 0.8, t);
  ctx.strokeStyle = '#8a6f3c';
  ctx.lineWidth = Math.max(3, s * 0.12);
  ctx.strokeRect(-s, -s * 1.2, s * 2, s * 2.4);
  ctx.restore();
}

export function drawWitness(ctx, r, t = 0, frozen = 0) {
  const s = r;
  ctx.save();
  ctx.fillStyle = frozen > 0.5 ? '#d7dde3' : '#c3c8cd';
  ctx.beginPath();
  ctx.moveTo(-s * 0.6, s * 1.1);
  ctx.quadraticCurveTo(-s * 0.7, -s * 0.6, -s * 0.3, -s * 1.0);
  ctx.lineTo(s * 0.3, -s * 1.0);
  ctx.quadraticCurveTo(s * 0.7, -s * 0.6, s * 0.6, s * 1.1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8f969c';
  ctx.lineWidth = Math.max(1, s * 0.05);
  ctx.stroke();
  drawCreepyFace(ctx, 0, -s * 0.5, s * 0.7, t);
  if (frozen > 0.5) {
    ctx.strokeStyle = `rgba(140, 220, 255, ${0.4 + 0.3 * Math.sin(t * 10)})`;
    ctx.lineWidth = Math.max(1, s * 0.04);
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.3, -s * 0.9);
      ctx.lineTo(i * s * 0.4 + s * 0.1, s * 0.9);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawCognitoGhost(ctx, r, t = 0) {
  const s = r;
  ctx.save();
  ctx.rotate(Math.sin(t * 2 + s) * 0.12);
  ctx.fillStyle = 'rgba(228, 238, 248, 0.8)';
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(s * 0.8, -s * 0.2, s * 0.5, s);
  ctx.quadraticCurveTo(0, s * 1.3, -s * 0.5, s);
  ctx.quadraticCurveTo(-s * 0.8, -s * 0.2, 0, -s);
  ctx.closePath();
  ctx.fill();
  drawCreepyFace(ctx, 0, -s * 0.1, s * 0.9, t);
  ctx.restore();
}
