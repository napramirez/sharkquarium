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
  COLORS,
  SHOP_KEY,
  LOGICAL_WIDTH,
  LOGICAL_HEIGHT,
  SANDLURK,
  SANDLURK_PALETTE,
} from '../config.js';
import { drawMantisShrimpBody } from '../entities/mantisshrimp.js';

const W = LOGICAL_WIDTH;
const H = LOGICAL_HEIGHT;

const INTRO_CARDS = [
  'A BRIGHT REEF — CORAL, SUNLIGHT, AND ONE CURIOUS BLUE-SPOTTED STINGRAY.',
  'IT HAS LIVED HERE ALL ITS LIFE. IT KNOWS EVERY CORAL.',
  'IT NEVER NOTICES THE SAND... OR WHAT THE SAND IS BREATHING.',
  'SOMETHING GIGANTIC AND BLIND LURKS UNDERNEATH.',
];

const OUTRO_CARDS = [
  'THE OPEN WATER IS JUST AHEAD.',
  'THE SAND ERUPTS BEHIND YOU — A WALL OF MOUTH AND BRISTLES.',
  'IT SNAPS AT THE EMPTY REEF. YOU ARE GONE.',
];

export class SandlurkScene extends MinigameScene {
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

  platformAt(x, y) {
    for (const p of this.platforms) {
      const dx = (x - p.x) / p.rx;
      const dy = (y - p.y) / p.ry;
      if (dx * dx + dy * dy <= 1) return p;
    }
    return null;
  }

  autoLines(kind, index, count) {
    const fixed = {
      stingray: [
        'STAY ON THE CORAL — IT CANNOT FEEL YOU THERE.',
        'I HAVE NEVER SEEN ITS EYES. I DO NOT THINK IT HAS ANY.',
        'THE SAND BREATHES. LISTEN FOR IT.',
      ],
      shark: [
        'I DO NOT EAT NEIGHBOURS. MOSTLY.',
        'KEEP YOUR STEPS QUIET AND IT SLIDES RIGHT PAST YOU.',
        'THE BRIGHT CORAL IS SAFE. TRUST THE REEF.',
      ],
      crab: [
        'STEP ON THE CORAL PADS. IT CANNOT HEAR YOU THERE.',
        'IF IT RISES, FREEZE. BLIND THINGS LOSE INTEREST.',
        'THE OPEN WATER IS TO THE RIGHT. HURRY QUIETLY.',
      ],
      mantis: [
        'I USED TO PUNCH THINGS FOR FUN. NOW I JUST STAY QUIET.',
        'THE SAND SMELLS LIKE RUST AND OLD SHELLS.',
        'STEP ON THE CORAL. HOLD STILL. THAT IS ALL I KNOW.',
      ],
      school: [
        'ONE... TWO... THREE... WE ARE ALL HERE. PROBABLY.',
        'THE SAND MOVED WHEN YOU SWAM.',
        'STAY ON THE CORAL AND HOLD STILL.',
        'WE HAVE SEEN IT TAKE THE LOUD ONES.',
      ],
    }[kind] ?? [];
    const subjects = ['THE SAND', 'THE MONSTER', 'THE REEF', 'THE CORAL'];
    const verbs = ['RUMBLES', 'WAITS', 'SHIFTS', 'LISTENS'];
    const places = ['BENEATH THE PADS', 'BY THE EXIT', 'UNDER THE FISH', 'IN THE DEEP SAND'];
    const lines = [];
    for (let i = 0; i < count; i += 1) {
      const base = fixed[(i + index) % fixed.length];
      const auto = `${subjects[(index + i * 2) % subjects.length]} ${verbs[(index + i + 1) % verbs.length]} ${places[(index * 3 + i) % places.length]}.`;
      lines.push(i % 2 === 0 ? base : auto);
    }
    return lines;
  }

  makeResident(kind, x, y, index) {
    const label = kind === 'school' ? 'SCHOOL OF FISH' : kind === 'mantis' ? 'MANTIS SHRIMP' : kind.toUpperCase();
    const resident = {
      kind,
      x,
      y,
      label,
      phase: rand(0, TAU),
      radius: kind === 'school' ? 46 : 30,
      next: 0,
      lines: [],
      responders: [],
      fish: [],
      fleeing: false,
      fled: false,
      vx: 0,
      vy: 0,
    };
    if (kind === 'school') {
      for (let i = 0; i < 12; i += 1) {
        resident.fish.push({
          dx: rand(-44, 44),
          dy: rand(-30, 30),
          phase: rand(0, TAU),
          color: ['#ffd166', '#ff8fa3', '#8fe14a', '#63e6ff'][i % 4],
        });
      }
      const schoolLines = this.autoLines('school', index, 4);
      resident.responders = schoolLines.map((line, i) => ({ name: `FISH ${i + 1}`, line }));
    } else {
      resident.lines = this.autoLines(kind, index, 4);
    }
    return resident;
  }

  nearestResident() {
    let best = null;
    let bestDist = 90;
    for (const r of this.residents) {
      if (r.fleeing || r.fled) continue;
      const d = Math.hypot(this.player.x - r.x, this.player.y - r.y);
      if (d < bestDist) {
        best = r;
        bestDist = d;
      }
    }
    return best;
  }

  residentFleeSpeed(kind) {
    if (kind === 'shark') return 240;
    if (kind === 'crab') return 120;
    if (kind === 'school') return 200;
    return 180;
  }

  updateResidents(dt) {
    for (const r of this.residents) {
      if (!r.fleeing || r.fled) continue;
      const dx = r.x - this.hunter.x;
      const dy = r.y - this.hunter.y;
      const d = Math.hypot(dx, dy) || 1;
      const sp = this.residentFleeSpeed(r.kind);
      const ease = 1 - Math.exp(-4 * dt);
      r.vx += ((dx / d) * sp - r.vx) * ease;
      r.vy += ((dy / d) * sp - r.vy) * ease;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      if (r.x < -90 || r.x > this.worldW + 90 || r.y < -90 || r.y > this.worldH + 90) r.fled = true;
    }
  }

  askResident(resident) {
    if (resident.kind === 'school') {
      this.dialogue = {
        title: resident.label,
        entries: resident.responders.map((r) => ({ name: r.name, line: r.line })),
        timer: 8,
      };
    } else {
      const line = resident.lines[resident.next % resident.lines.length];
      resident.next += 1;
      this.dialogue = { title: resident.label, entries: [{ name: resident.label, line }], timer: 6 };
    }
    this.game.audio.tone({ freq: 520, endFreq: 640, type: 'triangle', duration: 0.12, volume: 0.14 });
  }

  buildRound() {
    this.elapsed = 0;
    this.won = false;
    this.reward = 0;
    this.newRecord = null;
    this.flash = 0;
    this.shake = 0;
    this.particles = null;
    this.worldW = SANDLURK.worldW;
    this.worldH = SANDLURK.worldH;
    this.exitX = this.worldW - 120;
    this.player = {
      x: SANDLURK.startX,
      y: SANDLURK.startY,
      vx: 0,
      vy: 0,
      radius: SANDLURK.playerRadius,
      heading: 0,
    };
    this.sandRipples = [];
    for (let i = 0; i < 46; i += 1) {
      this.sandRipples.push({
        x: rand(0, this.worldW - 80),
        y: rand(30, this.worldH - 30),
        len: rand(36, 96),
        phase: rand(0, TAU),
      });
    }
    this.corals = [];
    const coralColors = ['#ff8fa3', '#ffd166', '#8fe14a', '#c9a6ff', '#ff9d5c', '#63e6ff', '#ffb3d9'];
    for (let i = 0; i < 64; i += 1) {
      this.corals.push({
        x: rand(30, this.worldW * 0.62),
        y: rand(40, this.worldH - 40),
        r: rand(12, 30),
        color: coralColors[i % coralColors.length],
        phase: rand(0, TAU),
      });
    }
    this.checkpoints = [];
    for (let i = 1; i <= SANDLURK.checkpoints; i += 1) {
      const x = SANDLURK.startX + (i / (SANDLURK.checkpoints + 1)) * (this.exitX - SANDLURK.startX);
      this.checkpoints.push({ x, y: SANDLURK.startY, radius: 64, reached: false });
    }
    this.checkpoint = { x: this.player.x, y: this.player.y };
    this.platforms = SANDLURK.platforms.map((p, i) => ({
      ...p,
      phase: rand(0, TAU),
      color: ['#ff7f8f', '#ffb347', '#7be0c2', '#c79bff', '#ffd166'][i % 5],
    }));
    this.residents = [
      this.makeResident('stingray', 400, 640, 0),
      this.makeResident('mantis', 1500, 260, 1),
      this.makeResident('shark', 760, 240, 2),
      this.makeResident('shark', 1860, 720, 3),
      this.makeResident('crab', 980, 860, 4),
      this.makeResident('crab', 1320, 220, 5),
      this.makeResident('school', 620, 600, 6),
      this.makeResident('school', 1620, 600, 7),
    ];
    this.dialogue = null;
    this.onCoral = false;
    this.nearResident = null;
    this.level = 1;
    this.levelBanner = 0;
    this.noise = 0.15;
    this.hunter = {
      x: this.worldW * 0.58,
      y: this.worldH * 0.42,
      radius: SANDLURK.hunter.radius,
      age: 0,
      heading: 0,
      reveal: 0,
      targetX: this.worldW * 0.4,
      targetY: this.worldH * 0.5,
      wanderTimer: 2,
      walk: 0,
      emerge: 0,
    };
    this.hunterRate = 0;
    this.updateCamera();
    this.phase = 'intro';
    this.introTimer = 0;
    this.introEvents = new Set();
  }

  startIntro() {
    this.phase = 'intro';
    this.introTimer = 0;
    this.introEvents = new Set();
    this.updateCamera();
    this.game.audio.tone({ freq: 220, endFreq: 360, type: 'triangle', duration: 0.8, volume: 0.16 });
  }

  startLevel2() {
    if (this.level >= 2) return;
    this.level = 2;
    this.levelBanner = 3.2;
    const p = this.player;
    this.hunter.x = clamp(p.x + 280, 80, this.worldW - 80);
    this.hunter.y = clamp(p.y + rand(-90, 90), 80, this.worldH - 80);
    this.hunter.emerge = 0;
    this.hunter.walk = 0;
    for (const r of this.residents) {
      r.fleeing = true;
      const dx = r.x - this.hunter.x;
      const dy = r.y - this.hunter.y;
      const d = Math.hypot(dx, dy) || 1;
      const sp = this.residentFleeSpeed(r.kind);
      r.vx = (dx / d) * sp;
      r.vy = (dy / d) * sp;
    }
    this.game.audio.noise({ duration: 1.2, volume: 0.28, type: 'lowpass', filterFreq: 700, filterEnd: 100 });
  }

  startOutro() {
    this.phase = 'outro';
    this.outroTimer = 0;
    this.outroEvents = new Set();
    this.shake = 0;
    this.flash = 0;
    this.game.audio.noise({ duration: 1.1, volume: 0.3, type: 'lowpass', filterFreq: 900, filterEnd: 120 });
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
    this.noise = Math.min(this.noise, 0.5);
    this.game.audio.noise({ duration: 0.7, volume: 0.34, type: 'lowpass', filterFreq: 1200, filterEnd: 130 });
    this.game.audio.tone({ freq: 60, endFreq: 24, type: 'sawtooth', duration: 1.2, volume: 0.4 });
  }

  respawn() {
    this.player.x = this.checkpoint.x;
    this.player.y = this.checkpoint.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.noise = 0.2;
    this.shake = 0;
    this.flash = 0;
    this.hunter.x = clamp(this.player.x + 820, 60, this.worldW - 60);
    this.hunter.y = rand(90, this.worldH - 90);
    this.hunter.reveal = 0;
    this.hunter.emerge = this.level === 2 ? 1 : 0;
    this.hunter.walk = 0;
    this.updateCamera();
    this.phase = 'play';
    this.game.audio.tone({ freq: 300, endFreq: 620, type: 'triangle', duration: 0.3, volume: 0.2 });
  }

  updateCamera() {
    this.cameraX = clamp(this.player.x - W / 2, 0, Math.max(0, this.worldW - W));
    this.cameraY = clamp(this.player.y - H / 2, 0, Math.max(0, this.worldH - H));
  }

  updatePlayer(dt, input) {
    const p = this.player;
    let hx = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0);
    let hy = (input.isDown('down') ? 1 : 0) - (input.isDown('up') ? 1 : 0);
    if (input.pointer.down || input.pointer.look) {
      const drag = Math.hypot(input.pointer.dragX, input.pointer.dragY);
      if (drag > 16) {
        hx = input.pointer.dragX / drag;
        hy = input.pointer.dragY / drag;
      }
    }
    const len = Math.hypot(hx, hy);
    const dx = len > 0 ? hx / len : 0;
    const dy = len > 0 ? hy / len : 0;
    const ease = 1 - Math.exp(-SANDLURK.response * dt);
    p.vx += (dx * SANDLURK.maxSpeed - p.vx) * ease;
    p.vy += (dy * SANDLURK.maxSpeed - p.vy) * ease;
    p.x = clamp(p.x + p.vx * dt, p.radius, this.worldW - p.radius);
    p.y = clamp(p.y + p.vy * dt, p.radius, this.worldH - p.radius);
    if (Math.hypot(p.vx, p.vy) > 20) p.heading = Math.atan2(p.vy, p.vx);
  }

  updateHunter(dt) {
    const h = this.hunter;
    const p = this.player;
    h.age += dt;
    const locked = this.noise > SANDLURK.hunter.lockNoise && !this.onCoral;
    const over = clamp((this.noise - SANDLURK.hunter.lockNoise) / (1 - SANDLURK.hunter.lockNoise), 0, 1);

    let tx = h.targetX;
    let ty = h.targetY;
    let speed = SANDLURK.hunter.baseSpeed;
    if (locked) {
      tx = p.x;
      ty = p.y;
      speed = lerp(SANDLURK.hunter.baseSpeed, SANDLURK.hunter.huntSpeed, over);
      this.hunterRate = over;
    } else {
      this.hunterRate = Math.max(0, this.hunterRate - dt);
      h.wanderTimer -= dt;
      if (h.wanderTimer <= 0) {
        h.wanderTimer = rand(2.2, 4.2);
        h.targetX = rand(60, this.worldW - 60);
        h.targetY = rand(60, this.worldH - 60);
      }
      tx = h.targetX;
      ty = h.targetY;
      speed = SANDLURK.hunter.baseSpeed * 0.7;
    }

    const dx = tx - h.x;
    const dy = ty - h.y;
    const d = Math.hypot(dx, dy) || 1;
    const step = Math.min(speed * dt, d);
    h.x += (dx / d) * step;
    h.y += (dy / d) * step;
    h.x = clamp(h.x, 40, this.worldW - 40);
    h.y = clamp(h.y, 40, this.worldH - 40);
    h.heading = Math.atan2(dy, dx);
    h.walk = (h.walk ?? 0) + (step / Math.max(1, h.radius)) * 4.5;
    if (this.level === 2 && (h.emerge ?? 0) < 1) {
      h.emerge = clamp((h.emerge ?? 0) + dt / (SANDLURK.emergeTime || 2.6), 0, 1);
    }

    const dist = Math.hypot(p.x - h.x, p.y - h.y);
    const revealTarget = dist < SANDLURK.hunter.revealRange || locked ? 1 : 0;
    h.reveal = clamp(h.reveal + (revealTarget ? dt * 0.9 : -dt * 0.7), 0, 1);

    const heartbeat = locked ? 0.7 + over * 1.6 : 0.4;
    this.hunterBeat = (this.hunterBeat ?? 1) - dt * heartbeat;
    if (this.hunterBeat <= 0 && dist < SANDLURK.hunter.revealRange) {
      this.hunterBeat = 0.9;
      const pan = this.game.audio.panFor(h.x - this.cameraX, p.x - this.cameraX, W / 2);
      const vol = 0.05 + over * 0.12;
      this.game.audio.tone({ freq: 72, endFreq: 40, type: 'sine', duration: 0.16, volume: vol, pan });
      this.game.audio.tone({ freq: 60, endFreq: 32, type: 'sine', duration: 0.2, volume: vol * 0.7, delay: 0.17, pan });
    }

    if (!this.onCoral && dist < h.radius + p.radius + SANDLURK.hunter.catch && !(this.noise < SANDLURK.hunter.lockNoise * 0.5)) {
      this.scare();
    }
  }

  updateRound(dt, input) {
    const p = this.player;
    this.updatePlayer(dt, input);
    this.updateCamera();

    const safe = Boolean(this.platformAt(p.x, p.y));
    this.onCoral = safe;
    const speed = Math.hypot(p.vx, p.vy);
    if (safe) this.noise = clamp(this.noise - SANDLURK.noiseDecay * 1.5 * dt, 0, 1);
    else if (speed > 50) this.noise = clamp(this.noise + SANDLURK.noiseRise * dt, 0, 1);
    else this.noise = clamp(this.noise - SANDLURK.noiseDecay * dt, 0, 1);

    if (this.dialogue) {
      this.dialogue.timer -= dt;
      if (this.dialogue.timer <= 0) this.dialogue = null;
    }
    this.nearResident = this.nearestResident();
    if (input.wasPressed('cycleAnchor') && this.nearResident) this.askResident(this.nearResident);

    this.levelBanner = Math.max(0, (this.levelBanner ?? 0) - dt);
    for (let i = 0; i < this.checkpoints.length; i += 1) {
      const cp = this.checkpoints[i];
      if (!cp.reached && Math.hypot(p.x - cp.x, p.y - cp.y) < cp.radius + p.radius) {
        cp.reached = true;
        this.checkpoint = { x: cp.x, y: cp.y };
        this.game.audio.tone({ freq: 520, endFreq: 780, type: 'triangle', duration: 0.24, volume: 0.2 });
        if (i === 0 && this.level === 1) this.startLevel2();
      }
    }

    this.updateResidents(dt);
    this.updateHunter(dt);
    if (this.phase !== 'play') return;

    if (p.x >= this.exitX - 30) this.startOutro();
  }

  updateIntro(dt, input) {
    this.introTimer += dt;
    if (this.introTimer > 2.2 && !this.introEvents.has('hint')) {
      this.introEvents.add('hint');
      this.game.audio.tone({ freq: 180, endFreq: 90, type: 'sine', duration: 0.6, volume: 0.14 });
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
    if (this.outroTimer > 1.0 && !this.outroEvents.has('erupt')) {
      this.outroEvents.add('erupt');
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
      this.renderCutscene(ctx, this.introTimer, INTRO_CARDS, 'THE SANDLURK', 'A BRIGHT REEF — WHAT WAITS BENEATH', false);
      return;
    }
    if (this.phase === 'outro') {
      this.renderCutscene(ctx, this.outroTimer, OUTRO_CARDS, 'THE SANDLURK', 'THE SAND ERUPTS', true);
      return;
    }
    drawWater(ctx, W, H, this.time, SANDLURK_PALETTE);
    ctx.save();
    if (this.shake > 0) {
      ctx.translate(rand(-1, 1) * 9 * this.shake * shakeScale(), rand(-1, 1) * 9 * this.shake * shakeScale());
    }
    ctx.save();
    ctx.translate(-this.cameraX, -this.cameraY);
    this.renderWorld(ctx);
    this.renderHunter(ctx);
    this.renderPlayer(ctx);
    ctx.restore();
    ctx.restore();
    this.renderHud(ctx);
    this.renderDialogue(ctx);
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255, 90, 110, ${this.flash * 0.4 * flashScale()})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (this.phase === 'scare') this.renderScare(ctx);
    else if (this.phase === 'results') this.renderResults(ctx);
  }

  renderPlatform(ctx, p) {
    const bob = Math.sin(this.time * 2 + p.phase) * 2;
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#031822';
    ctx.beginPath();
    ctx.ellipse(p.x + 8, p.y + 12, p.rx + 10, p.ry + 8, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#7a4f8f';
    ctx.strokeStyle = '#3a2350';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + bob, p.rx + 8, p.ry + 8, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 2 + bob, p.rx, p.ry, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 8 + bob, p.rx * 0.78, p.ry * 0.7, 0, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      const a = p.phase + i * 2.2;
      const tx = p.x + Math.cos(a) * p.rx * 0.5;
      const ty = p.y + Math.sin(a) * p.ry * 0.45 + bob;
      ctx.fillStyle = i % 2 === 0 ? '#ffd166' : '#ff8fa3';
      ctx.beginPath();
      ctx.arc(tx, ty, 7 + (i % 2) * 3, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(60, 25, 50, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  drawBlueSpottedRay(ctx, r, time, phase = 0) {
    const flap = Math.sin(time * 3 + phase) * 0.12;
    ctx.save();
    ctx.fillStyle = '#c9a06a';
    ctx.strokeStyle = '#4a3520';
    ctx.lineWidth = Math.max(2.5, r * 0.1);
    ctx.save();
    ctx.scale(1, 1 + flap);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.05, r * 0.7, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = Math.max(3, r * 0.14);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.9, 0);
    ctx.quadraticCurveTo(-r * 1.55, r * 0.35 * flap, -r * 1.95, r * 0.14);
    ctx.stroke();
    for (const spot of [[-0.47, -0.2], [0.27, 0.2], [0.53, -0.13], [-0.2, 0.27], [0.0, -0.35]]) {
      ctx.fillStyle = '#3fd0ff';
      ctx.beginPath();
      ctx.arc(spot[0] * r, spot[1] * r, Math.max(1.6, r * 0.11), 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#bff6ff';
      ctx.beginPath();
      ctx.arc(spot[0] * r - r * 0.03, spot[1] * r - r * 0.03, Math.max(0.7, r * 0.035), 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#10232a';
    ctx.beginPath();
    ctx.arc(r * 0.6, -r * 0.13, Math.max(1.6, r * 0.087), 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(r * 0.6, r * 0.17, Math.max(1.6, r * 0.087), 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  renderResident(ctx, r) {
    if (r.fled) return;
    const bob = Math.sin(this.time * (r.fleeing ? 8 : 2) + r.phase) * (r.fleeing ? 5 : 3);
    if (!r.fleeing) {
      drawText(ctx, r.label, r.x + 34, r.y - 26 + bob, { size: 10, color: 'rgba(234, 246, 255, 0.78)', align: 'left' });
    }
    ctx.save();
    ctx.translate(r.x, r.y + bob);
    if (r.fleeing && r.vx < 0) ctx.scale(-1, 1);
    if (r.kind === 'school') {
      for (const f of r.fish) {
        const wig = Math.sin(this.time * 6 + f.phase) * 4;
        const fx = f.dx + Math.cos(this.time * 1.4 + f.phase) * 8;
        const fy = f.dy + Math.sin(this.time * 1.8 + f.phase) * 6 + wig * 0.4;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(Math.cos(this.time * 1.4 + f.phase) >= 0 ? 1 : -1, 1);
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 5, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(-15, -4);
        ctx.lineTo(-15, 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#10232a';
        ctx.beginPath();
        ctx.arc(4, -1, 1.5, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    } else if (r.kind === 'stingray') {
      this.drawBlueSpottedRay(ctx, 30, this.time, r.phase);
    } else if (r.kind === 'mantis') {
      drawMantisShrimpBody(ctx, 22, { armPhase: this.time * 6 + r.phase, swim: false });
    } else if (r.kind === 'shark') {
      const wig = Math.sin(this.time * 2.4 + r.phase) * 4;
      ctx.fillStyle = '#6f8fa6';
      ctx.strokeStyle = '#1d3342';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 34, 16, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.lineTo(-50, -12 + wig);
      ctx.lineTo(-44, 0);
      ctx.lineTo(-50, 12 - wig);
      ctx.closePath();
      ctx.fillStyle = '#5d7d92';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2, -15);
      ctx.lineTo(8, -30);
      ctx.lineTo(14, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d9e8f0';
      ctx.beginPath();
      ctx.ellipse(8, 4, 18, 8, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#10232a';
      ctx.beginPath();
      ctx.arc(22, -4, 2.6, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#1d3342';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(24, 6);
      ctx.lineTo(30, 7);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#e0703f';
      ctx.strokeStyle = '#4a1c0c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 16, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#4a1c0c';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        for (let i = 0; i < 2; i += 1) {
          const a = this.time * 4 + i * 1.2 + (side > 0 ? Math.PI : 0);
          ctx.beginPath();
          ctx.moveTo(side * 16, -4 + i * 8);
          ctx.lineTo(side * (26 + Math.sin(a) * 4), -10 + i * 10);
          ctx.stroke();
        }
        ctx.fillStyle = '#f29a5c';
        ctx.beginPath();
        ctx.arc(side * 24, -8 + Math.sin(this.time * 3 + side) * 3, 8, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#fff6e0';
      ctx.beginPath();
      ctx.arc(-7, -6, 4, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(7, -6, 4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#20140c';
      ctx.beginPath();
      ctx.arc(-6, -6, 2, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(8, -6, 2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  renderWorld(ctx) {
    const grad = ctx.createLinearGradient(0, 0, this.worldW, this.worldH);
    grad.addColorStop(0, '#0e7f98');
    grad.addColorStop(0.55, '#0b4f66');
    grad.addColorStop(1, '#d9c28a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.worldW, this.worldH);
    for (let i = 0; i < 28; i += 1) {
      const rx = (i * 173) % this.worldW;
      const ry = (i * 241) % this.worldH;
      const color = ['#ff7f8f', '#ffb347', '#7be0c2', '#c79bff', '#ffd166', '#63e6ff', '#ff9d5c'][i % 7];
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 90 + (i % 4) * 34, 62 + (i % 3) * 26, (i % 5) * 0.4, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = 'rgba(201, 177, 132, 0.88)';
    ctx.beginPath();
    ctx.ellipse(this.worldW * 0.66, this.worldH * 0.5, this.worldW * 0.4, this.worldH * 0.58, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 125, 85, 0.35)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const r of this.sandRipples) {
      const sway = Math.sin(this.time * 1.5 + r.phase) * 3;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y + sway);
      ctx.quadraticCurveTo(r.x + r.len * 0.5, r.y - 8 + sway, r.x + r.len, r.y + sway);
      ctx.stroke();
    }
    for (const p of this.platforms) this.renderPlatform(ctx, p);
    for (const c of this.corals) {
      const sway = Math.sin(this.time * 2 + c.phase) * 3;
      ctx.fillStyle = c.color;
      ctx.strokeStyle = 'rgba(10, 40, 55, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c.x + sway, c.y, c.r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(c.x + sway + c.r * 0.8, c.y - c.r * 0.5, c.r * 0.62, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(c.x + sway - c.r * 0.75, c.y + c.r * 0.25, c.r * 0.5, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    for (const cp of this.checkpoints) {
      ctx.strokeStyle = cp.reached ? 'rgba(143, 240, 208, 0.85)' : 'rgba(143, 240, 208, 0.35)';
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, cp.radius, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const ex = this.exitX - 40;
    const exitGrad = ctx.createLinearGradient(ex, 0, this.worldW, 0);
    exitGrad.addColorStop(0, 'rgba(120, 220, 255, 0)');
    exitGrad.addColorStop(0.25, 'rgba(120, 220, 255, 0.4)');
    exitGrad.addColorStop(1, 'rgba(70, 180, 235, 0.85)');
    ctx.fillStyle = exitGrad;
    ctx.fillRect(ex, 0, this.worldW - ex, this.worldH);
    drawText(ctx, 'OPEN WATER', this.exitX + 40, this.worldH * 0.5 - 80, { size: 16, color: '#eafcff' });
    drawText(ctx, '→', this.exitX + 40, this.worldH * 0.5 - 50, { size: 22, color: '#eafcff' });
    for (const r of this.residents) this.renderResident(ctx, r);
    if (this.nearResident) {
      drawText(ctx, `E — ASK ${this.nearResident.label}`, this.nearResident.x, this.nearResident.y - 58, {
        size: 12,
        color: COLORS.accent,
      });
    }
  }

  drawMaw(ctx, radius, time, hot = 0) {
    ctx.fillStyle = '#cdb88a';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#2a2014';
    ctx.lineWidth = Math.max(3, radius * 0.08);
    ctx.stroke();
    ctx.fillStyle = '#160b08';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.66, 0, TAU);
    ctx.fill();
    const teeth = 14;
    ctx.fillStyle = '#f0e6c8';
    for (let i = 0; i < teeth; i += 1) {
      const a = (i / teeth) * TAU + time * 0.4;
      const r0 = radius * 0.64;
      const r1 = radius * (0.36 + hot * 0.1);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a + 0.13) * r0, Math.sin(a + 0.13) * r0);
      ctx.lineTo(Math.cos(a + 0.065) * r1, Math.sin(a + 0.065) * r1);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawSandsShrimp(ctx, h, emerge) {
    const R = h.radius;
    const walk = h.walk ?? 0;
    const time = this.time;
    const sandLight = '#e2d2ab';
    const sandMid = '#c7b48a';
    const sandDark = '#9a845e';
    const outline = '#3a2c1c';
    const sandA = clamp((emerge - 0.02) / 0.13, 0, 1);
    const sandB = clamp((emerge - 0.16) / 0.13, 0, 1);
    const legsIn = clamp((emerge - 0.3) / 0.15, 0, 1);
    const headIn = clamp((emerge - 0.45) / 0.25, 0, 1);
    const tailIn = clamp((emerge - 0.7) / 0.3, 0, 1);

    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(h.heading);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (emerge > 0.45 && emerge < 0.95) {
      const bt = clamp((emerge - 0.45) / 0.4, 0, 1);
      ctx.save();
      ctx.globalAlpha = (1 - bt) * 0.9;
      for (let i = 0; i < 16; i += 1) {
        const a = (i / 16) * TAU + bt * 1.2;
        const d = R * (0.5 + bt * (2.1 + (i % 3) * 0.4));
        const px = Math.cos(a) * d * 1.15 + R * 0.7;
        const py = Math.sin(a) * d * 0.85;
        ctx.fillStyle = i % 2 === 0 ? '#e6d6ae' : '#b9a273';
        ctx.beginPath();
        ctx.arc(px, py, R * (0.09 + (i % 3) * 0.04), 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    if (tailIn > 0) {
      const segs = 9;
      for (let i = segs; i >= 1; i -= 1) {
        const t = i / segs;
        if (t > tailIn) continue;
        const sx = -R * 1.05 - t * R * 3.3;
        const sy = Math.sin(walk * 0.6 + i * 0.55) * R * 0.12 * t;
        const rad = R * (0.5 - t * 0.24);
        ctx.fillStyle = i % 2 === 0 ? sandMid : sandLight;
        ctx.strokeStyle = outline;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(sx, sy, rad, rad * 0.82, sy * 0.004, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      if (tailIn > 0.85) {
        const fx = -R * 1.05 - R * 3.45;
        const fs = (tailIn - 0.85) / 0.15;
        for (const spread of [-0.5, 0, 0.5]) {
          ctx.save();
          ctx.translate(fx, Math.sin(walk * 0.6 + 9 * 0.55) * R * 0.1);
          ctx.rotate(Math.PI + spread);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(R * 0.6 * fs, -R * 0.3 * fs, R * 1.25 * fs, 0);
          ctx.quadraticCurveTo(R * 0.6 * fs, R * 0.3 * fs, 0, 0);
          ctx.closePath();
          ctx.fillStyle = spread === 0 ? sandLight : sandMid;
          ctx.fill();
          ctx.strokeStyle = outline;
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    if (legsIn > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, legsIn);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 5; i += 1) {
          const bx = R * 0.15 - i * R * 0.26;
          const phase = walk * 1.6 + i * 0.8 + (side > 0 ? Math.PI : 0);
          const swing = Math.sin(phase) * R * 0.16;
          const kneeX = bx + swing * 0.5;
          const kneeY = side * R * 0.72;
          const footX = bx + swing;
          const footY = side * R * (1.05 + Math.cos(phase) * 0.06);
          ctx.strokeStyle = outline;
          ctx.lineWidth = Math.max(4, R * 0.11);
          ctx.beginPath();
          ctx.moveTo(bx, side * R * 0.32);
          ctx.lineTo(kneeX, kneeY);
          ctx.lineTo(footX, footY);
          ctx.stroke();
          ctx.strokeStyle = sandMid;
          ctx.lineWidth = Math.max(2, R * 0.055);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    if (emerge > 0.3) {
      const bodyIn = clamp((emerge - 0.3) / 0.2, 0, 1);
      for (let i = 0; i < 4; i += 1) {
        if ((i + 1) / 4 > bodyIn) continue;
        const bx = -R * (0.12 + i * 0.28);
        ctx.fillStyle = i % 2 === 0 ? sandLight : sandMid;
        ctx.strokeStyle = outline;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(bx, 0, R * 0.34, R * 0.5 - i * R * 0.04, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
    }

    const drawArm = (side, baseX, baseY, reach, elbowReach, phase, ext, open) => {
      if (ext <= 0.02) return;
      const stride = Math.sin(walk * 2.2 + phase) * R * 0.55 * ext;
      const lift = Math.max(0, Math.cos(walk * 2.2 + phase)) * R * 0.24 * ext;
      const kneeX = baseX + R * (0.35 + 0.1 * ext) + stride * 0.35;
      const kneeY = side * (baseY + elbowReach * ext - lift * 0.25);
      const handX = baseX + R * (0.75 + 0.2 * ext) + stride;
      const handY = side * (baseY + reach * ext - lift);
      ctx.strokeStyle = outline;
      ctx.lineWidth = Math.max(4, R * 0.1);
      ctx.beginPath();
      ctx.moveTo(baseX, side * baseY * 0.5);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(handX, handY);
      ctx.stroke();
      ctx.strokeStyle = sandLight;
      ctx.lineWidth = Math.max(2, R * 0.05);
      ctx.stroke();
      const ang = Math.atan2(handY - kneeY, handX - kneeX);
      ctx.save();
      ctx.translate(handX, handY);
      ctx.rotate(ang);
      ctx.fillStyle = sandLight;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.5;
      for (const jaw of [-1, 1]) {
        ctx.save();
        ctx.rotate(jaw * (0.18 + open * 0.35));
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(R * 0.34 * ext, jaw * R * 0.02);
        ctx.lineTo(R * 0.16 * ext, jaw * R * 0.16 * (0.6 + open * 0.6));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    };
    const openP = 0.5 + 0.5 * Math.sin(walk * 3.2);
    const frontPhase = side => (side > 0 ? Math.PI : 0);
    const rearPhase = side => (side > 0 ? 0 : Math.PI);
    for (const side of [-1, 1]) {
      drawArm(side, R * 0.42, R * 0.34, R * 1.85, R * 1.15, frontPhase(side), sandA, openP);
      drawArm(side, R * 0.08, R * 0.42, R * 1.65, R * 1.25, rearPhase(side), sandB, 1 - openP);
    }

    if (headIn > 0) {
      const hs = headIn * (1 + Math.sin(Math.min(1, headIn * 2) * Math.PI) * 0.12);
      ctx.save();
      ctx.translate(R * 0.35, 0);
      ctx.scale(hs, hs);
      ctx.strokeStyle = sandDark;
      ctx.lineWidth = Math.max(2.5, R * 0.055);
      for (const side of [-1, 1]) {
        const sway = Math.sin(time * 2.4 + side) * R * 0.14;
        ctx.beginPath();
        ctx.moveTo(R * 0.35, side * R * 0.2);
        ctx.quadraticCurveTo(R * 1.35, side * (R * 0.42 + sway * 0.5), R * 2.35, side * (R * 0.62 + sway));
        ctx.stroke();
      }
      const grad = ctx.createLinearGradient(0, -R * 0.6, 0, R * 0.6);
      grad.addColorStop(0, sandLight);
      grad.addColorStop(0.5, sandMid);
      grad.addColorStop(1, sandDark);
      ctx.fillStyle = grad;
      ctx.strokeStyle = outline;
      ctx.lineWidth = Math.max(3, R * 0.09);
      ctx.beginPath();
      ctx.moveTo(R * 1.45, 0);
      ctx.quadraticCurveTo(R * 0.95, -R * 0.5, R * 0.45, -R * 0.46);
      ctx.lineTo(R * 0.05, -R * 0.24);
      ctx.lineTo(R * 0.05, R * 0.24);
      ctx.lineTo(R * 0.45, R * 0.46);
      ctx.quadraticCurveTo(R * 0.95, R * 0.5, R * 1.45, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const mx = R * 0.86;
      ctx.fillStyle = '#160b08';
      ctx.beginPath();
      ctx.ellipse(mx, 0, R * 0.34, R * 0.27, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#f2ead2';
      const teeth = 10;
      for (let i = 0; i < teeth; i += 1) {
        const a = (i / teeth) * TAU + time * 0.6;
        ctx.beginPath();
        ctx.moveTo(mx + Math.cos(a) * R * 0.32, Math.sin(a) * R * 0.25);
        ctx.lineTo(mx + Math.cos(a + 0.14) * R * 0.32, Math.sin(a + 0.14) * R * 0.25);
        ctx.lineTo(mx + Math.cos(a + 0.07) * R * 0.16, Math.sin(a + 0.07) * R * 0.13);
        ctx.closePath();
        ctx.fill();
      }
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(R * 0.68, side * R * 0.34);
        ctx.scale(1, side);
        ctx.fillStyle = '#0b0b0e';
        ctx.beginPath();
        ctx.moveTo(0, R * 0.12);
        ctx.quadraticCurveTo(R * 0.5, R * 0.32, R * 0.9, -R * 0.02);
        ctx.quadraticCurveTo(R * 0.62, -R * 0.3, R * 0.3, -R * 0.24);
        for (let k = 0; k < 3; k += 1) {
          const t = 1 - k / 3;
          ctx.lineTo(R * 0.3 * t, -R * 0.24 * t - R * 0.1);
          ctx.lineTo(R * 0.3 * (t - 0.28), -R * 0.24 * (t - 0.28));
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  renderHunter(ctx) {
    const h = this.hunter;
    const hot = clamp(this.hunterRate, 0, 1);
    const pulse = 1 + Math.sin(this.time * 4) * (0.05 + hot * 0.1);
    const moundAlpha = this.level === 2 ? 0.25 + 0.45 * (1 - (h.emerge ?? 0)) : 0.55 + hot * 0.35;
    ctx.save();
    ctx.globalAlpha = moundAlpha;
    ctx.fillStyle = 'rgba(150, 124, 82, 0.45)';
    ctx.beginPath();
    ctx.ellipse(h.x, h.y, h.radius * 1.65 * pulse, h.radius * 1.18 * pulse, h.heading * 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(214, 195, 150, 0.6)';
    ctx.beginPath();
    ctx.ellipse(h.x, h.y, h.radius * 1.08 * pulse, h.radius * 0.74 * pulse, h.heading * 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(116, 92, 56, 0.45)';
    ctx.beginPath();
    ctx.ellipse(h.x, h.y, h.radius * 0.62, h.radius * 0.4, h.heading * 0.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 240, 200, ${0.16 + hot * 0.4})`;
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const rr = h.radius * (1.1 + i * 0.42) + Math.sin(this.time * 3 + i) * 6;
      ctx.beginPath();
      ctx.ellipse(h.x, h.y, rr, rr * 0.72, h.heading * 0.2, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    if (this.level === 2) this.drawSandsShrimp(ctx, h, clamp(h.emerge ?? 0, 0, 1));
    if (hot > 0.25) drawText(ctx, '!!', h.x, h.y - h.radius * 1.55, { size: 16, color: COLORS.danger });
  }

  renderPlayer(ctx) {
    const p = this.player;
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#081a22';
    ctx.beginPath();
    ctx.ellipse(p.x + 3, p.y + 5, p.radius * 1.05, p.radius * 0.8, p.heading, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.heading);
    this.drawBlueSpottedRay(ctx, p.radius * 1.25, this.time, 0);
    ctx.restore();
  }

  renderDialogue(ctx) {
    if (!this.dialogue) return;
    const lines = this.dialogue.entries;
    const panelW = Math.min(860, W - 60);
    const panelH = 46 + lines.length * 24;
    const x = W / 2 - panelW / 2;
    const y = H - 84 - panelH;
    fillRoundRect(ctx, x, y, panelW, panelH, 14, 'rgba(4, 18, 28, 0.9)');
    strokeRoundRect(ctx, x, y, panelW, panelH, 14, 'rgba(255, 225, 150, 0.6)', 2);
    drawText(ctx, this.dialogue.title, x + 20, y + 26, { size: 15, color: COLORS.accent, align: 'left' });
    lines.forEach((entry, index) => {
      drawText(ctx, `${entry.name}: ${entry.line}`, x + 20, y + 50 + index * 24, {
        size: 12,
        color: entry.name.startsWith('FISH') ? '#8fe9ff' : COLORS.text,
        align: 'left',
      });
    });
  }

  renderHud(ctx) {
    drawText(ctx, 'THE SANDLURK', W / 2, 30, { size: 18, color: COLORS.text, glow: 'rgba(255, 225, 150, 0.55)', glowBlur: 12 });
    drawText(ctx, 'NOISE', 40, 44, { size: 12, color: COLORS.textDim, align: 'left' });
    drawText(ctx, `LEVEL ${this.level}`, 40, 66, { size: 12, color: COLORS.foam, align: 'left' });
    const barX = 96;
    const barW = 300;
    fillRoundRect(ctx, barX, 36, barW, 12, 6, 'rgba(4, 12, 20, 0.7)');
    const loud = clamp(this.noise, 0, 1);
    fillRoundRect(ctx, barX, 36, barW * loud, 12, 6, loud > SANDLURK.hunter.lockNoise && !this.onCoral ? COLORS.danger : 'rgba(143, 240, 208, 0.9)');
    strokeRoundRect(ctx, barX, 36, barW, 12, 6, 'rgba(207, 239, 255, 0.3)', 2);
    const status = this.onCoral
      ? 'ON CORAL — UNDETECTED'
      : loud > SANDLURK.hunter.lockNoise
        ? 'IT HEARS YOU'
        : 'QUIET — HOLD STILL';
    drawText(ctx, status, W / 2, 66, {
      size: 13,
      color: this.onCoral ? '#8fe9ff' : loud > SANDLURK.hunter.lockNoise ? COLORS.danger : COLORS.bubble,
      alpha: 0.85,
    });
    drawText(ctx, `OPEN WATER ${Math.max(0, Math.round(this.exitX - this.player.x))} M`, W - 40, 44, { size: 13, color: COLORS.accent, align: 'right' });
    if ((this.levelBanner ?? 0) > 0) {
      drawText(ctx, 'LEVEL 2 — THE SANDSHRIMP SHOWS ITSELF', W / 2, 100, {
        size: 16,
        color: COLORS.accent,
        alpha: Math.min(1, this.levelBanner),
        glow: 'rgba(255, 209, 102, 0.5)',
        glowBlur: 10,
      });
    }
    drawText(ctx, 'WASD / DRAG — MOVE      CORAL PADS HIDE YOU      E — ASK RESIDENTS      ESC — LEAVE', W / 2, H - 16, {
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
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#1a140a';
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 60 + t * 260, 0, TAU);
    ctx.fill();
    ctx.restore();
    drawText(ctx, 'IT HEARD YOU', W / 2, H / 2, { size: 30, color: COLORS.danger, glow: COLORS.danger, glowBlur: 18 });
  }

  renderCutscene(ctx, t, cards, title, sub, outro) {
    const bright = {
      top: outro ? '#1b4a5e' : '#19a7c9',
      bottom: outro ? '#081c26' : '#0a5f86',
      ray: outro ? 'rgba(200, 230, 240, 0.04)' : 'rgba(255, 255, 255, 0.09)',
    };
    drawWater(ctx, W, H, this.time, bright);
    if (!outro) {
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#fff7c8';
      for (let i = 0; i < 4; i += 1) {
        const x = 120 + i * 240 + Math.sin(t * 0.6 + i) * 20;
        ctx.beginPath();
        ctx.moveTo(x, -20);
        ctx.lineTo(x + 90, -20);
        ctx.lineTo(x + 260, H + 20);
        ctx.lineTo(x + 90, H + 20);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      for (let i = 0; i < 8; i += 1) {
        const cx = 70 + i * 110;
        const cy = H - 60 - (i % 3) * 22;
        const sway = Math.sin(t * 1.5 + i) * 8;
        const colors = ['#ff8fa3', '#ffd166', '#8fe14a', '#c9a6ff', '#ff9d5c', '#63e6ff'];
        ctx.fillStyle = colors[i % colors.length];
        ctx.strokeStyle = 'rgba(8, 40, 60, 0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx + sway, cy, 34 + (i % 2) * 12, 26 + (i % 3) * 8, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + sway, cy - 18);
        ctx.quadraticCurveTo(cx + sway + 16, cy - 60, cx + sway + 30, cy - 78);
        ctx.strokeStyle = colors[(i + 2) % colors.length];
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      for (let i = 0; i < 12; i += 1) {
        const fx = ((i * 137 + t * (18 + (i % 4) * 9)) % (W + 80)) - 40;
        const fy = 90 + ((i * 71) % 220);
        ctx.fillStyle = i % 2 === 0 ? '#fff2b0' : '#ffd0e0';
        ctx.beginPath();
        ctx.ellipse(fx, fy, 10, 5, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(10, 40, 60, 0.5)';
        ctx.beginPath();
        ctx.arc(fx - 6, fy - 1, 1.6, 0, TAU);
        ctx.fill();
      }
      const bulge = 1 + Math.sin(t * 1.8) * 0.12;
      ctx.fillStyle = 'rgba(190, 165, 120, 0.55)';
      ctx.beginPath();
      ctx.ellipse(W * 0.34, H - 36, 150 * bulge, 34 * bulge, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(24, 18, 12, 0.35)';
      ctx.beginPath();
      ctx.ellipse(W * 0.34, H - 28, 96, 16, 0, 0, TAU);
      ctx.fill();
      ctx.save();
      ctx.translate(W * 0.58 + Math.sin(t * 1.4) * 26, H * 0.46 + Math.sin(t * 2.4) * 14);
      ctx.rotate(Math.sin(t * 2) * 0.18);
      this.drawBlueSpottedRay(ctx, 30, t, 0);
      ctx.restore();
      for (let i = 0; i < 6; i += 1) {
        const bx = W * 0.58 + Math.sin(t * 1.4 + i) * 26 - 40 + Math.sin(t * 3 + i) * 8;
        const by = H * 0.46 + Math.sin(t * 2.4 + i) * 14 - 30 - ((t * 26 + i * 18) % 90);
        ctx.strokeStyle = 'rgba(230, 250, 255, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx, by, 4 + (i % 3) * 2, 0, TAU);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = '#b9a273';
      ctx.beginPath();
      ctx.ellipse(W * 0.32, H * 0.68, W * 0.55, H * 0.36, -0.1, 0, TAU);
      ctx.fill();
      const burst = clamp((t - 0.6) / 2.4, 0, 1);
      ctx.fillStyle = 'rgba(30, 20, 12, 0.55)';
      ctx.beginPath();
      ctx.ellipse(W * 0.3, H * 0.64, 90 + burst * 80, 50 + burst * 40, 0, 0, TAU);
      ctx.fill();
      if (burst > 0.05) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, burst * 1.6);
        ctx.translate(W * 0.3, H * 0.6 - burst * 40);
        this.drawMaw(ctx, 62 + burst * 26, t);
        ctx.restore();
        ctx.fillStyle = '#d8c49a';
        for (let i = 0; i < 10; i += 1) {
          const a = -Math.PI * (0.15 + i * 0.075);
          const px = W * 0.3 + Math.cos(a) * (120 + burst * 60);
          const py = H * 0.64 + Math.sin(a) * (80 + burst * 40);
          ctx.beginPath();
          ctx.arc(px, py, 10 + (i % 3) * 4, 0, TAU);
          ctx.fill();
        }
      }
      ctx.save();
      ctx.translate(W * 0.76 + t * 14, H * 0.42 + Math.sin(t * 5) * 8);
      ctx.rotate(-0.12 + Math.sin(t * 6) * 0.1);
      this.drawBlueSpottedRay(ctx, 28, t * 1.5, 0);
      ctx.restore();
    }
    ctx.save();
    if (this.shake > 0) {
      ctx.translate(rand(-1, 1) * 10 * this.shake * shakeScale(), rand(-1, 1) * 10 * this.shake * shakeScale());
    }
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    const beat = Math.min(cards.length - 1, Math.floor(t / 3.4));
    const cardW = Math.min(1000, W - 40);
    fillRoundRect(ctx, W / 2 - cardW / 2, H - 120, cardW, 50, 14, 'rgba(6, 16, 24, 0.78)');
    drawText(ctx, cards[beat], W / 2, H - 95, { size: 18, color: COLORS.text, glow: 'rgba(255, 225, 150, 0.4)', glowBlur: 14 });
    drawText(ctx, title, W / 2, 70, { size: 30, color: COLORS.text, glow: 'rgba(120, 220, 255, 0.55)', glowBlur: 20 });
    drawText(ctx, sub, W / 2, 100, { size: 13, color: COLORS.textDim });
    drawText(ctx, 'ENTER — SKIP', W / 2, H - 24, { size: 12, color: COLORS.textDim, alpha: 0.7 });
  }

  resultsTitle() {
    return 'THE SANDLURK';
  }

  resultsHeadline() {
    return this.won ? 'YOU REACHED OPEN WATER' : 'THE SAND TOOK YOU';
  }

  resultsDetail() {
    return this.won ? 'YOU KEPT QUIET WHEN IT LISTENED' : 'MOVE SOFTLY — IT HEARS EVERY STEP';
  }
}
