import { FlxSprite } from '../flixel/FlxSprite.js';

export class BasePickup extends FlxSprite {
    _update(g) {}
    _should_remove() {
        return false;
    }
    _do_remove(g) {}
}
