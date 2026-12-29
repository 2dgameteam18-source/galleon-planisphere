/**
 * Galleon Planisphere - Background & Environment Renderer
 * Combines a space-themed atmosphere with a sunken wooden galleon and ocean elements.
 */

const background = {
  stars: [],
  bubbles: [],
  time: 0,

  init(width, height) {
    this.generateStars(width, height, 90);
    this.generateBubbles(width, height, 28);
  },

  generateStars(width, height, count) {
    this.stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.72,
      radius: Math.random() * 1.6 + 0.4,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 1.5 + 0.5,
    }));
  },

  generateBubbles(width, height, count) {
    this.bubbles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 4 + 1.5,
      speed: Math.random() * 22 + 12,
      drift: Math.random() * Math.PI * 2,
    }));
  },

  update(deltaTime, width, height) {
    this.time += deltaTime;

    for (const bubble of this.bubbles) {
      bubble.y -= bubble.speed * deltaTime;
      bubble.x += Math.sin(this.time * 1.5 + bubble.drift) * 8 * deltaTime;
      if (bubble.y + bubble.radius < 0) {
        bubble.y = height + bubble.radius;
        bubble.x = Math.random() * width;
      }
    }
  },

  render(ctx, width, height) {
    this.drawSpaceAtmosphere(ctx, width, height);
    this.drawOceanRays(ctx, width, height);
    this.drawSunkenGalleon(ctx, width, height);
    this.drawSeaweed(ctx, width, height);
    this.drawBubbles(ctx);
  },

  drawSpaceAtmosphere(ctx, width, height) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, "#030612");
    skyGrad.addColorStop(0.55, "#08142b");
    skyGrad.addColorStop(1, "#0a2239");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle cosmic nebula glow
    const nebula = ctx.createRadialGradient(
      width * 0.72,
      height * 0.25,
      10,
      width * 0.72,
      height * 0.25,
      Math.max(width, height) * 0.45
    );
    nebula.addColorStop(0, "rgba(56, 189, 248, 0.12)");
    nebula.addColorStop(0.5, "rgba(99, 102, 241, 0.06)");
    nebula.addColorStop(1, "rgba(3, 6, 18, 0)");
    ctx.fillStyle = nebula;
    ctx.fillRect(0, 0, width, height);

    // Twinkling stars
    for (const star of this.stars) {
      const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * star.speed + star.phase));
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawOceanRays(ctx, width, height) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const x = width * (0.15 + i * 0.22);
      const rayGrad = ctx.createLinearGradient(x, 0, x + 80, height * 0.85);
      rayGrad.addColorStop(0, "rgba(56, 189, 248, 0.07)");
      rayGrad.addColorStop(1, "rgba(56, 189, 248, 0)");

      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(x - 25, 0);
      ctx.lineTo(x + 35, 0);
      ctx.lineTo(x + 150, height * 0.85);
      ctx.lineTo(x + 20, height * 0.85);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  },

  drawSunkenGalleon(ctx, width, height) {
    const deckY = height * 0.78;
    const hullBottom = height;

    // Seabed
    ctx.fillStyle = "#061523";
    ctx.fillRect(0, deckY + 36, width, height - deckY);

    // Broken mast & yardarm
    ctx.save();
    ctx.strokeStyle = "#3b2314";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(width * 0.32, deckY);
    ctx.lineTo(width * 0.28, height * 0.28);
    ctx.stroke();

    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(width * 0.19, height * 0.42);
    ctx.lineTo(width * 0.40, height * 0.36);
    ctx.stroke();
    ctx.restore();

    // Sunken galleon hull & wooden deck
    ctx.fillStyle = "#2b1810";
    ctx.beginPath();
    ctx.moveTo(width * 0.06, deckY - 12);
    ctx.lineTo(width * 0.94, deckY - 18);
    ctx.lineTo(width * 0.86, hullBottom);
    ctx.lineTo(width * 0.14, hullBottom);
    ctx.closePath();
    ctx.fill();

    // Upper wooden deck surface
    const deckGrad = ctx.createLinearGradient(0, deckY - 18, 0, deckY + 14);
    deckGrad.addColorStop(0, "#5c341d");
    deckGrad.addColorStop(1, "#3d2111");
    ctx.fillStyle = deckGrad;
    ctx.fillRect(width * 0.08, deckY - 12, width * 0.84, 24);

    // Wooden plank lines
    ctx.strokeStyle = "rgba(18, 9, 4, 0.55)";
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      const y = deckY - 12 + i * 6;
      ctx.beginPath();
      ctx.moveTo(width * 0.08, y);
      ctx.lineTo(width * 0.92, y);
      ctx.stroke();
    }

    // Vertical hull ribs & portholes
    ctx.strokeStyle = "rgba(25, 12, 6, 0.65)";
    ctx.lineWidth = 3;
    const ribCount = 10;
    for (let i = 1; i < ribCount; i++) {
      const x = width * (0.12 + (i * 0.76) / ribCount);
      ctx.beginPath();
      ctx.moveTo(x, deckY + 12);
      ctx.lineTo(x, hullBottom);
      ctx.stroke();

      if (i % 2 === 0) {
        ctx.fillStyle = "#0b253c";
        ctx.beginPath();
        ctx.arc(x - 18, deckY + 38, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#784b2a";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  },

  drawSeaweed(ctx, width, height) {
    const baseY = height;
    const positions = [0.05, 0.09, 0.89, 0.94];
    ctx.strokeStyle = "#0f5132";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";

    for (const pos of positions) {
      const x = width * pos;
      const sway = Math.sin(this.time * 1.4 + pos * 10) * 10;
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + sway, baseY - 55, x + sway * 1.4, baseY - 110);
      ctx.stroke();
    }
  },

  drawBubbles(ctx) {
    ctx.strokeStyle = "rgba(186, 230, 253, 0.45)";
    ctx.fillStyle = "rgba(186, 230, 253, 0.12)";
    ctx.lineWidth = 1;

    for (const bubble of this.bubbles) {
      ctx.beginPath();
      ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  },
};
