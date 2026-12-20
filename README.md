# VANNDIK TERRITORIES: THE ULTIMATE DRIVER TRIAL

An independent, zero-cost browser racing game in the fictional VANNDIK universe. VANNDIK is the organizer of the trials; the first game selects a personal driver for VANNDIK.

## Play
https://dickv940-star.github.io/vanndik-territories/

## Current repository state
- Existing browser prototype and Three.js 3D scene are retained.
- The 3D scene currently uses procedural geometry and a shared oval road; it is not yet the final production-quality racing experience.
- Existing 10-vehicle selection/progression and the 1–6 phone-controller signaling implementation are retained. End-to-end multiplayer testing is still required.
- Modular JSON content catalogs have been added for cars, drivers, helmets, costumes, and wheels.
- A 30-entry circuit specification has been added under `levels/levels.json`. Each level has its own closed-spline control-point data, environment, time of day, weather, challenge, and reward configuration. These configurations are data foundations; the current live renderer/gameplay has not yet been converted to consume all 30 geometries.
- `src/content-registry.js` loads and validates catalog data independently of the gameplay code.

## Content structure
- `levels/levels.json`: 30 individual circuit definitions.
- `catalog/cars.json`: vehicle definitions and unlock/stat data.
- `catalog/drivers.json`: driver catalog.
- `catalog/helmets.json`: helmet catalog.
- `catalog/costumes.json`: costume catalog.
- `catalog/wheels.json`: wheel catalog.
- `src/content-registry.js`: reusable JSON loader and basic validation.
- `assets/`: reserved for original or appropriately licensed GLB/GLTF models, textures, and audio.

## Adding content
1. Add the original or appropriately licensed asset under the matching `assets/` category.
2. Add an item with a unique stable `id` and the correct asset path to the matching JSON catalog.
3. Keep required fields and unlock/stat data valid.
4. Run catalog validation and test the asset in the game before publishing.
5. Commit and push. GitHub Pages serves the updated static build.

Adding a catalog entry alone does not create a 3D model: the referenced asset must exist and be tested. Existing placeholder paths are reserved slots, not shipped model files.

## Controls
- Accelerate: W / Arrow Up / GAS
- Brake: S / Arrow Down / BRAKE
- Steer: A/D / Arrow Left/Right
- Pause: Escape

## Zero-cost policy
No paid APIs, subscriptions, paid game services, or paid runtime fallback. The browser game is hosted as a static GitHub Pages project. The optional online controller relay uses the project's Cloudflare Worker/Durable Object and remains subject to free-tier limits.

## Project independence
This repository is separate from the VANNDIK website/CMS repository. Work here does not modify the main VANNDIK website or its applications.
