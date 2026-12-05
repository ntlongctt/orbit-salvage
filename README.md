# Orbit Salvage

Orbit Salvage is a browser game about guiding a growing black hole. The main map is a 48-block city with moving cars, shops, houses, trees, and towers. Start with objects in the park, then move through the streets as larger objects become collectible. Three original space stages are available via the link below the game.

## Run locally

Open `index.html` in a browser. No build step or dependency install is required.

Controls are pointer or touch drag, arrow keys, and `WASD`. The project is a local prototype and does not include ads, payments, accounts, or persistence.

## Dev mode

Open `dev.html` or click `Dev mode` in the game header. You can edit item labels, points per item, each stage's target quantities, timer, map theme, and map generation. Dynamic mode keeps the stage's item types and target quantities, then randomizes a denser layout inside safe zones. The default maps use a taller playfield, more objects, staged item zones, and more hazards. Seed, minimum distance, and the per-run randomization switch are available for balancing and replay. Press `Lưu cấu hình`, then open the game to test the changes. The configuration is stored in browser `localStorage` and can be exported or imported as JSON.

## Deploy

This is a static site. Vercel can deploy it directly from the project root without a build command.
