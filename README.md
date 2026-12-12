# RUSH HOUR

> a café after hours

A cozy, top-down pixel-art café simulation built with Phaser 3, vanilla JavaScript, and Vite. Brew drinks by hand, take orders from regulars, decorate the room, and keep the lights on until closing time.

## Run it

```bash
npm install
npm run dev
```

Open the local address Vite prints (usually `http://localhost:5173`).

For a production build:

```bash
npm run build
npm run preview
```

## Controls

- **WASD / arrow keys** — walk
- **Click the floor** — walk there
- **E / Enter** — interact with what's nearby
- **Esc** — close menus, cancel placement, open the pause menu
- **Click a customer** — take an order / chat
- **Click a tray drink** — pour it out
- **Right-click a tray drink** — pour it out

## What's in the café

- Six handcrafted drinks from the start, plus story/day unlockables
- A timing-based brewing minigame with ingredient and quality scoring
- Six recurring regulars with four-chapter story arcs, plus eight walk-in locals
- Day cycle from 7:00 AM to 10:00 PM with morning, afternoon, and evening lighting
- Ingredient stock, shopping, upgrades, furniture buying, moving, storing, and placement
- Tips, rent, reputation, daily reports, and end-of-day summaries
- Autosave, manual save, Continue, save validation, and a New Game overwrite warning
- Procedural pixel art and a procedural Web Audio jazz loop — zero external image or audio files
- Responsive scaling with a landscape hint on portrait phones

## Project shape

```
src/
  app.js            app lifecycle, saves, scene transitions
  main.js           Phaser bootstrap and frame scaling
  scenes/           Boot, Menu, Cafe
  systems/          save, economy, coffee, customers, story, day cycle, navigation, audio
  entities/         player and customer
  ui/               HUD, coffee station, dialogue, shop, report, modals
  game/art/         runtime canvas pixel-art generators
  data/             recipes, customers, dialogue, furniture, upgrades
  styles/           HTML/CSS interface chrome
```

Save data lives in `localStorage` under `rushhour_save_v1`; audio settings live under `rushhour_settings_v1`.
