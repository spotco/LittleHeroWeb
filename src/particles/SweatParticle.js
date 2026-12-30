import { Resource } from '../Resource.js';
import { GameStats } from '../GameStats.js';
import { BaseParticle } from './BaseParticle.js';

export class SweatParticle extends BaseParticle {
    static cons(g) {
        const rtv = new SweatParticle();
        g.add(rtv);
        return rtv;
    }

    constructor() {
        super();
        this.loadGraphic(Resource.SWEAT_SS, true, false, 28, 38);
        this.addAnimation("test", [0, 1, 2, 3], 10);
        this.play("test");
    }

    _update(g) {
        this.x = g._player._x - 25;
        this.y = g._player._y + 5;
        if (GameStats._energy < g._player._sword.get_slash_cost()) {
            this.alpha = 1;
        } else {
            this.alpha = 0;
        }
    }
}
