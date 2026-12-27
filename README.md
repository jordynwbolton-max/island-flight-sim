# Island flight simulator

A 3D flight simulator that runs in the browser and installs as a phone app (PWA). Five aircraft, an island with three airports, approach lights, chase/cockpit/orbit/tower cameras, keyboard, gamepad and touch controls. No build step.

Live: https://island-flight-sim.netlify.app

## Files
- `index.html`: the whole game (HTML, CSS and JavaScript)
- `three.min.js`: Three.js r128, kept locally so the app works offline
- `sw.js`: offline cache
- `manifest.webmanifest`, `icons/`: home-screen app icon and settings (`icons/icon.svg` is the source drawing)
- `_headers`, `netlify.toml`: Netlify hosting settings

## Updating
- Bump `VERSION` in `sw.js` whenever any file changes, so installed phones refresh.
- Deploy this folder as-is to Netlify (publish directory = repo root, no build command).

## Obstacles and traffic
Everything solid is registered with `obBox` / `obCyl` / `obSph` (hangars, control towers, town buildings, downtown towers, radio masts, wind turbines, trees) and checked every physics step. Other aircraft and balloons fly fixed loops (`TRAFFIC`); their altitudes are raised automatically to clear the terrain. Players can switch traffic off in the menu or with `T`.

## Tests
Headless checks with Playwright (`node tests/landings.js`, `node tests/obstacles.js`, `node tests/physics.js`, `node tests/portrait.js` for phone-layout screenshots): an autopilot lands every aircraft at every airport, collisions are checked, and takeoff/climb numbers are printed.
