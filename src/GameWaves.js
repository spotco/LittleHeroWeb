import { FlxPoint } from './flixel/FlxPoint.js';
import { Util } from './Util.js';
import { TinySpiderEnemy } from './enemy/TinySpiderEnemy.js';
import { BigSpiderEnemy } from './enemy/BigSpiderEnemy.js';
import { JellyEnemy } from './enemy/JellyEnemy.js';
import { BoarEnemy } from './enemy/BoarEnemy.js';
import { BulletEnemy } from './enemy/BulletEnemy.js';
import { SnakeBossEnemy } from './enemy/SnakeBossEnemy.js';
import { SpiderBossEnemy } from './enemy/SpiderBossEnemy.js';
import { FireBossEnemy } from './enemy/FireBossEnemy.js';

export class GameWaves {
    static _world = 0;
    static _ct = 0;
    static _wave = 0;
    static _random_spot = new FlxPoint();

    static reset(world) {
        GameWaves._world = world;
        GameWaves._ct = 0;
        GameWaves._wave = 0;
    }

    static random_spot_not_near_player(g) {
        GameWaves._random_spot.x = Util.float_random(0 + 50, Util.WID - 50);
        GameWaves._random_spot.y = Util.float_random(0 + 50, Util.HEI - 50);
        while (Util.pt_dist(GameWaves._random_spot.x, GameWaves._random_spot.y, g._player.get_center().x, g._player.get_center().y) < 100) {
            GameWaves._random_spot.x = Util.float_random(0 + 50, Util.WID - 50);
            GameWaves._random_spot.y = Util.float_random(0 + 50, Util.HEI - 50);
        }
        return GameWaves._random_spot;
    }

    static _update(g) {
        GameWaves._ct--;
        if (GameWaves._ct <= 0) {
            if (GameWaves._world === 0) {
                GameWaves.world_0(g);
            } else if (GameWaves._world === 1) {
                GameWaves.world_1(g);
            } else if (GameWaves._world === 2) {
                GameWaves.world_2(g);
            }
        }

        let ct_alive = 0;
        for (const enem of g._enemies.members) {
            if (enem && enem.alive && !(enem instanceof BulletEnemy)) ct_alive++;
        }
        if (ct_alive === 0) {
            GameWaves._ct = Math.min(30, GameWaves._ct);
        }
    }

    static world_2(g) {
        if (GameWaves._wave === 0) {
            GameWaves._ct = 50;
            GameWaves._wave++;
        } else if (GameWaves._wave === 1) {
            for (let i = 0; i < 10; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 5; i++) {
                GameWaves.random_spot_not_near_player(g);
                BigSpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 2; i++) {
                GameWaves.random_spot_not_near_player(g);
                JellyEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 2) {
            for (let i = 0; i < 7; i++) {
                GameWaves.random_spot_not_near_player(g);
                JellyEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 1; i++) {
                GameWaves.random_spot_not_near_player(g);
                BoarEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 3) {
            for (let i = 0; i < 10; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 20; i++) {
                GameWaves.random_spot_not_near_player(g);
                BigSpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 4) {
            for (let i = 0; i < 10; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 5; i++) {
                GameWaves.random_spot_not_near_player(g);
                BigSpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 5; i++) {
                GameWaves.random_spot_not_near_player(g);
                JellyEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 2; i++) {
                GameWaves.random_spot_not_near_player(g);
                BoarEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 5) {
            for (let i = 0; i < 5; i++) {
                GameWaves.random_spot_not_near_player(g);
                BoarEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 10; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 5; i++) {
                GameWaves.random_spot_not_near_player(g);
                BigSpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 6) {
            for (let i = 0; i < 1; i++) {
                GameWaves.random_spot_not_near_player(g);
                FireBossEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 500000;
            GameWaves._wave++;
        }
    }

    static world_1(g) {
        if (GameWaves._wave === 0) {
            GameWaves._ct = 50;
            GameWaves._wave++;
        } else if (GameWaves._wave === 1) {
            for (let i = 0; i < 10; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 2) {
            for (let i = 0; i < 2; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 2; i++) {
                GameWaves.random_spot_not_near_player(g);
                BigSpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 4; i++) {
                GameWaves.random_spot_not_near_player(g);
                JellyEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 3) {
            for (let i = 0; i < 1; i++) {
                GameWaves.random_spot_not_near_player(g);
                BoarEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 4) {
            for (let i = 0; i < 1; i++) {
                GameWaves.random_spot_not_near_player(g);
                BoarEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 5; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 5) {
            for (let i = 3; i < 5; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 3; i++) {
                GameWaves.random_spot_not_near_player(g);
                BigSpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 2; i++) {
                GameWaves.random_spot_not_near_player(g);
                JellyEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 2; i++) {
                GameWaves.random_spot_not_near_player(g);
                BoarEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 500000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 6) {
            for (let i = 0; i < 1; i++) {
                GameWaves.random_spot_not_near_player(g);
                SpiderBossEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 5000;
            GameWaves._wave++;
        }
    }

    static world_0(g) {
        if (GameWaves._wave === 0) {
            GameWaves._ct = 50;
            GameWaves._wave++;
        } else if (GameWaves._wave === 1) {
            for (let i = 0; i < 1; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            g._bottom_game_ui.tutorial_text_for(
                Util.IS_TOUCH
                    ? "Use Left Stick to move, and SWORD to swing."
                    : "WASD to move, and left click to swing your sword."
            );
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 2) {
            for (let i = 0; i < 2; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            g._bottom_game_ui.tutorial_text_for(
                Util.IS_TOUCH
                    ? "Hold BOW to aim, release to fire your crossbow."
                    : "Space (or Right Click) to fire your crossbow."
            );
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 3) {
            for (let i = 0; i < 3; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            g._bottom_game_ui.tutorial_text_for("Pick up gold and spend on upgrades.");
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 4) {
            for (let i = 0; i < 5; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 2; i++) {
                GameWaves.random_spot_not_near_player(g);
                BigSpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            g._bottom_game_ui.tutorial_text_for("Watch your health and energy (top left).");
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 5) {
            for (let i = 0; i < 5; i++) {
                GameWaves.random_spot_not_near_player(g);
                BigSpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 6) {
            for (let i = 0; i < 3; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 1; i++) {
                GameWaves.random_spot_not_near_player(g);
                JellyEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 7) {
            for (let i = 0; i < 3; i++) {
                GameWaves.random_spot_not_near_player(g);
                TinySpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 2; i++) {
                GameWaves.random_spot_not_near_player(g);
                BigSpiderEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            for (let i = 0; i < 2; i++) {
                GameWaves.random_spot_not_near_player(g);
                JellyEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 5000;
            GameWaves._wave++;
        } else if (GameWaves._wave === 8) {
            for (let i = 0; i < 1; i++) {
                GameWaves.random_spot_not_near_player(g);
                SnakeBossEnemy.cons(g._enemies).init(GameWaves._random_spot.x, GameWaves._random_spot.y, g);
            }
            GameWaves._ct = 500000;
            GameWaves._wave++;
        }
    }
}
