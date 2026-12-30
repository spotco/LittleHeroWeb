import { FlxG } from '../flixel/FlxG.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { Main } from '../Main.js';
import { BottomGame } from '../BottomGame.js';
import { GameWaves } from '../GameWaves.js';
import { ChatManager } from '../ChatManager.js';
import { RotateFadeParticle } from '../particles/RotateFadeParticle.js';
import { SmallFollowPickup } from '../pickups/SmallFollowPickup.js';
import { BaseEnemy } from './BaseEnemy.js';
import { BulletEnemy } from './BulletEnemy.js';
import { TinySpiderEnemy } from './TinySpiderEnemy.js';
import { BigSpiderEnemy } from './BigSpiderEnemy.js';
import { JellyEnemy } from './JellyEnemy.js';
import { BoarEnemy } from './BoarEnemy.js';
import { FireBossFistEnemy } from './FireBossFistEnemy.js';

export class FireBossEnemy extends BaseEnemy {
	static cons(g) {
		let rtv = g.getFirstAvailable(FireBossEnemy);
		if (rtv == null) {
			rtv = new FireBossEnemy();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Resource.FIREBOSS_SS, true, false, 363, 334);
		this.addAnimation('fire', [1, 2, 3], 10);
		this.addAnimation('nofire', [0], 10);
		this._hitbox.loadGraphic(Resource.FIREBOSS_HITBOX);
		this._hitbox.alpha = 0.5;

		this._mode = 0;
		this._ct = 0;
		this._fist1 = null;
		this._fist2 = null;
		this._fist3 = null;
		this._fist1_ct = 0;
		this._fist2_ct = 0;
		this._fist3_ct = 0;
		this._fire_ct = 0;
		this._theta = 0;
		this._bounce_ct = 0;
	}

	init(x, y, g) {
		this.reset(x, y);
		this._reset_common(g);
		this._mode = 0;
		this._ct = 0;
		this._fist1 = null;
		this._fist2 = null;
		this._fist3 = null;
		this._fist1_ct = 0;
		this._fist2_ct = 0;
		this._fist3_ct = 0;
		this._fire_ct = 0;
		this._theta = 0;
		this._bounce_ct = 0;

		g._bottom_game_ui.track_boss(this);
		g._hitboxes.add(this._hitbox);
		this._max_health = 3;
		if (Main.BOSS_1_HEALTH) {
			this._health = 1;
		} else {
			this._health = this._max_health;
		}
		FlxG.play(Resource.SFX_BOSS_ENTER);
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

		this.set_center(0, Util.float_random(100, 400));
		this._vx = 2;
		this._vy = 2 * (Util.float_random(0, 2) < 1 ? 1 : -1);

		this._fist1 = FireBossFistEnemy.cons(g._enemies).init(0, 0, g, this, 0);
		this._fist2 = FireBossFistEnemy.cons(g._enemies).init(0, 0, g, this, (3.14 * 2) / 3);
		this._fist3 = FireBossFistEnemy.cons(g._enemies).init(0, 0, g, this, ((3.14 * 2) / 3) * 2);

		this._mode = 0;
		return this;
	}

	fist_notify_death(fist) {
		if (fist === this._fist1) {
			this._fist1 = null;
			this._fist1_ct = 1000;
		} else if (fist === this._fist2) {
			this._fist2 = null;
			this._fist2_ct = 1000;
		} else if (fist === this._fist3) {
			this._fist3 = null;
			this._fist3_ct = 1000;
		}
	}

	alive_ct() {
		let rtv = 0;
		if (this._fist1 && this._fist1.alive) rtv++;
		if (this._fist2 && this._fist2.alive) rtv++;
		if (this._fist3 && this._fist3.alive) rtv++;
		return rtv;
	}

	_update(g) {
		super._update(g);
		this._hitbox.x = this.x + 120;
		this._hitbox.y = this.y + 100;
		this._theta += this.alive_ct() === 3 ? 0.015 : this.alive_ct() === 2 ? 0.03 : 0.05;

		if (this._invuln_ct > 0) {
			this.color = 0xCC99FF;
			this.alpha = Math.floor(this._invuln_ct / 5) % 2 === 0 ? 1 : 0.5;
			this._invuln_ct--;
			return;
		} else {
			this.color = 0xFFFFFF;
		}
		if (this._health <= 2) ChatManager._inst.set_angry();
		if (this.hit_player(g)) {
			const v = Util.normalized(
				g._player.get_center().x - this.get_center().x,
				g._player.get_center().y - this.get_center().y
			);
			v.normalize();
			v.scaleBy(35);
			g._player.hit(v.x, v.y, 1);
			FlxG.shake(0.01, 0.15);
		}
		this._fire_ct++;
		if (this._mode === 0) {
			let mod = 0;
			if (this._health === 1) {
				mod = 50;
			} else if (this._health === 2) {
				mod = 100;
			} else {
				mod = 150;
			}
			if (this._fire_ct % mod === 0) {
				let i = 0;
				while (i < 3.14 * 2) {
					const pos = this.get_center();
					const dv = Util.normalized(Math.cos(i), Math.sin(i));
					dv.scaleBy(2);
					BulletEnemy.cons(g._enemies).init(pos.x, pos.y, dv.x, dv.y, 600, g);
					i += Util.float_random(0.3, 0.7);
				}
				FlxG.play(Resource.SFX_BULLET4);
			}
			this.angle = 0;
			this.play('fire');
			if (this._fist1_ct > 0) {
				this._fist1_ct--;
				if (this._fist1_ct === 0) this._fist1 = FireBossFistEnemy.cons(g._enemies).init(0, 0, g, this, 0);
			}
			if (this._fist2_ct > 0) {
				this._fist2_ct--;
				if (this._fist2_ct === 0)
					this._fist2 = FireBossFistEnemy.cons(g._enemies).init(0, 0, g, this, (3.14 * 2) / 3);
			}
			if (this._fist3_ct > 0) {
				this._fist3_ct--;
				if (this._fist3_ct === 0)
					this._fist3 = FireBossFistEnemy.cons(g._enemies).init(0, 0, g, this, ((3.14 * 2) / 3) * 2);
			}
			const pt = Util.flxpt(this.get_center().x, this.get_center().y);
			this.set_center(pt.x + this._vx, pt.y + this._vy);
			if (this.hit_wall(100)) {
				if (this._hit_wall_top || this._hit_wall_bottom) {
					this._vy *= -1;
				}
				if (this._hit_wall_left || this._hit_wall_right) {
					this._vx *= -1;
				}
				FlxG.shake(0.01, 0.15);
				FlxG.play(Resource.SFX_ROCKBREAK);
			}
			if (this.alive_ct() === 0) {
				this._mode = 1;
				this._ct = 500;
				FlxG.play(Resource.SFX_BOSS_ENTER);
				FlxG.play(Resource.SFX_BOSS_ENTER);
				FlxG.play(Resource.SFX_BOSS_ENTER);
			}
		} else if (this._mode === 1) {
			this._ct--;
			const pt = Util.flxpt(this.get_center().x, this.get_center().y);
			this.set_center(pt.x + this._vx, pt.y + this._vy);
			if (this.hit_wall(100)) {
				if (this._hit_wall_top || this._hit_wall_bottom) {
					this._vy *= -1;
				}
				if (this._hit_wall_left || this._hit_wall_right) {
					this._vx *= -1;
				}
				FlxG.play(Resource.SFX_ROCKBREAK);
				FlxG.shake(0.01, 0.15);
			}
			this._vx *= 0.995;
			this._vy *= 0.995;
			this.play('nofire');
			this.angle += 15;
		} else if (this._mode === 2) {
			const pt = Util.flxpt(this.get_center().x, this.get_center().y);
			this.set_center(pt.x + this._vx, pt.y + this._vy);
			this.angle += 30;
			if (this.hit_wall(100)) {
				this._bounce_ct--;
				if (this._bounce_ct > 0) {
					if (this._hit_wall_top || this._hit_wall_bottom) {
						this._vy *= -1;
					}
					if (this._hit_wall_left || this._hit_wall_right) {
						this._vx *= -1;
					}
					FlxG.shake(0.01, 0.15);
					FlxG.play(Resource.SFX_ROCKBREAK);
				} else {
					this._invuln_ct = 50;
					FlxG.shake(0.03, 0.35);
					BottomGame._freeze_frame = 15;
					this._mode = 3;
					this._health--;
					FlxG.play(Resource.SFX_EXPLOSION);
					FlxG.play(Resource.SFX_EXPLOSION);
					FlxG.play(Resource.SFX_EXPLOSION);
					FlxG.play(Resource.SFX_BOSS_ENTER);
					FlxG.play(Resource.SFX_BOSS_ENTER);
					FlxG.play(Resource.SFX_BOSS_ENTER);
				}
			}
		} else if (this._mode === 3) {
			this._mode = 0;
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
			this._fist1_ct = 0;
			this._fist2_ct = 0;
			this._fist3_ct = 0;
			this._fist1 = FireBossFistEnemy.cons(g._enemies).init(0, 0, g, this, 0);
			this._fist2 = FireBossFistEnemy.cons(g._enemies).init(0, 0, g, this, (3.14 * 2) / 3);
			this._fist3 = FireBossFistEnemy.cons(g._enemies).init(0, 0, g, this, ((3.14 * 2) / 3) * 2);
			this._vx = 2 * (Util.float_random(0, 2) < 1 ? 1 : -1);
			this._vy = 2 * (Util.float_random(0, 2) < 1 ? 1 : -1);
			if (this._health === 2) {
				let _random_spot = Util.flxpt(0, 0);
				for (let i = 0; i < 3; i++) {
					_random_spot = GameWaves.random_spot_not_near_player(g);
					TinySpiderEnemy.cons(g._enemies).init(_random_spot.x, _random_spot.y, g);
				}
				for (let i = 0; i < 2; i++) {
					_random_spot = GameWaves.random_spot_not_near_player(g);
					BigSpiderEnemy.cons(g._enemies).init(_random_spot.x, _random_spot.y, g);
				}
				_random_spot = GameWaves.random_spot_not_near_player(g);
				BoarEnemy.cons(g._enemies).init(_random_spot.x, _random_spot.y, g);
			} else if (this._health === 1) {
				let _random_spot = Util.flxpt(0, 0);
				for (let i = 0; i < 4; i++) {
					_random_spot = GameWaves.random_spot_not_near_player(g);
					TinySpiderEnemy.cons(g._enemies).init(_random_spot.x, _random_spot.y, g);
				}
				for (let i = 0; i < 1; i++) {
					_random_spot = GameWaves.random_spot_not_near_player(g);
					BigSpiderEnemy.cons(g._enemies).init(_random_spot.x, _random_spot.y, g);
				}
				for (let i = 0; i < 1; i++) {
					_random_spot = GameWaves.random_spot_not_near_player(g);
					JellyEnemy.cons(g._enemies).init(_random_spot.x, _random_spot.y, g);
				}
				_random_spot = GameWaves.random_spot_not_near_player(g);
				BoarEnemy.cons(g._enemies).init(_random_spot.x, _random_spot.y, g);
			}
		}
	}

	_hit(g, bow = false) {
		if (!bow && this._mode === 1) {
			const v = Util.normalized(
				g._player.get_center().x - this.get_center().x,
				g._player.get_center().y - this.get_center().y
			);
			v.normalize();
			v.scaleBy(13);
			g._player.knockback(v.x, v.y, 25);

			v.scaleBy(-1);
			const dv = Util.normalized(v.x, v.y);
			dv.scaleBy(15 * this.get_knockback_mult());
			this._vx = dv.x;
			this._vy = dv.y;
			this._mode = 2;
			if (this._health > 1) {
				this._bounce_ct = 10;
			} else {
				this._bounce_ct = 15;
			}
		} else if (!bow) {
			const v = Util.normalized(
				g._player.get_center().x - this.get_center().x,
				g._player.get_center().y - this.get_center().y
			);
			v.normalize();
			v.scaleBy(13);
			g._player.knockback(v.x, v.y, 25);
		}
	}

	_knockback(dx, dy, invuln_ct, knockback = 14, stun_ct = 0) {}

	_should_kill() {
		return this._health <= 0;
	}

	_do_kill(g) {
		this._health = 0;
		FlxG.play(Resource.SFX_EXPLOSION);
		for (let ii = 0; ii < this.frameWidth; ii += Util.float_random(5, 20)) {
			RotateFadeParticle.cons(g._particles)
				.init(this.x + Util.float_random(-20, 20) + ii, this.y + Util.float_random(0, 156))
				.p_set_ctspeed(0.05)
				.p_set_scale(Util.float_random(1, 4))
				.p_set_delay(Util.float_random(0, 40));
		}

		for (let j = 0; j < 150; j++) {
			SmallFollowPickup.cons(g._pickups).init(
				this.get_center().x + Util.float_random(-150, 150),
				this.get_center().y + Util.float_random(-150, 150),
				3
			);
		}
		for (const enem of g._enemies.members) {
			if (enem && enem.alive) enem._health = 0;
		}
		FlxG.shake(0.1, 3);
		BottomGame._freeze_frame = 10;
		this.kill();
		this._kill(g);
		g.boss_defeated();
	}

	get_center() {
		this._get_center.x = this.x + 170;
		this._get_center.y = this.y + 160;
		return this._get_center;
	}

	get_knockback_mult() {
		return this._mode === 1 ? 2 : 0;
	}

	_arrow_damage_mult() {
		return 0;
	}

	_sword_damage_mult() {
		return 0;
	}
}
