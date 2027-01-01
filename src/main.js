import Phaser from 'phaser';
import './styles/main.css';
import { app } from './app.js';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { CafeScene } from './scenes/CafeScene.js';
import { LayoutManager } from './systems/LayoutManager.js';
import { TouchControls } from './systems/TouchControls.js';

// Mobile viewport/safe-area setup lives in source so the entry HTML stays
// untouched. viewport-fit=cover lets CSS env() respect notches and home bars;
// the legacy rotate hint is removed now that portrait gameplay is supported.
function configureViewport() {
  const viewport = document.querySelector('meta[name="viewport"]');
  if (viewport) {
    const content = viewport.getAttribute('content') || 'width=device-width, initial-scale=1.0';
    if (!/viewport-fit\s*=/.test(content)) viewport.setAttribute('content', `${content}, viewport-fit=cover`);
  }
  const metas = [
    ['format-detection', 'telephone=no'],
    ['apple-mobile-web-app-capable', 'yes'],
    ['mobile-web-app-capable', 'yes'],
  ];
  for (const [name, content] of metas) {
    if (document.head.querySelector(`meta[name="${name}"]`)) continue;
    const meta = document.createElement('meta');
    meta.name = name;
    meta.content = content;
    document.head.append(meta);
  }
  document.getElementById('rotate-hint')?.remove();
}
configureViewport();

app.boot();

// Responsive stage + touch overlay. The layout manager keeps the 960x540
// café scaled and centered on every screen and swaps the HTML interface into
// a real-pixel responsive layout on phones/tablets; touch controls drive the
// exact same player controller, physics and interaction systems as desktop.
const layout = new LayoutManager(app);
app.layout = layout;
layout.init();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 960,
  height: 540,
  backgroundColor: '#2b211b',
  pixelArt: false,
  antialias: true,
  roundPixels: false,
  disableContextMenu: true,
  resolution: 1,
  input: {
    activePointers: 3,
  },
  render: {
    antialias: true,
    powerPreference: 'high-performance',
  },
  scale: {
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: 960,
    height: 540,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scene: [BootScene, MenuScene, CafeScene],
});

app.game = game;
layout.attachGame(game);
app.touch = new TouchControls(app);

// Keep the browser's context menu out of the café while playing.
document.addEventListener('contextmenu', (event) => {
  if (event.target.closest?.('#game-frame, #ui-root, #touch-layer')) event.preventDefault();
});

// iOS Safari: block pinch / double-tap page zoom so it cannot fight the joystick.
document.addEventListener('gesturestart', (event) => event.preventDefault());

// Pause the little jazz loop when the tab goes quiet.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    app.touch?.resetJoystick?.();
    app.audio?.suspendMusic?.();
  } else {
    app.audio?.resumeMusic?.();
    layout.update();
  }
});
