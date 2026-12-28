import { DESSERTS, DESSERT_ORDER } from '../data/recipes.js';

// Restocking the pastry case is a little pricier than wholesale cost —
// the bakery around the corner is doing you a favour, not a charity.
export function dessertRestockCost(id) {
  const d = DESSERTS[id];
  if (!d) return 0;
  return Math.round(d.cost * 1.6 * 10) / 10;
}

export class DessertManager {
  constructor(app) {
    this.app = app;
  }

  get state() {
    return this.app.state;
  }

  unlockedIds() {
    const day = this.state?.day || 1;
    return DESSERT_ORDER.filter((id) => DESSERTS[id] && DESSERTS[id].unlockDay <= day);
  }

  isUnlocked(id) {
    const d = DESSERTS[id];
    return !!d && d.unlockDay <= (this.state?.day || 1);
  }

  stock(id) {
    return Math.max(0, Math.floor(Number(this.state?.desserts?.[id]) || 0));
  }

  totalStock() {
    return this.unlockedIds().reduce((sum, id) => sum + this.stock(id), 0);
  }

  cost(id) {
    const base = dessertRestockCost(id);
    if (this.state?.upgrades?.pastry) return Math.round(base * 0.8 * 100) / 100;
    return base;
  }

  buy(id, qty = 1, opts = {}) {
    const d = DESSERTS[id];
    const n = Math.max(1, Math.floor(qty));
    if (!d) return false;
    if (!this.isUnlocked(id)) {
      this.app.ui?.toast(`${d.name} arrives on day ${d.unlockDay}.`, 'warn');
      return false;
    }
    const total = Math.round(this.cost(id) * n * 100) / 100;
    if (!this.app.economy.spend(total, `${d.name} ×${n}`)) return false;
    this.state.desserts[id] = this.stock(id) + n;
    this.app.ui?.toast(`${d.name} ×${n} added to the pastry case.`, 'success');
    this.app.ui?.refreshHud?.();
    this.app.save?.();
    if (!opts.silent) this.app.audio?.play('page', 0.35);
    return true;
  }

  consume(id, qty = 1) {
    const n = Math.max(0, Math.floor(qty));
    if (!DESSERTS[id]) return false;
    if (this.stock(id) < n) return false;
    this.state.desserts[id] = this.stock(id) - n;
    return true;
  }

  // Buy enough pastries to bring every unlocked slot up to `target` (or as
  // many as the till allows), in one tidy ledger entry.
  topUp(target = 4) {
    const ids = this.unlockedIds().filter((id) => this.stock(id) < target);
    if (!ids.length) {
      this.app.ui?.toast('The pastry case is already well stocked.', 'info');
      return 0;
    }
    let total = 0;
    const plan = [];
    for (const id of ids) {
      for (let n = this.stock(id); n < target; n++) {
        const unit = this.cost(id);
        if (this.state.money - total < unit - 0.001) break;
        total += unit;
        plan.push(id);
      }
    }
    if (!plan.length) {
      this.app.ui?.toast('Not enough money to top up the pastry case.', 'warn');
      return 0;
    }
    total = Math.round(total * 100) / 100;
    if (!this.app.economy.spend(total, 'Pastry case top-up')) return 0;
    for (const id of plan) this.state.desserts[id] = this.stock(id) + 1;
    const count = plan.length;
    this.app.ui?.toast(`Topped up the pastry case — ${count} item${count > 1 ? 's' : ''} for $${total.toFixed(2)}.`, 'success');
    this.app.ui?.refreshHud?.();
    this.app.save?.();
    this.app.audio?.play('page', 0.35);
    return count;
  }

  // Active, taken orders that still need their dessert handed over.
  pendingOrders() {
    const cm = this.app.scene?.customerManager;
    if (!cm?.getActiveOrders) return [];
    return cm.getActiveOrders().filter((o) => o.dessertId && !o.dessertServed);
  }

  serveOrder(customerId) {
    const cm = this.app.scene?.customerManager;
    const customer = cm?.customers?.find((c) => c.uid === customerId);
    if (!customer) return false;
    return cm.serveDessert(customer, { fromCase: true });
  }
}
