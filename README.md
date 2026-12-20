# VANNDIK TERRITORIES: THE ULTIMATE DRIVER TRIAL

An independent browser-based 3D racing game in the fictional VANNDIK universe. All trials are organized by VANNDIK, an elite global figure in the story. The first game selects the personal driver who earns a seat beside VANNDIK. Future games can expand this shared fictional universe.

## Play
https://dickv940-star.github.io/vanndik-territories/

## Implemented foundation
- Three.js 3D scene with procedural sports-car models and optional GLB/GLTF vehicle loading.
- Thirty catalog-driven circuit layouts. Each has unique control points, approximate length, championship, time of day, weather, target time, star thresholds, hazards, traffic settings, and rewards.
- Circuit spline geometry is used by the 3D road renderer and vehicle positioning.
- Environment scenery varies by biome: city, mountain, desert, forest, coast/island, industrial, and fallback terrain.
- Dynamic day/sunset/night/dawn lighting; rain, storm, fog, and snow particle/road effects.
- Local game modes: Championship (3 laps), Time Trial (1 lap), and Free Drive.
- Career progression with saved level unlocks, driver points, coins, stars, per-level best time, and records.
- Garage, catalog-driven car selection, paint color, wheel style, dealer unlocks, driver/helmet/costume studio with a 3D preview.
- Workshop parts with catalog-defined performance multipliers; nitro boost and handbrake controls.
- Audio controls for master, engine, synthesized music ambience, environment, tire, collision, and UI sound.
- Graphics quality and camera modes: chase, overhead, hood, cockpit-style close view.
- Keyboard, touch, and phone controller support; the online room relay supports up to six controller seats in its current design.

## Repository map
- `index.html`: game shell, race loop, 3D scene and renderer.
- `src/content-registry.js`: JSON catalog loader and validation.
- `src/game-ui.js`: garage, dealer, driver studio, workshop, game modes and settings.
- `src/driver-preview.js`: procedural driver preview and optional GLB/GLTF loading.
- `src/garage-preview.js`: rotating garage vehicle preview with optional GLB/GLTF loading.
- `src/audio-engine.js`: local Web Audio synthesis; no paid audio service.
- `levels/levels.json`: all 30 circuit definitions.
- `catalog/`: cars, drivers, helmets, costumes, wheels, tuning parts and audio channel definitions.
- `config/settings.json`: default graphics, audio, camera and control settings.
- `network/` and `controller.html`: online room signaling and phone controls.
- `scripts/`: catalog and JavaScript syntax validation.

## Add a vehicle, driver, helmet, costume or wheel
1. Put an original or appropriately licensed model in the corresponding `assets/<category>/` directory.
2. Use GLB/GLTF. For cars, use a consistent forward direction (front toward -Z), centered width, and wheels touching the ground. Name paint materials with `body`, `paint`, or `shell` so the in-game paint picker can recolor them. For drivers, use a ground-level origin and approximately human height. Helmet models should be centered and sized for the head attachment point; costume models should use the same scale/origin as the driver model.
3. Add a new item with a unique stable ID to the matching JSON catalog. Keep all required fields and a valid `/assets/...` model path.
4. For cars, define unlock level/points and speed, acceleration, handling, and braking stats. For tuning parts, define one or more of `speedMultiplier`, `accelerationMultiplier`, `handlingMultiplier`, `brakingMultiplier`, or `nitroMultiplier` under `effects`.
5. Run `npm run validate:content` and `node scripts/check-syntax.mjs`, test the model in the browser, then commit and push.

The game reads catalog additions without hardcoding each item into the race loop. A missing or invalid model falls back to procedural preview/game geometry; the catalog entry itself does not magically create a detailed 3D asset. The initial catalog model paths are reserved slots and may not yet have matching GLB files.

## Controls
- Accelerate: W / Arrow Up / touch GAS
- Brake: S / Arrow Down / touch BRAKE
- Steer: A/D / Arrow Left/Right
- Nitro: Shift / touch BOOST / phone BOOST (requires Nitro upgrade)
- Handbrake: Space / touch HANDBRAKE / phone HANDBRAKE
- Pause: Escape

## Zero-cost and project boundaries
- No paid APIs, paid game services, or paid runtime fallback.
- GitHub Pages hosts the static game. Three.js is loaded from a free CDN; the first load therefore requires an internet connection.
- The optional Cloudflare Worker/Durable Object controller relay is subject to free-tier quotas and is not unlimited.
- This repository is independent from the main VANNDIK website/CMS. Do not change the main website or its applications as part of this game.

## Verification status
Automated content and JavaScript syntax checks run in GitHub Actions. A passing CI check validates data and syntax, not visual quality or end-to-end gameplay. Browser testing of all 30 races, imported assets, mobile devices, and six simultaneous controllers remains required before calling the game production-ready.
