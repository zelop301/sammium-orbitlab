export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.maxParticles = 900;
  }

  emitEngine(ship, count = 2) {
    const direction = ship.reversing ? 1 : -1;
    const speedMultiplier = ship.boosting ? 1.8 : 1;

    for (let index = 0; index < count; index += 1) {
      const spread = (Math.random() - 0.5) * 0.6;
      const exhaustAngle = ship.angle + Math.PI * direction + spread;
      const exhaustSpeed = (9 + Math.random() * 13) * speedMultiplier;
      const offset = ship.radius * 1.1 * direction;

      this.add({
        x: ship.x + Math.cos(ship.angle) * offset,
        y: ship.y + Math.sin(ship.angle) * offset,
        vx: ship.vx + Math.cos(exhaustAngle) * exhaustSpeed,
        vy: ship.vy + Math.sin(exhaustAngle) * exhaustSpeed,
        life: ship.boosting ? 0.75 : 0.48,
        maxLife: ship.boosting ? 0.75 : 0.48,
        size: ship.boosting ? 2.6 + Math.random() * 2.2 : 1.4 + Math.random() * 1.7,
        color: ship.reversing ? "#ffb15c" : ship.boosting ? "#77f7ff" : "#55e8ff",
        drag: 0.96,
      });
    }
  }

  emitCollision(x, y, color = "#ffd166", count = 34) {
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 8 + Math.random() * 28;

      this.add({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45 + Math.random() * 0.7,
        maxLife: 1.1,
        size: 1 + Math.random() * 2.4,
        color,
        drag: 0.94,
      });
    }
  }

  emitScanPulse(x, y, color = "#55e8ff") {
    this.add({
      x,
      y,
      vx: 0,
      vy: 0,
      life: 0.8,
      maxLife: 0.8,
      size: 4,
      color,
      drag: 1,
      ring: true,
    });
  }

  add(particle) {
    this.particles.push(particle);

    if (this.particles.length > this.maxParticles) {
      this.particles.splice(0, this.particles.length - this.maxParticles);
    }
  }

  update(dt) {
    for (const particle of this.particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= Math.pow(particle.drag, dt * 60);
      particle.vy *= Math.pow(particle.drag, dt * 60);
    }

    this.particles = this.particles.filter((particle) => particle.life > 0);
  }

  draw(ctx, worldToScreen, zoom) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";

    for (const particle of this.particles) {
      const position = worldToScreen(particle.x, particle.y);
      const progress = 1 - particle.life / particle.maxLife;
      const alpha = Math.max(0, particle.life / particle.maxLife);

      if (particle.ring) {
        ctx.strokeStyle = withAlpha(particle.color, alpha * 0.8);
        ctx.lineWidth = Math.max(1, 1.4 * zoom);
        ctx.beginPath();
        ctx.arc(
          position.x,
          position.y,
          (8 + progress * 48) * Math.sqrt(zoom),
          0,
          Math.PI * 2,
        );
        ctx.stroke();
        continue;
      }

      ctx.fillStyle = withAlpha(particle.color, alpha * 0.72);
      ctx.beginPath();
      ctx.arc(
        position.x,
        position.y,
        Math.max(0.5, particle.size * Math.sqrt(zoom) * (1 - progress * 0.5)),
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }

    ctx.restore();
  }
}

function withAlpha(hex, alpha) {
  const value = hex.replace("#", "");
  const bigint = Number.parseInt(value, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
