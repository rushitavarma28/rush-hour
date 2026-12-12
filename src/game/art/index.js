import { addTexture } from './pixel.js';
import { drawRoom, drawVignetteOverlay } from './roomArt.js';
import { addPersonTextures, PLAYER_LOOK } from './peopleArt.js';
import { addObjectTextures } from './objectArt.js';
import { buildIcons } from './iconsArt.js';
import { RECURRING, WALKINS } from '../../data/customers.js';

export function generateArt(scene) {
  addTexture(scene, 'room', drawRoom());
  addTexture(scene, 'vignette', drawVignetteOverlay());

  const looks = { player: PLAYER_LOOK };
  for (const [id, c] of Object.entries(RECURRING)) looks[id] = c.look;
  for (const c of WALKINS) looks[c.id] = c.look;

  addPersonTextures(scene, looks);
  addObjectTextures(scene);

  const icons = buildIcons(scene);
  return { icons, looks };
}
