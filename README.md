# Sammium OrbitLab 5.0 — Beyond the Solar System

OrbitLab 5.0 is an immersive browser-based space exploration simulator built with **Three.js, WebGL, native JavaScript modules, procedural textures, and a modular simulation architecture**.

Version 5 expands OrbitLab beyond the original Solar System with exoplanet research sectors, a stylized black-hole gravity well, interactive asteroid mining, a jump drive, persistent cargo, upgraded cockpit telemetry, and an experimental local Fleet Link mode.

## Headline features

- 3D Sun, Moon, eight planets, inclined orbit paths, rings, atmospheres, and procedural textures
- Spiral-arm galaxy particle field, distant galaxies, nebulae, and layered star fields
- Exoplanet destinations: **Kepler-186f** and **TRAPPIST-1e**
- Research black hole: **Astra Nox**
  - event horizon
  - photon ring
  - animated accretion disk
  - particle flow
  - high-gravity hazard zone
- Three named mineable asteroids
  - Prospector-7
  - Helios-12
  - Nyx Crystal
- Mining laser, extraction cycles, six cargo resources, and a 100-unit cargo hold
- Jump drive with charge, fuel cost, cooldown, and cinematic flash
- Upgraded cockpit telemetry for cargo, jump readiness, and fleet status
- Mission profiles for mining, exoplanet survey, black-hole research, and cooperative survey
- Experimental **Fleet Link** that synchronizes spacecraft between same-origin browser tabs
- Persistent discoveries, mission records, cargo, and total mined resources
- Responsive desktop, tablet, and mobile controls
- Fully local Three.js runtime; no CDN is required

## Controls

| Control | Action |
|---|---|
| `W` / `↑` | Forward thrust |
| `S` / `↓` | Reverse thrust |
| `A` / `←` | Rotate left |
| `D` / `→` | Rotate right |
| `Q` / `Page Up` | Ascend |
| `Z` / `Page Down` | Descend |
| `Shift` | Engine boost |
| `E` | Hold to scan |
| `M` | Hold to mine a selected asteroid |
| `J` | Engage jump drive toward the current navigation target |
| `G` | Toggle autopilot |
| `F` | Follow spacecraft |
| `T` | Focus selected target |
| `C` | Toggle cockpit view |
| `L` | Toggle Fleet Link using the current/default room |
| `V` | Mute or unmute |
| `R` | Reset spacecraft and current mission |
| `Space` | Pause or resume |
| Mouse drag | Pan free camera |
| Mouse wheel | Zoom |

Touch controls appear automatically on smaller displays.

## Run in Visual Studio Code

### Recommended method

1. Extract the ZIP.
2. Open the complete `sammium-orbitlab-v5` folder in VS Code.
3. Open a terminal in that folder.
4. Run:

```bash
npm run check
npm run serve
```

5. Open:

```text
http://127.0.0.1:5500
```

The included Node server avoids the need for Python. You may also use the VS Code **Live Server** extension by right-clicking `index.html` and selecting **Open with Live Server**.

Do not launch version 5 through a `file:///` URL because native JavaScript modules and the local Three.js import map require an HTTP server.

## Fleet Link test

Fleet Link in this release is an experimental same-origin local multiplayer prototype.

1. Run OrbitLab through Live Server or `npm run serve`.
2. Open the same URL in two browser tabs.
3. Click **Fleet Link** in both tabs.
4. Enter the same room code.
5. Use different callsigns.
6. Join the room in both tabs.

Each tab should display the other spacecraft as a green wingman and show it on the tactical map.

**Important limitation:** BroadcastChannel synchronizes tabs under the same browser origin. It is not internet multiplayer and does not connect separate devices. A future version would require signaling, authentication, and an authoritative multiplayer server.

## Mining test

1. Select the **Asteroid Mining Operation** mission.
2. Start the mission.
3. Select or navigate to **Prospector-7**.
4. Use autopilot or the jump drive to reach the target.
5. Enter mining range.
6. Hold `M` or the on-screen **MINE** control.
7. Watch extraction progress and the cargo hold.
8. Collect at least 18 units and return to Earth.

## Black-hole test

1. Select **Black Hole Research Pass**.
2. Launch the mission.
3. Use `J` to jump toward **Astra Nox**.
4. Approach carefully and scan outside the hazard radius.
5. Escape using thrust, boost, autopilot, or another jump.

The Astra Nox visualization is an artistic educational approximation, not a relativistic ray tracer.

## Validation

Run:

```bash
npm run check
```

The checker verifies:

- required project and vendor files
- JavaScript syntax
- local module paths
- HTML/JavaScript DOM contracts
- Three.js core-module dependency
- 3D orbital and deep-space positions
- gravity output
- vertical flight
- asteroid mining
- jump-drive readiness

## GitHub Pages

1. Upload the complete folder contents to the repository root.
2. Keep `src/`, `vendor/`, `scripts/`, and the root files together.
3. In **Settings → Pages**, choose **Deploy from a branch**.
4. Select `main` and `/(root)`.
5. Save.

All browser imports are relative and compatible with a GitHub Pages project URL.

## Accuracy statement

OrbitLab 5.0 is an educational and portfolio-oriented simulation. Planetary scales, exoplanet positions, gravity, spacecraft acceleration, mining yields, jump behavior, black-hole effects, and mission ranges are simplified for interaction. It must not be used for real aerospace navigation, scientific measurement, or mission planning.
