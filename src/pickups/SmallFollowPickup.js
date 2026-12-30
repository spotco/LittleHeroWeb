import { FlxG } from '../flixel/FlxG.js';
import { FlxPoint } from '../flixel/FlxPoint.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { GameStats } from '../GameStats.js';
import { BasePickup } from './BasePickup.js';

export class SmallFollowPickup extends BasePickup {
    static _HEALTH_SPAWN = 20;
    static _HEALTH_SPAWN_2 = 40;

    static cons(g) {
        let rtv = g.getFirstAvailable(SmallFollowPickup);
        if (rtv === null) {
            rtv = new SmallFollowPickup();
            g.add(rtv);
        }
        return rtv;
    }

    constructor() {
        super();
        this._ct = 0;
        this._vel = new FlxPoint();
        this._flash_ct = 0;
        this._magneted = false;
        this._type = 0;
        this._fadeout_speed = 0;
        this._picked_up = false;
    }

    init(x, y, scf = 1, type = 0) {
        this._type = type;
        if (this._type === 0) {
            this.loadGraphic(Resource.GOLD);
            this._fadeout_speed = 0.001;
        } else {
            this.loadGraphic(Resource.HEART);
            this._fadeout_speed = 0.003;
        }
        this.reset(x, y);

        this._ct = 0;
        this._flash_ct = 0;
        this.alpha = 1;
        this._vel.x = Util.float_random(-13 * scf, 13 * scf);
        this._vel.y = Util.float_random(-13 * scf, 13 * scf);
        this._magneted = false;
        this._picked_up = false;
        return this;
    }

    _update(g) {
        const dist = Util.pt_dist(this.x, this.y, g._player.get_center().x, g._player.get_center().y);
        if (dist < 20) {
            if (!this._picked_up) {
                this._picked_up = true;
                if (this._type === 0) {
                    GameStats._gold++;
                    FlxG.play(Resource.SFX_COLLECT_1);
                } else {
                    GameStats._health = Math.min(GameStats._health + 0.5, GameStats._max_health);
                    FlxG.play(Resource.SFX_POWERUP);
                }
            }
        } else if (dist < 60) {
            this._magneted = true;
        }

        this.x += this._vel.x;
        this.y += this._vel.y;
        if (this.x < 0) {
            this.x = 0;
            this._vel.x = -this._vel.x;
        }
        if (this.x > Util.WID) {
            this.x = Util.WID;
            this._vel.x = -this._vel.x;
        }
        if (this.y < 0) {
            this.y = 0;
            this._vel.y = -this._vel.y;
        }
        if (this.y > Util.HEI) {
            this.y = Util.HEI;
            this._vel.y = -this._vel.y;
        }

        if (this._magneted) {
            const player = g._player.get_center();
            const v = Util.normalized(player.x - this.x, player.y - this.y);
            v.scaleBy(5.5);
            this._vel.x = v.x;
            this._vel.y = v.y;
        } else {
            this._vel.x *= 0.95;
            this._vel.y *= 0.95;
        }

        this._ct += this._fadeout_speed;
        this._flash_ct++;
        if (this._ct > 0.7) {
            if (this._flash_ct % 10 === 0) {
                this.alpha = this.alpha === 1 ? 0.6 : 1;
            }
        } else {
            this.alpha = 1;
        }
        if (this._ct >= 1) {
            this._picked_up = true;
        }
    }

    _should_remove() {
        return this._picked_up;
    }

    _do_remove(g) {
        this.kill();
    }
}
