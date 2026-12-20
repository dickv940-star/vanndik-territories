# Asset drop folders

Place only original or appropriately licensed assets here. Do not commit models copied from commercial games or reference screenshots.

## Expected folders
- `cars/`: car GLB/GLTF, front toward -Z, wheels at ground level.
- `drivers/`: full-body driver GLB/GLTF, ground-level origin, about 1.8 units tall.
- `helmets/`: helmet GLB/GLTF centered at the head attachment point.
- `costumes/`: full-body outfit GLB/GLTF using the same origin/scale convention as driver models.
- `wheels/`: wheel GLB/GLTF if a catalog wheel item references a standalone model.
- `sounds/`: original or appropriately licensed OGG/MP3/WAV files.
- `textures/`: textures referenced by models.

The initial catalog paths are placeholders until real assets are added. The game uses procedural fallbacks where no model file is present.
