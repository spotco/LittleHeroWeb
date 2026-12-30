import { FlxG } from '../flixel/FlxG.js';
import { FlxPoint } from '../flixel/FlxPoint.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { RotateFadeParticle } from '../particles/RotateFadeParticle.js';
import { SmallFollowPickup } from '../pickups/SmallFollowPickup.js';
import { BaseEnemy } from './BaseEnemy.js';
import { BulletEnemy } from './BulletEnemy.js';

export class BigSpiderEnemy extends BaseEnemy {
	static cons(g) {
		let rtv = g.getFirstAvailable(BigSpiderEnemy);
		if (rtv == null) {
			rtv = new BigSpiderEnemy();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Resource.BIG_EYEDER_SS, true, false, 48, 47);
		this.addAnimation('walk', [0, 1], 20);
		this.addAnimation('stand', [0], 0);
		this._hitbox.loadGraphic(Resource.EYEDER_HITBOX);

		this._state = 0;
		this._ct = 0;
		this._tar_pos = new FlxPoint(0, 0);
		this._firect = 0;
		this._red_ct = 0;
	}

	init(x, y, g) {
		this.reset(x, y);
		this._reset_common(g);
		this.play('walk');

		this._state = 0;
		this._ct = 20;
		this._tar_pos.x = 0;
		this._tar_pos.y = 0;
		this._firect = 0;
		this._red_ct = 0;
		g._hitboxes.add(this._hitbox);
		this._max_health = 21;
		this._health = 21;
		return this;
	}

	track_healthbar() {
		if (this._healthbar) this._healthbar.trackParent(30, 0);
	}

	_update(g) {
		super._update(g);

		this._hitbox.x = this.x + 5;
		this._hitbox.y = this.y + 5;
		if (this._invuln_ct > 0) {
			this.invuln_update();
			this._state = 0;
			this._ct = 30;
			this.color = 0xCC99FF;
			return;
		} else if (this._stun_ct > 0) {
			this.stun_update();
			this.color = 0xCC99FF;
			return;
		}
		this._red_ct--;
		if (this._red_ct <= 0) this.color = 0xFFFFFF;
		if (this.hit_player(g)) {
			const v = Util.normalized(
				g._player.get_center().x - this.get_center().x,
				g._player.get_center().y - this.get_center().y
			);
			v.normalize();
			v.scaleBy(15);
			g._player.hit(v.x, v.y, 1);
			FlxG.shake(0.01, 0.15);
		}

		if (this._state === 0) {
			this._ct--;
			this.play('stand');
			if (this._ct <= 0) this._state = 1;
		} else if (this._state === 1) {
			const dp = Util.normalized(g._player._x - this.x, g._player._y - this.y);
			dp.scaleBy(20);
			this.play('walk');
			this._tar_pos.x = this.x + Util.float_random(-80, 80) + dp.x;
			this._tar_pos.y = this.y + Util.float_random(-80, 80) + dp.y;

			const v = Util.normalized(this._tar_pos.x - this.x, this._tar_pos.y - this.y);
			this.angle = Util.pt_to_flxrotation(v.x, v.y) + 90;

			this._firect++;
			if (this._firect % 4 === 0) {
				const dv = Util.normalized(
					g._player.get_center().x + Util.float_random(-50, 50) - this.get_center().x,
					g._player.get_center().y + Util.float_random(-50, 50) - this.get_center().y
				);
				dv.scaleBy(2);
				BulletEnemy.cons(g._enemies).init(this.get_center().x, this.get_center().y, dv.x, dv.y, 600, g);
				this._red_ct = 10;
				this.color = 0xFF0000;
				FlxG.play(Resource.SFX_BULLET4);
			}

			this._state = 2;
		} else if (this._state === 2) {
			this.play('walk');
			const spd = 5;
			if (Util.pt_dist(this.x, this.y, this._tar_pos.x, this._tar_pos.y) < spd + 0.1) {
				this._state = 0;
				this._ct = 20;
			} else {
				const dv = Util.normalized(this._tar_pos.x - this.x, this._tar_pos.y - this.y);
				dv.scaleBy(spd);
				this.x += dv.x;
				this.y += dv.y;
				if (this.hit_wall()) {
					this._state = 0;
					this._ct = 20;
				}
			}
		}
	}

	_should_kill() {
		return this._health <= 0;
	}

	_do_kill(g) {
		RotateFadeParticle.cons(g._particles)
			.init(this.x + Util.float_random(-20, 20), this.y + Util.float_random(-20, 20))
			.p_set_ctspeed(0.05)
			.p_set_scale(Util.float_random(1.5, 3));
		RotateFadeParticle.cons(g._particles)
			.init(this.x + Util.float_random(-20, 20), this.y + Util.float_random(-20, 20))
			.p_set_ctspeed(0.05)
			.p_set_scale(Util.float_random(1.5, 3))
			.p_set_delay(Util.float_random(5, 10));
		RotateFadeParticle.cons(g._particles)
			.init(this.x + Util.float_random(-20, 20), this.y + Util.float_random(-20, 20))
			.p_set_ctspeed(0.05)
			.p_set_scale(Util.float_random(1.5, 3))
			.p_set_delay(Util.float_random(5, 10));

		for (let i = 0; i < 4; i++) {
			if (Util.float_random(0, SmallFollowPickup._HEALTH_SPAWN) < 1) {
				SmallFollowPickup.cons(g._pickups).init(this.get_center().x, this.get_center().y, 1, 1);
			} else {
				SmallFollowPickup.cons(g._pickups).init(this.get_center().x, this.get_center().y, 1, 0);
			}
		}
		FlxG.play(Resource.SFX_EXPLOSION);
		this.kill();
		this._kill(g);
	}

	get_center() {
		this._get_center.x = this.x + 35;
		this._get_center.y = this.y + 35;
		return this._get_center;
	}

	get_knockback_mult() {
		return 3;
	}
}
