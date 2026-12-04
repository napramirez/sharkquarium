import { TAU } from '../engine/math.js';
import { drawAnglerBody } from './anglerfish.js';
import { drawLoosejaw } from './deepfish.js';

function grad(ctx, y0, y1, top, bottom) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}

function eyes(ctx, r, x, y, size, color = '#0c1014') {
  ctx.fillStyle = '#f4fbff';
  ctx.beginPath();
  ctx.arc(x, y, size, 0, TAU);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x + size * 0.15, y, size * 0.55, 0, TAU);
  ctx.fill();
}

export function drawVampireSquid(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  ctx.rotate(Math.sin(age * 1.6) * 0.05);
  ctx.lineCap = 'round';

  const arms = 8;
  const baseX = r * 1.05;
  const spreadTotal = 1.5;
  const armPoint = (i, t) => {
    const a = (i / (arms - 1) - 0.5) * spreadTotal;
    const len = r * 2.5 * (0.84 + 0.16 * Math.sin(i * 1.7));
    const wave = Math.sin(age * 3 + i * 0.9) * r * 0.22 * t;
    return { x: baseX + Math.cos(a) * len * t, y: Math.sin(a) * len * t + wave };
  };

  ctx.fillStyle = 'rgba(120, 20, 40, 0.32)';
  for (let i = 0; i < arms - 1; i += 1) {
    const steps = 12;
    ctx.beginPath();
    const b = armPoint(i, 0);
    ctx.moveTo(b.x, b.y);
    for (let s = 0; s <= steps; s += 1) {
      const p = armPoint(i, s / steps);
      ctx.lineTo(p.x, p.y);
    }
    for (let s = steps; s >= 0; s -= 1) {
      const p = armPoint(i + 1, s / steps);
      ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.fill();
  }

  for (const side of [-1, 1]) {
    const t0 = 2.2;
    const t1 = 3.0;
    const tm = (t0 + t1) / 2;
    const ax = r * (0.1 + 1.25 * Math.cos(t0));
    const ay = r * (side * 0.92 * Math.sin(t0));
    const bx = r * (0.1 + 1.25 * Math.cos(t1));
    const by = r * (side * 0.92 * Math.sin(t1));
    ctx.fillStyle = 'rgba(122, 22, 40, 0.85)';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(r * (0.1 + 1.9 * Math.cos(tm)), r * (side * 1.6 * Math.sin(tm)), bx, by);
    ctx.quadraticCurveTo(r * (0.1 + 1.25 * Math.cos(tm)), r * (side * 0.92 * Math.sin(tm)), ax, ay);
    ctx.closePath();
    ctx.fill();
  }

  ctx.beginPath();
  ctx.ellipse(r * 0.1, 0, r * 1.25, r * 0.92, 0, 0, TAU);
  ctx.fillStyle = grad(ctx, -r, r, '#7a1626', '#38070f');
  ctx.fill();
  ctx.strokeStyle = '#240510';
  ctx.lineWidth = r * 0.06;
  ctx.stroke();
  ctx.fillStyle = 'rgba(210, 80, 105, 0.18)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.15, -r * 0.35, r * 0.7, r * 0.3, -0.2, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = '#5c1020';
  ctx.lineWidth = r * 0.09;
  for (let i = 0; i < arms; i += 1) {
    const steps = 12;
    ctx.beginPath();
    const b = armPoint(i, 0);
    ctx.moveTo(b.x, b.y);
    for (let s = 1; s <= steps; s += 1) {
      const p = armPoint(i, s / steps);
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  for (let i = 0; i < arms; i += 1) {
    for (let d = 1; d <= 5; d += 1) {
      const p = armPoint(i, d / 6);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 0.18);
      g.addColorStop(0, 'rgba(120, 220, 255, 0.9)');
      g.addColorStop(1, 'rgba(120, 220, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 0.18, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#bfefff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 0.05, 0, TAU);
      ctx.fill();
    }
  }

  for (const side of [-1, 1]) {
    const ex = r * 0.7;
    const ey = side * r * 0.42;
    const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, r * 0.42);
    g.addColorStop(0, 'rgba(120, 220, 255, 0.9)');
    g.addColorStop(1, 'rgba(120, 220, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ex, ey, r * 0.42, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#39c6ff';
    ctx.beginPath();
    ctx.arc(ex, ey, r * 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e9faff';
    ctx.beginPath();
    ctx.arc(ex + r * 0.05, ey - r * 0.05, r * 0.08, 0, TAU);
    ctx.fill();
  }

  ctx.restore();
}

export function drawBarreleye(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  ctx.rotate(Math.sin(age * 2) * 0.03);
  const wave = Math.sin(age * 2 + 0.6) * r * 0.08;
  ctx.fillStyle = grad(ctx, -r, r, '#33414b', '#141c23');
  ctx.beginPath();
  ctx.moveTo(-r * 0.75, 0);
  ctx.quadraticCurveTo(-r * 1.6, -r * 0.55, -r * 2.0, -r * 0.8 + wave);
  ctx.quadraticCurveTo(-r * 1.5, -r * 0.25, -r * 1.4, wave * 0.3);
  ctx.quadraticCurveTo(-r * 1.5, r * 0.25, -r * 2.0, r * 0.8 + wave);
  ctx.quadraticCurveTo(-r * 1.6, r * 0.55, -r * 0.75, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0c1216';
  ctx.lineWidth = r * 0.04;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(r * 1.0, 0);
  ctx.quadraticCurveTo(r * 0.2, -r * 0.8, -r * 0.9, -r * 0.4);
  ctx.quadraticCurveTo(-r * 1.3, 0, -r * 0.9, r * 0.4);
  ctx.quadraticCurveTo(r * 0.2, r * 0.8, r * 1.0, 0);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, -r, r, '#3b4a55', '#18222a');
  ctx.fill();
  ctx.strokeStyle = '#0c1216';
  ctx.lineWidth = r * 0.05;
  ctx.stroke();
  ctx.fillStyle = 'rgba(210, 235, 250, 0.22)';
  ctx.beginPath();
  ctx.ellipse(r * 0.25, -r * 0.1, r * 0.7, r * 0.55, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(210, 235, 250, 0.5)';
  ctx.lineWidth = r * 0.04;
  ctx.stroke();
  for (const side of [-1, 1]) {
    const ex = r * 0.4;
    const ey = side * r * 0.34;
    const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, r * 0.42);
    g.addColorStop(0, 'rgba(90, 240, 160, 0.85)');
    g.addColorStop(1, 'rgba(90, 240, 160, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ex, ey, r * 0.42, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#4fd6a0';
    ctx.beginPath();
    ctx.arc(ex, ey, r * 0.3, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#1c5a42';
    ctx.lineWidth = r * 0.04;
    ctx.stroke();
    ctx.fillStyle = '#0c3a2a';
    ctx.beginPath();
    ctx.arc(ex + r * 0.06, ey, r * 0.12, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e6fff2';
    ctx.beginPath();
    ctx.arc(ex + r * 0.12, ey - r * 0.1, r * 0.06, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function drawGulperEel(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  const jawOpen = pose.jawOpen ?? 0.85;
  const BODY = '#3a2417';
  const BODY_DARK = '#1f130b';
  const OUTLINE = '#120a05';
  ctx.save();
  ctx.rotate(Math.sin(age * 3.2) * 0.03);

  const segs = 18;
  const bodyLen = r * 5.0;
  const pts = [];
  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    const neck = Math.min(1, t / 0.18);
    pts.push({
      x: -r * 0.1 - t * bodyLen,
      y: Math.sin(age * 3.4 - t * 3.2) * r * 0.5 * t,
      w: r * (0.24 + 0.24 * Math.sin(neck * Math.PI * 0.5)) * (1 - t * 0.85),
    });
  }

  const bodyGrad = ctx.createLinearGradient(0, -r * 0.5, 0, r * 0.5);
  bodyGrad.addColorStop(0, BODY);
  bodyGrad.addColorStop(1, BODY_DARK);
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y - pts[0].w);
  for (const p of pts) ctx.lineTo(p.x, p.y - p.w);
  for (let i = pts.length - 1; i >= 0; i -= 1) ctx.lineTo(pts[i].x, pts[i].y + pts[i].w);
  ctx.closePath();
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(1.5, r * 0.05);
  ctx.stroke();

  const tailTip = pts[pts.length - 1];
  const tailPrev = pts[pts.length - 2];
  const tailAngle = Math.atan2(tailTip.y - tailPrev.y, tailTip.x - tailPrev.x);
  ctx.save();
  ctx.translate(tailTip.x, tailTip.y);
  ctx.rotate(tailAngle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-r * 0.55, -r * 0.32, -r * 1.15, 0);
  ctx.quadraticCurveTo(-r * 0.55, r * 0.32, 0, 0);
  ctx.closePath();
  ctx.fillStyle = BODY_DARK;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(1.5, r * 0.05);
  ctx.stroke();
  ctx.restore();

  const headX = -r * 0.1;
  const hinge = { x: headX - r * 0.05, y: r * 0.2 };
  const jawAngle = jawOpen * 1.0;
  const jawLen = r * 1.75;
  const jdx = Math.cos(jawAngle);
  const jdy = Math.sin(jawAngle);

  ctx.fillStyle = BODY;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(1.5, r * 0.05);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(headX - r * 0.1, -r * 0.3);
  ctx.lineTo(headX + r * 0.98, -r * 0.02);
  ctx.lineTo(headX - r * 0.1, r * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = BODY_DARK;
  ctx.beginPath();
  ctx.moveTo(hinge.x, hinge.y);
  ctx.quadraticCurveTo(hinge.x + r * 0.3, hinge.y + r * 0.4, hinge.x + jdx * jawLen, hinge.y + jdy * jawLen);
  ctx.quadraticCurveTo(hinge.x + r * 0.2, hinge.y + r * 0.7, hinge.x - r * 0.12, hinge.y + r * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.fillStyle = '#05070a';
  ctx.beginPath();
  ctx.arc(headX + r * 0.34, -r * 0.16, r * 0.12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(220, 210, 190, 0.7)';
  ctx.beginPath();
  ctx.arc(headX + r * 0.38, -r * 0.2, r * 0.035, 0, TAU);
  ctx.fill();

  ctx.restore();
}

export function drawViperfish(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  const jawOpen = pose.jawOpen ?? 0.9;
  const BODY = '#2b3a44';
  const BODY_DARK = '#0c1014';
  const OUTLINE = '#05070a';
  const SPINE = '#9fb0bd';
  ctx.save();
  ctx.rotate(Math.sin(age * 2) * 0.04);

  const segs = 18;
  const bodyLen = r * 5.0;
  const pts = [];
  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    const neck = Math.min(1, t / 0.18);
    pts.push({
      x: -r * 0.1 - t * bodyLen,
      y: Math.sin(age * 3.2 - t * 3.0) * r * 0.42 * t,
      w: r * (0.2 + 0.2 * Math.sin(neck * Math.PI * 0.5)) * (1 - t * 0.82),
    });
  }

  const dorsalA = 3;
  const dorsalB = 15;
  const base = (i, side) => (side < 0
    ? { x: pts[i].x, y: pts[i].y - pts[i].w * 0.7 }
    : { x: pts[i].x, y: pts[i].y + pts[i].w * 0.7 });
  const spineLen = (i, side) => r * (0.34 + 0.26 * Math.abs(Math.sin(i * 1.6 + (side > 0 ? 1.1 : 0))));
  const spineTip = (i, side) => {
    const b = base(i, side);
    return { x: b.x - r * 0.14, y: b.y + side * spineLen(i, side) };
  };

  for (const side of [-1, 1]) {
    ctx.fillStyle = side < 0 ? 'rgba(96, 150, 180, 0.26)' : 'rgba(70, 115, 145, 0.22)';
    for (let i = dorsalA; i < dorsalB; i += 1) {
      const b0 = base(i, side);
      const b1 = base(i + 1, side);
      const t0 = spineTip(i, side);
      const t1 = spineTip(i + 1, side);
      ctx.beginPath();
      ctx.moveTo(b0.x, b0.y);
      ctx.lineTo(t0.x, t0.y);
      ctx.lineTo(t1.x, t1.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.closePath();
      ctx.fill();
    }
  }

  const bodyGrad = ctx.createLinearGradient(0, -r * 0.5, 0, r * 0.5);
  bodyGrad.addColorStop(0, BODY);
  bodyGrad.addColorStop(1, BODY_DARK);
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y - pts[0].w);
  for (const p of pts) ctx.lineTo(p.x, p.y - p.w);
  for (let i = pts.length - 1; i >= 0; i -= 1) ctx.lineTo(pts[i].x, pts[i].y + pts[i].w);
  ctx.closePath();
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(1.5, r * 0.05);
  ctx.stroke();

  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = dorsalA; i <= dorsalB; i += 1) {
      const b = base(i, side);
      const tip = spineTip(i, side);
      ctx.strokeStyle = SPINE;
      ctx.lineWidth = r * 0.045;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(tip.x, tip.y);
      ctx.stroke();
      const glow = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, r * 0.16);
      glow.addColorStop(0, 'rgba(150, 230, 255, 0.8)');
      glow.addColorStop(1, 'rgba(60, 200, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, r * 0.16, 0, TAU);
      ctx.fill();
    }
  }

  const tailTip = pts[pts.length - 1];
  const tailPrev = pts[pts.length - 2];
  const tailAngle = Math.atan2(tailTip.y - tailPrev.y, tailTip.x - tailPrev.x);
  ctx.save();
  ctx.translate(tailTip.x, tailTip.y);
  ctx.rotate(tailAngle);
  const tailCount = 6;
  ctx.fillStyle = 'rgba(90, 140, 170, 0.26)';
  for (let i = 0; i < tailCount - 1; i += 1) {
    const a0 = -0.75 + (i / (tailCount - 1)) * 1.5;
    const a1 = -0.75 + ((i + 1) / (tailCount - 1)) * 1.5;
    const l0 = r * (0.7 + 0.4 * Math.abs(Math.sin(i * 1.5)));
    const l1 = r * (0.7 + 0.4 * Math.abs(Math.sin((i + 1) * 1.5)));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a0) * l0, Math.sin(a0) * l0);
    ctx.lineTo(Math.cos(a1) * l1, Math.sin(a1) * l1);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < tailCount; i += 1) {
    const a = -0.75 + (i / (tailCount - 1)) * 1.5;
    const len = r * (0.7 + 0.4 * Math.abs(Math.sin(i * 1.5)));
    ctx.strokeStyle = SPINE;
    ctx.lineWidth = r * 0.045;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.restore();

  const headX = -r * 0.1;
  const apex = { x: headX, y: -r * 0.04 };
  const topF = { x: headX + r * 1.0, y: -r * 0.52 };
  const arcC = { x: headX + r * 1.38, y: -r * 0.2 };
  const botF = { x: headX + r * 1.0, y: r * 0.1 };
  ctx.beginPath();
  ctx.moveTo(apex.x, apex.y);
  ctx.lineTo(topF.x, topF.y);
  ctx.quadraticCurveTo(arcC.x, arcC.y, botF.x, botF.y);
  ctx.closePath();
  ctx.fillStyle = BODY;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(1.5, r * 0.05);
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.fillStyle = '#05070a';
  ctx.beginPath();
  ctx.arc(headX + r * 0.64, -r * 0.28, r * 0.13, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(160, 205, 225, 0.75)';
  ctx.beginPath();
  ctx.arc(headX + r * 0.68, -r * 0.32, r * 0.04, 0, TAU);
  ctx.fill();

  const hinge = { x: headX - r * 0.02, y: r * 0.14 };
  const jawAngle = jawOpen * 1.0;
  const jawLen = r * 1.75;
  const jdx = Math.cos(jawAngle);
  const jdy = Math.sin(jawAngle);
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = r * 0.22;
  ctx.beginPath();
  ctx.moveTo(hinge.x, hinge.y);
  ctx.lineTo(hinge.x + jdx * jawLen, hinge.y + jdy * jawLen);
  ctx.stroke();
  ctx.strokeStyle = BODY;
  ctx.lineWidth = r * 0.14;
  ctx.beginPath();
  ctx.moveTo(hinge.x, hinge.y);
  ctx.lineTo(hinge.x + jdx * jawLen, hinge.y + jdy * jawLen);
  ctx.stroke();

  const quadP = (p0, c, p1, u) => ({
    x: (1 - u) * (1 - u) * p0.x + 2 * (1 - u) * u * c.x + u * u * p1.x,
    y: (1 - u) * (1 - u) * p0.y + 2 * (1 - u) * u * c.y + u * u * p1.y,
  });
  ctx.fillStyle = '#dfe6ea';
  for (let i = 0; i < 5; i += 1) {
    const u = 0.12 + (i / 4) * 0.76;
    const p = quadP(topF, arcC, botF, u);
    const len = r * (0.28 + 0.34 * (1 - Math.abs(2 * u - 1)));
    const w = r * 0.04;
    ctx.beginPath();
    ctx.moveTo(p.x - w, p.y);
    ctx.lineTo(p.x + w, p.y);
    ctx.lineTo(p.x + r * 0.06, p.y + len);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 4; i += 1) {
    const s = 0.28 + (i / 3) * 0.6;
    const px = hinge.x + jdx * jawLen * s;
    const py = hinge.y + jdy * jawLen * s;
    const len = r * (0.26 + 0.3 * (1 - Math.abs(2 * s - 1)));
    const w = r * 0.04;
    ctx.beginPath();
    ctx.moveTo(px - jdy * w, py + jdx * w);
    ctx.lineTo(px + jdy * w, py - jdx * w);
    ctx.lineTo(px + jdy * len, py - jdx * len);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function drawDumboOctopus(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  ctx.rotate(Math.sin(age * 1.6) * 0.05);
  ctx.lineCap = 'round';

  const arms = 8;
  const baseX = r * 1.05;
  const spreadTotal = 1.5;
  const armPoint = (i, t) => {
    const a = (i / (arms - 1) - 0.5) * spreadTotal;
    const len = r * 1.15 * (0.84 + 0.16 * Math.sin(i * 1.7));
    const wave = Math.sin(age * 3 + i * 0.9) * r * 0.14 * t;
    return { x: baseX + Math.cos(a) * len * t, y: Math.sin(a) * len * t + wave };
  };

  ctx.fillStyle = 'rgba(120, 20, 40, 0.32)';
  for (let i = 0; i < arms - 1; i += 1) {
    const steps = 10;
    ctx.beginPath();
    const b = armPoint(i, 0);
    ctx.moveTo(b.x, b.y);
    for (let s = 0; s <= steps; s += 1) {
      const p = armPoint(i, s / steps);
      ctx.lineTo(p.x, p.y);
    }
    for (let s = steps; s >= 0; s -= 1) {
      const p = armPoint(i + 1, s / steps);
      ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.fill();
  }

  for (const side of [-1, 1]) {
    const t0 = 2.2;
    const t1 = 3.0;
    const tm = (t0 + t1) / 2;
    const ax = r * (0.1 + 1.25 * Math.cos(t0));
    const ay = r * (side * 0.92 * Math.sin(t0));
    const bx = r * (0.1 + 1.25 * Math.cos(t1));
    const by = r * (side * 0.92 * Math.sin(t1));
    ctx.fillStyle = 'rgba(122, 22, 40, 0.85)';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(r * (0.1 + 1.9 * Math.cos(tm)), r * (side * 1.6 * Math.sin(tm)), bx, by);
    ctx.quadraticCurveTo(r * (0.1 + 1.25 * Math.cos(tm)), r * (side * 0.92 * Math.sin(tm)), ax, ay);
    ctx.closePath();
    ctx.fill();
  }

  ctx.beginPath();
  ctx.ellipse(r * 0.1, 0, r * 1.25, r * 0.92, 0, 0, TAU);
  ctx.fillStyle = grad(ctx, -r, r, '#7a1626', '#38070f');
  ctx.fill();
  ctx.strokeStyle = '#240510';
  ctx.lineWidth = r * 0.06;
  ctx.stroke();
  ctx.fillStyle = 'rgba(210, 80, 105, 0.18)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.15, -r * 0.35, r * 0.7, r * 0.3, -0.2, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = '#5c1020';
  ctx.lineWidth = r * 0.09;
  for (let i = 0; i < arms; i += 1) {
    const steps = 10;
    ctx.beginPath();
    const b = armPoint(i, 0);
    ctx.moveTo(b.x, b.y);
    for (let s = 1; s <= steps; s += 1) {
      const p = armPoint(i, s / steps);
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  for (const side of [-1, 1]) {
    eyes(ctx, r, r * 0.7, side * r * 0.42, r * 0.16, '#160406');
  }

  ctx.restore();
}

export function drawFangtooth(ctx, r, pose = {}) {
  drawAnglerBody(ctx, r, {
    age: pose.age ?? 0,
    glow: 0,
    noLure: true,
    plainEye: true,
    plainFins: true,
  });
}

export function drawTripodFish(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  ctx.rotate(Math.sin(age * 1.8) * 0.05);
  ctx.lineJoin = 'round';

  const leg = (bx, by, tx, ty) => {
    ctx.strokeStyle = '#8fa8bb';
    ctx.lineWidth = r * 0.05;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.fillStyle = '#c6d6e2';
    ctx.beginPath();
    ctx.arc(tx, ty, r * 0.09, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#6d8496';
    ctx.lineWidth = r * 0.025;
    ctx.stroke();
  };

  leg(-r * 2.2, r * 0.55, -r * 2.0, r * 1.9);
  leg(-r * 0.5, r * 0.5, -r * 0.55, r * 1.9);
  leg(r * 0.3, r * 0.4, r * 0.45, r * 1.9);

  ctx.fillStyle = '#b6c6d4';
  ctx.strokeStyle = '#6d8496';
  ctx.lineWidth = r * 0.045;
  ctx.beginPath();
  ctx.moveTo(-r * 1.35, -r * 0.1);
  ctx.lineTo(-r * 2.25, -r * 0.85);
  ctx.lineTo(-r * 1.75, -r * 0.1);
  ctx.lineTo(-r * 2.25, r * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#aebfcc';
  ctx.beginPath();
  ctx.moveTo(-r * 1.0, -r * 0.5);
  ctx.quadraticCurveTo(-r * 0.1, -r * 1.2, r * 0.6, -r * 0.55);
  ctx.quadraticCurveTo(-r * 0.1, -r * 0.72, -r * 1.0, -r * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6d8496';
  ctx.lineWidth = r * 0.035;
  ctx.stroke();

  ctx.fillStyle = '#9fb2c2';
  ctx.lineWidth = r * 0.035;
  ctx.beginPath();
  ctx.moveTo(-r * 0.7, r * 0.45);
  ctx.lineTo(-r * 0.5, r * 0.85);
  ctx.lineTo(-r * 0.25, r * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(r * 0.5, r * 0.38);
  ctx.lineTo(r * 0.55, r * 0.72);
  ctx.lineTo(r * 0.15, r * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(r * 1.6, -r * 0.1);
  ctx.quadraticCurveTo(0, -r * 0.72, -r * 1.7, -r * 0.1);
  ctx.quadraticCurveTo(0, r * 0.62, r * 1.6, -r * 0.1);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, -r * 0.7, r * 0.5, '#dbe6f0', '#5f7d95');
  ctx.fill();
  ctx.strokeStyle = '#4f6b80';
  ctx.lineWidth = r * 0.05;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.moveTo(r * 1.3, -r * 0.28);
  ctx.quadraticCurveTo(0, -r * 0.52, -r * 1.3, -r * 0.2);
  ctx.quadraticCurveTo(0, -r * 0.38, r * 1.3, -r * 0.28);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(70, 100, 120, 0.6)';
  ctx.lineWidth = r * 0.04;
  ctx.beginPath();
  ctx.moveTo(r * 1.0, -r * 0.4);
  ctx.quadraticCurveTo(r * 0.78, 0, r * 0.95, r * 0.3);
  ctx.stroke();

  ctx.fillStyle = '#243441';
  ctx.beginPath();
  ctx.arc(r * 1.18, -r * 0.24, r * 0.055, 0, TAU);
  ctx.fill();

  const earOpen = pose.earOpen ?? 0.6;
  for (const side of [-1, 1]) {
    const bx = side > 0 ? r * 0.72 : r * 0.5;
    const by = side > 0 ? -r * 0.18 : -r * 0.2;
    const dir = side > 0 ? -1 : 1;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(dir * (0.75 - earOpen * 0.6));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-r * 0.3, -r * 0.12, -r * 0.16, -r * 0.78, 0, -r * 0.98);
    ctx.bezierCurveTo(r * 0.16, -r * 0.78, r * 0.3, -r * 0.12, 0, 0);
    ctx.closePath();
    ctx.fillStyle = '#c2d2de';
    ctx.fill();
    ctx.strokeStyle = '#6d8496';
    ctx.lineWidth = r * 0.035;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawSeaPig(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  const bob = Math.sin(age * 2.5) * r * 0.1;
  ctx.save();
  ctx.translate(0, bob);
  ctx.strokeStyle = '#c7b8d0';
  ctx.lineWidth = r * 0.09;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      const lx = -r * 0.3 + i * r * 0.5;
      ctx.beginPath();
      ctx.moveTo(lx, side * r * 0.5);
      ctx.lineTo(lx + Math.sin(age * 3 + i) * r * 0.2, side * r * 1.1);
      ctx.stroke();
    }
  }
  ctx.fillStyle = grad(ctx, -r, r, '#e8d8ee', '#b79dc4');
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.2, r * 0.85, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#8a6f9a';
  ctx.lineWidth = r * 0.05;
  ctx.stroke();
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * TAU;
    ctx.strokeStyle = '#9a7fb0';
    ctx.lineWidth = r * 0.06;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.4, -r * 0.4 + Math.sin(a) * r * 0.2);
    ctx.lineTo(Math.cos(a) * r * 0.5, -r * 0.95);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawYetiCrab(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  ctx.rotate(Math.sin(age * 1.6) * 0.02);
  ctx.lineCap = 'round';

  ctx.strokeStyle = '#d8d2c6';
  ctx.lineWidth = r * 0.08;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      const bx = -r * 0.45 + i * r * 0.45;
      const by = side * r * 0.45;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + r * 0.1, side * r * 0.9, bx + r * 0.32, side * r * 1.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx + r * 0.32, side * r * 1.2);
      ctx.lineTo(bx + r * 0.5, side * r * 0.98);
      ctx.stroke();
    }
  }

  ctx.beginPath();
  ctx.moveTo(-r * 1.25, 0);
  ctx.bezierCurveTo(-r * 0.5, -r * 0.72, r * 0.6, -r * 0.88, r * 0.98, 0);
  ctx.bezierCurveTo(r * 0.6, r * 0.88, -r * 0.5, r * 0.72, -r * 1.25, 0);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, -r * 0.8, r * 0.8, '#f2ede4', '#cfc7b6');
  ctx.fill();
  ctx.strokeStyle = '#8a8478';
  ctx.lineWidth = r * 0.05;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.beginPath();
  ctx.ellipse(r * 0.2, -r * 0.28, r * 0.5, r * 0.2, -0.15, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = '#d8d2c6';
  ctx.lineWidth = r * 0.03;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(r * 0.9, side * r * 0.12);
    ctx.quadraticCurveTo(
      r * 1.7,
      side * r * 0.3 + Math.sin(age * 3 + side) * r * 0.12,
      r * 2.5,
      side * r * 0.5 + Math.sin(age * 3 + side) * r * 0.18,
    );
    ctx.stroke();
  }

  ctx.fillStyle = '#161616';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(r * 0.82, side * r * 0.2, r * 0.05, 0, TAU);
    ctx.fill();
  }

  for (const side of [-1, 1]) {
    const ax = r * 0.55;
    const ay = side * r * 0.4;
    const cx = r * 1.25;
    const cy = side * r * 0.78;
    const tx = r * 1.85;
    const ty = side * r * 0.9;

    ctx.strokeStyle = '#8a8478';
    ctx.lineWidth = r * 0.28;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(cx, cy, tx, ty);
    ctx.stroke();
    ctx.strokeStyle = '#e6dfd0';
    ctx.lineWidth = r * 0.2;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(cx, cy, tx, ty);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = r * 0.03;
    for (let i = 0; i <= 8; i += 1) {
      const t = i / 8;
      const px = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * tx;
      const py = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * ty;
      const dx = 2 * (1 - t) * (cx - ax) + 2 * t * (tx - cx);
      const dy = 2 * (1 - t) * (cy - ay) + 2 * t * (ty - cy);
      const d = Math.hypot(dx, dy) || 1;
      const nx = -dy / d;
      const ny = dx / d;
      const hl = r * (0.18 + 0.05 * Math.sin(i * 1.7));
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + nx * hl, py + ny * hl);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - nx * hl, py - ny * hl);
      ctx.stroke();
    }

    ctx.fillStyle = '#e6dfd0';
    ctx.strokeStyle = '#8a8478';
    ctx.lineWidth = r * 0.03;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + r * 0.35, ty - side * r * 0.32, tx + r * 0.4, ty - side * r * 0.05);
    ctx.quadraticCurveTo(tx + r * 0.2, ty - side * r * 0.05, tx, ty);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + r * 0.3, ty + side * r * 0.35, tx + r * 0.42, ty + side * r * 0.12);
    ctx.quadraticCurveTo(tx + r * 0.2, ty + side * r * 0.05, tx, ty);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawChimaera(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  ctx.rotate(Math.sin(age * 1.4) * 0.03);
  ctx.lineJoin = 'round';

  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(r * 1.0, side * r * 0.28);
    ctx.lineTo(r * 0.15, side * r * 1.4);
    ctx.lineTo(-r * 0.45, side * r * 0.45);
    ctx.closePath();
    ctx.fillStyle = grad(ctx, -r * 0.6, r * 0.6, '#c3cfd8', '#7d8b98');
    ctx.fill();
    ctx.strokeStyle = '#414d58';
    ctx.lineWidth = r * 0.045;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(-r * 1.3, -r * 0.28);
  ctx.quadraticCurveTo(-r * 2.0, -r * 0.18, -r * 2.5, -r * 0.1);
  ctx.lineTo(-r * 2.5, r * 0.1);
  ctx.quadraticCurveTo(-r * 2.0, r * 0.18, -r * 1.3, r * 0.28);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, -r, r, '#aebcc6', '#6f7d8a');
  ctx.fill();
  ctx.strokeStyle = '#414d58';
  ctx.lineWidth = r * 0.045;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-r * 2.45, 0);
  ctx.lineTo(-r * 3.1, -r * 0.72);
  ctx.lineTo(-r * 3.9, 0);
  ctx.lineTo(-r * 3.1, r * 0.72);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, -r, r, '#c3cfd8', '#81909d');
  ctx.fill();
  ctx.strokeStyle = '#414d58';
  ctx.lineWidth = r * 0.05;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-r * 2.45, -r * 0.16);
  ctx.lineTo(-r * 2.15, -r * 0.7);
  ctx.lineTo(-r * 1.8, -r * 0.22);
  ctx.closePath();
  ctx.fillStyle = '#b8c4cd';
  ctx.fill();
  ctx.strokeStyle = '#5a6672';
  ctx.lineWidth = r * 0.04;
  ctx.stroke();

  ctx.fillStyle = grad(ctx, -r, r, '#b8c4cd', '#6f7d8a');
  ctx.beginPath();
  ctx.moveTo(r * 2.0, r * 0.02);
  ctx.quadraticCurveTo(r * 0.6, -r * 0.8, -r * 0.8, -r * 0.5);
  ctx.quadraticCurveTo(-r * 1.7, -r * 0.2, -r * 1.6, 0);
  ctx.quadraticCurveTo(-r * 1.7, r * 0.2, -r * 0.8, r * 0.5);
  ctx.quadraticCurveTo(r * 0.6, r * 0.8, r * 2.0, r * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#414d58';
  ctx.lineWidth = r * 0.05;
  ctx.stroke();

  ctx.fillStyle = grad(ctx, -r, r, '#cad4db', '#8b98a5');
  ctx.beginPath();
  ctx.moveTo(r * 0.5, -r * 0.55);
  ctx.lineTo(-r * 0.3, -r * 1.2);
  ctx.lineTo(r * 0.2, -r * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a6672';
  ctx.lineWidth = r * 0.04;
  ctx.stroke();

  ctx.strokeStyle = '#5a6672';
  ctx.lineWidth = r * 0.04;
  for (let i = 0; i < 4; i += 1) {
    const gx = r * (0.3 - i * 0.13);
    ctx.beginPath();
    ctx.moveTo(gx, -r * 0.3);
    ctx.lineTo(gx - r * 0.06, r * 0.2);
    ctx.stroke();
  }
  eyes(ctx, r, r * 1.45, -r * 0.22, r * 0.16);
  ctx.restore();
}

export function drawCoelacanth(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  ctx.rotate(Math.sin(age * 1.6) * 0.03);
  ctx.beginPath();
  ctx.moveTo(-r * 1.2, 0);
  ctx.lineTo(-r * 2.0, -r * 0.6);
  ctx.lineTo(-r * 1.7, 0);
  ctx.lineTo(-r * 2.0, r * 0.6);
  ctx.closePath();
  ctx.fillStyle = '#4a5a66';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.6, r * 0.78, 0, 0, TAU);
  ctx.fillStyle = grad(ctx, -r, r, '#8fa6b4', '#46606e');
  ctx.fill();
  ctx.strokeStyle = '#26333c';
  ctx.lineWidth = r * 0.06;
  ctx.stroke();
  ctx.fillStyle = 'rgba(220, 232, 240, 0.8)';
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.arc(Math.cos(i * 2.3) * r * 0.8, Math.sin(i * 1.7) * r * 0.4, r * 0.06, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = '#3a4a56';
  ctx.lineWidth = r * 0.14;
  ctx.lineCap = 'round';
  for (const [lx, ly] of [[-r * 0.4, r * 0.6], [r * 0.2, r * 0.6]]) {
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx - r * 0.2, ly + r * 0.6);
    ctx.stroke();
  }
  ctx.lineWidth = r * 0.1;
  ctx.beginPath();
  ctx.moveTo(r * 0.5, r * 0.5);
  ctx.lineTo(r * 0.4, r * 1.1);
  ctx.stroke();
  eyes(ctx, r, r * 1.1, -r * 0.24, r * 0.12);
  ctx.restore();
}

export function drawGiantGrouper(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  ctx.rotate(Math.sin(age * 1.4) * 0.02);
  ctx.beginPath();
  ctx.moveTo(-r * 1.4, -r * 0.4);
  ctx.lineTo(-r * 2.2, -r * 0.9);
  ctx.lineTo(-r * 2.2, r * 0.9);
  ctx.lineTo(-r * 1.4, r * 0.4);
  ctx.closePath();
  ctx.fillStyle = '#5a6b4a';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 2.0, r * 1.05, 0, 0, TAU);
  ctx.fillStyle = grad(ctx, -r, r, '#87976a', '#5a6b4a');
  ctx.fill();
  ctx.strokeStyle = '#2f3826';
  ctx.lineWidth = r * 0.06;
  ctx.stroke();
  ctx.fillStyle = 'rgba(50, 60, 40, 0.45)';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(Math.cos(i * 1.9) * r * 1.0, Math.sin(i * 1.4) * r * 0.5, r * 0.12, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#2f3826';
  ctx.beginPath();
  ctx.moveTo(r * 2.0, r * 0.1);
  ctx.quadraticCurveTo(r * 1.4, r * 0.7, r * 0.4, r * 0.6);
  ctx.quadraticCurveTo(r * 0.6, r * 0.2, r * 2.0, r * 0.1);
  ctx.closePath();
  ctx.fill();
  eyes(ctx, r, r * 1.6, -r * 0.3, r * 0.15);
  ctx.restore();
}

export function drawNapoleonWrasse(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  ctx.rotate(Math.sin(age * 1.5) * 0.03);
  ctx.beginPath();
  ctx.moveTo(-r * 1.3, 0);
  ctx.lineTo(-r * 2.0, -r * 0.7);
  ctx.lineTo(-r * 2.0, r * 0.7);
  ctx.closePath();
  ctx.fillStyle = '#2f7d6a';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.9, r * 1.0, 0, 0, TAU);
  ctx.fillStyle = grad(ctx, -r, r, '#4fb397', '#2b6d5e');
  ctx.fill();
  ctx.strokeStyle = '#173c34';
  ctx.lineWidth = r * 0.06;
  ctx.stroke();
  ctx.fillStyle = '#2f7d6a';
  ctx.beginPath();
  ctx.moveTo(r * 0.6, -r * 0.9);
  ctx.quadraticCurveTo(r * 0.9, -r * 1.7, r * 1.6, -r * 1.2);
  ctx.quadraticCurveTo(r * 1.2, -r * 0.75, r * 0.6, -r * 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#173c34';
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20, 40, 35, 0.5)';
  ctx.lineWidth = r * 0.04;
  for (let i = 0; i < 5; i += 1) {
    const gx = r * (0.8 - i * 0.16);
    ctx.beginPath();
    ctx.moveTo(gx, -r * 0.5);
    ctx.lineTo(gx, r * 0.6);
    ctx.stroke();
  }
  eyes(ctx, r, r * 1.5, -r * 0.28, r * 0.14);
  ctx.restore();
}

export function drawNudibranch(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  const sway = Math.sin(age * 3) * r * 0.1;
  ctx.fillStyle = '#ff8fb0';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.1, r * 1.3, r * 0.45, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#c84a78';
  ctx.lineWidth = r * 0.05;
  ctx.stroke();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = r * 0.1;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i += 1) {
    const rx = -r * 0.4 + i * r * 0.3;
    ctx.beginPath();
    ctx.moveTo(rx, -r * 0.1);
    ctx.lineTo(rx + sway, -r * 0.9);
    ctx.stroke();
  }
  ctx.fillStyle = '#ff8fb0';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(-r * 0.4, side * r * 0.4, r * 0.4, r * 0.16, side * 0.6, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = '#c84a78';
  ctx.lineWidth = r * 0.05;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(r * 0.9, 0);
    ctx.quadraticCurveTo(r * 1.3, side * r * 0.3, r * 1.5, side * r * 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBlueRingedOctopus(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  ctx.strokeStyle = '#d9a95f';
  ctx.lineWidth = r * 0.14;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * TAU + Math.sin(age * 3 + i) * 0.1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, Math.cos(a) * r * 1.7, Math.sin(a) * r * 1.7);
    ctx.stroke();
  }
  ctx.fillStyle = grad(ctx, -r, r, '#e7c078', '#b98a44');
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.8, r * 0.7, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#8a6428';
  ctx.lineWidth = r * 0.04;
  ctx.stroke();
  ctx.fillStyle = '#3a7bff';
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * TAU;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.38, r * 0.12, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7fd0ff';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.38, r * 0.05, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#3a7bff';
  }
  ctx.restore();
}

export function drawEagleRay(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  ctx.rotate(Math.sin(age * 1.6) * 0.03);
  ctx.strokeStyle = '#6f6a52';
  ctx.lineWidth = r * 0.08;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 1.4, 0);
  ctx.quadraticCurveTo(-r * 3.0, Math.sin(age * 2) * r * 0.4, -r * 4.4, Math.sin(age * 2 + 1) * r * 0.5);
  ctx.stroke();
  ctx.fillStyle = '#2a2016';
  ctx.beginPath();
  ctx.moveTo(-r * 2.2, 0);
  ctx.lineTo(-r * 2.7, -r * 0.2);
  ctx.lineTo(-r * 2.6, r * 0.2);
  ctx.closePath();
  ctx.fill();
  const d = r * 2.0;
  ctx.beginPath();
  ctx.moveTo(0, -d);
  ctx.quadraticCurveTo(r * 0.6, 0, 0, d);
  ctx.quadraticCurveTo(-r * 1.2, 0, 0, -d);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, -d, d, '#8a8266', '#5c5540');
  ctx.fill();
  ctx.strokeStyle = '#332f22';
  ctx.lineWidth = r * 0.05;
  ctx.stroke();
  ctx.fillStyle = 'rgba(240, 235, 220, 0.85)';
  for (let i = 0; i < 12; i += 1) {
    ctx.beginPath();
    ctx.arc(Math.cos(i * 2.1) * r * 1.1, Math.sin(i * 1.3) * r * 1.1, r * 0.08, 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.1, r * 0.7, 0, 0, TAU);
  ctx.fillStyle = grad(ctx, -r, r, '#9a9274', '#6f6a52');
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(r * 0.5, side * r * 0.28, r * 0.14, 0, TAU);
    ctx.fillStyle = '#141414';
    ctx.fill();
  }
  ctx.restore();
}

export function drawWhaleShark(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  ctx.rotate(Math.sin(age * 1.2) * 0.02);
  ctx.beginPath();
  ctx.moveTo(-r * 2.0, 0);
  ctx.lineTo(-r * 3.2, -r * 1.1);
  ctx.lineTo(-r * 2.6, 0);
  ctx.lineTo(-r * 3.2, r * 1.1);
  ctx.closePath();
  ctx.fillStyle = '#43536a';
  ctx.fill();
  const grad3 = grad(ctx, -r * 1.2, r * 1.2, '#5f7d95', '#2f4052');
  ctx.beginPath();
  ctx.moveTo(r * 2.6, 0);
  ctx.quadraticCurveTo(r * 1.0, -r * 1.2, -r * 1.0, -r * 0.9);
  ctx.quadraticCurveTo(-r * 2.2, -r * 0.6, -r * 2.0, 0);
  ctx.quadraticCurveTo(-r * 2.2, r * 0.6, -r * 1.0, r * 0.9);
  ctx.quadraticCurveTo(r * 1.0, r * 1.2, r * 2.6, 0);
  ctx.closePath();
  ctx.fillStyle = grad3;
  ctx.fill();
  ctx.strokeStyle = '#16222e';
  ctx.lineWidth = r * 0.06;
  ctx.stroke();
  ctx.fillStyle = 'rgba(240, 244, 248, 0.85)';
  for (let i = 0; i < 22; i += 1) {
    ctx.beginPath();
    ctx.arc(Math.cos(i * 2.3) * r * 1.6, Math.sin(i * 1.7) * r * 0.7, r * 0.07, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = grad3;
  ctx.beginPath();
  ctx.moveTo(r * 0.8, -r * 1.0);
  ctx.lineTo(-r * 0.2, -r * 1.9);
  ctx.lineTo(r * 0.4, -r * 1.0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22303f';
  ctx.beginPath();
  ctx.moveTo(r * 2.6, r * 0.06);
  ctx.quadraticCurveTo(r * 1.8, r * 0.34, r * 1.4, r * 0.28);
  ctx.strokeStyle = '#16222e';
  ctx.lineWidth = r * 0.05;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 2.05, -r * 0.24, r * 0.1, 0, TAU);
  ctx.fillStyle = '#0c1014';
  ctx.fill();
  ctx.restore();
}

export function drawBobbitWorm(ctx, r, pose = {}) {
  const age = pose.age = pose.age ?? 0;
  ctx.save();
  const wave = (t) => Math.sin(age * 3 + t * 4) * r * 0.5;
  ctx.strokeStyle = '#7a4a6a';
  ctx.lineWidth = r * 0.34;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    const x = -r * 3.0 + t * r * 3.0;
    const y = wave(t) * (1 - t * 0.4);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = r * 0.05;
  for (let i = 1; i < 8; i += 1) {
    const t = i / 8;
    const x = -r * 3.0 + t * r * 3.0;
    const y = wave(t) * (1 - t * 0.4);
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.16);
    ctx.lineTo(x, y + r * 0.16);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5a3350';
  ctx.lineWidth = r * 0.07;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, side * r * 0.16);
    ctx.quadraticCurveTo(r * 0.4, side * r * 0.7, r * 0.9, side * r * 0.5);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a2135';
  ctx.beginPath();
  ctx.ellipse(r * 0.1, 0, r * 0.4, r * 0.3, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e8eef2';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(r * 0.3, side * r * 0.16);
    ctx.lineTo(r * 0.7, side * r * 0.34);
    ctx.lineTo(r * 0.36, side * r * 0.04);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#f6c85c';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(r * 0.24, side * r * 0.22, r * 0.05, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFrilledShark(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  drawLoosejaw(ctx, r, {
    age,
    jawOpen: pose.jawOpen,
    swing: pose.swing,
    noPhotophores: true,
    noHead: true,
    ventral: true,
    body: '#5a3f2a',
    bodyDark: '#2a1c12',
    head: '#4a332a',
    outline: '#1c120a',
  });

  ctx.save();
  ctx.rotate(Math.sin(age * 3.2) * 0.03);

  for (const side of [-1, 1]) {
    ctx.fillStyle = '#4a332a';
    ctx.strokeStyle = '#1c120a';
    ctx.lineWidth = r * 0.05;
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, side * r * 0.2);
    ctx.lineTo(-r * 1.6, side * r * 0.95);
    ctx.lineTo(-r * 1.05, side * r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#5a3f2a';
  ctx.strokeStyle = '#1c120a';
  ctx.lineWidth = r * 0.05;
  ctx.beginPath();
  ctx.moveTo(-r * 0.1, -r * 0.42);
  ctx.quadraticCurveTo(r * 0.75, -r * 0.42, r * 1.25, -r * 0.12);
  ctx.quadraticCurveTo(r * 1.35, 0, r * 1.25, r * 0.12);
  ctx.quadraticCurveTo(r * 0.75, r * 0.42, -r * 0.1, r * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(200, 170, 140, 0.7)';
  ctx.lineWidth = r * 0.045;
  for (let i = 0; i < 6; i += 1) {
    const gx = -r * 0.1 - i * r * 0.1;
    ctx.beginPath();
    ctx.moveTo(gx, -r * 0.3);
    ctx.quadraticCurveTo(gx + r * 0.06, 0, gx, r * 0.28);
    ctx.stroke();
  }

  ctx.fillStyle = '#e8eef2';
  for (let i = 0; i < 8; i += 1) {
    const tx = r * (1.05 - i * 0.11);
    ctx.beginPath();
    ctx.moveTo(tx, r * 0.08);
    ctx.lineTo(tx + r * 0.05, r * 0.08);
    ctx.lineTo(tx, r * 0.26);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#050505';
  ctx.beginPath();
  ctx.arc(r * 0.7, -r * 0.16, r * 0.14, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1b4a2b';
  ctx.beginPath();
  ctx.arc(r * 0.72, -r * 0.16, r * 0.08, 0, TAU);
  ctx.fill();

  ctx.restore();
}

export function drawSpermWhale(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  const hw = r * 3.6;
  const hh = r * 1.5;
  const bw = r * 1.35;
  const hb = r * 1.0;
  const line = '#232a33';
  const edgeY = (x) => -hh * (1 - Math.abs(x) / hw);
  ctx.save();
  ctx.rotate(Math.sin(age * 0.9) * 0.015);
  ctx.lineWidth = Math.max(1.5, r * 0.06);
  ctx.strokeStyle = line;

  ctx.fillStyle = '#4a525c';
  ctx.beginPath();
  ctx.moveTo(-hw + r * 0.2, 0);
  ctx.quadraticCurveTo(-hw - r * 0.9, -r * 1.15, -hw - r * 1.6, -r * 0.95);
  ctx.quadraticCurveTo(-hw - r * 0.8, -r * 0.12, -hw - r * 0.9, 0);
  ctx.quadraticCurveTo(-hw - r * 0.8, r * 0.12, -hw - r * 1.6, r * 0.95);
  ctx.quadraticCurveTo(-hw - r * 0.9, r * 1.15, -hw + r * 0.2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(hw, 0);
  ctx.lineTo(0, -hh);
  ctx.lineTo(-hw, 0);
  ctx.lineTo(-bw, hb);
  ctx.lineTo(bw, hb);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, -hh, hb, '#8f959d', '#5a616b');
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(220, 228, 236, 0.35)';
  ctx.beginPath();
  ctx.moveTo(bw * 0.8, hb - r * 0.1);
  ctx.quadraticCurveTo(0, hb - r * 0.5, -bw * 0.8, hb - r * 0.1);
  ctx.lineTo(-bw, hb);
  ctx.lineTo(bw, hb);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#4a525c';
  const d0 = -r * 1.7;
  const d1 = -r * 0.7;
  const tipX = -r * 1.2;
  ctx.beginPath();
  ctx.moveTo(d0, edgeY(d0));
  ctx.lineTo(tipX, edgeY(tipX) - r * 0.85);
  ctx.lineTo(d1, edgeY(d1));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4a525c';
  const jawY = r * 0.35;
  ctx.beginPath();
  ctx.moveTo(hw - r * 1.6, jawY - r * 0.16);
  ctx.lineTo(hw + r * 1.5, jawY - r * 0.12);
  ctx.quadraticCurveTo(hw + r * 1.85, jawY + r * 0.04, hw + r * 1.5, jawY + r * 0.18);
  ctx.lineTo(hw - r * 1.6, jawY + r * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const leafEye = (x, y, w, h) => {
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.quadraticCurveTo(x, y - h, x + w, y);
    ctx.quadraticCurveTo(x, y + h, x - w, y);
    ctx.closePath();
    ctx.fillStyle = '#05070a';
    ctx.fill();
  };
  leafEye(hw - r * 0.7, -r * 0.05, r * 0.26, r * 0.17);
  leafEye(hw - r * 1.6, -r * 0.05, r * 0.26, r * 0.17);

  ctx.restore();
}

export function drawBobbitQueen(ctx, r, pose = {}) {
  const age = pose.age ?? 0;
  ctx.save();
  const wave = (t) => Math.sin(age * 2.4 + t * 3.4) * r * 0.7;
  ctx.strokeStyle = '#8a2f5a';
  ctx.lineWidth = r * 0.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    const x = -r * 3.4 + t * r * 3.4;
    const y = wave(t) * (1 - t * 0.35);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.lineWidth = r * 0.06;
  for (let i = 1; i < 10; i += 1) {
    const t = i / 10;
    const x = -r * 3.4 + t * r * 3.4;
    const y = wave(t) * (1 - t * 0.35);
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.2);
    ctx.lineTo(x, y + r * 0.2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5a1e3e';
  ctx.lineWidth = r * 0.08;
  for (let i = 0; i < 5; i += 1) {
    const t = i / 5;
    const x = -r * 2.6 + t * r * 2.6;
    const y = wave(t) * (1 - t * 0.35);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x, y + side * r * 0.2);
      ctx.quadraticCurveTo(x - r * 0.3, y + side * r * 0.8, x + r * 0.2, y + side * r * 0.6);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#3a1530';
  ctx.beginPath();
  ctx.ellipse(r * 0.1, 0, r * 0.55, r * 0.4, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e8eef2';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(r * 0.4, side * r * 0.2);
    ctx.lineTo(r * 1.0, side * r * 0.5);
    ctx.lineTo(r * 0.5, side * r * 0.04);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ff3b6b';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(r * 0.28, side * r * 0.28, r * 0.08, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
