export class Spacecraft {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.radius = 6;
    this.autopilotEnabled = false;
    this.autopilotTarget = null;
    this.resetState();
  }

  resetState() {
    this.x = 0;
    this.y = 0;
    this.z = 0;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.angle = -Math.PI / 2;
    this.fuel = 100;
    this.shield = 100;
    this.hull = 100;
    this.heat = 0;
    this.thrusting = false;
    this.reversing = false;
    this.verticalThrusting = false;
    this.boosting = false;
    this.overheated = false;
    this.trail = [];
    this.timeSinceImpact = 999;
    this.collisionCooldown = 0;
    this.destroyed = false;
    this.lastBoostState = false;
    this.blackHoleWarning = false;
  }

  spawnNearEarth(solarSystem) {
    const earth = solarSystem.getBodyPosition("Earth");
    this.resetState();
    this.x = earth.x + 18;
    this.y = earth.y - 7;
    this.z = earth.z + 4;
  }

  setAutopilot(enabled, targetName = null) {
    this.autopilotEnabled = Boolean(enabled);
    this.autopilotTarget = this.autopilotEnabled ? targetName : null;
  }

  getSpeed() {
    return Math.hypot(this.vx, this.vy, this.vz);
  }

  getAutopilotControls(solarSystem, targetName, approachDistance = 25) {
    const target = solarSystem.getBodyPosition(targetName);
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dz = target.z - this.z;
    const horizontalDistance = Math.hypot(dx, dy);
    const distance = Math.hypot(dx, dy, dz);
    const desiredAngle = Math.atan2(dy, dx);
    const angleDifference = normalizeAngle(desiredAngle - this.angle);
    const speed = this.getSpeed();
    const verticalDeadband = Math.max(1.8, approachDistance * 0.08);

    return {
      left: angleDifference < -0.055,
      right: angleDifference > 0.055,
      thrust:
        Math.abs(angleDifference) < 0.5 &&
        horizontalDistance > approachDistance * 1.08,
      reverse:
        distance < approachDistance * 1.55 &&
        speed > Math.max(2.5, distance * 0.08),
      boost:
        distance > 145 &&
        Math.abs(angleDifference) < 0.12 &&
        this.heat < 70 &&
        this.fuel > 18,
      ascend: dz > verticalDeadband,
      descend: dz < -verticalDeadband,
      scan: false,
      manualControlUsed: false,
    };
  }

  update(dt, controls, solarSystem) {
    if (this.destroyed) return;

    const turnDirection = Number(controls.right) - Number(controls.left);
    this.angle += turnDirection * 2.65 * dt;

    if (!this.overheated && this.heat >= 98) {
      this.overheated = true;
    }
    if (this.overheated && this.heat < 62) {
      this.overheated = false;
    }

    const canBurn = this.fuel > 0 && !this.overheated;
    this.thrusting = Boolean(controls.thrust && canBurn);
    this.reversing = Boolean(controls.reverse && canBurn);
    this.verticalThrusting = Boolean(
      (controls.ascend || controls.descend) && canBurn,
    );
    this.boosting = Boolean(
      controls.boost &&
        this.thrusting &&
        canBurn &&
        this.heat < 92 &&
        this.fuel > 2,
    );

    if (this.boosting && !this.lastBoostState) {
      this.eventBus.emit("ship:boost");
    }
    this.lastBoostState = this.boosting;

    if (this.thrusting || this.reversing) {
      const direction = this.reversing ? -1 : 1;
      const acceleration = this.boosting
        ? 40
        : this.reversing
          ? 9.5
          : 19.5;

      this.vx += Math.cos(this.angle) * acceleration * direction * dt;
      this.vy += Math.sin(this.angle) * acceleration * direction * dt;

      const fuelDrain = this.boosting ? 6.4 : this.reversing ? 2.2 : 3.4;
      this.fuel = Math.max(0, this.fuel - fuelDrain * dt);
    }

    if (this.verticalThrusting) {
      const verticalDirection = Number(controls.ascend) - Number(controls.descend);
      this.vz += verticalDirection * 11.5 * dt;
      this.fuel = Math.max(0, this.fuel - 2.1 * dt);
    }

    if (this.boosting) {
      this.heat = Math.min(100, this.heat + 24 * dt);
    } else if (this.thrusting || this.reversing || this.verticalThrusting) {
      this.heat = Math.min(100, this.heat + 6.5 * dt);
    } else {
      this.heat = Math.max(0, this.heat - 13 * dt);
    }

    const gravity = solarSystem.calculateGravity(this);
    this.vx += gravity.x * dt;
    this.vy += gravity.y * dt;
    this.vz += gravity.z * dt;

    const drag = Math.pow(0.99935, dt * 60);
    this.vx *= drag;
    this.vy *= drag;
    this.vz *= drag;

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.z += this.vz * dt;

    this.timeSinceImpact += dt;
    this.collisionCooldown = Math.max(0, this.collisionCooldown - dt);

    if (this.timeSinceImpact > 4 && this.shield < 100) {
      this.shield = Math.min(100, this.shield + 4.5 * dt);
    }

    this.checkCollisions(solarSystem);
    this.applyBlackHoleHazard(dt, solarSystem);
    this.updateTrail(dt);

    if (this.hull <= 0 && !this.destroyed) {
      this.destroyed = true;
      this.eventBus.emit("ship:destroyed");
    }
  }

  applyBlackHoleHazard(dt, solarSystem) {
    const blackHole = solarSystem.deepSpaceObjects?.find(
      (object) => object.name === "Astra Nox",
    );
    if (!blackHole) return;

    const distance = solarSystem.getDistance(this, blackHole.name);
    const inHazard = distance < blackHole.hazardRange;

    if (inHazard) {
      const damagePerSecond = Math.max(0, (blackHole.hazardRange - distance) * 0.12);
      const shieldDamage = Math.min(this.shield, damagePerSecond * dt);
      this.shield -= shieldDamage;
      this.hull = Math.max(
        0,
        this.hull - Math.max(0, damagePerSecond * dt - shieldDamage),
      );
      this.heat = Math.min(100, this.heat + 7 * dt);
    }

    if (inHazard && !this.blackHoleWarning) {
      this.blackHoleWarning = true;
      this.eventBus.emit("ship:black-hole-warning", { distance, blackHole });
    }
    if (!inHazard && distance > blackHole.hazardRange * 1.25) {
      this.blackHoleWarning = false;
    }
  }

  checkCollisions(solarSystem) {
    if (this.collisionCooldown > 0) return;

    for (const body of solarSystem.getBodiesWithPositions()) {
      const dx = this.x - body.x;
      const dy = this.y - body.y;
      const dz = this.z - body.z;
      const distance = Math.hypot(dx, dy, dz);
      const collisionRadius = body.radius + this.radius * 0.62;

      if (distance >= collisionRadius) continue;

      const nx = dx / Math.max(distance, 0.001);
      const ny = dy / Math.max(distance, 0.001);
      const nz = dz / Math.max(distance, 0.001);
      const impactSpeed = this.getSpeed();
      const damage = clamp(impactSpeed * 1.7, 5, 42);

      this.x = body.x + nx * (collisionRadius + 3);
      this.y = body.y + ny * (collisionRadius + 3);
      this.z = body.z + nz * (collisionRadius + 3);
      this.vx = nx * Math.max(4, impactSpeed * 0.35);
      this.vy = ny * Math.max(4, impactSpeed * 0.35);
      this.vz = nz * Math.max(4, impactSpeed * 0.35);

      const shieldDamage = Math.min(this.shield, damage);
      this.shield -= shieldDamage;
      this.hull = Math.max(0, this.hull - Math.max(0, damage - shieldDamage));
      this.fuel = Math.max(0, this.fuel - 4);
      this.timeSinceImpact = 0;
      this.collisionCooldown = 1.1;

      this.eventBus.emit("ship:collision", {
        body,
        x: this.x,
        y: this.y,
        z: this.z,
        damage,
      });
      return;
    }
  }

  updateTrail(dt) {
    for (const point of this.trail) {
      point.life -= dt * 0.17;
    }

    this.trail = this.trail.filter((point) => point.life > 0);

    const last = this.trail.at(-1);
    const movedEnough =
      !last || Math.hypot(this.x - last.x, this.y - last.y, this.z - last.z) > 1.4;

    if (movedEnough) {
      this.trail.push({
        x: this.x,
        y: this.y,
        z: this.z,
        life: 1,
        boost: this.boosting,
      });
    }

    if (this.trail.length > 220) {
      this.trail.splice(0, this.trail.length - 220);
    }
  }
}

function normalizeAngle(angle) {
  let normalized = angle;
  while (normalized > Math.PI) normalized -= Math.PI * 2;
  while (normalized < -Math.PI) normalized += Math.PI * 2;
  return normalized;
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}
