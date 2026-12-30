import { FlxG } from './flixel/FlxG.js';
import { FlxGroup } from './flixel/FlxGroup.js';
import { FlxSprite } from './flixel/FlxSprite.js';
import { FlxState } from './flixel/FlxState.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { TouchControls } from './TouchControls.js';
import { GameStats } from './GameStats.js';
import { SaveManager } from './SaveManager.js';
import { GameWaves } from './GameWaves.js';
import { Player } from './Player.js';
import { BottomGameUI } from './BottomGameUI.js';
import { TopState } from './TopState.js';
import { ShopState } from './ShopState.js';
import { SwordPlayerProjectile } from './player_projectiles/SwordPlayerProjectile.js';
import { CrossBowPlayerProjectile } from './player_projectiles/CrossBowPlayerProjectile.js';
import { ArrowReticuleUIParticle } from './particles/ArrowReticuleUIParticle.js';
import { SweatParticle } from './particles/SweatParticle.js';

export class BottomGame extends FlxState {
    static get _freeze_frame() {
        return GameStats._freeze_frame;
    }

    static set _freeze_frame(v) {
        GameStats._freeze_frame = v;
    }

    constructor() {
        super();
        this._player = new Player();
        this._player_projectiles = new FlxGroup();
        this._enemies = new FlxGroup();
        this._particles = new FlxGroup();
        this._healthbars = new FlxGroup();
        this._pickups = new FlxGroup();
        this._hitboxes = new FlxGroup();

        this._bottom_game_ui = new BottomGameUI();

        this._bg = null;
        this._fg = null;

        this._fadeout_can_move = false;
        this._fade_cover = new FlxSprite();
        this._fadeout = false;
        this._fadein = true;
        this._fadeout_to = null;
        this._spin_out_ct = 0;
        this._ct = 0;
    }

    create() {
        BottomGame._freeze_frame = 0;
        GameWaves.reset(GameStats._story);
        if (GameStats._story === 0) {
            this._bg = new FlxSprite(0, 0, Resource.BOTTOM_BG1);
            this._fg = new FlxSprite(0, 0, Resource.BOTTOM_FG1);
        } else if (GameStats._story === 1) {
            this._bg = new FlxSprite(0, 0, Resource.BOTTOM_BG2);
            this._fg = new FlxSprite(0, 0, Resource.BOTTOM_FG2);
        } else {
            this._bg = new FlxSprite(0, 0, Resource.BOTTOM_BG3);
            this._fg = new FlxSprite(0, 0, Resource.BOTTOM_FG3);
        }

        this.add(this._bg);
        this.add(this._pickups);
        this.add(this._player);
        this.add(this._enemies);
        this.add(this._player_projectiles);
        this.add(this._particles);
        this.add(this._fg);
        this.add(this._bottom_game_ui);
        this.add(this._healthbars);

        this._player._sword = SwordPlayerProjectile.cons(this._player_projectiles).init(this._player, this);
        this._player._crossbow = CrossBowPlayerProjectile.cons(this._player_projectiles).init(this._player);
        this._player._arrowretic = ArrowReticuleUIParticle.cons(this._particles).init(this._player, true);
        ArrowReticuleUIParticle.cons(this._particles).init(this._player, false);
        SweatParticle.cons(this._particles);

        this._fade_cover = new FlxSprite();
        this._fade_cover.makeGraphic(1000, 500, 0xFF000000);
        this.add(this._fade_cover);

        GameStats._health = GameStats._max_health;
    }

    boss_defeated() {
        this._fadeout_to = new TopState();
        this._fadeout = true;
        this._fadeout_can_move = true;
    }

    fadeout(f) {
        if (f.alpha > 0) f.alpha -= 0.02;
    }

    update() {
        super.update();
        this._bottom_game_ui._update(this);

        if (this._spin_out_ct > 0) {
            this._spin_out_ct--;
            if (this._spin_out_ct <= 0) {
                FlxG.switchState(new ShopState());
            }
            this.fadeout(this._fg);
            this.fadeout(this._bg);
            this._player._body.angle += 12.5;
            for (const u of this._player_projectiles.members) if (u) this.fadeout(u);
            for (const u of this._particles.members) if (u) this.fadeout(u);
            for (const u of this._enemies.members) if (u) this.fadeout(u);
            for (const u of this._pickups.members) if (u) this.fadeout(u);
            return;
        } else if (this._fadein) {
            this._fade_cover.alpha -= 0.05;
            if (this._fade_cover.alpha <= 0) {
                this._fade_cover.alpha = 0;
                this._fadein = false;
            }
            return;
        } else if (this._fadeout) {
            if (this._fadeout_can_move) {
                this._fade_cover.alpha += 0.002;
            } else {
                this._fade_cover.alpha += 0.05;
            }

            if (this._fade_cover.alpha >= 1) {
                this._fade_cover.alpha = 1;
                this._fadeout = false;
                GameStats._story++;
                SaveManager.save(ShopState.items);
                FlxG.switchState(this._fadeout_to);
            }
            if (!this._fadeout_can_move) {
                return;
            }
        }

        if (BottomGame._freeze_frame > 0) {
            BottomGame._freeze_frame--;
            return;
        }

        this._ct++;
        if (this._ct % 250 === 0) {
            if (GameStats._health < GameStats._max_health) {
                GameStats._health = Math.min(GameStats._max_health, GameStats._health + GameStats._health_regen);
            }
        }

        GameWaves._update(this);
        if (GameStats._health <= 0) {
            FlxG.play(Resource.SFX_GAMEOVER);
            this._spin_out_ct = 50;
            return;
        }

        if (Util.IS_TOUCH) {
            TouchControls.updateBottomGameAim(this);
        }

        this._player._update(this);

        for (const pproj of this._player_projectiles.members) {
            if (pproj && pproj.alive) {
                pproj._update(this);
                if (pproj._should_remove()) {
                    pproj._do_remove();
                }
            }
        }

        for (const enem of this._enemies.members) {
            if (enem && enem.alive) {
                enem._update(this);
                if (enem._should_kill() && enem._invuln_ct <= 0) {
                    enem._do_kill(this);
                }
            }
        }

        for (const part of this._particles.members) {
            if (part && part.alive) {
                part._update(this);
                if (part._should_remove()) {
                    part._do_remove();
                }
            }
        }

        for (const pick of this._pickups.members) {
            if (pick && pick.alive) {
                pick._update(this);
                if (pick._should_remove()) {
                    pick._do_remove(this);
                }
            }
        }

        if (GameStats._just_used_energy_ct > 0) {
            GameStats._just_used_energy_ct--;
        } else if (GameStats._energy < GameStats._max_energy) {
            const pct = GameStats._energy / GameStats._max_energy;
            if (pct < 0.2) {
                GameStats._energy = Math.min(GameStats._energy + 0.025 * GameStats._max_energy, GameStats._max_energy);
            } else if (pct < 0.4) {
                GameStats._energy = Math.min(GameStats._energy + 0.02 * GameStats._max_energy, GameStats._max_energy);
            } else if (pct < 0.7) {
                GameStats._energy = Math.min(GameStats._energy + 0.01 * GameStats._max_energy, GameStats._max_energy);
            } else {
                GameStats._energy = Math.min(GameStats._energy + 0.005 * GameStats._max_energy, GameStats._max_energy);
            }
        }
    }
}
