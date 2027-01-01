import Phaser from 'phaser';
import {
  FURNITURE, FIXED_OBSTACLES, PLACEMENT_ZONE, DOOR_KEEPOUT,
} from '../data/furniture.js';

const SNAP = 8;

function rectsOverlap(a, b, pad = 0) {
  return (
    a.x + a.w + pad > b.x &&
    a.x < b.x + b.w + pad &&
    a.y + a.h + pad > b.y &&
    a.y < b.y + b.h + pad
  );
}

export class FurnitureManager {
  constructor(scene) {
    this.scene = scene;
    this.app = scene.app;
    this.sprites = new Map();
    this.placement = null;
    this.ghost = null;
    this.ghostNote = null;
    this.blockGroup = scene.physics.add.staticGroup();
    this._rebuildAll();
  }

  get state() {
    return this.app.state;
  }

  _rebuildAll() {
    for (const sprite of this.sprites.values()) {
      sprite.glow?.destroy();
      sprite.destroy();
    }
    this.sprites.clear();
    for (const item of this.state.furniture) {
      this._addSprite(item);
    }
    this._rebuildBlockers();
  }

  _addSprite(item) {
    const def = FURNITURE[item.itemId];
    if (!def) return;
    // Objects are painted at 2x for crisp edges; show them at their data size.
    const img = this.scene.add.image(item.x, item.y, `furn_${item.itemId}`)
      .setOrigin(0, 0)
      .setScale(0.5);
    img.setDepth(def.walkable ? 2 : item.y + def.h);
    img.itemUid = item.uid;
    this.sprites.set(item.uid, img);
    if (def.glow) {
      const glow = this.scene.add.image(item.x + def.w / 2, item.y + 14, 'fx_glow');
      glow.setScale(1.15, 0.9).setAlpha(0).setDepth(1).setBlendMode(Phaser.BlendModes.ADD);
      // Glow follows the café lamps; LightingManager drives its alpha each frame.
      img.glow = glow;
    }
  }

  // Rebuild collisions and the customers' nav grid.
  refresh() {
    this._rebuildBlockers();
    this.scene.onFurnitureChanged?.();
  }

  _rebuildBlockers() {
    this.blockGroup.clear(true, true);
    const solids = [];
    for (const s of FIXED_OBSTACLES) solids.push({ ...s });
    for (const item of this.state.furniture) {
      const def = FURNITURE[item.itemId];
      if (!def || !def.solid) continue;
      solids.push({
        x: item.x + def.solid.x,
        y: item.y + def.solid.y,
        w: def.solid.w,
        h: def.solid.h,
        label: def.name,
      });
    }
    for (const s of solids) {
      const rect = this.scene.add.rectangle(s.x + s.w / 2, s.y + s.h / 2, s.w, s.h, 0xff0000, 0);
      this.scene.physics.add.existing(rect, true);
      rect.body.setSize(s.w, s.h);
      rect.body.updateFromGameObject();
      rect.setVisible(false);
      this.blockGroup.add(rect);
    }
    this.solids = solids;
    this.scene.nav?.setSolids(solids);
    this.scene.playerNav?.setSolids(solids);
  }

  getSeats() {
    const seats = [];
    for (const item of this.state.furniture) {
      const def = FURNITURE[item.itemId];
      if (!def?.seats) continue;
      def.seats.forEach((seat, i) => {
        seats.push({
          key: `${item.uid}_${i}`,
          tableKey: item.uid,
          x: item.x + seat.x,
          y: item.y + seat.y,
          facing: seat.facing || 'down',
          itemId: item.itemId,
          patience: def.patience || 1,
        });
      });
    }
    return seats;
  }

  patienceBonus() {
    let best = 1;
    for (const item of this.state.furniture) {
      const def = FURNITURE[item.itemId];
      if (def?.patience) best = Math.max(best, def.patience);
    }
    return best;
  }

  tipBonus() {
    let bonus = 0;
    for (const item of this.state.furniture) {
      const def = FURNITURE[item.itemId];
      if (def?.tipAura) bonus += def.tipAura;
    }
    return Math.min(0.15, bonus);
  }

  reputationCount() {
    let n = 0;
    for (const item of this.state.furniture) {
      const def = FURNITURE[item.itemId];
      if (def?.repAura) n += def.repAura;
    }
    return Math.min(0.2, n);
  }

  // ------------------------------------------------------------------
  // Placement
  // ------------------------------------------------------------------
  beginPlacement(itemId, { uid = null, fromStorage = false } = {}) {
    const def = FURNITURE[itemId];
    if (!def) return;
    this.cancelPlacement(true);
    this.placement = { itemId, uid, fromStorage, valid: false };
    this.scene.setUiOpen(true);
    const start = this._defaultSpot(def);
    this.ghost = this.scene.add.image(start.x, start.y, `furn_${itemId}`)
      .setOrigin(0, 0).setScale(0.5).setAlpha(0.72).setDepth(9500);
    this.ghost.setTint(0x8ba382);
    this.ghostNote = this.app.ui.showPlacementBar(def, {
      onPlace: () => this.commitPlacement(),
      onCancel: () => this.cancelPlacement(),
      onStore: uid ? () => this.storeItem(uid) : null,
    });
    this._updateGhost(start.x, start.y);
    this._pointerMove = (pointer) => {
      if (!this.placement) return;
      const x = pointer.worldX;
      const y = pointer.worldY;
      this._updateGhost(x, y);
    };
    this._pointerDown = (pointer) => {
      if (!this.placement) return;
      // On touch screens a tap positions the ghost; dragging moves it and the
      // explicit Place button commits, so a misplaced finger never drops furniture.
      if (pointer?.wasTouch || pointer?.pointerType === 'touch') {
        this._updateGhost(pointer.worldX, pointer.worldY);
        return;
      }
      if (this.placement.valid) this.commitPlacement();
      else this.app.audio.play('error', 0.4);
    };
    this.scene.input.on('pointermove', this._pointerMove);
    this.scene.input.on('pointerdown', this._pointerDown);
    this._keyEsc = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.cancelPlacement();
      }
    };
    window.addEventListener('keydown', this._keyEsc);
    this.scene.tweens.add({ targets: this.ghost, alpha: 0.55, duration: 700, yoyo: true, repeat: -1 });
  }

  _defaultSpot(def) {
    const cam = this.scene.cameras.main;
    const center = cam.getWorldPoint(480, 320);
    let x = Math.round((center.x - def.w / 2) / SNAP) * SNAP;
    let y = Math.round((center.y - def.h / 2) / SNAP) * SNAP;
    x = Math.max(PLACEMENT_ZONE.x, Math.min(PLACEMENT_ZONE.x + PLACEMENT_ZONE.w - def.w, x));
    y = Math.max(PLACEMENT_ZONE.y, Math.min(PLACEMENT_ZONE.y + PLACEMENT_ZONE.h - def.h, y));
    return { x, y };
  }

  _updateGhost(px, py) {
    if (!this.placement || !this.ghost) return;
    const def = FURNITURE[this.placement.itemId];
    let x = Math.round((px - def.w / 2) / SNAP) * SNAP;
    let y = Math.round((py - def.h / 2) / SNAP) * SNAP;
    x = Math.max(8, Math.min(960 - def.w - 8, x));
    y = Math.max(8, Math.min(540 - def.h - 8, y));
    const check = this.canPlaceAt(this.placement.itemId, x, y, this.placement.uid);
    this.placement.valid = check.ok;
    this.placement.reason = check.reason || '';
    this.ghost.setPosition(x, y);
    this.ghost.setTint(check.ok ? 0x8ba382 : 0xd97a5f);
    this.ghost.setAlpha(check.ok ? 0.72 : 0.5);
    this.placement.x = x;
    this.placement.y = y;
    const touch = !!this.app.layout?.isTouchLike;
    this.app.ui.updatePlacementNote(check.ok
      ? (touch ? 'Tap Place to set it here.' : 'Click to place it here.')
      : check.reason, !check.ok);
  }

  canPlaceAt(itemId, x, y, ignoreUid = null) {
    const def = FURNITURE[itemId];
    if (!def) return { ok: false, reason: 'Unknown item.' };
    const box = { x, y, w: def.w, h: def.h };
    if (x < PLACEMENT_ZONE.x || y < PLACEMENT_ZONE.y ||
      x + def.w > PLACEMENT_ZONE.x + PLACEMENT_ZONE.w ||
      y + def.h > PLACEMENT_ZONE.y + PLACEMENT_ZONE.h) {
      return { ok: false, reason: 'Keep furniture inside the café floor.' };
    }
    if (rectsOverlap(box, DOOR_KEEPOUT, -2)) {
      return { ok: false, reason: 'Leave the doorway clear.' };
    }
    for (const s of FIXED_OBSTACLES) {
      if (rectsOverlap(box, s, 2)) return { ok: false, reason: `Too close to the ${s.label}.` };
    }
    for (const item of this.state.furniture) {
      if (item.uid === ignoreUid) continue;
      const other = FURNITURE[item.itemId];
      if (!other) continue;
      if (def.walkable || other.walkable) continue;
      if (rectsOverlap(box, { x: item.x, y: item.y, w: other.w, h: other.h }, 4)) {
        return { ok: false, reason: 'Something is already there.' };
      }
    }
    const player = this.scene.player?.sprite;
    if (player && rectsOverlap(box, { x: player.x - 12, y: player.y - 10, w: 24, h: 16 }, 6)) {
      return { ok: false, reason: 'You are standing there.' };
    }
    return { ok: true };
  }

  commitPlacement() {
    const placement = this.placement;
    if (!placement) return;
    if (!placement.valid) {
      this.app.audio.play('error', 0.4);
      this.app.ui.toast(placement.reason || 'That spot will not work.', 'warn', 2200);
      return;
    }
    const { itemId, x, y, uid, fromStorage } = placement;
    if (uid) {
      const item = this.state.furniture.find((f) => f.uid === uid);
      if (item) { item.x = x; item.y = y; }
      this.app.ui.toast('Moved into place.', 'success');
    } else {
      if (fromStorage && (this.state.storage[itemId] || 0) > 0) {
        this.state.storage[itemId] -= 1;
        if (this.state.storage[itemId] <= 0) delete this.state.storage[itemId];
      }
      this.state.furniture.push({
        uid: `f_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        itemId, x, y,
      });
      this.app.ui.toast(`${FURNITURE[itemId].name} placed.`, 'success');
    }
    this.app.audio.play('click');
    this._finishPlacement();
    this._rebuildAll();
    this.scene.onFurnitureChanged?.();
    this.app.save();
    this.app.ui.refreshHud();
  }

  cancelPlacement(silent = false) {
    if (!this.placement) return;
    this._finishPlacement();
    if (!silent) this.app.ui.toast('Placement cancelled.', 'warn');
  }

  _finishPlacement() {
    this.placement = null;
    this.scene.input.off('pointermove', this._pointerMove);
    this.scene.input.off('pointerdown', this._pointerDown);
    window.removeEventListener('keydown', this._keyEsc);
    if (this.ghost) {
      this.scene.tweens.killTweensOf(this.ghost);
      this.ghost.destroy();
    }
    this.ghost = null;
    this.app.ui.hidePlacementBar();
    this.scene.setUiOpen(false);
  }

  storeItem(uid) {
    const idx = this.state.furniture.findIndex((f) => f.uid === uid);
    if (idx < 0) return;
    const [item] = this.state.furniture.splice(idx, 1);
    this.state.storage[item.itemId] = (this.state.storage[item.itemId] || 0) + 1;
    if (this.placement) this._finishPlacement();
    this._rebuildAll();
    this.scene.onFurnitureChanged?.();
    this.app.save();
    this.app.ui.refreshHud();
    this.app.ui.toast(`${FURNITURE[item.itemId].name} tucked into storage.`, 'success');
    this.app.ui.openArrange();
  }

  moveItem(uid) {
    const item = this.state.furniture.find((f) => f.uid === uid);
    if (!item) return;
    this.app.ui.closeModals();
    this.beginPlacement(item.itemId, { uid });
  }

  placeFromStorage(itemId) {
    if ((this.state.storage[itemId] || 0) <= 0) return;
    this.app.ui.closeModals();
    this.beginPlacement(itemId, { fromStorage: true });
  }

  addToStorage(itemId, count = 1) {
    this.state.storage[itemId] = (this.state.storage[itemId] || 0) + count;
  }
}
