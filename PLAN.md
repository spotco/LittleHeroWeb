# PLAN.md - Little Hero HTML5 Port

## Phase 1: Scaffold & Asset Extraction
- [x] Survey `_source/` (all gameplay `.as` files, PNGs, MP3s, OTF font)
- [x] Copy original assets into `img/`, `snd/`, `fonts/`
- [x] Write `AGENTS.md`, `PLAN.md`, `run.sh`
- [x] Create `index.html`, `src/flixel/*` compatibility runtime, `src/Resource.js`, `src/SaveManager.js`, `src/Util.js`, `src/GameStats.js`, `src/Main.js`

## Phase 2: Playable Vertical Slice (TopState -> ShopState -> BottomGame + Combat)
- [x] `src/ScrollText.js`, `src/ChatManager.js`, `src/TopState.js`
- [x] `src/ShopButton.js`, `src/ShopState.js`
- [x] `src/Player.js`, `src/player_projectiles/*` (`Base`, `Sword`, `CrossBow`, `Arrow`)
- [x] `src/particles/*` (`Base`, `ArrowReticuleUI`, `RotateFade`, `Sweat`)
- [x] `src/pickups/*` (`Base`, `SmallFollowPickup`)
- [x] `src/enemy/BaseEnemy.js`, `TinySpiderEnemy.js`, `BigSpiderEnemy.js`, `BulletEnemy.js`
- [x] `src/BottomGameUI.js`, `src/BottomGame.js`, `src/GameWaves.js`
- [ ] Verify vertical slice in headless Chromium (boot, TopState, ShopState, BottomGame combat)

## Phase 3: Full Content (All Enemies, All 3 Bosses, All 3 Worlds, Ending, Save)
- [x] `src/enemy/JellyEnemy.js`, `BoarEnemy.js`
- [x] `src/enemy/SnakeBossEnemy.js` (World 0 boss)
- [x] `src/enemy/SpiderBossEnemy.js` (World 1 boss)
- [x] `src/enemy/FireBossEnemy.js`, `FireBossFistEnemy.js` (World 2 boss)
- [x] `src/GameEndState.js` (Ending cutscene + NG+ loop)
- [ ] Verify full `SaveManager` persistence & reset flow
- [ ] Verify `window.__GAME_DEBUG__` hooks for deterministic QA

## Phase 4: Independent Reviewer QA & Polish
- [ ] Reviewer audits fidelity against `_source/`
- [ ] Reviewer runs Playwright headless Chromium test suite on port `8104`
- [ ] Reviewer checks zero 404s, zero console/runtime errors
- [ ] Reviewer inspects PNG screenshots of all key states:
  - TopState (classroom, bullies, teacher, chat, Zzz)
  - TopState dream transition (knight & caged princess)
  - ShopState (skill tree, hover info, purchasing upgrades)
  - BottomGame combat (World 0/1/2, sword swing, crossbow reticule & arrows, pickups, HUD)
  - All 3 bosses (SnakeBoss, SpiderBoss, FireBoss + Fists + boss HP bar + angry boss chat)
  - Death spin-out -> ShopState
  - GameEndState (ending cutscene -> TopState NG+)
- [ ] Fix all Reviewer findings and re-verify until Reviewer signs off
- [ ] Clean local git commits and final status check
