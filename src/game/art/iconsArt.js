import { Painter, C, shade, makeIcon, addTexture, textureIcon } from './pixel.js';
import { makePortrait, PLAYER_LOOK } from './peopleArt.js';
import { RECIPES, RECIPE_ORDER, INGREDIENTS, INGREDIENT_ORDER } from '../../data/recipes.js';
import { RECURRING, WALKINS, RECURRING_ORDER } from '../../data/customers.js';
import { FURNITURE, FURNITURE_ORDER } from '../../data/furniture.js';
import { UPGRADES, UPGRADE_ORDER } from '../../data/upgrades.js';

// ---------------------------------------------------------------------
// Drinks
// ---------------------------------------------------------------------
function drawDrink(p, recipe, ox = 0, oy = 0) {
  const liquid = recipe.tint || '#6c4630';
  const style = recipe.cup || 'latte';
  const steam = (x, y) => {
    p.p(x, y, 'rgba(255,247,232,0.55)');
    p.p(x + 1, y - 1, 'rgba(255,247,232,0.4)');
    p.p(x + 2, y - 2, 'rgba(255,247,232,0.28)');
  };
  if (style === 'espresso') {
    // saucer
    p.ellipse(ox + 8, oy + 12, 6, 2, 'rgba(43,33,27,0.18)');
    p.ellipse(ox + 8, oy + 11, 6, 2, '#f6e7c9');
    p.ellipse(ox + 8, oy + 10, 4, 1, '#e2cba4');
    // cup
    p.r(ox + 5, oy + 7, 7, 5, '#f6e7c9');
    p.r(ox + 5, oy + 7, 7, 1, '#fff7e8');
    p.r(ox + 5, oy + 11, 7, 1, '#d8c7a6');
    p.r(ox + 6, oy + 7, 5, 2, liquid);
    p.r(ox + 6, oy + 7, 5, 1, shade(liquid, 0.22));
    p.r(ox + 12, oy + 8, 2, 2, '#f6e7c9');
    p.p(ox + 13, oy + 9, '#d8c7a6');
    p.r(ox + 6, oy + 9, 5, 1, '#f6e7c9');
    steam(ox + 8, oy + 5);
    steam(ox + 10, oy + 4);
  } else if (style === 'americano') {
    p.ellipse(ox + 8, oy + 13, 6, 2, 'rgba(43,33,27,0.16)');
    p.r(ox + 4, oy + 6, 8, 7, '#d8c7a6');
    p.r(ox + 5, oy + 5, 7, 7, '#f6e7c9');
    p.r(ox + 5, oy + 5, 7, 1, '#fff7e8');
    p.r(ox + 6, oy + 5, 5, 2, liquid);
    p.r(ox + 6, oy + 5, 5, 1, shade(liquid, 0.18));
    p.r(ox + 11, oy + 7, 2, 3, '#f6e7c9');
    p.p(ox + 13, oy + 8, '#f6e7c9');
    p.p(ox + 13, oy + 9, '#d8c7a6');
    p.r(ox + 5, oy + 11, 7, 1, '#8ba382');
    p.p(ox + 7, oy + 2, 'rgba(255,247,232,0.4)');
    steam(ox + 8, oy + 3);
    steam(ox + 10, oy + 2);
  } else if (style === 'cappuccino') {
    p.ellipse(ox + 8, oy + 13, 7, 2, 'rgba(43,33,27,0.16)');
    p.r(ox + 3, oy + 7, 10, 5, '#e2cba4');
    p.r(ox + 3, oy + 7, 10, 1, '#f6e7c9');
    p.r(ox + 4, oy + 4, 8, 4, '#f6e7c9');
    p.ellipse(ox + 8, oy + 5, 4, 2, '#fff7e8');
    p.ellipse(ox + 8, oy + 7, 5, 2, '#c08e60');
    p.r(ox + 5, oy + 6, 6, 1, liquid);
    // foam dome
    p.ellipse(ox + 8, oy + 5, 3, 2, '#fbf0d9');
    p.p(ox + 7, oy + 3, '#fff7e8');
    for (const [x, y] of [[6, 5], [9, 4], [11, 6]]) p.p(ox + x, oy + y, 'rgba(108,70,48,0.55)');
    p.r(ox + 4, oy + 9, 9, 1, '#8ba382');
    p.r(ox + 12, oy + 8, 2, 2, '#f6e7c9');
    steam(ox + 8, oy + 1);
    steam(ox + 10, oy + 0);
  } else if (style === 'latte') {
    p.ellipse(ox + 8, oy + 14, 5, 2, 'rgba(43,33,27,0.14)');
    // tall glass
    p.r(ox + 4, oy + 4, 8, 9, 'rgba(255,247,232,0.5)');
    p.r(ox + 5, oy + 6, 6, 7, '#f6e7c9');
    p.r(ox + 5, oy + 9, 6, 4, '#c08e60');
    p.r(ox + 5, oy + 11, 6, 2, liquid);
    p.r(ox + 5, oy + 6, 6, 2, '#fbf0d9');
    p.r(ox + 5, oy + 6, 6, 1, '#fff7e8');
    // latte art heart
    p.p(ox + 7, oy + 7, '#c08e60');
    p.p(ox + 8, oy + 7, '#c08e60');
    p.p(ox + 9, oy + 7, '#c08e60');
    p.p(ox + 7, oy + 8, '#c08e60');
    p.p(ox + 9, oy + 8, '#c08e60');
    p.p(ox + 8, oy + 9, '#c08e60');
    // glass highlights
    p.vline(ox + 5, oy + 4, 9, 'rgba(255,247,232,0.8)');
    p.vline(ox + 11, oy + 5, 8, 'rgba(255,247,232,0.35)');
    p.r(ox + 4, oy + 4, 8, 1, 'rgba(255,247,232,0.6)');
    p.r(ox + 4, oy + 13, 8, 1, '#d8c7a6');
    // sleeve
    p.r(ox + 4, oy + 9, 8, 2, '#c79a6b');
    p.r(ox + 4, oy + 9, 8, 1, '#e0b585');
    steam(ox + 8, oy + 2);
    steam(ox + 10, oy + 1);
  } else if (style === 'mocha') {
    p.ellipse(ox + 8, oy + 14, 7, 2, 'rgba(43,33,27,0.16)');
    p.r(ox + 3, oy + 8, 10, 5, '#d8c7a6');
    p.r(ox + 4, oy + 7, 8, 5, '#f6e7c9');
    p.r(ox + 4, oy + 7, 8, 1, '#fff7e8');
    p.r(ox + 5, oy + 7, 6, 2, liquid);
    p.r(ox + 12, oy + 8, 2, 3, '#f6e7c9');
    p.p(ox + 14, oy + 9, '#d8c7a6');
    p.r(ox + 3, oy + 10, 10, 1, '#8ba382');
    // whipped cream
    p.ellipse(ox + 8, oy + 5, 5, 3, '#fff7e8');
    p.ellipse(ox + 7, oy + 3, 3, 2, '#fbf0d9');
    p.ellipse(ox + 10, oy + 2, 2, 2, '#fff7e8');
    p.p(ox + 8, oy + 1, '#fbf0d9');
    // drizzle
    p.line(ox + 5, oy + 4, ox + 7, oy + 6, 'rgba(108,50,36,0.75)');
    p.line(ox + 9, oy + 3, ox + 11, oy + 5, 'rgba(108,50,36,0.7)');
    p.p(ox + 6, oy + 6, 'rgba(108,50,36,0.6)');
    steam(ox + 8, oy - 1);
    steam(ox + 11, oy + 0);
  } else {
    // iced
    p.ellipse(ox + 8, oy + 14, 5, 2, 'rgba(43,33,27,0.14)');
    p.r(ox + 4, oy + 3, 8, 11, 'rgba(255,247,232,0.36)');
    p.r(ox + 5, oy + 5, 6, 9, 'rgba(255,247,232,0.45)');
    p.r(ox + 5, oy + 10, 6, 4, 'rgba(138,90,58,0.6)');
    p.r(ox + 5, oy + 12, 6, 2, 'rgba(74,47,34,0.5)');
    // ice cubes
    p.r(ox + 6, oy + 6, 3, 3, 'rgba(200,232,232,0.8)');
    p.p(ox + 6, oy + 6, '#eefdfd');
    p.r(ox + 9, oy + 8, 2, 2, 'rgba(200,232,232,0.65)');
    p.r(ox + 8, oy + 11, 2, 2, 'rgba(230,250,250,0.5)');
    // straw
    p.r(ox + 9, oy + 0, 2, 7, '#d97a5f');
    p.p(ox + 10, oy, '#f0a891');
    p.p(ox + 9, oy + 1, '#b8563f');
    // condensation
    p.p(ox + 4, oy + 8, 'rgba(255,247,232,0.7)');
    p.p(ox + 11, oy + 10, 'rgba(255,247,232,0.5)');
    p.vline(ox + 5, oy + 4, 8, 'rgba(255,247,232,0.75)');
    p.r(ox + 4, oy + 3, 8, 1, 'rgba(255,247,232,0.6)');
    p.r(ox + 4, oy + 13, 8, 1, '#d8c7a6');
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
  if (id === 'beans') {
    p.ellipse(7, 8, 5, 4, 'rgba(43,33,27,0.14)');
    for (const [x, y, rot] of [[4, 5, 0], [8, 7, 1], [6, 10, 0]]) {
      p.ellipse(x, y, 3, 2, '#6c4630');
      p.ellipse(x, y - 1, 2, 1, '#8a5a3a');
      if (rot) p.vline(x, y - 1, 3, '#4a2f22');
      else p.hline(x - 1, y, 3, '#4a2f22');
      p.p(x - 1, y - 1, '#a97950');
    }
  } else if (id === 'milk') {
    p.r(5, 4, 6, 10, '#f6e7c9');
    p.r(6, 1, 4, 4, '#f6e7c9');
    p.r(6, 1, 4, 1, '#d8c7a6');
    p.r(7, 0, 2, 2, '#8ba382');
    p.r(5, 7, 6, 5, '#8ba382');
    p.r(6, 4, 4, 1, '#fff7e8');
    p.p(8, 9, '#f6e7c9');
    p.p(9, 9, '#f6e7c9');
    p.r(10, 5, 1, 8, '#e2cba4');
    p.r(6, 13, 4, 1, '#d8c7a6');
  } else if (id === 'sugar') {
    p.ellipse(7, 11, 6, 2, 'rgba(43,33,27,0.12)');
    p.ellipse(7, 9, 6, 3, '#d8c7a6');
    p.r(3, 8, 8, 2, '#f6e7c9');
    p.r(4, 9, 6, 1, '#d8c7a6');
    for (const [x, y] of [[4, 5], [7, 4], [9, 6]]) {
      p.r(x, y, 3, 3, '#fff7e8');
      p.r(x, y, 3, 1, '#ffffff');
      p.p(x + 2, y + 2, '#e2cba4');
    }
    p.p(6, 3, 'rgba(255,247,232,0.7)');
  } else if (id === 'chocolate') {
    p.r(2, 5, 10, 8, '#4a2f22');
    p.r(3, 4, 8, 9, '#6c4630');
    p.r(3, 4, 8, 1, '#8a5a3a');
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        p.r(4 + c * 4, 6 + r * 2.4, 3, 2, '#8a5a3a');
        p.p(4 + c * 4, 6 + r * 2.4, '#a97950');
      }
    }
    p.r(9, 2, 4, 4, '#d8c7a6');
    p.r(10, 3, 2, 2, '#8a5a3a');
  } else if (id === 'ice') {
    p.r(2, 7, 5, 5, 'rgba(191,235,235,0.75)');
    p.p(2, 7, '#eefdfd');
    p.p(6, 11, '#a8c9c9');
    p.r(7, 3, 5, 5, 'rgba(191,235,235,0.8)');
    p.p(7, 3, '#eefdfd');
    p.p(11, 7, '#a8c9c9');
    p.r(8, 9, 4, 4, 'rgba(200,242,242,0.7)');
    p.p(8, 9, '#f2ffff');
    p.p(11, 12, '#a8c9c9');
    p.p(4, 6, 'rgba(255,255,255,0.5)');
  } else if (id === 'syrup') {
    p.r(4, 5, 7, 9, 'rgba(214,154,98,0.9)');
    p.r(5, 4, 5, 10, '#d69a62');
    p.r(5, 6, 5, 7, '#b8783f');
    p.r(7, 1, 1, 4, '#8a5f42');
    p.r(6, 2, 3, 2, '#c79a6b');
    p.r(5, 8, 5, 3, '#f6e7c9');
    p.r(6, 9, 3, 1, '#b8783f');
    p.p(9, 4, '#e0b585');
    p.p(8, 5, '#4a2f22');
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
// Upgrade / UI icons
// ---------------------------------------------------------------------
function drawUpgrade(p, id) {
  if (id === 'grinder') {
    p.r(4, 5, 8, 8, '#b28157');
    p.r(5, 3, 6, 4, '#4c5851');
    p.r(2, 11, 12, 3, '#8a5f42');
    p.r(5, 4, 6, 1, '#3e4a44');
    p.circle(8, 9, 2, '#f6e7c9');
    p.vline(8, 7, 2, '#b8563f');
    p.r(12, 6, 2, 2, '#d9b97d');
  } else if (id === 'chair') {
    p.r(4, 4, 8, 7, '#7e9b7a');
    p.r(5, 5, 6, 5, '#a8bf9e');
    p.r(3, 8, 10, 3, '#8ba382');
    p.r(4, 12, 2, 2, '#5a3e2d');
    p.r(10, 12, 2, 2, '#5a3e2d');
    p.r(6, 2, 4, 2, '#6f8e6a');
  } else if (id === 'sign') {
    p.r(2, 2, 12, 7, '#5a3e2d');
    p.r(3, 3, 10, 5, '#f6e7c9');
    p.r(4, 4, 8, 1, '#8ba382');
    p.r(5, 6, 6, 1, '#b8783f');
    p.p(3, 1, '#b8925b');
    p.p(12, 1, '#b8925b');
    p.vline(8, 0, 2, '#3d2e23');
    p.r(6, 10, 4, 2, '#d97a5f');
    p.r(7, 12, 2, 2, '#b8563f');
  } else if (id === 'stamp') {
    p.r(2, 3, 12, 10, '#f6e7c9');
    p.r(2, 3, 12, 2, '#d69a62');
    p.r(3, 6, 3, 2, '#b8783f');
    p.r(7, 6, 3, 2, '#b8783f');
    p.r(11, 6, 2, 2, '#b8783f');
    p.r(3, 10, 3, 2, '#b8783f');
    p.r(7, 10, 3, 2, '#b8783f');
    p.circle(12, 11, 3, '#8ba382');
    p.p(11, 10, '#f6e7c9');
  } else if (id === 'boiler') {
    p.r(3, 4, 10, 9, '#b8bbbc');
    p.r(4, 3, 8, 10, '#d8ddcf');
    p.circle(8, 7, 3, '#4b4f54');
    p.circle(8, 7, 2, '#f6e7c9');
    p.vline(8, 5, 2, '#b8563f');
    p.r(5, 11, 6, 2, '#6b7076');
    p.r(2, 2, 2, 3, '#b8925b');
    p.r(12, 2, 2, 3, '#b8925b');
  } else if (id === 'pastry') {
    p.ellipse(8, 9, 6, 4, '#d69a62');
    p.ellipse(8, 8, 5, 3, '#e0ae7a');
    p.p(5, 7, '#f0d6a5');
    p.p(8, 6, '#f0d6a5');
    p.p(10, 8, '#f0d6a5');
    p.r(3, 12, 10, 1, '#b8783f');
    p.p(6, 10, '#b8783f');
  } else if (id === 'plant') {
    p.r(5, 9, 7, 5, '#b8783f');
    p.r(6, 8, 5, 1, '#d69a62');
    p.line(8, 9, 8, 4, '#526b4d');
    p.line(7, 7, 4, 4, '#526b4d');
    p.line(9, 6, 12, 3, '#526b4d');
    p.ellipse(4, 3, 2, 2, '#8ba382');
    p.ellipse(12, 2, 2, 2, '#739268');
    p.ellipse(8, 2, 2, 3, '#8ba382');
  }
}

function drawUiIcon(p, id) {
  if (id === 'tray') {
    p.ellipse(8, 11, 6, 2, '#c79a6b');
    p.r(3, 10, 10, 1, '#a97a52');
    p.r(6, 3, 4, 4, '#f6e7c9');
    p.r(6, 3, 4, 1, '#fff7e8');
    p.r(7, 2, 2, 1, '#8a5a3a');
    p.r(10, 5, 1, 2, '#f6e7c9');
    p.p(8, 0, 'rgba(255,247,232,0.4)');
  } else if (id === 'market') {
    p.r(3, 6, 10, 7, '#c79a6b');
    p.r(4, 5, 8, 2, '#d69a62');
    p.r(3, 6, 1, 7, '#8a5f42');
    p.r(12, 6, 1, 7, '#8a5f42');
    p.r(6, 9, 4, 1, '#8ba382');
    p.r(5, 12, 1, 2, '#8a5f42');
    p.r(10, 12, 1, 2, '#8a5f42');
    p.r(6, 2, 4, 3, '#b8783f');
    p.r(7, 3, 2, 1, '#f6e7c9');
  } else if (id === 'arrange') {
    p.r(3, 3, 8, 7, '#8ba382');
    p.r(4, 4, 6, 5, '#a8bf9e');
    p.r(2, 8, 10, 2, '#7e9b7a');
    p.r(3, 12, 2, 2, '#5a3e2d');
    p.r(9, 12, 2, 2, '#5a3e2d');
    p.r(11, 3, 3, 3, '#d69a62');
    p.p(12, 4, '#f0d6a5');
  } else if (id === 'book') {
    p.r(2, 3, 12, 10, '#8a5f42');
    p.r(3, 4, 10, 8, '#f6e7c9');
    p.vline(8, 4, 8, '#d8c7a6');
    p.r(4, 5, 3, 1, '#b8783f');
    p.r(4, 7, 2, 1, '#8ba382');
    p.r(9, 5, 3, 1, '#b8783f');
    p.r(9, 7, 2, 1, '#8ba382');
    p.r(2, 3, 12, 1, '#a97a52');
  } else if (id === 'cup') {
    p.r(4, 4, 7, 7, '#f6e7c9');
    p.r(5, 5, 5, 3, '#8a5a3a');
    p.r(4, 4, 7, 1, '#fff7e8');
    p.r(11, 6, 2, 3, '#f6e7c9');
    p.ellipse(7, 12, 5, 1, '#d8c7a6');
    p.p(6, 2, 'rgba(255,247,232,0.4)');
    p.p(8, 1, 'rgba(255,247,232,0.3)');
  } else if (id === 'clock') {
    p.circle(8, 8, 6, '#5a3e2d');
    p.circle(8, 8, 5, '#f6e7c9');
    p.vline(8, 4, 4, '#2b211b');
    p.r(8, 8, 3, 1, '#2b211b');
    p.p(8, 8, '#b8563f');
    p.p(8, 3, 'rgba(255,247,232,0.5)');
  } else if (id === 'people') {
    p.r(6, 3, 5, 5, '#f6e7c9');
    p.r(7, 4, 3, 3, '#e8b891');
    p.r(7, 2, 3, 2, '#4a3427');
    p.r(4, 9, 9, 4, '#8ba382');
    p.r(2, 6, 4, 4, '#e8b891');
    p.r(1, 5, 4, 2, '#8a5f42');
    p.r(1, 10, 5, 3, '#d69a62');
    p.p(7, 10, '#f6e7c9');
    p.p(9, 10, '#f6e7c9');
  } else if (id === 'money') {
    p.circle(8, 8, 6, '#e9b965');
    p.circle(8, 8, 5, '#f6d99a');
    p.r(7, 5, 3, 1, '#b8783f');
    p.r(6, 6, 5, 1, '#b8783f');
    p.r(7, 8, 3, 1, '#b8783f');
    p.r(7, 10, 3, 1, '#b8783f');
    p.p(6, 7, '#b8783f');
    p.p(10, 7, '#b8783f');
  } else if (id === 'star') {
    const rows = ['...x...', '...x...', '..xxx..', 'xxxxxxx', '.xxxxx.', '..xxx..', '.xx.xx.'];
    p.bitmap(rows, { x: '#e9b965' }, 4, 3);
  } else if (id === 'lock') {
    p.r(4, 6, 8, 7, '#b8925b');
    p.r(5, 7, 6, 5, '#d9b97d');
    p.circle(8, 8, 3, 'transparent');
    p.vline(5, 3, 4, '#8a6a3e');
    p.vline(10, 3, 4, '#8a6a3e');
    p.hline(5, 2, 6, '#8a6a3e');
    p.p(8, 9, '#5a3e2d');
    p.p(8, 10, '#5a3e2d');
  } else if (id === 'trash') {
    p.r(3, 5, 10, 2, '#8a5f42');
    p.r(4, 7, 8, 7, '#b8bbbc');
    p.r(5, 8, 6, 5, '#d8ddcf');
    p.r(5, 3, 6, 2, '#8a5f42');
    p.r(6, 2, 4, 1, '#5a3e2d');
    p.vline(7, 9, 4, '#9ba0a3');
    p.vline(10, 9, 4, '#9ba0a3');
  } else if (id === 'check') {
    p.line(3, 8, 6, 11, '#8ba382');
    p.line(4, 8, 7, 11, '#8ba382');
    p.line(6, 11, 12, 4, '#8ba382');
    p.line(7, 11, 13, 4, '#8ba382');
  }
}

export function addUiIcons(scene, icons) {
  const upgradeList = UPGRADE_ORDER;
  for (const id of upgradeList) {
    icons.upgrades[id] = makeIcon(16, 16, 4, (p) => drawUpgrade(p, id));
  }
  const uiIds = ['tray', 'market', 'arrange', 'book', 'cup', 'clock', 'people', 'money', 'star', 'lock', 'trash', 'check'];
  for (const id of uiIds) {
    icons.ui[id] = makeIcon(16, 16, 3, (p) => drawUiIcon(p, id));
  }
}

export function makeLogoIcon() {
  return makeIcon(28, 30, 4, (p) => {
    // steam
    p.p(10, 8, 'rgba(255,247,232,0.75)');
    p.p(11, 6, 'rgba(255,247,232,0.55)');
    p.p(12, 5, 'rgba(255,247,232,0.4)');
    p.p(16, 7, 'rgba(255,247,232,0.6)');
    p.p(17, 5, 'rgba(255,247,232,0.45)');
    // saucer
    p.ellipse(14, 24, 11, 3, '#d8c7a6');
    p.ellipse(14, 23, 10, 2, '#f6e7c9');
    p.ellipse(14, 23, 7, 1, '#e2cba4');
    // cup
    p.r(5, 13, 16, 10, '#f6e7c9');
    p.r(6, 12, 14, 10, '#fff7e8');
    p.r(6, 12, 14, 2, '#f6e7c9');
    p.r(7, 14, 12, 5, '#6c4630');
    p.r(7, 14, 12, 1, '#8a5a3a');
    p.r(7, 18, 12, 1, '#8ba382');
    p.r(5, 12, 1, 11, '#d8c7a6');
    p.r(20, 12, 1, 11, '#d8c7a6');
    p.r(20, 14, 3, 1, '#fff7e8');
    p.r(22, 15, 1, 4, '#fff7e8');
    p.r(20, 18, 3, 1, '#d8c7a6');
    p.r(8, 15, 3, 1, 'rgba(246,217,154,0.7)');
    p.r(8, 20, 10, 1, 'rgba(214,154,98,0.35)');
  });
}

export function buildIcons(scene) {
  const icons = {
    ingredients: {},
    drinks: {},
    upgrades: {},
    ui: {},
    portraits: {},
    furniture: {},
    logo: makeLogoIcon(),
    cat: '',
  };
  addIngredientTextures(scene, icons);
  addDrinkTextures(scene, icons);
  addUiIcons(scene, icons);
  for (const id of FURNITURE_ORDER) {
    icons.furniture[id] = textureIcon(scene, `furn_${id}`);
  }
  icons.cat = textureIcon(scene, 'cat_sleep');
  // portraits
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
