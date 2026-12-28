import { Painter, C, shade, makeIcon, addTexture, textureIcon, mix } from './pixel.js';
import { makePortrait, PLAYER_LOOK } from './peopleArt.js';
import {
  RECIPES, RECIPE_ORDER, INGREDIENTS, INGREDIENT_ORDER,
  DESSERTS, DESSERT_ORDER,
} from '../../data/recipes.js';
import { RECURRING, WALKINS, RECURRING_ORDER } from '../../data/customers.js';
import { FURNITURE, FURNITURE_ORDER } from '../../data/furniture.js';
import { UPGRADES, UPGRADE_ORDER } from '../../data/upgrades.js';

// ---------------------------------------------------------------------
// Drinks — illustrated glassware, crema, foam, toppings and steam.
// ---------------------------------------------------------------------
function drawDrink(p, recipe, ox = 0, oy = 0) {
  const liquid = recipe.tint || '#6c4630';
  const style = recipe.cup || 'latte';
  const ing = recipe.ingredients || {};
  const steam = (x, y) => {
    p.smoothPath([[ox + x, oy + y], [ox + x + 1.2, oy + y - 1.8], [ox + x + 0.4, oy + y - 3.4], [ox + x + 1.4, oy + y - 5]], 'rgba(255,247,232,0.55)', 0.9);
  };
  p.shadow(ox + 8, oy + 14, 5.6, 1.6, 0.22, '#3b271c');

  if (style === 'espresso') {
    // saucer
    p.ell(ox + 8, oy + 12.4, 6.4, 2.1, '#e3d0ad');
    p.ell(ox + 8, oy + 11.8, 6.2, 2, '#fbf1dd');
    p.ell(ox + 8, oy + 11.8, 4, 1.2, '#e8d5b3');
    // cup
    p.gradRR(ox + 4.6, oy + 6.2, 7, 5.8, 2, [[0, '#fff8ea'], [1, '#dcc7a3']], false, 'rgba(86,58,38,0.5)', 0.5);
    p.ell(ox + 8.1, oy + 6.8, 3.4, 1.4, '#7b4a2d');
    p.ell(ox + 8.1, oy + 6.5, 3.2, 1.2, '#b8763f');
    p.ell(ox + 7.4, oy + 6.2, 1.8, 0.7, '#dc9c5c');
    p.curve([[ox + 11.5, oy + 7.2], [ox + 13.2, oy + 7.8], [ox + 13.2, oy + 9.4], [ox + 11.4, oy + 10]], '#f3e5cb', 1.2);
    p.rr(ox + 5, oy + 11.2, 6.4, 1, 0.4, '#d9c5a1');
    steam(7.2, 5.6);
    steam(9.6, 4.8);
  } else if (style === 'americano') {
    p.gradRR(ox + 4.2, oy + 5.4, 7.8, 8.2, 1.6, [[0, '#fff8e9'], [1, '#d6c09a']], false, 'rgba(86,58,38,0.5)', 0.5);
    p.ell(ox + 8.1, oy + 6.4, 3.2, 1.3, liquid);
    p.ell(ox + 8.1, oy + 6, 3.1, 1.2, shade(liquid, 0.22));
    p.ell(ox + 7.4, oy + 5.7, 1.5, 0.6, 'rgba(255,218,168,0.5)');
    p.rr(ox + 5.2, oy + 10.4, 5.8, 1.1, 0.5, '#8ba382');
    p.curve([[ox + 12, oy + 7.4], [ox + 14, oy + 8.2], [ox + 14, oy + 9.8], [ox + 12, oy + 10.4]], '#f4e6cd', 1.3);
    p.rr(ox + 5.4, oy + 6.2, 1.1, 6.2, 0.5, 'rgba(255,255,250,0.6)');
    steam(7.4, 4.2);
    steam(9.8, 3.4);
  } else if (style === 'cappuccino') {
    p.ell(ox + 8, oy + 13, 6.6, 1.9, '#efe2c8');
    p.ell(ox + 8, oy + 12.6, 6.2, 1.6, '#fbf2e0');
    p.gradRR(ox + 3.6, oy + 7, 8.8, 5.6, 2.2, [[0, '#fff8ea'], [1, '#d9c29b']], false, 'rgba(86,58,38,0.5)', 0.5);
    p.ell(ox + 8, oy + 7.2, 4.6, 2, '#b9895d');
    p.ell(ox + 8, oy + 6.6, 4.7, 2.5, '#f7ead2');
    // foam swirl
    p.ell(ox + 8, oy + 6.2, 4.4, 2.4, '#fff8ec');
    p.smoothPath([[ox + 5, oy + 6.8], [ox + 8, oy + 4.6], [ox + 11, oy + 6.6], [ox + 8, oy + 7.8], [ox + 6.2, oy + 6.9]], 'rgba(198,155,110,0.75)', 0.8);
    p.ell(ox + 8, oy + 5, 2.4, 1.4, 'rgba(255,255,250,0.75)');
    p.rr(ox + 4.4, oy + 10.6, 7.2, 0.8, 0.4, 'rgba(139,163,130,0.65)');
    p.curve([[ox + 12.4, oy + 8], [ox + 14.2, oy + 8.6], [ox + 14.2, oy + 10], [ox + 12.4, oy + 10.6]], '#f3e5cb', 1.2);
    steam(7.4, 3.4);
    steam(9.8, 2.8);
  } else if (style === 'latte') {
    // tall glass
    p.rr(ox + 4.2, oy + 3.4, 7.6, 10.2, 1.8, 'rgba(244,250,246,0.45)', 'rgba(255,255,250,0.55)', 0.5);
    p.gradRR(ox + 5, oy + 5.8, 6, 7.4, 1.4, [[0, '#f9edd6'], [0.45, '#d7b287'], [1, liquid]]);
    p.rr(ox + 5, oy + 5.8, 6, 2.2, 1.1, '#fff7e8');
    // latte art
    p.smoothPath([[ox + 8, oy + 8.4], [ox + 6.4, oy + 6.9], [ox + 7.2, oy + 6.1], [ox + 8, oy + 6.8], [ox + 8.8, oy + 6.1], [ox + 9.6, oy + 6.9], [ox + 8, oy + 8.4]], 'rgba(196,148,100,0.9)', 0.9);
    // glass shine & sleeve
    p.rr(ox + 5, oy + 9.8, 6, 2.4, 0.7, 'rgba(183,135,86,0.85)');
    p.rr(ox + 5, oy + 9.8, 6, 0.8, 0.4, 'rgba(255,226,186,0.5)');
    p.rr(ox + 5.2, oy + 4, 0.9, 8.8, 0.4, 'rgba(255,255,250,0.6)');
    p.rr(ox + 10.8, oy + 4.6, 0.7, 7.6, 0.3, 'rgba(255,255,250,0.25)');
    p.rr(ox + 4.2, oy + 13.2, 7.6, 0.9, 0.4, '#d9c7a6');
    if (ing.cream) {
      p.ell(ox + 8, oy + 4.2, 4.2, 2.2, '#fff8ec');
      p.ell(ox + 7, oy + 2.6, 2.6, 1.8, '#fffdf6');
      p.ell(ox + 9.6, oy + 2, 1.9, 1.6, '#fff8ec');
      p.smoothPath([[ox + 5.6, oy + 4.4], [ox + 8, oy + 3], [ox + 10.6, oy + 4.2]], 'rgba(212,178,140,0.7)', 0.6);
    }
    if (ing.cinnamon) {
      for (const [sx, sy] of [[6.4, 5.4], [8, 4.8], [9.6, 5.6], [7.2, 6.2], [9, 6]]) p.r(ox + sx, oy + sy, 0.8, 0.8, '#9b5f35');
    }
    if (ing.syrup || ing.vanilla || ing.hazelnut) {
      p.smoothPath([[ox + 5.6, oy + 6.2], [ox + 8, oy + 5.2], [ox + 10.4, oy + 6.4]], 'rgba(206,146,74,0.65)', 0.7);
    }
    steam(7.6, 1.2);
    steam(10, 1.6);
  } else if (style === 'mocha') {
    p.ell(ox + 8, oy + 13.2, 6.4, 1.9, '#efe2c8');
    p.ell(ox + 8, oy + 12.8, 6, 1.6, '#fbf2e0');
    p.gradRR(ox + 3.4, oy + 7, 9.2, 5.8, 2.2, [[0, '#fff8ea'], [1, '#d7c09a']], false, 'rgba(86,58,38,0.5)', 0.5);
    p.ell(ox + 8, oy + 7.4, 4.4, 1.9, liquid);
    p.rr(ox + 4.6, oy + 10, 6.8, 0.9, 0.4, 'rgba(139,163,130,0.7)');
    p.curve([[ox + 12.4, oy + 8.2], [ox + 14.2, oy + 8.8], [ox + 14.2, oy + 10.2], [ox + 12.4, oy + 10.8]], '#f3e5cb', 1.2);
    // whipped cream swirl
    p.ell(ox + 8, oy + 5.6, 4.6, 2.8, '#fff7ea');
    p.ell(ox + 6.6, oy + 4, 2.8, 2, '#fffdf7');
    p.ell(ox + 9.4, oy + 3.4, 2.4, 2, '#fff7ea');
    p.ell(ox + 8, oy + 2.2, 1.6, 1.6, '#fffdf7');
    p.smoothPath([[ox + 5.2, oy + 5.8], [ox + 8, oy + 4.2], [ox + 10.8, oy + 5.6]], 'rgba(206,166,124,0.75)', 0.65);
    // chocolate drizzle
    p.smoothPath([[ox + 5.2, oy + 5.2], [ox + 7.4, oy + 6.8], [ox + 9.6, oy + 5.2], [ox + 11, oy + 6.4]], 'rgba(74,36,24,0.8)', 0.8);
    p.ell(ox + 9, oy + 2.4, 0.9, 0.9, '#7a3f29');
    if (ing.cream) {
      p.ell(ox + 8, oy + 4.4, 5, 3.2, '#fff7ea');
      p.ell(ox + 8, oy + 2.2, 2.4, 2.2, '#fffdf7');
    }
    steam(7.4, 0.4);
    steam(10, 0.6);
  } else {
    // iced coffee
    p.gradRR(ox + 4, oy + 2.6, 8, 11.4, 1.8, 'rgba(236,246,242,0.38)'.length ? [[0, 'rgba(246,252,250,0.62)'], [1, 'rgba(203,226,224,0.36)']] : [], false, 'rgba(255,255,250,0.55)', 0.6);
    p.gradRR(ox + 5, oy + 5.6, 6, 8, 1.2, [[0, 'rgba(238,214,178,0.9)'], [0.45, liquid], [1, shade(liquid, -0.3)]]);
    // ice cubes
    p.rr(ox + 6.1, oy + 5.4, 2.8, 2.8, 0.7, 'rgba(224,244,244,0.85)', 'rgba(255,255,255,0.55)', 0.4);
    p.rr(ox + 8.6, oy + 7.8, 2.4, 2.4, 0.6, 'rgba(210,236,236,0.7)');
    p.rr(ox + 6.4, oy + 9.4, 2.2, 2.2, 0.5, 'rgba(228,246,246,0.6)');
    // straw
    p.sline(ox + 10, oy + 7.4, ox + 11.8, oy + 0.6, '#e28367', 1.6);
    p.sline(ox + 10, oy + 7.4, ox + 11.8, oy + 0.6, 'rgba(255,214,196,0.6)', 0.6);
    p.rr(ox + 10.4, oy - 0.2, 2.8, 1.4, 0.6, '#f09a80');
    // glass shine & condensation
    p.rr(ox + 5, oy + 3.4, 0.9, 8.6, 0.4, 'rgba(255,255,250,0.72)');
    p.rr(ox + 10.6, oy + 4.4, 0.6, 7.2, 0.3, 'rgba(255,255,250,0.32)');
    for (const [dx, dy] of [[6.2, 11.4], [9.4, 12], [7.6, 9.2]]) p.ell(ox + dx, oy + dy, 0.6, 0.8, 'rgba(255,255,250,0.65)');
    p.rr(ox + 4, oy + 13.2, 8, 0.9, 0.4, '#d9c7a6');
    if (ing.vanilla) {
      p.smoothPath([[ox + 5.6, oy + 9.4], [ox + 8, oy + 8.2], [ox + 10.4, oy + 9.6]], 'rgba(255,244,214,0.7)', 0.8);
    }
    if (ing.cream) {
      p.ell(ox + 8, oy + 4.2, 3.8, 2, '#fff8ec');
      p.ell(ox + 8, oy + 2.6, 2, 1.6, '#fffdf7');
    }
  }
}

export function addDrinkTextures(scene, icons) {
  for (const id of RECIPE_ORDER) {
    const recipe = RECIPES[id];
    const p = new Painter(16, 16, 2);
    drawDrink(p, recipe);
    addTexture(scene, `drink_${id}`, p);
    icons.drinks[id] = makeIcon(16, 16, 5, (q) => drawDrink(q, recipe));
  }
}

// ---------------------------------------------------------------------
// Ingredients
// ---------------------------------------------------------------------
function drawIngredient(p, id) {
  p.shadow(7, 12.2, 5, 1.5, 0.18, '#3b271c');
  if (id === 'beans') {
    for (const [x, y, rot] of [[4.6, 5.6, 0.5], [8.8, 7.4, -0.4], [5.8, 10.2, 0.3]]) {
      p.ctx.save();
      p.ctx.translate(x, y);
      p.ctx.rotate(rot);
      p.ell(0, 0, 3.2, 2.2, '#6c4228', 'rgba(40,24,15,0.5)', 0.4);
      p.ell(-0.4, -0.5, 2.4, 1.4, '#9a623a');
      p.smoothPath([[-2, 0], [0, -0.6], [2, 0.2]], 'rgba(58,33,18,0.85)', 0.7);
      p.ctx.restore();
    }
  } else if (id === 'milk') {
    p.gradRR(4.4, 4.2, 7.2, 8.8, 1.4, [[0, '#fffaf0'], [1, '#dfd0b5']], false, 'rgba(80,58,40,0.5)', 0.5);
    p.rr(5.6, 1.6, 4.8, 3.2, 0.9, '#f6ecd9', 'rgba(80,58,40,0.4)', 0.4);
    p.rr(7, 0.4, 2, 1.6, 0.6, '#8ba382');
    p.rr(4.6, 6.6, 6.8, 4, 0.7, '#8ba382');
    p.rr(5.8, 7.8, 4.4, 1.2, 0.5, 'rgba(255,250,236,0.85)');
    p.ell(8, 6.2, 1.2, 0.9, '#6f8a68');
    p.rr(5, 4.6, 1.2, 7.6, 0.5, 'rgba(255,255,250,0.6)');
    p.rr(5, 12, 6, 0.8, 0.4, '#cdbb9c');
  } else if (id === 'oatmilk') {
    p.gradRR(4.2, 4, 7.6, 9, 1.2, [[0, '#f7ecd4'], [1, '#d6be99']], false, 'rgba(82,58,36,0.5)', 0.5);
    p.rr(5, 1.4, 6, 3.2, 0.8, '#e9d5b0', 'rgba(82,58,36,0.4)', 0.4);
    p.rr(7.2, 0.4, 1.6, 1.4, 0.5, '#c99a5b');
    p.rr(4.4, 6.4, 7.2, 3.8, 0.7, '#d7a85f');
    p.ell(8, 8, 2.1, 1.4, '#f7e6bd');
    p.smoothPath([[6.4, 8], [8, 7.2], [9.6, 8]], 'rgba(154,104,46,0.8)', 0.7);
    p.ell(8, 6.2, 1.1, 0.9, '#8ba382');
    p.rr(4.8, 4.4, 1.1, 7.8, 0.5, 'rgba(255,255,250,0.55)');
  } else if (id === 'almondmilk') {
    p.gradRR(4.2, 4, 7.6, 9, 1.2, [[0, '#fbf2e3'], [1, '#dcc5aa']], false, 'rgba(82,58,36,0.5)', 0.5);
    p.rr(5, 1.4, 6, 3.2, 0.8, '#ecdcc3', 'rgba(82,58,36,0.4)', 0.4);
    p.rr(7.2, 0.4, 1.6, 1.4, 0.5, '#b8925b');
    p.rr(4.4, 6.4, 7.2, 3.8, 0.7, '#c98d82');
    p.ell(7.4, 8.1, 1.8, 1.2, '#f3d6ad');
    p.ell(8.8, 8.6, 1.7, 1.1, '#e3b989');
    p.smoothPath([[6.4, 8], [7.4, 7.4], [8.4, 8.2]], 'rgba(138,88,48,0.7)', 0.6);
    p.rr(4.8, 4.4, 1.1, 7.8, 0.5, 'rgba(255,255,250,0.55)');
  } else if (id === 'sugar') {
    p.ell(7, 10.6, 6, 2.6, '#dfccab', 'rgba(92,68,42,0.4)', 0.4);
    p.ell(7, 10.2, 5.6, 2.2, '#fbf2df');
    p.ell(7, 10.2, 4, 1.3, '#e8d7b8');
    for (const [x, y] of [[4, 4.8], [7.2, 3.4], [9.2, 5.6], [5.8, 6.6]]) {
      p.rr(x, y, 3.4, 3.4, 0.7, '#fffdf7', 'rgba(110,86,58,0.35)', 0.4);
      p.rr(x + 0.5, y + 0.5, 2.4, 0.8, 0.3, '#ffffff');
    }
  } else if (id === 'chocolate') {
    p.rr(2.4, 4.8, 10.4, 8.2, 1.4, '#3f2417', 'rgba(24,14,9,0.6)', 0.5);
    p.gradRR(3.2, 3.8, 8.8, 8.6, 1.2, [[0, '#7b4a30'], [1, '#4d2c1b']]);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        p.rr(4.2 + c * 3.9, 5 + r * 2.5, 3.3, 2, 0.5, 'rgba(154,94,58,0.75)', 'rgba(46,26,15,0.55)', 0.4);
        p.rr(4.6 + c * 3.9, 5.3 + r * 2.5, 2.4, 0.6, 0.3, 'rgba(214,152,104,0.55)');
      }
    }
    p.rr(9.2, 1.4, 4.4, 4, 0.7, '#f1dfc0', 'rgba(84,58,36,0.45)', 0.4);
    p.rr(10.2, 2.4, 2.4, 2, 0.4, '#9a5e3e');
  } else if (id === 'ice') {
    p.rr(2, 6.6, 5, 5, 1.2, 'rgba(206,238,240,0.82)', 'rgba(255,255,255,0.7)', 0.5);
    p.rr(2.6, 7.2, 2, 1.8, 0.5, 'rgba(255,255,255,0.7)');
    p.rr(7.2, 2.6, 5.2, 5.2, 1.2, 'rgba(214,242,244,0.84)', 'rgba(255,255,255,0.7)', 0.5);
    p.rr(7.8, 3.2, 2, 1.8, 0.5, 'rgba(255,255,255,0.75)');
    p.rr(8, 8.4, 4.4, 4.2, 1, 'rgba(195,230,234,0.78)', 'rgba(255,255,255,0.55)', 0.5);
    p.rr(8.5, 8.9, 1.7, 1.5, 0.4, 'rgba(255,255,255,0.65)');
  } else if (id === 'syrup') {
    // caramel syrup bottle
    p.gradRR(4.6, 4.2, 6.8, 8.8, 2, [[0, '#e3ab6b'], [0.55, '#c17b36'], [1, '#8e5525']], false, 'rgba(56,34,16,0.55)', 0.5);
    p.rr(6.4, 1.4, 3.2, 3.2, 0.8, '#f0dfc4', 'rgba(70,48,28,0.4)', 0.4);
    p.rr(6, 0.4, 4, 1.8, 0.7, '#8a5a2b');
    p.rr(5.4, 6.6, 5.2, 3.4, 0.8, '#fbf0dc');
    p.smoothPath([[6.4, 8.4], [7.8, 7.4], [9.2, 8.4], [8, 9.4]], 'rgba(184,120,58,0.85)', 0.7);
    p.rr(5.3, 4.8, 1, 7, 0.4, 'rgba(255,246,226,0.5)');
  } else if (id === 'vanilla') {
    p.gradRR(4.6, 4.2, 6.8, 8.8, 2, [[0, '#fbf1d8'], [0.55, '#ead6a6'], [1, '#b99a62']], false, 'rgba(70,50,24,0.5)', 0.5);
    p.rr(6.4, 1.4, 3.2, 3.2, 0.8, '#fff8ea', 'rgba(70,48,28,0.4)', 0.4);
    p.rr(6, 0.4, 4, 1.8, 0.7, '#b8925b');
    p.rr(5.4, 6.6, 5.2, 3.4, 0.8, '#6e5440');
    p.smoothPath([[7.2, 8.8], [7.6, 7], [8, 8.8], [8.4, 7], [8.8, 8.8]], '#fbf1d8', 0.8);
    p.rr(5.3, 4.8, 1, 7, 0.4, 'rgba(255,255,250,0.6)');
  } else if (id === 'hazelnut') {
    p.gradRR(4.6, 4.2, 6.8, 8.8, 2, [[0, '#d9a875'], [0.55, '#a86c3e'], [1, '#6e4123']], false, 'rgba(48,28,14,0.55)', 0.5);
    p.rr(6.4, 1.4, 3.2, 3.2, 0.8, '#f0dfc4', 'rgba(70,48,28,0.4)', 0.4);
    p.rr(6, 0.4, 4, 1.8, 0.7, '#6b4226');
    p.rr(5.4, 6.6, 5.2, 3.4, 0.8, '#fbf0dc');
    p.ell(8, 8.2, 2, 1.8, '#a8643a');
    p.ell(7.4, 7.6, 1, 0.8, '#d6a172');
    p.rr(5.3, 4.8, 1, 7, 0.4, 'rgba(255,246,226,0.5)');
  } else if (id === 'cream') {
    // piping swirl of whipped cream in a little bowl
    p.ell(8, 11.6, 5.4, 2.2, '#e8d8bd', 'rgba(92,68,42,0.45)', 0.5);
    p.ell(8, 10.8, 5.6, 2.6, '#fff8ec', 'rgba(92,68,42,0.35)', 0.5);
    p.ell(8, 9.4, 4.6, 2.8, '#fffdf7');
    p.ell(7.4, 7.4, 3.6, 2.6, '#fff8ec');
    p.ell(8.4, 5.4, 2.8, 2.2, '#fffdf7');
    p.ell(7.8, 3.8, 1.8, 1.6, '#fff8ec');
    p.smoothPath([[5.2, 9.4], [8, 7.4], [10.8, 9.2]], 'rgba(214,186,150,0.7)', 0.6);
    p.smoothPath([[5.8, 7.2], [7.4, 5.8], [9.6, 7]], 'rgba(214,186,150,0.55)', 0.6);
  } else if (id === 'cinnamon') {
    // cinnamon sticks + dusty spoon
    for (const [x, y, rot] of [[4.2, 6, -0.5], [7.4, 5, 0.2], [9.6, 7.4, 0.8]]) {
      p.ctx.save();
      p.ctx.translate(x + 2.4, y + 2.6);
      p.ctx.rotate(rot);
      p.rr(-1.8, -4.2, 3.6, 8.4, 1.2, '#a9673c', 'rgba(62,34,18,0.55)', 0.5);
      p.rr(-1, -3.6, 1, 6.4, 0.4, 'rgba(230,176,122,0.6)');
      p.ell(0, -4, 1.5, 0.8, '#6b3c22');
      p.ctx.restore();
    }
    p.ell(10.4, 11.6, 3.2, 1.6, '#f2e2c8', 'rgba(92,68,42,0.4)', 0.4);
    p.ell(10.2, 11.2, 2.2, 1, '#b37245');
    for (const [sx, sy] of [[4, 11.4], [5.4, 12.2], [6.8, 11.6], [3.2, 12.4]]) p.r(sx, sy, 0.8, 0.8, '#9b5f35');
  }
}

export function addIngredientTextures(scene, icons) {
  for (const id of INGREDIENT_ORDER) {
    const p = new Painter(14, 14, 2);
    drawIngredient(p, id);
    addTexture(scene, `ing_${id}`, p);
    icons.ingredients[id] = makeIcon(14, 14, 5, (q) => drawIngredient(q, id));
  }
}

// ---------------------------------------------------------------------
// Desserts
// ---------------------------------------------------------------------
function drawDessert(p, id) {
  p.shadow(8, 13.4, 5.6, 1.7, 0.22, '#3b271c');
  if (id === 'croissant') {
    p.ctx.save();
    p.ctx.translate(8, 8);
    p.ctx.rotate(-0.12);
    p.smoothPath([[-5.6, 2], [-4.6, -2.4], [-1.8, -3.6], [1.8, -3.6], [4.6, -2.4], [5.6, 2]], '#c9863f', 6, false);
    p.fillPath([[-5.4, 2.2], [-4.2, -2], [-1.6, -3.4], [1.6, -3.4], [4.2, -2], [5.4, 2.2], [3, 3.4], [-3, 3.4]], '#df9f56');
    p.ell(0, -1.4, 2.4, 2.2, '#f0bd79');
    p.smoothPath([[-2.6, -3], [-2, 0.2], [-2.8, 3]], 'rgba(142,86,40,0.65)', 0.8);
    p.smoothPath([[1, -3.4], [1.6, 0], [1, 3]], 'rgba(142,86,40,0.65)', 0.8);
    p.smoothPath([[-4.2, -1.6], [-4.6, 1], [-4, 2.8]], 'rgba(142,86,40,0.55)', 0.8);
    p.smoothPath([[3.6, -2], [4.4, 0.4], [4, 3]], 'rgba(142,86,40,0.55)', 0.8);
    p.smoothPath([[-3.2, -1.8], [-1.4, -2.6], [0.6, -2.8]], 'rgba(255,232,180,0.65)', 0.9);
    p.ctx.restore();
  } else if (id === 'cookie') {
    p.ell(8, 7.6, 5.8, 5.2, '#d5a062', 'rgba(90,54,26,0.55)', 0.6);
    p.ell(7.6, 7, 4.7, 4.1, '#e7b97e');
    p.ell(7, 6.2, 2.2, 1.6, 'rgba(255,228,180,0.55)');
    for (const [cx, cy, r] of [[5.6, 6], [9.4, 5.4], [10.2, 8.8], [6.6, 9.6], [8.2, 7.6], [4.6, 8.8]]) {
      p.ell(cx, cy, 1.2, 1, '#5c3823');
      p.ell(cx - 0.3, cy - 0.3, 0.5, 0.4, 'rgba(154,102,62,0.7)');
    }
  } else if (id === 'muffin') {
    // wrapper
    p.fillPath([[4.6, 8], [11.4, 8], [10.2, 13.4], [5.8, 13.4]], '#b9885a');
    p.fillPath([[6.2, 8], [7.4, 8], [7, 13.4], [6.2, 13.4]], 'rgba(232,196,148,0.5)');
    p.fillPath([[7.8, 8], [9, 8], [8.8, 13.4], [8.2, 13.4]], 'rgba(232,196,148,0.42)');
    p.fillPath([[9.6, 8], [10.6, 8], [10, 13.4], [9.4, 13.4]], 'rgba(232,196,148,0.35)');
    // dome
    p.ell(8, 6.6, 5.8, 4.8, '#b97d49', 'rgba(80,48,24,0.55)', 0.6);
    p.ell(7.6, 5.9, 4.9, 4, '#dfa664');
    p.ell(6.8, 4.8, 2.5, 1.7, 'rgba(250,212,158,0.6)');
    for (const [bx, by] of [[5.6, 5.8], [8.4, 4.4], [10, 6.6], [7, 7.6], [9.2, 8], [4.6, 7.6]]) {
      p.ell(bx, by, 1.2, 1, '#5b4478');
      p.ell(bx - 0.3, by - 0.3, 0.45, 0.35, 'rgba(205,186,235,0.65)');
    }
  } else if (id === 'brownie') {
    p.fillPath([[3.4, 7.6], [11.6, 6], [12.8, 10.4], [4.6, 12.6]], '#4d2d1c', 'rgba(30,17,10,0.55)', 0.5);
    p.fillPath([[3.6, 6.6], [11.8, 5], [12.4, 8.8], [4.4, 10.8]], '#6e4530');
    p.fillPath([[4.4, 6.4], [11.6, 5.2], [11.9, 6.9], [4.6, 8.3]], '#8a5a3e');
    p.smoothPath([[5, 7], [7.6, 6.2], [9.6, 6.8], [11, 5.8]], 'rgba(210,160,116,0.45)', 0.7);
    for (const [sx, sy] of [[5.4, 8.8], [8.2, 8], [10.6, 7.6], [7, 10.2]]) p.rr(sx, sy, 1.5, 1.1, 0.4, '#3c2114');
  } else if (id === 'donut') {
    p.ell(8, 8.2, 6, 5, '#c98a54', 'rgba(90,52,24,0.55)', 0.6);
    p.ell(8, 7.4, 5.8, 4.8, '#e59a9d');
    p.ell(8, 7.1, 4.6, 3.6, '#f2b2b4');
    p.ell(8, 7.6, 1.8, 1.5, '#6d4a30');
    p.ell(8, 8.1, 1.5, 1.2, '#4d3322');
    // sprinkles
    for (const [sx, sy, col, rot] of [[4.6, 5.6, '#fff3cf', 0.4], [7, 4.2, '#8ba382', -0.3], [10, 4.8, '#fff3cf', 0.5], [11.4, 7.4, '#e9b965', -0.4], [9.6, 10, '#fff3cf', 0.2], [6.2, 9.8, '#7e8f9b', -0.5], [4.2, 8.2, '#e9b965', 0.3]]) {
      p.ctx.save();
      p.ctx.translate(sx, sy);
      p.ctx.rotate(rot);
      p.rr(-1.2, -0.4, 2.4, 0.9, 0.4, col);
      p.ctx.restore();
    }
  } else if (id === 'cinnamon_roll') {
    p.ell(8, 9, 6.2, 4.4, '#a86d3d', 'rgba(74,42,20,0.55)', 0.6);
    p.ell(8, 8.2, 5.8, 4, '#d9a168');
    p.ell(8, 7.8, 5, 3.3, '#e7b77e');
    p.smoothPath([[4.2, 8.4], [6.4, 5.8], [9.8, 5.6], [11.6, 7.4], [10, 10], [6, 10.4], [4.2, 8.4]], 'rgba(122,72,36,0.75)', 1.2);
    p.smoothPath([[6, 8], [8, 6.8], [9.8, 7.8], [8.6, 9.2], [7, 8.8]], 'rgba(122,72,36,0.65)', 0.9);
    p.smoothPath([[4.8, 7.4], [6.6, 5.4], [9.4, 5], [11.2, 6.4]], 'rgba(255,250,236,0.8)', 1.1);
    p.smoothPath([[6.6, 6.6], [8.2, 6.2], [9.8, 7]], 'rgba(255,250,236,0.65)', 0.7);
  } else if (id === 'cheesecake') {
    p.fillPath([[3, 12.2], [12.6, 12.2], [11, 5.2], [5, 5.2]], '#c99a64');
    p.fillPath([[3.6, 11.2], [12, 11.2], [10.6, 5.2], [5.2, 5.2]], '#f6ebd3', 'rgba(104,74,44,0.45)', 0.5);
    p.gradRR(5.2, 5, 5.8, 6.4, 1.4, [[0, '#fffaf0'], [1, '#efe0c4']], false, 'rgba(104,74,44,0.35)', 0.4);
    p.smoothPath([[5.4, 5.2], [8, 4.4], [10.8, 5.2]], 'rgba(244,228,200,0.9)', 1.4);
    p.gradRect(4.8, 10.4, 7.6, 1.5, [[0, '#c99862'], [1, '#a9784a']]);
    p.ell(8, 4.6, 1.8, 1.3, '#b5453f');
    p.ell(7.6, 4.2, 0.7, 0.5, 'rgba(255,205,186,0.7)');
    p.smoothPath([[9.6, 4.2], [10.2, 3.2], [10.8, 4]], '#6f8a68', 0.9);
  } else if (id === 'cake_slice') {
    p.fillPath([[2.8, 12.2], [13.2, 12.2], [11.2, 4.4], [6.2, 4.4]], '#8c5a40');
    p.fillPath([[3.6, 11.2], [12.4, 11.2], [10.8, 4.6], [6.6, 4.6]], '#f0cf9f');
    // layers
    p.fillPath([[4.2, 10.2], [11.8, 10.2], [11.4, 8.4], [4.8, 8.4]], '#fdf0da');
    p.fillPath([[4.8, 8.4], [11.4, 8.4], [11.1, 7.2], [5.4, 7.2]], '#d98a92');
    p.fillPath([[5.4, 7.2], [11.1, 7.2], [10.6, 4.8], [6.6, 4.8]], '#f8e3bd');
    // frosting top
    p.smoothPath([[6.4, 4.8], [8.6, 4.2], [10.8, 4.8]], '#fff8ec', 2.2);
    for (const [sx, sy] of [[7, 5], [9, 4.8], [8, 6.2]]) p.ell(sx, sy, 1, 1, '#b5453f');
    p.ell(9.8, 3.2, 1.8, 2, '#c94f45');
    p.ell(9.4, 2.6, 0.7, 0.5, 'rgba(255,205,186,0.7)');
    p.smoothPath([[10.4, 3.4], [11.2, 2.4], [11.6, 3.6]], '#6f8a68', 0.9);
  }
}

export function addDessertTextures(scene, icons) {
  for (const id of DESSERT_ORDER) {
    const p = new Painter(16, 16, 2);
    drawDessert(p, id);
    addTexture(scene, `dessert_${id}`, p);
    icons.desserts[id] = makeIcon(16, 16, 5, (q) => drawDessert(q, id));
  }
}

// ---------------------------------------------------------------------
// Upgrade / UI icons
// ---------------------------------------------------------------------
function drawUpgrade(p, id) {
  p.shadow(8, 13.6, 5.6, 1.6, 0.18, '#3b271c');
  if (id === 'grinder') {
    p.gradRR(4, 6, 8, 7, 1.6, [[0, '#e4c79d'], [1, '#9a6b43']], false, 'rgba(50,32,20,0.6)', 0.5);
    p.rr(4, 4.4, 8, 2.4, 0.9, '#6d6f72');
    p.rr(5.4, 1.8, 5.2, 3.2, 1, '#c79a6b');
    p.ell(8, 9.4, 2.2, 2.2, '#5b4a3c');
    p.ell(8, 9.4, 1.5, 1.5, '#f4e6c8');
    p.rr(3, 12, 10, 2, 0.8, '#8a5f3d');
  } else if (id === 'chair') {
    p.rr(4.4, 4, 7.2, 6.4, 2, '#7e9b7a', 'rgba(34,46,32,0.55)', 0.5);
    p.gradRR(5, 4.6, 6, 5.2, 1.4, [[0, '#b8cfae'], [1, '#8ba382']]);
    p.rr(3, 8.2, 10, 2.8, 1.2, '#8ba382');
    p.rr(4, 11.8, 2, 2, 0.6, '#5a3e2d');
    p.rr(10, 11.8, 2, 2, 0.6, '#5a3e2d');
    p.rr(6, 2.2, 4, 2.2, 1, '#6f8e6a');
  } else if (id === 'sign') {
    p.rr(2, 2.4, 12, 7.4, 1.4, '#5a3e2d');
    p.rr(3, 3.2, 10, 5.6, 1, '#f8eedb');
    p.smoothPath([[4, 6.4], [6, 4.8], [8, 6.4], [10, 4.8], [12, 6.4]], '#8ba382', 1);
    p.rr(6, 11, 4, 2.2, 0.8, '#d97a5f');
    p.ell(8, 1.6, 1.2, 1.2, '#e9b965');
  } else if (id === 'stamp') {
    p.rr(2, 3, 12, 10, 1.6, '#f8eedb', 'rgba(70,48,30,0.55)', 0.5);
    p.r(rx(3), 3.4, 10, 2.2, '#d69a62');
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) p.rr(3.4 + c * 3, 7 + r * 2.8, 2, 1.8, 0.4, '#b8783f');
    }
    p.ell(12, 11.2, 2.8, 2.8, '#8ba382');
    p.smoothPath([[10.6, 11.2], [11.8, 12.4], [13.6, 10]], '#f8eedb', 1);
  } else if (id === 'boiler') {
    p.gradRR(3, 4, 10, 8.4, 2, [[0, '#eef0ea'], [0.5, '#c2c6c4'], [1, '#8f9494']], false, 'rgba(40,38,34,0.55)', 0.5);
    p.ell(8, 7.4, 2.8, 2.8, '#4b4f54');
    p.ell(8, 7.4, 2, 2, '#f6e7c9');
    p.sline(8, 7.4, 9.2, 5.8, '#b8563f', 0.9);
    p.rr(5, 11, 6, 1.6, 0.7, '#6b7076');
    p.rr(2, 2.4, 2, 2.6, 0.7, '#c39a5a');
    p.rr(12, 2.4, 2, 2.6, 0.7, '#c39a5a');
    p.rr(4, 5.2, 1.2, 5, 0.5, 'rgba(255,255,250,0.5)');
  } else if (id === 'pastry') {
    drawDessert(p, 'croissant');
  } else if (id === 'plants') {
    p.rr(5, 8.6, 6, 4.8, 1.4, '#b8783f', 'rgba(55,34,22,0.5)', 0.5);
    p.rr(4.6, 8.2, 6.8, 1.4, 0.6, '#d69a62');
    p.sline(8, 8.4, 8, 3.8, '#526b4d', 1);
    for (const [lx, ly, rx2, ry2, col] of [[4.2, 4.8, 2.4, 1.8, '#8ba382'], [11.6, 3.8, 2.4, 1.8, '#739268'], [8, 2.4, 1.8, 2.6, '#96ae8c'], [5.6, 6.6, 2, 1.4, '#6f8e66']]) {
      p.ell(lx, ly, rx2, ry2, col);
    }
    p.ell(7.2, 2, 0.9, 1.2, 'rgba(230,245,214,0.5)');
  }
}
function rx(v) { return v; }

function drawUiIcon(p, id) {
  if (id === 'tray') {
    p.ell(8, 11.6, 6.4, 2.2, '#c79a6b', 'rgba(70,44,24,0.5)', 0.5);
    p.ell(8, 11, 6, 1.8, '#e0b585');
    p.rr(5.2, 3, 5.6, 5.6, 1.4, '#fbf1dd', 'rgba(80,56,36,0.5)', 0.5);
    p.ell(8, 3.8, 2.2, 0.9, '#8a5a3a');
    p.curve([[10.8, 4.6], [12.4, 5.2], [12.4, 6.8], [10.8, 7.4]], '#f3e5cb', 1);
    p.smoothPath([[7, 2], [8, 0.8], [7.4, 0]], 'rgba(255,247,232,0.55)', 0.8);
  } else if (id === 'market') {
    p.rr(2.6, 6, 10.8, 6.8, 1.4, '#d9a875', 'rgba(70,44,24,0.5)', 0.5);
    p.rr(3.6, 4.6, 8.8, 2.6, 1, '#b8783f');
    p.rr(4.4, 5.2, 7.2, 0.8, 0.4, '#f0c48a');
    p.rr(5.4, 2.4, 5.2, 3, 1, '#8ba382');
    p.smoothPath([[6.4, 2.6], [5.2, 1.2], [6.6, 1.6], [8, 0.4], [9.6, 1.6], [10.8, 1.2], [9.6, 2.8]], '#6f8e66', 1);
    for (const [x, y] of [[4.4, 12.6], [11.6, 12.6]]) p.ell(x, y, 1.1, 1.1, '#5a3e2d');
    p.rr(5.4, 8, 5.2, 1.4, 0.5, 'rgba(139,163,130,0.9)');
  } else if (id === 'arrange') {
    p.gradRR(3, 2.6, 7.4, 7, 1.8, [[0, '#b8cfae'], [1, '#7e9b7a']], false, 'rgba(34,46,32,0.55)', 0.5);
    p.rr(2, 8.2, 9.6, 2.8, 1.2, '#8ba382');
    p.rr(3, 11.8, 2, 2, 0.6, '#5a3e2d');
    p.rr(8.4, 11.8, 2, 2, 0.6, '#5a3e2d');
    p.rr(10.6, 2.8, 3.4, 3.4, 1, '#d69a62');
    p.rr(11.4, 3.6, 1.8, 1.8, 0.5, '#f0d6a5');
  } else if (id === 'book') {
    p.rr(2, 3, 12, 10, 1.6, '#8a5f42', 'rgba(48,28,16,0.55)', 0.5);
    p.rr(3, 4, 10, 8, 1.1, '#fbf1dd');
    p.r(7.8, 4, 0.7, 8, '#d8c19b');
    for (const [x, y, w, col] of [[4.2, 5.4, 2.8, '#b8783f'], [4.2, 7.4, 2.2, '#8ba382'], [8.8, 5.4, 3, '#b8783f'], [8.8, 7.4, 2.2, '#8ba382'], [4.2, 9.4, 2.6, '#d69a62'], [8.8, 9.4, 2.4, '#d69a62']]) {
      p.rr(x, y, w, 0.9, 0.4, col);
    }
  } else if (id === 'cup') {
    p.gradRR(4, 4.2, 7.2, 7, 1.8, [[0, '#fff8ea'], [1, '#d9c29b']], false, 'rgba(80,56,36,0.5)', 0.5);
    p.ell(7.6, 4.9, 3, 1.2, '#7b4a2d');
    p.ell(7.6, 4.5, 2.8, 1, '#b8763f');
    p.curve([[11.2, 5.4], [13, 6], [13, 7.8], [11.2, 8.6]], '#f3e5cb', 1.2);
    p.rr(3.4, 11.4, 9, 1.2, 0.6, '#e0cda9');
    p.smoothPath([[6.4, 3], [7.2, 1.8], [6.8, 0.8]], 'rgba(255,247,232,0.55)', 0.9);
    p.smoothPath([[8.6, 2.4], [9.4, 1.2], [9, 0.4]], 'rgba(255,247,232,0.4)', 0.8);
  } else if (id === 'clock') {
    p.ell(8, 8, 6.2, 6.2, '#5a3e2d');
    p.ell(8, 8, 5.2, 5.2, '#fbf2df');
    p.ell(8, 8, 5.2, 5.2, null, 'rgba(120,88,54,0.45)', 0.5);
    p.sline(8, 8, 8, 4.6, '#2b211b', 1);
    p.sline(8, 8, 10.6, 9.2, '#2b211b', 0.9);
    p.ell(8, 8, 0.9, 0.9, '#b8563f');
  } else if (id === 'people') {
    p.ell(5.6, 5.4, 2.6, 2.8, '#e8b891');
    p.ell(5.4, 3.4, 2.8, 2, '#4a3427');
    p.rr(2.4, 8.4, 6.4, 4.4, 1.8, '#d69a62');
    p.ell(10.6, 6.2, 2.4, 2.6, '#d9a27a');
    p.ell(10.4, 4.4, 2.6, 1.8, '#5b3d2c');
    p.rr(7.8, 8.8, 5.6, 4, 1.6, '#8ba382');
  } else if (id === 'money') {
    p.ell(8, 8, 6, 6, '#d9a64e', 'rgba(90,58,20,0.5)', 0.5);
    p.ell(8, 8, 5, 5, '#f4d58d');
    p.ell(8, 8, 3.8, 3.8, null, 'rgba(160,110,40,0.35)', 0.4);
    p.smoothPath([[8, 5.2], [9.4, 6.4], [8.8, 8], [9.4, 9.4], [8, 10.6], [6.6, 9.4], [7.2, 8], [6.6, 6.4], [8, 5.2]], '#9a6a20', 0.8);
    p.sline(8, 5.2, 8, 10.6, '#9a6a20', 0.8);
  } else if (id === 'star') {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 2.8 : 6;
      pts.push([8 + Math.cos(a) * r, 8 + Math.sin(a) * r]);
    }
    p.fillPath(pts, '#f4d58d', '#9a6a20', 0.6);
    p.ell(6.6, 6.2, 1.2, 0.8, 'rgba(255,250,226,0.65)');
  } else if (id === 'lock') {
    p.curve([[5.2, 7], [5.2, 3.6], [8, 2.2], [10.8, 3.6], [10.8, 7]], '#a98b58', 1.8);
    p.rr(3.6, 6.6, 8.8, 6.4, 1.8, '#c39a5a', 'rgba(72,46,18,0.55)', 0.5);
    p.rr(4.6, 7.6, 6.8, 2, 0.8, 'rgba(255,242,206,0.45)');
    p.ell(8, 9.4, 1.3, 1.3, '#5a3e2d');
    p.rr(7.4, 9.8, 1.2, 2, 0.4, '#5a3e2d');
  } else if (id === 'trash') {
    p.rr(3.4, 4.8, 9.2, 1.8, 0.8, '#8a5f42');
    p.smoothPath([[4.6, 6.6], [11.4, 6.6], [10.8, 12.8], [5.2, 12.8], [4.6, 6.6]], '#b8bbbc', '#565b5e', 0.5);
    p.rr(5, 7.2, 1.6, 5, 0.5, 'rgba(255,255,250,0.5)');
    p.curve([[6, 4.6], [6.4, 2.4], [9.6, 2.4], [10, 4.6]], '#8a5f42', 1.6);
    for (const x of [6.8, 8, 9.2]) p.rr(x, 8, 0.8, 4, 0.4, '#8f9496');
  } else if (id === 'check') {
    p.smoothPath([[3, 8.4], [6.4, 11.6], [13, 4.4]], '#8ba382', 2.4);
    p.smoothPath([[3.4, 8.2], [6.4, 11], [12.6, 4.4]], 'rgba(250,255,240,0.55)', 0.8);
  } else if (id === 'dessert') {
    drawDessert(p, 'cake_slice');
  } else if (id === 'special') {
    // little sparkle / request star
    p.fillPath([[8, 1.6], [9.6, 6], [14, 7.6], [9.6, 9.2], [8, 13.6], [6.4, 9.2], [2, 7.6], [6.4, 6]], '#f4d58d', '#9a6a20', 0.6);
    p.ell(8, 7.4, 1.6, 1.6, '#fff7dc');
  }
}

export function addUiIcons(scene, icons) {
  for (const id of UPGRADE_ORDER) {
    icons.upgrades[id] = makeIcon(16, 16, 4, (p) => drawUpgrade(p, id));
  }
  const uiIds = ['tray', 'market', 'arrange', 'book', 'cup', 'clock', 'people', 'money', 'star', 'lock', 'trash', 'check', 'dessert', 'special'];
  for (const id of uiIds) {
    icons.ui[id] = makeIcon(16, 16, 3, (p) => drawUiIcon(p, id));
  }
}

export function makeLogoIcon() {
  return makeIcon(28, 30, 4, (p) => {
    // steam
    p.smoothPath([[10, 8], [11.4, 6], [10.6, 4.2], [11.8, 2.4]], 'rgba(255,247,232,0.65)', 1.2);
    p.smoothPath([[16.6, 7], [18, 5], [17.2, 3.2], [18.2, 1.6]], 'rgba(255,247,232,0.5)', 1.1);
    // saucer
    p.ell(14, 25, 11, 3, '#b9976c');
    p.ell(14, 24, 10.4, 2.6, '#fbf2e0');
    p.ell(14, 23.6, 7, 1.4, '#e8d5b3');
    // cup
    p.gradRR(5, 12, 17, 11.4, 4, [[0, '#fffaf0'], [0.55, '#f4e6cc'], [1, '#c9ad84']], false, 'rgba(64,42,26,0.55)', 0.7);
    p.ell(13.8, 13.8, 7, 2.2, '#6c4228');
    p.ell(13.8, 13.2, 6.6, 2, '#9a6038');
    p.ell(12.2, 12.8, 2.6, 0.9, 'rgba(236,184,130,0.7)');
    // latte art heart
    p.smoothPath([[13.6, 16.4], [10.8, 14.4], [11.8, 13.4], [13.6, 14.6], [15.2, 13.4], [16.2, 14.4], [13.6, 16.4]], 'rgba(255,246,232,0.9)', 1);
    p.smoothPath([[5.4, 13], [6.2, 21.4]], 'rgba(255,255,250,0.55)', 1.4);
    // handle
    p.curve([[21.2, 14.4], [25.2, 15.2], [25.2, 19], [21.2, 20.2]], '#fbf2e0', 2);
    p.curve([[21.2, 14.4], [25.2, 15.2], [25.2, 19], [21.2, 20.2]], 'rgba(110,80,54,0.45)', 0.7);
    p.rr(6.4, 21.4, 14.4, 1.8, 0.7, 'rgba(139,163,130,0.85)');
  });
}

export function buildIcons(scene) {
  const icons = {
    ingredients: {},
    drinks: {},
    desserts: {},
    upgrades: {},
    ui: {},
    portraits: {},
    furniture: {},
    logo: makeLogoIcon(),
    cat: '',
  };
  addIngredientTextures(scene, icons);
  addDrinkTextures(scene, icons);
  addDessertTextures(scene, icons);
  addUiIcons(scene, icons);
  for (const id of FURNITURE_ORDER) {
    icons.furniture[id] = textureIcon(scene, `furn_${id}`);
  }
  icons.cat = textureIcon(scene, 'cat_sleep');
  for (const id of RECURRING_ORDER) {
    const c = RECURRING[id];
    icons.portraits[id] = makePortrait(c.look, c.accent);
  }
  for (const c of WALKINS) {
    icons.portraits[c.id] = makePortrait(c.look, c.accent);
  }
  icons.portraits.player = makePortrait(PLAYER_LOOK, '#8ba382');
  return icons;
}
