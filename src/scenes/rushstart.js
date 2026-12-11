import { Scene } from '../engine/scene.js';
import { SelectList } from '../engine/selectlist.js';
import { drawWater, drawText, fillRoundRect, strokeRoundRect } from '../engine/render.js';
import { loadJSON, saveJSON } from '../engine/storage.js';
import { savedRushForm } from '../engine/rushcourse.js';
import { COLORS, SETTINGS_KEY, RUSH_FORMS, LOGICAL_WIDTH, LOGICAL_HEIGHT, WATER_PALETTE } from '../config.js';

export class RushStartScene extends Scene {
  enter(params = {}) {
    this.time = 0;
    this.returnScene = params.from ?? 'minigames';
    this.settings = loadJSON(SETTINGS_KEY, {});
    this.current = savedRushForm();
    const items = RUSH_FORMS.map((form) => ({
      label: form.label,
      action: 'pick',
      key: form.key,
      highlight: form.key === this.current,
    }));
    items.push({ label: 'BACK', action: 'back' });
    this.menu = new SelectList(items, {
      glowColor: COLORS.bubble,
      accentColor: COLORS.accent,
      color: COLORS.text,
      spacing: 34,
      fontSize: 18,
      width: 460,
      onChange: () => this.game.audio.tone({ freq: 640, duration: 0.05, volume: 0.08 }),
      onConfirm: (item) => this.choose(item),
    });
    this.menu.reset();
  }

  choose(item) {
    if (item.action === 'back') {
      this.game.audio.tone({ freq: 300, endFreq: 620, duration: 0.16, volume: 0.2 });
      this.game.changeScene(this.returnScene);
      return;
    }
    this.game.audio.tone({ freq: 300, endFreq: 620, duration: 0.16, volume: 0.2 });
    this.settings.rushForm = item.key;
    saveJSON(SETTINGS_KEY, this.settings);
    this.current = item.key;
    this.game.changeScene(this.returnScene);
  }

  update(dt) {
    this.time += dt;
    const input = this.game.input;
    if (input.wasPressed('back')) {
      this.game.changeScene(this.returnScene);
      return;
    }
    this.menu.update(dt, input);
  }

  render(ctx) {
    drawWater(ctx, LOGICAL_WIDTH, LOGICAL_HEIGHT, this.time, WATER_PALETTE);
    drawText(ctx, 'REEF RUSH START MODE', LOGICAL_WIDTH / 2, 60, {
      size: 34,
      color: COLORS.text,
      glow: COLORS.bubble,
      glowBlur: 20,
    });
    drawText(ctx, 'PICK THE SWIMMER YOU START EVERY REEF RUSH RUN AS', LOGICAL_WIDTH / 2, 92, {
      size: 12,
      color: COLORS.foam,
      alpha: 0.82,
    });
    this.menu.render(ctx, LOGICAL_WIDTH / 2 - 266, LOGICAL_HEIGHT * 0.52);
    const selected = RUSH_FORMS.find((form) => form.key === this.menu.selected.key) ?? RUSH_FORMS[0];
    fillRoundRect(ctx, 620, 176, 300, 190, 16, 'rgba(10, 39, 64, 0.86)');
    strokeRoundRect(ctx, 620, 176, 300, 190, 16, 'rgba(207, 239, 255, 0.25)', 2);
    drawText(ctx, selected.label, 770, 232, {
      size: 24,
      color: COLORS.accent,
      glow: 'rgba(255, 209, 102, 0.45)',
      glowBlur: 14,
    });
    drawText(ctx, 'LESSONS IN REEF RUSH — LEVELS KEEP', 770, 286, {
      size: 12,
      color: COLORS.text,
      alpha: 0.9,
    });
    drawText(ctx, 'THEIR OWN STARTING SWIMMER.', 770, 306, {
      size: 12,
      color: COLORS.text,
      alpha: 0.9,
    });
    drawText(ctx, 'ENTER — SET START MODE      ESC — BACK', LOGICAL_WIDTH / 2, LOGICAL_HEIGHT - 18, {
      size: 12,
      color: COLORS.textDim,
      alpha: 0.75,
    });
  }
}
