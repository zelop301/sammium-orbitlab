export class AudioEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.ambienceGain = null;
    this.engineGain = null;
    this.engineOscillator = null;
    this.ambienceOscillators = [];
    this.volume = 0.35;
    this.muted = false;
  }

  configure({ volume, muted }) {
    this.volume = Number.isFinite(volume) ? volume : this.volume;
    this.muted = Boolean(muted);
    this.applyMasterVolume();
  }

  ensure() {
    if (this.context) {
      if (this.context.state === "suspended") {
        this.context.resume().catch(() => {});
      }
      return;
    }

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    this.context = new AudioContextClass();
    this.master = this.context.createGain();
    this.ambienceGain = this.context.createGain();
    this.engineGain = this.context.createGain();

    this.master.connect(this.context.destination);
    this.ambienceGain.connect(this.master);
    this.engineGain.connect(this.master);

    this.ambienceGain.gain.value = 0.035;
    this.engineGain.gain.value = 0;

    this.engineOscillator = this.context.createOscillator();
    this.engineOscillator.type = "sawtooth";
    this.engineOscillator.frequency.value = 72;
    this.engineOscillator.connect(this.engineGain);
    this.engineOscillator.start();

    this.createAmbience();
    this.applyMasterVolume();
  }

  createAmbience() {
    if (!this.context || !this.ambienceGain) return;

    const frequencies = [43, 64.5, 86];
    frequencies.forEach((frequency, index) => {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = index === 1 ? "triangle" : "sine";
      oscillator.frequency.value = frequency;
      gain.gain.value = [0.45, 0.24, 0.12][index];
      oscillator.connect(gain);
      gain.connect(this.ambienceGain);
      oscillator.start();
      this.ambienceOscillators.push({ oscillator, gain });
    });
  }

  applyMasterVolume() {
    if (!this.master || !this.context) return;
    const target = this.muted ? 0 : Math.max(0, Math.min(1, this.volume)) * 0.34;
    this.master.gain.setTargetAtTime(target, this.context.currentTime, 0.04);
  }

  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, Number(volume)));
    this.applyMasterVolume();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.applyMasterVolume();
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setEngine({ thrusting, reversing, boosting, heat }) {
    if (!this.context || !this.engineGain || !this.engineOscillator) return;

    const now = this.context.currentTime;
    const frequency = boosting ? 126 : reversing ? 54 : thrusting ? 82 : 68;
    const intensity = boosting ? 0.24 : thrusting || reversing ? 0.14 : 0;
    const heatDetune = Math.max(0, heat - 70) * 0.8;

    this.engineOscillator.frequency.setTargetAtTime(
      frequency + heatDetune,
      now,
      0.035,
    );
    this.engineGain.gain.setTargetAtTime(intensity, now, 0.045);
  }

  stopEngine() {
    if (!this.context || !this.engineGain) return;
    this.engineGain.gain.setTargetAtTime(0, this.context.currentTime, 0.04);
  }

  click() {
    this.tone({
      from: 520,
      to: 760,
      duration: 0.07,
      type: "sine",
      volume: 0.12,
    });
  }

  alert() {
    this.tone({
      from: 230,
      to: 135,
      duration: 0.22,
      type: "square",
      volume: 0.1,
    });
  }

  boost() {
    this.tone({
      from: 110,
      to: 220,
      duration: 0.28,
      type: "sawtooth",
      volume: 0.08,
    });
  }

  scanPulse(progress = 0) {
    this.tone({
      from: 440 + progress * 260,
      to: 620 + progress * 360,
      duration: 0.1,
      type: "sine",
      volume: 0.09,
    });
  }

  discovery() {
    this.ensure();
    if (!this.context || !this.master) return;

    const start = this.context.currentTime;
    [392, 523.25, 659.25, 783.99].forEach((frequency, index) => {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start + index * 0.09);
      gain.gain.exponentialRampToValueAtTime(
        0.16,
        start + index * 0.09 + 0.018,
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        start + index * 0.09 + 0.3,
      );
      oscillator.connect(gain);
      gain.connect(this.master);
      oscillator.start(start + index * 0.09);
      oscillator.stop(start + index * 0.09 + 0.31);
    });
  }

  missionComplete() {
    this.ensure();
    if (!this.context || !this.master) return;

    const start = this.context.currentTime;
    [440, 554.37, 659.25, 880].forEach((frequency, index) => {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = index === 3 ? "triangle" : "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start + index * 0.13);
      gain.gain.exponentialRampToValueAtTime(
        0.18,
        start + index * 0.13 + 0.025,
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        start + index * 0.13 + 0.45,
      );
      oscillator.connect(gain);
      gain.connect(this.master);
      oscillator.start(start + index * 0.13);
      oscillator.stop(start + index * 0.13 + 0.46);
    });
  }

  tone({ from, to, duration, type, volume }) {
    this.ensure();
    if (!this.context || !this.master) return;

    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(Math.max(1, from), now);
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(1, to),
      now + duration,
    );
    gain.gain.setValueAtTime(Math.max(0.0001, volume), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }
}
