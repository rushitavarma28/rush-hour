import { Painter, C, shade, addTexture, makeIcon, hexA } from './pixel.js';

export const PLAYER_LOOK = {
  skin: '#e8b891', hair: '#4a3427', top: '#f1e0bd', bottom: '#4b3d32',
  style: 'short', apron: true, pencil: true, apronColor: '#7e9b7a',
};

const DIRS = ['down', 'left', 'right', 'up'];
const OUT = 'rgba(48, 33, 25, 0.62)';
const EYE = '#2c201a';

// ---------------------------------------------------------------------
// Full-body sprites: 16x24 art units per frame, 4 directions x
// (idle, step, step, sit). Painted smooth at 2x.
// ---------------------------------------------------------------------
function prepareLook(look) {
  const skin = look.skin || '#e8b891';
  const hair = look.hair || '#4a3427';
  const top = look.top || '#d0a05f';
  const bottom = look.bottom || '#4b3d32';
  return {
    ...look,
    skin,
    skinShade: shade(skin, -0.16),
    skinDeep: shade(skin, -0.3),
    skinLight: shade(skin, 0.16),
    hair,
    hairDark: shade(hair, -0.25),
    hairLight: shade(hair, 0.18),
    top,
    topShade: shade(top, -0.17),
    topLight: shade(top, 0.16),
    bottom,
    bottomShade: shade(bottom, -0.2),
    bottomLight: shade(bottom, 0.12),
    shoe: look.shoe || '#3a2a22',
    patternCol: look.pattern ? (look.patternColor || shade(top, 0.28)) : null,
  };
}

function drawLegs(p, L, ox, oy, dir, step, sit) {
  const { bottom, bottomShade, bottomLight, shoe } = L;
  if (sit) {
    if (dir === 'left' || dir === 'right') {
      const f = dir === 'right' ? 1 : -1;
      p.rr(ox + 4.6, oy + 16.6, 7.2, 4.4, 1.6, shade(bottom, -0.08), OUT, 0.4);
      p.rr(ox + (f > 0 ? 8.4 : 5.4), oy + 17.4, 4.2, 3.6, 1.4, bottom, OUT, 0.4);
      p.ell(ox + (f > 0 ? 11.2 : 4.8), oy + 21.6, 2.1, 1.25, shoe, OUT, 0.4);
      p.ell(ox + (f > 0 ? 11.6 : 5.2), oy + 21.2, 0.9, 0.35, 'rgba(255,245,225,0.25)');
    } else {
      p.rr(ox + 3.8, oy + 16.9, 3.6, 4.4, 1.5, bottomShade, OUT, 0.4);
      p.rr(ox + 8.6, oy + 16.9, 3.6, 4.4, 1.5, bottom, OUT, 0.4);
      p.rr(ox + 4.2, oy + 17.4, 2.4, 1.2, 0.6, bottomLight);
      p.ell(ox + 5.6, oy + 21.7, 1.75, 1.05, shoe, OUT, 0.35);
      p.ell(ox + 10.4, oy + 21.7, 1.75, 1.05, shoe, OUT, 0.35);
      p.ell(ox + 5.2, oy + 21.2, 0.7, 0.3, 'rgba(255,245,225,0.22)');
      p.ell(ox + 10, oy + 21.2, 0.7, 0.3, 'rgba(255,245,225,0.22)');
    }
    return;
  }
  if (dir === 'left' || dir === 'right') {
    const dirSign = dir === 'right' ? 1 : -1;
    const stride = step === 1 ? 1.15 : step === 2 ? -1.15 : 0;
    // back leg
    p.rr(ox + 6.4 - stride * 0.65, oy + 15.9 + (step ? 0.25 : 0), 3.0, 5.7, 1.25, bottomShade, OUT, 0.4);
    p.ell(ox + 8.1 - stride * 0.65 + dirSign * 0.65, oy + 22.0, 1.95, 1.0, shade(shoe, -0.08), OUT, 0.35);
    // front leg
    p.rr(ox + 6.5 + stride * 0.75, oy + 15.9, 3.1, 5.8, 1.25, bottom, OUT, 0.4);
    p.rr(ox + 7.1 + stride * 0.75, oy + 16.6, 0.9, 3.8, 0.45, bottomLight);
    p.ell(ox + 8.1 + stride * 0.75 + dirSign * 0.85, oy + 22.1, 2.1, 1.05, shoe, OUT, 0.35);
    p.ell(ox + 8.1 + stride * 0.75 + dirSign * 0.85, oy + 21.55, 1.0, 0.35, 'rgba(255,245,225,0.25)');
  } else {
    const leftUp = step === 1 ? -0.65 : step === 2 ? 0.15 : 0;
    const rightUp = step === 1 ? 0.15 : step === 2 ? -0.65 : 0;
    for (const [lx, up, col] of [[5.2, leftUp, bottom], [8.2, rightUp, bottomShade]]) {
      p.rr(ox + lx, oy + 15.9 + up, 2.7, 5.8, 1.15, col, OUT, 0.4);
      p.rr(ox + lx + 0.55, oy + 16.6 + up, 0.8, 3.6, 0.4, bottomLight);
      p.ell(ox + lx + 1.35, oy + 22.0 + up, 1.8, 0.95, shoe, OUT, 0.35);
      p.ell(ox + lx + 1.15, oy + 21.5 + up, 0.75, 0.3, 'rgba(255,245,225,0.22)');
    }
  }
}

function drawTorso(p, L, ox, headY, dir, step, sit) {
  const { top, topShade, topLight, skin, skinShade, bottom } = L;
  const side = dir === 'left' || dir === 'right';
  const f = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
  const ty = sit ? headY + 8.1 : headY + 8.05;
  const armSwing = step === 1 ? 0.75 : step === 2 ? -0.75 : 0;

  if (side) {
    const tx = ox + 4.9;
    // back arm first
    p.rr(ox + (f > 0 ? 5.2 : 8.9), ty + 1.0 - armSwing * 0.5, 1.75, 5.1, 0.85, topShade, OUT, 0.35);
    p.ell(ox + (f > 0 ? 6.07 : 9.77), ty + 6.35 - armSwing * 0.5, 0.95, 1.0, skinShade, OUT, 0.3);
    // body
    p.gradRR(tx, ty, 6.3, sit ? 7.6 : 7.4, 2.3, [[0, topLight], [0.42, top], [1, topShade]], false, OUT, 0.42);
    if (L.pattern === 'stripes') {
      for (const yy of [1.9, 3.6, 5.3]) p.rr(tx + 0.7, ty + yy, 4.9, 0.75, 0.35, hexA(L.patternCol, 0.75));
    } else if (L.pattern === 'dots') {
      for (const [dx, dy] of [[1.5, 2.2], [3.9, 3.3], [2.2, 4.9], [4.4, 5.9], [2.8, 2.9]]) p.ell(tx + dx, ty + dy, 0.48, 0.48, hexA(L.patternCol, 0.8));
    }
    if (L.apron) {
      const ap = L.apronColor || '#7e9b7a';
      p.rr(tx + 1.35, ty + 1.15, 4.1, 5.85, 1.2, ap, hexA('#2d3a2b', 0.45), 0.35);
      p.rr(tx + 1.7, ty + 1.5, 1.2, 3.8, 0.6, hexA(shade(ap, 0.3), 0.55));
      p.rr(tx + 1.6, ty + 5.4, 3.1, 1.0, 0.5, hexA(shade(ap, -0.25), 0.6));
    }
    if (L.scarf) {
      p.rr(tx - 0.1, ty - 0.2, 6.6, 2.15, 1.0, L.scarf, OUT, 0.35);
      p.rr(tx + (f > 0 ? 3.9 : 1.0), ty + 1.2, 1.75, 3.2, 0.7, shade(L.scarf, -0.12), OUT, 0.3);
    }
    if (L.tie) {
      p.fillPath([[tx + 3.0, ty + 0.2], [tx + 4.2, ty + 0.2], [tx + 4.0, ty + 3.4], [tx + 3.5, ty + 4.3], [tx + 3.0, ty + 3.4]], L.tie, hexA('#2a1a12', 0.4), 0.3);
    }
    // front arm
    const ax = ox + (f > 0 ? 8.2 : 5.0);
    p.rr(ax, ty + 1.15 + armSwing * 0.6, 1.95, 5.2, 0.9, top, OUT, 0.38);
    p.rr(ax + 0.35, ty + 1.6 + armSwing * 0.6, 0.65, 3.4, 0.3, hexA(topLight, 0.6));
    p.ell(ox + (f > 0 ? 10.6 : 4.6), ty + 6.7 + armSwing * 0.6, 1.05, 1.1, skin, OUT, 0.35);
  } else {
    // arms
    for (const [ax, swing, col] of [[ox + 2.75, armSwing, top], [ox + 11.3, -armSwing, top]]) {
      p.rr(ax, ty + 1.05 + swing * 0.55, 1.95, 5.0, 0.9, col, OUT, 0.38);
      p.rr(ax + 0.35, ty + 1.45 + swing * 0.55, 0.65, 3.2, 0.3, hexA(topLight, 0.55));
      p.ell(ax + 0.97, ty + 6.35 + swing * 0.55, 1.0, 1.05, swing > 0 ? skinShade : skin, OUT, 0.32);
    }
    // body
    p.gradRR(ox + 4.1, ty, 7.8, sit ? 7.7 : 7.4, 2.5, [[0, topLight], [0.42, top], [1, topShade]], false, OUT, 0.42);
    if (L.pattern === 'stripes') {
      for (const yy of [1.85, 3.45, 5.05]) p.rr(ox + 4.75, ty + yy, 6.5, 0.72, 0.34, hexA(L.patternCol, 0.75));
    } else if (L.pattern === 'dots') {
      for (const [dx, dy] of [[1.3, 2.1], [4, 1.6], [6.3, 2.4], [2.3, 4.2], [5.2, 4.5], [3.8, 6.1], [6.7, 5.6]]) {
        p.ell(ox + 4.1 + dx, ty + dy, 0.46, 0.46, hexA(L.patternCol, 0.8));
      }
    }
    if (L.apron) {
      const ap = L.apronColor || '#7e9b7a';
      // straps
      p.sline(ox + 5.8, ty + 0.25, ox + 6.35, ty + 2.0, shade(ap, 0.12), 0.75);
      p.sline(ox + 10.2, ty + 0.25, ox + 9.65, ty + 2.0, shade(ap, 0.12), 0.75);
      p.rr(ox + 5.25, ty + 1.8, 5.5, 5.4, 1.25, ap, hexA('#2d3a2b', 0.45), 0.35);
      p.rr(ox + 5.7, ty + 2.15, 1.2, 4.4, 0.6, hexA(shade(ap, 0.32), 0.5));
      p.rr(ox + 6.4, ty + 5.5, 3.2, 1.15, 0.55, hexA(shade(ap, -0.25), 0.65));
      p.ell(ox + 7.1, ty + 4.2, 0.42, 0.42, hexA('#fff8ea', 0.7));
      p.ell(ox + 8.9, ty + 4.2, 0.42, 0.42, hexA('#fff8ea', 0.7));
    }
    if (L.pattern === 'collar' || L.collar) {
      p.fillPath([[ox + 6.2, ty + 0.1], [ox + 8, ty + 1.65], [ox + 9.8, ty + 0.1]], '#fff7e8', OUT, 0.3);
      p.fillPath([[ox + 7.1, ty + 0.1], [ox + 8, ty + 1.3], [ox + 8.9, ty + 0.1]], L.tie || hexA(topShade, 0.5));
    }
    if (L.tie) {
      p.fillPath([[ox + 7.2, ty + 0.5], [ox + 8.8, ty + 0.5], [ox + 8.42, ty + 3.9], [ox + 8, ty + 4.7], [ox + 7.58, ty + 3.9]], L.tie, hexA('#2a1a12', 0.45), 0.32);
      p.rr(ox + 7.35, ty + 0.05, 1.3, 1.05, 0.4, shade(L.tie, 0.12), OUT, 0.28);
    }
    if (L.scarf) {
      p.rr(ox + 5.0, ty - 0.35, 6.0, 2.25, 1.0, L.scarf, OUT, 0.35);
      p.rr(ox + 5.35, ty - 0.1, 5.2, 0.65, 0.3, hexA(shade(L.scarf, 0.28), 0.7));
      const tx = dir === 'up' ? ox + 6.3 : ox + 8.5;
      p.rr(tx, ty + 1.25, 1.9, 3.4, 0.75, shade(L.scarf, -0.12), OUT, 0.3);
      p.rr(tx + 0.35, ty + 3.9, 0.5, 0.95, 0.25, shade(L.scarf, -0.2));
      p.rr(tx + 1.05, ty + 3.9, 0.5, 0.95, 0.25, shade(L.scarf, -0.2));
    }
    if (L.badge && dir !== 'up') {
      p.ell(ox + 10.15, ty + 3.3, 0.75, 0.75, '#e9b965', hexA('#5d3f2e', 0.6), 0.3);
    }
  }
  // waist/skirt when seated
  if (sit) p.rr(ox + (side ? 4.8 : 4.2), ty + 6.8, side ? 6.4 : 7.6, 1.5, 0.6, hexA(bottom, 0.9));
}

function drawHairBack(p, L, ox, headY, dir, sit) {
  const { hair, hairDark, hairLight } = L;
  const style = L.style || 'short';
  const side = dir === 'left' || dir === 'right';
  const f = dir === 'right' ? 1 : -1;
  const long = ['long', 'waves', 'braid', 'curls', 'locs', 'bob', 'ponytail'].includes(style);
  if (dir === 'up') {
    if (long || style === 'bun' || style === 'bun2' || style === 'pixie' || style === 'short' || style === 'messy' || style === 'side') {
      // full back of hair is painted by front hair for the 'up' view
    }
    if (['long', 'waves', 'curls', 'locs', 'braid', 'bob'].includes(style)) {
      const drop = style === 'bob' ? 6.2 : style === 'curls' ? 7.8 : style === 'locs' ? 9.5 : 9.8;
      p.rr(ox + 4.1, headY + 3.4, 7.8, drop, 3.0, hair, OUT, 0.4);
      p.rr(ox + 5.2, headY + 4.2, 1.2, drop - 2.2, 0.6, hexA(hairLight, 0.55));
      p.rr(ox + 9.6, headY + 4.5, 1.1, drop - 2.6, 0.55, hexA(hairDark, 0.6));
      if (style === 'curls' || style === 'waves') {
        for (let i = 0; i < 4; i++) {
          const yy = headY + drop - 0.8 - (i % 2) * 0.8;
          p.ell(ox + 5.2 + i * 1.8, yy, 1.05, 1.25, i % 2 ? hairDark : hair);
          p.ell(ox + 5.5 + i * 1.8, yy - 0.35, 0.36, 0.34, hexA(hairLight, 0.55));
        }
      }
      if (style === 'locs') {
        for (let i = 0; i < 5; i++) {
          const lx = ox + 4.8 + i * 1.55;
          p.sline(lx, headY + 5.5, lx + (i % 2 ? 0.25 : -0.25), headY + drop + 1.2 + (i % 3) * 0.5, hairDark, 1.0);
          p.ell(lx, headY + drop + 0.4, 0.6, 0.85, hair);
        }
      }
    }
    return;
  }
  if (side) {
    const bx = f > 0 ? ox + 4.2 : ox + 9.0;
    if (long) {
      const drop = style === 'bob' ? headY + 8.2 : headY + 11.5 + (sit ? 0.5 : 0);
      p.rr(ox + (f > 0 ? 4.2 : 8.8), headY + 1.8, 3.0, drop - headY - 1.8, 1.3, hair, OUT, 0.38);
      p.rr(ox + (f > 0 ? 4.55 : 9.6), headY + 3.0, 0.7, Math.max(1, drop - headY - 4.2), 0.34, hexA(hairLight, 0.45));
      if (style === 'curls') {
        for (let i = 0; i < 4; i++) p.ell(bx + (f > 0 ? 0.3 : 2.5), headY + 4.2 + i * 1.75, 1.0, 1.2, i % 2 ? hairDark : hair, OUT, 0.28);
      }
      if (style === 'waves') {
        p.curve([[bx + 0.5, headY + 4.4], [bx + (f > 0 ? 1.8 : 1.2), headY + 6.2], [bx + 0.4, headY + 8.2], [bx + (f > 0 ? 1.8 : 1.2), headY + 10]], hexA(hairDark, 0.55), 0.6);
      }
      if (style === 'braid') {
        for (let i = 0; i < 4; i++) {
          const yy = headY + 8.4 + i * 1.3;
          p.ell(bx + (f > 0 ? 1.0 : 2.0), yy, 0.95, 0.82, i % 2 ? hairDark : hair, OUT, 0.24);
        }
        p.ell(bx + (f > 0 ? 1.0 : 2.0), headY + 13.5, 0.65, 0.65, L.accent || '#e9b965');
      }
    }
    if (style === 'ponytail') {
      p.curve([[ox + (f > 0 ? 4.4 : 11.6), headY + 2.2], [ox + (f > 0 ? 2.4 : 13.6), headY + 5.6], [ox + (f > 0 ? 3.0 : 13.0), headY + 10.2]], hair, 2.0);
      p.ell(ox + (f > 0 ? 3.0 : 13.0), headY + 10.5, 1.25, 1.55, hairDark, OUT, 0.3);
      p.ell(ox + (f > 0 ? 4.5 : 11.5), headY + 2.7, 0.75, 0.75, L.accent || '#d97a5f');
    }
    if (style === 'bun' || style === 'bun2') {
      const cx = ox + (f > 0 ? 4.1 : 10.9);
      p.ell(cx, headY + 1.9 + (style === 'bun2' ? -1.0 : 0.4), 1.85, 1.8, hair, OUT, 0.38);
      p.ell(cx - 0.45, headY + 1.5 + (style === 'bun2' ? -1.0 : 0.4), 0.55, 0.5, hexA(hairLight, 0.7));
    }
    if (style === 'short' || style === 'pixie' || style === 'messy' || style === 'side') {
      p.rr(ox + (f > 0 ? 4.2 : 9.7), headY + 1.8, 2.1, 4.2, 0.9, hairDark, OUT, 0.3);
    }
    return;
  }
  // facing camera / back
  if (style === 'long' || style === 'waves' || style === 'curls' || style === 'bob' || style === 'locs') {
    const drop = style === 'bob' ? 7.6 : style === 'curls' ? 9.0 : 11.0;
    const spread = style === 'curls' ? 4.4 : 4.0;
    p.rr(ox + 8 - spread, headY + 2.0, 3.0, drop - 1.6, 1.4, hairDark, OUT, 0.35);
    p.rr(ox + 5 + spread, headY + 2.0, 3.0, drop - 1.6, 1.4, hairDark, OUT, 0.35);
    if (style === 'waves') {
      for (const sx of [-1, 1]) {
        p.curve([[ox + 8 + sx * 4.3, headY + 4.4], [ox + 8 + sx * 3.3, headY + 6.6], [ox + 8 + sx * 4.6, headY + 8.6], [ox + 8 + sx * 3.7, headY + 10.6]], hexA(hairLight, 0.5), 0.65);
      }
    }
    if (style === 'curls') {
      for (const sx of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          p.ell(ox + 8 + sx * 4.35, headY + 3.6 + i * 1.75, 1.3, 1.35, i % 2 ? hair : hairDark, OUT, 0.28);
          p.ell(ox + 8 + sx * 4.6, headY + 3.2 + i * 1.75, 0.4, 0.36, hexA(hairLight, 0.6));
        }
      }
    }
    if (style === 'locs') {
      for (const sx of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const lx = ox + 8 + sx * (3.6 + i * 0.75);
          p.sline(lx, headY + 5.4, lx + sx * 0.18, headY + 10.8 + (i % 2) * 1.1, hairDark, 0.95);
          p.ell(lx, headY + 11.0 + (i % 2) * 1.1, 0.55, 0.8, hair);
        }
      }
    }
  }
  if (style === 'braid') {
    p.rr(ox + 4.0, headY + 2.0, 2.6, 6.4, 1.2, hairDark, OUT, 0.32);
    for (let i = 0; i < 4; i++) {
      const yy = headY + 7.6 + i * 1.35;
      p.ell(ox + 4.5, yy, 1.15, 0.92, i % 2 ? hairDark : hair, OUT, 0.26);
    }
    p.ell(ox + 4.5, headY + 13.1, 0.66, 0.66, L.accent || '#e9b965');
  }
  if (style === 'ponytail') {
    const sideSign = 1;
    p.curve([[ox + 8 + sideSign * 2.2, headY + 2.4], [ox + 8 + sideSign * 5.0, headY + 5.2], [ox + 8 + sideSign * 4.5, headY + 9.6]], hair, 2.1);
    p.ell(ox + 8 + sideSign * 4.5, headY + 10.0, 1.35, 1.6, hairDark, OUT, 0.3);
    p.ell(ox + 8 + sideSign * 3.4, headY + 2.6, 0.72, 0.72, L.accent || '#d97a5f');
  }
  if (style === 'bun' || style === 'bun2') {
    if (style === 'bun') {
      p.ell(ox + 8, headY - 0.5, 2.3, 1.9, hair, OUT, 0.38);
      p.ell(ox + 7.5, headY - 0.85, 0.7, 0.55, hexA(hairLight, 0.7));
    } else {
      p.ell(ox + 4.7, headY + 0.3, 1.75, 1.75, hair, OUT, 0.38);
      p.ell(ox + 11.3, headY + 0.3, 1.75, 1.75, hair, OUT, 0.38);
      p.ell(ox + 4.35, headY - 0.05, 0.5, 0.45, hexA(hairLight, 0.7));
      p.ell(ox + 10.95, headY - 0.05, 0.5, 0.45, hexA(hairLight, 0.7));
    }
  }
}

function drawHead(p, L, ox, headY, dir) {
  const { skin, skinShade, skinLight, skinDeep, hair, hairDark, hairLight } = L;
  const side = dir === 'left' || dir === 'right';
  const f = dir === 'right' ? 1 : -1;
  const cx = ox + 8;
  const cy = headY + 3.25;

  // neck
  if (dir !== 'up') p.rr(ox + 6.85, headY + 6.0, 2.3, 2.45, 0.75, skinShade, hexA('#3a2820', 0.35), 0.3);
  else p.rr(ox + 6.85, headY + 6.0, 2.3, 2.2, 0.75, skinShade, hexA('#3a2820', 0.35), 0.3);

  if (dir === 'up') {
    p.ell(cx, cy, 3.25, 3.55, skin, OUT, 0.42);
    p.ell(cx - 2.9, cy + 0.5, 0.75, 1.05, skinShade, OUT, 0.3);
    p.ell(cx + 2.9, cy + 0.5, 0.75, 1.05, skinShade, OUT, 0.3);
    return;
  }
  // head
  p.ell(cx, cy, 3.4, 3.65, skin, OUT, 0.46);
  // soft shading on one side and cheek highlight
  p.ell(cx + (side ? -f * 1.9 : 1.9), cy + 0.9, 1.35, 2.35, hexA(skinShade, 0.6));
  p.ell(cx + (side ? f * 1.1 : -1.3), cy - 1.45, 1.25, 0.95, hexA(skinLight, 0.65));
  // ears
  if (side) {
    p.ell(cx - f * 3.15, cy + 0.55, 0.85, 1.1, skinShade, OUT, 0.3);
  } else {
    p.ell(cx - 3.35, cy + 0.65, 0.78, 1.08, skin, OUT, 0.3);
    p.ell(cx + 3.35, cy + 0.65, 0.78, 1.08, skin, OUT, 0.3);
    p.ell(cx - 3.45, cy + 0.7, 0.3, 0.55, hexA(skinShade, 0.75));
    p.ell(cx + 3.45, cy + 0.7, 0.3, 0.55, hexA(skinShade, 0.75));
  }

  if (side) {
    const ex = cx + f * 1.65;
    const ey = cy + 0.35;
    // brows, eyes, nose, mouth
    p.sline(ex - f * 0.9, ey - 1.15, ex + f * 0.75, ey - 1.35, hexA(hairDark, 0.85), 0.55);
    p.ell(ex, ey, 0.58, 0.72, EYE);
    p.ell(ex - 0.18, ey - 0.24, 0.2, 0.22, 'rgba(255,250,240,0.9)');
    p.sline(ex - f * 1.0, ey + 0.75, ex + f * 0.35, ey + 0.75, hexA(skinDeep, 0.4), 0.5);
    p.ell(cx + f * 3.15, cy + 1.15, 0.72, 0.55, skin, OUT, 0.3);
    p.sline(cx + f * 1.55, cy + 2.15, cx + f * 2.6, cy + 2.25, shade(skinDeep, -0.1), 0.65);
    p.sline(cx + f * 1.85, cy + 2.55, cx + f * 2.45, cy + 2.6, hexA(skinShade, 0.55), 0.5);
    p.ell(cx + f * 1.25, cy + 1.7, 1.0, 0.68, 'rgba(217,112,88,0.24)');
    if (L.freckles) {
      for (const [dx, dy] of [[1.15, 1.25], [1.8, 1.45], [1.25, 1.7]]) p.ell(cx + f * dx, cy + dy, 0.22, 0.22, hexA(skinDeep, 0.6));
    }
    if (L.beard) {
      p.ell(cx + f * 1.25, cy + 2.15, 2.2, 1.65, hexA(hair, 0.88));
      p.sline(cx + f * 1.55, cy + 2.2, cx + f * 2.55, cy + 2.28, hexA('#2b211b', 0.72), 0.55);
    }
    if (L.glasses) {
      p.rr(ex - 1.4, ey - 0.95, 2.9, 2.0, 0.7, 'rgba(206,232,226,0.24)', '#33261f', 0.55);
      p.sline(cx - f * 3.1, ey - 0.2, ex - f * 1.35, ey - 0.12, '#33261f', 0.5);
    }
    if (L.earrings && !L.headphones) p.ell(cx - f * 3.25, cy + 1.75, 0.42, 0.42, '#f0c775', hexA('#6e4e1d', 0.6), 0.25);
    return;
  }

  // facing camera
  const exL = cx - 1.45;
  const exR = cx + 1.45;
  const ey = cy + 0.42;
  p.sline(exL - 0.75, ey - 1.25, exL + 0.65, ey - 1.15, hexA(hairDark, 0.8), 0.52);
  p.sline(exR - 0.65, ey - 1.15, exR + 0.75, ey - 1.25, hexA(hairDark, 0.8), 0.52);
  for (const ex of [exL, exR]) {
    p.ell(ex, ey, 0.58, 0.72, EYE);
    p.ell(ex - 0.18, ey - 0.25, 0.21, 0.23, 'rgba(255,250,240,0.92)');
    p.sline(ex - 0.55, ey + 0.95, ex + 0.5, ey + 0.95, hexA(skinDeep, 0.38), 0.45);
  }
  p.ell(cx, cy + 1.12, 0.5, 0.66, hexA(skinShade, 0.65));
  p.ell(cx - 0.15, cy + 0.95, 0.28, 0.3, hexA(skinLight, 0.55));
  p.ell(cx, cy + 1.85, 2.2, 1.05, hexA(skinLight, 0.3));
  // mouth
  if (L.beard) {
    p.ell(cx, cy + 2.38, 2.7, 1.85, hexA(hair, 0.9), OUT, 0.25);
    p.ell(cx, cy + 2.05, 1.15, 0.62, skin, hexA('#2b1b14', 0.25), 0.25);
    p.sline(cx - 0.7, cy + 2.35, cx + 0.7, cy + 2.35, hexA('#2b1b14', 0.65), 0.55);
    p.sline(cx - 0.85, cy + 1.35, cx - 0.22, cy + 1.45, hexA(hairDark, 0.85), 0.5);
    p.sline(cx + 0.22, cy + 1.45, cx + 0.85, cy + 1.35, hexA(hairDark, 0.85), 0.5);
  } else {
    p.curve([[cx - 0.95, cy + 2.25], [cx, cy + 2.62], [cx + 0.95, cy + 2.25]], shade(skinDeep, -0.12), 0.65);
  }
  p.ell(cx - 2.25, cy + 1.55, 0.82, 0.55, 'rgba(217,112,88,0.24)');
  p.ell(cx + 2.25, cy + 1.55, 0.82, 0.55, 'rgba(217,112,88,0.24)');
  if (L.freckles) {
    for (const [dx, dy] of [[-2.3, 1.3], [-1.75, 1.55], [-2.45, 1.72], [2.3, 1.3], [1.75, 1.55], [2.45, 1.72]]) {
      p.ell(cx + dx, cy + dy, 0.22, 0.22, hexA(skinDeep, 0.62));
    }
  }
  if (L.glasses) {
    p.rr(exL - 1.25, ey - 0.95, 2.5, 2.05, 0.72, 'rgba(206,232,226,0.26)', '#33261f', 0.55);
    p.rr(exR - 1.25, ey - 0.95, 2.5, 2.05, 0.72, 'rgba(206,232,226,0.26)', '#33261f', 0.55);
    p.sline(exL + 1.22, ey - 0.13, exR - 1.22, ey - 0.13, '#33261f', 0.55);
    p.sline(exL - 1.25, ey - 0.12, cx - 3.3, ey - 0.25, '#33261f', 0.45);
    p.sline(exR + 1.25, ey - 0.12, cx + 3.3, ey - 0.25, '#33261f', 0.45);
    p.sline(exL - 0.8, ey - 0.55, exL - 0.25, ey - 0.65, 'rgba(255,255,250,0.65)', 0.4);
    p.sline(exR - 0.8, ey - 0.55, exR - 0.25, ey - 0.65, 'rgba(255,255,250,0.65)', 0.4);
  }
  if (L.earrings && !L.headphones) {
    p.ell(cx - 3.45, cy + 1.85, 0.44, 0.44, '#f0c775', hexA('#6e4e1d', 0.65), 0.25);
    p.ell(cx + 3.45, cy + 1.85, 0.44, 0.44, '#f0c775', hexA('#6e4e1d', 0.65), 0.25);
  }
}

function drawHairFront(p, L, ox, headY, dir) {
  const { hair, hairDark, hairLight } = L;
  const style = L.style || 'short';
  const side = dir === 'left' || dir === 'right';
  const f = dir === 'right' ? 1 : -1;
  const cx = ox + 8;
  const cy = headY + 3.25;

  if (dir === 'up') {
    // whole back of the head is hair
    p.ell(cx, cy - 0.15, 3.6, 3.55, hair, OUT, 0.46);
    p.ell(cx - 1.2, cy - 1.65, 1.35, 0.85, hexA(hairLight, 0.65));
    p.ell(cx + 2.1, cy + 1.1, 1.0, 1.5, hexA(hairDark, 0.55));
    if (style === 'short' || style === 'side' || style === 'pixie') {
      p.curve([[cx - 2.9, cy + 1.6], [cx - 2.5, cy + 2.8], [cx - 2.0, cy + 3.3]], hairDark, 0.8);
      p.curve([[cx + 2.9, cy + 1.6], [cx + 2.5, cy + 2.8], [cx + 2.0, cy + 3.3]], hairDark, 0.8);
    }
    if (style === 'messy') {
      for (const [dx, dy] of [[-2.2, -2.6], [-0.4, -3.2], [1.6, -2.8], [2.7, -1.4]]) p.ell(cx + dx, cy + dy, 0.95, 0.85, hair, OUT, 0.28);
    }
    return;
  }

  const capY = side ? cy - 0.85 : cy - 1.15;
  const capRx = side ? 3.45 : 3.72;
  const capRy = 2.45;
  // top cap
  p.ell(cx - (side ? f * 0.25 : 0), capY, capRx, capRy, hair, OUT, 0.42);
  p.ell(cx - (side ? f * 0.4 : 1.25), capY - 0.6, capRx * 0.58, 0.78, hexA(hairLight, 0.65));
  p.ell(cx + (side ? -f * 2.1 : 2.25), capY + 0.55, 1.15, 1.0, hexA(hairDark, 0.5));

  const foreheadY = headY + 2.25;
  if (side) {
    // hair sweeping down the back and temple
    p.rr(ox + (f > 0 ? 4.35 : 9.55), headY + 1.8, 1.9, 3.7, 0.9, hair, OUT, 0.35);
    p.curve([[cx + f * 2.9, headY + 1.9], [cx + f * 1.9, headY + 2.6], [cx + f * 0.3, headY + 2.3]], hairDark, 1.0);
    if (style === 'side' || style === 'pixie') {
      p.ell(cx + f * 1.7, headY + 1.55, 1.85, 0.85, hair, OUT, 0.3);
      p.sline(cx + f * 0.4, headY + 1.45, cx + f * 2.8, headY + 1.1, hexA(hairLight, 0.65), 0.6);
    }
    if (style === 'bob') {
      p.rr(ox + (f > 0 ? 4.25 : 9.65), headY + 1.7, 2.0, 5.2, 1.2, hair, OUT, 0.35);
    }
    if (style === 'messy') {
      p.ell(cx + f * 1.2, headY + 1.2, 2.2, 0.9, hair, OUT, 0.3);
      p.ell(cx - f * 0.8, headY + 0.15, 0.9, 0.8, hair, OUT, 0.28);
      p.ell(cx + f * 2.2, headY + 0.45, 0.7, 0.65, hair, OUT, 0.28);
    }
    if (style === 'curls') {
      for (const [dx, dy] of [[-0.6, -0.8], [1.0, -0.7], [-1.2, 0.6], [0.4, 1.0], [2.4, 0.7]]) {
        p.ell(cx + f * dx, headY + 1.65 + dy, 1.0, 1.0, dy < 0 ? hair : hairDark, OUT, 0.28);
      }
    }
    return;
  }

  // facing camera / up styles not here
  if (style === 'short') {
    p.ell(cx, foreheadY - 0.25, 3.35, 1.15, hair);
    p.rr(ox + 4.5, foreheadY - 0.7, 1.05, 2.2, 0.5, hair);
    p.rr(ox + 10.45, foreheadY - 0.7, 1.05, 2.2, 0.5, hair);
    p.sline(cx - 2.4, foreheadY + 0.15, cx + 0.2, foreheadY - 0.2, hexA(hairLight, 0.65), 0.65);
  } else if (style === 'side') {
    p.ell(cx - 0.75, foreheadY - 0.35, 3.15, 1.25, hair);
    p.fillPath([[cx - 3.4, foreheadY - 0.8], [cx + 2.9, foreheadY - 1.35], [cx + 1.4, foreheadY + 0.85], [cx - 1.6, foreheadY + 0.35]], hair, OUT, 0.32);
    p.sline(cx - 2.1, foreheadY - 0.35, cx + 1.4, foreheadY - 0.75, hexA(hairLight, 0.72), 0.7);
    p.rr(ox + 10.5, foreheadY - 0.7, 0.95, 2.0, 0.45, hair);
  } else if (style === 'messy') {
    for (const [dx, dy, rx, ry] of [[-2.4, -0.2, 1.35, 1.0], [-0.8, -0.55, 1.55, 1.15], [1.1, -0.5, 1.5, 1.1], [2.55, -0.1, 1.15, 0.95], [-0.2, 0.45, 1.8, 0.95]]) {
      p.ell(cx + dx, foreheadY + dy, rx, ry, dy < -0.3 ? hair : hairDark, OUT, 0.28);
    }
    p.ell(cx - 1.7, foreheadY - 1.25, 0.85, 0.75, hair, OUT, 0.28);
    p.ell(cx + 1.35, foreheadY - 1.45, 0.75, 0.65, hair, OUT, 0.28);
    p.sline(cx - 1.4, foreheadY - 0.55, cx + 0.3, foreheadY - 0.8, hexA(hairLight, 0.65), 0.6);
  } else if (style === 'pixie') {
    p.ell(cx, foreheadY - 0.35, 3.4, 1.15, hair);
    p.fillPath([[cx - 3.3, foreheadY - 0.8], [cx + 3.0, foreheadY - 1.2], [cx + 1.8, foreheadY + 0.25], [cx - 0.6, foreheadY + 0.65]], hair, OUT, 0.3);
    p.sline(cx - 2.0, foreheadY - 0.5, cx + 1.7, foreheadY - 0.85, hexA(hairLight, 0.72), 0.65);
  } else if (style === 'bob') {
    p.ell(cx, foreheadY - 0.25, 3.55, 1.45, hair);
    p.rr(ox + 4.15, foreheadY - 0.75, 1.75, 4.7, 1.25, hair, OUT, 0.35);
    p.rr(ox + 10.1, foreheadY - 0.75, 1.75, 4.7, 1.25, hair, OUT, 0.35);
    p.ell(cx - 1.45, foreheadY + 0.25, 1.85, 1.05, hair, OUT, 0.28);
    p.ell(cx + 1.45, foreheadY + 0.25, 1.85, 1.05, hair, OUT, 0.28);
    p.sline(cx - 2.4, foreheadY - 0.5, cx + 0.4, foreheadY - 0.85, hexA(hairLight, 0.65), 0.65);
  } else if (style === 'curls') {
    for (const [dx, dy, rx, ry] of [[-2.7, -0.4, 1.15, 1.1], [-1.4, -1.0, 1.22, 1.12], [0, -1.22, 1.25, 1.1], [1.4, -1.0, 1.22, 1.12], [2.7, -0.4, 1.15, 1.1], [-2.1, 0.45, 1.05, 0.95], [-0.6, 0.42, 1.05, 0.9], [0.9, 0.45, 1.05, 0.9], [2.35, 0.3, 1.05, 0.95]]) {
      const c = (Math.round(dx * 10) + Math.round(dy * 10)) % 2 ? hair : hairDark;
      p.ell(cx + dx, foreheadY + dy, rx, ry, c, OUT, 0.3);
      p.ell(cx + dx - 0.32, foreheadY + dy - 0.36, 0.36, 0.3, hexA(hairLight, 0.62));
    }
  } else if (style === 'long' || style === 'waves' || style === 'braid' || style === 'locs') {
    p.ell(cx, foreheadY - 0.38, 3.55, 1.28, hair);
    p.rr(ox + 4.25, foreheadY - 0.65, 1.15, 4.1, 0.55, hair, OUT, 0.3);
    p.rr(ox + 10.6, foreheadY - 0.65, 1.15, 4.1, 0.55, hair, OUT, 0.3);
    p.curve([[cx - 2.5, foreheadY - 0.65], [cx, foreheadY + 0.25], [cx + 2.5, foreheadY - 0.65]], hairDark, 0.9);
    p.sline(cx - 2.4, foreheadY - 0.75, cx - 0.2, foreheadY - 1.05, hexA(hairLight, 0.68), 0.65);
    if (style === 'locs') {
      for (const dx of [-2.85, -1.95, 1.95, 2.85]) p.sline(cx + dx, foreheadY - 0.5, cx + dx * 1.06, foreheadY + 0.85, hairDark, 0.55);
    }
  } else if (style === 'ponytail') {
    p.ell(cx, foreheadY - 0.45, 3.45, 1.15, hair);
    p.ell(cx + 2.55, foreheadY - 0.9, 1.35, 1.15, hair, OUT, 0.3);
    p.sline(cx - 2.3, foreheadY - 0.6, cx + 0.8, foreheadY - 0.95, hexA(hairLight, 0.68), 0.65);
    p.rr(ox + 4.45, foreheadY - 0.6, 0.88, 2.2, 0.4, hair);
  } else if (style === 'bun' || style === 'bun2') {
    p.ell(cx, foreheadY - 0.65, 3.45, 1.15, hair);
    p.ell(cx, foreheadY + 0.15, 2.85, 0.65, hairDark);
    p.sline(cx - 2.3, foreheadY - 0.85, cx + 0.8, foreheadY - 1.05, hexA(hairLight, 0.68), 0.65);
  } else {
    p.ell(cx, foreheadY - 0.35, 3.45, 1.15, hair);
  }
}

function drawAccessories(p, L, ox, headY, dir) {
  const cx = ox + 8;
  const cy = headY + 3.25;
  const side = dir === 'left' || dir === 'right';
  const f = dir === 'right' ? 1 : -1;
  if (L.beanie) {
    const col = L.beanie;
    p.ell(cx, headY + 1.35, 3.85, 2.5, col, OUT, 0.44);
    p.rr(ox + (side ? 4.2 : 4.15), headY + 2.2, side ? 7.7 : 7.7, 1.85, 0.85, shade(col, -0.08), OUT, 0.4);
    p.rr(ox + 4.6, headY + 2.55, 6.8, 0.52, 0.26, hexA(shade(col, 0.3), 0.65));
    for (let i = 0; i < 6; i++) p.sline(ox + 5.2 + i * 1.12, headY + 2.55, ox + 5.05 + i * 1.12, headY + 3.7, hexA(shade(col, -0.25), 0.45), 0.35);
    if (L.pom !== false) {
      p.ell(cx + (side ? -f * 0.3 : 0), headY - 1.35, 1.35, 1.3, L.pomColor || shade(col, 0.35), OUT, 0.36);
      p.ell(cx - 0.35, headY - 1.65, 0.42, 0.38, 'rgba(255,255,250,0.45)');
    }
  } else if (L.beret) {
    const col = L.beret;
    p.ell(cx - 0.35, headY + 0.75, 4.0, 2.25, col, OUT, 0.44);
    p.ell(cx - 1.2, headY + 0.35, 1.9, 0.9, hexA(shade(col, 0.32), 0.62));
    p.rr(ox + 4.6, headY + 2.25, 6.8, 0.72, 0.36, shade(col, -0.2), OUT, 0.32);
    p.sline(cx + 0.4, headY - 1.4, cx + 0.7, headY - 2.25, shade(col, -0.12), 1.0);
  } else if (L.cap) {
    const col = L.cap;
    p.ell(cx, headY + 1.35, 3.75, 2.35, col, OUT, 0.44);
    p.ell(cx - 1.0, headY + 0.75, 1.6, 0.62, hexA(shade(col, 0.3), 0.62));
    if (side) {
      const brimX = cx + f * 4.0;
      p.ell(brimX, headY + 2.1, 2.35, 0.68, shade(col, -0.12), OUT, 0.38);
    } else {
      p.ell(cx, headY + 2.95, 3.9, 0.78, shade(col, -0.14), OUT, 0.38);
      p.sline(cx - 1.8, headY + 2.72, cx + 1.2, headY + 2.72, hexA(shade(col, 0.32), 0.55), 0.55);
      p.ell(cx, headY + 1.2, 0.48, 0.48, hexA(shade(col, 0.35), 0.8));
    }
  }
  if (L.headphones) {
    const col = L.headphones === true ? '#39424a' : L.headphones;
    if (dir === 'up') {
      p.ell(cx, cy, 4.1, 4.05, null, col, 1.15);
      p.ell(cx - 4.15, cy + 0.4, 1.05, 1.55, col, OUT, 0.3);
      p.ell(cx + 4.15, cy + 0.4, 1.05, 1.55, col, OUT, 0.3);
    } else if (side) {
      p.curve([[cx - f * 0.5, headY + 0.25], [cx + f * 1.0, headY - 0.25], [cx + f * 2.4, headY + 1.4], [cx + f * 2.1, headY + 3.7]], col, 1.15);
      p.rr(cx - f * 2.35 - 1.2, headY + 2.65, 2.4, 2.7, 1.05, col, OUT, 0.35);
      p.rr(cx - f * 2.35 - 0.85, headY + 2.95, 0.7, 1.9, 0.35, hexA(shade(col, 0.4), 0.55));
    } else {
      p.curve([[cx - 3.9, headY + 2.8], [cx - 3.9, headY + 0.4], [cx, headY - 0.65], [cx + 3.9, headY + 0.4], [cx + 3.9, headY + 2.8]], col, 1.2);
      for (const sx of [-1, 1]) {
        p.rr(cx + sx * 4.25 - 1.05, headY + 2.55, 2.1, 2.75, 1.0, col, OUT, 0.38);
        p.rr(cx + sx * 4.25 - 0.65, headY + 2.9, 0.7, 1.9, 0.35, hexA(shade(col, 0.4), 0.55));
      }
    }
  }
  if (L.pencil) {
    if (side) p.sline(cx - f * 2.1, headY + 0.8, cx - f * 1.4, headY + 2.4, '#e9b965', 0.85);
    else p.sline(cx + 3.0, headY + 1.25, cx + 3.5, headY + 2.85, '#e9b965', 0.85);
  }
}

function drawPersonFrame(p, ox, oy, look, dir, step, sit) {
  const L = prepareLook(look);
  const bob = !sit && step !== 0 ? -0.55 : 0;
  const headY = oy + 1.0 + (sit ? 0.35 : 0) + bob;

  drawLegs(p, L, ox, oy, dir, step, sit);
  drawTorso(p, L, ox, headY, dir, step, sit);
  drawHairBack(p, L, ox, headY, dir, sit);
  drawHead(p, L, ox, headY, dir);
  drawHairFront(p, L, ox, headY, dir);
  drawAccessories(p, L, ox, headY, dir);
}

export function makePersonSheet(look) {
  const p = new Painter(64, 96, 2);
  DIRS.forEach((dir, row) => {
    for (let col = 0; col < 4; col++) {
      const step = col === 1 ? 1 : col === 2 ? 2 : 0;
      drawPersonFrame(p, col * 16, row * 24, look, dir, step, col === 3);
    }
  });
  return p;
}

export function registerPersonAnimations(scene, id) {
  const dirs = ['down', 'left', 'right', 'up'];
  dirs.forEach((dir, row) => {
    const key = `walk_${id}_${dir}`;
    if (scene.anims.exists(key)) return;
    scene.anims.create({
      key,
      frames: [0, 1, 0, 2].map((c) => ({ key: `person_${id}`, frame: row * 4 + c })),
      frameRate: 8,
      repeat: -1,
    });
  });
}

export function addPersonTextures(scene, looks) {
  for (const [id, look] of Object.entries(looks)) {
    const sheet = makePersonSheet(look);
    addTexture(scene, `person_${id}`, sheet);
    // Canvas holds a 4x4 sheet of 32x48 screen-pixel frames.
    const texture = scene.textures.get(`person_${id}`);
    if (texture) {
      for (let i = 0; i < 16; i++) {
        const col = i % 4;
        const row = Math.floor(i / 4);
        if (!texture.has(String(i))) texture.add(i, 0, col * 32, row * 48, 32, 48);
      }
    }
    registerPersonAnimations(scene, id);
  }
}

// ---------------------------------------------------------------------
// Portraits: 24x24 art at 4x, softly lit and framed like a locket.
// ---------------------------------------------------------------------
export function makePortrait(look, accent = '#8ba382') {
  const L = prepareLook(look);
  return makeIcon(24, 24, 4, (p) => {
    const style = look.style || 'short';
    const dark = shade(accent, -0.58);
    const mid = shade(accent, -0.3);
    // background
    p.r(0, 0, 24, 24, dark);
    p.gradRR(1, 1, 22, 22, 5, [[0, shade(accent, -0.1)], [0.55, mid], [1, shade(accent, -0.42)]]);
    p.radial(12, 9, 14, 12, [[0, 'rgba(255,245,214,0.35)'], [0.6, 'rgba(255,245,214,0.08)'], [1, 'rgba(255,245,214,0)']]);
    // wallpaper motif
    p.ctx.save();
    p.ctx.globalAlpha = 0.14;
    for (const [x, y] of [[4, 5], [9, 3], [15, 4], [20, 6], [3, 11], [21, 12], [5, 17], [19, 18]]) p.ell(x, y, 0.75, 0.75, '#fff3d9');
    p.ctx.restore();

    // shoulders & outfit
    p.gradRR(1.6, 17.2, 20.8, 8.4, 4.6, [[0, L.topLight], [0.45, L.top], [1, L.topShade]], false, hexA('#241811', 0.5), 0.5);
    p.ell(12, 18.2, 7.0, 3.2, hexA(L.topShade, 0.22));
    if (L.pattern === 'stripes') {
      for (const yy of [19.4, 21.1]) p.rr(3.0, yy, 18, 0.7, 0.35, hexA(L.patternCol, 0.72));
    } else if (L.pattern === 'dots') {
      for (const [x, y] of [[5.2, 19.2], [9, 20.4], [15, 19.2], [19, 20.4], [12.2, 21.7]]) p.ell(x, y, 0.5, 0.5, hexA(L.patternCol, 0.8));
    }
    // neck
    p.rr(9.8, 14.9, 4.4, 5.0, 1.4, L.skinShade, hexA('#2b1d15', 0.35), 0.35);
    p.ell(12, 15.9, 2.0, 0.8, hexA(L.skinDeep, 0.35));
    // scarf / tie / apron
    if (L.scarf) {
      p.rr(4.2, 17.0, 15.6, 2.8, 1.3, L.scarf, hexA('#2b1d15', 0.4), 0.4);
      p.rr(4.9, 17.35, 14.2, 0.72, 0.35, hexA(shade(L.scarf, 0.3), 0.65));
      p.rr(13.4, 18.7, 2.8, 4.8, 0.9, shade(L.scarf, -0.12), hexA('#2b1d15', 0.35), 0.35);
    }
    if (L.apron) {
      const ap = L.apronColor || '#7e9b7a';
      p.rr(7.2, 18.2, 9.6, 6.2, 2.0, ap, hexA('#2d3a2b', 0.45), 0.4);
      p.sline(9.1, 17.5, 9.8, 19.0, shade(ap, 0.12), 0.75);
      p.sline(14.9, 17.5, 14.2, 19.0, shade(ap, 0.12), 0.75);
      p.rr(8.0, 19.1, 1.5, 3.8, 0.6, hexA(shade(ap, 0.32), 0.5));
      p.ell(10.7, 21.0, 0.45, 0.45, hexA('#fff8ea', 0.65));
      p.ell(13.3, 21.0, 0.45, 0.45, hexA('#fff8ea', 0.65));
    }
    if (L.tie) {
      p.fillPath([[10.9, 17.2], [13.1, 17.2], [12.6, 20.8], [12, 21.8], [11.4, 20.8]], L.tie, hexA('#261711', 0.45), 0.35);
      p.rr(11.0, 17.1, 2.0, 1.4, 0.55, shade(L.tie, 0.12), hexA('#261711', 0.4), 0.3);
    }
    if (L.pattern === 'collar' || L.collar) {
      p.fillPath([[8.6, 17.6], [12, 20.2], [15.4, 17.6]], '#fff7e8', hexA('#3a2a20', 0.35), 0.35);
      p.fillPath([[10.8, 17.6], [12, 19.5], [13.2, 17.6]], L.tie || hexA(L.topShade, 0.6));
    }
    if (L.badge) p.ell(17.0, 19.7, 0.95, 0.95, '#e9b965', hexA('#5d3f2e', 0.65), 0.3);

    // long hair / styles behind
    if (['long', 'waves', 'curls', 'locs', 'bob', 'braid', 'ponytail'].includes(style)) {
      const spread = style === 'bob' ? 8.4 : 8.8;
      p.rr(12 - spread, 6.8, 6.0, style === 'bob' ? 9.4 : 11.6, 3.0, L.hairDark, hexA('#241811', 0.45), 0.4);
      p.rr(12 + spread - 6.0, 6.8, 6.0, style === 'bob' ? 9.4 : 11.6, 3.0, L.hairDark, hexA('#241811', 0.45), 0.4);
      if (style === 'curls') {
        for (let i = 0; i < 5; i++) {
          const yy = 8.4 + i * 2.1;
          p.ell(4.0, yy, 1.7, 1.75, i % 2 ? L.hair : L.hairDark, hexA('#241811', 0.4), 0.35);
          p.ell(20.0, yy, 1.7, 1.75, i % 2 ? L.hairDark : L.hair, hexA('#241811', 0.4), 0.35);
        }
      }
      if (style === 'waves') {
        p.curve([[4.8, 9], [6.1, 12], [4.8, 15.5], [5.8, 18]], hexA(L.hairLight, 0.48), 0.8);
        p.curve([[19.2, 9], [17.9, 12], [19.2, 15.5], [18.2, 18]], hexA(L.hairLight, 0.48), 0.8);
      }
    }
    // ears
    p.ell(4.8, 11.6, 1.3, 1.75, L.skin, hexA('#2f2119', 0.55), 0.4);
    p.ell(19.2, 11.6, 1.3, 1.75, L.skin, hexA('#2f2119', 0.55), 0.4);
    p.ell(4.85, 11.8, 0.55, 0.95, hexA(L.skinShade, 0.8));
    p.ell(19.15, 11.8, 0.55, 0.95, hexA(L.skinShade, 0.8));
    // head
    p.ell(12, 10.9, 7.05, 7.55, L.skin, hexA('#2f2119', 0.62), 0.55);
    p.ell(14.7, 12.5, 3.0, 4.6, hexA(L.skinShade, 0.32));
    p.ell(9.6, 8.2, 2.6, 1.7, hexA(L.skinLight, 0.6));
    p.ell(12, 14.6, 3.8, 2.9, hexA(L.skinLight, 0.28));

    // hair: cap + style details
    if (style === 'bun' || style === 'bun2') {
      if (style === 'bun') {
        p.ell(12, 2.6, 4.0, 3.2, L.hair, hexA('#241811', 0.55), 0.5);
        p.ell(11.0, 2.0, 1.2, 0.85, hexA(L.hairLight, 0.62));
      } else {
        p.ell(7.0, 3.7, 3.2, 3.0, L.hair, hexA('#241811', 0.55), 0.5);
        p.ell(17.0, 3.7, 3.2, 3.0, L.hair, hexA('#241811', 0.55), 0.5);
      }
    }
    if (style === 'ponytail') {
      p.curve([[18.2, 5.4], [22.0, 8.6], [21.2, 15.8]], L.hair, 3.2);
      p.ell(21.0, 16.4, 2.0, 2.5, L.hairDark, hexA('#241811', 0.45), 0.4);
      p.ell(18.9, 5.8, 1.1, 1.1, L.accent || '#d97a5f', hexA('#241811', 0.4), 0.3);
    }
    if (style === 'braid') {
      for (let i = 0; i < 5; i++) {
        const yy = 11.6 + i * 2.15;
        const xx = 3.4 + i * 0.35;
        p.ell(xx, yy, 1.85, 1.5, i % 2 ? L.hairDark : L.hair, hexA('#241811', 0.45), 0.35);
      }
      p.ell(5.3, 22.6, 0.9, 0.9, L.accent || '#e9b965');
    }
    // top hair cap
    p.ell(12, 6.2, 8.0, 4.8, L.hair, hexA('#241811', 0.58), 0.5);
    p.ell(8.8, 3.9, 4.6, 2.1, hexA(L.hairLight, 0.62));
    p.ell(16.4, 5.2, 3.2, 2.6, hexA(L.hairDark, 0.42));

    if (style === 'side') {
      p.fillPath([[4.8, 7.8], [10.4, 2.6], [19.6, 5.2], [17.2, 8.6], [10.6, 6.7], [7.3, 9.2]], L.hair, hexA('#241811', 0.45), 0.4);
      p.sline(8.2, 5.4, 15.6, 4.3, hexA(L.hairLight, 0.65), 0.8);
    } else if (style === 'messy') {
      for (const [x, y, rx, ry] of [[7.0, 4.8, 2.6, 2.2], [10.5, 2.7, 2.7, 2.3], [14.4, 2.9, 2.7, 2.2], [17.5, 5.3, 2.2, 2.0], [12.0, 6.0, 2.7, 1.8]]) {
        p.ell(x, y, rx, ry, y < 4.2 ? L.hair : L.hairDark, hexA('#241811', 0.45), 0.4);
      }
      p.ell(8.2, 2.6, 1.4, 1.1, L.hair, hexA('#241811', 0.4), 0.35);
    } else if (style === 'short' || style === 'pixie') {
      p.ell(12, 6.0, 7.6, 3.4, L.hair);
      if (style === 'pixie') {
        p.fillPath([[4.8, 8.0], [9.2, 3.0], [18.8, 4.9], [16.6, 7.6], [10.2, 6.6], [7.8, 8.8]], L.hair, hexA('#241811', 0.42), 0.35);
      }
    } else if (style === 'bob' || style === 'long' || style === 'waves' || style === 'braid' || style === 'locs') {
      p.ell(12, 6.4, 7.8, 3.7, L.hair);
      p.rr(4.0, 6.6, 3.0, style === 'bob' ? 8.8 : 7.2, 1.5, L.hair, hexA('#241811', 0.45), 0.35);
      p.rr(17.0, 6.6, 3.0, style === 'bob' ? 8.8 : 7.2, 1.5, L.hair, hexA('#241811', 0.45), 0.35);
      if (style === 'bob') {
        p.ell(8.4, 8.1, 3.3, 1.7, L.hair, hexA('#241811', 0.4), 0.3);
        p.ell(15.6, 8.1, 3.3, 1.7, L.hair, hexA('#241811', 0.4), 0.3);
      }
      if (style === 'locs') {
        for (const x of [5.4, 8.4, 15.6, 18.6]) p.sline(x, 6.2, x + (x < 12 ? -0.4 : 0.4), 13.2, hexA(L.hairDark, 0.75), 0.85);
      }
    } else if (style === 'curls') {
      for (const [x, y, rx, ry] of [[6.4, 5.9, 2.4, 2.3], [9.5, 3.8, 2.4, 2.2], [12.8, 3.2, 2.4, 2.2], [16.0, 4.5, 2.4, 2.2], [18.0, 7.0, 2.1, 2.2], [5.8, 9.0, 1.8, 2.0], [18.2, 9.4, 1.8, 2.0]]) {
        p.ell(x, y, rx, ry, (Math.round(x + y) % 3 === 0) ? L.hairDark : L.hair, hexA('#241811', 0.45), 0.4);
        p.ell(x - 0.6, y - 0.6, 0.62, 0.5, hexA(L.hairLight, 0.6));
      }
    } else if (style === 'bun' || style === 'bun2' || style === 'ponytail') {
      p.ell(12, 6.6, 7.7, 3.4, L.hair);
    }

    // face
    const faceY = 11.05;
    p.sline(7.3, 9.45, 10.3, 9.15, hexA(L.hairDark, 0.8), 0.68);
    p.sline(13.7, 9.15, 16.7, 9.45, hexA(L.hairDark, 0.8), 0.68);
    for (const ex of [8.85, 15.15]) {
      p.ell(ex, faceY, 1.1, 1.32, EYE);
      p.ell(ex - 0.34, faceY - 0.46, 0.4, 0.44, 'rgba(255,250,240,0.95)');
      p.sline(ex - 1.0, faceY + 1.65, ex + 0.85, faceY + 1.65, hexA(L.skinDeep, 0.34), 0.55);
    }
    // nose
    p.ell(12, 12.25, 0.68, 1.0, hexA(L.skinShade, 0.68));
    p.ell(11.75, 12.05, 0.34, 0.38, hexA(L.skinLight, 0.62));
    if (L.beard) {
      p.ell(12, 14.75, 5.2, 3.5, hexA(L.hair, 0.92), hexA('#241811', 0.45), 0.4);
      p.ell(12, 14.2, 2.25, 1.3, L.skin, hexA('#2b1b14', 0.25), 0.3);
      p.sline(10.5, 14.65, 13.5, 14.65, hexA('#2b1b14', 0.7), 0.7);
    } else {
      p.curve([[10.1, 14.0], [12, 14.62], [13.9, 14.0]], shade(L.skinDeep, -0.12), 0.75);
    }
    if (L.freckles) {
      for (const [x, y] of [[7.5, 13.1], [8.5, 13.6], [15.5, 13.1], [14.5, 13.6], [8.0, 12.6], [16.0, 12.6]]) p.ell(x, y, 0.3, 0.3, hexA(L.skinDeep, 0.64));
    }
    // blush
    p.ell(6.9, 13.0, 1.5, 0.95, 'rgba(217,112,88,0.26)');
    p.ell(17.1, 13.0, 1.5, 0.95, 'rgba(217,112,88,0.26)');

    if (L.glasses) {
      p.rr(6.1, 9.35, 5.0, 3.65, 1.25, 'rgba(206,232,226,0.26)', '#33261f', 0.72);
      p.rr(12.9, 9.35, 5.0, 3.65, 1.25, 'rgba(206,232,226,0.26)', '#33261f', 0.72);
      p.sline(11.0, 10.8, 13.0, 10.8, '#33261f', 0.72);
      p.sline(6.1, 10.8, 4.4, 10.6, '#33261f', 0.6);
      p.sline(17.9, 10.8, 19.6, 10.6, '#33261f', 0.6);
      p.sline(7.4, 10.1, 8.6, 9.8, 'rgba(255,255,250,0.68)', 0.5);
      p.sline(14.2, 10.1, 15.4, 9.8, 'rgba(255,255,250,0.68)', 0.5);
    }
    if (L.earrings && !L.headphones) {
      p.ell(4.75, 13.6, 0.75, 0.75, '#f0c775', hexA('#6e4e1d', 0.68), 0.32);
      p.ell(19.25, 13.6, 0.75, 0.75, '#f0c775', hexA('#6e4e1d', 0.68), 0.32);
    }

    // hats & headphones
    if (L.beanie) {
      const col = L.beanie;
      p.ell(12, 5.0, 8.3, 4.8, col, hexA('#241811', 0.58), 0.55);
      p.rr(3.8, 6.8, 16.4, 3.0, 1.25, shade(col, -0.08), hexA('#241811', 0.5), 0.5);
      p.rr(4.5, 7.2, 15.0, 0.85, 0.4, hexA(shade(col, 0.3), 0.65));
      for (let i = 0; i < 8; i++) p.sline(5.2 + i * 1.95, 7.2, 5.0 + i * 1.95, 9.5, hexA(shade(col, -0.28), 0.45), 0.45);
      if (L.pom !== false) {
        p.ell(12, 1.2, 2.4, 2.2, L.pomColor || shade(col, 0.35), hexA('#241811', 0.5), 0.45);
        p.ell(11.2, 0.7, 0.8, 0.65, 'rgba(255,255,250,0.45)');
      }
    } else if (L.beret) {
      const col = L.beret;
      p.ell(11.2, 4.0, 9.2, 4.2, col, hexA('#241811', 0.58), 0.55);
      p.ell(8.6, 2.6, 4.1, 1.55, hexA(shade(col, 0.32), 0.6));
      p.rr(4.4, 6.4, 15.2, 1.35, 0.6, shade(col, -0.2), hexA('#241811', 0.42), 0.38);
      p.sline(12.6, 1.2, 13.1, 0.1, shade(col, -0.1), 1.4);
    } else if (L.cap) {
      const col = L.cap;
      p.ell(12, 5.0, 8.1, 4.6, col, hexA('#241811', 0.58), 0.55);
      p.ell(8.9, 3.4, 3.6, 1.4, hexA(shade(col, 0.32), 0.6));
      p.ell(12, 8.7, 8.6, 1.75, shade(col, -0.14), hexA('#241811', 0.52), 0.5);
      p.sline(8.6, 8.1, 15.4, 8.1, hexA(shade(col, 0.32), 0.55), 0.65);
      p.ell(12, 4.8, 1.05, 1.05, hexA(shade(col, 0.38), 0.85));
    }
    if (L.headphones) {
      const col = L.headphones === true ? '#39424a' : L.headphones;
      p.ell(12, 11.2, 9.0, 9.4, null, col, 2.4);
      p.ell(12, 11.2, 8.9, 9.3, null, hexA('#241811', 0.35), 0.5);
      for (const x of [3.0, 21.0]) {
        p.rr(x - 2.1, 8.6, 4.2, 5.7, 1.9, col, hexA('#241811', 0.58), 0.55);
        p.rr(x - 1.3, 9.5, 1.3, 3.8, 0.6, hexA(shade(col, 0.42), 0.55));
      }
    }
    if (L.pencil) p.sline(19.6, 5.8, 21.0, 9.0, '#e9b965', 1.15);

    // inner rim & frame
    p.rr(0.8, 0.8, 22.4, 22.4, 5, null, hexA('#fff1d2', 0.28), 0.8);
    p.r(0, 22, 24, 2, 'rgba(18,12,8,0.22)');
  });
}
