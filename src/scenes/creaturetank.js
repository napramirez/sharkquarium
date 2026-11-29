import { MinigameScene } from '../engine/minigame.js';
import { drawText, fillCircle, fillRoundRect } from '../engine/render.js';
import { clamp, lerp, rand, TAU } from '../engine/math.js';
import { drawCreatureMascot } from '../engine/codexicons.js';
import { drawMoonJellyBody } from '../entities/moonjelly.js';
import { COLORS, CONTROLS, WATER_PALETTE, LOGICAL_WIDTH, LOGICAL_HEIGHT } from '../config.js';

const W = LOGICAL_WIDTH;
const H = LOGICAL_HEIGHT;
const GOAL = 18;

export const CREATURE_TANKS = [
  { key: 'vampiresquid', name: 'VAMPIRE SQUID' },
  { key: 'barreleye', name: 'BARRELEYE' },
  { key: 'gulpereel', name: 'GULPER EEL' },
  { key: 'viperfish', name: 'VIPERFISH' },
  { key: 'dumbooctopus', name: 'DUMBO OCTOPUS' },
  { key: 'fangtooth', name: 'FANGTOOTH' },
  { key: 'tripodfish', name: 'TRIPOD FISH' },
  { key: 'seapig', name: 'SEA PIG' },
  { key: 'yeticrab', name: 'YETI CRAB' },
  { key: 'chimaera', name: 'CHIMAERA' },
  { key: 'coelacanth', name: 'COELACANTH' },
  { key: 'giantgrouper', name: 'GIANT GROUPER' },
  { key: 'napoleonwrasse', name: 'NAPOLEON WRASSE' },
  { key: 'nudibranch', name: 'NUDIBRANCH' },
  { key: 'blueringed', name: 'BLUE-RINGED OCTOPUS' },
  { key: 'eagleray', name: 'EAGLE RAY' },
  { key: 'whaleshark', name: 'WHALE SHARK' },
  { key: 'bobbitworm', name: 'BOBBIT WORM' },
  { key: 'frilledshark', name: 'FRILLED SHARK' },
  { key: 'spermwhale', name: 'SPERM WHALE' },
  { key: 'bobbitqueen', name: 'BOBBIT QUEEN' },
];

export class CreatureTankScene extends MinigameScene {
  constructor() {
    super();
    this.name = 'creaturetank';
  }

  enter(params = {}) {
    this.params = params;
    super.enter(params);
  }

  waterPalette() {
    return WATER_PALETTE;
  }

  firstPersonActor() {
    return this.player;
  }

  buildRound() {
    this.controls = CONTROLS.solo;
    this.creature = this.params?.creature ?? 'BARRELEYE';
    this.modeKey = `creature_${this.params?.key ?? 'x'}`;
    this.player = { x: W * 0.5, y: H * 0.5, vx: 0, vy: 0, radius: 22, facing: 1 };
    this.lives = 3;
    this.invuln = 0;
    this.score = 0;
    this.bubbles = [];
    this.bubbleTimer = 0.3;
    this.jellies = [];
    this.jellyTimer = 2;
    this.status = `YOU ARE THE ${this.creature} \u2014 COLLECT ${GOAL} BUBBLES`;
    this.statusTimer = 5;
  }

  spawnBubble() {
    this.bubbles.push({ x: rand(50, W - 50), y: rand(50, H - 50), r: 11, phase: rand(0, TAU) });
  }

  spawnJelly() {
    const fromLeft = Math.random() < 0.5;
    this.jellies.push({
      x: fromLeft ? -30 : W + 30,
      y: rand(60, H - 60),
      vx: (fromLeft ? 1 : -1) * rand(30, 55),
      vy: rand(-12, 12),
      r: 22,
      phase: rand(0, TAU),
    });
  }

  hurt() {
    if (this.invuln > 0) return;
    this.invuln = 1.5;
    this.lives -= 1;
    this.flash = 0.6;
    this.shake = 0.6;
    this.game.audio.tone({ freq: 200, endFreq: 70, type: 'triangle', duration: 0.3, volume: 0.24 });
    if (this.lives <= 0) this.finish(false);
  }

  updateRound(dt, input) {
    if (this.statusTimer > 0) this.statusTimer -= dt;
    const p = this.player;
    let hx = (input.isDown(this.controls.right) ? 1 : 0) - (input.isDown(this.controls.left) ? 1 : 0);
    let hy = (input.isDown(this.controls.down) ? 1 : 0) - (input.isDown(this.controls.up) ? 1 : 0);
    if (input.pointer.down) {
      const drag = Math.hypot(input.pointer.dragX, input.pointer.dragY);
      if (drag > 10) {
        hx = input.pointer.dragX / drag;
        hy = input.pointer.dragY / drag;
      }
    }
    const len = Math.hypot(hx, hy);
    const dirX = len > 0 ? hx / len : 0;
    const dirY = len > 0 ? hy / len : 0;
    const resp = 1 - Math.exp(-7 * dt);
    p.vx = lerp(p.vx, dirX * 260, resp);
    p.vy = lerp(p.vy, dirY * 260, resp);
    if (p.vx !== 0) p.facing = p.vx > 0 ? 1 : -1;
    p.x = clamp(p.x + p.vx * dt, 40, W - 40);
    p.y = clamp(p.y + p.vy * dt, 50, H - 50);
    this.invuln = Math.max(0, this.invuln - dt);

    this.bubbleTimer -= dt;
    if (this.bubbleTimer <= 0 && this.bubbles.length < 12) {
      this.bubbleTimer = rand(0.4, 0.9);
      this.spawnBubble();
    }
    const survivors = [];
    for (const b of this.bubbles) {
      if (Math.hypot(b.x - p.x, b.y - p.y) < b.r + p.radius * 0.7) {
        this.score += 1;
        this.particles.burst(b.x, b.y, { count: 6, speed: 90, life: 0.4, colors: [COLORS.bubble, '#ffffff'], buoyancy: -30 });
        this.game.audio.tone({ freq: 700, endFreq: 980, type: 'sine', duration: 0.06, volume: 0.12 });
      } else {
        survivors.push(b);
      }
    }
    this.bubbles = survivors;
    if (this.score >= GOAL) {
      this.finish(true);
      return;
    }

    this.jellyTimer -= dt;
    if (this.jellyTimer <= 0 && this.jellies.length < 4) {
      this.jellyTimer = rand(1.6, 3);
      this.spawnJelly();
    }
    for (const j of this.jellies) {
      j.phase += dt;
      j.x += j.vx * dt;
      j.y += Math.sin(j.phase * 2) * 14 * dt;
      if (Math.hypot(j.x - p.x, j.y - p.y) < j.r + p.radius * 0.7) this.hurt();
    }
    this.jellies = this.jellies.filter((j) => j.x > -60 && j.x < W + 60);
  }

  renderRound(ctx) {
    for (const b of this.bubbles) {
      const bob = Math.sin(this.time * 3 + b.phase) * 3;
      fillCircle(ctx, b.x, b.y + bob, b.r + 3, 'rgba(207, 239, 255, 0.25)');
      fillCircle(ctx, b.x, b.y + bob, b.r, COLORS.bubble);
    }
    for (const j of this.jellies) {
      drawMoonJellyBody(ctx, j.r, { age: j.phase });
    }
    const p = this.player;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.facing, 1);
    ctx.rotate(Math.sin(this.time * 2.4) * 0.06);
    if (this.invuln > 0 && Math.floor(this.time * 12) % 2) ctx.globalAlpha = 0.45;
    drawCreatureMascot(ctx, this.creature, p.radius, {
      age: this.time,
      armPhase: this.time * 4,
      legPhase: this.time * 5,
      tailPhase: this.time * 3,
      pulsePhase: this.time * 3,
    });
    ctx.restore();
  }

  renderHud(ctx) {
    drawText(ctx, `${this.creature} TANK`, 40, 34, { size: 20, color: COLORS.text, align: 'left', glow: COLORS.bubble, glowBlur: 10 });
    drawText(ctx, 'SWIM WITH WASD / ARROWS / DRAG', 40, 56, { size: 12, color: COLORS.textDim, align: 'left' });
    drawText(ctx, `LIVES ${Math.max(0, this.lives)}`, W - 40, 34, { size: 16, color: COLORS.danger, align: 'right' });
    drawText(ctx, `BUBBLES ${this.score}/${GOAL}`, W - 40, 56, { size: 12, color: COLORS.bubble, align: 'right' });
    if (this.statusTimer > 0) {
      drawText(ctx, this.status, W / 2, H - 40, { size: 13, color: COLORS.accent, glow: 'rgba(255,209,102,0.5)', glowBlur: 10 });
    }
  }

  resultsTitle() {
    return `${this.creature} TANK`;
  }

  resultsHeadline() {
    return this.won ? 'TANK CLEARED!' : 'THE PLAYER IS OUT';
  }

  resultsDetail() {
    return `${this.score}/${GOAL} BUBBLES`;
  }

  recordMode() {
    return this.modeKey;
  }

  backScene() {
    return 'tanks';
  }
}
