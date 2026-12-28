import { RECIPES, INGREDIENTS, INGREDIENT_ORDER, ADDONS, isTimingStep } from '../data/recipes.js';
import { bus } from '../game/EventBus.js';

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
    return this.state.upgrades.boiler ? 3 : 2;
  }

  stock(id) {
    return this.state.inventory[id] || 0;
  }

  canMake(recipeId) {
    const r = RECIPES[recipeId];
    if (!r) return { ok: false, reason: 'Unknown recipe' };
    if (!this.state.unlockedRecipes.includes(recipeId)) return { ok: false, reason: 'Recipe not unlocked' };
    if (this.getTray().length >= this.trayLimit()) return { ok: false, reason: 'Your tray is full' };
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
      if (ADDONS[ing] && over > 0 && !addons.includes(ing)) addons.push(ing);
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

    const drink = {
      uid: `d${Date.now()}_${++this.uid}`,
      recipeId,
      quality,
      madeDay: this.state.day,
      addons,
    };
    this.state.tray.push(drink);
    this.state.daily.drinks += 1;
    this.state.stats.drinksMade += 1;
    this.app.audio.play('success', 0.35);
    this.app.save?.();
    bus.emit('tray:changed', this.getTray());
    this.app.ui.refreshHud?.();

    const requestMet = requested.filter((a) => addons.includes(a));
    const requestMissed = requested.filter((a) => !addons.includes(a));
    return { ok: true, drink, quality, extras, avgTiming, requestMet, requestMissed };
  }

  // Find a tray drink matching the recipe and every requested addon.
  findDrinkFor(recipeId, addons = []) {
    const need = (Array.isArray(addons) ? addons : addons ? [addons] : []).filter(Boolean);
    const matches = this.getTray().filter((d) => {
      if (d.recipeId !== recipeId) return false;
      if (!need.length) return true;
      const have = Array.isArray(d.addons) ? d.addons : [];
      return need.every((a) => have.includes(a));
    });
    if (!matches.length) return null;
    matches.sort((a, b) => b.quality - a.quality);
    return matches[0];
  }

  // Is there a drink on the tray with the right recipe but the wrong extras?
  findBaseDrink(recipeId) {
    return this.getTray().find((d) => d.recipeId === recipeId) || null;
  }

  removeDrink(uid) {
    const idx = this.state.tray.findIndex((d) => d.uid === uid);
    if (idx >= 0) {
      const [drink] = this.state.tray.splice(idx, 1);
      bus.emit('tray:changed', this.getTray());
      this.app.ui.refreshHud?.();
      this.app.save?.();
      return drink;
    }
    return null;
  }

  discardDrink(uid) {
    this.removeDrink(uid);
    this.app.audio.play('trash', 0.5);
    this.app.ui.toast('Poured it out. Better luck next cup.', 'warn');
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
