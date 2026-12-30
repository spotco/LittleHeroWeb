import { FlxBasic } from './FlxBasic.js';
import { FlxPoint } from './FlxPoint.js';

export class FlxBar extends FlxBasic {
  static FILL_LEFT_TO_RIGHT = 1;
  static FILL_RIGHT_TO_LEFT = 2;
  static FILL_TOP_TO_BOTTOM = 3;
  static FILL_BOTTOM_TO_TOP = 4;

  constructor(
    x = 0,
    y = 0,
    direction = FlxBar.FILL_LEFT_TO_RIGHT,
    width = 100,
    height = 10,
    parentRef = null,
    variable = '',
    min = 0,
    max = 100,
    border = false
  ) {
    super();
    this.x = x;
    this.y = y;
    this.direction = direction;
    this.width = width;
    this.height = height;
    this.parent = parentRef;
    this.parentVariable = variable;
    this.min = min;
    this.max = max;
    this.border = border;
    this.fixedPosition = true;
    this.positionOffset = new FlxPoint(0, 0);
    this.scrollFactor = new FlxPoint(1, 1);
    this.alpha = 1;
    this.value = parentRef && variable ? Number(parentRef[variable]) : min;
  }

  trackParent(offsetX, offsetY) {
    this.fixedPosition = false;
    this.positionOffset.make(offsetX, offsetY);
    if (this.parent) {
      this.x = this.parent.x + offsetX;
      this.y = this.parent.y + offsetY;
      if (this.parent.scrollFactor) {
        this.scrollFactor.x = this.parent.scrollFactor.x;
        this.scrollFactor.y = this.parent.scrollFactor.y;
      }
    }
  }

  _syncFromParent() {
    if (this.parent) {
      if (this.parentVariable) {
        let v = Number(this.parent[this.parentVariable]);
        if (Number.isNaN(v)) v = this.min;
        if (v < this.min) v = this.min;
        if (v > this.max) v = this.max;
        this.value = v;
      }
      if (!this.fixedPosition) {
        this.x = this.parent.x + this.positionOffset.x;
        this.y = this.parent.y + this.positionOffset.y;
      }
    }
  }

  update() {
    this._syncFromParent();
  }

  draw(ctx) {
    if (!this.visible || this.alpha <= 0) return;
    this._syncFromParent();

    const range = this.max - this.min;
    const pct = range > 0 ? Math.max(0, Math.min(1, (this.value - this.min) / range)) : 0;
    const fillW = Math.floor(this.width * pct);

    ctx.save();
    ctx.globalAlpha *= Math.max(0, Math.min(1, this.alpha));
    ctx.fillStyle = '#005100';
    ctx.fillRect(this.x, this.y, this.width, this.height);
    if (fillW > 0) {
      ctx.fillStyle = '#00F400';
      ctx.fillRect(this.x, this.y, fillW, this.height);
    }
    ctx.restore();
  }
}
