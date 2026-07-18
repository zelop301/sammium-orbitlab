import { ALL_INSPECTABLE_OBJECTS, MISSIONS } from "../data/catalog.js";

export class UIController {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.elements = this.collectElements();
    this.lastMissionSignature = "";
    this.lastFleetEnabled = false;
    this.populateSelects();
    this.bindEvents();
  }

  collectElements() {
    const byId = (id) => document.getElementById(id);

    return {
      loadingScreen: byId("loadingScreen"),
      loadingBar: byId("loadingBar"),
      loadingPercent: byId("loadingPercent"),
      loadingMessage: byId("loadingMessage"),
      missionClock: byId("missionClock"),
      simulationStatus: byId("simulationStatus"),
      statusDot: document.querySelector(".status-dot"),
      systemViewButton: byId("systemViewButton"),
      shipViewButton: byId("shipViewButton"),
      targetViewButton: byId("targetViewButton"),
      cockpitViewButton: byId("cockpitViewButton"),
      autopilotButton: byId("autopilotButton"),
      jumpDriveButton: byId("jumpDriveButton"),
      fleetLinkButton: byId("fleetLinkButton"),
      muteButton: byId("muteButton"),
      settingsButton: byId("settingsButton"),
      missionPanel: byId("missionPanel"),
      collapseMissionPanel: byId("collapseMissionPanel"),
      missionSelect: byId("missionSelect"),
      briefMissionButton: byId("briefMissionButton"),
      resetShipButton: byId("resetShipButton"),
      missionState: byId("missionState"),
      phaseTitle: byId("phaseTitle"),
      missionObjective: byId("missionObjective"),
      missionProgress: byId("missionProgress"),
      phaseTimeline: byId("phaseTimeline"),
      missionTarget: byId("missionTarget"),
      targetDistancePanel: byId("targetDistancePanel"),
      navigationStatus: byId("navigationStatus"),
      scanButton: byId("scanButton"),
      scanButtonTitle: byId("scanButtonTitle"),
      scanButtonHint: byId("scanButtonHint"),
      mineButton: byId("mineButton"),
      mineButtonTitle: byId("mineButtonTitle"),
      mineButtonHint: byId("mineButtonHint"),
      cargoTotal: byId("cargoTotal"),
      cargoPrimary: byId("cargoPrimary"),
      cargoBar: byId("cargoBar"),
      inspectSelect: byId("inspectSelect"),
      timeScaleRange: byId("timeScaleRange"),
      timeScaleOutput: byId("timeScaleOutput"),
      orbitToggle: byId("orbitToggle"),
      labelToggle: byId("labelToggle"),
      beltToggle: byId("beltToggle"),
      gravityToggle: byId("gravityToggle"),
      objectSwatch: byId("objectSwatch"),
      objectName: byId("objectName"),
      objectDescription: byId("objectDescription"),
      objectDistance: byId("objectDistance"),
      objectPeriod: byId("objectPeriod"),
      objectType: byId("objectType"),
      objectDiscovery: byId("objectDiscovery"),
      objectSector: byId("objectSector"),
      objectResource: byId("objectResource"),
      focusObjectButton: byId("focusObjectButton"),
      dossierButton: byId("dossierButton"),
      shipSpeed: byId("shipSpeed"),
      shipFuel: byId("shipFuel"),
      shipShield: byId("shipShield"),
      shipHull: byId("shipHull"),
      shipHeat: byId("shipHeat"),
      nearestBody: byId("nearestBody"),
      shipCargo: byId("shipCargo"),
      shipJump: byId("shipJump"),
      shipFleet: byId("shipFleet"),
      fuelBar: byId("fuelBar"),
      shieldBar: byId("shieldBar"),
      hullBar: byId("hullBar"),
      heatBar: byId("heatBar"),
      cargoSystemBar: byId("cargoSystemBar"),
      jumpBar: byId("jumpBar"),
      toastRegion: byId("toastRegion"),
      briefingModal: byId("briefingModal"),
      briefingTitle: byId("briefingTitle"),
      briefingSummary: byId("briefingSummary"),
      briefingPhases: byId("briefingPhases"),
      briefingTarget: byId("briefingTarget"),
      briefingDifficulty: byId("briefingDifficulty"),
      launchMissionButton: byId("launchMissionButton"),
      dossierModal: byId("dossierModal"),
      dossierTitle: byId("dossierTitle"),
      dossierLead: byId("dossierLead"),
      dossierFacts: byId("dossierFacts"),
      fleetModal: byId("fleetModal"),
      fleetCallsignInput: byId("fleetCallsignInput"),
      fleetRoomInput: byId("fleetRoomInput"),
      fleetConnectionStatus: byId("fleetConnectionStatus"),
      fleetPeerCount: byId("fleetPeerCount"),
      connectFleetButton: byId("connectFleetButton"),
      disconnectFleetButton: byId("disconnectFleetButton"),
      mobileJumpButton: byId("mobileJumpButton"),
      settingsModal: byId("settingsModal"),
      volumeRange: byId("volumeRange"),
      reducedMotionToggle: byId("reducedMotionToggle"),
      minimapToggle: byId("minimapToggle"),
      cinematicToggle: byId("cinematicToggle"),
      graphicsQualitySelect: byId("graphicsQualitySelect"),
      inclinationToggle: byId("inclinationToggle"),
      textureToggle: byId("textureToggle"),
      cockpitHudToggle: byId("cockpitHudToggle"),
      debriefModal: byId("debriefModal"),
      debriefTitle: byId("debriefTitle"),
      debriefSummary: byId("debriefSummary"),
      debriefTime: byId("debriefTime"),
      debriefFuel: byId("debriefFuel"),
      debriefHull: byId("debriefHull"),
      debriefBest: byId("debriefBest"),
      continueFlightButton: byId("continueFlightButton"),
      replayMissionButton: byId("replayMissionButton"),
      mobileButtons: [
        ...document.querySelectorAll(".mobile-controls button"),
      ],
    };
  }

  populateSelects() {
    this.elements.missionSelect.replaceChildren(
      ...MISSIONS.map((mission) => {
        const option = document.createElement("option");
        option.value = mission.id;
        option.textContent = mission.title;
        return option;
      }),
    );

    const objects = ALL_INSPECTABLE_OBJECTS;
    this.elements.inspectSelect.replaceChildren(
      ...objects.map((object) => {
        const option = document.createElement("option");
        option.value = object.name;
        option.textContent = object.name;
        if (object.name === "Earth") option.selected = true;
        return option;
      }),
    );
  }

  bindEvents() {
    const elements = this.elements;

    elements.systemViewButton.addEventListener("click", () =>
      this.eventBus.emit("camera:system"),
    );
    elements.shipViewButton.addEventListener("click", () =>
      this.eventBus.emit("camera:ship"),
    );
    elements.targetViewButton.addEventListener("click", () =>
      this.eventBus.emit("camera:target"),
    );
    elements.cockpitViewButton.addEventListener("click", () =>
      this.eventBus.emit("camera:cockpit"),
    );
    elements.autopilotButton.addEventListener("click", () =>
      this.eventBus.emit("command:autopilot"),
    );
    elements.jumpDriveButton.addEventListener("click", () =>
      this.eventBus.emit("command:jump"),
    );
    elements.mobileJumpButton.addEventListener("click", () =>
      this.eventBus.emit("command:jump"),
    );
    elements.fleetLinkButton.addEventListener("click", () =>
      elements.fleetModal.showModal(),
    );
    elements.muteButton.addEventListener("click", () =>
      this.eventBus.emit("command:mute"),
    );
    elements.settingsButton.addEventListener("click", () =>
      elements.settingsModal.showModal(),
    );

    elements.collapseMissionPanel.addEventListener("click", () => {
      elements.missionPanel.classList.toggle("collapsed");
    });

    elements.briefMissionButton.addEventListener("click", () => {
      const mission = MISSIONS.find(
        (entry) => entry.id === elements.missionSelect.value,
      );
      this.showBriefing(mission);
      this.eventBus.emit("audio:click");
    });

    elements.launchMissionButton.addEventListener("click", () => {
      elements.briefingModal.close();
      this.eventBus.emit("mission:launch", elements.missionSelect.value);
    });

    elements.resetShipButton.addEventListener("click", () =>
      this.eventBus.emit("command:reset"),
    );

    elements.inspectSelect.addEventListener("change", () =>
      this.eventBus.emit("selection:change", elements.inspectSelect.value),
    );

    elements.focusObjectButton.addEventListener("click", () =>
      this.eventBus.emit("camera:target"),
    );

    elements.dossierButton.addEventListener("click", () =>
      this.eventBus.emit("dossier:open"),
    );

    elements.timeScaleRange.addEventListener("input", () => {
      const value = Number(elements.timeScaleRange.value);
      elements.timeScaleOutput.textContent = `${value.toFixed(1)}×`;
      this.eventBus.emit("simulation:timescale", value);
    });

    elements.orbitToggle.addEventListener("change", () =>
      this.eventBus.emit("render:flags", {
        orbits: elements.orbitToggle.checked,
      }),
    );
    elements.labelToggle.addEventListener("change", () =>
      this.eventBus.emit("render:flags", {
        labels: elements.labelToggle.checked,
      }),
    );
    elements.beltToggle.addEventListener("change", () =>
      this.eventBus.emit("render:flags", {
        asteroidBelt: elements.beltToggle.checked,
      }),
    );
    elements.gravityToggle.addEventListener("change", () =>
      this.eventBus.emit(
        "simulation:gravity",
        elements.gravityToggle.checked,
      ),
    );

    const activateScan = (event) => {
      event.preventDefault();
      if (elements.scanButton.disabled) return;
      this.eventBus.emit("input:scan", true);
      elements.scanButton.setPointerCapture?.(event.pointerId);
    };

    const deactivateScan = (event) => {
      event.preventDefault();
      this.eventBus.emit("input:scan", false);
      if (elements.scanButton.hasPointerCapture?.(event.pointerId)) {
        elements.scanButton.releasePointerCapture(event.pointerId);
      }
    };

    elements.scanButton.addEventListener("pointerdown", activateScan);
    elements.scanButton.addEventListener("pointerup", deactivateScan);
    elements.scanButton.addEventListener("pointercancel", deactivateScan);
    elements.scanButton.addEventListener("pointerleave", deactivateScan);

    const activateMine = (event) => {
      event.preventDefault();
      if (elements.mineButton.disabled) return;
      this.eventBus.emit("input:mine", true);
      elements.mineButton.setPointerCapture?.(event.pointerId);
    };

    const deactivateMine = (event) => {
      event.preventDefault();
      this.eventBus.emit("input:mine", false);
      if (elements.mineButton.hasPointerCapture?.(event.pointerId)) {
        elements.mineButton.releasePointerCapture(event.pointerId);
      }
    };

    elements.mineButton.addEventListener("pointerdown", activateMine);
    elements.mineButton.addEventListener("pointerup", deactivateMine);
    elements.mineButton.addEventListener("pointercancel", deactivateMine);
    elements.mineButton.addEventListener("pointerleave", deactivateMine);

    elements.connectFleetButton.addEventListener("click", () => {
      if (!this.lastFleetEnabled) {
        this.eventBus.emit("command:fleet", {
          callsign: elements.fleetCallsignInput.value,
          room: elements.fleetRoomInput.value,
        });
      }
      elements.fleetModal.close();
    });

    elements.disconnectFleetButton.addEventListener("click", () => {
      if (this.lastFleetEnabled) this.eventBus.emit("command:fleet");
      elements.fleetModal.close();
    });

    elements.volumeRange.addEventListener("input", () =>
      this.eventBus.emit("settings:update", {
        volume: Number(elements.volumeRange.value),
      }),
    );
    elements.reducedMotionToggle.addEventListener("change", () =>
      this.eventBus.emit("settings:update", {
        reducedMotion: elements.reducedMotionToggle.checked,
      }),
    );
    elements.minimapToggle.addEventListener("change", () =>
      this.eventBus.emit("settings:update", {
        minimap: elements.minimapToggle.checked,
      }),
    );
    elements.cinematicToggle.addEventListener("change", () =>
      this.eventBus.emit("settings:update", {
        cinematicCamera: elements.cinematicToggle.checked,
      }),
    );
    elements.graphicsQualitySelect.addEventListener("change", () =>
      this.eventBus.emit("settings:update", {
        graphicsQuality: elements.graphicsQualitySelect.value,
      }),
    );
    elements.inclinationToggle.addEventListener("change", () =>
      this.eventBus.emit("settings:update", {
        orbitalInclination: elements.inclinationToggle.checked,
      }),
    );
    elements.textureToggle.addEventListener("change", () =>
      this.eventBus.emit("settings:update", {
        proceduralTextures: elements.textureToggle.checked,
      }),
    );
    elements.cockpitHudToggle.addEventListener("change", () =>
      this.eventBus.emit("settings:update", {
        cockpitHud: elements.cockpitHudToggle.checked,
      }),
    );

    elements.replayMissionButton.addEventListener("click", () => {
      elements.debriefModal.close();
      this.eventBus.emit("mission:replay");
    });
  }

  applySettings(settings) {
    this.elements.volumeRange.value = String(settings.volume);
    this.elements.reducedMotionToggle.checked = settings.reducedMotion;
    this.elements.minimapToggle.checked = settings.minimap;
    this.elements.cinematicToggle.checked = settings.cinematicCamera;
    this.elements.graphicsQualitySelect.value = settings.graphicsQuality ?? "high";
    this.elements.inclinationToggle.checked = settings.orbitalInclination !== false;
    this.elements.textureToggle.checked = settings.proceduralTextures !== false;
    this.elements.cockpitHudToggle.checked = settings.cockpitHud !== false;
    this.elements.muteButton.textContent = settings.muted ? "🔇" : "🔊";
    this.elements.muteButton.setAttribute(
      "aria-pressed",
      String(settings.muted),
    );
  }

  setPaused(paused) {
    this.elements.simulationStatus.textContent = paused
      ? "Simulation paused"
      : "Simulation active";
    this.elements.statusDot.style.background = paused
      ? "var(--danger)"
      : "var(--green)";
  }

  update(state) {
    const {
      solarSystem,
      ship,
      missionState,
      selectedObject,
      selectedName,
      progress,
      autopilotEnabled,
      paused,
      navigationTarget,
      miningState,
      jumpState,
      fleetState,
    } = state;

    const nearest = solarSystem.getNearestBody(ship);
    const targetDistance = navigationTarget
      ? solarSystem.getDistance(ship, navigationTarget)
      : null;

    this.elements.missionClock.textContent = formatTime(
      missionState.elapsedSeconds,
    );
    this.elements.missionState.textContent = missionState.completed
      ? "MISSION COMPLETE"
      : missionState.mission.operationName;

    if (missionState.phase) {
      this.elements.phaseTitle.textContent = missionState.phase.title;
      this.elements.missionObjective.textContent =
        missionState.phase.description;
    } else {
      this.elements.phaseTitle.textContent = "Explore the system";
      this.elements.missionObjective.textContent =
        missionState.mission.summary;
    }

    this.elements.missionProgress.style.width = `${
      missionState.phaseProgress * 100
    }%`;
    this.elements.missionTarget.textContent =
      missionState.mission.target ?? "None";
    this.elements.targetDistancePanel.textContent =
      targetDistance == null ? "—" : `${targetDistance.toFixed(1)} units`;
    this.elements.navigationStatus.textContent = autopilotEnabled
      ? "Autopilot engaged"
      : "Manual flight";

    this.updatePhaseTimeline(missionState);

    const scan = missionState.scanTarget;
    const canScan = Boolean(scan?.inRange);
    this.elements.scanButton.disabled = !canScan;

    if (canScan) {
      this.elements.scanButtonTitle.textContent = `Scan ${scan.name}`;
      this.elements.scanButtonHint.textContent =
        scan.progress > 0
          ? `${Math.round(scan.progress * 100)}% complete — keep holding`
          : "Hold E or press and hold this control";
    } else {
      this.elements.scanButtonTitle.textContent = "Scanner unavailable";
      this.elements.scanButtonHint.textContent = scan
        ? `${scan.distance.toFixed(1)} units away · range ${scan.range} units`
        : "Move closer to a selected object";
    }

    const canMine = Boolean(
      miningState?.active &&
      miningState.inRange &&
      miningState.cargoTotal < miningState.capacity,
    );
    this.elements.mineButton.disabled = !canMine;
    if (miningState?.active) {
      this.elements.mineButtonTitle.textContent = canMine
        ? `Mine ${miningState.target.name}`
        : "Mining laser unavailable";
      this.elements.mineButtonHint.textContent = miningState.mining
        ? `${Math.round(miningState.progress * 100)}% extraction cycle`
        : miningState.inRange
          ? "Hold M or press and hold this control"
          : `${miningState.distance.toFixed(1)} units away · range ${miningState.range}`;
    } else {
      this.elements.mineButtonTitle.textContent = "Mining laser unavailable";
      this.elements.mineButtonHint.textContent = "Select and approach a named asteroid";
    }

    const cargoEntries = Object.entries(miningState?.cargo ?? {}).sort(
      (a, b) => b[1] - a[1],
    );
    const primaryCargo = cargoEntries.find(([, amount]) => amount > 0);
    this.elements.cargoTotal.textContent = `${miningState?.cargoTotal ?? 0} / ${miningState?.capacity ?? 100}`;
    this.elements.cargoPrimary.textContent = primaryCargo
      ? `${primaryCargo[0]} · ${primaryCargo[1]}`
      : "Empty";
    this.elements.cargoBar.style.width = `${((miningState?.cargoTotal ?? 0) / (miningState?.capacity ?? 100)) * 100}%`;

    this.elements.inspectSelect.value = selectedName;
    this.elements.objectName.textContent = selectedObject.name;
    this.elements.objectDescription.textContent =
      selectedObject.description;
    this.elements.objectDistance.textContent = selectedObject.name === "Sun"
      ? "System center"
      : selectedObject.fixedPosition
        ? "Interstellar sector"
        : `${selectedObject.distanceAU.toFixed(2)} AU`;
    this.elements.objectPeriod.textContent = selectedObject.name === "Sun"
      ? "Not applicable"
      : selectedObject.fixedPosition
        ? "Sector anchored"
        : `${selectedObject.orbitalPeriod.toLocaleString(undefined, {
            maximumFractionDigits: 2,
          })} days`;
    this.elements.objectType.textContent = selectedObject.type;
    this.elements.objectSector.textContent = selectedObject.sector ?? "Solar System";
    this.elements.objectResource.textContent = selectedObject.resource
      ? `${selectedObject.resource} / ${selectedObject.secondaryResource}`
      : selectedObject.hazardRange
        ? `Hazard radius ${selectedObject.hazardRange} U`
        : "None";
    this.elements.objectDiscovery.textContent =
      progress.discoveries.includes(selectedObject.name)
        ? "Scanned"
        : "Not scanned";
    this.elements.objectDiscovery.style.color =
      progress.discoveries.includes(selectedObject.name)
        ? "var(--green)"
        : "";

    this.elements.objectSwatch.style.background = selectedObject.color;
    this.elements.objectSwatch.style.boxShadow = `
      inset -10px -8px 16px rgba(0, 0, 0, 0.28),
      0 0 26px ${selectedObject.color}66
    `;

    const speed = ship.getSpeed();
    this.elements.shipSpeed.textContent = `${speed.toFixed(1)} u/s`;
    this.elements.shipFuel.textContent = `${ship.fuel.toFixed(0)}%`;
    this.elements.shipShield.textContent = `${ship.shield.toFixed(0)}%`;
    this.elements.shipHull.textContent = `${ship.hull.toFixed(0)}%`;
    this.elements.shipHeat.textContent = `${ship.heat.toFixed(0)}%`;
    this.elements.nearestBody.textContent = nearest.body.name;
    this.elements.shipCargo.textContent = `${miningState?.cargoTotal ?? 0} / ${miningState?.capacity ?? 100}`;
    this.elements.shipJump.textContent = jumpState?.ready
      ? "Ready"
      : jumpState?.jumping
        ? "Jumping"
        : `${jumpState?.charge?.toFixed(0) ?? 0}%`;
    this.elements.shipFleet.textContent = fleetState?.enabled
      ? `${fleetState.peerCount + 1} ships`
      : "Offline";

    this.elements.fuelBar.style.width = `${ship.fuel}%`;
    this.elements.shieldBar.style.width = `${ship.shield}%`;
    this.elements.hullBar.style.width = `${ship.hull}%`;
    this.elements.heatBar.style.width = `${ship.heat}%`;
    this.elements.cargoSystemBar.style.width = `${((miningState?.cargoTotal ?? 0) / (miningState?.capacity ?? 100)) * 100}%`;
    this.elements.jumpBar.style.width = `${jumpState?.charge ?? 0}%`;

    this.elements.autopilotButton.textContent = autopilotEnabled
      ? "Autopilot: On"
      : "Autopilot: Off";
    this.elements.autopilotButton.setAttribute(
      "aria-pressed",
      String(autopilotEnabled),
    );

    this.elements.jumpDriveButton.textContent = jumpState?.ready
      ? "Jump: Ready"
      : jumpState?.jumping
        ? "Jumping…"
        : `Jump: ${jumpState?.charge?.toFixed(0) ?? 0}%`;
    this.elements.fleetLinkButton.textContent = fleetState?.enabled
      ? `Fleet: ${fleetState.peerCount + 1}`
      : "Fleet Link";
    this.elements.fleetConnectionStatus.textContent = fleetState?.enabled
      ? `Online · ${fleetState.room}`
      : "Offline";
    this.elements.fleetPeerCount.textContent = String(fleetState?.peerCount ?? 0);
    this.lastFleetEnabled = Boolean(fleetState?.enabled);

    this.setPaused(paused);
  }

  updatePhaseTimeline(missionState) {
    const signature = [
      missionState.mission.id,
      missionState.phaseIndex,
      missionState.completed,
    ].join(":");

    if (signature === this.lastMissionSignature) return;
    this.lastMissionSignature = signature;

    const phases = missionState.mission.phases;

    if (!phases.length) {
      this.elements.phaseTimeline.replaceChildren();
      return;
    }

    this.elements.phaseTimeline.replaceChildren(
      ...phases.map((phase, index) => {
        const marker = document.createElement("span");
        marker.className = "phase-dot";
        marker.textContent = phase.shortLabel;

        if (missionState.completed || index < missionState.phaseIndex) {
          marker.classList.add("complete");
        } else if (index === missionState.phaseIndex) {
          marker.classList.add("active");
        }

        return marker;
      }),
    );
  }

  showBriefing(mission) {
    if (!mission) return;

    this.elements.briefingTitle.textContent = mission.title;
    this.elements.briefingSummary.textContent = mission.summary;
    this.elements.briefingTarget.textContent = mission.target ?? "Open system";
    this.elements.briefingDifficulty.textContent = mission.difficulty;
    this.elements.briefingPhases.replaceChildren();

    const phases = mission.phases.length
      ? mission.phases
      : [
          {
            title: "Open exploration",
            description:
              "Fly freely, inspect planetary bodies, and build the discovery archive.",
          },
        ];

    phases.forEach((phase, index) => {
      const card = document.createElement("div");
      card.className = "briefing-phase";

      const number = document.createElement("span");
      number.textContent = String(index + 1).padStart(2, "0");

      const content = document.createElement("div");
      const title = document.createElement("strong");
      const description = document.createElement("small");
      title.textContent = phase.title;
      description.textContent = phase.description;

      content.append(title, description);
      card.append(number, content);
      this.elements.briefingPhases.append(card);
    });

    this.elements.briefingModal.showModal();
  }

  showDossier(object, discovered) {
    this.elements.dossierTitle.textContent = object.name;
    this.elements.dossierLead.textContent = object.description;
    this.elements.dossierFacts.replaceChildren();

    for (const [label, value] of object.facts) {
      const card = document.createElement("div");
      const heading = document.createElement("strong");
      const text = document.createElement("span");
      heading.textContent = label;
      text.textContent = value;
      card.append(heading, text);
      this.elements.dossierFacts.append(card);
    }

    const archiveCard = document.createElement("div");
    const archiveHeading = document.createElement("strong");
    const archiveText = document.createElement("span");
    archiveHeading.textContent = "Discovery archive";
    archiveText.textContent = discovered
      ? "Scan complete. This object's research entry is stored locally."
      : "Not yet scanned. Approach the object and hold the scanner control.";
    archiveCard.append(archiveHeading, archiveText);
    this.elements.dossierFacts.append(archiveCard);

    this.elements.dossierModal.showModal();
  }

  showDebrief({
    mission,
    elapsedSeconds,
    fuel,
    hull,
    newRecord,
    bestTime,
  }) {
    this.elements.debriefTitle.textContent = `${mission.title} Complete`;
    this.elements.debriefSummary.textContent =
      "Mission Control confirms successful completion of every operation phase.";
    this.elements.debriefTime.textContent = formatTime(elapsedSeconds);
    this.elements.debriefFuel.textContent = `${fuel.toFixed(0)}%`;
    this.elements.debriefHull.textContent = `${hull.toFixed(0)}%`;
    this.elements.debriefBest.textContent = newRecord
      ? "New record"
      : formatTime(bestTime);
    this.elements.debriefModal.showModal();
  }

  toast(message, type = "info", duration = 2500) {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    this.elements.toastRegion.append(toast);

    window.setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(-6px)";
      window.setTimeout(() => toast.remove(), 220);
    }, duration);
  }

  runLoadingSequence() {
    const messages = [
      "Initializing galactic navigation engine…",
      "Generating exoplanets and spiral-arm star fields…",
      "Calibrating mining laser and cargo systems…",
      "Linking cockpit, jump drive, and Fleet Link…",
      "Mapping the Astra Nox gravity well…",
      "OrbitLab 5.0 ready.",
    ];
    const startedAt = performance.now();

    const update = (now) => {
      const progress = Math.min(1, (now - startedAt) / 2450);
      const percent = Math.round(progress * 100);
      const index = Math.min(
        messages.length - 1,
        Math.floor(progress * messages.length),
      );

      this.elements.loadingBar.style.width = `${percent}%`;
      this.elements.loadingPercent.textContent = `${percent}%`;
      this.elements.loadingMessage.textContent = messages[index];

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        window.setTimeout(
          () => this.elements.loadingScreen.classList.add("hidden"),
          260,
        );
      }
    };

    requestAnimationFrame(update);
  }
}

export function formatTime(seconds) {
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  const remaining = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}
