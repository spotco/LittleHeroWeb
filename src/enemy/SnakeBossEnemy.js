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

export class SnakeBossEnemy extends BaseEnemy {
	static cons(g) {
		let rtv = g.getFirstAvailable(SnakeBossEnemy);
		if (rtv == null) {
			rtv = new SnakeBossEnemy();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this.loadGraphic(Resource.SNAKE_BOSS_SS, true, false, 1342, 156);
		this.addAnimation('walk_left', [9, 8, 7, 6, 5], 10);
		this.addAnimation('walk_right', [4, 3, 2, 1, 0], 10);
		this.addAnimation('walk_left_slow', [9, 8, 7, 6, 5], 2);
		this.addAnimation('walk_right_slow', [4, 3, 2, 1, 0], 2);
		this.setOriginToCorner();
		this._hitbox.loadGraphic(Resource.SNAKE_BOSS_HITBOX);
		FlxG.play(Resource.SFX_BOSS_ENTER);
		FlxG.play(Resource.SFX_BOSS_ENTER);
		FlxG.play(Resource.SFX_BOSS_ENTER);

		this._side = 0; // 0-right_to_left, 1-left_to_right
		this._arrows_to_stun = 0;
		this._pass_stunned = false;
		this._ct = 0;
		this._fire_ct = 0;
	}

	init(x, y, g) {
		this.reset(x, y);
		this._reset_common(g);
		this._ct = 0;
		this._fire_ct = 0;
		if (Util.float_random(0, 2) < 1) {
			this.start_left_to_right();
		} else {
			this.start_right_to_left();
		}
		g._bottom_game_ui.track_boss(this);
		g._hitboxes.add(this._hitbox);
		this._max_health = 50;
		if (Main.BOSS_1_HEALTH) {
			this._health = 1;
		} else {
			this._health = this._max_health;
		}

		return this;
	}

	start_right_to_left() {
		this._side = 0;
		this.play('walk_left');
		this.x = 1100;
		this.y = Util.float_random(0, 2) < 1 ? Util.float_random(100, 200) : Util.float_random(300, 400);
		this._arrows_to_stun = 5;
		this._pass_stunned = false;
		FlxG.play(Resource.SFX_BOSS_ENTER);
		FlxG.play(Resource.SFX_BOSS_ENTER);
		FlxG.play(Resource.SFX_BOSS_ENTER);
	}

	start_left_to_right() {
		this._side = 1;
		this.play('walk_right');
		this.x = -100 - this.frameWidth;
		this.y = Util.float_random(0, 2) < 1 ? Util.float_random(100, 200) : Util.float_random(300, 400);
		this._arrows_to_stun = 5;
		this._pass_stunned = false;
		FlxG.play(Resource.SFX_BOSS_ENTER);
		FlxG.play(Resource.SFX_BOSS_ENTER);
		FlxG.play(Resource.SFX_BOSS_ENTER);
	}

	walk_anim() {
		if (this._side === 0) {
			this.play('walk_left');
		} else {
			this.play('walk_right');
		}
	}

	stand_anim() {
		if (this._side === 0) {
			this.play('walk_left_slow');
		} else {
			this.play('walk_right_slow');
		}
	}

	_update(g) {
		super._update(g);
		this._hitbox.x = this.x;
		this._hitbox.y = this.y + 25;

		if (this._health <= this._max_health / 2) ChatManager._inst.set_angry();

		if (this._invuln_ct > 0) {
			this.alpha = Math.floor(this._invuln_ct / 5) % 2 === 0 ? 1 : 0.5;
			this._invuln_ct--;
			this.color = 0xCC99FF;
			this.stand_anim();
			return;
		} else if (this._stun_ct > 0) {
			this._stun_ct--;
			this.alpha = 1;
			this.color = 0xCC99FF;
			this.stand_anim();

			if (this._side === 0) {
				this.x -= 2;
				if (this.x < -200 - this.frameWidth) {
					this.start_left_to_right();
				}
			} else {
				this.x += 2;
				if (this.x > 1200) {
					this.start_right_to_left();
				}
			}

			return;
		} else {
			this.walk_anim();

			this._ct++;
			if (this._pass_stunned) {
				this.color = 0xFFAAAA;
			} else {
				this.color = 0xFFFFFF;
			}
		}

		if (this.hit_player(g)) {
			const v = Util.normalized(0, g._player.get_center().y - this.get_center().y);
			v.normalize();
			v.scaleBy(15);
			g._player.hit(v.x, v.y, 1);
			FlxG.shake(0.01, 0.15);
		}

		if (this._side === 0) {
			this.x -= 8;
			if (this.x < -200 - this.frameWidth) {
				this.start_left_to_right();
			}
		} else {
			this.x += 8;
			if (this.x > 1200) {
				this.start_right_to_left();
			}
		}

		this._fire_ct++;
		if (this._fire_ct % 40 === 0) {
			let i = 0.0;
			const pos = Util.flxpt(this.x, this.y);
			if (this._side === 0) {
				pos.x += 132;
				pos.y += 80;
			} else {
				pos.x += 1245;
				pos.y += 80;
			}
			while (i < 3.14 * 2) {
				const dv = Util.normalized(Math.cos(i), Math.sin(i));
				dv.scaleBy(2);
				BulletEnemy.cons(g._enemies).init(pos.x, pos.y, dv.x, dv.y, 600, g);
				i += Util.float_random(0.8, 1.2);
			}
			FlxG.play(Resource.SFX_BULLET4);
		}

		if (Util.float_random(0, 200) < 1 && Util.alive_ct(g) < 4) {
			const random_spot = GameWaves.random_spot_not_near_player(g);
			TinySpiderEnemy.cons(g._enemies).init(random_spot.x, random_spot.y, g);
		}
	}

	_hit(g, bow = false) {
		this._arrows_to_stun--;
		if (this._pass_stunned && !bow) {
			this._stun_ct -= 70;
		}
		if (this._arrows_to_stun <= 0 && !this._pass_stunned) {
			this._pass_stunned = true;
			this._stun_ct = 80;
		}
	}

	_knockback(dx, dy, invuln_ct, knockback = 14, stun_ct = 0) {
		if (this._stun_ct > 0) {
			this._invuln_ct = invuln_ct;
		}
	}

	_should_kill() {
		return this._health <= 0;
	}

	_do_kill(g) {
		for (let ii = 0; ii < this.frameWidth; ii += Util.float_random(5, 20)) {
			RotateFadeParticle.cons(g._particles)
				.init(this.x + Util.float_random(-20, 20) + ii, this.y + Util.float_random(0, 156))
				.p_set_ctspeed(0.05)
				.p_set_scale(Util.float_random(1, 4))
				.p_set_delay(Util.float_random(0, 40));
		}

		for (let j = 0; j < 150; j++) {
			SmallFollowPickup.cons(g._pickups).init(
				Util.float_random(0, Util.WID),
				this.y + 40 + Util.float_random(-100, 100),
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
		this._get_center.x = this.x;
		this._get_center.y = this.y + 40;
		return this._get_center;
	}

	get_knockback_mult() {
		return 0;
	}

	_arrow_damage_mult() {
		return this._stun_ct > 0 ? 0.2 : 0.025;
	}

	_sword_damage_mult() {
		return this._stun_ct > 0 ? 0.6 : 0;
	}
}
