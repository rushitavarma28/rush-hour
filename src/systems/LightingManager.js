import Phaser from 'phaser';
import { phaseFor, CLOSE_TIME } from './DayCycle.js';
import { bus } from '../game/EventBus.js';

export const EVENING_START = 17 * 60;

function smoothstep(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// 0 = full natural daylight, 1 = deep evening.
// The light starts to soften a little before the evening phase begins at
// 5 PM, reaches a soft dusk at 5 PM and settles into full evening by 7 PM.
export function darknessAt(minutes) {
  if (minutes <= 16 * 60 + 30) return 0;
  if (minutes < EVENING_START) {
    return 0.35 * smoothstep(16 * 60 + 30, EVENING_START, minutes);
  }
  if (minutes < 19 * 60) {
    return 0.35 + 0.65 * smoothstep(EVENING_START, 19 * 60, minutes);
  }
  return 1;
}

// Bulb positions for the string lights painted along the top of the room
// (mirrors drawStringLights in roomArt.js, in screen coordinates).
const STRING_POINTS = [
  [0, 4], [48, 8], [96, 5], [144, 9], [192, 5], [240, 9],
  [288, 5], [336, 9], [384, 5], [432, 8], [480, 4],
];

function stringBulbPositions() {
  const out = [];
  for (let i = 0; i < STRING_POINTS.length - 1; i++) {
    const [x1, y1] = STRING_POINTS[i];
    const [x2, y2] = STRING_POINTS[i + 1];
    const mx = (x1 + x2) / 2;
    const my = Math.max(y1, y2) + 6;
    for (let t = 0.16; t < 0.96; t += 0.27) {
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
      out.push({ x: x * 2, y: (y + 1.6) * 2 });
    }
  }
  return out;
}

// Warm pools of light that come on with the café lamps. Coordinates are
// screen pixels; sx/sy scale the soft radial 'fx_glow' texture.
const LAMP_POOLS = [
  // over the counter and back bar
  { x: 388, y: 246, sx: 5.6, sy: 2.7, a: 0.36, pulse: 0.05 },
  { x: 226, y: 214, sx: 1.8, sy: 1.4, a: 0.25, pulse: 0.05 },
  { x: 618, y: 214, sx: 1.9, sy: 1.4, a: 0.25, pulse: 0.05 },
  { x: 530, y: 220, sx: 1.3, sy: 1.1, a: 0.19, pulse: 0.05 },
  // sideboard and pantry corner
  { x: 822, y: 256, sx: 2.8, sy: 1.6, a: 0.25, pulse: 0.05 },
  // seating floor
  { x: 480, y: 386, sx: 4.7, sy: 2.4, a: 0.2, pulse: 0.04 },
  { x: 158, y: 368, sx: 2.4, sy: 1.8, a: 0.16, pulse: 0.04 },
  { x: 782, y: 420, sx: 2.6, sy: 1.9, a: 0.16, pulse: 0.04 },
  // little wash around the counter-front switch
  { x: 360, y: 252, sx: 1.05, sy: 1.05, a: 0.26, pulse: 0.03 },
];

export class LightingManager {
  constructor(app) {
    this.app = app;
    this.scene = null;
    this.duskOverlay = null;
    this.warmWash = null;
    this.glows = [];
    this.switchSprite = null;
    this.duskAmt = 0;
    this.warmAmt = 0;
    this.strength = 0;
    this._t = 0;
    this._closingLocked = false;
    this._onShutdown = null;
  }

  get state() {
    return this.app.state;
  }

  get isOn() {
    return !!this.state?.lightsOn;
  }

  isEvening(time = this.state?.time ?? 0) {
    return phaseFor(time) === 'evening';
  }

  isClosing(time = this.state?.time ?? 0) {
    return time >= CLOSE_TIME - 0.001;
  }

  // Wording for the world interaction prompt.
  promptLabel() {
    const time = this.state?.time ?? 0;
    if (this.isOn) {
      return this.isClosing(time)
        ? 'Switch off the café lights to close'
        : 'Switch the café lights OFF';
    }
    if (this.isEvening(time) && !this.isClosing(time)) {
      return 'Switch the café lights ON';
    }
    if (this.isClosing(time)) return 'The café is closed';
    return 'Light switch · daylight';
  }

  // ------------------------------------------------------------------
  // Scene binding
  // ------------------------------------------------------------------
  attach(scene) {
    this.detach();
    this.scene = scene;
    this._closingLocked = false;
    this._t = 0;

    // Daytime always means every interior lamp is off.
    if (!this.isEvening() && this.isOn) this.state.lightsOn = false;

    // Cool dusk multiply layer over the whole room, under the warm lamps.
    this.duskOverlay = scene.add.rectangle(0, 0, 960, 540, 0x2c3860, 1)
      .setOrigin(0, 0)
      .setDepth(6800)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.duskOverlay.setAlpha(0);
    // Kept as a familiar handle for older code/tests.
    scene.lightOverlay = this.duskOverlay;

    // Soft golden wash that lifts the room when the lamps are on.
    this.warmWash = scene.add.rectangle(0, 0, 960, 540, 0xffbe78, 1)
      .setOrigin(0, 0)
      .setDepth(6890)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.warmWash.setAlpha(0);

    this.glows = [];
    const container = scene.add.container(0, 0).setDepth(6900);
    const addGlow = (cfg) => {
      const img = scene.add.image(cfg.x, cfg.y, 'fx_glow')
        .setScale(cfg.sx, cfg.sy)
        .setAlpha(0)
        .setVisible(false)
        .setBlendMode(Phaser.BlendModes.ADD);
      container.add(img);
      this.glows.push({
        img,
        a: cfg.a,
        pulse: cfg.pulse ?? 0,
        speed: cfg.speed ?? (1.1 + Math.random() * 0.6),
        phase: Math.random() * Math.PI * 2,
      });
    };

    // String-light bulbs twinkle over the back wall.
    for (const bulb of stringBulbPositions()) {
      addGlow({ x: bulb.x, y: bulb.y, sx: 0.46, sy: 0.46, a: 0.48, pulse: 0.22, speed: 1.6 + Math.random() * 1.2 });
    }
    // Broad warm pools over counters, furniture and the seating floor.
    for (const pool of LAMP_POOLS) addGlow(pool);

    // The counter-front switch itself. It lives on the wall face (depth 280,
    // the bottom edge of the counter), so a player standing at the counter in
    // front of it draws above the switch instead of appearing behind/under it.
    // The dusk/warm mood layers above still tint it along with the room.
    this.switchSprite = scene.add.image(346, 236, this.isOn ? 'fx_light_switch_on' : 'fx_light_switch_off')
      .setOrigin(0, 0)
      .setScale(0.62)
      .setDepth(280);

    this._onShutdown = () => this.detach(scene);
    scene.events.once('shutdown', this._onShutdown);

    this._snap();
  }

  detach(scene = null) {
    if (scene && this.scene !== scene) return;
    if (this.scene && this._onShutdown) {
      this.scene.events?.off('shutdown', this._onShutdown);
    }
    this._onShutdown = null;
    this.scene = null;
    this.duskOverlay = null;
    this.warmWash = null;
    this.glows = [];
    this.switchSprite = null;
    this.duskAmt = 0;
    this.warmAmt = 0;
    this.strength = 0;
  }

  _targets() {
    const state = this.state;
    if (!state) return { dusk: 0, warm: 0, strength: 0 };
    const dark = darknessAt(state.time);
    const on = this.isOn;
    if (!on) return { dusk: dark * 0.52, warm: 0, strength: 0 };
    return {
      dusk: dark * 0.13,
      warm: 0.04 + 0.03 * dark,
      strength: 1,
    };
  }

  _snap() {
    const t = this._targets();
    this.duskAmt = t.dusk;
    this.warmAmt = t.warm;
    this.strength = t.strength;
    this._apply();
  }

  // Re-evaluate immediately (smoothly by default, snapped when `instant`).
  refresh(_phase = null, instant = false) {
    if (!this.scene) return;
    if (instant) {
      this._snap();
      return;
    }
    this._apply();
  }

  update(dtMs) {
    if (!this.scene || !this.duskOverlay) return;
    const state = this.state;
    if (!state) return;

    // Safety net: daylight can never keep the lamps on.
    if (state.lightsOn && !this.isEvening(state.time)) {
      state.lightsOn = false;
      this._syncSwitch();
      bus.emit('lighting:changed');
      this.app.ui?.refreshHud?.();
    }

    const dt = Math.min(0.1, dtMs / 1000);
    const target = this._targets();
    const k = 1 - Math.exp(-4.2 * dt);
    this.duskAmt += (target.dusk - this.duskAmt) * k;
    this.warmAmt += (target.warm - this.warmAmt) * k;
    this.strength += (target.strength - this.strength) * k;
    this._t += dt;
    this._apply();
  }

  _apply() {
    if (!this.scene || !this.duskOverlay) return;
    if (Math.abs(this.duskAmt) < 0.0015) this.duskAmt = 0;
    if (Math.abs(this.warmAmt) < 0.0008) this.warmAmt = 0;
    if (Math.abs(this.strength) < 0.0015) this.strength = 0;
    this.duskOverlay.setAlpha(this.duskAmt);
    this.warmWash.setAlpha(this.warmAmt);
    const s = this.strength;
    for (const g of this.glows) {
      const twinkle = g.pulse
        ? (1 - g.pulse) + g.pulse * (0.5 + 0.5 * Math.sin(this._t * g.speed + g.phase))
        : 1;
      const a = g.a * s * twinkle;
      g.img.setAlpha(a).setVisible(a > 0.004);
    }
    // Floor lamps and any other furniture glows follow the café lamps.
    const fm = this.scene.furnitureManager;
    if (fm?.sprites) {
      for (const sprite of fm.sprites.values()) {
        if (!sprite.glow) continue;
        const swing = 0.92 + 0.08 * Math.sin(this._t * 1.25 + (sprite.x || 0) * 0.01);
        const a = 0.36 * s * swing;
        sprite.glow.setAlpha(a).setVisible(a > 0.004);
      }
    }
  }

  _syncSwitch() {
    if (this.switchSprite) {
      this.switchSprite.setTexture(this.isOn ? 'fx_light_switch_on' : 'fx_light_switch_off');
    }
  }

  // ------------------------------------------------------------------
  // Interaction
  // ------------------------------------------------------------------
  toggle() {
    const state = this.state;
    if (!state || !this.scene || this.scene.ending) return false;
    const time = state.time;

    if (state.lightsOn) {
      state.lightsOn = false;
      this._syncSwitch();
      this.app.audio?.play('switch', 0.7);
      this.app.save?.();
      bus.emit('lighting:changed');
      this.app.ui?.refreshHud?.();
      if (this.isClosing(time)) {
        if (!this._closingLocked) {
          this._closingLocked = true;
          this.app.ui?.toast('Lights off. The café settles into the dark — locking up for the night.', 'success', 2800);
          this.scene.time.delayedCall(1100, () => {
            if (this.scene && !this.scene.ending) this.scene.endDay(false);
          });
        }
      } else {
        this.app.ui?.toast('Café lights off. The dusk settles back in.', 'info', 2200);
      }
      return true;
    }

    if (!this.isEvening(time)) {
      this.app.audio?.play('error', 0.3);
      this.app.ui?.toast('It is still daylight. The café lamps can wait until evening.', 'info', 2800);
      return false;
    }
    if (this.isClosing(time)) {
      this.app.audio?.play('error', 0.3);
      this.app.ui?.toast('Closing time. The lights stay off while you lock up.', 'info', 2400);
      return false;
    }

    state.lightsOn = true;
    this._syncSwitch();
    this.app.audio?.play('switch', 0.7);
    this.app.save?.();
    bus.emit('lighting:changed');
    this.app.ui?.refreshHud?.();
    this.app.ui?.toast('Café lights on. Warm and golden.', 'success', 2200);
    return true;
  }
}
