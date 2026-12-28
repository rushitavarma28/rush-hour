// ---------------------------------------------------------------
// Equipment upgrades
// ---------------------------------------------------------------

export const UPGRADES = {
  grinder: {
    id: 'grinder', name: 'Precision Burr Grinder', price: 140,
    icon: 'up_grinder',
    desc: 'A quieter, more forgiving grinder. Timing zones are wider.',
    effect: 'timingWindow',
    blurb: 'Grind +25% more forgiving.',
  },
  comfy: {
    id: 'comfy', name: 'Cushioned Seating', price: 165,
    icon: 'up_chair',
    desc: 'New seat pads for every chair. Guests wait 25% longer before losing patience.',
    effect: 'patience',
    blurb: '+25% customer patience.',
  },
  sign: {
    id: 'sign', name: 'Hand-Painted Sign', price: 125,
    icon: 'up_sign',
    desc: 'A little neon in the window. Word gets around; more people stop in.',
    effect: 'traffic',
    blurb: '+20% customer traffic.',
  },
  loyalty: {
    id: 'loyalty', name: 'Loyalty Card Stamp', price: 185,
    icon: 'up_stamp',
    desc: 'Buy nine, get one. Regulars feel appreciated and tip more generously.',
    effect: 'tips',
    blurb: '+30% tips.',
  },
  boiler: {
    id: 'boiler', name: 'Dual-Boiler Espresso Machine', price: 280,
    icon: 'up_boiler',
    desc: 'Brew and steam at once, with a steadier hand. Timing windows +40% and drinks sell for 10% more.',
    effect: 'boiler',
    blurb: 'Easier timing · +10% drink price.',
  },
  pastry: {
    id: 'pastry', name: 'Baker\'s Standing Order', price: 210,
    icon: 'up_pastry',
    desc: 'A standing order with the bakery around the corner. Pastries cost 20% less to restock, and the display case earns $8 every morning.',
    effect: 'pastry',
    blurb: '−20% pastry restock · +$8 each day.',
  },
  plants: {
    id: 'plants', name: 'Window Herb Garden', price: 150,
    icon: 'up_plant',
    desc: 'Fresh herbs on the sill. Reputation gains are 25% stronger.',
    effect: 'repGain',
    blurb: '+25% reputation gain.',
  },
};

export const UPGRADE_ORDER = ['grinder', 'comfy', 'sign', 'loyalty', 'boiler', 'pastry', 'plants'];
