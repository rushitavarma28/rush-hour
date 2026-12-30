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
    const coffee = this.app.coffee;
    const trayCount = coffee.trayCount();
    const trayLimit = coffee.trayLimit();
    const trayFree = coffee.trayFree();
    const tray = coffee.getTray();
    const sub = this.modal.wrap.querySelector('.window-sub');
    if (sub) sub.textContent = `the glass case · ${this.app.desserts.totalStock()} pastries · tray ${trayCount}/${trayLimit} · ${money(s.money)} in the till`;

    const unlocked = DESSERT_ORDER.filter((id) => DESSERTS[id] && DESSERTS[id].unlockDay <= s.day);
    const upcoming = DESSERT_ORDER.filter((id) => DESSERTS[id] && DESSERTS[id].unlockDay > s.day);
    const pending = this.app.desserts.pendingOrders();

    const cards = unlocked.map((id) => {
      const d = DESSERTS[id];
      const stock = this.app.desserts.stock(id);
      const cost = this.app.desserts.cost(id);
      const canBuy = s.money >= cost - 0.001;
      const carrying = tray.some((it) => it.type === 'pastry' && it.dessertId === id);
      const full = trayFree <= 0;
      const canPick = stock > 0 && !full;
      const pickLabel = stock <= 0 ? 'Sold out' : full ? 'Tray full' : `Pick up · ${money(d.price)}`;
      const pickTitle = stock <= 0
        ? `No ${d.name} left in the case — order more from the bakery`
        : full
          ? `Tray full (${trayCount}/${trayLimit}) — serve or bin something first`
          : `Pick up a ${d.name} and carry it on your tray to the guest`;
      return `<div class="dessert-card ${stock <= 0 ? 'out' : ''} ${carrying ? 'carrying' : ''}" data-dessert="${id}">
        <div class="dc-art">
          ${icon(this.app, 'desserts', id, 'dc-img')}
          <span class="dc-stock" title="${stock} in the display case">${stock}</span>
        </div>
        <div class="dc-copy">
          <div class="dc-head">
            <span class="dc-name">${esc(d.name)}</span>
            <span class="dc-price">${money(d.price)}</span>
          </div>
          <div class="dc-desc">${esc(d.desc || '')}</div>
          <div class="dc-meta">
            <span>${stock > 0 ? `${stock} in the case` : 'none in the case'}${carrying ? ' · <b>on your tray</b>' : ''}</span>
            <span>restock ${money(cost)}</span>
          </div>
          <div class="dc-actions">
            <button class="btn tiny primary dc-pick" data-pickup="${id}" title="${esc(pickTitle)}" ${canPick ? '' : 'disabled'}>${pickLabel}</button>
            <button class="btn tiny dc-order" data-restock="${id}" title="${esc(`Order one more ${d.name.toLowerCase()} from the bakery for ${money(cost)}`)}" ${canBuy ? '' : 'disabled'}>+1 · ${money(cost)}</button>
          </div>
        </div>
      </div>`;
    }).join('');

    const upcomingDays = [...new Set(upcoming.map((id) => DESSERTS[id].unlockDay))].sort((a, b) => a - b);
    const upcomingNote = upcomingDays.length
      ? `<div class="dessert-tip"><b>Coming to the case:</b> ${upcomingDays.map((day) => `Day ${day} — ${upcoming.filter((id) => DESSERTS[id].unlockDay === day).map((id) => esc(DESSERTS[id].name)).join(', ')}`).join(' · ')}</div>`
      : '';

    const ordersHtml = pending.length
      ? pending.map((o) => {
        const d = DESSERTS[o.dessertId];
        const stock = this.app.desserts.stock(o.dessertId);
        const carrying = tray.some((it) => it.type === 'pastry' && it.dessertId === o.dessertId);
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
        const status = carrying
          ? '<span class="done">On your tray — carry it over</span>'
          : stock > 0
            ? `<span>${stock} in the case — pick one up on the left</span>`
            : '<span class="need">Sold out — restock first</span>';
        return `<div class="dessert-order">
          <div class="do-top"><span>${esc(first)}${o.isRegular ? ' ✦' : ''}</span><span class="${pCls}">${p}% patience</span></div>
          <div class="do-what"><span class="do-pastry">${icon(this.app, 'desserts', o.dessertId)}<b>${esc(d.name)}</b></span></div>
          <div class="do-what do-status">${status}</div>
          <div class="do-what">${drinkLine}</div>
          <button class="btn tiny do-btn" data-focus="${esc(o.customerId)}" ${carrying ? '' : 'disabled'}>${carrying ? `Walk ${esc(d.name.toLowerCase())} to ${esc(first)}` : 'Pick it up from the case first'}</button>
        </div>`;
      }).join('')
      : '<div class="dessert-empty">No one is waiting on a pastry right this moment. Pick up a pastry from the case whenever you like — it rides on your tray until you serve it or bin it.</div>';

    const trayPips = Array.from({ length: trayLimit }, (_, i) => {
      const item = tray[i];
      if (!item) return '<span class="tray-slot empty" title="Empty tray slot"></span>';
      const label = item.type === 'pastry'
        ? (DESSERTS[item.dessertId]?.name || 'Pastry')
        : item.type === 'extrashot'
          ? 'Extra shot cup'
          : `${RECIPES[item.recipeId]?.name || 'Drink'}`;
      const tex = item.type === 'pastry'
        ? icon(this.app, 'desserts', item.dessertId)
        : item.type === 'extrashot'
          ? icon(this.app, 'drinks', 'espresso')
          : icon(this.app, 'drinks', item.recipeId);
      return `<span class="tray-slot filled" title="${esc(label)}">${tex}</span>`;
    }).join('');

    body.innerHTML = `
      <div class="dessert-case-col">
        <div class="dessert-case-head">
          <div class="dessert-section-title"><span>Fresh in the case</span><span>${unlocked.length} kinds</span></div>
          <div class="dessert-tray-summary ${trayFree <= 0 ? 'full' : ''}" title="Pastries picked up ride on your tray and take one slot each">
            <span class="dts-label">Tray ${trayCount}/${trayLimit}</span>
            <span class="dts-slots">${trayPips}</span>
          </div>
        </div>
        ${trayFree <= 0 ? `<div class="dessert-tray-warn">Tray full (${trayCount}/${trayLimit}) — serve a guest or bin something before picking up another pastry.</div>` : ''}
        <div class="dessert-grid">${cards}</div>
        <div class="dessert-actions">
          <button class="btn small primary" data-topup>Top up low stock</button>
          <button class="btn small" data-market>Open the Market</button>
          <span class="dessert-actions-note"><b>Pick up</b> takes a pastry onto your tray → press <b>E</b> at the guest. <b>+1</b> orders from the bakery; the order is charged once fully served.</span>
        </div>
        ${upcomingNote}
      </div>
      <div class="dessert-orders-col">
        <div class="dessert-section-title"><span>Waiting for something sweet</span><span>${pending.length}</span></div>
        ${ordersHtml}
      </div>
    `;

    body.querySelectorAll('[data-pickup]').forEach((button) => {
      button.addEventListener('click', () => {
        const ok = this.app.desserts.pickup(button.dataset.pickup);
        if (ok) {
          this.render();
          this.ui.refreshHud();
        } else {
          this.render();
        }
      });
    });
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
    body.querySelectorAll('[data-focus]').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.focus;
        this.ui.closeModal(this.modal);
        this.ui.scene?.focusCustomer?.(id);
      });
    });
  }
}
