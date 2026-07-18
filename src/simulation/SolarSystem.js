import { DEEP_SPACE_OBJECTS, MINING_ASTEROIDS, PLANETS, SUN } from "../data/catalog.js";

export class SolarSystem {
  constructor() {
    this.sun = SUN;
    this.planets = PLANETS;
    this.deepSpaceObjects = DEEP_SPACE_OBJECTS;
    this.asteroids = MINING_ASTEROIDS;
    this.inspectableObjects = [this.sun, ...this.planets, ...this.deepSpaceObjects, ...this.asteroids];
    this.simulationDays = 0;
    this.timeScale = 1;
    this.gravityEnabled = true;
  }

  update(dt) {
    this.simulationDays += dt * this.timeScale * 2.4;
  }

  setTimeScale(value) {
    this.timeScale = Math.max(0.1, Math.min(8, Number(value)));
  }

  setGravityEnabled(enabled) {
    this.gravityEnabled = Boolean(enabled);
  }

  getObject(name) {
    if (name === this.sun.name) return this.sun;
    return (
      this.planets.find((planet) => planet.name === name) ??
      this.deepSpaceObjects.find((object) => object.name === name) ??
      this.asteroids.find((asteroid) => asteroid.name === name) ??
      this.planets[2]
    );
  }

  getBodyPosition(bodyOrName, days = this.simulationDays) {
    const body =
      typeof bodyOrName === "string" ? this.getObject(bodyOrName) : bodyOrName;

    if (body.name === this.sun.name) {
      return { x: 0, y: 0, z: 0, angle: 0, orbitalRadius: 0 };
    }

    if (body.fixedPosition) {
      return { ...body.fixedPosition, angle: 0, orbitalRadius: 0 };
    }

    const angle = body.phase + (days / body.orbitalPeriod) * Math.PI * 2;
    return this.getBodyPositionAtAngle(body, angle);
  }

  getBodyPositionAtAngle(bodyOrName, angle) {
    const body =
      typeof bodyOrName === "string" ? this.getObject(bodyOrName) : bodyOrName;

    if (body.name === this.sun.name) {
      return { x: 0, y: 0, z: 0, angle: 0, orbitalRadius: 0 };
    }

    if (body.fixedPosition) {
      return { ...body.fixedPosition, angle: 0, orbitalRadius: 0 };
    }

    const eccentricity = body.eccentricity ?? 0;
    const inclination = degreesToRadians(body.inclination ?? 0);
    const ascendingNode = degreesToRadians(body.ascendingNode ?? 0);
    const semiMajorAxis = body.orbitRadius;
    const radius =
      (semiMajorAxis * (1 - eccentricity * eccentricity)) /
      Math.max(0.25, 1 + eccentricity * Math.cos(angle));

    const planeX = Math.cos(angle) * radius;
    const planeY = Math.sin(angle) * radius;
    const inclinedY = planeY * Math.cos(inclination);
    const elevation = planeY * Math.sin(inclination);

    return {
      x: planeX * Math.cos(ascendingNode) - inclinedY * Math.sin(ascendingNode),
      y: planeX * Math.sin(ascendingNode) + inclinedY * Math.cos(ascendingNode),
      z: elevation,
      angle,
      orbitalRadius: radius,
    };
  }

  getOrbitPoints(bodyOrName, segments = 192) {
    const body =
      typeof bodyOrName === "string" ? this.getObject(bodyOrName) : bodyOrName;
    if (body.name === this.sun.name || body.fixedPosition) return [this.getBodyPosition(body)];

    return Array.from({ length: segments }, (_, index) =>
      this.getBodyPositionAtAngle(body, (index / segments) * Math.PI * 2),
    );
  }

  getMoonPosition(days = this.simulationDays) {
    const earth = this.getBodyPosition("Earth", days);
    const angle = days * 0.22;
    return {
      x: earth.x + Math.cos(angle) * 14,
      y: earth.y + Math.sin(angle) * 14,
      z: earth.z + Math.sin(angle * 0.72) * 2.4,
      angle,
    };
  }

  getBodiesWithPositions() {
    return [
      { ...this.sun, x: 0, y: 0, z: 0 },
      ...[...this.planets, ...this.deepSpaceObjects, ...this.asteroids].map((body) => {
        const position = this.getBodyPosition(body);
        return { ...body, ...position };
      }),
    ];
  }

  getDistance(point, bodyName) {
    const position = this.getBodyPosition(bodyName);
    return Math.hypot(
      (point.x ?? 0) - position.x,
      (point.y ?? 0) - position.y,
      (point.z ?? 0) - position.z,
    );
  }

  getNearestBody(point) {
    let nearest = {
      body: this.sun,
      position: { x: 0, y: 0, z: 0 },
      distance: Math.hypot(point.x ?? 0, point.y ?? 0, point.z ?? 0),
    };

    for (const planet of [...this.planets, ...this.deepSpaceObjects, ...this.asteroids]) {
      const position = this.getBodyPosition(planet);
      const distance = Math.hypot(
        (point.x ?? 0) - position.x,
        (point.y ?? 0) - position.y,
        (point.z ?? 0) - position.z,
      );

      if (distance < nearest.distance) {
        nearest = { body: planet, position, distance };
      }
    }

    return nearest;
  }

  calculateGravity(point) {
    if (!this.gravityEnabled) return { x: 0, y: 0, z: 0 };

    let accelerationX = 0;
    let accelerationY = 0;
    let accelerationZ = 0;

    for (const source of this.getBodiesWithPositions()) {
      const dx = source.x - (point.x ?? 0);
      const dy = source.y - (point.y ?? 0);
      const dz = source.z - (point.z ?? 0);
      const distanceSquared = dx * dx + dy * dy + dz * dz + 72;
      const distance = Math.sqrt(distanceSquared);
      const acceleration = Math.min(8.2, source.gravity / distanceSquared);

      accelerationX += (dx / distance) * acceleration;
      accelerationY += (dy / distance) * acceleration;
      accelerationZ += (dz / distance) * acceleration;
    }

    return { x: accelerationX, y: accelerationY, z: accelerationZ };
  }
}

function degreesToRadians(value) {
  return (Number(value) * Math.PI) / 180;
}
