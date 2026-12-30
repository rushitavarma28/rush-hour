import { Painter, C, shade, addTexture, mulberry32 } from './pixel.js';
import {
  makeEspressoMachine as makeEspressoArt,
  makeGrinder as makeGrinderArt,
  makeRegister as makeRegisterArt,
  makeFridge as makeFridgeArt,
  makePantry as makePantryArt,
  makeDessertCase,
  makeSyrupRack,
  makePrepStation,
  makeCat as makeCatArt,
  makeLightSwitch,
  makeTrashCan,
} from './equipmentArt.js';

const P2 = (w, h) => new Painter(w, h, 2);

// ---------------------------------------------------------------------
// Furniture
// ---------------------------------------------------------------------
export function makeTableRound() {
  const p = P2(96, 72);
  // shadow
  p.ctx.globalAlpha = 0.18;
  p.ellipse(48, 58, 31, 6, '#2b1d14');
  p.ctx.globalAlpha = 1;
  drawChair(p, 0, 24, 'right');
  drawChair(p, 78, 24, 'left');
  // table top
  p.ellipse(48, 40, 36, 22, 'rgba(43,29,20,0.22)');
  p.ellipse(48, 36, 35, 21, '#6b4a35');
  p.ellipse(48, 35, 33, 19, '#a97a52');
  p.ellipse(48, 34, 31, 17, '#c08e60');
  p.ellipse(48, 33, 27, 14, '#b28157');
  p.ring(48, 33, 24, 12, 'rgba(104,70,45,0.55)');
  p.ring(48, 33, 21, 10, 'rgba(226,184,130,0.24)');
  // grain
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x = 48 + Math.cos(a) * (8 + (i % 3) * 5);
    const y = 33 + Math.sin(a) * (4 + (i % 2) * 3);
    p.r(x, y, 5, 1, 'rgba(120,82,53,0.25)');
  }
  // cup & saucer
  p.ellipse(48, 35, 8, 5, 'rgba(246,231,201,0.85)');
  p.ellipse(48, 34, 6, 4, '#f6e7c9');
  p.ellipse(48, 33, 4, 3, C.coffee2);
  p.ellipse(48, 32, 3, 2, '#8a5a3a');
  p.p(49, 31, 'rgba(246,217,154,0.7)');
  p.p(54, 34, '#f6e7c9');
  p.p(54, 35, '#d8c7a6');
  // little spoon
  p.r(58, 39, 6, 1, '#d9d4c6');
  p.ellipse(64, 39, 2, 1, '#f6e7c9');
  // napkin
  p.r(34, 42, 10, 6, '#d97a5f');
  p.r(34, 42, 10, 1, '#e79a83');
  p.p(38, 45, '#f6e7c9');
  return p;
}

export function makeTableSquare() {
  const p = P2(96, 74);
  p.ctx.globalAlpha = 0.18;
  p.ellipse(48, 60, 31, 6, '#2b1d14');
  p.ctx.globalAlpha = 1;
  drawChair(p, 0, 26, 'right');
  drawChair(p, 78, 26, 'left');
  p.r(16, 16, 64, 36, 'rgba(43,29,20,0.22)');
  p.r(17, 14, 62, 35, '#6b4a35');
  p.r(19, 15, 58, 31, '#a97a52');
  p.r(21, 16, 54, 27, '#c08e60');
  p.r(23, 17, 50, 23, '#b28157');
  p.r(23, 17, 50, 1, 'rgba(238,198,146,0.28)');
  p.ring(48, 30, 20, 9, 'transparent');
  // paper + pencil
  p.r(56, 24, 12, 9, '#f1e0bd');
  p.hline(58, 27, 8, 'rgba(70,50,36,0.35)');
  p.hline(58, 29, 6, 'rgba(70,50,36,0.25)');
  p.r(58, 31, 4, 1, 'rgba(70,50,36,0.2)');
  p.r(53, 34, 9, 1, '#d69a62');
  p.p(62, 34, '#3d2e23');
  // coffee
  p.ellipse(36, 31, 7, 5, '#f6e7c9');
  p.ellipse(36, 30, 5, 3, '#6c4630');
  p.p(38, 29, 'rgba(246,217,154,0.6)');
  p.p(43, 30, '#f6e7c9');
  return p;
}

function drawChair(p, x, y, facing) {
  // top-down chair: back bar on outside, cushion, legs
  const back = facing === 'right' ? x : x + 12;
  const seat = facing === 'right' ? x + 2 : x + 2;
  p.r(back, y + 2, 4, 17, '#775437');
  p.r(back, y + 2, 4, 1, '#a97a52');
  p.r(back + 1, y + 5, 1, 11, '#8a5f42');
  p.r(seat, y + 5, 11, 12, '#6b4a35');
  p.r(seat + 1, y + 6, 9, 10, '#7e9b7a');
  p.r(seat + 1, y + 6, 9, 1, '#9cb392');
  p.r(seat + 2, y + 9, 7, 1, 'rgba(63,87,64,0.3)');
  p.p(seat + 3, y + 16, '#5a3e2d');
  p.p(seat + 8, y + 16, '#5a3e2d');
  p.r(seat + 2, y + 3, 6, 2, '#c79a6b');
}

export function makeArmchair() {
  const p = P2(50, 48);
  p.ctx.globalAlpha = 0.18;
  p.ellipse(25, 42, 17, 4, '#2b1d14');
  p.ctx.globalAlpha = 1;
  p.r(5, 8, 40, 28, '#614a32');
  p.r(7, 6, 36, 30, '#8a6a47');
  p.r(8, 8, 34, 26, '#7e9b7a');
  p.r(9, 9, 32, 24, '#8ba382');
  p.r(10, 10, 30, 20, '#9cb392');
  // backrest
  p.r(8, 8, 34, 7, '#6f8e6a');
  p.r(9, 9, 32, 5, '#7e9b7a');
  p.r(10, 10, 30, 1, '#a8bf9e');
  // arms
  p.r(6, 15, 6, 15, '#6f8e6a');
  p.r(7, 14, 4, 16, '#8ba382');
  p.r(38, 15, 6, 15, '#6f8e6a');
  p.r(39, 14, 4, 16, '#8ba382');
  p.r(7, 14, 4, 1, '#a8bf9e');
  p.r(39, 14, 4, 1, '#a8bf9e');
  // cushion
  p.r(14, 18, 22, 12, '#a8bf9e');
  p.r(15, 19, 20, 10, '#b8cbb0');
  p.hline(15, 19, 20, '#d0ddc8');
  // throw pillow
  p.r(18, 20, 9, 8, '#d97a5f');
  p.r(19, 21, 7, 6, '#e08d70');
  p.p(21, 23, '#f6e7c9');
  p.p(23, 25, '#f6e7c9');
  // legs
  p.r(10, 36, 3, 5, '#5a3e2d');
  p.r(37, 36, 3, 5, '#5a3e2d');
  p.r(9, 40, 5, 2, '#463024');
  p.r(36, 40, 5, 2, '#463024');
  return p;
}

export function makeSofa() {
  const p = P2(112, 56);
  p.ctx.globalAlpha = 0.18;
  p.ellipse(56, 50, 42, 5, '#2b1d14');
  p.ctx.globalAlpha = 1;
  p.r(4, 10, 104, 34, '#5a3e2d');
  p.r(6, 8, 100, 34, '#7e9b7a');
  p.r(7, 9, 98, 32, '#8ba382');
  // back
  p.r(8, 8, 96, 12, '#61795d');
  p.r(9, 9, 94, 9, '#7e9b7a');
  p.r(10, 10, 92, 1, '#a8bf9e');
  // cushions
  p.r(14, 21, 40, 15, '#a8bf9e');
  p.r(15, 22, 38, 13, '#b8cbb0');
  p.r(58, 21, 40, 15, '#a8bf9e');
  p.r(59, 22, 38, 13, '#b8cbb0');
  p.hline(15, 22, 38, '#d0ddc8');
  p.hline(59, 22, 38, '#d0ddc8');
  p.vline(56, 22, 13, 'rgba(63,87,64,0.3)');
  // arms
  p.r(4, 16, 10, 26, '#6f8e6a');
  p.r(5, 15, 8, 27, '#8ba382');
  p.r(98, 16, 10, 26, '#6f8e6a');
  p.r(99, 15, 8, 27, '#8ba382');
  p.hline(5, 16, 8, '#a8bf9e');
  p.hline(99, 16, 8, '#a8bf9e');
  // pillows
  p.r(24, 23, 12, 11, '#d97a5f');
  p.r(25, 24, 10, 9, '#e08d70');
  p.p(28, 27, '#f6e7c9');
  p.p(31, 29, '#f6e7c9');
  p.r(76, 23, 11, 10, '#d69a62');
  p.r(77, 24, 9, 8, '#e0ae7a');
  // legs
  for (const x of [10, 38, 70, 99]) {
    p.r(x, 42, 3, 6, '#5a3e2d');
    p.r(x - 1, 47, 5, 2, '#463024');
  }
  return p;
}

export function makeStool() {
  const p = P2(32, 34);
  p.ctx.globalAlpha = 0.16;
  p.ellipse(16, 30, 10, 3, '#2b1d14');
  p.ctx.globalAlpha = 1;
  p.r(11, 18, 2, 12, '#5a3e2d');
  p.r(19, 18, 2, 12, '#5a3e2d');
  p.r(12, 30, 8, 2, '#463024');
  p.ellipse(16, 16, 11, 6, '#6b4a35');
  p.ellipse(16, 14, 10, 5, '#a97a52');
  p.ellipse(16, 13, 8, 4, '#c79a6b');
  p.r(9, 23, 14, 1, '#5a3e2d');
  p.r(15, 23, 2, 8, '#6b4a35');
  return p;
}

export function makePlantSmall() {
  const p = P2(32, 40);
  p.ctx.globalAlpha = 0.16;
  p.ellipse(16, 36, 10, 2, '#2b1d14');
  p.ctx.globalAlpha = 1;
  // pot
  p.r(9, 27, 14, 9, '#b8783f');
  p.r(10, 27, 12, 2, '#d69a62');
  p.r(9, 34, 14, 2, '#8c5733');
  p.hline(9, 27, 14, '#e0ae7a');
  // stems
  p.line(16, 28, 16, 16, '#5c7558');
  p.line(15, 24, 10, 18, '#5c7558');
  p.line(17, 22, 22, 16, '#5c7558');
  p.line(16, 20, 13, 11, '#5c7558');
  p.line(16, 19, 20, 10, '#5c7558');
  // leaves
  for (const [x, y, w] of [[6, 16, 8], [19, 14, 9], [10, 9, 8], [17, 7, 9], [13, 20, 7]]) {
    p.ellipse(x + w / 2, y + 3, w / 2, 3, '#739268');
    p.ellipse(x + w / 2, y + 2, w / 2 - 1, 2, '#8ba382');
    p.p(x + 2, y + 1, '#a8bf9e');
    p.p(x + w - 2, y + 4, '#4f6b4b');
  }
  p.r(11, 30, 10, 3, 'rgba(246,217,154,0.16)');
  return p;
}

export function makePlantBig() {
  const p = P2(48, 64);
  p.ctx.globalAlpha = 0.18;
  p.ellipse(24, 60, 16, 3, '#2b1d14');
  p.ctx.globalAlpha = 1;
  // pot
  p.r(13, 48, 22, 13, '#b8783f');
  p.r(14, 47, 20, 3, '#d69a62');
  p.r(12, 47, 24, 2, '#8c5733');
  p.r(13, 58, 22, 3, '#8c5733');
  p.hline(12, 47, 24, '#e0ae7a');
  p.r(18, 52, 12, 2, 'rgba(246,217,154,0.14)');
  // stems
  p.line(24, 48, 24, 18, '#526b4d');
  p.line(23, 38, 12, 26, '#526b4d');
  p.line(25, 34, 37, 22, '#526b4d');
  p.line(23, 28, 15, 14, '#526b4d');
  p.line(25, 25, 34, 12, '#526b4d');
  // big monstera leaves
  drawMonsteraLeaf(p, 8, 20, 1);
  drawMonsteraLeaf(p, 30, 16, -1);
  drawMonsteraLeaf(p, 12, 7, 1);
  drawMonsteraLeaf(p, 29, 4, -1);
  drawMonsteraLeaf(p, 18, 26, 1);
  return p;
}

function drawMonsteraLeaf(p, x, y, dir) {
  const w = 15, h = 12;
  p.ctx.save();
  p.ctx.translate(x + w / 2, y + h / 2);
  p.ctx.scale(dir, 1);
  p.ellipse(-w / 2 + 2, 0, 7, 6, '#5c7558');
  p.ellipse(-w / 2 + 2, -1, 6, 5, '#739268');
  p.ellipse(-w / 2 + 1, -2, 4, 3, '#8ba382');
  // splits
  p.r(-5, -2, 4, 1, '#44583f');
  p.r(-6, 2, 5, 1, '#44583f');
  p.r(-2, -4, 1, 3, '#44583f');
  p.r(-2, 1, 1, 3, '#44583f');
  p.p(1, -2, '#a8bf9e');
  p.ctx.restore();
}

export function makeLampFloor() {
  const p = P2(32, 64);
  p.ctx.globalAlpha = 0.15;
  p.ellipse(16, 60, 9, 2, '#2b1d14');
  p.ctx.globalAlpha = 1;
  // base
  p.r(10, 56, 12, 4, '#5a3e2d');
  p.r(12, 54, 8, 3, '#8a6044');
  // pole
  p.r(15, 26, 2, 30, '#6b4a35');
  p.r(15, 26, 1, 30, '#a97a52');
  // shade
  p.r(8, 10, 16, 3, '#e2cba4');
  p.r(7, 13, 18, 11, '#f1dfbd');
  p.r(9, 13, 14, 10, '#f6e7c9');
  p.r(7, 23, 18, 2, '#d6c19d');
  p.hline(8, 11, 16, '#fff3d8');
  p.r(11, 15, 3, 5, 'rgba(255,224,150,0.25)');
  p.r(16, 13, 1, 10, 'rgba(184,120,63,0.12)');
  // warm bulb
  p.r(14, 21, 4, 2, '#ffe3a0');
  p.p(15, 20, '#fff1c4');
  // cord
  p.p(16, 25, '#3d2e23');
  return p;
}

export function makeRugRound() {
  const p = P2(112, 72);
  p.ctx.globalAlpha = 0.1;
  p.ellipse(56, 52, 40, 7, '#2b1d14');
  p.ctx.globalAlpha = 1;
  p.ellipse(56, 36, 52, 32, '#8c5b45');
  p.ellipse(56, 35, 50, 30, '#b8783f');
  p.ellipse(56, 35, 44, 26, '#d69a62');
  p.ellipse(56, 35, 40, 23, '#c18350');
  p.ring(56, 35, 34, 19, '#f0d6a5');
  p.ring(56, 35, 33, 18, 'rgba(128,80,48,0.5)');
  p.ellipse(56, 35, 27, 14, '#efdcb9');
  p.ellipse(56, 35, 24, 12, '#e4cfa8');
  // stitches and pattern
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x = 56 + Math.cos(a) * 43;
    const y = 35 + Math.sin(a) * 25;
    p.r(x - 2, y, 4, 1, '#8c5b45');
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const x = 56 + Math.cos(a) * 33;
    const y = 35 + Math.sin(a) * 18;
    p.r(x, y, 2, 2, '#d69a62');
  }
  p.r(48, 31, 16, 9, 'rgba(139,163,130,0.2)');
  p.ctx.globalAlpha = 0.35;
  p.ellipse(56, 35, 12, 6, 'none');
  p.ctx.globalAlpha = 1;
  // fringe
  for (let x = 12; x < 102; x += 3) {
    p.p(x, 67, '#f0d6a5');
    p.p(x, 3, '#f0d6a5');
  }
  return p;
}

export function makeRugStrip() {
  const p = P2(128, 48);
  p.ctx.globalAlpha = 0.1;
  p.r(8, 38, 112, 5, '#2b1d14');
  p.ctx.globalAlpha = 1;
  p.r(4, 6, 120, 38, '#8c5b45');
  p.r(5, 7, 118, 36, '#efdcb9');
  p.r(7, 9, 114, 32, '#e4cfa8');
  p.r(7, 14, 114, 5, '#8ba382');
  p.r(7, 28, 114, 5, '#d69a62');
  p.r(7, 36, 114, 3, '#b8783f');
  for (let x = 12; x < 116; x += 12) {
    p.r(x, 20, 4, 6, '#d97a5f');
    p.p(x + 1, 22, '#f0d6a5');
  }
  for (let x = 6; x < 122; x += 3) {
    p.p(x, 5, '#f0d6a5');
    p.p(x, 44, '#f0d6a5');
    p.p(x, 4, '#8c5b45');
    p.p(x, 45, '#8c5b45');
  }
  return p;
}

export function makePaintingEasel() {
  const p = P2(48, 64);
  p.ctx.globalAlpha = 0.16;
  p.ellipse(24, 60, 13, 3, '#2b1d14');
  p.ctx.globalAlpha = 1;
  // easel legs
  p.line(15, 28, 8, 58, '#8a5f42');
  p.line(33, 28, 40, 58, '#8a5f42');
  p.line(24, 32, 24, 58, '#6b4a35');
  p.r(8, 58, 3, 2, '#5a3e2d');
  p.r(38, 58, 3, 2, '#5a3e2d');
  p.r(23, 58, 3, 2, '#5a3e2d');
  p.r(12, 42, 25, 2, '#a97a52');
  // canvas
  p.r(8, 6, 32, 36, '#5a3e2d');
  p.r(9, 7, 30, 34, '#f0e3c8');
  p.r(11, 9, 26, 30, '#c9b48f');
  p.r(12, 10, 24, 28, '#8f8a9d');
  // painting: café window
  p.r(13, 12, 22, 18, '#7e6f83');
  p.r(14, 13, 20, 16, '#b98b7d');
  p.r(14, 18, 20, 5, '#d69a62');
  p.r(14, 23, 20, 6, '#6c5e64');
  p.r(18, 16, 5, 7, '#f0d6a5');
  p.r(28, 14, 5, 9, '#e9b965');
  p.r(15, 25, 18, 2, '#493a3b');
  p.r(20, 28, 8, 1, 'rgba(246,231,201,0.5)');
  // signature
  p.r(30, 37, 4, 1, '#b8563f');
  // canvas highlight
  p.hline(10, 7, 28, 'rgba(255,247,232,0.4)');
  p.vline(10, 8, 32, 'rgba(255,247,232,0.2)');
  return p;
}

export function makeShelfBooks() {
  const p = P2(64, 80);
  p.ctx.globalAlpha = 0.16;
  p.ellipse(32, 76, 20, 3, '#2b1d14');
  p.ctx.globalAlpha = 1;
  p.r(5, 8, 54, 68, '#5a3e2d');
  p.r(7, 10, 50, 64, '#7b5239');
  // shelves
  for (const y of [29, 50, 71]) {
    p.r(7, y, 50, 3, '#4b3325');
    p.r(8, y - 1, 48, 1, '#a97a52');
  }
  // books top
  const books = [
    ['#8ba382', 10, 12, 7], ['#d97a5f', 18, 5, 16], ['#e9b965', 24, 12, 8],
    ['#7e8f9b', 37, 9, 12], ['#d9a4a0', 47, 8, 19],
  ];
  for (const [col, x, w, h] of books) {
    p.r(x, 29 - h, w, h, col);
    p.r(x, 29 - h, w, 1, shade(col, 0.2));
    p.r(x + 1, 29 - h + 3, w - 2, 1, 'rgba(246,231,201,0.25)');
  }
  // leaning book
  p.r(41, 18, 5, 11, '#b8783f');
  p.r(41, 18, 1, 11, 'rgba(246,231,201,0.3)');
  // middle: plant + cup
  p.r(12, 38, 7, 9, '#b8783f');
  p.r(13, 37, 5, 2, '#d69a62');
  p.line(15, 37, 15, 33, '#5c7558');
  p.ellipse(13, 32, 4, 3, '#739268');
  p.ellipse(18, 33, 4, 3, '#8ba382');
  p.ellipse(15, 30, 4, 3, '#8ba382');
  p.r(36, 43, 8, 6, '#f6e7c9');
  p.r(37, 45, 6, 2, '#6c4630');
  p.p(44, 44, '#f6e7c9');
  // bottom: basket + books
  p.r(11, 57, 17, 13, '#b8783f');
  p.r(12, 58, 15, 3, '#d69a62');
  p.r(12, 62, 15, 1, '#8c5733');
  p.r(14, 66, 11, 1, '#8c5733');
  p.r(35, 60, 5, 10, '#8ba382');
  p.r(41, 62, 4, 8, '#e9b965');
  p.r(46, 58, 5, 12, '#d97a5f');
  // clock
  p.circle(52, 20, 6, '#4b3325');
  p.circle(52, 20, 5, '#f6e7c9');
  p.vline(52, 17, 3, '#2b211b');
  p.r(52, 20, 3, 1, '#2b211b');
  p.p(52, 20, '#b8563f');
  return p;
}

export function makeSideTable() {
  const p = P2(48, 44);
  p.ctx.globalAlpha = 0.16;
  p.ellipse(24, 40, 14, 3, '#2b1d14');
  p.ctx.globalAlpha = 1;
  p.r(20, 26, 2, 12, '#5a3e2d');
  p.r(26, 26, 2, 12, '#5a3e2d');
  p.r(18, 38, 8, 2, '#463024');
  p.ellipse(24, 22, 16, 9, '#6b4a35');
  p.ellipse(24, 20, 15, 8, '#a97a52');
  p.ellipse(24, 19, 13, 6, '#c79a6b');
  p.r(4, 22, 10, 1, '#5a3e2d');
  // vase flower
  p.r(27, 12, 5, 6, '#8ba382');
  p.r(28, 10, 3, 3, '#a8bf9e');
  p.p(29, 8, '#d97a5f');
  p.p(31, 9, '#e9b965');
  p.p(28, 9, '#d97a5f');
  // book
  p.r(10, 16, 9, 6, '#7e8f9b');
  p.r(10, 16, 9, 1, '#a7b6c0');
  p.r(11, 19, 7, 1, 'rgba(246,231,201,0.4)');
  return p;
}

// ---------------------------------------------------------------------
// Equipment
// ---------------------------------------------------------------------
export function makeEspressoMachine() {
  const p = P2(88, 48);
  // shadow
  p.ctx.globalAlpha = 0.22;
  p.ellipse(44, 43, 35, 5, '#2b1d14');
  p.ctx.globalAlpha = 1;
  // body
  p.r(7, 10, 74, 26, '#5f646a');
  p.r(8, 9, 72, 25, '#a9adb0');
  p.r(9, 10, 70, 22, '#c8cbcb');
  p.r(10, 11, 68, 3, '#ececea');
  p.r(10, 11, 68, 1, '#f8f7f1');
  p.r(10, 30, 68, 3, '#7d838a');
  p.r(11, 33, 66, 4, '#4b4f54');
  // feet
  p.r(14, 37, 6, 3, '#3d4044');
  p.r(68, 37, 6, 3, '#3d4044');
  // top tray and cups
  p.r(14, 4, 60, 5, '#7f8488');
  p.r(15, 3, 58, 3, '#b8bbbc');
  p.hline(15, 3, 58, '#e6e6e2');
  p.r(20, 4, 17, 1, '#93989a');
  p.r(51, 4, 17, 1, '#93989a');
  // cups on top
  for (let i = 0; i < 4; i++) {
    p.r(21 + i * 4, 0, 3, 3, '#f6e7c9');
    p.p(24 + i * 4, 1, '#f6e7c9');
    p.p(21 + i * 4, 0, '#fff7e8');
  }
  // gauge left
  p.circle(21, 18, 5, '#5d5f61');
  p.circle(21, 18, 4, '#f6e7c9');
  p.vline(21, 15, 3, '#b8563f');
  p.p(21, 18, '#2b211b');
  p.vline(21, 19, 1, '#2b211b');
  // gauge right
  p.circle(67, 18, 5, '#5d5f61');
  p.circle(67, 18, 4, '#f6e7c9');
  p.line(67, 18, 69, 15, '#8a5f42');
  p.p(67, 18, '#2b211b');
  // brass badge logo
  p.r(38, 14, 12, 8, '#b8925b');
  p.r(39, 15, 10, 6, '#d9b97d');
  p.r(41, 17, 3, 3, '#5a3e2d');
  p.p(44, 17, '#5a3e2d');
  p.p(44, 19, '#5a3e2d');
  p.r(45, 18, 2, 1, '#5a3e2d');
  // group head + portafilter
  p.r(53, 22, 12, 5, '#6b7076');
  p.r(54, 23, 10, 3, '#3f4347');
  p.r(56, 27, 6, 2, '#8d9297');
  p.r(45, 29, 13, 3, '#3d2e23');
  p.r(42, 30, 16, 2, '#5a3e2d');
  p.r(40, 31, 5, 2, '#2b211b');
  p.r(56, 25, 2, 2, '#b8925b');
  // steam wand
  p.r(80, 18, 2, 14, '#b8bbbc');
  p.r(80, 30, 3, 2, '#b8925b');
  p.p(81, 32, '#d9b97d');
  p.line(81, 18, 84, 14, '#b8bbbc');
  // drip tray
  p.r(30, 35, 30, 4, '#6d7276');
  p.r(31, 35, 28, 2, '#9ba0a3');
  for (let x = 34; x < 58; x += 3) p.p(x, 36, '#6d7276');
  // highlights
  p.hline(12, 27, 64, 'rgba(246,231,201,0.18)');
  p.vline(12, 13, 16, 'rgba(255,255,255,0.15)');
  return p;
}

export function makeGrinder() {
  const p = P2(36, 48);
  p.ctx.globalAlpha = 0.2;
  p.ellipse(18, 44, 12, 3, '#2b1d14');
  p.ctx.globalAlpha = 1;
  // base
  p.r(7, 35, 22, 9, '#6b4a35');
  p.r(8, 34, 20, 8, '#a97a52');
  p.r(9, 35, 18, 2, '#c79a6b');
  p.r(11, 40, 14, 2, '#5a3e2d');
  // body
  p.r(10, 18, 16, 17, '#8a5f42');
  p.r(11, 17, 14, 18, '#b28157');
  p.r(12, 18, 12, 16, '#c79a6b');
  p.r(12, 24, 12, 2, '#8a5f42');
  p.r(12, 26, 12, 1, '#d9b185');
  // chute
  p.r(24, 23, 5, 4, '#5a3e2d');
  p.r(25, 24, 4, 2, '#3d2e23');
  p.r(26, 27, 3, 2, '#8a5f42');
  // hopper
  p.r(9, 6, 18, 13, '#5a3e2d');
  p.r(10, 5, 16, 4, '#2f3b36');
  p.r(11, 8, 14, 9, '#3e4a44');
  // beans
  for (let i = 0; i < 11; i++) {
    const x = 12 + (i * 5) % 12;
    const y = 8 + (i * 3) % 8;
    p.r(x, y, 2, 2, '#6c4630');
    p.p(x + 1, y, '#8a5a3a');
  }
  p.r(8, 18, 20, 2, '#6b4a35');
  p.r(8, 18, 20, 1, '#d9b185');
  // dial
  p.circle(18, 31, 3, '#4b3325');
  p.circle(18, 31, 2, '#f6e7c9');
  p.vline(18, 29, 2, '#b8563f');
  return p;
}

export function makeRegister() {
  const p = P2(50, 48);
  p.ctx.globalAlpha = 0.2;
  p.ellipse(25, 44, 17, 4, '#2b1d14');
  p.ctx.globalAlpha = 1;
  // base
  p.r(9, 28, 32, 16, '#5a3e2d');
  p.r(10, 27, 30, 16, '#8ba382');
  p.r(11, 28, 28, 14, '#a8bf9e');
  p.r(12, 30, 26, 10, '#94ab8a');
  p.r(12, 39, 26, 2, '#61795d');
  // keys
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 6; c++) {
      p.r(14 + c * 4, 31 + r * 4, 3, 2, '#f6e7c9');
      p.p(14 + c * 4, 31 + r * 4, '#d8c7a6');
    }
  }
  // brass top
  p.r(12, 12, 26, 14, '#8a6a3e');
  p.r(13, 11, 24, 13, '#b8925b');
  p.r(14, 12, 22, 11, '#d9b97d');
  p.r(15, 13, 20, 4, '#f0d6a5');
  p.r(16, 14, 18, 2, '#4f6b4b');
  p.r(17, 14, 8, 1, '#a8c99a');
  // receipt
  p.r(30, 20, 7, 12, '#f6e7c9');
  p.r(31, 21, 5, 1, 'rgba(43,33,27,0.3)');
  p.r(31, 23, 4, 1, 'rgba(43,33,27,0.2)');
  p.r(31, 25, 5, 1, 'rgba(43,33,27,0.2)');
  p.r(31, 27, 3, 1, 'rgba(43,33,27,0.2)');
  // little bell
  p.r(40, 8, 6, 4, '#d9b97d');
  p.r(42, 6, 2, 3, '#b8925b');
  p.p(43, 5, '#f6d99a');
  p.r(39, 12, 8, 1, '#8a6a3e');
  // handles
  p.r(5, 30, 5, 9, '#6b4a35');
  p.r(6, 30, 3, 8, '#a97a52');
  return p;
}

export function makeFridge() {
  const p = P2(64, 96);
  p.ctx.globalAlpha = 0.22;
  p.ellipse(32, 92, 24, 4, '#2b1d14');
  p.ctx.globalAlpha = 1;
  p.r(6, 8, 52, 82, '#4f5b5b');
  p.r(8, 6, 48, 82, '#b9c2bd');
  p.r(9, 7, 46, 80, '#d8ddcf');
  p.r(10, 8, 44, 78, '#e6e9dd');
  p.r(10, 8, 44, 3, '#f7f6ee');
  // top door split
  p.r(9, 42, 46, 2, '#9aa39b');
  p.r(9, 43, 46, 1, 'rgba(60,70,65,0.35)');
  // handles
  p.r(46, 18, 3, 16, '#8a6a3e');
  p.r(47, 18, 1, 16, '#d9b97d');
  p.r(46, 54, 3, 20, '#8a6a3e');
  p.r(47, 54, 1, 20, '#d9b97d');
  // magnets / notes
  p.r(16, 22, 12, 9, '#f6e7c9');
  p.r(17, 23, 10, 7, '#efdcb9');
  p.r(18, 24, 7, 1, '#8ba382');
  p.r(18, 26, 5, 1, '#b8783f');
  p.r(24, 23, 2, 2, '#d97a5f');
  p.r(31, 50, 8, 7, '#d97a5f');
  p.r(32, 51, 6, 5, '#f0d6a5');
  p.p(35, 53, '#b8563f');
  p.r(16, 55, 7, 7, '#8ba382');
  p.p(19, 58, '#f6e7c9');
  // chalk label
  p.r(14, 70, 20, 12, '#3e4a44');
  p.r(15, 71, 18, 10, '#4c5851');
  p.r(17, 73, 14, 1, 'rgba(246,231,201,0.5)');
  p.r(17, 76, 10, 1, 'rgba(246,231,201,0.35)');
  p.p(25, 75, 'rgba(246,231,201,0.4)');
  // handle shadows
  p.vline(9, 10, 77, 'rgba(80,90,82,0.25)');
  return p;
}

export function makePantry() {
  const p = P2(112, 64);
  p.ctx.globalAlpha = 0.22;
  p.ellipse(56, 60, 42, 4, '#2b1d14');
  p.ctx.globalAlpha = 1;
  p.r(4, 6, 104, 52, '#5a3e2d');
  p.r(6, 8, 100, 48, '#7b5239');
  // shelves
  for (const y of [24, 44]) {
    p.r(8, y, 96, 3, '#4b3325');
    p.r(9, y - 1, 94, 1, '#a97a52');
  }
  p.r(8, 57, 96, 2, '#4b3325');
  // top row: jars and bags
  const jars = [
    { x: 12, col: '#d69a62', w: 10, h: 15 },
    { x: 26, col: '#8ba382', w: 9, h: 12 },
    { x: 39, col: '#b8783f', w: 12, h: 16 },
    { x: 55, col: '#e9b965', w: 8, h: 12 },
    { x: 67, col: '#d97a5f', w: 11, h: 14 },
  ];
  for (const j of jars) {
    p.r(j.x, 24 - j.h, j.w, j.h, 'rgba(191,216,210,0.5)');
    p.r(j.x + 1, 24 - j.h + 3, j.w - 2, j.h - 5, j.col);
    p.r(j.x + 1, 24 - j.h + 3, j.w - 2, 1, 'rgba(246,231,201,0.4)');
    p.r(j.x + 1, 20, j.w - 2, 3, '#5a3e2d');
    p.r(j.x + 1, 20, j.w - 2, 1, '#8a6044');
  }
  // coffee bean sacks
  p.r(82, 40, 18, 16, '#b28157');
  p.r(83, 38, 16, 18, '#c79a6b');
  p.r(84, 39, 14, 4, '#a97950');
  p.r(85, 45, 12, 8, '#8a5f42');
  p.r(87, 47, 8, 1, 'rgba(246,231,201,0.4)');
  p.r(87, 49, 5, 1, 'rgba(246,231,201,0.3)');
  // middle: boxes and melon
  p.r(12, 29, 17, 15, '#efdcb9');
  p.r(13, 30, 15, 3, '#d69a62');
  p.r(14, 34, 13, 1, '#8ba382');
  p.r(14, 36, 9, 1, 'rgba(70,50,36,0.25)');
  p.r(34, 31, 19, 13, '#8ba382');
  p.r(35, 32, 17, 11, '#a8bf9e');
  p.r(37, 34, 13, 1, 'rgba(68,88,63,0.4)');
  p.r(37, 36, 10, 1, 'rgba(68,88,63,0.3)');
  p.circle(64, 37, 7, '#6f8e66');
  p.circle(64, 36, 6, '#8ba382');
  p.circle(64, 35, 4, '#a8bf9e');
  p.p(62, 33, '#c8d9bc');
  p.r(71, 34, 5, 9, '#e9b965');
  p.r(72, 36, 3, 1, '#b8563f');
  // bottom: baskets and sacks
  p.r(12, 50, 22, 7, '#c79a6b');
  p.r(13, 49, 20, 3, '#a97950');
  p.r(14, 52, 18, 1, '#8a5f42');
  p.r(40, 48, 18, 9, '#b8783f');
  p.r(41, 47, 16, 3, '#d69a62');
  p.r(62, 49, 14, 8, '#efdcb9');
  p.r(63, 50, 12, 6, '#e2cba4');
  p.r(66, 52, 6, 1, '#8ba382');
  p.r(80, 48, 20, 9, '#8a5f42');
  p.r(81, 47, 18, 3, '#a97a52');
  // price tags
  p.r(28, 52, 3, 2, '#f6e7c9');
  p.r(46, 41, 3, 2, '#f6e7c9');
  return p;
}

export function makeCat() {
  const p = P2(28, 22);
  p.ctx.globalAlpha = 0.16;
  p.ellipse(14, 19, 11, 2, '#2b1d14');
  p.ctx.globalAlpha = 1;
  // tail
  p.line(23, 16, 26, 12, '#d9b185');
  p.line(26, 12, 25, 9, '#c79a6b');
  // body
  p.ellipse(14, 14, 10, 6, '#e2cba4');
  p.ellipse(13, 13, 8, 4, '#f0dcb9');
  // patches
  p.r(8, 12, 5, 3, '#b8783f');
  p.r(16, 13, 4, 3, '#c79a6b');
  // head
  p.ellipse(7, 10, 6, 5, '#f0dcb9');
  p.p(3, 6, '#e2cba4');
  p.p(3, 7, '#e2cba4');
  p.p(6, 6, '#e2cba4');
  p.p(6, 7, '#e2cba4');
  p.p(3, 6, '#c79a6b');
  p.p(6, 6, '#c79a6b');
  // ears
  p.r(3, 5, 2, 2, '#c79a6b');
  p.r(7, 5, 2, 2, '#c79a6b');
  // closed eyes
  p.r(4, 9, 2, 1, '#5a3e2d');
  p.r(8, 9, 2, 1, '#5a3e2d');
  p.p(6, 11, '#d97a5f');
  p.p(6, 12, '#b8563f');
  // stripes
  p.r(12, 10, 1, 3, '#c79a6b');
  p.r(15, 10, 1, 3, '#c79a6b');
  // zzz
  p.p(19, 3, 'rgba(246,231,201,0.6)');
  p.p(20, 3, 'rgba(246,231,201,0.6)');
  p.p(19, 4, 'rgba(246,231,201,0.5)');
  p.p(21, 1, 'rgba(246,231,201,0.4)');
  p.p(22, 1, 'rgba(246,231,201,0.4)');
  return p;
}

// ---------------------------------------------------------------------
// Particles & overlays
// ---------------------------------------------------------------------
export function makeShadow() {
  const p = new Painter(32, 12, 2);
  const g = p.ctx.createRadialGradient(16, 6, 1, 16, 6, 15);
  g.addColorStop(0, 'rgba(30,20,14,0.34)');
  g.addColorStop(0.7, 'rgba(30,20,14,0.16)');
  g.addColorStop(1, 'rgba(30,20,14,0)');
  p.ctx.fillStyle = g;
  p.ctx.fillRect(0, 0, 32, 12);
  return p;
}

export function makeGlow() {
  const p = new Painter(64, 64, 2);
  const g = p.ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,226,158,0.7)');
  g.addColorStop(0.35, 'rgba(255,205,120,0.28)');
  g.addColorStop(1, 'rgba(255,190,100,0)');
  p.ctx.fillStyle = g;
  p.ctx.fillRect(0, 0, 64, 64);
  return p;
}

export function makeSteamPuff() {
  const p = new Painter(8, 8, 2);
  const g = p.ctx.createRadialGradient(4, 4, 0, 4, 4, 4);
  g.addColorStop(0, 'rgba(255,250,238,0.55)');
  g.addColorStop(0.6, 'rgba(255,250,238,0.2)');
  g.addColorStop(1, 'rgba(255,250,238,0)');
  p.ctx.fillStyle = g;
  p.ctx.fillRect(0, 0, 8, 8);
  return p;
}

export function makeDust() {
  const p = new Painter(4, 4, 2);
  p.ctx.fillStyle = 'rgba(255,244,214,0.8)';
  p.ctx.beginPath();
  p.ctx.arc(2, 2, 1.2, 0, Math.PI * 2);
  p.ctx.fill();
  return p;
}

export function makeHeart() {
  const p = new Painter(7, 7, 2);
  const rows = [
    '.xx.xx.',
    'xxxxxxx',
    'xxxxxxx',
    '.xxxxx.',
    '..xxx..',
    '...x...',
    '.......',
  ];
  p.bitmap(rows, { x: '#d97a5f' });
  p.p(2, 2, '#f0a891');
  p.p(1, 1, '#f0a891');
  return p;
}

export function makeSparkle() {
  const p = new Painter(7, 7, 2);
  p.p(3, 0, 'rgba(255,241,196,0.8)');
  p.p(3, 1, 'rgba(255,241,196,0.9)');
  p.r(2, 2, 3, 1, '#ffe9b0');
  p.r(2, 3, 3, 1, '#ffe9b0');
  p.p(3, 4, 'rgba(255,241,196,0.9)');
  p.p(3, 5, 'rgba(255,241,196,0.7)');
  p.p(1, 3, 'rgba(255,241,196,0.5)');
  p.p(5, 3, 'rgba(255,241,196,0.5)');
  return p;
}

export function makeCarryCup() {
  const p = new Painter(12, 14, 2);
  p.r(3, 2, 6, 2, '#f6e7c9');
  p.r(2, 4, 8, 7, '#f6e7c9');
  p.r(3, 5, 6, 5, '#e2cba4');
  p.r(3, 5, 6, 2, '#8a5a3a');
  p.r(2, 4, 8, 1, '#fff7e8');
  p.r(2, 9, 8, 2, '#8ba382');
  p.p(10, 5, '#f6e7c9');
  p.p(10, 6, '#f6e7c9');
  p.p(10, 7, '#e2cba4');
  p.r(4, 0, 4, 1, '#d9b97d');
  p.r(4, 1, 4, 1, '#f6e7c9');
  return p;
}

export function addObjectTextures(scene) {
  addTexture(scene, 'furn_table_round', makeTableRound());
  addTexture(scene, 'furn_table_square', makeTableSquare());
  addTexture(scene, 'furn_armchair', makeArmchair());
  addTexture(scene, 'furn_sofa', makeSofa());
  addTexture(scene, 'furn_stool', makeStool());
  addTexture(scene, 'furn_plant_small', makePlantSmall());
  addTexture(scene, 'furn_plant_big', makePlantBig());
  addTexture(scene, 'furn_lamp_floor', makeLampFloor());
  addTexture(scene, 'furn_rug_round', makeRugRound());
  addTexture(scene, 'furn_rug_strip', makeRugStrip());
  addTexture(scene, 'furn_painting_easel', makePaintingEasel());
  addTexture(scene, 'furn_shelf_books', makeShelfBooks());
  addTexture(scene, 'furn_side_table', makeSideTable());
  addTexture(scene, 'eq_espresso', makeEspressoArt());
  addTexture(scene, 'eq_grinder', makeGrinderArt());
  addTexture(scene, 'eq_register', makeRegisterArt());
  addTexture(scene, 'eq_fridge', makeFridgeArt());
  addTexture(scene, 'eq_pantry', makePantryArt());
  addTexture(scene, 'eq_dessert_case', makeDessertCase());
  addTexture(scene, 'eq_syrup_rack', makeSyrupRack());
  addTexture(scene, 'eq_prep_station', makePrepStation());
  addTexture(scene, 'cat_sleep', makeCatArt());
  addTexture(scene, 'fx_light_switch_off', makeLightSwitch(false));
  addTexture(scene, 'fx_light_switch_on', makeLightSwitch(true));
  addTexture(scene, 'eq_trash_can', makeTrashCan());
  addTexture(scene, 'fx_shadow', makeShadow());
  addTexture(scene, 'fx_glow', makeGlow());
  addTexture(scene, 'fx_steam', makeSteamPuff());
  addTexture(scene, 'fx_dust', makeDust());
  addTexture(scene, 'fx_heart', makeHeart());
  addTexture(scene, 'fx_sparkle', makeSparkle());
  addTexture(scene, 'fx_carrycup', makeCarryCup());
}
