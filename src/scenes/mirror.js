import { MinigameScene } from '../engine/minigame.js';
import { drawText, fillCircle, fillRoundRect } from '../engine/render.js';
import { clamp, lerp, rand, TAU } from '../engine/math.js';
import { drawLoosejaw } from '../entities/deepfish.js';
import { drawAnglerBody } from '../entities/anglerfish.js';
import { drawCreepyFace, drawShard, drawGrimshard, drawReflectre } from '../entities/mirrorbeasts.js';
import { COLORS, CONTROLS, LOGICAL_WIDTH, LOGICAL_HEIGHT } from '../config.js';

const W = LOGICAL_WIDTH;
const H = LOGICAL_HEIGHT;
const PLAYER_R = 24;
const SPEED = 250;
const LIGHT_RADIUS = 150;
const REFLECTRE_CAP = 7;

const DARK_PALETTE = { top: '#05070c', bottom: '#000104', ray: '#182838' };

function drawTwisted(ctx, r, kind, t) {
  ctx.save();
  const pale = '#e6ecf2';
  const line = '#9fb0bd';
  ctx.lineWidth = Math.max(1.5, r * 0.05);
  ctx.strokeStyle = line;
  if (kind === 'shark') {
    ctx.fillStyle = pale;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 2.2, r * 0.72, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 1.9, 0);
    ctx.lineTo(-r * 2.9, -r * 0.9);
    ctx.lineTo(-r * 2.4, 0);
    ctx.lineTo(-r * 2.9, r * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r * 0.2, -r * 0.6);
    ctx.lineTo(-r * 0.4, -r * 1.4);
    ctx.lineTo(r * 0.5, -r * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawCreepyFace(ctx, r * 1.2, -r * 0.1, r * 0.7, t);
  } else if (kind === 'stingray') {
    ctx.fillStyle = pale;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.4);
    ctx.quadraticCurveTo(r * 2.2, -r * 0.6, r * 2.4, 0);
    ctx.quadraticCurveTo(r * 2.2, r * 0.6, 0, r * 0.4);
    ctx.quadraticCurveTo(-r * 2.0, r * 0.5, -r * 2.6, 0);
    ctx.quadraticCurveTo(-r * 2.0, -r * 0.5, 0, -r * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawCreepyFace(ctx, 0, 0, r * 0.8, t);
  } else if (kind === 'cuttlefish') {
    ctx.fillStyle = pale;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.5, r * 0.8, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-r * 1.2, side * r * 0.4);
      ctx.quadraticCurveTo(-r * 2.2, side * r * 0.9, -r * 2.4, side * r * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    drawCreepyFace(ctx, r * 0.7, -r * 0.1, r * 0.75, t);
  } else {
    ctx.strokeStyle = pale;
    ctx.fillStyle = pale;
    drawLoosejaw(ctx, r, {
      age: t,
      body: '#e6ecf2',
      bodyDark: '#c3cfd8',
      head: '#eef2f6',
      outline: '#9fb0bd',
      noPhotophores: true,
    });
    drawCreepyFace(ctx, r * 0.4, -r * 0.1, r * 0.7, t);
  }
  ctx.restore();
}

const FRIENDS = [
  { kind: 'shark', name: 'TWISTED SHARK', hp: 6 },
  { kind: 'stingray', name: 'TWISTED STINGRAY', hp: 6 },
  { kind: 'cuttlefish', name: 'TWISTED CUTTLEFISH', hp: 7 },
  { kind: 'loosejaw', name: 'TWISTED STOPLIGHT LOOSEJAW', hp: 9 },
];

export class MirrorScene extends MinigameScene {
  constructor() {
    super();
    this.name = 'mirror';
  }

  waterPalette() {
    return DARK_PALETTE;
  }

  firstPersonActor() {
    return this.player;
  }

  buildRound() {
    this.phase = 'intro';
    this.controls = CONTROLS.solo;
    this.intro = { t: 0, sub: 'sink', tension: 0, eyes: 0, screech: 0, black: 0, closed: 0, flash: 0 };
    this.player = { x: 180, y: H * 0.55, vx: 0, vy: 0, radius: PLAYER_R, facing: 1, jaw: 0.5, swing: 0 };
    this.lives = 3;
    this.invuln = 0;
    this.light = false;
    this.lightPulse = 0;
    this.checkpoint = false;
    this.bossIndex = 0;
    this.boss = null;
    this.reflectres = [];
    this.reflectreTimer = 2;
    this.worldLength = 3400;
    this.cameraX = 0;
    this.shiny = [];
    for (let i = 0; i < 26; i += 1) {
      this.shiny.push({ x: rand(80, this.worldLength - 80), y: rand(60, H - 60), w: rand(60, 150), h: rand(30, 70), phase: rand(0, TAU) });
    }
    this.status = 'FIND A WAY OUT';
    this.statusTimer = 4;
    this.friend = { t: 0, sub: 'enter' };
    this.final = { t: 0 };
  }

  spawnReflectre() {
    const x = clamp(this.player.x + rand(140, 380), 50, this.worldLength - 50);
    const y = rand(60, H - 60);
    this.reflectres.push({ x, y, vx: 0, vy: 0, r: 16, hp: 3, maxHp: 3, phase: rand(0, TAU) });
  }

  flakeAt(x, y) {
    this.particles.burst(x, y, {
      count: 16,
      speed: 150,
      life: 0.7,
      colors: ['#e8eef2', '#b8c4cd', '#8fa0ad'],
      buoyancy: 0,
    });
  }

  updateIntro(dt, input) {
    const intro = this.intro;
    intro.t += dt;
    if (intro.sub === 'sink') {
      if (intro.t > 3) {
        intro.sub = 'gaze';
        intro.t = 0;
        intro.tension = 0;
      }
      return;
    }
    if (intro.sub === 'gaze') {
      const eyesClosed = input.isDown('cycleAnchor');
      if (eyesClosed) {
        if (intro.eyes <= 0) intro.closed += 1;
        intro.eyes = 0.4;
        intro.tension = Math.max(0, intro.tension - dt * 1.6);
      } else {
        intro.eyes = 0;
        intro.tension += dt / 2.0;
      }
      if (intro.tension >= 1) {
        intro.sub = 'scare';
        intro.t = 0;
        this.flash = 0.8;
        this.shake = 0.8;
        this.playShriek();
      } else if (intro.closed >= 3) {
        intro.sub = 'screech';
        intro.t = 0;
        this.playShriek();
      }
      return;
    }
    if (intro.sub === 'scare') {
      if (intro.t > 0.7) {
        intro.sub = 'gaze';
        intro.t = 0;
        intro.tension = 0.1;
      }
      return;
    }
    if (intro.sub === 'screech') {
      intro.screech = Math.min(1, intro.t / 1.6);
      this.shake = Math.max(this.shake, 0.7);
      if (intro.t > 2.2) {
        intro.sub = 'black';
        intro.t = 0;
      }
      return;
    }
    if (intro.sub === 'black') {
      intro.black = clamp(intro.t / 1.4, 0, 1);
      if (intro.t > 1.6) {
        this.phase = 'play';
        this.status = 'THE MIRROREALM \u2014 SHINE YOUR STOPLIGHT (E) TO BURN THE REFLECTRES';
        this.statusTimer = 6;
      }
    }
  }

  updatePlay(dt, input) {
    const p = this.player;
    if (input.wasPressed('cycleAnchor')) {
      this.light = !this.light;
      this.game.audio.tone({ freq: this.light ? 520 : 320, endFreq: this.light ? 880 : 240, type: 'square', duration: 0.1, volume: 0.16 });
    }
    const hx = (input.isDown(this.controls.right) ? 1 : 0) - (input.isDown(this.controls.left) ? 1 : 0);
    const hy = (input.isDown(this.controls.down) ? 1 : 0) - (input.isDown(this.controls.up) ? 1 : 0);
    const len = Math.hypot(hx, hy);
    const dirX = len > 0 ? hx / len : 0;
    const dirY = len > 0 ? hy / len : 0;
    const resp = 1 - Math.exp(-6 * dt);
    p.vx = lerp(p.vx, dirX * SPEED, resp);
    p.vy = lerp(p.vy, dirY * SPEED, resp);
    if (p.vx !== 0) p.facing = p.vx > 0 ? 1 : -1;
    p.x = clamp(p.x + p.vx * dt, 40, this.worldLength - 40);
    p.y = clamp(p.y + p.vy * dt, 50, H - 50);
    this.cameraX = clamp(p.x - W * 0.36, 0, this.worldLength - W);
    this.lightPulse = lerp(this.lightPulse, this.light ? 1 : 0, 1 - Math.exp(-8 * dt));

    this.reflectreTimer -= dt;
    if (this.reflectreTimer <= 0 && this.reflectres.length < REFLECTRE_CAP) {
      this.reflectreTimer = rand(1.4, 2.8);
      this.spawnReflectre();
    }
    this.invuln = Math.max(0, this.invuln - dt);
    for (const re of this.reflectres) {
      const dx = p.x - re.x;
      const dy = p.y - re.y;
      const d = Math.hypot(dx, dy) || 1;
      const sp = 42;
      re.vx = lerp(re.vx, (dx / d) * sp, 1 - Math.exp(-2 * dt));
      re.vy = lerp(re.vy, (dy / d) * sp, 1 - Math.exp(-2 * dt));
      re.x += re.vx * dt;
      re.y += re.vy * dt;
      const dist = Math.hypot(p.x - re.x, p.y - re.y);
      if (this.light && dist < LIGHT_RADIUS) {
        re.hp -= dt * (2.6 * (1 - dist / LIGHT_RADIUS / 2));
      }
      if (dist < p.radius + re.r && this.invuln <= 0) {
        this.hurt();
      }
    }
    const survivors = [];
    for (const re of this.reflectres) {
      if (re.hp <= 0) {
        this.flakeAt(re.x, re.y);
        this.game.audio.tone({ freq: 500, endFreq: 120, type: 'triangle', duration: 0.2, volume: 0.16 });
      } else {
        survivors.push(re);
      }
    }
    this.reflectres = survivors;

    if (!this.checkpoint && p.x >= this.worldLength * 0.5) {
      this.checkpoint = true;
      this.phase = 'friend';
      this.friend = { t: 0, sub: 'enter' };
    }
  }

  hurt() {
    this.lives -= 1;
    this.invuln = 1.4;
    this.flash = 0.6;
    this.shake = 0.6;
    this.game.audio.tone({ freq: 200, endFreq: 60, type: 'sawtooth', duration: 0.3, volume: 0.24 });
    if (this.lives <= 0) {
      this.finish(false);
      return;
    }
    this.player.x = Math.max(80, this.player.x - 300);
    this.player.y = H * 0.55;
    this.player.vx = 0;
    this.player.vy = 0;
    this.cameraX = clamp(this.player.x - W * 0.36, 0, this.worldLength - W);
  }

  playShriek() {
    const a = this.game.audio;
    if (!a) return;
    a.tone({ freq: 1500, endFreq: 210, type: 'sawtooth', duration: 0.8, volume: 0.34 });
    a.tone({ freq: 820, endFreq: 3400, type: 'square', duration: 0.55, volume: 0.18, delay: 0.03 });
    a.noise({ duration: 0.7, volume: 0.3, type: 'highpass', filterFreq: 1100, filterEnd: 3200, q: 1.2 });
    a.noise({ duration: 0.35, volume: 0.22, type: 'bandpass', filterFreq: 2600, filterEnd: 600, delay: 0.35 });
  }

  playBreath() {
    const a = this.game.audio;
    if (!a) return;
    a.noise({ duration: 1.0, volume: 0.14, type: 'bandpass', filterFreq: 300 + Math.random() * 140, q: 0.7 });
    a.tone({ freq: 66, endFreq: 46, type: 'sine', duration: 1.0, volume: 0.09 });
  }

  updateFriend(dt) {
    const f = this.friend;
    f.t += dt;
    if (f.sub === 'enter' && f.t > 2.4) { f.sub = 'ask'; f.t = 0; }
    else if (f.sub === 'ask' && f.t > 3.0) { f.sub = 'transform'; f.t = 0; this.playShriek(); }
    else if (f.sub === 'transform' && f.t > 3.2) {
      this.phase = 'battle';
      this.reflectres = [];
      this.player.x = this.worldLength - 260;
      this.player.y = H * 0.5;
      this.player.vx = 0;
      this.player.vy = 0;
      this.cameraX = clamp(this.player.x - W * 0.36, 0, this.worldLength - W);
      this.spawnBoss();
    }
  }

  spawnBoss() {
    const def = FRIENDS[Math.min(this.bossIndex, FRIENDS.length - 1)];
    this.boss = {
      kind: def.kind,
      name: def.name,
      x: this.worldLength - 140,
      y: H * 0.5,
      r: 30,
      hp: def.hp,
      maxHp: def.hp,
      vx: 0,
      vy: 0,
      phase: rand(0, TAU),
      lunge: 0,
      lungeTimer: rand(1.6, 3),
      hurt: 0,
    };
    this.status = `FACE ${def.name}`;
    this.statusTimer = 4;
  }

  updateBattle(dt, input) {
    const p = this.player;
    if (input.wasPressed('cycleAnchor')) {
      this.light = !this.light;
      this.game.audio.tone({ freq: this.light ? 520 : 320, endFreq: this.light ? 880 : 240, type: 'square', duration: 0.1, volume: 0.16 });
    }
    const hx = (input.isDown(this.controls.right) ? 1 : 0) - (input.isDown(this.controls.left) ? 1 : 0);
    const hy = (input.isDown(this.controls.down) ? 1 : 0) - (input.isDown(this.controls.up) ? 1 : 0);
    const len = Math.hypot(hx, hy);
    const resp = 1 - Math.exp(-6 * dt);
    p.vx = lerp(p.vx, len > 0 ? (hx / len) * SPEED : 0, resp);
    p.vy = lerp(p.vy, len > 0 ? (hy / len) * SPEED : 0, resp);
    p.x = clamp(p.x + p.vx * dt, 40, this.worldLength - 40);
    p.y = clamp(p.y + p.vy * dt, 50, H - 50);
    this.cameraX = clamp(p.x - W * 0.36, 0, this.worldLength - W);
    this.lightPulse = lerp(this.lightPulse, this.light ? 1 : 0, 1 - Math.exp(-8 * dt));

    const boss = this.boss;
    if (!boss) return;
    boss.phase += dt;
    boss.lungeTimer -= dt;
    boss.hurt = Math.max(0, boss.hurt - dt);
    const dx = p.x - boss.x;
    const dy = p.y - boss.y;
    const d = Math.hypot(dx, dy) || 1;
    if (boss.lunge > 0) {
      boss.lunge -= dt;
      boss.vx = (dx / d) * 420;
      boss.vy = (dy / d) * 420;
    } else {
      boss.vx = lerp(boss.vx, (dx / d) * 40, 1 - Math.exp(-2 * dt));
      boss.vy = lerp(boss.vy, (dy / d) * 40, 1 - Math.exp(-2 * dt));
      if (boss.lungeTimer <= 0) {
        boss.lunge = 0.35;
        boss.lungeTimer = rand(2.2, 3.6);
      }
    }
    boss.x = clamp(boss.x + boss.vx * dt, this.worldLength - W + 80, this.worldLength - 60);
    boss.y = clamp(boss.y + boss.vy * dt, 70, H - 70);
    const dist = Math.hypot(p.x - boss.x, p.y - boss.y);
    if (this.light && dist < LIGHT_RADIUS) {
      boss.hp -= dt * (2.2 * (1 - dist / LIGHT_RADIUS / 2));
      boss.hurt = 0.2;
    }
    this.invuln = Math.max(0, this.invuln - dt);
    if (dist < p.radius + boss.r && this.invuln <= 0) this.hurt();
    if (boss.hp <= 0) {
      this.flakeAt(boss.x, boss.y);
      this.game.audio.tone({ freq: 620, endFreq: 90, type: 'sawtooth', duration: 0.5, volume: 0.24 });
      this.bossIndex += 1;
      if (this.bossIndex >= FRIENDS.length) {
        this.boss = null;
        this.phase = 'final';
        this.final = { t: 0 };
        this.status = 'THE GRIMSHARD SHRIEKS';
      } else {
        this.spawnBoss();
      }
    }
  }

  updateFinal(dt) {
    this.final.t += dt;
    if (!this.final.shrieked) {
      this.final.shrieked = true;
      this.playShriek();
    }
    if (this.final.t > 2 && this.final.t < 2.1) {
      this.shake = 0.9;
      this.playShriek();
    }
    if (this.final.t > 5) this.finish(true);
  }

  updateRound(dt, input) {
    if (this.statusTimer > 0) this.statusTimer -= dt;
    this.breathTimer = (this.breathTimer ?? rand(1.4, 2.6)) - dt;
    if (this.breathTimer <= 0) {
      this.playBreath();
      this.breathTimer = rand(1.8, 3.6);
    }
    if (this.phase === 'intro') this.updateIntro(dt, input);
    else if (this.phase === 'play') this.updatePlay(dt, input);
    else if (this.phase === 'friend') this.updateFriend(dt);
    else if (this.phase === 'battle') this.updateBattle(dt, input);
    else if (this.phase === 'final') this.updateFinal(dt);
  }

  renderRound(ctx) {
    if (this.phase === 'intro') {
      this.renderIntro(ctx);
      return;
    }
    this.renderRealm(ctx);
    if (this.phase === 'friend') this.renderFriend(ctx);
    if (this.phase === 'battle' && this.boss) {
      ctx.save();
      ctx.translate(-this.cameraX, 0);
      this.drawBoss(ctx);
      ctx.restore();
    }
    if (this.phase === 'final') this.renderFinal(ctx);
  }

  renderRealm(ctx) {
    ctx.save();
    ctx.translate(-this.cameraX, 0);
    ctx.fillStyle = 'rgba(12, 18, 26, 0.92)';
    ctx.fillRect(this.cameraX - 20, 0, W + 40, H);
    ctx.fillStyle = '#070b10';
    ctx.fillRect(this.cameraX - 20, 0, W + 40, 40);
    ctx.fillRect(this.cameraX - 20, H - 40, W + 40, 40);
    ctx.strokeStyle = 'rgba(120, 150, 170, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.cameraX - 20, 40);
    ctx.lineTo(this.cameraX + W + 20, 40);
    ctx.moveTo(this.cameraX - 20, H - 40);
    ctx.lineTo(this.cameraX + W + 20, H - 40);
    ctx.stroke();
    for (const patch of this.shiny) {
      if (patch.x < this.cameraX - 200 || patch.x > this.cameraX + W + 200) continue;
      const a = 0.5 + 0.5 * Math.sin(this.time * 1.5 + patch.phase);
      ctx.save();
      ctx.globalAlpha = 0.25 + a * 0.25;
      ctx.translate(patch.x, patch.y);
      ctx.beginPath();
      ctx.ellipse(0, 0, patch.w * 0.5, patch.h * 0.5, 0, 0, TAU);
      ctx.fillStyle = 'rgba(150, 210, 235, 0.35)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(200, 240, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(220, 245, 255, 0.5)';
      ctx.fillRect(-patch.w * 0.2, -patch.h * 0.12, patch.w * 0.4, patch.h * 0.24);
      ctx.restore();
    }
    const cpx = this.worldLength * 0.5;
    if (cpx > this.cameraX - 100 && cpx < this.cameraX + W + 100) {
      const glow = 0.4 + 0.3 * Math.sin(this.time * 2);
      ctx.fillStyle = `rgba(120, 220, 230, ${0.1 + glow * 0.08})`;
      ctx.fillRect(cpx - 40, 40, 80, H - 80);
      ctx.strokeStyle = 'rgba(190, 240, 250, 0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(cpx - 40, 40, 80, H - 80);
      drawText(ctx, 'CHECKPOINT', cpx, 64, { size: 12, color: COLORS.accent, glow: 'rgba(2,10,18,0.9)', glowBlur: 6 });
    }
    this.particles.render(ctx);
    const p = this.player;
    if (this.light || this.lightPulse > 0.02) {
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, LIGHT_RADIUS);
      g.addColorStop(0, `rgba(255, 60, 60, ${0.22 * this.lightPulse})`);
      g.addColorStop(0.7, `rgba(255, 60, 60, ${0.08 * this.lightPulse})`);
      g.addColorStop(1, 'rgba(255, 60, 60, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, LIGHT_RADIUS, 0, TAU);
      ctx.fill();
    }
    for (const re of this.reflectres) {
      ctx.save();
      ctx.translate(re.x, re.y);
      drawReflectre(ctx, re.r, { age: this.time + re.phase, hpFrac: re.hp / re.maxHp });
      ctx.restore();
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.facing, 1);
    ctx.rotate(Math.sin(this.time * 2) * 0.05);
    drawLoosejaw(ctx, p.radius, {
      age: this.time,
      jawOpen: 0.4,
      body: this.invuln > 0 && Math.floor(this.time * 12) % 2 ? '#8a1f26' : undefined,
    });
    ctx.restore();
    ctx.restore();

    const sx = this.player.x - this.cameraX;
    const sy = this.player.y;
    const dark = ctx.createRadialGradient(sx, sy, 60, sx, sy, 340);
    dark.addColorStop(0, 'rgba(0, 0, 0, 0)');
    dark.addColorStop(1, 'rgba(0, 0, 0, 0.86)');
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, W, H);
  }

  renderIntro(ctx) {
    const intro = this.intro;
    ctx.save();
    ctx.fillStyle = 'rgba(6, 10, 16, 0.9)';
    ctx.fillRect(0, 0, W, H);
    // the home den
    ctx.fillStyle = '#0c141c';
    ctx.fillRect(0, H * 0.66, W, H * 0.34);
    ctx.strokeStyle = 'rgba(120, 150, 170, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(60, H * 0.62, W - 120, H * 0.28);
    ctx.save();
    ctx.translate(140, H * 0.72);
    ctx.scale(1, 1);
    drawLoosejaw(ctx, 26, { age: this.time, jawOpen: intro.sub === 'screech' || intro.sub === 'scare' ? 0.9 : 0.4 });
    ctx.restore();

    const size = 46 + (intro.sub === 'screech' ? intro.screech * 30 : 0);
    let shardY = H * 0.2;
    if (intro.sub === 'sink') shardY = lerp(H * -0.1, H * 0.5, clamp(intro.t / 3, 0, 1));
    else shardY = H * 0.5;
    drawShard(ctx, W * 0.62, shardY, size);

    if (intro.sub !== 'sink' && intro.eyes <= 0 && intro.sub !== 'black' && intro.sub !== 'screech') {
      drawCreepyFace(ctx, W * 0.62, shardY - 4, 34, this.time);
    }
    if (intro.sub === 'screech') {
      const s = intro.screech;
      const cx = W * 0.62;
      const cy = shardY;
      const sz = size;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy - sz);
      ctx.lineTo(cx + sz * 0.5, cy - sz * 0.1);
      ctx.lineTo(cx + sz * 0.2, cy + sz * 0.9);
      ctx.lineTo(cx - sz * 0.4, cy + sz * 0.6);
      ctx.lineTo(cx - sz * 0.55, cy - sz * 0.3);
      ctx.closePath();
      ctx.clip();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, -1);
      const rise = clamp(s / 0.4, 0, 1);
      ctx.rotate(Math.sin(this.time * 9) * 0.05);
      drawGrimshard(ctx, sz * 1.15, { age: this.time, screech: rise });
      ctx.restore();
      ctx.restore();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(235, 245, 255, 0.8)';
      ctx.lineWidth = 2;
      const n = Math.floor(clamp((s - 0.4) / 0.6, 0, 1) * 9);
      for (let i = 0; i < n; i += 1) {
        const y = -50 + i * 15;
        ctx.beginPath();
        ctx.moveTo(-52 + (i % 2) * 12, y);
        ctx.lineTo(54 - (i % 2) * 12, y + 6);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (intro.sub === 'scare') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5);
      drawGrimshard(ctx, 90, { age: this.time, screech: 1 });
      ctx.restore();
    }
    if (intro.sub === 'black') {
      ctx.fillStyle = `rgba(0, 0, 0, ${intro.black})`;
      ctx.fillRect(0, 0, W, H);
    }

    if (intro.sub === 'gaze') {
      const w = 240;
      fillRoundRect(ctx, W / 2 - w / 2, H - 74, w, 12, 6, 'rgba(4, 16, 29, 0.7)');
      fillRoundRect(ctx, W / 2 - w / 2, H - 74, w * clamp(intro.tension, 0, 1), 12, 6, '#ff3b4e');
      drawText(ctx, intro.eyes > 0 ? 'EYES CLOSED\u2026' : 'PRESS AND HOLD E TO CLOSE YOUR EYES', W / 2, H - 92, {
        size: 14,
        color: COLORS.accent,
        glow: 'rgba(255, 209, 102, 0.5)',
        glowBlur: 10,
      });
    } else {
      const caption = {
        sink: 'A SPECTRAL SHARD OF GLASS SINKS INTO YOUR DEN',
        screech: 'IT SHRIEKS \u2014 CLAWS RAISE \u2014 IT SCRATCHES AT THE GLASS',
        black: 'THE WORLD GOES BLACK\u2026',
      }[intro.sub];
      if (caption) {
        drawText(ctx, caption, W / 2, H - 60, { size: 15, color: COLORS.textDim, glow: 'rgba(2,10,18,0.9)', glowBlur: 8 });
      }
    }
    ctx.restore();
  }

  renderFriend(ctx) {
    const f = this.friend;
    ctx.save();
    ctx.fillStyle = 'rgba(3, 8, 14, 0.92)';
    ctx.fillRect(0, 0, W, H);
    if (f.sub === 'enter' || f.sub === 'ask') {
      // the loosejaw is already being taken \u2014 its eyes have gone completely white
      ctx.save();
      ctx.translate(W * 0.3, H * 0.5);
      ctx.rotate(Math.sin(this.time * 1.5) * 0.04);
      drawLoosejaw(ctx, 40, { age: this.time, jawOpen: 0.4, noPhotophores: true, whiteEye: true });
      ctx.restore();
      // real world: the anglerfish friend
      ctx.save();
      ctx.translate(W * 0.68, H * 0.44);
      drawAnglerBody(ctx, 40, { age: this.time, glow: 0.8 });
      ctx.restore();
      if (f.sub === 'ask') {
        drawText(ctx, 'ANGLERFISH: "Hey, are you Okay?"', W / 2, H - 70, {
          size: 16,
          color: '#cfefff',
          glow: 'rgba(120, 220, 230, 0.5)',
          glowBlur: 12,
        });
      }
    } else {
      const prog = clamp(f.t / 3.2, 0, 1);
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5);
      drawGrimshard(ctx, lerp(60, 100, prog), { age: this.time, screech: prog });
      ctx.restore();
      drawText(ctx, 'THE GRIMSHARD TAKES HOLD', W / 2, H - 60, {
        size: 15,
        color: '#ff6b81',
        glow: 'rgba(255, 107, 129, 0.5)',
        glowBlur: 12,
      });
    }
    ctx.restore();
  }

  drawBoss(ctx) {
    const boss = this.boss;
    ctx.save();
    ctx.translate(boss.x, boss.y);
    if (this.light && Math.hypot(this.player.x - boss.x, this.player.y - boss.y) < LIGHT_RADIUS) {
      ctx.globalAlpha = 0.7 + 0.3 * Math.sin(this.time * 30);
    }
    if (boss.hurt > 0) ctx.globalAlpha = 0.6;
    ctx.scale(boss.x < this.player.x ? 1 : -1, 1);
    drawTwisted(ctx, boss.r, boss.kind, this.time);
    ctx.restore();
  }

  renderFinal(ctx) {
    const t = this.final.t;
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 10, 0.94)';
    ctx.fillRect(0, 0, W, H);
    if (t < 2.6) {
      const fade = clamp((t - 1.6) / 1.0, 0, 1);
      ctx.globalAlpha = 1 - fade;
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5);
      drawGrimshard(ctx, 100, { age: this.time, screech: 1 });
      ctx.restore();
      ctx.globalAlpha = 1;
    } else {
      const appear = clamp((t - 2.6) / 1.4, 0, 1);
      ctx.globalAlpha = appear;
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5);
      drawLoosejaw(ctx, 34, { age: this.time, jawOpen: 0.4 });
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    drawText(ctx, t < 2.6 ? 'THE GRIMSHARD SHRIEKS AND FADES AWAY' : 'THE STOPLIGHT LOOSEJAW IS FREE', W / 2, H - 60, {
      size: 15,
      color: COLORS.text,
      glow: 'rgba(2, 10, 18, 0.9)',
      glowBlur: 8,
    });
    ctx.restore();
  }

  renderHud(ctx) {
    if (this.phase === 'intro' || this.phase === 'friend' || this.phase === 'final') return;
    drawText(ctx, 'MIRROREALM', 40, 34, { size: 20, color: COLORS.text, align: 'left', glow: COLORS.bubble, glowBlur: 10 });
    drawText(ctx, this.checkpoint ? `THE GRIMSHARD \u2014 WAVE ${this.bossIndex + 1}/${FRIENDS.length}` : `FIND A WAY OUT \u2014 ${Math.round(clamp(this.player.x / this.worldLength, 0, 1) * 100)}%`, 40, 56, {
      size: 12,
      color: COLORS.textDim,
      align: 'left',
    });
    drawText(ctx, `LIVES ${Math.max(0, this.lives)}`, W - 40, 34, { size: 16, color: '#ff6b81', align: 'right' });
    drawText(ctx, this.light ? 'STOPLIGHT: ON (E)' : 'STOPLIGHT: OFF (E)', W - 40, 56, {
      size: 12,
      color: this.light ? '#ff6b81' : COLORS.textDim,
      align: 'right',
    });
    if (this.phase === 'battle' && this.boss) {
      const w = 200;
      fillRoundRect(ctx, W / 2 - w / 2, 74, w, 8, 4, 'rgba(4, 16, 29, 0.7)');
      fillRoundRect(ctx, W / 2 - w / 2, 74, w * clamp(this.boss.hp / this.boss.maxHp, 0, 1), 8, 4, '#ff3b4e');
      drawText(ctx, this.boss.name, W / 2, 58, { size: 14, color: '#e8eef2', glow: 'rgba(255, 107, 129, 0.4)', glowBlur: 10 });
    }
    if (this.statusTimer > 0 && this.status) {
      drawText(ctx, this.status, W / 2, H - 40, { size: 13, color: COLORS.accent, glow: 'rgba(255,209,102,0.5)', glowBlur: 10 });
    }
  }

  resultsTitle() {
    return 'MIRROREALM';
  }

  resultsHeadline() {
    return this.won ? 'THE LOOSEJAW IS FREE' : 'THE GRIMSHARD WINS';
  }

  resultsDetail() {
    return this.won ? 'YOU FOUGHT THE WHOLE LINE AND SHATTERED THE MIRROR' : 'THE REFLECTION KEPT YOUR FACE';
  }

  recordMode() {
    return 'mirror';
  }

  backScene() {
    return 'tanks';
  }
}
