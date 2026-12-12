import { RECIPES, INGREDIENTS, INGREDIENT_ORDER } from '../data/recipes.js';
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
  finish(recipeId, selected, timings) {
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

    let extras = 0;
    for (const [ing, qty] of Object.entries(selected)) {
      const required = recipe.ingredients[ing] || 0;
      if (qty > required) extras += qty - required;
    }

    const timingSteps = recipe.steps.filter((s) => ['grind', 'brew', 'steam', 'pour'].includes(s)).length;
    const timingPenalty = timings.length
      ? timings.reduce((sum, t) => sum + (1 - Math.max(0, Math.min(1, t))) * 22, 0) / Math.max(1, timingSteps)
      : 0;
    // only average over the number of timing steps actually performed
    const avgTiming = timings.length
      ? timings.reduce((sum, t) => sum + (1 - Math.max(0, Math.min(1, t))), 0) / timings.length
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
    };
    this.state.tray.push(drink);
    this.state.daily.drinks += 1;
    this.state.stats.drinksMade += 1;
    this.app.audio.play('success', 0.35);
    this.app.save?.();
    bus.emit('tray:changed', this.getTray());
    this.app.ui.refreshHud?.();
    return { ok: true, drink, quality, extras, avgTiming };
  }

  findDrinkFor(recipeId) {
    const matches = this.getTray().filter((d) => d.recipeId === recipeId);
    if (!matches.length) return null;
    matches.sort((a, b) => b.quality - a.quality);
    return matches[0];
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
