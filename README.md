# Orbit Salvage

Orbit Salvage is a browser game about guiding a growing black hole. The four city stages grow from a 12-block lakeside neighborhood to a 25-block market town, a 49-block urban district, and an 88-block metropolis with two tower centers. Each map has its own street widths, starting point, traffic lanes, and object pool. Three original space stages are available via the link below the game.

## Run locally

Open `index.html` in a browser. No build step or dependency install is required.

Controls are pointer or touch drag, arrow keys, and `WASD`. The project is a local prototype and does not include ads, payments, accounts, or persistence.

## Dev mode

Open `dev.html` or click `Dev mode` in the game header. You can edit item labels, points, stage targets, timers, and map generation. Save with `Lưu cấu hình` and use `Thử màn` next to any city stage to test it directly. The configuration is stored in browser `localStorage` and can be exported or imported as JSON. A saved single-city configuration from version 2 carries over to the third city stage.

## Deploy

This is a static site. Vercel can deploy it directly from the project root without a build command.
