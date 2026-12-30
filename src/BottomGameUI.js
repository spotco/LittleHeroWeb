import { FlxG } from './flixel/FlxG.js';
import { FlxGroup } from './flixel/FlxGroup.js';
import { FlxSprite } from './flixel/FlxSprite.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { GameStats } from './GameStats.js';
import { GameWaves } from './GameWaves.js';
import { ChatManager } from './ChatManager.js';

export class BottomGameUI extends FlxGroup {
    static BOSS_BAR_RED = null;
    static BOSS_BAR_EMPTY = null;
    static ENERGY_BAR_GREEN = null;
    static ENERGY_BAR_YELLOW = null;
    static ENERGY_BAR_RED = null;
    static ENERGY_BAR_EMPTY = null;
    static HEALTH_BAR_EMPTY = null;
    static HEALTH_BAR_FULL = null;

    static _ensureBarSprites() {
        if (!BottomGameUI.BOSS_BAR_RED) {
            BottomGameUI.BOSS_BAR_RED = new FlxSprite(0, 0, Resource.BOSS_BAR_RED);
            BottomGameUI.BOSS_BAR_EMPTY = new FlxSprite(0, 0, Resource.BOSS_BAR_EMPTY);
            BottomGameUI.ENERGY_BAR_GREEN = new FlxSprite(0, 0, Resource.ENERGY_BAR_GREEN);
            BottomGameUI.ENERGY_BAR_YELLOW = new FlxSprite(0, 0, Resource.ENERGY_BAR_YELLOW);
            BottomGameUI.ENERGY_BAR_RED = new FlxSprite(0, 0, Resource.ENERGY_BAR_RED);
            BottomGameUI.ENERGY_BAR_EMPTY = new FlxSprite(0, 0, Resource.ENERGY_BAR_EMPTY);
            BottomGameUI.HEALTH_BAR_EMPTY = new FlxSprite(0, 0, Resource.HEARTS_EMPTY);
            BottomGameUI.HEALTH_BAR_FULL = new FlxSprite(0, 0, Resource.HEARTS_FULL);
        }
    }

    constructor() {
        super();
        BottomGameUI._ensureBarSprites();

        this._boss_bar = new FlxSprite();
        this._energy_bar = new FlxSprite();
        this._health_bar = new FlxSprite();
        this._red_overlay = new FlxSprite(0, 0, Resource.RED_OVERLAY);
        this._gold_text = Util.cons_text(2, 40, "GOLD: 0", 0xFFFFFF, 12);

        this._boss_in_bar_anim = 0;
        this._track_boss = null;
        this._tut_text = null;
        this._tut_text_ct = 0;
        this._last_health = 0;
        this._cur_mouse = null;

        this._boss_bar_pct = 0;
        this._energy_bar_pct = -1;
        this._health_bar_pct = -1;

        this._health_bar.loadGraphic(Resource.HEARTS_EMPTY);
        this._health_bar.x = -55;
        this._health_bar.y = 0;
        this._health_bar.set_scale(0.75);
        this.health_bar_pct(1);
        this.add(this._health_bar);

        this._energy_bar.loadGraphic(Resource.ENERGY_BAR_EMPTY);
        this._energy_bar.set_scale(0.75);
        this._energy_bar.x = -8 * 0.75;
        this._energy_bar.y = 30 * 0.75;
        this.add(this._energy_bar);
        this.energy_bar_pct(1);

        this.add(Util.cons_text(2, 24, "ENERGY:", 0xFFFFFF, 12));
        this.add(this._gold_text);

        this._wave_text = Util.cons_text(0, 0, "WAVE: 0", 0xFFFFFF, 20);
        this._wave_text.alignment = "right";
        this.add(this._wave_text);

        this._wave_ct_text = Util.cons_text(0, 25, "NEXT: 0", 0xFFFFFF, 14);
        this._wave_ct_text.alignment = "right";
        this.add(this._wave_ct_text);

        this._boss_bar.loadGraphic(Resource.BOSS_BAR_EMPTY);
        this._boss_bar.y = 480;
        this.add(this._boss_bar);

        this.boss_bar_pct(0);

        this._red_overlay.alpha = 0;
        this.add(this._red_overlay);

        this._tut_text = Util.cons_text(0, 150, "", 0xFFFFFF, 20, 1000);
        this._tut_text.alignment = "center";
        this._tut_text.alpha = 0;
        this.add(this._tut_text);
    }

    track_boss(enem) {
        this._track_boss = enem;
        this._boss_in_bar_anim = 0;
        ChatManager._inst = new ChatManager();
        ChatManager._inst.show_back(false);
        this.add(ChatManager._inst);
        ChatManager._inst.pick_message_set(
            GameStats._story === 0 ? ChatManager.m_boss_0 :
            GameStats._story === 1 ? ChatManager.m_boss_1 :
            ChatManager.m_boss_2
        );
        Util.play_bgm(Resource.BGM_MENU);
    }

    tutorial_text_for(text, ct = 200) {
        this._tut_text_ct = ct;
        this._tut_text.text = text;
    }

    _update(g) {
        if (this._track_boss !== null) {
            if (ChatManager._inst) {
                ChatManager._inst._update();
            }
            if (this._track_boss._health <= 0) {
                this.remove(ChatManager._inst);
            }
        }
        this._tut_text_ct--;
        if (this._tut_text_ct <= 0) {
            if (this._tut_text.alpha > 0) {
                this._tut_text.alpha -= 0.01;
            }
        } else {
            if (this._tut_text.alpha < 1) {
                this._tut_text.alpha += 0.01;
            }
        }

        this.energy_bar_pct(GameStats._energy / GameStats._max_energy);
        this.health_bar_pct(GameStats._health / GameStats._max_health);
        this._gold_text.text = "GOLD: " + GameStats._gold;
        this._wave_text.text = "WAVE: " + (GameWaves._wave - 1);
        this._wave_ct_text.text = "NEXT: " + GameWaves._ct;
        this._wave_ct_text.alpha = (GameWaves._ct < 0 ? 0 : 1);

        this._red_overlay.alpha *= 0.95;
        if (GameStats._health < this._last_health) {
            this._red_overlay.alpha = 1;
        }
        this._last_health = GameStats._health;

        if (this._track_boss !== null) {
            if (this._boss_in_bar_anim < 1) {
                this._boss_in_bar_anim += 0.01;
                this.boss_bar_pct(this._boss_in_bar_anim);
            } else {
                this.boss_bar_pct(this._track_boss._health / this._track_boss._max_health);
            }
        } else {
            this.boss_bar_pct(0);
        }

        if (Util.RIGHT_MOUSE_PRESSED || FlxG.keys.SPACE) {
            if (this._cur_mouse !== Resource.MOUSE_CROSSBOW) {
                FlxG.mouse.show(Resource.MOUSE_CROSSBOW);
                this._cur_mouse = Resource.MOUSE_CROSSBOW;
            }
        } else {
            if (this._cur_mouse !== Resource.MOUSE_SWORD) {
                FlxG.mouse.show(Resource.MOUSE_SWORD);
                this._cur_mouse = Resource.MOUSE_SWORD;
            }
        }
    }

    boss_bar_pct(pct) {
        pct = Math.max(0, Math.min(1, pct));
        if (pct !== this._boss_bar_pct) {
            const tar = BottomGameUI.BOSS_BAR_RED;
            this._boss_bar.framePixels.copyPixels(
                tar.framePixels,
                { x: 0, y: 0, width: tar.width - 1, height: tar.height },
                { x: 0, y: 0 }
            );
            const emptyX = tar.width * pct;
            const emptyW = Math.ceil(tar.width - emptyX);
            if (emptyW > 0) {
                this._boss_bar.framePixels.copyPixels(
                    BottomGameUI.BOSS_BAR_EMPTY.framePixels,
                    { x: emptyX, y: 0, width: emptyW, height: tar.height },
                    { x: emptyX, y: 0 }
                );
            }
            this._boss_bar_pct = pct;
        }
    }

    energy_bar_pct(pct) {
        pct = Math.max(0, Math.min(1, pct));
        if (pct !== this._energy_bar_pct) {
            let tar;
            if (pct < 0.2) {
                tar = BottomGameUI.ENERGY_BAR_RED;
            } else if (pct < 0.5) {
                tar = BottomGameUI.ENERGY_BAR_YELLOW;
            } else {
                tar = BottomGameUI.ENERGY_BAR_GREEN;
            }

            let tar_width = tar.width;
            if (GameStats._max_energy <= 101) {
                tar_width *= 0.4;
            } else if (GameStats._max_energy <= 301) {
                tar_width *= 0.75;
            }

            if (tar_width - 3 > 0) {
                this._energy_bar.framePixels.copyPixels(
                    tar.framePixels,
                    { x: 0, y: 0, width: tar_width - 3, height: tar.height },
                    { x: 0, y: 0 }
                );
            }
            const emptyX = tar_width * pct;
            const emptyW = Math.ceil(tar_width - emptyX);
            if (emptyW > 0) {
                this._energy_bar.framePixels.copyPixels(
                    BottomGameUI.ENERGY_BAR_EMPTY.framePixels,
                    { x: emptyX, y: 0, width: emptyW, height: tar.height },
                    { x: emptyX, y: 0 }
                );
            }
            this._energy_bar_pct = pct;
        }
    }

    health_bar_pct(pct) {
        pct = Math.max(0, Math.min(1, pct));
        if (pct !== this._health_bar_pct) {
            let tar = BottomGameUI.HEALTH_BAR_FULL;
            let tar_width = tar.width;
            if (GameStats._max_health <= 6) {
                tar_width *= (5 / 16);
            } else if (GameStats._max_health <= 13) {
                tar_width *= (12 / 16);
            }

            if (tar_width > 0) {
                this._health_bar.framePixels.copyPixels(
                    tar.framePixels,
                    { x: 0, y: 0, width: tar_width, height: tar.height },
                    { x: 0, y: 0 }
                );
            }
            tar = BottomGameUI.HEALTH_BAR_EMPTY;
            const emptyX = tar_width * pct;
            const emptyW = Math.ceil(tar_width - emptyX);
            if (emptyW > 0) {
                this._health_bar.framePixels.copyPixels(
                    tar.framePixels,
                    { x: emptyX, y: 0, width: emptyW, height: tar.height },
                    { x: emptyX, y: 0 }
                );
            }
            this._health_bar_pct = pct;
        }
    }
}
