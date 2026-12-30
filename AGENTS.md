# AGENTS.md - Little Hero (Dreaming Knight) HTML5 Port

## Project Overview

Faithful, source-matching HTML5 Canvas 2D port of **Little Hero** (LD30 ActionScript 3 / Flixel 2.5 game).
Original repository: https://github.com/spotco/littlehero
Original source reference (read-only, gitignored): `_source/`

## Tech Stack & Architecture

- **Zero-build Vanilla JavaScript ES Modules** + **HTML5 Canvas 2D** (`1000x500` logical resolution, fixed 60 FPS game loop)
- Lightweight Flixel 2.5 compatibility runtime in `src/flixel/` (`FlxG`, `FlxBasic`, `FlxPoint`, `FlxGroup`, `FlxSprite`, `FlxText`, `FlxState`, `FlxBar`, `FlxCollision`)
- **Web Audio API** for BGM looping and overlapping SFX playback, unlocked on first user gesture
- **`localStorage`** save persistence via `src/SaveManager.js` (saves `GameStats` + owned `ShopState` skills)
- Served statically via `python3 -m http.server 8104` (`./run.sh`)

### Why Canvas 2D + `src/flixel/`?
- Original `snake_boss_ss.png` is `6710x312` (exceeds WebGL 4096px max texture size on software/older GPUs); Canvas 2D renders it natively.
- Original `BottomGameUI` composites health/energy/boss bars directly via `framePixels.copyPixels(...)`.
- Original gameplay relies on Flixel's `FlxSprite` coordinate model (`x, y` = unscaled top-left; `origin` defaults to center; `scale` & `angle` pivot around `origin`) and `FlxCollision.pixelPerfectCheck`.

## File-for-File Source Mapping

| Original AS3 (`_source/src/`) | Ported JS (`src/`) | Notes |
|---|---|---|
| `Main.as` | `src/Main.js` + `index.html` | 1000x500 60fps loop, responsive scaling, M mute, F1 fullscreen, debug handle |
| `Resource.as` | `src/Resource.js` | Asset manifest & async loader for `img/`, `snd/`, `fonts/` |
| `Util.as` | `src/Util.js` | Math, vectors, BGM/mute, text helper, input helpers |
| `GameStats.as` | `src/GameStats.js` | Player stats & story progression |
| `GameWaves.as` | `src/GameWaves.js` | All 3 worlds' wave schedules and bosses |
| `TopState.as` | `src/TopState.js` | Classroom scene, bullies, teacher, Zzz, ChatManager, dream transition |
| `ShopState.as` | `src/ShopState.js` | 19-upgrade skill tree, purchase flow, Continue -> BottomGame |
| `ShopButton.as` | `src/ShopButton.js` | Skill node button visual states & click/hover |
| `BottomGame.as` | `src/BottomGame.js` | Top-down arena combat loop, energy/health regen, freeze frames, win/lose |
| `BottomGameUI.js` | `src/BottomGameUI.js` | Hearts/energy/boss bars, wave/gold HUD, tutorial text, boss chat, cursor |
| `ChatManager.as` | `src/ChatManager.js` | Dialogue pools & animated portraits (teacher + 3 bully bosses) |
| `ScrollText.as` | `src/ScrollText.js` | Typewriter text scrolling |
| `GameEndState.as` | `src/GameEndState.js` | Ending cutscene after defeating all 3 bosses, NG+ loop |
| `Player.as` | `src/Player.js` | Movement, mouse rotation, animations, hit/invuln/knockback |
| `player_projectiles/*.as` | `src/player_projectiles/*.js` | `BasePlayerProjectile`, `SwordPlayerProjectile`, `CrossBowPlayerProjectile`, `ArrowPlayerProjectile` |
| `enemy/*.as` | `src/enemy/*.js` | `BaseEnemy`, `TinySpiderEnemy`, `BigSpiderEnemy`, `JellyEnemy`, `BoarEnemy`, `BulletEnemy`, `SnakeBossEnemy`, `SpiderBossEnemy`, `FireBossEnemy`, `FireBossFistEnemy` |
| `particles/*.as` | `src/particles/*.js` | `BaseParticle`, `ArrowReticuleUIParticle`, `RotateFadeParticle`, `SweatParticle` |
| `pickups/*.as` | `src/pickups/*.js` | `BasePickup`, `SmallFollowPickup` |
| `Preloader.as`, `misc/ScrollingTextBubble.as` | Not ported | Flash preloader / unused legacy class referencing missing assets |

## Controls
- **Move**: `WASD` or Arrow Keys
- **Aim**: Mouse cursor
- **Sword Swing / Spin**: Left Click (hold after unlocking Sword Spin)
- **Crossbow Focus & Fire**: Hold `Space` or Right Click to focus reticule, release to fire
- **Mute**: `M`
- **Fullscreen**: `F1`

## Debug Handle
`window.__GAME_DEBUG__` exposes deterministic QA hooks (`getStateName`, `getStats`, `getWaveInfo`, `getEntityCounts`, `getPlayer`, `getBoss`, `gotoState`, `setStory`, `addGold`, `setBoss1Health`, `spawnBoss`, `killAllEnemies`, `resetSave`).

## Coding Guidelines
- Mirror original AS3 class names, method names, field names, state machines, and constants.
- Keep `src/flixel/` clean, minimal, and faithful to Flixel 2.5 semantics.
- Never modify `_source/`.
- Never add a build step or npm dependencies.
