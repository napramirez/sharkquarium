import { Scene } from '../engine/scene.js';
import { drawWater, drawText } from '../engine/render.js';
import { drawStingrayBody } from '../entities/stingray.js';
import { drawMantaBody } from '../entities/mantaray.js';
import { drawKelpCrabBody } from '../entities/kelpcrab.js';
import { drawSpermWhale } from '../entities/creatures.js';
import { activeSkin, setActiveSkin } from '../engine/skin.js';
import { MENU_TRACK } from '../assets/tracks.js';
import { clamp, rand, TAU } from '../engine/math.js';
import { GAME_TITLE, TAGLINE, COLORS, LOGICAL_WIDTH, LOGICAL_HEIGHT } from '../config.js';

const W = LOGICAL_WIDTH;
const H = LOGICAL_HEIGHT;
const FLOOR = H * 0.8;

const INTRO_PALETTE = {
  top: '#1aa6c8',
  bottom: '#062a44',
  ray: 'rgba(190, 244, 255, 0.09)',
};

const CORAL_COLORS = ['#ff6f91', '#ff9671', '#ffc75f', '#f9f871', '#b39ddb', '#8ac6d1', '#4fd0c0', '#ff5e78', '#f4a259', '#c9a7ff', '#7ee8a2', '#ff8fab'];
const REEF_TYPES = ['branch', 'fan', 'tube', 'whip', 'brain', 'kelp', 'staghorn'];

function drawCoral(ctx, c, t) {
  const sway = Math.sin(t * 1.4 + c.phase) * c.h * 0.06;
  ctx.save();
  ctx.translate(c.x, c.baseY);
  ctx.strokeStyle = c.color;
  ctx.fillStyle = c.color;
  if (c.type === 'whip') {
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2, c.w * 0.16);
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * c.w * 0.3, 0);
      ctx.quadraticCurveTo(i * c.w * 0.4 + sway, -c.h * 0.6, i * c.w * 0.2 + sway * 1.6, -c.h);
      ctx.stroke();
    }
  } else if (c.type === 'kelp') {
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(3, c.w * 0.22);
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * c.w * 0.4, 0);
      ctx.quadraticCurveTo(i * c.w * 0.8 + sway, -c.h * 0.5, i * c.w * 0.5 + sway * 1.8, -c.h);
      ctx.stroke();
    }
  } else if (c.type === 'tube') {
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(4, c.w * 0.3);
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * c.w * 0.5, 0);
      ctx.lineTo(i * c.w * 0.5 + sway * 0.4, -c.h * (0.8 + 0.2 * Math.abs(i)));
      ctx.stroke();
    }
  } else if (c.type === 'fan') {
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1.5, c.w * 0.05);
    for (let i = 0; i <= 12; i += 1) {
      const a = -Math.PI / 2 + (i / 12 - 0.5) * 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * c.w + sway, Math.sin(a) * c.h);
      ctx.stroke();
    }
  } else if (c.type === 'brain') {
    ctx.beginPath();
    ctx.moveTo(-c.w * 0.5, 0);
    ctx.quadraticCurveTo(-c.w * 0.7, -c.h, 0, -c.h);
    ctx.quadraticCurveTo(c.w * 0.7, -c.h, c.w * 0.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-c.w * 0.4, -c.h * (0.35 + i * 0.2));
      ctx.quadraticCurveTo(0, -c.h * (0.45 + i * 0.2), c.w * 0.4, -c.h * (0.35 + i * 0.2));
      ctx.stroke();
    }
  } else if (c.type === 'staghorn') {
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(3, c.w * 0.16);
    const draw = (x, y, ang, len, depth) => {
      if (depth <= 0) return;
      const ex = x + Math.cos(ang) * len + sway * 0.4;
      const ey = y + Math.sin(ang) * len;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      draw(ex, ey, ang - 0.5, len * 0.62, depth - 1);
      draw(ex, ey, ang + 0.5, len * 0.62, depth - 1);
    };
    draw(0, 0, -Math.PI / 2, c.h * 0.55, c.depth ?? 3);
  } else {
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(3, c.w * 0.2);
    const draw = (x, y, ang, len, depth) => {
      if (depth <= 0) return;
      const ex = x + Math.cos(ang) * len + sway * 0.3;
      const ey = y + Math.sin(ang) * len;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      draw(ex, ey, ang - 0.45, len * 0.7, depth - 1);
      draw(ex, ey, ang + 0.45, len * 0.7, depth - 1);
      if (depth === (c.depth ?? 3)) draw(ex, ey, ang, len * 0.7, depth - 1);
    };
    draw(0, 0, -Math.PI / 2, c.h * 0.5, c.depth ?? 3);
  }
  ctx.restore();
}

export class IntroScene extends Scene {
  enter(params = {}) {
    this.time = 0;
    this.leaving = false;
    this.curtain = 0;
    this.fromTheatre = params.from === 'theatre';
    this.setupSchool();
    this.setupReef();
    if (this.game.music && this.game.music.track === null) {
      this.game.music.play(MENU_TRACK);
      this.game.music.hold = true;
    }
  }

  setupSchool() {
    this.fish = [];
    const count = 900;
    for (let i = 0; i < count; i += 1) {
      const baseX = rand(-30, W + 30);
      const baseY = rand(-30, H + 30);
      const tint = rand(150, 210);
      this.fish.push({
        baseX,
        baseY,
        x: baseX,
        y: baseY,
        size: rand(6, 15),
        dir: baseX < W * 0.5 ? -1 : 1,
        delay: Math.abs(baseX - W * 0.5) / (W * 0.5),
        speed: rand(0.7, 1.5),
        phase: rand(0, TAU),
        wobble: rand(8, 26),
        alpha: rand(0.6, 1),
        color: `hsl(${tint}, 62%, ${rand(68, 88)}%)`,
        dark: `hsl(${tint}, 58%, ${rand(40, 52)}%)`,
      });
    }
  }

  setupReef() {
    this.corals = [];
    for (let i = 0; i < 22; i += 1) {
      this.corals.push({
        type: REEF_TYPES[Math.floor(rand(0, REEF_TYPES.length))],
        x: rand(20, W - 20),
        baseY: FLOOR + rand(-6, 14),
        h: rand(50, 190),
        w: rand(24, 70),
        color: CORAL_COLORS[Math.floor(rand(0, CORAL_COLORS.length))],
        phase: rand(0, TAU),
        depth: 2 + Math.floor(rand(0, 2)),
      });
    }
    this.corals.sort((a, b) => a.h - b.h);
    this.crabs = [];
    for (let i = 0; i < 4; i += 1) {
      this.crabs.push({ x: rand(60, W - 60), baseY: FLOOR + rand(18, 32), dir: Math.random() < 0.5 ? -1 : 1, size: rand(9, 14), phase: rand(0, TAU) });
    }
    this.rays = [];
    for (let i = 0; i < 3; i += 1) {
      this.rays.push({ kind: i === 1 ? 'manta' : 'stingray', x: rand(100, W - 100), y: rand(90, H * 0.55), size: rand(14, 24), dir: Math.random() < 0.5 ? -1 : 1, speed: rand(16, 34), phase: rand(0, TAU) });
    }
    this.whales = [];
    for (let i = 0; i < 2; i += 1) {
      this.whales.push({ x: rand(0, W), y: rand(64, H * 0.34), size: rand(13, 22), dir: Math.random() < 0.5 ? -1 : 1, speed: rand(6, 12), phase: rand(0, TAU), alpha: 0.55 });
    }
  }

  advance() {
    if (this.leaving) return;
    this.leaving = true;
    this.game.changeScene(this.fromTheatre ? 'theatre' : 'menu');
  }

  update(dt) {
    this.time += dt;
    const HOLD = 0.7;
    const DUR = 1.0;
    this.curtain = clamp((this.time - HOLD) / DUR, 0, 1);

    for (const f of this.fish) {
      const e = clamp((this.curtain - f.delay * 0.35) / 0.65, 0, 1) * f.speed;
      const wander = Math.sin(this.time * 2 + f.phase) * f.wobble * (1 - e);
      f.x = f.baseX + wander + f.dir * e * (W * 1.1 + f.baseX * 0.4);
      f.y = f.baseY + Math.cos(this.time * 1.7 + f.phase) * f.wobble * 0.6 * (1 - e) + f.dir * e * 40;
    }
    for (const ray of this.rays) {
      ray.x += ray.dir * ray.speed * dt;
      if (ray.x > W + 80) ray.x = -80;
      if (ray.x < -80) ray.x = W + 80;
    }
    for (const whale of this.whales) {
      whale.x += whale.dir * whale.speed * dt;
      if (whale.x > W + 160) whale.x = -160;
      if (whale.x < -160) whale.x = W + 160;
    }
    for (const crab of this.crabs) {
      crab.x += crab.dir * 18 * dt;
      if (crab.x < 40 || crab.x > W - 40) crab.dir *= -1;
    }

    const input = this.game.input;
    if (this.time > 0.8 && (input.wasPressed('confirm') || input.pointer.down)) {
      this.advance();
      return;
    }
    if (this.time > 8) this.advance();
  }

  renderReef(ctx) {
    const glow = ctx.createLinearGradient(0, FLOOR - 140, 0, H);
    glow.addColorStop(0, 'rgba(255, 220, 150, 0)');
    glow.addColorStop(1, 'rgba(255, 214, 140, 0.35)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, FLOOR - 140, W, H - FLOOR + 140);

    const prevSkin = activeSkin();
    setActiveSkin(null);

    for (const whale of this.whales) {
      ctx.save();
      ctx.globalAlpha = whale.alpha;
      ctx.translate(whale.x, whale.y + Math.sin(this.time * 0.6 + whale.phase) * 10);
      ctx.scale(whale.dir, 1);
      drawSpermWhale(ctx, whale.size, { age: this.time });
      ctx.restore();
    }

    for (const coral of this.corals) drawCoral(ctx, coral, this.time);

    ctx.fillStyle = '#e9d6a3';
    ctx.beginPath();
    ctx.moveTo(0, FLOOR);
    for (let x = 0; x <= W; x += 60) {
      ctx.quadraticCurveTo(x + 30, FLOOR - 14 - Math.sin(x * 0.02) * 10, x + 60, FLOOR);
    }
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(120, 96, 60, 0.18)';
    for (let x = 20; x < W; x += 90) {
      ctx.beginPath();
      ctx.ellipse(x, FLOOR + 34, 30, 6, 0, 0, TAU);
      ctx.fill();
    }

    for (const crab of this.crabs) {
      ctx.save();
      ctx.translate(crab.x, crab.baseY - crab.size * 0.3);
      ctx.scale(crab.dir, 1);
      drawKelpCrabBody(ctx, crab.size, { age: this.time, legPhase: this.time * 10 + crab.phase });
      ctx.restore();
    }

    for (const ray of this.rays) {
      ctx.save();
      ctx.translate(ray.x, ray.y);
      ctx.scale(ray.dir, 1);
      if (ray.kind === 'manta') drawMantaBody(ctx, ray.size, { age: this.time + ray.phase });
      else drawStingrayBody(ctx, ray.size, { age: this.time + ray.phase });
      ctx.restore();
    }

    setActiveSkin(prevSkin);
  }

  renderSchool(ctx) {
    for (const f of this.fish) {
      if (f.x < -50 || f.x > W + 50) continue;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.dir < 0 ? Math.PI : 0);
      ctx.globalAlpha = f.alpha;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, f.size, f.size * 0.5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = f.dark;
      ctx.beginPath();
      ctx.moveTo(-f.size * 0.9, 0);
      ctx.lineTo(-f.size * 1.7, -f.size * 0.5);
      ctx.lineTo(-f.size * 1.7, f.size * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  render(ctx) {
    drawWater(ctx, W, H, this.time, INTRO_PALETTE);
    this.renderReef(ctx);
    this.renderSchool(ctx);

    const titleAlpha = clamp((this.time - 1.7) / 0.8, 0, 1);
    if (titleAlpha > 0.01) {
      ctx.fillStyle = `rgba(2, 12, 22, ${(0.34 * titleAlpha).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      drawText(ctx, GAME_TITLE, W / 2, 150, {
        size: 54,
        color: COLORS.text,
        glow: COLORS.bubble,
        glowBlur: 26,
        alpha: titleAlpha,
      });
      drawText(ctx, TAGLINE, W / 2, 196, {
        size: 14,
        color: COLORS.foam,
        alpha: titleAlpha * 0.9,
      });
      const story = [
        'The aquarium has closed for the night and the halls have gone dark.',
        'You are the resident shark, sneaking one last lap before lights-out \u2014',
        'and if you gather enough bubbles, the tanks will pull you somewhere stranger.',
      ];
      story.forEach((line, index) => {
        drawText(ctx, line, W / 2, 258 + index * 22, {
          size: 13,
          weight: 400,
          color: COLORS.foam,
          alpha: clamp((this.time - 2.0 - index * 0.15) / 0.6, 0, 1) * 0.9,
        });
      });
    }
    if (this.time > 2.2) {
      drawText(ctx, 'ENTER \u2014 BEGIN', W / 2, H - 60, {
        size: 14,
        color: COLORS.accent,
        alpha: 0.55 + 0.45 * Math.sin(this.time * 4),
      });
    }
  }
}
