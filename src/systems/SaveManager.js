import {
  STARTING_RECIPES, RECIPES, RECIPE_ORDER, INGREDIENT_ORDER, STARTING_INVENTORY,
  DESSERT_ORDER, DESSERTS, STARTING_DESSERT_STOCK, ADDON_ORDER,
} from '../data/recipes.js';
import { STARTING_FURNITURE, FURNITURE } from '../data/furniture.js';
import { RECURRING_ORDER } from '../data/customers.js';
import { trayLimitForDay } from './CoffeeMaker.js';

export const SAVE_KEY = 'rushhour_save_v1';
export const SETTINGS_KEY = 'rushhour_settings_v1';
export const SAVE_VERSION = 1;

export function freshDaily() {
  return {
    revenue: 0,
    tips: 0,
    expenses: 0,
    served: 0,
    correct: 0,
    incorrect: 0,
    lost: 0,
    drinks: 0,
    dessertsSold: 0,
    specialsOffered: 0,
    specialsFulfilled: 0,
    reputationStart: 50,
    purchases: [],
    storyBeats: [],
    unlocks: [],
    rentCharged: false,
  };
}

export function makeDefaultState() {
  const relationships = {};
  for (const id of RECURRING_ORDER) {
    relationships[id] = { points: 0, stage: 0, met: false, visits: 0, lastDay: 0 };
  }
  return {
    version: SAVE_VERSION,
    createdAt: Date.now(),
    savedAt: 0,
    day: 1,
    time: 7 * 60,
    money: 65,
    reputation: 50,
    lightsOn: false,
    inventory: { ...STARTING_INVENTORY },
    desserts: { ...STARTING_DESSERT_STOCK },
    unlockedRecipes: [...STARTING_RECIPES],
    upgrades: {},
    furniture: STARTING_FURNITURE.map((f) => ({ ...f })),
    storage: {},
    tray: [],
    relationships,
    storyFlags: {},
    settings: { music: true, sfx: true, musicVolume: 0.55, sfxVolume: 0.8 },
    daily: freshDaily(),
    stats: {
      daysPlayed: 0,
      customersServed: 0,
      perfectDrinks: 0,
      drinksMade: 0,
      dessertsSold: 0,
      specialsFulfilled: 0,
      lifetimeEarnings: 0,
      regularsMet: 0,
    },
    tutorial: { servedOne: false, madeCoffee: false, stepped: false, openedShop: false },
  };
}

function num(v, fallback, min = -Infinity, max = Infinity) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function bool(v, fallback) {
  return typeof v === 'boolean' ? v : fallback;
}

// Special-request extras carried on a finished drink. Kept as a small,
// deduplicated list of known addon ids so old or broken saves stay sane.
export function validateAddons(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const id of list) {
    if (ADDON_ORDER.includes(id) && !out.includes(id) && out.length < 4) out.push(id);
  }
  return out;
}

// Merge a loaded save with defaults, validating as we go so a corrupted or
// older save can never crash the game.
export function validateState(raw) {
  const def = makeDefaultState();
  if (!raw || typeof raw !== 'object') return null;
  if (!Number.isFinite(Number(raw.day)) || !Number.isFinite(Number(raw.money))) return null;

  const s = { ...def };
  s.version = SAVE_VERSION;
  s.createdAt = num(raw.createdAt, def.createdAt);
  s.savedAt = num(raw.savedAt, 0);
  s.day = Math.floor(num(raw.day, 1, 1, 9999));
  s.time = num(raw.time, 420, 0, 1439);
  s.money = num(raw.money, def.money, -999, 999999);
  s.reputation = num(raw.reputation, 50, 0, 100);
  // The café lamps can only ever be on during the evening.
  s.lightsOn = bool(raw.lightsOn, false) && s.time >= 17 * 60;

  s.inventory = { ...def.inventory };
  if (raw.inventory && typeof raw.inventory === 'object') {
    for (const k of INGREDIENT_ORDER) {
      const v = Number(raw.inventory[k]);
      s.inventory[k] = Number.isFinite(v) ? Math.floor(Math.max(0, Math.min(999, v))) : def.inventory[k];
    }
  }
  s.desserts = { ...def.desserts };
  if (raw.desserts && typeof raw.desserts === 'object') {
    for (const k of DESSERT_ORDER) {
      const v = Number(raw.desserts[k]);
      s.desserts[k] = Number.isFinite(v) ? Math.floor(Math.max(0, Math.min(999, v))) : def.desserts[k];
    }
  }

  const validRecipes = new Set(RECIPE_ORDER);
  s.unlockedRecipes = Array.isArray(raw.unlockedRecipes)
    ? [...new Set(raw.unlockedRecipes.filter((id) => validRecipes.has(id)))]
    : [...def.unlockedRecipes];
  for (const r of STARTING_RECIPES) if (!s.unlockedRecipes.includes(r)) s.unlockedRecipes.push(r);

  s.upgrades = {};
  if (raw.upgrades && typeof raw.upgrades === 'object') {
    for (const [k, v] of Object.entries(raw.upgrades)) {
      if (v === true) s.upgrades[k] = true;
    }
  }

  s.furniture = [];
  if (Array.isArray(raw.furniture)) {
    const seen = new Set();
    for (const f of raw.furniture) {
      if (!f || !FURNITURE[f.itemId] || typeof f.uid !== 'string' || seen.has(f.uid)) continue;
      const x = num(f.x, NaN), y = num(f.y, NaN);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      if (x < -200 || x > 1200 || y < -200 || y > 700) continue;
      seen.add(f.uid);
      s.furniture.push({ uid: f.uid, itemId: f.itemId, x, y });
    }
  } else {
    s.furniture = STARTING_FURNITURE.map((f) => ({ ...f }));
  }

  s.tray = [];
  if (Array.isArray(raw.tray)) {
    const maxItems = trayLimitForDay(s.day) + (s.upgrades.boiler ? 1 : 0);
    for (const d of raw.tray) {
      if (s.tray.length >= maxItems) break;
      if (!d || typeof d !== 'object') continue;
      const uid = typeof d.uid === 'string' && d.uid ? d.uid : `item_${Math.random().toString(36).slice(2)}`;
      const madeDay = num(d.madeDay, 1, 1, 9999);
      if (d.type === 'pastry') {
        if (!DESSERTS[d.dessertId]) continue;
        if (s.tray.some((it) => it.uid === uid)) continue;
        s.tray.push({ type: 'pastry', uid, dessertId: d.dessertId, madeDay });
        continue;
      }
      if (d.type === 'extrashot') {
        if (s.tray.some((it) => it.uid === uid)) continue;
        s.tray.push({
          type: 'extrashot',
          uid,
          quality: num(d.quality, 60, 0, 100),
          madeDay,
        });
        continue;
      }
      // Legacy and current main drinks.
      if (!RECIPES[d.recipeId]) continue;
      if (s.tray.some((it) => it.uid === uid)) continue;
      const rawAddons = validateAddons(d.addons);
      // Older saves folded a requested extra shot into the drink's addons.
      // Split it back out into its own cup so the physical model stays true.
      const hadBeans = rawAddons.includes('beans');
      const addons = rawAddons.filter((a) => a !== 'beans');
      s.tray.push({
        type: 'drink',
        uid,
        recipeId: d.recipeId,
        quality: num(d.quality, 60, 0, 100),
        madeDay,
        addons,
      });
      if (hadBeans && s.tray.length < maxItems) {
        s.tray.push({
          type: 'extrashot',
          uid: `s_legacy_${uid}`,
          quality: num(d.quality, 60, 0, 100),
          madeDay,
        });
      }
    }
  }

  s.storage = {};
  if (raw.storage && typeof raw.storage === 'object') {
    for (const [k, v] of Object.entries(raw.storage)) {
      if (!FURNITURE[k]) continue;
      const n = Math.floor(num(v, 0, 0, 99));
      if (n > 0) s.storage[k] = n;
    }
  }

  s.relationships = { ...def.relationships };
  if (raw.relationships && typeof raw.relationships === 'object') {
    for (const id of RECURRING_ORDER) {
      const r = raw.relationships[id];
      if (!r || typeof r !== 'object') continue;
      s.relationships[id] = {
        points: Math.floor(num(r.points, 0, 0, 999)),
        stage: Math.floor(num(r.stage, 0, 0, 12)),
        met: bool(r.met, false),
        visits: Math.floor(num(r.visits, 0, 0, 9999)),
        lastDay: Math.floor(num(r.lastDay, 0, 0, 9999)),
      };
    }
  }

  s.storyFlags = {};
  if (raw.storyFlags && typeof raw.storyFlags === 'object') {
    for (const [k, v] of Object.entries(raw.storyFlags)) {
      if (v === true || typeof v === 'string' || typeof v === 'number') s.storyFlags[k] = v;
    }
  }

  s.settings = {
    music: bool(raw.settings?.music, true),
    sfx: bool(raw.settings?.sfx, true),
    musicVolume: num(raw.settings?.musicVolume, 0.55, 0, 1),
    sfxVolume: num(raw.settings?.sfxVolume, 0.8, 0, 1),
  };

  s.daily = { ...def.daily };
  if (raw.daily && typeof raw.daily === 'object') {
    for (const k of ['revenue', 'tips', 'expenses', 'served', 'correct', 'incorrect', 'lost', 'drinks', 'dessertsSold', 'specialsOffered', 'specialsFulfilled', 'reputationStart']) {
      s.daily[k] = num(raw.daily[k], def.daily[k], 0, 999999);
    }
    s.daily.purchases = Array.isArray(raw.daily.purchases) ? raw.daily.purchases.slice(0, 100) : [];
    s.daily.storyBeats = Array.isArray(raw.daily.storyBeats) ? raw.daily.storyBeats.slice(0, 50) : [];
    s.daily.unlocks = Array.isArray(raw.daily.unlocks) ? raw.daily.unlocks.slice(0, 50) : [];
    s.daily.rentCharged = bool(raw.daily.rentCharged, false);
  }

  s.stats = { ...def.stats };
  if (raw.stats && typeof raw.stats === 'object') {
    for (const k of Object.keys(def.stats)) s.stats[k] = Math.floor(num(raw.stats[k], def.stats[k], 0, 99999999));
  }

  s.tutorial = { ...def.tutorial };
  if (raw.tutorial && typeof raw.tutorial === 'object') {
    for (const k of Object.keys(def.tutorial)) s.tutorial[k] = bool(raw.tutorial[k], def.tutorial[k]);
  }

  return s;
}

export function hasSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    // A save that cannot be validated should behave like no save at all.
    return !!validateState(JSON.parse(raw));
  } catch {
    return false;
  }
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return validateState(JSON.parse(raw));
  } catch (err) {
    console.warn('[Rush Hour] Could not read save:', err);
    return null;
  }
}

export function readSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && typeof s === 'object') {
        return {
          music: bool(s.music, true),
          sfx: bool(s.sfx, true),
          musicVolume: num(s.musicVolume, 0.55, 0, 1),
          sfxVolume: num(s.sfxVolume, 0.8, 0, 1),
        };
      }
    }
  } catch {
    /* ignore */
  }
  const loaded = loadSave();
  return loaded?.settings || makeDefaultState().settings;
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}

export function writeSave(state) {
  try {
    state.savedAt = Date.now();
    const payload = JSON.stringify(state);
    localStorage.setItem(SAVE_KEY, payload);
    return true;
  } catch (err) {
    console.warn('[Rush Hour] Could not write save:', err);
    return false;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}

export function ensureRecipeUnlocks(state) {
  const newlyUnlocked = [];
  for (const id of RECIPE_ORDER) {
    if (state.unlockedRecipes.includes(id)) continue;
    const recipe = RECIPES[id];
    if (!recipe?.unlock) continue;
    const { day = 1, rep = 0 } = recipe.unlock;
    if (state.day >= day && state.reputation >= rep) {
      state.unlockedRecipes.push(id);
      newlyUnlocked.push(recipe.name);
    }
  }
  return newlyUnlocked;
}

export function resetDaily(state) {
  state.daily = freshDaily();
  state.daily.reputationStart = state.reputation;
}

export function money(n) {
  return `$${Number(n).toFixed(n % 1 === 0 ? 0 : 2)}`;
}
