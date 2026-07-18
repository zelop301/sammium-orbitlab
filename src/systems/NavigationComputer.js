export class NavigationComputer {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.charge = 100;
    this.cooldown = 0;
    this.jumping = false;
  }

  update(dt) {
    this.cooldown = Math.max(0, this.cooldown - dt);
    if (!this.jumping && this.cooldown <= 0) {
      this.charge = Math.min(100, this.charge + dt * 8);
    }
  }

  canJump(ship) {
    return !this.jumping && this.charge >= 100 && this.cooldown <= 0 && ship.fuel >= 12;
  }

  jump(ship, targetPosition, targetName) {
    if (!this.canJump(ship)) return false;

    this.jumping = true;
    this.charge = 0;
    ship.fuel = Math.max(0, ship.fuel - 12);
    ship.heat = Math.min(100, ship.heat + 18);

    this.eventBus.emit("jump:started", { targetName });
    window.setTimeout(() => {
      const angle = Math.atan2(targetPosition.y, targetPosition.x) + Math.PI;
      const arrivalDistance = 125;
      ship.x = targetPosition.x + Math.cos(angle) * arrivalDistance;
      ship.y = targetPosition.y + Math.sin(angle) * arrivalDistance;
      ship.z = targetPosition.z + 28;
      ship.vx = 0;
      ship.vy = 0;
      ship.vz = 0;
      ship.angle = Math.atan2(targetPosition.y - ship.y, targetPosition.x - ship.x);
      ship.trail = [];
      this.jumping = false;
      this.cooldown = 8;
      this.eventBus.emit("jump:complete", { targetName });
    }, 900);

    return true;
  }

  getState() {
    return {
      charge: this.charge,
      cooldown: this.cooldown,
      jumping: this.jumping,
      ready: this.charge >= 100 && this.cooldown <= 0 && !this.jumping,
    };
  }
}
