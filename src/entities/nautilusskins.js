import { TAU, clamp } from '../engine/math.js';

export function drawSubmarine(ctx, radius, spin, age = 0) {
  const r = radius;
  const propeller = (x, y, size, angle) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = '#0a0b0d';
    for (let i = 0; i < 6; i += 1) {
      ctx.rotate(TAU / 6);
      ctx.beginPath();
      ctx.ellipse(size * 0.55, 0, size * 0.55, size * 0.15, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#16181b';
    ctx.beginPath();
    ctx.arc(x, y, size * 0.24, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(1, size * 0.08);
    ctx.stroke();
  };
  propeller(-r * 1.02, -r * 0.55, r * 0.27, spin.top);
  propeller(-r * 1.26, 0, r * 0.3, spin.mid);
  propeller(-r * 1.02, r * 0.55, r * 0.27, spin.bot);
  ctx.fillStyle = '#3c424a';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#181b1f';
  ctx.lineWidth = Math.max(2, r * 0.11);
  ctx.stroke();
  ctx.fillStyle = '#20242a';
  for (let i = 0; i < 3; i += 1) {
    ctx.fillRect(-r * 0.74, r * (0.18 + i * 0.17), r * 0.34, r * 0.06);
  }
  ctx.fillStyle = '#525b64';
  ctx.fillRect(-r * 0.72, -r * 0.3, r * 0.36, r * 0.42);
  ctx.strokeStyle = '#181b1f';
  ctx.lineWidth = Math.max(1, r * 0.05);
  ctx.strokeRect(-r * 0.72, -r * 0.3, r * 0.36, r * 0.42);
  ctx.fillStyle = '#c9d2d8';
  ctx.beginPath();
  ctx.arc(-r * 0.43, -r * 0.1, r * 0.045, 0, TAU);
  ctx.fill();
  const pulse = 0.6 + 0.4 * Math.sin(age * 6);
  ctx.fillStyle = `rgba(255, 46, 46, ${0.18 * pulse})`;
  ctx.beginPath();
  ctx.arc(r * 0.52, -r * 0.16, r * 0.44, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ff3030';
  ctx.beginPath();
  ctx.arc(r * 0.52, -r * 0.16, r * 0.24, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 214, 214, 0.9)';
  ctx.beginPath();
  ctx.arc(r * 0.45, -r * 0.23, r * 0.08, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#4a515a';
  ctx.fillRect(-r * 0.24, -r * 1.25, r * 0.16, r * 0.4);
  ctx.fillRect(-r * 0.32, -r * 1.32, r * 0.42, r * 0.16);
  ctx.strokeStyle = '#181b1f';
  ctx.lineWidth = Math.max(1, r * 0.05);
  ctx.strokeRect(-r * 0.32, -r * 1.32, r * 0.42, r * 0.16);
}

export function drawSwingBlockter(ctx, radius, spin, age = 0, thrust = {}) {
  const r = radius;
  const s = r * 0.86;
  const amt = (value, fallback = 0) => {
    if (value === true) return 1;
    if (value === false) return 0;
    if (value === undefined) return fallback;
    return clamp(Number(value) || 0, 0, 1);
  };
  const topOn = amt(thrust.top, 0);
  const bottomOn = amt(thrust.bottom, 0);
  const midOn = amt(thrust.mid, 1);
  const px = Math.max(1.6, r * 0.11);
  const thruster = (y, on, seed) => {
    const bx = -s - r * 0.03;
    ctx.fillStyle = '#20242a';
    ctx.fillRect(bx - r * 0.06, y - r * 0.2, r * 0.26, r * 0.4);
    ctx.strokeStyle = '#181b1f';
    ctx.lineWidth = Math.max(1.5, r * 0.06);
    ctx.strokeRect(bx - r * 0.06, y - r * 0.2, r * 0.26, r * 0.4);
    if (on <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, 0.35 + 0.65 * on);
    const frame = Math.floor(age * 18 + seed * 3);
    const cols = Math.max(1, Math.ceil(6 * on));
    for (let i = 0; i < cols; i += 1) {
      const colX = bx - r * 0.08 - (i + 1) * px;
      const flick = Math.sin(frame * 1.7 + i * 1.3 + seed * 2.1);
      const rows = Math.max(1, Math.round((1.6 - i * 0.18 + flick * 0.4) * on));
      for (let j = -rows; j <= rows; j += 1) {
        const fade = i / cols;
        ctx.fillStyle = fade < 0.25
          ? '#fff2c8'
          : fade < 0.55
            ? '#ffb347'
            : fade < 0.8
              ? '#ff6a2a'
              : 'rgba(200, 40, 20, 0.7)';
        ctx.fillRect(colX, y + j * px - px * 0.45, px * 0.9, px * 0.9);
      }
    }
    ctx.restore();
  };
  thruster(-r * 0.52, topOn, 1);
  thruster(0, midOn, 2);
  thruster(r * 0.52, bottomOn, 3);

  ctx.fillStyle = '#3c424a';
  ctx.strokeStyle = '#181b1f';
  ctx.lineWidth = Math.max(2, r * 0.11);
  ctx.fillRect(-s, -s, s * 2, s * 2);
  ctx.strokeRect(-s, -s, s * 2, s * 2);
  const pulse = 0.6 + 0.4 * Math.sin(age * 6);
  const ecx = s * 0.26;
  const ecy = -s * 0.12;
  const es = s * 0.44;
  ctx.fillStyle = `rgba(255, 46, 46, ${0.2 * pulse})`;
  ctx.fillRect(ecx - es * 0.95, ecy - es * 0.95, es * 1.9, es * 1.9);
  ctx.fillStyle = '#ff3030';
  ctx.fillRect(ecx - es / 2, ecy - es / 2, es, es);
  ctx.fillStyle = 'rgba(255, 214, 214, 0.9)';
  ctx.fillRect(ecx - es * 0.34, ecy - es * 0.34, es * 0.26, es * 0.26);
  ctx.strokeStyle = '#181b1f';
  ctx.lineWidth = Math.max(1, r * 0.04);
  ctx.strokeRect(ecx - es / 2, ecy - es / 2, es, es);
}

export function drawPendulumNautilus(ctx, radius, spin, age = 0) {
  const r = radius;
  const tilt = Math.sin(age * 3) * 0.2;
  ctx.save();
  ctx.strokeStyle = 'rgba(201, 166, 255, 0.6)';
  ctx.lineWidth = Math.max(1.5, r * 0.08);
  ctx.beginPath();
  ctx.arc(-r * 0.1, -r * 0.9, r * 1.65, Math.PI * 0.35, Math.PI * 0.72);
  ctx.stroke();
  ctx.translate(0, r * 0.15);
  ctx.rotate(tilt);
  ctx.strokeStyle = '#3c2a63';
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.95);
  ctx.lineTo(0, r * 0.1);
  ctx.stroke();
  const grad = ctx.createLinearGradient(0, -r * 0.4, 0, r * 0.8);
  grad.addColorStop(0, '#f0d9ff');
  grad.addColorStop(0.5, '#a678e0');
  grad.addColorStop(1, '#5a398f');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#2c1a4a';
  ctx.lineWidth = Math.max(2, r * 0.11);
  ctx.beginPath();
  ctx.ellipse(0, r * 0.3, r * 0.72, r * 0.62, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(0, r * 0.3, r * 0.26, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#2c1a4a';
  ctx.lineWidth = Math.max(1.2, r * 0.06);
  ctx.stroke();
  ctx.fillStyle = '#2c1a4a';
  ctx.beginPath();
  ctx.arc(-r * 0.12, r * 0.1, r * 0.08, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.18, r * 0.1, r * 0.08, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawPocketRocket(ctx, radius, spin, age = 0) {
  const r = radius;
  const pulse = 0.7 + 0.3 * Math.sin(age * 16);
  ctx.save();
  ctx.fillStyle = '#22333f';
  ctx.strokeStyle = '#101a21';
  ctx.lineWidth = Math.max(1.5, r * 0.09);
  ctx.beginPath();
  ctx.moveTo(-r * 0.8, -r * 0.34);
  ctx.lineTo(-r * 1.25, -r * 0.5);
  ctx.lineTo(-r * 1.25, r * 0.5);
  ctx.lineTo(-r * 0.8, r * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.moveTo(-r * 1.25, -r * 0.24 * pulse);
  ctx.lineTo(-r * (1.6 + pulse * 0.2), 0);
  ctx.lineTo(-r * 1.25, r * 0.24 * pulse);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff2c8';
  ctx.beginPath();
  ctx.moveTo(-r * 1.25, -r * 0.1 * pulse);
  ctx.lineTo(-r * 1.45, 0);
  ctx.lineTo(-r * 1.25, r * 0.1 * pulse);
  ctx.closePath();
  ctx.fill();
  const grad = ctx.createLinearGradient(0, -r, 0, r);
  grad.addColorStop(0, '#e6eef5');
  grad.addColorStop(0.5, '#9fb3c2');
  grad.addColorStop(1, '#586c7a');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#101a21';
  ctx.lineWidth = Math.max(2, r * 0.11);
  ctx.beginPath();
  ctx.moveTo(r * 1.15, 0);
  ctx.quadraticCurveTo(r * 0.75, -r * 0.86, -r * 0.4, -r * 0.8);
  ctx.lineTo(-r * 0.9, -r * 0.44);
  ctx.lineTo(-r * 0.9, r * 0.44);
  ctx.lineTo(-r * 0.4, r * 0.8);
  ctx.quadraticCurveTo(r * 0.75, r * 0.86, r * 1.15, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(16, 26, 33, 0.5)';
  ctx.lineWidth = Math.max(1.2, r * 0.06);
  for (const x of [-0.35, 0.05]) {
    ctx.beginPath();
    ctx.moveTo(x * r, -r * 0.72);
    ctx.lineTo(x * r, r * 0.72);
    ctx.stroke();
  }
  ctx.fillStyle = '#8ff4ea';
  ctx.beginPath();
  ctx.arc(r * 0.38, -r * 0.06, r * 0.3, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#101a21';
  ctx.lineWidth = Math.max(1.5, r * 0.08);
  ctx.stroke();
  ctx.fillStyle = '#10323a';
  ctx.beginPath();
  ctx.arc(r * 0.46, -r * 0.06, r * 0.12, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawSpoolNautilus(ctx, radius, spin, age = 0) {
  const r = radius;
  const wind = Math.sin(age * 4) * r * 0.12;
  ctx.save();
  const grad = ctx.createLinearGradient(0, -r, 0, r);
  grad.addColorStop(0, '#d9e2e8');
  grad.addColorStop(0.5, '#8b9aa6');
  grad.addColorStop(1, '#4f5d68');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#1b242b';
  ctx.lineWidth = Math.max(2, r * 0.11);
  ctx.beginPath();
  ctx.rect(-r * 0.72, -r * 0.62, r * 1.44, r * 1.24);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6f7f8c';
  ctx.fillRect(-r * 1.12, -r * 0.86, r * 0.4, r * 1.72);
  ctx.strokeRect(-r * 1.12, -r * 0.86, r * 0.4, r * 1.72);
  ctx.fillStyle = '#6f7f8c';
  ctx.fillRect(r * 0.72, -r * 0.86, r * 0.4, r * 1.72);
  ctx.strokeRect(r * 0.72, -r * 0.86, r * 0.4, r * 1.72);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = Math.max(1.8, r * 0.1);
  for (let i = 0; i < 4; i += 1) {
    const y = -r * 0.44 + i * r * 0.3 + wind * 0.1;
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, y);
    ctx.lineTo(r * 0.72, y + r * 0.06);
    ctx.stroke();
  }
  ctx.fillStyle = '#8ff4ea';
  ctx.beginPath();
  ctx.arc(r * 0.28, -r * 0.18, r * 0.22, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#1b242b';
  ctx.lineWidth = Math.max(1.2, r * 0.07);
  ctx.stroke();
  ctx.fillStyle = '#10323a';
  ctx.beginPath();
  ctx.arc(r * 0.34, -r * 0.18, r * 0.09, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function octagonPath(ctx, cx, cy, radius, rotation = 0) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = rotation + (i / 8) * TAU;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function drawSwingPolycopter(ctx, radius, spin, age = 0, thrust = {}) {
  const r = radius;
  const b = r * 0.95;
  const amt = (value, fallback = 0) => {
    if (value === true) return 1;
    if (value === false) return 0;
    if (value === undefined) return fallback;
    return clamp(Number(value) || 0, 0, 1);
  };
  const topAmt = amt(thrust.top, 0);
  const bottomAmt = amt(thrust.bottom, 0);
  const midAmt = amt(thrust.mid, 1);
  const thruster = (px, py, angle, on, seed) => {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(angle);
    octagonPath(ctx, 0, 0, r * 0.2);
    ctx.fillStyle = '#20242a';
    ctx.fill();
    ctx.strokeStyle = '#181b1f';
    ctx.lineWidth = Math.max(1.5, r * 0.06);
    ctx.stroke();
    if (on > 0.02) {
      ctx.globalAlpha = Math.min(1, 0.15 + 0.85 * on);
      const flick = 1 + Math.sin(Math.floor(age * 18 + seed * 3) * 1.7 + seed * 2.1) * 0.16;
      const len = r * (0.38 + 0.11 * on) * flick * Math.min(1, on * 1.5);
      const half = r * 0.16 * (0.6 + 0.4 * on);
      const baseX = r * 0.14;
      ctx.beginPath();
      ctx.moveTo(baseX, -half);
      ctx.lineTo(baseX + len * 0.55, -half * 0.78);
      ctx.lineTo(baseX + len, 0);
      ctx.lineTo(baseX + len * 0.55, half * 0.78);
      ctx.lineTo(baseX, half);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 106, 42, 0.88)';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(baseX, -half * 0.5);
      ctx.lineTo(baseX + len * 0.48, -half * 0.38);
      ctx.lineTo(baseX + len * 0.7, 0);
      ctx.lineTo(baseX + len * 0.48, half * 0.38);
      ctx.lineTo(baseX, half * 0.5);
      ctx.closePath();
      ctx.fillStyle = '#fff2c8';
      ctx.fill();
    }
    ctx.restore();
  };
  const edge = b * Math.SQRT1_2;
  const along = 0.72;
  const upX = -b + along * (b - edge);
  const upY = -along * edge;
  const lowY = along * edge;
  const lean = r * 0.04;
  const nx = -0.9239;
  const ny = 0.3827;
  const thrusterTilt = 0.45;
  thruster(upX + nx * lean, upY - ny * lean, Math.atan2(-ny, nx) + thrusterTilt, topAmt, 1);
  thruster(-b - r * 0.02, 0, Math.PI, midAmt, 2);
  thruster(upX + nx * lean, lowY + ny * lean, Math.atan2(ny, nx) - thrusterTilt, bottomAmt, 3);

  octagonPath(ctx, 0, 0, b);
  ctx.fillStyle = '#3c424a';
  ctx.fill();
  ctx.strokeStyle = '#181b1f';
  ctx.lineWidth = Math.max(2, r * 0.11);
  ctx.stroke();

  const pulse = 0.6 + 0.4 * Math.sin(age * 6);
  const ecx = b * 0.26;
  const ecy = -b * 0.12;
  const es = b * 0.27;
  const eyeEdge = ecx - es * 1.55;
  const seamColor = '#22272d';
  ctx.strokeStyle = seamColor;
  ctx.lineWidth = Math.max(1.2, r * 0.04);
  ctx.beginPath();
  ctx.moveTo(-b, 0);
  ctx.lineTo(b, 0);
  ctx.stroke();
  ctx.fillStyle = seamColor;
  for (const sx of [-b * 0.76, -b * 0.48, -b * 0.2, b * 0.8]) {
    ctx.beginPath();
    ctx.arc(sx, -r * 0.09, Math.max(0.9, r * 0.03), 0, TAU);
    ctx.fill();
  }
  octagonPath(ctx, ecx, ecy, es * 1.55);
  ctx.fillStyle = '#3c424a';
  ctx.fill();
  octagonPath(ctx, ecx, ecy, es * 1.55);
  ctx.fillStyle = `rgba(255, 46, 46, ${0.2 * pulse})`;
  ctx.fill();
  octagonPath(ctx, ecx, ecy, es);
  ctx.fillStyle = '#ff3030';
  ctx.fill();
  ctx.strokeStyle = '#181b1f';
  ctx.lineWidth = Math.max(1, r * 0.04);
  ctx.stroke();
  octagonPath(ctx, ecx - es * 0.28, ecy - es * 0.28, es * 0.28);
  ctx.fillStyle = 'rgba(255, 214, 214, 0.9)';
  ctx.fill();
}
