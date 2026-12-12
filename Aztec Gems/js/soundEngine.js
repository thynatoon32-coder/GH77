class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) this.ensureContext();
    return this.enabled;
  }

  playTone(freq, endFreq, duration, type = 'sine', gainPeak = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSpinStart() {
    this.playTone(210, 420, 0.14, 'triangle', 0.07, 0);
  }

  playReelStop(colIndex) {
    const base = 280 + colIndex * 65;
    this.playTone(base, base * 0.72, 0.09, 'triangle', 0.08, 0);
  }

  playTumble(step) {
    const pitch = 440 + step * 95;
    this.playTone(pitch, pitch * 1.35, 0.16, 'sine', 0.09, 0);
  }

  playWin(isBig = false) {
    const notes = isBig ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.03, 0.22, 'triangle', 0.09, idx * 0.075);
    });
  }

  playClick() {
    this.playTone(620, 480, 0.05, 'sine', 0.05, 0);
  }
}
