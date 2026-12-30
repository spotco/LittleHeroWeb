import { FlxG } from './flixel/FlxG.js';
import { FlxGroup } from './flixel/FlxGroup.js';
import { FlxSprite } from './flixel/FlxSprite.js';
import { FlxState } from './flixel/FlxState.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { GameStats } from './GameStats.js';
import { SaveManager } from './SaveManager.js';
import { ShopState } from './ShopState.js';
import { TopState } from './TopState.js';
import { RotateFadeParticle } from './particles/RotateFadeParticle.js';

export class GameEndState extends FlxState {
    static _ending = false;

    constructor() {
        super();
        this._particles = new FlxGroup();
        this._bg = new FlxSprite(0, 0, Resource.TOP_BG);
        this._bully_left = new FlxSprite(0, 0, Resource.TOP_BULLY_LEFT_EMPTY);
        this._bully_center = new FlxSprite(0, 0, Resource.TOP_BULLY_CENTER_EMPTY);
        this._bully_right = new FlxSprite(0, 0, Resource.TOP_BULLY_RIGHT_EMPTY);
        this._player = new FlxSprite(0, 0, Resource.TOP_PLAYER);
        this._teacher = new FlxSprite(0, 0, Resource.TOP_TEACHER);

        this._mode = 0;
        this._fade_cover = new FlxSprite();
        this._fadeout = false;
        this._fadein = true;

        this._ct = 150;
        this._ct2 = 0;
        this._anim_toggle = false;
    }

    create() {
        Util.play_bgm(Resource.BGM_MAIN);
        this.add(this._bg);
        this.add(Util.cons_text(Util.WID * 0.6, Util.HEI * 0.22 + 90, "The End."));
        this.add(this._teacher);
        this.add(this._player);
        this.add(this._bully_left);
        this.add(this._bully_center);
        this.add(this._bully_right);
        this._fade_cover.makeGraphic(1000, 500, 0xFF000000);
        this.add(this._fade_cover);
        this.add(this._particles);

        this._player.x = Util.WID * 0.6;
        this._player.y = Util.HEI * 0.4;
        this._teacher.x = Util.WID * 0.25;
        this._teacher.y = Util.HEI * 0.22;
        this._bully_center.x = Util.WID / 2 - this._bully_center.width / 2;
        this._bully_right.x = Util.WID - this._bully_right.width;
        this._bully_left.y = Util.HEI - this._bully_left.height + 30;
        this._bully_center.y = Util.HEI - this._bully_center.height + 30;
        this._bully_right.y = Util.HEI - this._bully_right.height + 30;
        this._teacher.y = Util.HEI * 0.22;
    }

    update() {
        super.update();
        for (const part of this._particles.members) {
            if (part && part.alive) {
                part._update(null);
                if (part._should_remove()) {
                    part._do_remove();
                }
            }
        }
        if (this._fadein) {
            this._fade_cover.alpha -= 0.05;
            if (this._fade_cover.alpha <= 0) {
                this._fade_cover.alpha = 0;
                this._fadein = false;
            }
            return;
        } else if (this._fadeout) {
            this._fade_cover.alpha += 0.02;
            if (this._fade_cover.alpha >= 1) {
                this._fade_cover.alpha = 1;
                this._fadeout = false;
                GameStats._story = 0;
                SaveManager.save(ShopState.items);
                FlxG.switchState(new TopState());
            }
            return;
        }

        if (this._mode === 0) {
            this._ct--;
            if (this._ct <= 0) {
                this._teacher.loadGraphic(Resource.TOP_PRINCESS);
                for (let i = 0; i < 20; i++) {
                    RotateFadeParticle.cons(this._particles)
                        .init(
                            this._teacher.x + this._teacher.frameWidth / 2 + Util.float_random(-60, 60),
                            this._teacher.y + this._teacher.frameHeight / 2 + Util.float_random(-120, 120)
                        )
                        .p_set_ctspeed(0.05)
                        .p_set_scale(Util.float_random(3, 6))
                        .p_set_delay(Util.float_random(0, 25));
                }
                this._mode = 1;
                this._ct = 50;
                FlxG.play(Resource.SFX_EXPLOSION);
                FlxG.play(Resource.SFX_EXPLOSION);
                FlxG.play(Resource.SFX_EXPLOSION);
            }
        } else if (this._mode === 1) {
            this._ct--;
            if (this._ct <= 0) {
                this._mode = 2;
                this._ct = 200;
            }
        } else if (this._mode === 2) {
            this._ct--;
            if (this._ct <= 0) {
                this._mode = 3;
                this._ct = 100;
                FlxG.play(Resource.SFX_SPIN);
            }
            this._ct2++;
            if (this._ct2 % 25 === 0) {
                this._anim_toggle = !this._anim_toggle;
                if (this._anim_toggle) {
                    this._player.loadGraphic(Resource.TOP_PLAYER);
                } else {
                    this._player.loadGraphic(Resource.TOP_PLAYER_AWAKE);
                }
            }
        } else if (this._mode === 3) {
            this._ct--;
            this._teacher.x += 2;
            if (this._ct <= 0) {
                this._fadeout = true;
                GameEndState._ending = true;
                FlxG.play(Resource.SFX_POWERUP);
            }
        }
    }
}
