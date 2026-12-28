import Phaser from 'phaser';
import './styles/main.css';
import { app } from './app.js';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { CafeScene } from './scenes/CafeScene.js';

app.boot();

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

// ---------------------------------------------------------------------
// Keep the fixed 960x540 frame centered and scaled to the viewport.
// ---------------------------------------------------------------------
const frame = document.getElementById('game-frame');
function fitFrame() {
  if (!frame) return;
  const margin = window.innerWidth < 820 ? 6 : 20;
  const scale = Math.min(
    (window.innerWidth - margin * 2) / 960,
    (window.innerHeight - margin * 2) / 540,
  );
  frame.style.transform = `scale(${Math.max(0.2, scale)})`;
}
window.addEventListener('resize', fitFrame);
window.addEventListener('orientationchange', fitFrame);
fitFrame();

// Right-clicking the tray offers "pour it out" in the interface, so keep the
// browser's context menu out of the café.
document.addEventListener('contextmenu', (event) => {
  if (event.target.closest?.('#game-frame')) event.preventDefault();
});

// Pause the little jazz loop when the tab goes quiet.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) app.audio?.suspendMusic?.();
  else app.audio?.resumeMusic?.();
});
