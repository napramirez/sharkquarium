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
  THERMOCLINE,
  THERMOCLINE_PALETTE,
} from '../config.js';
import { Shark } from '../entities/shark.js';

const W = LOGICAL_WIDTH;
const H = LOGICAL_HEIGHT;

const INTRO_CARDS = [
  'DIVE LOG 004 — THERMOCLINE, 1 100 M.',
  'SUIT TEMPERATURE CLIMBING. SO IS THE NOISE.',
  'THE THING DOWN HERE IS BLIND. IT READS HEAT.',
  'STAY IN THE COLD. IT CANNOT SEE THE COLD.',
];

const OUTRO_CARDS = [
  'THE EXIT HATCH IS AHEAD.',
  'YOU VENT THE SUIT — A PLUME OF STEAM.',
  'IT TURNS TO THE HEAT. THE THERMOCLINE TAKES IT.',
];

export class ThermoclineScene extends MinigameScene {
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
    this.particles = this.particles ?? null;
    this.worldLength = THERMOCLINE.worldLength;
    this.exitX = this.worldLength - THERMOCLINE.exitLength * 0.5;
    this.players = [
      new Shark(THERMOCLINE.startPad, H * 0.5, {
        controls: CONTROLS.solo,
        pointer: true,
        maxX: this.worldLength,
      }),
    ];
    this.player = this.players[0];
    this.player.age = this.player.age ?? 0;

    this.vents = [];
    this.colds = [];
    const span = this.worldLength - THERMOCLINE.startPad - THERMOCLINE.exitLength;
    for (let i = 0; i < 7; i += 1) {
      const x = THERMOCLINE.startPad + ((i + 0.5) / 7) * span + rand(-40, 40);
      if (i % 2 === 0) {
        this.vents.push({ x, y: rand(90, H - 200), w: rand(120, 220), h: rand(70, 110) });
      } else {
        this.colds.push({ x, y: rand(90, H - 110), r: rand(70, 110) });
      }
    }
    this.colds.push({ x: THERMOCLINE.startPad + 90, y: H * 0.5, r: 90 });

    this.checkpoints = [];
    for (let i = 1; i <= THERMOCLINE.checkpoints; i += 1) {
      this.checkpoints.push({
        x: THERMOCLINE.startPad + (i / (THERMOCLINE.checkpoints + 1)) * span,
        y: H * 0.5,
        reached: false,
        radius: 44,
      });
    }
    this.checkpoint = { x: this.player.x, y: this.player.y };

    this.heat = 0.2;
    this.hunter = {
      x: this.worldLength * 0.62,
      y: rand(120, H - 120),
      radius: THERMOCLINE.hunter.radius,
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
    this.game.audio.tone({ freq: 70, endFreq: 32, type: 'sine', duration: 1.4, volume: 0.22 });
  }

  startOutro() {
    this.phase = 'outro';
    this.outroTimer = 0;
    this.outroEvents = new Set();
    this.shake = 0;
    this.flash = 0;
    this.game.audio.tone({ freq: 130, endFreq: 40, type: 'sawtooth', duration: 1, volume: 0.3 });
  }

  finish(won) {
    this.phase = 'results';
    this.won = won;
    this.reward = 0;
    this.newRecord = null;
    if (!this.fromTheatre && !this.introOnly && !this.outroOnly) {
      this.resultsMenu.reset();
    }
    this.game.audio.tone({
      freq: won ? 523 : 120,
      endFreq: won ? 784 : 60,
      type: 'triangle',
      duration: 0.4,
      volume: 0.24,
    });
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
    this.heat = Math.min(this.heat, 0.5);
    this.game.audio.noise({ duration: 0.7, volume: 0.34, type: 'lowpass', filterFreq: 1200, filterEnd: 130 });
    this.game.audio.tone({ freq: 60, endFreq: 24, type: 'sawtooth', duration: 1.2, volume: 0.4 });
  }

  respawn() {
    this.player.x = this.checkpoint.x;
    this.player.y = this.checkpoint.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.heat = 0.35;
    this.shake = 0;
    this.flash = 0;
    this.hunter.x = clamp(this.player.x + 900, 40, this.worldLength - 40);
    this.hunter.y = rand(120, H - 120);
    this.hunter.reveal = 0;
    this.phase = 'play';
    this.game.audio.tone({ freq: 300, endFreq: 620, type: 'triangle', duration: 0.3, volume: 0.2 });
  }

  zoneAt(x, y) {
    let vent = false;
    let cold = false;
    for (const v of this.vents) {
      if (x > v.x - v.w / 2 && x < v.x + v.w / 2 && y > v.y - v.h / 2 && y < v.y + v.h / 2) vent = true;
    }
    for (const c of this.colds) {
      if (Math.hypot(x - c.x, y - c.y) < c.r) cold = true;
    }
    if (cold) return 'cold';
    if (vent) return 'vent';
    return 'open';
  }

  updateRound(dt, input) {
    const p = this.player;
    p.update(dt, input);
    p.x = clamp(p.x, p.radius, this.worldLength - p.radius);
    p.y = clamp(p.y, p.radius, H - p.radius);
    this.cameraX = clamp(p.x - W / 2, 0, Math.max(0, this.worldLength - W));

    const moving = Math.hypot(p.vx, p.vy) > 70;
    const zone = this.zoneAt(p.x, p.y);
    if (zone === 'cold') this.heat = clamp(this.heat - THERMOCLINE.coldCool * dt, 0, 1);
    else if (zone === 'vent') this.heat = clamp(this.heat + THERMOCLINE.ventHeat * dt, 0, 1);
    else this.heat = clamp(this.heat + (moving ? THERMOCLINE.heatRise : THERMOCLINE.heatIdle) * dt, 0, 1);
    this.zone = zone;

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
    const locked = this.heat > THERMOCLINE.hunter.lockHeat;
    const over = clamp((this.heat - THERMOCLINE.hunter.lockHeat) / (1 - THERMOCLINE.hunter.lockHeat), 0, 1);

    let tx = h.targetX;
    let ty = h.targetY;
    let speed = THERMOCLINE.hunter.baseSpeed;
    if (locked) {
      tx = p.x;
      ty = p.y;
      speed = lerp(THERMOCLINE.hunter.baseSpeed, THERMOCLINE.hunter.heatSpeed, over);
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
      speed = THERMOCLINE.hunter.baseSpeed * 0.7;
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
    const revealTarget = dist < THERMOCLINE.hunter.revealRange ? 1 : 0;
    h.reveal = clamp(h.reveal + (revealTarget ? dt * 0.9 : -dt * 0.7), 0, 1);

    const heartbeat = locked ? 0.7 + over * 1.6 : 0.4;
    this.hunterBeat = (this.hunterBeat ?? 1) - dt * heartbeat;
    if (this.hunterBeat <= 0 && dist < THERMOCLINE.hunter.revealRange) {
      this.hunterBeat = 0.9;
      const pan = this.game.audio.panFor(h.x, p.x, W / 2);
      const vol = 0.05 + over * 0.12;
      this.game.audio.tone({ freq: 72, endFreq: 40, type: 'sine', duration: 0.16, volume: vol, pan });
      this.game.audio.tone({ freq: 60, endFreq: 32, type: 'sine', duration: 0.2, volume: vol * 0.7, delay: 0.17, pan });
    }

    if (dist < h.radius + p.radius + THERMOCLINE.hunter.catch && !(this.heat < THERMOCLINE.hunter.lockHeat * 0.5)) {
      this.scare();
    }
  }

  updateIntro(dt, input) {
    this.introTimer += dt;
    this.shake = Math.max(0, this.shake - dt * 1.4);
    if (this.introTimer > 2.2 && !this.introEvents.has('meter')) {
      this.introEvents.add('meter');
      this.game.audio.tone({ freq: 120, endFreq: 300, type: 'triangle', duration: 0.6, volume: 0.16 });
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
    if (this.outroTimer > 1.0 && !this.outroEvents.has('vent')) {
      this.outroEvents.add('vent');
      this.shake = 0.8;
      this.flash = 0.5;
      this.game.audio.noise({ duration: 0.9, volume: 0.28, type: 'lowpass', filterFreq: 600, filterEnd: 90 });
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
      this.renderCutscene(ctx, this.introTimer, INTRO_CARDS, 'THE THERMOCLINE', 'A VENT-FIELD DESCENT');
      return;
    }
    if (this.phase === 'outro') {
      this.renderCutscene(ctx, this.outroTimer, OUTRO_CARDS, 'THE THERMOCLINE', 'THE SUIT VENTS');
      return;
    }
    drawWater(ctx, W, H, this.time, THERMOCLINE_PALETTE);
    ctx.save();
    if (this.shake > 0) {
      ctx.translate(rand(-1, 1) * 9 * this.shake * shakeScale(), rand(-1, 1) * 9 * this.shake * shakeScale());
    }
    ctx.save();
    ctx.translate(-this.cameraX, 0);
    this.renderWorld(ctx);
    this.renderPlayers(ctx);
    this.particles && this.particles.render(ctx);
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
    for (const v of this.vents) {
      const glow = 0.5 + 0.2 * Math.sin(this.time * 3 + v.x);
      fillRoundRect(ctx, v.x - v.w / 2, v.y - v.h / 2, v.w, v.h, 12, `rgba(255, 120, 60, ${0.14 * glow + 0.1})`);
      strokeRoundRect(ctx, v.x - v.w / 2, v.y - v.h / 2, v.w, v.h, 12, `rgba(255, 170, 90, ${0.4 * glow})`, 2);
      drawText(ctx, 'VENT', v.x, v.y, { size: 11, color: 'rgba(255, 200, 150, 0.6)' });
    }
    for (const c of this.colds) {
      fillCircle(ctx, c.x, c.y, c.r, 'rgba(120, 200, 255, 0.12)');
      fillCircle(ctx, c.x, c.y, c.r, 'rgba(160, 220, 255, 0.06)');
      ctx.strokeStyle = 'rgba(150, 220, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, TAU);
      ctx.stroke();
      drawText(ctx, 'COLD', c.x, c.y + c.r - 16, { size: 11, color: 'rgba(170, 220, 255, 0.7)' });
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
    this.renderHunter(ctx);
  }

  renderHunter(ctx) {
    const h = this.hunter;
    const alpha = 0.4 + 0.6 * h.reveal;
    ctx.save();
    ctx.globalAlpha = alpha;
    const hot = clamp(this.hunterRate, 0, 1);
    const glow = ctx.createRadialGradient(h.x, h.y, 6, h.x, h.y, h.radius * 3);
    glow.addColorStop(0, `rgba(255, ${140 - hot * 80}, 60, ${0.25 + hot * 0.35})`);
    glow.addColorStop(1, 'rgba(255, 120, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(h.x - h.radius * 3, h.y - h.radius * 3, h.radius * 6, h.radius * 6);
    ctx.fillStyle = '#120806';
    ctx.beginPath();
    ctx.ellipse(h.x, h.y, h.radius * 1.5, h.radius, h.heading * 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.radius * 0.5, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  renderDarkness(ctx) {
    const px = this.player.x - this.cameraX;
    const py = this.player.y;
    const g = ctx.createRadialGradient(px, py, 90, px, py, H);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  renderHud(ctx) {
    drawText(ctx, 'THE THERMOCLINE', W / 2, 30, { size: 18, color: COLORS.text, glow: COLORS.alienGlow, glowBlur: 12 });
    drawText(ctx, 'HEAT', 40, 44, { size: 12, color: COLORS.textDim, align: 'left' });
    const barX = 90;
    const barW = 300;
    fillRoundRect(ctx, barX, 36, barW, 12, 6, 'rgba(4, 12, 20, 0.7)');
    const hot = clamp(this.heat, 0, 1);
    fillRoundRect(ctx, barX, 36, barW * hot, 12, 6, hot > THERMOCLINE.hunter.lockHeat ? COLORS.danger : 'rgba(120, 200, 255, 0.9)');
    strokeRoundRect(ctx, barX, 36, barW, 12, 6, 'rgba(207, 239, 255, 0.3)', 2);
    drawText(ctx, this.zone === 'cold' ? 'COOLING — HIDDEN IN THE COLD' : this.zone === 'vent' ? 'IN THE VENT — HEATING FAST' : '', W / 2, 66, {
      size: 13,
      color: this.zone === 'cold' ? COLORS.bubble : COLORS.danger,
      alpha: 0.8,
    });
    drawText(ctx, `EXIT ${Math.max(0, Math.round(this.exitX - this.player.x))} M`, W - 40, 44, { size: 13, color: COLORS.alienGlow, align: 'right' });
    const cal = Math.round(this.heat * 100);
    drawText(ctx, `${cal}°C`, W - 40, 64, { size: 12, color: CALOR(cal), align: 'right' });
    drawText(ctx, 'WASD / DRAG — SWIM      STAY COLD — IT READS HEAT, NOT LIGHT      ESC — LEAVE', W / 2, H - 16, {
      size: 12,
      color: COLORS.textDim,
      alpha: 0.75,
    });
  }

  renderScare(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.95)';
    ctx.fillRect(0, 0, W, H);
    const t = 1 - this.scareTimer / 1.6;
    ctx.save();
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = '#1a0a06';
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 60 + t * 260, 0, TAU);
    ctx.fill();
    ctx.restore();
    drawText(ctx, 'IT FELT THE HEAT', W / 2, H / 2, { size: 30, color: COLORS.danger, glow: COLORS.danger, glowBlur: 18 });
  }

  renderCutscene(ctx, t, cards, title, sub) {
    drawWater(ctx, W, H, this.time, THERMOCLINE_PALETTE);
    ctx.save();
    if (this.shake > 0) {
      ctx.translate(rand(-1, 1) * 10 * this.shake * shakeScale(), rand(-1, 1) * 10 * this.shake * shakeScale());
    }
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    const beat = Math.min(cards.length - 1, Math.floor(t / 3.4));
    const cardW = Math.min(1000, W - 40);
    fillRoundRect(ctx, W / 2 - cardW / 2, H - 120, cardW, 50, 14, 'rgba(6, 10, 16, 0.78)');
    drawText(ctx, cards[beat], W / 2, H - 95, { size: 19, color: COLORS.text, glow: 'rgba(255, 160, 110, 0.4)', glowBlur: 14 });
    drawText(ctx, title, W / 2, 70, { size: 30, color: COLORS.text, glow: COLORS.alienGlow, glowBlur: 20 });
    drawText(ctx, sub, W / 2, 100, { size: 13, color: COLORS.textDim });
    drawText(ctx, 'ENTER — SKIP', W / 2, H - 24, { size: 12, color: COLORS.textDim, alpha: 0.7 });
  }

  resultsTitle() {
    return 'THE THERMOCLINE';
  }

  resultsHeadline() {
    return this.won ? 'THE HATCH HELD' : 'IT FELT THE HEAT';
  }

  resultsDetail() {
    return this.won ? 'THE COLD HID YOU ALL THE WAY OUT' : 'RUN HOT AND IT FINDS YOU';
  }
}

function CALOR(cal) {
  if (cal >= 70) return '#ff6b6b';
  if (cal >= 50) return '#ffd166';
  return '#8fd0ef';
}
