import { Scene } from '../engine/scene.js';
import { SelectList } from '../engine/selectlist.js';
import { drawWater, drawText, fillRoundRect, strokeRoundRect } from '../engine/render.js';
import { loadJSON } from '../engine/storage.js';
import { formatRecord } from '../engine/records.js';
import { mutatorByKey } from '../engine/mutators.js';
import { COLORS, SETTINGS_KEY, SHOP_KEY, WATER_PALETTE, LOGICAL_WIDTH, LOGICAL_HEIGHT } from '../config.js';
import { CREATURE_TANKS } from './creaturetank.js';

const TANK_OPTIONS = [
  { label: 'REEF TANK', params: {} },
  { label: 'STINGRAY TANK', params: { tank: 'stingray' } },
  { label: 'DEEP SEA TANK', params: { tank: 'deepsea' } },
  { label: 'ARCTIC TANK', params: { tank: 'arctic' } },
  { label: 'KELP FOREST TANK', params: { tank: 'kelp' } },
  { label: 'JELLY TANK', params: { tank: 'jelly' } },
  { label: 'NAUTILUS TANK', params: { tank: 'nautilus' } },
  { label: 'FRESHWATER TANK', params: { tank: 'freshwater' } },
  { label: 'ABYSS TRENCH TANK', params: { scene: 'abyss' } },
  { label: 'REEF SWARM QUEEN', params: { scene: 'reefqueen' } },
  { label: 'RAYCAST TANK', params: { scene: 'raycast' } },
  { label: 'MYSTERIOUSLY QUIET TANK', params: { scene: 'quiet' } },
  { label: 'THE ESCAPE', params: { scene: 'flood' } },
  { label: 'THE WATCHER', params: { scene: 'watcher' } },
  { label: 'THE TRENCH MOUTH', params: { scene: 'mouth' } },
  { label: 'PREHISTORIC TANK', params: { scene: 'prehistoric' } },
  { label: 'PLAYTOY EXPLORATION', params: { scene: 'playtoy' } },
  { label: 'MANTA RAY GLIDE', params: { scene: 'manta' } },
  { label: 'COASTAL TANK', params: { scene: 'cuttlefish' } },
  { label: 'HERMIT CRAB HOLD', params: { scene: 'hermitcrab' } },
  { label: 'THE LIGHTHOUSE', params: { scene: 'lighthouse' } },
  { label: 'THE PRESSURE', params: { scene: 'pressure' } },
  { label: 'THE CLEANER STATION', params: { scene: 'cleaner' } },
  { label: 'THE MIGRATION', params: { scene: 'migration' } },
  { label: 'DEAD CALM', params: { scene: 'deadcalm' } },
  { label: 'THE TWILIGHT TANK', params: { scene: 'twilight' } },
  { label: 'THE HAGFISH BLOOM', params: { scene: 'hagfish' } },
  { label: 'THE OARFISH', params: { scene: 'oarfish' } },
  { label: 'THE WHALE FALL', params: { scene: 'whalefall' } },
  { label: 'THE GOBLIN DEEP', params: { scene: 'goblindep' } },
  { label: 'THE MIRROREALM', params: { scene: 'mirror' }, highlight: true },
  { label: "THE ARCHER'S MANGROVE", params: { scene: 'archer' } },
  { label: "THE THRESHER'S LAGOON", params: { scene: 'thresher' } },
  { label: 'THE SAWFISH FLATS', params: { scene: 'sawfish' } },
  { label: 'THE TIDE-POOL WALKER', params: { scene: 'mudskipper' } },
  { label: 'THE FROGFISH GARDEN', params: { scene: 'frogfish' } },
  { label: 'THE SUNFISH DRIFT', params: { scene: 'sunfish' } },
  { label: 'THE BLACK SWALLOWER', params: { scene: 'swallower' } },
  { label: 'THE EVOLUTION TANK', params: { scene: 'evolution' } },
  { label: 'THE FLOODED SCHOOL', params: { scene: 'school' } },
  { label: 'MUTANT HORRORS', action: 'mutants', highlight: true },
  { label: 'EMPTY TANK', params: { empty: true } },
  { label: 'THE THERMOCLINE', params: { scene: 'thermocline' } },
  { label: 'WHITEOUT', params: { scene: 'whiteout' } },
  { label: 'THE BALLAST', params: { scene: 'ballast' } },
  { label: 'THE SECOND DIVE', params: { scene: 'seconddive' } },
  { label: 'THE SANDLURK', params: { scene: 'sandlurk' } },
  ...CREATURE_TANKS.map((t) => ({
    label: `${t.name} TANK`,
    params: { scene: 'creaturetank', creature: t.name, key: t.key },
  })),
  { label: 'COGNITO HAZARDS', action: 'cognito', highlight: true },
];

export class TankSelectScene extends Scene {
  enter() {
    this.time = 0;
    const settings = loadJSON(SETTINGS_KEY, {});
    this.coop = Boolean(settings.coopTankSelect);
    this.mutator = mutatorByKey(settings.mutator);
    this.query = '';
    this.searchFocused = false;
    this.menu = this.buildMenu();
  }

  searchRect() {
    const w = Math.min(520, LOGICAL_WIDTH - 80);
    return { x: LOGICAL_WIDTH / 2 - w / 2, y: 82, w, h: 30 };
  }

  menuCenterY() {
    return LOGICAL_HEIGHT * 0.58;
  }

  normalizeSearch(text) {
    return String(text ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  tankOptions() {
    const shop = loadJSON(SHOP_KEY, {});
    const options = [...TANK_OPTIONS];
    if (shop.passes?.includes('playpass3')) {
      options.splice(options.length - 1, 0, { label: 'PETS TANK', params: { tank: 'pets' } });
    }
    const query = this.normalizeSearch(this.query);
    if (!query) return options;
    return options.filter((tank) => this.normalizeSearch(tank.label).includes(query));
  }

  buildMenu() {
    return new SelectList(
      [
        { label: `CO-OP: ${this.coop ? 'ON (2P)' : 'OFF'}`, action: 'coop', highlight: this.coop },
        ...this.tankOptions().map((tank) => ({ label: tank.label, action: tank.action ?? 'tank', params: tank.params })),
        {
          label: `MUTATOR: ${this.mutator.key === 'none' ? 'OFF' : this.mutator.label}`,
          action: 'mutators',
          highlight: this.mutator.key !== 'none',
        },
        { label: 'BACK', action: 'back' },
      ],
      {
        glowColor: COLORS.bubble,
        accentColor: COLORS.accent,
        color: COLORS.text,
        spacing: 34,
        fontSize: 19,
        visible: 11,
        wheel: true,
        onChange: () => this.game.audio.tone({ freq: 640, duration: 0.05, volume: 0.08 }),
        onConfirm: (item) => this.choose(item),
      },
    );
  }

  choose(item) {
    this.game.audio.tone({ freq: 300, endFreq: 620, duration: 0.16, volume: 0.2 });
    if (item.action === 'coop') {
      this.coop = !this.coop;
      this.menu = this.buildMenu();
      return;
    }
    if (item.action === 'mutators') {
      this.game.changeScene('mutators', { from: 'tanks' });
      return;
    }
    if (item.action === 'mutants') {
      this.game.changeScene('mutantselect');
      return;
    }
    if (item.action === 'cognito') {
      this.game.changeScene('cognitoselect');
      return;
    }
    if (item.action === 'back') {
      this.game.changeScene('menu');
      return;
    }
    const mutator = this.mutator.key === 'none' ? undefined : this.mutator.key;
    if (item.params && item.params.scene) {
      this.game.changeScene(item.params.scene, { ...item.params, coop: this.coop, mutator });
      return;
    }
    this.game.changeScene('play', { ...item.params, coop: this.coop, mutator });
  }

  update(dt) {
    this.time += dt;
    const input = this.game.input;
    const pointer = input.pointer;
    if (pointer.down && input.wasPressed('confirm')) {
      const r = this.searchRect();
      this.searchFocused = pointer.x >= r.x && pointer.x <= r.x + r.w && pointer.y >= r.y && pointer.y <= r.y + r.h;
    }
    if (input.wasPressed('back')) {
      if (this.query) {
        this.query = '';
        this.searchFocused = false;
        this.menu = this.buildMenu();
        this.game.audio.tone({ freq: 320, endFreq: 420, duration: 0.08, volume: 0.12 });
        return;
      }
      this.game.changeScene('menu');
      return;
    }
    let changed = false;
    for (const code of input.pressed) {
      if (code === 'Backspace') {
        if (this.query) {
          this.query = this.query.slice(0, -1);
          changed = true;
          this.searchFocused = true;
        }
      } else if (/^Key[A-Z]$/.test(code)) {
        if (this.query.length < 24) {
          this.query += code.slice(3).toLowerCase();
          changed = true;
          this.searchFocused = true;
        }
      } else if (/^Digit[0-9]$/.test(code)) {
        if (this.query.length < 24) {
          this.query += code.slice(5);
          changed = true;
          this.searchFocused = true;
        }
      }
    }
    if (input.pasted) {
      const val = this.normalizeSearch(input.pasted).slice(0, 24);
      if (val) {
        this.query = (this.query + val).slice(0, 24);
        changed = true;
        this.searchFocused = true;
      }
    }
    if (changed) {
      this.menu = this.buildMenu();
      const firstTank = this.menu.items.findIndex((item) => item.action === 'tank');
      if (firstTank >= 0) this.menu.setIndex(firstTank, false);
      this.game.audio.tone({ freq: 520, duration: 0.05, volume: 0.08 });
    }
    this.menu.update(dt, input);
  }

  renderSearchBar(ctx) {
    const r = this.searchRect();
    fillRoundRect(ctx, r.x, r.y, r.w, r.h, 12, this.searchFocused ? 'rgba(12, 48, 70, 0.95)' : 'rgba(6, 26, 40, 0.85)');
    strokeRoundRect(
      ctx,
      r.x,
      r.y,
      r.w,
      r.h,
      12,
      this.searchFocused ? COLORS.accent : 'rgba(207, 239, 255, 0.4)',
      this.searchFocused ? 2.5 : 1.5,
    );
    const cursor = this.searchFocused && Math.floor(this.time * 2.5) % 2 === 0 ? '_' : '';
    const shown = this.query ? `SEARCH: ${this.query.toUpperCase()}` : 'SEARCH TANKS — CLICK OR TYPE';
    drawText(ctx, shown + cursor, LOGICAL_WIDTH / 2, r.y + r.h / 2 + 5, {
      size: 14,
      color: this.query ? COLORS.text : COLORS.textDim,
    });
    if (this.query) {
      const matches = this.menu.items.filter((item) => item.action === 'tank').length;
      drawText(ctx, `${matches} MATCH${matches === 1 ? '' : 'ES'}`, r.x + r.w - 14, r.y + r.h / 2 + 4, {
        size: 11,
        color: COLORS.foam,
        align: 'right',
      });
    }
  }

  render(ctx) {
    drawWater(ctx, LOGICAL_WIDTH, LOGICAL_HEIGHT, this.time, WATER_PALETTE);
    drawText(ctx, 'CHOOSE YOUR TANK', LOGICAL_WIDTH / 2, 58, {
      size: 40,
      color: COLORS.text,
      glow: COLORS.bubble,
      glowBlur: 22,
    });
    this.renderSearchBar(ctx);
    this.menu.render(ctx, LOGICAL_WIDTH / 2, this.menuCenterY());
    if (this.query && !this.menu.items.some((item) => item.action === 'tank')) {
      drawText(ctx, 'NO TANKS MATCH THAT SEARCH', LOGICAL_WIDTH / 2, this.menuCenterY() + 40, {
        size: 16,
        color: COLORS.textDim,
      });
    }
    this.renderRecords(ctx);
    drawText(ctx, 'ENTER — DIVE      TYPE / CLICK SEARCH BAR — SEARCH      ESC — BACK', LOGICAL_WIDTH / 2, LOGICAL_HEIGHT - 26, {
      size: 12,
      color: COLORS.textDim,
    });
  }

  modeForParams(params) {
    if (!params || params.empty) return null;
    if (params.scene) return params.scene;
    return params.tank ?? 'reef';
  }

  renderRecords(ctx) {
    const count = this.menu.items.length;
    const visible = this.menu.visibleCount();
    const top = this.menuCenterY() - ((visible - 1) * this.menu.spacing) / 2;
    for (let row = 0; row < visible; row += 1) {
      const item = this.menu.items[this.menu.scroll + row];
      if (item.action !== 'tank') continue;
      const mode = this.modeForParams(item.params);
      if (!mode) continue;
      const rec = formatRecord(mode);
      if (rec === 'NO RECORD') continue;
      drawText(ctx, rec, LOGICAL_WIDTH / 2 + 210, top + this.menu.spacing * row, {
        size: 12,
        color: COLORS.bubble,
        align: 'left',
        alpha: 0.85,
      });
    }
  }
}
