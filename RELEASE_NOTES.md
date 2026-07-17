# OrbitLab 4.0 Release Notes

## WebGL and 3D experience

- Replaced the Canvas 2D world renderer with a Three.js/WebGL scene.
- Added true 3D spheres, depth, perspective, orbit planes, rings, atmosphere shells, Moon, asteroid field, and a modeled spacecraft.
- Added ACES tone mapping, an environment cube map, solar point lighting, fill lighting, fog, and physically based materials.
- Added procedural texture and bump maps for every celestial body, plus Earth clouds and ring textures.

## Orbital model

- Added approximate eccentric orbit geometry.
- Added orbital inclination and ascending-node orientation.
- Added axial tilt and independent visual rotation speeds.
- Upgraded distance and gravity calculations to use 3D coordinates.

## Flight and cockpit

- Added vertical position, velocity, thrust, gravity, collision response, and autopilot correction.
- Added `Q`/`Z` and `Page Up`/`Page Down` vertical controls.
- Added an immersive first-person cockpit camera and HUD.
- Added cockpit heading, speed, vertical velocity, fuel, target, distance, reticle, horizon, and canopy effects.
- Added `C` as the cockpit toggle.

## Rendering systems

- Added raycast planet selection.
- Added projected world labels and off-screen navigation guidance.
- Added a PBR Voyager model with glass canopy, emissive accents, engine light, flame, and 3D trail.
- Added Three.js collision sparks, scan pulses, mission zones, and selection markers.
- Added high, balanced, and performance graphics modes with pixel-ratio scaling and render statistics.

## Interface and reliability

- Added settings for graphics quality, procedural textures, inclined orbits, and cockpit HUD.
- Added a WebGL startup diagnostic message.
- Preserved missions, scanner, autopilot, damage systems, audio, persistence, briefings, debriefs, minimap, responsive panels, and mobile controls.
- Added local Three.js vendoring and third-party notices.
- Expanded project validation to cover syntax, imports, DOM contracts, orbital calculations, gravity, and vertical spacecraft flight.
