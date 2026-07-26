# OrbitLabs 6.0 — Phase 5 Graphics Hotfix 5.0.1

This patch addresses the half-screen/rectangular black render defect reported on Microsoft Edge and some Chromium WebGL configurations.

## Fixes

- Forces the WebGL surface to match the live visual viewport.
- Adds a resize observer and automatic render-surface watchdog.
- Resets the WebGL viewport and disables stale scissor state.
- Rebuilds nebula sprite transparency using cross-browser RGBA values.
- Prevents nebula sprites from depth-masking the starfield.
- Points the initial cockpit toward the Jovian system.
- Preserves the Phase 5 save key and all existing commander progress.

Use `START_ORBITLABS.bat` and begin with **GT 1030 OPTIMIZED**. Press `V` to compare cockpit and chase cameras.
