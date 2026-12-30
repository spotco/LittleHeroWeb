import { FlxG } from './flixel/FlxG.js';
import { Util } from './Util.js';
import { unlockAudio } from './Resource.js';

const JOY_DEADZONE = 0.12;
const BTN_DRAG_AIM_THRESHOLD = 12;

export class TouchControls {
  static _initialized = false;
  static _joyEl = null;
  static _knobEl = null;
  static _swordEl = null;
  static _bowEl = null;

  static _joy = {
    mode: null,
    id: null,
  };

  static _sword = {
    mode: null,
    id: null,
    startX: 0,
    startY: 0,
  };

  static _bow = {
    mode: null,
    id: null,
    startX: 0,
    startY: 0,
  };

  static detectInitialTouch() {
    if (typeof window === 'undefined') return false;
    const coarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    const touchCapable = 'ontouchstart' in window && navigator.maxTouchPoints > 0;
    return coarse || touchCapable;
  }

  static activateTouchMode() {
    if (!Util.IS_TOUCH) {
      Util.IS_TOUCH = true;
      FlxG.isTouch = true;
      FlxG.mouse.visible = false;
      if (typeof document !== 'undefined' && document.body) {
        document.body.classList.add('touch-mode');
      }
    }
  }

  static resetAll() {
    this._joy.mode = null;
    this._joy.id = null;
    this._sword.mode = null;
    this._sword.id = null;
    this._bow.mode = null;
    this._bow.id = null;
    Util.reset_touch_all();
    this._updateJoystickVisual(0, 0, false);
    if (this._swordEl) this._swordEl.classList.remove('active');
    if (this._bowEl) this._bowEl.classList.remove('active');
  }

  static _updateJoystickVisual(nx, ny, active) {
    if (this._joyEl) {
      this._joyEl.classList.toggle('active', Boolean(active));
    }
    if (this._knobEl) {
      const maxOffset = this._joyEl ? Math.max(24, (this._joyEl.clientWidth - this._knobEl.clientWidth) * 0.48) : 34;
      const px = Math.round(nx * maxOffset * 10) / 10;
      const py = Math.round(ny * maxOffset * 10) / 10;
      this._knobEl.style.transform = `translate3d(${px}px, ${py}px, 0px)`;
    }
  }

  static _applyJoystickPoint(clientX, clientY) {
    if (!this._joyEl) return;
    const rect = this._joyEl.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = Math.max(28, rect.width * 0.42);
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    let nx = 0;
    let ny = 0;
    let mag = 0;
    if (dist > 0) {
      const clamped = Math.min(dist, maxR);
      mag = clamped / maxR;
      nx = (dx / dist) * mag;
      ny = (dy / dist) * mag;
    }

    this._updateJoystickVisual(nx, ny, true);

    if (mag < JOY_DEADZONE) {
      Util.TOUCH.moveX = 0;
      Util.TOUCH.moveY = 0;
    } else {
      const scaled = (mag - JOY_DEADZONE) / (1 - JOY_DEADZONE);
      const ux = dx / dist;
      const uy = dy / dist;
      Util.TOUCH.moveX = ux * scaled;
      Util.TOUCH.moveY = uy * scaled;
    }
    Util.TOUCH.joyActive = true;
  }

  static _releaseJoystick() {
    this._joy.mode = null;
    this._joy.id = null;
    Util.TOUCH.moveX = 0;
    Util.TOUCH.moveY = 0;
    Util.TOUCH.joyActive = false;
    this._updateJoystickVisual(0, 0, false);
  }

  static _startSword(mode, id, clientX, clientY) {
    this._sword.mode = mode;
    this._sword.id = id;
    this._sword.startX = clientX;
    this._sword.startY = clientY;
    Util.TOUCH.swordDown = true;
    Util.TOUCH.swordJustPressed = true;
    Util.TOUCH.swordAimActive = false;
    Util.TOUCH.swordAimX = 0;
    Util.TOUCH.swordAimY = 0;
    if (this._swordEl) this._swordEl.classList.add('active');
  }

  static _moveSword(clientX, clientY) {
    const dx = clientX - this._sword.startX;
    const dy = clientY - this._sword.startY;
    const dist = Math.hypot(dx, dy);
    if (dist >= BTN_DRAG_AIM_THRESHOLD) {
      Util.TOUCH.swordAimActive = true;
      Util.TOUCH.swordAimX = dx / dist;
      Util.TOUCH.swordAimY = dy / dist;
    }
  }

  static _endSword() {
    this._sword.mode = null;
    this._sword.id = null;
    Util.TOUCH.swordDown = false;
    Util.TOUCH.swordAimActive = false;
    Util.TOUCH.swordAimX = 0;
    Util.TOUCH.swordAimY = 0;
    if (this._swordEl) this._swordEl.classList.remove('active');
  }

  static _startBow(mode, id, clientX, clientY) {
    this._bow.mode = mode;
    this._bow.id = id;
    this._bow.startX = clientX;
    this._bow.startY = clientY;
    Util.TOUCH.bowDown = true;
    Util.TOUCH.bowJustReleased = false;
    Util.TOUCH.bowAimActive = false;
    Util.TOUCH.bowAimX = 0;
    Util.TOUCH.bowAimY = 0;
    if (this._bowEl) this._bowEl.classList.add('active');
  }

  static _moveBow(clientX, clientY) {
    const dx = clientX - this._bow.startX;
    const dy = clientY - this._bow.startY;
    const dist = Math.hypot(dx, dy);
    if (dist >= BTN_DRAG_AIM_THRESHOLD) {
      Util.TOUCH.bowAimActive = true;
      Util.TOUCH.bowAimX = dx / dist;
      Util.TOUCH.bowAimY = dy / dist;
    }
  }

  static _endBow() {
    const wasDown = Util.TOUCH.bowDown;
    this._bow.mode = null;
    this._bow.id = null;
    Util.TOUCH.bowDown = false;
    Util.TOUCH.bowAimActive = false;
    Util.TOUCH.bowAimX = 0;
    Util.TOUCH.bowAimY = 0;
    if (wasDown) {
      Util.TOUCH.bowJustReleased = true;
    }
    if (this._bowEl) this._bowEl.classList.remove('active');
  }

  static init() {
    if (this._initialized || typeof document === 'undefined') return;
    this._initialized = true;

    this._joyEl = document.getElementById('touch-joystick');
    this._knobEl = document.getElementById('touch-joystick-knob');
    this._swordEl = document.getElementById('touch-sword-btn');
    this._bowEl = document.getElementById('touch-bow-btn');

    if (this.detectInitialTouch()) {
      this.activateTouchMode();
    }

    // Activate touch mode on first real touchstart anywhere
    window.addEventListener(
      'touchstart',
      () => {
        unlockAudio();
        this.activateTouchMode();
      },
      { passive: true }
    );

    // Joystick bindings (Pointer + Touch fallback with zero double-handling)
    if (this._joyEl) {
      this._joyEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        unlockAudio();
        if (e.pointerType === 'touch') this.activateTouchMode();
        if (this._joy.mode !== null) return;
        this._joy.mode = 'pointer';
        this._joy.id = e.pointerId;
        try {
          this._joyEl.setPointerCapture(e.pointerId);
        } catch (_) {}
        this._applyJoystickPoint(e.clientX, e.clientY);
      });

      this._joyEl.addEventListener(
        'touchstart',
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          unlockAudio();
          this.activateTouchMode();
          if (this._joy.mode !== null) return;
          const t = e.changedTouches && e.changedTouches[0];
          if (!t) return;
          this._joy.mode = 'touch';
          this._joy.id = t.identifier;
          this._applyJoystickPoint(t.clientX, t.clientY);
        },
        { passive: false }
      );
    }

    // Sword button bindings
    if (this._swordEl) {
      this._swordEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        unlockAudio();
        if (e.pointerType === 'touch') this.activateTouchMode();
        if (this._sword.mode !== null) return;
        try {
          this._swordEl.setPointerCapture(e.pointerId);
        } catch (_) {}
        this._startSword('pointer', e.pointerId, e.clientX, e.clientY);
      });

      this._swordEl.addEventListener(
        'touchstart',
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          unlockAudio();
          this.activateTouchMode();
          if (this._sword.mode !== null) return;
          const t = e.changedTouches && e.changedTouches[0];
          if (!t) return;
          this._startSword('touch', t.identifier, t.clientX, t.clientY);
        },
        { passive: false }
      );
    }

    // Bow button bindings
    if (this._bowEl) {
      this._bowEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        unlockAudio();
        if (e.pointerType === 'touch') this.activateTouchMode();
        if (this._bow.mode !== null) return;
        try {
          this._bowEl.setPointerCapture(e.pointerId);
        } catch (_) {}
        this._startBow('pointer', e.pointerId, e.clientX, e.clientY);
      });

      this._bowEl.addEventListener(
        'touchstart',
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          unlockAudio();
          this.activateTouchMode();
          if (this._bow.mode !== null) return;
          const t = e.changedTouches && e.changedTouches[0];
          if (!t) return;
          this._startBow('touch', t.identifier, t.clientX, t.clientY);
        },
        { passive: false }
      );
    }

    // Window-level move/end listeners so multi-touch drags smoothly even outside rings
    window.addEventListener('pointermove', (e) => {
      if (this._joy.mode === 'pointer' && e.pointerId === this._joy.id) {
        this._applyJoystickPoint(e.clientX, e.clientY);
      }
      if (this._sword.mode === 'pointer' && e.pointerId === this._sword.id) {
        this._moveSword(e.clientX, e.clientY);
      }
      if (this._bow.mode === 'pointer' && e.pointerId === this._bow.id) {
        this._moveBow(e.clientX, e.clientY);
      }
    });

    const handlePointerEnd = (e) => {
      if (this._joy.mode === 'pointer' && e.pointerId === this._joy.id) {
        this._releaseJoystick();
      }
      if (this._sword.mode === 'pointer' && e.pointerId === this._sword.id) {
        this._endSword();
      }
      if (this._bow.mode === 'pointer' && e.pointerId === this._bow.id) {
        this._endBow();
      }
    };
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);

    window.addEventListener(
      'touchmove',
      (e) => {
        if (!e.changedTouches) return;
        let handled = false;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (this._joy.mode === 'touch' && t.identifier === this._joy.id) {
            this._applyJoystickPoint(t.clientX, t.clientY);
            handled = true;
          }
          if (this._sword.mode === 'touch' && t.identifier === this._sword.id) {
            this._moveSword(t.clientX, t.clientY);
            handled = true;
          }
          if (this._bow.mode === 'touch' && t.identifier === this._bow.id) {
            this._moveBow(t.clientX, t.clientY);
            handled = true;
          }
        }
        if (handled) e.preventDefault();
      },
      { passive: false }
    );

    const handleTouchEnd = (e) => {
      if (!e.changedTouches) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (this._joy.mode === 'touch' && t.identifier === this._joy.id) {
          this._releaseJoystick();
        }
        if (this._sword.mode === 'touch' && t.identifier === this._sword.id) {
          this._endSword();
        }
        if (this._bow.mode === 'touch' && t.identifier === this._bow.id) {
          this._endBow();
        }
      }
    };
    window.addEventListener('touchend', handleTouchEnd);
    window.addEventListener('touchcancel', handleTouchEnd);
  }

  static _findNearestEnemyTarget(g, px, py) {
    if (!g || !g._enemies || !g._enemies.members) return null;
    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < g._enemies.members.length; i++) {
      const enem = g._enemies.members[i];
      if (!enem || !enem.alive || enem._is_bullet) continue;
      const ex = enem.x + (enem.frameWidth || 0) * 0.5;
      const ey = enem.y + (enem.frameHeight || 0) * 0.5;
      if (!Util.pt_in_world(ex, ey, 80)) continue;
      const d = Util.pt_dist(px, py, ex, ey);
      if (d < bestDist && d > 1) {
        bestDist = d;
        best = { x: ex, y: ey, dx: (ex - px) / d, dy: (ey - py) / d };
      }
    }
    return best;
  }

  /**
   * Synchronizes FlxG.mouse.x/y to the active touch aim target during BottomGame
   * so Player, Sword, CrossBow, and ArrowReticule all align cleanly.
   */
  static updateBottomGameAim(g) {
    if (!Util.IS_TOUCH || !g || !g._player) return;

    const pc = g._player.get_center();
    const T = Util.TOUCH;
    const AIM_DIST = 240;

    // 1. On the exact bow-release frame, fire along the bow's last aimed direction
    if (T.bowJustReleased) {
      FlxG.mouse.x = pc.x + T.bowLastAimX * AIM_DIST;
      FlxG.mouse.y = pc.y + T.bowLastAimY * AIM_DIST;
      return;
    }

    // 2. Explicit drag-aim on Bow button
    if (T.bowDown && T.bowAimActive) {
      T.bowLastAimX = T.bowAimX;
      T.bowLastAimY = T.bowAimY;
      T.lastFacingX = T.bowAimX;
      T.lastFacingY = T.bowAimY;
      FlxG.mouse.x = pc.x + T.bowAimX * AIM_DIST;
      FlxG.mouse.y = pc.y + T.bowAimY * AIM_DIST;
      return;
    }

    // 3. Explicit drag-aim on Sword button
    if (T.swordDown && T.swordAimActive) {
      T.lastFacingX = T.swordAimX;
      T.lastFacingY = T.swordAimY;
      FlxG.mouse.x = pc.x + T.swordAimX * AIM_DIST;
      FlxG.mouse.y = pc.y + T.swordAimY * AIM_DIST;
      return;
    }

    // 4. Holding/tapping Bow or Sword without dragging -> auto-aim nearest enemy
    if (T.bowDown || T.swordDown || T.swordJustPressed) {
      const target = this._findNearestEnemyTarget(g, pc.x, pc.y);
      if (target) {
        T.lastFacingX = target.dx;
        T.lastFacingY = target.dy;
        if (T.bowDown) {
          T.bowLastAimX = target.dx;
          T.bowLastAimY = target.dy;
        }
        FlxG.mouse.x = target.x;
        FlxG.mouse.y = target.y;
        return;
      }
      // Fallback to joystick direction if moving, else last facing
      if (T.joyActive && (T.moveX !== 0 || T.moveY !== 0)) {
        const len = Math.hypot(T.moveX, T.moveY);
        const ux = T.moveX / len;
        const uy = T.moveY / len;
        T.lastFacingX = ux;
        T.lastFacingY = uy;
        if (T.bowDown) {
          T.bowLastAimX = ux;
          T.bowLastAimY = uy;
        }
        FlxG.mouse.x = pc.x + ux * AIM_DIST;
        FlxG.mouse.y = pc.y + uy * AIM_DIST;
        return;
      }
      if (T.bowDown) {
        T.bowLastAimX = T.lastFacingX;
        T.bowLastAimY = T.lastFacingY;
      }
      FlxG.mouse.x = pc.x + T.lastFacingX * AIM_DIST;
      FlxG.mouse.y = pc.y + T.lastFacingY * AIM_DIST;
      return;
    }

    // 5. Moving with joystick -> face movement direction
    if (T.joyActive && (T.moveX !== 0 || T.moveY !== 0)) {
      const len = Math.hypot(T.moveX, T.moveY);
      T.lastFacingX = T.moveX / len;
      T.lastFacingY = T.moveY / len;
    }

    FlxG.mouse.x = pc.x + T.lastFacingX * AIM_DIST;
    FlxG.mouse.y = pc.y + T.lastFacingY * AIM_DIST;
  }
}
