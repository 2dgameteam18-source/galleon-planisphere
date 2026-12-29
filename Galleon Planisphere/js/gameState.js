/**
 * Galleon Planisphere - Game State Management
 */

const GAME_STATES = Object.freeze({
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  COMPLETED: "completed",
  GAME_OVER: "game_over",
});

const gameState = {
  current: GAME_STATES.MENU,
  level: 1,

  setState(newState) {
    if (!Object.values(GAME_STATES).includes(newState)) {
      throw new Error(`Invalid game state: ${newState}`);
    }
    this.current = newState;
    menu.syncWithGameState(newState);
  },

  start(level = 1) {
    this.level = level;
    this.setState(GAME_STATES.PLAYING);
  },

  pause() {
    if (this.current === GAME_STATES.PLAYING) {
      this.setState(GAME_STATES.PAUSED);
    }
  },

  resume() {
    if (this.current === GAME_STATES.PAUSED) {
      this.setState(GAME_STATES.PLAYING);
    }
  },

  complete() {
    if (this.current === GAME_STATES.PLAYING) {
      this.setState(GAME_STATES.COMPLETED);
    }
  },

  gameOver() {
    if (this.current === GAME_STATES.PLAYING) {
      this.setState(GAME_STATES.GAME_OVER);
    }
  },

  restartLevel() {
    const w = renderer.width;
    const h = renderer.height;
    planisphere.init(w, h);
    portal.reset();
    ballastManager.init(w, h);
    level1.init(w, h);
    level2.init(w, h);
    player.init(w, h);
    hud.reset();
    this.start(this.level);
  },

  toMenu() {
    this.setState(GAME_STATES.MENU);
  },

  isMenu() {
    return this.current === GAME_STATES.MENU;
  },

  isPlaying() {
    return this.current === GAME_STATES.PLAYING;
  },

  isPaused() {
    return this.current === GAME_STATES.PAUSED;
  },

  isCompleted() {
    return this.current === GAME_STATES.COMPLETED;
  },

  isGameOver() {
    return this.current === GAME_STATES.GAME_OVER;
  },
};
