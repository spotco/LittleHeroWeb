export class FlxBasic {
  constructor() {
    this.alive = true;
    this.exists = true;
    this.active = true;
    this.visible = true;
  }

  update() {}

  draw(ctx) {}

  kill() {
    this.alive = false;
    this.exists = false;
  }

  revive() {
    this.alive = true;
    this.exists = true;
  }

  destroy() {}
}
