import { FlxSprite } from '../flixel/FlxSprite.js';

export class BasePlayerProjectile extends FlxSprite {
    _update(g) {}
    _should_remove() {
        return false;
    }
    _do_remove() {}
}
