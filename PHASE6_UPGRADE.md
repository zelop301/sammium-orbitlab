# Phase 6 — Pathfinder Operations & Polish

Phase 6 is a systems-and-usability release built directly on Phase 5.1. It deliberately prioritizes control quality, onboarding, interface clarity, performance visibility, accessibility, save reliability, and repeat-launch resilience instead of merely adding more celestial objects.

## 1. Pathfinder Flight Academy

A five-step tutorial observes real player actions instead of advancing on a timer:

1. Apply manual thrust.
2. Select Europa.
3. Engage autopilot or manual orbital guidance.
4. Reach the Europa survey corridor.
5. Enter Science HUD and begin the ice-radar survey.

The academy can be skipped and restarted from Settings.

## 2. Manual orbital guidance

Press `Enter` after selecting a target. Guidance computes a target-relative radial error, desired tangential motion, approach rate, and capture cue. It gradually assists velocity while leaving rotation and thrust decisions with the commander. Enabling it disengages full autopilot.

## 3. Contextual HUD architecture

Press `Tab` to cycle:

- **Exploration:** flight, navigation, mission objective, and essential spacecraft state
- **Science:** instruments, scan status, mission data, and target telemetry
- **Command:** crew, power, systems, operations, and strategic controls

This reduces permanent visual congestion while keeping every Phase 5 system available.

## 4. Flight and camera polish

- Smoother inertia-aware mouse steering
- Speed-responsive visual banking
- RCS exhaust feedback for translational controls
- Third-person free-look using `Alt + Mouse`
- Chase-camera reset using `Home`
- Optional camera shake
- Adjustable mouse sensitivity and inverted vertical look

## 5. Performance operations

The backquote key opens a profiler showing:

- FPS and estimated frame time
- Render calls
- Triangle and point counts
- Internal render scale
- Graphics profile
- Current effect budget

The automatic budget can step from FULL to REDUCED or MINIMAL, disabling selected decorative systems before core gameplay is affected.

## 6. Accessibility and presentation

- Interface scaling from 80% to 125%
- Reduced HUD motion option retained
- Camera-shake control
- Look inversion
- Sensitivity adjustment
- Cleaner contextual layouts

## 7. Offline-ready repeat launches

The project still retrieves Three.js remotely on the first successful launch. A service worker then caches the game shell and module request so later launches can work from the same browser cache. This is not a permanently bundled dependency: clearing browser data or using a new browser requires another connected launch.

## 8. Save migration

The Phase 6 schema migrates compatible saves from Phase 2 through Phase 5 and preserves campaign, research, crew, operations, spacecraft, camera, graphics, and accessibility data.

## Scope note

The Jovian singularity, alien mothership, signals, facilities, missions, measurements, and hyperjump systems are fictional simulation elements. The project is a portfolio and educational simulator rather than a validated aerospace-navigation tool.
