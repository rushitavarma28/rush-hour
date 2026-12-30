import {
  RECIPES, INGREDIENTS, INGREDIENT_ORDER, DESSERTS, ADDONS, isTimingStep,
} from '../data/recipes.js';
import { bus } from '../game/EventBus.js';

// Tray capacity grows with the café: early days are snug, later days roomier.
// The dual-boiler upgrade adds one more slot on top.
//   Day 1: 2 slots · Day 2: 3 · Day 3: 4 · Day 4+: 5 (+1 with the boiler)
export function trayLimitForDay(day) {
  const d = Math.max(1, Math.floor(Number(day) || 1));
  if (d <= 1) return 2;
  if (d === 2) return 3;
  if (d === 3) return 4;
  return 5;
}

// One physical item on the tray. Every entry takes a single slot:
//  - a main drink (type 'drink' or legacy entries without a type)
//  - a separate extra-shot espresso cup (type 'extrashot')
//  - a pastry carried from the display case (type 'pastry')
export function trayItemType(item) {
  if (!item) return 'drink';
  if (item.type === 'pastry' || item.type === 'extrashot') return item.type;
  return 'drink';
}

export function trayItemName(item) {
  if (!item) return 'Item';
  const type = trayItemType(item);
  if (type === 'pastry') return DESSERTS[item.dessertId]?.name || 'Pastry';
  if (type === 'extrashot') return 'Extra shot cup';
  const base = RECIPES[item.recipeId]?.name || 'Drink';
  const addons = (item.addons || []).map((a) => ADDONS[a]?.short || ADDONS[a]?.label || a);
  return addons.length ? `${base} + ${addons.join(' + ')}` : base;
}

export function trayItemDetail(item) {
  if (!item) return '';
  const type = trayItemType(item);
  if (type === 'pastry') return `${trayItemName(item)} · carried from the pastry case`;
  if (type === 'extrashot') return 'Extra shot in its own espresso cup · serve alongside the drink';
  return `${trayItemName(item)} · ${Math.round(item.quality ?? 0)}% quality`;
}

export class CoffeeMaker {
  constructor(app) {
    this.app = app;
    this.uid = 0;
  }

  get state() {
    return this.app.state;
  }

  getTray() {
    return this.state.tray || [];
  }

  trayLimit() {
    return trayLimitForDay(this.state.day) + (this.state.upgrades.boiler ? 1 : 0);
  }

  trayCount() {
    return this.getTray().length;
  }

  trayFree() {
    return Math.max(0, this.trayLimit() - this.trayCount());
  }

  canFit(additional = 1) {
    return this.trayCount() + Math.max(0, additional) <= this.trayLimit();
  }

  fullReason() {
    return `Your tray is full (${this.trayCount()}/${this.trayLimit()}). Serve a guest or take something to the bin first.`;
  }

  // How many physical slots a brew will take: the main drink plus one little
  // espresso cup for every extra shot of beans poured above the recipe.
  neededSlots(recipeId, selected = {}) {
    const requiredBeans = RECIPES[recipeId]?.ingredients?.beans || 0;
    const extra = Math.max(0, (selected?.beans || 0) - requiredBeans);
    return 1 + extra;
  }

  nextUid(prefix = 'd') {
    return `${prefix}${Date.now()}_${++this.uid}`;
  }

  stock(id) {
    return this.state.inventory[id] || 0;
  }

  canMake(recipeId) {
    const r = RECIPES[recipeId];
    if (!r) return { ok: false, reason: 'Unknown recipe' };
    if (!this.state.unlockedRecipes.includes(recipeId)) return { ok: false, reason: 'Recipe not unlocked' };
    if (this.getTray().length >= this.trayLimit()) return { ok: false, reason: this.fullReason() };
    for (const [ing, qty] of Object.entries(r.ingredients)) {
      if (this.stock(ing) < qty) return { ok: false, reason: `Not enough ${INGREDIENTS[ing].name.toLowerCase()}` };
    }
    return { ok: true };
  }

  canAddIngredient(id, selected) {
    const owned = this.stock(id);
    return (selected[id] || 0) < owned;
  }

  // selected: counts of each ingredient chosen by the player
  // timings: array of needle accuracy (0..1) for each timing step, in order
  // opts.requestedAddons: special requests on the order being made (extras
  //   that fulfil a request are not penalised as mistakes)
  finish(recipeId, selected, timings, opts = {}) {
    const recipe = RECIPES[recipeId];
    if (!recipe) return { ok: false, reason: 'Unknown recipe' };
    const can = this.canMake(recipeId);
    if (!can.ok) return can;

    // requirements must be met
    for (const [ing, qty] of Object.entries(recipe.ingredients)) {
      if ((selected[ing] || 0) < qty) {
        return { ok: false, reason: `Missing ${INGREDIENTS[ing].name.toLowerCase()}` };
      }
      if (this.stock(ing) < (selected[ing] || 0)) {
        return { ok: false, reason: `Not enough ${INGREDIENTS[ing].name.toLowerCase()}` };
      }
    }

    // Any coffee beans above the recipe amount become a separate espresso
    // shot in its own little cup, so the drink + cup take two tray slots.
    const extraShotCount = Math.max(0, (selected.beans || 0) - (recipe.ingredients.beans || 0));
    const slotsNeeded = 1 + extraShotCount;
    if (!this.canFit(slotsNeeded)) {
      const free = this.trayFree();
      return {
        ok: false,
        reason: extraShotCount > 0
          ? `A drink plus ${extraShotCount} separate extra-shot cup${extraShotCount > 1 ? 's' : ''} needs ${slotsNeeded} tray slots — only ${free} free (${this.trayCount()}/${this.trayLimit()}). Serve or bin something first.`
          : this.fullReason(),
      };
    }

    const requested = [...new Set(Array.isArray(opts.requestedAddons) ? opts.requestedAddons : [])]
      .filter((id) => !!ADDONS[id]);

    let extras = 0;
    const addons = [];
    for (const [ing, qty] of Object.entries(selected)) {
      const required = recipe.ingredients[ing] || 0;
      const over = Math.max(0, (qty || 0) - required);
      if (!over) continue;
      const wanted = requested.filter((a) => a === ing).length;
      extras += Math.max(0, over - wanted);
      // Extra beans are served in a separate cup (handled above); every other
      // requested modification is folded into the single main drink.
      if (ing !== 'beans' && ADDONS[ing] && over > 0 && !addons.includes(ing)) addons.push(ing);
    }

    const timingSteps = recipe.steps.filter((s) => isTimingStep(s)).length;
    const counted = timings.slice(0, Math.max(1, timingSteps));
    const avgTiming = counted.length
      ? counted.reduce((sum, t) => sum + (1 - Math.max(0, Math.min(1, t))), 0) / counted.length
      : 0;
    let quality = 100 - avgTiming * 34 - extras * 8;
    quality = Math.round(Math.max(25, Math.min(100, quality)));

    // consume everything selected
    for (const ing of INGREDIENT_ORDER) {
      const qty = selected[ing] || 0;
      if (qty > 0) this.state.inventory[ing] = Math.max(0, this.stock(ing) - qty);
    }

    const madeDay = this.state.day;
    const drink = {
      type: 'drink',
      uid: this.nextUid('d'),
      recipeId,
      quality,
      madeDay,
      addons,
    };
    this.state.tray.push(drink);

    const extraShots = [];
    for (let i = 0; i < extraShotCount; i++) {
      const shot = {
        type: 'extrashot',
        uid: this.nextUid('s'),
        quality,
        madeDay,
      };
      this.state.tray.push(shot);
      extraShots.push(shot);
    }

    this.state.daily.drinks += 1;
    this.state.stats.drinksMade += 1;
    this.app.audio.play('success', 0.35);
    this.app.save?.();
    bus.emit('tray:changed', this.getTray());
    this.app.ui.refreshHud?.();

    const hasExtraShot = extraShots.length > 0;
    const requestMet = requested.filter((a) => (a === 'beans' ? hasExtraShot : addons.includes(a)));
    const requestMissed = requested.filter((a) => !requestMet.includes(a));
    return {
      ok: true,
      drink,
      extraShots,
      slotsUsed: slotsNeeded,
      quality,
      extras,
      avgTiming,
      requestMet,
      requestMissed,
    };
  }

  // Find a tray drink matching the recipe and every requested addon. An
  // "extra shot" request is fulfilled by a separate espresso cup travelling
  // alongside the main drink, so both must be on the tray.
  findDrinkFor(recipeId, addons = []) {
    const raw = (Array.isArray(addons) ? addons : addons ? [addons] : []).filter(Boolean);
    const needExtraShot = raw.includes('beans');
    const need = raw.filter((a) => a !== 'beans');
    if (needExtraShot && !this.findExtraShot()) return null;
    const matches = this.getTray().filter((d) => {
      if (trayItemType(d) !== 'drink') return false;
      if (d.recipeId !== recipeId) return false;
      const have = Array.isArray(d.addons) ? d.addons : [];
      return need.every((a) => have.includes(a));
    });
    if (!matches.length) return null;
    matches.sort((a, b) => b.quality - a.quality);
    return matches[0];
  }

  // Is there a drink on the tray with the right recipe but the wrong extras?
  findBaseDrink(recipeId) {
    return this.getTray().find((d) => trayItemType(d) === 'drink' && d.recipeId === recipeId) || null;
  }

  findExtraShot() {
    return this.getTray().find((it) => trayItemType(it) === 'extrashot') || null;
  }

  findTrayItem(uid) {
    return this.getTray().find((it) => it.uid === uid) || null;
  }

  addTrayItem(item) {
    this.state.tray.push(item);
    bus.emit('tray:changed', this.getTray());
    this.app.ui.refreshHud?.();
    this.app.save?.();
    return item;
  }

  removeItem(uid) {
    const idx = this.state.tray.findIndex((d) => d.uid === uid);
    if (idx >= 0) {
      const [item] = this.state.tray.splice(idx, 1);
      bus.emit('tray:changed', this.getTray());
      this.app.ui.refreshHud?.();
      this.app.save?.();
      return item;
    }
    return null;
  }

  // Kept as the drink-specific alias used by older callers/tests.
  removeDrink(uid) {
    return this.removeItem(uid);
  }

  discardItem(uid) {
    const item = this.removeItem(uid);
    if (!item) return null;
    this.app.audio.play('trash', 0.5);
    const label = trayItemTerm(item);
    this.app.ui.toast(`Binned ${label}. Slot freed — tray ${this.trayCount()}/${this.trayLimit()}.`, 'success', 2600);
    this.app.scene?.trashFeedback?.();
    return item;
  }

  discardDrink(uid) {
    return this.discardItem(uid);
  }

  clearTray() {
    this.state.tray = [];
    bus.emit('tray:changed', []);
    this.app.ui.refreshHud?.();
    this.app.save?.();
  }

  stockReport() {
    return INGREDIENT_ORDER.map((id) => ({
      id,
      name: INGREDIENTS[id].name,
      qty: this.stock(id),
      low: this.stock(id) <= 3,
    }));
  }
}

// Lower-case friendly name for toast sentences ("Binned butter croissant...").
export function trayItemTerm(item) {
  const name = trayItemName(item);
  return name ? name.toLowerCase() : 'item';
}
