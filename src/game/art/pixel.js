// ---------------------------------------------------------------------
// Tiny pixel-art painting toolkit. All art is authored in "art pixels"
// and rendered at 2x (world) or 4x (icons/portraits) with no smoothing.
// ---------------------------------------------------------------------

export const C = {
  ink: '#2b211b',
  ink2: '#3d2e23',
  outline: '#33251d',
  woodDark: '#5a3e2d',
  wood: '#8a5f42',
  woodLight: '#a97a52',
  woodPale: '#c79a6b',
  woodDeep: '#463024',
  cream: '#f6e7c9',
  cream2: '#efdcb9',
  cream3: '#e2cba4',
  sage: '#8ba382',
  sage2: '#a8bf9e',
  sageDark: '#61795d',
  sageDeep: '#44583f',
  caramel: '#d69a62',
  caramelDeep: '#b8783f',
  coral: '#d97a5f',
  gold: '#e9b965',
  goldPale: '#f6d99a',
  coffee: '#4a2f22',
  coffee2: '#6c4630',
  tile: '#d8c7a6',
  skin: '#e8b891',
  glass: '#bfd8d2',
  blue: '#8fb3b8',
  pink: '#d9a4a0',
  purple: '#9b8db5',
  white: '#fff7e8',
  red: '#b8563f',
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Painter {
  constructor(aw, ah, s = 2) {
    this.s = s;
    this.aw = aw;
    this.ah = ah;
    this.c = document.createElement('canvas');
    this.c.width = Math.ceil(aw * s);
    this.c.height = Math.ceil(ah * s);
    this.ctx = this.c.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.setTransform(s, 0, 0, s, 0, 0);
  }

  r(x, y, w, h, col) {
    this.ctx.fillStyle = col;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    return this;
  }

  p(x, y, col) {
    this.ctx.fillStyle = col;
    this.ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    return this;
  }

  alpha(a) {
    this.ctx.globalAlpha = a;
    return this;
  }

  reset() {
    this.ctx.globalAlpha = 1;
    return this;
  }

  hline(x, y, w, col) {
    return this.r(x, y, w, 1, col);
  }

  vline(x, y, h, col) {
    return this.r(x, y, 1, h, col);
  }

  line(x0, y0, x1, y1, col) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.p(x0, y0, col);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
    return this;
  }

  ellipse(cx, cy, rx, ry, col) {
    cx = Math.round(cx); cy = Math.round(cy); rx = Math.round(rx); ry = Math.round(ry);
    for (let y = -ry; y <= ry; y++) {
      const span = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.0001))));
      this.r(cx - span, cy + y, span * 2 + 1, 1, col);
    }
    return this;
  }

  ring(cx, cy, rx, ry, col, thickness = 1) {
    for (let t = 0; t < thickness; t++) {
      const rX = rx - t, rY = ry - t;
      for (let y = -rY; y <= rY; y++) {
        const span = Math.floor(rX * Math.sqrt(Math.max(0, 1 - (y * y) / (rY * rY + 0.0001))));
        const x = cx - span;
        if (x >= 0) this.p(cx - span, cy + y, col);
        this.p(cx + span, cy + y, col);
      }
    }
    return this;
  }

  circle(cx, cy, r, col) {
    return this.ellipse(cx, cy, r, r, col);
  }

  // Draws a bitmap defined as an array of strings. '.' and ' ' are transparent.
  bitmap(rows, palette, ox = 0, oy = 0) {
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        const col = palette[ch];
        if (col) this.p(ox + x, oy + y, col);
      }
    }
    return this;
  }

  // Dithered fill used for texture and shadows.
  dither(x, y, w, h, col, step = 2, offset = 0) {
    for (let yy = 0; yy < h; yy++) {
      for (let xx = (yy + offset) % step; xx < w; xx += step) {
        this.p(x + xx, y + yy, col);
      }
    }
    return this;
  }

  gradientV(x, y, w, h, from, to) {
    for (let i = 0; i < h; i++) {
      const t = h <= 1 ? 0 : i / (h - 1);
      this.r(x, y + i, w, 1, mix(from, to, t));
    }
    return this;
  }

  toCanvas() {
    return this.c;
  }
}

export function mix(a, b, t) {
  const pa = hexToRgb(a), pb = hexToRgb(b);
  const r = Math.round(pa.r + (pb.r - pa.r) * t);
  const g = Math.round(pa.g + (pb.g - pa.g) * t);
  const bl = Math.round(pa.b + (pb.b - pa.b) * t);
  return rgbToHex(r, g, bl);
}

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(v, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((v) => clamp(v, 0, 255).toString(16).padStart(2, '0')).join('');
}

export function shade(hex, amount) {
  const { r, g, b } = hexToRgb(hex);
  if (amount >= 0) return rgbToHex(r + (255 - r) * amount, g + (255 - g) * amount, b + (255 - b) * amount);
  return rgbToHex(r * (1 + amount), g * (1 + amount), b * (1 + amount));
}

export function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

export function addTexture(scene, key, painter) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, painter.toCanvas());
}

export function makeIcon(aw, ah, scale, draw) {
  const p = new Painter(aw, ah, scale);
  draw(p);
  return p.c.toDataURL('image/png');
}

export function textureIcon(scene, key) {
  const source = scene.textures.get(key)?.getSourceImage();
  if (!source) return '';
  if (source instanceof HTMLCanvasElement) return source.toDataURL('image/png');
  return '';
}

export function frameSheet(scene, key, painter) {
  addTexture(scene, key, painter);
}
