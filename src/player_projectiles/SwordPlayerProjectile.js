import { FlxG } from '../flixel/FlxG.js';
import { FlxSprite } from '../flixel/FlxSprite.js';
import { FlxCollision } from '../flixel/FlxCollision.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { GameStats } from '../GameStats.js';
import { BasePlayerProjectile } from './BasePlayerProjectile.js';

export class SwordPlayerProjectile extends BasePlayerProjectile {
    static cons(g) {
        let rtv = g.getFirstAvailable(SwordPlayerProjectile);
        if (rtv === null) {
            rtv = new SwordPlayerProjectile();
            g.add(rtv);
        }
        return rtv;
    }

    constructor() {
        super();
        if (GameStats._sword_scale <= 1.3) {
            this._hitbox = new FlxSprite(0, 0, Resource.SWORD_HITBOX_1);
        } else if (GameStats._sword_scale <= 1.8) {
            this._hitbox = new FlxSprite(0, 0, Resource.SWORD_HITBOX_2);
        } else if (GameStats._sword_scale <= 2.6) {
            this._hitbox = new FlxSprite(0, 0, Resource.SWORD_HITBOX_3);
        } else {
            this._hitbox = new FlxSprite(0, 0, Resource.SWORD_HITBOX_4);
        }
        this.loadGraphic(Resource.SWORD);

        this._follow = null;
        this._sword_invuln = false;
        this._swinging = false;
        this._swing_angle = 45;
        this._swing_prev_angle = 45;
        this._swing_tar_angle = 45;
        this._swing_t = 0;

        this._mouse_hold_count = 0;
        this._can_spin = false;
        this._slash_cost_mult = 1;
    }

    init(follow, g) {
        this.reset(follow._x, follow._y);
        this._follow = follow;
        g._hitboxes.add(this._hitbox);
        this.set_scale(GameStats._sword_scale);
        this.alpha = 1;
        return this;
    }

    get_slash_cost() {
        return 25 * this._slash_cost_mult;
    }

    _update(g) {
        const v = Util.normalized(
            Math.cos((this._follow._angle + this._swing_angle) * Util.DEG_TO_RAD),
            Math.sin((this._follow._angle + this._swing_angle) * Util.DEG_TO_RAD)
        );

        this.angle = this._follow._angle + this._swing_angle;
        this._hitbox.angle = this.angle;

        const swordPressed = Util.get_is_sword_pressed();
        const swordJustPressed = Util.get_is_sword_just_pressed();
        const bowHolding = Boolean(FlxG.keys.SPACE) || Util.TOUCH.bowDown;

        if (swordPressed) {
            this._mouse_hold_count++;
        } else {
            this._mouse_hold_count = 0;
        }

        const SPIN_COST = 7;
        const SLASH_COST = this.get_slash_cost();
        const SPIN_TIME = 25;

        if (this._mouse_hold_count > SPIN_TIME && GameStats._energy <= SPIN_COST + SLASH_COST) {
            this._can_spin = false;
        } else if (!swordPressed) {
            this._can_spin = true;
        }
        this._slash_cost_mult = Math.max(1, this._slash_cost_mult * 0.99);

        if (this._mouse_hold_count > SPIN_TIME && GameStats._energy > SLASH_COST && this._can_spin && GameStats._sword_can_spin && !bowHolding) {
            this._swing_angle -= 18;
            this.alpha = 1;
            GameStats._energy -= SPIN_COST;
            GameStats._just_used_energy_ct = GameStats._sword_just_used_energy_ct;
            if (this._mouse_hold_count % 10 === 0) FlxG.play(Resource.SFX_SPIN);
        } else {
            this._sword_invuln = false;
            if (!this._swinging && swordJustPressed && !bowHolding && GameStats._energy > SLASH_COST) {
                GameStats._energy -= SLASH_COST;
                GameStats._just_used_energy_ct = GameStats._sword_just_used_energy_ct;

                FlxG.play(Resource.SFX_SPIN);
                this._swinging = true;
                this._swing_t = 0;
                this._swing_angle = 45;
                this._swing_tar_angle = -75;
                this._swing_prev_angle = this._swing_angle;
                this._slash_cost_mult += 1;
            }

            if (this._swinging) {
                this._swing_t += 0.09;
                this._swing_angle = Util.sin_lerp(this._swing_prev_angle, this._swing_tar_angle, this._swing_t);
                if (this._swing_t >= 1) {
                    this._swinging = false;
                }
                this.alpha = 1;
            } else {
                this.alpha *= 0.9;
            }
        }

        const out_offset = Math.sin(this._swing_t * Math.PI);

        v.normalize();
        v.scaleBy(this.frameWidth * 0.8 + out_offset * 5);

        const offset_up = Util.Z_VEC.crossProduct(v);
        offset_up.normalize();
        offset_up.scaleBy(this.frameHeight * 0.5 + out_offset * 15);

        this.x = this._follow._x - this.frameWidth / 2 + g._player._body.frameWidth / 2 + offset_up.x + v.x;
        this.y = this._follow._y - this.frameHeight / 2 + g._player._body.frameHeight / 2 + offset_up.y + v.y;

        this._hitbox.x = this._follow._x - this._hitbox.frameWidth / 2 + g._player._body.frameWidth / 2 + offset_up.x + v.x;
        this._hitbox.y = this._follow._y - this._hitbox.frameHeight / 2 + g._player._body.frameHeight / 2 + offset_up.y + v.y;

        for (const enem of g._enemies.members) {
            if (enem && enem.alive && enem._invuln_ct <= 0 && this.alpha > 0.1 && FlxCollision.pixelPerfectCheck(this._hitbox, enem._hitbox)) {
                enem._knockback(
                    enem.x - g._player.get_center().x,
                    enem.y - g._player.get_center().y,
                    50,
                    GameStats._sword_knockback,
                    GameStats._sword_stun
                );
                enem._hit(g);
                enem._health -= GameStats._sword_damage * enem._sword_damage_mult();
                if (enem._sword_damage_mult() > 0) {
                    FlxG.shake(0.01, 0.075);
                    GameStats._freeze_frame = Math.max(6, GameStats._freeze_frame);
                    FlxG.play(Resource.SFX_HIT);
                } else {
                    FlxG.shake(0.01, 0.075);
                    GameStats._freeze_frame = Math.max(1, GameStats._freeze_frame);
                }
            }
        }
    }

    _should_remove() {
        return false;
    }

    _do_remove() {
        this.kill();
    }
}
