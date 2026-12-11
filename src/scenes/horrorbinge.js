import { Scene } from '../engine/scene.js';
import { drawText, fillRoundRect, strokeRoundRect } from '../engine/render.js';
import { clamp, TAU } from '../engine/math.js';
import {
  drawHorrorScene,
  drawJumpscare,
  drawHorrorEmoji,
  drawBlackShark,
} from '../engine/horrorart.js';
import {
  COLORS,
  HORROR_BINGE,
  HORROR_STORIES,
  HORROR_COMMENTS,
  LOGICAL_WIDTH,
  LOGICAL_HEIGHT,
} from '../config.js';

const W = LOGICAL_WIDTH;
const H = LOGICAL_HEIGHT;
const LINE_WIDTH = 58;
const CARD = { x: 40, y: 86, w: W - 80, h: H - 174 };
const LIKE_BUTTON = { x: 74, y: H - 54, r: 28 };
const COMMENT_BUTTON = { x: W - 74, y: H - 54, r: 28 };
const REACTIONS_Y = H - 54;
const REACTIONS_X = W / 2;
const REACTION_GAP = 74;
const PANEL = { x: 120, y: 60, w: W - 240, h: H - 120 };
const MAX_COMMENT = 140;

const BANNED = new Set(HORROR_BINGE.banned);

function moderate(text) {
  const lower = text.toLowerCase();
  for (const word of BANNED) {
    if (lower.includes(word)) return false;
  }
  return true;
}

function wrap(text, width = LINE_WIDTH) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export class HorrorBingeScene extends Scene {
  enter() {
    this.time = 0;
    this.index = 0;
    this.playing = true;
    this.paragraphMode = false;
    this.reactions = {};
    this.storyReactions = {};
    this.myReaction = {};
    this.commentVotes = {};
    this.posted = {};
    this.commentScroll = 0;
    this.paraScroll = 0;
    this.commentInput = '';
    this.emoji = HORROR_BINGE.emojis[0].key;
    this.showComments = false;
    this.notice = '';
    this.noticeTimer = 0;
    this.likeAnim = 0;
    this.scareTimer = 0;
    this.scareKind = 'face';
    this.shake = 0;
    this.fired = new Set();
    this.prevTime = 0;
    this.dragging = false;
    this.swipe = 0;
    this.commentDragging = false;
    this.commentDragBase = 0;
  }

  get story() {
    return HORROR_STORIES[this.index];
  }

  reaction() {
    return this.reactions[this.story.id] ?? null;
  }

  storyReaction(key) {
    const id = this.story.id;
    if (!this.storyReactions[id]) {
      const seed = (this.index + 2) * 13;
      this.storyReactions[id] = { stingray: seed, blobfish: seed + 7, shark: seed + 3 };
    }
    return this.storyReactions[id][key];
  }

  react(key) {
    const id = this.story.id;
    this.storyReaction(key);
    const counts = this.storyReactions[id];
    const prev = this.myReaction[id];
    if (prev === key) {
      counts[key] = Math.max(0, counts[key] - 1);
      delete this.myReaction[id];
    } else {
      if (prev) counts[prev] = Math.max(0, counts[prev] - 1);
      counts[key] += 1;
      this.myReaction[id] = key;
    }
    this.game.audio.tone({ freq: 620 + (key === 'shark' ? 120 : key === 'blobfish' ? -120 : 0), duration: 0.06, volume: 0.14 });
  }

  commentsFor(index) {
    const story = HORROR_STORIES[index];
    const pool = HORROR_COMMENTS;
    const start = (index * 7) % pool.length;
    const list = [];
    for (let i = 0; i < 9; i += 1) list.push(pool[(start + i) % pool.length]);
    for (const c of this.posted[story.id] ?? []) list.unshift(c);
    return list;
  }

  move(step) {
    const count = HORROR_STORIES.length;
    this.index = (this.index + step + count) % count;
    this.time = 0;
    this.prevTime = 0;
    this.fired.clear();
    this.scareTimer = 0;
    this.paraScroll = 0;
    this.commentScroll = 0;
    this.notice = '';
    this.game.audio.tone({
      freq: step > 0 ? 300 : 520,
      endFreq: step > 0 ? 180 : 340,
      type: 'sine',
      duration: 0.14,
      volume: 0.16,
    });
  }

  toggleLike() {
    const id = this.story.id;
    const current = this.reactions[id] ?? null;
    this.reactions[id] = current === 'like' ? 'dislike' : 'like';
    this.likeAnim = this.reactions[id] === 'like' ? 0.9 : 0;
    this.game.audio.tone({
      freq: this.reactions[id] === 'like' ? 720 : 240,
      endFreq: this.reactions[id] === 'like' ? 980 : 160,
      type: 'triangle',
      duration: 0.12,
      volume: 0.2,
    });
    if (this.reactions[id] === 'like') {
      this.game.audio.tone({ freq: 120, endFreq: 70, type: 'square', duration: 0.16, volume: 0.14, delay: 0.3 });
    }
  }

  triggerScare(kind) {
    this.scareKind = kind;
    this.scareTimer = kind === 'flash' ? 0.35 : 0.5;
    this.shake = 0.5;
    this.game.audio.noise({ duration: 0.4, volume: 0.5, type: 'highpass', filterFreq: 1800, q: 0.7 });
    this.game.audio.tone({ freq: 1400, endFreq: 220, type: 'sawtooth', duration: 0.3, volume: 0.3 });
    this.game.audio.tone({ freq: 90, endFreq: 40, type: 'square', duration: 0.4, volume: 0.35, delay: 0.03 });
  }

  postComment() {
    const text = this.commentInput.trim();
    if (!text) return;
    if (!moderate(text)) {
      this.notice = 'KEPT IT KIND — THAT COMMENT BROKE THE RULES';
      this.noticeTimer = 2.6;
      this.game.audio.tone({ freq: 160, endFreq: 90, type: 'square', duration: 0.16, volume: 0.2 });
      return;
    }
    const story = this.story;
    if (!this.posted[story.id]) this.posted[story.id] = [];
    this.posted[story.id].unshift({ user: 'you', text, emoji: this.emoji, mine: true });
    this.commentInput = '';
    this.commentScroll = 0;
    this.game.audio.tone({ freq: 620, endFreq: 880, duration: 0.1, volume: 0.16 });
  }

  update(dt) {
    this.noticeTimer = Math.max(0, this.noticeTimer - dt);
    this.likeAnim = Math.max(0, this.likeAnim - dt);
    this.shake = Math.max(0, this.shake - dt * 1.6);
    if (this.scareTimer > 0) {
      this.scareTimer = Math.max(0, this.scareTimer - dt);
      return;
    }
    const input = this.game.input;
    const pointer = input.pointer;

    if (this.showComments) {
      this.updateComments(dt, input);
      return;
    }

    if (this.playing && !this.paragraphMode) {
      this.prevTime = this.time;
      this.time += dt;
      const duration = this.story.duration;
      if (this.time >= duration) {
        this.time -= duration;
        this.prevTime = 0;
        this.fired.clear();
      }
      for (let i = 0; i < this.story.scares.length; i += 1) {
        const [st, kind] = this.story.scares[i];
        if (!this.fired.has(i) && this.time >= st && this.prevTime < st) {
          this.fired.add(i);
          this.triggerScare(kind);
          return;
        }
      }
    }

    if (pointer.down) {
      this.dragging = true;
      this.swipe = pointer.dragY;
    } else if (this.dragging) {
      this.dragging = false;
      if (Math.abs(this.swipe) > 56) {
        if (this.paragraphMode) this.paraScroll = clamp(this.paraScroll - this.swipe * 4, 0, this.paraMax());
        else this.move(this.swipe < 0 ? 1 : -1);
      }
      this.swipe = 0;
    }

    if (input.wasPressed('back')) {
      this.game.changeScene('menu');
      return;
    }
    if (input.wasPressed('down')) this.move(1);
    if (input.wasPressed('up')) this.move(-1);
    if (input.wheel) {
      if (this.paragraphMode) this.paraScroll = clamp(this.paraScroll + input.wheel * 40, 0, this.paraMax());
      else this.move(Math.sign(input.wheel) * Math.min(2, Math.abs(input.wheel)));
    }
    if (input.wasPressed('Space')) this.playing = !this.playing;
    if (input.wasPressed('KeyP')) this.paragraphMode = !this.paragraphMode;

    if (input.wasPressed('confirm') && pointer.down) {
      if (this.hitCircle(pointer, LIKE_BUTTON)) this.toggleLike();
      else if (this.hitCircle(pointer, COMMENT_BUTTON)) this.openComments();
      else {
        const key = this.reactionAt(pointer);
        if (key) this.react(key);
        else if (this.hitPause(pointer)) this.playing = !this.playing;
        else if (this.hitPara(pointer)) this.paragraphMode = !this.paragraphMode;
      }
    }
  }

  paraMax() {
    return Math.max(0, wrap(this.story.paragraph).length * 22 - (CARD.h - 80));
  }

  hitCircle(pointer, button) {
    return Math.hypot(pointer.x - button.x, pointer.y - button.y) <= button.r + 6;
  }

  reactionAt(pointer) {
    for (let i = 0; i < HORROR_BINGE.emojis.length; i += 1) {
      const x = REACTIONS_X + (i - 1) * REACTION_GAP;
      if (Math.hypot(pointer.x - x, pointer.y - REACTIONS_Y) <= 24) return HORROR_BINGE.emojis[i].key;
    }
    return null;
  }

  hitPause(pointer) {
    return pointer.x >= W - 300 && pointer.x <= W - 190 && pointer.y >= 18 && pointer.y <= 48;
  }

  hitPara(pointer) {
    return pointer.x >= W - 182 && pointer.x <= W - 42 && pointer.y >= 18 && pointer.y <= 48;
  }

  openComments() {
    this.showComments = true;
    this.commentInput = '';
    this.commentScroll = 0;
    this.game.audio.tone({ freq: 500, endFreq: 660, duration: 0.1, volume: 0.16 });
  }

  updateComments(dt, input) {
    if (input.wasPressed('back')) {
      this.showComments = false;
      this.game.audio.tone({ freq: 420, endFreq: 300, duration: 0.1, volume: 0.14 });
      return;
    }
    const pointer = input.pointer;
    if (pointer.down) {
      if (!this.commentDragging) {
        this.commentDragging = true;
        this.commentDragBase = this.commentScroll;
      }
      this.commentScroll = clamp(this.commentDragBase - pointer.dragY, 0, this.commentMax());
    } else if (this.commentDragging) {
      this.commentDragging = false;
    }
    if (input.wheel) this.commentScroll = clamp(this.commentScroll + input.wheel * 34, 0, this.commentMax());
    for (const code of input.pressed) {
      if (/^Key[A-Z]$/.test(code)) {
        if (this.commentInput.length < MAX_COMMENT) this.commentInput += code.slice(3).toLowerCase();
      } else if (/^Digit[0-9]$/.test(code)) {
        if (this.commentInput.length < MAX_COMMENT) this.commentInput += code.slice(5);
      } else if (code === 'Space') {
        if (this.commentInput.length < MAX_COMMENT) this.commentInput += ' ';
      } else if (code === 'Backspace') {
        this.commentInput = this.commentInput.slice(0, -1);
      } else if (code === 'Enter' || code === 'NumpadEnter') {
        this.postComment();
      }
    }
    if (input.wasPressed('confirm') && pointer.down) {
      for (let i = 0; i < HORROR_BINGE.emojis.length; i += 1) {
        const ex = PANEL.x + 44 + i * 44;
        const ey = PANEL.y + PANEL.h - 74;
        if (Math.hypot(pointer.x - ex, pointer.y - ey) <= 22) {
          this.emoji = HORROR_BINGE.emojis[i].key;
          this.game.audio.tone({ freq: 700 + i * 120, duration: 0.06, volume: 0.12 });
        }
      }
      const comments = this.commentsFor(this.index);
      const listTop = PANEL.y + 62;
      const vx = PANEL.x + PANEL.w - 44;
      comments.forEach((c, i) => {
        const y = listTop + i * 46 - this.commentScroll;
        if (Math.hypot(pointer.x - vx, pointer.y - (y + 2)) <= 20) {
          const key = `${this.story.id}:${i}:${c.user}`;
          this.commentVotes[key] = (this.commentVotes[key] ?? 0) + 1;
          this.game.audio.tone({ freq: 720 + i * 40, duration: 0.05, volume: 0.12 });
        }
      });
    }
  }

  commentMax() {
    return Math.max(0, this.commentsFor(this.index).length * 46 - 240);
  }

  renderBackground(ctx) {
    ctx.fillStyle = '#060204';
    ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, H * 0.5, 60, W / 2, H * 0.5, H * 0.9);
    glow.addColorStop(0, 'rgba(60, 8, 18, 0.55)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }

  subtitle() {
    const beats = this.story.beats;
    let text = '';
    for (const [bt, bt_text] of beats) {
      if (this.time >= bt) text = bt_text;
    }
    if (!text) text = beats[0] ? beats[0][1] : '';
    return text;
  }

  renderVideo(ctx) {
    drawHorrorScene(ctx, this.story.scene, this.story.monster, this.time, W, H);

    const lines = wrap(this.subtitle(), 68);
    const barH = 20 + lines.length * 24;
    const barTop = H - 84 - barH;
    ctx.fillStyle = 'rgba(2, 2, 4, 0.72)';
    ctx.fillRect(0, barTop - 4, W, barH + 8);
    lines.forEach((line, i) => {
      drawText(ctx, line, W / 2, barTop + 16 + i * 24, {
        size: 16,
        weight: 700,
        color: '#f1e7e9',
        glow: 'rgba(0,0,0,0.85)',
        glowBlur: 4,
      });
    });

    const pct = clamp(this.time / this.story.duration, 0, 1);
    ctx.fillStyle = 'rgba(200, 60, 80, 0.85)';
    ctx.fillRect(0, barTop - 7, W * pct, 3);
    if (!this.playing) {
      drawText(ctx, '\u2016 PAUSED', W / 2, barTop - 28, {
        size: 16,
        weight: 900,
        color: '#f4d9dd',
      });
    }
  }

  renderParagraph(ctx) {
    fillRoundRect(ctx, CARD.x, CARD.y, CARD.w, CARD.h, 0, 'rgba(10, 8, 12, 0.92)');
    ctx.save();
    ctx.beginPath();
    ctx.rect(CARD.x + 20, CARD.y + 16, CARD.w - 40, CARD.h - 44);
    ctx.clip();
    const lines = wrap(this.story.paragraph, 74);
    lines.forEach((line, i) => {
      const y = CARD.y + 40 + i * 22 - this.paraScroll;
      if (y < CARD.y + 6 || y > CARD.y + CARD.h - 24) return;
      drawText(ctx, line, CARD.x + 30, y, {
        size: 15,
        weight: 400,
        color: '#e2d6da',
        align: 'left',
        alpha: 0.95,
      });
    });
    ctx.restore();
    drawText(ctx, 'IMAGINE THE REST', CARD.x + CARD.w - 16, CARD.y + 16, {
      size: 11,
      color: 'rgba(220, 160, 170, 0.7)',
      align: 'right',
    });
  }

  renderLikeButton(ctx) {
    const { x, y, r } = LIKE_BUTTON;
    const liked = this.reaction() === 'like';
    const disliked = this.reaction() === 'dislike';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = liked ? '#ffd166' : disliked ? 'rgba(120, 40, 50, 0.9)' : 'rgba(255, 209, 102, 0.92)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 10, 14, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const eaten = liked && this.likeAnim > 0 && this.likeAnim < 0.5;
    const fishScale = liked && this.likeAnim > 0 ? clamp(this.likeAnim / 0.9, 0.001, 1) : 1;
    if (!eaten) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 13 * fishScale, 7 * fishScale, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-11 * fishScale, 0);
      ctx.lineTo(-18 * fishScale, -6 * fishScale);
      ctx.lineTo(-18 * fishScale, 6 * fishScale);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (liked && this.likeAnim > 0) {
      const t = 1 - this.likeAnim / 0.9;
      const sx = x - r - 18 + t * (r + 10);
      const chomp = this.likeAnim < 0.5 ? 1 + (0.5 - this.likeAnim) * 0.4 : 1;
      drawBlackShark(ctx, sx, y, 3.4 * chomp, Math.sin(t * 6) * 0.08, 1);
    }

    if (disliked) {
      ctx.strokeStyle = '#ff8a9a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, r - 5, 0, TAU);
      ctx.stroke();
    }
  }

  renderReactionBar(ctx) {
    for (let i = 0; i < HORROR_BINGE.emojis.length; i += 1) {
      const e = HORROR_BINGE.emojis[i];
      const x = REACTIONS_X + (i - 1) * REACTION_GAP;
      const mine = this.myReaction[this.story.id] === e.key;
      const count = this.storyReaction(e.key);
      ctx.beginPath();
      ctx.arc(x, REACTIONS_Y, 24, 0, TAU);
      ctx.fillStyle = mine ? 'rgba(255, 209, 102, 0.28)' : 'rgba(10, 8, 14, 0.85)';
      ctx.fill();
      ctx.strokeStyle = mine ? COLORS.accent : 'rgba(207, 239, 255, 0.3)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      drawHorrorEmoji(ctx, e.key, x, REACTIONS_Y - 4, 15);
      drawText(ctx, `${count}`, x, REACTIONS_Y + 15, { size: 11, color: mine ? COLORS.accent : COLORS.textDim });
    }
  }

  renderTopButtons(ctx) {
    const play = this.playing ? '\u2016 PAUSE' : '\u25B6 PLAY';
    fillRoundRect(ctx, W - 300, 18, 110, 30, 15, 'rgba(8, 20, 32, 0.9)');
    strokeRoundRect(ctx, W - 300, 18, 110, 30, 15, 'rgba(207, 239, 255, 0.35)', 1.5);
    drawText(ctx, play, W - 245, 33, { size: 12, weight: 700, color: COLORS.text });
    fillRoundRect(ctx, W - 182, 18, 140, 30, 15, this.paragraphMode ? 'rgba(255, 209, 102, 0.85)' : 'rgba(8, 20, 32, 0.9)');
    strokeRoundRect(ctx, W - 182, 18, 140, 30, 15, 'rgba(207, 239, 255, 0.35)', 1.5);
    drawText(ctx, this.paragraphMode ? 'PARAGRAPH \u2713' : 'PARAGRAPH', W - 112, 33, {
      size: 12,
      weight: 700,
      color: this.paragraphMode ? '#10233a' : COLORS.text,
    });
  }

  renderCommentButton(ctx) {
    const { x, y, r } = COMMENT_BUTTON;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = 'rgba(12, 40, 62, 0.92)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(207, 239, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    fillRoundRect(ctx, x - 13, y - 12, 26, 18, 5, '#cfefff');
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 6);
    ctx.lineTo(x + 2, y + 12);
    ctx.lineTo(x + 4, y + 6);
    ctx.closePath();
    ctx.fillStyle = '#cfefff';
    ctx.fill();
    drawText(ctx, `${this.commentsFor(this.index).length}`, x + 20, y - 20, {
      size: 13,
      color: COLORS.accent,
    });
  }

  render(ctx) {
    ctx.save();
    if (this.shake > 0 && this.scareTimer <= 0) {
      ctx.translate((Math.random() - 0.5) * this.shake * 14, (Math.random() - 0.5) * this.shake * 14);
    }
    this.renderBackground(ctx);
    drawText(ctx, HORROR_BINGE.title, W / 2, 30, {
      size: 24,
      weight: 900,
      color: '#f0c9cf',
      glow: 'rgba(150, 20, 40, 0.7)',
      glowBlur: 16,
    });
    drawText(ctx, `${this.story.title}`, W / 2, 54, {
      size: 14,
      weight: 700,
      color: 'rgba(240, 210, 214, 0.9)',
    });
    drawText(ctx, `\u2014 ${this.story.by}`, W / 2, 72, { size: 11, color: 'rgba(220, 160, 170, 0.7)' });
    drawText(ctx, `${this.index + 1}/${HORROR_STORIES.length}`, 30, 30, {
      size: 13,
      color: 'rgba(220, 160, 170, 0.8)',
      align: 'left',
    });
    this.renderTopButtons(ctx);
    if (this.paragraphMode) this.renderParagraph(ctx);
    else this.renderVideo(ctx);
    this.renderLikeButton(ctx);
    this.renderReactionBar(ctx);
    this.renderCommentButton(ctx);
    drawText(
      ctx,
      this.paragraphMode
        ? 'SWIPE / SCROLL TO READ      DOWN/UP \u2014 NEXT SHORT      P \u2014 VIDEO'
        : 'SWIPE / SCROLL FOR THE NEXT SHORT      SPACE \u2014 PLAY/PAUSE      P \u2014 PARAGRAPH',
      W / 2,
      H - 14,
      {
        size: 11,
        color: 'rgba(220, 180, 190, 0.55)',
      },
    );
    if (this.noticeTimer > 0 && this.notice) {
      drawText(ctx, this.notice, W / 2, CARD.y + 12, {
        size: 13,
        color: '#ff8a9a',
        alpha: Math.min(1, this.noticeTimer),
      });
    }
    ctx.restore();

    if (this.scareTimer > 0) {
      const k = this.scareTimer;
      ctx.save();
      ctx.translate((Math.random() - 0.5) * 26, (Math.random() - 0.5) * 26);
      ctx.globalAlpha = Math.min(1, k * 4);
      drawJumpscare(ctx, W, H, this.scareKind);
      ctx.restore();
    }
    if (this.showComments) this.renderComments(ctx);
  }

  renderComments(ctx) {
    ctx.fillStyle = 'rgba(2, 2, 6, 0.72)';
    ctx.fillRect(0, 0, W, H);
    const px = 120;
    const py = 60;
    const pw = W - 240;
    const ph = H - 120;
    fillRoundRect(ctx, px, py, pw, ph, 20, 'rgba(12, 16, 26, 0.98)');
    strokeRoundRect(ctx, px, py, pw, ph, 20, 'rgba(207, 239, 255, 0.3)', 2);
    drawText(ctx, `COMMENTS — ${this.story.title}`, W / 2, py + 36, {
      size: 20,
      weight: 900,
      color: COLORS.accent,
    });

    const listX = px + 30;
    const listTop = py + 62;
    const listBottom = py + ph - 96;
    ctx.save();
    ctx.beginPath();
    ctx.rect(px + 8, py + 54, pw - 16, ph - 150);
    ctx.clip();
    const comments = this.commentsFor(this.index);
    comments.forEach((c, i) => {
      const y = listTop + i * 46 - this.commentScroll;
      if (y < listTop - 40 || y > listBottom + 20) return;
      const mine = c.mine === true;
      drawText(ctx, c.user, listX, y, {
        size: 13,
        weight: 700,
        color: mine ? '#7dffca' : '#9fd0ff',
        align: 'left',
      });
      const vx = px + pw - 44;
      const votes = this.commentVotes[`${this.story.id}:${i}:${c.user}`] ?? 0;
      drawHorrorEmoji(ctx, c.emoji, vx, y + 2, 14);
      if (votes > 0) drawText(ctx, `${votes}`, vx - 16, y + 2, { size: 10, color: COLORS.textDim, align: 'right' });
      drawText(ctx, c.text, listX, y + 18, {
        size: 13,
        weight: 400,
        color: '#e7dfe2',
        align: 'left',
        alpha: 0.92,
      });
    });
    ctx.restore();

    const barY = py + ph - 70;
    HORROR_BINGE.emojis.forEach((emoji, i) => {
      const ex = px + 44 + i * 44;
      const ey = barY - 4;
      const active = emoji.key === this.emoji;
      ctx.beginPath();
      ctx.arc(ex, ey, 20, 0, TAU);
      ctx.fillStyle = active ? 'rgba(255, 209, 102, 0.28)' : 'rgba(8, 24, 38, 0.8)';
      ctx.fill();
      ctx.strokeStyle = active ? COLORS.accent : 'rgba(207, 239, 255, 0.3)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      drawHorrorEmoji(ctx, emoji.key, ex, ey, 14);
    });

    const fieldX = px + 180;
    const fieldW = pw - 210;
    fillRoundRect(ctx, fieldX, barY - 18, fieldW, 36, 8, 'rgba(6, 16, 26, 0.9)');
    strokeRoundRect(ctx, fieldX, barY - 18, fieldW, 36, 8, 'rgba(207, 239, 255, 0.3)', 1.6);
    drawText(ctx, this.commentInput || 'TYPE A KIND COMMENT...', fieldX + 12, barY, {
      size: 13,
      color: this.commentInput ? COLORS.text : COLORS.textDim,
      align: 'left',
      alpha: this.commentInput ? 1 : 0.6,
    });
    drawText(ctx, 'ENTER \u2014 POST      ESC \u2014 CLOSE      TAP AN EMOJI TO VOTE', W / 2, py + ph - 26, {
      size: 12,
      color: COLORS.textDim,
    });
    if (this.noticeTimer > 0 && this.notice) {
      drawText(ctx, this.notice, W / 2, py + ph - 46, {
        size: 12,
        color: '#ff8a9a',
        alpha: Math.min(1, this.noticeTimer),
      });
    }
  }
}
