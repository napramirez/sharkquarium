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
  WHITEOUT,
  WHITEOUT_PALETTE,
} from '../config.js';
import { Shark } from '../entities/shark.js';

const W = LOGICAL_WIDTH;
const H = LOGICAL_HEIGHT;

const INTRO_CARDS = [
  'DIVE LOG 011 — ICE SHELF, SURFACE STATION 3.',
  'THE BLOW COMES EVERY ELEVEN SECONDS.',
  'IN THE WHITEOUT YOU CANNOT SEE IT.',
  'REACH A SHELTER LAMP BEFORE THE BLOW.',
];

const OUTRO_CARDS = [
  'THE LAST LAMP IS BEHIND YOU.',
  'THE STORM BREAKS — THE ICE IS EMPTY.',
  'WHATEVER IT WAS, IT WENT BACK UNDER.',
];

export class WhiteoutScene extends MinigameScene {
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
    this.worldLength = WHITEOUT.worldLength;
    this.exitX = this.worldLength - WHITEOUT.exitLength * 0.5;
    this.players = [
      new Shark(WHITEOUT.startPad, H * 0.5, { controls: CONTROLS.solo, pointer: true, maxX: this.worldLength }),
    ];
    this.player = this.players[0];

    this.beacons = [];
    const span = this.worldLength - WHITEOUT.startPad - WHITEOUT.exitLength;
    for (let i = 0; i < WHITEOUT.beacons; i += 1) {
      this.beacons.push({
        x: WHITEOUT.startPad + ((i + 1) / (WHITEOUT.beacons + 1)) * span,
        y: H * 0.5,
        r: 96,
        phase: rand(0, TAU),
      });
    }
    this.checkpoints = this.beacons.map((b, i) => ({ x: b.x, y: b.y, reached: false, radius: 44, index: i }));
    this.checkpoint = { x: this.player.x, y: this.player.y };

    this.stormTimer = WHITEOUT.stormEvery;
    this.storm = 0;
    this.whiteout = 0;

    this.hunter = {
      x: this.worldLength * 0.7,
      y: rand(120, H - 120),
      radius: WHITEOUT.hunter.radius,
      age: 0,
      heading: 0,
      reveal: 0,
      targetX: this.worldLength * 0.5,
      targetY: H * 0.5,
      wanderTimer: 2,
    };
    this.cameraX = 0;
    this.phase = 'intro';
    this.introTimer = 0;
    this.introEvents = new Set();
    this.snow = [];
    for (let i = 0; i < 90; i += 1) this.snow.push({ x: rand(0, W), y: rand(0, H), s: rand(1, 3), v: rand(30, 90) });
  }

  startIntro() {
    this.phase = 'intro';
    this.introTimer = 0;
    this.introEvents = new Set();
    this.cameraX = clamp(this.player.x - W / 2, 0, this.worldLength - W);
    this.game.audio.noise({ duration: 1.4, volume: 0.2, type: 'highpass', filterFreq: 1200 });
  }

  startOutro() {
    this.phase = 'outro';
    this.outroTimer = 0;
    this.outroEvents = new Set();
    this.shake = 0;
    this.flash = 0;
    this.game.audio.tone({ freq: 150, endFreq: 60, type: 'sine', duration: 1, volume: 0.28 });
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
    this.game.audio.noise({ duration: 0.7, volume: 0.34, type: 'lowpass', filterFreq: 1200, filterEnd: 130 });
    this.game.audio.tone({ freq: 58, endFreq: 22, type: 'sawtooth', duration: 1.2, volume: 0.4 });
  }

  respawn() {
    this.player.x = this.checkpoint.x;
    this.player.y = this.checkpoint.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.storm = 0;
    this.stormTimer = WHITEOUT.stormEvery;
    this.hunter.x = clamp(this.player.x + 900, 40, this.worldLength - 40);
    this.hunter.y = rand(120, H - 120);
    this.hunter.reveal = 0;
    this.shake = 0;
    this.flash = 0;
    this.phase = 'play';
    this.game.audio.tone({ freq: 300, endFreq: 620, type: 'triangle', duration: 0.3, volume: 0.2 });
  }

  sheltered() {
    for (const b of this.beacons) {
      if (Math.hypot(this.player.x - b.x, this.player.y - b.y) < b.r) return b;
    }
    return null;
  }

  updateRound(dt, input) {
    const p = this.player;
    p.update(dt, input);
    p.x = clamp(p.x, p.radius, this.worldLength - p.radius);
    p.y = clamp(p.y, p.radius, H - p.radius);
    this.cameraX = clamp(p.x - W / 2, 0, Math.max(0, this.worldLength - W));

    const shelter = this.sheltered();
    this.sheltering = Boolean(shelter);

    if (this.storm > 0) {
      this.storm -= dt;
    } else {
      this.stormTimer -= dt;
      if (this.stormTimer <= 0) {
        this.storm = WHITEOUT.stormTime;
        this.stormTimer = WHITEOUT.stormEvery;
        this.game.audio.noise({ duration: 1.2, volume: 0.26, type: 'highpass', filterFreq: 1600 });
        this.game.audio.tone({ freq: 70, endFreq: 40, type: 'sawtooth', duration: 1, volume: 0.3 });
      }
    }
    const storming = this.storm > 0;
    const target = storming ? 1 : 0;
    this.whiteout = clamp(this.whiteout + (target - this.whiteout) * (1 - Math.exp(-3 * dt)), 0, 1);

    for (const cp of this.checkpoints) {
      if (!cp.reached && p.x >= cp.x) {
        cp.reached = true;
        this.checkpoint = { x: cp.x, y: cp.y };
        this.game.audio.tone({ freq: 520, endFreq: 780, type: 'triangle', duration: 0.24, volume: 0.2 });
      }
    }

    this.updateHunter(dt, storming, shelter);
    if (this.phase !== 'play') return;
    if (p.x >= this.exitX - 40) this.startOutro();
  }

  updateHunter(dt, storming, shelter) {
    const h = this.hunter;
    const p = this.player;
    h.age += dt;
    let speed;
    let tx = h.targetX;
    let ty = h.targetY;
    if (storming && !this.sheltering) {
      tx = p.x;
      ty = p.y;
      speed = WHITEOUT.hunter.stormSpeed;
    } else if (storming && this.sheltering) {
      tx = p.x;
      ty = p.y;
      speed = WHITEOUT.hunter.nearSpeed * 0.6;
    } else {
      speed = WHITEOUT.hunter.nearSpeed * 0.8;
      h.wanderTimer -= dt;
      if (h.wanderTimer <= 0) {
        h.wanderTimer = rand(2.4, 4.5);
        h.targetX = rand(60, this.worldLength - 60);
        h.targetY = rand(80, H - 80);
      }
      tx = h.targetX;
      ty = h.targetY;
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
    const revealTarget = dist < WHITEOUT.hunter.revealRange && !this.whiteout ? 1 : this.whiteout * 0.7;
    h.reveal = clamp(h.reveal + (revealTarget - h.reveal) * (1 - Math.exp(-4 * dt)), 0, 1);

    this.hunterBeat = (this.hunterBeat ?? 1) - dt * (storming ? 1.8 : 0.6);
    if (this.hunterBeat <= 0) {
      this.hunterBeat = 0.9;
      const pan = this.game.audio.panFor(h.x, p.x, W / 2);
      this.game.audio.tone({ freq: 68, endFreq: 38, type: 'sine', duration: 0.18, volume: 0.05 + (1 - this.whiteout) * 0.08, pan });
    }

    if (storming && !this.sheltering && dist < h.radius + p.radius + WHITEOUT.hunter.catch) this.scare();
  }

  updateIntro(dt, input) {
    this.introTimer += dt;
    if (this.introTimer > 2 && !this.introEvents.has('bell')) {
      this.introEvents.add('bell');
      this.game.audio.tone({ freq: 90, endFreq: 50, type: 'square', duration: 0.5, volume: 0.2 });
    }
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
    this.whiteout = clamp(this.whiteout - dt * 0.4, 0, 1);
    if (this.outroTimer > 1.2 && !this.outroEvents.has('break')) {
      this.outroEvents.add('break');
      this.flash = 0.6;
      this.game.audio.noise({ duration: 1.4, volume: 0.22, type: 'highpass', filterFreq: 1800 });
    }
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
      this.renderCutscene(ctx, this.introTimer, INTRO_CARDS, 'WHITEOUT', 'ICE SHELF — SURFACE STATION 3');
      return;
    }
    if (this.phase === 'outro') {
      this.renderCutscene(ctx, this.outroTimer, OUTRO_CARDS, 'WHITEOUT', 'THE STORM BREAKS');
      return;
    }
    drawWater(ctx, W, H, this.time, WHITEOUT_PALETTE);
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
    this.renderWeather(ctx);
    this.renderHud(ctx);
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(200, 230, 255, ${this.flash * 0.4 * flashScale()})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (this.phase === 'scare') this.renderScare(ctx);
    else if (this.phase === 'results') this.renderResults(ctx);
  }

  renderWorld(ctx) {
    ctx.fillStyle = 'rgba(220, 240, 250, 0.9)';
    ctx.fillRect(-40, H - 30, this.worldLength + 80, 40);
    ctx.fillRect(-40, -10, this.worldLength + 80, 22);
    for (const b of this.beacons) {
      const on = !this.whiteout || this.sheltering;
      const glow = 0.6 + 0.4 * Math.sin(this.time * 4 + b.phase);
      ctx.strokeStyle = on ? `rgba(255, 230, 150, ${0.5 + glow * 0.4})` : 'rgba(180, 200, 220, 0.3)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, TAU);
      ctx.stroke();
      fillCircle(ctx, b.x, b.y, 12, on ? '#ffd166' : '#7c8a97');
      fillRoundRect(ctx, b.x - 4, b.y - 60, 8, 60, 3, '#5a6672');
    }
    const exitAlpha = 0.16 + 0.1 * Math.sin(this.time * 3);
    ctx.fillStyle = `rgba(143, 240, 208, ${exitAlpha})`;
    ctx.fillRect(this.exitX - 40, -20, 80, H + 40);
    drawText(ctx, 'EXIT', this.exitX, 60, { size: 15, color: COLORS.alienGlow });
    this.renderHunter(ctx);
  }

  renderHunter(ctx) {
    const h = this.hunter;
    const alpha = 0.25 + 0.75 * h.reveal;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#071018';
    ctx.beginPath();
    ctx.ellipse(h.x, h.y, h.radius * 1.6, h.radius, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e8f4ff';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(h.x + i * h.radius * 0.4, h.y - h.radius * 0.2, h.radius * 0.16, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  renderWeather(ctx) {
    const storming = this.storm > 0;
    if (this.whiteout > 0.02) {
      ctx.fillStyle = `rgba(230, 244, 255, ${0.72 * this.whiteout})`;
      ctx.fillRect(0, 0, W, H);
    }
    const count = storming ? this.snow.length : Math.floor(this.snow.length * 0.3);
    ctx.fillStyle = 'rgba(240, 250, 255, 0.75)';
    for (let i = 0; i < count; i += 1) {
      const s = this.snow[i];
      const x = (s.x + this.time * s.v) % W;
      const y = (s.y + this.time * s.v * 1.6) % H;
      ctx.fillRect(x, y, s.s, s.s);
    }
  }

  renderDarkness(ctx) {
    const px = this.player.x - this.cameraX;
    const py = this.player.y;
    const radius = lerp(230, 90, this.whiteout);
    const g = ctx.createRadialGradient(px, py, radius * 0.4, px, py, radius * 1.7);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)');
    g.addColorStop(1, `rgba(0, 0, 0, ${0.7 + this.whiteout * 0.2})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  renderHud(ctx) {
    drawText(ctx, 'WHITEOUT', W / 2, 30, { size: 18, color: COLORS.text, glow: COLORS.alienGlow, glowBlur: 12 });
    const storming = this.storm > 0;
    const warn = !storming && this.stormTimer < WHITEOUT.stormWarn;
    const label = storming ? 'WHITEOUT — HOLD THE LAMP' : warn ? 'THE BLOW IS COMING' : `NEXT BLOW ${Math.ceil(this.stormTimer)}s`;
    drawText(ctx, label, 40, 44, {
      size: 14,
      color: storming || warn ? COLORS.danger : COLORS.textDim,
      align: 'left',
      alpha: storming || warn ? 0.7 + 0.3 * Math.sin(this.time * 8) : 0.9,
    });
    drawText(ctx, this.sheltering ? 'SHELTERED' : 'EXPOSED', W - 40, 44, {
      size: 13,
      color: this.sheltering ? COLORS.bubble : COLORS.danger,
      align: 'right',
    });
    drawText(ctx, `EXIT ${Math.max(0, Math.round(this.exitX - this.player.x))} M`, W - 40, 64, { size: 12, color: COLORS.alienGlow, align: 'right' });
    drawText(ctx, 'WASD / DRAG — SWIM      REACH A LAMP BEFORE EACH BLOW      ESC — LEAVE', W / 2, H - 16, {
      size: 12,
      color: COLORS.textDim,
      alpha: 0.75,
    });
  }

  renderScare(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.95)';
    ctx.fillRect(0, 0, W, H);
    const t = 1 - this.scareTimer / 1.6;
    ctx.fillStyle = '#e8f4ff';
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 40 + t * 300, 0, TAU);
    ctx.fill();
    drawText(ctx, 'IT FOUND YOU IN THE WHITE', W / 2, H / 2, { size: 28, color: COLORS.danger, glow: COLORS.danger, glowBlur: 18 });
  }

  renderCutscene(ctx, t, cards, title, sub) {
    drawWater(ctx, W, H, this.time, WHITEOUT_PALETTE);
    ctx.save();
    ctx.fillStyle = 'rgba(235, 245, 255, 0.12)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    const beat = Math.min(cards.length - 1, Math.floor(t / 3.4));
    const cardW = Math.min(1000, W - 40);
    fillRoundRect(ctx, W / 2 - cardW / 2, H - 120, cardW, 50, 14, 'rgba(6, 12, 18, 0.78)');
    drawText(ctx, cards[beat], W / 2, H - 95, { size: 19, color: COLORS.text, glow: 'rgba(200, 230, 255, 0.4)', glowBlur: 14 });
    drawText(ctx, title, W / 2, 70, { size: 30, color: COLORS.text, glow: COLORS.alienGlow, glowBlur: 20 });
    drawText(ctx, sub, W / 2, 100, { size: 13, color: COLORS.textDim });
    drawText(ctx, 'ENTER — SKIP', W / 2, H - 24, { size: 12, color: COLORS.textDim, alpha: 0.7 });
  }

  resultsTitle() {
    return 'WHITEOUT';
  }

  resultsHeadline() {
    return this.won ? 'THE STORM BROKE' : 'LOST IN THE WHITE';
  }

  resultsDetail() {
    return this.won ? 'YOU WERE UNDER A LAMP EVERY BLOW' : 'IT MOVES WHILE YOU CANNOT SEE';
  }
}
