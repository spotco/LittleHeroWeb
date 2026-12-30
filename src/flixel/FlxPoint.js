export class FlxPoint {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  make(x = 0, y = 0) {
    this.x = x;
    this.y = y;
    return this;
  }
}

export class Vector3D {
  constructor(x = 0, y = 0, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  get length() {
    return Math.hypot(this.x, this.y, this.z);
  }

  normalize() {
    const l = this.length;
    if (l > 0) {
      this.x /= l;
      this.y /= l;
      this.z /= l;
    }
    return l;
  }

  scaleBy(s) {
    this.x *= s;
    this.y *= s;
    this.z *= s;
  }

  crossProduct(v) {
    return new Vector3D(
      this.y * v.z - this.z * v.y,
      this.z * v.x - this.x * v.z,
      this.x * v.y - this.y * v.x
    );
  }

  setTo(x, y, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }
}
