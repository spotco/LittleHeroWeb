import { FlxG } from './flixel/FlxG.js';
import {
  Resource,
  preloadResources,
  getImage,
  unlockAudio,
  isAudioUnlocked,
} from './Resource.js';
import { GameStats } from './GameStats.js';
import { SaveManager } from './SaveManager.js';
import { Util } from './Util.js';
import { TopState } from './TopState.js';
import { ShopState } from './ShopState.js';
import { BottomGame } from './BottomGame.js';
import { GameEndState } from './GameEndState.js';
import { GameWaves } from './GameWaves.js';
import { BulletEnemy } from './enemy/BulletEnemy.js';
import { SnakeBossEnemy } from './enemy/SnakeBossEnemy.js';
import { SpiderBossEnemy } from './enemy/SpiderBossEnemy.js';
import { FireBossEnemy } from './enemy/FireBossEnemy.js';

export class Main {
  static get BOSS_1_HEALTH() {
    return GameStats._boss_1_health;
  }

  static set BOSS_1_HEALTH(v) {
    GameStats._boss_1_health = Boolean(v);
  }

  static fullscreen_mode() {
    if (typeof document === 'undefined') return;
    const target = document.documentElement;
    if (!document.fullscreenElement) {
      if (target && typeof target.requestFullscreen === 'function') {
        target.requestFullscreen().catch(() => {});
      }
    } else if (typeof document.exitFullscreen === 'function') {
      document.exitFullscreen().catch(() => {});
    }
  }
}

function mapKeyCodeToFlixel(e) {
  const code = e.code || '';
  if (code.startsWith('Key') && code.length === 4) {
    return code.slice(3).toUpperCase();
  }
  if (code === 'ArrowUp') return 'UP';
  if (code === 'ArrowDown') return 'DOWN';
  if (code === 'ArrowLeft') return 'LEFT';
  if (code === 'ArrowRight') return 'RIGHT';
  if (code === 'Space') return 'SPACE';
  if (code === 'Enter') return 'ENTER';
  if (code === 'Escape') return 'ESCAPE';
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'SHIFT';
  if (/^F([1-9]|1[0-2])$/.test(code)) return code;

  const key = (e.key || '').toUpperCase();
  if (key.length === 1 && key >= 'A' && key <= 'Z') return key;
  if (key === ' ') return 'SPACE';
  return null;
}

function drawLoadingScreen(ctx, loaded, total) {
  const pct = total > 0 ? Math.max(0, Math.min(1, loaded / total)) : 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, FlxG.width, FlxG.height);

  ctx.fillStyle = '#ffffff';
  ctx.font = "28px 'game', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Little Hero', FlxG.width * 0.5, FlxG.height * 0.42);

  const barW = 360;
  const barH = 16;
  const barX = (FlxG.width - barW) * 0.5;
  const barY = FlxG.height * 0.52;

  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, barY, barW, barH);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(barX + 2, barY + 2, Math.floor((barW - 4) * pct), barH - 4);

  ctx.font = "14px 'game', sans-serif";
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText(`Loading... ${Math.round(pct * 100)}%`, FlxG.width * 0.5, barY + 34);
}

function installDebugAPI() {
  window.__GAME_DEBUG__ = {
    getStateName() {
      return FlxG.state ? FlxG.state.constructor.name : null;
    },

    getStats() {
      return GameStats.toJSON();
    },

    getWaveInfo() {
      return {
        world: GameWaves._world,
        wave: GameWaves._wave,
        ct: GameWaves._ct,
      };
    },

    getEntityCounts() {
      if (!(FlxG.state instanceof BottomGame)) return null;
      const g = FlxG.state;
      let enemies = 0;
      let bullets = 0;
      for (let i = 0; i < g._enemies.members.length; i++) {
        const e = g._enemies.members[i];
        if (!e || !e.alive) continue;
        if (e instanceof BulletEnemy) bullets++;
        else enemies++;
      }
      let projectiles = 0;
      for (let i = 0; i < g._player_projectiles.members.length; i++) {
        const p = g._player_projectiles.members[i];
        if (p && p.alive) projectiles++;
      }
      let particles = 0;
      for (let i = 0; i < g._particles.members.length; i++) {
        const p = g._particles.members[i];
        if (p && p.alive) particles++;
      }
      let pickups = 0;
      for (let i = 0; i < g._pickups.members.length; i++) {
        const p = g._pickups.members[i];
        if (p && p.alive) pickups++;
      }
      return { enemies, bullets, projectiles, particles, pickups };
    },

    getPlayer() {
      if (!(FlxG.state instanceof BottomGame)) return null;
      const p = FlxG.state._player;
      if (!p) return null;
      return {
        x: p._x,
        y: p._y,
        angle: p._angle,
        invuln_ct: p._invuln_ct,
        knockback_ct: p._knockback_ct,
      };
    },

    getBoss() {
      if (!(FlxG.state instanceof BottomGame)) return null;
      const g = FlxG.state;
      let boss = g._bottom_game_ui ? g._bottom_game_ui._track_boss : null;
      if (!boss || !boss.alive) {
        boss = null;
        for (let i = 0; i < g._enemies.members.length; i++) {
          const e = g._enemies.members[i];
          if (
            e &&
            e.alive &&
            (e instanceof SnakeBossEnemy ||
              e instanceof SpiderBossEnemy ||
              e instanceof FireBossEnemy)
          ) {
            boss = e;
            break;
          }
        }
      }
      if (!boss) return null;
      return {
        type: boss.constructor.name,
        health: boss._health,
        max_health: boss._max_health,
        mode: boss._mode !== undefined ? boss._mode : boss._side ?? 0,
        alive: boss.alive,
      };
    },

    setStory(n) {
      GameStats._story = Number(n) || 0;
    },

    addGold(n) {
      GameStats._gold += Number(n) || 0;
    },

    setBoss1Health(b) {
      Main.BOSS_1_HEALTH = Boolean(b);
    },

    gotoState(name) {
      const key = String(name || '').toLowerCase();
      if (key === 'top') FlxG.switchState(new TopState());
      else if (key === 'shop') FlxG.switchState(new ShopState());
      else if (key === 'bottom') FlxG.switchState(new BottomGame());
      else if (key === 'end') FlxG.switchState(new GameEndState());
    },

    spawnBoss(which) {
      if (!(FlxG.state instanceof BottomGame)) return null;
      const g = FlxG.state;
      const key = String(which || '').toLowerCase();
      if (key === 'snake') {
        return SnakeBossEnemy.cons(g._enemies).init(0, 0, g);
      }
      if (key === 'spider') {
        return SpiderBossEnemy.cons(g._enemies).init(200, 200, g);
      }
      if (key === 'fire') {
        return FireBossEnemy.cons(g._enemies).init(0, 0, g);
      }
      return null;
    },

    killAllEnemies() {
      if (!(FlxG.state instanceof BottomGame)) return;
      const g = FlxG.state;
      for (let i = 0; i < g._enemies.members.length; i++) {
        const e = g._enemies.members[i];
        if (
          e &&
          e.alive &&
          !(e instanceof BulletEnemy) &&
          !(e instanceof SnakeBossEnemy) &&
          !(e instanceof SpiderBossEnemy) &&
          !(e instanceof FireBossEnemy)
        ) {
          e._health = 0;
        }
      }
    },

    resetSave() {
      SaveManager.clear();
      GameStats.reset();
      if (typeof ShopState.resetItems === 'function') {
        ShopState.resetItems();
      } else if (ShopState.items && typeof ShopState.items === 'object') {
        for (const id of Object.keys(ShopState.items)) {
          if (ShopState.items[id]) {
            ShopState.items[id].owned = id === 'root';
          }
        }
      }
      GameEndState._ending = false;
      FlxG.switchState(new TopState());
    },

    getAudioState() {
      return {
        unlocked: isAudioUnlocked(),
        mute: FlxG.mute,
        currentBgm: Util.get_current_bgm(),
      };
    },
  };
}

function boot() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  installDebugAPI();

  const resetBtn = document.getElementById('reset-save-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.__GAME_DEBUG__) {
        window.__GAME_DEBUG__.resetSave();
      }
      resetBtn.blur();
    });
  }

  const updatePointerCoords = (e) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    FlxG.mouse.x = ((e.clientX - rect.left) / rect.width) * FlxG.width;
    FlxG.mouse.y = ((e.clientY - rect.top) / rect.height) * FlxG.height;
  };

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });

  window.addEventListener('pointermove', updatePointerCoords);

  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    updatePointerCoords(e);
    if (e.button === 0) {
      FlxG.mouse._onMouseDown();
    } else if (e.button === 2) {
      Util.RIGHT_MOUSE_PRESSED = true;
      Util.set_right_mouse_down(true);
    }
  });

  window.addEventListener('pointerup', (e) => {
    updatePointerCoords(e);
    if (e.button === 0) {
      FlxG.mouse._onMouseUp();
    } else if (e.button === 2) {
      Util.RIGHT_MOUSE_PRESSED = false;
      Util.set_right_mouse_down(false);
    }
  });

  canvas.addEventListener('mouseleave', () => {
    Util.RIGHT_MOUSE_PRESSED = false;
    Util.set_right_mouse_down(false);
  });

  window.addEventListener('blur', () => {
    Util.RIGHT_MOUSE_PRESSED = false;
    Util.set_right_mouse_down(false);
    FlxG.mouse._onMouseUp();
    FlxG.keys._resetAll();
  });

  window.addEventListener('keydown', (e) => {
    unlockAudio();
    if (
      e.code === 'Space' ||
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight' ||
      e.code === 'F1'
    ) {
      e.preventDefault();
    }
    const flxKey = mapKeyCodeToFlixel(e);
    if (flxKey) {
      FlxG.keys._onKeyDown(flxKey);
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'F1') {
      e.preventDefault();
      Main.fullscreen_mode();
    } else if (e.code === 'KeyM') {
      Util.mute_toggle();
    }
    const flxKey = mapKeyCodeToFlixel(e);
    if (flxKey) {
      FlxG.keys._onKeyUp(flxKey);
    }
  });

  drawLoadingScreen(ctx, 0, 1);

  preloadResources((loaded, total) => {
    drawLoadingScreen(ctx, loaded, total);
  }).then(() => {
    SaveManager.load(ShopState.items);
    FlxG.switchState(new TopState());

    const STEP = 1 / 60;
    const MAX_STEPS = 5;
    let accumulator = 0;
    let lastTime = performance.now();

    const frame = (now) => {
      const dt = Math.min(0.25, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      accumulator += dt;

      let steps = 0;
      while (accumulator >= STEP && steps < MAX_STEPS) {
        FlxG.elapsed = STEP;
        FlxG._inUpdate = true;
        if (FlxG.state) {
          FlxG.state.update();
        }
        FlxG._inUpdate = false;
        FlxG._applyPendingState();
        FlxG._updateShake(STEP);
        FlxG._endFrame();

        accumulator -= STEP;
        steps++;
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, FlxG.width, FlxG.height);

      ctx.save();
      ctx.translate(FlxG.shakeOffset.x, FlxG.shakeOffset.y);
      if (FlxG.state) {
        FlxG.state.draw(ctx);
      }
      ctx.restore();

      if (FlxG.mouse.cursorKey) {
        const cursorImg = getImage(FlxG.mouse.cursorKey);
        if (cursorImg) {
          ctx.drawImage(cursorImg, Math.round(FlxG.mouse.x), Math.round(FlxG.mouse.y));
        }
      }

      requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
}
