import { EventBus } from "./core/EventBus.js";
import { GameLoop } from "./core/GameLoop.js";
import { InputManager } from "./core/InputManager.js";
import { SolarSystem } from "./simulation/SolarSystem.js";
import { Spacecraft } from "./simulation/Spacecraft.js";
import { MissionDirector } from "./simulation/MissionDirector.js";
import { MiningSystem } from "./simulation/MiningSystem.js";
import { Renderer } from "./rendering/Renderer.js";
import { AudioEngine } from "./systems/AudioEngine.js";
import { SaveSystem } from "./systems/SaveSystem.js";
import { NavigationComputer } from "./systems/NavigationComputer.js";
import { FleetLink } from "./systems/FleetLink.js";
import { UIController } from "./ui/UIController.js";

export class OrbitLabApp {
  constructor(canvas) {
    this.canvas = canvas;
    this.eventBus = new EventBus();
    this.saveSystem = new SaveSystem();
    this.settings = this.saveSystem.loadSettings();
    this.progress = this.saveSystem.loadProgress();

    this.audio = new AudioEngine();
    this.audio.configure(this.settings);

    this.solarSystem = new SolarSystem();
    this.ship = new Spacecraft(this.eventBus);
    this.missionDirector = new MissionDirector(this.eventBus);
    this.miningSystem = new MiningSystem(this.eventBus, this.progress);
    this.navigationComputer = new NavigationComputer(this.eventBus);
    this.fleetLink = new FleetLink(this.eventBus);
    this.renderer = new Renderer(canvas, this.eventBus);
    this.renderer.setSettings(this.settings);
    this.input = new InputManager(this.eventBus);
    this.ui = new UIController(this.eventBus);

    this.selectedName = "Earth";
    this.paused = false;
    this.autopilotEnabled = false;
    this.lowFuelAlerted = false;
    this.overheatAlerted = false;
    this.destroyResetTimer = null;

    this.loop = new GameLoop({
      update: (dt) => this.update(dt),
      render: (interpolation, now) => this.render(interpolation, now),
      fixedStep: 1 / 120,
    });

    this.bindEvents();
    this.input.bindKeyboard();
    this.input.bindPointer(this.canvas);
    this.input.bindVirtualButtons(this.ui.elements.mobileButtons);

    this.ui.applySettings(this.settings);
    this.ship.spawnNearEarth(this.solarSystem);
    this.missionDirector.start("free");
    this.renderer.setCameraMode("system");
    this.ui.runLoadingSequence();
  }

  bindEvents() {
    const bus = this.eventBus;

    bus.on("audio:unlock", () => this.audio.ensure());
    bus.on("audio:click", () => this.audio.click());

    bus.on("camera:system", () => {
      this.renderer.setCameraMode("system");
      this.audio.click();
    });
    bus.on("camera:ship", () => {
      this.renderer.setCameraMode("ship");
      this.audio.click();
    });
    bus.on("camera:target", () => {
      this.renderer.focusObject(this.selectedName);
      this.audio.click();
    });
    bus.on("camera:cockpit", () => {
      this.renderer.toggleCockpit();
      this.audio.click();
    });

    bus.on("command:pause", () => this.togglePause());
    bus.on("command:reset", () => this.resetShipAndMission());
    bus.on("command:autopilot", () => this.toggleAutopilot());
    bus.on("command:mute", () => this.toggleMute());
    bus.on("command:jump", () => this.initiateJump());
    bus.on("command:fleet", (payload) => this.toggleFleet(payload));

    bus.on("input:scan", (active) => {
      this.input.setVirtual("scan", active);
    });
    bus.on("input:mine", (active) => {
      this.input.setVirtual("mine", active);
    });

    bus.on("selection:change", (name) => this.selectObject(name));
    bus.on("dossier:open", () => this.openDossier());

    bus.on("simulation:timescale", (value) => {
      this.solarSystem.setTimeScale(value);
    });
    bus.on("simulation:gravity", (enabled) => {
      this.solarSystem.setGravityEnabled(enabled);
      this.ui.toast(
        enabled ? "Gravity simulation enabled" : "Gravity simulation disabled",
      );
      this.audio.click();
    });
    bus.on("render:flags", (flags) => this.renderer.setFlags(flags));

    bus.on("settings:update", (changes) => this.updateSettings(changes));

    bus.on("mission:launch", (missionId) => this.startMission(missionId));
    bus.on("mission:replay", () =>
      this.startMission(this.missionDirector.activeMission.id),
    );

    bus.on("pointer:drag", ({ dx, dy }) => this.renderer.pan(dx, dy));
    bus.on("pointer:zoom", ({ x, y, deltaY }) =>
      this.renderer.zoomAt(x, y, deltaY),
    );
    bus.on("pointer:click", ({ x, y }) => {
      const selected = this.renderer.hitTest(x, y);
      if (selected) this.selectObject(selected);
    });

    bus.on("ship:boost", () => this.audio.boost());
    bus.on("ship:collision", (payload) => {
      this.renderer.emitCollision(payload);
      this.audio.alert();
      this.ui.toast(
        `Impact warning: ${payload.body.name} · ${payload.damage.toFixed(0)} damage`,
        "danger",
        2800,
      );
    });
    bus.on("ship:destroyed", () => this.handleShipDestroyed());
    bus.on("ship:black-hole-warning", ({ distance }) => {
      this.audio.alert();
      this.ui.toast(
        `Event-horizon hazard zone · ${distance.toFixed(1)} units`,
        "danger",
        3200,
      );
      this.renderer.shake(2.2);
    });

    bus.on("scan:pulse", ({ target, progress }) => {
      const position = this.solarSystem.getBodyPosition(target.name);
      this.renderer.emitScanPulse(position, target.color);
      this.audio.scanPulse(progress);
    });
    bus.on("scan:complete", ({ target }) =>
      this.handleScanComplete(target),
    );

    bus.on("mining:pulse", ({ target, progress }) => {
      const position = this.solarSystem.getBodyPosition(target.name);
      this.renderer.emitMiningBeam(position, target.color, progress);
      this.audio.scanPulse(progress);
    });
    bus.on("mining:yield", (payload) => this.handleMiningYield(payload));

    bus.on("jump:started", ({ targetName }) => {
      this.renderer.playJumpEffect("out");
      this.ui.toast(`Jump drive committed: ${targetName}`, "warning", 1800);
      this.audio.boost();
    });
    bus.on("jump:complete", ({ targetName }) => {
      this.renderer.playJumpEffect("in");
      this.renderer.setCameraMode("ship");
      this.ui.toast(`Jump complete · ${targetName} sector`, "success", 2400);
      this.audio.discovery();
    });

    bus.on("fleet:connected", (state) => {
      this.settings.fleetLink = true;
      this.ui.toast(`Fleet Link online · room ${state.room}`, "success", 2400);
    });
    bus.on("fleet:disconnected", () => {
      this.settings.fleetLink = false;
      this.ui.toast("Fleet Link offline", "info", 1600);
    });
    bus.on("fleet:error", ({ message }) => this.ui.toast(message, "danger", 3000));

    bus.on("mission:phase-complete", ({ phase }) => {
      this.ui.toast(`${phase.title} complete`, "success", 2300);
      this.audio.click();
    });
    bus.on("mission:complete", (state) =>
      this.handleMissionComplete(state),
    );

    bus.on("input:released", () => this.audio.stopEngine());

    window.addEventListener("resize", () => this.renderer.resize());
  }

  start() {
    this.loop.start();
  }

  update(dt) {
    this.solarSystem.update(dt);
    this.navigationComputer.update(dt);

    let controls = this.input.snapshot();

    if (controls.manualControlUsed && this.autopilotEnabled) {
      this.setAutopilot(false);
      this.ui.toast("Autopilot disengaged by manual input");
    }

    const navigationTarget =
      this.missionDirector.getNavigationTarget(this.selectedName);

    if (this.autopilotEnabled && navigationTarget) {
      const targetBody = this.solarSystem.getObject(navigationTarget);
      controls = this.ship.getAutopilotControls(
        this.solarSystem,
        navigationTarget,
        targetBody.scanRange,
      );

      const phase = this.missionDirector.getCurrentPhase();
      if (
        phase?.type === "scan" &&
        this.solarSystem.getDistance(this.ship, phase.target) <=
          targetBody.scanRange
      ) {
        controls.scan = true;
      }
    }

    this.ship.update(dt, controls, this.solarSystem);
    this.miningSystem.update(dt, {
      ship: this.ship,
      solarSystem: this.solarSystem,
      selectedName: this.selectedName,
      controls,
    });
    const miningState = this.miningSystem.getState(
      this.ship,
      this.solarSystem,
      this.selectedName,
    );
    this.missionDirector.update(dt, {
      ship: this.ship,
      solarSystem: this.solarSystem,
      controls,
      selectedName: this.selectedName,
      miningState,
    });

    this.fleetLink.update(dt, this.ship, this.missionDirector.getState());

    this.renderer.update(dt, this.getState());
    this.audio.setEngine({
      thrusting: this.ship.thrusting,
      reversing: this.ship.reversing,
      boosting: this.ship.boosting,
      heat: this.ship.heat,
    });

    this.monitorShipSystems();
  }

  render(interpolation, now) {
    const state = this.getState();
    this.renderer.render(interpolation, now, state);
    this.ui.update(state);
  }

  getState() {
    return {
      solarSystem: this.solarSystem,
      ship: this.ship,
      missionState: this.missionDirector.getState(),
      selectedName: this.selectedName,
      selectedObject: this.solarSystem.getObject(this.selectedName),
      progress: this.progress,
      settings: this.settings,
      paused: this.paused,
      autopilotEnabled: this.autopilotEnabled,
      navigationTarget: this.missionDirector.getNavigationTarget(
        this.selectedName,
      ),
      miningState: this.miningSystem.getState(
        this.ship,
        this.solarSystem,
        this.selectedName,
      ),
      jumpState: this.navigationComputer.getState(),
      fleetState: this.fleetLink.getState(),
    };
  }

  togglePause() {
    this.paused = !this.paused;
    this.loop.setPaused(this.paused);
    if (this.paused) this.audio.stopEngine();
    this.audio.click();
    this.ui.setPaused(this.paused);
  }

  resetShipAndMission() {
    window.clearTimeout(this.destroyResetTimer);
    this.ship.spawnNearEarth(this.solarSystem);
    this.missionDirector.start(this.missionDirector.activeMission.id);
    this.setAutopilot(false);
    this.lowFuelAlerted = false;
    this.overheatAlerted = false;
    this.renderer.setCameraMode("ship");
    this.ui.toast("Voyager and mission state reset near Earth");
    this.audio.click();
  }

  startMission(missionId) {
    window.clearTimeout(this.destroyResetTimer);
    this.ship.spawnNearEarth(this.solarSystem);
    this.missionDirector.start(missionId);
    this.setAutopilot(false);
    this.lowFuelAlerted = false;
    this.overheatAlerted = false;

    const mission = this.missionDirector.activeMission;
    if (mission.target) {
      this.selectObject(mission.target, false);
    } else {
      this.selectObject("Earth", false);
    }

    const beginFlight = () => {
      this.renderer.setCameraMode("ship");
      this.ui.toast(
        mission.target
          ? `${mission.operationName} launched`
          : "Free-flight operation active",
        "success",
        2600,
      );
    };

    if (
      mission.target &&
      this.settings.cinematicCamera &&
      !this.settings.reducedMotion
    ) {
      this.renderer.playLaunchCinematic(mission.target, beginFlight);
    } else {
      beginFlight();
    }

    this.audio.discovery();
  }

  toggleAutopilot() {
    this.setAutopilot(!this.autopilotEnabled);
    this.audio.click();
  }

  setAutopilot(enabled) {
    const target = this.missionDirector.getNavigationTarget(
      this.selectedName,
    );

    if (enabled && !target) {
      this.ui.toast("Select an object before engaging autopilot", "warning");
      return;
    }

    this.autopilotEnabled = Boolean(enabled);
    this.ship.setAutopilot(this.autopilotEnabled, target);

    this.ui.toast(
      this.autopilotEnabled
        ? `Autopilot locked on ${target}`
        : "Autopilot disengaged",
      this.autopilotEnabled ? "success" : "info",
      1800,
    );
  }

  selectObject(name, playSound = true) {
    this.selectedName = name;
    if (playSound) this.audio.click();
  }

  initiateJump() {
    const targetName = this.missionDirector.getNavigationTarget(
      this.selectedName,
    );
    if (!targetName) {
      this.ui.toast("Select a destination before engaging the jump drive", "warning");
      return;
    }

    const targetPosition = this.solarSystem.getBodyPosition(targetName);
    if (!this.navigationComputer.canJump(this.ship)) {
      const state = this.navigationComputer.getState();
      this.ui.toast(
        state.jumping
          ? "Jump sequence already active"
          : `Jump drive unavailable · charge ${state.charge.toFixed(0)}%`,
        "warning",
      );
      return;
    }

    this.setAutopilot(false);
    this.navigationComputer.jump(this.ship, targetPosition, targetName);
  }

  toggleFleet(payload = {}) {
    if (this.fleetLink.enabled) {
      this.fleetLink.disconnect();
      return;
    }
    this.fleetLink.connect(payload ?? {});
  }

  handleMiningYield({ target, primaryYield, secondaryYield, cargo, total }) {
    const amount = primaryYield + secondaryYield;
    this.saveSystem.recordMining(this.progress, cargo, amount);
    const secondaryText = secondaryYield
      ? ` + ${secondaryYield} ${target.secondaryResource}`
      : "";
    this.ui.toast(
      `Cargo acquired: ${primaryYield} ${target.resource}${secondaryText} · ${total}/100`,
      "success",
      2600,
    );
    this.audio.discovery();
  }

  openDossier() {
    const object = this.solarSystem.getObject(this.selectedName);
    const discovered = this.progress.discoveries.includes(object.name);
    this.ui.showDossier(object, discovered);
    this.audio.click();
  }

  toggleMute() {
    const muted = this.audio.toggleMute();
    this.settings.muted = muted;
    this.saveSystem.saveSettings(this.settings);
    this.ui.applySettings(this.settings);
  }

  updateSettings(changes) {
    this.settings = { ...this.settings, ...changes };
    this.saveSystem.saveSettings(this.settings);
    this.audio.configure(this.settings);
    this.renderer.setSettings(this.settings);
    this.ui.applySettings(this.settings);
  }

  handleScanComplete(target) {
    const newDiscovery = this.saveSystem.recordDiscovery(
      this.progress,
      target.name,
    );

    if (newDiscovery) {
      this.ui.toast(
        `${target.name} added to the discovery archive`,
        "success",
        3000,
      );
      this.audio.discovery();
    }
  }

  handleMissionComplete(state) {
    this.setAutopilot(false);
    const result = this.saveSystem.recordMission(
      this.progress,
      state.mission.id,
      state.elapsedSeconds,
    );

    this.audio.missionComplete();
    this.ui.toast(
      `${state.mission.operationName} complete`,
      "success",
      3800,
    );

    const showDebrief = () => {
      this.ui.showDebrief({
        mission: state.mission,
        elapsedSeconds: state.elapsedSeconds,
        fuel: this.ship.fuel,
        hull: this.ship.hull,
        newRecord: result.newRecord,
        bestTime: result.bestTime,
      });
    };

    if (
      this.settings.cinematicCamera &&
      !this.settings.reducedMotion
    ) {
      this.renderer.playCompletionCinematic(showDebrief);
    } else {
      showDebrief();
    }
  }

  handleShipDestroyed() {
    this.setAutopilot(false);
    this.audio.alert();
    this.ui.toast(
      "Voyager lost. Emergency reconstruction sequence initiated.",
      "danger",
      3400,
    );

    this.destroyResetTimer = window.setTimeout(() => {
      this.resetShipAndMission();
    }, 2300);
  }

  monitorShipSystems() {
    if (this.ship.fuel < 18 && !this.lowFuelAlerted) {
      this.lowFuelAlerted = true;
      this.audio.alert();
      this.ui.toast("Fuel reserve below 18%", "warning", 2800);
    }

    if (this.ship.fuel > 24) {
      this.lowFuelAlerted = false;
    }

    if (this.ship.heat > 92 && !this.overheatAlerted) {
      this.overheatAlerted = true;
      this.audio.alert();
      this.ui.toast(
        "Engine temperature critical — boost lockout imminent",
        "warning",
        3000,
      );
    }

    if (this.ship.heat < 62) {
      this.overheatAlerted = false;
    }
  }
}
