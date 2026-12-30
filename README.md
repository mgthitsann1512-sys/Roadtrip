# Happy Road Trip — Prototype

A first playable 3D driving prototype for mobile, tablet and desktop browsers.

## Run locally
Because `game.js` uses JavaScript modules, serve this folder from a local web server (do not open `index.html` directly as a file).

If Python is installed:
```bash
python -m http.server 8000
```
Then open `http://localhost:8000`.

## Publish with GitHub Pages
1. Create a GitHub repository, for example `happy-road-trip`.
2. Upload all files in this folder to the repository root.
3. Open Settings → Pages.
4. Select Deploy from a branch, choose `main` and `/ (root)`, then Save.
5. Open the published Pages URL.

## Controls
- Phone/tablet: on-screen left, right, accelerator and brake buttons.
- PC: arrow keys or WASD.
- Menu button returns to the start screen; Pause pauses driving.

## Current prototype scope
- 3D road, landscape, trees, car and chase camera.
- Mobile touch controls and keyboard controls.
- Speed display and basic acceleration/braking.
- PWA manifest and service-worker shell cache.

## Not implemented yet
- Multiplayer networking / rooms.
- Real-world map, terrain streaming and destinations.
- Car selection/customization and saved journeys.
- Fully offline 3D engine assets: Three.js is loaded from jsDelivr, so the first launch needs internet.

This is an original prototype inspired by the general road-trip driving concept. It does not copy the original site's source code, branding, artwork or assets.
