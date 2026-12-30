import { FlxG } from '../flixel/FlxG.js';
import { FlxSprite } from '../flixel/FlxSprite.js';
import { FlxBar } from '../flixel/FlxBar.js';
import { FlxCollision } from '../flixel/FlxCollision.js';
import { FlxPoint } from '../flixel/FlxPoint.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { GameStats } from '../GameStats.js';
import { BottomGame } from '../BottomGame.js';

export class BaseEnemy extends FlxSprite {
	constructor() {
		super();
		this._hitbox = new FlxSprite();
		this._healthbar = null;

		this._max_health = 1;
		this._health = 1;

		this._get_center = new FlxPoint();

		this._vx = 0;
		this._vy = 0;
		this._invuln_ct = 0;
		this._stun_ct = 0;

		this._hit_wall_top = false;
		this._hit_wall_bottom = false;
		this._hit_wall_left = false;
		this._hit_wall_right = false;
	}

	_reset_common(g = null) {
		if (this._healthbar != null && g != null) {
			g._healthbars.remove(this._healthbar);
		}
		this._healthbar = null;
		this._vx = 0;
		this._vy = 0;
		this._invuln_ct = 0;
		this._stun_ct = 0;
		this._hit_wall_top = false;
		this._hit_wall_bottom = false;
		this._hit_wall_left = false;
		this._hit_wall_right = false;
		this.angle = 0;
		this.alpha = 1;
		this.color = 0xFFFFFF;
	}

	get_knockback_mult() {
		return 1;
	}

	hit_player(g) {
		return (
			g._player._invuln_ct <= 0 &&
			g._player._knockback_ct <= 0 &&
			!g._player._sword._sword_invuln &&
			FlxCollision.pixelPerfectCheck(this._hitbox, g._player._body)
		);
	}

	_update(g) {
		this.track_healthbar();
	}

	_should_kill() {
		return false;
	}

	_do_kill(g) {}

	_hit(g, bow = false) {
		if (this._health > 0 && this._healthbar == null) {
			this._healthbar = new FlxBar(0, 0, FlxBar.FILL_LEFT_TO_RIGHT, 30, 4, this, '_health', 0, this._max_health);
			g._healthbars.add(this._healthbar);
		}
	}

	_kill(g) {
		if (this._healthbar != null) {
			g._healthbars.remove(this._healthbar);
			this._healthbar = null;
		}
		FlxG.shake(0.01, 0.1);
		BottomGame._freeze_frame = 6;
	}

	track_healthbar() {
		if (this._healthbar) this._healthbar.trackParent(0, 0);
	}

	get_center() {
		this._get_center.x = this.x;
		this._get_center.y = this.y;
		return this._get_center;
	}

	set_center(x, y) {
		this.get_center();
		const off_x = this._get_center.x - this.x;
		const off_y = this._get_center.y - this.y;
		this.set_position(x - off_x, y - off_y);
	}

	invuln_update() {
		this.x += this._vx;
		this.y += this._vy;
		if (this.hit_wall(10)) {
			this._health -= GameStats._knockback_damage;
			this._vx = 0;
			this._vy = 0;
			this._invuln_ct = 0;
			this.alpha = 1;
			FlxG.shake(0.01, 0.15);
			BottomGame._freeze_frame = 6;
			FlxG.play(Resource.SFX_ROCKBREAK);
		} else {
			this._vx *= 0.96;
			this._vy *= 0.96;
			this._invuln_ct--;
			this.alpha = Math.floor(this._invuln_ct / 5) % 2 === 0 ? 1 : 0.5;
		}
	}

	stun_update() {
		this._stun_ct--;
	}

	hit_wall(buffer = 0) {
		let rtv = false;
		this._hit_wall_bottom = false;
		this._hit_wall_left = false;
		this._hit_wall_right = false;
		this._hit_wall_top = false;
		if (this.get_center().x < buffer) {
			this.set_center(buffer, this.get_center().y);
			this._hit_wall_left = true;
			rtv = true;
		}
		if (this.get_center().x > Util.WID - buffer) {
			this.set_center(Util.WID - buffer, this.get_center().y);
			this._hit_wall_right = true;
			rtv = true;
		}
		if (this.get_center().y < buffer) {
			this.set_center(this.get_center().x, buffer);
			this._hit_wall_top = true;
			rtv = true;
		}
		if (this.get_center().y > Util.HEI - buffer) {
			this.set_center(this.get_center().x, Util.HEI - buffer);
			this._hit_wall_bottom = true;
			rtv = true;
		}
		return rtv;
	}

	_knockback(dx, dy, invuln_ct, knockback = 14, stun_ct = 0) {
		const dv = Util.normalized(dx, dy);
		dv.scaleBy(knockback * this.get_knockback_mult());
		this._vx = dv.x;
		this._vy = dv.y;
		this._invuln_ct = invuln_ct;
		this._stun_ct = stun_ct;
	}

	_arrow_stun_mult() {
		return 1;
	}

	_arrow_damage_mult() {
		return 1;
	}

	_sword_damage_mult() {
		return 1;
	}
}
