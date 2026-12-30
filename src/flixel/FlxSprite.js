import { FlxBasic } from './FlxBasic.js';
import { FlxPoint } from './FlxPoint.js';
import { FlxG } from './FlxG.js';
import { Resource, getAlphaMask, registerPendingSprite } from '../Resource.js';

let _tintCanvas = null;
let _tintCtx = null;

function getTintBuffer(w, h) {
  if (!_tintCanvas) {
    _tintCanvas = document.createElement('canvas');
    _tintCtx = _tintCanvas.getContext('2d');
  }
  if (_tintCanvas.width < w) _tintCanvas.width = w;
  if (_tintCanvas.height < h) _tintCanvas.height = h;
  return { canvas: _tintCanvas, ctx: _tintCtx };
}

export class FlxSprite extends FlxBasic {
  constructor(x = 0, y = 0, simpleGraphic = null) {
    super();
    this.x = x;
    this.y = y;
    this.width = 0;
    this.height = 0;
    this.frameWidth = 0;
    this.frameHeight = 0;
    this.frames = 0;

    this.origin = new FlxPoint(0, 0);
    this.offset = new FlxPoint(0, 0);
    this.scale = new FlxPoint(1, 1);
    this.scrollFactor = new FlxPoint(1, 1);

    this.angle = 0;
    this.alpha = 1;
    this.color = 0xFFFFFF;
    this.finished = false;

    this._anims = Object.create(null);
    this._curAnim = null;
    this._curFrame = 0;
    this._curIndex = 0;
    this._frameTimer = 0;

    this._graphicKey = null;
    this._image = null;
    this._customPixels = false;
    this.framePixels = null;

    if (simpleGraphic != null) {
      this.loadGraphic(simpleGraphic);
    }
  }

  _createFramePixels(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(w));
    canvas.height = Math.max(1, Math.floor(h));
    const fpCtx = canvas.getContext('2d', { willReadFrequently: true });
    const sprite = this;

    canvas.copyPixels = function copyPixels(sourceCanvas, srcRect, destPt) {
      if (!sourceCanvas || !srcRect || !destPt) return;
      const sx = Math.max(0, Math.floor(srcRect.x || 0));
      const sy = Math.max(0, Math.floor(srcRect.y || 0));
      let sw = Math.floor(srcRect.width || 0);
      let sh = Math.floor(srcRect.height || 0);
      if (sx + sw > sourceCanvas.width) sw = sourceCanvas.width - sx;
      if (sy + sh > sourceCanvas.height) sh = sourceCanvas.height - sy;
      if (sw <= 0 || sh <= 0) return;

      const dx = Math.floor(destPt.x || 0);
      const dy = Math.floor(destPt.y || 0);
      fpCtx.clearRect(dx, dy, sw, sh);
      fpCtx.drawImage(sourceCanvas, sx, sy, sw, sh, dx, dy, sw, sh);
      sprite._customPixels = true;
    };

    this.framePixels = canvas;
    return fpCtx;
  }

  loadGraphic(key, animated = false, reverse = false, width = 0, height = 0) {
    this._graphicKey = key;
    const img = Resource.getImage(key);
    if (!img) {
      registerPendingSprite(() => {
        if (this._graphicKey === key && !this._image) {
          this.loadGraphic(key, animated, reverse, width, height);
        }
      });
      return this;
    }

    this._image = img;
    let fw = width;
    if (fw === 0) {
      fw = animated ? img.height : img.width;
    }
    let fh = height;
    if (fh === 0) {
      fh = animated ? fw : img.height;
    }

    this.frameWidth = fw;
    this.frameHeight = fh;
    this.width = fw;
    this.height = fh;
    this.origin.make(fw * 0.5, fh * 0.5);

    const cols = Math.max(1, Math.floor(img.width / fw));
    const rows = Math.max(1, Math.floor(img.height / fh));
    this.frames = cols * rows;

    this._anims = Object.create(null);
    this._curAnim = null;
    this._curFrame = 0;
    this._curIndex = 0;
    this._frameTimer = 0;
    this.finished = false;
    this._customPixels = false;

    const fpCtx = this._createFramePixels(fw, fh);
    fpCtx.clearRect(0, 0, fw, fh);
    fpCtx.drawImage(img, 0, 0, fw, fh, 0, 0, fw, fh);

    return this;
  }

  makeGraphic(width, height, color = 0xFFFFFFFF) {
    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));

    this._graphicKey = null;
    this._image = null;
    this.width = w;
    this.height = h;
    this.frameWidth = w;
    this.frameHeight = h;
    this.frames = 1;
    this.origin.make(w * 0.5, h * 0.5);

    this._anims = Object.create(null);
    this._curAnim = null;
    this._curFrame = 0;
    this._curIndex = 0;
    this._frameTimer = 0;
    this.finished = false;
    this._customPixels = true;

    const fpCtx = this._createFramePixels(w, h);
    const a = ((color >>> 24) & 0xFF) / 255;
    const r = (color >>> 16) & 0xFF;
    const g = (color >>> 8) & 0xFF;
    const b = color & 0xFF;

    fpCtx.clearRect(0, 0, w, h);
    if (a > 0) {
      fpCtx.fillStyle = `rgba(${r},${g},${b},${a})`;
      fpCtx.fillRect(0, 0, w, h);
    }

    return this;
  }

  addAnimation(name, frames, frameRate = 0, looped = true) {
    this._anims[name] = {
      name,
      frames: frames.slice(),
      delay: frameRate > 0 ? 1 / frameRate : 0,
      looped,
    };
  }

  play(name, force = false) {
    if (!force && this._curAnim && this._curAnim.name === name && (this._curAnim.looped || !this.finished)) {
      return;
    }
    const anim = this._anims[name];
    if (!anim) return;
    this._curAnim = anim;
    this._curFrame = 0;
    this._frameTimer = 0;
    this.finished = anim.delay <= 0;
    this._curIndex = anim.frames.length > 0 ? anim.frames[0] : 0;
  }

  get frame() {
    return this._curIndex;
  }

  set frame(value) {
    this._curAnim = null;
    this._curIndex = value;
  }

  set_position(x, y) {
    this.x = x;
    this.y = y;
    return this;
  }

  set_scale(sc) {
    this.scale.x = sc;
    this.scale.y = sc;
    return this;
  }

  setOriginToCorner() {
    this.origin.x = 0;
    this.origin.y = 0;
  }

  reset(x, y) {
    this.revive();
    this.x = x;
    this.y = y;
    this.alpha = 1;
    this.color = 0xFFFFFF;
    return this;
  }

  updateAnimation() {
    if (this._curAnim && this._curAnim.delay > 0 && (this._curAnim.looped || !this.finished)) {
      this._frameTimer += FlxG.elapsed;
      while (this._frameTimer > this._curAnim.delay) {
        this._frameTimer -= this._curAnim.delay;
        if (this._curFrame >= this._curAnim.frames.length - 1) {
          if (this._curAnim.looped) {
            this._curFrame = 0;
          }
          this.finished = true;
        } else {
          this._curFrame++;
        }
        this._curIndex = this._curAnim.frames[this._curFrame];
      }
    }
  }

  update() {
    this.updateAnimation();
  }

  _getSourceSlice() {
    const fw = this.frameWidth;
    const fh = this.frameHeight;
    let sx = this._curIndex * fw;
    let sy = 0;
    if (this._image && sx >= this._image.width) {
      const cols = Math.max(1, Math.floor(this._image.width / fw));
      sy = Math.floor(this._curIndex / cols) * fh;
      sx = (this._curIndex % cols) * fw;
    }
    return { sx, sy };
  }

  getCurrentFrameAlphaData() {
    const fw = this.frameWidth;
    const fh = this.frameHeight;
    if (fw <= 0 || fh <= 0) return null;

    if (this._customPixels && this.framePixels) {
      const fpCtx = this.framePixels.getContext('2d', { willReadFrequently: true });
      const imgData = fpCtx.getImageData(0, 0, fw, fh);
      return { width: fw, height: fh, data: imgData.data };
    }

    if (this._graphicKey && this._image) {
      const { sx, sy } = this._getSourceSlice();
      return getAlphaMask(this._graphicKey, sx, sy, fw, fh);
    }

    return null;
  }

  draw(ctx) {
    if (!this.visible || this.alpha <= 0 || this.frameWidth <= 0 || this.frameHeight <= 0) {
      return;
    }

    const fw = this.frameWidth;
    const fh = this.frameHeight;
    const useCustom = this._customPixels || !this._image;
    if (useCustom && !this.framePixels) return;

    ctx.save();
    ctx.globalAlpha *= Math.max(0, Math.min(1, this.alpha));
    ctx.translate(this.x + this.origin.x - this.offset.x, this.y + this.origin.y - this.offset.y);
    if (this.angle !== 0) {
      ctx.rotate(this.angle * (Math.PI / 180));
    }
    if (this.scale.x !== 1 || this.scale.y !== 1) {
      ctx.scale(this.scale.x, this.scale.y);
    }
    ctx.translate(-this.origin.x, -this.origin.y);

    const tint = this.color & 0xFFFFFF;
    if (tint !== 0xFFFFFF) {
      const { canvas: tintCanvas, ctx: tintCtx } = getTintBuffer(fw, fh);
      tintCtx.globalCompositeOperation = 'source-over';
      tintCtx.clearRect(0, 0, fw, fh);

      if (useCustom) {
        tintCtx.drawImage(this.framePixels, 0, 0, fw, fh, 0, 0, fw, fh);
      } else {
        const { sx, sy } = this._getSourceSlice();
        tintCtx.drawImage(this._image, sx, sy, fw, fh, 0, 0, fw, fh);
      }

      tintCtx.globalCompositeOperation = 'multiply';
      tintCtx.fillStyle = `#${tint.toString(16).padStart(6, '0')}`;
      tintCtx.fillRect(0, 0, fw, fh);

      tintCtx.globalCompositeOperation = 'destination-in';
      if (useCustom) {
        tintCtx.drawImage(this.framePixels, 0, 0, fw, fh, 0, 0, fw, fh);
      } else {
        const { sx, sy } = this._getSourceSlice();
        tintCtx.drawImage(this._image, sx, sy, fw, fh, 0, 0, fw, fh);
      }

      tintCtx.globalCompositeOperation = 'source-over';
      ctx.drawImage(tintCanvas, 0, 0, fw, fh, 0, 0, fw, fh);
    } else if (useCustom) {
      ctx.drawImage(this.framePixels, 0, 0, fw, fh, 0, 0, fw, fh);
    } else {
      const { sx, sy } = this._getSourceSlice();
      ctx.drawImage(this._image, sx, sy, fw, fh, 0, 0, fw, fh);
    }

    ctx.restore();
  }
}
