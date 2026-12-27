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
