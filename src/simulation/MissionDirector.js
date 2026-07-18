import { MISSIONS } from "../data/catalog.js";

export class MissionDirector {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.missions = MISSIONS;
    this.activeMission = MISSIONS[0];
    this.phaseIndex = -1;
    this.phaseProgress = 0;
    this.elapsedSeconds = 0;
    this.completed = false;
    this.scanProgress = 0;
    this.scanTarget = null;
    this.lastScanToneAt = 0;
    this.mineBaseline = null;
  }

  getMission(id) {
    return this.missions.find((mission) => mission.id === id) ?? this.missions[0];
  }

  start(missionId) {
    this.activeMission = this.getMission(missionId);
    this.phaseIndex = this.activeMission.phases.length ? 0 : -1;
    this.phaseProgress = 0;
    this.elapsedSeconds = 0;
    this.completed = false;
    this.scanProgress = 0;
    this.scanTarget = null;
    this.mineBaseline = null;

    this.eventBus.emit("mission:started", this.getState());
  }

  reset() {
    this.start(this.activeMission.id);
  }

  getCurrentPhase() {
    if (this.phaseIndex < 0) return null;
    return this.activeMission.phases[this.phaseIndex] ?? null;
  }

  getNavigationTarget(selectedName) {
    const phase = this.getCurrentPhase();
    if (phase?.type === "depart" && this.activeMission.target) {
      return this.activeMission.target;
    }
    if (phase?.target) return phase.target;
    return this.activeMission.target ?? selectedName;
  }

  update(dt, { ship, solarSystem, controls, selectedName, miningState }) {
    this.elapsedSeconds += dt;

    const phase = this.getCurrentPhase();
    this.updateScanner(dt, {
      ship,
      solarSystem,
      controls,
      selectedName,
      phase,
    });

    if (!phase || this.completed) return;

    const distance = solarSystem.getDistance(ship, phase.target);
    let completed = false;

    if (phase.type === "depart") {
      this.phaseProgress = clamp(distance / phase.threshold, 0, 1);
      completed = distance >= phase.threshold;
    }

    if (phase.type === "approach") {
      const targetBody = solarSystem.getObject(phase.target);
      const approachRange = targetBody.scanRange + 12;
      const targetPosition = solarSystem.getBodyPosition(targetBody);
      const earthPosition = solarSystem.getBodyPosition("Earth");
      const initialReference = Math.max(
        80,
        Math.hypot(
          targetPosition.x - earthPosition.x,
          targetPosition.y - earthPosition.y,
          targetPosition.z - earthPosition.z,
        ),
      );
      this.phaseProgress = clamp(
        1 - (distance - approachRange) / initialReference,
        0,
        1,
      );
      completed = distance <= approachRange;
    }

    if (phase.type === "scan") {
      this.phaseProgress = this.scanProgress;
      completed = this.scanProgress >= 1;
    }

    if (phase.type === "mine") {
      if (this.mineBaseline == null) {
        this.mineBaseline = miningState?.cargoTotal ?? 0;
      }
      const minedThisPhase = Math.max(
        0,
        (miningState?.cargoTotal ?? 0) - this.mineBaseline,
      );
      this.phaseProgress = clamp(minedThisPhase / phase.amount, 0, 1);
      completed = minedThisPhase >= phase.amount;
    }

    if (phase.type === "return") {
      this.phaseProgress = clamp(1 - distance / 240, 0, 1);
      completed = distance <= phase.threshold;
    }

    if (completed) {
      this.completeCurrentPhase();
    }
  }

  updateScanner(dt, { ship, solarSystem, controls, selectedName, phase }) {
    const targetName =
      phase?.type === "scan" ? phase.target : selectedName;

    const target = solarSystem.getObject(targetName);
    const distance = solarSystem.getDistance(ship, targetName);
    const inRange = distance <= target.scanRange;

    this.scanTarget = {
      name: targetName,
      inRange,
      distance,
      range: target.scanRange,
      progress: this.scanProgress,
    };

    if (!controls.scan || !inRange) {
      this.scanProgress = Math.max(0, this.scanProgress - dt * 0.15);
      this.scanTarget.progress = this.scanProgress;
      return;
    }

    const duration = phase?.type === "scan" ? phase.duration : 3.5;
    this.scanProgress = clamp(this.scanProgress + dt / duration, 0, 1);
    this.scanTarget.progress = this.scanProgress;

    const now = performance.now();
    if (now - this.lastScanToneAt > 310) {
      this.lastScanToneAt = now;
      this.eventBus.emit("scan:pulse", {
        target,
        progress: this.scanProgress,
      });
    }

    if (this.scanProgress >= 1) {
      this.eventBus.emit("scan:complete", { target });

      if (phase?.type !== "scan") {
        this.scanProgress = 0;
      }
    }
  }

  completeCurrentPhase() {
    const completedPhase = this.getCurrentPhase();
    this.phaseIndex += 1;
    this.phaseProgress = 0;
    this.scanProgress = 0;
    this.mineBaseline = null;

    this.eventBus.emit("mission:phase-complete", {
      phase: completedPhase,
      state: this.getState(),
    });

    if (this.phaseIndex >= this.activeMission.phases.length) {
      this.completed = true;
      this.phaseIndex = this.activeMission.phases.length;
      this.phaseProgress = 1;
      this.eventBus.emit("mission:complete", this.getState());
    }
  }

  getState() {
    return {
      mission: this.activeMission,
      phase: this.getCurrentPhase(),
      phaseIndex: this.phaseIndex,
      phaseProgress: this.phaseProgress,
      elapsedSeconds: this.elapsedSeconds,
      completed: this.completed,
      scanTarget: this.scanTarget,
    };
  }
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}
