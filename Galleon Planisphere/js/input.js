/**
 * Galleon Planisphere - Keyboard & Mouse Input Handler
 */

const input = {
  keys: new Set(),
  mouse: {
    x: 0,
    y: 0,
    isDown: false,
    targetX: null,
    targetY: null,
  },

  init(canvas) {
    window.addEventListener("keydown", (e) => {
      this.keys.add(e.code);
      // Clear mouse target when keyboard movement is used
      if (this.isMovementKey(e.code)) {
        this.mouse.targetX = null;
        this.mouse.targetY = null;
      }
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
      this.mouse.isDown = false;
    });

    canvas.addEventListener("mousedown", (e) => {
      this.updateMousePosition(canvas, e);

      if (gameState.isPlaying() && planisphere.handleClick(this.mouse.x, this.mouse.y, e.button === 2 || e.shiftKey)) {
        return;
      }

      this.mouse.isDown = true;
      this.mouse.targetX = this.mouse.x;
      this.mouse.targetY = this.mouse.y;
    });

    canvas.addEventListener("contextmenu", (e) => {
      e.preventDefault();
    });

    canvas.addEventListener("wheel", (e) => {
      if (!gameState.isPlaying()) return;
      this.updateMousePosition(canvas, e);
      if (planisphere.handleWheel(this.mouse.x, this.mouse.y, e.deltaY)) {
        e.preventDefault();
      }
    }, { passive: false });

    canvas.addEventListener("mousemove", (e) => {
      this.updateMousePosition(canvas, e);
      if (gameState.isPlaying()) {
        planisphere.handleMouseMove(this.mouse.x, this.mouse.y);
      }
      if (this.mouse.isDown) {
        this.mouse.targetX = this.mouse.x;
        this.mouse.targetY = this.mouse.y;
      }
    });

    window.addEventListener("mouseup", () => {
      this.mouse.isDown = false;
    });
  },

  updateMousePosition(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    this.mouse.x = event.clientX - rect.left;
    this.mouse.y = event.clientY - rect.top;
  },

  isMovementKey(code) {
    return (
      code === "KeyW" ||
      code === "KeyA" ||
      code === "KeyS" ||
      code === "KeyD" ||
      code === "ArrowUp" ||
      code === "ArrowDown" ||
      code === "ArrowLeft" ||
      code === "ArrowRight"
    );
  },

  isLeft() {
    return this.keys.has("KeyA") || this.keys.has("ArrowLeft");
  },

  isRight() {
    return this.keys.has("KeyD") || this.keys.has("ArrowRight");
  },

  isUp() {
    return this.keys.has("KeyW") || this.keys.has("ArrowUp");
  },

  isDown() {
    return this.keys.has("KeyS") || this.keys.has("ArrowDown");
  },
};
