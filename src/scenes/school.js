import { rulesFor } from '../engine/difficulty.js';
import { MinigameScene } from '../engine/minigame.js';
import { SelectList } from '../engine/selectlist.js';
import { drawWater, drawText, fillRoundRect, strokeRoundRect } from '../engine/render.js';
import { resolveCircleRect } from '../engine/collision.js';
import { clamp, lerp, rand, TAU, distance } from '../engine/math.js';
import { ParticleSystem } from '../engine/particles.js';
import { loadJSON } from '../engine/storage.js';
import { shakeScale, flashScale } from '../engine/motion.js';
import { drawStingrayBody } from '../entities/stingray.js';
import {
  SCHOOL,
  SCHOOL_PALETTE,
  COLORS,
  SETTINGS_KEY,
  SHOP_KEY,
  LOGICAL_WIDTH,
  LOGICAL_HEIGHT,
} from '../config.js';

const W = LOGICAL_WIDTH;
const H = LOGICAL_HEIGHT;
const PITCH_X = SCHOOL.cellW + SCHOOL.wall;
const PITCH_Y = SCHOOL.cellH + SCHOOL.wall;
const WORLD_W = SCHOOL.cols * PITCH_X + SCHOOL.wall;
const WORLD_H = SCHOOL.rows * PITCH_Y + SCHOOL.wall;
const ROOMS = SCHOOL.cols * SCHOOL.rows;

const SCHOOL_LORE = [
  'THE REGISTER STILL LISTS CLASS 4B. NOBODY EVER SIGNED THEM OUT.',
  'A NOTE ON THE OFFICE DOOR: "IF YOU HEAR IT IN THE HALLS, DO NOT MOVE."',
  'THE FLOOD TOOK THE TOWN IN ONE NIGHT. THE SCHOOL NEVER EMPTIED.',
  'SCRATCHED INSIDE A LOCKER: "IT CANNOT SEE. IT ONLY SMELLS THE RUST."',
];

const CUTSCENE_CARDS = [
  'THE TOWN STOOD IN A SHALLOW VALLEY. THEN THE SKY BROKE OPEN.',
  'THE FLASH FLOOD CAME IN MINUTES — AND IT NEVER LEFT.',
  'YEARS LATER, THE FLOODED TOWN BELONGED TO THE FISH.',
  'BUT THEY KEPT CLEAR OF THE SCHOOL. SOMETHING ROAMS ITS HALLS.',
  'ONE CURIOUS FRESHWATER STINGRAY DECIDED TO SEE FOR ITSELF.',
];

function roomCenter(index) {
  const c = index % SCHOOL.cols;
  const r = Math.floor(index / SCHOOL.cols);
  return {
    x: SCHOOL.wall + c * PITCH_X + SCHOOL.cellW / 2,
    y: SCHOOL.wall + r * PITCH_Y + SCHOOL.cellH / 2,
  };
}

function roomRect(index) {
  const c = index % SCHOOL.cols;
  const r = Math.floor(index / SCHOOL.cols);
  return {
    x: SCHOOL.wall + c * PITCH_X,
    y: SCHOOL.wall + r * PITCH_Y,
    w: SCHOOL.cellW,
    h: SCHOOL.cellH,
  };
}

function buildWalls() {
  const walls = [];
  const { cols, rows, wall, door, cellW, cellH } = SCHOOL;
  for (let r = 0; r <= rows; r += 1) {
    const y = r * PITCH_Y;
    const thickness = wall;
    for (let c = 0; c < cols; c += 1) {
      const x = c * PITCH_X;
      if (r === 0 || r === rows) {
        walls.push({ x, y, w: PITCH_X, h: thickness });
        continue;
      }
      const half = PITCH_X / 2;
      walls.push({ x, y, w: half - door / 2, h: thickness });
      walls.push({ x: x + half + door / 2, y, w: half - door / 2, h: thickness });
    }
  }
  for (let c = 0; c <= cols; c += 1) {
    const x = c * PITCH_X;
    for (let r = 0; r < rows; r += 1) {
      const y = r * PITCH_Y;
      if (c === 0 || c === cols) {
        walls.push({ x, y, w: wall, h: PITCH_Y });
        continue;
      }
      const half = PITCH_Y / 2;
      walls.push({ x, y, w: wall, h: half - door / 2 });
      walls.push({ x, y: y + half + door / 2, w: wall, h: half - door / 2 });
    }
  }
  return walls;
}

export class SchoolScene extends MinigameScene {
  enter(params = {}) {
    this.time = 0;
    this.solo = Boolean(params.solo);
    this.difficultyKey = loadJSON(SETTINGS_KEY, {}).difficulty ?? 'normal';
    this.rules = rulesFor(this.difficultyKey);
    this.shop = loadJSON(SHOP_KEY, {});
    this.resultsMenu = new SelectList(
      [
        { label: 'SEARCH AGAIN', action: 'again' },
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
    this.resetRound();
  }

  resetRound() {
    this.startCutscene();
  }

  chooseResult(action) {
    this.game.audio.tone({ freq: 300, endFreq: 620, duration: 0.16, volume: 0.2 });
    if (action === 'again') this.resetRound();
    else if (action === 'tanks') this.game.changeScene('tanks');
    else this.game.changeScene('minigames');
  }

  backScene() {
    return 'tanks';
  }

  startCutscene() {
    this.phase = 'cutscene';
    this.view = 'hall';
    this.cutsceneTimer = 0;
    this.cutsceneEvents = new Set();
    this.won = false;
    this.reward = 0;
    this.elapsed = 0;
    this.flash = 0;
    this.shake = 0;
    this.rumble = 0;
    this.caughtCount = 0;
    this.notice = null;
    this.noticeTimer = 0;
    this.heartbeatTimer = 1;
    this.particles = new ParticleSystem();
    this.pendingHunt = false;
    this.hiding = false;
    this.aggro = false;
    this.buildRound();
    this.game.audio.tone({ freq: 58, endFreq: 26, type: 'sine', duration: 1.6, volume: 0.24 });
  }

  buildRound() {
    this.worldW = WORLD_W;
    this.worldH = WORLD_H;
    this.walls = buildWalls();
    this.rooms = Array.from({ length: ROOMS }, (_, index) => index);

    const spawn = roomCenter(0);
    this.player = {
      x: spawn.x - 60,
      y: spawn.y,
      vx: 0,
      vy: 0,
      radius: SCHOOL.playerRadius,
      facing: 1,
      heading: 0,
      tailPhase: 0,
    };
    this.spawnPoint = { x: spawn.x - 60, y: spawn.y };
    this.cameraX = clamp(this.player.x - W / 2, 0, WORLD_W - W);
    this.cameraY = clamp(this.player.y - H / 2, 0, WORLD_H - H);
    this.hallAnchor = { x: this.player.x, y: this.player.y };
    this.returnPoint = { x: this.player.x, y: this.player.y };

    this.lockers = [];
    this.doors = [];
    this._loreIndex = 0;
    let lockerId = 0;
    for (let index = 0; index < ROOMS; index += 1) {
      const rect = roomRect(index);
      for (let i = 0; i < SCHOOL.lockersPerRoom; i += 1) {
        const fx = i === 0 ? 0.24 : 0.76;
        const locker = {
          id: lockerId,
          room: index,
          x: rect.x + rect.w * fx,
          y: rect.y + 40,
          w: 48,
          h: 64,
          items: this.makeLockerItems(lockerId),
        };
        this.lockers.push(locker);
        lockerId += 1;
      }
      const door = {
        id: index,
        room: index,
        kind: SCHOOL.roomKinds[index % SCHOOL.roomKinds.length],
        x: rect.x + rect.w * 0.5,
        y: rect.y + 40,
        w: 84,
        h: 64,
        items: this.makeRoomItems(index),
      };
      this.doors.push(door);
    }

    const home = roomRect(0);
    this.exitDoor = {
      x: home.x + 12,
      y: home.y + home.h / 2 - 40,
      w: 60,
      h: 80,
      open: false,
    };

    this.shards = 0;
    this.keyshardsCollected = {};
    this.platesHeld = 0;
    this.loreFound = new Set();
    this.platesDropped = 0;
    this.keyBuilt = false;
    this.near = null;
    this.glimpses = [];
    this.ambientTimer = rand(SCHOOL.ambientMin, SCHOOL.ambientMax);
    this.glimpseTimer = rand(SCHOOL.glimpseMin, SCHOOL.glimpseMax);
    this.noise = 0;
    this.firstAggro = true;
    this.nearMiss = 0;
    this.monsterActive = false;

    this.lure = null;
    this.wanderTarget = roomCenter(ROOMS - 1);
    this.wanderTimer = rand(3, 6);
    this.huntTimer = 0;
    this.monster = {
      x: roomCenter(ROOMS - 1).x,
      y: roomCenter(ROOMS - 1).y,
      radius: SCHOOL.monsterRadius,
      facing: -1,
      heading: Math.PI,
      reveal: 0,
      tail: 0,
    };
    this.interiorMonster = { present: false, reveal: 0, x: W / 2, y: H + 80 };
    this.interior = null;
  }

  makeLockerItems(id) {
    const slug = id % 4;
    const plate = (seat) => ({ kind: 'plate', x: W * (seat === 0 ? 0.42 : 0.58), y: H * 0.38, w: 58, h: 54, taken: false });
    const lore = () => ({
      kind: 'lore',
      x: W * 0.5,
      y: H * 0.54,
      w: 58,
      h: 46,
      taken: false,
      text: this.nextLore(),
    });
    if (slug === 0) return [plate(0), plate(1)];
    if (slug === 1) return [lore()];
    if (slug === 2) return [plate(0)];
    return [lore(), plate(1)];
  }

  nextLore() {
    const text = SCHOOL_LORE[this._loreIndex % SCHOOL_LORE.length];
    this._loreIndex += 1;
    return text;
  }

  makeRoomItems(roomIndex) {
    if (SCHOOL.shardRooms.includes(roomIndex)) {
      return [{ kind: 'shard', x: W * 0.5, y: H * 0.4, w: 46, h: 56, taken: false }];
    }
    return [{ kind: 'lore', x: W * 0.5, y: H * 0.4, w: 60, h: 48, taken: false, text: this.nextLore() }];
  }

  setNotice(text) {
    this.notice = text;
    this.noticeTimer = 3.2;
  }

  updateCutscene(dt, input) {
    this.cutsceneTimer += dt;
    const t = this.cutsceneTimer;
    this.shake = Math.max(0, this.shake - dt * 1.5);
    if (t > 3.4 && t < 8 && !this.cutsceneEvents.has('flood')) {
      this.cutsceneEvents.add('flood');
      this.shake = 1;
      this.flash = 0.5;
      this.particles.burst(W / 2, H * 0.8, {
        count: 40,
        speed: 300,
        life: 1.1,
        colors: ['#7fb3b0', '#cfe8e2', '#ffffff'],
        buoyancy: -30,
      });
      this.game.audio.noise({ duration: 1.2, volume: 0.32, type: 'lowpass', filterFreq: 700, filterEnd: 90 });
      this.game.audio.tone({ freq: 48, endFreq: 24, type: 'sawtooth', duration: 1.4, volume: 0.34 });
    }
    if (t > 13 && !this.cutsceneEvents.has('rumble')) {
      this.cutsceneEvents.add('rumble');
      this.game.audio.tone({ freq: 52, endFreq: 28, type: 'sawtooth', duration: 1.8, volume: 0.3 });
    }
    if (t > 13 && t < 17) this.shake = Math.max(this.shake, 0.25 + 0.25 * Math.sin(this.time * 9));
    this.particles.update(dt);
    if (t > 0.25 && (input.wasPressed('confirm') || input.wasPressed('back'))) this.startPlay();
    else if (t >= SCHOOL.cutsceneDuration) this.startPlay();
  }

  startPlay() {
    if (this.phase === 'play') return;
    this.phase = 'play';
    this.view = 'hall';
    this.player.x = this.spawnPoint.x;
    this.player.y = this.spawnPoint.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.flash = 0;
    this.shake = 0;
    this.game.audio.tone({ freq: 300, endFreq: 90, type: 'triangle', duration: 0.5, volume: 0.2 });
  }

  updateCaught(dt) {
    this.caughtTimer -= dt;
    this.shake = Math.max(0, this.shake - dt * 0.8);
    if (this.caughtTimer <= 0) this.respawn();
  }

  respawn() {
    this.player.x = this.spawnPoint.x;
    this.player.y = this.spawnPoint.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.view = 'hall';
    this.hiding = false;
    this.interior = null;
    this.interiorMonster = { present: false, reveal: 0, x: W / 2, y: H + 80 };
    this.monster.x = roomCenter(ROOMS - 1).x;
    this.monster.y = roomCenter(ROOMS - 1).y;
    this.monster.reveal = 0;
    this.huntTimer = 0;
    this.lure = null;
    this.pendingHunt = false;
    this.aggro = false;
    this.monsterActive = this.keyBuilt;
    this.rumble = 0;
    this.flash = 0;
    this.shake = 0;
    this.phase = 'play';
    this.game.audio.tone({ freq: 320, endFreq: 640, type: 'triangle', duration: 0.3, volume: 0.22 });
  }

  catchPlayer() {
    if (this.phase !== 'play') return;
    this.phase = 'caught';
    this.caughtTimer = 1.7;
    this.caughtCount += 1;
    this.shake = 1;
    this.flash = 0.85;
    this.hiding = false;
    this.particles.burst(this.player.x, this.player.y, {
      count: 30,
      speed: 320,
      life: 0.9,
      colors: ['#123036', '#2b5a55', '#7fb3b0', '#ffffff'],
      buoyancy: -40,
    });
    this.game.audio.noise({ duration: 0.8, volume: 0.34, type: 'lowpass', filterFreq: 1200, filterEnd: 100 });
    this.game.audio.tone({ freq: 56, endFreq: 22, type: 'sawtooth', duration: 1.3, volume: 0.42 });
  }

  updateEscape(dt, input) {
    this.escapeTimer += dt;
    this.shake = Math.max(0, this.shake - dt * 1.4);
    this.flash = Math.max(0, this.flash - dt * 2);
    this.particles.update(dt);
    if (this.escapeTimer > 1.1 && !this.escapeBurst) {
      this.escapeBurst = true;
      this.shake = 0.8;
      this.flash = 0.6;
      this.game.audio.noise({ duration: 0.9, volume: 0.28, type: 'lowpass', filterFreq: 500, filterEnd: 80 });
      this.game.audio.tone({ freq: 130, endFreq: 40, type: 'sawtooth', duration: 0.9, volume: 0.3 });
    }
    if (this.escapeTimer > 5.4 || (this.escapeTimer > 1 && input.wasPressed('confirm'))) this.finish(true);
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
    if (this.phase === 'cutscene') {
      this.updateCutscene(dt, input);
      return;
    }
    if (this.phase === 'caught') {
      this.updateCaught(dt);
      this.particles.update(dt);
      return;
    }
    if (this.phase === 'escape') {
      this.updateEscape(dt, input);
      return;
    }
    if (input.wasPressed('back')) {
      if (this.view !== 'hall') this.leaveInterior();
      else {
        this.game.changeScene('tanks');
        return;
      }
    }
    if (this.noticeTimer > 0) this.noticeTimer = Math.max(0, this.noticeTimer - dt);
    this.elapsed += dt;
    this.noise = Math.max(0, this.noise - SCHOOL.noiseDecay * dt);
    this.nearMiss = Math.max(0, this.nearMiss - dt);
    this.updateAmbience(dt);
    this.updateGlimpses(dt);
    this.updateCamera(dt);
    if (this.view === 'hall') this.updateHall(dt, input);
    else this.updateInterior(dt, input);
    this.updateMonster(dt);
    this.updateRumble(dt);
    this.particles.update(dt);
    this.flash = Math.max(0, this.flash - dt * 2.5);
    this.shake = Math.max(0, this.shake - dt * 1.8);
  }

  updateAmbience(dt) {
    this.ambientTimer -= dt;
    if (this.ambientTimer > 0) return;
    this.ambientTimer = rand(SCHOOL.ambientMin, SCHOOL.ambientMax);
    const audio = this.game.audio;
    const pan = this.monsterPan();
    const roll = rand(0, 1);
    if (roll < 0.3) {
      audio.tone({ freq: rand(46, 70), endFreq: rand(28, 40), type: 'sawtooth', duration: rand(1.2, 2.2), volume: 0.05, pan });
    } else if (roll < 0.55) {
      audio.noise({ duration: rand(0.3, 0.6), volume: 0.05, type: 'bandpass', filterFreq: rand(320, 900), filterEnd: rand(120, 300), q: 7, pan });
    } else if (roll < 0.78) {
      audio.tone({ freq: rand(1500, 2000), endFreq: rand(700, 1000), type: 'sine', duration: 0.06, volume: 0.04, pan });
    } else {
      audio.tone({ freq: rand(66, 84), endFreq: rand(38, 50), type: 'triangle', duration: 0.5, volume: 0.06, pan });
    }
    if (this.interior && this.interior.kind === 'bathroom' && Math.random() < 0.5) {
      audio.tone({ freq: rand(900, 1400), endFreq: rand(300, 600), type: 'sine', duration: 0.05, volume: 0.05 });
    }
  }

  monsterPan() {
    const cx = this.view === 'hall' ? this.cameraX + W / 2 : this.monster.x;
    return this.game.audio.panFor ? this.game.audio.panFor(this.monster.x, cx, W / 2) : 0;
  }

  updateGlimpses(dt) {
    for (const glimpse of this.glimpses) glimpse.life -= dt;
    for (let i = this.glimpses.length - 1; i >= 0; i -= 1) {
      if (this.glimpses[i].life <= 0) this.glimpses.splice(i, 1);
    }
    if (this.view !== 'hall' || this.phase !== 'play' || !this.monsterActive) return;
    this.glimpseTimer -= dt;
    if (this.glimpseTimer > 0) return;
    this.glimpseTimer = rand(SCHOOL.glimpseMin, SCHOOL.glimpseMax) * (1 - this.shards * 0.12);
    if (this.glimpses.length >= 2 || this.monster.reveal > 0.4) return;
    const kind = SCHOOL.roomKinds[Math.floor(rand(0, SCHOOL.roomKinds.length))];
    const side = Math.random() < 0.5 ? -1 : 1;
    const x = clamp(this.player.x + side * rand(300, 520), 60, WORLD_W - 60);
    const y = clamp(this.player.y + rand(-180, 180), 60, WORLD_H - 60);
    this.glimpses.push({ kind, x, y, life: 1.4, maxLife: 1.4 });
    this.game.audio.tone({ freq: rand(120, 200), endFreq: rand(60, 90), type: 'triangle', duration: 0.5, volume: 0.06, pan: this.monsterPan() });
  }

  updateCamera(dt) {
    const tx = clamp(this.player.x - W / 2, 0, WORLD_W - W);
    const ty = clamp(this.player.y - H / 2, 0, WORLD_H - H);
    const k = 1 - Math.exp(-SCHOOL.cameraLag * dt);
    this.cameraX = lerp(this.cameraX, tx, k);
    this.cameraY = lerp(this.cameraY, ty, k);
  }

  movePlayer(dt, input) {
    const p = this.player;
    const hx = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0);
    const hy = (input.isDown('down') ? 1 : 0) - (input.isDown('up') ? 1 : 0);
    const len = Math.hypot(hx, hy);
    const dirX = len > 0 ? hx / len : 0;
    const dirY = len > 0 ? hy / len : 0;
    const k = 1 - Math.exp(-SCHOOL.playerResponse * dt);
    p.vx = lerp(p.vx, dirX * SCHOOL.playerSpeed, k);
    p.vy = lerp(p.vy, dirY * SCHOOL.playerSpeed, k);
    if (Math.abs(p.vx) > 4) p.facing = p.vx > 0 ? 1 : -1;
    if (len > 0) p.heading = Math.atan2(dirY, dirX);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.tailPhase += dt * (3 + Math.hypot(p.vx, p.vy) * 0.02);
  }

  updateHall(dt, input) {
    const p = this.player;
    this.movePlayer(dt, input);
    for (const wall of this.walls) resolveCircleRect(p, wall);
    p.x = clamp(p.x, p.radius, WORLD_W - p.radius);
    p.y = clamp(p.y, p.radius, WORLD_H - p.radius);

    this.near = this.nearestInteractable();
    if (input.wasPressed('KeyE') && this.near) this.interact(this.near);
    if (input.wasPressed('PointerPrimary')) this.dropPlate();
  }

  nearestInteractable() {
    const p = this.player;
    let best = null;
    let bestDist = SCHOOL.reach;
    for (const locker of this.lockers) {
      const d = distance(p.x, p.y, locker.x, locker.y);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: 'locker', ref: locker };
      }
    }
    for (const door of this.doors) {
      const d = distance(p.x, p.y, door.x, door.y);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: 'classroom', ref: door };
      }
    }
    const de = distance(p.x, p.y, this.exitDoor.x + this.exitDoor.w / 2, this.exitDoor.y);
    if (de < bestDist) {
      bestDist = de;
      best = { kind: 'exit', ref: this.exitDoor };
    }
    return best;
  }

  interact(target) {
    if (target.kind === 'locker') {
      this.enterInterior('locker', target.ref);
    } else if (target.kind === 'exit') {
      this.tryEscape();
    } else {
      this.enterInterior(target.ref.kind, target.ref);
    }
  }

  hideSpot(kind) {
    if (kind === 'bathroom') return { x: W - 120, y: H * 0.5, label: 'STALL' };
    if (kind === 'office') return { x: W * 0.5, y: H * 0.68, label: 'DESK' };
    if (kind === 'cafeteria') return { x: W - 140, y: H * 0.5, label: 'FREEZER' };
    return { x: 96, y: H * 0.5, label: 'CABINET' };
  }

  interiorSpawn(kind) {
    if (kind === 'office') return { x: W * 0.16, y: H * 0.28 };
    if (kind === 'cafeteria') return { x: 150, y: H * 0.5 };
    return { x: W * 0.5, y: H + 90 };
  }

  enterInterior(kind, ref) {
    this.view = kind;
    this.returnPoint = { x: this.player.x, y: this.player.y };
    this.hallAnchor = { x: this.player.x, y: this.player.y };
    this.hiding = false;
    this.noise = 0;
    if (kind === 'locker') {
      this.interior = { kind, id: ref.id, ref, items: ref.items };
    } else {
      this.player.x = W * 0.5;
      this.player.y = H * 0.72;
      this.player.vx = 0;
      this.player.vy = 0;
      this.interior = {
        kind,
        id: ref.id,
        room: ref.room,
        ref,
        items: ref.items,
        hide: this.hideSpot(kind),
      };
      this.interiorMonster = { kind, present: false, reveal: 0, ...this.interiorSpawn(kind) };
    }
    this.game.audio.tone({ freq: 420, endFreq: 620, type: 'triangle', duration: 0.18, volume: 0.16 });
  }

  leaveInterior() {
    const wasRoom = Boolean(this.interior) && this.interior.kind !== 'locker';
    this.view = 'hall';
    this.hiding = false;
    this.noise = 0;
    this.player.x = this.returnPoint.x;
    this.player.y = this.returnPoint.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.interior = null;
    this.interiorMonster = { kind: null, present: false, reveal: 0, x: W * 0.5, y: H + 90 };
    if (wasRoom && this.pendingHunt) {
      this.pendingHunt = false;
      this.monsterActive = true;
      this.huntTimer = SCHOOL.huntDuration;
      this.monster.state = 'hunt';
      this.aggro = true;
      this.firstAggro = false;
      this.nearMiss = 1.4;
      this.monster.x = clamp(this.player.x - 320, 80, WORLD_W - 80);
      this.monster.y = this.player.y;
      this.monster.reveal = 1;
      this.monster.heading = 0;
      this.hallAnchor = { x: this.player.x, y: this.player.y };
      this.shake = 1;
      this.flash = 0.5;
      this.game.audio.noise({ duration: 0.9, volume: 0.34, type: 'lowpass', filterFreq: 1400, filterEnd: 120 });
      this.game.audio.tone({ freq: 84, endFreq: 30, type: 'sawtooth', duration: 1.1, volume: 0.36 });
    }
  }

  updateInterior(dt, input) {
    if (this.interior.kind !== 'locker') {
      const p = this.player;
      if (this.hiding) {
        p.vx = 0;
        p.vy = 0;
      } else {
        this.movePlayer(dt, input);
        p.x = clamp(p.x, 110, W - 70);
        p.y = clamp(p.y, 150, H - 100);
        const speed = Math.hypot(p.vx, p.vy);
        this.noise = clamp(this.noise + (speed / SCHOOL.playerSpeed) * SCHOOL.noiseRise * dt, 0, 1);
        if (this.interior.kind === 'bathroom') this.noise = clamp(this.noise + dt * 0.05, 0, 1);
      }
    }
    if (input.wasPressed('PointerPrimary')) this.tryPickup(input.pointer);
    if (input.wasPressed('KeyE')) {
      if (this.nearHide()) {
        this.hiding = !this.hiding;
        this.game.audio.tone({
          freq: this.hiding ? 180 : 320,
          endFreq: this.hiding ? 120 : 440,
          type: 'triangle',
          duration: 0.2,
          volume: 0.18,
        });
      } else {
        this.leaveInterior();
      }
    }
  }

  nearHide() {
    if (!this.interior || this.interior.kind === 'locker') return false;
    const spot = this.interior.hide;
    return distance(this.player.x, this.player.y, spot.x, spot.y) < 110;
  }

  tryPickup(pointer) {
    const items = this.interior?.items ?? [];
    for (const item of items) {
      if (item.taken) continue;
      if (Math.abs(pointer.x - item.x) <= item.w / 2 + 10 && Math.abs(pointer.y - item.y) <= item.h / 2 + 10) {
        this.collect(item);
        return;
      }
    }
  }

  collect(item) {
    item.taken = true;
    if (item.kind === 'plate') {
      this.platesHeld += 1;
      this.setNotice('TOOK A RUSTED PLATE — LEFT CLICK TO DROP IT IN THE HALLS');
      this.game.audio.tone({ freq: 240, endFreq: 150, type: 'square', duration: 0.16, volume: 0.2 });
    } else if (item.kind === 'shard') {
      this.shards += 1;
      this.keyshardsCollected[this.interior.id] = true;
      this.pendingHunt = true;
      this.setNotice('A KEYSHARD! THE RUST-SCENT CARRIES...');
      this.shake = 0.6;
      this.flash = 0.4;
      this.game.audio.tone({ freq: 900, endFreq: 1500, type: 'triangle', duration: 0.3, volume: 0.24 });
      this.game.audio.noise({ duration: 0.6, volume: 0.2, type: 'highpass', filterFreq: 1800 });
    } else if (item.kind === 'lore') {
      this.loreFound.add(item.text);
      this.setNotice(item.text);
      this.game.audio.tone({ freq: 520, endFreq: 700, type: 'triangle', duration: 0.24, volume: 0.16 });
    }
    if (this.shards >= SCHOOL.shardsNeeded && !this.keyBuilt) {
      this.keyBuilt = true;
      this.setNotice('THREE KEYSHARDS — THE KEY FORMS. THE EXIT CAN OPEN.');
      this.game.audio.tone({ freq: 660, endFreq: 990, type: 'triangle', duration: 0.4, volume: 0.24 });
    }
  }

  dropPlate() {
    if (this.platesHeld <= 0) {
      this.setNotice('NO RUSTED PLATES — SEARCH THE LOCKERS');
      return;
    }
    this.platesHeld -= 1;
    this.platesDropped += 1;
    this.lure = { x: this.player.x, y: this.player.y, timer: SCHOOL.monsterLinger };
    this.monster.state = 'lure';
    this.huntTimer = 0;
    this.shake = 0.4;
    this.particles.burst(this.player.x, this.player.y, {
      count: 18,
      speed: 200,
      life: 0.8,
      colors: ['#b08a5a', '#7d5c3f', '#d9d2c4'],
      buoyancy: 30,
    });
    this.game.audio.tone({ freq: 150, endFreq: 70, type: 'square', duration: 0.3, volume: 0.24 });
    this.setNotice('DROPPED A PLATE — THE RUST SHOULD DRAW IT AWAY');
  }

  tryEscape() {
    if (this.shards < SCHOOL.shardsNeeded) {
      this.setNotice(`THE EXIT IS CHAINED — ${SCHOOL.shardsNeeded - this.shards} MORE KEYSHARD(S) NEEDED`);
      this.game.audio.tone({ freq: 160, endFreq: 110, type: 'square', duration: 0.24, volume: 0.2 });
      return;
    }
    this.phase = 'escape';
    this.escapeTimer = 0;
    this.escapeBurst = false;
    this.shake = 0.7;
    this.game.audio.tone({ freq: 300, endFreq: 660, type: 'triangle', duration: 0.5, volume: 0.24 });
    this.particles.burst(this.exitDoor.x, this.exitDoor.y, {
      count: 30,
      speed: 260,
      life: 1,
      colors: [COLORS.bubble, '#ffffff', '#9fd7e8'],
      buoyancy: -50,
    });
  }

  roomAt(x, y) {
    const c = clamp(Math.floor(x / PITCH_X), 0, SCHOOL.cols - 1);
    const r = clamp(Math.floor(y / PITCH_Y), 0, SCHOOL.rows - 1);
    return r * SCHOOL.cols + c;
  }

  nextRoomStep(from, to) {
    const ac = from % SCHOOL.cols;
    const ar = Math.floor(from / SCHOOL.cols);
    const bc = to % SCHOOL.cols;
    const br = Math.floor(to / SCHOOL.cols);
    let c = ac;
    let r = ar;
    if (c !== bc) c += Math.sign(bc - c);
    else if (r !== br) r += Math.sign(br - r);
    return r * SCHOOL.cols + c;
  }

  playerHallPoint() {
    if (this.view === 'hall') return { x: this.player.x, y: this.player.y };
    return { x: this.hallAnchor.x, y: this.hallAnchor.y };
  }

  updateMonster(dt) {
    const m = this.monster;
    m.tail += dt;
    if (!this.monsterActive) {
      if (this.lure) {
        this.lure.timer -= dt;
        if (this.lure.timer <= 0) this.lure = null;
      }
      this.updateInteriorMonster(dt);
      return;
    }
    const hp = this.playerHallPoint();
    if (this.huntTimer > 0) this.huntTimer -= this.hiding ? dt * 3.4 : dt;
    if (this.lure) {
      this.lure.timer -= dt;
      if (this.lure.timer <= 0) this.lure = null;
    }
    const wasAggro = this.aggro;
    if (this.lure) {
      m.state = 'lure';
      this.aggro = false;
    } else if (this.hiding) {
      this.aggro = false;
      m.state = 'wander';
    } else {
      if (this.keyBuilt || this.rumble >= 0.12 || this.huntTimer > 0) this.aggro = true;
      else if (this.rumble <= 0.05) this.aggro = false;
      m.state = this.aggro ? 'hunt' : 'wander';
    }
    if (!wasAggro && this.aggro && this.firstAggro) {
      this.firstAggro = false;
      this.nearMiss = 1.4;
      this.shake = Math.max(this.shake, 0.8);
      this.game.audio.noise({ duration: 0.7, volume: 0.3, type: 'lowpass', filterFreq: 1400, filterEnd: 160 });
      this.game.audio.tone({ freq: 90, endFreq: 34, type: 'sawtooth', duration: 0.8, volume: 0.34 });
    }
    let target;
    if (m.state === 'lure') {
      target = { x: this.lure.x, y: this.lure.y };
    } else if (m.state === 'hunt') {
      target = { x: hp.x, y: hp.y };
      this.huntTimer = Math.max(this.huntTimer, 0.5);
    } else {
      this.wanderTimer -= dt;
      if (this.wanderTimer <= 0 || !this.wanderTarget) {
        this.wanderTimer = rand(4, 8);
        this.wanderTarget = roomCenter(Math.floor(rand(0, ROOMS)));
      }
      target = this.wanderTarget;
    }
    const rage = 1 + this.shards * 0.16 + (this.keyBuilt ? 0.35 : 0);
    const speed = (m.state === 'hunt' ? SCHOOL.monsterHunt : SCHOOL.monsterWander) * rage;
    this.moveMonsterTowards(target, speed, dt);
    this.updateInteriorMonster(dt);
  }

  moveMonsterTowards(target, speed, dt) {
    const m = this.monster;
    const cur = this.roomAt(m.x, m.y);
    const tgt = this.roomAt(target.x, target.y);
    let goal = target;
    if (cur !== tgt) {
      const next = this.nextRoomStep(cur, tgt);
      if (next !== cur) goal = roomCenter(next);
    }
    const dx = goal.x - m.x;
    const dy = goal.y - m.y;
    const d = Math.hypot(dx, dy) || 1;
    const step = Math.min(speed * dt, d);
    m.x += (dx / d) * step;
    m.y += (dy / d) * step;
    m.x = clamp(m.x, m.radius, WORLD_W - m.radius);
    m.y = clamp(m.y, m.radius, WORLD_H - m.radius);
    if (Math.abs(dx) > 2) m.facing = dx >= 0 ? 1 : -1;
    m.heading = Math.atan2(dy, dx);
  }

  updateInteriorMonster(dt) {
    const im = this.interiorMonster;
    if (!this.interior || this.interior.kind === 'locker') return;
    const active = this.interiorActive();
    if (!active && !im.present) return;
    if (!im.present && active) {
      im.present = true;
      im.kind = this.interior.kind;
      const spawn = this.interiorSpawn(this.interior.kind);
      im.x = spawn.x;
      im.y = spawn.y;
      im.reveal = 0;
      this.game.audio.tone({ freq: 70, endFreq: 30, type: 'sawtooth', duration: 0.7, volume: 0.26 });
    }
    if (!im.present) return;
    im.reveal = clamp(im.reveal + (active ? dt * 0.9 : -dt * 0.8), 0, 1);
    let d;
    if (this.interior.kind === 'cafeteria') {
      d = this.moveCafeteria(dt, im);
    } else {
      const spot = this.interior.hide;
      const tx = this.hiding ? spot.x + Math.sin(this.time * 0.9) * 200 : this.player.x;
      const ty = this.hiding ? spot.y + Math.cos(this.time * 1.1) * 80 : this.player.y;
      const dx = tx - im.x;
      const dy = ty - im.y;
      d = Math.hypot(dx, dy) || 1;
      const speed = (this.interior.kind === 'office' ? 153 : 300) * (1 + this.shards * 0.12);
      const step = Math.min(speed * dt, d);
      im.x += (dx / d) * step;
      im.y += (dy / d) * step;
    }
    if (!active && im.reveal <= 0.01) {
      im.present = false;
      const home = this.interiorSpawn(this.interior.kind);
      im.x = home.x;
      im.y = home.y;
      return;
    }
    if (!this.hiding && im.reveal > 0.5 && d < SCHOOL.monsterRadius * 0.4 + this.player.radius) {
      this.catchPlayer();
    }
  }

  moveCafeteria(dt, im) {
    im.mode = im.mode ?? 0;
    im.modeTimer = (im.modeTimer ?? 0) - dt;
    if (im.mode === 0) {
      this.moveTowards(im, 150 + Math.sin(this.time * 0.6) * 40, H * 0.5, 60 * dt);
      if (im.modeTimer <= 0) {
        im.mode = 1;
        im.modeTimer = 0.9;
        im.wind = 0;
      }
    } else if (im.mode === 1) {
      im.wind = clamp((im.wind ?? 0) + dt / 0.9, 0, 1);
      if (im.modeTimer <= 0) {
        im.mode = 2;
        im.modeTimer = 0.55;
        im.lungeX = this.player.x;
        im.lungeY = this.player.y;
        this.game.audio.noise({ duration: 0.5, volume: 0.28, type: 'lowpass', filterFreq: 700, filterEnd: 120 });
        this.game.audio.tone({ freq: 72, endFreq: 40, type: 'sawtooth', duration: 0.5, volume: 0.3 });
      }
    } else {
      const dx = (im.lungeX ?? this.player.x) - im.x;
      const dy = (im.lungeY ?? this.player.y) - im.y;
      const dl = Math.hypot(dx, dy) || 1;
      const step = Math.min(920 * dt, dl);
      im.x += (dx / dl) * step;
      im.y += (dy / dl) * step;
      if (im.modeTimer <= 0) {
        im.mode = 0;
        im.modeTimer = 1.1;
        im.wind = 0;
      }
    }
    return Math.hypot(this.player.x - im.x, this.player.y - im.y) || 1;
  }

  moveTowards(im, tx, ty, step) {
    const dx = tx - im.x;
    const dy = ty - im.y;
    const d = Math.hypot(dx, dy) || 1;
    const s = Math.min(step, d);
    im.x += (dx / d) * s;
    im.y += (dy / d) * s;
  }

  interiorActive() {
    if (!this.interior || this.interior.kind === 'locker') return false;
    if (this.hiding) return false;
    const sense = SCHOOL.roomMonsters[this.interior.kind].sense;
    if (sense === 'SOUND') return this.noise >= SCHOOL.noiseTrip;
    if (sense === 'SIGHT' || sense === 'RHYTHM') return true;
    return this.aggro || this.huntTimer > 0;
  }

  updateRumble(dt) {
    const hp = this.playerHallPoint();
    const d = distance(hp.x, hp.y, this.monster.x, this.monster.y);
    let base = 0;
    if (this.monsterActive) {
      base = clamp(1 - d / SCHOOL.monsterRumble, 0, 1);
      if (this.monster.state === 'hunt') base = Math.max(base, 0.5);
    }
    if (this.view !== 'hall' && this.interiorMonster.present) base = Math.max(base, 0.85);
    this.rumble = lerp(this.rumble, base, 1 - Math.exp(-4 * dt));
    if (this.rumble > 0.04) {
      const amp = this.rumble * (0.55 + 0.45 * Math.max(0, Math.sin(this.time * 9) + this.shards * 0.4));
      this.shake = Math.max(this.shake, amp * 0.85);
    }
    const revealTarget = this.monsterActive && d < SCHOOL.monsterReveal ? 1 : 0;
    this.monster.reveal = clamp(this.monster.reveal + (revealTarget ? dt * 0.7 : -dt * 0.5), 0, 1);
    this.heartbeatTimer -= dt * (0.5 + this.rumble * 2.4 + this.shards * 0.18);
    if (this.heartbeatTimer <= 0) {
      this.heartbeatTimer = Math.max(0.24, 1.15 - this.rumble * 0.7 - this.shards * 0.08);
      this.playHeartbeat(this.rumble);
    }
    if (this.monsterActive && this.view === 'hall' && this.monster.reveal > 0.3 && this.nearMiss <= 0) {
      const md = distance(this.player.x, this.player.y, this.monster.x, this.monster.y);
      if (md < SCHOOL.monsterRadius * 0.5 + this.player.radius) this.catchPlayer();
    }
  }

  playHeartbeat(closeness) {
    const audio = this.game.audio;
    const pan = this.monsterPan();
    const volume = 0.04 + closeness * 0.12;
    audio.tone({ freq: 70, endFreq: 40, type: 'sine', duration: 0.16, volume, pan });
    audio.tone({ freq: 60, endFreq: 32, type: 'sine', duration: 0.2, volume: volume * 0.75, delay: 0.17, pan });
  }

  render(ctx) {
    if (this.phase === 'cutscene') {
      this.renderCutscene(ctx);
      return;
    }
    if (this.view === 'hall') this.renderHall(ctx);
    else this.renderInterior(ctx);
    if (this.phase === 'caught') this.renderCaughtOverlay(ctx);
    if (this.phase === 'escape') this.renderEscapeOverlay(ctx);
    this.renderHud(ctx);
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255, 90, 110, ${this.flash * 0.4 * flashScale()})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (this.phase === 'results') this.renderResults(ctx);
  }

  renderHall(ctx) {
    drawWater(ctx, W, H, this.time, SCHOOL_PALETTE);
    ctx.save();
    if (this.shake > 0) {
      ctx.translate(rand(-1, 1) * 9 * this.shake * shakeScale(), rand(-1, 1) * 9 * this.shake * shakeScale());
    }
    ctx.save();
    ctx.translate(-this.cameraX, -this.cameraY);
    this.renderRooms(ctx);
    for (const locker of this.lockers) drawLocker(ctx, locker, this.near?.ref === locker);
    for (const door of this.doors) drawDoor(ctx, door, this.near?.ref === door);
    drawExitDoor(ctx, this.exitDoor, this.shards >= SCHOOL.shardsNeeded, this.time);
    if (this.lure) drawRustedPlate(ctx, this.lure.x, this.lure.y, 26, this.time, 0.9);
    for (const glimpse of this.glimpses) drawGlimpse(ctx, glimpse, this.time);
    if (this.monsterActive && this.monster.reveal > 0.01) drawMonster(ctx, this.monster, this.time, this.monster.reveal);
    this.particles.render(ctx);
    this.renderPlayer(ctx, this.player);
    ctx.restore();
    this.renderHallDarkness(ctx);
    ctx.restore();
  }

  renderPlayer(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.facing, 1);
    ctx.rotate(Math.sin(this.time * 2) * 0.04);
    drawStingrayBody(ctx, p.radius, {
      freshwaterRay: true,
      raw: true,
      bodyColor: COLORS.rayFresh,
      eyeColor: '#0a0a0a',
      tailPhase: p.tailPhase,
      age: this.time,
    });
    ctx.restore();
  }

  renderHallDarkness(ctx) {
    const cx = clamp(this.player.x - this.cameraX, 0, W);
    const cy = clamp(this.player.y - this.cameraY, 0, H);
    const radius = Math.max(80, 220 - this.rumble * 60 - this.shards * 16) * (1 + Math.sin(this.time * 7) * 0.02 * this.rumble);
    const light = ctx.createRadialGradient(cx, cy, radius * 0.5, cx, cy, radius * 1.7);
    light.addColorStop(0, 'rgba(0, 0, 0, 0)');
    light.addColorStop(1, `rgba(0, 0, 0, ${0.72 - this.rumble * 0.16})`);
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, W, H);
  }

  renderRooms(ctx) {
    for (let index = 0; index < ROOMS; index += 1) {
      const rect = roomRect(index);
      ctx.fillStyle = '#0e241f';
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.fillStyle = 'rgba(30, 62, 54, 0.5)';
      ctx.fillRect(rect.x, rect.y + 8, rect.w, rect.h - 16);
      ctx.strokeStyle = 'rgba(90, 150, 135, 0.16)';
      ctx.lineWidth = 2;
      for (let gx = 1; gx < 6; gx += 1) {
        ctx.beginPath();
        ctx.moveTo(rect.x + (rect.w / 6) * gx, rect.y + 10);
        ctx.lineTo(rect.x + (rect.w / 6) * gx, rect.y + rect.h - 10);
        ctx.stroke();
      }
      const roomKind = this.doors[index].kind;
      const roomName = roomKind === 'bathroom'
        ? 'WASHROOM'
        : roomKind === 'office'
          ? "PRINCIPAL'S OFFICE"
          : roomKind === 'cafeteria'
            ? 'CAFETERIA'
            : 'CLASSROOM';
      drawText(ctx, roomName, rect.x + rect.w / 2, rect.y + rect.h - 34, {
        size: 14,
        color: roomKind === 'bathroom'
          ? 'rgba(150, 210, 225, 0.5)'
          : roomKind === 'office'
            ? 'rgba(220, 200, 150, 0.5)'
            : roomKind === 'cafeteria'
              ? 'rgba(230, 175, 110, 0.5)'
              : 'rgba(150, 210, 195, 0.4)',
      });
      if (index === 1 || index === 4) {
        const px = rect.x + rect.w - 92;
        const py = rect.y + rect.h * 0.5;
        ctx.fillStyle = '#6a6250';
        ctx.fillRect(px - 34, py - 46, 68, 92);
        ctx.fillStyle = '#c9c0a4';
        ctx.fillRect(px - 30, py - 42, 60, 84);
        ctx.fillStyle = 'rgba(40, 40, 44, 0.7)';
        ctx.beginPath();
        ctx.arc(px, py - 18, 14, 0, TAU);
        ctx.fill();
        ctx.fillRect(px - 16, py - 2, 32, 26);
        ctx.fillStyle = 'rgba(120, 40, 40, 0.5)';
        ctx.fillRect(px - 24, py + 28, 48, 6);
      }
      if (index === 0) {
        ctx.fillStyle = 'rgba(120, 70, 40, 0.25)';
        ctx.beginPath();
        ctx.ellipse(rect.x + 46, rect.y + rect.h * 0.5, 28, 62, 0, 0, TAU);
        ctx.fill();
      }
    }
    for (const wall of this.walls) {
      ctx.fillStyle = '#233b38';
      ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
      ctx.fillStyle = 'rgba(120, 175, 160, 0.16)';
      ctx.fillRect(wall.x, wall.y, wall.w, Math.min(6, wall.h));
    }
  }

  renderInterior(ctx) {
    ctx.save();
    if (this.shake > 0) {
      ctx.translate(rand(-1, 1) * 9 * this.shake * shakeScale(), rand(-1, 1) * 9 * this.shake * shakeScale());
    }
    const kind = this.interior.kind;
    if (kind === 'locker') this.renderLockerInterior(ctx);
    else if (kind === 'bathroom') this.renderBathroomInterior(ctx);
    else if (kind === 'office') this.renderOfficeInterior(ctx);
    else if (kind === 'cafeteria') this.renderCafeteriaInterior(ctx);
    else this.renderClassroomInterior(ctx);
    if (kind !== 'locker') {
      this.renderResidentMonster(ctx);
      this.renderHideState(ctx);
    }
    this.renderInteriorVignette(ctx, kind === 'locker' ? 0.5 : this.interiorMonster.present ? 0.75 : 0.45);
    ctx.restore();
  }

  renderLockerInterior(ctx) {
    ctx.fillStyle = '#0a1a18';
    ctx.fillRect(0, 0, W, H);
    fillRoundRect(ctx, W * 0.24, 56, W * 0.52, H - 96, 16, '#243b39');
    strokeRoundRect(ctx, W * 0.24, 56, W * 0.52, H - 96, 16, 'rgba(140, 190, 175, 0.35)', 3);
    ctx.fillStyle = 'rgba(140, 190, 175, 0.12)';
    for (let i = 0; i < 3; i += 1) {
      ctx.fillRect(W * 0.26, 96 + i * ((H - 150) / 3), W * 0.48, 8);
    }
    drawText(ctx, 'INSIDE THE LOCKER', W / 2, 40, { size: 20, color: COLORS.bubble, glow: COLORS.bubble, glowBlur: 14 });
    for (const item of this.interior.items) {
      if (item.taken) continue;
      drawItem(ctx, item, this.time);
    }
    drawText(ctx, 'LEFT CLICK — TAKE      E / ESC — BACK', W / 2, H - 26, {
      size: 12,
      color: COLORS.textDim,
    });
  }

  renderClassroomInterior(ctx) {
    ctx.fillStyle = '#10251f';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#0a1815';
    ctx.fillRect(0, 0, W, 120);
    ctx.fillStyle = 'rgba(60, 96, 86, 0.6)';
    ctx.fillRect(70, H - 96, W - 140, 40);
    for (let i = 0; i < 5; i += 1) drawDesk(ctx, 220 + i * 130, H * 0.55, this.time);
    drawBlackboard(ctx, W * 0.5, 74);
    drawCabinet(ctx, 96, H * 0.5, this.hiding, this.nearHide());
    drawClassroomExit(ctx, W * 0.5, H - 40);
    drawText(ctx, 'CLASSROOM', W / 2, 34, { size: 20, color: COLORS.bubble, glow: COLORS.bubble, glowBlur: 14 });
    this.drawInteriorItems(ctx);
  }

  renderBathroomInterior(ctx) {
    ctx.fillStyle = '#0c1c22';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(30, 60, 66, 0.5)';
    ctx.fillRect(0, 0, W, 110);
    ctx.strokeStyle = 'rgba(120, 170, 180, 0.14)';
    ctx.lineWidth = 2;
    for (let gx = 1; gx < 10; gx += 1) {
      ctx.beginPath();
      ctx.moveTo((W / 10) * gx, 110);
      ctx.lineTo((W / 10) * gx, H);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(70, 120, 130, 0.5)';
    ctx.fillRect(W * 0.4, H - 92, W * 0.5, 34);
    drawMirror(ctx, 150, 210);
    drawSink(ctx, 150, H * 0.62);
    for (let i = 0; i < 3; i += 1) drawStall(ctx, W - 120 - i * 96, H * 0.5, i === 0 && this.hiding, i === 0 && this.nearHide());
    drawDrain(ctx, W * 0.42, H - 70, this.time);
    drawDrain(ctx, W * 0.72, H - 70, this.time + 1.7);
    ctx.fillStyle = 'rgba(120, 150, 140, 0.3)';
    for (let i = 0; i < 40; i += 1) {
      ctx.fillRect((i * 97) % W, (i * 61) % H, 3, 3);
    }
    drawText(ctx, 'WASHROOM', W / 2, 34, { size: 20, color: '#9fd0d6', glow: '#9fd0d6', glowBlur: 14 });
    this.drawInteriorItems(ctx);
  }

  renderOfficeInterior(ctx) {
    ctx.fillStyle = '#1a1712';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(46, 38, 28, 0.7)';
    ctx.fillRect(0, 0, W, 120);
    ctx.fillStyle = 'rgba(50, 40, 30, 0.8)';
    ctx.fillRect(0, H - 90, W, 90);
    for (let i = 0; i < 3; i += 1) drawFileCabinet(ctx, 90 + i * 98, 240);
    for (let i = 0; i < 3; i += 1) drawDiploma(ctx, W - 160 - i * 120, 150, i);
    drawBigDesk(ctx, W * 0.5, H * 0.68, this.hiding, this.nearHide());
    drawClassroomExit(ctx, W * 0.5, H - 36);
    drawText(ctx, "PRINCIPAL'S OFFICE", W / 2, 34, { size: 20, color: '#d8c79a', glow: '#d8c79a', glowBlur: 14 });
    this.drawInteriorItems(ctx);
  }

  renderCafeteriaInterior(ctx) {
    ctx.fillStyle = '#16241d';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(40, 66, 54, 0.6)';
    ctx.fillRect(0, 0, W, 120);
    ctx.strokeStyle = 'rgba(120, 160, 140, 0.12)';
    ctx.lineWidth = 2;
    for (let gx = 1; gx < 12; gx += 1) {
      ctx.beginPath();
      ctx.moveTo((W / 12) * gx, 120);
      ctx.lineTo((W / 12) * gx, H);
      ctx.stroke();
    }
    for (let gy = 1; gy < 5; gy += 1) {
      ctx.beginPath();
      ctx.moveTo(0, 120 + ((H - 120) / 5) * gy);
      ctx.lineTo(W, 120 + ((H - 120) / 5) * gy);
      ctx.stroke();
    }
    for (let i = 0; i < 3; i += 1) drawLongTable(ctx, 360 + i * 210, H * 0.5);
    drawCafeteriaCounter(ctx, this.time);
    drawFreezer(ctx, W - 140, H * 0.5, this.hiding, this.nearHide());
    drawClassroomExit(ctx, W * 0.5, H - 36);
    drawText(ctx, 'CAFETERIA', W / 2, 34, { size: 20, color: '#e0b070', glow: '#e0b070', glowBlur: 14 });
    this.drawInteriorItems(ctx);
  }

  drawInteriorItems(ctx) {
    for (const item of this.interior.items) {
      if (item.taken) continue;
      drawItem(ctx, item, this.time);
    }
    this.renderPlayer(ctx, this.player);
  }

  renderResidentMonster(ctx) {
    const im = this.interiorMonster;
    if (!im.present) return;
    const kind = this.interior.kind;
    if (kind === 'bathroom') drawClog(ctx, im, this.time, im.reveal);
    else if (kind === 'office') drawPrincipal(ctx, im, this.time, im.reveal, this.player.x - im.x);
    else if (kind === 'cafeteria') drawCook(ctx, im, this.time, im.reveal);
    else drawMonsterHead(ctx, { x: im.x, y: im.y }, this.time, im.reveal, 0);
  }

  renderHideState(ctx) {
    if (this.hiding) {
      fillRoundRect(ctx, W / 2 - 190, 96, 380, 40, 12, 'rgba(4, 20, 18, 0.8)');
      drawText(ctx, 'HIDDEN — HOLD STILL UNTIL IT PASSES', W / 2, 116, {
        size: 13,
        color: COLORS.accent,
        alpha: 0.7 + 0.3 * Math.sin(this.time * 5),
      });
    }
    const hint = this.nearHide()
      ? 'E — HIDE / COME OUT      ESC — BACK TO HALL'
      : 'WASD — MOVE      LEFT CLICK — TAKE      E / ESC — BACK';
    drawText(ctx, hint, W / 2, H - 22, { size: 12, color: COLORS.textDim });
  }

  renderInteriorVignette(ctx, strength) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, 'rgba(0, 0, 0, 0)');
    g.addColorStop(1, `rgba(0, 0, 0, ${strength})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  renderCutscene(ctx) {
    const t = this.cutsceneTimer;
    drawWater(ctx, W, H, this.time, { top: '#2a3b4a', bottom: '#0b1620', ray: 'rgba(200, 220, 240, 0.05)' });
    ctx.save();
    if (this.shake > 0) {
      ctx.translate(rand(-1, 1) * 12 * this.shake * shakeScale(), rand(-1, 1) * 12 * this.shake * shakeScale());
    }
    const level = t < 4.5 ? 0.72 - (t / 4.5) * 0.12 : t < 9 ? 0.6 - ((t - 4.5) / 4.5) * 0.36 : 0.24;
    if (t < 9) this.renderTown(ctx, level, t);
    else this.renderSunkTown(ctx, t - 9);
    if (t >= 13) this.renderSchoolBuilding(ctx, t - 13);
    if (t >= 16) this.renderCuriousRay(ctx, (t - 16) / 5);
    this.particles.render(ctx);
    ctx.restore();

    const beat = t < 4.5 ? 0 : t < 9 ? 1 : t < 13 ? 2 : t < 16.5 ? 3 : 4;
    const card = t >= SCHOOL.cutsceneDuration ? 'THE FLOODED SCHOOL' : CUTSCENE_CARDS[beat];
    const cardW = Math.min(1000, W - 40);
    fillRoundRect(ctx, W / 2 - cardW / 2, H - 116, cardW, 46, 14, 'rgba(3, 12, 16, 0.72)');
    drawText(ctx, card, W / 2, H - 93, {
      size: 19,
      color: beat === 3 ? COLORS.danger : beat === 4 ? COLORS.bubble : COLORS.text,
      glow: 'rgba(180, 240, 225, 0.4)',
      glowBlur: 14,
    });
    drawText(ctx, 'THE FLOODED SCHOOL', W / 2, 64, {
      size: 30,
      color: COLORS.text,
      glow: COLORS.bubble,
      glowBlur: 20,
      alpha: 0.9,
    });
    drawText(ctx, 'ENTER — SKIP', W / 2, H - 22, { size: 12, color: COLORS.textDim, alpha: 0.7 });
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(200, 220, 235, ${this.flash * 0.4 * flashScale()})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  renderTown(ctx, level, t) {
    ctx.fillStyle = '#1c2634';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#243040';
    for (let i = 0; i < 12; i += 1) {
      const x = ((i * 173 + t * 30) % (W + 160)) - 80;
      ctx.fillRect(x, 40 + (i % 3) * 26, 90, 8);
    }
    ctx.strokeStyle = 'rgba(180, 205, 230, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 60; i += 1) {
      const x = (i * 37 + t * 260) % (W + 40) - 20;
      const y = (i * 71 + (t * 300) % 140) % H;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 20);
      ctx.stroke();
    }
    const groundY = H * 0.7;
    ctx.fillStyle = '#2c3a2c';
    ctx.fillRect(0, groundY, W, H - groundY);
    for (let i = 0; i < 6; i += 1) {
      drawHouse(ctx, 80 + i * 150, groundY - 8, 110, 120 - (i % 3) * 16, i % 2 ? '#7a5a44' : '#8a6a4c');
    }
    const waterY = H * level;
    const grad = ctx.createLinearGradient(0, waterY, 0, H);
    grad.addColorStop(0, 'rgba(60, 110, 120, 0.75)');
    grad.addColorStop(1, 'rgba(12, 30, 36, 0.92)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, waterY, W, H - waterY);
    ctx.strokeStyle = 'rgba(200, 230, 230, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = waterY + Math.sin(x * 0.05 + t * 3) * 4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  renderSunkTown(ctx, t) {
    ctx.fillStyle = '#0d1c22';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(20, 40, 44, 0.9)';
    ctx.fillRect(0, H * 0.72, W, H * 0.28);
    for (let i = 0; i < 6; i += 1) {
      drawHouse(ctx, 60 + i * 160, H * 0.68, 120, 140 - (i % 3) * 20, '#33454a', true);
    }
    for (let i = 0; i < 26; i += 1) {
      const x = ((i * 211 + t * 40) % (W + 80)) - 40;
      const y = 120 + ((i * 97) % (H - 260));
      const dir = i % 2 ? 1 : -1;
      drawFishSilhouette(ctx, x, y, 10 + (i % 3) * 4, dir);
    }
    ctx.fillStyle = 'rgba(10, 24, 26, 0.5)';
    ctx.fillRect(0, 0, W, H);
  }

  renderSchoolBuilding(ctx, t) {
    const baseY = H * 0.72;
    ctx.fillStyle = '#0a1418';
    ctx.fillRect(W / 2 - 220, baseY - 300, 440, 300);
    ctx.fillStyle = '#132228';
    ctx.fillRect(W / 2 - 200, baseY - 282, 400, 282);
    ctx.fillStyle = '#04080a';
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 6; c += 1) {
        ctx.fillRect(W / 2 - 176 + c * 62, baseY - 250 + r * 74, 40, 48);
      }
    }
    ctx.fillStyle = '#0a1418';
    ctx.fillRect(W / 2 - 34, baseY - 60, 68, 60);
    const glow = 0.2 + 0.15 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(255, 120, 120, ${glow})`;
    ctx.fillRect(W / 2 - 24, baseY - 52, 48, 10);
    drawText(ctx, 'TAKELEY PRIMARY', W / 2, baseY - 320, { size: 12, color: 'rgba(150, 190, 180, 0.5)' });
    const shy = clamp((t - 1) / 2, 0, 1);
    for (let i = 0; i < 10; i += 1) {
      const x = W / 2 + (i % 2 ? 1 : -1) * (260 + i * 30) + Math.sin(this.time + i) * 10;
      const y = 140 + ((i * 53) % 220);
      drawFishSilhouette(ctx, x, y, 12, x < W / 2 ? 1 : -1, shy);
    }
  }

  renderCuriousRay(ctx, k) {
    const p = clamp(k, 0, 1);
    const x = W / 2 - 320 + p * 260;
    const y = H * 0.5 + Math.sin(p * 6) * 20;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 1);
    drawStingrayBody(ctx, 30, {
      freshwaterRay: true,
      raw: true,
      bodyColor: COLORS.rayFresh,
      eyeColor: '#0a0a0a',
      tailPhase: this.time * 3,
      age: this.time,
    });
    ctx.restore();
  }

  renderCaughtOverlay(ctx) {
    ctx.fillStyle = `rgba(20, 3, 6, ${0.35 + 0.3 * Math.sin(this.time * 12)})`;
    ctx.fillRect(0, 0, W, H);
    drawText(ctx, 'IT FOUND YOU', W / 2, H / 2 - 10, {
      size: 40,
      color: COLORS.danger,
      glow: COLORS.danger,
      glowBlur: 24,
    });
    drawText(ctx, 'IT SEES NOTHING — BUT IT TASTES THE RUST ON YOU', W / 2, H / 2 + 40, {
      size: 14,
      color: COLORS.text,
      alpha: 0.85,
    });
  }

  renderEscapeOverlay(ctx) {
    const a = clamp(this.escapeTimer / 1.2, 0, 1);
    ctx.fillStyle = `rgba(180, 225, 235, ${a * 0.5})`;
    ctx.fillRect(0, 0, W, H);
    const card =
      this.escapeTimer < 1.1
        ? 'THE KEY TURNS. THE CHAIN FALLS.'
        : this.escapeTimer < 2.4
          ? 'THE FLOOD RUSHES IN BEHIND YOU.'
          : 'YOU SLIP OUT INTO THE FLOODED STREETS.';
    drawText(ctx, card, W / 2, H / 2, {
      size: 24,
      color: COLORS.text,
      glow: COLORS.bubble,
      glowBlur: 18,
      alpha: 0.9,
    });
    drawText(ctx, 'ENTER — SKIP', W / 2, H - 24, { size: 12, color: COLORS.textDim, alpha: 0.7 });
  }

  renderHud(ctx) {
    if (this.phase === 'cutscene') return;
    fillRoundRect(ctx, 14, 12, 322, 40, 12, 'rgba(3, 14, 14, 0.62)');
    strokeRoundRect(ctx, 14, 12, 322, 40, 12, 'rgba(140, 200, 185, 0.25)', 2);
    drawText(ctx, `KEYSHARDS ${this.shards}/${SCHOOL.shardsNeeded}`, 28, 32, {
      size: 14,
      color: this.shards >= SCHOOL.shardsNeeded ? COLORS.accent : COLORS.bubble,
      align: 'left',
    });
    drawText(ctx, `PLATES ${this.platesHeld}`, 226, 32, { size: 14, color: '#d9a06a', align: 'left' });
    if (this.keyBuilt) {
      drawText(ctx, 'KEY BUILT — REACH THE EXIT', W / 2, 32, {
        size: 13,
        color: COLORS.accent,
        glow: 'rgba(255, 209, 102, 0.5)',
        glowBlur: 12,
        alpha: 0.7 + 0.3 * Math.sin(this.time * 6),
      });
    }
    drawText(ctx, `LORE ${this.loreFound.size}/${SCHOOL.loreTotal}`, W - 28, 32, {
      size: 14,
      color: COLORS.textDim,
      align: 'right',
    });

    if (this.rumble > 0.12 && this.phase === 'play') {
      const w = 160;
      fillRoundRect(ctx, W / 2 - w / 2, 60, w, 10, 5, 'rgba(3, 14, 14, 0.6)');
      fillRoundRect(ctx, W / 2 - w / 2, 60, w * clamp(this.rumble, 0, 1), 10, 5, 'rgba(255, 90, 110, 0.8)');
      const kind = this.view === 'hall' ? 'classroom' : this.interior?.kind ?? 'classroom';
      const clue = (SCHOOL.roomMonsters[kind] ?? SCHOOL.roomMonsters.classroom).clue;
      drawText(ctx, clue, W / 2, 82, { size: 11, color: COLORS.danger, alpha: 0.85 });
    }
    if (this.view !== 'hall' && this.interior && this.interior.kind !== 'locker') {
      const nw = 120;
      fillRoundRect(ctx, W / 2 - nw / 2, 100, nw, 8, 4, 'rgba(3, 14, 14, 0.6)');
      fillRoundRect(ctx, W / 2 - nw / 2, 100, nw * clamp(this.noise, 0, 1), 8, 4, 'rgba(120, 200, 210, 0.8)');
    }

    if (this.noticeTimer > 0) {
      fillRoundRect(ctx, W / 2 - 360, H - 120, 720, 42, 12, 'rgba(3, 14, 14, 0.78)');
      drawText(ctx, this.notice, W / 2, H - 99, { size: 14, color: COLORS.text, alpha: 0.95 });
    }
  }

  resultsTitle() {
    return 'THE FLOODED SCHOOL';
  }

  resultsHeadline() {
    return this.won ? 'ESCAPED' : 'THE SCHOOL KEPT YOU';
  }

  resultsDetail() {
    return `KEYSHARDS ${this.shards}/${SCHOOL.shardsNeeded} · LORE ${this.loreFound.size}/${SCHOOL.loreTotal} · CAUGHT ${this.caughtCount}`;
  }
}

function drawHouse(ctx, x, baseY, w, h, color, sunk = false) {
  ctx.fillStyle = color;
  ctx.fillRect(x, baseY - h, w, h);
  ctx.fillStyle = sunk ? '#22343a' : '#3c2a20';
  ctx.beginPath();
  ctx.moveTo(x - 10, baseY - h);
  ctx.lineTo(x + w / 2, baseY - h - 36);
  ctx.lineTo(x + w + 10, baseY - h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = sunk ? 'rgba(20, 40, 44, 0.9)' : 'rgba(255, 214, 140, 0.55)';
  ctx.fillRect(x + 14, baseY - h + 26, 22, 24);
  ctx.fillRect(x + w - 40, baseY - h + 26, 22, 24);
}

function drawFishSilhouette(ctx, x, y, r, dir, shy = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = `rgba(150, 190, 200, ${0.5 + shy * 0.2})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.5, r * 0.7, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-r * 1.4, 0);
  ctx.lineTo(-r * 2.3, -r * 0.7);
  ctx.lineTo(-r * 2.3, r * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLocker(ctx, locker, active) {
  const { x, y, w, h } = locker;
  fillRoundRect(ctx, x - w / 2, y - h / 2, w, h, 4, '#3a4a4d');
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = active ? COLORS.accent : 'rgba(150, 200, 190, 0.4)';
  ctx.lineWidth = active ? 3 : 2;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2);
  ctx.lineTo(x, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(200, 230, 220, 0.5)';
  ctx.fillRect(x - 10, y + 6, 8, 4);
  ctx.fillRect(x + 3, y + 6, 8, 4);
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = 'rgba(20, 30, 32, 0.5)';
    ctx.fillRect(x - w / 2 + 6, y - h / 2 + 10 + i * 11, w - 12, 2);
  }
  if (locker.id % 3 === 0) {
    ctx.strokeStyle = 'rgba(220, 230, 220, 0.22)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + 8, y - h / 2 + 14 + i * 8);
      ctx.lineTo(x + w / 2 - 8, y - h / 2 + 10 + i * 8);
      ctx.stroke();
    }
  }
  if (active) {
    drawText(ctx, 'E', x, y - h / 2 - 14, { size: 14, color: COLORS.accent, glow: COLORS.accent, glowBlur: 10 });
  }
}

function drawDoor(ctx, door, active) {
  const { x, y, w, h } = door;
  const bath = door.kind === 'bathroom';
  const office = door.kind === 'office';
  const cafe = door.kind === 'cafeteria';
  const frame = bath ? '#2c4a4c' : office ? '#4a3a26' : cafe ? '#4a4030' : '#4a3a2c';
  const glow = bath ? 'rgba(150, 210, 225, 0.6)' : office ? 'rgba(220, 200, 150, 0.6)' : cafe ? 'rgba(230, 175, 110, 0.6)' : 'rgba(200, 170, 130, 0.5)';
  fillRoundRect(ctx, x - w / 2, y - h / 2, w, h, 5, frame);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = active ? COLORS.accent : glow;
  ctx.lineWidth = active ? 3 : 2;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = bath ? 'rgba(160, 220, 225, 0.4)' : office ? 'rgba(235, 215, 155, 0.35)' : cafe ? 'rgba(240, 190, 130, 0.35)' : 'rgba(180, 220, 230, 0.35)';
  ctx.beginPath();
  ctx.arc(x, y - h * 0.12, 13, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(10, 20, 22, 0.6)';
  ctx.fillRect(x - w / 2 + 6, y + h / 2 - 14, w - 12, 6);
  const label = bath ? 'WASHROOM' : office ? 'OFFICE' : cafe ? 'CAFETERIA' : 'CLASSROOM';
  fillRoundRect(ctx, x - 56, y - h / 2 - 28, 112, 20, 4, active ? 'rgba(255, 209, 102, 0.9)' : 'rgba(8, 18, 20, 0.8)');
  drawText(ctx, active ? `E — ${label}` : label, x, y - h / 2 - 18, {
    size: 11,
    color: active ? '#1a1206' : bath ? 'rgba(160, 220, 232, 0.95)' : office ? 'rgba(228, 208, 158, 0.95)' : cafe ? 'rgba(238, 190, 130, 0.95)' : 'rgba(200, 230, 220, 0.9)',
  });
}

function drawExitDoor(ctx, door, open, time) {
  const { x, y, w, h } = door;
  fillRoundRect(ctx, x, y - h / 2, w, h, 6, '#2a3a3a');
  ctx.strokeStyle = open ? COLORS.accent : 'rgba(160, 200, 195, 0.6)';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y - h / 2, w, h);
  ctx.fillStyle = open ? `rgba(255, 209, 102, ${0.3 + 0.2 * Math.sin(time * 5)})` : 'rgba(80, 120, 120, 0.5)';
  ctx.fillRect(x + 6, y - h / 2 + 6, w - 12, h - 12);
  ctx.fillStyle = open ? COLORS.accent : 'rgba(200, 230, 225, 0.7)';
  ctx.beginPath();
  ctx.moveTo(x + w + 16, y);
  ctx.lineTo(x + w + 4, y - 10);
  ctx.lineTo(x + w + 4, y + 10);
  ctx.closePath();
  ctx.fill();
  drawText(ctx, open ? 'EXIT OPEN' : 'EXIT', x + w / 2, y + h / 2 + 18, {
    size: 12,
    color: open ? COLORS.accent : COLORS.textDim,
  });
}

function drawCabinet(ctx, x, y, hiding, active) {
  const w = 76;
  const h = 120;
  fillRoundRect(ctx, x - w / 2, y - h / 2, w, h, 5, '#42514a');
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = active ? COLORS.accent : 'rgba(180, 210, 200, 0.4)';
  ctx.lineWidth = active ? 3 : 2;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2);
  ctx.lineTo(x, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(210, 230, 225, 0.6)';
  ctx.fillRect(x - 8, y, 4, 12);
  ctx.fillRect(x + 4, y, 4, 12);
  if (hiding) {
    ctx.fillStyle = 'rgba(255, 209, 102, 0.14)';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
  }
  drawText(ctx, hiding ? 'HIDING' : 'CABINET', x, y - h / 2 - 14, {
    size: 12,
    color: hiding ? COLORS.accent : COLORS.textDim,
  });
}

function drawBlackboard(ctx, x, y) {
  fillRoundRect(ctx, x - 240, y - 40, 480, 84, 6, '#203a33');
  ctx.strokeStyle = 'rgba(180, 210, 200, 0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 240, y - 40, 480, 84);
}

function drawClassroomExit(ctx, x, y) {
  fillRoundRect(ctx, x - 60, y - 24, 120, 48, 6, '#4a3a2c');
  ctx.strokeStyle = 'rgba(200, 170, 130, 0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 60, y - 24, 120, 48);
  drawText(ctx, 'HALL', x, y, { size: 13, color: COLORS.textDim });
}

function drawDesk(ctx, x, y, time) {
  ctx.fillStyle = '#3a4a3a';
  ctx.fillRect(x - 36, y - 14, 72, 20);
  ctx.fillStyle = 'rgba(20, 30, 24, 0.6)';
  ctx.fillRect(x - 36, y + 6, 72, 6);
  ctx.fillStyle = '#2a362a';
  ctx.fillRect(x - 30, y + 12, 8, 18);
  ctx.fillRect(x + 22, y + 12, 8, 18);
}

function drawMirror(ctx, x, y) {
  fillRoundRect(ctx, x - 70, y - 70, 140, 130, 6, '#8fb3b8');
  ctx.fillStyle = 'rgba(20, 44, 50, 0.8)';
  ctx.fillRect(x - 60, y - 60, 120, 110);
  ctx.strokeStyle = 'rgba(200, 230, 235, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 60, y - 60, 120, 110);
  ctx.fillStyle = 'rgba(220, 240, 245, 0.06)';
  ctx.beginPath();
  ctx.moveTo(x - 60, y + 50);
  ctx.lineTo(x - 10, y - 60);
  ctx.lineTo(x + 20, y - 60);
  ctx.lineTo(x - 30, y + 50);
  ctx.closePath();
  ctx.fill();
}

function drawSink(ctx, x, y) {
  fillRoundRect(ctx, x - 60, y - 26, 120, 52, 10, '#78908f');
  ctx.fillStyle = 'rgba(10, 20, 22, 0.6)';
  ctx.beginPath();
  ctx.ellipse(x, y - 6, 40, 16, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 210, 210, 0.5)';
  ctx.fillRect(x - 4, y - 44, 8, 20);
}

function drawStall(ctx, x, y, hiding, active) {
  const w = 88;
  const h = 224;
  fillRoundRect(ctx, x - w / 2, y - h / 2, w, h, 4, '#2c4a4c');
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = active ? COLORS.accent : 'rgba(150, 200, 200, 0.4)';
  ctx.lineWidth = active ? 3 : 2;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - 40);
  ctx.lineTo(x + w / 2, y - 40);
  ctx.stroke();
  if (hiding) {
    ctx.fillStyle = 'rgba(255, 209, 102, 0.14)';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
  }
  drawText(ctx, hiding ? 'HIDING' : 'STALL', x, y - h / 2 - 14, {
    size: 11,
    color: hiding ? COLORS.accent : COLORS.textDim,
  });
}

function drawDrain(ctx, x, y, time) {
  ctx.fillStyle = '#0a1418';
  ctx.beginPath();
  ctx.ellipse(x, y, 32, 12, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140, 190, 190, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 6 + i * 4);
    ctx.lineTo(x + 24, y - 6 + i * 4);
    ctx.stroke();
  }
  for (let i = 0; i < 3; i += 1) {
    const a = time * 2 + i * 2;
    ctx.fillStyle = 'rgba(160, 210, 210, 0.25)';
    ctx.beginPath();
    ctx.arc(x + Math.sin(a) * 14, y - 8 - ((a * 6) % 20), 2 + (i % 2), 0, TAU);
    ctx.fill();
  }
}

function drawFileCabinet(ctx, x, y) {
  fillRoundRect(ctx, x - 40, y - 90, 80, 180, 4, '#3a4a3a');
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(x - 40, y - 90, 80, 180);
  ctx.strokeStyle = 'rgba(120, 160, 120, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.strokeRect(x - 34, y - 82 + i * 58, 68, 50);
    ctx.fillStyle = 'rgba(200, 220, 200, 0.5)';
    ctx.fillRect(x - 8, y - 60 + i * 58, 16, 5);
  }
}

function drawDiploma(ctx, x, y) {
  fillRoundRect(ctx, x - 44, y - 32, 88, 64, 3, '#5a4a2c');
  ctx.fillStyle = '#d9cfa8';
  ctx.fillRect(x - 38, y - 26, 76, 52);
  ctx.strokeStyle = 'rgba(120, 100, 60, 0.6)';
  ctx.lineWidth = 1;
  for (let k = 0; k < 4; k += 1) ctx.strokeRect(x - 30, y - 20 + k * 12, 60 - (k % 2) * 18, 6);
  ctx.fillStyle = 'rgba(140, 40, 40, 0.5)';
  ctx.beginPath();
  ctx.arc(x + 22, y + 18, 5, 0, TAU);
  ctx.fill();
}

function drawBigDesk(ctx, x, y, hiding, active) {
  const w = 300;
  fillRoundRect(ctx, x - w / 2, y - 30, w, 60, 8, '#4a3a26');
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillRect(x - w / 2, y - 30, w, 60);
  ctx.strokeStyle = active ? COLORS.accent : 'rgba(180, 150, 100, 0.5)';
  ctx.lineWidth = active ? 3 : 2;
  ctx.strokeRect(x - w / 2, y - 30, w, 60);
  ctx.fillStyle = '#33281a';
  ctx.fillRect(x - w / 2 + 16, y + 30, 24, 60);
  ctx.fillRect(x + w / 2 - 40, y + 30, 24, 60);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(x - w / 2 + 40, y + 30, w - 80, 56);
  if (hiding) {
    ctx.fillStyle = 'rgba(255, 209, 102, 0.14)';
    ctx.fillRect(x - w / 2 + 40, y + 30, w - 80, 56);
  }
  drawText(ctx, hiding ? 'HIDING' : 'UNDER THE DESK', x, y - 44, {
    size: 11,
    color: hiding ? COLORS.accent : COLORS.textDim,
  });
}

function drawClog(ctx, im, time, reveal = 1) {
  const r = SCHOOL.monsterRadius * 0.7;
  ctx.save();
  ctx.globalAlpha = 0.95 * clamp(reveal ?? 1, 0, 1);
  ctx.strokeStyle = 'rgba(150, 180, 175, 0.7)';
  ctx.lineWidth = r * 0.08;
  for (let i = 0; i < 9; i += 1) {
    const a = -Math.PI * 0.5 + (i - 4) * 0.3 + Math.sin(time + i) * 0.1;
    ctx.beginPath();
    ctx.moveTo(im.x, im.y);
    ctx.quadraticCurveTo(
      im.x + Math.cos(a) * r * 1.2,
      im.y + Math.sin(a) * r * 0.9 + Math.sin(time * 2 + i) * r * 0.2,
      im.x + Math.cos(a) * r * 1.9,
      im.y + Math.sin(a) * r * 1.3,
    );
    ctx.stroke();
  }
  const blob = (dx, dy, rr, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(im.x + dx, im.y + dy, rr, 0, TAU);
    ctx.fill();
  };
  blob(0, 0, r * 1.3, '#0c1416');
  blob(-r * 0.5, r * 0.1, r * 0.7, '#9fa89f');
  blob(r * 0.5, r * 0.05, r * 0.75, '#9fa89f');
  blob(0, -r * 0.2, r * 0.9, '#b3bcb2');
  const mx = im.x;
  const my = im.y - r * 0.55;
  ctx.fillStyle = '#e6e2d6';
  ctx.beginPath();
  ctx.arc(mx, my, r * 0.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#0a0708';
  ctx.beginPath();
  ctx.arc(mx, my, r * 0.38, 0, TAU);
  ctx.fill();
  const teeth = 24;
  const step = TAU / teeth;
  ctx.fillStyle = '#f2eee2';
  for (let i = 0; i < teeth; i += 1) {
    const a = i * step + time * 0.2;
    ctx.beginPath();
    ctx.moveTo(mx + Math.cos(a - step * 0.5) * r * 0.37, my + Math.sin(a - step * 0.5) * r * 0.37);
    ctx.lineTo(mx + Math.cos(a + step * 0.5) * r * 0.37, my + Math.sin(a + step * 0.5) * r * 0.37);
    ctx.lineTo(mx + Math.cos(a) * r * 0.2, my + Math.sin(a) * r * 0.2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(180, 200, 195, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const x = im.x + (i - 2) * r * 0.5;
    ctx.beginPath();
    ctx.moveTo(x, im.y + r * 0.4);
    ctx.lineTo(x + Math.sin(time * 3 + i) * 8, im.y + r * 0.4 + 24);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPrincipal(ctx, im, time, reveal = 1, facing = 1) {
  const R = SCHOOL.monsterRadius * 0.5;
  const h = R * 2.6;
  const dir = facing >= 0 ? 1 : -1;
  ctx.save();
  ctx.globalAlpha = 0.96 * clamp(reveal ?? 1, 0, 1);
  ctx.translate(im.x, im.y);
  ctx.scale(dir, 1);
  ctx.rotate(Math.sin(time * 0.8) * 0.03);
  ctx.fillStyle = '#0c0f12';
  ctx.beginPath();
  ctx.moveTo(-R * 0.42, 0);
  ctx.lineTo(-R * 0.6, h);
  ctx.lineTo(R * 0.6, h);
  ctx.lineTo(R * 0.42, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#cdc6b6';
  ctx.beginPath();
  ctx.moveTo(-R * 0.34, 0);
  ctx.lineTo(-R * 0.5, h * 0.97);
  ctx.lineTo(R * 0.5, h * 0.97);
  ctx.lineTo(R * 0.34, 0);
  ctx.closePath();
  ctx.fill();
  const top = h * 0.1;
  const bottom = h * 0.7;
  ctx.fillStyle = '#0a0708';
  ctx.fillRect(-R * 0.16, top, R * 0.32, bottom - top);
  const teeth = 16;
  const seg = (bottom - top) / teeth;
  ctx.fillStyle = '#f2eee2';
  for (let i = 0; i < teeth; i += 1) {
    const y = top + seg * i;
    ctx.beginPath();
    ctx.moveTo(-R * 0.16, y);
    ctx.lineTo(0, y + seg * 0.5);
    ctx.lineTo(R * 0.16, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#cdc6b6';
  ctx.beginPath();
  ctx.ellipse(0, R * 0.05, R * 0.5, R * 0.36, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1a1a1e';
  ctx.beginPath();
  ctx.ellipse(R * 0.18, R * 0.02, R * 0.14, R * 0.1, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#c4bdad';
  ctx.lineWidth = R * 0.14;
  ctx.lineCap = 'round';
  const reach = R * (2.4 + Math.sin(time * 1.6) * 0.3);
  ctx.beginPath();
  ctx.moveTo(R * 0.4, h * 0.45);
  ctx.quadraticCurveTo(R * 1.5, h * 0.55, reach, h * 0.82);
  ctx.stroke();
  for (let i = 0; i < 7; i += 1) {
    const a = -0.4 + i * 0.3;
    ctx.beginPath();
    ctx.moveTo(reach, h * 0.82);
    ctx.lineTo(reach + Math.cos(a) * R * 0.55, h * 0.82 + Math.sin(a) * R * 0.55);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCafeteriaCounter(ctx, time) {
  ctx.fillStyle = '#4a4136';
  ctx.fillRect(40, H * 0.3, 92, H * 0.5);
  ctx.fillStyle = '#6a5e4c';
  ctx.fillRect(40, H * 0.3, 92, 26);
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath();
    ctx.ellipse(86, H * 0.4 + i * 62, 26, 10, 0, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255, 200, 120, 0.22)';
  ctx.beginPath();
  ctx.arc(86, H * 0.36, 42 + Math.sin(time * 3) * 5, 0, TAU);
  ctx.fill();
}

function drawLongTable(ctx, x, y) {
  ctx.fillStyle = '#5a4a34';
  ctx.fillRect(x - 90, y - 18, 180, 36);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(x - 90, y + 6, 180, 6);
  ctx.fillStyle = '#3f3526';
  ctx.fillRect(x - 96, y + 30, 192, 16);
  ctx.fillRect(x - 96, y - 46, 192, 16);
  for (let i = -1; i <= 1; i += 1) {
    ctx.fillStyle = '#8a8f96';
    ctx.fillRect(x + i * 50 - 16, y - 12, 32, 22);
  }
}

function drawFreezer(ctx, x, y, hiding, active) {
  const w = 90;
  const h = 170;
  fillRoundRect(ctx, x - w / 2, y - h / 2, w, h, 6, '#8fb0bc');
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = active ? COLORS.accent : 'rgba(200, 230, 235, 0.5)';
  ctx.lineWidth = active ? 3 : 2;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2);
  ctx.lineTo(x, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(230, 245, 250, 0.6)';
  ctx.fillRect(x - 8, y, 4, 14);
  ctx.fillRect(x + 4, y, 4, 14);
  if (hiding) {
    ctx.fillStyle = 'rgba(255, 209, 102, 0.14)';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
  }
  drawText(ctx, hiding ? 'HIDING' : 'FREEZER', x, y - h / 2 - 14, {
    size: 11,
    color: hiding ? COLORS.accent : COLORS.textDim,
  });
}

function drawCook(ctx, im, time, reveal = 1) {
  const r = SCHOOL.monsterRadius * 0.6;
  const wind = im.wind ?? 0;
  const grow = 1 + wind * 0.4;
  ctx.save();
  ctx.globalAlpha = 0.96 * clamp(reveal ?? 1, 0, 1);
  ctx.translate(im.x, im.y);
  ctx.scale(grow, grow);
  if (wind > 0.05) {
    const glow = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.6);
    glow.addColorStop(0, `rgba(255, 140, 90, ${0.3 * wind})`);
    glow.addColorStop(1, 'rgba(255, 140, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-r * 3, -r * 3, r * 6, r * 6);
  }
  ctx.fillStyle = '#0c0f12';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.25, r * 1.1, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#6b6f5a';
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.92, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#c9c2ac';
  ctx.beginPath();
  ctx.moveTo(-r * 0.7, -r * 0.1);
  ctx.lineTo(r * 0.7, -r * 0.1);
  ctx.lineTo(r * 0.5, r * 0.9);
  ctx.lineTo(-r * 0.5, r * 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a5f4c';
  ctx.lineWidth = r * 0.14;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i += 1) {
    const a = -Math.PI * 0.95 + i * 0.5 + Math.sin(time * 1.5 + i) * 0.12;
    const reach = r * (1.9 - wind * 0.3);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7);
    ctx.quadraticCurveTo(Math.cos(a) * reach * 1.4, Math.sin(a) * reach * 1.4, Math.cos(a) * reach * 1.9, Math.sin(a) * reach * 1.9);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(-r * 0.32, -r * 0.34, r * 0.16, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.32, -r * 0.34, r * 0.16, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#0a0708';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.26, r * 0.72, r * 0.3, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#f2eee2';
  const teeth = 12;
  for (let i = 0; i < teeth; i += 1) {
    const a = (i / (teeth - 1)) * Math.PI;
    const tx = -Math.cos(a) * r * 0.64;
    const ty = r * 0.26 + Math.sin(a) * r * 0.26;
    ctx.beginPath();
    ctx.moveTo(tx - r * 0.05, ty);
    ctx.lineTo(tx + r * 0.05, ty);
    ctx.lineTo(tx, ty - r * 0.13);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawGlimpse(ctx, g, time) {
  const alpha = clamp((g.life / g.maxLife) * 0.7, 0, 0.7);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(g.x, g.y);
  if (g.kind === 'bathroom') {
    ctx.fillStyle = '#9fa89f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 40, 26, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0a0708';
    ctx.beginPath();
    ctx.arc(0, -18, 14, 0, TAU);
    ctx.fill();
  } else if (g.kind === 'office') {
    ctx.fillStyle = '#cdc6b6';
    ctx.fillRect(-8, -90, 16, 90);
    ctx.fillStyle = '#0a0708';
    ctx.fillRect(-3, -84, 6, 40);
  } else if (g.kind === 'cafeteria') {
    ctx.fillStyle = '#6b6f5a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 24, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0a0708';
    ctx.beginPath();
    ctx.ellipse(0, 6, 20, 8, 0, 0, Math.PI);
    ctx.fill();
  } else {
    ctx.fillStyle = '#cdc6b6';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 14, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0a0708';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawItem(ctx, item, time) {
  const { kind, x, y } = item;
  const pulse = 1 + Math.sin(time * 4) * 0.05;
  if (kind === 'plate') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 2 + x) * 0.06);
    drawRustedPlate(ctx, 0, 0, 26 * pulse, time, 1);
    ctx.restore();
    drawText(ctx, 'RUSTED PLATE', x, y + 40, { size: 11, color: '#d9a06a' });
  } else if (kind === 'shard') {
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = COLORS.bubble;
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#bfefff';
    ctx.beginPath();
    ctx.moveTo(0, -28 * pulse);
    ctx.lineTo(16, -4);
    ctx.lineTo(6, 28 * pulse);
    ctx.lineTo(-14, 6);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#eaf9ff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    drawText(ctx, 'KEYSHARD', x, y + 44, { size: 11, color: COLORS.bubble });
  } else {
    fillRoundRect(ctx, x - 30, y - 24, 60, 48, 4, '#e6ddc4');
    ctx.strokeStyle = 'rgba(140, 120, 80, 0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 30, y - 24, 60, 48);
    ctx.fillStyle = 'rgba(120, 100, 70, 0.5)';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(x - 22, y - 16 + i * 10, 44, 3);
    drawText(ctx, 'LORE', x, y + 40, { size: 11, color: COLORS.textDim });
  }
}

function drawRustedPlate(ctx, x, y, r, time, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#7d5c3f';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.8, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220, 200, 170, 0.5)';
  ctx.lineWidth = r * 0.12;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#b98a52';
  for (let i = 0; i < 4; i += 1) {
    const a = time * 0.4 + (i * TAU) / 4;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.1, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function moraySpine(time) {
  const N = 30;
  const L = 5.2;
  const pts = [];
  for (let i = 0; i <= N; i += 1) {
    const t = i / N;
    const off = Math.sin(t * 4.6 - time * 3.2) * (0.1 + 0.5 * t);
    const w = t < 0.12 ? 0.42 + 0.1 * (t / 0.12) : 0.52 * (1 - (t - 0.12) / 0.88);
    pts.push({ d: t * L, off, w });
  }
  return pts;
}

function drawMonster(ctx, m, time, reveal = 1) {
  const r = SCHOOL.monsterRadius;
  const heading = m.heading ?? 0;
  const fx = Math.cos(heading);
  const fy = Math.sin(heading);
  const px = -fy;
  const py = fx;
  const pts = moraySpine(time).map((s) => ({
    x: m.x - fx * s.d * r + px * s.off * r,
    y: m.y - fy * s.d * r + py * s.off * r,
    w: s.w,
  }));
  ctx.save();
  ctx.globalAlpha = 0.96 * clamp(reveal ?? 1, 0, 1);

  const glow = ctx.createRadialGradient(m.x, m.y, r * 0.4, m.x, m.y, r * 5);
  glow.addColorStop(0, 'rgba(219, 224, 214, 0.15)');
  glow.addColorStop(1, 'rgba(219, 224, 214, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(m.x - r * 7, m.y - r * 6, r * 13, r * 12);

  for (const [anchor, side, phase] of [
    [22, 1, 0],
    [25, -1, 1.6],
    [28, 1, 3.2],
    [30, -1, 4.8],
  ]) {
    const a = pts[anchor];
    drawTrailingTentacle(ctx, r, a.x, a.y, side, phase, time, fx, fy, px, py);
  }

  drawCircles(ctx, pts, r, '#0c0f12', 1.16);
  drawCircles(ctx, pts, r, '#d7d3c9', 1);
  drawCircles(ctx, pts, r, '#efeade', 0.5, 0, -r * 0.04);

  for (let i = 2; i < pts.length; i += 1) drawSpineAt(ctx, r, pts, i);

  drawMouth(ctx, m.x + fx * r * 0.4, m.y + fy * r * 0.4, r * 0.42, time);
  ctx.restore();
}

function drawMonsterHead(ctx, target, time, reveal = 1, phase = 0) {
  const r = SCHOOL.monsterRadius;
  const baseX = W * 0.5 + Math.sin(time * 0.5 + phase) * r * 0.5;
  const baseY = H + r * 0.6;
  const dx = target.x - baseX;
  const dy = target.y - baseY;
  const dl = Math.hypot(dx, dy) || 1;
  const px = -dy / dl;
  const py = dx / dl;
  const N = 24;
  const neck = [];
  for (let i = 0; i <= N; i += 1) {
    const t = i / N;
    const wave = Math.sin(t * 4.2 - time * 3 + phase) * r * 0.55 * t;
    const w = 0.34 + 0.26 * (1 - t);
    neck.push({ x: baseX + dx * t + px * wave, y: baseY + dy * t + py * wave, w });
  }
  ctx.save();
  ctx.globalAlpha = 0.96 * clamp(reveal ?? 1, 0, 1);
  drawCircles(ctx, neck, r, '#0c0f12', 1.14);
  drawCircles(ctx, neck, r, '#d7d3c9', 1);
  drawCircles(ctx, neck, r, '#efeade', 0.5, 0, -r * 0.03);
  for (let i = 2; i < neck.length - 1; i += 1) drawSpineAt(ctx, r, neck, i);
  drawMouth(ctx, target.x, target.y, r * 0.42, time + phase);
  ctx.restore();
}

function drawTrailingTentacle(ctx, r, ax, ay, side, phase, time, fx, fy, px, py) {
  const len = r * (2.1 + (phase % 1) * 0.6);
  const sway = Math.sin(time * 2.6 + phase) * r * 0.6;
  const tx = ax - fx * len + px * (side * r * 0.7 + sway);
  const ty = ay - fy * len + py * (side * r * 0.7 + sway);
  const cx = (ax + tx) / 2 + px * side * r * 0.5;
  const cy = (ay + ty) / 2 + py * side * r * 0.5;
  const steps = 18;
  const point = (t) => {
    const u = 1 - t;
    return {
      x: u * u * ax + 2 * u * t * cx + t * t * tx,
      y: u * u * ay + 2 * u * t * cy + t * t * ty,
      rad: r * (0.2 - 0.17 * t),
    };
  };
  ctx.fillStyle = '#0c0f12';
  for (let i = 0; i <= steps; i += 1) {
    const p = point(i / steps);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.rad * 1.16, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#d3cec3';
  for (let i = 0; i <= steps; i += 1) {
    const p = point(i / steps);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.rad, 0, TAU);
    ctx.fill();
  }
}

function drawCircles(ctx, arr, r, color, scale, dx = 0, dy = 0) {
  ctx.fillStyle = color;
  for (const p of arr) {
    ctx.beginPath();
    ctx.arc(p.x + dx, p.y + dy, p.w * r * scale, 0, TAU);
    ctx.fill();
  }
}

function drawSpineAt(ctx, r, pts, i) {
  const a = pts[Math.max(0, i - 1)];
  const b = pts[Math.min(pts.length - 1, i + 1)];
  let nx = -(b.y - a.y);
  let ny = b.x - a.x;
  const l = Math.hypot(nx, ny) || 1;
  nx /= l;
  ny /= l;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const p = pts[i];
  const bx = p.x + nx * p.w * r * 0.9;
  const by = p.y + ny * p.w * r * 0.9;
  const length = r * (0.5 + 0.85 * ((i * 0.6180339887) % 1));
  const spread = r * 0.075;
  ctx.fillStyle = '#07080a';
  ctx.beginPath();
  ctx.moveTo(bx + ny * spread, by - nx * spread);
  ctx.lineTo(bx - ny * spread, by + nx * spread);
  ctx.lineTo(bx + nx * length, by + ny * length);
  ctx.closePath();
  ctx.fill();
}

function drawMouth(ctx, x, y, R, time) {
  ctx.fillStyle = '#e7e2d6';
  ctx.beginPath();
  ctx.arc(x, y, R * 1.06, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#0a0708';
  ctx.beginPath();
  ctx.arc(x, y, R * 0.88, 0, TAU);
  ctx.fill();
  const maw = ctx.createRadialGradient(x, y, R * 0.08, x, y, R * 0.88);
  maw.addColorStop(0, 'rgba(66, 10, 14, 0.9)');
  maw.addColorStop(1, 'rgba(0, 0, 0, 0.96)');
  ctx.fillStyle = maw;
  ctx.beginPath();
  ctx.arc(x, y, R * 0.88, 0, TAU);
  ctx.fill();
  const teeth = 28;
  const step = TAU / teeth;
  ctx.fillStyle = '#f4efe3';
  for (let i = 0; i < teeth; i += 1) {
    const a = i * step + time * 0.2;
    const p1x = x + Math.cos(a - step * 0.5) * R * 0.84;
    const p1y = y + Math.sin(a - step * 0.5) * R * 0.84;
    const p2x = x + Math.cos(a + step * 0.5) * R * 0.84;
    const p2y = y + Math.sin(a + step * 0.5) * R * 0.84;
    const tx = x + Math.cos(a) * R * 0.48;
    const ty = y + Math.sin(a) * R * 0.48;
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.lineTo(tx, ty);
    ctx.closePath();
    ctx.fill();
  }
}
