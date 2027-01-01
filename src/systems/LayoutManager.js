// ---------------------------------------------------------------------
// Cross-device layout: keeps the 960x540 café stage scaled and centered
// inside any viewport, and decides whether the interface should use the
// desktop frame layout or the responsive viewport layout on touch devices.
// ---------------------------------------------------------------------

const DESIGN_W = 960;
const DESIGN_H = 540;

export class LayoutManager {
  constructor(app) {
    this.app = app;
    this.stage = null;
    this.frame = null;
    this.root = null;
    this.touchLayer = null;

    this.width = 960;
    this.height = 540;
    this.scale = 1;
    this.frameX = 0;
    this.frameY = 0;
    this.frameW = 960;
    this.frameH = 540;

    this.coarse = false;
    this.hasTouch = false;
    this.touchMode = false;
    this.mobileUI = false;
    this.portrait = false;
    this.landscape = true;

    this._onResize = () => this.update();
    this._onOrientation = () => {
      // iOS reports stale dimensions on the orientationchange tick.
      this.update();
      setTimeout(() => this.update(), 180);
    };
    this._onTouchStart = (event) => {
      if (event.touches?.length === 0) return;
      if (!this.touchMode) {
        this.touchMode = true;
        this.updateClasses();
        this.update({ preserveTouch: true });
        this.app.ui?.onLayoutChange?.();
      }
    };
    this._onPointerDown = (event) => {
      if (event.pointerType !== 'touch') return;
      if (!this.touchMode) {
        this.touchMode = true;
        this.updateClasses();
        this.update({ preserveTouch: true });
        this.app.ui?.onLayoutChange?.();
      }
    };
  }

  init() {
    this.stage = document.getElementById('stage');
    this.frame = document.getElementById('game-frame');
    this.root = document.getElementById('ui-root');

    const coarseQuery = window.matchMedia?.('(pointer: coarse)');
    const noHover = window.matchMedia?.('(hover: none)');
    this.coarse = !!coarseQuery?.matches;
    this.hasTouch = (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window;
    // Primary touch devices start in touch mode immediately; hybrid laptops
    // with a mouse/trackpad keep the desktop UI until the screen is touched.
    this.touchMode = this.coarse || (this.hasTouch && !!noHover?.matches);

    window.addEventListener('resize', this._onResize, { passive: true });
    window.addEventListener('orientationchange', this._onOrientation, { passive: true });
    window.visualViewport?.addEventListener('resize', this._onResize, { passive: true });
    window.visualViewport?.addEventListener('scroll', this._onResize, { passive: true });
    window.addEventListener('touchstart', this._onTouchStart, { passive: true, capture: true });
    window.addEventListener('pointerdown', this._onPointerDown, { passive: true, capture: true });

    this.updateClasses();
    this.update({ initial: true });
  }

  attachTouchLayer(layer) {
    this.touchLayer = layer;
  }

  attachGame(game) {
    this.game = game;
    this.update();
  }

  viewport() {
    const vv = window.visualViewport;
    const width = Math.max(1, Math.round(vv?.width || window.innerWidth || 1));
    const height = Math.max(1, Math.round(vv?.height || window.innerHeight || 1));
    const offsetLeft = vv?.offsetLeft || 0;
    const offsetTop = vv?.offsetTop || 0;
    return { width, height, offsetLeft, offsetTop };
  }

  updateClasses() {
    const vp = this.viewport();
    this.width = vp.width;
    this.height = vp.height;
    this.portrait = vp.height > vp.width;
    this.landscape = !this.portrait;
    this.mobileUI = this.touchMode && (this.coarse || Math.min(vp.width, vp.height) <= 900);

    const body = document.body;
    body.classList.toggle('touch-mode', this.touchMode);
    body.classList.toggle('mobile-ui', this.mobileUI);
    body.classList.toggle('portrait', this.portrait);
    body.classList.toggle('landscape', this.landscape);
    body.classList.toggle('coarse-touch', this.coarse);

    // Root needs to live outside the transformed frame for the responsive
    // viewport UI; desktop keeps it inside the 960x540 frame.
    if (this.root && this.stage && this.frame) {
      if (this.mobileUI) {
        if (this.root.parentElement !== this.stage) this.stage.append(this.root);
      } else if (this.root.parentElement !== this.frame) {
        this.frame.append(this.root);
      }
    }
  }

  update({ initial = false, preserveTouch = false } = {}) {
    const vp = this.viewport();
    this.width = vp.width;
    this.height = vp.height;
    this.updateClasses();

    // Keep the existing desktop breathing room; touch screens get smaller
    // margins so the café uses as much of the display as possible.
    const margin = this.touchMode ? 6 : (this.width < 820 ? 6 : 20);
    const scale = Math.min(
      (this.width - margin * 2) / DESIGN_W,
      (this.height - margin * 2) / DESIGN_H,
    );
    this.scale = Math.max(0.2, scale);
    this.frameW = DESIGN_W * this.scale;
    this.frameH = DESIGN_H * this.scale;
    this.frameX = vp.offsetLeft + (this.width - this.frameW) / 2;
    this.frameY = vp.offsetTop + (this.height - this.frameH) / 2;

    if (this.frame) {
      this.frame.style.transform = `translate(${this.frameX.toFixed(2)}px, ${this.frameY.toFixed(2)}px) scale(${this.scale.toFixed(4)})`;
    }

    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--app-width', `${this.width}px`);
    rootStyle.setProperty('--app-height', `${this.height}px`);
    rootStyle.setProperty('--frame-scale', this.scale.toFixed(4));

    // Keep Phaser's pointer mapping in sync with the resized canvas frame.
    try { this.game?.scale?.refresh?.(); } catch { /* not booted yet */ }

    if (!initial) {
      this.app.touch?.onLayoutChange?.(preserveTouch);
    }
  }

  // Convert a 960x540 game-world point into coordinates inside #ui-root.
  worldToUi(x, y) {
    if (!this.mobileUI) return { x, y };
    return {
      x: this.frameX + (x / DESIGN_W) * this.frameW,
      y: this.frameY + (y / DESIGN_H) * this.frameH,
    };
  }

  get isTouchLike() {
    return this.touchMode;
  }
}
