import { Painter, C, mulberry32, mix, shade } from './pixel.js';

// The entire café shell at 480x270 art pixels (960x540 on screen).
export function drawRoom() {
  const p = new Painter(480, 270, 2);
  const rnd = mulberry32(20261211);

  p.r(0, 0, 480, 270, C.ink2);

  drawFloor(p, rnd);
  drawBarTile(p, rnd);
  drawWall(p, rnd);
  drawWindow(p, 24, 8, 96, 29, false);
  drawWindow(p, 344, 8, 96, 29, true);
  drawMenuBoard(p, 156, 6, 72, 39);
  drawWallShelf(p, 248, 8);
  drawWallArt(p, 307, 9, 'landscape');
  drawWallArt(p, 432, 9, 'portrait');
  drawStringLights(p);
  drawBarDecor(p);

  drawCounter(p);
  drawDoor(p);
  drawFloorDetails(p, rnd);
  drawVignette(p);

  return p;
}

function drawFloor(p, rnd) {
  p.r(0, 48, 480, 208, '#a97a52');
  const tones = ['#ad7d55', '#a6754e', '#b08158', '#a2734d', '#aa7a53'];
  for (let row = 0; row < 26; row++) {
    const y = 48 + row * 8;
    if (y > 256) break;
    const base = tones[row % tones.length];
    p.r(0, y, 480, 8, base);
    p.hline(0, y, 480, 'rgba(72,48,33,0.28)');
    // vertical seams, staggered
    const offset = (row * 73 + 19) % 96;
    for (let x = offset; x < 480; x += 72 + (row % 3) * 14) {
      p.vline(x, y + 1, 7, 'rgba(78,52,35,0.22)');
      p.p(x, y + 4, 'rgba(70,45,30,0.3)');
    }
    // grain flecks
    for (let i = 0; i < 16; i++) {
      const gx = Math.floor(rnd() * 480);
      const gy = y + 1 + Math.floor(rnd() * 6);
      p.r(gx, gy, 1 + Math.floor(rnd() * 3), 1, rnd() > 0.5 ? 'rgba(230,190,145,0.16)' : 'rgba(80,52,35,0.18)');
    }
  }
  // border shadow beneath wall and above baseboard
  p.r(0, 48, 480, 2, 'rgba(44,30,21,0.35)');
  p.r(0, 49, 480, 1, 'rgba(246,231,201,0.08)');

  // warm window light pools on floor
  p.ctx.save();
  p.ctx.globalAlpha = 0.055;
  p.ctx.fillStyle = '#ffd89b';
  p.ctx.beginPath();
  p.ctx.moveTo(34, 48); p.ctx.lineTo(114, 48); p.ctx.lineTo(164, 176); p.ctx.lineTo(70, 176);
  p.ctx.closePath(); p.ctx.fill();
  p.ctx.beginPath();
  p.ctx.moveTo(352, 48); p.ctx.lineTo(432, 48); p.ctx.lineTo(402, 162); p.ctx.lineTo(314, 162);
  p.ctx.closePath(); p.ctx.fill();
  p.ctx.restore();
}

function drawBarTile(p, rnd) {
  const x0 = 44, y0 = 48, w = 296, h = 64;
  p.r(x0 - 2, y0, w + 4, h, '#7c5a41');
  for (let y = 0; y < h; y += 8) {
    for (let x = 0; x < w; x += 8) {
      const alt = ((x / 8) + (y / 8)) % 2 === 0;
      p.r(x0 + x, y0 + y, 8, 8, alt ? '#d9c8a8' : '#c9b895');
      p.p(x0 + x + 2 + (rnd() > 0.5 ? 1 : 0), y0 + y + 2, 'rgba(120,95,65,0.16)');
    }
  }
  // grout lines
  for (let x = 0; x <= w; x += 8) p.vline(x0 + x, y0, h, 'rgba(107,82,57,0.22)');
  for (let y = 0; y <= h; y += 8) p.hline(x0, y0 + y, w, 'rgba(107,82,57,0.22)');
  p.r(x0 - 2, y0, w + 4, 1, 'rgba(60,42,29,0.4)');
  p.r(x0 - 2, y0 + h - 1, w + 4, 1, 'rgba(60,42,29,0.18)');
}

function drawWall(p, rnd) {
  // upper wallpaper
  p.r(0, 0, 480, 48, '#e7d5b2');
  for (let x = 0; x < 480; x += 7) {
    p.vline(x, 2, 32, 'rgba(179,151,113,0.22)');
    if (x % 21 === 0) {
      for (let y = 5; y < 32; y += 8) p.p(x + 3, y, 'rgba(139,163,130,0.25)');
    }
  }
  // top trim
  p.r(0, 0, 480, 2, '#4a3326');
  p.r(0, 2, 480, 1, '#6b4a35');
  p.hline(0, 3, 480, 'rgba(250,232,199,0.18)');

  // wainscoting
  p.r(0, 33, 480, 15, '#8ea287');
  p.hline(0, 33, 480, '#adbfa0');
  p.r(0, 34, 480, 1, '#647c62');
  for (let x = 0; x < 480; x += 32) {
    p.r(x + 3, 36, 26, 9, 'rgba(255,246,222,0.06)');
    p.vline(x + 2, 36, 9, 'rgba(63,87,64,0.35)');
    p.hline(x + 3, 37, 25, 'rgba(64,88,65,0.22)');
  }
  p.r(0, 44, 480, 2, '#5d7558');
  p.r(0, 46, 480, 2, '#4d3a2b');
  p.hline(0, 46, 480, 'rgba(246,231,201,0.18)');
  // little scuffs
  for (let i = 0; i < 24; i++) {
    const x = Math.floor(rnd() * 480), y = 35 + Math.floor(rnd() * 11);
    p.p(x, y, 'rgba(70,95,70,0.2)');
  }
}

function drawWindow(p, x, y, w, h, plant) {
  // frame
  p.r(x - 3, y - 2, w + 6, h + 6, '#4f3728');
  p.r(x - 2, y - 1, w + 4, h + 5, '#7b573d');
  p.r(x - 1, y, w + 2, h + 3, '#5d402e');
  // curtains
  p.r(x - 1, y, 4, h + 1, '#7e9477');
  p.vline(x, y, h + 1, '#95a98a');
  p.vline(x + 3, y, h + 1, '#647c62');
  p.r(x + w - 3, y, 4, h + 1, '#7e9477');
  p.vline(x + w - 3, y, h + 1, '#647c62');
  p.vline(x + w - 1, y, h + 1, '#95a98a');
  // sky
  p.gradientV(x + 4, y + 2, w - 8, h - 3, '#8f86a6', '#f0b98a');
  p.r(x + 4, y + Math.floor(h * 0.55), w - 8, 2, 'rgba(255,220,168,0.35)');
  // clouds
  p.r(x + 12, y + 5, 16, 2, 'rgba(255,235,206,0.45)');
  p.r(x + 17, y + 4, 9, 1, 'rgba(255,235,206,0.4)');
  p.r(x + 52, y + 11, 20, 2, 'rgba(255,224,190,0.28)');
  p.r(x + 58, y + 10, 10, 1, 'rgba(255,224,190,0.24)');
  // distant rooftops
  p.r(x + 4, y + h - 11, 16, 9, '#5f505e');
  p.r(x + 8, y + h - 15, 2, 5, '#564854');
  p.r(x + 22, y + h - 8, 20, 6, '#6a5862');
  p.r(x + 30, y + h - 13, 2, 6, '#5e4f5a');
  p.r(x + 46, y + h - 10, 18, 8, '#594c58');
  p.r(x + 54, y + h - 15, 1, 6, '#514550');
  p.r(x + 46, y + h - 17, 8, 7, '#514450');
  // lit windows
  for (const [wx, wy] of [[10, 3], [28, 4], [39, 2], [58, 3], [66, 4]]) {
    p.p(x + wx, y + h - 12 + wy, 'rgba(255,213,136,0.85)');
    p.p(x + wx + 2, y + h - 12 + wy, 'rgba(255,213,136,0.5)');
  }
  // mullions
  p.vline(x + Math.floor(w / 2), y + 2, h - 3, '#e8d6b4');
  p.hline(x + 4, y + Math.floor(h / 2), w - 8, '#e8d6b4');
  p.vline(x + Math.floor(w / 2) + 1, y + 3, h - 4, 'rgba(92,64,46,0.35)');
  // glass shine
  p.line(x + 10, y + h - 8, x + 34, y + 5, 'rgba(255,247,232,0.22)');
  p.line(x + 13, y + h - 8, x + 37, y + 5, 'rgba(255,247,232,0.13)');
  p.line(x + 60, y + h - 7, x + 76, y + 8, 'rgba(255,247,232,0.13)');
  // sill
  p.r(x - 4, y + h, w + 8, 3, '#a97a52');
  p.hline(x - 4, y + h, w + 8, '#c79a6b');
  p.hline(x - 4, y + h + 2, w + 8, '#6b4a35');
  p.r(x + 7, y + h + 3, 1, 2, 'rgba(70,46,32,0.24)');
  p.r(x + w - 10, y + h + 3, 1, 2, 'rgba(70,46,32,0.24)');

  if (plant) {
    p.r(x + w - 20, y + h - 2, 9, 3, '#b8783f');
    p.r(x + w - 19, y + h - 3, 7, 2, '#d69a62');
    p.line(x + w - 16, y + h - 5, x + w - 18, y + h - 9, '#61795d');
    p.line(x + w - 16, y + h - 5, x + w - 12, y + h - 8, '#61795d');
    p.line(x + w - 16, y + h - 5, x + w - 15, y + h - 10, '#8ba382');
    p.r(x + w - 20, y + h - 9, 3, 2, '#8ba382');
    p.r(x + w - 14, y + h - 8, 3, 2, '#8ba382');
    p.r(x + w - 17, y + h - 11, 3, 2, '#8ba382');
  }
}

function drawMenuBoard(p, x, y, w, h) {
  p.r(x, y, w, h, '#4d3526');
  p.r(x + 2, y + 2, w - 4, h - 4, '#6b4a35');
  p.r(x + 4, y + 4, w - 8, h - 8, '#39443d');
  // chalk smudges
  p.r(x + 7, y + 8, 20, 1, 'rgba(246,231,201,0.18)');
  p.r(x + 8, y + 24, 14, 1, 'rgba(246,231,201,0.1)');
  p.r(x + 42, y + 27, 17, 1, 'rgba(246,231,201,0.1)');
  // doodles
  p.r(x + w - 21, y + 9, 10, 2, 'rgba(246,231,201,0.4)');
  p.r(x + w - 19, y + 11, 6, 4, 'rgba(246,231,201,0.32)');
  p.p(x + w - 12, y + 12, 'rgba(246,231,201,0.32)');
  p.r(x + w - 18, y + 13, 4, 1, 'rgba(246,231,201,0.3)');
  p.p(x + w - 16, y + 8, 'rgba(246,231,201,0.22)');
  p.p(x + w - 14, y + 7, 'rgba(246,231,201,0.18)');
  // hanging cord
  p.vline(x + 17, y - 4, 4, '#3d2e23');
  p.vline(x + w - 17, y - 4, 4, '#3d2e23');
  // brass corners
  for (const [cx, cy] of [[x + 1, y + 1], [x + w - 5, y + 1], [x + 1, y + h - 5], [x + w - 5, y + h - 5]]) {
    p.r(cx, cy, 4, 4, '#b8925b');
    p.p(cx + 1, cy + 1, '#d9b97d');
  }
}

function drawWallShelf(p, x, y) {
  p.r(x, y + 18, 52, 2, '#7a543c');
  p.hline(x, y + 18, 52, '#a97a52');
  p.r(x + 6, y + 20, 2, 3, '#5a3e2d');
  p.r(x + 44, y + 20, 2, 3, '#5a3e2d');
  // little jars and cups
  const cups = [
    { x: 3, col: '#f6e7c9', band: '#8ba382' },
    { x: 13, col: '#d69a62', band: '#8a5f42' },
    { x: 23, col: '#8ba382', band: '#f6e7c9' },
    { x: 35, col: '#d97a5f', band: '#f6e7c9' },
  ];
  for (const c of cups) {
    p.r(x + c.x, y + 12, 7, 6, c.col);
    p.r(x + c.x + 1, y + 13, 5, 2, c.band);
    p.p(x + c.x + 7, y + 13, c.col);
    p.p(x + c.x + 7, y + 14, c.col);
    p.p(x + c.x + 1, y + 18, 'rgba(60,42,29,0.3)');
  }
  // coffee canister
  p.r(x + 44, y + 4, 6, 14, '#b86a4d');
  p.r(x + 44, y + 4, 6, 2, '#8f4d37');
  p.r(x + 45, y + 8, 4, 3, '#f6e7c9');
  p.p(x + 46, y + 9, '#8f4d37');
}

function drawWallArt(p, x, y, kind) {
  p.r(x - 1, y - 1, 25, 19, '#5a3e2d');
  p.r(x, y, 23, 17, '#d8c39c');
  if (kind === 'landscape') {
    p.gradientV(x + 3, y + 3, 17, 11, '#c1a6a8', '#e7c58f');
    p.r(x + 3, y + 10, 17, 4, '#66785f');
    p.r(x + 6, y + 8, 3, 3, '#4e5f4c');
    p.r(x + 13, y + 7, 4, 4, '#596a52');
    p.r(x + 9, y + 9, 1, 3, '#4e5f4c');
    p.p(x + 16, y + 5, '#f6d99a');
  } else {
    p.r(x + 3, y + 3, 17, 11, '#7f6a60');
    p.r(x + 8, y + 5, 7, 7, '#d9a884');
    p.r(x + 9, y + 4, 5, 3, '#4a3427');
    p.p(x + 10, y + 8, '#3d2e23');
    p.p(x + 13, y + 8, '#3d2e23');
    p.r(x + 8, y + 12, 7, 2, '#d97a5f');
  }
  p.hline(x + 2, y + 15, 19, 'rgba(246,231,201,0.25)');
}

function drawStringLights(p) {
  const points = [[0, 5], [48, 9], [96, 6], [144, 10], [192, 6], [240, 10], [288, 6], [336, 10], [384, 6], [432, 9], [480, 5]];
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const mx = (x1 + x2) / 2;
    const my = Math.max(y1, y2) + 6;
    let prev = null;
    for (let t = 0; t <= 1; t += 0.05) {
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
      if (prev) p.line(prev[0], prev[1], x, y, 'rgba(59,43,31,0.62)');
      prev = [x, y];
    }
    for (let t = 0.18; t < 0.95; t += 0.28) {
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
      p.r(x - 1, y, 2, 1, '#3d2e23');
      p.r(x - 1, y + 1, 3, 3, C.gold);
      p.p(x, y + 1, '#fff1c4');
      p.p(x - 2, y + 2, 'rgba(255,224,150,0.15)');
      p.p(x + 2, y + 3, 'rgba(255,224,150,0.15)');
    }
  }
}

function drawBarDecor(p) {
  // plant on the bar's left corner
  p.r(12, 64, 16, 12, '#b8783f');
  p.r(13, 64, 14, 2, '#d69a62');
  p.r(12, 74, 16, 2, '#8c5733');
  p.line(20, 64, 20, 50, '#5c7558');
  p.line(19, 58, 13, 51, '#5c7558');
  p.line(21, 56, 29, 49, '#5c7558');
  for (const [x, y, w] of [[8, 48, 8], [24, 47, 9], [14, 42, 11], [20, 52, 8]]) {
    p.ellipse(x + w / 2, y + 3, w / 2, 3, '#6f8e66');
    p.p(x + 2, y + 1, '#8ba382');
    p.p(x + w - 2, y + 4, '#4f6b4b');
  }
  // right side wall shelf
  p.r(446, 58, 22, 3, '#7a543c');
  p.hline(446, 58, 22, '#a97a52');
  p.r(448, 61, 18, 1, 'rgba(61,46,35,0.3)');
  p.r(448, 46, 6, 12, '#8ba382');
  p.r(449, 48, 4, 3, '#f6e7c9');
  p.r(456, 49, 10, 9, '#d69a62');
  p.r(457, 50, 8, 2, '#8a5f42');
  p.r(457, 54, 8, 2, '#a97950');
  p.line(451, 46, 448, 40, '#61795d');
  p.line(452, 46, 456, 40, '#61795d');
  p.r(447, 38, 4, 3, '#739268');
  p.r(455, 38, 4, 3, '#739268');
  p.r(450, 36, 4, 3, '#8ba382');
}

function drawCounter(p) {
  // soft shadow
  p.r(46, 141, 294, 4, 'rgba(46,30,20,0.22)');
  p.r(50, 145, 286, 2, 'rgba(46,30,20,0.1)');

  // counter base
  p.r(48, 110, 288, 32, '#7b5239');
  p.r(48, 110, 288, 1, 'rgba(61,43,31,0.5)');
  p.r(48, 140, 288, 2, '#4b3325');
  // stone top
  p.r(44, 107, 296, 9, '#c3ab87');
  p.r(45, 108, 294, 6, '#e6d7ba');
  p.hline(45, 108, 294, '#f4e8ce');
  p.hline(45, 113, 294, '#b39b78');
  // marble veins
  for (let i = 0; i < 18; i++) {
    const x = 50 + (i * 67) % 280;
    p.r(x, 109 + (i % 4), 3, 1, 'rgba(150,131,101,0.28)');
    p.p(x + 3, 110 + (i % 4), 'rgba(150,131,101,0.18)');
  }
  // wooden front panels
  for (let i = 0; i < 4; i++) {
    const x = 56 + i * 68;
    p.r(x, 118, 60, 20, 'rgba(56,37,25,0.18)');
    p.r(x + 2, 120, 56, 16, 'rgba(210,160,110,0.09)');
    p.hline(x + 2, 120, 56, 'rgba(234,190,140,0.2)');
    p.hline(x + 2, 135, 56, 'rgba(56,37,25,0.25)');
    p.r(x + 26, 125, 8, 2, '#b8925b');
    p.p(x + 29, 127, '#d9b97d');
  }
  // brass foot rail
  p.r(52, 138, 280, 1, '#b8925b');
  p.r(52, 139, 280, 1, 'rgba(60,42,29,0.35)');
  // small chalk table on counter
  p.r(68, 106, 26, 3, '#33403a');
  p.r(70, 107, 22, 1, 'rgba(246,231,201,0.45)');
  // tip jar
  p.r(296, 99, 11, 12, 'rgba(191,216,210,0.55)');
  p.r(297, 101, 9, 2, 'rgba(255,247,232,0.25)');
  p.r(298, 105, 7, 1, '#d9b97d');
  p.r(300, 109, 3, 1, '#8ba382');
  p.r(303, 107, 1, 3, '#8ba382');
  p.r(296, 111, 11, 1, 'rgba(255,247,232,0.4)');
  // side table under counter? wind
  p.r(340, 118, 3, 18, 'rgba(60,42,29,0.18)');
}

function drawDoor(p) {
  const x = 224, y = 256;
  // opening glow
  p.ctx.save();
  p.ctx.globalAlpha = 0.08;
  p.ctx.fillStyle = '#ffd89b';
  p.ctx.beginPath();
  p.ctx.moveTo(x, y); p.ctx.lineTo(x + 32, y); p.ctx.lineTo(x + 44, y - 20); p.ctx.lineTo(x - 12, y - 20);
  p.ctx.closePath(); p.ctx.fill();
  p.ctx.restore();

  // bottom wall sections
  p.r(0, 256, 480, 14, '#4d3527');
  p.r(0, 256, 480, 2, '#6b4a35');
  p.hline(0, 256, 480, '#8a6044');
  for (let x0 = 0; x0 < 480; x0 += 40) {
    p.vline(x0, 258, 12, 'rgba(30,20,14,0.22)');
    p.r(x0 + 5, 262, 28, 1, 'rgba(246,231,201,0.05)');
  }
  // door frame
  p.r(x - 5, y - 3, 42, 17, '#3f2b1f');
  p.r(x - 3, y - 1, 38, 15, '#6b4a35');
  p.r(x - 1, y + 1, 34, 13, '#2f2a24');
  // glass door
  p.gradientV(x + 1, y + 2, 30, 11, 'rgba(242,196,140,0.28)', 'rgba(242,196,140,0.1)');
  p.r(x + 1, y + 2, 30, 1, 'rgba(255,247,232,0.18)');
  p.vline(x + 16, y + 2, 11, 'rgba(246,231,201,0.22)');
  p.hline(x + 1, y + 7, 30, 'rgba(246,231,201,0.15)');
  p.line(x + 4, y + 12, x + 12, y + 3, 'rgba(255,247,232,0.12)');
  // handle
  p.r(x + 25, y + 5, 1, 5, '#d9b97d');
  p.p(x + 25, y + 5, '#f6d99a');
  // open sign
  p.r(x + 6, y + 3, 13, 6, '#f6e7c9');
  p.r(x + 7, y + 4, 11, 4, '#4f6b4b');
  p.r(x + 8, y + 5, 4, 1, '#f6e7c9');
  p.r(x + 8, y + 7, 6, 1, '#f6e7c9');
  p.r(x + 13, y + 5, 3, 1, '#f6e7c9');
  // doormat
  p.r(218, 238, 44, 16, '#8e6a4e');
  p.r(220, 240, 40, 12, '#b8783f');
  p.r(221, 241, 38, 2, '#d69a62');
  p.r(221, 249, 38, 2, '#d69a62');
  p.r(222, 244, 36, 1, 'rgba(246,231,201,0.25)');
  // fringe
  for (let fx = 218; fx < 262; fx += 3) p.p(fx, 254, '#e0b17b');
  for (let fx = 218; fx < 262; fx += 3) p.p(fx, 237, '#6b4a35');
  // little bell above door
  p.r(238, 249, 4, 3, '#d9b97d');
  p.p(240, 252, '#8a6044');
}

function drawFloorDetails(p, rnd) {
  // acoustic guitar leaning near the left wall? a crate
  p.r(36, 204, 26, 20, '#8a5f42');
  p.r(38, 206, 22, 16, '#a97950');
  p.hline(38, 212, 22, '#7b5239');
  p.r(42, 208, 14, 2, 'rgba(246,231,201,0.25)');
  p.p(46, 216, '#5a3e2d');
  p.p(52, 216, '#5a3e2d');
  // stack of newspapers
  p.r(398, 216, 20, 9, '#d8c7a6');
  p.r(399, 215, 18, 8, '#e2d3b7');
  p.hline(400, 217, 16, 'rgba(61,46,35,0.3)');
  p.hline(400, 219, 12, 'rgba(61,46,35,0.2)');
  p.p(405, 217, '#b8563f');
  // little chalk heart near the counter
  p.p(430, 150, 'rgba(217,122,95,0.22)');
  p.p(431, 151, 'rgba(217,122,95,0.16)');
  p.p(432, 150, 'rgba(217,122,95,0.22)');
  // scuffs near door
  for (let i = 0; i < 14; i++) {
    p.p(280 + rnd() * 130, 226 + rnd() * 24, 'rgba(70,46,32,0.12)');
  }
}

function drawVignette(p) {
  // gentle warm light wash from the top and corners
  p.ctx.save();
  p.ctx.globalAlpha = 0.08;
  const g = p.ctx.createLinearGradient(0, 0, 0, 270);
  g.addColorStop(0, '#ffe1a9');
  g.addColorStop(0.45, 'rgba(255,225,169,0)');
  g.addColorStop(1, 'rgba(30,20,14,0.5)');
  p.ctx.fillStyle = g;
  p.ctx.fillRect(0, 0, 480, 270);
  p.ctx.restore();
}

// A soft vignette overlay texture used on top of the world for mood.
export function drawVignetteOverlay() {
  const p = new Painter(480, 270, 2);
  const g = p.ctx.createRadialGradient(240, 150, 60, 240, 150, 300);
  g.addColorStop(0, 'rgba(20,12,8,0)');
  g.addColorStop(0.7, 'rgba(20,12,8,0)');
  g.addColorStop(1, 'rgba(20,12,8,0.6)');
  p.ctx.fillStyle = g;
  p.ctx.fillRect(0, 0, 480, 270);
  return p;
}
