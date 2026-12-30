import { FlxG } from './flixel/FlxG.js';
import { FlxPoint, Vector3D } from './flixel/FlxPoint.js';
import { FlxText } from './flixel/FlxText.js';
import {
  Resource,
  getAudioBuffer,
  getAudioContext,
  decodeAudioKey,
  onAudioUnlock,
} from './Resource.js';

export class Util {
  static WID = 1000;
  static HEI = 500;

  static DEG_TO_RAD = Math.PI / 180;
  static RAD_TO_DEG = 180 / Math.PI;
  static Z_VEC = new Vector3D(0, 0, 1);
  static FLXPT_ZERO = new FlxPoint(0, 0);

  static MOVE_LEFT = ['A', 'LEFT'];
  static MOVE_RIGHT = ['D', 'RIGHT'];
  static MOVE_UP = ['W', 'UP'];
  static MOVE_DOWN = ['S', 'DOWN'];

  static USE_SLOT1 = ['Z'];
  static USE_SLOT2 = ['X'];
  static USE_SLOT3 = ['C'];
  static USE_SLOT4 = ['V'];

  static _cur_song = null;
  static _cur_source = null;
  static _cur_gain = null;
  static _mute = false;

  static _lerp = new FlxPoint(0, 0);
  static _normalized = new Vector3D();
  static _copy = new Vector3D();
  static _flxpt = new FlxPoint();
  static _flxpt2 = new FlxPoint();
  static _flxrotation_to_pt = new FlxPoint(0, 0);

  static _right_mouse_down = false;
  static _right_mouse_just_down = false;
  static RIGHT_MOUSE_PRESSED = false;

  static IS_TOUCH = false;
  static TOUCH = {
    moveX: 0,
    moveY: 0,
    joyActive: false,
    swordDown: false,
    swordJustPressed: false,
    swordAimActive: false,
    swordAimX: 0,
    swordAimY: 0,
    bowDown: false,
    bowJustReleased: false,
    bowAimActive: false,
    bowAimX: 0,
    bowAimY: 0,
    bowLastAimX: 1,
    bowLastAimY: 0,
    lastFacingX: 1,
    lastFacingY: 0,
  };

  static _mute_listeners = [];

  static on_mute_change(cb) {
    if (typeof cb === 'function') {
      Util._mute_listeners.push(cb);
    }
  }

  static float_random(min, max) {
    return min + Math.random() * (max - min);
  }

  static int_random(min, max) {
    return Math.floor(Util.float_random(min, max));
  }

  static is_key(k, jp = false) {
    for (let i = 0; i < k.length; i++) {
      const name = k[i];
      if (jp) {
        if (FlxG.keys.justPressed(name)) return true;
      } else {
        if (FlxG.keys[name]) return true;
      }
    }
    return false;
  }

  static get_bounds(game_obj) {
    let min_x = Infinity;
    let min_y = Infinity;
    let max_x = -Infinity;
    let max_y = -Infinity;
    for (let i = 0; i < game_obj.members.length; i++) {
      const s = game_obj.members[i];
      if (!s) continue;
      min_x = Math.min(s.x, min_x);
      min_y = Math.min(s.y, min_y);
      max_x = Math.max(s.x + s.width, max_x);
      max_y = Math.max(s.y + s.height, max_y);
    }
    if (!Number.isFinite(min_x)) {
      return { x: 0, y: 0, width: 0, height: 0 };
    }
    return { x: min_x, y: min_y, width: max_x - min_x, height: max_y - min_y };
  }

  static round_dec(numIn, decimalPlaces) {
    const nExp = Math.pow(10, decimalPlaces);
    return Math.round(numIn * nExp) / nExp;
  }

  static sig_n(chk, val = 1) {
    if (chk < 0) return -val;
    return val;
  }

  static d2r(d) {
    return d * (Math.PI / 180);
  }

  static r2d(r) {
    return r * (180 / Math.PI);
  }

  static point_dist(ax, ay, bx, by) {
    return Math.sqrt(Math.pow(by - ay, 2) + Math.pow(bx - ax, 2));
  }

  static _stop_bgm_node() {
    if (Util._cur_source) {
      try {
        Util._cur_source.stop();
        Util._cur_source.disconnect();
      } catch (_) {}
      Util._cur_source = null;
    }
    if (Util._cur_gain) {
      try {
        Util._cur_gain.disconnect();
      } catch (_) {}
      Util._cur_gain = null;
    }
  }

  static _start_bgm_node(songKey) {
    if (!songKey || Util._mute) return;
    const ctx = getAudioContext();
    if (!ctx || ctx.state !== 'running') return;

    const startWithBuffer = (buf) => {
      if (!buf || Util._mute || Util._cur_song !== songKey) return;
      if (ctx.state !== 'running') return;
      Util._stop_bgm_node();
      try {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const gain = ctx.createGain();
        gain.gain.value = 0.5;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start(0);
        Util._cur_source = src;
        Util._cur_gain = gain;
      } catch (_) {}
    };

    const existing = getAudioBuffer(songKey);
    if (existing) {
      startWithBuffer(existing);
    } else {
      decodeAudioKey(songKey).then(startWithBuffer);
    }
  }

  static _resume_bgm_if_needed() {
    if (!Util._mute && Util._cur_song && !Util._cur_source) {
      Util._start_bgm_node(Util._cur_song);
    }
  }

  static play_bgm(key) {
    if (Util._mute) {
      Util._cur_song = key;
      return;
    }
    if (key !== Util._cur_song) {
      Util._cur_song = key;
      Util._stop_bgm_node();
      Util._start_bgm_node(key);
    } else if (!Util._cur_source && key) {
      Util._start_bgm_node(key);
    }
  }

  static mute_toggle() {
    Util._mute = !Util._mute;
    FlxG.mute = Util._mute;
    if (Util._mute) {
      Util._stop_bgm_node();
    } else if (Util._cur_song) {
      Util._start_bgm_node(Util._cur_song);
    }
    for (let i = 0; i < Util._mute_listeners.length; i++) {
      try {
        Util._mute_listeners[i](Util._mute);
      } catch (_) {}
    }
  }

  static get_current_bgm() {
    return Util._cur_song;
  }

  static lerp_deg(src, dest, amt) {
    const shortest_angle = ((((dest - src) % 360) + 540) % 360) - 180;
    return shortest_angle * amt;
  }

  static lerp_pos(a, b, t) {
    Util._lerp.x = Util.lerp(a.x, b.x, t);
    Util._lerp.y = Util.lerp(a.y, b.y, t);
    return Util._lerp;
  }

  static drp_pos(a, b, div) {
    Util._lerp.x = Util.drp(a.x, b.x, div);
    Util._lerp.y = Util.drp(a.y, b.y, div);
    return Util._lerp;
  }

  static drp(a, b, div) {
    return a + (b - a) / div;
  }

  static lerp(a, b, t) {
    return a + (b - a) * t;
  }

  static pt_dist(x_0, y_0, x_1, y_1) {
    return Math.sqrt(Math.pow(x_1 - x_0, 2) + Math.pow(y_1 - y_0, 2));
  }

  static cons_text(x, y, text, color = 0xFFFFFF, font_size = 20, width = 1000) {
    const _score = new FlxText(x, y, width, text);
    _score.setFormat('game', font_size, color);
    return _score;
  }

  static normalized(x, y) {
    Util._normalized.x = x;
    Util._normalized.y = y;
    Util._normalized.z = 0;
    Util._normalized.normalize();
    return Util._normalized;
  }

  static copy(v) {
    Util._copy.x = v.x;
    Util._copy.y = v.y;
    Util._copy.z = v.z;
    return Util._copy;
  }

  static flxpt(x, y) {
    Util._flxpt.x = x;
    Util._flxpt.y = y;
    return Util._flxpt;
  }

  static flxpt2(x, y) {
    Util._flxpt2.x = x;
    Util._flxpt2.y = y;
    return Util._flxpt2;
  }

  static pt_to_flxrotation(facing_x, facing_y) {
    return Math.atan2(facing_y, facing_x) * Util.RAD_TO_DEG;
  }

  static flxrotation_to_pt(rotation) {
    Util._flxrotation_to_pt.x = Math.cos(Util.DEG_TO_RAD * rotation);
    Util._flxrotation_to_pt.y = Math.sin(Util.DEG_TO_RAD * rotation);
    return Util._flxrotation_to_pt;
  }

  static set_right_mouse_down(t) {
    Util._right_mouse_down = t;
    Util._right_mouse_just_down = t;
  }

  static get_right_mouse_down() {
    return Util._right_mouse_down;
  }

  static get_right_mouse_just_down() {
    const rtv = Util._right_mouse_just_down;
    Util._right_mouse_just_down = false;
    return rtv;
  }

  static pt_in_world(x, y, buffer = 100) {
    return x > -buffer && x < 1000 + buffer && y > -buffer && y < 500 + buffer;
  }

  static alive_ct(g) {
    let ct_alive = 0;
    for (let i = 0; i < g._enemies.members.length; i++) {
      const enem = g._enemies.members[i];
      if (enem && enem.alive && Util.pt_in_world(enem.x, enem.y, 2000) && !enem._is_bullet) {
        ct_alive++;
      }
    }
    return ct_alive;
  }

  static sin_lerp(min, max, t) {
    t = t > 1 ? 1 : t;
    t = t < 0 ? 0 : t;
    return Util.lerp(min, max, (-Math.cos(t * Math.PI) + 1) / 2);
  }

  static get_is_right_mouse_or_equiv_pressed() {
    return Util.RIGHT_MOUSE_PRESSED || Boolean(FlxG.keys.SPACE) || Util.TOUCH.bowDown;
  }

  static get_is_sword_pressed() {
    return FlxG.mouse.pressed() || Util.TOUCH.swordDown;
  }

  static get_is_sword_just_pressed() {
    return FlxG.mouse.justPressed() || Util.TOUCH.swordJustPressed;
  }

  static reset_touch_frame() {
    Util.TOUCH.swordJustPressed = false;
    Util.TOUCH.bowJustReleased = false;
  }

  static reset_touch_all() {
    Util.TOUCH.moveX = 0;
    Util.TOUCH.moveY = 0;
    Util.TOUCH.joyActive = false;
    Util.TOUCH.swordDown = false;
    Util.TOUCH.swordJustPressed = false;
    Util.TOUCH.swordAimActive = false;
    Util.TOUCH.swordAimX = 0;
    Util.TOUCH.swordAimY = 0;
    Util.TOUCH.bowDown = false;
    Util.TOUCH.bowJustReleased = false;
    Util.TOUCH.bowAimActive = false;
    Util.TOUCH.bowAimX = 0;
    Util.TOUCH.bowAimY = 0;
  }
}

onAudioUnlock(() => {
  Util._resume_bgm_if_needed();
});
