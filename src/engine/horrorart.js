import { TAU } from './math.js';
import { drawSharkBody } from '../entities/shark.js';

let activeMonster = 'watcher';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function pulse(t, speed, phase = 0) {
  return 0.5 + 0.5 * Math.sin(t * speed + phase);
}

function drawFace(ctx, x, y, s, options = {}) {
  const { tilt = 0, mouth = 0.5, pale = '#d7cdc0', shade = '#3a3130', look = 0 } = options;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.translate(look * s * 0.05, 0);

  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.1, s * 1.02, s * 1.18, 0, 0, TAU);
  ctx.fill();

  ctx.fillStyle = pale;
  ctx.beginPath();
  ctx.ellipse(0, 0, s, s * 1.15, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(120, 108, 100, 0.28)';
  ctx.beginPath();
  ctx.ellipse(-s * 0.3, -s * 0.25, s * 0.7, s * 0.8, 0, 0, TAU);
  ctx.fill();

  for (const side of [-1, 1]) {
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.ellipse(side * s * 0.38, -s * 0.12, s * 0.21, s * 0.27, side * 0.12, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(150, 20, 20, 0.18)';
    ctx.beginPath();
    ctx.ellipse(side * s * 0.38, -s * 0.03, s * 0.14, s * 0.1, 0, 0, TAU);
    ctx.fill();
  }

  const open = s * (0.16 + mouth * 0.5);
  ctx.fillStyle = '#0d0909';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.3, s * 0.6, open, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#efe7d8';
  const teeth = 11;
  for (let i = 0; i < teeth; i += 1) {
    const u = i / (teeth - 1);
    const tx = lerp(-s * 0.54, s * 0.54, u);
    const edge = Math.sqrt(Math.max(0, 1 - (tx / (s * 0.6)) ** 2)) * open;
    const topy = s * 0.3 - edge;
    const h = s * (0.12 + 0.05 * Math.sin(i * 2.7));
    ctx.beginPath();
    ctx.moveTo(tx - s * 0.05, topy);
    ctx.lineTo(tx + s * 0.05, topy);
    ctx.lineTo(tx, topy + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#efe7d8';
    ctx.beginPath();
    ctx.moveTo(tx - s * 0.05, s * 0.3 + edge);
    ctx.lineTo(tx + s * 0.05, s * 0.3 + edge);
    ctx.lineTo(tx, s * 0.3 + edge - h * 0.9);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawWatcher(ctx, t, x, y, s) {
  const sway = Math.sin(t * 0.8) * 0.05;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#05060a';
  ctx.beginPath();
  ctx.moveTo(-s * 0.7, s * 1.9);
  ctx.quadraticCurveTo(-s * 0.9, s * 0.2, -s * 0.34, -s * 0.2);
  ctx.lineTo(s * 0.34, -s * 0.2);
  ctx.quadraticCurveTo(s * 0.9, s * 0.2, s * 0.7, s * 1.9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.9)';
  ctx.lineWidth = s * 0.22;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * s * 0.45, s * 0.05);
    ctx.quadraticCurveTo(side * s * 1.0, s * 0.9 + Math.sin(t * 1.1 + side) * s * 0.1, side * s * 0.5, s * 1.8);
    ctx.stroke();
  }
  ctx.restore();
  drawFace(ctx, x, y - s * 0.55, s * 0.5, {
    tilt: sway + Math.sin(t * 0.4) * 0.06,
    mouth: 0.55 + pulse(t, 1.2) * 0.3,
    look: Math.sin(t * 0.5),
  });
}

function drawSmiler(ctx, t, x, y, s) {
  const drift = Math.sin(t * 0.7) * s * 0.12;
  ctx.fillStyle = 'rgba(8, 6, 10, 0.7)';
  ctx.beginPath();
  ctx.ellipse(x, y + s * 1.4, s * 1.4, s * 0.8, 0, 0, TAU);
  ctx.fill();
  drawFace(ctx, x + drift, y, s * 0.9, {
    tilt: Math.sin(t * 0.6) * 0.12,
    mouth: 0.85 + pulse(t, 1.6) * 0.35,
    pale: '#b9ada2',
    look: Math.sin(t * 0.9),
  });
}

function drawBloom(ctx, t, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(40, 46, 40, 0.9)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * TAU;
    const len = s * (0.8 + 0.4 * Math.sin(t * 2 + i));
    ctx.lineWidth = s * (0.08 + 0.04 * ((i % 3) / 3));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(
      Math.cos(a) * s * 0.5,
      Math.sin(a) * s * 0.5,
      Math.cos(a + Math.sin(t + i) * 0.3) * len,
      Math.sin(a + Math.sin(t + i) * 0.3) * len,
    );
    ctx.stroke();
  }
  ctx.fillStyle = '#0a0d0a';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.42, 0, TAU);
  ctx.fill();
  ctx.restore();
  drawFace(ctx, x, y, s * 0.34, { mouth: 0.7 + pulse(t, 2) * 0.3, pale: '#9aa39a' });
}

function drawShifter(ctx, t, x, y, s) {
  const morph = Math.sin(t * 0.9) * 0.5 + 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#070711';
  ctx.beginPath();
  for (let i = 0; i <= 24; i += 1) {
    const a = (i / 24) * TAU;
    const wob = 1 + Math.sin(a * 3 + t * 1.4) * 0.16 * morph + Math.sin(a * 5 - t) * 0.08;
    const px = Math.cos(a) * s * 1.05 * wob;
    const py = Math.sin(a) * s * 1.3 * wob;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (pulse(t, 0.6) > 0.55) {
    drawFace(ctx, x, y - s * 0.2, s * 0.5, { mouth: pulse(t, 3) * 0.6, pale: '#c6bcb4', look: Math.sin(t) });
  } else {
    ctx.fillStyle = 'rgba(200, 190, 180, 0.2)';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.5, s * 0.3, s * 0.16, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y + s * 0.25, s * 0.34, s * 0.14, 0, 0, TAU);
    ctx.fill();
  }
}

function drawVigil(ctx, t, x, y, s) {
  ctx.save();
  ctx.translate(x + Math.sin(t * 0.7) * s * 0.04, y);
  ctx.fillStyle = '#04050a';
  ctx.beginPath();
  ctx.moveTo(-s * 0.5, s * 2.3);
  ctx.quadraticCurveTo(-s * 0.72, s * 0.2, -s * 0.22, -s * 0.5);
  ctx.lineTo(s * 0.22, -s * 0.5);
  ctx.quadraticCurveTo(s * 0.72, s * 0.2, s * 0.5, s * 2.3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(x + Math.sin(t * 0.6) * s * 0.05, y - s * 0.95);
  ctx.rotate(Math.sin(t * 0.5) * 0.09);
  ctx.fillStyle = '#e8ded1';
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.34, s * 0.46, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(90, 80, 76, 0.4)';
  ctx.beginPath();
  ctx.ellipse(-s * 0.1, s * 0.05, s * 0.24, s * 0.3, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawGrin(ctx, t, x, y, s) {
  const w = s * 1.9;
  const open = s * (0.5 + pulse(t, 1.2) * 0.4);
  ctx.fillStyle = 'rgba(3, 3, 5, 0.95)';
  ctx.beginPath();
  ctx.ellipse(x, y, w, open * 1.05, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#efe7d8';
  const teeth = 13;
  for (let i = 0; i < teeth; i += 1) {
    const u = i / (teeth - 1);
    const tx = lerp(x - w * 0.9, x + w * 0.9, u);
    const edge = Math.sqrt(Math.max(0, 1 - ((tx - x) / w) ** 2)) * open;
    const h = s * (0.16 + 0.07 * Math.sin(i * 2.1));
    ctx.beginPath();
    ctx.moveTo(tx - s * 0.07, y - edge);
    ctx.lineTo(tx + s * 0.07, y - edge);
    ctx.lineTo(tx, y - edge + h);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(tx - s * 0.07, y + edge);
    ctx.lineTo(tx + s * 0.07, y + edge);
    ctx.lineTo(tx, y + edge - h * 0.9);
    ctx.closePath();
    ctx.fill();
  }
}

function drawThing(ctx, t, x, y, s) {
  const morph = Math.sin(t * 0.9) * 0.5 + 0.5;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.1) * s * 0.1);
  ctx.fillStyle = '#0a1410';
  ctx.beginPath();
  for (let i = 0; i <= 26; i += 1) {
    const a = (i / 26) * TAU;
    const wob = 1 + Math.sin(a * 3 + t * 1.6) * 0.2 * morph + Math.sin(a * 6 - t) * 0.09;
    const px = Math.cos(a) * s * 1.1 * wob;
    const py = Math.sin(a) * s * 1.35 * wob;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#cfe8a0';
    ctx.beginPath();
    ctx.ellipse(x + side * s * 0.34, y - s * 0.25, s * 0.16, s * 0.1, side * 0.2, 0, TAU);
    ctx.fill();
  }
}

function drawHands(ctx, t, x, y, s) {
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * TAU + t * 0.2;
    const r = s * (0.7 + 0.5 * pulse(t, 1 + i * 0.07, i));
    const hx = x + Math.cos(a) * r;
    const hy = y + Math.sin(a) * r * 0.8;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = i % 2 ? '#ddd2c6' : '#cbbfb2';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.22, s * 0.3, 0, 0, TAU);
    ctx.fill();
    for (let f = -2; f <= 2; f += 1) {
      ctx.beginPath();
      ctx.ellipse(f * s * 0.08, -s * 0.3, s * 0.05, s * (0.16 + 0.05 * pulse(t, 2, i + f)), 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawEcho(ctx, t, x, y, s) {
  for (let k = 3; k >= 0; k -= 1) {
    const r = s * (0.4 + k * 0.32) + Math.sin(t * 2 - k) * s * 0.06;
    ctx.strokeStyle = `rgba(120, 210, 220, ${0.12 + k * 0.05})`;
    ctx.lineWidth = s * 0.06;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.stroke();
  }
  const open = s * (0.3 + pulse(t, 1.6) * 0.35);
  ctx.fillStyle = '#05080a';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.5, open, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#dfe9ef';
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * s * 0.12 - s * 0.03, y - open * 0.9);
    ctx.lineTo(x + i * s * 0.12 + s * 0.03, y - open * 0.9);
    ctx.lineTo(x + i * s * 0.12, y - open * 0.4);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWidth(ctx, t, x, y, s) {
  const breathe = s * (1 + 0.06 * Math.sin(t * 1.2));
  ctx.fillStyle = '#101820';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 1.7 * breathe, s * 0.42, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180, 210, 220, 0.25)';
  ctx.lineWidth = s * 0.03;
  for (let i = -5; i <= 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * s * 0.28, y - s * 0.3);
    ctx.lineTo(x + i * s * 0.28, y + s * 0.3);
    ctx.stroke();
  }
  drawFace(ctx, x, y, s * 0.26, { mouth: 0.5 + pulse(t, 1.1) * 0.3, pale: '#9fb0b8', look: Math.sin(t * 0.7) });
}

function drawNames(ctx, t, x, y, s) {
  ctx.save();
  ctx.globalAlpha = 0.6 + 0.25 * Math.sin(t * 1.5);
  ctx.fillStyle = '#dfe9ef';
  ctx.font = `700 ${Math.round(s * 0.26)}px monospace`;
  ctx.textAlign = 'center';
  const glyphs = ['E', 'L', 'I', 'M', 'A', 'R', 'J', 'O', 'N', 'R', 'E', 'Y', 'S', 'T'];
  for (let row = 0; row < 7; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const gx = x + (col - 2) * s * 0.3;
      const gy = y + (row - 3) * s * 0.34 + Math.sin(t * 3 + row * 2 + col) * s * 0.03;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(-1, 1);
      ctx.fillText(glyphs[(row * 5 + col) % glyphs.length], 0, 0);
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawLamprey(ctx, t, x, y, s) {
  const open = s * (0.5 + pulse(t, 1.7) * 0.35);
  ctx.fillStyle = '#0c0709';
  ctx.beginPath();
  ctx.arc(x, y, s * 0.8, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1a0d10';
  ctx.beginPath();
  ctx.arc(x, y, s * 0.62, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e9e0d2';
  const n = 20;
  for (let ring = 0; ring < 3; ring += 1) {
    const r = s * (0.6 - ring * 0.16);
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * TAU + t * (ring + 1) * 0.3;
      const tx = x + Math.cos(a) * r;
      const ty = y + Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(tx - s * 0.03, ty);
      ctx.lineTo(tx + s * 0.03, ty);
      ctx.lineTo(tx + Math.cos(a) * s * 0.1, ty + Math.sin(a) * s * 0.1);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = '#05070a';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.16, open * 0.3, 0, 0, TAU);
  ctx.fill();
}

function drawVoice(ctx, t, x, y, s) {
  const open = s * (0.5 + pulse(t, 2.4) * 0.4);
  ctx.fillStyle = '#0a0806';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.6, open, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#efe7d8';
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * s * 0.16 - s * 0.02, y - open * 0.8);
    ctx.lineTo(x + i * s * 0.16 + s * 0.02, y - open * 0.8);
    ctx.lineTo(x + i * s * 0.16, y + open * 0.8);
    ctx.closePath();
    ctx.fill();
  }
  for (let k = 0; k < 3; k += 1) {
    const r = ((t * 90 + k * 50) % 150);
    ctx.strokeStyle = `rgba(220, 190, 150, ${0.4 * (1 - r / 150)})`;
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.arc(x, y, s * 0.7 + r, 0, TAU);
    ctx.stroke();
  }
}

function drawCrawl(ctx, t, x, y, s) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 4) * s * 0.08);
  ctx.fillStyle = '#0a0c08';
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 1.5, s * 0.34, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#0a0c08';
  ctx.lineWidth = s * 0.08;
  ctx.lineCap = 'round';
  for (let i = -4; i <= 4; i += 1) {
    const lx = i * s * 0.28;
    for (const side of [-1, 1]) {
      const sw = Math.sin(t * 6 + i + (side > 0 ? Math.PI : 0)) * s * 0.2;
      ctx.beginPath();
      ctx.moveTo(lx, side * s * 0.2);
      ctx.quadraticCurveTo(lx + sw, side * s * 0.9, lx + sw * 2, side * s * 1.4);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#070906';
  ctx.beginPath();
  ctx.arc(s * 1.5, 0, s * 0.38, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e0d6c8';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(s * 1.6, side * s * 0.12, s * 0.07, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawHollow(ctx, t, x, y, s) {
  ctx.save();
  ctx.translate(x + Math.sin(t * 0.8) * s * 0.05, y);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.1, s * 1.05, s * 1.2, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#d9cec1';
  ctx.beginPath();
  ctx.ellipse(0, 0, s, s * 1.15, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(120, 108, 100, 0.3)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * s * 0.34, -s * 0.05, s * 0.22, s * 0.5, side * 0.1, 0, TAU);
    ctx.fill();
  }
  const open = s * (0.5 + pulse(t, 1.4) * 0.35);
  ctx.fillStyle = '#0b0707';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.3, s * 0.5, open, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawReflect(ctx, t, x, y, s) {
  ctx.fillStyle = 'rgba(40, 50, 66, 0.5)';
  ctx.fillRect(x - s * 1.6, y - s * 1.7, s * 3.2, s * 3.4);
  ctx.strokeStyle = 'rgba(170, 190, 210, 0.5)';
  ctx.lineWidth = s * 0.12;
  ctx.strokeRect(x - s * 1.6, y - s * 1.7, s * 3.2, s * 3.4);
  ctx.strokeStyle = 'rgba(200, 220, 235, 0.5)';
  ctx.lineWidth = s * 0.05;
  ctx.beginPath();
  ctx.moveTo(x - s, y - s * 1.5);
  ctx.lineTo(x - s * 0.2, y + s * 0.2);
  ctx.lineTo(x + s * 0.6, y - s * 0.4);
  ctx.lineTo(x + s * 1.2, y + s * 1.4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(80, 100, 120, 0.6)';
  ctx.lineWidth = s * 0.06;
  ctx.beginPath();
  ctx.moveTo(x + s * 0.9, y - s * 1.4);
  ctx.lineTo(x + s * 0.2, y + s * 0.1);
  ctx.lineTo(x - s * 0.8, y - s * 0.3);
  ctx.stroke();
  drawFace(ctx, x, y + Math.sin(t * 1.3) * s * 0.1, s * 0.5, {
    mouth: 0.4 + pulse(t, 1.3) * 0.4,
    pale: '#aebbca',
    look: -Math.sin(t * 0.7),
  });
}

function drawStaticFace(ctx, t, x, y, s) {
  ctx.fillStyle = '#0a0a0c';
  ctx.fillRect(x - s * 1.4, y - s * 1.2, s * 2.8, s * 2.4);
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#dfe9ef';
  for (let i = 0; i < 120; i += 1) {
    ctx.fillRect(x - s * 1.4 + Math.random() * s * 2.8, y - s * 1.2 + Math.random() * s * 2.4, s * 0.05, s * 0.05);
  }
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.7 + 0.3 * pulse(t, 5);
  drawFace(ctx, x, y, s * 0.7, { mouth: 0.6 + pulse(t, 2.2) * 0.35, pale: '#c2b9ae', look: Math.sin(t * 4) * 0.5 });
  ctx.restore();
  ctx.strokeStyle = 'rgba(8, 8, 10, 0.9)';
  ctx.lineWidth = s * 0.05;
  for (let k = 0; k < 3; k += 1) {
    const yy = y + Math.sin(t * 3 + k) * s * 1.2;
    ctx.beginPath();
    ctx.moveTo(x - s * 1.4, yy);
    ctx.lineTo(x + s * 1.4, yy);
    ctx.stroke();
  }
}

export function drawMonster(ctx, kind, t, x, y, s) {
  if (kind === 'vigil') drawVigil(ctx, t, x, y, s);
  else if (kind === 'grin') drawGrin(ctx, t, x, y, s);
  else if (kind === 'thing') drawThing(ctx, t, x, y, s);
  else if (kind === 'hands') drawHands(ctx, t, x, y, s);
  else if (kind === 'echo') drawEcho(ctx, t, x, y, s);
  else if (kind === 'width') drawWidth(ctx, t, x, y, s);
  else if (kind === 'names') drawNames(ctx, t, x, y, s);
  else if (kind === 'lamprey') drawLamprey(ctx, t, x, y, s);
  else if (kind === 'voice') drawVoice(ctx, t, x, y, s);
  else if (kind === 'crawl') drawCrawl(ctx, t, x, y, s);
  else if (kind === 'hollow') drawHollow(ctx, t, x, y, s);
  else if (kind === 'reflect') drawReflect(ctx, t, x, y, s);
  else if (kind === 'static') drawStaticFace(ctx, t, x, y, s);
  else drawWatcher(ctx, t, x, y, s);
}

export function drawPanicPerson(ctx, x, y, s, t, intensity = 1) {
  const shiver = (Math.sin(t * 36) * 0.06 + Math.sin(t * 53) * 0.03) * s * intensity;
  const bob = Math.sin(t * 42) * s * 0.03;
  ctx.save();
  ctx.translate(x + shiver, y + bob);
  ctx.strokeStyle = '#1c222a';
  ctx.fillStyle = '#1c222a';
  ctx.lineWidth = s * 0.24;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * s * 0.3, s * 0.55);
    ctx.quadraticCurveTo(side * s, s * 0.1 + Math.sin(t * 26 + side) * s * 0.14, side * s * 0.8, -s * 0.6);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-s * 0.5, s * 1.5);
  ctx.quadraticCurveTo(-s * 0.7, s * 0.5, -s * 0.26, s * 0.1);
  ctx.lineTo(s * 0.26, s * 0.1);
  ctx.quadraticCurveTo(s * 0.7, s * 0.5, s * 0.5, s * 1.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d7ccc0';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.18, s * 0.34, s * 0.42, Math.sin(t * 30) * 0.06, 0, TAU);
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(side * s * 0.13, -s * 0.26, s * 0.11, s * 0.14, 0, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#0a0a0a';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * s * 0.13 + Math.sin(t * 4) * s * 0.03, -s * 0.24, s * 0.055, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#160a0a';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.08, s * 0.13, s * (0.1 + 0.1 * pulse(t, 8)), 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(200, 230, 255, 0.7)';
  for (let i = 0; i < 3; i += 1) {
    const dx = (i - 1) * s * 0.34;
    const dy = -s * 0.4 - ((t * 60 + i * 30) % (s * 0.8));
    ctx.beginPath();
    ctx.arc(dx, dy, s * 0.05, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHorrorMonster(ctx, kind, t, x, y, s) {
  if (kind === 'smiler') drawSmiler(ctx, t, x, y, s);
  else if (kind === 'bloom') drawBloom(ctx, t, x, y, s);
  else if (kind === 'shifter') drawShifter(ctx, t, x, y, s);
  else drawWatcher(ctx, t, x, y, s);
}

export function drawJumpscare(ctx, W, H, kind) {
  ctx.save();
  ctx.fillStyle = kind === 'flash' ? '#e8e2d6' : 'rgba(6, 2, 4, 0.96)';
  ctx.fillRect(0, 0, W, H);
  if (kind !== 'flash') {
    ctx.fillStyle = '#160406';
    ctx.fillRect(0, 0, W, H);
  }
  drawFace(ctx, W / 2, H / 2, H * 0.62, { mouth: 0.96, pale: kind === 'flash' ? '#0d0a0a' : '#e4dccd', look: 0 });
  ctx.restore();
}

function backdrops(ctx, W, H, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawLights(ctx, t, W, H) {
  backdrops(ctx, W, H, '#0a1018', '#02060a');
  const n = 7;
  const flick = Math.floor((t * 1.6) % (n * 2));
  for (let i = 0; i < n; i += 1) {
    const on = i <= flick && flick < n;
    const x = 90 + i * 122;
    ctx.fillStyle = 'rgba(6, 10, 16, 0.9)';
    ctx.fillRect(x - 46, 60, 92, 360);
    if (on) {
      ctx.fillStyle = 'rgba(150, 190, 210, 0.22)';
      ctx.fillRect(x - 44, 62, 88, 356);
    }
    ctx.strokeStyle = 'rgba(120, 160, 180, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 46, 60, 92, 360);
  }
  if (flick < n) {
    for (let i = n - 1; i > flick; i -= 1) {
      drawFace(ctx, 90 + i * 122, 250, 26, { mouth: 0.5 + pulse(t, 1.4, i) * 0.3, pale: '#cabfb2' });
    }
  }
  drawMonster(ctx, activeMonster, t, W - 150, H - 120, 46);
}

function drawTank(ctx, t, W, H) {
  backdrops(ctx, W, H, '#1a2330', '#080c12');
  const cx = W / 2;
  const cy = H / 2;
  ctx.fillStyle = 'rgba(4, 8, 14, 0.9)';
  ctx.fillRect(cx - 320, cy - 190, 640, 380);
  ctx.strokeStyle = 'rgba(150, 180, 200, 0.4)';
  ctx.lineWidth = 4;
  ctx.strokeRect(cx - 320, cy - 190, 640, 380);
  ctx.fillStyle = '#4a4438';
  ctx.fillRect(cx - 312, cy + 40, 624, 140);
  ctx.fillStyle = '#6b6555';
  ctx.fillRect(cx - 312, cy + 120, 624, 60);
  const bx = cx + 120;
  ctx.strokeStyle = '#8a8676';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(bx - 22, cy + 60);
  ctx.lineTo(bx - 22, cy + 122);
  ctx.moveTo(bx + 22, cy + 60);
  ctx.lineTo(bx + 22, cy + 122);
  ctx.moveTo(bx - 22, cy + 122);
  ctx.lineTo(bx + 22, cy + 122);
  ctx.stroke();
  drawMonster(ctx, activeMonster, t, bx, cy + 26, 34);
}

function drawDoor(ctx, t, W, H) {
  backdrops(ctx, W, H, '#20242a', '#0a0d10');
  ctx.fillStyle = '#2b2a26';
  ctx.fillRect(0, H - 150, W, 150);
  const dx = W / 2;
  const open = Math.min(1, Math.max(0, (t - 14) / 6));
  ctx.save();
  ctx.translate(dx, H - 150);
  ctx.fillStyle = '#141210';
  ctx.fillRect(-90, -260, 180, 260);
  ctx.fillStyle = '#241f1a';
  ctx.fillRect(-92, -262, 184, 262);
  ctx.fillStyle = '#0a0806';
  ctx.fillRect(-92 + open * 180, -262, 184, 262);
  ctx.fillStyle = '#c9b06a';
  ctx.beginPath();
  ctx.arc(60 - open * 180, -120, 7, 0, TAU);
  ctx.fill();
  ctx.restore();
  if (open > 0.05) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(dx - 92 + open * 180, H - 412, 184, 262);
    drawMonster(ctx, activeMonster, t, dx + open * 120, H - 260, 40);
  }
  ctx.fillStyle = 'rgba(30, 30, 34, 0.6)';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.ellipse(60 + i * 150, H - 120 + (i % 2) * 30, 22, 8, 0, 0, TAU);
    ctx.fill();
  }
}

function drawLocker(ctx, t, W, H) {
  backdrops(ctx, W, H, '#161a20', '#070a0d');
  for (let i = 0; i < 6; i += 1) {
    const x = 70 + i * 140;
    ctx.fillStyle = i === 2 ? 'rgba(20, 40, 30, 0.9)' : 'rgba(24, 30, 36, 0.9)';
    ctx.fillRect(x, 90, 110, 340);
    ctx.strokeStyle = 'rgba(120, 150, 170, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 90, 110, 340);
    ctx.fillStyle = 'rgba(200, 220, 230, 0.5)';
    ctx.fillRect(x + 88, 250, 8, 30);
  }
  if (pulse(t, 0.5) > 0.6) {
    const x = 70 + 2 * 140;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x, 90, 110, 340);
    drawMonster(ctx, activeMonster, t, x + 55, 260, 30);
  }
}

function drawSonar(ctx, t, W, H) {
  backdrops(ctx, W, H, '#04101c', '#010409');
  ctx.fillStyle = '#12181e';
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.quadraticCurveTo(W / 2, 130, W, 40);
  ctx.lineTo(W, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  const src = { x: W / 2, y: 80 };
  for (let k = 0; k < 4; k += 1) {
    const r = ((t * 150 + k * 90) % 360);
    ctx.strokeStyle = `rgba(90, 200, 210, ${0.35 * (1 - r / 360)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(src.x, src.y, r, 0, Math.PI);
    ctx.stroke();
  }
  drawMonster(ctx, activeMonster, t, W / 2, H - 90 + Math.sin(t) * 10, 60);
}

function drawNet(ctx, t, W, H) {
  backdrops(ctx, W, H, '#0a141c', '#030608');
  ctx.fillStyle = 'rgba(20, 60, 80, 0.5)';
  ctx.fillRect(0, 200, W, H - 200);
  const lift = Math.min(1, t / 12);
  const ny = 190 + Math.sin(t * 0.8) * 20 - lift * 40;
  ctx.strokeStyle = 'rgba(180, 200, 210, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2, 0);
  ctx.lineTo(W / 2, ny - 40);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W / 2, ny - 40);
  ctx.lineTo(W / 2 - 120, ny + 80);
  ctx.lineTo(W / 2 + 120, ny + 80);
  ctx.closePath();
  ctx.stroke();
  for (let i = 0; i <= 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(lerp(W / 2 - 120, W / 2, i / 8), lerp(ny + 80, ny - 40, 0) + (i / 8) * 0);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(180, 200, 210, 0.28)';
  for (let i = 1; i < 4; i += 1) {
    const yy = ny - 40 + (i / 4) * 120;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 120 * (i / 4), yy);
    ctx.lineTo(W / 2 + 120 * (i / 4), yy);
    ctx.stroke();
  }
  drawMonster(ctx, activeMonster, t, W / 2, ny + 50, 34);
}

function drawSalt(ctx, t, W, H) {
  backdrops(ctx, W, H, '#10141a', '#05070a');
  ctx.fillStyle = 'rgba(30, 46, 56, 0.55)';
  ctx.fillRect(80, 60, W - 160, H - 120);
  ctx.strokeStyle = 'rgba(150, 180, 200, 0.3)';
  ctx.lineWidth = 3;
  ctx.strokeRect(80, 60, W - 160, H - 120);
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#dfe9ef';
  ctx.font = '700 26px monospace';
  ctx.textAlign = 'center';
  const names = ['ELI', 'MARA', 'JON', 'PRI', 'SAM', 'REY', 'TOMM', 'ILA'];
  names.forEach((n, i) => {
    ctx.save();
    ctx.translate(W / 2, 130 + i * 46);
    ctx.scale(-1, 1);
    ctx.fillText(n, 0, 0);
    ctx.restore();
  });
  ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(80, 60, W - 160, H - 120);
  drawMonster(ctx, activeMonster, t, W / 2, H / 2, 70 + Math.sin(t * 0.7) * 6);
}

function drawBuoy(ctx, t, W, H) {
  backdrops(ctx, W, H, '#081420', '#010307');
  ctx.fillStyle = 'rgba(30, 60, 80, 0.4)';
  for (let i = 0; i < 5; i += 1) {
    const y = 320 + i * 30 + Math.sin(t * 1.2 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(W / 2, y + 12, W, y);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
  }
  const bx = W / 2 + Math.sin(t * 1.1) * 20;
  const by = 180 + Math.sin(t * 1.3) * 12;
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(bx, by, 26, 40, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#3a5666';
  ctx.fillRect(bx - 3, by - 80, 6, 50);
  ctx.strokeStyle = 'rgba(120, 220, 220, 0.5)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 3; k += 1) {
    const r = (t * 60 + k * 40) % 120;
    ctx.beginPath();
    ctx.arc(bx, by + 40, r, 0, Math.PI);
    ctx.stroke();
  }
  if (pulse(t, 0.4) > 0.65) {
    ctx.globalAlpha = 0.5;
    drawMonster(ctx, activeMonster, t, W - 130, H - 150, 34);
    ctx.globalAlpha = 1;
  }
}

function drawHall(ctx, t, W, H) {
  backdrops(ctx, W, H, '#0c1016', '#030507');
  ctx.fillStyle = 'rgba(18, 24, 30, 0.9)';
  ctx.beginPath();
  ctx.moveTo(W * 0.36, 120);
  ctx.lineTo(W * 0.64, 120);
  ctx.lineTo(W * 0.92, H);
  ctx.lineTo(W * 0.08, H);
  ctx.closePath();
  ctx.fill();
  for (let i = 1; i <= 4; i += 1) {
    const y = 120 + (H - 120) * (i / 5);
    const w = lerp(W * 0.28, W * 0.84, i / 5);
    ctx.strokeStyle = `rgba(90, 110, 130, ${0.28 - i * 0.03})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - w / 2, y);
    ctx.lineTo(W / 2 + w / 2, y);
    ctx.stroke();
  }
  const doorW = 90;
  ctx.fillStyle = '#0a0c10';
  ctx.fillRect(W / 2 - doorW / 2, H - 300, doorW, 300);
  ctx.strokeStyle = 'rgba(140, 170, 200, 0.3)';
  ctx.strokeRect(W / 2 - doorW / 2, H - 300, doorW, 300);
  ctx.fillStyle = 'rgba(255, 209, 102, 0.7)';
  ctx.fillRect(W / 2 + 30, H - 170, 8, 12);
  const z = H - 260;
  drawMonster(ctx, activeMonster, t, W / 2, z, 24 + Math.sin(t * 0.5) * 3);
}

function drawCave(ctx, t, W, H) {
  backdrops(ctx, W, H, '#141114', '#040304');
  ctx.fillStyle = '#1c1a1c';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let x = 0; x <= W; x += 60) ctx.lineTo(x, 60 + Math.sin(x * 0.02 + 1) * 40);
  ctx.lineTo(W, 0);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 60) ctx.lineTo(x, H - 80 - Math.sin(x * 0.018) * 40);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  const amp = pulse(t, 1.4) * 24;
  for (let k = 0; k < 3; k += 1) {
    ctx.strokeStyle = `rgba(200, 220, 230, ${0.12 - k * 0.03})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 200 + amp + k * 60, 0, TAU);
    ctx.stroke();
  }
  drawMonster(ctx, activeMonster, t, W / 2, H / 2 + Math.sin(t * 1.1) * 8, 60);
}

function drawMirror(ctx, t, W, H) {
  backdrops(ctx, W, H, '#0c0e14', '#030306');
  ctx.fillStyle = 'rgba(40, 50, 66, 0.6)';
  ctx.fillRect(180, 70, W - 360, H - 140);
  ctx.strokeStyle = 'rgba(170, 190, 210, 0.5)';
  ctx.lineWidth = 6;
  ctx.strokeRect(180, 70, W - 360, H - 140);
  const lag = Math.sin(t * 1.2) * 14;
  drawMonster(ctx, activeMonster, t, W / 2, H / 2, 40);
  ctx.globalAlpha = 0.5;
  drawFace(ctx, W / 2 - lag, H / 2 - 40, 34, { mouth: 0.4 + pulse(t, 1.3) * 0.3, pale: '#8fa4b3' });
  ctx.globalAlpha = 1;
}

function drawTv(ctx, t, W, H) {
  backdrops(ctx, W, H, '#0a0a0c', '#020202');
  ctx.fillStyle = '#141416';
  ctx.fillRect(120, 70, W - 240, H - 160);
  const sx = 120;
  const sy = 70;
  const sw = W - 240;
  const sh = H - 160;
  ctx.fillStyle = '#2a2622';
  ctx.fillRect(sx + 30, sy + 30, sw - 60, sh - 60);
  ctx.save();
  ctx.beginPath();
  ctx.rect(sx + 30, sy + 30, sw - 60, sh - 60);
  ctx.clip();
  ctx.fillStyle = '#3a3630';
  ctx.fillRect(sx + 60, sy + 90, sw - 120, sh - 120);
  ctx.fillStyle = '#241f1a';
  ctx.fillRect(sx + 90, sy + 180, 90, 90);
  ctx.fillRect(sx + 90, sy + 300, 300, 40);
  if (pulse(t, 0.5) > 0.45) {
    drawMonster(ctx, activeMonster, t, sx + sw - 150, sy + 220, 40);
  }
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#dfe9ef';
  for (let i = 0; i < 160; i += 1) {
    ctx.fillRect(sx + Math.random() * (W - 240), sy + Math.random() * (H - 160), 2, 2);
  }
  ctx.restore();
  ctx.fillStyle = '#0a0a0c';
  ctx.fillRect(sx + 30, sy + 30, sw - 60, sh - 60);
  if (pulse(t, 0.4) > 0.7) {
    ctx.fillStyle = 'rgba(30, 40, 44, 0.5)';
    ctx.fillRect(sx + 60, sy + 90, sw - 120, sh - 120);
    drawMonster(ctx, activeMonster, t, sx + sw - 150, sy + 220, 44);
  }
}

export function drawHorrorScene(ctx, scene, monster, t, W, H) {
  activeMonster = monster ?? 'watcher';
  if (scene === 'tank') drawTank(ctx, t, W, H);
  else if (scene === 'door') drawDoor(ctx, t, W, H);
  else if (scene === 'locker') drawLocker(ctx, t, W, H);
  else if (scene === 'sonar') drawSonar(ctx, t, W, H);
  else if (scene === 'net') drawNet(ctx, t, W, H);
  else if (scene === 'salt') drawSalt(ctx, t, W, H);
  else if (scene === 'buoy') drawBuoy(ctx, t, W, H);
  else if (scene === 'hall') drawHall(ctx, t, W, H);
  else if (scene === 'cave') drawCave(ctx, t, W, H);
  else if (scene === 'mirror') drawMirror(ctx, t, W, H);
  else if (scene === 'tv') drawTv(ctx, t, W, H);
  else drawLights(ctx, t, W, H);
  drawPanicPerson(ctx, 108, H - 196, 30, t);
  return scene === 'tank';
}

let sharkSilhouette = null;

export function drawBlackShark(ctx, x, y, r, heading = 0, flip = 1) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return;
  const size = Math.ceil(r * 9);
  if (!sharkSilhouette || sharkSilhouette.width < size) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    let g = null;
    try {
      g = canvas.getContext ? canvas.getContext('2d') : null;
    } catch {
      g = null;
    }
    if (!g) return;
    g.translate(size / 2, size / 2);
    drawSharkBody(g, r, { age: 0 });
    if (typeof g.setTransform === 'function') g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#000000';
    g.fillRect(0, 0, size, size);
    sharkSilhouette = canvas;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.rotate(heading);
  ctx.drawImage(sharkSilhouette, -sharkSilhouette.width / 2, -sharkSilhouette.height / 2);
  ctx.restore();
}

function drawStingrayEmoji(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI);
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.lineTo(s, 0);
  ctx.lineTo(0, s);
  ctx.lineTo(-s, 0);
  ctx.closePath();
  ctx.fillStyle = '#c9b06a';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, s * 0.2);
  ctx.quadraticCurveTo(s * 0.9, s * 0.4, s * 1.7, s * 0.1);
  ctx.lineWidth = Math.max(1, s * 0.16);
  ctx.strokeStyle = '#c9b06a';
  ctx.stroke();
  ctx.fillStyle = '#1a1a1a';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * s * 0.35, -s * 0.2, s * 0.14, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = Math.max(1, s * 0.12);
  ctx.beginPath();
  ctx.arc(0, -s * 0.05, s * 0.4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawBlobfishEmoji(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.ellipse(0, 0, s, s * 0.86, 0, 0, TAU);
  ctx.fillStyle = '#e6a6b4';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-s * 0.32, -s * 0.1, s * 0.16, s * 0.2, 0, 0, TAU);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-s * 0.32, -s * 0.02, s * 0.08, 0, TAU);
  ctx.fillStyle = '#1a1a1a';
  ctx.fill();
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = Math.max(1, s * 0.1);
  ctx.beginPath();
  ctx.arc(0, s * 0.5, s * 0.4, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawSharkEmoji(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(-s, -s * 0.55);
  ctx.lineTo(s * 0.9, -s * 0.2);
  ctx.quadraticCurveTo(s * 1.15, 0, s * 0.9, s * 0.2);
  ctx.lineTo(-s, s * 0.55);
  ctx.quadraticCurveTo(-s * 0.4, 0, -s, -s * 0.55);
  ctx.closePath();
  ctx.fillStyle = '#6f7a86';
  ctx.fill();
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = Math.max(1, s * 0.12);
  ctx.beginPath();
  ctx.moveTo(-s * 0.7, -s * 0.42);
  ctx.lineTo(-s * 0.3, -s * 0.14);
  ctx.stroke();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(-s * 0.2, -s * 0.12, s * 0.1, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = Math.max(1, s * 0.12);
  ctx.beginPath();
  ctx.moveTo(s * 0.2, s * 0.24);
  ctx.lineTo(s * 0.42, s * 0.08);
  ctx.lineTo(s * 0.6, s * 0.24);
  ctx.stroke();
  ctx.restore();
}

export function drawHorrorEmoji(ctx, key, x, y, s) {
  if (key === 'stingray') drawStingrayEmoji(ctx, x, y, s);
  else if (key === 'blobfish') drawBlobfishEmoji(ctx, x, y, s);
  else drawSharkEmoji(ctx, x, y, s);
}
