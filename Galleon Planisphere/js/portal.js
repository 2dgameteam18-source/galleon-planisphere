/**
 * Galleon Planisphere - Sky Portal & Completion Visual Effects
 */

const portal = {
  cx: 0,
  cy: 0,
  maxRadius: 56,
  isOpen: false,
  openProgress: 0,
  time: 0,
  particles: [],

  init(width, height) {
    this.cx = width * 0.5;
    this.cy = height * 0.12;
    this.maxRadius = Math.min(width, height) * 0.085;
    this.reset();
  },

  reset() {
    this.isOpen = false;
    this.openProgress = 0;
    this.particles = [];
  },

  open() {
    if (this.isOpen) return;
    this.isOpen = true;
    this.spawnBurst(24);
    audio.playPortalOpen();
  },

  spawnBurst(count) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
      const speed = 40 + Math.random() * 80;
      this.particles.push({
        x: this.cx,
        y: this.cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.5 + Math.random() * 0.5,
        radius: 1.5 + Math.random() * 2.5,
      });
    }
  },

  update(deltaTime) {
    this.time += deltaTime;

    if (this.isOpen && this.openProgress < 1) {
      this.openProgress = Math.min(1, this.openProgress + deltaTime * 1.4);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * deltaTime;
      p.y += p.vy * deltaTime;
      p.life -= p.decay * deltaTime;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  },

  render(ctx) {
    if (this.openProgress <= 0 && this.particles.length === 0) return;

    const r = this.maxRadius * this.openProgress;

    ctx.save();
    if (r > 1) {
      ctx.translate(this.cx, this.cy);

      // Outer celestial glow
      const glow = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 2.1);
      glow.addColorStop(0, "rgba(186, 230, 253, 0.95)");
      glow.addColorStop(0.45, "rgba(56, 189, 248, 0.55)");
      glow.addColorStop(0.8, "rgba(99, 102, 241, 0.25)");
      glow.addColorStop(1, "rgba(3, 6, 18, 0)");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Swirling vortex arcs
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate(this.time * (1.8 + i * 0.7) + (i * Math.PI * 2) / 3);
        ctx.strokeStyle = i === 0 ? "#fde68a" : "#7dd3fc";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r * (0.45 + i * 0.25), 0, Math.PI * 1.15);
        ctx.stroke();
        ctx.restore();
      }

      // Bright portal core
      ctx.fillStyle = "#f0f9ff";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Completion burst particles
    ctx.save();
    for (const p of this.particles) {
      ctx.fillStyle = `rgba(186, 230, 253, ${Math.max(0, p.life).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },
};
