import { Resource } from '../Resource.js';
import { BaseParticle } from './BaseParticle.js';

export class RotateFadeParticle extends BaseParticle {
    static cons(g) {
        let rtv = g.getFirstAvailable(RotateFadeParticle);
        if (rtv === null) {
            rtv = new RotateFadeParticle();
            g.add(rtv);
        }
        return rtv;
    }

    constructor() {
        super();
        this.loadGraphic(Resource.EXPLOSION);
        this._vx = 0;
        this._vy = 0;
        this._vr = 0;
        this._ct = 0;
        this._has_played_sfx = false;
        this._initial_alpha = 1;
        this._final_alpha = 0;
        this._delay = 0;
        this._ctspeed = 0.1;
    }

    init(x, y) {
        this.reset(x, y);
        this._ct = 0;
        this.alpha = 1;
        this.scale.x = 1;
        this.scale.y = 1;
        this.angle = 0;
        this._vx = 0;
        this._vy = 0;
        this._vr = 0;
        this._delay = 0;
        this._ctspeed = 0.1;
        this._initial_alpha = 1;
        this._final_alpha = 0;
        this._has_played_sfx = false;

        return this;
    }

    p_set_velocity(vx, vy) {
        this._vx = vx;
        this._vy = vy;
        return this;
    }

    p_set_vr(vr) {
        this._vr = vr;
        return this;
    }

    p_set_scale(s) {
        this.set_scale(s);
        return this;
    }

    p_final_scale(s) {
        return this;
    }

    p_set_alpha(initial, final) {
        this._initial_alpha = initial;
        this._final_alpha = final;
        return this;
    }

    p_set_delay(ct) {
        this._delay = ct;
        return this;
    }

    p_set_ctspeed(ctspd) {
        this._ctspeed = ctspd;
        return this;
    }

    _update(g) {
        if (this._delay > 0) {
            this._delay--;
            this.alpha = 0;
            return;
        } else {
            this.alpha = this._initial_alpha + (this._final_alpha - this._initial_alpha) * this._ct;
        }
        if (!this._has_played_sfx) {
            this._has_played_sfx = true;
        }

        this.angle += this._vr;
        this.x += this._vx;
        this.y += this._vy;

        this._ct += this._ctspeed;
    }

    _should_remove() {
        return this._ct >= 1;
    }

    _do_remove() {
        this.kill();
    }
}
