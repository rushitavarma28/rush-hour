export class InteractionSystem {
  constructor(scene) {
    this.scene = scene;
    this.app = scene.app;
    this.statics = [];
    this.current = null;
    this.lastCurrentId = null;
    this.scene.input.on('pointerdown', (pointer) => this.onPointerDown(pointer));
  }

  add(entry) {
    if (!entry || !entry.id) return;
    this.statics.push(entry);
  }

  setStatics(entries) {
    this.statics = entries.filter(Boolean);
  }

  all() {
    const dynamic = this.scene.customerManager?.getInteractables?.() || [];
    return [...this.statics, ...dynamic];
  }

  // The interaction nearest to the player, used for the [E] prompt.
  nearest(px, py) {
    let best = null;
    let bestScore = Infinity;
    for (const item of this.all()) {
      const range = item.range || 60;
      const dx = item.x - px;
      const dy = item.y - py;
      const dist = Math.hypot(dx, dy);
      if (dist > range) continue;
      if (dist < bestScore) {
        bestScore = dist;
        best = item;
      }
    }
    return best;
  }

  update() {
    const player = this.scene.player?.sprite;
    if (!player) return;
    const next = this.scene.isUiOpen || this.scene.worldPaused
      ? null
      : this.nearest(player.x, player.y);
    if (next && this.current && next.id === this.current.id) {
      // Refresh the cached entry (labels change as the customer's state does)
      // without re-triggering sounds and DOM writes every single frame.
      this.current = next;
      if (next.label !== this._label) {
        this._label = next.label;
        this.app.ui?.setPrompt(next.label);
      }
      return;
    }
    if (this.current?.kind === 'customer') this.current.customer.setHighlight(false);
    this.current = next;
    if (next) {
      if (next.kind === 'customer') next.customer.setHighlight(true);
      this._label = next.label;
      this.app.ui?.setPrompt(next.label);
      this.app.audio.play('hover', 0.25);
      if (next.id !== this.lastCurrentId) this.lastCurrentId = next.id;
    } else {
      this._label = null;
      this.app.ui?.clearPrompt();
      this.lastCurrentId = null;
    }
  }

  tryInteract() {
    if (this.scene.isUiOpen || this.scene.worldPaused) return false;
    const player = this.scene.player?.sprite;
    // Always re-check what is actually closest right now — the player may have
    // walked away from whatever was highlighted a moment ago.
    const item = (player ? this.nearest(player.x, player.y) : null) || this.current;
    if (!item) return false;
    this.run(item);
    return true;
  }

  run(item) {
    if (!item?.action) return;
    this.app.audio.play('click', 0.6);
    item.action(item);
  }

  requestInteract(id) {
    const item = this.all().find((entry) => entry.id === id);
    if (!item) return;
    const player = this.scene.player.sprite;
    const dist = Math.hypot(item.x - player.x, item.y - player.y);
    if (dist <= (item.range || 60) * 0.95) {
      this.run(item);
      return;
    }
    const nav = this.scene.playerNav || this.scene.nav;
    const stand = item.stand || nav.nearestWalkable(item.x, item.y + 52) || { x: item.x, y: item.y + 60 };
    this.app.ui.toast('Walking over…', 'info', 900);
    this.scene.playerController.walkTo(stand.x, stand.y, () => {
      const close = this.nearest(this.scene.player.sprite.x, this.scene.player.sprite.y);
      if (close && close.id === id) this.run(close);
      else this.run(item);
    });
  }

  onPointerDown(pointer) {
    if (pointer.rightButtonDown && pointer.rightButtonDown()) return;
    if (this.scene.isUiOpen || this.scene.worldPaused) return;
    if (this.scene.furnitureManager?.placement) return;

    const wx = pointer.worldX;
    const wy = pointer.worldY;
    let target = null;
    let best = Infinity;
    for (const item of this.all()) {
      const r = item.clickRadius || 34;
      const dx = item.x - wx;
      const dy = item.y - wy;
      const d = Math.hypot(dx, dy);
      if (d < Math.max(r, 26) && d < best) { best = d; target = item; }
    }
    if (target) {
      this.requestInteract(target.id);
      return;
    }
    // Click the floor to walk there (only inside the café floor).
    if (wy > 120 && wy < 516 && wx > 20 && wx < 940) {
      this.scene.playerController.walkTo(wx, wy);
    }
  }
}
