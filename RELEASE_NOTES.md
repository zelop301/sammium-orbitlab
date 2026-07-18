# OrbitLab 5.0 Release Notes

## Release name

**Beyond the Solar System**

## Added

- procedural spiral-arm galaxy particle field
- distant galaxy and nebula layers
- Kepler-186f and TRAPPIST-1e research destinations
- Astra Nox black-hole research sector
- animated event horizon, photon ring, accretion disk, and disk particles
- black-hole gravity and hazard damage
- three selectable, mineable asteroids
- mining laser, extraction cycles, cargo resources, and cargo capacity
- Asteroid Mining Operation mission
- Kepler-186f Exoplanet Survey mission
- Black Hole Research Pass mission
- Fleet-Link Cooperative Survey mission
- jump-drive charge, cooldown, fuel cost, and cinematic overlay
- experimental local Fleet Link using BroadcastChannel
- synchronized remote wingman ships and tactical-map markers
- cockpit readouts for cargo, jump drive, and fleet state
- Node-based local development server
- expanded automated project checker

## Changed

- project namespace and saved data now use `sammium-orbitlab-v5`
- mute shortcut moved from `M` to `V`
- `M` is now the mining control
- system camera range expanded for deep-space targets
- tactical map dynamically scales around selected interstellar targets
- inspector now reports sector and resource/hazard information
- mission logic now supports mining phases

## Known limitations

- Fleet Link is same-origin tab synchronization, not internet multiplayer.
- Black-hole visuals are artistic approximations without relativistic lensing.
- Deep-space positions and exoplanet surfaces are educational approximations.
- Asteroid yields are gameplay values, not mineralogical models.
- A GPU-backed visual smoke test must be performed on the developer machine.
