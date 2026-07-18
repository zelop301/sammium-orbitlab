import {
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
} from "../data/catalog.js";

export class SaveSystem {
  constructor(namespace = "sammium-orbitlab-v5") {
    this.namespace = namespace;
    this.settingsKey = `${namespace}:settings`;
    this.progressKey = `${namespace}:progress`;
  }

  read(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      if (!value) return structuredClone(fallback);
      return { ...structuredClone(fallback), ...JSON.parse(value) };
    } catch (error) {
      console.warn("Unable to read saved OrbitLab data.", error);
      return structuredClone(fallback);
    }
  }

  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn("Unable to save OrbitLab data.", error);
    }
  }

  loadSettings() {
    return this.read(this.settingsKey, DEFAULT_SETTINGS);
  }

  saveSettings(settings) {
    this.write(this.settingsKey, settings);
  }

  loadProgress() {
    return this.read(this.progressKey, DEFAULT_PROGRESS);
  }

  saveProgress(progress) {
    this.write(this.progressKey, progress);
  }

  recordDiscovery(progress, objectName) {
    if (!progress.discoveries.includes(objectName)) {
      progress.discoveries.push(objectName);
      this.saveProgress(progress);
      return true;
    }
    return false;
  }

  recordMining(progress, cargo, amount) {
    progress.cargo = { ...cargo };
    progress.totalMined = Number(progress.totalMined ?? 0) + Number(amount ?? 0);
    this.saveProgress(progress);
  }

  recordMission(progress, missionId, elapsedSeconds) {
    if (!progress.completedMissions.includes(missionId)) {
      progress.completedMissions.push(missionId);
    }

    const previousBest = progress.bestTimes[missionId];
    const newRecord = previousBest == null || elapsedSeconds < previousBest;

    if (newRecord) {
      progress.bestTimes[missionId] = elapsedSeconds;
    }

    this.saveProgress(progress);
    return {
      newRecord,
      bestTime: progress.bestTimes[missionId],
    };
  }
}
