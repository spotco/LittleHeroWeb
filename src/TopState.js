import { FlxG } from './flixel/FlxG.js';
import { FlxGroup } from './flixel/FlxGroup.js';
import { FlxSprite } from './flixel/FlxSprite.js';
import { FlxState } from './flixel/FlxState.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { GameStats } from './GameStats.js';
import { ScrollText } from './ScrollText.js';
import { ChatManager } from './ChatManager.js';
import { ShopState } from './ShopState.js';
import { GameEndState } from './GameEndState.js';
import { RotateFadeParticle } from './particles/RotateFadeParticle.js';

export class TopState extends FlxState {
    constructor() {
        super();
        this._particles = new FlxGroup();
        this._bully_left = new FlxSprite(0, 0, Resource.TOP_BULLY_LEFT);
        this._bully_center = new FlxSprite(0, 0, Resource.TOP_BULLY_CENTER);
        this._bully_right = new FlxSprite(0, 0, Resource.TOP_BULLY_RIGHT);

        this._bully_left_offsety = 0;
        this._bully_center_offsety = 0;
        this._bully_right_offsety = 0;
        this._teacher_offsety = 0;
        this._bg = new FlxSprite(0, 0, Resource.TOP_BG);

        this._player = new FlxSprite(0, 0, Resource.TOP_PLAYER);
        this._teacher = new FlxSprite(0, 0, Resource.TOP_TEACHER);
        this._maintext = null;
        this._misctext = new FlxGroup();

        this._click_to_continue = null;
        this._hint_controls = null;
        this._zzz = new FlxSprite();

        this._state = 0;
        this._fade_cover = new FlxSprite();
        this._fadeout = false;
        this._fadein = true;
        this._ending_ct = 0;
        this._chat_anim_ct = 0;
        this._click_to_continue_ct = 0;
        this._ct = 0;
    }

    create() {
        if (GameStats._story >= 3) {
            FlxG.switchState(new GameEndState());
            return;
        }

        this.add(this._bg);
        this.add(this._player);
        this.add(this._zzz);
        this.add(this._teacher);
        this.add(this._bully_left);
        this.add(this._bully_center);
        this.add(this._bully_right);
        this.add(this._misctext);

        this._zzz.set_position(Util.WID * 0.6 + 100, Util.HEI * 0.4 - 30);
        this._zzz.loadGraphic(Resource.TOP_ZZZ, true, false, 61, 82);
        this._zzz.addAnimation("play", [0, 1, 2], 5);
        this._zzz.play("play");

        FlxG.mouse.show(Resource.MOUSE_SWORD);

        this._hint_controls = Util.cons_text(0, 0, "(M)-Mute, (F1)-Fullscreen", 0xFFFFFF, 12);
        this._hint_controls.visible = !Util.IS_TOUCH;
        this._misctext.add(this._hint_controls);
        this._click_to_continue = Util.cons_text(
            Util.WID * 0.4875,
            218 - 15,
            Util.IS_TOUCH ? "Tap Anywhere to Continue" : "Click Anywhere to Continue",
            0xFFFFFF,
            16
        );
        this._misctext.add(this._click_to_continue);

        Util.play_bgm(Resource.BGM_MAIN);

        if (GameStats._story >= 1) {
            this._bully_right.loadGraphic(Resource.TOP_BULLY_RIGHT_EMPTY);
        }
        if (GameStats._story >= 2) {
            this._bully_left.loadGraphic(Resource.TOP_BULLY_LEFT_EMPTY);
        }
        if (GameStats._story >= 3) {
            this._bully_center.loadGraphic(Resource.TOP_BULLY_CENTER_EMPTY);
        }

        const maintext = Util.cons_text(Util.WID * 0.5, Util.HEI * 0.15, "", 0xFFFFFF, 24, 400);
        this.add(maintext);
        let text = "";
        if (GameStats._story >= 2) {
            text = "Save Me! One final boss left!";
        } else if (GameStats._story >= 1) {
            text = "Save Me! Only two bosses left!";
        } else {
            text = "Save Me! Defeat the three evil bosses!";
        }
        this._maintext = new ScrollText(maintext, text, 5);

        this._player.x = Util.WID * 0.6;
        this._player.y = Util.HEI * 0.4;

        this.set_bully_y();

        this._bully_center.x = Util.WID / 2 - this._bully_center.width / 2;
        this._bully_right.x = Util.WID - this._bully_right.width;
        this.set_bully_y();

        this.add(this._particles);
        this._fade_cover.makeGraphic(1000, 500, 0xFF000000);
        this.add(this._fade_cover);

        ChatManager._inst = new ChatManager();
        ChatManager._inst.show_back(true);
        ChatManager._inst.pick_message_set(
            GameStats._story === 0 ? ChatManager.m_top_0 :
            GameStats._story === 1 ? ChatManager.m_top_1 :
            ChatManager.m_top_2
        );
        this.add(ChatManager._inst);
    }

    set_bully_y() {
        this._bully_left.y = Util.HEI - this._bully_left.height + 30 + this._bully_left_offsety;
        this._bully_center.y = Util.HEI - this._bully_center.height + 30 + this._bully_center_offsety;
        this._bully_right.y = Util.HEI - this._bully_right.height + 30 + this._bully_right_offsety;
        this._teacher.x = Util.WID * 0.25;
        this._teacher.y = Util.HEI * 0.2 + this._teacher_offsety;
    }

    update() {
        super.update();
        if (ChatManager._inst) {
            ChatManager._inst._update();
        }
        if (this._fadein) {
            this._fade_cover.alpha -= 0.05;
            if (this._fade_cover.alpha <= 0) {
                this._fade_cover.alpha = 0;
                this._fadein = false;
            }
            return;
        } else if (this._fadeout) {
            this._fade_cover.alpha += 0.05;
            if (this._fade_cover.alpha >= 1) {
                this._fade_cover.alpha = 1;
                this._fadeout = false;
                FlxG.switchState(new ShopState());
            }
            return;
        }

        this._click_to_continue_ct++;
        if (this._click_to_continue_ct % 50 === 0) {
            this._click_to_continue.visible = !this._click_to_continue.visible;
        }

        if (GameEndState._ending) {
            this._ending_ct++;
            this._zzz.visible = false;
            if (this._ending_ct === 30) {
                this._player.loadGraphic(Resource.TOP_PLAYER_AWAKE);
            } else if (this._ending_ct === 120) {
                this._player.loadGraphic(Resource.TOP_PLAYER);
                GameEndState._ending = false;
            }
        } else {
            this._zzz.visible = true;
        }

        for (const part of this._particles.members) {
            if (part && part.alive) {
                part._update(null);
                if (part._should_remove()) {
                    part._do_remove();
                }
            }
        }

        if (this._state === 0) {
            if (this._hint_controls) {
                this._hint_controls.visible = !Util.IS_TOUCH;
            }
            if (this._click_to_continue) {
                const expectedText = Util.IS_TOUCH ? "Tap Anywhere to Continue" : "Click Anywhere to Continue";
                if (this._click_to_continue.text !== expectedText) {
                    this._click_to_continue.text = expectedText;
                }
            }
            this._bully_left_offsety *= 0.95;
            this._bully_center_offsety *= 0.95;
            this._bully_right_offsety *= 0.95;
            this._teacher_offsety *= 0.95;
            this.set_bully_y();
            this._chat_anim_ct++;
            if (this._chat_anim_ct % 20 === 0 && !ChatManager._inst._text_scroll.finished()) {
                if (ChatManager._inst._cur_sprite === ChatManager._inst._teacher_sprite) {
                    this._teacher_offsety = -8;
                }
                if (ChatManager._inst._cur_sprite === ChatManager._inst._snakeboss_sprite) {
                    this._bully_right_offsety = -8;
                }
                if (ChatManager._inst._cur_sprite === ChatManager._inst._spider_sprite) {
                    this._bully_left_offsety = -8;
                }
                if (ChatManager._inst._cur_sprite === ChatManager._inst._fireboss_sprite) {
                    this._bully_center_offsety = -8;
                }
            }
            if (FlxG.mouse.justPressed()) {
                this._state = 1;
                this._ct = 0;
                this.remove(ChatManager._inst);
                this.remove(this._misctext);
            }
        } else if (this._state === 1) {
            if (this._bully_center.alpha > 0) this._bully_center.alpha -= 0.01;
            if (this._bully_left.alpha > 0) this._bully_left.alpha -= 0.01;
            if (this._bully_right.alpha > 0) this._bully_right.alpha -= 0.01;
            if (this._bg.alpha > 0) this._bg.alpha -= 0.01;
            if (this._zzz.alpha > 0) this._zzz.alpha -= 0.01;
            this._ct++;
            if (this._ct >= 100) {
                this._state = 2;
                for (let i = 0; i < 20; i++) {
                    RotateFadeParticle.cons(this._particles)
                        .init(
                            this._player.x + this._player.frameWidth / 2 + Util.float_random(-60, 60),
                            this._player.y + this._player.frameHeight / 2 + Util.float_random(-120, 190)
                        )
                        .p_set_ctspeed(0.05)
                        .p_set_scale(Util.float_random(3, 6))
                        .p_set_delay(Util.float_random(0, 25));
                }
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
                FlxG.play(Resource.SFX_EXPLOSION);
                FlxG.play(Resource.SFX_EXPLOSION);
                FlxG.play(Resource.SFX_EXPLOSION);
                this._player.loadGraphic(Resource.TOP_KNIGHT);
                this._teacher.loadGraphic(Resource.TOP_PRINCESS_CAGE);
                this._teacher.x -= 50;
                this._teacher.y -= 30;
            }
        } else if (this._state === 2) {
            this._maintext._update();
            if (this._maintext.finished()) {
                this._state = 3;
                this._ct = 100;
            }
        } else if (this._state === 3) {
            this._ct--;
            if (this._ct <= 0) {
                this._fadeout = true;
            }
        }
    }
}
