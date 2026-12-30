import { FlxBasic } from './FlxBasic.js';

export class FlxGroup extends FlxBasic {
  constructor() {
    super();
    this.members = [];
  }

  add(obj) {
    if (obj == null) return null;
    if (this.members.indexOf(obj) === -1) {
      this.members.push(obj);
    }
    return obj;
  }

  remove(obj) {
    if (obj == null) return null;
    const idx = this.members.indexOf(obj);
    if (idx !== -1) {
      this.members.splice(idx, 1);
      return obj;
    }
    return null;
  }

  getFirstAvailable(ObjectClass = null) {
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && !m.exists && (!ObjectClass || m instanceof ObjectClass)) {
        return m;
      }
    }
    return null;
  }

  update() {
    const snapshot = this.members.slice();
    for (let i = 0; i < snapshot.length; i++) {
      const m = snapshot[i];
      if (m && m.exists && m.active) {
        m.update();
      }
    }
  }

  draw(ctx) {
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && m.exists && m.visible) {
        m.draw(ctx);
      }
    }
  }

  destroy() {
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && typeof m.destroy === 'function') {
        m.destroy();
      }
    }
    this.members.length = 0;
  }
}
