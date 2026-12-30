import { FlxG } from './flixel/FlxG.js';
import { FlxSprite } from './flixel/FlxSprite.js';
import { Util } from './Util.js';

export class ShopButton extends FlxSprite {
    constructor(x, y, info, items) {
        super();
        this.loadGraphic(info.icon);
        this.x = x - this.frameWidth / 2;
        this.y = y - this.frameHeight / 2;
        this._info = info;
        this._items = items;
        this._selected = false;
        this.color = 0x888888;
        this.set_scale(0.4);
        this.alpha = 0.6;
    }

    mouse_over() {
        return Util.pt_dist(FlxG.mouse.x, FlxG.mouse.y, this.x + 30, this.y + 30) < 20;
    }

    _update(shop) {
        this._selected = false;
        if (shop.own_item(this._info)) {
            this.color = 0xFFFFCC;
            this.set_scale(0.7);
            this.alpha = 0.7;
            if (this.mouse_over()) {
                shop.hover_info(this._info);
                this.alpha = 0.8;
                this.set_scale(0.8);
            }
        } else if (shop.item_available(this._info)) {
            this.color = 0xFFFFFF;
            this.set_scale(1);
            this.alpha = 1;
            if (this.mouse_over()) {
                if (FlxG.mouse.justPressed()) {
                    shop.click_info(this._info, this.x + 30, this.y + 30);
                } else {
                    shop.hover_info(this._info);
                }
                this.set_scale(1.3);
            }
        } else {
            this.color = 0x888888;
            this.set_scale(0.4);
            this.alpha = 0.6;
            if (this.mouse_over()) {
                this.set_scale(0.6);
                this.alpha = 0.8;
                shop.hover_info(this._info);
            }
        }
        return this.mouse_over();
    }

    _updateTouchVisual(shop, isSelected) {
        this._selected = Boolean(isSelected);
        if (shop.own_item(this._info)) {
            this.color = 0xFFFFCC;
            this.set_scale(this._selected ? 0.9 : 0.7);
            this.alpha = this._selected ? 0.95 : 0.7;
        } else if (shop.item_available(this._info)) {
            this.color = 0xFFFFFF;
            this.set_scale(this._selected ? 1.35 : 1);
            this.alpha = 1;
        } else {
            this.color = 0x888888;
            this.set_scale(this._selected ? 0.7 : 0.4);
            this.alpha = this._selected ? 0.85 : 0.6;
        }
    }

    draw(ctx) {
        if (this._selected && this.visible) {
            const cx = this.x + (this.frameWidth || 60) * 0.5;
            const cy = this.y + (this.frameHeight || 60) * 0.5;
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, 31, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 224, 102, 0.22)';
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#ffe066';
            ctx.stroke();
            ctx.restore();
        }
        super.draw(ctx);
    }
}
