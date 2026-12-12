import { RECIPES } from '../data/recipes.js';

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

  serveCustomer(customer, drink, patienceRatio) {
    const recipe = RECIPES[drink.recipeId];
    const price = this.priceFor(drink.recipeId);
    const quality = drink.quality;
    const qFactor = Math.max(0, (quality - 42) / 58);
    const tipBase = qFactor * 2.6 + patienceRatio * 1.9;
    let tip = Math.max(0, tipBase) * this.tipMultiplier();
    tip = Math.round(tip * 20) / 20;
    if (tip < 0.1) tip = 0;
    const total = Math.round((price + tip) * 100) / 100;

    this.addMoney(price, { revenue: true });
    if (tip > 0) this.addMoney(tip, { tip: true });

    this.state.daily.served += 1;
    if (quality >= 55) this.state.daily.correct += 1;
    else this.state.daily.incorrect += 1;

    let rep = 0;
    if (quality >= 90) rep += 1.0;
    else if (quality >= 75) rep += 0.6;
    else if (quality >= 55) rep += 0.25;
    else rep -= 0.8;
    if (patienceRatio > 0.55) rep += 0.35;
    else if (patienceRatio < 0.18) rep -= 0.35;
    this.adjustReputation(rep, 'service');
    this.app.audio.play(quality >= 90 ? 'success' : 'heart', 0.5);
    return { price, tip, total, quality, patience: patienceRatio, rep, recipe };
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
