import { MinigameScene } from '../engine/minigame.js';
import { drawText, fillCircle, fillRoundRect, strokeRoundRect } from '../engine/render.js';
import { circleOverlap } from '../engine/collision.js';
import { clamp, lerp, rand, TAU } from '../engine/math.js';
import { REEF_RUSH_TRACK } from '../assets/tracks.js';
import {
  INSTRUMENTS,
  loadComposer,
  composerHasNotes,
  buildCustomTrack,
} from '../engine/composer.js';
import { loadRushCourse, rushCourseHasItems, rushItemRect, RUSH_KINDS, savedRushForm } from '../engine/rushcourse.js';
import { rushLevelById, beatLevel } from '../engine/rushlevels.js';
import { drawCuttlefishBody } from '../entities/cuttlefish.js';
import { drawZipEelHead } from '../entities/zipeel.js';
import { paintMorayTrail } from '../entities/eel.js';
import { drawNautilusBody } from '../entities/nautilus.js';
import { drawMantisShrimpBody } from '../entities/mantisshrimp.js';
import { drawBobbit } from '../entities/bobbit.js';
import {
  drawSubmarine,
  drawSwingBlockter,
  drawSwingPolycopter,
  drawPendulumNautilus,
  drawPocketRocket,
  drawSpoolNautilus,
} from '../entities/nautilusskins.js';
import { drawCubefish } from '../entities/cubefish.js';
import { drawShipray } from '../entities/shipray.js';
import { drawDartfish, drawBeadfish, drawCheckerfish } from '../entities/rushfish.js';
import { drawSaucerRay, drawRingRay, drawAnchorRay } from '../entities/rushrayskins.js';
import { drawRushEel } from '../entities/rusheelskins.js';
import { drawCrabSkin } from '../entities/rushcrabskins.js';
import { drawUrchinSkin } from '../entities/rushurchinskins.js';
import { drawJellySkin } from '../entities/rushjellyskins.js';
import { drawShrimpSkin } from '../entities/rushshrimpskins.js';
import { drawCuttleSkin } from '../entities/rushcuttleskins.js';
import { drawSacabambaspis } from '../entities/sacabambaspis.js';
import { drawDolphinBody } from '../entities/dolphin.js';
import { drawAmmonite } from '../entities/ammonite.js';
import { drawPufferBody } from '../entities/pufferfish.js';
import { drawLoosejawHead } from '../entities/deepfish.js';
import { skinByKey } from '../engine/skin.js';
import { loadJSON } from '../engine/storage.js';
import { equippedFormSkins } from '../engine/rushshop.js';
import { recordWin } from '../engine/records.js';
import { bankRushDistance } from '../engine/rushshop.js';
import { REEF_RUSH, COLORS, SKINS, SHOP_KEY, LOGICAL_WIDTH, LOGICAL_HEIGHT } from '../config.js';

const W = LOGICAL_WIDTH;
const H = LOGICAL_HEIGHT;
const DIFFICULTY_NAMES = {
  easy: 'CALM',
  normal: 'CHOPPY',
  hard: 'RIPTIDE',
  apocalyptic: 'MAELSTROM',
  frenzy: 'FRANTIC FRENZY',
};

const FORM_PHYSICS = {
  fish: { gravity: 1, jump: 1 },
  stingray: { swim: 470, dive: 330, swimEase: 4 },
  eel: { dart: 320, tap: 0.09 },
  crab: { gravity: 1 },
  urchin: { drift: 900 },
  jelly: { gravity: 0.62, hop: 540, cooldown: 0.1 },
  nautilus: { gravity: 0.42, drift: 420, noContact: true, waveEase: 2.8 },
  shrimp: { gravity: 1, low: 0.55, high: 0.85, chargeTime: 0.45, lift: 3000 },
  cuttlefish: { gravity: 0.24, thrust: 1400, noContact: true },
};

const PORTAL_COLORS = {
  fish: '#63e6ff',
  stingray: '#7f97a8',
  eel: '#5d7a52',
  crab: '#d96448',
  urchin: '#7a5b96',
  jelly: '#c9a6ff',
  nautilus: '#d9a93c',
  shrimp: '#8fe14a',
  cuttlefish: '#c0392b',
};

const SPOTTED_RAY = SKINS.find((skin) => skin.key === 'spottedray') ?? {};

const ZIP_EEL_PALETTE = {
  bodyColor: COLORS.eel,
  outlineColor: COLORS.eelDark,
  ridgeColor: COLORS.eelBelly,
  spots: false,
};

const LOOSEJAW_TRAIL_PALETTE = {
  bodyColor: '#0b0b0e',
  outlineColor: '#12171d',
  ridgeColor: 'rgba(150, 230, 255, 0.4)',
  spots: false,
};

function drawLeafRay(ctx, radius, time, pose = {}) {
  const r = radius;
  const L = r * 1.75;
  const H = r * 0.42;
  const body = pose.bodyColor ?? COLORS.stingray;
  const fin = pose.tailColor ?? body;
  const eye = pose.eyeColor ?? '#10233a';
  ctx.save();
  ctx.strokeStyle = fin;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1, r * 0.16);
  ctx.beginPath();
  ctx.moveTo(-L * 0.6, 0);
  ctx.quadraticCurveTo(-L * 1.3, H * 0.25, -L * 1.95, 0);
  ctx.stroke();
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.5, H * 0.2);
  ctx.quadraticCurveTo(-L * 0.95, H * 1.8, -L * 1.4, H * 0.9);
  ctx.quadraticCurveTo(-L * 0.95, H * 0.6, -L * 0.55, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(L, 0);
  ctx.quadraticCurveTo(L * 0.15, -H * 2, -L, 0);
  ctx.quadraticCurveTo(L * 0.15, H * 2, L, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = Math.max(0.6, r * 0.09);
  ctx.beginPath();
  ctx.moveTo(L * 0.85, 0);
  ctx.lineTo(-L * 0.85, 0);
  ctx.stroke();
  ctx.fillStyle = eye;
  for (const ex of [L * 0.56, L * 0.32]) {
    ctx.beginPath();
    ctx.arc(ex, -H * 0.2, Math.max(1.3, r * 0.13), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBoxfish(ctx, radius, pose = {}) {
  const r = radius;
  const s = r * 0.95;
  const body = pose.body ?? '#3c424a';
  const fleck = pose.accent ?? '#151515';
  const spin = pose.spin ?? 0;
  const age = pose.age ?? 0;
  ctx.strokeStyle = '#20242a';
  ctx.lineWidth = Math.max(1.5, s * 0.08);
  ctx.beginPath();
  ctx.moveTo(-s * 0.7, s * 0.15);
  ctx.lineTo(-s * 1.15, s * 0.78);
  ctx.stroke();
  ctx.save();
  ctx.translate(-s * 1.15, s * 0.78);
  ctx.rotate(spin);
  ctx.fillStyle = '#0a0b0d';
  for (let i = 0; i < 4; i += 1) {
    ctx.rotate(TAU / 4);
    ctx.beginPath();
    ctx.ellipse(s * 0.3, 0, s * 0.3, s * 0.1, 0, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#16181b';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.13, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.rect(-s, -s, s * 2, s * 2);
  ctx.fill();
  ctx.strokeStyle = '#181b1f';
  ctx.lineWidth = Math.max(2, s * 0.1);
  ctx.stroke();
  ctx.fillStyle = fleck;
  const flecks = [
    [-0.5, -0.5], [0.15, -0.62], [-0.2, 0.1], [0.55, 0.05],
    [-0.62, 0.4], [0.3, -0.2], [0.6, -0.55], [-0.1, 0.62],
  ];
  for (const [fx, fy] of flecks) {
    ctx.beginPath();
    ctx.arc(fx * s, fy * s, s * 0.1, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = fleck;
  ctx.strokeStyle = '#181b1f';
  ctx.lineWidth = Math.max(1.5, s * 0.06);
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.54, dir * s);
    ctx.lineTo(s * 0.54, dir * s);
    ctx.lineTo(s * 0.34, dir * (s + s * 0.36));
    ctx.lineTo(-s * 0.34, dir * (s + s * 0.36));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  const pulse = 0.6 + 0.4 * Math.sin(age * 6);
  ctx.fillStyle = `rgba(255, 46, 46, ${0.18 * pulse})`;
  ctx.beginPath();
  ctx.arc(s * 0.5, -s * 0.24, s * 0.46, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ff3030';
  ctx.beginPath();
  ctx.arc(s * 0.5, -s * 0.24, s * 0.24, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 214, 214, 0.9)';
  ctx.beginPath();
  ctx.arc(s * 0.43, -s * 0.31, s * 0.08, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#4a515a';
  ctx.fillRect(-s * 0.24, -s * 1.3, s * 0.16, s * 0.44);
  ctx.fillRect(-s * 0.32, -s * 1.38, s * 0.42, s * 0.16);
  ctx.strokeStyle = '#181b1f';
  ctx.lineWidth = Math.max(1, s * 0.05);
  ctx.strokeRect(-s * 0.32, -s * 1.38, s * 0.42, s * 0.16);
}

function drawHermitCrab(ctx, x, y, w, open) {
  const r = Math.max(6, w * 0.32);
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#d9613a';
  ctx.lineWidth = Math.max(2, r * 0.3);
  ctx.beginPath();
  ctx.moveTo(r * 0.6, r * 0.08);
  ctx.lineTo(r * 1.15, r * 0.02);
  ctx.stroke();
  ctx.fillStyle = '#e0703f';
  ctx.strokeStyle = 'rgba(90, 35, 16, 0.85)';
  ctx.lineWidth = Math.max(1.2, r * 0.14);
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.78, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath();
    ctx.arc(side * r * 0.4, -r * 0.3, Math.max(1.2, r * 0.22), 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90, 35, 16, 0.8)';
    ctx.lineWidth = Math.max(1, r * 0.09);
    ctx.stroke();
    ctx.fillStyle = '#1b120c';
    ctx.beginPath();
    ctx.arc(side * r * 0.44, -r * 0.28, Math.max(0.7, r * 0.1), 0, TAU);
    ctx.fill();
  }
  const clawX = r * 1.35;
  const clawY = r * 0.05;
  ctx.fillStyle = '#d9613a';
  ctx.strokeStyle = 'rgba(90, 35, 16, 0.85)';
  ctx.lineWidth = Math.max(1.2, r * 0.14);
  ctx.beginPath();
  ctx.ellipse(clawX, clawY, r * 0.7, r * 0.5, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  const px = clawX + r * 0.62;
  const pr = Math.max(1.6, r * 0.34);
  const gap = pr * (0.12 + 0.85 * open);
  ctx.fillStyle = '#f0a070';
  ctx.strokeStyle = 'rgba(90, 35, 16, 0.85)';
  ctx.lineWidth = Math.max(1, r * 0.11);
  ctx.beginPath();
  ctx.arc(px, clawY - gap, pr, Math.PI, TAU);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(px, clawY + gap, pr, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export class ReefRushScene extends MinigameScene {
  enter(params = {}) {
    this.seed = Number.isFinite(params.seed) ? params.seed >>> 0 : (Math.random() * 0xffffffff) >>> 0;
    this.composer = loadComposer();
    this.custom = Boolean(params.custom) && composerHasNotes(this.composer);
    this.rushCourse = Boolean(params.course) ? loadRushCourse() : null;
    this.course = Boolean(this.rushCourse) && rushCourseHasItems(this.rushCourse);
    this.fromBuilder = Boolean(params.fromBuilder);
    this.endless = Boolean(params.endless);
    this.testStart = Number.isFinite(params.startX) ? Math.max(0, params.startX) : 0;
    this.level = params.level ? rushLevelById(params.level) : null;
    this.attempts = 0;
    this.playTrack = this.custom ? buildCustomTrack(this.composer) : REEF_RUSH_TRACK;
    this.beat = this.playTrack.beat;
    if (this.game.music) {
      this.previousTrack = this.game.music.source ?? this.game.music.track;
      this.previousHold = this.game.music.hold;
      this.game.music.play(this.playTrack);
      this.game.music.hold = false;
    }
    super.enter({ ...params, solo: true });
    if (this.fromBuilder) {
      this.resultsMenu.items = [
        { label: 'BACK TO BUILDING', action: 'builder' },
        { label: 'PLAY AGAIN', action: 'again' },
        { label: 'MINIGAMES', action: 'minigames' },
      ];
      this.resultsMenu.reset();
    }
  }

  exit() {
    if (!this.game.music || !this.previousTrack) return;
    this.game.music.play(this.previousTrack);
    this.game.music.hold = this.previousHold;
  }

  scale() {
    return REEF_RUSH.difficultyScale[this.difficultyKey] ?? REEF_RUSH.difficultyScale.normal;
  }

  modeLabel() {
    if (this.level) return this.level.name;
    if (this.course) return 'MY COURSE';
    if (this.custom) return 'MY TRACK';
    return 'REEF RUSH';
  }

  buildRound() {
    this.spawnSharks([{ x: REEF_RUSH.playerX, y: LOGICAL_HEIGHT * 0.5 }]);
    this.player = this.players[0];
    this.baseRadius = this.player.radius;
    this.player.santa = false;
    const shop = loadJSON(SHOP_KEY, {});
    const rushFish = SKINS.find((s) => s.key === shop.rushFish && s.rushOnly)
      ?? SKINS.find((s) => s.key === shop.skin && s.rushOnly);
    const equipped = rushFish ? skinByKey(rushFish.key, true) : null;
    this.rushFishSkin = equipped && equipped.rushOnly ? equipped : null;
    this.sacaSkin = this.rushFishSkin && this.rushFishSkin.rushScope ? this.rushFishSkin : null;
    this.boxPropSpin = 0;
    this.boxPropVel = 0;
    this.formSkins = equippedFormSkins();
    this.scrollX = 0;
    this.distance = 0;
    this.speed = REEF_RUSH.runSpeed * this.scale().speed;
    this.groundY = H * REEF_RUSH.groundY;
    this.items = [];
    this.obstacles = this.items;
    this.pearls = [];
    this.collected = 0;
    this.clicks = 0;
    this.attempts = (this.attempts ?? 0) + 1;
    this.dying = 0;
    this.jumpBuffer = 0;
    this.coyote = REEF_RUSH.coyote;
    this.form = this.level?.form ?? this.rushCourse?.startForm ?? savedRushForm();
    this.applyFormSize();
    this.jumpCooldown = 0;
    this.gravityUp = false;
    this.dartTap = 0;
    this.dartTrail = [];
    this.bubbleCooldown = 0;
    this.padCooldown = 0;
    this.dashing = false;
    this.dashY = 0;
    this.speedWater = 1;
    this.robotCharge = 0;
    this.shrimpHold = 0;
    this.shrimpBoosting = false;
    this.nautilusTilt = 0;
    this.nautilusJet = 0;
    this.nautilusJetDir = 1;
    this.nautilusWaveSense = 0;
    this.nautilusWavePhase = 0;
    this.nautilusClickEase = 0;
    this.subSpin = { top: 0, mid: 0, bot: 0 };
    this.subVel = { top: 0, bot: 0 };
    this.cubefishSpin = 0;
    this.cubefishTarget = 0;
    this.cubeGroundPrev = false;
    this.urchinSpin = 0;
    this.crabRun = 0;
    this.buildOffset = 0;
    this.telemetry = this.fromBuilder ? { trail: [], jumps: [], landings: [], death: null } : null;
    if (this.telemetry) this.game.rushDebug = this.telemetry;
    this.groundPrev = true;
    this.rndState = this.seed || 1;
    this.player.x = REEF_RUSH.playerX;
    this.player.y = this.groundY - this.player.radius;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.onGround = true;
    if (FORM_PHYSICS[this.form]?.noContact) {
      this.player.y = H * 0.4;
      this.player.onGround = false;
    }
    this.goalDistance = this.level
      ? this.buildItems(this.level.items, this.level.goal)
      : this.custom
        ? this.buildCustomCourse()
        : this.course
          ? this.buildItems(this.rushCourse.items, this.rushCourse.goal)
          : this.buildClassicCourse();
    this.items.sort((a, b) => a.x - b.x);
    if (this.endless) {
      this.endlessTo = this.goalDistance + W;
      this.goalDistance = Infinity;
      this.nextBoss = this.endlessTo + rand(600, 900);
      this.bossesCleared = 0;
      this.bossGates = [];
    }
    if (this.course && this.testStart > 0) {
      const startWorld = Math.min(this.testStart + W * 0.6 - REEF_RUSH.playerX, this.goalDistance - W);
      this.scrollX = Math.max(0, startWorld);
      this.distance = this.scrollX;
      this.player.x = this.scrollX + REEF_RUSH.playerX;
      const surface = this.spawnSurfaceAt(this.player.x);
      this.player.y = surface - this.player.radius;
    }
    this.buildBackdrop();
  }

  spawnSurfaceAt(px) {
    const r = this.player.radius;
    let surface = this.groundY;
    let found = false;
    for (const item of this.items) {
      if (item.kind !== 'rock' && item.kind !== 'ledge') continue;
      const rect = rushItemRect(item, this.groundY);
      if (px + r < rect.x || px - r > rect.x + rect.w) continue;
      const top = rect.y;
      if (top < this.groundY && (!found || top > surface)) {
        surface = top;
        found = true;
      }
    }
    return surface;
  }

  buildBackdrop() {
    this.bg = [];
    let bx = 0;
    const limit = this.endless ? this.endlessTo + W + 400 : this.goalDistance + W + 400;
    while (bx < limit) {
      this.bg.push({ x: bx, h: rand(40, 130), w: rand(30, 70), kind: Math.random() < 0.5 ? 'coral' : 'weed' });
      bx += rand(90, 200);
    }
  }

  extendEndless() {
    while (this.endlessTo < this.distance + W * 3) {
      const x = this.endlessTo;
      if (x >= this.nextBoss) {
        this.nextBoss = x + rand(900, 1300);
        const gateCap = this.maxClearableShell();
        this.items.push({ kind: 'shell', x, h: Math.min(72, gateCap), count: 1, phase: 0 });
        this.items.push({ kind: 'ceilshell', x: x + 260, h: 66, count: 1, phase: 0 });
        this.items.push({ kind: 'rock', x: x + 520, h: 56, count: 1, phase: 0 });
        this.bossGates.push({ x: x + 560, passed: false });
      } else {
        const roll = Math.random();
        if (roll < 0.5) this.items.push({ kind: 'shell', x, h: Math.min(rand(30, 68), this.maxClearableShell()), count: 1, phase: 0 });
        else if (roll < 0.78) this.items.push({ kind: 'rock', x, h: rand(26, 44), count: Math.random() < 0.4 ? 2 : 1, phase: 0 });
        else if (roll < 0.9) this.items.push({ kind: 'ceilshell', x, h: rand(30, 60), count: 1, phase: 0 });
        else this.pearls.push({ x, y: this.groundY - rand(70, 160), taken: false, phase: rand(0, TAU) });
      }
      this.endlessTo += rand(260, 430);
      this.bg.push({ x: this.endlessTo, h: rand(40, 130), w: rand(30, 70), kind: Math.random() < 0.5 ? 'coral' : 'weed' });
    }
  }

  buildItems(items, goal) {
    const startPad = W * 0.6;
    this.buildOffset = startPad;
    for (const item of items) {
      const kind = RUSH_KINDS.includes(item.kind) ? item.kind : 'shell';
      if (kind === 'pearl') {
        this.pearls.push({ x: item.x + startPad, y: this.groundY - item.h, taken: false, phase: rand(0, TAU) });
      } else {
        this.items.push({ ...item, kind, x: item.x + startPad, phase: rand(0, TAU) });
      }
    }
    return goal + startPad + W;
  }

  buildCustomCourse() {
    const cfg = REEF_RUSH.custom;
    const scale = this.scale();
    const stepSpacing = REEF_RUSH.runSpeed * this.beat * scale.speed;
    const stepsPerLoop = this.composer.steps;
    const totalSteps = stepsPerLoop * cfg.loops;
    const startX = W * 0.5;
    const minGap = Math.max(cfg.minGap, 200);
    const portals = ['stingray', 'eel', 'crab', 'urchin', 'jelly', 'nautilus', 'shrimp', 'fish'];
    const pearls = [];
    const obstacles = [];
    const ceilingSpots = [];
    let lastObstacleX = -Infinity;
    for (let step = 0; step < totalSteps; step += 1) {
      const worldX = startX + step * stepSpacing;
      let shellH = null;
      let rockSize = null;
      let pearlY = null;
      let hasSynth = false;
      for (const inst of INSTRUMENTS) {
        for (const note of this.composer.tracks[inst.key]) {
          if (note.col !== step % stepsPerLoop) continue;
          const frac = note.line / Math.max(1, inst.lines.length - 1);
          if (inst.key === 'DRUMS') {
            const h = clamp((0.5 + frac * 0.5) * REEF_RUSH.shell.maxHeight * scale.spike, 20, cfg.spikeCap);
            shellH = Math.max(shellH ?? 0, h);
          } else if (inst.key === 'BASS') {
            const size = REEF_RUSH.rock.minSize + frac * (REEF_RUSH.rock.maxSize - REEF_RUSH.rock.minSize);
            rockSize = Math.max(rockSize ?? 0, size);
          } else {
            pearlY = this.groundY - 60 - frac * 100;
            if (inst.key === 'SYNTH') hasSynth = true;
          }
        }
      }
      if (pearlY !== null) {
        pearls.push({
          x: worldX,
          y: clamp(pearlY, this.groundY - 170, this.groundY - 40),
          taken: false,
          phase: rand(0, TAU),
        });
      }
      if ((shellH !== null || rockSize !== null) && worldX - lastObstacleX >= minGap) {
        if (shellH !== null) {
          this.items.push({ kind: 'shell', x: worldX, h: Math.min(shellH, 76), count: 1, phase: 0 });
        } else {
          const size = Math.min(rockSize, 44);
          const count = size >= 40 && this.rnd() < 0.4 ? 2 : 1;
          this.items.push({ kind: 'rock', x: worldX, h: size, count, phase: 0 });
        }
        obstacles.push(worldX);
        lastObstacleX = worldX;
      } else if (hasSynth) {
        ceilingSpots.push(worldX);
      }
    }
    for (const x of ceilingSpots) {
      if (!obstacles.every((ox) => Math.abs(ox - x) >= 140)) continue;
      const weed = this.rnd() < 0.5;
      this.items.push({
        kind: weed ? 'ceilweed' : 'ceilshell',
        x,
        h: weed ? rand(26, 44) : rand(40, 70),
        count: 1,
        phase: 0,
      });
    }
    let portalIndex = 0;
    for (let i = 1; i < obstacles.length; i += 1) {
      const x = obstacles[i] - minGap * 0.5;
      if (x <= startX) continue;
      const slot = i % 5;
      if (slot === 1) {
        this.items.push({ kind: 'portal', x, h: 90, count: 1, form: portals[portalIndex % portals.length], phase: 0 });
        portalIndex += 1;
      } else if (slot === 2) {
        this.items.push({ kind: 'ledge', x, h: [90, 120, 160][i % 3], count: 1, phase: 0 });
      } else if (slot === 3) {
        this.items.push({ kind: 'pad', x, h: 20, count: 1, phase: 0 });
      } else if (slot === 4) {
        this.items.push({ kind: 'gravity', x, h: 90, count: 1, phase: 0 });
      }
    }
    this.pearls.push(...pearls);
    return totalSteps * stepSpacing + startX;
  }

  rnd() {
    this.rndState = (this.rndState * 1664525 + 1013904223) >>> 0;
    return this.rndState / 4294967296;
  }

  maxClearableShell() {
    const cfg = REEF_RUSH;
    const span = cfg.shell.baseWidth + this.player.radius * 2;
    const speed = Math.max(60, this.speed);
    const inner = cfg.jump * cfg.jump - Math.pow((span * cfg.gravity) / (2 * speed), 2);
    return clamp(inner / (2 * cfg.gravity) - 6, 24, cfg.shell.maxHeight);
  }

  clusterCap(gap) {
    const cfg = REEF_RUSH;
    const span = gap * 2 + cfg.shell.baseWidth + this.player.radius * 2;
    const speed = Math.max(60, this.speed);
    const inner = cfg.jump * cfg.jump - Math.pow((span * cfg.gravity) / (2 * speed), 2);
    return clamp(inner / (2 * cfg.gravity) - 10, 18, 40);
  }

  spikeHeight() {
    return Math.min(
      rand(REEF_RUSH.shell.minHeight, REEF_RUSH.shell.maxHeight) * this.scale().spike,
      this.maxClearableShell(),
    );
  }

  placeMotif(motif, baseX) {
    const cfg = REEF_RUSH;
    const scale = this.scale();
    if (motif === 'shell') {
      this.items.push({ kind: 'shell', x: baseX, h: this.spikeHeight(), count: 1, phase: rand(0, TAU) });
    } else if (motif === 'shellstair') {
      const count = 3;
      const gap = 18;
      const cap = this.clusterCap(gap);
      for (let i = 0; i < count; i += 1) {
        const h = cap * (0.5 + i * 0.2);
        this.items.push({ kind: 'shell', x: baseX + i * gap, h, count: 1, phase: rand(0, TAU) });
      }
    } else if (motif === 'rock') {
      this.items.push({ kind: 'rock', x: baseX, h: rand(cfg.rock.minSize, cfg.rock.maxSize) * scale.spike, count: 2, phase: rand(0, TAU) });
    } else if (motif === 'rockshell') {
      this.items.push({ kind: 'rock', x: baseX, h: cfg.rock.minSize, count: 1, phase: rand(0, TAU) });
      this.items.push({ kind: 'shell', x: baseX + 6, h: this.spikeHeight(), count: 1, phase: rand(0, TAU) });
    } else if (motif === 'rise') {
      this.items.push({ kind: 'rock', x: baseX, h: cfg.rock.maxSize, count: 2, phase: rand(0, TAU) });
      this.items.push({ kind: 'shell', x: baseX + 90, h: this.spikeHeight() * 0.9, count: 1, phase: rand(0, TAU) });
    }
  }

  buildClassicCourse() {
    const scale = this.scale();
    const airtime = (2 * REEF_RUSH.jump) / REEF_RUSH.gravity;
    const spacing = Math.max(this.speed * this.beat * 4 * scale.gap, this.speed * airtime * 1.35);
    const course = REEF_RUSH.course;
    let x = W * 0.7;
    for (let i = 0; i < course.length; i += 1) {
      this.placeMotif(course[i], x);
      const breather = i % 4 === 3 ? 1.35 : 1;
      x += spacing * breather;
    }
    return x + W * 0.5;
  }

  kill() {
    if (this.dying > 0) return;
    if (this.telemetry && !this.telemetry.death) this.telemetry.death = { x: this.player.x - this.buildOffset, y: this.player.y };
    this.dying = 0.7;
    this.flash = 0.7;
    this.shake = 0.7;
    this.player.vx = 0;
    this.particles.burst(this.player.x, this.player.y, {
      count: 20,
      speed: 260,
      life: 0.7,
      colors: ['#ff6b81', '#ffd166', '#ffffff'],
      buoyancy: -30,
    });
    this.game.audio.tone({ freq: 200, endFreq: 60, type: 'sawtooth', duration: 0.4, volume: 0.28 });
  }

  updateRound(dt, input) {
    const cfg = REEF_RUSH;
    if (this.dying > 0) {
      this.dying -= dt;
      if (this.dying <= 0) this.finish(false);
      return;
    }
    const player = this.player;
    const scale = this.scale();
    const form = FORM_PHYSICS[this.form] ?? FORM_PHYSICS.fish;
    let speedFactor = this.speedWater ?? 1;
    for (const item of this.items) {
      if (item.x > this.scrollX + W + 160) break;
      const water = item.kind === 'calmwater' || item.kind === 'choppywater' || item.kind === 'frenzywater';
      if (!water) continue;
      if (this.circleRect(player, rushItemRect(item, this.groundY))) {
        speedFactor = cfg.speedWaters[item.kind] ?? 1;
        break;
      }
    }
    this.speedWater = speedFactor;
    this.speed = cfg.runSpeed * scale.speed * (form.speedScale ?? 1) * speedFactor;
    this.scrollX += this.speed * dt;
    this.distance = this.scrollX;
    player.x = this.scrollX + cfg.playerX;

    if (!input.pointer.down) {
      this.dashing = false;
      this.dashY = 0;
    } else if (!this.dashing) {
      for (const item of this.items) {
        if (item.x > this.scrollX + W + 160) break;
        if (item.kind !== 'current') continue;
        if (this.circleRect(player, rushItemRect(item, this.groundY))) {
          this.dashing = true;
          this.dashY = player.y;
          break;
        }
      }
    }
    if (this.dashing) {
      this.scrollX += (cfg.currentDashSpeed ?? 900) * dt;
      this.distance = this.scrollX;
      player.x = this.scrollX + cfg.playerX;
    }

    if (this.form === 'urchin') {
      const travel = this.speed + (this.dashing ? (cfg.currentDashSpeed ?? 900) : 0);
      const rollDir = this.gravityUp ? -1 : 1;
      this.urchinSpin = (this.urchinSpin ?? 0) + (travel / player.radius) * 0.5 * rollDir * dt;
    }
    if (this.form === 'crab') {
      const travel = this.speed + (this.dashing ? (cfg.currentDashSpeed ?? 900) : 0);
      this.crabRun = (this.crabRun ?? 0) + (travel / player.radius) * 0.7 * dt;
    }

    const jumpPressed = input.wasPressed('confirm');
    const jumpHeld = input.isDown('confirm');
    this.heldJump = jumpHeld;
    if (jumpPressed) this.clicks = (this.clicks ?? 0) + 1;
    this.jumpCooldown = Math.max(0, this.jumpCooldown - dt);
    this.bubbleCooldown = Math.max(0, this.bubbleCooldown - dt);
    this.padCooldown = Math.max(0, this.padCooldown - dt);
    if (jumpPressed) this.jumpBuffer = cfg.jumpBuffer;
    else this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);

    let launchCurrent = false;
    if (jumpPressed) {
      for (const item of this.items) {
        if (item.x > this.scrollX + W + 160) break;
        if (item.kind !== 'launchcurrent' && item.kind !== 'ceillaunchcurrent') continue;
        if (this.circleRect(player, rushItemRect(item, this.groundY))) {
          launchCurrent = true;
          break;
        }
      }
    }

    const prevBottom = player.y + player.radius;
    const prevTop = player.y - player.radius;
    let dir = this.gravityUp ? -1 : 1;
    const noContact = Boolean(form.noContact);
    player.onGround = false;

    if (this.form === 'eel') {
      if (jumpPressed) this.dartTap = form.tap;
      else this.dartTap = Math.max(0, this.dartTap - dt);
      if (jumpHeld) player.vy = -form.dart * dir;
      else if (this.dartTap > 0) player.vy = -form.dart * dir;
      else player.vy = form.dart * dir;
    } else if (this.form === 'nautilus') {
      const grav = this.gravityUp ? -1 : 1;
      if (jumpPressed) {
        this.nautilusWaveSense = this.nautilusWaveSense === 1 ? -1 : 1;
        this.nautilusWavePhase = 0;
        this.nautilusJet = 1;
        this.nautilusClickEase = 0.3;
        const jetDir = (this.nautilusWaveSense < 0 ? 1 : -1) * grav;
        this.particles.burst(player.x - player.radius * 0.66, player.y + player.radius * 0.36, {
          count: 10,
          speed: 170,
          life: 0.5,
          colors: ['#cfefff', '#8fd0ef'],
          buoyancy: jetDir < 0 ? -40 : 40,
        });
      }
      this.nautilusClickEase = Math.max(0, (this.nautilusClickEase ?? 0) - dt);
      const waveSense = this.nautilusWaveSense === 0 ? 0.5 : this.nautilusWaveSense;
      const easeRate = form.waveEase + 2.2 * (this.nautilusClickEase / 0.3);
      player.vy = lerp(player.vy, waveSense * form.drift * grav, 1 - Math.exp(-easeRate * dt));
      this.nautilusJetDir = (waveSense > 0 ? -1 : 1) * grav;
      this.nautilusJet = Math.max(0.35, this.nautilusJet - dt * 2);
      this.nautilusTilt = lerp(this.nautilusTilt, clamp(player.vy / (form.drift * 2), -0.6, 0.6), 1 - Math.exp(-9 * dt));
      if (this.formSkins.nautilus === 'hydroswing' || this.formSkins.nautilus === 'swingblockter' || this.formSkins.nautilus === 'swingpolycopter') {
        const spinSpeed = 16;
        this.subSpin = this.subSpin ?? { top: 0, mid: 0, bot: 0 };
        this.subVel = this.subVel ?? { top: 0, bot: 0 };
        this.subSpin.mid += dt * spinSpeed;
        if (this.formSkins.nautilus === 'swingblockter') {
          const k = 1 - Math.exp(-24 * dt);
          this.subVel.bot = lerp(this.subVel.bot, player.vy < -8 ? spinSpeed : 0, k);
          this.subVel.top = lerp(this.subVel.top, player.vy > 8 ? spinSpeed : 0, k);
        } else if (this.formSkins.nautilus === 'swingpolycopter') {
          const k = 1 - Math.exp(-6 * dt);
          this.subVel.bot = lerp(this.subVel.bot, player.vy < -8 ? spinSpeed : 0, k);
          this.subVel.top = lerp(this.subVel.top, player.vy > 8 ? spinSpeed : 0, k);
        } else {
          const k = 1 - Math.exp(-3.5 * dt);
          this.subVel.bot = lerp(this.subVel.bot, player.vy < -8 ? spinSpeed : 0, k);
          this.subVel.top = lerp(this.subVel.top, player.vy > 8 ? spinSpeed : 0, k);
        }
        this.subSpin.bot += dt * this.subVel.bot;
        this.subSpin.top += dt * this.subVel.top;
      }
    } else if (this.form === 'shrimp') {
      const canJump = player.onGround || this.coyote > 0;
      if (jumpPressed && !this.shrimpBoosting && canJump) {
        this.shrimpHold = 0;
        this.shrimpBoosting = true;
        player.vy = -cfg.jump * form.low * dir;
        player.onGround = false;
        this.coyote = 0;
        this.jumpBuffer = 0;
        if (this.telemetry) this.telemetry.jumps.push({ x: player.x - this.buildOffset, y: player.y + player.radius });
        this.game.audio.tone({ freq: 360, endFreq: 820, type: 'square', duration: 0.1, volume: 0.16 });
        this.particles.burst(player.x, player.y - player.radius * dir, {
          count: 8,
          speed: 150,
          life: 0.4,
          colors: ['rgba(255, 180, 150, 0.9)'],
          buoyancy: -10 * dir,
        });
      }
      if (jumpHeld && this.shrimpBoosting && this.shrimpHold < form.chargeTime) {
        this.shrimpHold += dt;
        player.vy -= form.lift * dir * dt;
        player.vy = Math.max(player.vy, -cfg.jump * form.high * dir);
        this.robotCharge = this.shrimpHold / form.chargeTime;
      } else {
        this.shrimpBoosting = false;
        this.robotCharge = 0;
      }
      player.vy += cfg.gravity * form.gravity * dir * dt;
    } else if (this.form === 'crab') {
      if (jumpPressed && !launchCurrent) {
        this.flipGravity(true);
        dir = this.gravityUp ? -1 : 1;
      }
      player.vy += cfg.gravity * form.gravity * dir * dt;
      player.vy = clamp(player.vy, -900, 900);
    } else if (this.form === 'urchin') {
      if (jumpPressed && (player.onGround || this.coyote > 0)) {
        this.flipGravity(false);
        dir = this.gravityUp ? -1 : 1;
      }
      player.vy += cfg.gravity * dir * dt;
      player.vy *= 1 - 1.2 * dt;
      player.vy = clamp(player.vy, -700, 700);
    } else if (this.form === 'jelly') {
      player.vy += cfg.gravity * form.gravity * dir * dt;
      if (jumpPressed && this.jumpCooldown <= 0) {
        player.vy = -form.hop * dir;
        this.jumpCooldown = form.cooldown;
        this.game.audio.tone({ freq: 620, endFreq: 900, type: 'triangle', duration: 0.08, volume: 0.14 });
      }
    } else if (this.form === 'stingray') {
      const target = (jumpHeld ? -form.swim : form.dive) * dir;
      player.vy = lerp(player.vy, target, 1 - Math.exp(-form.swimEase * dt));
      player.vy = clamp(player.vy, -820, 760);
    } else if (this.form === 'cuttlefish') {
      player.vy += cfg.gravity * form.gravity * dir * dt;
      if (jumpHeld) player.vy -= form.thrust * dir * dt;
      player.vy = clamp(player.vy, -820, 760);
    } else {
      const canJump = player.onGround || this.coyote > 0;
      if (this.jumpBuffer > 0 && canJump) {
        player.vy = -cfg.jump * form.jump * dir;
        player.onGround = false;
        this.coyote = 0;
        this.jumpBuffer = 0;
        if (this.sacaSkin && this.sacaSkin.key === 'boxfish') this.boxPropVel = 34;
        if (this.telemetry) this.telemetry.jumps.push({ x: player.x - this.buildOffset, y: player.y + player.radius });
        this.game.audio.tone({ freq: 420, endFreq: 720, type: 'square', duration: 0.09, volume: 0.14 });
        this.particles.burst(player.x, player.y - player.radius * dir, {
          count: 6,
          speed: 120,
          life: 0.35,
          colors: ['rgba(200, 245, 255, 0.9)'],
          buoyancy: -10 * dir,
        });
      }
      player.vy += cfg.gravity * form.gravity * dir * dt;
      if (this.sacaSkin && this.sacaSkin.key === 'boxfish') {
        this.boxPropSpin = (this.boxPropSpin ?? 0) + (this.boxPropVel ?? 0) * dt;
        this.boxPropVel = (this.boxPropVel ?? 0) * Math.max(0, 1 - 3 * dt);
      }
    }

    if (launchCurrent) {
      this.flipGravity(true);
      dir = this.gravityUp ? -1 : 1;
    }

    player.y += player.vy * dt;

    if (this.form === 'eel') {
      this.dartTrail.unshift({ x: player.x, y: player.y });
      if (this.dartTrail.length > 34) this.dartTrail.length = 34;
    } else if (this.dartTrail.length) {
      this.dartTrail = [];
    }

    if (noContact) {
      if (player.y + player.radius >= this.groundY) {
        player.y = this.groundY - player.radius;
        if (player.vy > 0) player.vy = 0;
        player.onGround = true;
      }
      if (player.y - player.radius <= 0) {
        player.y = player.radius;
        if (player.vy < 0) player.vy = 0;
        player.onGround = true;
      }
    } else if (dir > 0) {
      if (player.y + player.radius >= this.groundY) {
        player.y = this.groundY - player.radius;
        if (player.vy > 0) player.vy = 0;
        player.onGround = true;
      }
      if (player.y - player.radius < 0) {
        player.y = player.radius;
        if (player.vy < 0) player.vy = 0;
      }
    } else {
      if (player.y - player.radius <= 0) {
        player.y = player.radius;
        if (player.vy < 0) player.vy = 0;
        player.onGround = true;
      }
      if (player.y + player.radius >= this.groundY) {
        player.y = this.groundY - player.radius;
        if (player.vy > 0) player.vy = 0;
      }
    }

    if (this.dashing) {
      player.y = this.dashY;
      player.vy = 0;
      player.onGround = false;
    }

    for (const item of this.items) {
      if (item.x > this.scrollX + W + 160) break;
      const rect = rushItemRect(item, this.groundY);
      if (item.kind === 'fakerock' || item.kind === 'ceilfakerock') continue;
      if (item.kind === 'current') continue;
      if (item.kind === 'launchcurrent' || item.kind === 'ceillaunchcurrent') continue;
      if (item.kind === 'calmwater' || item.kind === 'choppywater' || item.kind === 'frenzywater') continue;
      if (item.kind === 'portal') {
        if (this.form !== item.form && this.circleRect(player, rect)) {
          this.enterPortal(item);
          dir = this.gravityUp ? -1 : 1;
        }
        continue;
      }
      if (item.kind === 'gravup' || item.kind === 'gravdown') {
        if (this.padCooldown <= 0 && this.circleRect(player, rect, 6)) {
          const wantUp = item.kind === 'gravup';
          if (this.gravityUp !== wantUp) {
            this.flipGravity(false);
            dir = this.gravityUp ? -1 : 1;
            const cx = rect.x + rect.w / 2;
            const cy = rect.y + rect.h / 2;
            this.particles.burst(cx, cy, {
              count: 16,
              speed: 220,
              life: 0.55,
              colors: [wantUp ? '#b07bff' : '#63e6ff', '#ffffff'],
              buoyancy: 0,
            });
          }
          this.padCooldown = 0.4;
        }
        continue;
      }
      if (item.kind === 'bubble') {
        if (jumpPressed && this.bubbleCooldown <= 0 && this.circleRect(player, rect, 14)) {
          const tint = item.tint ?? null;
          const cx = rect.x + rect.w / 2;
          const cy = rect.y + rect.h / 2;
          const dirNow = this.gravityUp ? -1 : 1;
          if (tint === 'black') {
            player.y = this.gravityUp ? player.radius : this.groundY - player.radius;
            player.vy = 0;
            player.onGround = true;
            this.game.audio.tone({ freq: 180, endFreq: 70, type: 'sawtooth', duration: 0.18, volume: 0.2 });
            this.particles.burst(player.x, player.y + player.radius * dirNow, {
              count: 14,
              speed: 180,
              life: 0.45,
              colors: ['#2a2a33', '#9a9aad'],
              buoyancy: 0,
            });
          } else {
            const mult = tint === 'red' ? 1.7 : tint === 'pink' ? 0.55 : 1;
            player.vy = -cfg.jump * mult * dirNow;
            player.onGround = false;
            const colors = tint === 'red'
              ? ['#ff6a5e', '#ffffff']
              : tint === 'pink'
                ? ['#ffb0d8', '#ffffff']
                : ['#8fd0ef', '#ffffff'];
            this.game.audio.tone({
              freq: 240,
              endFreq: tint === 'red' ? 900 : tint === 'pink' ? 520 : 720,
              type: 'sine',
              duration: 0.16,
              volume: 0.2,
            });
            this.particles.burst(cx, cy, {
              count: 14,
              speed: 200,
              life: 0.5,
              colors,
              buoyancy: -30,
            });
          }
          this.bubbleCooldown = 0.35;
          this.jumpBuffer = 0;
          dir = this.gravityUp ? -1 : 1;
        }
        continue;
      }
      if (item.kind === 'gravity') {
        if (jumpPressed && this.bubbleCooldown <= 0 && this.circleRect(player, rect, 14)) {
          const green = item.tint === 'green';
          if (green) {
            this.curveGravity();
          } else if (!this.gravityUp) {
            this.flipGravity(false);
          }
          dir = this.gravityUp ? -1 : 1;
          this.bubbleCooldown = 0.35;
          this.jumpBuffer = 0;
          const cx = rect.x + rect.w / 2;
          const cy = rect.y + rect.h / 2;
          this.game.audio.tone({
            freq: green ? 420 : 300,
            endFreq: 640,
            type: 'sine',
            duration: 0.18,
            volume: 0.2,
          });
          this.particles.burst(cx, cy, {
            count: 14,
            speed: 200,
            life: 0.5,
            colors: green ? ['#7cff6a', '#ffffff'] : ['#c9a6ff', '#ffffff'],
            buoyancy: 0,
          });
        }
        continue;
      }
      if (item.kind === 'gravpad' || item.kind === 'ceilgravpad') {
        if (this.padCooldown <= 0 && this.circleRect(player, rect, 6)) {
          this.flipGravity(false);
          dir = this.gravityUp ? -1 : 1;
          this.padCooldown = 0.4;
          this.jumpBuffer = 0;
          const cx = rect.x + rect.w / 2;
          const cy = item.kind === 'gravpad' ? rect.y : rect.y + rect.h;
          this.particles.burst(cx, cy, {
            count: 16,
            speed: 220,
            life: 0.55,
            colors: ['#b07bff', '#ffffff'],
            buoyancy: 0,
          });
        }
        continue;
      }
      if (item.kind === 'pad' || item.kind === 'ceilpad') {
        if (this.padCooldown <= 0 && this.circleRect(player, rect, 6)) {
          const up = item.kind === 'pad';
          const tint = item.tint ?? null;
          const mult = tint === 'red' ? 1.75 : tint === 'pink' ? 0.6 : 1.25;
          player.vy = (up ? -1 : 1) * cfg.jump * mult;
          player.onGround = false;
          this.padCooldown = 0.3;
          this.jumpBuffer = 0;
          const cx = rect.x + rect.w / 2;
          const cy = up ? rect.y : rect.y + rect.h;
          this.game.audio.tone({ freq: 300, endFreq: tint === 'red' ? 1020 : tint === 'pink' ? 620 : 860, type: 'square', duration: 0.12, volume: 0.2 });
          this.particles.burst(cx, cy, {
            count: 12,
            speed: 220,
            life: 0.4,
            colors: tint === 'red'
              ? ['#ff6a5e', '#ffffff']
              : tint === 'pink'
                ? ['#ffb0d8', '#ffffff']
                : ['#8fd0ef', '#ffffff'],
            buoyancy: up ? -30 : 30,
          });
        }
        continue;
      }
      if (item.kind === 'slopeup' || item.kind === 'slopedown') {
        if (dir > 0 && player.x >= rect.x && player.x <= rect.x + rect.w) {
          const t = (player.x - rect.x) / rect.w;
          const rampBase = rect.y + rect.h;
          const surf = item.kind === 'slopeup' ? rampBase - t * rect.h : rampBase - (1 - t) * rect.h;
          if (player.y + player.radius >= surf - 1) {
            player.y = surf - player.radius;
            if (player.vy > 0) player.vy = 0;
            player.onGround = true;
          }
        }
        continue;
      }
      if (item.kind === 'rock' || item.kind === 'ceilrock' || item.kind === 'ledge') {
        if (this.form === 'eel' && (item.kind === 'rock' || item.kind === 'ceilrock')) {
          if (this.circleRect(player, rect)) {
            this.kill();
            return;
          }
          continue;
        }
        if ((this.form === 'nautilus' || this.form === 'jelly' || this.form === 'stingray') && item.kind === 'ceilrock' && this.circleRect(player, rect)) {
          if (player.y >= rect.y + rect.h) {
            player.y = rect.y + rect.h + player.radius;
            player.vy = 0;
            player.onGround = true;
            continue;
          }
          this.kill();
          return;
        }
        if (this.form === 'nautilus' && item.kind === 'ledge' && this.circleRect(player, rect)) {
          const pr = player.radius;
          const fromTop = player.y + pr - rect.y;
          const fromBottom = rect.y + rect.h - (player.y - pr);
          const fromLeft = player.x + pr - rect.x;
          const fromRight = rect.x + rect.w - (player.x - pr);
          let pen = Infinity;
          let side = 'top';
          for (const [name, v] of [['top', fromTop], ['bottom', fromBottom], ['left', fromLeft], ['right', fromRight]]) {
            if (v > 0 && v < pen) { pen = v; side = name; }
          }
          if (side === 'left' || side === 'right') {
            this.kill();
            return;
          }
          player.y = side === 'bottom' ? rect.y + rect.h + pr : rect.y - pr;
          player.vy = 0;
          player.onGround = true;
          continue;
        }
        const overlapX = player.x + player.radius > rect.x + 4 && player.x - player.radius < rect.x + rect.w - 4;
        if (overlapX) {
          if (dir > 0) {
            const feet = player.y + player.radius;
            if (player.vy >= 0 && prevBottom <= rect.y + 6 && feet >= rect.y) {
              player.y = rect.y - player.radius;
              player.vy = 0;
              player.onGround = true;
              continue;
            }
          } else {
            const head = player.y - player.radius;
            if (player.vy <= 0 && prevTop >= rect.y + rect.h - 6 && head <= rect.y + rect.h) {
              player.y = rect.y + rect.h + player.radius;
              player.vy = 0;
              player.onGround = true;
              continue;
            }
          }
        }
      }
      if (this.circleRect(player, rect)) {
        this.kill();
        return;
      }
    }
    let itemCut = 0;
    while (itemCut < this.items.length && this.items[itemCut].x + 120 <= this.scrollX - 120) itemCut += 1;
    if (itemCut > 0) this.items.splice(0, itemCut);
    let bgCut = 0;
    while (bgCut < this.bg.length && this.bg[bgCut].x <= this.scrollX - 200) bgCut += 1;
    if (bgCut > 0) this.bg.splice(0, bgCut);
    this.obstacles = this.items;

    if (this.telemetry) {
      const trail = this.telemetry.trail;
      const px = player.x - this.buildOffset;
      const last = trail[trail.length - 1];
      if (!last || Math.abs(last.x - px) + Math.abs(last.y - player.y) > 8) {
        trail.push({ x: px, y: player.y });
      }
      if (player.onGround && !this.groundPrev) {
        this.telemetry.landings.push({ x: px, y: player.y + player.radius });
      }
      this.groundPrev = player.onGround;
    }

    if (this.form === 'fish' && this.sacaSkin && this.sacaSkin.key === 'cubefish') {
      if (this.cubeGroundPrev && !player.onGround) {
        this.cubefishTarget = (this.cubefishTarget ?? 0) + Math.PI / 2;
      }
      const spinEase = 1 - Math.exp(-20 * dt);
      this.cubefishSpin = lerp(this.cubefishSpin ?? 0, this.cubefishTarget ?? 0, spinEase);
      if (Math.abs((this.cubefishTarget ?? 0) - this.cubefishSpin) < 0.01) {
        this.cubefishSpin = this.cubefishTarget ?? 0;
      }
    }
    this.cubeGroundPrev = player.onGround;

    for (const pearl of this.pearls) {
      if (pearl.taken) continue;
      if (circleOverlap(player, { x: pearl.x, y: pearl.y, radius: cfg.pearlRadius + 6 })) {
        pearl.taken = true;
        this.collected += 1;
        this.particles.burst(pearl.x, pearl.y, {
          count: 10,
          speed: 150,
          life: 0.5,
          colors: [COLORS.accent, '#ffffff'],
          buoyancy: -30,
        });
        this.game.audio.tone({ freq: 880, endFreq: 1320, type: 'triangle', duration: 0.1, volume: 0.16 });
      }
    }
    const pearls = this.pearls;
    let pearlWrite = 0;
    for (let i = 0; i < pearls.length; i += 1) {
      const pearl = pearls[i];
      if (pearl.taken || pearl.x <= this.scrollX - 120) continue;
      pearls[pearlWrite] = pearl;
      pearlWrite += 1;
    }
    pearls.length = pearlWrite;

    if (this.coyote > 0 && !player.onGround) this.coyote = Math.max(0, this.coyote - dt);
    if (player.onGround) this.coyote = cfg.coyote;

    if (this.endless) {
      this.extendEndless();
      this.rushBankTimer = (this.rushBankTimer ?? 1) - dt;
      if (this.rushBankTimer <= 0) {
        this.rushBankTimer = 1;
        const banked = bankRushDistance(this.distance);
        if (banked.granted.length > 0) {
          const skin = banked.granted[banked.granted.length - 1];
          this.rushUnlock = { text: `${skin.label} UNLOCKED — REEF RUSH SHOP`, timer: 3.4 };
          this.game.audio.tone({ freq: 700, endFreq: 1100, type: 'triangle', duration: 0.18, volume: 0.22 });
        }
      }
      if (this.rushUnlock) {
        this.rushUnlock.timer -= dt;
        if (this.rushUnlock.timer <= 0) this.rushUnlock = null;
      }
      for (const gate of this.bossGates) {
        if (!gate.passed && this.distance >= gate.x) {
          gate.passed = true;
          this.bossesCleared += 1;
          this.flash = Math.max(this.flash, 0.4);
          this.coinsWon = (this.coinsWon ?? 0);
          this.game.audio.tone({ freq: 520, endFreq: 940, type: 'triangle', duration: 0.22, volume: 0.22 });
        }
      }
    } else if (this.distance >= this.goalDistance) {
      if (this.level) this.clearLevel();
      else this.finish(true);
    }
  }

  nearestSurfaceY(up) {
    const player = this.player;
    const r = player.radius;
    let best = up ? 0 : this.groundY;
    for (const item of this.items) {
      if (item.kind !== 'rock' && item.kind !== 'ceilrock' && item.kind !== 'ledge') continue;
      const rect = rushItemRect(item, this.groundY);
      if (player.x + r < rect.x || player.x - r > rect.x + rect.w) continue;
      if (up) {
        const bottom = rect.y + rect.h;
        if (bottom <= player.y - r + 1 && bottom > best) best = bottom;
      } else {
        const top = rect.y;
        if (top >= player.y + r - 1 && top < best) best = top;
      }
    }
    return best;
  }

  flipGravity(snap) {
    this.gravityUp = !this.gravityUp;
    const player = this.player;
    const fromY = player.y;
    if (snap) {
      const surface = this.nearestSurfaceY(this.gravityUp);
      player.y = this.gravityUp ? surface + player.radius : surface - player.radius;
    }
    player.vy = 0;
    this.flash = 0.25;
    this.game.audio.tone({ freq: this.gravityUp ? 520 : 260, endFreq: this.gravityUp ? 780 : 180, type: 'square', duration: 0.1, volume: 0.16 });
    const toY = player.y;
    const steps = Math.max(2, Math.min(16, Math.round(Math.abs(toY - fromY) / 26)));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const y = fromY + (toY - fromY) * t;
      this.particles.burst(player.x + rand(-9, 9), y, {
        count: 2,
        speed: 46,
        life: 0.45 + t * 0.35,
        size: 3.2,
        colors: ['#cfefff', '#8fd0ef', '#ffffff'],
        buoyancy: -34,
        drag: 3.2,
      });
    }
    this.particles.burst(player.x, player.y, {
      count: 8,
      speed: 140,
      life: 0.4,
      colors: ['#ffffff', '#8fd0ef'],
      buoyancy: this.gravityUp ? 30 : -30,
    });
  }

  curveGravity() {
    const oldUp = this.gravityUp;
    this.flipGravity(false);
    if (this.player) {
      this.player.vy = REEF_RUSH.jump * 0.6 * (oldUp ? -1 : 1);
      this.player.onGround = false;
    }
  }

  applyFormSize() {
    if (!this.player) return;
    const base = this.baseRadius ?? this.player.radius;
    this.player.radius = this.form === 'eel' ? base * 0.6 : base;
  }

  enterPortal(item) {
    if (this.form === item.form) return;
    this.form = item.form;
    this.gravityUp = false;
    this.dartTap = 0;
    this.robotCharge = 0;
    this.shrimpHold = 0;
    this.shrimpBoosting = false;
    this.nautilusTilt = 0;
    this.nautilusJet = 0;
    this.nautilusJetDir = 1;
    this.nautilusWaveSense = 0;
    this.nautilusWavePhase = 0;
    this.nautilusClickEase = 0;
    this.subSpin = { top: 0, mid: 0, bot: 0 };
    this.subVel = { top: 0, bot: 0 };
    this.cubefishSpin = 0;
    this.cubefishTarget = 0;
    this.cubeGroundPrev = false;
    this.urchinSpin = 0;
    this.crabRun = 0;
    this.flash = 0.4;
    this.jumpBuffer = 0;
    this.jumpCooldown = 0;
    this.applyFormSize();
    const color = PORTAL_COLORS[item.form] ?? COLORS.bubble;
    this.game.audio.tone({ freq: 520, endFreq: 1040, type: 'triangle', duration: 0.2, volume: 0.2 });
    this.game.audio.tone({ freq: 780, endFreq: 1560, type: 'square', duration: 0.16, volume: 0.1, delay: 0.05 });
    this.particles.burst(this.player.x, this.player.y, {
      count: 16,
      speed: 220,
      life: 0.6,
      colors: [color, '#ffffff'],
      buoyancy: -20,
    });
  }

  clearLevel() {    const result = beatLevel(this.level);
    recordWin('reefrushlevel', { time: this.elapsed });
    this.game.changeScene('rushclear', {
      level: this.level.id,
      name: this.level.name,
      pearls: this.collected,
      time: this.elapsed,
      unlocked: result.unlocked,
      first: result.first,
    });
  }

  circleRect(circle, rect, pad = 0) {
    const cx = clamp(circle.x, rect.x + 3 - pad, rect.x + rect.w - 3 + pad);
    const cy = clamp(circle.y, rect.y + 3 - pad, rect.y + rect.h - 3 + pad);
    const dx = circle.x - cx;
    const dy = circle.y - cy;
    const r = circle.radius * 0.82;
    return dx * dx + dy * dy < r * r;
  }

  renderBackdrop(ctx) {
    for (const item of this.bg) {
      const x = item.x;
      if (x > this.scrollX + W + 120) break;
      if (x < this.scrollX - 120) continue;
      const baseY = this.groundY;
      if (item.kind === 'coral') {
        ctx.strokeStyle = 'rgba(90, 200, 190, 0.35)';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, baseY);
        ctx.quadraticCurveTo(x + 10, baseY - item.h * 0.6, x + 4, baseY - item.h);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(120, 230, 220, 0.28)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x + 14, baseY);
        ctx.quadraticCurveTo(x - 4, baseY - item.h * 0.5, x + 18, baseY - item.h * 0.8);
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(70, 150, 120, 0.3)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x, baseY);
        ctx.quadraticCurveTo(x - 12, baseY - item.h * 0.5, x + 6, baseY - item.h);
        ctx.stroke();
      }
    }
  }

  renderShell(ctx, rect, item) {
    this.drawConeShell(ctx, rect, true, item);
  }

  drawConeShell(ctx, rect, up, item = null) {
    const w = rect.w;
    const h = rect.h;
    const cx = rect.x + w / 2;
    const baseY = up ? rect.y + h : rect.y;
    const tipY = up ? rect.y : rect.y + h;
    const dir = up ? 1 : -1;
    const grad = ctx.createLinearGradient(rect.x, 0, rect.x + w, 0);
    grad.addColorStop(0, '#ffe0b6');
    grad.addColorStop(0.45, '#ffb27a');
    grad.addColorStop(1, '#c85f36');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(rect.x, baseY);
    ctx.quadraticCurveTo(rect.x + w * 0.16, lerp(baseY, tipY, 0.5), cx, tipY);
    ctx.quadraticCurveTo(rect.x + w * 0.84, lerp(baseY, tipY, 0.5), rect.x + w, baseY);
    ctx.quadraticCurveTo(cx, baseY - dir * Math.min(9, h * 0.14), rect.x, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 45, 18, 0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(140, 60, 30, 0.5)';
    ctx.lineWidth = Math.max(1.5, w * 0.035);
    const bands = 4;
    for (let i = 1; i <= bands; i += 1) {
      const t = i / (bands + 1);
      const by = lerp(baseY, tipY, t);
      const half = (w / 2) * (0.92 - t * 0.86) + w * 0.03;
      ctx.beginPath();
      ctx.moveTo(cx - half, by);
      ctx.quadraticCurveTo(cx, by + dir * h * 0.05, cx + half, by);
      ctx.stroke();
    }
    ctx.fillStyle = '#e7a074';
    ctx.beginPath();
    ctx.ellipse(cx, lerp(baseY, tipY, 0.9), w * 0.1, h * 0.055, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f6e2c4';
    ctx.beginPath();
    ctx.moveTo(rect.x + w * 0.16, baseY);
    ctx.quadraticCurveTo(cx, baseY + dir * h * 0.12, rect.x + w * 0.84, baseY);
    ctx.quadraticCurveTo(cx, baseY - dir * h * 0.03, rect.x + w * 0.16, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 45, 18, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(70, 30, 14, 0.5)';
    ctx.beginPath();
    ctx.moveTo(rect.x + w * 0.3, baseY);
    ctx.quadraticCurveTo(cx, baseY + dir * h * 0.08, rect.x + w * 0.7, baseY);
    ctx.quadraticCurveTo(cx, baseY + dir * h * 0.015, rect.x + w * 0.3, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(90, 40, 20, 0.3)';
    for (let i = 0; i < 3; i += 1) {
      const t = 0.26 + i * 0.17;
      const by = lerp(baseY, tipY, t);
      const half = (w / 2) * (0.9 - t * 0.8) + w * 0.04;
      ctx.beginPath();
      ctx.arc(cx - half * 0.55, by, Math.max(1.2, w * 0.04), 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + half * 0.55, by, Math.max(1.2, w * 0.04), 0, TAU);
      ctx.fill();
    }
    const holeY = baseY - dir * Math.min(3, h * 0.06);
    const holeRx = Math.max(6.4, w * 0.32);
    const holeRy = Math.max(4, w * 0.18);
    ctx.fillStyle = '#f6e2c4';
    ctx.strokeStyle = 'rgba(110, 45, 18, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, holeY, holeRx * 1.18, holeRy * 1.18, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(40, 16, 8, 0.9)';
    ctx.beginPath();
    ctx.ellipse(cx, holeY, holeRx, holeRy, 0, 0, TAU);
    ctx.fill();
    if (!item) return;
    const seed = Math.abs(item.x) + Math.abs(item.phase ?? 0) * 43;
    const period = 7 + ((seed * 0.371) % 5);
    const offset = (seed * 0.913) % period;
    const lt = (this.time + offset) % period;
    const duration = 1.9;
    if (lt > duration) return;
    const holdT = clamp(lt / duration, 0, 1);
    const open = 0.1 + 0.9 * Math.abs(Math.sin(holdT * Math.PI * 4));
    const crabY = holeY + w * 0.28;
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x - w, holeY, w * 4, w * 2);
    ctx.clip();
    drawHermitCrab(ctx, cx, crabY, w, open);
    ctx.restore();
  }

  renderSeaweed(ctx, rect, time) {
    const blades = 4;
    for (let i = 0; i < blades; i += 1) {
      const x = rect.x + (i + 0.5) * (rect.w / blades);
      const sway = Math.sin(time * 2 + i) * 4;
      ctx.strokeStyle = i % 2 === 0 ? '#2f7d4f' : '#3f9d63';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, rect.y + rect.h);
      ctx.quadraticCurveTo(x + sway, rect.y + rect.h * 0.4, x + sway * 1.5, rect.y);
      ctx.stroke();
    }
  }

  renderCeilingRock(ctx, rect) {
    const size = rect.w;
    const count = Math.max(1, Math.round(rect.h / (size * 0.85)));
    for (let i = 0; i < count; i += 1) {
      const y = rect.y + i * size * 0.85;
      fillRoundRect(ctx, rect.x, y, size, size * 0.85, 6, '#3f4f5e');
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(rect.x + 4, y + size * 0.85 - 8, size - 8, 4);
      ctx.strokeStyle = 'rgba(20, 30, 40, 0.8)';
      ctx.lineWidth = 2;
      strokeRoundRect(ctx, rect.x, y, size, size * 0.85, 6, 'rgba(20, 30, 40, 0.8)', 2);
    }
  }

  renderGravityBubble(ctx, rect, item) {
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    const r = rect.w / 2;
    const pulse = 1 + Math.sin(this.time * 4 + item.x) * 0.06;
    const green = item.tint === 'green';
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = green ? '#7cff6a' : '#a078ff';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.35, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = green ? 'rgba(124, 255, 106, 0.28)' : 'rgba(160, 120, 255, 0.28)';
    ctx.beginPath();
    ctx.arc(cx, cy, r * pulse, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = green ? '#c8ffc0' : '#c9a6ff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.strokeStyle = green ? '#f0fff0' : '#eae0ff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.42);
    ctx.lineTo(cx, cy + r * 0.42);
    ctx.moveTo(cx - r * 0.28, cy - r * 0.16);
    ctx.lineTo(cx, cy - r * 0.42);
    ctx.lineTo(cx + r * 0.28, cy - r * 0.16);
    ctx.moveTo(cx - r * 0.28, cy + r * 0.16);
    ctx.lineTo(cx, cy + r * 0.42);
    ctx.lineTo(cx + r * 0.28, cy + r * 0.16);
    ctx.stroke();
    ctx.restore();
  }

  renderFakeRock(ctx, rect, ceiling) {
    const size = rect.w;
    const count = Math.max(1, Math.round(rect.h / (size * 0.85)));
    ctx.save();
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < count; i += 1) {
      const y = rect.y + i * size * 0.85;
      fillRoundRect(ctx, rect.x, y, size, size * 0.85, 6, ceiling ? '#27333d' : '#2f3b46');
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fillRect(rect.x + 4, y + 4, size - 8, 3);
    }
    ctx.restore();
    ctx.save();
    ctx.setLineDash([6, 4]);
    for (let i = 0; i < count; i += 1) {
      const y = rect.y + i * size * 0.85;
      strokeRoundRect(ctx, rect.x, y, size, size * 0.85, 6, 'rgba(207, 239, 255, 0.7)', 2);
    }
    ctx.restore();
  }

  renderLedge(ctx, rect) {
    fillRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 5, '#5a6b7c');
    strokeRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 5, 'rgba(20, 30, 40, 0.85)', 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(rect.x + 3, rect.y + 3, rect.w - 6, 3);
  }

  renderSlope(ctx, rect, up) {
    const base = rect.y + rect.h;
    ctx.beginPath();
    if (up) {
      ctx.moveTo(rect.x, base);
      ctx.lineTo(rect.x + rect.w, rect.y);
      ctx.lineTo(rect.x + rect.w, base);
    } else {
      ctx.moveTo(rect.x, rect.y);
      ctx.lineTo(rect.x + rect.w, base);
      ctx.lineTo(rect.x, base);
    }
    ctx.closePath();
    ctx.fillStyle = '#55697a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 30, 40, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (up) {
      ctx.moveTo(rect.x + 4, base - 2);
      ctx.lineTo(rect.x + rect.w - 4, rect.y + 2);
    } else {
      ctx.moveTo(rect.x + 4, rect.y + 2);
      ctx.lineTo(rect.x + rect.w - 4, base - 2);
    }
    ctx.stroke();
  }

  renderThrustPad(ctx, rect, up, gravity = false, tint = null) {
    const w = rect.w;
    const h = rect.h;
    let face = gravity ? (up ? '#7a4fd6' : '#5f3aa8') : up ? '#3f8fb5' : '#2f6f8f';
    if (!gravity && tint === 'red') face = up ? '#c9302a' : '#9c2420';
    else if (!gravity && tint === 'pink') face = up ? '#e06fa8' : '#b25584';
    ctx.save();
    fillRoundRect(ctx, rect.x, rect.y, w, h, Math.min(8, h / 2), face);
    strokeRoundRect(ctx, rect.x, rect.y, w, h, Math.min(8, h / 2), '#eaf6ff', 2);
    const cx = rect.x + w / 2;
    const dir = up ? -1 : 1;
    const baseY = up ? rect.y + h * 0.78 : rect.y + h * 0.22;
    ctx.strokeStyle = '#eaf6ff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.22, baseY);
    ctx.lineTo(cx, baseY + dir * h * 0.5);
    ctx.lineTo(cx + w * 0.22, baseY);
    ctx.stroke();
    if (gravity) {
      ctx.beginPath();
      ctx.moveTo(cx, rect.y + h * 0.5 - h * 0.22);
      ctx.lineTo(cx, rect.y + h * 0.5 + h * 0.22);
      ctx.stroke();
    }
    ctx.restore();
  }

  renderCeilingShell(ctx, rect, item) {
    this.drawConeShell(ctx, rect, false, item);
  }

  renderCeilingWeed(ctx, rect, time) {
    const blades = 4;
    for (let i = 0; i < blades; i += 1) {
      const x = rect.x + (i + 0.5) * (rect.w / blades);
      const sway = Math.sin(time * 2 + i) * 4;
      ctx.strokeStyle = i % 2 === 0 ? '#2f7d4f' : '#3f9d63';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, rect.y);
      ctx.quadraticCurveTo(x + sway, rect.y + rect.h * 0.6, x + sway * 1.5, rect.y + rect.h);
      ctx.stroke();
    }
  }

  renderRock(ctx, rect) {
    const size = rect.w;
    const count = Math.max(1, Math.round(rect.h / (size * 0.85)));
    for (let i = 0; i < count; i += 1) {
      const y = rect.y + i * size * 0.85;
      fillRoundRect(ctx, rect.x, y, size, size * 0.85, 6, '#4a5b6b');
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(rect.x + 4, y + 4, size - 8, 4);
      ctx.strokeStyle = 'rgba(20, 30, 40, 0.8)';
      ctx.lineWidth = 2;
      strokeRoundRect(ctx, rect.x, y, size, size * 0.85, 6, 'rgba(20, 30, 40, 0.8)', 2);
    }
  }

  renderItem(ctx, item) {
    const rect = rushItemRect(item, this.groundY);
    if (rect.x + rect.w < this.scrollX - 80 || rect.x > this.scrollX + W + 80) return;
    switch (item.kind) {
      case 'shell':
        this.renderShell(ctx, rect, item);
        break;
      case 'bobbit':
        drawBobbit(ctx, rect, this.time, item.x);
        break;
      case 'seaweed':
        this.renderSeaweed(ctx, rect, this.time);
        break;
      case 'ceilshell':
        this.renderCeilingShell(ctx, rect, item);
        break;
      case 'ceilweed':
        this.renderCeilingWeed(ctx, rect, this.time);
        break;
      case 'rock':
        this.renderRock(ctx, rect);
        break;
      case 'ceilrock':
        this.renderCeilingRock(ctx, rect);
        break;
      case 'fakerock':
        this.renderFakeRock(ctx, rect, false);
        break;
      case 'ceilfakerock':
        this.renderFakeRock(ctx, rect, true);
        break;
      case 'bubble':
        this.renderBubble(ctx, rect, item);
        break;
      case 'gravity':
        this.renderGravityBubble(ctx, rect, item);
        break;
      case 'gravpad':
        this.renderThrustPad(ctx, rect, true, true);
        break;
      case 'ceilgravpad':
        this.renderThrustPad(ctx, rect, false, true);
        break;
      case 'pad':
        this.renderThrustPad(ctx, rect, true, false, item.tint ?? null);
        break;
      case 'ceilpad':
        this.renderThrustPad(ctx, rect, false, false, item.tint ?? null);
        break;
      case 'ledge':
        this.renderLedge(ctx, rect);
        break;
      case 'slopeup':
      case 'slopedown':
        this.renderSlope(ctx, rect, item.kind === 'slopeup');
        break;
      case 'portal':
        this.renderPortal(ctx, rect, item);
        break;
      case 'gravup':
        this.renderGravityPortal(ctx, rect, true);
        break;
      case 'gravdown':
        this.renderGravityPortal(ctx, rect, false);
        break;
      case 'current':
        this.renderCurrent(ctx, rect);
        break;
      case 'launchcurrent':
        this.renderLaunchCurrent(ctx, rect, false);
        break;
      case 'ceillaunchcurrent':
        this.renderLaunchCurrent(ctx, rect, true);
        break;
      case 'calmwater':
      case 'choppywater':
      case 'frenzywater':
        this.renderSpeedWater(ctx, rect, item.kind);
        break;
      default:
        break;
    }
  }

  renderBubble(ctx, rect, item) {
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    const r = rect.w / 2;
    const pulse = 1 + Math.sin(this.time * 4 + item.x) * 0.06;
    const tint = item.tint ?? null;
    const scheme = {
      black: { glow: '#3a3a44', fill: 'rgba(20, 20, 26, 0.7)', stroke: '#9a9aad', arrow: '#ececf2' },
      red: { glow: '#ff5347', fill: 'rgba(255, 83, 71, 0.3)', stroke: '#ffb3ad', arrow: '#fff2f0' },
      pink: { glow: '#ff8ac2', fill: 'rgba(255, 138, 194, 0.3)', stroke: '#ffd9ec', arrow: '#fff2f8' },
    }[tint] ?? { glow: '#8fd0ef', fill: 'rgba(143, 208, 239, 0.25)', stroke: '#cfefff', arrow: '#eaf6ff' };
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = scheme.glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.35, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = scheme.fill;
    ctx.beginPath();
    ctx.arc(cx, cy, r * pulse, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = scheme.stroke;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    if (tint !== 'black') {
      ctx.beginPath();
      ctx.arc(cx - r * 0.32, cy - r * 0.34, r * 0.2, 0, TAU);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fill();
    }
    ctx.strokeStyle = scheme.arrow;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    const dir = tint === 'black' ? 1 : -1;
    const reach = tint === 'red' ? 0.46 : tint === 'pink' ? 0.26 : 0.35;
    const tipY = cy + dir * r * reach;
    const backY = cy - dir * r * reach;
    ctx.beginPath();
    ctx.moveTo(cx, backY);
    ctx.lineTo(cx, tipY);
    ctx.moveTo(cx - r * 0.3, tipY - dir * r * 0.3);
    ctx.lineTo(cx, tipY);
    ctx.lineTo(cx + r * 0.3, tipY - dir * r * 0.3);
    ctx.stroke();
    ctx.restore();
  }

  renderGravityPortal(ctx, rect, up) {
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    const rx = rect.w / 2;
    const ry = rect.h / 2;
    const color = up ? '#b07bff' : '#63e6ff';
    const pulse = 0.6 + 0.4 * Math.sin(this.time * 4);
    ctx.save();
    ctx.globalAlpha = 0.3 * pulse;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 1.25, ry * 1.15, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(4, 16, 24, 0.85)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.72, ry * 0.8, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.72, ry * 0.8, 0, 0, TAU);
    ctx.stroke();
    const dir = up ? -1 : 1;
    ctx.strokeStyle = '#eae0ff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy - dir * ry * 0.35);
    ctx.lineTo(cx, cy + dir * ry * 0.35);
    ctx.moveTo(cx - rx * 0.22, cy + dir * ry * 0.12);
    ctx.lineTo(cx, cy + dir * ry * 0.35);
    ctx.lineTo(cx + rx * 0.22, cy + dir * ry * 0.12);
    ctx.stroke();
    ctx.restore();
  }

  renderCurrent(ctx, rect) {
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    const w = rect.w * 0.58;
    const h = rect.h * 0.26;
    ctx.save();
    ctx.fillStyle = 'rgba(120, 220, 230, 0.2)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, w, h, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(190, 240, 250, 0.75)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    const shift = ((this.time * 140) % 16) - 8;
    for (let k = -1; k <= 1; k += 1) {
      const y = cy + k * h * 0.55;
      const x0 = cx - w + shift;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + w * 0.85, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  renderLaunchCurrent(ctx, rect, ceiling) {
    const cx = rect.x + rect.w / 2;
    const baseY = ceiling ? rect.y : rect.y + rect.h;
    const r = rect.w * 0.5;
    const half = ceiling ? [0, Math.PI] : [Math.PI, TAU];
    const dir = ceiling ? 1 : -1;
    ctx.save();
    ctx.fillStyle = 'rgba(150, 120, 255, 0.22)';
    ctx.beginPath();
    ctx.arc(cx, baseY, r, half[0], half[1]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(210, 190, 255, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, baseY, r, half[0], half[1]);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(235, 225, 255, 0.95)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k += 1) {
      const off = ((this.time * 70 + k * 16) % (r * 0.9)) + r * 0.1;
      const y = baseY + dir * off;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.45, y + dir * 7);
      ctx.lineTo(cx, y);
      ctx.lineTo(cx + r * 0.45, y + dir * 7);
      ctx.stroke();
    }
    ctx.restore();
  }

  renderSpeedWater(ctx, rect, kind) {
    const calm = kind === 'calmwater';
    const frenzy = kind === 'frenzywater';
    const color = calm ? '#5a9be0' : frenzy ? '#ffd166' : '#4fd0c0';
    const fill = calm ? 'rgba(70, 130, 200, 0.13)' : frenzy ? 'rgba(255, 209, 102, 0.16)' : 'rgba(80, 210, 190, 0.14)';
    const flow = calm ? 60 : frenzy ? 420 : 190;
    ctx.save();
    ctx.fillStyle = fill;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    const rows = 10;
    for (let r = 0; r < rows; r += 1) {
      const y = rect.y + (r + 0.5) * (rect.h / rows);
      const shift = ((this.time * flow + r * 30) % 52) - 52;
      for (let x = rect.x + shift; x < rect.x + rect.w; x += 52) {
        const x0 = Math.max(rect.x, x);
        const x1 = Math.min(rect.x + rect.w, x + 28);
        if (x1 <= x0) continue;
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.lineTo(x1, y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  renderPortal(ctx, rect, item) {
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    const rx = rect.w / 2;
    const ry = rect.h / 2;
    const color = PORTAL_COLORS[item.form] ?? COLORS.bubble;
    const pulse = 0.6 + 0.4 * Math.sin(this.time * 4);
    ctx.save();
    ctx.globalAlpha = 0.3 * pulse;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 1.25, ry * 1.15, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(4, 16, 24, 0.85)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.72, ry * 0.8, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.72, ry * 0.8, 0, 0, TAU);
    ctx.stroke();
    if (item.form === 'stingray') {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.7, ry * 0.78, 0, 0, TAU);
      ctx.clip();
      ctx.translate(cx, cy);
      drawLeafRay(ctx, rect.w * 0.3, this.time, {
        bodyColor: SPOTTED_RAY.body ?? COLORS.stingray,
        tailColor: SPOTTED_RAY.tail ?? COLORS.stingray,
      });
      ctx.restore();
    } else {
      drawText(ctx, String(item.form).toUpperCase(), cx, cy, { size: 11, color });
    }
    ctx.restore();
  }

  renderEelPlayer(ctx, p, r) {
    const trail =
      this.dartTrail.length >= 2
        ? this.dartTrail
        : [
            { x: p.x + 2, y: p.y },
            { x: p.x - 8, y: p.y },
          ];
    const radius = (this.baseRadius ?? r) * 0.62;
    paintMorayTrail(ctx, radius, trail, ZIP_EEL_PALETTE);
    const head = trail[0];
    const next = trail[1];
    const heading = Math.atan2(head.y - next.y, head.x - next.x);
    ctx.save();
    ctx.translate(head.x, head.y);
    ctx.rotate(heading);
    drawZipEelHead(ctx, radius, 1);
    ctx.restore();
  }

  renderPlayer(ctx) {
    const p = this.player;
    const r = p.radius;
    const base = this.baseRadius ?? r;
    if (this.form === 'eel') {
      if (this.formSkins.eel === 'loosejaw') {
        const trail = this.dartTrail.length >= 2
          ? this.dartTrail
          : [
              { x: p.x + 2, y: p.y },
              { x: p.x - 8, y: p.y },
            ];
        const bodyR = base * 0.62;
        paintMorayTrail(ctx, bodyR, trail, LOOSEJAW_TRAIL_PALETTE);
        ctx.save();
        for (let i = 1; i < trail.length - 1; i += 2) {
          const point = trail[i];
          const before = trail[i - 1];
          const after = trail[i + 1];
          let tangentX = before.x - after.x;
          let tangentY = before.y - after.y;
          const len = Math.hypot(tangentX, tangentY) || 1;
          tangentX /= len;
          tangentY /= len;
          const nx = -tangentY;
          const ny = tangentX;
          const t = 1 - i / (trail.length - 1);
          const w = bodyR * (0.16 + 0.84 * Math.pow(t, 0.8));
          ctx.fillStyle = 'rgba(150, 230, 255, 0.85)';
          for (let row = -1; row <= 1; row += 1) {
            const off = row * w * 0.8;
            ctx.beginPath();
            ctx.arc(point.x + nx * off, point.y + ny * off, Math.max(0.9, bodyR * 0.09), 0, TAU);
            ctx.fill();
          }
        }
        ctx.restore();
        const head = trail[0];
        const next = trail[1];
        const heading = Math.atan2(head.y - next.y, head.x - next.x);
        ctx.save();
        ctx.translate(head.x, head.y);
        ctx.rotate(heading);
        drawLoosejawHead(ctx, base * 0.9, { age: this.time });
        ctx.restore();
        return;
      }
      const eelSkin = this.formSkins.eel ?? 'default';
      if (eelSkin === 'chevrongeel' || eelSkin === 'zigzageel' || eelSkin === 'magneteel') {
        const trail = this.dartTrail.length >= 2
          ? this.dartTrail
          : [
              { x: p.x + 2, y: p.y },
              { x: p.x - 8, y: p.y },
            ];
        drawRushEel(ctx, eelSkin, (this.baseRadius ?? r) * 0.62, trail, this.time);
        return;
      }
      this.renderEelPlayer(ctx, p, r);
      return;
    }
    const color = PORTAL_COLORS[this.form] ?? '#63e6ff';

    ctx.save();
    ctx.translate(p.x, p.y);
    const cubeSkin = this.form === 'fish' && this.sacaSkin && this.sacaSkin.key === 'cubefish';
    const tilt = this.form === 'nautilus' ? this.nautilusTilt ?? 0 : cubeSkin ? 0 : clamp(p.vy / 1100, -0.6, 0.6);
    ctx.rotate(tilt);
    if (this.gravityUp && this.form !== 'crab' && this.form !== 'urchin' && this.form !== 'nautilus') ctx.scale(1, -1);
    if (this.form === 'stingray') {
      if (this.formSkins.stingray === 'dolphin') {
        drawDolphinBody(ctx, r * 1.1, { age: this.time });
      } else if (this.formSkins.stingray === 'shipray') {
        drawShipray(ctx, r * 0.95, { age: this.time });
      } else if (this.formSkins.stingray === 'sauceray') {
        drawSaucerRay(ctx, r * 0.95, { age: this.time });
      } else if (this.formSkins.stingray === 'ringray') {
        drawRingRay(ctx, r * 0.95, { age: this.time });
      } else if (this.formSkins.stingray === 'anchorray') {
        drawAnchorRay(ctx, r * 0.95, { age: this.time });
      } else {
        drawLeafRay(ctx, r * 0.85, this.time, {
          bodyColor: SPOTTED_RAY.body ?? COLORS.stingray,
          tailColor: SPOTTED_RAY.tail ?? COLORS.stingray,
          eyeColor: '#10233a',
        });
      }
    } else if (this.form === 'cuttlefish') {
      const cuttleSkin = this.formSkins.cuttlefish ?? 'default';
      if (cuttleSkin === 'cluster' || cuttleSkin === 'tilecuttle' || cuttleSkin === 'prismcuttle') {
        drawCuttleSkin(ctx, cuttleSkin, r * 1.05, { age: this.time });
      } else {
        drawCuttlefishBody(ctx, r * 1.15, { age: this.time, camo: 0, splay: 0.35, strike: 0 });
      }
    } else if (this.form === 'nautilus') {
      if (this.formSkins.nautilus === 'ammonite') {
        drawAmmonite(ctx, r * 0.95, { age: this.time });
      } else if (this.formSkins.nautilus === 'hydroswing') {
        drawSubmarine(ctx, r * 0.95, this.subSpin ?? { top: 0, mid: 0, bot: 0 }, this.time);
      } else if (this.formSkins.nautilus === 'swingblockter') {
        drawSwingBlockter(ctx, r * 0.95, this.subSpin ?? { top: 0, mid: 0, bot: 0 }, this.time, {
          mid: 1,
          top: clamp((this.subVel?.top ?? 0) / 16, 0, 1),
          bottom: clamp((this.subVel?.bot ?? 0) / 16, 0, 1),
        });
      } else if (this.formSkins.nautilus === 'swingpolycopter') {
        drawSwingPolycopter(ctx, r * 0.95, this.subSpin ?? { top: 0, mid: 0, bot: 0 }, this.time, {
          mid: 1,
          top: clamp((this.subVel?.top ?? 0) / 16, 0, 1),
          bottom: clamp((this.subVel?.bot ?? 0) / 16, 0, 1),
        });
      } else if (this.formSkins.nautilus === 'pendulum') {
        drawPendulumNautilus(ctx, r * 0.95, 0, this.time);
      } else if (this.formSkins.nautilus === 'pocketrocket') {
        drawPocketRocket(ctx, r * 0.95, 0, this.time);
      } else if (this.formSkins.nautilus === 'spool') {
        drawSpoolNautilus(ctx, r * 0.95, 0, this.time);
      } else {
        drawNautilusBody(ctx, r * 0.95, { age: this.time, natural: true, jet: { strength: this.nautilusJet, dir: this.nautilusJetDir } });
      }
    } else if (this.form === 'shrimp') {
      const shrimpSkin = this.formSkins.shrimp ?? 'default';
      if (shrimpSkin === 'robotshrimp' || shrimpSkin === 'pistonshrimp' || shrimpSkin === 'wrenchshrimp') {
        drawShrimpSkin(ctx, shrimpSkin, r * 0.95, { age: this.time, swim: Boolean(this.heldJump) });
      } else {
        drawMantisShrimpBody(ctx, r * 0.95, { armPhase: this.time * 8, swim: Boolean(this.heldJump) });
      }
      if (this.robotCharge > 0.05) {
        ctx.save();
        ctx.globalAlpha = 0.35 + this.robotCharge * 0.4;
        ctx.strokeStyle = '#ffb27a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r * (1.05 + this.robotCharge * 0.5), 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
    } else if (this.form === 'crab' || this.form === 'urchin') {
      if (this.form === 'urchin') ctx.rotate(this.urchinSpin ?? 0);
      const flip = this.gravityUp ? -1 : 1;
      if (this.form === 'crab') ctx.scale(0.78, flip * 0.78);
      else ctx.scale(flip * 0.78, flip * 0.78);
      if (this.form === 'crab') {
        const run = this.crabRun ?? 0;
        const crabSkin = this.formSkins.crab ?? 'default';
        if (crabSkin === 'spidercrab' || crabSkin === 'rotorcrab' || crabSkin === 'springcrab' || crabSkin === 'mecharachnid') {
          drawCrabSkin(ctx, crabSkin, r, { run, tuck: p.onGround ? 1 : 0.5 });
        } else {
        ctx.fillStyle = '#d96448';
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.22, r * 0.72, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#2a120c';
        ctx.lineWidth = Math.max(2, r * 0.09);
        ctx.stroke();
        const legR = r * 0.13;
        const tuck = p.onGround ? 1 : 0.5;
        const footLimit = p.radius / 0.78;
        const restHeadTop = r * 0.2;
        const legLen = footLimit - (restHeadTop + legR);
        for (const side of [-1, 1]) {
          for (let i = 0; i < 2; i += 1) {
            const baseX = side * r * (0.4 + i * 0.52);
            const phase = run + i * (side > 0 ? Math.PI : 0) + (side > 0 ? Math.PI * 0.5 : 0);
            const dx = -Math.cos(phase) * r * 0.22 * tuck;
            const lift = Math.max(0, Math.sin(phase)) * r * 0.22 * tuck + (1 - tuck) * r * 0.5;
            const headX = baseX + dx;
            const headY = restHeadTop + legR - lift;
            const tipX = headX;
            const tipY = headY + legLen;
            ctx.beginPath();
            ctx.moveTo(tipX, tipY);
            ctx.lineTo(headX - legR, headY);
            ctx.arc(headX, headY, legR, Math.PI, 0, false);
            ctx.lineTo(tipX, tipY);
            ctx.closePath();
            ctx.fillStyle = '#b8543a';
            ctx.fill();
            ctx.strokeStyle = '#2a120c';
            ctx.lineWidth = r * 0.05;
            ctx.stroke();
          }
        }
        for (const side of [-1, 1]) {
          const bob = Math.sin(run + (side > 0 ? 1 : 0)) * r * 0.08;
          const cx = side * r * 1.5;
          const cy = r * 0.7 + bob;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(side * r * 0.7, r * 0.2);
          ctx.lineTo(cx, cy);
          ctx.strokeStyle = '#2a120c';
          ctx.lineWidth = r * 0.2;
          ctx.stroke();
          ctx.strokeStyle = '#d96448';
          ctx.lineWidth = r * 0.12;
          ctx.stroke();
          const ang = Math.atan2(cy - r * 0.2, cx - side * r * 0.7);
          ctx.fillStyle = '#d96448';
          ctx.strokeStyle = '#2a120c';
          ctx.lineWidth = r * 0.05;
          for (const spread of [-0.5, 0.5]) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(ang + spread);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(r * 0.25, -r * 0.16, r * 0.5, 0);
            ctx.quadraticCurveTo(r * 0.25, r * 0.16, 0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }
        for (const side of [-1, 1]) {
          const baseX = r * 0.85;
          const baseY = -r * 0.3 + side * r * 0.16;
          const eyeX = r * 1.25;
          const eyeY = -r * 0.72 + side * r * 0.2;
          ctx.beginPath();
          ctx.moveTo(baseX, baseY);
          ctx.quadraticCurveTo(r * 1.1, -r * 0.55, eyeX, eyeY);
          ctx.strokeStyle = '#2a120c';
          ctx.lineWidth = r * 0.16;
          ctx.stroke();
          ctx.strokeStyle = '#d96448';
          ctx.lineWidth = r * 0.08;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(eyeX, eyeY, r * 0.17, 0, TAU);
          ctx.fillStyle = '#d96448';
          ctx.fill();
          ctx.strokeStyle = '#2a120c';
          ctx.lineWidth = r * 0.07;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(eyeX, eyeY, r * 0.09, 0, TAU);
          ctx.fillStyle = '#20140c';
          ctx.fill();
        }
        }
      } else if (this.formSkins.urchin === 'sawblade' || this.formSkins.urchin === 'starurchin' || this.formSkins.urchin === 'mineurchin' || this.formSkins.urchin === 'crownurchin') {
        drawUrchinSkin(ctx, this.formSkins.urchin, r, { age: this.time });
      } else if (this.formSkins.urchin === 'puffer') {
        drawPufferBody(ctx, r * 1.15, { age: this.time });
      } else {
        for (let i = 0; i < 12; i += 1) {
          const a = (i / 12) * TAU;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5);
          ctx.lineTo(Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.4);
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#1c1226';
          ctx.lineWidth = r * 0.18;
          ctx.stroke();
          ctx.strokeStyle = '#3a2b46';
          ctx.lineWidth = r * 0.1;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, TAU);
        ctx.fillStyle = '#7a5b96';
        ctx.fill();
        ctx.strokeStyle = '#2a1a33';
        ctx.lineWidth = Math.max(2, r * 0.1);
        ctx.stroke();
      }
    } else if (this.form === 'jelly') {
      const jellySkin = this.formSkins.jelly ?? 'default';
      ctx.scale(0.78, 0.78);
      if (jellySkin === 'balljelly' || jellySkin === 'domejelly' || jellySkin === 'orbjelly') {
        drawJellySkin(ctx, jellySkin, r, { age: this.time });
      } else {
        const pulse = 1 + Math.sin(this.time * 5) * 0.1;
        ctx.fillStyle = 'rgba(201, 166, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(0, -r * 0.2, r * 1.2 * pulse, Math.PI, TAU);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#c9a6ff';
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i += 1) {
          const x = -r * 0.8 + i * r * 0.55;
          ctx.beginPath();
          ctx.moveTo(x, r * 0.1);
          ctx.quadraticCurveTo(x + Math.sin(this.time * 6 + i) * 4, r * 0.8, x, r * 1.2);
          ctx.stroke();
        }
      }
    } else if (this.sacaSkin && this.sacaSkin.key === 'dartfish') {
      drawDartfish(ctx, r, {
        age: this.time,
        body: this.sacaSkin.body,
        accent: this.sacaSkin.accent,
        belly: this.sacaSkin.belly,
      });
    } else if (this.sacaSkin && this.sacaSkin.key === 'beadfish') {
      drawBeadfish(ctx, r, {
        age: this.time,
        body: this.sacaSkin.body,
        accent: this.sacaSkin.accent,
        belly: this.sacaSkin.belly,
      });
    } else if (this.sacaSkin && this.sacaSkin.key === 'checkerfish') {
      drawCheckerfish(ctx, r, {
        age: this.time,
        body: this.sacaSkin.body,
        accent: this.sacaSkin.accent,
        belly: this.sacaSkin.belly,
      });
    } else if (this.sacaSkin && this.sacaSkin.key === 'boxfish') {
      drawBoxfish(ctx, r, {
        age: this.time,
        body: this.sacaSkin.body,
        accent: this.sacaSkin.accent,
        spin: this.boxPropSpin ?? 0,
      });
    } else if (this.sacaSkin && this.sacaSkin.key === 'cubefish') {
      drawCubefish(ctx, r, {
        age: this.time,
        spin: this.cubefishSpin ?? 0,
        body: this.sacaSkin.body,
        accent: this.sacaSkin.accent,
        belly: this.sacaSkin.belly,
      });
    } else if (this.sacaSkin) {
      drawSacabambaspis(ctx, r, {
        age: this.time,
        body: this.sacaSkin.body,
        accent: this.sacaSkin.accent,
        belly: this.sacaSkin.belly,
      });
    } else {
      const rushColors = this.rushFishSkin && !this.rushFishSkin.rushScope ? this.rushFishSkin : null;
      ctx.fillStyle = rushColors?.accent ?? '#63e6ff';
      ctx.beginPath();
      ctx.moveTo(-r * 1.4, 0);
      ctx.lineTo(-r * 2.2, -r * 0.7);
      ctx.lineTo(-r * 2.2, r * 0.7);
      ctx.closePath();
      ctx.fill();
      const grad = ctx.createLinearGradient(-r, -r, r, r);
      grad.addColorStop(0, rushColors?.belly ?? '#baffff');
      grad.addColorStop(1, rushColors?.body ?? '#2aa7c9');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.25, r, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(10, 60, 80, 0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#0b1a2a';
      ctx.beginPath();
      ctx.arc(r * 0.55, -r * 0.2, r * 0.16, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(r * 0.6, -r * 0.28, r * 0.06, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 1.9, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  renderRound(ctx) {
    ctx.save();
    ctx.translate(-this.scrollX, 0);
    ctx.fillStyle = 'rgba(6, 26, 38, 0.9)';
    ctx.fillRect(this.scrollX, this.groundY, W, H - this.groundY);
    ctx.strokeStyle = 'rgba(120, 220, 230, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.scrollX, this.groundY);
    ctx.lineTo(this.scrollX + W, this.groundY);
    ctx.stroke();
    this.renderBackdrop(ctx);
    for (const item of this.items) {
      if (item.x > this.scrollX + W + 120) break;
      this.renderItem(ctx, item);
    }
    for (const pearl of this.pearls) {
      if (pearl.x > this.scrollX + W + 80) break;
      if (pearl.taken) continue;
      if (pearl.x < this.scrollX - 80) continue;
      const bob = Math.sin(this.time * 3 + pearl.phase) * 3;
      fillCircle(ctx, pearl.x, pearl.y + bob, REEF_RUSH.pearlRadius, 'rgba(255, 209, 102, 0.3)');
      fillCircle(ctx, pearl.x, pearl.y + bob, REEF_RUSH.pearlRadius - 3, COLORS.accent);
    }
    this.renderPlayer(ctx);
    this.particles.render(ctx);
    ctx.restore();
  }

  renderHud(ctx) {
    const title = this.level ? `REEF RUSH — ${this.level.name}` : this.course ? 'REEF RUSH — MY COURSE' : this.custom ? 'REEF RUSH — MY TRACK' : 'REEF RUSH';
    drawText(ctx, title, 40, 34, {
      size: title === 'REEF RUSH' ? 20 : 17,
      color: COLORS.text,
      align: 'left',
      glow: COLORS.bubble,
      glowBlur: 10,
    });
    const sub = this.custom
      ? `${this.composer.steps} STEPS · ${DIFFICULTY_NAMES[this.difficultyKey] ?? 'CHOPPY'}`
      : this.course
        ? `${this.rushCourse.items.length} BLOCKS · ${DIFFICULTY_NAMES[this.difficultyKey] ?? 'CHOPPY'}`
        : DIFFICULTY_NAMES[this.difficultyKey] ?? 'CHOPPY';
    drawText(ctx, sub, 40, 58, {
      size: 12,
      color: COLORS.textDim,
      align: 'left',
    });
    const ratio = clamp(this.distance / this.goalDistance, 0, 1);
    fillRoundRect(ctx, 40, 74, 260, 8, 4, 'rgba(4, 16, 29, 0.6)');
    fillRoundRect(ctx, 40, 74, 260 * ratio, 8, 4, COLORS.accent);
    const goalText = this.endless
      ? `${Math.round(this.distance)} M — ${this.bossesCleared} BOSS WAVES`
      : `${Math.round(this.distance)} M / ${Math.round(this.goalDistance)} M`;
    drawText(ctx, goalText, 40, 96, {
      size: 12,
      color: COLORS.textDim,
      align: 'left',
    });
    drawText(ctx, `MODE ${this.form.toUpperCase()}`, 40, 116, {
      size: 12,
      color: PORTAL_COLORS[this.form] ?? COLORS.bubble,
      align: 'left',
      glow: 'rgba(120, 220, 230, 0.35)',
      glowBlur: 8,
    });
    if (this.rushUnlock) {
      drawText(ctx, this.rushUnlock.text, 40, 138, {
        size: 13,
        color: COLORS.accent,
        align: 'left',
        glow: 'rgba(255, 209, 102, 0.6)',
        glowBlur: 12,
        alpha: Math.min(1, this.rushUnlock.timer),
      });
    }
    drawText(ctx, `PEARLS ${this.collected}`, W - 40, 34, {
      size: 16,
      color: COLORS.accent,
      align: 'right',
    });
    drawText(ctx, `CLICKS ${this.clicks ?? 0}`, W - 40, 80, {
      size: 13,
      color: COLORS.bubble,
      align: 'right',
    });
    drawText(ctx, `ATTEMPT ${this.attempts ?? 1}`, W - 40, 100, {
      size: 13,
      color: COLORS.accent,
      align: 'right',
    });
    const note = this.custom
      ? 'PLAYING YOUR SAVED SONG'
      : this.course
        ? 'RUNNING YOUR COURSE'
        : this.level
          ? this.level.blurb
          : `SEED ${this.seed}  ·  ${Math.round(this.speed)} M/S`;
    drawText(ctx, note, W - 40, 58, {
      size: 12,
      color: COLORS.textDim,
      align: 'right',
    });
    if (this.dying > 0) {
      drawText(ctx, 'CRUNCH!', this.player.x, this.player.y - 44, {
        size: 18,
        color: COLORS.danger,
        glow: 'rgba(255, 107, 129, 0.6)',
        glowBlur: 12,
      });
    }
    drawText(
      ctx,
      'LEFT-CLICK / SPACE — JUMP / HOLD TO FLY      PORTALS CHANGE YOUR MODE      LAND ON ROCKS — CLEAR THE HAZARDS',
      W / 2,
      H - 16,
      { size: 11, color: COLORS.textDim, alpha: 0.75 },
    );
  }

  resultsTitle() {
    if (this.level) return `REEF RUSH — ${this.level.name}`;
    if (this.course) return 'REEF RUSH — MY COURSE';
    return this.custom ? 'REEF RUSH — MY TRACK' : 'REEF RUSH';
  }

  recordMode() {
    if (this.level) return 'reefrushlevel';
    if (this.course) return 'reefrushcourse';
    if (this.endless) return 'reefrushEndless';
    return this.custom ? 'reefrushcustom' : 'reefrush';
  }

  resultsHeadline() {
    if (this.endless) return this.won ? 'ENDLESS SURVIVED!' : 'THE REEF NEVER ENDS';
    return this.won ? 'REEF CLEARED!' : 'WRECKED ON THE REEF';
  }

  resultsDetail() {
    const attempt = `ATTEMPT ${this.attempts ?? 1}`;
    if (this.endless) return `${Math.round(this.distance)} M — ${this.bossesCleared} BOSS WAVES — ${attempt}`;
    if (this.custom) return `${Math.round(this.distance)} M — ${this.collected} PEARLS — YOUR SONG — ${attempt}`;
    if (this.course) return `${Math.round(this.distance)} M — ${this.collected} PEARLS — YOUR COURSE — ${attempt}`;
    return `${Math.round(this.distance)} M — ${this.collected} PEARLS — SEED ${this.seed} — ${attempt}`;
  }

  finish(won) {
    if (this.fromBuilder) {
      this.phase = 'results';
      this.won = won;
      this.reward = 0;
      this.newRecord = null;
      this.resultsMenu.reset();
      return;
    }
    super.finish(won);
  }

  chooseResult(action) {
    if (action === 'builder') {
      this.game.audio.tone({ freq: 300, endFreq: 620, duration: 0.16, volume: 0.2 });
      this.game.changeScene('rushbuilder', { telemetry: this.telemetry });
      return;
    }
    super.chooseResult(action);
  }

  backScene() {
    return this.fromBuilder ? 'rushbuilder' : 'minigames';
  }
}