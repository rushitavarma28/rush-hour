// ---------------------------------------------------------------------
// Fine-grained navigation grid + A* for customers. Furniture changes
// rebuild the grid so guests never walk through tables.
// ---------------------------------------------------------------------

const CELL = 16;
const COLS = 60;
const ROWS = 34;
const CLEARANCE = 7;

export class Navigation {
  constructor(width = 960, height = 540) {
    this.width = width;
    this.height = height;
    this.solids = [];
    this.blocked = new Uint8Array(COLS * ROWS);
  }

  setSolids(solids) {
    this.solids = solids;
    this.rebuild();
  }

  rebuild() {
    this.blocked.fill(0);
    for (let gy = 0; gy < ROWS; gy++) {
      for (let gx = 0; gx < COLS; gx++) {
        const x = gx * CELL + CELL / 2;
        const y = gy * CELL + CELL / 2;
        // stay inside the café floor (doors still reachable at y ~ 500)
        if (x < 6 || x > 954 || y < 100 || y > 512) {
          this.blocked[gy * COLS + gx] = 1;
          continue;
        }
        for (const s of this.solids) {
          if (
            x > s.x - CLEARANCE &&
            x < s.x + s.w + CLEARANCE &&
            y > s.y - CLEARANCE &&
            y < s.y + s.h + CLEARANCE
          ) {
            this.blocked[gy * COLS + gx] = 1;
            break;
          }
        }
      }
    }
  }

  index(gx, gy) {
    return gy * COLS + gx;
  }

  walkable(gx, gy) {
    if (gx < 0 || gy < 0 || gx >= COLS || gy >= ROWS) return false;
    return this.blocked[this.index(gx, gy)] === 0;
  }

  walkableAt(x, y) {
    return this.walkable(Math.floor(x / CELL), Math.floor(y / CELL));
  }

  nearestWalkable(x, y, maxRadius = 14) {
    const gx = Math.max(0, Math.min(COLS - 1, Math.floor(x / CELL)));
    const gy = Math.max(0, Math.min(ROWS - 1, Math.floor(y / CELL)));
    if (this.walkable(gx, gy)) return { x: gx * CELL + CELL / 2, y: gy * CELL + CELL / 2, gx, gy };
    for (let r = 1; r <= maxRadius; r++) {
      let best = null;
      let bestD = Infinity;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const nx = gx + dx, ny = gy + dy;
          if (!this.walkable(nx, ny)) continue;
          const wx = nx * CELL + CELL / 2;
          const wy = ny * CELL + CELL / 2;
          const d = (wx - x) ** 2 + (wy - y) ** 2;
          if (d < bestD) { bestD = d; best = { x: wx, y: wy, gx: nx, gy: ny }; }
        }
      }
      if (best) return best;
    }
    return null;
  }

  // Line of sight on the nav grid (used to smooth paths).
  lineClear(x1, y1, x2, y2) {
    const steps = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) / (CELL * 0.45));
    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      if (!this.walkableAt(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)) return false;
    }
    return true;
  }

  findPath(startX, startY, endX, endY) {
    const start = this.nearestWalkable(startX, startY);
    const end = this.nearestWalkable(endX, endY);
    if (!start || !end) return [];
    if (start.gx === end.gx && start.gy === end.gy) return [{ x: endX, y: endY }];

    const open = [];
    const openMap = new Map();
    const closed = new Uint8Array(COLS * ROWS);
    const came = new Int32Array(COLS * ROWS).fill(-1);
    const gScore = new Float32Array(COLS * ROWS).fill(Infinity);
    const fScore = new Float32Array(COLS * ROWS).fill(Infinity);
    const si = this.index(start.gx, start.gy);
    const ei = this.index(end.gx, end.gy);
    gScore[si] = 0;
    const h = (gx, gy) => Math.hypot(gx - end.gx, gy - end.gy);
    fScore[si] = h(start.gx, start.gy);
    open.push({ i: si, gx: start.gx, gy: start.gy, f: fScore[si] });
    openMap.set(si, true);

    const dirs = [
      [0, -1, 1], [1, 0, 1], [0, 1, 1], [-1, 0, 1],
      [1, -1, 1.414], [1, 1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414],
    ];

    let iterations = 0;
    while (open.length && iterations++ < 4000) {
      // tiny open set, linear pop is fine
      let bestIdx = 0;
      for (let i = 1; i < open.length; i++) if (open[i].f < open[bestIdx].f) bestIdx = i;
      const cur = open.splice(bestIdx, 1)[0];
      openMap.delete(cur.i);
      if (cur.i === ei) return this.reconstruct(came, cur.i, endX, endY);
      if (closed[cur.i]) continue;
      closed[cur.i] = 1;
      for (const [dx, dy, cost] of dirs) {
        const nx = cur.gx + dx, ny = cur.gy + dy;
        if (!this.walkable(nx, ny)) continue;
        if (dx !== 0 && dy !== 0) {
          if (!this.walkable(cur.gx + dx, cur.gy) || !this.walkable(cur.gx, cur.gy + dy)) continue;
        }
        const ni = this.index(nx, ny);
        if (closed[ni]) continue;
        const tentative = gScore[cur.i] + cost;
        if (tentative < gScore[ni]) {
          came[ni] = cur.i;
          gScore[ni] = tentative;
          fScore[ni] = tentative + h(nx, ny);
          if (!openMap.has(ni)) {
            open.push({ i: ni, gx: nx, gy: ny, f: fScore[ni] });
            openMap.set(ni, true);
          } else {
            const o = open.find((n) => n.i === ni);
            if (o) o.f = fScore[ni];
          }
        }
      }
    }
    return [];
  }

  reconstruct(came, endIndex, endX, endY) {
    const cells = [];
    let cur = endIndex;
    while (cur !== -1) {
      cells.push(cur);
      cur = came[cur];
    }
    cells.reverse();
    let points = cells.map((i) => {
      const gx = i % COLS;
      const gy = Math.floor(i / COLS);
      return { x: gx * CELL + CELL / 2, y: gy * CELL + CELL / 2 };
    });
    // Replace the last point with the exact destination if the final cell is clear.
    if (points.length) points[points.length - 1] = { x: endX, y: endY };
    // line-of-sight smoothing
    if (points.length > 2) {
      const smoothed = [points[0]];
      let anchor = 0;
      while (anchor < points.length - 1) {
        let next = points.length - 1;
        for (let j = points.length - 1; j > anchor + 1; j--) {
          if (this.lineClear(points[anchor].x, points[anchor].y, points[j].x, points[j].y)) {
            next = j;
            break;
          }
        }
        smoothed.push(points[next]);
        anchor = next;
      }
      points = smoothed;
    }
    return points;
  }
}
