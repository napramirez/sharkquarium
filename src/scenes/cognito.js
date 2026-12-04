import { MinigameScene } from '../engine/minigame.js';
import { drawText, fillCircle, fillRoundRect, strokeRoundRect } from '../engine/render.js';
import { clamp, lerp, rand, TAU } from '../engine/math.js';
import { inCone, stepDwell } from '../engine/gaze.js';
import { unlockAchievement } from '../engine/achievements.js';
import {
  drawLid,
  drawAudienceFace,
  drawUnderstudy,
  drawFrame,
  drawWitness,
  drawCognitoGhost,
} from '../entities/cognitofaces.js';
import {
  COGNITO,
  COGNITO_VARIANTS,
  COGNITO_PALETTE,
  COLORS,
  CONTROLS,
  WATER_PALETTE,
  LOGICAL_WIDTH,
  LOGICAL_HEIGHT,
} from '../config.js';

const W = LOGICAL_WIDTH;
const H = LOGICAL_HEIGHT;
const META = Object.fromEntries(COGNITO_VARIANTS.map((v) => [v.key, v]));

export class CognitoScene extends MinigameScene {
  constructor() {
    super();
    this.name = 'cognito';
  }

  enter(params = {}) {
    this.variantKey = params.variant && META[params.variant] ? params.variant : 'lid';
    this.variant = META[this.variantKey];
    this.introOnly = Boolean(params.introOnly);
    this.from = params.from ?? 'tanks';
    super.enter({ ...params, solo: true });
  }

  waterPalette() {
    return COGNITO_PALETTE;
  }

  recordMode() {
    return `cognito_${this.variantKey}`;
  }

  backScene() {
    return this.introOnly ? 'theatre' : 'tanks';
  }

  buildRound() {
    this.controls = CONTROLS.solo;
    this.phase = 'intro';
    this.intro = { t: 0 };
    this.lives = COGNITO.lives;
    this.invuln = 0;
    this.dwell = 0;
    this.stun = 0;
    this.blink = 0;
    this.eyesClosed = false;
    this.worldLength = COGNITO.worldLength;
    this.subLength = COGNITO.subLength;
    this.player = { x: COGNITO.startPadding, y: H * 0.5, vx: 0, vy: 0, radius: COGNITO.playerRadius, facing: 0 };
    this.cameraX = 0;
    this.returnX = this.player.x;
    this.dragged = null;
    this.status = this.variant.blurb;
    this.statusTimer = 4;
    this.hazards = [];
    this.setupVariant();
  }

  setupVariant() {
    const cx = this.worldLength;
    const add = (h) => this.hazards.push(h);
    if (this.variantKey === 'lid') {
      add({ kind: 'lid', x: cx * 0.55, y: H * 0.5, r: 78, open: 0, t: rand(0, TAU), speed: 0.9, phase: rand(0, TAU), lit: 0 });
    } else if (this.variantKey === 'audience') {
      for (let i = 0; i < 6; i += 1) {
        add({ kind: 'audience', x: cx * (0.3 + i * 0.11), y: i % 2 ? 96 : H - 96, r: 26, t: rand(0, TAU), lit: 0 });
      }
    } else if (this.variantKey === 'understudy') {
      add({ kind: 'understudy', x: this.player.x + 220, y: H * 0.5, r: 30, t: 0, tail: 0, lit: 0 });
    } else if (this.variantKey === 'frame') {
      add({ kind: 'frame', x: cx * 0.5, y: H * 0.42, r: 46, t: rand(0, TAU), lit: 0 });
    } else if (this.variantKey === 'witness') {
      for (let i = 0; i < 4; i += 1) {
        add({ kind: 'witness', x: cx * (0.28 + i * 0.16), y: i % 2 ? 110 : H - 110, r: 34, t: rand(0, TAU), frozen: 0, lit: 0 });
      }
    } else if (this.variantKey === 'gallery') {
      const kinds = ['lid', 'audience', 'frame', 'witness', 'lid', 'audience'];
      kinds.forEach((kind, i) => {
        const x = cx * (0.22 + i * 0.13);
        if (kind === 'lid') add({ kind, x, y: H * 0.5, r: 66, open: 0, t: rand(0, TAU), speed: 1.1, phase: rand(0, TAU), lit: 0 });
        else if (kind === 'audience') add({ kind, x, y: i % 2 ? 100 : H - 100, r: 26, t: rand(0, TAU), lit: 0 });
        else if (kind === 'frame') add({ kind, x, y: H * 0.42, r: 44, t: rand(0, TAU), lit: 0 });
        else add({ kind, x, y: i % 2 ? 120 : H - 120, r: 32, t: rand(0, TAU), frozen: 0, lit: 0 });
      });
    }
  }

  exitX() {
    return this.worldLength - COGNITO.exitLength;
  }

  eyesOpen() {
    return !this.eyesClosed && this.blink <= 0;
  }

  hurt() {
    if (this.invuln > 0) return;
    this.lives -= 1;
    this.invuln = 1.2;
    this.stun = COGNITO.stunTime;
    this.flash = 0.7;
    this.shake = 0.7;
    this.dwell = 0;
    this.game.audio.tone({ freq: 220, endFreq: 60, type: 'sawtooth', duration: 0.4, volume: 0.28 });
    if (this.lives <= 0) this.finish(false);
  }

  drag() {
    this.phase = 'dragged';
    this.returnX = Math.max(80, this.player.x - 80);
    this.dragged = {
      t: 0,
      shard: { x: this.subLength - 150, y: H * 0.5, got: false },
      ghosts: [],
    };
    for (let i = 0; i < 4; i += 1) {
      this.dragged.ghosts.push({ x: rand(200, this.subLength - 200), y: rand(80, H - 80), phase: rand(0, TAU), r: 16 });
    }
    this.player.x = 60;
    this.player.y = H * 0.5;
    this.player.vx = 0;
    this.player.vy = 0;
    this.cameraX = 0;
    this.dwell = 0;
    this.game.audio.tone({ freq: 140, endFreq: 900, type: 'sawtooth', duration: 0.6, volume: 0.3 });
  }

  movePlayer(dt, input) {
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
    p.vx = lerp(p.vx, dirX * COGNITO.playerSpeed, resp);
    p.vy = lerp(p.vy, dirY * COGNITO.playerSpeed, resp);
    if (len > 0) p.facing = Math.atan2(dirY, dirX);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }

  updateVariant(dt) {
    const p = this.player;
    const open = this.eyesOpen();
    let maxVis = 0;
    let violent = null;
    for (const h of this.hazards) {
      h.t += dt;
      let vis = open ? inCone(p.x, p.y, p.facing, h.x, h.y, COGNITO.coneRange, COGNITO.coneHalf) : 0;
      if (h.kind === 'lid') {
        h.open = 0.5 + 0.5 * Math.sin(h.t * h.speed + h.phase);
        if (h.open < 0.5) vis = 0;
      }
      if (h.kind === 'understudy') {
        h.x = clamp(p.x + 210, 60, this.worldLength - 60);
        h.y = lerp(h.y, p.y, 1 - Math.exp(-3 * dt));
        h.tail += dt;
      }
      if (h.kind === 'witness') {
        h.frozen = vis > 0 ? 1 : Math.max(0, h.frozen - dt * 2);
      }
      h.lit = lerp(h.lit, vis > 0 ? 1 : 0, 1 - Math.exp(-10 * dt));
      if (vis > maxVis) {
        maxVis = vis;
        violent = h;
      }
    }
    this.dwell = stepDwell(this.dwell, maxVis > 0, dt, COGNITO.rise, COGNITO.fall);
    if (this.dwell >= 1) {
      this.dwell = 0;
      if (this.variantKey === 'audience' || this.variantKey === 'frame' || (this.variantKey === 'gallery' && violent && (violent.kind === 'frame' || violent.kind === 'audience'))) {
        this.drag();
      } else {
        this.hurt();
      }
    }
  }

  updateRound(dt, input) {
    if (this.statusTimer > 0) this.statusTimer -= dt;
    this.invuln = Math.max(0, this.invuln - dt);
    this.blink = Math.max(0, this.blink - dt);
    this.eyesClosed = input.isDown('cycleAnchor');
    if (input.wasPressed('confirm')) this.blink = COGNITO.blink;
    if (this.blink > 0 && this.dwell > 0.4) this.dwell = 0;

    if (this.phase === 'intro') {
      this.intro.t += dt;
      if (this.introOnly) {
        if (this.intro.t > 5) this.game.changeScene('theatre');
        return;
      }
      if (this.intro.t > 2.6) this.phase = 'play';
      return;
    }
    if (this.phase === 'outro') {
      this.intro.t += dt;
      if (this.intro.t > 3) this.finish(true);
      return;
    }
    if (this.phase === 'dragged') {
      const p = this.player;
      if (this.stun <= 0) this.movePlayer(dt, input);
      this.stun = Math.max(0, this.stun - dt);
      p.x = clamp(p.x, 30, this.subLength - 30);
      p.y = clamp(p.y, 50, H - 50);
      this.cameraX = clamp(p.x - W * 0.35, 0, this.subLength - W);
      this.dragged.t += dt;
      for (const g of this.dragged.ghosts) {
        g.phase += dt;
        const dx = p.x - g.x;
        const dy = p.y - g.y;
        const d = Math.hypot(dx, dy) || 1;
        g.x += (dx / d) * 46 * dt;
        g.y += (dy / d) * 46 * dt;
        if (Math.hypot(g.x - p.x, g.y - p.y) < g.r + p.radius) {
          this.hurt();
          if (this.phase === 'dragged') this.returnToPlay();
          return;
        }
      }
      if (Math.hypot(this.dragged.shard.x - p.x, this.dragged.shard.y - p.y) < 40) {
        this.returnToPlay();
      } else if (this.dragged.t > COGNITO.dragTime) {
        this.returnToPlay();
      }
      return;
    }

    // play
    this.stun = Math.max(0, this.stun - dt);
    if (this.stun <= 0) this.movePlayer(dt, input);
    this.player.x = clamp(this.player.x, 30, this.worldLength - 30);
    this.player.y = clamp(this.player.y, 50, H - 50);
    this.cameraX = clamp(this.player.x - W * 0.35, 0, this.worldLength - W);
    this.updateVariant(dt);
    if (this.phase !== 'play') return;
    if (this.player.x >= this.exitX()) {
      this.phase = 'outro';
      this.intro.t = 0;
      this.game.audio.tone({ freq: 300, endFreq: 720, type: 'triangle', duration: 0.3, volume: 0.2 });
    }
  }

  returnToPlay() {
    this.phase = 'play';
    this.dragged = null;
    this.player.x = this.returnX;
    this.player.y = H * 0.5;
    this.player.vx = 0;
    this.player.vy = 0;
    this.cameraX = clamp(this.player.x - W * 0.35, 0, this.worldLength - W);
    this.dwell = 0;
    this.stun = 0;
  }

  drawHazard(ctx, h) {
    ctx.save();
    ctx.translate(h.x, h.y);
    if (h.lit > 0.05) {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, h.r * 2);
      g.addColorStop(0, `rgba(210, 170, 220, ${0.35 * h.lit})`);
      g.addColorStop(1, 'rgba(210, 170, 220, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, h.r * 2, 0, TAU);
      ctx.fill();
    }
    if (h.kind === 'lid') drawLid(ctx, h.r, h.open, h.t);
    else if (h.kind === 'audience') drawAudienceFace(ctx, h.r, h.t, h.lit);
    else if (h.kind === 'understudy') drawUnderstudy(ctx, h.r, h.t, h.tail);
    else if (h.kind === 'frame') drawFrame(ctx, h.r, h.t, h.lit);
    else if (h.kind === 'witness') drawWitness(ctx, h.r, h.t, h.frozen);
    ctx.restore();
  }

  renderHall(ctx, worldLen) {
    ctx.save();
    ctx.translate(-this.cameraX, 0);
    ctx.fillStyle = 'rgba(18, 10, 18, 0.92)';
    ctx.fillRect(this.cameraX - 20, 0, W + 40, H);
    ctx.fillStyle = '#080308';
    ctx.fillRect(this.cameraX - 20, 0, W + 40, 46);
    ctx.fillRect(this.cameraX - 20, H - 46, W + 40, 46);
    ctx.strokeStyle = 'rgba(160, 130, 170, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.cameraX - 20, 46);
    ctx.lineTo(this.cameraX + W + 20, 46);
    ctx.moveTo(this.cameraX - 20, H - 46);
    ctx.lineTo(this.cameraX + W + 20, H - 46);
    ctx.stroke();
    if (worldLen === this.worldLength) {
      const ex = this.exitX();
      if (ex > this.cameraX - 120 && ex < this.cameraX + W + 120) {
        ctx.fillStyle = 'rgba(200, 170, 220, 0.12)';
        ctx.fillRect(ex - 36, 46, 72, H - 92);
        ctx.strokeStyle = 'rgba(220, 190, 240, 0.5)';
        ctx.strokeRect(ex - 36, 46, 72, H - 92);
        drawText(ctx, 'EXIT', ex, 72, { size: 12, color: COLORS.accent, glow: 'rgba(2,10,18,0.9)', glowBlur: 6 });
      }
    }
    for (const h of this.hazards) this.drawHazard(ctx, h);
    this.particles.render(ctx);
    const p = this.player;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(Math.cos(p.facing) < 0 ? -1 : 1, 1);
    ctx.rotate(Math.sin(this.time * 2) * 0.05);
    if (this.invuln > 0 && Math.floor(this.time * 12) % 2) ctx.globalAlpha = 0.4;
    this.drawDiver(ctx, p.radius);
    ctx.restore();
    ctx.restore();
  }

  drawDiver(ctx, r) {
    ctx.fillStyle = '#cfefff';
    ctx.beginPath();
    ctx.ellipse(r * 0.1, 0, r * 1.7, r * 0.7, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#4a6b82';
    ctx.lineWidth = Math.max(1.5, r * 0.06);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 1.5, 0);
    ctx.lineTo(-r * 2.5, -r * 0.7);
    ctx.lineTo(-r * 2.1, 0);
    ctx.lineTo(-r * 2.5, r * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#10233a';
    ctx.beginPath();
    ctx.arc(r * 1.2, -r * 0.1, r * 0.16, 0, TAU);
    ctx.fill();
  }

  renderRound(ctx) {
    if (this.phase === 'intro' || this.phase === 'outro') {
      this.renderCutscene(ctx);
      return;
    }
    if (this.phase === 'dragged') {
      this.renderDragged(ctx);
      return;
    }
    this.renderHall(ctx, this.worldLength);
    this.renderDarkness(ctx, this.player.x - this.cameraX, this.player.y);
  }

  renderDarkness(ctx, sx, sy) {
    const r = this.eyesOpen() ? 360 : 120;
    const g = ctx.createRadialGradient(sx, sy, r * 0.2, sx, sy, r);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.88)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (!this.eyesOpen()) {
      drawText(ctx, 'EYES CLOSED', W / 2, H - 40, { size: 13, color: COLORS.textDim });
    }
  }

  renderDragged(ctx) {
    ctx.save();
    ctx.translate(-this.cameraX, 0);
    ctx.fillStyle = 'rgba(4, 6, 12, 0.96)';
    ctx.fillRect(this.cameraX - 20, 0, W + 40, H);
    for (let i = 0; i < 22; i += 1) {
      const x = (i * 173) % this.subLength;
      if (x < this.cameraX - 80 || x > this.cameraX + W + 80) continue;
      const y = 90 + ((i * 91) % (H - 180));
      ctx.fillStyle = 'rgba(150, 200, 230, 0.12)';
      ctx.beginPath();
      ctx.ellipse(x, y, 46, 24, 0, 0, TAU);
      ctx.fill();
    }
    const sh = this.dragged.shard;
    const pulse = 0.6 + 0.4 * Math.sin(this.time * 4);
    const g = ctx.createRadialGradient(sh.x, sh.y, 0, sh.x, sh.y, 90);
    g.addColorStop(0, `rgba(200, 240, 255, ${0.6 * pulse})`);
    g.addColorStop(1, 'rgba(200, 240, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sh.x, sh.y, 90, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#dff2ff';
    ctx.beginPath();
    ctx.moveTo(sh.x, sh.y - 30);
    ctx.lineTo(sh.x + 20, sh.y);
    ctx.lineTo(sh.x, sh.y + 30);
    ctx.lineTo(sh.x - 20, sh.y);
    ctx.closePath();
    ctx.fill();
    for (const gh of this.dragged.ghosts) drawCognitoGhost(ctx, gh.r, this.time + gh.phase);
    this.particles.render(ctx);
    const p = this.player;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(Math.cos(p.facing) < 0 ? -1 : 1, 1);
    this.drawDiver(ctx, p.radius);
    ctx.restore();
    ctx.restore();
    this.renderDarkness(ctx, this.player.x - this.cameraX, this.player.y);
    drawText(ctx, `REACH THE SHARD \u2014 ${Math.max(0, Math.ceil(COGNITO.dragTime - this.dragged.t))}s`, W / 2, 30, {
      size: 13,
      color: COLORS.accent,
    });
  }

  renderCutscene(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(6, 3, 8, 0.96)';
    ctx.fillRect(0, 0, W, H);
    const h = this.hazards[0] ?? { kind: this.variantKey, r: 90, t: this.time, open: 0.6, frozen: 0, lit: 1 };
    ctx.save();
    ctx.translate(W * 0.5, H * 0.46);
    if (h.kind === 'lid') drawLid(ctx, 110, this.phase === 'outro' ? 0 : 0.6 + 0.4 * Math.sin(this.time), this.time);
    else if (h.kind === 'audience') drawAudienceFace(ctx, 90, this.time, 1);
    else if (h.kind === 'understudy') drawUnderstudy(ctx, 70, this.time, this.time);
    else if (h.kind === 'frame') drawFrame(ctx, 90, this.time, 1);
    else if (h.kind === 'witness') drawWitness(ctx, 90, this.time, 1);
    else drawAudienceFace(ctx, 90, this.time, 1);
    ctx.restore();
    const caption = this.phase === 'outro' ? 'YOU LOOKED AWAY' : `${this.variant.label} \u2014 ${this.variant.blurb}`;
    drawText(ctx, caption, W / 2, H - 70, { size: 16, color: COLORS.accent, glow: 'rgba(255,209,102,0.4)', glowBlur: 12 });
    ctx.restore();
  }

  renderHud(ctx) {
    if (this.phase === 'intro' || this.phase === 'outro') return;
    drawText(ctx, `${this.variant.label}`, 40, 30, { size: 20, color: COLORS.text, align: 'left', glow: 'rgba(210,170,220,0.5)', glowBlur: 10 });
    drawText(ctx, this.phase === 'dragged' ? 'THE DEEP SIDE OF THE LOOK' : 'CROSS THE HALL \u2014 HOLD E TO CLOSE EYES \u2014 SPACE TO BLINK', 40, 52, {
      size: 11,
      color: COLORS.textDim,
      align: 'left',
    });
    drawText(ctx, `LIVES ${Math.max(0, this.lives)}`, W - 40, 30, { size: 15, color: COLORS.danger, align: 'right' });
    if (this.phase === 'play') {
      const w = 150;
      fillRoundRect(ctx, W - 40 - w, 50, w, 8, 4, 'rgba(4,8,16,0.7)');
      fillRoundRect(ctx, W - 40 - w, 50, w * clamp(this.dwell, 0, 1), 8, 4, '#d9a6ff');
      drawText(ctx, 'GAZE', W - 40 - w / 2, 40, { size: 10, color: '#d9a6ff' });
    }
    if (this.statusTimer > 0 && this.status) {
      drawText(ctx, this.status, W / 2, H - 40, { size: 13, color: COLORS.accent, glow: 'rgba(255,209,102,0.5)', glowBlur: 10 });
    }
  }

  finish(won) {
    super.finish(won);
    if (won) {
      unlockAchievement('cognito_survivor');
      if (this.variantKey === 'gallery') unlockAchievement('cognito_gallery');
    }
  }

  resultsTitle() {
    return this.variant.label;
  }

  resultsHeadline() {
    return this.won ? 'YOU LOOKED AWAY' : 'IT SAW YOU';
  }

  resultsDetail() {
    return this.won ? 'YOU CROSSED WITHOUT BEING TAKEN' : 'A LOOK WENT ALL THE WAY THROUGH';
  }
}
