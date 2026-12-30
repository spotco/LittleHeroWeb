import { FlxG } from './flixel/FlxG.js';
import { FlxGroup } from './flixel/FlxGroup.js';
import { FlxSprite } from './flixel/FlxSprite.js';
import { FlxState } from './flixel/FlxState.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { GameStats } from './GameStats.js';
import { SaveManager } from './SaveManager.js';
import { ShopButton } from './ShopButton.js';
import { BottomGame } from './BottomGame.js';
import { RotateFadeParticle } from './particles/RotateFadeParticle.js';

export class ShopState extends FlxState {
    static items = {
        "root": {
            "price": 0,
            "name": "",
            "desc": "",
            "func": function () {},
            "linkto": ["bow_damage_1", "hp_1", "sword_damage_1"],
            "owned": true
        },

        // row 1
        "bow_damage_1": {
            "price": 25,
            "icon": Resource.SHOP_ICON_BOW_DAMAGE,
            "name": "Bow Damage+",
            "desc": "Increase Bow Damage.",
            "func": function () {
                GameStats._bow_damage += 3;
                GameStats._bow_knockback += 2;
                GameStats._bow_stun += 5;
            },
            "linkto": ["bow_accuracy_1"]
        },
        "hp_1": {
            "price": 25,
            "icon": Resource.SHOP_ICON_HEALTH,
            "name": "HP+",
            "desc": "Increase HP.",
            "func": function () {
                GameStats._max_health += 7;
            },
            "linkto": ["energy_1"]
        },
        "sword_damage_1": {
            "price": 25,
            "icon": Resource.SHOP_ICON_SWORD_DAMAGE,
            "name": "Sword Damage+",
            "desc": "Increase Sword Damage.",
            "func": function () {
                GameStats._sword_damage += 4;
                GameStats._sword_knockback += 5;
            },
            "linkto": ["sword_size_1"]
        },

        // row 2
        "bow_accuracy_1": {
            "price": 50,
            "icon": Resource.SHOP_ICON_BOW_ACCURACY,
            "name": "Bow Accuracy+",
            "desc": "Increase Bow Accuracy.",
            "func": function () {
                GameStats._bow_focus_factor -= 0.01;
                GameStats._just_used_energy_ct -= 3;
                GameStats._bow_spread_factor -= 0.25;
            },
            "linkto": ["bow_damage_2", "energy_2"]
        },
        "energy_1": {
            "price": 50,
            "icon": Resource.SHOP_ICON_ENERGY,
            "name": "Energy+",
            "desc": "Increase Energy.",
            "func": function () {
                GameStats._max_energy += 200;
            },
            "linkto": ["energy_2", "health_2"]
        },
        "sword_size_1": {
            "price": 50,
            "icon": Resource.SHOP_ICON_SWORD_DAMAGE,
            "name": "Sword Size+",
            "desc": "Increase sword size and power.",
            "func": function () {
                GameStats._sword_scale = Math.max(GameStats._sword_scale, 1.5);
            },
            "linkto": ["health_2", "sword_recharge_1"]
        },

        // row 3
        "bow_damage_2": {
            "price": 75,
            "icon": Resource.SHOP_ICON_BOW_DAMAGE,
            "name": "Bow Damage++",
            "desc": "Increase Bow Damage.",
            "func": function () {
                GameStats._bow_damage += 6;
                GameStats._bow_knockback += 4;
                GameStats._bow_stun += 5;
            },
            "linkto": ["more_arrows_1", "bow_accuracy_2"]
        },
        "energy_2": {
            "price": 75,
            "icon": Resource.SHOP_ICON_ENERGY,
            "name": "Energy++",
            "desc": "Increase Energy.",
            "func": function () {
                GameStats._max_energy += 250;
            },
            "linkto": ["bow_accuracy_2", "health_3"]
        },
        "health_2": {
            "price": 75,
            "icon": Resource.SHOP_ICON_HEALTH,
            "name": "Health++",
            "desc": "Increase Health.",
            "func": function () {
                GameStats._max_health += 14;
            },
            "linkto": ["health_3", "sword_recharge_2"]
        },
        "sword_recharge_1": {
            "price": 75,
            "icon": Resource.SHOP_ICON_SWORD_RECHARGE,
            "name": "Sword Recharge+",
            "desc": "Increase Sword Recharge.",
            "func": function () {
                GameStats._sword_just_used_energy_ct -= 15;
            },
            "linkto": ["sword_recharge_2", "sword_damage_2"]
        },

        // row 4
        "more_arrows_1": {
            "price": 150,
            "icon": Resource.SHOP_ICON_2ARROW,
            "name": "Arrows+",
            "desc": "More Arrows.",
            "func": function () {
                GameStats._bow_num_arrows += 1;
            },
            "linkto": []
        },
        "bow_accuracy_2": {
            "price": 100,
            "icon": Resource.SHOP_ICON_BOW_ACCURACY,
            "name": "Bow Accuracy+",
            "desc": "Increase Bow Accuracy.",
            "func": function () {
                GameStats._bow_focus_factor -= 0.02;
                GameStats._just_used_energy_ct -= 3;
                GameStats._bow_spread_factor -= 0.5;
            },
            "linkto": ["more_arrows_2", "hp_regen"]
        },
        "health_3": {
            "price": 100,
            "icon": Resource.SHOP_ICON_HEALTH,
            "name": "Health+++",
            "desc": "More Health.",
            "func": function () {
                GameStats._max_health += 20;
                GameStats._health += 20;
            },
            "linkto": ["hp_regen", "armor"]
        },
        "sword_recharge_2": {
            "price": 100,
            "icon": Resource.SHOP_ICON_SWORD_RECHARGE,
            "name": "Sword Recharge++",
            "desc": "Increase Sword Recharge.",
            "func": function () {
                GameStats._sword_just_used_energy_ct -= 15;
            },
            "linkto": ["armor", "sword_size_2"]
        },
        "sword_damage_2": {
            "price": 100,
            "icon": Resource.SHOP_ICON_SWORD_SIZE,
            "name": "Sword Spin",
            "desc": "Hold down the left mouse to spin!",
            "func": function () {
                GameStats._sword_can_spin = true;
                GameStats._max_energy += 150;
                GameStats._sword_damage += 8;
                GameStats._sword_knockback += 8;
            },
            "linkto": []
        },

        // row 5
        "more_arrows_2": {
            "price": 200,
            "icon": Resource.SHOP_ICON_3ARROW,
            "name": "Arrows++",
            "desc": "More Arrows.",
            "func": function () {
                GameStats._bow_num_arrows += 1;
            }
        },
        "hp_regen": {
            "price": 150,
            "icon": Resource.SHOP_ICON_HEALTH_REGEN,
            "name": "HP Regen",
            "desc": "Regenerate Health.",
            "func": function () {
                GameStats._health_regen = 0.25;
            }
        },
        "armor": {
            "price": 150,
            "icon": Resource.SHOP_ICON_ARMOR,
            "name": "Armor",
            "desc": "Take Less Damage.",
            "func": function () {
                GameStats._armor_mult = 0.75;
            }
        },
        "sword_size_2": {
            "price": 150,
            "icon": Resource.SHOP_ICON_SWORD_DAMAGE,
            "name": "Sword Size++",
            "desc": "Increase sword size and power.",
            "func": function () {
                GameStats._sword_scale = Math.max(GameStats._sword_scale, 2);
            }
        }
    };

    static resetItems() {
        for (const id in ShopState.items) {
            ShopState.items[id].owned = (id === "root");
        }
    }

    constructor() {
        super();
        this._buttons = [];
        this._continue = new FlxSprite(880, 300, Resource.SHOP_CONTINUE);
        this._text_title = null;
        this._text_desc = null;
        this._price_disp = null;
        this._gold_disp = null;
        this._particles = new FlxGroup();
        this._fade_cover = new FlxSprite();
        this._fadeout = false;
        this._fadein = true;
        this._selected_touch_button = null;
        this._selected_touch_item = null;
    }

    owned_items() {
        const rtv = [];
        for (const i in ShopState.items) {
            if (ShopState.items[i].owned) rtv.push(i);
        }
        return rtv;
    }

    own_item(info) {
        return this.owned_items().indexOf(info.id) !== -1;
    }

    item_available(info) {
        const owned = this.owned_items();
        for (const id of owned) {
            const links = ShopState.items[id].linkto;
            if (!links) continue;
            for (const linkto_id of links) {
                if (info.id === linkto_id) return true;
            }
        }
        return false;
    }

    create() {
        for (const i in ShopState.items) {
            ShopState.items[i].id = i;
        }
        SaveManager.save(ShopState.items);

        Util.play_bgm(Resource.BGM_MAIN);

        this.add(new FlxSprite(0, 0, Resource.SHOP_BG));

        const text_back = new FlxSprite(0, 0, Resource.SHOP_TEXT_BACK);
        text_back.alpha = 0.4;
        text_back.set_position(25, 250);
        this.add(text_back);

        this._text_title = Util.cons_text(25 + 5, 250 + 5, "Upgrades", 0xFFFFFF, 26);
        this.add(this._text_title);

        this._text_desc = Util.cons_text(
            25 + 5,
            290,
            Util.IS_TOUCH ? "Tap a Skill to inspect!" : "Click a Skill to upgrade!",
            0xFFFFFF,
            16,
            320 - 10
        );
        this.add(this._text_desc);

        this._price_disp = Util.cons_text(25 + 5, 360, "Price: 0", 0xFFFFFF, 16, 320 - 10);
        this.add(this._price_disp);

        this._gold_disp = Util.cons_text(25 + 5, 360 + 24, "Gold: 0", 0xFFFFFF, 25, 320 - 10);
        this.add(this._gold_disp);

        const items = ShopState.items;
        this._buttons.push(new ShopButton(450, 283, items["bow_damage_1"], items));
        this._buttons.push(new ShopButton(505, 283, items["hp_1"], items));
        this._buttons.push(new ShopButton(565, 283, items["sword_damage_1"], items));

        this._buttons.push(new ShopButton(415, 214, items["bow_accuracy_1"], items));
        this._buttons.push(new ShopButton(502, 214, items["energy_1"], items));
        this._buttons.push(new ShopButton(593, 214, items["sword_size_1"], items));

        this._buttons.push(new ShopButton(358, 161, items["bow_damage_2"], items));
        this._buttons.push(new ShopButton(460, 161, items["energy_2"], items));
        this._buttons.push(new ShopButton(545, 161, items["health_2"], items));
        this._buttons.push(new ShopButton(641, 161, items["sword_recharge_1"], items));

        this._buttons.push(new ShopButton(293, 120, items["more_arrows_1"], items));
        this._buttons.push(new ShopButton(406, 107, items["bow_accuracy_2"], items));
        this._buttons.push(new ShopButton(499, 107, items["health_3"], items));
        this._buttons.push(new ShopButton(594, 112, items["sword_recharge_2"], items));
        this._buttons.push(new ShopButton(700, 120, items["sword_damage_2"], items));

        this._buttons.push(new ShopButton(350, 58, items["more_arrows_2"], items));
        this._buttons.push(new ShopButton(452, 58, items["hp_regen"], items));
        this._buttons.push(new ShopButton(550, 58, items["armor"], items));
        this._buttons.push(new ShopButton(660, 58, items["sword_size_2"], items));

        for (const b of this._buttons) this.add(b);
        this.add(this._continue);

        this.add(Util.cons_text(25, 10, "Equip Thyself!", 0xFFFFFF, 30));

        this.add(this._particles);

        this._fade_cover.makeGraphic(1000, 500, 0xFF000000);
        this.add(this._fade_cover);
        FlxG.mouse.show(Resource.MOUSE_SWORD);
    }

    update() {
        super.update();
        if (this._fadein) {
            this._fade_cover.alpha -= 0.05;
            if (this._fade_cover.alpha <= 0) {
                this._fade_cover.alpha = 0;
                this._fadein = false;
            }
        } else if (this._fadeout) {
            this._fade_cover.alpha += 0.05;
            if (this._fade_cover.alpha >= 1) {
                this._fade_cover.alpha = 1;
                this._fadeout = false;
                FlxG.switchState(new BottomGame());
            }
            return;
        }

        for (const part of this._particles.members) {
            if (part && part.alive) {
                part._update(null);
                if (part._should_remove()) {
                    part._do_remove();
                }
            }
        }

        this._gold_disp.text = "Gold: " + GameStats._gold;

        if (Util.IS_TOUCH) {
            for (const b of this._buttons) {
                b._updateTouchVisual(this, b === this._selected_touch_button);
            }
            this._continue.set_scale(1);

            if (FlxG.mouse.justPressed()) {
                const hitContinue =
                    Util.pt_dist(FlxG.mouse.x, FlxG.mouse.y, this._continue.x + 40, this._continue.y + 95) < 95 ||
                    (FlxG.mouse.x >= this._continue.x - 10 &&
                        FlxG.mouse.x <= Util.WID &&
                        FlxG.mouse.y >= this._continue.y - 10 &&
                        FlxG.mouse.y <= Util.HEI);

                if (hitContinue) {
                    this._continue.set_scale(1.2);
                    this._fadeout = true;
                    this._fade_cover.alpha = 0;
                    FlxG.play(Resource.SFX_POWERUP);
                } else {
                    let nearest = null;
                    let nearestDist = 34;
                    for (const b of this._buttons) {
                        const d = Util.pt_dist(FlxG.mouse.x, FlxG.mouse.y, b.x + 30, b.y + 30);
                        if (d < nearestDist) {
                            nearestDist = d;
                            nearest = b;
                        }
                    }

                    if (nearest) {
                        if (this._selected_touch_button === nearest) {
                            if (this.item_available(nearest._info) && !this.own_item(nearest._info)) {
                                this.click_info(nearest._info, nearest.x + 30, nearest.y + 30);
                            }
                            this.hover_info(nearest._info, true);
                        } else {
                            this._selected_touch_button = nearest;
                            this._selected_touch_item = nearest._info;
                            this.hover_info(nearest._info, true);
                        }
                    } else {
                        this._selected_touch_button = null;
                        this._selected_touch_item = null;
                        this._text_title.text = "Upgrades";
                        this._text_desc.text = "Tap a Skill to inspect!";
                        this._price_disp.text = "Price: 0";
                        this._gold_disp.color = 0xFFFFFF;
                    }
                }
            }
            return;
        }

        let cursor = false;
        for (const b of this._buttons) {
            const over = b._update(this);
            cursor = cursor || over;
        }

        if (Util.pt_dist(FlxG.mouse.x, FlxG.mouse.y, this._continue.x + 40, this._continue.y + 95) < 80) {
            this._continue.set_scale(1.3);
            cursor = true;
            if (FlxG.mouse.justPressed()) {
                this._fadeout = true;
                this._fade_cover.alpha = 0;
                FlxG.play(Resource.SFX_POWERUP);
            }
        } else {
            this._continue.set_scale(1);
        }
    }

    hover_info(info, isTouch = false) {
        this._text_title.text = info.name;
        const baseDesc = (Util.IS_TOUCH && info.id === "sword_damage_2")
            ? "Hold down SWORD to spin!"
            : info.desc;

        if (this.own_item(info)) {
            this._text_desc.text = baseDesc;
            this._price_disp.text = "Owned";
            this._gold_disp.color = 0xFFCC00;
        } else if (this.item_available(info)) {
            this._price_disp.text = "Price: " + info.price;
            if (info.price > GameStats._gold) {
                this._text_desc.text = isTouch ? (baseDesc + "\nNot enough gold!") : baseDesc;
                this._gold_disp.color = 0xFF0000;
            } else {
                this._text_desc.text = isTouch ? (baseDesc + "\nTap again to buy!") : baseDesc;
                this._gold_disp.color = 0x00FF00;
            }
        } else {
            this._text_desc.text = isTouch ? (baseDesc + "\nUnlock previous skill first.") : baseDesc;
            this._price_disp.text = "Locked";
            this._gold_disp.color = 0x999999;
        }
    }

    click_info(info, bx = 0, by = 0) {
        if (!info.owned && this.item_available(info) && GameStats._gold >= info.price) {
            FlxG.play(Resource.SFX_POWERUP);
            GameStats._gold -= info.price;
            info.owned = true;
            info.func();
            SaveManager.save(ShopState.items);
            for (let i = 0; i < 8; i++) {
                RotateFadeParticle.cons(this._particles)
                    .init(bx + Util.float_random(-30, 30), by + Util.float_random(-30, 30))
                    .p_set_ctspeed(0.05)
                    .p_set_scale(Util.float_random(1, 2))
                    .p_set_delay(Util.float_random(0, 6));
            }
            if (Util.IS_TOUCH) {
                for (const b of this._buttons) {
                    b._updateTouchVisual(this, b === this._selected_touch_button);
                }
            } else {
                for (const b of this._buttons) b._update(this);
            }
        }
    }
}
