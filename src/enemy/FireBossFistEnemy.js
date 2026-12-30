import { FlxG } from '../flixel/FlxG.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { GameStats } from '../GameStats.js';
import { RotateFadeParticle } from '../particles/RotateFadeParticle.js';
import { BaseEnemy } from './BaseEnemy.js';

export class FireBossFistEnemy extends BaseEnemy {
	static cons(g) {
		let rtv = g.getFirstAvailable(FireBossFistEnemy);
		if (rtv == null) {
			rtv = new FireBossFistEnemy();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Resource.FIREBOSS_FIST, true, false, 113, 250);
		this.addAnimation('play', [0, 1, 2], 10);
		this.play('play');
		this._hitbox.loadGraphic(Resource.FIREBOSS_FIST_HITBOX);

		this._follow = null;
		this._offset = 0;
		this._initial = 0;
	}

	init(x, y, g, follow, offset) {
		this.reset(x, y);
		this._reset_common(g);
		this.play('play');
		g._hitboxes.add(this._hitbox);
		this._max_health = 35;
		if (GameStats._boss_1_health) {
			this._health = 1;
		} else {
			this._health = this._max_health;
		}

		this._follow = follow;
		this._offset = offset;

		this._initial = 3;
		return this;
	}

	track_healthbar() {
		if (this._healthbar) this._healthbar.trackParent(30, 60);
	}

	_update(g) {
		super._update(g);
		this._hitbox.x = this.x + this.frameWidth / 2 - this._hitbox.frameWidth / 2;
		this._hitbox.y = this.y + this.frameHeight / 2 - this._hitbox.frameHeight / 2;

		if (this._follow != null) {
			this.set_center(
				this._follow.get_center().x + Math.cos(this._follow._theta + this._offset) * 150,
				this._follow.get_center().y + Math.sin(this._follow._theta + this._offset) * 150
			);
			this.angle = Util.pt_to_flxrotation(
				-Math.sin(this._follow._theta + this._offset - 3.14 / 2),
				Math.cos(this._follow._theta + this._offset - 3.14 / 2)
			);
		}

		if (this._initial > 0) {
			this._initial--;
			if (this._initial === 0) {
				RotateFadeParticle.cons(g._particles)
					.init(this.get_center().x + Util.float_random(-20, 20), this.get_center().y + Util.float_random(-20, 20))
					.p_set_ctspeed(0.05)
					.p_set_scale(Util.float_random(1.5, 3));
				RotateFadeParticle.cons(g._particles)
					.init(this.get_center().x + Util.float_random(-20, 20), this.get_center().y + Util.float_random(-20, 20))
					.p_set_ctspeed(0.05)
					.p_set_scale(Util.float_random(1.5, 3))
					.p_set_delay(Util.float_random(1, 2));
				RotateFadeParticle.cons(g._particles)
					.init(this.get_center().x + Util.float_random(-20, 20), this.get_center().y + Util.float_random(-20, 20))
					.p_set_ctspeed(0.05)
					.p_set_scale(Util.float_random(1.5, 3))
					.p_set_delay(Util.float_random(1, 4));
				RotateFadeParticle.cons(g._particles)
					.init(this.get_center().x + Util.float_random(-20, 20), this.get_center().y + Util.float_random(-20, 20))
					.p_set_ctspeed(0.05)
					.p_set_scale(Util.float_random(1.5, 3))
					.p_set_delay(Util.float_random(1, 4));
			}
		}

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
			const v = Util.normalized(
				g._player.get_center().x - this.get_center().x,
				g._player.get_center().y - this.get_center().y
			);
			v.normalize();
			v.scaleBy(15);
			g._player.hit(v.x, v.y, 1);
			FlxG.shake(0.01, 0.15);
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

		if (this._follow != null) {
			this._follow.fist_notify_death(this);
			this._follow = null;
		}

		this.kill();
		this._kill(g);
	}

	_knockback(dx, dy, invuln_ct, knockback = 14, stun_ct = 0) {
		const dv = Util.normalized(dx, dy);
		dv.scaleBy(knockback * this.get_knockback_mult());
		this._vx = dv.x;
		this._vy = dv.y;
		this._invuln_ct = Math.min(5, invuln_ct);
		this._stun_ct = Math.min(5, stun_ct);
	}

	get_center() {
		this._get_center.x = this._hitbox.x + 32;
		this._get_center.y = this._hitbox.y + 29;
		return this._get_center;
	}

	get_knockback_mult() {
		return 1;
	}

	_sword_damage_mult() {
		return 3;
	}
}
