import { TAU } from './math.js';

export function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= TAU;
  while (d < -Math.PI) d += TAU;
  return d;
}

export function inCone(px, py, facing, tx, ty, range, half) {
  const dx = tx - px;
  const dy = ty - py;
  const dist = Math.hypot(dx, dy);
  if (dist > range) return 0;
  const d = Math.abs(angleDiff(Math.atan2(dy, dx), facing));
  if (d > half) return 0;
  return 1 - (d / half) * 0.5;
}

export function stepDwell(dwell, visible, dt, rise, fall) {
  return visible ? Math.min(1, dwell + dt / Math.max(0.05, rise)) : Math.max(0, dwell - dt / Math.max(0.05, fall));
}

export function segmentBlocked(x1, y1, x2, y2, rects) {
  const steps = 8;
  for (const r of rects) {
    for (let i = 1; i < steps; i += 1) {
      const t = i / steps;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t;
      if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true;
    }
  }
  return false;
}
