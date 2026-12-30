function getSpriteTransform(s) {
  const fw = s.frameWidth;
  const fh = s.frameHeight;
  const ox = s.origin ? s.origin.x : fw * 0.5;
  const oy = s.origin ? s.origin.y : fh * 0.5;
  const offX = s.offset ? s.offset.x : 0;
  const offY = s.offset ? s.offset.y : 0;
  const angle = s.angle || 0;

  if (angle === 0) {
    const x0 = s.x - offX;
    const y0 = s.y - offY;
    return {
      rotated: false,
      x0,
      y0,
      ax: x0 + ox,
      ay: y0 + oy,
      ox,
      oy,
      cos: 1,
      sin: 0,
      minX: x0,
      minY: y0,
      maxX: x0 + fw,
      maxY: y0 + fh,
    };
  }

  const rad = angle * (Math.PI / 180);
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const ax = s.x + ox - offX;
  const ay = s.y + oy - offY;

  const lx0 = -ox;
  const ly0 = -oy;
  const lx1 = fw - ox;
  const ly1 = fh - oy;

  const c0x = ax + lx0 * cos - ly0 * sin;
  const c0y = ay + lx0 * sin + ly0 * cos;
  const c1x = ax + lx1 * cos - ly0 * sin;
  const c1y = ay + lx1 * sin + ly0 * cos;
  const c2x = ax + lx0 * cos - ly1 * sin;
  const c2y = ay + lx0 * sin + ly1 * cos;
  const c3x = ax + lx1 * cos - ly1 * sin;
  const c3y = ay + lx1 * sin + ly1 * cos;

  return {
    rotated: true,
    x0: s.x - offX,
    y0: s.y - offY,
    ax,
    ay,
    ox,
    oy,
    cos,
    sin,
    minX: Math.min(c0x, c1x, c2x, c3x),
    minY: Math.min(c0y, c1y, c2y, c3y),
    maxX: Math.max(c0x, c1x, c2x, c3x),
    maxY: Math.max(c0y, c1y, c2y, c3y),
  };
}

export class FlxCollision {
  static pixelPerfectCheck(contact, target, alphaTolerance = 200) {
    if (!contact || !target) return false;
    if (contact.frameWidth <= 0 || contact.frameHeight <= 0) return false;
    if (target.frameWidth <= 0 || target.frameHeight <= 0) return false;

    const tA = getSpriteTransform(contact);
    const tB = getSpriteTransform(target);

    const ix0 = Math.floor(Math.max(tA.minX, tB.minX));
    const iy0 = Math.floor(Math.max(tA.minY, tB.minY));
    const ix1 = Math.ceil(Math.min(tA.maxX, tB.maxX));
    const iy1 = Math.ceil(Math.min(tA.maxY, tB.maxY));

    if (ix0 >= ix1 || iy0 >= iy1) {
      return false;
    }

    const alphaA = contact.getCurrentFrameAlphaData();
    const alphaB = target.getCurrentFrameAlphaData();
    if (!alphaA || !alphaB) return false;

    const wA = alphaA.width;
    const hA = alphaA.height;
    const dataA = alphaA.data;
    const wB = alphaB.width;
    const hB = alphaB.height;
    const dataB = alphaB.data;

    if (!tA.rotated && !tB.rotated) {
      const baseAx = Math.floor(tA.x0);
      const baseAy = Math.floor(tA.y0);
      const baseBx = Math.floor(tB.x0);
      const baseBy = Math.floor(tB.y0);

      for (let wy = iy0; wy < iy1; wy++) {
        const lyA = wy - baseAy;
        if (lyA < 0 || lyA >= hA) continue;
        const lyB = wy - baseBy;
        if (lyB < 0 || lyB >= hB) continue;
        const rowA = lyA * wA;
        const rowB = lyB * wB;

        for (let wx = ix0; wx < ix1; wx++) {
          const lxA = wx - baseAx;
          if (lxA < 0 || lxA >= wA) continue;
          if (dataA[((rowA + lxA) << 2) + 3] < alphaTolerance) continue;

          const lxB = wx - baseBx;
          if (lxB < 0 || lxB >= wB) continue;
          if (dataB[((rowB + lxB) << 2) + 3] >= alphaTolerance) {
            return true;
          }
        }
      }
      return false;
    }

    for (let wy = iy0; wy < iy1; wy++) {
      const dyA = wy - tA.ay;
      const dyB = wy - tB.ay;
      for (let wx = ix0; wx < ix1; wx++) {
        let lxA;
        let lyA;
        if (tA.rotated) {
          const dxA = wx - tA.ax;
          lxA = Math.floor(dxA * tA.cos + dyA * tA.sin + tA.ox);
          lyA = Math.floor(-dxA * tA.sin + dyA * tA.cos + tA.oy);
        } else {
          lxA = Math.floor(wx - tA.x0);
          lyA = Math.floor(wy - tA.y0);
        }
        if (lxA < 0 || lxA >= wA || lyA < 0 || lyA >= hA) continue;
        if (dataA[((lyA * wA + lxA) << 2) + 3] < alphaTolerance) continue;

        let lxB;
        let lyB;
        if (tB.rotated) {
          const dxB = wx - tB.ax;
          lxB = Math.floor(dxB * tB.cos + dyB * tB.sin + tB.ox);
          lyB = Math.floor(-dxB * tB.sin + dyB * tB.cos + tB.oy);
        } else {
          lxB = Math.floor(wx - tB.x0);
          lyB = Math.floor(wy - tB.y0);
        }
        if (lxB < 0 || lxB >= wB || lyB < 0 || lyB >= hB) continue;
        if (dataB[((lyB * wB + lxB) << 2) + 3] >= alphaTolerance) {
          return true;
        }
      }
    }

    return false;
  }
}
