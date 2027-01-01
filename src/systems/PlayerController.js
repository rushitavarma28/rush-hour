import Phaser from 'phaser';

const SPEED = 152;
const CLICK_SPEED = 142;

export class PlayerController {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;
    this.cursors = scene.input.keyboard.createCursorKeys();
    this.keys = scene.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      escape: Phaser.Input.Keyboard.KeyCodes.ESC,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
    });
    this.autoPath = null;
    this.autoIndex = 0;
    this.autoCallback = null;
    this.touchVector = { x: 0, y: 0 };

    // Listen for the keypress itself instead of polling JustDown, so a quick
    // tap still registers even when keydown and keyup land in one frame.
    this.onKeyDown = (event) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key === 'e' || event.key === 'E') {
        this.scene.interactions?.tryInteract();
      } else if (event.key === 'Escape') {
        this.scene.app.ui.handleEscape();
      }
    };
    scene.input.keyboard.on('keydown', this.onKeyDown);
    scene.events.once('shutdown', () => {
      scene.input.keyboard?.off('keydown', this.onKeyDown);
    });
  }

  cancelAuto() {
    this.autoPath = null;
    this.autoCallback = null;
    this.autoIndex = 0;
  }

  // Called by the virtual joystick. Keyboard input still takes priority when
  // both are in use, and the vector is zeroed whenever the joystick is released.
  setTouchVector(x, y) {
    const nx = Number(x) || 0;
    const ny = Number(y) || 0;
    this.touchVector.x = Math.max(-1, Math.min(1, nx));
    this.touchVector.y = Math.max(-1, Math.min(1, ny));
  }

  walkTo(x, y, onArrive = null) {
    if (this.scene.isUiOpen || this.scene.worldPaused) return false;
    const start = this.player.sprite;
    const nav = this.scene.playerNav || this.scene.nav;
    // If the clicked point is inside a solid (or too close to one for the
    // player's body), walk to the nearest reachable cell instead of routing
    // toward an impossible point. Prefer the side of the obstacle facing the
    // player, and compare actual path lengths so a click on a wide fixture
    // never sends the player on a long detour to its far side.
    let path = null;
    if (nav.walkableAt(x, y)) {
      path = nav.findPath(start.x, start.y, x, y);
    } else {
      const targets = [];
      const near = nav.nearestWalkable(x, y);
      if (near) targets.push({ x: near.x, y: near.y });
      const dx = start.x - x;
      const dy = start.y - y;
      const d = Math.hypot(dx, dy) || 1;
      const ox = x + (dx / d) * 48;
      const oy = y + (dy / d) * 48;
      if (nav.walkableAt(ox, oy)) {
        targets.push({ x: ox, y: oy });
      } else {
        const toward = nav.nearestWalkable(ox, oy);
        if (toward) targets.push({ x: toward.x, y: toward.y });
      }
      let bestLen = Infinity;
      for (const t of targets) {
        const candidate = nav.findPath(start.x, start.y, t.x, t.y);
        if (!candidate.length) continue;
        let len = 0;
        let px = start.x, py = start.y;
        for (const pt of candidate) {
          len += Math.hypot(pt.x - px, pt.y - py);
          px = pt.x; py = pt.y;
        }
        if (len < bestLen) { bestLen = len; path = candidate; }
      }
    }
    if (!path || !path.length) {
      this.scene.app.ui.toast('I can\'t get there from here.', 'warn', 1200);
      return false;
    }
    this.autoPath = path;
    this.autoIndex = 0;
    this.autoCallback = onArrive;
    return true;
  }

  blocked() {
    return this.scene.worldPaused || this.scene.isUiOpen;
  }

  update(dtMs) {
    const p = this.player;
    if (this.blocked()) {
      p.sprite.body.setVelocity(0, 0);
      p.setMoving(false);
      p.idle();
      return;
    }
    const c = this.cursors;
    const k = this.keys;
    let dx = 0, dy = 0;
    if (c.left.isDown || k.left.isDown) dx -= 1;
    if (c.right.isDown || k.right.isDown) dx += 1;
    if (c.up.isDown || k.up.isDown) dy -= 1;
    if (c.down.isDown || k.down.isDown) dy += 1;

    // Analog joystick input: dead zone, then a gentle response curve so small
    // nudges let the player line up at counters and around tables precisely.
    let touchSpeed = 1;
    let usingTouch = false;
    if (dx === 0 && dy === 0) {
      const tvx = this.touchVector.x;
      const tvy = this.touchVector.y;
      const mag = Math.hypot(tvx, tvy);
      const dead = 0.16;
      if (mag > dead) {
        const amount = Math.min(1, (mag - dead) / (1 - dead));
        const curve = 0.35 + 0.65 * Math.pow(amount, 0.85);
        dx = (tvx / mag) * curve;
        dy = (tvy / mag) * curve;
        touchSpeed = 1;
        usingTouch = true;
      }
    }

    if (dx !== 0 || dy !== 0) {
      this.cancelAuto();
      if (!usingTouch && dx !== 0 && dy !== 0) {
        dx *= Math.SQRT1_2;
        dy *= Math.SQRT1_2;
      }
      p.sprite.body.setVelocity(dx * SPEED * touchSpeed, dy * SPEED * touchSpeed);
      p.setMoving(true);
      let dir;
      if (Math.abs(dx) > Math.abs(dy) + 0.01) dir = dx > 0 ? 'right' : 'left';
      else if (Math.abs(dy) > Math.abs(dx) + 0.01) dir = dy > 0 ? 'down' : 'up';
      else dir = p.dir;
      p.walk(dir);
      this.scene.tutorialStep?.('stepped');
    } else if (this.autoPath) {
      const target = this.autoPath[this.autoIndex];
      if (!target) {
        this.finishAuto();
      } else {
        const tdx = target.x - p.sprite.x;
        const tdy = target.y - p.sprite.y;
        const dist = Math.hypot(tdx, tdy);
        if (dist < 5) {
          this.autoIndex += 1;
          if (this.autoIndex >= this.autoPath.length) this.finishAuto();
        } else {
          const step = Math.min(dist, CLICK_SPEED * (Math.min(dtMs, 50) / 1000));
          p.sprite.body.setVelocity((tdx / dist) * CLICK_SPEED, (tdy / dist) * CLICK_SPEED);
          p.setMoving(true);
          if (Math.abs(tdx) > Math.abs(tdy) * 0.8) p.walk(tdx > 0 ? 'right' : 'left');
          else p.walk(tdy > 0 ? 'down' : 'up');
          if (dist < step + 4) {
            this.autoIndex += 1;
            if (this.autoIndex >= this.autoPath.length) this.finishAuto();
          }
        }
      }
    } else {
      p.sprite.body.setVelocity(0, 0);
      p.setMoving(false);
      p.idle();
    }
  }

  finishAuto() {
    const cb = this.autoCallback;
    this.cancelAuto();
    this.player.idle();
    if (cb) cb();
  }
}
