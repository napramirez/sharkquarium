import { MinigameScene } from '../engine/minigame.js';
import { SelectList } from '../engine/selectlist.js';
import {
  drawWater,
  drawText,
  fillCircle,
  fillRoundRect,
  strokeRoundRect,
} from '../engine/render.js';
import { clamp, rand, TAU } from '../engine/math.js';
import { shakeScale, flashScale } from '../engine/motion.js';
import { loadJSON } from '../engine/storage.js';
import {
  CONTROLS,
  COLORS,
  SHOP_KEY,
  LOGICAL_WIDTH,
  LOGICAL_HEIGHT,
  SECOND_DIVE,
  SECOND_DIVE_PALETTE,
} from '../config.js';
import { Shark } from '../entities/shark.js';

const W = LOGICAL_WIDTH;
const H = LOGICAL_HEIGHT;

const INTRO_CARDS = [
  'RECOVERED DIVE TAPE — CAM 1.',
  'IT ENDS AT 01:30. EVERY TIME.',
  'THE SAME CURRENT. THE SAME THING, SWEEPING.',
  'LEARN THE PATTERN. BREAK THE LOOP.',
];

const OUTRO_CARDS = [
  '01:30 — THE EXIT OPENS.',
  'NOT THIS TIME. YOU ARE THROUGH.',
  'THE TAPE RECORDS YOU SURFACING.',
];

export class SecondDiveScene extends MinigameScene {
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
    this.worldLength = SECOND_DIVE.worldLength;
    this.exitX = this.worldLength - SECOND_DIVE.exitLength * 0.5;
    this.loop = 0;
    this.checkpoints = [];
    const span = this.worldLength - SECOND_DIVE.startPad - SECOND_DIVE.exitLength;
    for (let i = 1; i <= SECOND_DIVE.checkpoints; i += 1) {
      this.checkpoints.push({ x: SECOND_DIVE.startPad + (i / (SECOND_DIVE.checkpoints + 1)) * span, y: H * 0.5, reached: false, radius: 44 });
    }
    this.patrollers = [];
    for (let i = 0; i < SECOND_DIVE.patrollers; i += 1) {
      this.patrollers.push({
        x: SECOND_DIVE.startPad + ((i + 1) / (SECOND_DIVE.patrollers + 1)) * span,
        radius: 30,
        phase: (i * 1.7) % TAU,
        dir: i % 2 === 0 ? 1 : -1,
        y: H * 0.5,
      });
    }
    this.beginLoop(true);
    this.phase = 'intro';
    this.introTimer = 0;
    this.introEvents = new Set();
  }

  beginLoop(first = false) {
    if (!first) this.loop += 1;
    this.timeLeft = SECOND_DIVE.loopTime;
    this.players = [
      new Shark(SECOND_DIVE.startPad, H * 0.5, { controls: CONTROLS.solo, pointer: true, maxX: this.worldLength }),
    ];
    this.player = this.players[0];
    this.checkpoint = { x: this.player.x, y: this.player.y };
    for (const cp of this.checkpoints) cp.reached = false;
    this.cameraX = 0;
  }

  startIntro() {
    this.phase = 'intro';
    this.introTimer = 0;
    this.introEvents = new Set();
    this.cameraX = clamp(this.player.x - W / 2, 0, this.worldLength - W);
    this.game.audio.tone({ freq: 62, endFreq: 30, type: 'sine', duration: 1.4, volume: 0.22 });
  }

  startOutro() {
    this.phase = 'outro';
    this.outroTimer = 0;
    this.outroEvents = new Set();
    this.shake = 0;
    this.flash = 0;
    this.game.audio.tone({ freq: 300, endFreq: 660, type: 'triangle', duration: 0.6, volume: 0.26 });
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

  die() {
    if (this.phase !== 'play') return;
    this.phase = 'scare';
    this.scareTimer = 1.2;
    this.shake = 1;
    this.flash = 0.8;
    this.game.audio.noise({ duration: 0.6, volume: 0.32, type: 'lowpass', filterFreq: 1000, filterEnd: 120 });
    this.game.audio.tone({ freq: 60, endFreq: 24, type: 'sawtooth', duration: 1, volume: 0.38 });
  }

  respawn() {
    this.shake = 0;
    this.flash = 0;
    this.beginLoop(false);
    this.phase = 'play';
    this.game.audio.tone({ freq: 220, endFreq: 440, type: 'triangle', duration: 0.3, volume: 0.2 });
  }

  patrollerY(p, lt) {
    return H * 0.5 + Math.sin(lt * 1.6 + p.phase) * p.dir * (H * 0.34);
  }

  updateRound(dt, input) {
    const p = this.player;
    p.update(dt, input);
    p.x = clamp(p.x, p.radius, this.worldLength - p.radius);
    p.y = clamp(p.y, p.radius, H - p.radius);
    this.cameraX = clamp(p.x - W / 2, 0, Math.max(0, this.worldLength - W));

    this.timeLeft -= dt;
    const lt = SECOND_DIVE.loopTime - this.timeLeft;
    for (const pat of this.patrollers) pat.y = this.patrollerY(pat, lt);

    for (const cp of this.checkpoints) {
      if (!cp.reached && p.x >= cp.x) {
        cp.reached = true;
        this.checkpoint = { x: cp.x, y: cp.y };
        this.game.audio.tone({ freq: 520, endFreq: 780, type: 'triangle', duration: 0.24, volume: 0.2 });
      }
    }

    for (const pat of this.patrollers) {
      if (Math.hypot(p.x - pat.x, p.y - pat.y) < pat.radius + p.radius - 4) {
        this.die();
        return;
      }
    }

    if (this.timeLeft <= 0) {
      this.die();
      return;
    }

    if (p.x >= this.exitX - 40) this.startOutro();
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
      this.renderCutscene(ctx, this.introTimer, INTRO_CARDS, 'THE SECOND DIVE', 'CAM 1 — LOOP ' + (this.loop + 1));
      return;
    }
    if (this.phase === 'outro') {
      this.renderCutscene(ctx, this.outroTimer, OUTRO_CARDS, 'THE SECOND DIVE', 'THE LOOP BREAKS');
      return;
    }
    drawWater(ctx, W, H, this.time, SECOND_DIVE_PALETTE);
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
      ctx.fillStyle = `rgba(255, 90, 110, ${this.flash * 0.4 * flashScale()})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (this.phase === 'scare') this.renderScare(ctx);
    else if (this.phase === 'results') this.renderResults(ctx);
  }

  renderWorld(ctx) {
    for (const pat of this.patrollers) {
      ctx.save();
      ctx.translate(pat.x, pat.y);
      const glow = ctx.createRadialGradient(0, 0, 5, 0, 0, pat.radius * 3);
      glow.addColorStop(0, 'rgba(150, 90, 140, 0.3)');
      glow.addColorStop(1, 'rgba(150, 90, 140, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(-pat.radius * 3, -pat.radius * 3, pat.radius * 6, pat.radius * 6);
      ctx.fillStyle = '#100a18';
      for (let i = -3; i <= 3; i += 1) {
        const rr = pat.radius * (1 - Math.abs(i) * 0.12);
        ctx.beginPath();
        ctx.arc(0, i * pat.radius * 0.5, rr * 0.9, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#d0a0ff';
      ctx.beginPath();
      ctx.arc(0, -pat.radius * 0.5, pat.radius * 0.22, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    const exitAlpha = 0.16 + 0.1 * Math.sin(this.time * 3);
    ctx.fillStyle = `rgba(143, 240, 208, ${exitAlpha})`;
    ctx.fillRect(this.exitX - 40, -20, 80, H + 40);
    drawText(ctx, 'EXIT', this.exitX, 60, { size: 15, color: COLORS.alienGlow });
    for (const cp of this.checkpoints) {
      ctx.strokeStyle = cp.reached ? 'rgba(143, 240, 208, 0.7)' : 'rgba(143, 240, 208, 0.25)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, cp.radius, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  renderDarkness(ctx) {
    const px = this.player.x - this.cameraX;
    const py = this.player.y;
    const g = ctx.createRadialGradient(px, py, 110, px, py, H);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  renderHud(ctx) {
    drawText(ctx, 'THE SECOND DIVE', W / 2, 30, { size: 18, color: COLORS.text, glow: COLORS.alienGlow, glowBlur: 12 });
    drawText(ctx, `LOOP ${this.loop + 1}`, 40, 44, { size: 15, color: COLORS.accent, align: 'left' });
    const t = Math.max(0, this.timeLeft);
    const mm = Math.floor(t / 60);
    const ss = Math.floor(t % 60);
    drawText(ctx, `01:${String(Math.max(0, 30 - (SECOND_DIVE.loopTime - t))).padStart(2, '0')}`, 40, 66, {
      size: 12,
      color: COLORS.textDim,
      align: 'left',
    });
    const barX = W / 2 - 150;
    fillRoundRect(ctx, barX, 44, 300, 8, 4, 'rgba(4, 12, 20, 0.7)');
    fillRoundRect(ctx, barX, 44, 300 * clamp(t / SECOND_DIVE.loopTime, 0, 1), 8, 4, t < 8 ? COLORS.danger : COLORS.accent);
    drawText(ctx, `${mm}:${String(ss).padStart(2, '0')} LEFT IN THE LOOP`, W - 40, 44, { size: 13, color: COLORS.alienGlow, align: 'right' });
    drawText(ctx, 'WASD / DRAG — SWIM      LEARN THE SWEEP — REACH THE EXIT BEFORE 01:30      ESC — LEAVE', W / 2, H - 16, {
      size: 12,
      color: COLORS.textDim,
      alpha: 0.75,
    });
  }

  renderScare(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.95)';
    ctx.fillRect(0, 0, W, H);
    drawText(ctx, 'THE TAPE REWINDS', W / 2, H / 2 - 10, { size: 26, color: COLORS.danger, glow: COLORS.danger, glowBlur: 18 });
    drawText(ctx, `LOOP ${this.loop + 2} — AGAIN`, W / 2, H / 2 + 30, { size: 16, color: COLORS.text, alpha: 0.85 });
  }

  renderCutscene(ctx, t, cards, title, sub) {
    drawWater(ctx, W, H, this.time, SECOND_DIVE_PALETTE);
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, 0, W, H);
    const scan = (this.time * 120) % H;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(0, scan, W, 6);
    ctx.restore();
    const beat = Math.min(cards.length - 1, Math.floor(t / 3.4));
    const cardW = Math.min(1000, W - 40);
    fillRoundRect(ctx, W / 2 - cardW / 2, H - 120, cardW, 50, 14, 'rgba(6, 12, 18, 0.8)');
    drawText(ctx, cards[beat], W / 2, H - 95, { size: 19, color: COLORS.text, glow: 'rgba(200, 200, 255, 0.4)', glowBlur: 14 });
    drawText(ctx, title, W / 2, 70, { size: 30, color: COLORS.text, glow: COLORS.alienGlow, glowBlur: 20 });
    drawText(ctx, sub, W / 2, 100, { size: 13, color: COLORS.textDim });
    drawText(ctx, 'ENTER — SKIP', W / 2, H - 24, { size: 12, color: COLORS.textDim, alpha: 0.7 });
  }

  resultsTitle() {
    return 'THE SECOND DIVE';
  }

  resultsHeadline() {
    return this.won ? 'YOU BROKE THE LOOP' : 'IT ENDS AT 01:30';
  }

  resultsDetail() {
    return this.won ? `OUT IN ${this.loop + 1} LOOPS` : 'LEARN THE PATTERN AND TRY AGAIN';
  }
}
