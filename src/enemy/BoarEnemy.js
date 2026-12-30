import { FlxG } from '../flixel/FlxG.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { RotateFadeParticle } from '../particles/RotateFadeParticle.js';
import { SmallFollowPickup } from '../pickups/SmallFollowPickup.js';
import { BaseEnemy } from './BaseEnemy.js';

export class BoarEnemy extends BaseEnemy {
	static cons(g) {
		let rtv = g.getFirstAvailable(BoarEnemy);
		if (rtv == null) {
			rtv = new BoarEnemy();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Resource.BOAR, true, false, 300, 342);
		this.addAnimation('stand', [2, 3], 10);
		this.addAnimation('ready', [0, 1], 10);
		this.addAnimation('charge', [4, 5, 6], 10);
		this._hitbox.loadGraphic(Resource.BOAR_HITBOX);

		this._mode = 0;
		this._ct = 0;
	}

	track_healthbar() {
		if (this._healthbar) this._healthbar.trackParent(90, 90);
	}

	init(x, y, g) {
		this.reset(x, y);
		this._reset_common(g);
		this.set_center(x, y);

		this.play('stand');
		g._hitboxes.add(this._hitbox);
		this._max_health = 100;
		this._health = 100;
		this._mode = 0;
		this._ct = Util.float_random(100, 300);
		return this;
	}

	_update(g) {
		super._update(g);
		this._hitbox.x = this.x + 95;
		this._hitbox.y = this.y + 125;
		if (this._invuln_ct > 0) {
			this.invuln_update();
			this.color = 0xCC99FF;
			return;
		} else if (this._stun_ct > 0) {
			this.stun_update();
			this.color = 0xCC99FF;
			return;
		}
		this.color = 0xFFFFFF;
		if (this.hit_player(g)) {
			if (this._mode === 1) {
				const v = Util.normalized(
					g._player.get_center().x - this.get_center().x,
					g._player.get_center().y - this.get_center().y
				);
				v.normalize();

				const vn = v.crossProduct(Util.Z_VEC);
				vn.normalize();
				vn.scaleBy(0.75);

				v.setTo(v.x + vn.x, v.y + vn.y, 0);
				v.normalize();
				v.scaleBy(30);

				g._player.hit(v.x, v.y, 1.5, false);
				g._player.knockback(v.x, v.y, 20);
			} else {
				const v = Util.normalized(
					g._player.get_center().x - this.get_center().x,
					g._player.get_center().y - this.get_center().y
				);
				v.normalize();
				v.scaleBy(15);
				g._player.hit(v.x, v.y, 1);
				FlxG.shake(0.01, 0.15);
			}
			FlxG.shake(0.01, 0.15);
		}

		if (this._mode === 0) {
			// track
			this.angle += Util.lerp_deg(
				this.angle,
				Util.pt_to_flxrotation(
					g._player.get_center().x - this.get_center().x,
					g._player.get_center().y - this.get_center().y
				) - 90,
				0.2
			);
			this._ct--;
			if (this._ct < 30) {
				this.play('ready');
			} else {
				this.play('stand');
			}
			if (this._ct <= 0) {
				this._mode = 1;
				FlxG.shake(0.01, 0.1);
				FlxG.play(Resource.SFX_BOSS_ENTER);
			}
		} else if (this._mode === 1) {
			// charge
			this._ct++;
			if (this._ct % 10 === 0) {
				FlxG.shake(0.0075, 0.05);
			}
			this.play('charge');
			const dir = Util.flxrotation_to_pt(this.angle + 90);
			this._vx = dir.x * 8;
			this._vy = dir.y * 8;
			this.x += this._vx;
			this.y += this._vy;
			if (this.hit_wall() && this._ct > 50) {
				FlxG.shake(0.02, 0.15);
				if (this._hit_wall_bottom || this._hit_wall_top) {
					this._vy *= -1;
				}
				if (this._hit_wall_left || this._hit_wall_right) {
					this._vx *= -1;
				}
				FlxG.play(Resource.SFX_ROCKBREAK);
				FlxG.play(Resource.SFX_ROCKBREAK);
				this._mode = 2;
				this._ct = 30;
			}
		} else if (this._mode === 2) {
			// bounceback
			this.play('stand');
			this.x += this._vx;
			this.y += this._vy;
			this._vx *= 0.92;
			this._vy *= 0.92;
			this._ct--;
			if (this._ct <= 0) {
				this._mode = 0;
				this._ct = Util.float_random(100, 300);
			}
		}
	}

	_should_kill() {
		return this._health <= 0;
	}

	_do_kill(g) {
		RotateFadeParticle.cons(g._particles)
			.init(this.get_center().x + Util.float_random(-20, 20), this.get_center().y + Util.float_random(-20, 20))
			.p_set_ctspeed(0.05)
			.p_set_scale(Util.float_random(1.5, 3));
		RotateFadeParticle.cons(g._particles)
			.init(this.get_center().x + Util.float_random(-20, 20), this.get_center().y + Util.float_random(-20, 20))
			.p_set_ctspeed(0.05)
			.p_set_scale(Util.float_random(1.5, 3));
		RotateFadeParticle.cons(g._particles)
			.init(this.get_center().x + Util.float_random(-20, 20), this.get_center().y + Util.float_random(-20, 20))
			.p_set_ctspeed(0.05)
			.p_set_scale(Util.float_random(1.5, 3));

		for (let i = 0; i < 20; i++) {
			if (Util.float_random(0, SmallFollowPickup._HEALTH_SPAWN_2) < 1) {
				SmallFollowPickup.cons(g._pickups).init(this.get_center().x, this.get_center().y, 1, 1);
			} else {
				SmallFollowPickup.cons(g._pickups).init(this.get_center().x, this.get_center().y, 1, 0);
			}
		}
		FlxG.play(Resource.SFX_EXPLOSION);
		FlxG.play(Resource.SFX_EXPLOSION);
		FlxG.play(Resource.SFX_EXPLOSION);
		this.kill();
		this._kill(g);
	}

	get_center() {
		this._get_center.x = this.x + 125;
		this._get_center.y = this.y + 125;
		return this._get_center;
	}

	get_knockback_mult() {
		return 0.4;
	}

	_arrow_stun_mult() {
		return 0.05;
	}
}
