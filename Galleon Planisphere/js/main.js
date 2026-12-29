/**
 * Galleon Planisphere - Main Entry Point & Rendering System
 */

const CANVAS_BG_COLOR = "#060b19";

const renderer = {
  canvas: null,
  ctx: null,
  width: 0,
  height: 0,
  lastTime: 0,

  init(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) {
      throw new Error(`Canvas element #${canvasId} not found.`);
    }

    this.ctx = this.canvas.getContext("2d");
    if (!this.ctx) {
      throw new Error("2D rendering context is not supported.");
    }

    this.resize();
    background.init(this.width, this.height);
    planisphere.init(this.width, this.height);
    portal.init(this.width, this.height);
    ballastManager.init(this.width, this.height);
    level1.init(this.width, this.height);
    player.init(this.width, this.height);
    input.init(this.canvas);
    audio.init();
    menu.init();
    window.addEventListener("resize", () => {
      this.resize();
      background.init(this.width, this.height);
      planisphere.init(this.width, this.height);
      portal.init(this.width, this.height);
      ballastManager.init(this.width, this.height);
      level1.init(this.width, this.height);
      level2.init(this.width, this.height);
      player.init(this.width, this.height);
    });

    this.lastTime = performance.now();
    requestAnimationFrame((time) => this.loop(time));
  },

  resize() {
    const container = this.canvas.parentElement;
    if (!container) return;

    const dpr = window.devicePixelRatio || 1;
    this.width = container.clientWidth;
    this.height = container.clientHeight;

    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  },

  clear() {
    this.ctx.fillStyle = CANVAS_BG_COLOR;
    this.ctx.fillRect(0, 0, this.width, this.height);
  },

  render(deltaTime) {
    this.clear();
    background.update(deltaTime, this.width, this.height);
    background.render(this.ctx, this.width, this.height);
    portal.update(deltaTime);

    if (gameState.isPlaying()) {
      hud.update(deltaTime);
      planisphere.update(deltaTime);
      ballastManager.update(deltaTime);
      player.update(deltaTime, this.width, this.height, input);
      collision.handlePlayerBallast(player, ballastManager.obstacles);
      if (gameState.level === 1) {
        level1.update(deltaTime, player);
      } else if (gameState.level === 2) {
        level2.update(deltaTime, player);
      }
    }

    if (!gameState.isMenu()) {
      portal.render(this.ctx);
      if (gameState.level === 1) {
        level1.render(this.ctx, this.width, this.height);
      } else if (gameState.level === 2) {
        level2.render(this.ctx, this.width, this.height);
      }
      planisphere.render(this.ctx);
      ballastManager.render(this.ctx);
      player.render(this.ctx);
      hud.render(this.ctx, this.width);
    }
  },

  loop(currentTime) {
    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    this.render(deltaTime);
    requestAnimationFrame((time) => this.loop(time));
  },
};

document.addEventListener("DOMContentLoaded", () => {
  renderer.init("game-canvas");
});
