export class GameLoop {
  constructor({ update, render, fixedStep = 1 / 120, maxFrame = 0.05 }) {
    this.update = update;
    this.render = render;
    this.fixedStep = fixedStep;
    this.maxFrame = maxFrame;
    this.running = false;
    this.paused = false;
    this.lastTime = 0;
    this.accumulator = 0;
    this.animationFrame = 0;
    this.tick = this.tick.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.animationFrame = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.animationFrame);
  }

  setPaused(paused) {
    this.paused = paused;
    this.accumulator = 0;
  }

  tick(now) {
    if (!this.running) return;

    const frameSeconds = Math.min((now - this.lastTime) / 1000, this.maxFrame);
    this.lastTime = now;

    if (!this.paused) {
      this.accumulator += frameSeconds;

      while (this.accumulator >= this.fixedStep) {
        this.update(this.fixedStep);
        this.accumulator -= this.fixedStep;
      }
    }

    const interpolation = this.accumulator / this.fixedStep;
    this.render(interpolation, now);
    this.animationFrame = requestAnimationFrame(this.tick);
  }
}
