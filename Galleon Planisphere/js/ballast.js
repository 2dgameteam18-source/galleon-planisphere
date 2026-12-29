/**
 * Galleon Planisphere - Shifting Cannon Ballast Obstacles
 */

const ballastManager = {
  obstacles: [],
  speedMultiplier: 1,

  init(width, height) {
    const deckY = height * 0.78 - 12;
    this.speedMultiplier = 1;

    this.obstacles = [
      {
        x: width * 0.28,
        y: deckY - 18,
        radius: 18,
        minX: width * 0.16,
        maxX: width * 0.44,
        speed: 110,
        direction: 1,
        rotation: 0,
      },
      {
        x: width * 0.72,
        y: deckY - 18,
        radius: 18,
        minX: width * 0.56,
        maxX: width * 0.84,
        speed: 130,
        direction: -1,
        rotation: 0,
      },
    ];
  },

  setSpeedMultiplier(multiplier) {
    this.speedMultiplier = Math.max(0, multiplier);
  },

  setObstacleSpeed(index, speed) {
    if (this.obstacles[index]) {
      this.obstacles[index].speed = Math.max(0, speed);
    }
  },

  setObstacleBounds(index, minX, maxX) {
    const obs = this.obstacles[index];
    if (!obs) return;
    obs.minX = minX;
    obs.maxX = maxX;
    obs.x = Math.max(minX, Math.min(maxX, obs.x));
  },

  reverseDirection(obs) {
    obs.direction *= -1;
  },

  update(deltaTime) {
    for (const obs of this.obstacles) {
      const vx = obs.speed * this.speedMultiplier * obs.direction;
      obs.x += vx * deltaTime;

      if (obs.x <= obs.minX) {
        obs.x = obs.minX;
        obs.direction = 1;
      } else if (obs.x >= obs.maxX) {
        obs.x = obs.maxX;
        obs.direction = -1;
      }

      // Rolling rotation animation proportional to horizontal travel
      obs.rotation += (vx * deltaTime) / obs.radius;
    }
  },

  render(ctx) {
    for (const obs of this.obstacles) {
      this.drawBallast(ctx, obs);
    }
  },

  drawBallast(ctx, obs) {
    ctx.save();

    // Deck contact shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(obs.x, obs.y + obs.radius, obs.radius * 0.9, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(obs.x, obs.y);
    ctx.rotate(obs.rotation);

    // Iron cannonball body
    const grad = ctx.createRadialGradient(-5, -5, 3, 0, 0, obs.radius);
    grad.addColorStop(0, "#94a3b8");
    grad.addColorStop(0.55, "#334155");
    grad.addColorStop(1, "#0f172a");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, obs.radius, 0, Math.PI * 2);
    ctx.fill();

    // Iron rim & rotating rivet cross to show rolling motion
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = "rgba(226, 232, 240, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-obs.radius * 0.6, 0);
    ctx.lineTo(obs.radius * 0.6, 0);
    ctx.moveTo(0, -obs.radius * 0.6);
    ctx.lineTo(0, obs.radius * 0.6);
    ctx.stroke();

    ctx.restore();
  },
};
