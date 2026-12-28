import { DESSERTS, DESSERT_ORDER, RECIPES, ADDONS } from '../data/recipes.js';
import { esc, money, icon } from './helpers.js';

export class DessertUI {
  constructor(ui) {
    this.ui = ui;
    this.app = ui.app;
    this.open = false;
    this.modal = null;
  }

  openCase() {
    if (this.open) {
      this.render();
      return;
    }
    this.open = true;
    this.modal = this.ui.openWindow({
      title: 'The Pastry Case',
      sub: 'warm from the bakery',
      cls: 'dessert-window',
      body: '<div class="dessert-body"></div>',
      icon: icon(this.app, 'ui', 'dessert', 'header-icon'),
      onClose: () => {
        this.open = false;
        this.modal = null;
      },
    });
    this.render();
    this.app.audio.play('open', 0.55);
  }

  render() {
    if (!this.open || !this.modal) return;
    const s = this.app.state;
    const body = this.modal.body?.querySelector('.dessert-body') || this.modal.body;
    if (!body) return;
    const sub = this.modal.wrap.querySelector('.window-sub');
    if (sub) sub.textContent = `the glass case · ${this.app.desserts.totalStock()} pastries · ${money(s.money)} in the till`;

    const unlocked = DESSERT_ORDER.filter((id) => DESSERTS[id] && DESSERTS[id].unlockDay <= s.day);
    const upcoming = DESSERT_ORDER.filter((id) => DESSERTS[id] && DESSERTS[id].unlockDay > s.day);
    const pending = this.app.desserts.pendingOrders();

    const cards = unlocked.map((id) => {
      const d = DESSERTS[id];
      const stock = this.app.desserts.stock(id);
      const cost = this.app.desserts.cost(id);
      const canBuy = s.money >= cost - 0.001;
      return `<button class="dessert-card ${stock <= 0 ? 'out' : ''}" data-restock="${id}" title="Order one more ${esc(d.name.toLowerCase())} from the bakery for ${money(cost)}" ${canBuy ? '' : 'disabled'}>
        ${icon(this.app, 'desserts', id)}
        <span class="dc-copy">
          <span class="dc-name">${esc(d.name)}</span>
          <span class="dc-meta">sells ${money(d.price)} · +1 for ${money(cost)}</span>
        </span>
        <span class="dc-stock">${stock}</span>
      </button>`;
    }).join('');

    const upcomingDays = [...new Set(upcoming.map((id) => DESSERTS[id].unlockDay))].sort((a, b) => a - b);
    const upcomingNote = upcomingDays.length
      ? `<div class="dessert-tip"><b>Coming to the case:</b> ${upcomingDays.map((day) => `Day ${day} — ${upcoming.filter((id) => DESSERTS[id].unlockDay === day).map((id) => esc(DESSERTS[id].name)).join(', ')}`).join(' · ')}</div>`
      : '';

    const ordersHtml = pending.length
      ? pending.map((o) => {
        const d = DESSERTS[o.dessertId];
        const stock = this.app.desserts.stock(o.dessertId);
        const recipe = RECIPES[o.drinkId];
        const p = Math.round(o.patience * 100);
        const pCls = p < 25 ? 'need' : '';
        const first = (o.customerName || 'Guest').split(' ')[0];
        const addonNote = o.addons?.length
          ? ` (${o.addons.map((a) => esc(ADDONS[a]?.label || a)).join(', ')})`
          : '';
        const drinkLine = o.drinkServed
          ? `<span class="done">✓ ${esc(recipe?.name || 'Drink')} served</span>`
          : `${icon(this.app, 'drinks', o.drinkId)} <span>${esc(recipe?.name || 'Drink')}${addonNote} · still to make</span>`;
        return `<div class="dessert-order">
          <div class="do-top"><span>${esc(first)}${o.isRegular ? ' ✦' : ''}</span><span class="${pCls}">${p}% patience</span></div>
          <div class="do-what">${icon(this.app, 'desserts', o.dessertId)}<span>${esc(d.name)}</span>${stock > 0 ? `<span class="done">· ${stock} in the case</span>` : '<span class="need">· sold out</span>'}</div>
          <div class="do-what">${drinkLine}</div>
          <button class="btn tiny primary do-btn" data-serve="${esc(o.customerId)}" ${stock > 0 ? '' : 'disabled'}>${stock > 0 ? `Hand over the ${esc(d.name.toLowerCase())}` : `Restock ${esc(d.name.toLowerCase())} first`}</button>
        </div>`;
      }).join('')
      : '<div class="dessert-empty">No one is waiting on a pastry right this moment. Keep the case stocked for the next wave — and remember a dessert can be handed over before or after the drink.</div>';

    body.innerHTML = `
      <div class="dessert-case-col">
        <div class="dessert-section-title"><span>In the pastry case</span><span>${unlocked.length} kinds</span></div>
        <div class="dessert-grid">${cards}</div>
        <div class="dessert-actions">
          <button class="btn small primary" data-topup>Top up low stock</button>
          <button class="btn small" data-market>Open the Market</button>
        </div>
        <div class="dessert-tip"><b>Click a pastry</b> to order one more from the bakery around the corner. Orders are only charged when the guest's whole order is served — a drink and a pastry can be handed over in either order.</div>
        ${upcomingNote}
      </div>
      <div class="dessert-orders-col">
        <div class="dessert-section-title"><span>Waiting for something sweet</span><span>${pending.length}</span></div>
        ${ordersHtml}
      </div>
    `;

    body.querySelectorAll('[data-restock]').forEach((button) => {
      button.addEventListener('click', () => {
        if (this.app.desserts.buy(button.dataset.restock, 1)) this.render();
      });
    });
    body.querySelector('[data-topup]')?.addEventListener('click', () => {
      this.app.desserts.topUp(4);
      this.render();
    });
    body.querySelector('[data-market]')?.addEventListener('click', () => {
      this.ui.closeModal(this.modal);
      this.ui.openShop('restock');
    });
    body.querySelectorAll('[data-serve]').forEach((button) => {
      button.addEventListener('click', () => {
        const ok = this.app.desserts.serveOrder(button.dataset.serve);
        if (ok) {
          this.render();
          this.ui.refreshHud();
        }
      });
    });
  }
}
