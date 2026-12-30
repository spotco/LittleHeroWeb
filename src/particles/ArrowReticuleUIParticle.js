import { FlxG } from '../flixel/FlxG.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { GameStats } from '../GameStats.js';
import { BaseParticle } from './BaseParticle.js';

export class ArrowReticuleUIParticle extends BaseParticle {
    static cons(g) {
        let rtv = g.getFirstAvailable(ArrowReticuleUIParticle);
        if (rtv === null) {
            rtv = new ArrowReticuleUIParticle();
            g.add(rtv);
        }
        return rtv;
    }

    constructor() {
        super();
        this.loadGraphic(Resource.ARROW_RETICULE);
        this._follow = null;
        this._plus = false;
        this._ang = 45;
        this._disp_ang = 45;
    }

    init(follow, plus) {
        this._follow = follow;
        this._plus = plus;
        this._ang = 45;
        this._disp_ang = this._ang;
        // Original AS3 had `this.setOriginToCorner;` without parens, leaving origin centered.
        return this;
    }

    _update(g) {
        const offset_forward = Util.normalized(
            FlxG.mouse.x - g._player.get_center().x,
            FlxG.mouse.y - g._player.get_center().y
        );
        offset_forward.scaleBy(15);

        const offset_left = Util.Z_VEC.crossProduct(offset_forward);
        offset_left.normalize();
        offset_left.scaleBy(15);

        this.x = this._follow.get_center().x - this.frameWidth / 2 + offset_left.x + offset_forward.x;
        this.y = this._follow.get_center().y - this.frameHeight / 2 + offset_left.y + offset_forward.y;

        if (GameStats._energy < g._player._crossbow.get_arrow_cost()) {
            this.alpha = 0;
        } else if (Util.get_is_right_mouse_or_equiv_pressed()) {
            this.alpha = 1;
            this._ang *= GameStats._bow_focus_factor;
            this._disp_ang = this._ang;
        } else {
            if (this.alpha > 0) this.alpha -= 0.1;
            this._ang = 45;
        }

        this.angle = this._follow._angle + this._disp_ang * (this._plus ? 1 : -1);
    }
}
