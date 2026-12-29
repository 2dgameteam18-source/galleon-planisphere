/**
 * Galleon Planisphere - Main Menu & Navigation
 */

const menu = {
  state: "main", // "main" | "levels" | "playing" | "exit"
  selectedLevel: 1,

  overlay: null,
  mainCard: null,
  levelCard: null,
  exitCard: null,

  init() {
    this.overlay = document.getElementById("menu-overlay");
    this.mainCard = document.getElementById("main-menu");
    this.levelCard = document.getElementById("level-menu");
    this.exitCard = document.getElementById("exit-screen");

    document.getElementById("btn-start")?.addEventListener("click", () => {
      this.startGame(this.selectedLevel);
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

    document.querySelectorAll(".level-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const level = Number(btn.dataset.level) || 1;
        this.startGame(level);
      });
    });

    window.addEventListener("keydown", (e) => {
      if (e.code === "Escape") {
        if (this.state === "playing" || this.state === "levels") {
          this.showScreen("main");
        }
      }
    });

    this.showScreen("main");
  },

  showScreen(screen) {
    this.state = screen;

    this.mainCard?.classList.add("hidden");
    this.levelCard?.classList.add("hidden");
    this.exitCard?.classList.add("hidden");

    if (screen === "playing") {
      this.overlay?.classList.add("hidden");
      return;
    }

    this.overlay?.classList.remove("hidden");

    if (screen === "main") this.mainCard?.classList.remove("hidden");
    else if (screen === "levels") this.levelCard?.classList.remove("hidden");
    else if (screen === "exit") this.exitCard?.classList.remove("hidden");
  },

  startGame(level) {
    this.selectedLevel = level;
    this.showScreen("playing");
  },

  isPlaying() {
    return this.state === "playing";
  },
};
