import { FlxG } from '../flixel/FlxG.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { RotateFadeParticle } from '../particles/RotateFadeParticle.js';
import { BaseEnemy } from './BaseEnemy.js';

export class BulletEnemy extends BaseEnemy {
	static cons(g) {
		let rtv = g.getFirstAvailable(BulletEnemy);
		if (rtv == null) {
			rtv = new BulletEnemy();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this._is_bullet = true;
		this.loadGraphic(Resource.BULLET, true, false, 12, 12);
		this.addAnimation('play', [0, 1, 2], 10);
		this._hitbox.loadGraphic(Resource.BULLET_HITBOX);

		this._ct = 0;
	}

	init(x, y, vx, vy, ct, g) {
		this.reset(x, y);
		this._reset_common(g);
		this.play('play');
		this._vx = vx;
		this._vy = vy;
		this._ct = ct;
		g._hitboxes.add(this._hitbox);
		this._max_health = 1;
		this._health = 1;
		return this;
	}

	_update(g) {
		super._update(g);
		this.x += this._vx;
		this.y += this._vy;
		this._ct--;
		this._hitbox.x = this.x;
		this._hitbox.y = this.y;
		if (this.hit_player(g)) {
			const v = Util.normalized(
				g._player.get_center().x - this.get_center().x,
				g._player.get_center().y - this.get_center().y
			);
			v.normalize();
			v.scaleBy(15);
			g._player.hit(v.x, v.y, 1);
			FlxG.shake(0.01, 0.15);
			this._health = 0;
		}
	}

	_hit(g, bow = false) {}

	_kill(g) {}

	_should_kill() {
		return this._health <= 0 || this._ct < 0;
	}

	_do_kill(g) {
		RotateFadeParticle.cons(g._particles)
			.init(this.x + Util.float_random(-20, 20), this.y + Util.float_random(-20, 20))
			.p_set_ctspeed(0.05)
			.p_set_scale(Util.float_random(0.8, 1.2));
		this.kill();
		this._kill(g);
	}

	get_center() {
		this._get_center.x = this.x;
		this._get_center.y = this.y;
		return this._get_center;
	}

	_knockback(dx, dy, invuln_ct, knockback = 14, stun_ct = 0) {}
}
