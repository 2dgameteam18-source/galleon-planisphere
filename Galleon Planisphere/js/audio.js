/**
 * Galleon Planisphere - Web Audio API Sound Effects & Ambient Music
 */

const audio = {
  ctx: null,
  isMuted: false,
  musicStarted: false,
  musicTimer: null,

  init() {
    const unlock = () => {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.startMusic();
        }
      } else if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      window.removeEventListener("mousedown", unlock);
      window.removeEventListener("keydown", unlock);
    };

    window.addEventListener("mousedown", unlock);
    window.addEventListener("keydown", unlock);
    window.addEventListener("keydown", (e) => {
      if (e.code === "KeyM") {
        this.toggleMute();
      }
    });
  },

  toggleMute() {
    this.isMuted = !this.isMuted;
  },

  playTone(freq, duration, type = "sine", volume = 0.08, slideTo = null) {
    if (this.isMuted || !this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  },

  startMusic() {
    if (this.musicStarted || !this.ctx) return;
    this.musicStarted = true;

    const notes = [196, 246.94, 293.66, 329.63, 293.66, 246.94];
    let step = 0;

    this.musicTimer = setInterval(() => {
      if (!this.isMuted && this.ctx && this.ctx.state === "running") {
        this.playTone(notes[step % notes.length], 1.6, "sine", 0.025);
        step++;
      }
    }, 1800);
  },

  playRingRotate() {
    this.playTone(320, 0.09, "triangle", 0.07, 420);
  },

  playShardCollect() {
    this.playTone(587.33, 0.18, "sine", 0.09, 880);
  },

  playPortalOpen() {
    this.playTone(261.63, 0.6, "sine", 0.08, 523.25);
    setTimeout(() => this.playTone(392.0, 0.6, "triangle", 0.06, 783.99), 120);
  },

  playHit() {
    this.playTone(130, 0.22, "sawtooth", 0.09, 55);
  },
};
