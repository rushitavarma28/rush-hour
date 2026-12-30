import { Painter, C, shade, addTexture, mix } from './pixel.js';

const P2 = (w, h) => new Painter(w, h, 2);

// ---------------------------------------------------------------------
// Counter equipment & prep stations, illustrated with soft gradients,
// rounded forms, brass trim and grounded shadows.
// ---------------------------------------------------------------------

export function makeEspressoMachine() {
  const p = P2(88, 48);
  p.shadow(44, 42, 36, 5.5, 0.3);
  // body
  p.gradRR(7, 9, 74, 27, 5, [[0, '#f2efe6'], [0.35, '#d7d3c8'], [0.75, '#b9b6ad'], [1, '#888680']], false, 'rgba(52,44,38,0.75)', 1.1);
  // cream side panels
  p.gradRR(10, 12, 18, 20, 3, [[0, '#f8eed9'], [1, '#d9c3a0']], false, 'rgba(92,70,50,0.4)', 0.6);
  p.gradRR(60, 12, 18, 20, 3, [[0, '#f8eed9'], [1, '#d9c3a0']], false, 'rgba(92,70,50,0.4)', 0.6);
  // chrome top trim
  p.rr(8, 9, 72, 3, 1.5, 'rgba(255,255,250,0.72)');
  p.rr(9, 30, 70, 4.6, 2, '#6d6f72');
  p.rr(9, 31, 70, 1.4, 0.7, 'rgba(255,255,250,0.28)');
  // feet
  p.rr(14, 37.4, 7, 3.4, 1.2, '#3d3a38');
  p.rr(67, 37.4, 7, 3.4, 1.2, '#3d3a38');
  // cup rail & cups on top
  p.rr(15, 4.2, 58, 2.2, 1, '#a9a59c');
  p.rr(15, 3.4, 58, 1.2, 0.6, '#e8e4da');
  for (let i = 0; i < 4; i++) {
    const cx = 22 + i * 12;
    p.rr(cx, 0, 7, 4.2, 1.4, '#f8ecd4', 'rgba(92,68,48,0.45)', 0.5);
    p.ell(cx + 3.5, 0.4, 3.5, 1.1, '#fff9e9');
    p.rr(cx + 7, 1.4, 2, 2, 0.9, null, '#e5d0ad', 0.9);
  }
  // group head / portafilter
  p.gradRR(36, 16, 16, 9, 3, [[0, '#9a9da0'], [1, '#5b5d60']], false, 'rgba(35,30,27,0.6)', 0.7);
  p.radial(44, 20.4, 5.4, 5.4, [[0, '#3a3531'], [0.7, '#25211f'], [1, '#4c4641']]);
  p.rr(53, 22, 9, 4.6, 2, '#4e5053');
  p.sline(62, 23.6, 67, 27.2, '#b9b6ad', 2.2);
  p.sline(62, 23.2, 67, 26.8, 'rgba(255,255,250,0.55)', 0.8);
  p.rr(39, 27, 10, 3.4, 1.4, '#3c2a20');
  p.rr(37, 29, 15, 3.4, 1.6, '#6b4a35');
  p.rr(37, 29.2, 15, 1, 0.5, 'rgba(255,220,180,0.3)');
  // gauges
  const gauge = (cx, cy, needle) => {
    p.ell(cx, cy, 6, 6, '#5d5a56', 'rgba(35,28,24,0.6)', 0.7);
    p.ell(cx, cy, 4.9, 4.9, '#faf2de');
    p.ell(cx, cy, 4.9, 4.9, null, 'rgba(130,100,72,0.5)', 0.5);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * 0.8 + (i / 6) * Math.PI * 1.4;
      p.sline(cx + Math.cos(a) * 3.5, cy + Math.sin(a) * 3.5, cx + Math.cos(a) * 4.4, cy + Math.sin(a) * 4.4, i > 4 ? '#b8563f' : 'rgba(70,52,40,0.6)', 0.6);
    }
    p.ell(cx, cy, 4.2, 2.4, 'rgba(255,235,190,0.28)');
    p.sline(cx, cy, cx + Math.cos(needle) * 3.4, cy + Math.sin(needle) * 3.4, '#8d3c2f', 1);
    p.ell(cx, cy, 0.9, 0.9, '#4a3427');
  };
  gauge(21, 21, -0.9);
  gauge(67, 21, -0.2);
  // brass badge
  p.rr(39, 12, 10, 6, 1.6, '#b88d4f', 'rgba(64,42,20,0.5)', 0.6);
  p.rr(40, 13, 8, 4, 1, '#e6c282');
  p.smoothPath([[42, 16], [42, 14.4], [44, 13.4], [46, 14.4], [46, 16]], '#6b4a2b', 0.9);
  p.sline(44, 14.2, 44, 16.8, '#6b4a2b', 0.9);
  // steam wand
  p.sline(72, 25, 78, 31, '#b9b6ad', 1.8);
  p.sline(72, 24.6, 78, 30.6, 'rgba(255,255,250,0.5)', 0.7);
  p.ell(78.6, 31.6, 2, 1.8, '#8d8b86');
  // warm highlight
  p.rr(12, 11.2, 62, 1.2, 0.6, 'rgba(255,255,248,0.55)');
  return p;
}

export function makeGrinder() {
  const p = P2(36, 48);
  p.shadow(18, 43, 15, 4.2, 0.28);
  // base
  p.gradRR(5, 33, 26, 9, 3, [[0, '#a87a4e'], [0.5, '#8a5f3d'], [1, '#63402a']], false, 'rgba(42,26,17,0.6)', 0.8);
  p.rr(7, 33.4, 22, 1.4, 0.7, 'rgba(255,226,184,0.35)');
  p.rr(10, 41, 4, 3, 1, '#4a3222');
  p.rr(22, 41, 4, 3, 1, '#4a3222');
  // body
  p.gradRR(8, 18, 20, 17, 4, [[0, '#e4c79d'], [0.45, '#c79a6b'], [1, '#9a6b43']], false, 'rgba(50,32,20,0.65)', 0.8);
  p.rr(10, 20, 2.4, 12, 1.2, 'rgba(255,244,224,0.4)');
  // brass collar
  p.gradRR(7, 29, 22, 4, 1.6, [[0, '#dcb373'], [0.5, '#b88d4f'], [1, '#8a6535']]);
  // front dial
  p.ell(18, 25.4, 3.4, 3.4, '#5b4a3c');
  p.ell(18, 25.4, 2.5, 2.5, '#f4e6c8');
  p.sline(18, 25.4, 19.2, 23.6, '#8a3b2d', 0.9);
  // glass hopper
  p.ctx.save();
  p.ctx.beginPath();
  p.ctx.moveTo(11, 18); p.ctx.lineTo(12, 6); p.ctx.lineTo(24, 6); p.ctx.lineTo(25, 18);
  p.ctx.closePath();
  const g = p.ctx.createLinearGradient(11, 6, 25, 18);
  g.addColorStop(0, 'rgba(240,233,214,0.82)');
  g.addColorStop(0.55, 'rgba(195,170,135,0.62)');
  g.addColorStop(1, 'rgba(120,86,56,0.75)');
  p.ctx.fillStyle = g;
  p.ctx.fill();
  p.ctx.strokeStyle = 'rgba(55,36,23,0.6)';
  p.ctx.lineWidth = 0.8;
  p.ctx.stroke();
  p.ctx.restore();
  // beans in hopper
  for (const [bx, by, rot] of [[14, 13, 0.4], [18, 14.6, -0.3], [21, 12.6, 0.2], [15.6, 16.2, -0.5], [20, 16, 0.5], [17.6, 11, 0.1]]) {
    p.ctx.save();
    p.ctx.translate(bx, by);
    p.ctx.rotate(rot);
    p.ell(0, 0, 2, 1.3, '#6b422a');
    p.ell(-0.4, -0.4, 1.2, 0.7, '#99613a');
    p.sline(-1.2, 0, 1.2, 0, '#3f2618', 0.5);
    p.ctx.restore();
  }
  p.rr(12, 5, 12, 2.4, 1.1, '#8a6535');
  p.rr(14.6, 2.4, 6.8, 3, 1.1, '#d9b073', 'rgba(60,40,20,0.5)', 0.5);
  p.rr(15.4, 1.4, 5.2, 1.6, 0.8, '#f0cd95');
  // glass shine
  p.sline(13.8, 8, 13, 16.6, 'rgba(255,252,240,0.75)', 1.2);
  p.sline(22.4, 8.4, 23, 14, 'rgba(255,252,240,0.32)', 0.8);
  return p;
}

export function makeRegister() {
  const p = P2(50, 48);
  p.shadow(25, 43, 21, 4.5, 0.28);
  // base drawer
  p.gradRR(6, 30, 38, 12, 3, [[0, '#b98657'], [0.45, '#966a45'], [1, '#6b472e']], false, 'rgba(45,28,17,0.65)', 0.8);
  p.rr(8, 30.6, 34, 1.4, 0.7, 'rgba(255,232,196,0.4)');
  p.rr(15, 33, 20, 5, 1.2, 'rgba(60,38,23,0.35)');
  p.rr(20, 35, 10, 1.6, 0.8, '#e0bb78');
  // sloped register body
  p.gradRR(4, 19, 42, 14, 4, [[0, '#f4e7cb'], [0.55, '#dfc49b'], [1, '#b79468']], false, 'rgba(52,34,21,0.65)', 0.85);
  p.rr(6, 20.4, 38, 1.6, 0.8, 'rgba(255,252,240,0.55)');
  // screen
  p.rr(9, 21.5, 21, 9.4, 1.8, '#373c3a', 'rgba(30,22,16,0.7)', 0.6);
  p.gradRR(10.4, 22.6, 18.2, 6.8, 1.2, [[0, '#7fa08b'], [1, '#476258']]);
  p.rr(12, 24, 9, 1.2, 0.5, 'rgba(244,248,225,0.8)');
  p.rr(12, 26.2, 6, 1, 0.4, 'rgba(244,248,225,0.55)');
  p.rr(21.6, 25.2, 4.6, 2.2, 0.7, 'rgba(255,231,160,0.8)');
  // keys
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      p.rr(33 + c * 3.4, 22 + r * 2.8, 2.6, 2, 0.7, r === 2 && c === 2 ? '#d97a5f' : '#f8eedb', 'rgba(70,48,32,0.4)', 0.4);
    }
  }
  // receipt roll & printer
  p.rr(35, 14.4, 9, 5, 1.4, '#51453b', 'rgba(30,22,16,0.55)', 0.6);
  p.rr(37, 6, 6, 9.4, 1.2, '#fbf3e2', 'rgba(90,66,44,0.35)', 0.5);
  p.rr(38, 8, 4, 0.8, 0.4, 'rgba(110,86,62,0.4)');
  p.rr(38, 10, 3, 0.8, 0.4, 'rgba(110,86,62,0.35)');
  p.rr(38, 12, 4, 0.8, 0.4, 'rgba(110,86,62,0.3)');
  // brass bell + coins
  p.ell(12, 13.6, 4.4, 3.4, '#d9b97d', 'rgba(84,58,30,0.55)', 0.6);
  p.ell(11.2, 12.6, 1.6, 1.2, 'rgba(255,245,214,0.55)');
  p.ell(12, 10.6, 1.2, 1.2, '#b8925b');
  for (const [cx, cy] of [[22, 15], [25.6, 15.6], [28.4, 14.6]]) {
    p.ell(cx, cy, 2.1, 1.5, '#e9b965', 'rgba(90,62,26,0.5)', 0.4);
    p.ell(cx, cy, 1, 0.7, '#f6d99a');
  }
  return p;
}

export function makeFridge() {
  const p = P2(64, 96);
  p.shadow(32, 90, 27, 5.5, 0.3);
  // body
  p.gradRR(8, 5, 48, 85, 8, [[0, '#f5eedf'], [0.25, '#e4d8c0'], [0.7, '#c7bca5'], [1, '#9d9482']], false, 'rgba(48,38,30,0.7)', 1.1);
  // chrome band
  p.gradRect(9, 8, 46, 2.4, [[0, 'rgba(255,255,248,0.75)'], [1, 'rgba(255,255,248,0.15)']]);
  // seam between freezer & fridge
  p.rr(9, 34, 46, 1.4, 0.7, 'rgba(72,62,52,0.42)');
  p.rr(9, 35.2, 46, 1, 0.5, 'rgba(255,250,236,0.4)');
  // handles
  p.gradRR(46, 20, 3.2, 10, 1.6, [[0, '#f0e5cd'], [1, '#a89a84']], true, 'rgba(70,55,42,0.5)', 0.5);
  p.gradRR(46, 42, 3.2, 26, 1.6, [[0, '#f0e5cd'], [1, '#a89a84']], true, 'rgba(70,55,42,0.5)', 0.5);
  // magnets & notes
  p.rr(15, 14, 14, 12, 1.4, '#fbf2df', 'rgba(90,66,44,0.35)', 0.5);
  p.rr(17, 16.6, 10, 0.9, 0.4, 'rgba(110,84,58,0.5)');
  p.rr(17, 18.8, 8, 0.9, 0.4, 'rgba(110,84,58,0.4)');
  p.rr(17, 21, 10, 0.9, 0.4, 'rgba(110,84,58,0.35)');
  p.ell(21, 14.8, 2, 2, '#d97a5f');
  p.ell(20.4, 14.2, 0.7, 0.6, 'rgba(255,240,220,0.6)');
  p.rr(15, 42, 12, 9, 1.2, '#d9e3cf', 'rgba(80,64,46,0.35)', 0.5);
  p.rr(17, 45, 8, 0.8, 0.4, 'rgba(80,100,74,0.6)');
  p.rr(17, 47.2, 5, 0.8, 0.4, 'rgba(80,100,74,0.5)');
  p.ell(26, 45, 1.8, 1.8, '#8ba382');
  p.ell(20, 63, 2.4, 2.4, '#e9b965');
  p.ell(19.4, 62.2, 0.8, 0.7, 'rgba(255,250,220,0.7)');
  p.rr(14, 62, 12, 14, 2, '#d9c4a6', 'rgba(82,58,38,0.35)', 0.5);
  p.rr(15.4, 63.4, 9.2, 3.2, 1, '#a8bf9e');
  p.ell(20, 71, 3, 3, '#b8783f');
  // glass shine & lower vent
  p.rr(11, 10, 2.6, 66, 1.3, 'rgba(255,255,248,0.34)');
  p.rr(11, 78, 42, 8, 2, '#6c6559');
  for (let i = 0; i < 4; i++) p.rr(14, 79.6 + i * 1.7, 36, 0.9, 0.4, 'rgba(30,24,20,0.4)');
  // little plant on top
  p.rr(14, 1, 9, 4.4, 1.4, '#b8783f');
  p.rr(13.4, 0.4, 10.2, 1.6, 0.8, '#d69a62');
  for (const [lx, ly, col] of [[15, -2, '#7b976f'], [19, -3, '#8ba382'], [23, -1.6, '#688663'], [17, -4.4, '#96ae8c']]) {
    p.ell(lx, ly, 2.6, 1.6, col);
  }
  return p;
}

export function makePantry() {
  const p = P2(112, 64);
  p.shadow(56, 60, 51, 5.5, 0.3);
  // wood frame
  p.gradRR(3, 4, 106, 56, 4, [[0, '#a5764b'], [0.4, '#855a3a'], [1, '#5e3e29']], false, 'rgba(38,24,15,0.7)', 1);
  p.rr(5, 5, 102, 2, 1, 'rgba(255,229,187,0.35)');
  // dark interior shelves
  p.rr(8, 9, 96, 46, 2, '#4c3424');
  for (let row = 0; row < 3; row++) {
    const sy = 9 + row * 15.4;
    p.gradRect(8, sy, 96, 13.6, [[0, '#67462f'], [1, '#4d3323']]);
    // shelf lip
    p.rr(7, sy + 13, 98, 2.6, 1, '#b48354');
    p.rr(8, sy + 13.2, 96, 0.8, 0.4, 'rgba(255,236,204,0.45)');
    // items on shelf
    const items = [
      { x: 10, w: 9, h: 10, body: '#e8d6b3', lid: '#b8783f', label: '#8ba382' },
      { x: 21, w: 8, h: 8, body: '#c98d5a', lid: '#7b4a2e', label: '#f6e7c9' },
      { x: 31, w: 10, h: 11, body: '#f0e2c5', lid: '#8a5f42', label: '#d97a5f' },
      { x: 43, w: 12, h: 8, body: '#9db28f', lid: '#6b7f5f', label: '#f6e7c9' },
      { x: 57, w: 9, h: 10, body: '#e4c28a', lid: '#a06a3e', label: '#7e6a58' },
      { x: 68, w: 10, h: 9, body: '#d8b79a', lid: '#8a5f42', label: '#8ba382' },
      { x: 81, w: 8, h: 11, body: '#f1dfbd', lid: '#b8783f', label: '#d97a5f' },
      { x: 91, w: 9, h: 9, body: '#c7d1c0', lid: '#6f8b6f', label: '#b8783f' },
    ];
    const shift = (row * 3) % items.length;
    for (let k = 0; k < 5; k++) {
      const it = items[(k + row * 2) % items.length];
      const ix = 10 + k * 18 + (row % 2) * 3;
      const iy = sy + 13 - it.h + (row === 2 ? 0 : 0);
      p.rr(ix, iy, it.w, it.h, 2, it.body, 'rgba(42,28,18,0.45)', 0.5);
      p.rr(ix + 0.8, iy + 0.8, it.w * 0.3, it.h - 2, 1.4, 'rgba(255,250,236,0.34)');
      p.rr(ix + 1, iy - 1.4, it.w - 2, 2, 0.8, it.lid);
      p.rr(ix + 1.6, iy + it.h * 0.36, it.w - 3.2, it.h * 0.34, 0.8, 'rgba(255,247,232,0.82)');
      p.r(ix + 2.4, iy + it.h * 0.48, it.w - 4.8, 1.1, it.label);
    }
  }
  // chalk labels on shelf edge
  for (let row = 0; row < 3; row++) {
    const sy = 9 + row * 15.4 + 13.2;
    p.rr(10, sy + 0.4, 19, 1.5, 0.6, 'rgba(50,34,22,0.6)');
    p.rr(12, sy + 0.9, 13, 0.5, 0.2, 'rgba(246,236,214,0.55)');
  }
  // trailing plant on top right
  p.rr(94, 0.4, 10, 6, 1.8, '#b8783f');
  p.rr(95, 1.2, 8, 1.6, 0.8, '#d69a62');
  for (const [lx, ly, col] of [[95, -2, '#7b976f'], [99, -3, '#8ba382'], [103, -1.4, '#688663'], [97, -4, '#96ae8c']]) {
    p.ell(lx, ly, 3, 1.9, col);
  }
  p.curve([[96, 3], [92, 7], [93, 12]], '#61795d', 0.9);
  p.ell(91.6, 8, 2.2, 1.4, '#7b976f');
  p.ell(92.8, 12.4, 2, 1.3, '#688663');
  return p;
}

export function makeDessertCase() {
  const p = P2(128, 62);
  p.shadow(64, 57, 56, 4.6, 0.28);
  // wooden base cabinet
  p.gradRR(5, 40, 118, 17, 4, [[0, '#a9784b'], [0.5, '#855a3a'], [1, '#5d3d29']], false, 'rgba(38,24,15,0.7)', 1);
  p.rr(7, 41, 114, 1.8, 0.9, 'rgba(255,230,190,0.4)');
  for (let i = 0; i < 3; i++) {
    p.rr(11 + i * 37, 44.4, 32, 9.4, 2, 'rgba(52,32,20,0.35)', 'rgba(232,190,142,0.25)', 0.5);
    p.ell(27 + i * 37, 49, 1.7, 1.7, '#e0bb78');
    p.ell(26.4 + i * 37, 48.4, 0.6, 0.5, 'rgba(255,250,220,0.7)');
  }
  p.rr(9, 56.4, 110, 1.2, 0.5, 'rgba(30,20,13,0.4)');
  // glass case frame
  p.rr(4, 5, 120, 38, 5, 'rgba(202,232,226,0.30)', 'rgba(64,50,40,0.65)', 1.1);
  // interior back wall warm lit
  p.gradRect(6, 7, 116, 33, [[0, '#5b4a3d'], [0.4, '#7a5b43'], [1, '#9a6f4d']]);
  p.radial(64, 18, 52, 24, [[0, 'rgba(255,223,160,0.38)'], [1, 'rgba(255,223,160,0)']]);
  // shelves (two glass tiers)
  const shelfY = [7, 24.5, 39.5];
  for (let s = 0; s < 2; s++) {
    const sy = shelfY[s + 1] - 1;
    p.rr(6, sy, 116, 1.8, 0.9, 'rgba(237,247,242,0.55)', 'rgba(70,56,44,0.25)', 0.4);
  }
  // top row: croissants, donuts, muffins
  const topY = 22.5;
  // croissant
  for (const [cx, col] of [[17, '#d6924f'], [27, '#e0a35e']]) {
    p.ell(cx, topY - 3.4, 5.6, 3.2, col, 'rgba(90,52,24,0.45)', 0.5);
    p.ell(cx - 0.4, topY - 4.2, 3.4, 1.8, '#f0c27f');
    p.sline(cx - 2.4, topY - 4.8, cx + 1.8, topY - 2.4, 'rgba(140,82,38,0.45)', 0.5);
  }
  // donut with pink glaze
  p.ell(42, topY - 3.2, 4.6, 3.4, '#c98a54', 'rgba(90,52,24,0.45)', 0.5);
  p.ell(42, topY - 3.8, 4.2, 2.8, '#e59a9d');
  p.ell(42, topY - 3.6, 1.4, 1.1, '#6d4a30');
  for (const [sx, sy] of [[39.6, -4.6], [44, -4.4], [41, -2.2], [43.6, -2.6]]) p.rr(sx, topY + sy, 1.3, 0.7, 0.3, '#fff3cf');
  // muffin
  p.rr(49, topY - 3.4, 6.4, 4, 1.2, '#9a6a44');
  p.ell(52.2, topY - 4.2, 4.6, 2.8, '#d9a25f');
  p.ell(51.4, topY - 4.8, 2.6, 1.4, '#ecc183');
  for (const [sx, sy] of [[51, -5], [54, -4.4], [52.6, -3.2]]) p.ell(sx, topY + sy, 0.9, 0.8, '#5b3d6e');
  // second tier: brownies, cookies, cinnamon rolls
  const midY = 38.5;
  // brownie stack
  p.rr(13, midY - 5, 9, 4.4, 1.2, '#5a3826', 'rgba(40,25,16,0.5)', 0.4);
  p.rr(14, midY - 6.2, 9, 4.2, 1.2, '#6e4530', 'rgba(40,25,16,0.5)', 0.4);
  p.rr(15, midY - 6.2, 7, 1.2, 0.6, 'rgba(255,220,180,0.28)');
  p.rr(16, midY - 4.8, 5, 0.8, 0.4, '#3e2518');
  // cookies
  for (const [cx, cy] of [[32, midY - 3.4], [40, midY - 3.2], [36, midY - 5.2]]) {
    p.ell(cx, cy, 4.2, 2.6, '#d4a061', 'rgba(92,56,28,0.45)', 0.5);
    p.ell(cx - 0.6, cy - 0.8, 2.4, 1.2, '#ebc188');
    for (const [sx, sy] of [[-1.8, 0.4], [0.6, -0.4], [1.8, 0.8]]) p.ell(cx + sx, cy + sy, 0.8, 0.6, '#5c3a26');
  }
  // cinnamon roll
  p.ell(50, midY - 3.4, 5, 3, '#d9a66b', 'rgba(92,56,28,0.45)', 0.5);
  p.smoothPath([[47, midY - 3.6], [49, midY - 5.2], [52, midY - 4.4], [51, midY - 2.4], [48, midY - 3]], 'rgba(255,245,224,0.85)', 0.9);
  // little price cards
  for (const [px, label] of [[16, '#8ba382'], [38, '#d97a5f'], [61, '#e9b965']]) {
    p.rr(px, topY + 1.4, 11, 2.6, 0.8, '#f8eedb', 'rgba(80,58,38,0.4)', 0.4);
    p.r(px + 2, topY + 2.2, 7, 0.8, label);
  }
  // glass shine & brass frame
  p.sline(14, 36, 30, 8, 'rgba(255,255,252,0.28)', 2.2);
  p.sline(20, 36, 34, 11, 'rgba(255,255,252,0.14)', 1.2);
  p.sline(94, 36, 110, 9, 'rgba(255,255,252,0.16)', 1.4);
  p.rr(4, 4.4, 120, 2.4, 1.2, 'rgba(232,198,138,0.95)');
  p.rr(4, 5, 120, 0.8, 0.4, 'rgba(255,248,220,0.6)');
  p.rr(4, 41.2, 120, 3, 1.4, '#c39a5a');
  p.rr(5, 41.6, 118, 0.9, 0.4, 'rgba(255,244,214,0.55)');
  // side glass edges
  p.rr(4, 6, 2.2, 36, 1, 'rgba(255,255,250,0.35)');
  p.rr(121.8, 6, 2.2, 36, 1, 'rgba(255,255,250,0.22)');
  return p;
}

export function makeSyrupRack() {
  const p = P2(76, 50);
  p.shadow(38, 45, 33, 4.2, 0.26);
  // wooden rack base with two tiers
  p.gradRR(4, 34, 68, 10, 2.8, [[0, '#b38355'], [0.45, '#8a5f3d'], [1, '#60402a']], false, 'rgba(40,25,16,0.65)', 0.8);
  p.rr(6, 34.4, 64, 1.4, 0.7, 'rgba(255,232,194,0.4)');
  p.rr(6, 29, 64, 2.4, 1.1, '#c19564');
  // bottles: caramel, vanilla, hazelnut, chocolate, + small shaker toppings
  const bottles = [
    { x: 9, w: 10, h: 18, liquid: '#c47a35', cap: '#8a5a2b', label: '#f6e7c9', mark: '#8a5a2b' },
    { x: 22, w: 10, h: 20, liquid: '#eadfc4', cap: '#b8925b', label: '#8a5a2b', mark: '#5b3d2c' },
    { x: 35, w: 10, h: 17, liquid: '#a9683c', cap: '#6e4428', label: '#f6e7c9', mark: '#6e4428' },
    { x: 48, w: 10, h: 19, liquid: '#6b402b', cap: '#3f2618', label: '#f6e7c9', mark: '#3f2618' },
  ];
  for (const b of bottles) {
    const by = 35 - b.h;
    p.rr(b.x, by + 4, b.w, b.h - 4, 2.6, b.liquid, 'rgba(48,30,18,0.55)', 0.6);
    p.rr(b.x + 1.2, by + 5, 2.2, b.h - 7, 1, 'rgba(255,250,236,0.42)');
    p.rr(b.x + b.w / 2 - 2, by + 0.6, 4, 4.6, 1.2, 'rgba(238,228,210,0.55)', 'rgba(70,50,34,0.45)', 0.5);
    p.rr(b.x + b.w / 2 - 2.6, by - 1.4, 5.2, 2.6, 1, b.cap);
    p.rr(b.x + 1.4, by + b.h * 0.42, b.w - 2.8, b.h * 0.38, 1, 'rgba(255,247,232,0.86)');
    p.r(b.x + 2.4, by + b.h * 0.54, b.w - 4.8, 1.2, b.mark);
    p.r(b.x + 2.4, by + b.h * 0.64, b.w - 5.6, 0.8, 'rgba(110,80,54,0.5)');
    // pump straw
    p.sline(b.x + b.w / 2, by - 1, b.x + b.w / 2 + 1.2, by - 4.4, '#d9d2c2', 1.1);
    p.rr(b.x + b.w / 2 - 1.4, by - 5.6, 4.4, 2.2, 0.9, '#4b3b30');
  }
  // small topping jars in front
  for (const [jx, col, lid] of [[6, '#d9a25f', '#c18b4f'], [22, '#8f5a3b', '#5f3a24'], [38, '#f2e8d5', '#c9b48f'], [54, '#7c5134', '#4d3020']]) {
    p.rr(jx, 35.4, 12, 7.4, 1.6, col, 'rgba(48,30,18,0.5)', 0.5);
    p.rr(jx + 1, 36.2, 2.6, 5.6, 0.8, 'rgba(255,250,236,0.4)');
    p.rr(jx + 0.6, 35, 10.8, 1.8, 0.8, lid);
    p.rr(jx + 3, 38.2, 6, 2, 0.5, 'rgba(255,247,232,0.75)');
  }
  // labels on rack
  p.rr(12, 40.6, 14, 1.6, 0.5, 'rgba(246,236,214,0.55)');
  p.rr(42, 40.6, 18, 1.6, 0.5, 'rgba(246,236,214,0.55)');
  return p;
}

export function makePrepStation() {
  const p = P2(74, 48);
  p.shadow(37, 43, 32, 4.2, 0.26);
  // marble prep slab
  p.rr(4, 32, 66, 10, 2.6, '#c9b695', 'rgba(60,42,28,0.6)', 0.8);
  p.gradRR(5, 32.4, 64, 7.6, 2, [[0, '#f8efdd'], [0.5, '#e7d7ba'], [1, '#c9b593']]);
  for (let i = 0; i < 5; i++) {
    const vx = 12 + i * 11;
    p.curve([[vx, 34], [vx + 3, 35.4], [vx + 6, 34.6]], 'rgba(150,130,100,0.3)', 0.6);
  }
  // cutting board
  p.rr(8, 27, 24, 8, 2, '#b98754', 'rgba(62,40,24,0.55)', 0.7);
  p.rr(10, 28, 20, 1.2, 0.5, 'rgba(255,232,194,0.35)');
  // mixing bowl with cream
  p.ell(23, 24.4, 10, 6.4, '#e9dfcb', 'rgba(78,60,42,0.55)', 0.7);
  p.ell(23, 22.6, 9, 4.8, '#f7f0e0');
  p.ell(23, 22.6, 7.4, 3.6, '#c9a274');
  p.ell(23, 22.2, 6.2, 2.8, '#fbf4e6');
  p.ell(21.6, 21.6, 2.4, 1.2, 'rgba(255,255,250,0.75)');
  // whisk
  p.sline(33, 16, 28, 22, '#d9d2c2', 1.6);
  p.sline(33, 16, 35, 11, '#8a5f42', 1.8);
  p.ell(30.6, 20, 2.8, 3.4, null, 'rgba(205,200,188,0.9)', 0.7);
  // piping bag + tray of tartlets
  p.rr(45, 26.4, 23, 6, 1.6, '#efe2c8', 'rgba(80,58,38,0.45)', 0.5);
  for (let i = 0; i < 3; i++) {
    const tx = 48 + i * 6.4;
    p.rr(tx, 24.4, 5.2, 2.6, 0.8, '#d9a25f');
    p.ell(tx + 2.6, 23.8, 2.2, 1.5, '#f8eedb');
    p.ell(tx + 2.6, 23, 1.1, 0.9, '#c94f45');
  }
  // small bowls of toppings at back
  p.rr(44, 8, 12, 8, 2.2, '#b8783f', 'rgba(55,34,22,0.5)', 0.5);
  p.rr(45, 6.4, 10, 2.4, 0.9, '#d69a62');
  p.ell(50, 9, 4.4, 2.2, '#8b5636');
  p.ell(49, 8.2, 2.4, 1.2, '#ad7048');
  p.rr(58, 10, 10, 7, 2.2, '#8ba382', 'rgba(45,60,42,0.5)', 0.5);
  p.rr(59, 8.6, 8, 2.2, 0.9, '#a8bf9e');
  p.ell(63, 11, 3.8, 1.8, '#f6ead2');
  p.ell(62, 10.2, 2, 0.9, '#fffaf0');
  // little chocolate shavings dish
  p.rr(58, 20.4, 10, 5.4, 1.6, '#f0e3c8', 'rgba(80,58,38,0.45)', 0.5);
  for (let i = 0; i < 4; i++) p.rr(59.4 + i * 2, 21.4 + (i % 2), 1.8, 2.8, 0.5, '#5c3824');
  // herb sprig
  p.curve([[6, 26], [4, 21], [8, 17]], '#5c7558', 0.9);
  for (const [lx, ly] of [[4, 20], [7, 19], [5.4, 22.4]]) p.ell(lx, ly, 1.9, 1.1, '#7b976f');
  return p;
}

// Brass light switch with a little pilot lamp and a chunky toggle.
// Two textures (off/on) so the fixture itself shows the café's light state.
export function makeLightSwitch(on = false) {
  const p = P2(22, 30);
  // soft cast shadow on the counter front
  p.shadow(11.4, 27.2, 9.6, 2.1, 0.22);
  // brass wall plate
  p.gradRR(
    2, 2, 18, 26, 3,
    on
      ? [[0, '#f6e3b2'], [0.45, '#ddbd7c'], [1, '#a9834a']]
      : [[0, '#cdbb98'], [0.5, '#a9916d'], [1, '#7d6849']],
    false, 'rgba(44,30,20,0.78)', 1,
  );
  p.rr(3, 3, 16, 1.2, 0.6, on ? 'rgba(255,250,230,0.65)' : 'rgba(255,247,224,0.4)');
  // plate screws
  for (const sy of [5.1, 24.8]) {
    p.ell(11, sy, 0.85, 0.85, '#7d6a4c');
    p.r(10.5, sy - 0.4, 1.1, 0.5, 'rgba(255,246,222,0.55)');
  }
  // pilot light window
  p.rr(7.9, 7.2, 6.2, 3.6, 1.4, '#3a2c20', 'rgba(18,12,8,0.75)', 0.5);
  if (on) {
    p.ell(11, 9, 2.5, 1.6, '#f2b954');
    p.ell(11, 9, 1.6, 1.05, '#ffe9ae');
    p.ell(10.4, 8.5, 0.7, 0.45, 'rgba(255,255,246,0.95)');
  } else {
    p.ell(11, 9.1, 2.2, 1.35, '#594635');
    p.ell(10.4, 8.6, 0.6, 0.35, 'rgba(255,240,210,0.18)');
  }
  // toggle slot
  p.rr(9.2, 13, 3.6, 8.8, 1.7, '#392a1e', 'rgba(22,14,9,0.75)', 0.5);
  // chunky toggle lever — up when the lights are on, down when off
  if (on) {
    p.rr(9.1, 13.1, 3.8, 4.6, 1.7, '#f8e8c2', 'rgba(56,38,25,0.7)', 0.6);
    p.rr(9.9, 13.7, 1.4, 2.8, 0.7, 'rgba(255,255,248,0.82)');
    p.ell(11, 13.9, 1.25, 1.0, '#ffe8b4');
  } else {
    p.rr(9.1, 17.2, 3.8, 4.6, 1.7, '#e5d2ae', 'rgba(56,38,25,0.7)', 0.6);
    p.rr(9.9, 17.8, 1.2, 2.8, 0.6, 'rgba(255,252,240,0.52)');
  }
  // tiny engraved label
  p.rr(7.2, 23.3, 7.6, 1.2, 0.4, on ? 'rgba(122,84,32,0.68)' : 'rgba(72,54,37,0.55)');
  return p;
}

export function makeCat() {
  const p = P2(28, 22);
  p.shadow(14, 20, 12, 2.6, 0.26);
  // curled sleeping cat with stripes
  p.smoothPath([[14, 8], [21, 8.6], [24, 13], [22, 18], [14, 19], [6, 18], [3, 15], [4, 12]], '#c98952', 9.6, true);
  p.smoothPath([[14, 8.6], [20, 9.4], [22.6, 13.4], [21, 17.4], [14, 18.4], [7, 17.4], [4.6, 15], [5.2, 12.4]], '#e2a76a', 6, true);
  // stripes
  for (const [sx, sy] of [[15, 10], [18, 10.4], [11, 10.2], [13, 15.6], [17, 16]]) {
    p.smoothPath([[sx, sy - 1.8], [sx + 1.2, sy], [sx, sy + 1.8]], 'rgba(150,88,48,0.62)', 1.5);
  }
  // head tucked left
  p.ell(9.2, 12, 6.6, 5.4, '#d99a5e', 'rgba(80,46,24,0.45)', 0.7);
  // ears
  p.fillPath([[4.6, 9.4], [5.6, 4.6], [8.8, 7.6]], '#c98952', 'rgba(80,46,24,0.4)', 0.6);
  p.fillPath([[10, 7.2], [13.6, 4.6], [14.4, 9.2]], '#c98952', 'rgba(80,46,24,0.4)', 0.6);
  p.fillPath([[5.6, 8.2], [6.2, 5.8], [7.8, 7.4]], '#e8a79a');
  p.fillPath([[10.8, 7.4], [13, 5.8], [13.4, 8.4]], '#e8a79a');
  // face
  p.smoothPath([[6.8, 12.4], [8, 13.6], [9.4, 12.4]], 'rgba(70,42,26,0.8)', 0.9);
  p.smoothPath([[10, 12.4], [11.2, 13.6], [12.4, 12.4]], 'rgba(70,42,26,0.8)', 0.9);
  p.ell(9.4, 14, 1.2, 0.8, '#c96f68');
  p.smoothPath([[9.4, 14.6], [8.4, 15.8], [10.4, 15.8]], 'rgba(110,68,44,0.65)', 0.7);
  // muzzle highlight
  p.ell(8.4, 14.6, 2.6, 1.8, 'rgba(255,238,208,0.65)');
  p.ell(10.6, 14.6, 2.6, 1.8, 'rgba(255,238,208,0.6)');
  p.ell(9.4, 14, 1, 0.7, '#d07c72');
  // curled tail
  p.smoothPath([[20, 17], [24, 15.4], [25, 11.6], [22.6, 10]], '#d99a5e', 2.2);
  p.ell(23, 10.4, 1.8, 1.8, '#f0c690');
  // zzz-ish sparkle? keep subtle
  return p;
}

// A corner pedal bin for binned drinks and unwanted pastries.
export function makeTrashCan() {
  const p = P2(44, 54);
  // grounded shadow
  p.shadow(22, 49, 17, 3.6, 0.28);
  // brushed-steel body, slightly tapered
  p.gradRR(8, 16, 28, 31, 4, [[0, '#d5d8d6'], [0.38, '#aeb3b2'], [0.78, '#848a8b'], [1, '#5f6567']], false, 'rgba(38,32,28,0.78)', 1);
  // vertical ribs + shine
  for (const rx of [13, 18, 26, 31]) p.r(rx, 20, 1, 23, 'rgba(50,52,54,0.22)');
  p.rr(11, 19, 2.4, 23, 1.2, 'rgba(255,255,250,0.36)');
  p.rr(10, 41, 24, 2, 1, 'rgba(42,38,34,0.3)');
  // side lift handles
  p.ell(7.4, 24, 1.8, 2.6, '#6b7072', 'rgba(38,32,28,0.5)', 0.4);
  p.ell(36.6, 24, 1.8, 2.6, '#6b7072', 'rgba(38,32,28,0.5)', 0.4);
  // lid rim + domed lid
  p.gradRR(4.4, 10, 35.2, 7, 2.4, [[0, '#eee8da'], [0.5, '#c3bcab'], [1, '#837d71']], false, 'rgba(42,32,24,0.85)', 1);
  p.rr(7, 11.2, 30, 1.6, 0.8, 'rgba(255,252,242,0.55)');
  p.rr(8, 16.4, 28, 2.2, 1, 'rgba(40,32,26,0.34)');
  // top handle
  p.rr(15.4, 5.2, 13.2, 3.2, 1.5, '#6b5a49', 'rgba(34,24,16,0.7)', 0.8);
  p.rr(17.2, 4.4, 9.6, 1.8, 0.9, '#d6c4a1');
  // cream badge with a little coffee-bean mark
  p.ell(22, 31, 6.4, 6.4, '#f4e7cd', 'rgba(64,44,28,0.55)', 0.7);
  p.ell(22, 31, 2.7, 3.5, '#6b422a');
  p.sline(22, 28.2, 22, 33.8, '#3f2618', 0.8);
  p.sline(20.8, 30, 21.4, 29.2, 'rgba(255,225,185,0.65)', 0.6);
  // front pedal
  p.rr(15.4, 45, 13.2, 3.4, 1.4, '#4e5254', 'rgba(26,22,18,0.65)', 0.6);
  p.gradRR(12.4, 48, 19.2, 2.8, 1.2, [[0, '#e0b782'], [1, '#a67b4c']], false, 'rgba(54,36,22,0.7)', 0.6);
  return p;
}
