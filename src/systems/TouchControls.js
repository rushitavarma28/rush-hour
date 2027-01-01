// ---------------------------------------------------------------------
// Touch overlay: an analog virtual joystick and a context-sensitive
// Interact button. It is a DOM sibling of the game frame so its physical
// touch targets stay comfortable on every screen size, and it drives the
// same PlayerController / InteractionSystem used by keyboard and mouse.
// ---------------------------------------------------------------------

export class TouchControls {
  constructor(app) {
    this.app = app;
    this.layer = null;
    this.joystick = null;
    this.knob = null;
    this.interactBtn = null;
    this.interactLabel = null;
    this.visible = false;
    this.activePointer = null;
    this.vector = { x: 0, y: 0 };
    this.center = { x: 0, y: 0 };
    this.maxTravel = 34;
    this.label = '';

    this._onMove = (event) => this.onPointerMove(event);
    this._onUp = (event) => this.onPointerUp(event);
    this.build();
  }

  build() {
    const layer = document.createElement('div');
    layer.id = 'touch-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = `
      <div class="touch-joystick" data-touch-joystick role="group" aria-label="Movement joystick">
        <div class="touch-stick-ring"></div>
        <div class="touch-stick-knob" data-touch-knob></div>
        <span class="touch-stick-caption">Move</span>
      </div>
      <button class="touch-interact idle" data-touch-interact type="button" aria-label="Interact">
        <span class="touch-interact-icon" aria-hidden="true">✦</span>
        <span class="touch-interact-label">Interact</span>
      </button>
    `;
    (document.getElementById('stage') || document.body).append(layer);
    this.layer = layer;
    this.joystick = layer.querySelector('[data-touch-joystick]');
    this.knob = layer.querySelector('[data-touch-knob]');
    this.interactBtn = layer.querySelector('[data-touch-interact]');
    this.interactLabel = layer.querySelector('.touch-interact-label');

    this.joystick.addEventListener('pointerdown', (event) => this.onPointerDown(event));
    this.joystick.addEventListener('contextmenu', (event) => event.preventDefault());
    window.addEventListener('pointermove', this._onMove, { passive: false });
    window.addEventListener('pointerup', this._onUp, { passive: true });
    window.addEventListener('pointercancel', this._onUp, { passive: true });
    window.addEventListener('blur', () => this.resetJoystick());

    this.interactBtn.addEventListener('click', (event) => {
      event.preventDefault();
      this.app.audio?.unlock?.();
      this.app.scene?.interactions?.tryInteract?.();
    });
    this.interactBtn.addEventListener('contextmenu', (event) => event.preventDefault());

    if (this.app.layout) this.app.layout.attachTouchLayer(layer);
    this.refresh();
  }

  // Show the controls only during free play in the café; menus, modals,
  // reports, dialogue and furniture placement hide them completely.
  refresh() {
    if (!this.layer) return;
    const app = this.app;
    const scene = app.scene;
    const inCafe = !!scene && !!scene.scene?.isActive?.();
    const blocked = !scene
      || scene.isUiOpen
      || scene.worldPaused
      || scene.ending
      || app.ui?.reportOpen
      || app.ui?.dialogueOpen
      || !!app.ui?.placement
      || !!app.furnitureManager?.placement;
    const show = !!(app.layout?.touchMode && inCafe && !blocked);
    if (show === this.visible) {
      if (!show) this.resetJoystick();
      return;
    }
    this.visible = show;
    this.layer.classList.toggle('visible', show);
    this.layer.setAttribute('aria-hidden', show ? 'false' : 'true');
    if (show) {
      // Keep descriptions in sync with the current control scheme.
      this.interactBtn.setAttribute('aria-label', this.label || 'Interact');
    } else {
      this.resetJoystick();
    }
  }

  onLayoutChange() {
    // A rotation or resize changes the joystick geometry; never leave a stuck
    // movement vector pointing from the old screen orientation.
    this.resetJoystick();
    this.refresh();
  }

  setPrompt(label) {
    this.label = label || '';
    if (!this.interactBtn) return;
    const ready = !!this.label;
    this.interactBtn.classList.toggle('ready', ready);
    this.interactBtn.classList.toggle('idle', !ready);
    this.interactLabel.textContent = ready ? this.label : 'Interact';
    this.interactBtn.setAttribute('aria-label', ready ? this.label : 'Interact');
    this.interactBtn.setAttribute('aria-disabled', ready ? 'false' : 'true');
  }

  onPointerDown(event) {
    if (!this.visible) return;
    if (this.activePointer != null) return;
    event.preventDefault();
    this.activePointer = event.pointerId;
    const rect = this.joystick.getBoundingClientRect();
    this.center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    const knobSize = this.knob.getBoundingClientRect().width || 48;
    this.maxTravel = Math.max(18, rect.width / 2 - knobSize / 2 - 4);
    try { this.joystick.setPointerCapture?.(event.pointerId); } catch { /* synthetic pointer */ }
    this.joystick.classList.add('active');
    this.updateVector(event.clientX, event.clientY);
  }

  onPointerMove(event) {
    if (this.activePointer == null || event.pointerId !== this.activePointer) return;
    if (!this.visible) {
      this.resetJoystick();
      return;
    }
    if (event.cancelable) event.preventDefault();
    this.updateVector(event.clientX, event.clientY);
  }

  onPointerUp(event) {
    if (this.activePointer == null || event.pointerId !== this.activePointer) return;
    this.resetJoystick();
  }

  updateVector(clientX, clientY) {
    const dx = clientX - this.center.x;
    const dy = clientY - this.center.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.001) {
      this.vector.x = 0;
      this.vector.y = 0;
      this.knob.style.transform = 'translate(-50%, -50%)';
    } else {
      const clamped = Math.min(dist, this.maxTravel);
      const nx = (dx / dist) * clamped;
      const ny = (dy / dist) * clamped;
      this.vector.x = nx / this.maxTravel;
      this.vector.y = ny / this.maxTravel;
      this.knob.style.transform = `translate(calc(-50% + ${nx.toFixed(1)}px), calc(-50% + ${ny.toFixed(1)}px))`;
    }
    this.app.scene?.playerController?.setTouchVector?.(this.vector.x, this.vector.y);
  }

  resetJoystick() {
    this.activePointer = null;
    this.vector.x = 0;
    this.vector.y = 0;
    this.joystick?.classList.remove('active');
    if (this.knob) this.knob.style.transform = 'translate(-50%, -50%)';
    this.app.scene?.playerController?.setTouchVector?.(0, 0);
  }
}
