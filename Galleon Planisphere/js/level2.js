/**
 * Galleon Planisphere - Level 2: High-Pressure Finale Gameplay
 */

const level2 = {
  time: 0,
  shards: [],
  shardsCollected: 0,
  totalShards: 3,
  hits: 0,
  hitFlashTimer: 0,
  completionTriggered: false,

  init(width, height) {
    this.time = 0;
    this.hits = 0;
    this.hitFlashTimer = 0;
    this.completionTriggered = false;

    ballastManager.setSpeedMultiplier(1.45);

    const deckY = height * 0.78 - 12;
    this.shards = [
      { x: width * 0.20, y: deckY - 26, radius: 11, collected: false },
      { x: width * 0.80, y: deckY - 26, radius: 11, collected: false },
      { x: width * 0.50, y: height * 0.58, radius: 11, collected: false },
    ];
    this.shardsCollected = 0;
    this.totalShards = this.shards.length;
  },

  update(deltaTime, playerObj) {
    this.time += deltaTime;
    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer = Math.max(0, this.hitFlashTimer - deltaTime);
    }

    if (this.completionTriggered || !playerObj) return;

    const px = playerObj.x + playerObj.width / 2;
    const py = playerObj.y + playerObj.height / 2;

    // Collect Abyssal Star Shards
    for (const shard of this.shards) {
      if (shard.collected) continue;
      const dist = Math.hypot(px - shard.x, py - shard.y);
      if (dist < shard.radius + playerObj.width * 0.45) {
        shard.collected = true;
        this.shardsCollected++;
        audio.playShardCollect();
      }
    }

    // Check collision with moving cannon ballast obstacles
    for (const obs of ballastManager.obstacles) {
      const dist = Math.hypot(px - obs.x, py - obs.y);
      if (dist < obs.radius + playerObj.width * 0.35) {
        this.hits++;
        this.hitFlashTimer = 0.45;
        // Knock player upward into safe water above the deck
        playerObj.y = Math.max(0, obs.y - obs.radius - playerObj.height - 24);
        break;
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
    this.drawPressureVignette(ctx, width, height);
    this.drawPressureVents(ctx, width, height);
    this.drawShards(ctx);
    this.drawHudPanel(ctx);
  },

  drawShards(ctx) {
    ctx.save();
    for (const shard of this.shards) {
      if (shard.collected) continue;

      const glow = ctx.createRadialGradient(shard.x, shard.y, 2, shard.x, shard.y, 22);
      glow.addColorStop(0, "rgba(248, 113, 113, 0.85)");
      glow.addColorStop(1, "rgba(248, 113, 113, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(shard.x, shard.y, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fee2e2";
      ctx.font = "18px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✦", shard.x, shard.y);
    }
    ctx.restore();
  },

  drawPressureVignette(ctx, width, height) {
    const basePulse = 0.14 + 0.06 * Math.sin(this.time * 2.5);
    const pulse = this.hitFlashTimer > 0 ? 0.42 : basePulse;
    const vignette = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.3,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72
    );
    vignette.addColorStop(0, "rgba(3, 6, 18, 0)");
    vignette.addColorStop(1, `rgba(220, 38, 38, ${pulse.toFixed(2)})`);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
  },

  drawPressureVents(ctx, width, height) {
    const deckY = height * 0.78 - 12;
    const vents = [width * 0.12, width * 0.88];

    ctx.save();
    for (const vx of vents) {
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.fillRect(vx - 14, deckY - 22, 28, 22);
      ctx.strokeRect(vx - 14, deckY - 22, 28, 22);

      const alpha = 0.45 + 0.55 * Math.abs(Math.sin(this.time * 3));
      ctx.fillStyle = `rgba(239, 68, 68, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(vx, deckY - 28, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },

  drawHudPanel(ctx) {
    const x = 18;
    const y = 18;
    const boxW = 320;
    const boxH = 114;

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.strokeStyle = "rgba(239, 68, 68, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f87171";
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("LEVEL 2: ABYSSAL TRENCH (FINALE)", x + 12, y + 10);

    const aligned = planisphere.getAlignedCount();
    const totalRings = planisphere.rings.length;

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "12px system-ui, sans-serif";
    const lines = [
      `• Collect Abyssal Shards: ${this.shardsCollected}/${this.totalShards}`,
      `• Align Planisphere ✦: ${aligned}/${totalRings}`,
      `• Ballast Hits: ${this.hits} (Avoid rolling ballast!)`,
      "• Complete both objectives to open the Sky Portal",
    ];
    lines.forEach((line, idx) => {
      ctx.fillText(line, x + 12, y + 32 + idx * 18);
    });
    ctx.restore();
  },
};
