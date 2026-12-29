/**
 * Galleon Planisphere - Main Menu & Screen Navigation
 */

const menu = {
  screen: "main", // "main" | "levels" | "exit" | "pause" | "completed" | "none"
  selectedLevel: 1,

  overlay: null,
  mainCard: null,
  levelCard: null,
  exitCard: null,
  pauseCard: null,
  completedCard: null,
  loseCard: null,

  init() {
    this.overlay = document.getElementById("menu-overlay");
    this.mainCard = document.getElementById("main-menu");
    this.levelCard = document.getElementById("level-menu");
    this.exitCard = document.getElementById("exit-screen");
    this.pauseCard = document.getElementById("pause-menu");
    this.completedCard = document.getElementById("completed-menu");
    this.loseCard = document.getElementById("lose-screen");

    document.getElementById("btn-start")?.addEventListener("click", () => {
      gameState.level = this.selectedLevel;
      gameState.restartLevel();
    });

    document.getElementById("btn-levels")?.addEventListener("click", () => {
      this.showScreen("levels");
    });

    document.getElementById("btn-exit")?.addEventListener("click", () => {
      this.showScreen("exit");
    });

    document.getElementById("btn-back")?.addEventListener("click", () => {
      this.showScreen("main");
    });

    document.getElementById("btn-return")?.addEventListener("click", () => {
      this.showScreen("main");
    });

    document.getElementById("btn-resume")?.addEventListener("click", () => {
      gameState.resume();
    });

    document.getElementById("btn-restart")?.addEventListener("click", () => {
      gameState.restartLevel();
    });

    document.getElementById("btn-pause-menu")?.addEventListener("click", () => {
      gameState.toMenu();
    });

    document.getElementById("btn-next-level")?.addEventListener("click", () => {
      const nextLevel = gameState.level < 3 ? gameState.level + 1 : 1;
      gameState.level = nextLevel;
      gameState.restartLevel();
    });

    document.getElementById("btn-replay-level")?.addEventListener("click", () => {
      gameState.restartLevel();
    });

    document.getElementById("btn-completed-menu")?.addEventListener("click", () => {
      gameState.toMenu();
    });

    document.getElementById("btn-retry")?.addEventListener("click", () => {
      gameState.restartLevel();
    });

    document.getElementById("btn-lose-menu")?.addEventListener("click", () => {
      gameState.toMenu();
    });

    document.querySelectorAll(".level-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const level = Number(btn.dataset.level) || 1;
        this.selectedLevel = level;
        player.init(renderer.width, renderer.height);
        gameState.start(level);
      });
    });

    window.addEventListener("keydown", (e) => {
      if (e.code === "Escape" || e.code === "KeyP") {
        if (gameState.isPlaying()) {
          gameState.pause();
        } else if (gameState.isPaused()) {
          gameState.resume();
        } else if (e.code === "Escape" && this.screen === "levels") {
          this.showScreen("main");
        }
      } else if (e.code === "KeyR" && (gameState.isPlaying() || gameState.isPaused())) {
        gameState.restartLevel();
      }
    });

    gameState.toMenu();
  },

  syncWithGameState(state) {
    if (state === GAME_STATES.PLAYING) {
      this.showScreen("none");
    } else if (state === GAME_STATES.PAUSED) {
      this.showScreen("pause");
    } else if (state === GAME_STATES.COMPLETED) {
      this.showScreen("completed");
    } else if (state === GAME_STATES.GAME_OVER) {
      this.showScreen("lose");
    } else {
      this.showScreen("main");
    }
  },

  showScreen(screen) {
    this.screen = screen;

    this.mainCard?.classList.add("hidden");
    this.levelCard?.classList.add("hidden");
    this.exitCard?.classList.add("hidden");
    this.pauseCard?.classList.add("hidden");
    this.completedCard?.classList.add("hidden");
    this.loseCard?.classList.add("hidden");

    if (screen === "none") {
      this.overlay?.classList.add("hidden");
      return;
    }

    this.overlay?.classList.remove("hidden");

    if (screen === "main") this.mainCard?.classList.remove("hidden");
    else if (screen === "levels") this.levelCard?.classList.remove("hidden");
    else if (screen === "exit") this.exitCard?.classList.remove("hidden");
    else if (screen === "pause") this.pauseCard?.classList.remove("hidden");
    else if (screen === "completed") this.completedCard?.classList.remove("hidden");
    else if (screen === "lose") this.loseCard?.classList.remove("hidden");
  },
};
