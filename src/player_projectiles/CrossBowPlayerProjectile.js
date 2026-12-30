import { FlxG } from '../flixel/FlxG.js';
import { Vector3D } from '../flixel/FlxPoint.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { GameStats } from '../GameStats.js';
import { BasePlayerProjectile } from './BasePlayerProjectile.js';
import { ArrowPlayerProjectile } from './ArrowPlayerProjectile.js';

export class CrossBowPlayerProjectile extends BasePlayerProjectile {
    static cons(g) {
        let rtv = g.getFirstAvailable(CrossBowPlayerProjectile);
        if (rtv === null) {
            rtv = new CrossBowPlayerProjectile();
            g.add(rtv);
        }
        return rtv;
    }

    constructor() {
        super();
        this.loadGraphic(Resource.CROSSBOW);
        this._follow = null;
        this._arrow_cost_mult = 1;
        this._last_right_mouse_pressed = false;
    }

    init(follow) {
        this._follow = follow;
        this.reset(this._follow._x, this._follow._y);
        return this;
    }

    get_arrow_cost() {
        return 10 * this._arrow_cost_mult;
    }

    _update(g) {
        const v = Util.normalized(
            FlxG.mouse.x - g._player.get_center().x,
            FlxG.mouse.y - g._player.get_center().y
        );
        v.scaleBy(this.frameHeight / 2);

        const offset_left = Util.Z_VEC.crossProduct(v);
        offset_left.normalize();
        offset_left.scaleBy(13.5);

        this.x = this._follow._x - this.frameWidth / 2 + g._player._body.frameWidth / 2 + v.x + offset_left.x;
        this.y = this._follow._y - this.frameHeight / 2 + g._player._body.frameHeight / 2 + v.y + offset_left.y;

        this.angle = this._follow._angle;

        if (Util.get_is_right_mouse_or_equiv_pressed() || FlxG.keys.SPACE) {
            this.alpha = 1;
        } else {
            if (this.alpha > 0) {
                this.alpha -= 0.05;
            }
        }

        if (this._last_right_mouse_pressed && !Util.get_is_right_mouse_or_equiv_pressed() && GameStats._energy > this.get_arrow_cost()) {
            for (let i = 0; i < GameStats._bow_num_arrows; i++) {
                if (GameStats._energy < this.get_arrow_cost()) break;
                GameStats._energy -= this.get_arrow_cost();
                GameStats._just_used_energy_ct = Math.max(GameStats._just_used_energy_ct, GameStats._bow_just_used_energy_ct);

                let dv_ang = Util.pt_to_flxrotation(
                    FlxG.mouse.x - g._player.get_center().x,
                    FlxG.mouse.y - g._player.get_center().y
                );
                const ang = g._player._arrowretic._ang;
                const dvoff_ang = Util.float_random(0, Math.abs(ang)) * GameStats._bow_spread_factor * Util.float_random(-1, 1);
                dv_ang += dvoff_ang;

                const pt = Util.flxrotation_to_pt(dv_ang);
                const dv = new Vector3D(pt.x, pt.y);
                dv.scaleBy(20);

                const forward = Util.normalized(
                    FlxG.mouse.x - g._player.get_center().x,
                    FlxG.mouse.y - g._player.get_center().y
                );
                forward.scaleBy(30);

                const left = forward.crossProduct(Util.Z_VEC);
                left.normalize();
                left.scaleBy(20);

                FlxG.shake(0.005, 0.035);

                ArrowPlayerProjectile.cons(g._player_projectiles).init(
                    g._player._arrowretic.x + g._player._arrowretic.frameWidth / 2,
                    g._player._arrowretic.y + g._player._arrowretic.frameHeight / 2,
                    dv.x,
                    dv.y,
                    200,
                    g,
                    2 - g._player._arrowretic._ang / 45
                );
            }
            this._arrow_cost_mult += 1;
        }

        this._arrow_cost_mult = Math.max(1, this._arrow_cost_mult * 0.98);
        this._last_right_mouse_pressed = Util.get_is_right_mouse_or_equiv_pressed();
    }
}
