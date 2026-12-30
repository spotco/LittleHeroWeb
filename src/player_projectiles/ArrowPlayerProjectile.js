import { FlxG } from '../flixel/FlxG.js';
import { FlxSprite } from '../flixel/FlxSprite.js';
import { FlxCollision } from '../flixel/FlxCollision.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { GameStats } from '../GameStats.js';
import { BottomGame } from '../BottomGame.js';
import { BasePlayerProjectile } from './BasePlayerProjectile.js';
import { RotateFadeParticle } from '../particles/RotateFadeParticle.js';

export class ArrowPlayerProjectile extends BasePlayerProjectile {
    static cons(g) {
        let rtv = g.getFirstAvailable(ArrowPlayerProjectile);
        if (rtv === null) {
            rtv = new ArrowPlayerProjectile();
            g.add(rtv);
        }
        return rtv;
    }

    constructor() {
        super();
        this.loadGraphic(Resource.ARROW);
        this._hitbox = new FlxSprite(0, 0, Resource.ARROW_HITBOX);
        this._vx = 0;
        this._vy = 0;
        this._ct = 0;
        this._mult = 0;
    }

    init(x, y, vx, vy, ct, g, mult = 1) {
        this.reset(x, y);
        this._vx = vx;
        this._vy = vy;
        this._mult = mult;
        this.angle = Util.pt_to_flxrotation(this._vx, this._vy) - 90;
        this.setOriginToCorner();
        this._ct = ct;

        g._hitboxes.add(this._hitbox);
        this._hitbox.setOriginToCorner();

        return this;
    }

    _update(g) {
        this.x += this._vx;
        this.y += this._vy;

        this._hitbox.x = this.x;
        this._hitbox.y = this.y;
        this._hitbox.angle = this.angle;

        for (const enem of g._enemies.members) {
            if (enem && enem.alive && enem._invuln_ct <= 0 && Util.pt_in_world(this.x, this.y) && FlxCollision.pixelPerfectCheck(this, enem._hitbox)) {
                enem._knockback(
                    enem.x - g._player.get_center().x,
                    enem.y - g._player.get_center().y,
                    Math.floor(5 * enem._arrow_stun_mult()),
                    GameStats._bow_knockback * enem._arrow_stun_mult(),
                    GameStats._bow_stun * enem._arrow_stun_mult()
                );
                this._ct = 0;
                enem._hit(g, true);
                enem._health -= GameStats._bow_damage * this._mult * enem._arrow_damage_mult();
                RotateFadeParticle.cons(g._particles)
                    .init(this.x + this._vx * 1.5, this.y + this._vy * 1.5)
                    .p_set_ctspeed(0.05)
                    .p_set_scale(Util.float_random(1, 1.3));
                FlxG.shake(0.005, 0.035);
                BottomGame._freeze_frame = 3;
                FlxG.play(Resource.SFX_HIT);
            }
        }
        this._ct--;
    }

    _should_remove() {
        return this._ct <= 0;
    }

    _do_remove() {
        this.kill();
    }
}
