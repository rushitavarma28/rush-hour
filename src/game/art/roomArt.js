import { Painter, C, mulberry32, mix, shade, hexA } from './pixel.js';

// The café shell, painted as a soft illustrated interior at 480x270 art
// units (rendered at 2x). Warm woods, sage wainscoting, tiled bar wall,
// a marble counter, and a bakery sideboard along the right wall.
export function drawRoom() {
  const p = new Painter(480, 270, 2);
  const rnd = mulberry32(20261211);

  p.r(0, 0, 480, 270, C.ink2);
  drawFloor(p, rnd);
  drawWall(p, rnd);
  drawBakeryWall(p, rnd);
  drawWindow(p, 24, 8, 96, 31, 'left');
  drawWindow(p, 344, 8, 96, 31, 'right');
  drawMenuBoard(p, 156, 5, 72, 40);
  drawWallShelf(p, 246, 8);
  drawWallArt(p, 305, 10, 'landscape');
  drawWallArt(p, 432, 10, 'botanical');
  drawClock(p, 336, 12);
  drawStringLights(p);
  drawHangingPlants(p);
  drawCounter(p);
  drawSideboard(p);
  drawDoor(p);
  drawFloorDetails(p, rnd);
  drawVignette(p);
  return p;
}

// ---------------------------------------------------------------------
// Floor & architecture
// ---------------------------------------------------------------------
function drawFloor(p, rnd) {
  p.gradRect(0, 48, 480, 222, [
    [0, '#8c5f3f'], [0.18, '#a2724c'], [0.55, '#96673f'], [1, '#7a4f34'],
  ]);
  const tones = ['#a8774f', '#a06f48', '#ab7b53', '#9d6c46', '#a4734c'];
  for (let row = 0; row < 25; row++) {
    const y = 48 + row * 9;
    if (y > 260) break;
    const base = tones[row % tones.length];
    p.r(0, y, 480, 9, base);
    p.r(0, y, 480, 1, 'rgba(255,222,173,0.16)');
    p.r(0, y + 8, 480, 1, 'rgba(66,42,28,0.30)');
    const offset = (row * 73 + 19) % 96;
    for (let x = offset; x < 480; x += 78 + (row % 3) * 12) {
      p.r(x, y + 1, 1, 8, 'rgba(69,44,29,0.26)');
      p.r(x + 1, y + 1, 1, 7, 'rgba(255,225,180,0.06)');
    }
    // wood grain: gentle curved strokes
    for (let i = 0; i < 5; i++) {
      const gx = rnd() * 480;
      const gy = y + 2 + rnd() * 5;
      p.curve([[gx, gy], [gx + 16 + rnd() * 20, gy + (rnd() - 0.5) * 1.6], [gx + 40 + rnd() * 20, gy]], rnd() > 0.45 ? 'rgba(236,196,148,0.13)' : 'rgba(76,48,31,0.15)', 0.8);
    }
  }
  // soft pooling sunlight from the two windows
  p.radial(92, 128, 112, 76, [[0, 'rgba(255,224,163,0.20)'], [0.55, 'rgba(255,214,150,0.07)'], [1, 'rgba(255,214,150,0)']]);
  p.radial(404, 118, 104, 72, [[0, 'rgba(255,224,163,0.16)'], [0.55, 'rgba(255,214,150,0.05)'], [1, 'rgba(255,214,150,0)']]);
  p.radial(240, 196, 190, 92, [[0, 'rgba(255,203,130,0.10)'], [1, 'rgba(255,203,130,0)']]);
  // wall/floor shadow
  p.r(0, 48, 480, 2, 'rgba(38,25,17,0.42)');
  p.r(0, 50, 480, 2, 'rgba(255,236,205,0.10)');
  // gentle depth at bottom
  p.gradRect(0, 236, 480, 34, [[0, 'rgba(35,22,15,0)'], [1, 'rgba(35,22,15,0.24)']]);
}

function drawWall(p, rnd) {
  // warm wallpapered wall
  p.gradRect(0, 0, 480, 48, [[0, '#f0dfbf'], [0.65, '#e8d4b0'], [1, '#dfc8a2']]);
  for (let x = 0; x < 480; x += 8) {
    p.r(x, 2, 4, 30, 'rgba(255,248,231,0.20)');
    p.r(x + 4, 2, 4, 30, 'rgba(184,151,108,0.10)');
  }
  // botanical motif in soft sage
  for (let row = 0; row < 3; row++) {
    for (let x = 10 + (row % 2) * 12; x < 480; x += 24) {
      const y = 7 + row * 9;
      p.curve([[x, y + 3], [x + 2, y + 1], [x + 4, y - 1]], 'rgba(111,142,101,0.24)', 0.9);
      p.ell(x + 1.6, y + 0.8, 1.5, 0.9, 'rgba(111,142,101,0.20)');
      p.ell(x + 4.2, y + 2.2, 1.7, 1.0, 'rgba(111,142,101,0.16)');
    }
  }
  // crown molding
  p.gradRect(0, 0, 480, 3, [[0, '#5b4130'], [1, '#7a5840']]);
  p.r(0, 3, 480, 1, 'rgba(255,240,212,0.35)');
  // picture rail
  p.gradRect(0, 29, 480, 2.4, [[0, '#b98c5d'], [0.5, '#d7b07e'], [1, '#966a43']]);
  p.r(0, 31.4, 480, 1, 'rgba(60,40,27,0.35)');

  // sage wainscoting
  p.gradRect(0, 32, 480, 16, [[0, '#9bae94'], [0.55, '#86997f'], [1, '#71866d']]);
  p.r(0, 32, 480, 1, 'rgba(255,248,228,0.35)');
  p.r(0, 33, 480, 1, 'rgba(64,86,63,0.35)');
  for (let x = 0; x < 480; x += 32) {
    p.rr(x + 3, 35.5, 26, 8.5, 1.2, 'rgba(255,246,222,0.09)', 'rgba(63,87,64,0.32)', 0.7);
    p.r(x + 4, 36.5, 24, 1, 'rgba(255,250,232,0.13)');
    p.r(x + 2, 34, 1, 13, 'rgba(60,84,61,0.35)');
  }
  p.r(0, 44, 480, 2, 'rgba(61,83,59,0.65)');
  p.gradRect(0, 46, 480, 3, [[0, '#6d4b34'], [1, '#4a3425']]);
  p.r(0, 46, 480, 0.8, 'rgba(255,232,192,0.25)');
  // tiny scuffs & character
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 480, y = 35 + rnd() * 10;
    p.r(x, y, 1 + rnd() * 3, 0.6, 'rgba(58,79,57,0.18)');
  }
}

// Tiled wall behind the counter + back shelves.
function drawBakeryWall(p, rnd) {
  const x0 = 44, y0 = 48, w = 296, h = 62;
  // base tile
  p.gradRect(x0, y0, w, h, [[0, '#e6d5b4'], [0.6, '#dcc8a5'], [1, '#d2bc97']]);
  const tw = 10, th = 8;
  for (let y = 0; y < h; y += th) {
    for (let x = 0; x < w; x += tw) {
      const alt = ((x / tw) + (y / th)) % 2 === 0;
      const col = alt ? 'rgba(255,247,229,0.33)' : 'rgba(188,160,122,0.16)';
      p.r(x0 + x, y0 + y, tw, th, col);
      p.r(x0 + x + 1, y0 + y + 1, tw - 2, 1.2, 'rgba(255,250,236,0.23)');
      p.r(x0 + x + 1, y0 + y + th - 2, tw - 2, 1, 'rgba(143,113,79,0.12)');
    }
  }
  for (let x = 0; x <= w; x += tw) p.r(x0 + x, y0, 0.7, h, 'rgba(128,101,72,0.22)');
  for (let y = 0; y <= h; y += th) p.r(x0, y0 + y, w, 0.7, 'rgba(128,101,72,0.18)');
  p.r(x0, y0, 3, h, 'rgba(59,40,27,0.24)');
  p.r(x0 + w - 2, y0, 2, h, 'rgba(59,40,27,0.16)');
  p.r(x0, y0, w, 2, 'rgba(47,32,22,0.32)');

  // floating back shelf of jars, tins and trailing plants
  const sy = 63;
  p.shadow(x0 + w / 2, sy + 4.5, 146, 4, 0.18);
  p.gradRR(x0 + 4, sy, w - 8, 4, 1, [[0, '#c2955f'], [0.5, '#a7784a'], [1, '#7d5736']]);
  p.rr(x0 + 6, sy - 1, 3, 3, 0.8, '#6b4a35');
  p.rr(x0 + w - 10, sy - 1, 3, 3, 0.8, '#6b4a35');
  const shelfX = x0 + 10;
  const jars = [
    { x: shelfX, w: 9, h: 11, body: '#e8d6b3', lid: '#b8783f', label: '#8ba382' },
    { x: shelfX + 13, w: 8, h: 9, body: '#c98d5a', lid: '#7b4a2e', label: '#f6e7c9' },
    { x: shelfX + 25, w: 10, h: 12, body: '#f0e2c5', lid: '#8a5f42', label: '#d97a5f' },
    { x: shelfX + 41, w: 8, h: 8, body: '#9db28f', lid: '#6b7f5f', label: '#f6e7c9' },
    { x: shelfX + 53, w: 9, h: 11, body: '#e4c28a', lid: '#a06a3e', label: '#7e6a58' },
    { x: shelfX + 68, w: 8, h: 10, body: '#d8b79a', lid: '#8a5f42', label: '#8ba382' },
    { x: shelfX + 82, w: 10, h: 9, body: '#c7d1c0', lid: '#6f8b6f', label: '#b8783f' },
    { x: shelfX + 97, w: 9, h: 12, body: '#f1dfbd', lid: '#b8783f', label: '#d97a5f' },
  ];
  for (const j of jars) {
    const jy = sy - j.h;
    p.shadow(j.x + j.w / 2, sy - 0.5, j.w * 0.7, 1.8, 0.22);
    p.rr(j.x, jy, j.w, j.h, 2.2, j.body, 'rgba(60,40,28,0.35)', 0.6);
    p.rr(j.x + 0.8, jy + 0.6, j.w * 0.32, j.h - 2.2, 1.6, 'rgba(255,250,235,0.35)');
    p.rr(j.x + 1, jy - 1.4, j.w - 2, 2, 0.8, j.lid);
    p.rr(j.x + 1.6, jy + j.h * 0.36, j.w - 3.2, j.h * 0.36, 0.8, 'rgba(255,247,232,0.8)');
    p.r(j.x + 2.4, jy + j.h * 0.47, j.w - 4.8, 1.2, j.label);
  }
  // tiny stack of cups + trailing plant at shelf ends
  for (let i = 0; i < 3; i++) {
    p.rr(shelfX + 112, sy - 3 - i * 2.4, 8, 2.4, 0.8, i === 2 ? '#f6e7c9' : '#e5d1ad', 'rgba(60,40,28,0.3)', 0.5);
  }
  p.rr(shelfX + 124, sy - 7, 9, 7, 1.4, '#b8783f');
  p.rr(shelfX + 125, sy - 8, 7, 2, 0.8, '#d69a62');
  p.curve([[shelfX + 127, sy - 8], [shelfX + 124, sy - 13], [shelfX + 119, sy - 11]], '#5c7558', 1);
  p.ell(shelfX + 123, sy - 14, 3.6, 2.2, '#7b976f');
  p.ell(shelfX + 119, sy - 11, 3, 1.8, '#8ba382');
  p.ell(shelfX + 130, sy - 12, 3.4, 2, '#6f8e66');
  p.curve([[shelfX + 130, sy - 7], [shelfX + 141, sy - 4], [shelfX + 138, sy + 3]], '#61795d', 1);
  for (const [lx, ly] of [[135, -2], [140, 0], [137, 2], [142, 3]]) {
    p.ell(shelfX + lx, sy + ly, 2.2, 1.4, '#7b976f');
  }

  // hanging rail with copper pans & utensils above the counter
  p.rr(x0 + 12, 53, 270, 1.4, 0.7, 'rgba(120,92,62,0.75)');
  for (let i = 0; i < 7; i++) {
    const ux = x0 + 28 + i * 37;
    p.vline(ux, 54, 4 + (i % 3) * 2, 'rgba(88,66,46,0.55)');
  }
  // utensils: ladle, whisk, small copper pot
  for (const [ux, kind] of [[x0 + 28, 'ladle'], [x0 + 65, 'whisk'], [x0 + 139, 'pot'], [x0 + 213, 'whisk'], [x0 + 250, 'ladle']]) {
    if (kind === 'ladle') {
      p.sline(ux, 58, ux, 66, '#8b8f93', 1.2);
      p.ell(ux, 67.4, 2.7, 2.2, '#a7abae', 'rgba(50,40,32,0.4)', 0.5);
      p.ell(ux - 0.6, 66.8, 1.4, 1, 'rgba(255,250,235,0.45)');
    } else if (kind === 'whisk') {
      p.sline(ux, 57, ux, 61, '#8a5f42', 1.4);
      p.ell(ux, 64, 2.2, 3, null, 'rgba(150,155,158,0.9)', 0.7);
      p.sline(ux, 61, ux - 1.5, 65.5, 'rgba(150,155,158,0.7)', 0.6);
      p.sline(ux, 61, ux + 1.5, 65.5, 'rgba(150,155,158,0.7)', 0.6);
    } else {
      p.vline(ux, 57, 3, '#6b4a35');
      p.rr(ux - 5, 60, 10, 6, 2, '#b96f4d', 'rgba(62,36,25,0.45)', 0.6);
      p.rr(ux - 4, 61, 3, 4, 1.4, 'rgba(255,214,170,0.35)');
      p.rr(ux - 5.5, 59.4, 11, 1.6, 0.8, '#d18a61');
    }
  }
}

function drawWindow(p, x, y, w, h, side) {
  // soft glow around window
  p.glow(x + w / 2, y + h / 2 + 4, w * 0.95, '#ffd99b', 0.2);
  // outer frame
  p.shadow(x + w / 2, y + h + 4, w * 0.56, 4, 0.25);
  p.rr(x - 4, y - 3, w + 8, h + 8, 3, '#553c2b', 'rgba(40,26,18,0.6)', 1);
  p.rr(x - 2.5, y - 1.5, w + 5, h + 5, 2.2, '#8a6244');
  p.rr(x - 1.5, y - 0.5, w + 3, h + 3, 1.6, '#6b4a35');
  // glass sky
  const gy = y + 1.5, gh = h - 1;
  p.gradRect(x + 1, gy, w - 2, gh, [
    [0, '#7d86a8'], [0.35, '#b38da2'], [0.65, '#e9a983'], [1, '#f8d39a'],
  ]);
  // warm sun low on horizon
  p.radial(x + w * (side === 'left' ? 0.7 : 0.28), gy + gh * 0.72, 18, 18, [
    [0, 'rgba(255,240,196,0.95)'], [0.28, 'rgba(255,222,158,0.7)'], [1, 'rgba(255,213,140,0)'],
  ]);
  p.ell(x + w * (side === 'left' ? 0.7 : 0.28), gy + gh * 0.7, 4.5, 4.5, '#fff0c3');
  // clouds
  const cloud = (cx, cy, s) => {
    p.radial(cx, cy, 14 * s, 4.5 * s, [[0, 'rgba(255,239,220,0.62)'], [1, 'rgba(255,239,220,0)']]);
    p.ell(cx - 4 * s, cy + 0.6, 4 * s, 1.5 * s, 'rgba(255,242,225,0.5)');
    p.ell(cx + 2 * s, cy - 0.2, 5 * s, 2 * s, 'rgba(255,242,225,0.45)');
  };
  cloud(x + 24, y + 9, 1);
  cloud(x + 66, y + 14, 0.8);
  cloud(x + 46, y + 6, 0.65);
  // distant town skyline
  const base = gy + gh;
  const roofs = [
    [1, 9, 15, 8], [17, 14, 12, 11], [30, 8, 16, 6], [48, 16, 10, 10],
    [60, 7, 14, 7], [74, 12, 14, 9], [90, 5, 10, 6],
  ];
  for (let i = 0; i < roofs.length; i++) {
    const [rx, rh, rw, rgap] = roofs[i];
    const ox = x + rx * (w / 100);
    if (ox > x + w - 4) continue;
    const col = i % 2 ? '#6a5667' : '#5c4d5e';
    p.rr(ox, base - rh, rw, rh + 1, 1, col);
    p.r(ox + 1, base - rh - rgap * 0.25, rw - 2, 2.5, '#4e4052');
    if (i % 3 === 0) p.rr(ox + rw * 0.4, base - rh - 4, 2, 4, '#4e4052');
    // lit windows
    for (let k = 0; k < 4; k++) {
      const lx = ox + 2 + ((k * 5 + i * 3) % Math.max(3, rw - 4));
      const ly = base - rh + 2.5 + ((k * 3) % Math.max(3, rh - 3));
      p.r(lx, ly, 1.4, 1.8, k % 2 ? 'rgba(255,220,150,0.85)' : 'rgba(255,235,185,0.5)');
    }
  }
  p.gradRect(x + 1, base - 5, w - 2, 5, [[0, 'rgba(74,56,72,0)'], [1, 'rgba(54,42,56,0.75)']]);
  // window mullions
  const mx = x + w / 2;
  p.rr(mx - 1.2, gy, 2.4, gh, 0.8, '#e9d7b7');
  p.rr(mx + 0.5, gy, 0.8, gh, 0.4, 'rgba(84,60,42,0.35)');
  p.rr(x + 1, gy + gh * 0.48, w - 2, 2, 0.8, '#e9d7b7');
  p.rr(x + 1, gy + gh * 0.48 + 1.4, w - 2, 0.8, 0.4, 'rgba(84,60,42,0.3)');
  // glass reflections
  p.sline(x + 12, gy + gh - 2, x + 38, gy + 5, 'rgba(255,248,235,0.26)', 2.2);
  p.sline(x + 19, gy + gh - 2, x + 42, gy + 8, 'rgba(255,248,235,0.13)', 1.2);
  p.sline(x + 58, gy + gh - 3, x + 76, gy + 8, 'rgba(255,248,235,0.16)', 1.6);
  // curtains with folds
  const curtain = (cx0, flip) => {
    const cw = 9;
    p.ctx.save();
    p.ctx.translate(cx0 + (flip ? cw : 0), 0);
    p.ctx.scale(flip ? -1 : 1, 1);
    p.curve([[0, y - 3], [cw + 2, y - 2], [cw - 2, y + h * 0.45], [cw - 5, y + h + 2], [1, y + h + 2], [-1, y + h * 0.5], [-1, y - 1]], '#738a6b', 1.2, true);
    p.fillPath([[0, y - 2], [cw - 1, y - 1], [cw - 5, y + h + 1], [0, y + h + 1]], '#7e9575');
    p.smoothPath([[2, y - 1], [3, y + h * 0.4], [1.5, y + h]], 'rgba(250,246,226,0.25)', 1.1);
    p.smoothPath([[cw - 2.5, y], [cw - 4, y + h * 0.4], [cw - 5.5, y + h]], 'rgba(53,72,52,0.38)', 1.2);
    p.ctx.restore();
  };
  curtain(x - 6, false);
  curtain(x + w - 3, true);
  // curtain rod
  p.rr(x - 9, y - 6, w + 18, 2.2, 1.1, '#8d6645');
  p.r(x - 9, y - 6, w + 18, 0.7, 'rgba(255,236,205,0.4)');
  p.ell(x - 10, y - 5, 2.2, 2.2, '#b8925b');
  p.ell(x + w + 10, y - 5, 2.2, 2.2, '#b8925b');

  // wooden sill with herbs
  p.rr(x - 6, y + h + 1, w + 12, 4.2, 1.2, '#c1925f', 'rgba(64,42,28,0.5)', 0.8);
  p.rr(x - 5, y + h + 1.3, w + 10, 1.2, 0.6, 'rgba(255,235,204,0.45)');
  p.rr(x - 4, y + h + 4.4, w + 8, 1.4, 0.6, 'rgba(70,45,30,0.35)');
  // potted herbs on sill
  const pots = side === 'left' ? [[x + 8, '#c47b52'], [x + w - 20, '#8ba382']] : [[x + 14, '#d69a62'], [x + w - 16, '#b86f55']];
  for (const [px, potCol] of pots) {
    const py = y + h - 5;
    p.rr(px, py + 3, 9, 7, 1.6, potCol, 'rgba(55,36,25,0.45)', 0.6);
    p.rr(px - 0.6, py + 2.6, 10.2, 2, 0.8, shade(potCol, 0.18));
    p.rr(px + 1, py + 5, 2, 4, 0.8, 'rgba(255,240,214,0.25)');
    for (let i = 0; i < 5; i++) {
      const a = -1.2 + i * 0.55;
      const lx = px + 4.5 + Math.cos(a) * 5;
      const ly = py + 2.5 + Math.sin(a) * 5.5;
      p.sline(px + 4.5, py + 2.8, lx, ly, '#587451', 0.9);
      p.ell(lx, ly, 2.4, 1.4, i % 2 ? '#7a986d' : '#8ba382');
    }
  }
}

function drawMenuBoard(p, x, y, w, h) {
  p.vline(x + 15, y - 4, 5, '#3d2e23');
  p.vline(x + w - 15, y - 4, 5, '#3d2e23');
  p.shadow(x + w / 2, y + h + 2, w * 0.55, 4, 0.22);
  // wood frame
  p.rr(x - 2, y - 2, w + 4, h + 4, 2.5, '#553b29', 'rgba(34,22,15,0.6)', 1);
  p.rr(x - 1, y - 1, w + 2, h + 2, 2, '#8a6042');
  p.rr(x, y, w, h, 1.5, '#3c4941');
  p.gradRect(x + 2, y + 2, w - 4, h - 4, [[0, '#3f4e45'], [1, '#333f38']]);
  // chalk smudges
  p.radial(x + w * 0.5, y + h * 0.55, 30, 14, [[0, 'rgba(255,250,235,0.06)'], [1, 'rgba(255,250,235,0)']]);
  for (let i = 0; i < 5; i++) {
    p.r(x + 8 + (i * 13) % 46, y + 8 + (i * 7) % 28, 8 + (i % 3) * 4, 0.6, 'rgba(246,232,206,0.12)');
  }
  // chalk heading
  p.rr(x + 13, y + 6, 46, 4.5, 1.2, 'rgba(255,246,224,0.08)');
  p.curve([[x + 16, y + 9], [x + 20, y + 5], [x + 24, y + 9], [x + 28, y + 5], [x + 32, y + 9], [x + 36, y + 5], [x + 40, y + 9], [x + 44, y + 5], [x + 48, y + 9], [x + 52, y + 5], [x + 56, y + 9]], 'rgba(255,238,204,0.72)', 1.1);
  // menu lines & prices
  const lines = [
    [15, 16, 22, '#8ba382'], [42, 16, 10, '#f0d6a5'],
    [13, 22, 18, '#e9c58a'], [42, 22, 10, '#f0d6a5'],
    [16, 28, 24, '#d9b59a'], [43, 28, 9, '#f0d6a5'],
    [13, 34, 17, '#9db28f'], [42, 34, 10, '#f0d6a5'],
  ];
  for (const [lx, ly, lw, col] of lines) {
    p.rr(x + lx, y + ly, lw, 1.4, 0.7, col);
  }
  // cup doodle + little star
  const dx = x + w - 19, dy = y + 10;
  p.curve([[dx, dy], [dx + 1, dy + 5], [dx + 6, dy + 5], [dx + 7, dy]], 'rgba(246,232,206,0.8)', 1);
  p.sline(dx, dy, dx + 7, dy, 'rgba(246,232,206,0.8)', 1);
  p.curve([[dx + 7, dy + 1.2], [dx + 10, dy + 1.5], [dx + 10, dy + 3.5], [dx + 7, dy + 4]], 'rgba(246,232,206,0.7)', 0.9);
  p.curve([[dx + 2, dy - 1], [dx + 2.6, dy - 3.2], [dx + 2, dy - 4.2]], 'rgba(246,232,206,0.5)', 0.9);
  p.curve([[dx + 4.6, dy - 1], [dx + 5.2, dy - 3], [dx + 4.8, dy - 4]], 'rgba(246,232,206,0.4)', 0.9);
  p.ell(dx + 3.4, dy + 8.5, 4.4, 1.1, 'rgba(246,232,206,0.55)');
  // brass corner caps
  for (const [cx, cy] of [[x - 1, y - 1], [x + w - 3, y - 1], [x - 1, y + h - 3], [x + w - 3, y + h - 3]]) {
    p.rr(cx, cy, 4, 4, 0.8, '#c49e63');
    p.r(cx + 1, cy + 1, 1.4, 1.2, '#f0d39a');
  }
  // chalk ledge
  p.rr(x - 2, y + h + 1, w + 4, 2.2, 1, '#7d5739');
  p.rr(x + 26, y + h + 1.2, 3, 1.4, 0.5, '#f6e7c9');
}

function drawWallShelf(p, x, y) {
  // two slim shelves with ceramics, books, and a trailing plant
  p.shadow(x + 28, y + 20, 32, 3.5, 0.18);
  for (const [sy, len] of [[y + 3, 34], [y + 17, 54]]) {
    p.rr(x, sy, len, 3, 1, '#7a543c', 'rgba(45,28,19,0.45)', 0.6);
    p.rr(x + 1, sy + 0.3, len - 2, 1, 0.5, '#c49764');
    p.rr(x + 4, sy + 3, 2, 2.4, 0.5, '#5a3e2d');
    p.rr(x + len - 6, sy + 3, 2, 2.4, 0.5, '#5a3e2d');
  }
  // top shelf: little ceramics and succulent
  const top = y + 3;
  p.rr(x + 2, top - 8, 6, 8, 1.6, '#f3e5c8', 'rgba(60,40,28,0.3)', 0.5);
  p.rr(x + 2.5, top - 6.5, 3, 4, 0.8, '#8ba382');
  p.rr(x + 10, top - 6, 7, 6, 1.4, '#d08a63', 'rgba(60,40,28,0.3)', 0.5);
  p.rr(x + 13.5, top - 6, 3.5, 6, 1.2, 'rgba(255,242,220,0.4)');
  p.rr(x + 20, top - 9, 5, 9, 1.2, '#c7a0b1');
  p.rr(x + 21, top - 9, 1.4, 8, 0.6, 'rgba(255,246,232,0.4)');
  p.rr(x + 27, top - 4.5, 7, 4.5, 1.4, '#a57952');
  p.ell(x + 30, top - 6, 3.4, 2.6, '#7b976f');
  p.ell(x + 28, top - 7.6, 2.2, 1.7, '#96ae8c');
  p.ell(x + 32.4, top - 7.2, 2, 1.5, '#688663');
  // bottom shelf: books, tin, trailing ivy
  const bot = y + 17;
  const books = [['#8ba382', 3, 12, 0], ['#d97a5f', 9, 15, 0], ['#e9b965', 14, 11, 0], ['#7e8f9b', 20, 14, 0]];
  for (const [col, bx, bh] of books) {
    p.rr(x + bx, bot - bh, 5, bh, 0.8, col, 'rgba(50,34,24,0.35)', 0.5);
    p.rr(x + bx + 0.8, bot - bh + 2, 3.4, 1, 0.4, 'rgba(255,246,228,0.35)');
    p.rr(x + bx + 0.8, bot - 4, 3.4, 0.8, 0.4, 'rgba(255,246,228,0.25)');
  }
  p.rr(x + 30, bot - 10, 8, 10, 1.4, '#b86a4d', 'rgba(55,32,22,0.4)', 0.5);
  p.rr(x + 31, bot - 8, 6, 4, 0.8, '#f3e5c8');
  p.r(x + 33, bot - 6.6, 2, 1.4, '#b86a4d');
  p.rr(x + 40, bot - 6, 10, 6, 1.4, '#b8783f');
  p.rr(x + 41, bot - 7, 8, 1.8, 0.8, '#d69a62');
  // ivy
  p.curve([[x + 47, bot - 6], [x + 45, bot - 12], [x + 41, bot - 13]], '#5c7558', 1);
  p.ell(x + 45, bot - 13, 3, 2, '#7b976f');
  p.ell(x + 40, bot - 12, 2.4, 1.6, '#8ba382');
  p.curve([[x + 49, bot - 6], [x + 53, bot - 2], [x + 51, bot + 2]], '#61795d', 1);
  p.ell(x + 53, bot - 3, 2.2, 1.4, '#7b976f');
  p.ell(x + 51.5, bot + 2, 2, 1.3, '#688663');
}

function drawWallArt(p, x, y, kind) {
  p.shadow(x + 12, y + 19, 14, 3, 0.2);
  p.rr(x - 2, y - 2, 27, 22, 2, '#5a3e2d', 'rgba(35,22,14,0.55)', 0.8);
  p.rr(x - 1, y - 1, 25, 20, 1.5, '#d8c39c');
  p.rr(x + 0.5, y + 0.5, 22, 17, 1, '#f2e4c8');
  if (kind === 'landscape') {
    p.gradRect(x + 2, y + 2, 19, 14, [[0, '#9a9bbb'], [0.45, '#d7a6a6'], [1, '#f0cb94']]);
    // distant hills
    p.smoothPath([[x + 2, y + 11], [x + 7, y + 7.5], [x + 12, y + 10], [x + 17, y + 6.5], [x + 21, y + 9.5]], '#66785f', 2.2);
    p.smoothPath([[x + 2, y + 13], [x + 8, y + 10.5], [x + 14, y + 12.5], [x + 21, y + 9.8]], '#829372', 2);
    p.r(x + 2, y + 13.4, 19, 2.6, '#576a53');
    p.ell(x + 16.5, y + 5.6, 2.2, 2.2, '#fff0bd');
    p.radial(x + 16.5, y + 5.6, 6, 6, [[0, 'rgba(255,233,170,0.5)'], [1, 'rgba(255,233,170,0)']]);
    p.sline(x + 5, y + 13.2, x + 5, y + 8.4, '#3f4c3c', 0.8);
    p.ell(x + 5, y + 7.6, 2.2, 3.4, '#475a44');
    p.ell(x + 3.8, y + 8.4, 1.4, 2.2, '#566b50');
  } else {
    p.gradRect(x + 2, y + 2, 19, 14, [[0, '#a9b49b'], [1, '#e6d2ae']]);
    // pressed botanical study
    p.smoothPath([[x + 11.5, y + 14.4], [x + 11.8, y + 8], [x + 12, y + 4]], '#587451', 1.1);
    const leaves = [[8, 11.5, -1], [15, 10.6, 1], [8.6, 8.4, -1], [14.7, 7.6, 1], [11.5, 6.2, 0]];
    for (const [lx, ly, dir] of leaves) {
      p.ctx.save();
      p.ctx.translate(x + lx, y + ly);
      p.ctx.rotate(dir * -0.55);
      p.ell(0, 0, 3.4, 1.4, dir >= 0 ? '#7b976f' : '#8ba382');
      p.sline(-2.4, 0, 2.4, 0, 'rgba(60,84,56,0.5)', 0.5);
      p.ctx.restore();
    }
    p.ell(x + 11.5, y + 4.2, 2, 2.6, '#d9a4a0');
    p.r(x + 4, y + 14.2, 15, 0.8, 'rgba(90,62,45,0.35)');
  }
  p.r(x + 2, y + 1.4, 19, 0.7, 'rgba(255,250,238,0.4)');
}

function drawClock(p, x, y) {
  p.shadow(x + 5, y + 6, 7, 2.5, 0.22);
  p.ell(x + 5, y + 5, 6.4, 6.4, '#5a3e2d');
  p.ell(x + 5, y + 5, 5.3, 5.3, '#b8925b');
  p.ell(x + 5, y + 5, 4.4, 4.4, '#f7eddb');
  p.ell(x + 5, y + 5, 4.4, 4.4, null, 'rgba(95,65,40,0.45)', 0.6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    p.r(x + 5 + Math.cos(a) * 3.4 - 0.3, y + 5 + Math.sin(a) * 3.4 - 0.3, 0.9, 0.9, 'rgba(60,42,30,0.55)');
  }
  p.sline(x + 5, y + 5, x + 5, y + 2.7, '#2b211b', 0.9);
  p.sline(x + 5, y + 5, x + 7.1, y + 6.1, '#2b211b', 0.8);
  p.ell(x + 5, y + 5, 0.8, 0.8, '#b8563f');
  p.ell(x + 3.2, y + 2.8, 1.6, 1.2, 'rgba(255,255,255,0.35)');
}

function drawStringLights(p) {
  const points = [[0, 4], [48, 8], [96, 5], [144, 9], [192, 5], [240, 9], [288, 5], [336, 9], [384, 5], [432, 8], [480, 4]];
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const mx = (x1 + x2) / 2;
    const my = Math.max(y1, y2) + 6;
    const pts = [];
    for (let t = 0; t <= 1.001; t += 0.05) {
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
      pts.push([x, y]);
    }
    p.smoothPath(pts, 'rgba(68,50,36,0.65)', 0.8);
    for (let t = 0.16; t < 0.96; t += 0.27) {
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
      p.radial(x, y + 1.5, 7.5, 6.5, [[0, 'rgba(255,224,150,0.5)'], [0.45, 'rgba(255,214,130,0.18)'], [1, 'rgba(255,214,130,0)']]);
      p.rr(x - 0.9, y - 0.2, 1.8, 1.6, 0.4, '#4b3828');
      p.ell(x, y + 1.7, 1.9, 2.3, '#f3c56d');
      p.ell(x - 0.5, y + 1.2, 0.9, 1.2, '#fff0c4');
    }
  }
}

function drawHangingPlants(p) {
  // trailing plants hanging from the picture rail in the left and right corners
  const plant = (px, py, drop) => {
    p.sline(px, 0, px, py, 'rgba(73,52,36,0.75)', 0.8);
    p.ell(px, py + 4, 5.6, 4.6, '#b8783f', 'rgba(55,34,22,0.35)', 0.6);
    p.rr(px - 5, py + 1.5, 10, 2.4, 0.8, '#d69a62');
    for (let i = 0; i < 5; i++) {
      const dir = i % 2 ? 1 : -1;
      const len = drop * (0.55 + (i % 3) * 0.22);
      p.curve([[px + dir * (1 + i * 0.7), py + 5], [px + dir * (4 + i * 1.5), py + 5 + len * 0.5], [px + dir * (3 + i * 1.8), py + 6 + len]], '#5b7755', 0.9);
      for (let k = 0; k < 4; k++) {
        const lx = px + dir * (3 + i * 1.6 + (k % 2) * 1.6);
        const ly = py + 8 + len * (0.25 + k * 0.2);
        p.ell(lx, ly, 2.6, 1.6, k % 2 ? '#7b976f' : '#8ba382');
        p.ell(lx - 0.6, ly - 0.4, 1.2, 0.8, 'rgba(222,238,205,0.4)');
      }
    }
    p.ell(px - 2, py - 1, 3, 2.2, '#6f8e66');
    p.ell(px + 2.4, py - 1.6, 3, 2.2, '#8ba382');
    p.ell(px, py - 3.2, 2.6, 2.2, '#7b976f');
  };
  plant(8, 36, 22);
  plant(470, 36, 24);
}

function drawCounter(p) {
  // cast shadow & base
  p.shadow(192, 145, 160, 8, 0.3);
  p.rr(45, 112, 294, 33, 2, '#6e4932', 'rgba(39,24,16,0.65)', 1.2);
  p.gradRect(49, 117, 286, 24, [[0, '#8c5c3f'], [0.5, '#7c4f35'], [1, '#613e2a']]);
  // paneling
  for (let i = 0; i < 5; i++) {
    const x = 57 + i * 56;
    p.rr(x, 120, 48, 18, 2, 'rgba(48,30,20,0.28)');
    p.rr(x + 2, 121.5, 44, 15, 1.6, 'rgba(202,150,106,0.14)', 'rgba(232,188,144,0.22)', 0.6);
    p.rr(x + 4, 123, 40, 2, 0.8, 'rgba(255,231,196,0.10)');
    p.rr(x + 9, 128, 30, 4, 1.4, 'rgba(55,34,23,0.25)');
  }
  // brass rails
  p.gradRect(52, 139.2, 280, 1.6, [[0, '#8a6b3c'], [0.3, '#e4c078'], [0.65, '#c49e63'], [1, '#79603a']]);
  p.gradRect(46, 113.4, 292, 2.2, [[0, '#a9814f'], [0.5, '#d7ad73'], [1, '#a47d4e']]);
  p.r(46, 115.6, 292, 1, 'rgba(45,28,19,0.35)');
  // foot shadow
  p.gradRect(49, 141, 286, 4, [[0, 'rgba(23,14,10,0.55)'], [1, 'rgba(23,14,10,0)']]);

  // marble counter top
  p.rr(42, 105.5, 298, 9.6, 2.2, '#9b8463', 'rgba(48,32,22,0.6)', 0.9);
  p.gradRR(43, 105.8, 296, 8, 2, [[0, '#f7edda'], [0.5, '#ead9bd'], [1, '#cdb694']]);
  p.rr(45, 106.3, 292, 1.4, 0.7, 'rgba(255,252,242,0.75)');
  // marble veins
  for (let i = 0; i < 16; i++) {
    const vx = 52 + (i * 67) % 276;
    const vy = 108 + (i % 4) * 1.1;
    p.curve([[vx, vy], [vx + 5, vy + (i % 2 ? 1 : -0.6)], [vx + 12 + (i % 3) * 3, vy + (i % 2 ? 1.6 : 0.2)]], 'rgba(154,134,104,0.3)', 0.7);
  }
  p.gradRect(43, 113.2, 296, 1.8, [[0, '#a8906d'], [1, '#7f6a4f']]);

  // built-in counter details: tip jar, chalk sign, order bell
  // chalk sign on front panel
  p.rr(68, 121.5, 24, 12, 1.5, '#2f3c35', 'rgba(20,14,10,0.4)', 0.6);
  p.curve([[72, 127], [75, 124], [78, 127], [81, 124], [84, 127], [87, 124], [89, 127]], 'rgba(246,236,214,0.7)', 0.9);
  p.rr(73, 130, 14, 0.9, 0.4, 'rgba(246,236,214,0.5)');
  // front sign "RUSH HOUR" plaque
  p.rr(278, 121, 46, 12, 1.6, '#f0dfbf', 'rgba(68,45,31,0.6)', 0.7);
  p.rr(280, 123, 42, 8, 1, '#7f9a78');
  p.curve([[284, 127], [287, 125.5], [290, 127], [293, 125.5], [296, 127], [299, 125.5], [302, 127], [305, 125.5], [308, 127], [311, 125.5], [314, 127], [317, 125.5], [320, 127]], 'rgba(255,247,232,0.9)', 0.9);
  // tip jar on counter
  p.shadow(309, 106.5, 7, 2, 0.2);
  p.rr(302, 96, 11, 10, 2, 'rgba(207,228,222,0.62)', 'rgba(66,86,80,0.55)', 0.6);
  p.rr(303, 97, 3, 8, 1.4, 'rgba(255,255,255,0.35)');
  p.rr(301.4, 95, 12.2, 2.2, 1, '#b8925b');
  for (const [cx, cy, col] of [[305, 102, '#e9b965'], [308, 103, '#d69a62'], [306.5, 100.5, '#e9b965']]) {
    p.ell(cx, cy, 1.7, 1.2, col);
    p.ell(cx - 0.4, cy - 0.3, 0.8, 0.5, 'rgba(255,247,222,0.6)');
  }
  // little brass bell near register area
  p.ell(560 * 0.5, 106, 3.2, 2.2, '#d9b97d');
  p.ell(280, 106, 3.4, 2.3, '#e4c88f', 'rgba(90,62,38,0.5)', 0.5);
  p.rr(279, 103.4, 2, 2, 0.8, '#b8925b');
  // small potted herb on counter end
  p.rr(326, 98, 9, 9, 1.8, '#b8783f', 'rgba(55,34,22,0.4)', 0.5);
  p.rr(325.4, 97, 10.2, 2, 0.8, '#d69a62');
  for (let i = 0; i < 4; i++) {
    const a = -1.9 + i * 0.55;
    const lx = 330.5 + Math.cos(a) * 4.5;
    const ly = 97 + Math.sin(a) * 5;
    p.sline(330.5, 97.4, lx, ly, '#587451', 0.8);
    p.ell(lx, ly, 2.2, 1.4, i % 2 ? '#7b976f' : '#8ba382');
  }
}

// Right-wall bakery sideboard: provisions, cake stands and bread baskets.
function drawSideboard(p) {
  const x = 350, y = 123, w = 120, h = 24;
  p.shadow(x + w / 2, y + h + 3, w * 0.48, 4.5, 0.3);
  // body
  p.rr(x, y, w, h, 2, '#5f402d', 'rgba(34,22,14,0.6)', 0.9);
  p.gradRect(x + 2, y + 2, w - 4, h - 5, [[0, '#966545'], [0.5, '#825638'], [1, '#68442d']]);
  // top slab
  p.rr(x - 3, y - 2.6, w + 6, 4.4, 1.4, '#ead9bd', 'rgba(55,36,24,0.55)', 0.7);
  p.rr(x - 1.5, y - 2.2, w + 3, 1.2, 0.6, 'rgba(255,250,238,0.65)');
  // panel cupboards
  for (let i = 0; i < 3; i++) {
    const px = x + 5 + i * 37.5;
    p.rr(px, y + 4, 34, h - 10, 1.5, 'rgba(48,29,19,0.3)');
    p.rr(px + 1.4, y + 5.4, 31, h - 13, 1.2, 'rgba(205,152,106,0.17)', 'rgba(238,194,148,0.24)', 0.5);
    p.ell(px + 17, y + 11, 1.5, 1.5, '#d9b97d');
  }
  // legs
  for (const lx of [x + 4, x + w - 8]) p.rr(lx, y + h - 1, 4, 4, 1, '#4b3222');

  // items on top: cake stand with glass dome, bread basket, jars, kettle
  // cake stand
  const cx = x + 20, cy = y - 2.6;
  p.ell(cx, cy, 8, 2, '#d8c7a6');
  p.rr(cx - 1.2, cy - 4.2, 2.4, 4.2, 0.8, '#c9b48f');
  p.ell(cx, cy - 5.4, 12, 3.2, '#f0e3c8', 'rgba(110,80,52,0.45)', 0.6);
  p.gradRect(cx - 10, cy - 6.4, 20, 1.4, [[0, '#fff7e6'], [1, '#d9c29b']]);
  // cake with cream
  p.rr(cx - 8, cy - 12.4, 16, 6.5, 1.6, '#f3d7b0');
  p.rr(cx - 8, cy - 12.4, 16, 2.2, 1.1, '#a8704d');
  p.ell(cx, cy - 12.4, 8, 2, '#f7e6c9');
  for (let i = 0; i < 4; i++) p.ell(cx - 5 + i * 3.4, cy - 13.4, 1.4, 1, '#fff7e8');
  for (const [sx, sy] of [[-4, -6.4], [1, -8], [5, -5.8]]) p.ell(cx + sx, cy + sy, 1.1, 1.1, '#c94f45');
  // glass dome
  p.ell(cx, cy - 11, 10.4, 9.4, 'rgba(214,236,230,0.18)', 'rgba(255,255,255,0.4)', 0.8);
  p.curve([[cx - 9, cy - 9], [cx - 10, cy - 13], [cx - 6, cy - 18]], 'rgba(255,255,255,0.35)', 1);
  p.ell(cx, cy - 21, 2.2, 2.2, '#d9b97d');
  // bread basket
  const bx = x + 48, by = y - 2.6;
  p.rr(bx, by - 8, 19, 8, 2, '#b8783f', 'rgba(70,44,26,0.5)', 0.6);
  for (let i = 0; i < 4; i++) p.r(bx + 2 + i * 4.5, by - 7, 0.8, 6, 'rgba(92,58,34,0.4)');
  p.ell(bx + 6, by - 8.6, 4.6, 2.8, '#d99a5b');
  p.ell(bx + 12, by - 9.2, 4.8, 3, '#e8b074');
  p.ell(bx + 9, by - 10.4, 4, 2.6, '#d08b4f');
  p.curve([[bx + 3, by - 9], [bx + 8, by - 10], [bx + 11, by - 9]], 'rgba(255,228,185,0.5)', 0.8);
  // stack of plates moved aside — the café cat naps in this spot now
  const jx = x + 87;
  for (const [off, col, lid] of [[0, '#c95a4b', '#8a3e35'], [7, '#d9a441', '#9a7028'], [13.5, '#7f9a6d', '#586c4d']]) {
    p.rr(jx + off, y - 11, 6, 8.4, 1.4, col, 'rgba(50,32,22,0.4)', 0.5);
    p.rr(jx + off + 0.6, y - 10, 1.5, 6, 0.6, 'rgba(255,246,225,0.35)');
    p.rr(jx + off + 0.4, y - 12.2, 5.2, 2, 0.7, lid);
    p.rr(jx + off + 1, y - 8, 4, 2.6, 0.5, 'rgba(255,247,232,0.72)');
  }
  // copper kettle
  const kx = x + 109, ky = y - 3;
  p.rr(kx - 5, ky - 7, 10, 7, 2.4, '#b96f4d', 'rgba(62,36,25,0.5)', 0.6);
  p.rr(kx - 4, ky - 6, 2.4, 4.4, 1, 'rgba(255,220,180,0.4)');
  p.ell(kx, ky - 7.4, 4.6, 1.4, '#d18a61');
  p.curve([[kx - 3, ky - 8], [kx, ky - 11.4], [kx + 3, ky - 8]], '#8a5f42', 1);
  p.curve([[kx + 4.4, ky - 4.6], [kx + 8, ky - 5.6], [kx + 8.6, ky - 7]], '#a06244', 1.1);
  p.ell(kx, ky - 9.2, 1.4, 1.2, '#d9b97d');
  // shelf above sideboard with pie tins & trailing greenery
  const sy = y - 22;
  p.rr(x + 6, sy, w - 12, 2.6, 0.9, '#7a543c', 'rgba(45,28,19,0.45)', 0.5);
  p.rr(x + 8, sy + 0.4, w - 16, 0.9, 0.4, '#c49764');
  for (const [sx, col] of [[x + 22, '#8ba382'], [x + 45, '#d9a4a0'], [x + 73, '#e9b965'], [x + 96, '#7e8f9b']]) {
    p.rr(sx, sy - 7, 9, 7, 1.4, col, 'rgba(52,35,24,0.35)', 0.5);
    p.rr(sx + 1, sy - 6, 2, 5, 0.7, 'rgba(255,248,235,0.35)');
    p.rr(sx + 2, sy - 4.2, 5, 2.4, 0.5, 'rgba(255,246,232,0.72)');
  }
  for (let i = 0; i < 3; i++) {
    p.curve([[x + 18 + i * 4, sy - 8], [x + 14 + i * 5, sy - 12], [x + 12 + i * 4, sy - 5]], '#5c7558', 0.8);
    p.ell(x + 13 + i * 4, sy - 10, 2.2, 1.4, '#7b976f');
  }
}

function drawDoor(p) {
  const x = 224, y = 256;
  // warm light spilling from the doorway
  p.radial(x + 16, y - 4, 54, 36, [[0, 'rgba(255,219,155,0.22)'], [1, 'rgba(255,219,155,0)']]);

  // bottom wall
  p.gradRect(0, 256, 480, 14, [[0, '#5b4030'], [1, '#3f2c20']]);
  p.r(0, 256, 480, 1.6, '#8a6044');
  p.r(0, 257.4, 480, 0.7, 'rgba(255,230,193,0.22)');
  for (let x0 = 0; x0 < 480; x0 += 40) {
    p.vline(x0, 259, 11, 'rgba(25,16,11,0.28)');
    p.r(x0 + 6, 263, 26, 0.8, 'rgba(246,231,201,0.07)');
  }
  // door frame
  p.rr(x - 7, y - 5, 46, 20, 2.4, '#3f2b1f', 'rgba(24,15,10,0.6)', 0.8);
  p.rr(x - 5, y - 3, 42, 18, 1.8, '#7e5740');
  p.gradRR(x - 3, y - 1, 38, 16, 1.4, [[0, '#3a3c39'], [0.6, '#2b2c2a'], [1, '#222322']]);
  // glass with evening street glow
  p.gradRect(x - 1, y + 1, 30, 11.4, [[0, '#c69c7e'], [0.45, '#8d7f90'], [1, '#4e4a61']]);
  p.radial(x + 8, y + 8, 14, 8, [[0, 'rgba(255,206,135,0.7)'], [1, 'rgba(255,206,135,0)']]);
  p.r(x + 4, y + 6, 7, 1.2, 'rgba(255,235,194,0.65)');
  p.r(x - 1, y + 1, 30, 0.8, 'rgba(255,247,232,0.35)');
  // transom bar + mullion
  p.rr(x - 1, y + 5.2, 30, 1.1, 0.5, '#d8c39c');
  p.rr(x + 14, y + 1, 1.1, 11.4, 0.5, '#d8c39c');
  // handle
  p.rr(x + 25.6, y + 6.2, 1.4, 4.4, 0.6, '#e4c078');
  p.ell(x + 26.3, y + 6.2, 1.2, 1.2, '#f6d99a');
  // open sign hanging in door glass
  p.rr(x + 4.6, y + 2.2, 12.5, 5.4, 1.1, '#f6e7c9', 'rgba(60,40,28,0.5)', 0.5);
  p.rr(x + 5.4, y + 3, 10.9, 3.8, 0.7, '#5b7756');
  p.curve([[x + 7.6, y + 5], [x + 9.4, y + 3.8], [x + 11.2, y + 5], [x + 13, y + 3.8], [x + 14.6, y + 5]], 'rgba(255,247,232,0.85)', 0.9);
  // bell above the door
  p.ell(x + 16, y - 6.6, 2.6, 2.2, '#d9b97d');
  p.r(x + 15, y - 9, 2, 1.4, '#b8925b');
  // welcome mat
  p.rr(x - 10, y - 16, 54, 13, 2.4, '#6f5139', 'rgba(35,22,14,0.5)', 0.8);
  p.rr(x - 7.4, y - 14, 49, 9, 1.6, '#b8783f');
  p.rr(x - 6.4, y - 13, 47, 1.6, 0.8, '#d69a62');
  p.rr(x - 6.4, y - 7.2, 47, 1.4, 0.7, '#d69a62');
  p.rr(x - 3, y - 10.4, 41, 1, 0.5, 'rgba(255,239,210,0.42)');
  for (let fx = x - 10; fx < x + 45; fx += 3) {
    p.r(fx, y - 3.4, 1.2, 1.6, '#e0b17b');
    p.r(fx, y - 17.4, 1.2, 1.4, '#4b3325');
  }
}

function drawFloorDetails(p, rnd) {
  // A little woven runner leading away from the door
  const rx = 196, ry = 244, rw = 92, rh = 15;
  p.shadow(rx + rw / 2, ry + rh / 2 + 2, rw * 0.48, rh * 0.46, 0.18);
  p.rr(rx, ry, rw, rh, 2.2, '#8a5c42', 'rgba(56,36,24,0.5)', 0.7);
  p.rr(rx + 2, ry + 1.6, rw - 4, rh - 3.2, 1.4, '#b4774e');
  p.r(rx + 4, ry + 3, rw - 8, 2, 'rgba(139,163,130,0.75)');
  p.r(rx + 4, ry + rh - 5, rw - 8, 2, 'rgba(233,185,101,0.62)');
  for (let i = 0; i < 7; i++) {
    const dx = rx + 13 + i * 11;
    p.ctx.save();
    p.ctx.translate(dx, ry + rh / 2);
    p.ctx.rotate(Math.PI / 4);
    p.rr(-2, -2, 4, 4, 0.6, i % 2 ? 'rgba(246,231,201,0.62)' : 'rgba(217,122,95,0.72)');
    p.ctx.restore();
  }
  for (let fx = rx; fx < rx + rw; fx += 3) {
    p.r(fx, ry - 1.4, 1.2, 1.4, '#e6c38e');
    p.r(fx, ry + rh, 1.2, 1.4, '#e6c38e');
  }
  // scattered coffee beans / crumbs on floor very subtly
  for (let i = 0; i < 26; i++) {
    const x = 30 + rnd() * 420;
    const y = 150 + rnd() * 112;
    p.ell(x, y, 0.9, 0.55, 'rgba(68,43,28,0.15)');
  }
  // chalk heart near the bar
  p.smoothPath([[425, 214], [427, 211.5], [429, 214], [431, 211.5], [433, 214], [429, 219], [425, 214]], 'rgba(255,225,196,0.16)', 1);
}

function drawVignette(p) {
  const g = p.ctx.createLinearGradient(0, 0, 0, 270);
  g.addColorStop(0, 'rgba(255,225,176,0.16)');
  g.addColorStop(0.42, 'rgba(255,225,176,0)');
  g.addColorStop(1, 'rgba(30,19,13,0.36)');
  p.ctx.save();
  p.ctx.fillStyle = g;
  p.ctx.fillRect(0, 0, 480, 270);
  p.ctx.restore();
}

// Soft vignette overlay used on top of the world for evening mood.
export function drawVignetteOverlay() {
  const p = new Painter(480, 270, 2);
  const g = p.ctx.createRadialGradient(240, 150, 70, 240, 150, 310);
  g.addColorStop(0, 'rgba(20,12,8,0)');
  g.addColorStop(0.68, 'rgba(20,12,8,0)');
  g.addColorStop(1, 'rgba(20,12,8,0.58)');
  p.ctx.fillStyle = g;
  p.ctx.fillRect(0, 0, 480, 270);
  // subtle warm center light
  const w = p.ctx.createRadialGradient(250, 180, 20, 250, 180, 240);
  w.addColorStop(0, 'rgba(255,214,150,0.07)');
  w.addColorStop(1, 'rgba(255,214,150,0)');
  p.ctx.fillStyle = w;
  p.ctx.fillRect(0, 0, 480, 270);
  return p;
}
