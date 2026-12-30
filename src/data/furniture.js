// ---------------------------------------------------------------
// Furniture & décor
// Coordinates in placement data are relative to the sprite's top-left.
// ---------------------------------------------------------------

export const FURNITURE = {
  table_round: {
    id: 'table_round', name: 'Round Oak Table', price: 150, unlockDay: 1,
    desc: 'A well-loved oak table with two chairs. Seats 2 regulars.',
    w: 96, h: 72, sprite: 'table_round', kind: 'seating',
    solid: { x: 26, y: 18, w: 44, h: 34 },
    seats: [{ x: 14, y: 46, facing: 'right' }, { x: 82, y: 46, facing: 'left' }],
    seatBonus: 1.0, depth: 60,
  },
  table_square: {
    id: 'table_square', name: 'Square Café Table', price: 185, unlockDay: 2,
    desc: 'Clean lines, warm walnut. Two seats and room for a notebook.',
    w: 96, h: 74, sprite: 'table_square', kind: 'seating',
    solid: { x: 26, y: 20, w: 44, h: 34 },
    seats: [{ x: 14, y: 48, facing: 'right' }, { x: 82, y: 48, facing: 'left' }],
    seatBonus: 1.0, depth: 60,
  },
  armchair: {
    id: 'armchair', name: 'Sage Armchair', price: 135, unlockDay: 2,
    desc: 'Deep, soft, and a little too easy to fall asleep in. Seats 1.',
    w: 50, h: 48, sprite: 'armchair', kind: 'seating',
    solid: { x: 8, y: 14, w: 34, h: 28 },
    seats: [{ x: 25, y: 42, facing: 'down' }],
    seatBonus: 1.25, patience: 1.15, depth: 40,
  },
  sofa: {
    id: 'sofa', name: 'Long Conversation Sofa', price: 260, unlockDay: 4,
    desc: 'A sage-green sofa for lingering. Seats 2.',
    w: 112, h: 56, sprite: 'sofa', kind: 'seating',
    solid: { x: 6, y: 16, w: 100, h: 32 },
    seats: [{ x: 34, y: 48, facing: 'up' }, { x: 78, y: 48, facing: 'up' }],
    seatBonus: 1.2, patience: 1.2, depth: 46,
  },
  stool: {
    id: 'stool', name: 'Window Stool', price: 55, unlockDay: 1,
    desc: 'A little wooden stool. Quick coffee, quicker goodbye. Seats 1.',
    w: 32, h: 34, sprite: 'stool', kind: 'seating',
    solid: { x: 7, y: 10, w: 18, h: 16 },
    seats: [{ x: 16, y: 32, facing: 'up' }],
    seatBonus: 1, patience: 0.9, depth: 28,
  },
  plant_small: {
    id: 'plant_small', name: 'Little Potted Herb', price: 38, unlockDay: 1,
    desc: 'Rosemary in a terracotta pot. Smells like a good idea.',
    w: 32, h: 40, sprite: 'plant_small', kind: 'decor',
    solid: { x: 9, y: 26, w: 14, h: 10 },
    repAura: 0.04, depth: 36,
  },
  plant_big: {
    id: 'plant_big', name: 'Monstera Corner', price: 72, unlockDay: 1,
    desc: 'A big leafy friend. Makes any corner look intentional.',
    w: 48, h: 64, sprite: 'plant_big', kind: 'decor',
    solid: { x: 12, y: 46, w: 24, h: 14 },
    repAura: 0.06, depth: 58,
  },
  lamp_floor: {
    id: 'lamp_floor', name: 'Amber Floor Lamp', price: 95, unlockDay: 3,
    desc: 'A warm pool of light. Guests linger a little longer.',
    w: 32, h: 64, sprite: 'lamp_floor', kind: 'decor',
    solid: { x: 12, y: 54, w: 8, h: 7 },
    patienceAura: 1.08, depth: 56, glow: true,
  },
  rug_round: {
    id: 'rug_round', name: 'Warm Round Rug', price: 82, unlockDay: 2,
    desc: 'Soft underfoot, quieter under everything. Tips +3%.',
    w: 112, h: 72, sprite: 'rug_round', kind: 'decor',
    solid: null, tipAura: 0.03, walkable: true, depth: 4,
  },
  rug_strip: {
    id: 'rug_strip', name: 'Little Bar Runner', price: 64, unlockDay: 2,
    desc: 'A woven runner with a cheerful stripe. Tips +2%.',
    w: 128, h: 48, sprite: 'rug_strip', kind: 'decor',
    solid: null, tipAura: 0.02, walkable: true, depth: 4,
  },
  painting_easel: {
    id: 'painting_easel', name: 'Leaning Painting', price: 105, unlockDay: 3,
    desc: 'An original from Iris\'s small show. Reputation +4%.',
    w: 48, h: 64, sprite: 'painting_easel', kind: 'decor',
    solid: { x: 10, y: 50, w: 28, h: 10 },
    repAura: 0.04, depth: 58,
  },
  shelf_books: {
    id: 'shelf_books', name: 'Book Nook Shelf', price: 118, unlockDay: 4,
    desc: 'Trade paperbacks, poetry, and one very good cookbook. Reputation +5%.',
    w: 64, h: 80, sprite: 'shelf_books', kind: 'decor',
    solid: { x: 5, y: 58, w: 54, h: 18 },
    repAura: 0.05, depth: 72,
  },
  side_table: {
    id: 'side_table', name: 'Marmalade Side Table', price: 58, unlockDay: 2,
    desc: 'A small table for a cup, a phone, or a very small plant. Tips +2%.',
    w: 48, h: 44, sprite: 'side_table', kind: 'decor',
    solid: { x: 8, y: 16, w: 32, h: 22 },
    tipAura: 0.02, depth: 38,
  },
};

export const FURNITURE_ORDER = [
  'table_round', 'table_square', 'armchair', 'sofa', 'stool',
  'plant_small', 'plant_big', 'lamp_floor', 'painting_easel',
  'rug_round', 'rug_strip', 'shelf_books', 'side_table',
];

export const STARTING_FURNITURE = [
  { uid: 'start_table_1', itemId: 'table_round', x: 120, y: 336 },
  { uid: 'start_table_2', itemId: 'table_round', x: 640, y: 416 },
  { uid: 'start_table_3', itemId: 'table_round', x: 800, y: 312 },
  { uid: 'start_rug_1', itemId: 'rug_round', x: 344, y: 336 },
  { uid: 'start_plant_1', itemId: 'plant_small', x: 64, y: 296 },
  { uid: 'start_plant_2', itemId: 'plant_big', x: 40, y: 444 },
  { uid: 'start_plant_3', itemId: 'plant_big', x: 872, y: 444 },
  { uid: 'start_lamp_1', itemId: 'lamp_floor', x: 240, y: 432 },
  { uid: 'start_painting_1', itemId: 'painting_easel', x: 64, y: 388 },
];

export function furnitureById(id) {
  return FURNITURE[id] || null;
}

// Static objects that furniture may not overlap.
export const FIXED_OBSTACLES = [
  // counter
  { x: 96, y: 224, w: 576, h: 56, label: 'counter' },
  // Counter-top equipment and wall units. These footprints follow the painted
  // solid body of each texture (measured from the alpha bounds at 0.5 scale),
  // not the padded sprite canvas. Counter-top units are clipped at the counter
  // top y=224 so they do not overlap the counter solid below it.
  { x: 102, y: 202, w: 68, h: 22, label: 'prep station' },
  { x: 191, y: 196, w: 74, h: 28, label: 'espresso machine' },
  { x: 292, y: 197, w: 28, h: 27, label: 'grinder' },
  { x: 380, y: 203, w: 69, h: 21, label: 'syrup rack' },
  { x: 508, y: 202, w: 42, h: 22, label: 'register' },
  // The pastry case sticks out past the counter's right end, so it keeps its
  // full visible height (its lower sliver past x=672 is not covered by the counter).
  { x: 560, y: 183, w: 120, h: 60, label: 'pastry case' },
  { x: 736, y: 112, w: 48, h: 91, label: 'fridge' },
  { x: 819, y: 104, w: 106, h: 61, label: 'pantry' },
  // right-wall bakery sideboard / cake display. It is painted directly into the
  // room background (drawSideboard in roomArt.js: art x=350..470, y≈120..150),
  // so it has no furniture sprite of its own. Without this footprint the player
  // walks straight through the cake stand and into the staff area behind it.
  // Bounds match the visible top slab/body/legs in screen space: x 694..946,
  // y 241..301.
  { x: 694, y: 241, w: 252, h: 60, label: 'bakery display' },
  // Wall-hung trailing plants are background decor, not floor furniture. Keep
  // only their visible leaf-canopy footprint (top corners) so they never
  // squeeze the walkway around the counter ends.
  { x: 8, y: 96, w: 34, h: 40, label: 'bar plant' },
  { x: 914, y: 96, w: 34, h: 42, label: 'bar shelf plant' },
  // The brass light switch is mounted on the counter-front wall at x≈346..373,
  // y≈236..273. The counter solid blocks it from the customer side; this wall
  // pier seals the staff-side approach directly behind/above the fixture so the
  // player cannot stand inside the wall or under the switch from any direction,
  // while the staff passage stays open behind/above it.
  { x: 336, y: 184, w: 48, h: 40, label: 'light switch wall' },
  // Corner pedal bin (painted at x=112..156, y=412..466). Kept clear of
  // furniture placement and physically solid from all sides.
  { x: 117, y: 421, w: 33, h: 40, label: 'trash bin' },
];

export const PLACEMENT_ZONE = { x: 24, y: 300, w: 912, h: 206 };
export const DOOR_KEEPOUT = { x: 400, y: 432, w: 160, h: 78 };
