class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicMuted = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  // Cheerful C-major pentatonic music-box melody for children
  private readonly melody = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 0,      783.99, 0,
    880.00, 783.99, 659.25, 587.33,
    523.25, 0,      392.00, 0,
    523.25, 659.25, 783.99, 880.00,
    1046.5, 0,      880.00, 783.99,
    659.25, 587.33, 523.25, 587.33,
    523.25, 0,      0,      0,
  ];
  private readonly bass = [
    261.63, 0, 0, 0, 293.66, 0, 0, 0,
    220.00, 0, 0, 0, 261.63, 0, 0, 0,
    261.63, 0, 0, 0, 349.23, 0, 0, 0,
    196.00, 0, 0, 0, 261.63, 0, 0, 0,
  ];

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
    } else if (!this.musicMuted && this.ctx) {
      this.startMusic();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMusicMuted(musicMuted: boolean) {
    this.musicMuted = musicMuted;
    if (musicMuted) {
      this.stopMusic();
    } else if (!this.muted && this.ctx) {
      this.startMusic();
    }
  }

  isMusicMuted(): boolean {
    return this.musicMuted;
  }

  private ensureContext(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        this.ctx.resume().catch(() => {});
      } catch {
        // Ignore resume errors in restricted browsers/iframes
      }
    }
  }

  startMusic() {
    if (typeof window === 'undefined' || this.muted || this.musicMuted) return;
    if (this.musicTimer !== null) return;
    this.ensureContext();
    if (!this.ctx) return;

    this.musicTimer = window.setInterval(() => {
      if (this.muted || this.musicMuted || !this.ctx || this.ctx.state !== 'running') {
        return;
      }
      const idx = this.musicStep % this.melody.length;
      const m = this.melody[idx];
      const b = this.bass[idx];
      if (m > 0) {
        this.playMusicNote(m, 0.28, 'sine', 0.036);
      }
      if (b > 0) {
        this.playMusicNote(b, 0.5, 'triangle', 0.025);
      }
      this.musicStep += 1;
    }, 340);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playMusicNote(freq: number, duration: number, type: OscillatorType, volume: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  unlock() {
    if (typeof window === 'undefined') return;
    this.ensureContext();
    if (this.ctx && !this.muted && !this.musicMuted && this.musicTimer === null) {
      this.startMusic();
    }
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0
  ) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private vibrate(pattern: number | number[]) {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore on unsupported devices
      }
    }
  }

  playStep() {
    const jitter = 0.94 + Math.random() * 0.12;
    this.playTone(320 * jitter, 420 * jitter, 0.075, 'triangle', 0.09);
    this.vibrate(8);
  }

  playPush() {
    this.playTone(170, 115, 0.11, 'triangle', 0.16);
    this.playTone(260, 210, 0.07, 'sine', 0.08, 0.015);
    this.vibrate(18);
  }

  playTargetLock() {
    this.playTone(523.25, 523.25, 0.14, 'triangle', 0.13, 0);
    this.playTone(659.25, 659.25, 0.16, 'triangle', 0.14, 0.06);
    this.playTone(783.99, 783.99, 0.24, 'sine', 0.15, 0.12);
    this.vibrate([15, 25, 20]);
  }

  playTargetLeave() {
    this.playTone(440, 340, 0.1, 'sine', 0.08);
  }

  playBump() {
    this.playTone(155, 95, 0.12, 'sawtooth', 0.065);
    this.vibrate([20, 20, 12]);
  }

  playUndo() {
    this.playTone(420, 280, 0.1, 'triangle', 0.09);
    this.vibrate(10);
  }

  playClick() {
    this.playTone(560, 680, 0.06, 'sine', 0.08);
    this.vibrate(8);
  }

  playHint() {
    this.playTone(587.33, 587.33, 0.11, 'sine', 0.1, 0);
    this.playTone(880, 880, 0.18, 'sine', 0.11, 0.08);
  }

  playBuy() {
    this.playTone(523.25, 523.25, 0.09, 'triangle', 0.13, 0);
    this.playTone(659.25, 659.25, 0.1, 'triangle', 0.13, 0.07);
    this.playTone(783.99, 783.99, 0.12, 'triangle', 0.14, 0.14);
    this.playTone(1046.5, 1046.5, 0.28, 'sine', 0.15, 0.21);
    this.vibrate([15, 25, 30]);
  }

  playFlip() {
    this.playTone(460, 620, 0.065, 'sine', 0.08);
    this.vibrate(8);
  }

  playMatch() {
    this.playTone(587.33, 587.33, 0.12, 'triangle', 0.13, 0);
    this.playTone(880, 880, 0.22, 'sine', 0.14, 0.07);
    this.vibrate([12, 20, 18]);
  }

  playPop(clusterSize = 2) {
    const base = 360 + Math.min(clusterSize, 10) * 32;
    this.playTone(base, base * 1.45, 0.09, 'sine', 0.13, 0);
    if (clusterSize >= 4) {
      this.playTone(base * 1.25, base * 1.85, 0.13, 'triangle', 0.11, 0.055);
    }
    this.vibrate(clusterSize >= 4 ? [14, 18, 18] : 12);
  }

  playShuffle() {
    this.playTone(420, 560, 0.08, 'triangle', 0.09, 0);
    this.playTone(560, 420, 0.08, 'triangle', 0.09, 0.07);
    this.playTone(480, 660, 0.11, 'sine', 0.09, 0.14);
  }

  playRestart() {
    this.playTone(392, 330, 0.09, 'triangle', 0.09, 0);
    this.playTone(330, 261.63, 0.12, 'triangle', 0.09, 0.07);
    this.vibrate(14);
  }

  playStarPickup() {
    this.playTone(740, 1080, 0.085, 'sine', 0.11, 0);
    this.playTone(1046.5, 1320, 0.09, 'triangle', 0.06, 0.03);
    this.vibrate(8);
  }

  playPowerUp() {
    this.playTone(523.25, 659.25, 0.11, 'triangle', 0.13, 0);
    this.playTone(659.25, 880, 0.12, 'triangle', 0.13, 0.07);
    this.playTone(880, 1174.66, 0.24, 'sine', 0.14, 0.14);
    this.vibrate([18, 22, 30]);
  }

  playGameOver() {
    this.playTone(330, 260, 0.16, 'triangle', 0.12, 0);
    this.playTone(260, 180, 0.24, 'sawtooth', 0.075, 0.12);
    this.vibrate([40, 35, 60]);
  }

  playWin(stars: number) {
    const notes =
      stars === 3
        ? [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5]
        : [523.25, 659.25, 783.99, 1046.5];
    const times =
      stars === 3 ? [0, 0.09, 0.18, 0.28, 0.42, 0.5] : [0, 0.1, 0.2, 0.32];

    notes.forEach((n, i) => {
      this.playTone(n, n, i === notes.length - 1 ? 0.38 : 0.18, 'triangle', 0.15, times[i]);
      if (i === notes.length - 1) {
        this.playTone(n * 0.5, n * 0.5, 0.38, 'sine', 0.11, times[i]);
      }
    });
    this.vibrate([30, 40, 30, 40, 60]);
  }
}

export const sound = new SoundEngine();
