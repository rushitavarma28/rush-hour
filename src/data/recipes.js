// ---------------------------------------------------------------
// Ingredients & drink recipes
// ---------------------------------------------------------------

export const INGREDIENT_ORDER = ['beans', 'milk', 'sugar', 'chocolate', 'ice', 'syrup'];

export const INGREDIENTS = {
  beans: { id: 'beans', name: 'Coffee Beans', short: 'Beans', buy: 4, pack: 10, icon: 'beans' },
  milk: { id: 'milk', name: 'Milk', short: 'Milk', buy: 3, pack: 8, icon: 'milk' },
  sugar: { id: 'sugar', name: 'Sugar', short: 'Sugar', buy: 2, pack: 12, icon: 'sugar' },
  chocolate: { id: 'chocolate', name: 'Chocolate', short: 'Choc', buy: 4, pack: 6, icon: 'chocolate' },
  ice: { id: 'ice', name: 'Ice', short: 'Ice', buy: 2, pack: 10, icon: 'ice' },
  syrup: { id: 'syrup', name: 'Caramel Syrup', short: 'Syrup', buy: 3, pack: 6, icon: 'syrup' },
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
    id: 'syrup', label: 'Add caramel drizzle', short: 'Syrup', action: 'DRIZZLE',
    timing: false, desc: 'A lazy ribbon of caramel around the cup.',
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
  caramel_latte: {
    id: 'caramel_latte', name: 'Caramel Latte', price: 9.5, difficulty: 3,
    ingredients: { beans: 1, milk: 1, syrup: 1 }, steps: ['grind', 'brew', 'steam', 'syrup', 'pour'],
    blurb: 'Espresso, milk, and a slow ribbon of caramel. Iris\'s invention.',
    cup: 'latte', tint: '#b4773f', tags: ['sweet'],
    unlock: { day: 3, rep: 45, note: 'Day 3 · reputation 45' },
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
  'hotchoc', 'caramel_latte', 'midnight',
];

export const STARTING_RECIPES = ['espresso', 'americano', 'cappuccino', 'latte', 'mocha', 'iced'];

export function recipeById(id) {
  return RECIPES[id] || null;
}

export function isTimingStep(stepId) {
  return !!(STEPS[stepId] && STEPS[stepId].timing);
}

export function recipeCost(id) {
  const r = RECIPES[id];
  if (!r) return 0;
  return Object.entries(r.ingredients).reduce((sum, [k, v]) => sum + (INGREDIENTS[k]?.buy || 0) * 0.6 * v, 0);
}
