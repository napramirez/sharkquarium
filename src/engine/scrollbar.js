import { fillRoundRect } from './render.js';
import { clamp } from './math.js';

export const SCROLLBAR = {
  width: 12,
  margin: 22,
  minThumb: 44,
  hitPad: 20,
};

export function scrollbarTrack(centerX, width, top, bottom) {
  return {
    x: centerX + width / 2 + SCROLLBAR.margin,
    top,
    bottom,
    height: Math.max(1, bottom - top),
  };
}

export function scrollbarThumb(track, scroll, visible, total) {
  const maxScroll = Math.max(1, total - visible);
  const thumbHeight = Math.min(
    track.height,
    Math.max(SCROLLBAR.minThumb, track.height * (visible / total)),
  );
  const span = Math.max(0, track.height - thumbHeight);
  const y = track.top + span * (clamp(scroll, 0, maxScroll) / maxScroll);
  return { y, height: thumbHeight, maxScroll };
}

export function drawScrollbar(ctx, centerX, width, top, bottom, scroll, visible, total, options = {}) {
  if (!(total > visible)) return null;
  const x = options.x ?? centerX + width / 2 + SCROLLBAR.margin;
  const track = { x, top, bottom, height: Math.max(1, bottom - top) };
  fillRoundRect(
    ctx,
    track.x - SCROLLBAR.width / 2,
    track.top,
    SCROLLBAR.width,
    track.height,
    SCROLLBAR.width / 2,
    options.track ?? 'rgba(6, 24, 38, 0.6)',
  );
  const thumb = scrollbarThumb(track, scroll, visible, total);
  fillRoundRect(
    ctx,
    track.x - SCROLLBAR.width / 2,
    thumb.y,
    SCROLLBAR.width,
    thumb.height,
    SCROLLBAR.width / 2,
    options.thumb ?? 'rgba(255, 209, 102, 0.85)',
  );
  return { ...track, thumb };
}

export function scrollbarPointerActive(pointer, geom) {
  if (!geom) return false;
  return (
    pointer.x >= geom.x - SCROLLBAR.width / 2 - SCROLLBAR.hitPad &&
    pointer.x <= geom.x + SCROLLBAR.width / 2 + SCROLLBAR.hitPad &&
    pointer.y >= geom.top - SCROLLBAR.hitPad &&
    pointer.y <= geom.bottom + SCROLLBAR.hitPad
  );
}

export function scrollbarScrollFor(pointer, geom, visible, total) {
  if (!geom) return 0;
  const span = Math.max(1, geom.height - geom.thumb.height);
  const frac = clamp((pointer.y - geom.top - geom.thumb.height / 2) / span, 0, 1);
  return Math.round(frac * Math.max(0, total - visible));
}
