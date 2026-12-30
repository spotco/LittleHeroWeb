import { getAudioBuffer, getAudioContext, decodeAudioKey } from '../Resource.js';

const INITIAL_KEYS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
  'UP', 'DOWN', 'LEFT', 'RIGHT', 'SPACE', 'ENTER', 'ESCAPE', 'SHIFT',
  'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12',
];

const keys = {
  _justPressed: Object.create(null),
  justPressed(name) {
    return Boolean(this._justPressed[name]);
  },
  _onKeyDown(name) {
    if (!name) return;
    if (!this[name]) {
      this._justPressed[name] = true;
    }
    this[name] = true;
  },
  _onKeyUp(name) {
    if (!name) return;
    this[name] = false;
  },
  _resetAll() {
    for (let i = 0; i < INITIAL_KEYS.length; i++) {
      this[INITIAL_KEYS[i]] = false;
    }
    this._justPressed = Object.create(null);
  },
  _endFrame() {
    for (const k in this._justPressed) {
      delete this._justPressed[k];
    }
  },
};

for (let i = 0; i < INITIAL_KEYS.length; i++) {
  keys[INITIAL_KEYS[i]] = false;
}

const mouse = {
  x: 0,
  y: 0,
  _pressed: false,
  _justPressed: false,
  cursorKey: null,
  hasMoved: false,
  visible: false,
  pressed() {
    return this._pressed;
  },
  justPressed() {
    return this._justPressed;
  },
  show(key = null) {
    this.cursorKey = key;
  },
  hide() {
    this.cursorKey = null;
  },
  _onMouseDown() {
    if (!this._pressed) {
      this._justPressed = true;
    }
    this._pressed = true;
  },
  _onMouseUp() {
    this._pressed = false;
  },
  _endFrame() {
    this._justPressed = false;
  },
};

export const FlxG = {
  width: 1000,
  height: 500,
  elapsed: 1 / 60,
  mute: false,
  isTouch: false,
  paused: false,
  state: null,
  keys,
  mouse,
  shakeOffset: { x: 0, y: 0 },
  _shakeIntensity: 0,
  _shakeDuration: 0,
  _pendingState: null,
  _inUpdate: false,
  _switching: false,

  shake(intensity = 0.05, duration = 0.5) {
    this._shakeIntensity = intensity;
    this._shakeDuration = duration;
  },

  _updateShake(dt) {
    if (this._shakeDuration > 0) {
      this._shakeDuration -= dt;
      if (this._shakeDuration <= 0) {
        this._shakeDuration = 0;
        this.shakeOffset.x = 0;
        this.shakeOffset.y = 0;
      } else {
        this.shakeOffset.x = (Math.random() * 2 - 1) * this._shakeIntensity * this.width;
        this.shakeOffset.y = (Math.random() * 2 - 1) * this._shakeIntensity * this.height;
      }
    }
  },

  play(soundKey, volume = 1.0) {
    if (this.mute || !soundKey) return;
    const ctx = getAudioContext();
    if (!ctx || ctx.state !== 'running') return;

    const buffer = getAudioBuffer(soundKey);
    if (!buffer) {
      decodeAudioKey(soundKey);
      return;
    }

    try {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);
    } catch (_) {}
  },

  switchState(newState) {
    this._pendingState = newState;
    if (!this._inUpdate && !this._switching) {
      this._applyPendingState();
    }
  },

  _applyPendingState() {
    if (this._switching) return;
    this._switching = true;
    try {
      while (this._pendingState) {
        const next = this._pendingState;
        this._pendingState = null;
        if (this.state && typeof this.state.destroy === 'function') {
          this.state.destroy();
        }
        this.state = next;
        if (this.state && typeof this.state.create === 'function') {
          this.state.create();
        }
      }
    } finally {
      this._switching = false;
    }
  },

  _endFrame() {
    this.keys._endFrame();
    this.mouse._endFrame();
  },
};
