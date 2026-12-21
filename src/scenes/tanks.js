import { Scene } from '../engine/scene.js';
import { SelectList } from '../engine/selectlist.js';
import { drawWater, drawText } from '../engine/render.js';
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
    this.menu = this.buildMenu();
  }

  tankOptions() {
    const shop = loadJSON(SHOP_KEY, {});
    const options = [...TANK_OPTIONS];
    if (shop.passes?.includes('playpass3')) {
      options.splice(options.length - 1, 0, { label: 'PETS TANK', params: { tank: 'pets' } });
    }
    return options;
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
    if (input.wasPressed('back')) {
      this.game.changeScene('menu');
      return;
    }
    this.menu.update(dt, input);
  }

  render(ctx) {
    drawWater(ctx, LOGICAL_WIDTH, LOGICAL_HEIGHT, this.time, WATER_PALETTE);
    drawText(ctx, 'CHOOSE YOUR TANK', LOGICAL_WIDTH / 2, 76, {
      size: 40,
      color: COLORS.text,
      glow: COLORS.bubble,
      glowBlur: 22,
    });
    this.menu.render(ctx, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT * 0.55);
    this.renderRecords(ctx);
    drawText(ctx, 'ENTER — DIVE      ESC — BACK', LOGICAL_WIDTH / 2, LOGICAL_HEIGHT - 26, {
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
    const top = LOGICAL_HEIGHT * 0.55 - ((visible - 1) * this.menu.spacing) / 2;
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
