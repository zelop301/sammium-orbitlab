# Sammium OrbitLab 4.0 — WebGL Commander Edition

OrbitLab 4.0 is an immersive browser-based solar-system flight simulator built with **Three.js, WebGL, native JavaScript modules, procedural texture maps, and a modular simulation architecture**.

Version 4 upgrades the 2D tactical display into a true 3D scene while preserving the mission, spacecraft, scanning, autopilot, persistence, audio, and responsive-control systems introduced in OrbitLab 3.0.

## Signature experience

- True 3D Sun, planets, Moon, spacecraft, orbit paths, rings, asteroid belt, and mission zones
- Procedural color, cloud, ring, emissive, and bump texture maps generated in the browser
- Physically based planet and spacecraft materials using environment reflections and solar lighting
- Approximate elliptical orbit geometry, orbital inclination, ascending nodes, axial tilt, and planetary rotation
- Four camera modes: system overview, chase camera, selected-object focus, and immersive cockpit
- Cockpit HUD with heading, speed, vertical velocity, fuel, target, distance, horizon, reticle, and canopy framing
- Three-axis flight: forward/reverse thrust, yaw steering, ascent/descent, boost, and 3D gravity
- Destination-aware autopilot with vertical target correction
- Phased operations: departure, transit, close-range scan, and Earth recovery
- Fuel, shield, hull, engine heat, collision damage, scanning, discoveries, and mission records
- PBR spacecraft model with emissive accents, translucent cockpit glass, engines, trail, and dynamic thrust light
- Cinematic mission launch and completion cameras
- 3D labels, raycast object selection, off-screen navigation guidance, and tactical minimap
- Synthesized ambient, engine, boost, warning, scan, discovery, and completion audio
- High, balanced, and performance graphics modes
- Settings for textures, orbital inclination, cockpit HUD, minimap, motion, cinematics, volume, and mute
- Responsive keyboard, mouse, and touch controls
- Local vendored Three.js runtime—no CDN or external asset request is required

## Controls

| Control | Action |
|---|---|
| `W` or `↑` | Forward thrust |
| `S` or `↓` | Reverse thrust |
| `A` or `←` | Rotate left |
| `D` or `→` | Rotate right |
| `Q` or `Page Up` | Ascend above the orbital plane |
| `Z` or `Page Down` | Descend below the orbital plane |
| `Shift` | Engine boost |
| `E` | Hold to scan a nearby selected or mission target |
| `G` | Toggle autopilot |
| `C` | Enter or exit cockpit view |
| `F` | Follow the spacecraft |
| `T` | Focus the selected object |
| `R` | Reset spacecraft and current operation |
| `Space` | Pause or resume |
| `M` | Mute or unmute |
| Mouse drag | Orbit the free/system camera |
| Mouse wheel | Zoom |

Touch flight controls appear automatically on smaller displays.

## Run locally

OrbitLab uses native JavaScript modules, so run it through a local server rather than a `file://` address.

### Visual Studio Code

1. Extract the ZIP.
2. Open the complete `sammium-orbitlab-v4` folder in VS Code.
3. Install **Live Server** by Ritwick Dey if it is not already installed.
4. Right-click `index.html`.
5. Select **Open with Live Server**.

### Terminal alternative

```bash
python -m http.server 5500
```

Then open:

```text
http://localhost:5500
```

## Project validation

Run the included static and simulation checks:

```bash
npm run check
```

The checker verifies required assets, JavaScript syntax, local module paths, interface element IDs, 3D orbital calculations, gravity output, and vertical spacecraft controls. It does not require `npm install` because the browser runtime is vendored under `vendor/`.

## Deploy to GitHub Pages

1. Create a GitHub repository.
2. Upload the complete project structure, including `src/` and `vendor/`.
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**.
5. Select the `main` branch and `/root`.
6. Save and wait for the published URL.

No build command is required.

## Project structure

```text
sammium-orbitlab-v4/
├── index.html
├── styles.css
├── package.json
├── README.md
├── ARCHITECTURE.md
├── RELEASE_NOTES.md
├── THIRD_PARTY_NOTICES.md
├── scripts/
│   └── check-project.mjs
├── vendor/
│   ├── three.module.min.js
│   └── THREE-LICENSE.txt
└── src/
    ├── main.js
    ├── App.js
    ├── core/
    │   ├── EventBus.js
    │   ├── GameLoop.js
    │   └── InputManager.js
    ├── data/
    │   └── catalog.js
    ├── simulation/
    │   ├── SolarSystem.js
    │   ├── Spacecraft.js
    │   └── MissionDirector.js
    ├── rendering/
    │   ├── Renderer.js
    │   ├── ProceduralTextureFactory.js
    │   └── ParticleSystem.js
    ├── systems/
    │   ├── AudioEngine.js
    │   └── SaveSystem.js
    └── ui/
        └── UIController.js
```

## Browser requirements

Use a current version of Microsoft Edge, Google Chrome, Firefox, or another browser with WebGL support and hardware acceleration enabled. The startup screen displays a diagnostic message if the WebGL renderer cannot initialize.

## Accuracy statement

OrbitLab is an educational and portfolio-oriented simulation. Its planet sizes, orbital distances, angular speeds, gravity, spacecraft acceleration, fuel use, damage, scan ranges, and mission thresholds are scaled or simplified for interactive gameplay. The orbital renderer includes eccentricity and inclination, but it is not a full ephemeris or aerospace-navigation system. Do not use it for real mission planning.

## Next engineering roadmap

- Full Kepler equation solver and date-based ephemerides
- Post-processing bloom and color grading
- Texture streaming and optional NASA imagery pack
- Docking, stations, moons, dwarf planets, comets, and asteroid encounters
- Cockpit instruments driven by separate avionics components
- Mission scoring, achievements, save slots, and cloud synchronization
- Gamepad support and remappable controls
- WebXR cockpit mode
- Automated WebGL visual-regression and performance testing
