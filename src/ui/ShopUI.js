import { INGREDIENTS, INGREDIENT_ORDER, RECIPE_ORDER, RECIPES } from '../data/recipes.js';
import { FURNITURE, FURNITURE_ORDER } from '../data/furniture.js';
import { UPGRADES, UPGRADE_ORDER } from '../data/upgrades.js';
import { esc, money, icon } from './helpers.js';

export class ShopUI {
  constructor(ui) {
    this.ui = ui;
    this.app = ui.app;
    this.open = false;
    this.tab = 'restock';
    this.modal = null;
  }

  openShop(tab = 'restock') {
    if (this.open) {
      // Re-render the already-open market instead of stacking two windows.
      this.tab = tab;
      this.render();
      return;
    }
    this.tab = tab;
    this.open = true;
    this.app.scene?.tutorialStep?.('openedShop');
    this.modal = this.ui.openWindow({
      title: 'The Corner Market',
      sub: 'restock, furnish, improve',
      cls: 'shop-window',
      body: '<div class="shop-tabs"></div><div class="shop-scroll"></div>',
      icon: icon(this.app, 'ui', 'market', 'header-icon'),
      onClose: () => { this.open = false; this.modal = null; },
    });
    this.render();
  }

  render() {
    if (!this.open || !this.modal) return;
    const s = this.app.state;
    const sub = this.modal.wrap.querySelector('.window-sub');
    if (sub) sub.textContent = `the till: ${money(s.money)}`;
    const tabs = [
      ['restock', 'Restock'],
      ['furniture', 'Furniture'],
      ['upgrades', 'Upgrades'],
    ].map(([id, label]) => `<button class="shop-tab ${this.tab === id ? 'active' : ''}" data-tab="${id}">${label}</button>`).join('');
    const body = this.modal.body;
    body.innerHTML = `<div class="shop-tabs">${tabs}</div><div class="shop-scroll">${this.renderTab()}</div>`;
    body.querySelectorAll('[data-tab]').forEach((button) => {
      button.addEventListener('click', () => {
        this.tab = button.dataset.tab;
        this.app.audio.play('page', 0.4);
        this.render();
      });
    });
    body.querySelectorAll('[data-buy-ing]').forEach((button) => {
      button.addEventListener('click', () => this.buyIngredient(button.dataset.buyIng, Number(button.dataset.qty || 1)));
    });
    body.querySelectorAll('[data-buy-furn]').forEach((button) => {
      button.addEventListener('click', () => this.buyFurniture(button.dataset.buyFurn));
    });
    body.querySelectorAll('[data-place-furn]').forEach((button) => {
      button.addEventListener('click', () => {
        this.ui.closeModal(this.modal);
        this.app.furnitureManager.placeFromStorage(button.dataset.placeFurn);
      });
    });
    body.querySelectorAll('[data-buy-upgrade]').forEach((button) => {
      button.addEventListener('click', () => this.buyUpgrade(button.dataset.buyUpgrade));
    });
  }

  renderTab() {
    if (this.tab === 'furniture') return this.renderFurniture();
    if (this.tab === 'upgrades') return this.renderUpgrades();
    return this.renderRestock();
  }

  renderRestock() {
    const s = this.app.state;
    const rows = INGREDIENT_ORDER.map((id) => {
      const ing = INGREDIENTS[id];
      const qty = s.inventory[id] || 0;
      const canBuy = s.money >= ing.buy;
      return `<div class="restock-row">
        ${icon(this.app, 'ingredients', id)}
        <div class="restock-copy">
          <div class="restock-name">${esc(ing.name)}</div>
          <div class="restock-meta">+${ing.pack} per pack · used in ${RECIPE_ORDER.filter((r) => RECIPES[r].ingredients[id]).length} recipes</div>
        </div>
        <div class="stock-now">${qty}<small>in stock</small></div>
        <div class="buy-btns">
          <button class="btn tiny primary" data-buy-ing="${id}" data-qty="1" ${canBuy ? '' : 'disabled'}>Buy $${ing.buy}<span class="price-small">+${ing.pack}</span></button>
          <button class="btn tiny" data-buy-ing="${id}" data-qty="3" ${s.money >= ing.buy * 3 ? '' : 'disabled'}>×3 $${(ing.buy * 3).toFixed(0)}<span class="price-small">+${ing.pack * 3}</span></button>
        </div>
      </div>`;
    }).join('');
    return `
      <div class="market-note">The market delivers straight to your pantry. Buy a little extra before the afternoon rush — running out mid-order is a sad little tragedy.</div>
      ${rows}
      <div class="market-note" style="margin-top:10px">Trays can hold ${this.app.coffee.trayLimit()} drinks. Ingredients are used only when a drink is finished, so experimenting is safe until the last pour.</div>
    `;
  }

  renderFurniture() {
    const s = this.app.state;
    const cards = FURNITURE_ORDER.map((id) => {
      const def = FURNITURE[id];
      const locked = s.day < def.unlockDay;
      const stored = s.storage[id] || 0;
      const placed = s.furniture.filter((f) => f.itemId === id).length;
      const canBuy = !locked && s.money >= def.price;
      const owned = stored > 0 || placed > 0;
      return `<div class="shop-card ${owned ? 'owned' : ''} ${locked ? 'locked' : ''}">
        <div class="shop-card-head">
          <img class="shop-card-icon" src="${this.app.icons?.furniture?.[id] || ''}" alt="" />
          <div>
            <div class="shop-card-name">${esc(def.name)}</div>
            <div class="shop-card-sub">${def.kind === 'seating' ? `seats ${def.seats?.length || 0}` : 'décor'}${placed ? ` · ${placed} placed` : ''}${stored ? ` · ${stored} stored` : ''}</div>
          </div>
        </div>
        <div class="shop-card-desc">${esc(def.desc)}</div>
        <div class="shop-card-foot">
          <span class="price ${canBuy || locked ? '' : 'insufficient'}"><span class="coin"></span>${def.price}</span>
          ${locked
            ? `<span class="lock-tag">Day ${def.unlockDay}</span>`
            : stored > 0
              ? `<button class="btn tiny sage" data-place-furn="${id}">Place</button>`
              : `<button class="btn tiny primary" data-buy-furn="${id}" ${canBuy ? '' : 'disabled'}>Buy</button>`}
        </div>
        ${owned && locked ? '<span class="owned-tag">OWNED</span>' : ''}
      </div>`;
    }).join('');
    return `
      <div class="market-note">Furniture arrives in storage. Place it anywhere on the café floor — rugs are happy under tables. More seats mean more guests can stay and linger.</div>
      <div class="shop-grid">${cards}</div>
    `;
  }

  renderUpgrades() {
    const s = this.app.state;
    const cards = UPGRADE_ORDER.map((id) => {
      const up = UPGRADES[id];
      const owned = !!s.upgrades[id];
      const canBuy = !owned && s.money >= up.price;
      return `<div class="shop-card ${owned ? 'owned' : ''}">
        <div class="shop-card-head">
          ${icon(this.app, 'upgrades', id, 'shop-card-icon')}
          <div>
            <div class="shop-card-name">${esc(up.name)}</div>
            <div class="shop-card-sub">equipment</div>
          </div>
        </div>
        <div class="shop-card-desc">${esc(up.desc)}</div>
        <div class="upgrade-effect">${esc(up.blurb)}</div>
        <div class="shop-card-foot">
          <span class="price ${canBuy || owned ? '' : 'insufficient'}"><span class="coin"></span>${up.price}</span>
          ${owned ? '<span class="owned-tag">INSTALLED</span>' : `<button class="btn tiny primary" data-buy-upgrade="${id}" ${canBuy ? '' : 'disabled'}>Buy</button>`}
        </div>
      </div>`;
    }).join('');
    return `
      <div class="market-note">A better machine makes a better morning. Upgrades are permanent and apply immediately.</div>
      <div class="shop-grid">${cards}</div>
    `;
  }

  buyIngredient(id, packs) {
    const ing = INGREDIENTS[id];
    const cost = ing.buy * packs;
    if (!this.app.economy.spend(cost, `${ing.name} ×${packs}`)) return;
    this.app.state.inventory[id] = (this.app.state.inventory[id] || 0) + ing.pack * packs;
    this.app.audio.play('cash', 0.6);
    this.ui.toast(`${ing.name} restocked (+${ing.pack * packs}).`, 'success');
    this.ui.refreshHud();
    this.app.save();
    this.render();
  }

  buyFurniture(id) {
    const def = FURNITURE[id];
    if (!def) return;
    if (!this.app.economy.spend(def.price, def.name)) return;
    this.app.furnitureManager.addToStorage(id);
    this.app.audio.play('success', 0.4);
    this.ui.toast(`${def.name} delivered to storage. Place it whenever you like.`, 'success', 3600);
    this.ui.refreshHud();
    this.app.save();
    this.render();
  }

  buyUpgrade(id) {
    const up = UPGRADES[id];
    if (!up || this.app.state.upgrades[id]) return;
    if (!this.app.economy.spend(up.price, up.name)) return;
    this.app.state.upgrades[id] = true;
    this.app.audio.play('success', 0.7);
    this.ui.toast(`${up.name} installed. ${up.blurb}`, 'success', 4000);
    this.ui.refreshHud();
    this.app.save();
    this.render();
  }
}
