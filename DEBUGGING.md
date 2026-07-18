# OrbitLab 5.0 Debugging Guide

## First checks in VS Code

Run these from the project root:

```bash
npm run check
npm run serve
```

Open:

```text
http://127.0.0.1:5500
```

## When loading stays at 0%

1. Press `F12` in the browser.
2. Open **Console**.
3. Look for the first red error.
4. Open **Network** and reload.
5. Filter by `JS`.
6. Confirm these return `200`:
   - `vendor/three.module.min.js`
   - `vendor/three.core.min.js`
   - `src/main.js`
   - `src/App.js`
   - `src/rendering/Renderer.js`

## Common errors

### `Failed to resolve module specifier "three"`

The page was opened with `file:///` or the import map was changed. Use `npm run serve` or Live Server.

### `GET ... three.core.min.js 404`

The vendor folder is incomplete. Both Three.js files are required.

### `WebGL context could not be created`

- enable browser hardware acceleration
- update the graphics driver
- test Edge, Chrome, or Firefox
- switch graphics quality to Balanced or Performance

### Fleet Link does not show another ship

- both tabs must use the same URL and port
- both tabs must use the same room code
- use different callsigns
- do not mix `localhost` and `127.0.0.1`; they count as different origins
- confirm BroadcastChannel is available in the browser

### Mining button remains disabled

- select Prospector-7, Helios-12, or Nyx Crystal
- move within the displayed mining range
- make sure cargo is below 100 units
- allow engine heat to fall below the critical level

### Jump drive unavailable

- wait until charge reaches 100%
- keep at least 12% fuel
- select a destination or launch a mission
- wait for cooldown to finish

## Useful browser console commands

The running app is exposed as:

```js
window.orbitLab
```

Inspect state:

```js
window.orbitLab.getState()
```

Select Astra Nox:

```js
window.orbitLab.selectObject("Astra Nox")
```

Select Prospector-7:

```js
window.orbitLab.selectObject("Prospector-7")
```

Reset mission and ship:

```js
window.orbitLab.resetShipAndMission()
```

## Reporting a bug

Capture:

- exact reproduction steps
- browser and version
- Console error text
- Network request with failing status
- screenshot or short recording
- output of `npm run check`
