/**
 * Galleon Planisphere - HUD & Score System
 */

const hud = {
  score: 0,
  elapsedTime: 0,

  init() {
    this.reset();
  },

  reset() {
    this.score = 0;
    this.elapsedTime = 0;
  },

  addScore(points) {
    this.score = Math.max(0, this.score + points);
  },

  update(deltaTime) {
    if (gameState.isPlaying()) {
      this.elapsedTime += deltaTime;
    }
  },

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  },

  getPuzzleProgress() {
    const aligned = planisphere.getAlignedCount();
    const totalRings = planisphere.rings.length;

    let shardsText = "";
    if (gameState.level === 1 && typeof level1 !== "undefined") {
      shardsText = ` | Shards: ${level1.shardsCollected}/${level1.totalShards}`;
    } else if (gameState.level === 2 && typeof level2 !== "undefined") {
      shardsText = ` | Shards: ${level2.shardsCollected}/${level2.totalShards}`;
    }

    return `Rings: ${aligned}/${totalRings}${shardsText}`;
  },

  getComputedScore() {
    let total = this.score;
    total += planisphere.getAlignedCount() * 250;
    if (gameState.level === 1 && typeof level1 !== "undefined") {
      total += level1.shardsCollected * 100;
    } else if (gameState.level === 2 && typeof level2 !== "undefined") {
      total += level2.shardsCollected * 150;
      total = Math.max(0, total - level2.hits * 50);
    }
    if (gameState.isCompleted()) {
      total += 500;
    }
    return total;
  },

  render(ctx, width) {
    const boxW = 240;
    const boxH = 104;
    const x = width - boxW - 18;
    const y = 18;

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.strokeStyle = gameState.isCompleted()
      ? "rgba(16, 185, 129, 0.7)"
      : "rgba(56, 189, 248, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    // Status indicator dot & label
    const statusColor = gameState.isCompleted()
      ? "#10b981"
      : gameState.isPaused()
      ? "#f59e0b"
      : "#38bdf8";
    const statusLabel = gameState.isCompleted()
      ? "COMPLETED!"
      : gameState.isPaused()
      ? "PAUSED"
      : "PLAYING";

    ctx.fillStyle = statusColor;
    ctx.beginPath();
    ctx.arc(x + 16, y + 17, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`LEVEL ${gameState.level} • ${statusLabel}`, x + 28, y + 17);

    // Progress, Timer, Score
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(this.getPuzzleProgress(), x + 14, y + 42);
    ctx.fillText(`Time: ${this.formatTime(this.elapsedTime)}`, x + 14, y + 64);

    ctx.fillStyle = "#fde68a";
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.fillText(`Score: ${this.getComputedScore()}`, x + 14, y + 86);

    ctx.restore();
  },
};
