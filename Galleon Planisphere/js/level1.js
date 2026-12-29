/**
 * Galleon Planisphere - Level 1: Controlled Tutorial Room
 */

const level1 = {
  render(ctx, width, height) {
    this.drawTutorialChamber(ctx, width, height);
    this.drawInstructionsPanel(ctx);
  },

  drawTutorialChamber(ctx, width, height) {
    const deckY = height * 0.78 - 12;

    // Tutorial lantern posts framing the deck
    const posts = [width * 0.14, width * 0.86];
    ctx.save();
    for (const px of posts) {
      // Wooden post
      ctx.fillStyle = "#4a2a16";
      ctx.fillRect(px - 4, deckY - 68, 8, 68);

      // Glowing lantern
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
    const boxW = 295;
    const boxH = 112;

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

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "12px system-ui, sans-serif";
    const lines = [
      "• Move: WASD / Arrows or Click-Drag",
      "• Rotate Rings: Click Left/Right or Scroll",
      "• Goal: Align all 3 ✦ to the top pointer",
      "• Press Esc to Pause",
    ];
    lines.forEach((line, idx) => {
      ctx.fillText(line, x + 12, y + 32 + idx * 18);
    });
    ctx.restore();
  },
};
