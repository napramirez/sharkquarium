import { Scene } from '../engine/scene.js';
import { drawWater, drawText, fillRoundRect, strokeRoundRect } from '../engine/render.js';
import { clamp } from '../engine/math.js';
import { LORE, COLORS, LOGICAL_WIDTH, LOGICAL_HEIGHT, WATER_PALETTE } from '../config.js';
import { drawCreatureIcon, isCreatureName } from '../engine/codexicons.js';
import { memeName } from '../engine/meme.js';

const VISIBLE = 9;
const LINE_WIDTH = 34;
const LINES_PER_PAGE = 10;

function wrap(text) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > LINE_WIDTH && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function paginate(text) {
  const sentences = text.match(/[^.!?]+[.!?]*/g) ?? [text];
  const pages = [];
  let page = [];
  for (const raw of sentences) {
    const sentence = raw.trim();
    if (!sentence) continue;
    const lines = wrap(sentence);
    if (page.length > 0 && page.length + lines.length > LINES_PER_PAGE) {
      pages.push(page);
      page = [];
    }
    if (lines.length > LINES_PER_PAGE) {
      for (const line of lines) {
        if (page.length >= LINES_PER_PAGE) {
          pages.push(page);
          page = [];
        }
        page.push(line);
      }
    } else {
      page.push(...lines);
    }
  }
  if (page.length) pages.push(page);
  return pages.length ? pages : [['']];
}

export class LoreScene extends Scene {
  enter() {
    this.time = 0;
    this.sectionIndex = 0;
    this.entryIndex = 0;
    this.page = 0;
  }

  get section() {
    return LORE[this.sectionIndex];
  }

  get entry() {
    return this.section.entries[this.entryIndex];
  }

  entryLabel() {
    return isCreatureName(this.entry.name) ? memeName(this.entry.name) : this.entry.name;
  }

  moveSection(step) {
    const count = LORE.length;
    this.sectionIndex = (this.sectionIndex + step + count) % count;
    this.entryIndex = 0;
    this.page = 0;
    this.game.audio.tone({ freq: 480 + this.sectionIndex * 60, duration: 0.06, volume: 0.14 });
  }

  moveEntry(step) {
    const count = this.section.entries.length;
    this.entryIndex = (this.entryIndex + step + count) % count;
    this.page = 0;
    this.game.audio.tone({ freq: 640, duration: 0.05, volume: 0.1 });
  }

  update(dt) {
    this.time += dt;
    const input = this.game.input;
    if (input.wasPressed('back')) {
      this.game.changeScene('menu');
      return;
    }
    if (input.wasPressed('left')) this.moveSection(-1);
    if (input.wasPressed('right')) this.moveSection(1);
    if (input.wasPressed('up')) this.moveEntry(-1);
    if (input.wasPressed('down')) this.moveEntry(1);
    if (input.wheel) {
      const step = Math.sign(input.wheel) * Math.min(4, Math.abs(input.wheel));
      if (input.pointer.x < 204) this.moveSection(step);
      else this.moveEntry(step);
    }
    if (input.wasPressed('confirm')) {
      const pages = paginate(this.entry.text).length;
      if (pages > 1) {
        this.page = (this.page + 1) % pages;
        this.game.audio.tone({ freq: 560, duration: 0.05, volume: 0.1 });
      }
    }
  }

  renderSections(ctx) {
    fillRoundRect(ctx, 20, 158, 176, 316, 18, 'rgba(10, 39, 64, 0.8)');
    strokeRoundRect(ctx, 20, 158, 176, 316, 18, 'rgba(207, 239, 255, 0.22)', 2);
    const offset = clamp(this.sectionIndex - Math.floor(VISIBLE / 2), 0, Math.max(0, LORE.length - VISIBLE));
    for (let row = 0; row < Math.min(VISIBLE, LORE.length); row += 1) {
      const index = offset + row;
      const section = LORE[index];
      const y = 186 + row * 32;
      const active = index === this.sectionIndex;
      if (active) {
        fillRoundRect(ctx, 30, y - 14, 156, 28, 9, 'rgba(255, 209, 102, 0.14)');
      }
      drawText(ctx, section.title, 40, y, {
        size: 11,
        color: active ? COLORS.accent : COLORS.text,
        align: 'left',
        alpha: active ? 1 : 0.78,
      });
    }
    drawText(ctx, `${this.sectionIndex + 1}/${LORE.length}`, 188, 470, {
      size: 10,
      color: COLORS.textDim,
      align: 'right',
      alpha: 0.8,
    });
  }

  renderList(ctx) {
    fillRoundRect(ctx, 204, 158, 284, 316, 18, 'rgba(10, 39, 64, 0.8)');
    strokeRoundRect(ctx, 204, 158, 284, 316, 18, 'rgba(207, 239, 255, 0.22)', 2);
    const entries = this.section.entries;
    const offset = clamp(this.entryIndex - Math.floor(VISIBLE / 2), 0, Math.max(0, entries.length - VISIBLE));
    for (let row = 0; row < Math.min(VISIBLE, entries.length); row += 1) {
      const index = offset + row;
      const entry = entries[index];
      const y = 186 + row * 32;
      const active = index === this.entryIndex;
      if (active) {
        fillRoundRect(ctx, 216, y - 14, 260, 28, 9, 'rgba(255, 209, 102, 0.14)');
      }
      const label = isCreatureName(entry.name) ? memeName(entry.name) : entry.name;
      drawText(ctx, label, 232, y, {
        size: 12,
        color: active ? COLORS.accent : COLORS.text,
        align: 'left',
        alpha: active ? 1 : 0.78,
      });
      drawText(ctx, `${index + 1}/${entries.length}`, 474, y, {
        size: 10,
        color: COLORS.textDim,
        align: 'right',
        alpha: active ? 0.9 : 0.5,
      });
    }
  }

  renderPanel(ctx) {
    fillRoundRect(ctx, 500, 158, 440, 316, 18, 'rgba(10, 39, 64, 0.8)');
    strokeRoundRect(ctx, 500, 158, 440, 316, 18, 'rgba(207, 239, 255, 0.22)', 2);
    const title = this.entryLabel();
    drawText(ctx, title, 532, 196, {
      size: 18,
      color: COLORS.accent,
      align: 'left',
      glow: 'rgba(255, 209, 102, 0.4)',
      glowBlur: 12,
    });
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(532, 216);
    ctx.lineTo(908, 216);
    ctx.stroke();
    const pages = paginate(this.entry.text);
    const page = Math.min(this.page, pages.length - 1);
    const lines = pages[page];
    drawCreatureIcon(ctx, this.entry.name, 858, 300, 104, this.time);
    lines.forEach((line, index) => {
      drawText(ctx, line, 532, 244 + index * 22, {
        size: 13,
        color: COLORS.text,
        align: 'left',
        alpha: 0.92,
      });
    });
    if (pages.length > 1) {
      drawText(ctx, `PAGE ${page + 1}/${pages.length}    ENTER — NEXT PAGE`, 924, 456, {
        size: 11,
        color: COLORS.accent,
        align: 'right',
        alpha: 0.85,
      });
    }
  }

  render(ctx) {
    drawWater(ctx, LOGICAL_WIDTH, LOGICAL_HEIGHT, this.time, WATER_PALETTE);
    drawText(ctx, 'LORE', LOGICAL_WIDTH / 2, 52, {
      size: 40,
      color: COLORS.text,
      glow: COLORS.bubble,
      glowBlur: 20,
    });
    drawText(ctx, 'THE STORY OF THE SHARKQUARIUM — WRECK, TANKS, DIVERS, HAZARDS, MINIGAMES, AND MODES', LOGICAL_WIDTH / 2, 88, {
      size: 12,
      color: COLORS.foam,
      alpha: 0.8,
    });
    this.renderSections(ctx);
    this.renderList(ctx);
    this.renderPanel(ctx);
    drawText(
      ctx,
      'LEFT/RIGHT — GROUP      UP/DOWN — ENTRY      SCROLL — LIST      ENTER — NEXT PAGE      ESC — BACK',
      LOGICAL_WIDTH / 2,
      LOGICAL_HEIGHT - 16,
      { size: 12, color: COLORS.textDim, alpha: 0.75 },
    );
  }
}
