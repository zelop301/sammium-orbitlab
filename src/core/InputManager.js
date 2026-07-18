const KEY_BINDINGS = {
  thrust: ["KeyW", "ArrowUp"],
  reverse: ["KeyS", "ArrowDown"],
  left: ["KeyA", "ArrowLeft"],
  right: ["KeyD", "ArrowRight"],
  boost: ["ShiftLeft", "ShiftRight"],
  scan: ["KeyE"],
  mine: ["KeyM"],
  ascend: ["KeyQ", "PageUp"],
  descend: ["KeyZ", "PageDown"],
};

export class InputManager {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.keys = new Set();
    this.virtual = {
      thrust: false,
      reverse: false,
      left: false,
      right: false,
      boost: false,
      scan: false,
      mine: false,
      ascend: false,
      descend: false,
    };
    this.pointer = {
      active: false,
      moved: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      pointerId: null,
    };
    this.manualControlUsed = false;
  }

  bindKeyboard() {
    window.addEventListener("keydown", (event) => {
      if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Space"].includes(
          event.code,
        )
      ) {
        event.preventDefault();
      }

      this.keys.add(event.code);

      if (
        [
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "ShiftLeft",
          "ShiftRight",
          "KeyQ",
          "KeyZ",
          "PageUp",
          "PageDown",
        ].includes(event.code)
      ) {
        this.manualControlUsed = true;
      }

      if (event.repeat) return;

      if (event.code === "Space") this.eventBus.emit("command:pause");
      if (event.code === "KeyF") this.eventBus.emit("camera:ship");
      if (event.code === "KeyT") this.eventBus.emit("camera:target");
      if (event.code === "KeyC") this.eventBus.emit("camera:cockpit");
      if (event.code === "KeyR") this.eventBus.emit("command:reset");
      if (event.code === "KeyG") this.eventBus.emit("command:autopilot");
      if (event.code === "KeyM") this.manualControlUsed = true;
      if (event.code === "KeyJ") this.eventBus.emit("command:jump");
      if (event.code === "KeyL") this.eventBus.emit("command:fleet");
      if (event.code === "KeyV") this.eventBus.emit("command:mute");
    });

    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
      for (const control of Object.keys(this.virtual)) {
        this.virtual[control] = false;
      }
      this.manualControlUsed = false;
      this.eventBus.emit("input:released");
    });
  }

  bindPointer(canvas) {
    canvas.addEventListener("pointerdown", (event) => {
      this.pointer.active = true;
      this.pointer.moved = false;
      this.pointer.startX = event.clientX;
      this.pointer.startY = event.clientY;
      this.pointer.lastX = event.clientX;
      this.pointer.lastY = event.clientY;
      this.pointer.pointerId = event.pointerId;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add("dragging");
      this.eventBus.emit("audio:unlock");
    });

    canvas.addEventListener("pointermove", (event) => {
      if (!this.pointer.active) return;

      const dx = event.clientX - this.pointer.lastX;
      const dy = event.clientY - this.pointer.lastY;

      if (
        Math.hypot(
          event.clientX - this.pointer.startX,
          event.clientY - this.pointer.startY,
        ) > 4
      ) {
        this.pointer.moved = true;
      }

      this.eventBus.emit("pointer:drag", {
        dx,
        dy,
        x: event.clientX,
        y: event.clientY,
      });

      this.pointer.lastX = event.clientX;
      this.pointer.lastY = event.clientY;
    });

    const release = (event) => {
      if (!this.pointer.active) return;

      if (!this.pointer.moved) {
        this.eventBus.emit("pointer:click", {
          x: event.clientX,
          y: event.clientY,
        });
      }

      this.pointer.active = false;
      canvas.classList.remove("dragging");

      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
    };

    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);

    canvas.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        this.eventBus.emit("pointer:zoom", {
          x: event.clientX,
          y: event.clientY,
          deltaY: event.deltaY,
        });
      },
      { passive: false },
    );
  }

  bindVirtualButtons(buttons) {
    for (const button of buttons) {
      const control = button.dataset.control;
      if (!(control in this.virtual)) continue;

      const activate = (event) => {
        event.preventDefault();
        this.virtual[control] = true;
        if (control !== "scan") this.manualControlUsed = true;
        button.setPointerCapture?.(event.pointerId);
        this.eventBus.emit("audio:unlock");
      };

      const deactivate = (event) => {
        event.preventDefault();
        this.virtual[control] = false;
        if (button.hasPointerCapture?.(event.pointerId)) {
          button.releasePointerCapture(event.pointerId);
        }
      };

      button.addEventListener("pointerdown", activate);
      button.addEventListener("pointerup", deactivate);
      button.addEventListener("pointercancel", deactivate);
      button.addEventListener("pointerleave", deactivate);
    }
  }

  isActive(action) {
    const codes = KEY_BINDINGS[action] ?? [];
    return this.virtual[action] || codes.some((code) => this.keys.has(code));
  }

  snapshot() {
    const state = {
      thrust: this.isActive("thrust"),
      reverse: this.isActive("reverse"),
      left: this.isActive("left"),
      right: this.isActive("right"),
      boost: this.isActive("boost"),
      scan: this.isActive("scan"),
      mine: this.isActive("mine"),
      ascend: this.isActive("ascend"),
      descend: this.isActive("descend"),
      manualControlUsed: this.manualControlUsed,
    };

    this.manualControlUsed = false;
    return state;
  }

  setVirtual(control, active) {
    if (control in this.virtual) {
      this.virtual[control] = active;
    }
  }
}
