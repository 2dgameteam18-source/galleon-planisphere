/**
 * Galleon Planisphere - Level 1: Controlled Tutorial Room & Gameplay
 */

const level1 = {
  shards: [],
  shardsCollected: 0,
  totalShards: 2,
  completionTriggered: false,

  init(width, height) {
    if (typeof ballastManager !== "undefined") {
      ballastManager.setSpeedMultiplier(1);
    }
    const deckY = height * 0.78 - 12;
    this.shards = [
      { x: width * 0.22, y: deckY - 26, radius: 11, collected: false },
      { x: width * 0.78, y: deckY - 26, radius: 11, collected: false },
    ];
    this.shardsCollected = 0;
    this.totalShards = this.shards.length;
    this.completionTriggered = false;
  },

  update(_deltaTime, playerObj) {
    if (this.completionTriggered) return;

    const px = playerObj.x + playerObj.width / 2;
    const py = playerObj.y + playerObj.height / 2;

    for (const shard of this.shards) {
      if (shard.collected) continue;
      const dist = Math.hypot(px - shard.x, py - shard.y);
      if (dist < shard.radius + playerObj.width * 0.45) {
        shard.collected = true;
        this.shardsCollected++;
        audio.playShardCollect();
      }
    }

    if (this.isComplete()) {
      this.completionTriggered = true;
      portal.open();
      gameState.complete();
    }
  },

  isComplete() {
    return (
      this.shardsCollected >= this.totalShards &&
      planisphere.getAlignedCount() === planisphere.rings.length
    );
  },

  render(ctx, width, height) {
    this.drawTutorialChamber(ctx, width, height);
    this.drawShards(ctx);
    this.drawInstructionsPanel(ctx);
  },

  drawShards(ctx) {
    ctx.save();
    for (const shard of this.shards) {
      if (shard.collected) continue;

      const glow = ctx.createRadialGradient(shard.x, shard.y, 2, shard.x, shard.y, 22);
      glow.addColorStop(0, "rgba(56, 189, 248, 0.85)");
      glow.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(shard.x, shard.y, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e0f2fe";
      ctx.font = "18px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✦", shard.x, shard.y);
    }
    ctx.restore();
  },

  drawTutorialChamber(ctx, width, height) {
    const deckY = height * 0.78 - 12;

    // Tutorial lantern posts framing the deck
    const posts = [width * 0.14, width * 0.86];
    ctx.save();
    for (const px of posts) {
      ctx.fillStyle = "#4a2a16";
      ctx.fillRect(px - 4, deckY - 68, 8, 68);

      const glow = ctx.createRadialGradient(px, deckY - 72, 2, px, deckY - 72, 28);
      glow.addColorStop(0, "rgba(251, 191, 36, 0.85)");
      glow.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, deckY - 72, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(px, deckY - 72, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },

  drawInstructionsPanel(ctx) {
    const x = 18;
    const y = 18;
    const boxW = 310;
    const boxH = 114;

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("LEVEL 1: SUNKEN DECK (TUTORIAL)", x + 12, y + 10);

    const aligned = planisphere.getAlignedCount();
    const totalRings = planisphere.rings.length;

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "12px system-ui, sans-serif";
    const lines = [
      `• Collect Star Shards: ${this.shardsCollected}/${this.totalShards} (WASD / Arrows)`,
      `• Align Planisphere ✦: ${aligned}/${totalRings} (Click / Scroll)`,
      "• Complete both to finish Level 1",
      "• Press Esc to Pause",
    ];
    lines.forEach((line, idx) => {
      ctx.fillText(line, x + 12, y + 32 + idx * 18);
    });
    ctx.restore();
  },
};
