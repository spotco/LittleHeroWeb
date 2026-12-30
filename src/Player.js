import { FlxG } from './flixel/FlxG.js';
import { FlxGroup } from './flixel/FlxGroup.js';
import { FlxSprite } from './flixel/FlxSprite.js';
import { FlxPoint, Vector3D } from './flixel/FlxPoint.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { GameStats } from './GameStats.js';

export class Player extends FlxGroup {
    constructor() {
        super();
        this._body = new FlxSprite();
        this._arrowretic = null;
        this._crossbow = null;
        this._sword = null;

        this._x = Util.WID / 2;
        this._y = Util.HEI / 2;
        this._vx = 0;
        this._vy = 0;
        this._angle = 0.0;

        this._player_facing = new Vector3D(1, 0, 0);
        this._tar_ang = 0;
        this._mov = new Vector3D();
        this._control_vec = new Vector3D();
        this._get_center = new FlxPoint();

        this._invuln_ct = 0;
        this._knockback_ct = 0;
        this._knockback = new FlxPoint(0, 0);

        this._body.loadGraphic(Resource.PLAYER_SS, true, false, 32, 49);
        this._body.addAnimation("walk", [0, 1, 2, 3, 4, 5, 6], 15);
        this._body.addAnimation("stand", [3], 10);
        this._body.play("walk");
        this.add(this._body);
        this.update_position();
    }

    update_position() {
        this._body.x = this._x;
        this._body.y = this._y;
    }

    rotate_to(tar_ang) {
        this._tar_ang = tar_ang + 90;
    }

    _update(g) {
        if (this._invuln_ct > 0) {
            this._invuln_ct--;
            this._vx *= 0.8;
            this._vy *= 0.8;
            this.update_position();
            this.player_control(1, true);
            this._body.alpha = Math.floor(this._invuln_ct / 5) % 2 === 0 ? 1 : 0.5;
            this._body.color = 0xFF0000;
            return;
        } else if (this._knockback_ct > 0) {
            this._knockback_ct--;
            this._body.color = 0xFFFFFF;
            this._body.alpha = 1;
            this._x += this._knockback.x;
            this._y += this._knockback.y;
            this._knockback.x *= 0.93;
            this._knockback.y *= 0.93;
            this.update_position();
            return;
        } else {
            this._body.color = 0xFFFFFF;
            this._body.alpha = 1;
        }

        let facing_x = 0.0;
        let facing_y = 0.0;
        this.get_center();
        if (FlxG.mouse.x !== this._get_center.x && FlxG.mouse.y !== this._get_center.y) {
            const spawn = this._get_center;
            const v = Util.normalized(FlxG.mouse.x - spawn.x, FlxG.mouse.y - spawn.y);
            facing_x = -v.x;
            facing_y = -v.y;
        }

        if (facing_x !== 0 || facing_y !== 0) {
            this.rotate_to(Util.pt_to_flxrotation(facing_x, facing_y));
        }

        this._angle += Util.lerp_deg(this._angle, this._tar_ang, 0.2);
        this._body.angle = this._angle;

        this.player_control();
        this.update_position();
    }

    player_control(scf = 5, add = false) {
        this._control_vec.x = 0;
        this._control_vec.y = 0;
        let hasKeyInput = false;
        if (Util.is_key(Util.MOVE_LEFT)) {
            this._control_vec.x = -1;
            hasKeyInput = true;
        }
        if (Util.is_key(Util.MOVE_RIGHT)) {
            this._control_vec.x = 1;
            hasKeyInput = true;
        }
        if (Util.is_key(Util.MOVE_UP)) {
            this._control_vec.y = -1;
            hasKeyInput = true;
        }
        if (Util.is_key(Util.MOVE_DOWN)) {
            this._control_vec.y = 1;
            hasKeyInput = true;
        }

        if (Util.TOUCH.joyActive && (Util.TOUCH.moveX !== 0 || Util.TOUCH.moveY !== 0)) {
            this._control_vec.x += Util.TOUCH.moveX;
            this._control_vec.y += Util.TOUCH.moveY;
        }

        const len = this._control_vec.length;
        if (len !== 0) {
            if (hasKeyInput || len > 1) {
                this._control_vec.normalize();
            }
            this._control_vec.scaleBy(scf);
            if (add) {
                this._vx += this._control_vec.x;
                this._vy += this._control_vec.y;
            } else {
                this._vx = this._control_vec.x;
                this._vy = this._control_vec.y;
            }
            this._body.play("walk");
        } else {
            this._vx *= 0.5;
            this._vy *= 0.5;
            this._body.play("stand");
        }

        this._x += this._vx;
        this._y += this._vy;

        if (this._x < 0) {
            this._x = 0;
        } else if (this._x > Util.WID - 50) {
            this._x = Util.WID - 50;
        }
        if (this._y < 0) {
            this._y = 0;
        } else if (this._y > Util.HEI - 50) {
            this._y = Util.HEI - 50;
        }
    }

    get_center() {
        this._get_center.x = this._x + 17.5;
        this._get_center.y = this._y + 17.5;
        return this._get_center;
    }

    hit(dx, dy, damage, invuln_knockback = true) {
        if (invuln_knockback) {
            this._invuln_ct = 30;
        }
        GameStats._health -= damage * GameStats._armor_mult;
        this._vx = dx;
        this._vy = dy;
        FlxG.play(Resource.SFX_HIT);
    }

    knockback(dx, dy, ct) {
        this._knockback_ct = ct;
        this._knockback.x = dx;
        this._knockback.y = dy;
    }
}
