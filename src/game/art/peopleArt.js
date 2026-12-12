import { Painter, C, shade, hexToRgb, rgbToHex, addTexture, makeIcon } from './pixel.js';

export const PLAYER_LOOK = {
  skin: '#e8b891', hair: '#4a3427', top: '#f1e0bd', bottom: '#4b3d32',
  style: 'short', apron: true, pencil: true, apronColor: '#7e9b7a',
};

const DIRS = ['down', 'left', 'right', 'up'];

// ---------------------------------------------------------------------
// Full-body sprites: 16x24 per frame, 4 directions x (idle, step, step, sit)
// ---------------------------------------------------------------------
function drawPersonFrame(p, ox, oy, look, dir, step, sit) {
  const skin = look.skin;
  const skinShade = shade(skin, -0.16);
  const skinLight = shade(skin, 0.12);
  const hair = look.hair;
  const hairDark = shade(hair, -0.24);
  const hairLight = shade(hair, 0.16);
  const top = look.top;
  const topShade = shade(top, -0.18);
  const topLight = shade(top, 0.14);
  const bottom = look.bottom;
  const bottomShade = shade(bottom, -0.2);
  const outline = C.outline;
  const shoe = '#3d2e26';

  const bob = !sit && step !== 0 ? -1 : 0;
  const headY = oy + 2 + (sit ? 1 : 0);
  const torsoY = oy + 10 + (sit ? 1 : 0) + bob;

  if (dir === 'up') drawBackHair(p, ox, headY, look, sit);
  if (dir === 'left' || dir === 'right') drawSideHairBack(p, ox, headY, look, dir, sit);

  // legs first
  if (!sit) {
    if (dir === 'left' || dir === 'right') {
      const ahead = step === 1 ? 1 : step === 2 ? -1 : 0;
      const legX = ox + 6;
      p.r(legX, oy + 19, 3, 4 + (ahead > 0 ? 1 : 0), bottom);
      p.r(legX + 2, oy + 19, 1, 4, bottomShade);
      p.r(legX - 1 + ahead, oy + 22, 5, 2, shoe);
      p.r(legX + 1, oy + 23, 2, 1, shade(shoe, 0.2));
      p.r(legX + 2, oy + 19, 3, 4, shade(bottom, -0.06));
      p.r(legX + 1 - ahead, oy + 22, 5, 2, shoe);
      p.r(legX + 2, oy + 23, 2, 1, shade(shoe, 0.15));
    } else {
      const leftOff = step === 1 ? 1 : step === 2 ? -1 : 0;
      const rightOff = -leftOff;
      p.r(ox + 5, oy + 19 + Math.max(0, -leftOff), 2, 4 - Math.max(0, -leftOff), bottom);
      p.r(ox + 9, oy + 19 + Math.max(0, -rightOff), 2, 4 - Math.max(0, -rightOff), bottom);
      p.r(ox + 5, oy + 19, 1, 4, bottomShade);
      p.r(ox + 9, oy + 19, 1, 4, bottomShade);
      p.r(ox + 4 - leftOff, oy + 22, 4, 2, shoe);
      p.r(ox + 9 + rightOff, oy + 22, 4, 2, shoe);
      p.r(ox + 4 - leftOff, oy + 22, 4, 1, shade(shoe, 0.18));
    }
  } else {
    // folded lap / seated legs
    p.r(ox + 4, oy + 19, 8, 4, bottom);
    p.r(ox + 4, oy + 22, 8, 1, bottomShade);
    if (dir === 'left') {
      p.r(ox + 3, oy + 20, 5, 3, bottom);
      p.r(ox + 2, oy + 22, 4, 2, shoe);
    } else if (dir === 'right') {
      p.r(ox + 8, oy + 20, 5, 3, bottom);
      p.r(ox + 10, oy + 22, 4, 2, shoe);
    } else {
      p.r(ox + 4, oy + 20, 4, 3, bottomShade);
      p.r(ox + 8, oy + 20, 4, 3, bottom);
      p.r(ox + 5, oy + 23, 2, 1, shoe);
      p.r(ox + 9, oy + 23, 2, 1, shoe);
    }
  }

  // torso
  if (dir === 'left' || dir === 'right') {
    p.r(ox + 5, torsoY, 6, 9, top);
    p.r(ox + 5, torsoY, 1, 9, topShade);
    p.r(ox + 8, torsoY, 3, 9, topLight);
    p.r(ox + 5, torsoY + 8, 6, 1, topShade);
    // apron
    if (look.apron) {
      const apron = look.apronColor || '#7e9b7a';
      p.r(ox + 6, torsoY + 2, 5, 6, apron);
      p.r(ox + 6, torsoY + 2, 1, 6, shade(apron, -0.16));
      p.p(ox + 9, torsoY + 5, shade(apron, 0.2));
      p.r(ox + 7, torsoY + 3, 1, 3, shade(apron, 0.14));
    }
    if (look.tie) {
      p.r(ox + 8, torsoY, 2, 4, look.tie);
      p.r(ox + 8, torsoY + 2, 1, 2, shade(look.tie, -0.25));
    }
    if (look.scarf) {
      p.r(ox + 5, torsoY, 6, 2, look.scarf);
      p.r(ox + 7, torsoY + 2, 2, 3, shade(look.scarf, -0.12));
    }
    // arm swings
    const armShift = step === 1 ? 1 : step === 2 ? -1 : 0;
    p.r(ox + 7, torsoY + 2 + armShift, 2, 6, topShade);
    p.r(ox + 8, torsoY + 7 + armShift, 2, 2, skin);
    p.r(ox + 8, torsoY + 8 + armShift, 2, 1, skinShade);
  } else {
    p.r(ox + 4, torsoY, 8, 8, top);
    p.r(ox + 4, torsoY, 1, 8, topShade);
    p.r(ox + 11, torsoY, 1, 8, topShade);
    p.hline(ox + 4, torsoY, 8, topLight);
    p.r(ox + 5, torsoY + 7, 6, 1, topShade);
    // apron
    if (look.apron) {
      const apron = look.apronColor || '#7e9b7a';
      p.r(ox + 5, torsoY + 1, 6, 7, apron);
      p.r(ox + 5, torsoY + 1, 6, 1, shade(apron, 0.16));
      p.r(ox + 5, torsoY + 7, 6, 1, shade(apron, -0.18));
      p.r(ox + 7, torsoY + 3, 1, 1, shade(apron, 0.25));
      p.r(ox + 8, torsoY + 3, 1, 1, shade(apron, 0.25));
      p.r(ox + 6, torsoY + 4, 4, 2, shade(apron, -0.08));
      p.p(ox + 7, torsoY + 5, '#f6e7c9');
    }
    if (look.tie) {
      p.r(ox + 7, torsoY, 2, 3, look.tie);
      p.p(ox + 8, torsoY + 3, look.tie);
      p.r(ox + 7, torsoY + 1, 1, 1, shade(look.tie, 0.2));
    }
    if (look.scarf) {
      p.r(ox + 5, torsoY, 6, 2, look.scarf);
      p.r(ox + 5, torsoY, 6, 1, shade(look.scarf, 0.15));
      p.r(ox + 9, torsoY + 2, 2, 4, shade(look.scarf, -0.1));
    }
    // arms
    const armShift = step === 1 ? 1 : step === 2 ? -1 : 0;
    p.r(ox + 3, torsoY + 1 + armShift, 2, 5, top);
    p.r(ox + 3, torsoY + 1 + armShift, 1, 5, topShade);
    p.r(ox + 11, torsoY + 1 - armShift, 2, 5, top);
    p.r(ox + 12, torsoY + 1 - armShift, 1, 5, topShade);
    p.r(ox + 3, torsoY + 5 + armShift, 2, 2, skin);
    p.r(ox + 11, torsoY + 5 - armShift, 2, 2, skin);
    p.p(ox + 3, torsoY + 6 + armShift, skinShade);
    p.p(ox + 12, torsoY + 6 - armShift, skinShade);
  }

  // head
  if (dir === 'left' || dir === 'right') {
    p.r(ox + 5, headY, 5, 7, skin);
    p.r(ox + 5, headY, 1, 7, skinShade);
    p.r(ox + 8, headY + 1, 2, 4, skinLight);
    if (dir === 'right') {
      p.p(ox + 10, headY + 3, skin);
      p.p(ox + 10, headY + 4, skinShade);
    } else {
      p.p(ox + 4, headY + 3, skin);
      p.p(ox + 4, headY + 4, skinShade);
    }
    // hair side styles drawn over
    drawSideHairFront(p, ox, headY, look, dir, sit);
    // eye
    p.p(ox + (dir === 'right' ? 8 : 6), headY + 3, outline);
    p.p(ox + (dir === 'right' ? 8 : 6), headY + 4, skinShade);
    // mouth
    p.p(ox + (dir === 'right' ? 9 : 5), headY + 6, shade(skin, -0.3));
    // ear
    p.p(ox + (dir === 'right' ? 5 : 9), headY + 4, skinShade);
    // glasses
    if (look.glasses) {
      p.r(ox + (dir === 'right' ? 8 : 5), headY + 2, 2, 1, outline);
      p.r(ox + (dir === 'right' ? 9 : 4), headY + 3, 1, 2, outline);
      p.r(ox + (dir === 'right' ? 8 : 6), headY + 3, 1, 1, 'rgba(191,216,210,0.35)');
    }
    // neck
    p.r(ox + 7, headY + 7, 2, 2, skinShade);
  } else {
    p.r(ox + 5, headY + 1, 6, 7, skin);
    p.r(ox + 5, headY + 1, 1, 7, skinShade);
    p.r(ox + 10, headY + 1, 1, 7, skinShade);
    p.r(ox + 4, headY + 3, 1, 3, skin);
    p.r(ox + 11, headY + 3, 1, 3, skin);
    p.p(ox + 4, headY + 4, skinShade);
    p.p(ox + 11, headY + 4, skinShade);
    // face
    if (dir === 'down') {
      p.p(ox + 6, headY + 4, outline);
      p.p(ox + 9, headY + 4, outline);
      p.p(ox + 6, headY + 5, skinShade);
      p.p(ox + 9, headY + 5, skinShade);
      p.r(ox + 7, headY + 6, 2, 1, shade(skin, -0.24));
      p.p(ox + 5, headY + 5, 'rgba(217,122,95,0.25)');
      p.p(ox + 10, headY + 5, 'rgba(217,122,95,0.25)');
      if (look.glasses) {
        p.r(ox + 5, headY + 3, 2, 1, outline);
        p.r(ox + 9, headY + 3, 2, 1, outline);
        p.p(ox + 7, headY + 3, outline);
        p.p(ox + 8, headY + 3, outline);
        p.r(ox + 5, headY + 4, 2, 2, 'rgba(191,216,210,0.25)');
        p.r(ox + 9, headY + 4, 2, 2, 'rgba(191,216,210,0.25)');
      }
    } else {
      // back of head
      p.r(ox + 5, headY + 1, 6, 5, 'transparent');
    }
    drawFrontHair(p, ox, headY, look, dir, sit);
    // neck
    p.r(ox + 7, headY + 7, 2, 2, skinShade);
  }

  if (look.pencil) p.p(ox + 11, headY + 2, C.gold);

  // outline touches
  if (!sit) {
    p.p(ox + 4, oy + 23, 'rgba(43,33,27,0.22)');
    p.p(ox + 11, oy + 23, 'rgba(43,33,27,0.22)');
  }
}

function drawFrontHair(p, ox, headY, look, dir, sit) {
  const hair = look.hair;
  const light = shade(hair, 0.15);
  const dark = shade(hair, -0.22);
  const style = look.style || 'short';
  if (dir === 'up') {
    p.r(ox + 4, headY + 1, 8, 5, hair);
    p.r(ox + 4, headY + 1, 8, 1, light);
    p.r(ox + 5, headY + 6, 6, 2, dark);
    if (style === 'bun' || style === 'bun2') {
      p.r(ox + 7, headY - 1, 3, 2, hair);
      p.p(ox + 8, headY - 2, hair);
      p.p(ox + 7, headY - 1, light);
    }
    if (style === 'long' || style === 'braid') {
      p.r(ox + 4, headY + 6, 2, 8, hair);
      p.r(ox + 10, headY + 6, 2, 8, hair);
      p.r(ox + 5, headY + 11, 1, 3, dark);
      p.r(ox + 10, headY + 11, 1, 3, dark);
    }
    return;
  }
  // down: hair cap and fringe
  p.r(ox + 4, headY, 8, 2, hair);
  p.r(ox + 4, headY, 8, 1, light);
  p.r(ox + 4, headY + 1, 1, 2, dark);
  p.r(ox + 11, headY + 1, 1, 2, dark);
  if (style === 'short' || style === 'side') {
    p.r(ox + 5, headY + 2, 6, 1, hair);
    if (style === 'side') {
      p.r(ox + 9, headY + 2, 2, 1, light);
      p.r(ox + 5, headY + 2, 3, 1, dark);
      p.r(ox + 4, headY + 2, 1, 3, hair);
    }
  } else if (style === 'messy') {
    p.r(ox + 5, headY + 2, 6, 1, hair);
    p.p(ox + 6, headY - 1, hair);
    p.p(ox + 9, headY - 1, hair);
    p.p(ox + 7, headY + 2, hair);
    p.r(ox + 4, headY + 2, 1, 2, hair);
    p.r(ox + 11, headY + 2, 1, 3, hair);
  } else if (style === 'long') {
    p.r(ox + 5, headY + 2, 6, 1, hair);
    p.r(ox + 3, headY + 1, 1, 6, hair);
    p.r(ox + 12, headY + 1, 1, 6, hair);
    p.r(ox + 3, headY + 6, 2, 3, dark);
    p.r(ox + 11, headY + 6, 2, 3, dark);
  } else if (style === 'bun' || style === 'bun2') {
    p.r(ox + 5, headY + 2, 6, 1, hair);
    p.r(ox + 7, headY - 2, 3, 2, hair);
    p.p(ox + 8, headY - 3, hair);
    p.p(ox + 7, headY - 2, light);
    p.r(ox + 4, headY + 2, 1, 2, hair);
  } else if (style === 'braid') {
    p.r(ox + 5, headY + 2, 6, 1, hair);
    p.r(ox + 3, headY + 1, 1, 4, hair);
    p.r(ox + 12, headY + 1, 1, 7, hair);
    p.r(ox + 12, headY + 7, 2, 1, dark);
    p.r(ox + 13, headY + 8, 1, 1, dark);
    p.r(ox + 12, headY + 9, 2, 1, dark);
  }
  // sideburns
  p.p(ox + 4, headY + 3, hair);
  p.p(ox + 11, headY + 3, hair);
  if (sit) p.r(ox + 4, headY - 1, 1, 1, hair);
}

function drawSideHairFront(p, ox, headY, look, dir) {
  const hair = look.hair;
  const light = shade(hair, 0.15);
  const dark = shade(hair, -0.2);
  const style = look.style || 'short';
  const front = dir === 'right';
  p.r(ox + 5, headY, 5, 2, hair);
  p.p(ox + 6, headY + 1, light);
  p.r(ox + (front ? 4 : 9), headY + 1, 1, 4, hair);
  if (style === 'long' || style === 'braid') {
    p.r(ox + (front ? 4 : 10), headY + 2, 2, 7, hair);
    p.r(ox + (front ? 4 : 10), headY + 7, 1, 3, dark);
  }
  if (style === 'bun' || style === 'bun2') {
    const bx = front ? ox + 4 : ox + 10;
    p.r(bx, headY - 1, 2, 2, hair);
    p.p(bx + 1, headY - 2, hair);
    p.p(bx, headY - 1, light);
  }
  if (style === 'messy') {
    p.p(ox + 6, headY - 1, hair);
    p.p(ox + 9, headY - 1, hair);
  }
  if (style === 'side') {
    p.r(ox + (front ? 6 : 5), headY + 1, 3, 1, light);
  }
}

function drawBackHair(p, ox, headY, look) {
  const hair = look.hair;
  const style = look.style || 'short';
  p.r(ox + 4, headY, 8, 5, hair);
  if (style === 'long' || style === 'braid') {
    p.r(ox + 4, headY + 5, 2, 8, hair);
    p.r(ox + 10, headY + 5, 2, 8, hair);
    p.r(ox + 5, headY + 12, 6, 1, shade(hair, -0.18));
  }
  if (style === 'bun' || style === 'bun2') {
    p.r(ox + 7, headY - 2, 3, 2, hair);
  }
}

function drawSideHairBack(p, ox, headY, look, dir, sit) {
  const style = look.style || 'short';
  if (style !== 'long' && style !== 'braid') return;
  p.r(ox + (dir === 'right' ? 4 : 9), headY + 1, 2, 7, look.hair);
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
    // The canvas holds a 4x4 sheet of 32x48 screen-pixel frames; register
    // each frame so Phaser animations can reference them by index.
    const texture = scene.textures.get(`person_${id}`);
    if (texture) {
      for (let i = 0; i < 16; i++) {
        const col = i % 4;
        const row = Math.floor(i / 4);
        if (!texture.has(String(i))) {
          texture.add(i, 0, col * 32, row * 48, 32, 48);
        }
      }
    }
    registerPersonAnimations(scene, id);
  }
}

// ---------------------------------------------------------------------
// Portraits: 24x24 art at 4x, with a warm background
// ---------------------------------------------------------------------
export function makePortrait(look, accent = '#8ba382') {
  return makeIcon(24, 24, 4, (p) => {
    const dark = shade(accent, -0.55);
    const mid = shade(accent, -0.25);
    // background
    p.r(0, 0, 24, 24, dark);
    p.r(1, 1, 22, 22, mid);
    p.r(2, 2, 20, 20, shade(accent, -0.15));
    // wallpaper pattern
    for (let x = 3; x < 22; x += 5) {
      p.vline(x, 2, 20, 'rgba(247,232,203,0.06)');
    }
    p.ctx.globalAlpha = 0.16;
    p.ellipse(12, 12, 9, 9, '#f6e7c9');
    p.ctx.globalAlpha = 1;
    p.r(0, 21, 24, 3, 'rgba(20,14,10,0.25)');

    // shoulders / top
    p.r(2, 19, 20, 5, look.top);
    p.r(2, 19, 20, 1, shade(look.top, 0.18));
    p.r(2, 19, 2, 5, shade(look.top, -0.18));
    p.r(20, 19, 2, 5, shade(look.top, -0.18));
    if (look.apron) {
      p.r(7, 19, 10, 5, look.apronColor || '#7e9b7a');
      p.r(8, 19, 2, 4, shade(look.apronColor || '#7e9b7a', 0.15));
    }
    if (look.tie) {
      p.r(11, 18, 2, 5, look.tie);
      p.r(11, 19, 1, 3, shade(look.tie, -0.2));
    }
    if (look.scarf) {
      p.r(4, 18, 16, 3, look.scarf);
      p.r(4, 18, 16, 1, shade(look.scarf, 0.16));
      p.r(15, 20, 3, 3, shade(look.scarf, -0.1));
    }
    // neck
    p.r(10, 15, 4, 5, shade(look.skin, -0.12));
    // long hair behind
    const hair = look.hair;
    if (look.style === 'long' || look.style === 'braid') {
      p.r(4, 8, 3, 12, hair);
      p.r(17, 8, 3, 12, hair);
      p.r(4, 17, 3, 1, shade(hair, -0.2));
      p.r(17, 17, 3, 1, shade(hair, -0.2));
    }
    if (look.style === 'bun' || look.style === 'bun2') {
      p.r(9, 1, 6, 4, hair);
      p.r(10, 0, 4, 2, hair);
      p.r(10, 1, 2, 1, shade(hair, 0.18));
    }
    // head
    p.r(6, 5, 12, 12, look.skin);
    p.r(7, 16, 10, 1, shade(look.skin, -0.22));
    p.r(6, 5, 2, 10, shade(look.skin, 0.06));
    p.r(16, 6, 2, 9, shade(look.skin, -0.08));
    // ears
    p.r(5, 9, 1, 3, shade(look.skin, -0.08));
    p.r(18, 9, 1, 3, shade(look.skin, -0.08));
    // face
    p.r(8, 8, 3, 1, hair); // brow
    p.r(13, 8, 3, 1, shade(hair, -0.1));
    p.r(8, 9, 2, 2, '#2b211b');
    p.r(14, 9, 2, 2, '#2b211b');
    p.p(9, 9, '#fff7e8');
    p.p(15, 9, '#fff7e8');
    p.p(8, 11, 'rgba(43,33,27,0.18)');
    p.p(15, 11, 'rgba(43,33,27,0.18)');
    // nose
    p.p(11, 11, shade(look.skin, -0.2));
    p.p(12, 12, shade(look.skin, -0.12));
    // mouth
    p.r(10, 13, 4, 1, shade(look.skin, -0.34));
    p.p(11, 14, shade(look.skin, -0.25));
    // blush
    p.p(7, 12, 'rgba(217,122,95,0.35)');
    p.p(16, 12, 'rgba(217,122,95,0.35)');
    // hair front
    p.r(5, 3, 14, 3, hair);
    p.r(5, 4, 3, 4, hair);
    p.r(16, 4, 3, 4, hair);
    p.r(6, 3, 12, 1, shade(hair, 0.15));
    if (look.style === 'side') {
      p.r(11, 5, 5, 2, hair);
      p.r(9, 3, 6, 2, shade(hair, 0.08));
    } else if (look.style === 'messy') {
      p.p(6, 2, hair); p.p(9, 1, hair); p.p(13, 2, hair); p.p(16, 2, hair);
      p.r(10, 5, 4, 1, hair);
    } else if (look.style === 'long' || look.style === 'braid') {
      p.r(7, 5, 3, 2, hair);
      p.r(15, 5, 2, 2, hair);
    } else if (look.style === 'bun' || look.style === 'bun2') {
      p.r(10, 5, 4, 1, hair);
    } else {
      p.r(7, 5, 4, 1, hair);
      p.r(14, 5, 3, 1, hair);
    }
    if (look.style === 'braid') {
      p.r(18, 13, 2, 1, hair);
      p.r(18, 15, 2, 1, hair);
      p.r(17, 17, 2, 1, hair);
    }
    if (look.glasses) {
      p.r(7, 9, 4, 1, shade(hair, -0.3));
      p.r(13, 9, 4, 1, shade(hair, -0.3));
      p.r(7, 10, 1, 2, '#3d2e23');
      p.r(10, 10, 1, 2, '#3d2e23');
      p.r(13, 10, 1, 2, '#3d2e23');
      p.r(16, 10, 1, 2, '#3d2e23');
      p.r(11, 10, 2, 1, '#3d2e23');
      p.r(8, 10, 2, 1, 'rgba(191,216,210,0.3)');
      p.r(14, 10, 2, 1, 'rgba(191,216,210,0.3)');
    }
    if (look.pencil) p.p(17, 6, C.gold);
    // frame
    p.r(0, 0, 24, 1, 'rgba(247,232,203,0.22)');
    p.r(0, 23, 24, 1, 'rgba(20,14,10,0.4)');
    p.r(0, 0, 1, 24, 'rgba(247,232,203,0.16)');
  });
}
