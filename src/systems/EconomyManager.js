import { RECIPES, DESSERTS } from '../data/recipes.js';

export const RENT = 18;
export const UTILITIES = 6;

export class EconomyManager {
  constructor(app) {
    this.app = app;
  }

  get state() {
    return this.app.state;
  }

  canAfford(amount) {
    return this.state.money >= amount - 0.001;
  }

  spend(amount, label = 'purchase') {
    if (!this.canAfford(amount)) {
      this.app.ui.toast(`Not enough money for ${label}.`, 'warn');
      return false;
    }
    this.state.money = Math.round((this.state.money - amount) * 100) / 100;
    this.state.daily.expenses = Math.round((this.state.daily.expenses + amount) * 100) / 100;
    if (this.state.daily.purchases.length < 40) {
      this.state.daily.purchases.push({ label, amount });
    }
    this.app.audio.play('cash', 0.5);
    this.app.save?.();
    this.app.ui.refreshHud?.();
    return true;
  }

  purchase(label, amount) {
    return this.spend(amount, label);
  }

  addMoney(amount, { revenue = false, tip = false } = {}) {
    this.state.money = Math.round((this.state.money + amount) * 100) / 100;
    if (revenue) this.state.daily.revenue = Math.round((this.state.daily.revenue + amount) * 100) / 100;
    if (tip) this.state.daily.tips = Math.round((this.state.daily.tips + amount) * 100) / 100;
    this.state.stats.lifetimeEarnings = Math.round((this.state.stats.lifetimeEarnings + amount) * 100) / 100;
    this.app.ui.refreshHud?.();
  }

  adjustReputation(delta, reason = '') {
    if (!delta) return this.state.reputation;
    let d = delta;
    if (d > 0) {
      if (this.state.upgrades.plants) d *= 1.25;
      d *= 1 + 0.06 * (this.app.furnitureManager?.reputationCount?.() || 0);
    }
    const before = this.state.reputation;
    this.state.reputation = Math.max(0, Math.min(100, Math.round((before + d) * 10) / 10));
    if (reason) {
      // no console noise in production; kept for debugging
      // console.debug(`[rep] ${reason}: ${before} -> ${this.state.reputation}`);
    }
    this.app.ui.refreshHud?.();
    return this.state.reputation;
  }

  tipMultiplier() {
    let m = 1;
    if (this.state.upgrades.loyalty) m += 0.3;
    m += this.app.furnitureManager?.tipBonus?.() || 0;
    return m;
  }

  priceFor(recipeId) {
    const r = RECIPES[recipeId];
    if (!r) return 0;
    let price = r.price;
    if (this.state.upgrades.boiler) price *= 1.1;
    return Math.round(price * 100) / 100;
  }

  serveCustomer(customer, drink, patienceRatio, order = null) {
    const recipe = RECIPES[drink.recipeId];
    const drinkPrice = this.priceFor(drink.recipeId);
    const dessert = order?.dessertId ? DESSERTS[order.dessertId] : null;
    const dessertPrice = dessert ? Math.round(dessert.price * 100) / 100 : 0;
    const price = Math.round((drinkPrice + dessertPrice) * 100) / 100;
    const quality = drink.quality;
    const qFactor = Math.max(0, (quality - 42) / 58);
    const tipBase = qFactor * 2.6 + patienceRatio * 1.9 + (dessert ? 0.35 : 0);
    const requestedAddons = Array.isArray(order?.addons) ? order.addons : [];
    const haveAddons = Array.isArray(drink.addons) ? drink.addons : [];
    const specialsMet = requestedAddons.length > 0 && requestedAddons.every((a) => haveAddons.includes(a));
    const specialBonus = specialsMet
      ? (requestedAddons.length >= 2 ? 1.6 : 1.0) * this.tipMultiplier()
      : 0;
    let tip = Math.max(0, tipBase) * this.tipMultiplier() + specialBonus;
    tip = Math.round(tip * 20) / 20;
    if (tip < 0.1) tip = 0;
    const total = Math.round((price + tip) * 100) / 100;

    this.addMoney(price, { revenue: true });
    if (tip > 0) this.addMoney(tip, { tip: true });

    const orderRight = quality >= 55 && (!requestedAddons.length || specialsMet);
    this.state.daily.served += 1;
    if (orderRight) this.state.daily.correct += 1;
    else this.state.daily.incorrect += 1;

    if (requestedAddons.length) {
      if (specialsMet) {
        this.state.daily.specialsFulfilled += 1;
        this.state.stats.specialsFulfilled += 1;
      }
    }

    let rep = 0;
    if (quality >= 90) rep += 1.0;
    else if (quality >= 75) rep += 0.6;
    else if (quality >= 55) rep += 0.25;
    else rep -= 0.8;
    if (patienceRatio > 0.55) rep += 0.35;
    else if (patienceRatio < 0.18) rep -= 0.35;
    if (requestedAddons.length) {
      if (specialsMet) rep += requestedAddons.length >= 2 ? 0.5 : 0.3;
      else rep -= 0.3;
    }
    this.adjustReputation(rep, 'service');
    this.app.audio.play(quality >= 90 ? 'success' : 'heart', 0.5);
    return {
      price, drinkPrice, dessertPrice, tip, total, quality, patience: patienceRatio, rep, recipe,
      dessert, specialsMet, specialsRequested: requestedAddons.length, requestedAddons,
    };
  }

  applyDailyPassive() {
    if (this.state.upgrades.pastry) {
      this.addMoney(8, { revenue: true });
      return 8;
    }
    return 0;
  }

  settleDay() {
    const s = this.state;
    const passive = this.applyDailyPassive();
    let rent = 0;
    if (!s.daily.rentCharged) {
      rent = RENT + UTILITIES;
      s.money = Math.round((s.money - rent) * 100) / 100;
      s.daily.expenses = Math.round((s.daily.expenses + rent) * 100) / 100;
      s.daily.rentCharged = true;
    }
    const repBefore = s.daily.reputationStart;
    const repAfter = s.reputation;
    const served = s.daily.served || 0;
    const correct = s.daily.correct || 0;
    const accuracy = served ? correct / served : 0;
    const starRating = accuracy >= 0.9 && served >= 5 ? 5
      : accuracy >= 0.75 && served >= 3 ? 4
        : accuracy >= 0.5 ? 3
          : served > 0 ? 2 : 1;

    return {
      day: s.day,
      revenue: s.daily.revenue,
      tips: s.daily.tips,
      expenses: s.daily.expenses,
      served,
      correct,
      incorrect: s.daily.incorrect,
      lost: s.daily.lost,
      drinks: s.daily.drinks,
      dessertsSold: s.daily.dessertsSold || 0,
      specialsOffered: s.daily.specialsOffered || 0,
      specialsFulfilled: s.daily.specialsFulfilled || 0,
      repBefore,
      repAfter,
      repDelta: Math.round((repAfter - repBefore) * 10) / 10,
      rent,
      passive,
      moneyBefore: s.money,
      money: s.money,
      accuracy,
      stars: starRating,
      purchases: [...s.daily.purchases],
      storyBeats: [...s.daily.storyBeats],
      unlocks: [...s.daily.unlocks],
      servedCustomers: served,
    };
  }
}
