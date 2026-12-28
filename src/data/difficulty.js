// ---------------------------------------------------------------
// Day plans. Each day gets busier and more varied without simply
// cranking spawn rates: more guests, fuller tables, rush windows,
// dessert sides, special requests and timed events.
// ---------------------------------------------------------------

const BASE_AGENDA_DAY_1 = {
  title: 'A soft opening',
  blurb: 'A calm first day for the basics: take orders, make drinks, learn the pastry case.',
  maxCustomers: 3,
  maxWaiters: 2,
  spawn: { morning: 30000, afternoon: 27000, evening: 30000 },
  regularChance: 0.82,
  patienceScale: 1.14,
  dessertChance: 0.18,
  addonChance: 0,
  maxAddons: 0,
  addonPool: [],
  rush: [],
  events: [
    { at: 690, text: 'Noon next door. A couple of faces drift in for lunch.' },
    { at: 1080, text: 'The afternoon softens. Evening regulars start to wander in.' },
  ],
};

const BASE_AGENDA_DAY_2 = {
  title: 'New faces, new flavours',
  blurb: 'More tables fill up, new pastries arrive at the case, and guests start asking for tweaks.',
  maxCustomers: 4,
  maxWaiters: 3,
  spawn: { morning: 24000, afternoon: 20000, evening: 24000 },
  regularChance: 0.85,
  patienceScale: 1.02,
  dessertChance: 0.36,
  addonChance: 0.16,
  maxAddons: 1,
  addonPool: ['beans', 'cinnamon', 'cream', 'chocolate'],
  rush: [
    { from: 780, to: 870, spawnMul: 0.74, label: 'the lunch hour' },
  ],
  events: [
    { at: 600, text: 'A delivery van stops outside. The bakery brought fresh pastries.' },
    { at: 1020, text: 'Dusk settles over the café. Switch on the lamps as the evening crowd trickles in.' },
  ],
};

const BASE_AGENDA_DAY_3 = {
  title: 'The real rush',
  blurb: 'A true rush hour: overlapping orders, fuller tables, impatient guests and special requests.',
  maxCustomers: 6,
  maxWaiters: 4,
  spawn: { morning: 17000, afternoon: 14000, evening: 17000 },
  regularChance: 0.86,
  patienceScale: 0.94,
  dessertChance: 0.5,
  addonChance: 0.34,
  maxAddons: 1,
  addonPool: ['beans', 'cinnamon', 'cream', 'chocolate', 'vanilla', 'hazelnut'],
  rush: [
    { from: 450, to: 540, spawnMul: 0.62, maxBonus: 1, label: 'the morning coffee rush' },
    { from: 750, to: 870, spawnMul: 0.58, maxBonus: 1, label: 'the lunch rush' },
    { from: 1110, to: 1200, spawnMul: 0.66, maxBonus: 1, label: 'the evening rush' },
  ],
  events: [
    { at: 430, text: 'Morning rush! The office crowd is on its way.' },
    { at: 730, text: 'The lunch bell rings. Expect the room to fill quickly.' },
  ],
};

const BASE_AGENDA_DAY_4 = {
  title: 'A full house',
  blurb: 'Regulars bring friends. Some orders come with two special requests, and the tables stay busy.',
  maxCustomers: 6,
  maxWaiters: 4,
  spawn: { morning: 15000, afternoon: 12500, evening: 15000 },
  regularChance: 0.87,
  patienceScale: 0.9,
  dessertChance: 0.55,
  addonChance: 0.44,
  maxAddons: 2,
  addonPool: ['beans', 'cinnamon', 'cream', 'chocolate', 'vanilla', 'hazelnut', 'oatmilk'],
  rush: [
    { from: 450, to: 555, spawnMul: 0.6, maxBonus: 1, label: 'the morning coffee rush' },
    { from: 750, to: 885, spawnMul: 0.56, maxBonus: 2, label: 'the lunch rush' },
    { from: 1110, to: 1215, spawnMul: 0.62, maxBonus: 1, label: 'the evening rush' },
  ],
  events: [
    { at: 600, text: 'The book club has claimed the long table. They are a thirsty bunch.' },
    { at: 1020, text: 'Theatre lets out at nine. Expect a stylish wave of guests.' },
  ],
};

const BASE_AGENDA_DAY_5 = {
  title: 'The neighbourhood café',
  blurb: 'Word has spread. The room runs hot all day, with new desserts and every syrup in play.',
  maxCustomers: 7,
  maxWaiters: 5,
  spawn: { morning: 13500, afternoon: 11000, evening: 13500 },
  regularChance: 0.86,
  patienceScale: 0.86,
  dessertChance: 0.6,
  addonChance: 0.52,
  maxAddons: 2,
  addonPool: ['beans', 'cinnamon', 'cream', 'chocolate', 'vanilla', 'hazelnut', 'oatmilk', 'almondmilk'],
  rush: [
    { from: 450, to: 570, spawnMul: 0.56, maxBonus: 1, label: 'the morning coffee rush' },
    { from: 750, to: 900, spawnMul: 0.52, maxBonus: 2, label: 'the lunch rush' },
    { from: 1110, to: 1230, spawnMul: 0.56, maxBonus: 2, label: 'the evening rush' },
  ],
  events: [
    { at: 570, text: 'A tour group peers through the window. They look parched.' },
    { at: 1000, text: 'The evening regulars are arriving early tonight.' },
  ],
};

const BASE_AGENDA_DAY_6 = {
  title: 'Rush hour, every hour',
  blurb: 'The café is a local institution now. Every rush is longer, every table is precious.',
  maxCustomers: 8,
  maxWaiters: 5,
  spawn: { morning: 12500, afternoon: 10200, evening: 12500 },
  regularChance: 0.86,
  patienceScale: 0.84,
  dessertChance: 0.62,
  addonChance: 0.56,
  maxAddons: 2,
  addonPool: ['beans', 'cinnamon', 'cream', 'chocolate', 'vanilla', 'hazelnut', 'oatmilk', 'almondmilk'],
  rush: [
    { from: 450, to: 585, spawnMul: 0.52, maxBonus: 1, label: 'the morning coffee rush' },
    { from: 750, to: 915, spawnMul: 0.48, maxBonus: 2, label: 'the lunch rush' },
    { from: 1110, to: 1245, spawnMul: 0.52, maxBonus: 2, label: 'the evening rush' },
  ],
  events: [
    { at: 600, text: 'A food writer just sat down by the window. No pressure.' },
    { at: 1020, text: 'The whole street seems to be heading this way.' },
  ],
};

const PLANS = {
  1: BASE_AGENDA_DAY_1,
  2: BASE_AGENDA_DAY_2,
  3: BASE_AGENDA_DAY_3,
  4: BASE_AGENDA_DAY_4,
  5: BASE_AGENDA_DAY_5,
  6: BASE_AGENDA_DAY_6,
};

export const MAX_PLAN_DAY = 6;

export function planForDay(day) {
  const n = Math.max(1, Math.floor(Number(day) || 1));
  const base = PLANS[Math.min(MAX_PLAN_DAY, n)];
  if (n <= MAX_PLAN_DAY) return { ...base, day: n };
  // Day 7+: keep escalating gently rather than exploding.
  const extra = Math.min(6, n - MAX_PLAN_DAY);
  const spawnScale = Math.max(0.78, 1 - extra * 0.04);
  return {
    ...base,
    day: n,
    title: extra < 2 ? 'Rush hour, every hour' : 'The long rush',
    blurb: 'The café is a neighbourhood fixture. Keep the cups moving and the case full.',
    spawn: {
      morning: base.spawn.morning * spawnScale,
      afternoon: base.spawn.afternoon * spawnScale,
      evening: base.spawn.evening * spawnScale,
    },
    patienceScale: Math.max(0.78, base.patienceScale - extra * 0.01),
    addonChance: Math.min(0.68, base.addonChance + extra * 0.02),
    dessertChance: Math.min(0.68, base.dessertChance + extra * 0.01),
  };
}

export function rushAt(plan, minutes) {
  if (!plan?.rush?.length) return null;
  return plan.rush.find((r) => minutes >= r.from && minutes < r.to) || null;
}
