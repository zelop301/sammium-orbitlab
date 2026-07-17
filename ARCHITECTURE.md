# OrbitLab 4.0 Architecture

## Architectural goals

OrbitLab 4.0 keeps flight simulation, rendering, input, mission logic, interface, audio, and persistence independent. The primary upgrade is the replacement of the former Canvas 2D renderer with a Three.js/WebGL renderer without rewriting the application or mission layers.

The design supports four priorities:

1. **Maintainability** — each subsystem owns one responsibility.
2. **Determinism** — flight physics update through a fixed simulation step.
3. **Portability** — native ES modules run directly from a static server.
4. **Progressive immersion** — visual complexity can scale from performance mode to high-quality PBR rendering.

## Runtime flow

```text
Keyboard / Pointer / Touch
            │
            ▼
      InputManager ──────────────┐
      UIController ── commands ──┤
                                  ▼
                              EventBus
                                  │
                                  ▼
                                App
                  ┌───────────────┼────────────────┐
                  ▼               ▼                ▼
            SolarSystem      Spacecraft      MissionDirector
                  └───────────────┼────────────────┘
                                  ▼
                         Three.js Renderer
                 ┌────────────────┼─────────────────┐
                 ▼                ▼                 ▼
          PBR Scene Graph   Cockpit / Labels   Minimap / Guidance

App also coordinates AudioEngine, SaveSystem, and UIController.
```

## Core layer

### `EventBus`

A compact publish/subscribe boundary decouples UI actions and simulation events. Interface controls emit semantic commands such as `camera:cockpit`, `mission:launch`, or `settings:update`; they do not directly manipulate rendering or physics objects.

### `GameLoop`

The simulation uses a fixed update interval of 1/120 second with `requestAnimationFrame` rendering. This limits behavior differences between 60 Hz, 120 Hz, and high-refresh displays while keeping animation synchronized with the browser.

### `InputManager`

Normalizes keyboard, mouse, pointer, and touch input into one control snapshot. Version 4 adds ascent, descent, and cockpit switching while retaining automatic manual-control detection for autopilot disengagement.

## Simulation layer

### `SolarSystem`

Owns simulation time, object lookup, 3D body positions, orbit samples, Moon position, nearest-body queries, distance calculations, and simplified gravity.

Orbital geometry uses:

- semi-major display radius
- eccentricity
- orbital inclination
- ascending node
- phase and simplified angular progression

The resulting coordinates are independent of Three.js. The renderer converts simulation axes into scene axes at the presentation boundary.

### `Spacecraft`

Owns 3D position and velocity, heading, fuel, shield, hull, heat, boost, vertical thrusters, collision response, trail history, destruction state, and autopilot control generation.

The spacecraft remains a simulation object rather than a Three.js mesh. This prevents visual changes from affecting mission or physics logic.

### `MissionDirector`

Implements guided operations as deterministic phase sequences:

1. Depart Earth
2. Intercept destination
3. Complete a close-range scan
4. Return to Earth

It also supports free-flight discovery and emits mission events rather than opening interface elements directly.

## Rendering layer

### `Renderer`

The Three.js renderer owns:

- WebGL renderer and ACES tone mapping
- perspective camera and camera rig
- scene graph and environment cube map
- PBR Sun, planets, Moon, rings, clouds, atmosphere shells, and spacecraft
- 3D inclined orbit lines and asteroid belt
- procedural star fields and nebula sprites
- cockpit, chase, system, target, cinematic, and free cameras
- raycast object selection
- labels and off-screen navigation projection
- mission zone, scan pulse, collision sparks, engine light, and trail
- tactical minimap and render statistics
- graphics-quality scaling

The renderer asks `SolarSystem` and `Spacecraft` for state; it does not calculate mission progression or alter flight physics.

### `ProceduralTextureFactory`

Generates reusable CanvasTexture assets for:

- rocky planets
- Earth land, ocean, cloud, and elevation patterns
- gas-giant bands and storms
- ice-giant gradients
- Sun emission patterns
- ring opacity/color bands
- glows and selection markers

Generated maps are cached and disposed through a single lifecycle boundary. This makes the project self-contained and avoids runtime image downloads.

### `ParticleSystem`

The original reusable particle module remains available for future effect expansion. Current Three.js-native collision and scan effects are owned by `Renderer`, while physics remains separate.

## Material and lighting model

Planet and spacecraft surfaces use `MeshStandardMaterial` or `MeshPhysicalMaterial` with color maps, bump maps, roughness, metalness, emission, transparency, and environment reflections. The Sun uses an emissive material and a central inverse-square point light, supported by low-intensity hemisphere and directional fill lights.

These are physically based rendering techniques, but the numeric values are art-directed for readability rather than calibrated radiometry.

## Camera architecture

The camera rig stores a desired position and focus point, then interpolates toward them unless reduced motion is active.

- **System** — elevated overview of the solar system
- **Ship** — chase camera behind and above Voyager
- **Cockpit** — first-person camera near the ship nose with projected HUD
- **Target** — close inspection of the selected body
- **Free** — user-orbited camera after pointer dragging or zooming
- **Cinematic** — timed shot sequence used during launch and completion

The cockpit interface is a DOM overlay, while the world is a WebGL scene. This keeps instruments sharp at every display resolution.

## Systems layer

### `AudioEngine`

Synthesizes ambience, engine, boost, warning, scan, discovery, and mission cues with the Web Audio API. Audio unlocks after user interaction and respects saved mute and volume settings.

### `SaveSystem`

Persists version-4 settings, discoveries, completed missions, and records in `localStorage`. The storage namespace is isolated so it can later be replaced with account-based cloud saving.

## Interface layer

### `UIController`

Owns DOM queries, button binding, panels, mission briefings, dossiers, settings, debriefs, toasts, telemetry, scan controls, graphics options, and mobile controls. It displays state received from `App` and contains no flight physics.

## Application coordinator

### `App`

Creates and connects every subsystem. It owns high-level state such as selection, pause status, autopilot mode, current settings, and persistent progress. It handles mission starts, resets, discoveries, records, alerts, camera commands, and audio routing.

## Dependency strategy

Three.js is included locally in `vendor/three.module.min.js` and mapped through an HTML import map. Runtime operation does not depend on a CDN. `package.json` records the matching dependency version for development, auditing, and reproducible upgrades.

## Extension points

- Replace procedural maps with optional high-resolution image assets without changing simulation code.
- Add a Kepler solver inside `SolarSystem` without changing UI or mission classes.
- Add a station or second spacecraft as a new simulation entity and render adapter.
- Add post-processing by wrapping the WebGL render path while preserving scene ownership.
- Add WebXR as another camera/controller mode.
- Replace `SaveSystem` with a remote API without changing mission logic.
- Unit-test `SolarSystem`, `Spacecraft`, and `MissionDirector` without WebGL or HTML.
