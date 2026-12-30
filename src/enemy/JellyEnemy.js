import { FlxG } from '../flixel/FlxG.js';
import { FlxPoint } from '../flixel/FlxPoint.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { RotateFadeParticle } from '../particles/RotateFadeParticle.js';
import { SmallFollowPickup } from '../pickups/SmallFollowPickup.js';
import { BaseEnemy } from './BaseEnemy.js';
import { BulletEnemy } from './BulletEnemy.js';

export class JellyEnemy extends BaseEnemy {
	static cons(g) {
		let rtv = g.getFirstAvailable(JellyEnemy);
		if (rtv == null) {
			rtv = new JellyEnemy();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Resource.BLOB_SS, true, false, 100, 100);
		this.addAnimation('walk', [0, 1, 2, 3, 4, 5, 6], 10);
		this.addAnimation('stand', [0], 0);
		this._hitbox.loadGraphic(Resource.BLOB_HITBOX);

		this._xdir = 1;
		this._tar = new FlxPoint();
		this._delay = 0;
		this._red_ct = 0;
	}

	track_healthbar() {
		if (this._healthbar) this._healthbar.trackParent(30, 0);
	}

	init(x, y, g) {
		this.reset(x, y);
		this._reset_common(g);
		this._xdir = 1;
		this._delay = 0;
		this._red_ct = 0;
		this.set_tar(g);
		this.play('walk');
		g._hitboxes.add(this._hitbox);
		this._max_health = 36;
		this._health = 36;
		return this;
	}

	_update(g) {
		super._update(g);
		this._hitbox.x = this.x + 25;
		this._hitbox.y = this.y + 25;
		if (this._invuln_ct > 0) {
			this.set_tar(g);
			this.invuln_update();
			this.color = 0xCC99FF;
			return;
		} else if (this._stun_ct > 0) {
			this.set_tar(g);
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

		if (this._delay > 0) {
			this._delay--;

			if (this._delay <= 0) {
				this.set_tar(g);

				if (Util.pt_dist(this.get_center().x, this.get_center().y, g._player._x, g._player._y) > 40) {
					let i = 0.0;
					while (i < 3.14 * 2) {
						const dv = Util.normalized(Math.cos(i), Math.sin(i));
						dv.scaleBy(2);
						BulletEnemy.cons(g._enemies).init(this.get_center().x, this.get_center().y, dv.x, dv.y, 600, g);
						i += 0.785;
					}
					FlxG.play(Resource.SFX_BULLET4);
					this.color = 0xFF0000;
					this._red_ct = 10;
				}
			}
		} else if (Util.pt_dist(this.get_center().x, this.get_center().y, this._tar.x, this._tar.y) < 2) {
			this._delay = Util.float_random(10, 40);
			this.play('stand');
		} else {
			const p = Util.drp_pos(Util.flxpt(this.get_center().x, this.get_center().y), this._tar, 60);
			this.set_center(p.x, p.y);
			this.play('walk');
		}
	}

	set_tar(g) {
		let brk = 0;
		while (brk < 10) {
			brk++;
			const v = Util.normalized(
				g._player.get_center().x - this.get_center().x,
				g._player.get_center().y - this.get_center().y
			);
			v.normalize();
			v.x += Util.float_random(-1.5, 1.5);
			v.y += Util.float_random(-1.5, 1.5);
			v.normalize();

			v.scaleBy(Util.float_random(40, 60));
			this._tar.x = this.get_center().x + v.x;
			this._tar.y = this.get_center().y + v.y;
			if (this._tar.x > 0 && this._tar.x < Util.WID && this._tar.y > 0 && this._tar.y < Util.HEI) {
				return true;
			}
		}
		return false;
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

		for (let i = 0; i < 8; i++) {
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
		return 1;
	}
}
