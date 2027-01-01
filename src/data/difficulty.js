// ---------------------------------------------------------------
// Day plans. Difficulty is derived from smooth, continuous curves
// instead of hand-tuned per-day jumps: each day shortens arrival
// intervals a little, raises the guest cap gradually, lowers patience
// gently, and grows the rush windows. The curves approach a hearty,
// hectic long-term pace without any sudden spikes along the way.
// ---------------------------------------------------------------

const DAY_META = {
  1: {
    title: 'A soft opening',
    blurb: 'A calm first day for the basics: take orders, make drinks, learn the pastry case.',
    events: [
      { at: 690, text: 'Noon next door. A couple of faces drift in for lunch.' },
      { at: 1080, text: 'The afternoon softens. Evening regulars start to wander in.' },
    ],
  },
  2: {
    title: 'New faces, new flavours',
    blurb: 'A few more tables fill up, new pastries arrive in the case, and guests start asking for little tweaks.',
    events: [
      { at: 600, text: 'A delivery van stops outside. The bakery brought fresh pastries.' },
      { at: 1020, text: 'Dusk settles over the café. Switch on the lamps as the evening crowd trickles in.' },
    ],
  },
  3: {
    title: 'Finding the rhythm',
    blurb: 'The lunch peak lengthens a little, the regulars feel more familiar, and the room settles into a steady rhythm.',
    events: [
      { at: 730, text: 'The lunch bell rings. A gentle lunch peak is on its way.' },
      { at: 1080, text: 'Evening settles in. The lamps are by the counter when you need them.' },
    ],
  },
  4: {
    title: 'A full house',
    blurb: 'Every table can fill now. A light morning crowd joins a longer lunch rush, and a few orders ask for two tweaks.',
    events: [
      { at: 430, text: 'The early office crowd is starting to file in.' },
      { at: 600, text: 'The book club has claimed the long table. They are a thirsty bunch.' },
      { at: 730, text: 'The lunch bell rings. Expect the room to fill steadily.' },
    ],
  },
  5: {
    title: 'The neighbourhood café',
    blurb: 'Word is spreading. The morning and evening peaks arrive, and the lunch rush stretches on.',
    events: [
      { at: 570, text: 'A tour group peers through the window. They look parched.' },
      { at: 1000, text: 'The evening regulars are arriving early tonight.' },
    ],
  },
  6: {
    title: 'A steady hum',
    blurb: 'The room runs warm from open to close, with all three peaks finding their feet.',
    events: [
      { at: 600, text: 'A food writer just sat down by the window. No pressure.' },
      { at: 1020, text: 'The whole street seems to be heading this way.' },
    ],
  },
};

// Once the opening week is done, keep escalating smoothly under fresh
// chapter headings instead of freezing at a fixed difficulty.
const LATE_CHAPTERS = [
  { from: 7, title: 'The neighbourhood café', blurb: 'More familiar faces, longer peaks, and nearly every seat in play.' },
  { from: 11, title: 'Word keeps spreading', blurb: 'The café has found its crowd. Rushes last longer and the counter stays lively.' },
  { from: 16, title: 'A well-oiled rush', blurb: 'Three busy peaks, quick orders and a full room — the good kind of hectic.' },
  { from: 25, title: 'Rush hour, every hour', blurb: 'The café is a local institution now. Every table is precious and the pace is relentless.' },
];

export const MAX_PLAN_DAY = 6;

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const approach = (u, tau) => 1 - Math.exp(-Math.max(0, u) / tau);
const round2 = (v) => Math.round(v * 100) / 100;
const round3 = (v) => Math.round(v * 1000) / 1000;

function addonPoolForDay(day) {
  if (day < 2) return [];
  const pool = ['beans', 'cinnamon', 'cream', 'chocolate'];
  if (day >= 3) pool.push('vanilla', 'hazelnut');
  if (day >= 4) pool.push('oatmilk');
  if (day >= 5) pool.push('almondmilk');
  return pool;
}

// Rush windows grow in duration and intensity, and unlock their extra
// capacity bonus on days where the regular guest cap is holding steady,
// so the effective lunch-rush capacity rises by at most one guest a day.
function buildRushes(day, slow) {
  if (day < 2) return [];
  const rushes = [];

  // Lunch: the first and steadiest peak, present from day 2.
  const lunchGrowth = approach(day - 2, 8);
  const lunchStart = Math.round(780 - 30 * clamp01((day - 2) / 4));
  const lunchDuration = Math.round(90 + 105 * lunchGrowth);
  rushes.push({
    from: lunchStart,
    to: lunchStart + lunchDuration,
    spawnMul: round2(0.78 - 0.34 * slow),
    maxBonus: day >= 13 ? 2 : day >= 7 ? 1 : 0,
    label: 'the lunch rush',
  });

  // Morning: a gentle extra peak from day 4 that builds slowly.
  if (day >= 4) {
    const m = approach(day - 3, 8);
    const duration = Math.round(20 + 130 * m);
    rushes.push({
      from: 450,
      to: 450 + duration,
      spawnMul: round2(0.94 - 0.46 * m),
      maxBonus: day >= 16 ? 2 : day >= 10 ? 1 : 0,
      label: 'the morning coffee rush',
    });
  }

  // Evening: arrives on day 5 and grows the same way.
  if (day >= 5) {
    const e = approach(day - 4, 8);
    const duration = Math.round(20 + 130 * e);
    rushes.push({
      from: 1110,
      to: 1110 + duration,
      spawnMul: round2(0.94 - 0.46 * e),
      maxBonus: day >= 18 ? 2 : day >= 12 ? 1 : 0,
      label: 'the evening rush',
    });
  }

  return rushes.sort((a, b) => a.from - b.from);
}

export function planForDay(day) {
  const n = Math.max(1, Math.floor(Number(day) || 1));
  const u = n - 1;
  // Two smooth saturating curves: `slow` shapes capacity/patience/order
  // complexity over the long game, `pace` shapes arrival intervals.
  const slow = approach(u, 10);
  const pace = approach(u, 7);
  const spawnFactor = 1 - 0.72 * pace;

  let meta = DAY_META[n];
  if (!meta) {
    let chapter = LATE_CHAPTERS[0];
    for (const c of LATE_CHAPTERS) {
      if (n >= c.from) chapter = c;
    }
    meta = { ...chapter, events: DAY_META[6].events };
  }

  const addonChance = n < 2 ? 0 : Math.min(0.64, 0.16 + 0.48 * approach(n - 2, 8));
  const doubleAddonChance = n < 4 ? 0 : Math.min(0.3, 0.08 + 0.22 * approach(n - 4, 10));

  return {
    day: n,
    title: meta.title,
    blurb: meta.blurb,
    events: meta.events,
    // Capacity climbs one guest at a time, then levels off at a busy house.
    maxCustomers: Math.min(15, Math.round(3 + 12 * slow)),
    maxWaiters: Math.min(5, 2 + Math.ceil(3 * slow - 1e-9)),
    spawn: {
      morning: Math.round(30000 * spawnFactor),
      afternoon: Math.round(27000 * spawnFactor),
      evening: Math.round(30000 * spawnFactor),
    },
    minSpawnDelay: Math.round(6500 - 3600 * pace),
    regularChance: round3(0.82 + 0.03 * slow),
    patienceScale: round3(1.14 - 0.38 * approach(u, 12)),
    dessertChance: round3(0.18 + 0.44 * approach(u, 6)),
    addonChance: round3(addonChance),
    maxAddons: n < 2 ? 0 : n < 4 ? 1 : 2,
    doubleAddonChance: round3(doubleAddonChance),
    addonPool: addonPoolForDay(n),
    rush: buildRushes(n, slow),
  };
}

export function rushAt(plan, minutes) {
  if (!plan?.rush?.length) return null;
  return plan.rush.find((r) => minutes >= r.from && minutes < r.to) || null;
}
