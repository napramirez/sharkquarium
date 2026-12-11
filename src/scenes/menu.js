import { Scene } from '../engine/scene.js';
import { SelectList } from '../engine/selectlist.js';
import { Bubble } from '../entities/bubble.js';
import { Snowflake } from '../entities/snowflake.js';
import { Shark } from '../entities/shark.js';
import { drawWater, drawText, fillRoundRect, strokeRoundRect } from '../engine/render.js';
import { loadJSON } from '../engine/storage.js';
import { MENU_TRACK } from '../assets/tracks.js';
import { rand } from '../engine/math.js';
import { currentSeason } from '../engine/season.js';
import { drawSkinAura, setActiveSkin, setSkinClock, skinByKey } from '../engine/skin.js';
import { auraForShop, setActiveAura } from '../engine/aura.js';
import { accessoryByKey, setActiveBodyAccessory, setActiveCostume, setActiveHeadAccessory } from '../engine/accessory.js';
import { companionByKey, drawCompanion, setActiveCompanion } from '../engine/companion.js';
import { drawTrail, setActiveTrail, trailByKey } from '../engine/trail.js';
import {
  COINS,
  COINS_KEY,
  GAME_TITLE,
  TAGLINE,
  STATS_KEY,
  STORAGE_KEY,
  SHOP_KEY,
  SETTINGS_KEY,
  COLORS,
  WATER_PALETTE,
  LOGICAL_WIDTH,
  LOGICAL_HEIGHT,
} from '../config.js';

const IDLE_INPUT = { isDown: () => false, pointer: { down: false, dragX: 0, dragY: 0 } };

const FULLSCREEN_BUTTON = { x: 16, y: LOGICAL_HEIGHT - 50, width: 176, height: 34 };

export class MenuScene extends Scene {
  enter() {
    this.time = 0;
    this.showHelp = false;
    this.best = loadJSON(STORAGE_KEY, 0);
    this.coins = loadJSON(COINS_KEY, COINS.starting);
    this.stats = {
      games: 0,
      bubbles: 0,
      longestRun: 0,
      minigames: 0,
      minigameWins: 0,
      ...loadJSON(STATS_KEY, {}),
    };
    this.shop = { owned: ['natural'], skin: 'natural', passes: [], ...loadJSON(SHOP_KEY, {}) };
    this.favorite = loadJSON(SETTINGS_KEY, {}).favorite ?? null;
    setActiveAura(auraForShop(this.shop));
    this.skin = skinByKey(this.shop.skin);
    this.head = accessoryByKey(this.shop.head);
    this.back = accessoryByKey(this.shop.back);
    this.costume = accessoryByKey(this.shop.costume);
    this.trail = trailByKey(this.shop.trail);
    this.companion = companionByKey(this.shop.companion);
    this.bubbles = [];
    this.spawnTimer = 0.3;
    this.shark = new Shark(LOGICAL_WIDTH * 0.5, LOGICAL_HEIGHT * 0.72);
    if (this.game.music && this.game.music.track === null) {
      this.game.music.play(MENU_TRACK);
      this.game.music.hold = true;
    }
    const items = [
      { label: 'START DIVE', action: 'play' },
      { label: 'CHOOSE TANK', action: 'tanks' },
      { label: 'CO-OP DIVE (2P)', action: 'coop' },
    ];
    if (this.shop.passes.includes('playpass1') || this.shop.passes.includes('competitions')) {
      items.push({ label: 'MINIGAMES', action: 'minigames' });
    }
    if (this.shop.passes.includes('playpass3')) items.push({ label: 'PETS TANK', action: 'pets' });
    if (this.shop.passes.includes('playpass4')) items.push({ label: 'ENDLESS DIVE', action: 'endless' });
    if (this.shop.passes.includes('playpass9')) {
      items.push({ label: 'AQUARIUM BUILDER', action: 'aquarium' });
    }
    items.push({ label: 'DAILY DIVE', action: 'daily' });
    items.push({ label: 'WEEKLY CHALLENGE', action: 'weekly' });
    items.push({ label: 'SHOP', action: 'shop' });
    items.push({ label: 'SETTINGS', action: 'settings' });
    items.push({ label: 'HOW TO PLAY', action: 'help' });
    items.push({ label: 'LORE', action: 'lore' });
    items.push({ label: 'SEA FACTS', action: 'seafacts' });
    items.push({ label: 'ANIMATION CENTER', action: 'animations' });
    items.push({ label: 'HATCHERY', action: 'hatchery' });
    items.push({ label: 'FAVOURITE CREATURE', action: 'favorite' });
    items.push({ label: 'ACHIEVEMENTS', action: 'achievements' });
    items.push({ label: 'HORROR BINGE', action: 'horrorbinge' });
    items.push({ label: 'ACCOUNT', action: 'account' });
    this.menu = new SelectList(items, {
      glowColor: COLORS.bubble,
      accentColor: COLORS.accent,
      color: COLORS.text,
      spacing: 32,
      fontSize: 19,
      visible: 8,
      wheel: true,
      onChange: () => this.game.audio.tone({ freq: 640, duration: 0.05, volume: 0.08 }),
      onConfirm: (item) => this.choose(item.action),
    });
    this.menu.reset();
  }

  choose(action) {
    this.game.audio.tone({ freq: 300, endFreq: 620, duration: 0.16, volume: 0.2 });
    if (action === 'play') this.game.changeScene('play');
    else if (action === 'tanks') this.game.changeScene('tanks');
    else if (action === 'coop') this.game.changeScene('play', { coop: true });
    else if (action === 'minigames') this.game.changeScene('minigames');
    else if (action === 'pets') this.game.changeScene('play', { tank: 'pets' });
    else if (action === 'endless') this.game.changeScene('play', { endless: true });
    else if (action === 'daily') this.game.changeScene('play', { daily: true });
    else if (action === 'weekly') this.game.changeScene('play', { weekly: true });
    else if (action === 'aquarium') this.game.changeScene('aquarium');
    else if (action === 'shop') this.game.changeScene('shop');
    else if (action === 'settings') this.game.changeScene('settings');
    else if (action === 'help') this.showHelp = true;
    else if (action === 'lore') this.game.changeScene('lore');
    else if (action === 'seafacts') this.game.changeScene('seafacts');
    else if (action === 'animations') this.game.changeScene('animations');
    else if (action === 'hatchery') this.game.changeScene('hatchery');
    else if (action === 'favorite') this.game.changeScene('favorite');
    else if (action === 'achievements') this.game.changeScene('achievements');
    else if (action === 'horrorbinge') this.game.changeScene('horrorbinge');
    else if (action === 'account') this.game.changeScene('account');
  }

  update(dt) {
    this.time += dt;
    this.updateAmbient(dt);
    const input = this.game.input;
    if (this.showHelp) {
      if (input.wasPressed('confirm') || input.wasPressed('back')) {
        this.game.audio.tone({ freq: 520, endFreq: 320, duration: 0.1, volume: 0.15 });
        this.showHelp = false;
      }
      return;
    }
    const pointer = input.pointer;
    if (
      input.wasPressed('confirm') &&
      pointer.down &&
      pointer.x >= FULLSCREEN_BUTTON.x &&
      pointer.x <= FULLSCREEN_BUTTON.x + FULLSCREEN_BUTTON.width &&
      pointer.y >= FULLSCREEN_BUTTON.y &&
      pointer.y <= FULLSCREEN_BUTTON.y + FULLSCREEN_BUTTON.height
    ) {
      this.toggleFullscreen();
      return;
    }
    this.menu.update(dt, input);
  }

  isFullscreen() {
    return typeof document !== 'undefined' && document.fullscreenElement != null;
  }

  toggleFullscreen() {
    if (typeof document === 'undefined' || typeof document.documentElement === 'undefined') return;
    const root = document.documentElement;
    if (document.fullscreenElement) {
      if (document.exitFullscreen) {
        try {
          const result = document.exitFullscreen();
          if (result && typeof result.catch === 'function') result.catch(() => {});
        } catch {
          /* ignore */
        }
      }
    } else if (root && typeof root.requestFullscreen === 'function') {
      try {
        const result = root.requestFullscreen();
        if (result && typeof result.catch === 'function') result.catch(() => {});
      } catch {
        /* ignore */
      }
    }
    this.game.audio.tone({
      freq: this.isFullscreen() ? 300 : 760,
      endFreq: this.isFullscreen() ? 180 : 980,
      duration: 0.12,
      volume: 0.18,
    });
  }

  updateAmbient(dt) {
    const season = currentSeason();
    const themed = season !== 'none';
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = themed ? rand(0.1, 0.36) : rand(0.22, 0.6);
      const x = rand(0, LOGICAL_WIDTH);
      if (season === 'halloween') {
        const colors = ['#ff9a3c', '#e2602e', '#b4502a', '#8f3d5c', '#d9b34a'];
        this.bubbles.push(
          new Snowflake(x, -24, {
            kind: 'leaf',
            color: colors[Math.floor(rand(0, colors.length))],
            fall: rand(24, 54),
          }),
        );
      } else if (season === 'newyear') {
        const colors = ['#ffd166', '#63e6ff', '#ff6b9d', '#c6ff7a', '#ffffff'];
        this.bubbles.push(
          new Snowflake(x, -24, {
            kind: 'confetti',
            color: colors[Math.floor(rand(0, colors.length))],
            fall: rand(34, 78),
          }),
        );
      } else if (season === 'spring') {
        const colors = ['#ffc2e0', '#ff9ecb', '#ffe0f0', '#ffd6a8'];
        this.bubbles.push(
          new Snowflake(x, -24, {
            kind: 'leaf',
            color: colors[Math.floor(rand(0, colors.length))],
            fall: rand(22, 48),
          }),
        );
      } else if (season === 'summer') {
        this.bubbles.push(new Bubble(rand(40, LOGICAL_WIDTH - 40), LOGICAL_HEIGHT + 24, { rise: rand(40, 84) }));
      } else if (season === 'christmas') {
        this.bubbles.push(new Snowflake(x, -24, { kind: 'snow' }));
      } else {
        this.bubbles.push(
          new Bubble(rand(40, LOGICAL_WIDTH - 40), LOGICAL_HEIGHT + 24, { rise: rand(28, 62) }),
        );
      }
    }
    this.bubbles = this.bubbles.filter((bubble) => {
      bubble.update(dt);
      return themed ? bubble.y < LOGICAL_HEIGHT + 30 : bubble.y > -30;
    });
    const drift = this.time * 0.7;
    this.shark.update(dt, IDLE_INPUT);
    this.shark.x = LOGICAL_WIDTH * 0.5 + Math.sin(drift) * LOGICAL_WIDTH * 0.24;
    this.shark.y = LOGICAL_HEIGHT * 0.2 + Math.sin(drift * 2.3) * 26;
    this.shark.vx = Math.cos(drift) * 96;
    this.shark.vy = Math.sin(drift * 2.3) * 46;
    this.shark.heading = Math.atan2(this.shark.vy, this.shark.vx);
    this.shark.facing = this.shark.vx >= 0 ? 1 : -1;
  }

  render(ctx) {
    drawWater(ctx, LOGICAL_WIDTH, LOGICAL_HEIGHT, this.time, WATER_PALETTE);
    for (const bubble of this.bubbles) bubble.render(ctx);
    setActiveSkin(this.skin);
    setSkinClock(this.time);
    setActiveHeadAccessory(this.head);
    setActiveBodyAccessory(this.back);
    setActiveCostume(this.costume);
    setActiveTrail(this.trail);
    setActiveCompanion(this.companion);
    this.shark.render(ctx);
    drawSkinAura(ctx, this.shark);
    drawTrail(ctx, this.shark);
    drawCompanion(ctx, this.shark);

    const titleY = LOGICAL_HEIGHT * 0.2 + Math.sin(this.time * 1.6) * 4;
    drawText(ctx, GAME_TITLE, LOGICAL_WIDTH / 2, titleY, {
      size: 56,
      color: COLORS.text,
      glow: COLORS.bubble,
      glowBlur: 26,
    });
    drawText(ctx, TAGLINE, LOGICAL_WIDTH / 2, titleY + 40, {
      size: 14,
      color: COLORS.foam,
      alpha: 0.85,
    });

    const story = [
      'The aquarium has closed for the night and the halls have gone dark.',
      'You are the resident shark, sneaking one last lap before lights-out —',
      'and if you gather enough bubbles, the tanks will pull you somewhere stranger.',
    ];
    story.forEach((line, index) => {
      drawText(ctx, line, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT * 0.31 + index * 20, {
        size: 13,
        weight: 400,
        color: COLORS.foam,
        alpha: 0.8,
      });
    });

    if (this.favorite) {
      drawText(ctx, `FAVOURITE \u2014 ${this.favorite}`, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT * 0.4, {
        size: 13,
        color: COLORS.bubble,
        alpha: 0.9,
      });
    }

    this.menu.render(ctx, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT * 0.62);
    this.renderFullscreenButton(ctx);

    drawText(
      ctx,
      this.best > 0 ? `BEST ${this.best} — SEA COINS ${this.coins}` : `NO SCORE YET — SEA COINS ${this.coins}`,
      LOGICAL_WIDTH / 2,
      LOGICAL_HEIGHT * 0.843,
      {
        size: 16,
        color: COLORS.accent,
        alpha: 0.85,
      },
    );
    if (this.stats.games > 0) {
      drawText(
        ctx,
        `${this.stats.games} DIVES — ${this.stats.bubbles} BUBBLES — LONGEST ${Math.round(this.stats.longestRun)}s`,
        LOGICAL_WIDTH / 2,
        LOGICAL_HEIGHT * 0.882,
        {
          size: 13,
          color: COLORS.textDim,
        },
      );
    }
    if (this.stats.minigames > 0) {
      drawText(
        ctx,
        `${this.stats.minigameWins}/${this.stats.minigames} MINIGAMES WON`,
        LOGICAL_WIDTH / 2,
        LOGICAL_HEIGHT * 0.92,
        {
          size: 13,
          color: COLORS.textDim,
        },
      );
    }
    drawText(
      ctx,
      'UP/DOWN — SELECT      ENTER — CONFIRM      MOVE — WASD / ARROWS      ESC — PAUSE',
      LOGICAL_WIDTH / 2,
      LOGICAL_HEIGHT - 26,
      {
        size: 12,
        color: COLORS.textDim,
      },
    );

    if (this.showHelp) this.renderHelp(ctx);
  }

  renderFullscreenButton(ctx) {
    const { x, y, width, height } = FULLSCREEN_BUTTON;
    const full = this.isFullscreen();
    fillRoundRect(ctx, x, y, width, height, height / 2, 'rgba(8, 32, 52, 0.82)');
    strokeRoundRect(ctx, x, y, width, height, height / 2, 'rgba(207, 239, 255, 0.35)', 1.6);
    const iconCx = x + 22;
    const iconCy = y + height / 2;
    const s = 7;
    const arm = full ? -5 : 5;
    ctx.strokeStyle = COLORS.foam;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (const [sx, sy] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]) {
      const ax = iconCx + sx * s;
      const ay = iconCy + sy * s;
      ctx.beginPath();
      ctx.moveTo(ax - sx * arm, ay);
      ctx.lineTo(ax, ay);
      ctx.lineTo(ax, ay - sy * arm);
      ctx.stroke();
    }
    drawText(ctx, full ? 'EXIT FULLSCREEN' : 'FULLSCREEN', x + 40, y + height / 2, {
      size: 12,
      weight: 700,
      color: COLORS.text,
      align: 'left',
      alpha: 0.9,
    });
  }

  renderHelp(ctx) {
    ctx.fillStyle = 'rgba(4, 16, 29, 0.68)';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    const width = 560;
    const height = 380;
    const x = (LOGICAL_WIDTH - width) / 2;
    const y = (LOGICAL_HEIGHT - height) / 2;
    fillRoundRect(ctx, x, y, width, height, 24, 'rgba(10, 39, 64, 0.95)');
    strokeRoundRect(ctx, x, y, width, height, 24, 'rgba(207, 239, 255, 0.3)', 2);
    drawText(ctx, 'HOW TO PLAY', LOGICAL_WIDTH / 2, y + 52, {
      size: 30,
      color: COLORS.accent,
      glow: 'rgba(255, 209, 102, 0.45)',
    });
    const lines = [
      'MOVE — WASD / ARROWS / DRAG / ON-SCREEN JOYSTICK',
      'CO-OP — P1: WASD      P2: ARROWS',
      'COLLECT BUBBLES — +1 SCORE, +1.25 SECONDS',
      'AVOID JELLYFISH — -3 SECONDS',
      'PAUSE — ESC',
      'AT 60 POINTS — TELEPORT TO THE STINGRAY TANK',
    ];
    lines.forEach((line, index) => {
      drawText(ctx, line, LOGICAL_WIDTH / 2, y + 118 + index * 36, {
        size: 16,
        weight: 400,
        color: COLORS.text,
        alpha: 0.85,
      });
    });
    drawText(ctx, 'ENTER OR ESC — CLOSE', LOGICAL_WIDTH / 2, y + height - 38, {
      size: 14,
      color: COLORS.foam,
      alpha: 0.55 + 0.45 * Math.sin(this.time * 4),
    });
  }
}
