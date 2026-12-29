/**
 * Galleon Planisphere - Player Character & Sprite System
 */

const player = {
  x: 0,
  y: 0,
  width: 48,
  height: 64,
  vx: 0,
  vy: 0,
  speed: 220,
  facing: 1, // 1 = right, -1 = left
  isMoving: false,

  // Sprite animation state
  spriteSheet: null,
  frameWidth: 48,
  frameHeight: 64,
  frameIndex: 0,
  frameCount: 2,
  frameTimer: 0,
  frameInterval: 0.22,

  init(canvasWidth, canvasHeight) {
    this.spriteSheet = this.createSpriteSheet();
    const deckTopY = canvasHeight * 0.78 - 12;
    this.x = canvasWidth * 0.5 - this.width / 2;
    this.y = deckTopY - this.height;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.isMoving = false;
  },

  /**
   * Generates a 2-frame offscreen sprite sheet for the cosmic diver/pirate character.
   */
  createSpriteSheet() {
    const sheet = document.createElement("canvas");
    sheet.width = this.frameWidth * this.frameCount;
    sheet.height = this.frameHeight;
    const sctx = sheet.getContext("2d");

    for (let frame = 0; frame < this.frameCount; frame++) {
      const ox = frame * this.frameWidth;
      const legOffset = frame === 0 ? 0 : 4;

      // Backpack / oxygen tank
      sctx.fillStyle = "#475569";
      sctx.fillRect(ox + 8, 22, 8, 20);

      // Torso (cosmic coat)
      sctx.fillStyle = "#1e3a8a";
      sctx.fillRect(ox + 14, 20, 20, 24);

      // Gold belt
      sctx.fillStyle = "#f59e0b";
      sctx.fillRect(ox + 14, 38, 20, 4);

      // Legs
      sctx.fillStyle = "#0f172a";
      sctx.fillRect(ox + 15, 44, 7, 16 - legOffset);
      sctx.fillRect(ox + 26, 44, 7, 16 + (frame === 0 ? 0 : -2));

      // Boots
      sctx.fillStyle = "#78350f";
      sctx.fillRect(ox + 14, 58 - legOffset, 9, 5);
      sctx.fillRect(ox + 25, 58 + (frame === 0 ? 0 : -2), 9, 5);

      // Helmet / Head
      sctx.fillStyle = "#cbd5e1";
      sctx.beginPath();
      sctx.arc(ox + 24, 14, 11, 0, Math.PI * 2);
      sctx.fill();

      // Visor
      sctx.fillStyle = "#38bdf8";
      sctx.beginPath();
      sctx.roundRect(ox + 20, 9, 13, 9, 4);
      sctx.fill();

      // Visor highlight
      sctx.fillStyle = "rgba(255, 255, 255, 0.7)";
      sctx.fillRect(ox + 23, 11, 4, 2);
    }

    return sheet;
  },

  update(deltaTime, canvasWidth) {
    this.x += this.vx * deltaTime;
    this.y += this.vy * deltaTime;

    // Keep player within horizontal canvas bounds
    if (this.x < 0) this.x = 0;
    if (this.x + this.width > canvasWidth) {
      this.x = canvasWidth - this.width;
    }

    if (this.isMoving) {
      this.frameTimer += deltaTime;
      if (this.frameTimer >= this.frameInterval) {
        this.frameTimer = 0;
        this.frameIndex = (this.frameIndex + 1) % this.frameCount;
      }
    } else {
      this.frameIndex = 0;
      this.frameTimer = 0;
    }
  },

  render(ctx) {
    if (!this.spriteSheet) return;

    const sx = this.frameIndex * this.frameWidth;

    ctx.save();
    if (this.facing === -1) {
      ctx.translate(this.x + this.width, this.y);
      ctx.scale(-1, 1);
      ctx.drawImage(
        this.spriteSheet,
        sx,
        0,
        this.frameWidth,
        this.frameHeight,
        0,
        0,
        this.width,
        this.height
      );
    } else {
      ctx.drawImage(
        this.spriteSheet,
        sx,
        0,
        this.frameWidth,
        this.frameHeight,
        this.x,
        this.y,
        this.width,
        this.height
      );
    }
    ctx.restore();
  },
};
