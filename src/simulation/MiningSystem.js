import { MINING_ASTEROIDS } from "../data/catalog.js";

export class MiningSystem {
  constructor(eventBus, savedProgress) {
    this.eventBus = eventBus;
    this.asteroids = MINING_ASTEROIDS;
    this.capacity = 100;
    this.progress = 0;
    this.activeTarget = null;
    this.mining = false;
    this.lastPulseAt = 0;
    this.cargo = {
      Iron: 0,
      Nickel: 0,
      Titanium: 0,
      Gold: 0,
      Platinum: 0,
      "Rare Crystal": 0,
      ...(savedProgress?.cargo ?? {}),
    };
  }

  getAsteroid(name) {
    return this.asteroids.find((asteroid) => asteroid.name === name) ?? null;
  }

  getCargoTotal() {
    return Object.values(this.cargo).reduce((sum, amount) => sum + Number(amount || 0), 0);
  }

  getAvailableCapacity() {
    return Math.max(0, this.capacity - this.getCargoTotal());
  }

  update(dt, { ship, solarSystem, selectedName, controls }) {
    const target = this.getAsteroid(selectedName);
    const targetChanged = target?.name !== this.activeTarget?.name;
    if (targetChanged) this.progress = 0;
    this.activeTarget = target;

    if (!target) {
      this.mining = false;
      this.progress = Math.max(0, this.progress - dt * 0.45);
      return;
    }

    const distance = solarSystem.getDistance(ship, target.name);
    const inRange = distance <= target.miningRange;
    const canMine = inRange && this.getAvailableCapacity() > 0 && ship.heat < 96;
    this.mining = Boolean(controls.mine && canMine);

    if (!this.mining) {
      this.progress = Math.max(0, this.progress - dt * 0.18);
      return;
    }

    ship.heat = Math.min(100, ship.heat + 9 * dt);
    ship.fuel = Math.max(0, ship.fuel - 0.7 * dt);
    this.progress = Math.min(1, this.progress + dt * 0.28 * target.richness);

    const now = performance.now();
    if (now - this.lastPulseAt > 180) {
      this.lastPulseAt = now;
      this.eventBus.emit("mining:pulse", {
        target,
        progress: this.progress,
        distance,
      });
    }

    if (this.progress >= 1) {
      const primaryYield = Math.min(
        this.getAvailableCapacity(),
        Math.max(1, Math.round(4 * target.richness)),
      );
      const secondaryYield = Math.min(
        Math.max(0, this.getAvailableCapacity() - primaryYield),
        Math.random() < 0.42 ? 1 : 0,
      );

      this.cargo[target.resource] = (this.cargo[target.resource] ?? 0) + primaryYield;
      if (secondaryYield > 0) {
        this.cargo[target.secondaryResource] =
          (this.cargo[target.secondaryResource] ?? 0) + secondaryYield;
      }

      this.progress = 0;
      this.eventBus.emit("mining:yield", {
        target,
        primaryYield,
        secondaryYield,
        cargo: { ...this.cargo },
        total: this.getCargoTotal(),
      });
    }
  }

  getState(ship, solarSystem, selectedName) {
    const target = this.getAsteroid(selectedName);
    const distance = target ? solarSystem.getDistance(ship, target.name) : null;
    return {
      active: Boolean(target),
      mining: this.mining,
      target,
      distance,
      inRange: Boolean(target && distance <= target.miningRange),
      range: target?.miningRange ?? 0,
      progress: this.progress,
      cargo: { ...this.cargo },
      cargoTotal: this.getCargoTotal(),
      capacity: this.capacity,
    };
  }
}
