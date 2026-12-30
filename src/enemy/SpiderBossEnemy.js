import { FlxG } from '../flixel/FlxG.js';
import { FlxSprite } from '../flixel/FlxSprite.js';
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

export class SpiderBossEnemy extends BaseEnemy {
	static cons(g) {
		let rtv = g.getFirstAvailable(SpiderBossEnemy);
		if (rtv == null) {
			rtv = new SpiderBossEnemy();
			g.add(rtv);
		}
		return rtv;
	}

	constructor() {
		super();
		this._butt_hitbox = new FlxSprite();
		this._body_hitbox = new FlxSprite();

		this.loadGraphic(Resource.SPIDER_BOSS_SS, true, false, 369, 313);
		this.addAnimation('walk', [1, 2], 10);
		this.addAnimation('stand', [0], 10);
		this._butt_hitbox.loadGraphic(Resource.SPIDER_BOSS_HITBOX);
		this._body_hitbox.loadGraphic(Resource.SPIDER_BOSS_BODY_HITBOX);

		this._hitbox = this._body_hitbox;

		this._spawned_count = 0;
		this._ct = 0;
		this._mode = 0;
		this._side = 0; // 0-right, 1-left
		this._tar_x = 0;
		this._tar_angle = 0;
		this._red_ct = 0;
		this._firect = 0;
		this._vuln_sword = false;
	}

	init(x, y, g) {
		this.reset(x, y);
		this._reset_common(g);
		this._hitbox = this._body_hitbox;
		this._spawned_count = 0;
		this._ct = 0;
		this._mode = 0;
		this._tar_x = 0;
		this._tar_angle = 0;
		this._red_ct = 0;
		this._firect = 0;
		this._vuln_sword = false;

		g._hitboxes.add(this._butt_hitbox);
		this.play('stand');
		this._max_health = 80;
		if (Main.BOSS_1_HEALTH) {
			this._health = 1;
		} else {
			this._health = this._max_health;
		}
		g._bottom_game_ui.track_boss(this);
		this._side = Util.float_random(0, 2) < 1 ? 1 : 0;
		this.pick_side();
		FlxG.play(Resource.SFX_BOSS_ENTER);
		FlxG.play(Resource.SFX_BOSS_ENTER);
		FlxG.play(Resource.SFX_BOSS_ENTER);
		return this;
	}

	pick_side() {
		FlxG.shake(0.01, 0.15);
		this._spawned_count = 0;
		FlxG.play(Resource.SFX_BOSS_ENTER);
		FlxG.play(Resource.SFX_BOSS_ENTER);
		FlxG.play(Resource.SFX_BOSS_ENTER);
		if (this._side === 0) {
			// right
			this._side = 1;
			this._tar_x = Util.WID - 100;
			this.set_center(Util.WID + 200, Util.float_random(150, 350));
			this.angle = 90;
			this._tar_angle = -90;
			this._mode = 0;
		} else {
			// left
			this._side = 0;
			this.set_center(-200, Util.float_random(150, 350));
			this._tar_x = 0;
			this.angle = -90;
			this._tar_angle = 90;
			this._mode = 0;
		}
	}

	_update(g) {
		super._update(g);

		if (this._health <= this._max_health / 2) ChatManager._inst.set_angry();

		this._butt_hitbox.x = this.x + 125 + Math.cos((this.angle - 90) * Util.DEG_TO_RAD) * 130;
		this._butt_hitbox.y = this.y + 90 + Math.sin((this.angle - 90) * Util.DEG_TO_RAD) * 160;
		this._body_hitbox.x = this.x + 40;
		this._body_hitbox.y = this.y + 40;

		if (this._invuln_ct > 0) {
			this.alpha = Math.floor(this._invuln_ct / 5) % 2 === 0 ? 1 : 0.5;
			this._invuln_ct--;
			this.color = 0xCC99FF;
			return;
		} else if (this._stun_ct > 0) {
			this._stun_ct--;
			this.color = 0xCC99FF;
			return;
		} else {
			this._red_ct--;
			if (this._red_ct <= 0) this.color = 0xFFFFFF;
		}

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

		if (this._mode === 0) {
			// in
			const cy = this.get_center().y;
			this.set_center(Util.drp(this.get_center().x, this._tar_x, 20), cy);
			if (Util.pt_dist(this.get_center().x, this.get_center().y, this._tar_x, this.get_center().y) < 5) {
				this._mode = 1;
				this._ct = 100;
			}
			this.play('walk');
			this._hitbox = this._body_hitbox;
		} else if (this._mode === 1) {
			// spit spider
			this.play('walk');
			this._ct--;
			let mod = 50;
			let pct = 4;
			if (this._health / this._max_health < 0.25) {
				mod = 33;
				pct = 3;
			} else if (this._health / this._max_health < 0.5) {
				mod = 40;
				pct = 4;
			} else if (this._health / this._max_health < 0.75) {
				mod = 50;
				pct = 5;
			} else {
				mod = 50;
				pct = 6;
			}

			if (this._ct % mod === 0 && Util.alive_ct(g) < 8) {
				const random_spot = GameWaves.random_spot_not_near_player(g);
				if (Util.float_random(0, pct) < 1) {
					BigSpiderEnemy.cons(g._enemies).init(random_spot.x, random_spot.y, g);
				} else {
					TinySpiderEnemy.cons(g._enemies).init(random_spot.x, random_spot.y, g);
				}
			}
			if (this._ct <= 0) {
				this._mode = 2;
				this._ct = 70;
				FlxG.shake(0.01, 0.15);
				this._vuln_sword = true;
				this._firect = 0;
			}
			this._hitbox = this._body_hitbox;
		} else if (this._mode === 2) {
			// turn
			this.angle += Util.lerp_deg(this.angle, this._tar_angle, 0.1);
			this._ct--;
			if (this._ct === 15) {
				this.color = 0xFF0000;
				this._red_ct = 10;
			}
			if (this._ct <= 0) {
				this._mode = 3;
				this._ct = 200;
			}
			this._hitbox = this._butt_hitbox;
		} else if (this._mode === 3) {
			// spit bullet
			this.angle = this._tar_angle;
			this._hitbox = this._butt_hitbox;
			this._ct--;
			if (this._ct === 50) {
				this.color = 0xFF0000;
				this._red_ct = 10;
			}
			if (this._ct === 195 || this._ct === 180 || this._ct === 20 || this._ct === 5) {
				this._firect++;
				let i = 0;
				while (i < 3.14 * 2) {
					const pos = Util.flxpt(this._butt_hitbox.x + 45, this._butt_hitbox.y + 60);
					const dv = Util.normalized(Math.cos(i), Math.sin(i));
					dv.scaleBy(2);
					BulletEnemy.cons(g._enemies).init(pos.x, pos.y, dv.x, dv.y, 600, g);
					i += Util.float_random(0.3, 0.7);
				}
				FlxG.play(Resource.SFX_BULLET4);
				this.color = 0xFF0000;
				this._red_ct = 10;
			}
			if (this._ct <= 0) {
				this._mode = 4;
				FlxG.shake(0.01, 0.15);
				if (this._side === 0) {
					this._tar_x = this._tar_x - 300;
				} else {
					this._tar_x = this._tar_x + 300;
				}
			}
		} else if (this._mode === 4) {
			this._ct++;
			if (this._ct % 25 === 0 && this._firect < 4) {
				this._firect++;
				let i = 0;
				while (i < 3.14 * 2) {
					const pos = Util.flxpt(this._butt_hitbox.x + 45, this._butt_hitbox.y + 60);
					const dv = Util.normalized(Math.cos(i), Math.sin(i));
					dv.scaleBy(2);
					BulletEnemy.cons(g._enemies).init(pos.x, pos.y, dv.x, dv.y, 600, g);
					i += Util.float_random(0.3, 0.7);
				}
				FlxG.play(Resource.SFX_BULLET4);
				this.color = 0xFF0000;
				this._red_ct = 10;
			}
			this._hitbox = this._butt_hitbox;
			const cy = this.get_center().y;
			this.set_center(Util.drp(this.get_center().x, this._tar_x, 20), cy);
			if (Util.pt_dist(this.get_center().x, this.get_center().y, this._tar_x, this.get_center().y) < 5) {
				this.pick_side();
			}
		}
	}

	_hit(g, bow = false) {
		if (!bow) {
			const v = Util.normalized(
				g._player.get_center().x - this.get_center().x,
				g._player.get_center().y - this.get_center().y
			);
			v.normalize();
			v.scaleBy(7);
			g._player.knockback(v.x, v.y, 25);
			if (this._mode === 3) {
				this._ct = 0;
			} else if (this._mode === 2) {
				this._mode = 3;
				this._ct = 6;
			}
		}
	}

	_knockback(dx, dy, invuln_ct, knockback = 14, stun_ct = 0) {
		if (this._mode === 2 || this._mode === 3 || this._mode === 4) {
			this._invuln_ct = Math.min(5, invuln_ct);
		}
	}

	get_knockback_mult() {
		return 0;
	}

	_arrow_damage_mult() {
		return this._mode === 2 || this._mode === 3 || this._mode === 4 ? 0.15 : 0;
	}

	_sword_damage_mult() {
		if ((this._mode === 2 || this._mode === 3 || this._mode === 4) && this._vuln_sword) {
			this._vuln_sword = false;
			return 1;
		} else {
			return 0;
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
				this.get_center().x + Util.float_random(-150, 150),
				this.get_center().y + Util.float_random(-150, 150),
				3
			);
		}
		for (const enem of g._enemies.members) {
			if (enem && enem.alive) enem._health = 0;
		}
		FlxG.play(Resource.SFX_EXPLOSION);
		FlxG.shake(0.1, 3);
		BottomGame._freeze_frame = 10;
		this.kill();
		this._kill(g);
		g.boss_defeated();
	}

	get_center() {
		this._get_center.x = this.x + 125;
		this._get_center.y = this.y + 90;
		return this._get_center;
	}
}
