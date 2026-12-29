/**
 * Galleon Planisphere - Collision Detection System
 */

const collision = {
  /**
   * Checks overlap between a circle (cx, cy, radius) and a rectangle (rx, ry, rw, rh).
   */
  circleRect(cx, cy, radius, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= radius * radius;
  },

  /**
   * Returns the first cannon ballast obstacle colliding with the player, or null.
   */
  checkPlayerBallast(playerObj, obstacles) {
    for (const obs of obstacles) {
      if (
        this.circleRect(
          obs.x,
          obs.y,
          obs.radius,
          playerObj.x,
          playerObj.y,
          playerObj.width,
          playerObj.height
        )
      ) {
        return obs;
      }
    }
    return null;
  },

  /**
   * Handles player-ballast collision and triggers gameplay responses.
   */
  handlePlayerBallast(playerObj, obstacles) {
    if (playerObj.hitCooldown > 0) return false;

    const hitObs = this.checkPlayerBallast(playerObj, obstacles);
    if (!hitObs) return false;

    // Set brief invulnerability cooldown
    playerObj.hitCooldown = 0.65;
    audio.playHit();

    // Knockback away from the cannon ballast
    const playerCenterX = playerObj.x + playerObj.width / 2;
    const pushDir = playerCenterX < hitObs.x ? -1 : 1;
    playerObj.x += pushDir * 32;
    playerObj.y = Math.max(0, hitObs.y - hitObs.radius - playerObj.height - 20);

    // Trigger level-specific hazard response
    if (gameState.level === 2 && typeof level2 !== "undefined") {
      level2.hits++;
      level2.hitFlashTimer = 0.45;
      if (level2.hits >= 3) {
        gameState.gameOver();
      }
    }

    return true;
  },
};
