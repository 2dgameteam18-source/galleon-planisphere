/**
 * Galleon Planisphere - Central Star-Wheel Mechanism
 * Supports smooth clockwise/anticlockwise rotation and mouse-based ring interaction.
 */

const CONSTELLATION_SYMBOLS = ["✦", "♈", "♉", "♊", "♋", "♌", "♍", "♎"];

const planisphere = {
  cx: 0,
  cy: 0,
  baseRadius: 120,
  rings: [],
  hoveredRingIndex: -1,
  targetSymbol: "✦",
  isSolved: false,
  solveTimer: 0,

  init(width, height) {
    this.cx = width * 0.5;
    this.cy = height * 0.36;
    this.baseRadius = Math.min(width, height) * 0.23;
    this.isSolved = false;
    this.solveTimer = 0;

    this.rings = [
      {
        name: "Outer Ring",
        radius: this.baseRadius,
        thickness: 28,
        angle: Math.PI / 4,
        targetAngle: Math.PI / 4,
        stroke: "rgba(56, 189, 248, 0.55)",
        fill: "rgba(15, 23, 42, 0.55)",
        symbols: CONSTELLATION_SYMBOLS.slice(0, 8),
      },
      {
        name: "Middle Ring",
        radius: this.baseRadius * 0.72,
        thickness: 24,
        angle: Math.PI / 3,
        targetAngle: Math.PI / 3,
        stroke: "rgba(245, 158, 11, 0.6)",
        fill: "rgba(30, 41, 59, 0.6)",
        symbols: CONSTELLATION_SYMBOLS.slice(0, 6),
      },
      {
        name: "Inner Ring",
        radius: this.baseRadius * 0.44,
        thickness: 20,
        angle: Math.PI / 2,
        targetAngle: Math.PI / 2,
        stroke: "rgba(167, 139, 250, 0.65)",
        fill: "rgba(15, 23, 42, 0.7)",
        symbols: CONSTELLATION_SYMBOLS.slice(0, 4),
      },
    ];
  },

  getRingAt(x, y) {
    const dist = Math.hypot(x - this.cx, y - this.cy);
    for (let i = 0; i < this.rings.length; i++) {
      const ring = this.rings[i];
      if (Math.abs(dist - ring.radius) <= ring.thickness / 2) {
        return i;
      }
    }
    return -1;
  },

  /**
   * Rotates a ring by one symbol step and transfers synchronized rotation
   * to its coupled neighbouring gear ring.
   * @param {number} ringIndex
   * @param {number} direction 1 for clockwise, -1 for anticlockwise
   */
  rotateRing(ringIndex, direction) {
    const ring = this.rings[ringIndex];
    if (!ring) return;

    const step = (Math.PI * 2) / ring.symbols.length;
    ring.targetAngle += direction * step;
    audio.playRingRotate();

    // Transfer synchronized counter-rotation to neighbouring coupled ring
    this.transferRotation(ringIndex, direction);
  },

  transferRotation(sourceIndex, sourceDirection) {
    const coupledIndex = sourceIndex + 1;
    const coupledRing = this.rings[coupledIndex];
    if (!coupledRing) return;

    const coupledStep = (Math.PI * 2) / coupledRing.symbols.length;
    // Coupled gear rotates in the opposite direction
    coupledRing.targetAngle += -sourceDirection * coupledStep;
  },

  handleMouseMove(x, y) {
    this.hoveredRingIndex = this.getRingAt(x, y);
  },

  handleClick(x, y, isRightOrShift = false) {
    const ringIndex = this.getRingAt(x, y);
    if (ringIndex === -1) return false;

    // Right-click or Shift+click rotates anticlockwise; otherwise clockwise
    // (or left half anticlockwise, right half clockwise)
    const direction = isRightOrShift ? -1 : x >= this.cx ? 1 : -1;
    this.rotateRing(ringIndex, direction);
    return true;
  },

  handleWheel(x, y, deltaY) {
    const ringIndex = this.getRingAt(x, y);
    if (ringIndex === -1) return false;

    const direction = deltaY > 0 ? 1 : -1;
    this.rotateRing(ringIndex, direction);
    return true;
  },

  /**
   * Returns true if the ring's targetSymbol ("✦") is aligned with the top pointer (-PI/2).
   */
  isRingAligned(ring) {
    const count = ring.symbols.length;
    const step = (Math.PI * 2) / count;
    // Symbol 0 is drawn at theta = 0; top pointer is at -PI/2.
    // So ring.targetAngle + 0 ≡ -PI/2 (mod 2*PI) means symbol 0 ("✦") is at the top.
    const normalized = (((ring.targetAngle + Math.PI / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const distFromZero = Math.min(normalized, Math.PI * 2 - normalized);
    return distFromZero < step * 0.25;
  },

  getAlignedCount() {
    return this.rings.filter((ring) => this.isRingAligned(ring)).length;
  },

  update(deltaTime) {
    const smoothing = Math.min(1, deltaTime * 10);
    for (const ring of this.rings) {
      ring.angle += (ring.targetAngle - ring.angle) * smoothing;
    }

    const alignedCount = this.getAlignedCount();
    if (alignedCount === this.rings.length && !this.isSolved) {
      this.solveTimer += deltaTime;
      if (this.solveTimer >= 0.8 && gameState.level > 2) {
        this.isSolved = true;
        portal.open();
        gameState.complete();
      }
    } else if (alignedCount < this.rings.length) {
      this.solveTimer = 0;
    }
  },

  render(ctx) {
    ctx.save();
    ctx.translate(this.cx, this.cy);

    // Outer celestial aura
    const aura = ctx.createRadialGradient(0, 0, this.baseRadius * 0.2, 0, 0, this.baseRadius * 1.25);
    aura.addColorStop(0, "rgba(56, 189, 248, 0.15)");
    aura.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, this.baseRadius * 1.25, 0, Math.PI * 2);
    ctx.fill();

    // Render each rotating puzzle ring
    for (let i = 0; i < this.rings.length; i++) {
      const ring = this.rings[i];
      this.drawRing(ctx, ring, i === this.hoveredRingIndex, this.isRingAligned(ring));
    }

    // Draw gear coupler pins between neighbouring rings
    this.drawGearCouplers(ctx);

    // Top alignment pointer & feedback
    this.drawAlignmentPointer(ctx);
    this.drawAlignmentFeedback(ctx);

    // Central star-wheel hub
    this.drawCenterHub(ctx);

    ctx.restore();
  },

  drawAlignmentPointer(ctx) {
    const topY = -(this.baseRadius + 24);
    ctx.save();
    ctx.fillStyle = this.getAlignedCount() === this.rings.length ? "#10b981" : "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(0, topY + 12);
    ctx.lineTo(-8, topY);
    ctx.lineTo(8, topY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  drawAlignmentFeedback(ctx) {
    const aligned = this.getAlignedCount();
    const total = this.rings.length;
    const allAligned = aligned === total;

    ctx.save();
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = allAligned ? "#10b981" : "#94a3b8";
    const text = allAligned
      ? `✦ Constellation Aligned (${aligned}/${total})`
      : `Align ✦ to Top Pointer: ${aligned}/${total}`;
    ctx.fillText(text, 0, this.baseRadius + 30);
    ctx.restore();
  },

  drawRing(ctx, ring, isHovered, isAligned) {
    ctx.save();
    ctx.rotate(ring.angle);

    // Ring band
    ctx.strokeStyle = isHovered ? "rgba(56, 189, 248, 0.28)" : ring.fill;
    ctx.lineWidth = ring.thickness;
    ctx.beginPath();
    ctx.arc(0, 0, ring.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Ring borders
    ctx.strokeStyle = isAligned ? "#10b981" : isHovered ? "#38bdf8" : ring.stroke;
    ctx.lineWidth = isAligned || isHovered ? 2.5 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, ring.radius + ring.thickness / 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, ring.radius - ring.thickness / 2, 0, Math.PI * 2);
    ctx.stroke();

    // Constellation symbols & divider ticks
    const count = ring.symbols.length;
    const step = (Math.PI * 2) / count;

    ctx.fillStyle = "#e2e8f0";
    ctx.font = `${Math.max(12, Math.floor(ring.thickness * 0.58))}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let i = 0; i < count; i++) {
      const theta = i * step;

      // Radial tick mark
      const innerR = ring.radius - ring.thickness / 2;
      const outerR = ring.radius + ring.thickness / 2;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(theta - step / 2) * innerR, Math.sin(theta - step / 2) * innerR);
      ctx.lineTo(Math.cos(theta - step / 2) * outerR, Math.sin(theta - step / 2) * outerR);
      ctx.stroke();

      // Constellation symbol
      const sx = Math.cos(theta) * ring.radius;
      const sy = Math.sin(theta) * ring.radius;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(theta + Math.PI / 2);
      ctx.fillText(ring.symbols[i], 0, 0);
      ctx.restore();
    }

    ctx.restore();
  },

  drawGearCouplers(ctx) {
    ctx.save();
    for (let i = 0; i < this.rings.length - 1; i++) {
      const outer = this.rings[i];
      const inner = this.rings[i + 1];
      const midR = (outer.radius - outer.thickness / 2 + inner.radius + inner.thickness / 2) / 2;

      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;

      for (const angle of [0, Math.PI]) {
        const x = Math.cos(angle) * midR;
        const y = Math.sin(angle) * midR;
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  },

  drawCenterHub(ctx) {
    const hubRadius = this.baseRadius * 0.2;

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, hubRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing star core
    ctx.fillStyle = "#38bdf8";
    ctx.font = `${Math.max(16, Math.floor(hubRadius * 0.95))}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦", 0, 1);
  },
};
