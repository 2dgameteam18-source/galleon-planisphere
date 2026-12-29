/**
 * Galleon Planisphere - Level 2: High-Pressure Finale Room
 */

const level2 = {
  time: 0,

  init(_width, _height) {
    this.time = 0;
    ballastManager.setSpeedMultiplier(1.45);
  },

  update(deltaTime) {
    this.time += deltaTime;
  },

  render(ctx, width, height) {
    this.drawPressureVignette(ctx, width, height);
    this.drawPressureVents(ctx, width, height);
    this.drawHudPanel(ctx);
  },

  drawPressureVignette(ctx, width, height) {
    const pulse = 0.14 + 0.06 * Math.sin(this.time * 2.5);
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
      // Iron pressure vent housing
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.fillRect(vx - 14, deckY - 22, 28, 22);
      ctx.strokeRect(vx - 14, deckY - 22, 28, 22);

      // Pulsing warning beacon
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
    const boxW = 310;
    const boxH = 96;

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
      `• Align Planisphere ✦: ${aligned}/${totalRings}`,
      "• Avoid shifting cannon ballast on deck",
      "• High-pressure zone: faster ballast speed",
    ];
    lines.forEach((line, idx) => {
      ctx.fillText(line, x + 12, y + 32 + idx * 18);
    });
    ctx.restore();
  },
};
