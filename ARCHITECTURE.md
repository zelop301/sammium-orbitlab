# OrbitLab 5.0 Architecture

## Design goals

OrbitLab 5.0 keeps rendering, flight physics, mission state, mining, navigation, persistence, audio, interface, and local multiplayer separated so each system can be debugged independently.

## Runtime flow

```text
InputManager + UIController
          │
          ▼
       EventBus
          │
          ▼
      OrbitLabApp
          │
          ├── SolarSystem
          │     ├── Solar System bodies
          │     ├── deep-space objects
          │     └── named mining asteroids
          │
          ├── Spacecraft
          │     ├── 3D movement
          │     ├── gravity / collisions
          │     └── black-hole hazard damage
          │
          ├── MissionDirector
          │     ├── departure
          │     ├── approach
          │     ├── scan
          │     ├── mining
          │     └── return
          │
          ├── MiningSystem
          │     ├── target range
          │     ├── extraction progress
          │     ├── resource yield
          │     └── cargo capacity
          │
          ├── NavigationComputer
          │     ├── jump charge
          │     ├── fuel cost
          │     └── cooldown
          │
          ├── FleetLink
          │     ├── BroadcastChannel room
          │     ├── peer state sync
          │     └── stale-peer cleanup
          │
          ├── Renderer
          │     ├── Three.js / WebGL
          │     ├── planets and exoplanets
          │     ├── galaxies and nebulae
          │     ├── black hole
          │     ├── mineable asteroids
          │     ├── local and remote ships
          │     └── cockpit / tactical map / effects
          │
          ├── SaveSystem
          ├── AudioEngine
          └── UIController
```

## Main modules

```text
src/
├── main.js
├── App.js
├── core/
│   ├── EventBus.js
│   ├── GameLoop.js
│   └── InputManager.js
├── data/
│   └── catalog.js
├── rendering/
│   ├── Renderer.js
│   ├── ProceduralTextureFactory.js
│   └── ParticleSystem.js
├── simulation/
│   ├── SolarSystem.js
│   ├── Spacecraft.js
│   ├── MissionDirector.js
│   └── MiningSystem.js
├── systems/
│   ├── AudioEngine.js
│   ├── SaveSystem.js
│   ├── NavigationComputer.js
│   └── FleetLink.js
└── ui/
    └── UIController.js
```

## Key architectural decisions

### Fixed-step simulation

`GameLoop` runs flight updates using a fixed time step. Rendering remains independent from physics updates.

### Catalog-driven universe

Planets, exoplanets, black holes, named asteroids, and missions are data objects in `catalog.js`. Systems consume catalog data rather than hard-coding every target.

### Event-driven feature integration

Scanning, mining, jump effects, Fleet Link, collisions, mission transitions, and interface actions communicate through `EventBus`. This reduces direct coupling between UI and simulation modules.

### Local multiplayer boundary

`FleetLink` uses `BroadcastChannel`. This is intentionally a no-backend prototype suitable for local testing and GitHub Pages. A production multiplayer system would introduce:

- identity and authentication
- signaling service
- authoritative world server
- state interpolation and reconciliation
- room persistence
- abuse and rate controls

### Renderer boundary

The renderer reads immutable application state and updates visual objects. It does not decide mission completion, mining yield, or saved progress.

## Extension points

- Replace BroadcastChannel with WebSocket/WebRTC networking.
- Replace fixed deep-space positions with a sector-streaming universe engine.
- Add a relativistic post-processing pass for black-hole lensing.
- Move mining asteroids to instanced meshes with spatial partitioning.
- Add real ephemeris data behind a separate scientific-data adapter.
- Add automated browser integration tests with a GPU-enabled CI runner.
