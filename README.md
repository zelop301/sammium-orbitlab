# OrbitLabs 6.0 — Jovian Frontier Phase 7.2


## Phase 7.2 stabilized-flight hotfix

This build keeps all Phase 7 missions and save data while replacing the unstable navigation and camera behavior.

- Braking-distance autopilot speed control prevents repeated target overshoot.
- Moving-target velocity matching keeps Pathfinder aligned with orbiting moons.
- Acceleration-limited course corrections remove velocity snapping.
- Stable station keeping holds the selected safe-distance shell after arrival.
- Filtered autopilot attitude control removes rapid nose oscillation.
- Roll-reduced chase orientation keeps the ship's banking visible without whipping the camera.
- A damped position spring and smoothed look target stabilize third-person movement.
- Camera collision recovery pulls in quickly and returns outward gradually.
- Boost, storm, and gravity vibration are now low-amplitude coherent motion instead of frame jitter.
- The service-worker cache was bumped so browsers do not reuse the older Phase 7 flight code.

**Visual Identity & Mission Immersion** upgrades Phase 6 into a more cohesive, portfolio-ready simulator. It preserves the complete twelve-mission campaign while rebuilding Pathfinder-07, the singularity, the Aeon mothership, navigation cues, interface hierarchy, lighting, and performance-aware visual effects.

> All alien elements, black-hole placement, facilities, signals, discoveries, and operational measurements are fictional simulation content created for education and entertainment. Jupiter and the Galilean moons use deliberately compressed gameplay scale.

## Launch on Windows

1. Extract the entire ZIP into a normal folder.
2. Open `orbitlabs-jovian-frontier-phase7-stability-hotfix`.
3. Double-click `START_ORBITLABS.bat`.
4. Keep the PowerShell launcher window open while playing.
5. The launcher selects a free port from `8080` through `8090`, confirms the server is responding, and then opens the correct address.

The first successful launch needs an internet connection to retrieve the Three.js module. Phase 7.2 registers a service worker that caches the local game shell and the retrieved module for later offline launches in the same browser. Clearing browser site data removes that cache.

## Phase 7 additions

- **Pathfinder Flight Academy** with five action-driven tutorial steps
- **Manual orbital guidance** that assists target-relative capture without taking away flight control
- **Exploration, Science, and Command HUD modes** to reduce screen clutter
- Inertia-aware mouse steering and smoother visual banking
- Visible maneuvering-thruster feedback
- Third-person free-look with `Alt + Mouse`
- Chase-camera reset with `Home`
- Target approach-rate and orbital-capture telemetry
- Live developer profiler for FPS, frame time, draw calls, triangles, points, render scale, quality, and effect budget
- Automatic FULL, REDUCED, and MINIMAL visual-effect budgets
- Camera-shake toggle, vertical-look inversion, mouse sensitivity, and interface scaling
- Service-worker caching for offline-ready repeat launches
- Save schema version 7 with migration from Phase 2 through Phase 6 commander data
- Pathfinder-07 branding across the live simulator

## Preserved complete experience

- Twelve campaign missions from Europa Ice Survey through Intergalactic Hyperjump
- Jupiter, Io, Europa, Ganymede, and Callisto
- Fictional Jovian singularity and rotating Aeon mothership
- Third-person, cockpit, command, and photo views
- Twelve scientific instruments
- Nine R&D upgrades
- Four crew specialists with morale and fatigue
- Six repeatable side operations
- Radiation storms, heat, fuel, power, shielding, hull damage, and timed emergencies
- Adaptive procedural galaxy soundtrack
- Low, GT 1030 Optimized, High, and Ultra Cinematic graphics profiles
- Full-screen WebGL viewport watchdog from Graphics Hotfix 5.0.1

## Phase 7 controls

| Control | Action |
|---|---|
| Mouse | Steer Pathfinder-07 after clicking the simulation |
| Alt + Mouse | Third-person free-look |
| Mouse wheel | Adjust chase-camera distance |
| Home | Reset chase camera |
| W / S | Forward and reverse thrust |
| A / D | Strafe left and right |
| Q / E | Vertical thrust |
| Z / C | Roll |
| Shift | Boost |
| 1–5 | Select Jupiter or a Galilean moon |
| N | Select the fictional black hole |
| Y | Select the Aeon mothership |
| G | Toggle autopilot |
| Enter | Toggle manual orbital guidance |
| Tab | Cycle Exploration, Science, and Command HUD modes |
| ` | Toggle performance profiler |
| X | Start the active scan |
| P | Deploy mission payload |
| R | Service mission infrastructure |
| F | Emergency stabilizer |
| B | Respond to a timed anomaly |
| 6–9 | Change power routing |
| V | Cycle spacecraft cameras |
| M | Tactical map |
| L | Campaign console |
| U | R&D laboratory |
| J | Crew command |
| O | Side operations |
| K | Scientific codex |
| T | Photo mode |
| Space | Capture a frame in photo mode |
| I | Toggle galaxy soundtrack |

## Recommended graphics setup

For a GT 1030, Ryzen 5-class CPU, and 8 GB RAM:

- Start with **GT 1030 Optimized**
- Keep **Adaptive Performance** enabled
- Use 1920 × 1080 or lower
- Leave the live effect budget automatic
- Use Ultra Cinematic mainly for screenshots
- Open the profiler with the backquote key to inspect frame time and draw calls

## Commander saves

Phase 7 checks browser saves in this order:

1. Phase 7
2. Phase 6
3. Phase 5
4. Phase 4
5. Phase 3
6. Phase 2

Compatible campaign progress, science, discoveries, upgrades, crew data, side operations, ship condition, position, camera settings, graphics preferences, and accessibility preferences are retained. Migrated data is re-saved under the Phase 7 schema.

## Manual launch alternatives

From a terminal in the project folder:

```bash
python -m http.server 8080
```

Then open:

```text
http://127.0.0.1:8080/
```

VS Code Live Server can also host `index.html`.

## Validation

Run:

```bash
npm test
```

The validator checks JavaScript syntax, interface references, the twelve campaign missions, twelve mission instruments, nine upgrades, four crew specialists, six side operations, Phase 2–6 migration keys, and Phase 7 systems.

## Project structure

```text
orbitlabs-jovian-frontier-phase7/
├── index.html
├── styles.css
├── sw.js
├── src/
│   └── app.js
├── scripts/
│   └── validate.mjs
├── server.ps1
├── start-local.ps1
├── start-local.bat
├── START_ORBITLABS.bat
├── package.json
├── PHASE7_UPGRADE.md
└── README.md
```

## Portfolio focus

Phase 7 demonstrates procedural WebGL rendering, third-person vehicle control, contextual interface architecture, target-relative guidance, reactive audio, state-machine mission design, browser persistence and migration, adaptive performance control, accessibility settings, service-worker caching, and automated source validation in one project.


## Phase 7.2 critical recovery

- Fixed the Boolean `camera` option shadowing the actual Three.js camera object.
- Added cache-busted app and stylesheet URLs.
- Changed local service-worker requests to network-first delivery.
- Added a guarded render loop and automatic safe-camera recovery.
- Replaced the over-complex spring camera with a stable heading-based chase rig.
- Added invalid velocity and transform rejection.
