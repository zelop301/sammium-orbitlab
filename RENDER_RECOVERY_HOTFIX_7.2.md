# OrbitLabs 6.0 — Phase 7.2 Render Recovery

This hotfix repairs the blank 3D viewport reported after Phase 7.1.

## Root cause

The Phase 7.1 reset helper destructured an option named `camera`, which shadowed the actual Three.js camera object. During mission initialization it attempted to access `.position` on a Boolean value, interrupting startup and leaving the HUD over an empty render surface.

## Repairs

- Renamed the reset option internally and restored access to the real camera.
- Added guarded camera and velocity validation.
- Added automatic camera recovery instead of allowing one bad frame to stop the simulation.
- Simplified the chase camera to stable heading-based smoothing.
- Added cache-busted JavaScript/CSS URLs and network-first local service-worker delivery.
- Preserved Phase 2–7 commander saves.

## First launch

Close the old launcher, extract this build into a new folder, run `START_ORBITLABS.bat`, and press Ctrl+F5 once.
