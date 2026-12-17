// Procedural Web Audio Engine — E-Bike Motor, Wet Drift, Kerb Bumps & Rain

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.started = false;
    this.master = null;
    this.motorOsc = null;
    this.motorGain = null;
    this.motorFilter = null;
    this.driftGain = null;
    this.rainGain = null;
  }

  unlock() {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;

    this.ctx = new AC();
    this.started = true;

    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.7;
    this.master.connect(this.ctx.destination);

    // Reusable noise buffer for rain and wet tyre drift hiss
    const bufLen = this.ctx.sampleRate * 2;
    const noiseBuf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.4;
    }

    // 1. Soft London rain ambience
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = noiseBuf;
    rainSrc.loop = true;
    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1150;
    rainFilter.Q.value = 0.6;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.055;
    rainSrc.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.master);
    rainSrc.start();

    // 2. Electric bike motor hum (triangle wave through gentle lowpass)
    this.motorOsc = this.ctx.createOscillator();
    this.motorOsc.type = 'triangle';
    this.motorOsc.frequency.value = 95;
    this.motorFilter = this.ctx.createBiquadFilter();
    this.motorFilter.type = 'lowpass';
    this.motorFilter.frequency.value = 340;
    this.motorGain = this.ctx.createGain();
    this.motorGain.gain.value = 0;
    this.motorOsc.connect(this.motorFilter);
    this.motorFilter.connect(this.motorGain);
    this.motorGain.connect(this.master);
    this.motorOsc.start();

    // 3. Wet tyre drift / spray hiss
    const driftSrc = this.ctx.createBufferSource();
    driftSrc.buffer = noiseBuf;
    driftSrc.loop = true;
    const driftFilter = this.ctx.createBiquadFilter();
    driftFilter.type = 'highpass';
    driftFilter.frequency.value = 1800;
    this.driftGain = this.ctx.createGain();
    this.driftGain.gain.value = 0;
    driftSrc.connect(driftFilter);
    driftFilter.connect(this.driftGain);
    this.driftGain.connect(this.master);
    driftSrc.start();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.7, this.ctx.currentTime, 0.04);
    }
  }

  updateBike(bike, playing) {
    if (!this.started || !this.ctx) return;
    const now = this.ctx.currentTime;

    if (!playing) {
      this.motorGain.gain.setTargetAtTime(0, now, 0.08);
      this.driftGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }

    const normSpeed = Math.min(1.4, bike.speed / 115);
    const freq = 88 + normSpeed * 185 + (bike.boosting ? 75 : 0);
    const vol = normSpeed > 0.04 ? Math.min(0.11, 0.015 + normSpeed * 0.065 + (bike.boosting ? 0.03 : 0)) : 0;

    this.motorOsc.frequency.setTargetAtTime(freq, now, 0.05);
    this.motorFilter.frequency.setTargetAtTime(bike.boosting ? 780 : 320 + normSpeed * 240, now, 0.05);
    this.motorGain.gain.setTargetAtTime(vol, now, 0.05);

    const driftVol = bike.drifting ? Math.min(0.12, 0.04 + bike.slipRatio * 0.08) : 0;
    this.driftGain.gain.setTargetAtTime(driftVol, now, 0.04);
  }

  playKerbHop(intensity = 0.6) {
    if (!this.started || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110 + intensity * 35, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.08);
    gain.gain.setValueAtTime(0.14 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  playWallBump(intensity = 0.7) {
    if (!this.started || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.12);
    gain.gain.setValueAtTime(0.22 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playClick() {
    if (!this.started || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.04);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.05);
  }
}
