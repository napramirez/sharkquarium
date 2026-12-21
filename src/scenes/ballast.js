import { MinigameScene } from '../engine/minigame.js';
import { SelectList } from '../engine/selectlist.js';
import {
  drawWater,
  drawText,
  fillCircle,
  fillRoundRect,
  strokeRoundRect,
} from '../engine/render.js';
import { clamp, lerp, rand, TAU } from '../engine/math.js';
import { shakeScale, flashScale } from '../engine/motion.js';
import { loadJSON } from '../engine/storage.js';
import {
  CONTROLS,
  COLORS,
  SHOP_KEY,
  LOGICAL_WIDTH,
  LOGICAL_HEIGHT,
  BALLAST,
  BALLAST_PALETTE,
} from '../config.js';
import { Shark } from '../entities/shark.js';

const W = LOGICAL_WIDTH;
const H = LOGICAL_HEIGHT;

const INTRO_CARDS = [
  'SURVEY DRONE LOG — TRENCH WALL, 2 400 M.',
  'SOUND CARRIES FARTHER DOWN HERE. SO DOES PRESSURE.',
  'THRUST, AND THE WATER TELLS IT WHERE YOU ARE.',
  'GLIDE. TOUCH NOTHING.',
];

const OUTRO_CARDS = [
  'THE ASCENT LINE IS ABOVE YOU.',
  'YOU VENT BALLAST — THE WATER GOES QUIET.',
  'IT SINKS BACK INTO THE DARK.',
];

export class BallastScene extends MinigameScene {
  enter(params = {}) {
    this.time = 0;
    this.solo = true;
    this.shop = loadJSON(SHOP_KEY, {});
    this.introOnly = Boolean(params.introOnly);
    this.outroOnly = Boolean(params.outro);
    this.fromTheatre = Boolean(params.from);
    this.resultsMenu = new SelectList(
      [
        { label: 'DIVE AGAIN', action: 'again' },
        { label: 'TANKS', action: 'tanks' },
      ],
      {
        glowColor: COLORS.bubble,
        accentColor: COLORS.accent,
        color: COLORS.text,
        spacing: 46,
        fontSize: 20,
        onChange: () => this.game.audio.tone({ freq: 640, duration: 0.05, volume: 0.08 }),
        onConfirm: (item) => this.chooseResult(item.action),
      },
    );
    this.buildRound();
    if (this.outroOnly) this.startOutro();
    else this.startIntro();
  }

  resetRound() {
    this.buildRound();
    this.startIntro();
  }

  backScene() {
    return this.fromTheatre || this.introOnly || this.outroOnly ? 'theatre' : 'tanks';
  }

  buildRound() {
    this.elapsed = 0;
    this.won = false;
    this.reward = 0;
    this.newRecord = null;
    this.flash = 0;
    this.shake = 0;
    this.worldLength = BALLAST.worldLength;
    this.exitX = this.worldLength - BALLAST.exitLength * 0.5;
    this.players = [
      new Shark(BALLAST.startPad, H * 0.5, { controls: CONTROLS.solo, pointer: true, maxX: this.worldLength }),
    ];
    this.player = this.players[0];

    this.nodes = [];
    const span = this.worldLength - BALLAST.startPad - BALLAST.exitLength;
    for (let i = 0; i < 6; i += 1) {
      this.nodes.push({ x: BALLAST.startPad + ((i + 0.5) / 6) * span + rand(-40, 40), y: rand(90, H - 90), r: 20, phase: rand(0, TAU) });
    }
    this.checkpoints = [];
    for (let i = 1; i <= BALLAST.checkpoints; i += 1) {
      this.checkpoints.push({ x: BALLAST.startPad + (i / (BALLAST.checkpoints + 1)) * span, y: H * 0.5, reached: false, radius: 44 });
    }
    this.checkpoint = { x: this.player.x, y: this.player.y };

    this.noise = 0;
    this.hunter = {
      x: this.worldLength * 0.66,
      y: rand(120, H - 120),
      radius: BALLAST.hunter.radius,
      age: 0,
      heading: 0,
      reveal: 0,
      targetX: this.worldLength * 0.4,
      targetY: H * 0.5,
      wanderTimer: 2,
    };
    this.hunterRate = 0;
    this.cameraX = 0;
    this.phase = 'intro';
    this.introTimer = 0;
    this.introEvents = new Set();
  }

  startIntro() {
    this.phase = 'intro';
    this.introTimer = 0;
    this.introEvents = new Set();
    this.cameraX = clamp(this.player.x - W / 2, 0, this.worldLength - W);
    this.game.audio.tone({ freq: 56, endFreq: 28, type: 'sine', duration: 1.6, volume: 0.22 });
  }

  startOutro() {
    this.phase = 'outro';
    this.outroTimer = 0;
    this.outroEvents = new Set();
    this.shake = 0;
    this.flash = 0;
    this.game.audio.noise({ duration: 1.2, volume: 0.22, type: 'highpass', filterFreq: 1400 });
  }

  finish(won) {
    this.phase = 'results';
    this.won = won;
    this.reward = 0;
    this.newRecord = null;
    if (!this.fromTheatre && !this.introOnly && !this.outroOnly) this.resultsMenu.reset();
    this.game.audio.tone({ freq: won ? 523 : 120, endFreq: won ? 784 : 60, type: 'triangle', duration: 0.4, volume: 0.24 });
  }

  chooseResult(action) {
    this.game.audio.tone({ freq: 300, endFreq: 620, duration: 0.16, volume: 0.2 });
    if (action === 'again') this.resetRound();
    else this.game.changeScene('tanks');
  }

  scare() {
    if (this.phase !== 'play') return;
    this.phase = 'scare';
    this.scareTimer = 1.6;
    this.shake = 1;
    this.flash = 0.8;
    this.noise = Math.min(this.noise, 0.5);
    this.game.audio.noise({ duration: 0.7, volume: 0.34, type: 'lowpass', filterFreq: 1100, filterEnd: 120 });
    this.game.audio.tone({ freq: 54, endFreq: 22, type: 'sawtooth', duration: 1.2, volume: 0.4 });
  }

  respawn() {
    this.player.x = this.checkpoint.x;
    this.player.y = this.checkpoint.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.noise = 0;
    this.hunter.x = clamp(this.player.x + 900, 40, this.worldLength - 40);
    this.hunter.y = rand(120, H - 120);
    this.hunter.reveal = 0;
    this.shake = 0;
    this.flash = 0;
    this.phase = 'play';
    this.game.audio.tone({ freq: 300, endFreq: 620, type: 'triangle', duration: 0.3, volume: 0.2 });
  }

  updateRound(dt, input) {
    const p = this.player;
    p.update(dt, input);
    p.x = clamp(p.x, p.radius, this.worldLength - p.radius);
    p.y = clamp(p.y, p.radius, H - p.radius);
    this.cameraX = clamp(p.x - W / 2, 0, Math.max(0, this.worldLength - W));

    const thrust =
      input.isDown('left') || input.isDown('right') || input.isDown('up') || input.isDown('down') || input.pointer.down;
    this.thrusting = thrust;
    this.noise = clamp(this.noise + (thrust ? BALLAST.thrustNoise : -BALLAST.noiseDecay) * dt, 0, 1);

    for (const cp of this.checkpoints) {
      if (!cp.reached && p.x >= cp.x) {
        cp.reached = true;
        this.checkpoint = { x: cp.x, y: cp.y };
        this.game.audio.tone({ freq: 520, endFreq: 780, type: 'triangle', duration: 0.24, volume: 0.2 });
      }
    }

    this.updateHunter(dt);
    if (this.phase !== 'play') return;
    if (p.x >= this.exitX - 40) this.startOutro();
  }

  updateHunter(dt) {
    const h = this.hunter;
    const p = this.player;
    h.age += dt;
    const locked = this.noise > BALLAST.hunter.lockNoise;
    const over = clamp((this.noise - BALLAST.hunter.lockNoise) / (1 - BALLAST.hunter.lockNoise), 0, 1);
    let tx = h.targetX;
    let ty = h.targetY;
    let speed;
    if (locked) {
      tx = p.x;
      ty = p.y;
      speed = lerp(BALLAST.hunter.huntSpeed, BALLAST.hunter.rushSpeed, over);
      this.hunterRate = over;
    } else {
      this.hunterRate = Math.max(0, this.hunterRate - dt);
      h.wanderTimer -= dt;
      if (h.wanderTimer <= 0) {
        h.wanderTimer = rand(2.4, 4.5);
        h.targetX = rand(60, this.worldLength - 60);
        h.targetY = rand(80, H - 80);
      }
      tx = h.targetX;
      ty = h.targetY;
      speed = BALLAST.hunter.huntSpeed * 0.7;
    }
    const dx = tx - h.x;
    const dy = ty - h.y;
    const d = Math.hypot(dx, dy) || 1;
    const step = Math.min(speed * dt, d);
    h.x += (dx / d) * step;
    h.y += (dy / d) * step;
    h.x = clamp(h.x, 40, this.worldLength - 40);
    h.y = clamp(h.y, 60, H - 60);
    h.heading = Math.atan2(dy, dx);

    const dist = Math.hypot(p.x - h.x, p.y - h.y);
    const revealTarget = dist < BALLAST.hunter.revealRange ? 1 : 0;
    h.reveal = clamp(h.reveal + (revealTarget ? dt * 0.9 : -dt * 0.7), 0, 1);

    this.hunterBeat = (this.hunterBeat ?? 1) - dt * (locked ? 2 : 0.5);
    if (this.hunterBeat <= 0 && dist < BALLAST.hunter.revealRange) {
      this.hunterBeat = 0.9;
      const pan = this.game.audio.panFor(h.x, p.x, W / 2);
      this.game.audio.tone({ freq: 64, endFreq: 36, type: 'sine', duration: 0.18, volume: 0.05 + over * 0.12, pan });
    }

    if (locked && dist < h.radius + p.radius + BALLAST.hunter.catch) this.scare();
  }

  updateIntro(dt, input) {
    this.introTimer += dt;
    if (input.wasPressed('confirm') || input.wasPressed('back')) {
      if (this.introOnly) {
        this.game.changeScene('theatre');
        return;
      }
      this.phase = 'play';
      this.elapsed = 0;
    } else if (this.introTimer >= INTRO_CARDS.length * 3.4) {
      this.phase = 'play';
      this.elapsed = 0;
    }
  }

  updateOutro(dt, input) {
    this.outroTimer += dt;
    this.shake = Math.max(0, this.shake - dt * 1.5);
    this.flash = Math.max(0, this.flash - dt * 2);
    if (this.outroTimer > 5.2 || (this.outroTimer > 1 && (input.wasPressed('confirm') || input.wasPressed('back')))) {
      if (this.outroOnly || this.fromTheatre) this.game.changeScene('theatre');
      else this.finish(true);
    }
  }

  update(dt) {
    this.time += dt;
    const input = this.game.input;
    if (this.phase === 'results') {
      if (input.wasPressed('back')) {
        this.game.changeScene('tanks');
        return;
      }
      this.resultsMenu.update(dt, input);
      return;
    }
    if (this.phase === 'intro') {
      this.updateIntro(dt, input);
      return;
    }
    if (this.phase === 'outro') {
      this.updateOutro(dt, input);
      return;
    }
    if (this.phase === 'scare') {
      this.scareTimer -= dt;
      this.shake = Math.max(0, this.shake - dt * 1.2);
      if (this.scareTimer <= 0) this.respawn();
      return;
    }
    if (input.wasPressed('back')) {
      this.game.changeScene(this.backScene());
      return;
    }
    this.elapsed += dt;
    this.flash = Math.max(0, this.flash - dt * 2.5);
    this.shake = Math.max(0, this.shake - dt * 1.8);
    this.updateRound(dt, input);
  }

  render(ctx) {
    if (this.phase === 'intro') {
      this.renderCutscene(ctx, this.introTimer, INTRO_CARDS, 'THE BALLAST', 'TRENCH WALL — 2 400 M');
      return;
    }
    if (this.phase === 'outro') {
      this.renderCutscene(ctx, this.outroTimer, OUTRO_CARDS, 'THE BALLAST', 'THE WATER GOES QUIET');
      return;
    }
    drawWater(ctx, W, H, this.time, BALLAST_PALETTE);
    ctx.save();
    if (this.shake > 0) {
      ctx.translate(rand(-1, 1) * 9 * this.shake * shakeScale(), rand(-1, 1) * 9 * this.shake * shakeScale());
    }
    ctx.save();
    ctx.translate(-this.cameraX, 0);
    this.renderWorld(ctx);
    this.renderPlayers(ctx);
    ctx.restore();
    this.renderDarkness(ctx);
    ctx.restore();
    this.renderHud(ctx);
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(120, 200, 255, ${this.flash * 0.4 * flashScale()})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (this.phase === 'scare') this.renderScare(ctx);
    else if (this.phase === 'results') this.renderResults(ctx);
  }

  renderWorld(ctx) {
    ctx.fillStyle = 'rgba(30, 46, 60, 0.6)';
    ctx.fillRect(-40, H - 26, this.worldLength + 80, 40);
    ctx.fillRect(-40, -14, this.worldLength + 80, 20);
    for (const n of this.nodes) {
      fillCircle(ctx, n.x, n.y, n.r + 6, 'rgba(120, 180, 230, 0.15)');
      fillCircle(ctx, n.x, n.y, n.r, '#2c4a63');
      ctx.strokeStyle = 'rgba(150, 200, 240, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, TAU);
      ctx.stroke();
    }
    const exitAlpha = 0.16 + 0.1 * Math.sin(this.time * 3);
    ctx.fillStyle = `rgba(143, 240, 208, ${exitAlpha})`;
    ctx.fillRect(this.exitX - 40, -20, 80, H + 40);
    drawText(ctx, 'ASCENT LINE', this.exitX, 60, { size: 14, color: COLORS.alienGlow });
    for (const cp of this.checkpoints) {
      ctx.strokeStyle = cp.reached ? 'rgba(143, 240, 208, 0.7)' : 'rgba(143, 240, 208, 0.25)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, cp.radius, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    this.renderHunter(ctx);
  }

  renderHunter(ctx) {
    const h = this.hunter;
    const alpha = 0.35 + 0.65 * h.reveal;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#050b12';
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU + h.age * 0.3;
      const rr = h.radius * (0.9 + 0.25 * Math.sin(h.age * 3 + i));
      const x = h.x + Math.cos(a) * rr;
      const y = h.y + Math.sin(a) * rr * 0.8;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `rgba(120, 180, 230, ${0.4 + this.hunterRate * 0.5})`;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.radius * 0.25, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  renderDarkness(ctx) {
    const px = this.player.x - this.cameraX;
    const py = this.player.y;
    const strong = this.noise > BALLAST.hunter.lockNoise;
    const g = ctx.createRadialGradient(px, py, 100, px, py, H);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)');
    g.addColorStop(1, `rgba(0, 0, 0, ${strong ? 0.88 : 0.68})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  renderHud(ctx) {
    drawText(ctx, 'THE BALLAST', W / 2, 30, { size: 18, color: COLORS.text, glow: COLORS.alienGlow, glowBlur: 12 });
    drawText(ctx, 'WATER PRESSURE', 40, 44, { size: 12, color: COLORS.textDim, align: 'left' });
    const barX = 170;
    const barW = 300;
    fillRoundRect(ctx, barX, 36, barW, 12, 6, 'rgba(4, 12, 20, 0.7)');
    fillRoundRect(ctx, barX, 36, barW * clamp(this.noise, 0, 1), 12, 6, this.noise > BALLAST.hunter.lockNoise ? COLORS.danger : 'rgba(120, 180, 230, 0.9)');
    strokeRoundRect(ctx, barX, 36, barW, 12, 6, 'rgba(207, 239, 255, 0.3)', 2);
    drawText(ctx, this.thrusting ? 'THRUSTING — IT HEARS THE PRESSURE' : 'GLIDING — NEUTRAL BUOYANCY', W / 2, 66, {
      size: 13,
      color: this.thrusting && this.noise > BALLAST.hunter.lockNoise ? COLORS.danger : COLORS.bubble,
      alpha: 0.85,
    });
    drawText(ctx, `ASCENT ${Math.max(0, Math.round(this.exitX - this.player.x))} M`, W - 40, 44, { size: 13, color: COLORS.alienGlow, align: 'right' });
    drawText(ctx, 'WASD / DRAG — SWIM (IT IS NOISY)      TAP TO STEER, THEN GLIDE      ESC — LEAVE', W / 2, H - 16, {
      size: 12,
      color: COLORS.textDim,
      alpha: 0.75,
    });
  }

  renderScare(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.95)';
    ctx.fillRect(0, 0, W, H);
    const t = 1 - this.scareTimer / 1.6;
    ctx.fillStyle = '#061018';
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 60 + t * 260, 0, TAU);
    ctx.fill();
    drawText(ctx, 'IT HEARD THE PRESSURE', W / 2, H / 2, { size: 28, color: COLORS.danger, glow: COLORS.danger, glowBlur: 18 });
  }

  renderCutscene(ctx, t, cards, title, sub) {
    drawWater(ctx, W, H, this.time, BALLAST_PALETTE);
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    const beat = Math.min(cards.length - 1, Math.floor(t / 3.4));
    const cardW = Math.min(1000, W - 40);
    fillRoundRect(ctx, W / 2 - cardW / 2, H - 120, cardW, 50, 14, 'rgba(6, 12, 18, 0.78)');
    drawText(ctx, cards[beat], W / 2, H - 95, { size: 19, color: COLORS.text, glow: 'rgba(140, 200, 240, 0.4)', glowBlur: 14 });
    drawText(ctx, title, W / 2, 70, { size: 30, color: COLORS.text, glow: COLORS.alienGlow, glowBlur: 20 });
    drawText(ctx, sub, W / 2, 100, { size: 13, color: COLORS.textDim });
    drawText(ctx, 'ENTER — SKIP', W / 2, H - 24, { size: 12, color: COLORS.textDim, alpha: 0.7 });
  }

  resultsTitle() {
    return 'THE BALLAST';
  }

  resultsHeadline() {
    return this.won ? 'YOU REACHED THE ASCENT LINE' : 'IT HEARD YOU';
  }

  resultsDetail() {
    return this.won ? 'YOU GLIDED THE WHOLE WAY' : 'THRUST AND IT KNOWS WHERE YOU ARE';
  }
}
