export class FleetLink {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.enabled = false;
    this.room = "SAMMIUM-01";
    this.callsign = `VOYAGER-${Math.floor(100 + Math.random() * 900)}`;
    this.clientId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
    this.channel = null;
    this.remotes = new Map();
    this.sendAccumulator = 0;
  }

  connect({ room = this.room, callsign = this.callsign } = {}) {
    this.disconnect();
    this.room = sanitize(room) || "SAMMIUM-01";
    this.callsign = sanitize(callsign) || this.callsign;

    if (!("BroadcastChannel" in window)) {
      this.eventBus.emit("fleet:error", {
        message: "BroadcastChannel is unavailable in this browser.",
      });
      return false;
    }

    this.channel = new BroadcastChannel(`orbitlab-v5:${this.room}`);
    this.channel.addEventListener("message", (event) => this.receive(event.data));
    this.enabled = true;
    this.post({ type: "hello" });
    this.eventBus.emit("fleet:connected", this.getState());
    return true;
  }

  disconnect() {
    if (this.channel) {
      this.post({ type: "leave" });
      this.channel.close();
    }
    this.channel = null;
    this.enabled = false;
    this.remotes.clear();
    this.eventBus.emit("fleet:disconnected", this.getState());
  }

  receive(message) {
    if (!message || message.clientId === this.clientId) return;
    if (message.type === "leave") {
      this.remotes.delete(message.clientId);
      return;
    }
    if (message.type === "hello") {
      this.post({ type: "hello-ack" });
    }
    if (["hello", "hello-ack", "state"].includes(message.type)) {
      this.remotes.set(message.clientId, {
        ...message,
        receivedAt: performance.now(),
      });
    }
  }

  update(dt, ship, missionState) {
    if (!this.enabled) return;
    this.sendAccumulator += dt;
    if (this.sendAccumulator >= 0.12) {
      this.sendAccumulator = 0;
      this.post({
        type: "state",
        ship: {
          x: ship.x,
          y: ship.y,
          z: ship.z,
          angle: ship.angle,
          fuel: ship.fuel,
          hull: ship.hull,
          boosting: ship.boosting,
        },
        mission: missionState?.mission?.operationName ?? "FREE FLIGHT",
      });
    }

    const now = performance.now();
    for (const [id, remote] of this.remotes) {
      if (now - remote.receivedAt > 3500) this.remotes.delete(id);
    }
  }

  post(payload) {
    if (!this.channel) return;
    this.channel.postMessage({
      ...payload,
      clientId: this.clientId,
      callsign: this.callsign,
      sentAt: Date.now(),
    });
  }

  getState() {
    return {
      enabled: this.enabled,
      room: this.room,
      callsign: this.callsign,
      peers: [...this.remotes.values()],
      peerCount: this.remotes.size,
    };
  }
}

function sanitize(value) {
  return String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, 20);
}
