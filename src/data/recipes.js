// ---------------------------------------------------------------
// Ingredients, drink recipes, desserts & special requests
// ---------------------------------------------------------------

export const INGREDIENT_ORDER = [
  'beans', 'milk', 'sugar', 'chocolate', 'ice', 'syrup',
  'oatmilk', 'almondmilk', 'vanilla', 'hazelnut', 'cream', 'cinnamon',
];

export const INGREDIENTS = {
  beans: { id: 'beans', name: 'Coffee Beans', short: 'Beans', buy: 4, pack: 10, icon: 'beans' },
  milk: { id: 'milk', name: 'Whole Milk', short: 'Milk', buy: 3, pack: 8, icon: 'milk' },
  sugar: { id: 'sugar', name: 'Sugar', short: 'Sugar', buy: 2, pack: 12, icon: 'sugar' },
  chocolate: { id: 'chocolate', name: 'Dark Chocolate', short: 'Choc', buy: 4, pack: 6, icon: 'chocolate' },
  ice: { id: 'ice', name: 'Ice', short: 'Ice', buy: 2, pack: 10, icon: 'ice' },
  syrup: { id: 'syrup', name: 'Caramel Syrup', short: 'Caramel', buy: 3, pack: 6, icon: 'syrup' },
  oatmilk: { id: 'oatmilk', name: 'Oat Milk', short: 'Oat', buy: 4, pack: 8, icon: 'oatmilk' },
  almondmilk: { id: 'almondmilk', name: 'Almond Milk', short: 'Almond', buy: 4, pack: 8, icon: 'almondmilk' },
  vanilla: { id: 'vanilla', name: 'Vanilla Syrup', short: 'Vanilla', buy: 3, pack: 6, icon: 'vanilla' },
  hazelnut: { id: 'hazelnut', name: 'Hazelnut Syrup', short: 'Hazelnut', buy: 3, pack: 6, icon: 'hazelnut' },
  cream: { id: 'cream', name: 'Whipped Cream', short: 'Cream', buy: 3, pack: 6, icon: 'cream' },
  cinnamon: { id: 'cinnamon', name: 'Cinnamon', short: 'Cinnamon', buy: 2, pack: 10, icon: 'cinnamon' },
};

export const STARTING_INVENTORY = {
  beans: 24, milk: 18, sugar: 10, chocolate: 10, ice: 12, syrup: 8,
  oatmilk: 8, almondmilk: 8, vanilla: 6, hazelnut: 6, cream: 6, cinnamon: 8,
};

// Steps: timing steps have `timing: true`, prep steps are instant.
export const STEPS = {
  grind: {
    id: 'grind', label: 'Grind the beans', short: 'Grind', action: 'GRIND',
    timing: true, desc: 'A fresh grind makes all the difference. Stop the needle in the green band.',
    sfx: 'grind', qualityWord: 'grind',
  },
  brew: {
    id: 'brew', label: 'Pull the espresso', short: 'Brew', action: 'PULL SHOT',
    timing: true, desc: 'Watch the pressure. Pull the shot when the needle finds the sweet spot.',
    sfx: 'brew', qualityWord: 'shot',
  },
  steam: {
    id: 'steam', label: 'Steam the milk', short: 'Steam', action: 'STEAM',
    timing: true, desc: 'Silky microfoam, not a bubble bath. Stop at just the right moment.',
    sfx: 'steam', qualityWord: 'milk',
  },
  pour: {
    id: 'pour', label: 'Pour & finish', short: 'Pour', action: 'POUR',
    timing: true, desc: 'A slow, steady pour. Land the needle in the green band.',
    sfx: 'pour', qualityWord: 'pour',
  },
  water: {
    id: 'water', label: 'Add hot water', short: 'Water', action: 'ADD WATER',
    timing: false, desc: 'Top the espresso with hot water, leaving a little room.',
    sfx: 'pour',
  },
  ice: {
    id: 'ice', label: 'Fill with ice', short: 'Ice', action: 'ADD ICE',
    timing: false, desc: 'A generous scoop of ice, then pour the coffee over it.',
    sfx: 'ice',
  },
  chocolate: {
    id: 'chocolate', label: 'Melt in chocolate', short: 'Choc', action: 'ADD CHOCOLATE',
    timing: false, desc: 'Spoon in the chocolate and stir until it disappears.',
    sfx: 'stir',
  },
  syrup: {
    id: 'syrup', label: 'Add caramel drizzle', short: 'Caramel', action: 'DRIZZLE',
    timing: false, desc: 'A lazy ribbon of caramel around the cup.',
    sfx: 'stir',
  },
  vanilla: {
    id: 'vanilla', label: 'Pump vanilla syrup', short: 'Vanilla', action: 'PUMP VANILLA',
    timing: false, desc: 'Two pumps of vanilla, warm and floral.',
    sfx: 'stir',
  },
  hazelnut: {
    id: 'hazelnut', label: 'Pump hazelnut syrup', short: 'Hazelnut', action: 'PUMP HAZELNUT',
    timing: false, desc: 'Nutty hazelnut swirled into the cup.',
    sfx: 'stir',
  },
  oatmilk: {
    id: 'oatmilk', label: 'Splash in oat milk', short: 'Oat', action: 'ADD OAT MILK',
    timing: false, desc: 'Oat milk goes in cold and steams up beautifully.',
    sfx: 'pour',
  },
  almondmilk: {
    id: 'almondmilk', label: 'Splash in almond milk', short: 'Almond', action: 'ADD ALMOND MILK',
    timing: false, desc: 'A gentle pour of almond milk.',
    sfx: 'pour',
  },
  cream: {
    id: 'cream', label: 'Crown with whipped cream', short: 'Cream', action: 'PIPE CREAM',
    timing: false, desc: 'A tall swirl of whipped cream. No regrets.',
    sfx: 'stir',
  },
  cinnamon: {
    id: 'cinnamon', label: 'Dust with cinnamon', short: 'Cinnamon', action: 'DUST CINNAMON',
    timing: false, desc: 'A warm dusting of cinnamon over the top.',
    sfx: 'stir',
  },
};

export const RECIPES = {
  espresso: {
    id: 'espresso', name: 'Espresso', price: 4.5, difficulty: 1,
    ingredients: { beans: 1 }, steps: ['grind', 'brew'],
    blurb: 'Two ounces of courage. Small cup, long finish.',
    cup: 'espresso', tint: '#6f4226', tags: ['classic'],
    unlock: null,
  },
  americano: {
    id: 'americano', name: 'Americano', price: 5.5, difficulty: 1,
    ingredients: { beans: 1 }, steps: ['grind', 'brew', 'water'],
    blurb: 'Espresso lengthened with hot water. Mabel\'s usual.',
    cup: 'americano', tint: '#54301d', tags: ['classic'],
    unlock: null,
  },
  cappuccino: {
    id: 'cappuccino', name: 'Cappuccino', price: 6.5, difficulty: 2,
    ingredients: { beans: 1, milk: 1 }, steps: ['grind', 'brew', 'steam', 'pour'],
    blurb: 'Equal parts espresso, steamed milk and cloud-like foam.',
    cup: 'cappuccino', tint: '#a97950', tags: ['classic'],
    unlock: null,
  },
  latte: {
    id: 'latte', name: 'Latte', price: 7.5, difficulty: 2,
    ingredients: { beans: 1, milk: 2 }, steps: ['grind', 'brew', 'steam', 'pour'],
    blurb: 'Soft, milky and steady. The order that keeps the lights on.',
    cup: 'latte', tint: '#c49a73', tags: ['classic'],
    unlock: null,
  },
  mocha: {
    id: 'mocha', name: 'Mocha', price: 8.5, difficulty: 3,
    ingredients: { beans: 1, milk: 1, chocolate: 1 }, steps: ['grind', 'brew', 'chocolate', 'steam', 'pour'],
    blurb: 'Espresso, chocolate and milk in a warm little argument.',
    cup: 'mocha', tint: '#5b3928', tags: ['sweet'],
    unlock: null,
  },
  iced: {
    id: 'iced', name: 'Iced Coffee', price: 6.5, difficulty: 2,
    ingredients: { beans: 1, ice: 1, milk: 1 }, steps: ['grind', 'brew', 'ice', 'pour'],
    blurb: 'Cold, clear and patient. For the quiet ones by the window.',
    cup: 'iced', tint: '#8a5d3f', tags: ['cold'],
    unlock: null,
  },
  hotchoc: {
    id: 'hotchoc', name: 'Hot Chocolate', price: 6, difficulty: 1,
    ingredients: { milk: 2, chocolate: 2, sugar: 1 }, steps: ['steam', 'chocolate', 'pour'],
    blurb: 'Not coffee, but nobody has ever complained. A hug in a cup.',
    cup: 'mocha', tint: '#6d4532', tags: ['sweet', 'cozy'],
    unlock: { day: 2, rep: 0, note: 'Open on Day 2' },
  },
  vanilla_latte: {
    id: 'vanilla_latte', name: 'Vanilla Latte', price: 8.5, difficulty: 2,
    ingredients: { beans: 1, milk: 1, vanilla: 1 }, steps: ['grind', 'brew', 'steam', 'vanilla', 'pour'],
    blurb: 'Soft espresso and milk with a warm vanilla finish.',
    cup: 'latte', tint: '#c99a6a', tags: ['sweet', 'syrup'],
    unlock: { day: 2, rep: 0, note: 'Open on Day 2' },
  },
  hazelnut_latte: {
    id: 'hazelnut_latte', name: 'Hazelnut Latte', price: 9, difficulty: 3,
    ingredients: { beans: 1, milk: 1, hazelnut: 1 }, steps: ['grind', 'brew', 'steam', 'hazelnut', 'pour'],
    blurb: 'Toasty hazelnut folded into silky steamed milk.',
    cup: 'latte', tint: '#b9885e', tags: ['sweet', 'syrup'],
    unlock: { day: 2, rep: 46, note: 'Day 2 · reputation 46' },
  },
  caramel_latte: {
    id: 'caramel_latte', name: 'Caramel Latte', price: 9.5, difficulty: 3,
    ingredients: { beans: 1, milk: 1, syrup: 1 }, steps: ['grind', 'brew', 'steam', 'syrup', 'pour'],
    blurb: 'Espresso, milk, and a slow ribbon of caramel. Iris\'s invention.',
    cup: 'latte', tint: '#b4773f', tags: ['sweet', 'syrup'],
    unlock: { day: 3, rep: 45, note: 'Day 3 · reputation 45' },
  },
  iced_vanilla: {
    id: 'iced_vanilla', name: 'Iced Vanilla', price: 8, difficulty: 2,
    ingredients: { beans: 1, ice: 1, milk: 1, vanilla: 1 }, steps: ['grind', 'brew', 'ice', 'vanilla', 'pour'],
    blurb: 'Cold coffee, vanilla, and a little afternoon daydream.',
    cup: 'iced', tint: '#b08a64', tags: ['cold', 'sweet'],
    unlock: { day: 3, rep: 45, note: 'Day 3 · reputation 45' },
  },
  oat_latte: {
    id: 'oat_latte', name: 'Oat Latte', price: 9, difficulty: 2,
    ingredients: { beans: 1, oatmilk: 2 }, steps: ['grind', 'brew', 'steam', 'pour'],
    blurb: 'Oat milk steamed to a gentle sweetness. No dairy, all comfort.',
    cup: 'latte', tint: '#d2b48c', tags: ['plant', 'classic'],
    unlock: { day: 3, rep: 48, note: 'Day 3 · reputation 48' },
  },
  cloud_mocha: {
    id: 'cloud_mocha', name: 'Cloud Mocha', price: 11, difficulty: 3,
    ingredients: { beans: 1, milk: 1, chocolate: 1, cream: 1 }, steps: ['grind', 'brew', 'chocolate', 'steam', 'cream', 'pour'],
    blurb: 'A mocha crowned with a tall swirl of whipped cream.',
    cup: 'mocha', tint: '#5b3928', tags: ['sweet', 'special'],
    unlock: { day: 4, rep: 52, note: 'Day 4 · reputation 52' },
  },
  cinnamon_latte: {
    id: 'cinnamon_latte', name: 'Cinnamon Latte', price: 8.5, difficulty: 2,
    ingredients: { beans: 1, milk: 1, cinnamon: 1 }, steps: ['grind', 'brew', 'steam', 'cinnamon', 'pour'],
    blurb: 'Warm spice dusted over a soft, milky latte.',
    cup: 'cappuccino', tint: '#b98762', tags: ['spiced', 'cozy'],
    unlock: { day: 4, rep: 55, note: 'Day 4 · reputation 55' },
  },
  almond_cappuccino: {
    id: 'almond_cappuccino', name: 'Almond Cappuccino', price: 9.5, difficulty: 2,
    ingredients: { beans: 1, almondmilk: 1 }, steps: ['grind', 'brew', 'steam', 'pour'],
    blurb: 'Airy almond-milk foam over a bright espresso shot.',
    cup: 'cappuccino', tint: '#c7a27b', tags: ['plant', 'classic'],
    unlock: { day: 5, rep: 58, note: 'Day 5 · reputation 58' },
  },
  midnight: {
    id: 'midnight', name: 'Midnight Mocha', price: 11, difficulty: 3,
    ingredients: { beans: 1, milk: 1, chocolate: 1, sugar: 1 }, steps: ['grind', 'brew', 'chocolate', 'steam', 'pour'],
    blurb: 'The house special. Dark cocoa, a whisper of sugar, no rush at all.',
    cup: 'mocha', tint: '#3e291f', tags: ['special'],
    unlock: { day: 5, rep: 60, note: 'Day 5 · reputation 60' },
  },
};

export const RECIPE_ORDER = [
  'espresso', 'americano', 'cappuccino', 'latte', 'mocha', 'iced',
  'hotchoc', 'vanilla_latte', 'hazelnut_latte', 'caramel_latte', 'iced_vanilla',
  'oat_latte', 'cloud_mocha', 'cinnamon_latte', 'almond_cappuccino', 'midnight',
];

export const STARTING_RECIPES = ['espresso', 'americano', 'cappuccino', 'latte', 'mocha', 'iced'];

// ---------------------------------------------------------------------
// Pastry case & desserts
// ---------------------------------------------------------------------
export const DESSERT_ORDER = [
  'croissant', 'cookie', 'muffin', 'brownie',
  'donut', 'cinnamon_roll', 'cheesecake', 'cake_slice',
];

export const DESSERTS = {
  croissant: {
    id: 'croissant', name: 'Butter Croissant', price: 4.5, cost: 1.6, unlockDay: 1,
    desc: 'Flaky, golden, and best while still warm.', accent: '#d6924f',
  },
  cookie: {
    id: 'cookie', name: 'Chocolate Chip Cookie', price: 3.0, cost: 1.0, unlockDay: 1,
    desc: 'Crisp at the edge, soft in the middle.', accent: '#c58f54',
  },
  muffin: {
    id: 'muffin', name: 'Blueberry Muffin', price: 4.0, cost: 1.4, unlockDay: 1,
    desc: 'A domed top studded with berries.', accent: '#8a6aa0',
  },
  brownie: {
    id: 'brownie', name: 'Fudge Brownie', price: 4.5, cost: 1.5, unlockDay: 1,
    desc: 'Dense cocoa, a crackly top, no sharing.', accent: '#6e4530',
  },
  donut: {
    id: 'donut', name: 'Strawberry Donut', price: 4.0, cost: 1.3, unlockDay: 2,
    desc: 'Pink glaze and a scatter of sprinkles.', accent: '#e59a9d',
  },
  cinnamon_roll: {
    id: 'cinnamon_roll', name: 'Cinnamon Roll', price: 4.8, cost: 1.6, unlockDay: 2,
    desc: 'Warm swirl with a vanilla glaze.', accent: '#d9a66b',
  },
  cheesecake: {
    id: 'cheesecake', name: 'Cheesecake Slice', price: 6.5, cost: 2.2, unlockDay: 3,
    desc: 'Creamy vanilla cheesecake on a biscuit base.', accent: '#f0e2c0',
  },
  cake_slice: {
    id: 'cake_slice', name: 'Layer Cake', price: 6.0, cost: 2.0, unlockDay: 3,
    desc: 'Sponge, cream and berry jam in neat layers.', accent: '#d98a92',
  },
};

export const STARTING_DESSERT_STOCK = {
  croissant: 5, cookie: 5, muffin: 3, brownie: 3,
  donut: 2, cinnamon_roll: 2, cheesecake: 0, cake_slice: 0,
};

// Special requests are real extra ingredients, added at the coffee bar.
export const ADDONS = {
  beans: { id: 'beans', label: 'extra shot', short: 'Extra shot', icon: 'beans' },
  oatmilk: { id: 'oatmilk', label: 'oat milk', short: 'Oat milk', icon: 'oatmilk' },
  almondmilk: { id: 'almondmilk', label: 'almond milk', short: 'Almond milk', icon: 'almondmilk' },
  vanilla: { id: 'vanilla', label: 'vanilla syrup', short: 'Vanilla', icon: 'vanilla' },
  hazelnut: { id: 'hazelnut', label: 'hazelnut syrup', short: 'Hazelnut', icon: 'hazelnut' },
  cream: { id: 'cream', label: 'whipped cream', short: 'Whipped cream', icon: 'cream' },
  cinnamon: { id: 'cinnamon', label: 'cinnamon', short: 'Cinnamon', icon: 'cinnamon' },
  chocolate: { id: 'chocolate', label: 'extra chocolate', short: 'Extra chocolate', icon: 'chocolate' },
};

export const ADDON_ORDER = ['beans', 'oatmilk', 'almondmilk', 'cream', 'vanilla', 'hazelnut', 'cinnamon', 'chocolate'];

export function recipeById(id) {
  return RECIPES[id] || null;
}

export function dessertById(id) {
  return DESSERTS[id] || null;
}

export function isTimingStep(stepId) {
  return !!(STEPS[stepId] && STEPS[stepId].timing);
}

export function recipeCost(id) {
  const r = RECIPES[id];
  if (!r) return 0;
  return Object.entries(r.ingredients).reduce((sum, [k, v]) => sum + (INGREDIENTS[k]?.buy || 0) * 0.6 * v, 0);
}
