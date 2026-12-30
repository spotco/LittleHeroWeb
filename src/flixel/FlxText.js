import { FlxBasic } from './FlxBasic.js';
import { FlxPoint } from './FlxPoint.js';

export class FlxText extends FlxBasic {
  constructor(x = 0, y = 0, width = 1000, text = '') {
    super();
    this.x = x;
    this.y = y;
    this.width = width;
    this.text = text == null ? '' : String(text);
    this.font = 'game';
    this.size = 12;
    this.color = 0xFFFFFF;
    this.alignment = 'left';
    this.alpha = 1;
    this.scrollFactor = new FlxPoint(1, 1);
  }

  setFormat(font = 'game', size = 12, color = 0xFFFFFF, alignment = null) {
    this.font = font || 'game';
    this.size = size;
    this.color = color;
    if (alignment != null) {
      this.alignment = alignment;
    }
    return this;
  }

  draw(ctx) {
    if (!this.visible || this.alpha <= 0) return;
    const rawText = this.text == null ? '' : String(this.text);
    if (rawText.length === 0) return;

    ctx.save();
    ctx.globalAlpha *= Math.max(0, Math.min(1, this.alpha));
    ctx.font = `${this.size}px '${this.font}', sans-serif`;
    ctx.textBaseline = 'top';

    const align = this.alignment || 'left';
    ctx.textAlign = align;
    const rgb = (this.color & 0xFFFFFF).toString(16).padStart(6, '0');
    ctx.fillStyle = `#${rgb}`;

    const maxWidth = this.width > 0 ? this.width : 1000;
    const paragraphs = rawText.split('\n');
    const lines = [];

    for (let p = 0; p < paragraphs.length; p++) {
      const para = paragraphs[p];
      if (para.length === 0) {
        lines.push('');
        continue;
      }
      const words = para.split(' ');
      let cur = words[0];
      for (let i = 1; i < words.length; i++) {
        const test = cur + ' ' + words[i];
        if (ctx.measureText(test).width <= maxWidth) {
          cur = test;
        } else {
          lines.push(cur);
          cur = words[i];
        }
      }
      lines.push(cur);
    }

    let drawX = this.x;
    if (align === 'center') {
      drawX = this.x + maxWidth * 0.5;
    } else if (align === 'right') {
      drawX = this.x + maxWidth - 2;
    }

    const lineHeight = Math.ceil(this.size * 1.25);
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], drawX, this.y + i * lineHeight);
    }

    ctx.restore();
  }
}
