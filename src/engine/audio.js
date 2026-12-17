// Procedural Web Audio Engine — E-Bike Motor, Wet Drift, Kerb Bumps, Rain, Voice Blips & London Groove

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.musicEnabled = true;
    this.started = false;
    this.sfxBus = null;
    this.musicBus = null;
    this.motorOsc = null;
    this.motorGain = null;
    this.motorFilter = null;
    this.driftGain = null;
    this.rainGain = null;
    this._musicStep = 0;
    this._musicTimer = null;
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

    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = this.sfxEnabled ? 0.72 : 0;
    this.sfxBus.connect(this.ctx.destination);

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = this.musicEnabled ? 0.24 : 0;
    this.musicBus.connect(this.ctx.destination);

    // Reusable pink-ish noise buffer for rain and wet tyre drift hiss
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
    this.rainGain.connect(this.sfxBus);
    rainSrc.start();

    // 2. Electric bike motor hum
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
    this.motorGain.connect(this.sfxBus);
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
    this.driftGain.connect(this.sfxBus);
    driftSrc.start();

    // 4. Chill London UK-garage / lo-fi synth groove (102 BPM eighth notes)
    this._startMusicLoop();
  }

  _startMusicLoop() {
    if (this._musicTimer) return;
    // Dm9 -> Am7 -> Bbmaj7 -> A7 moody London groove
    const bassNotes = [
      73.42, 0, 73.42, 87.31, 0, 73.42, 65.41, 0,
      55.0, 0, 55.0, 65.41, 0, 55.0, 58.27, 0,
      58.27, 0, 58.27, 73.42, 0, 58.27, 55.0, 0,
      55.0, 0, 65.41, 0, 69.3, 0, 55.0, 0,
    ];
    const chords = [
      [293.66, 349.23, 440.0, 523.25], // Dm7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [233.08, 293.66, 349.23, 440.0], // Bbmaj7
      [220.0, 277.18, 329.63, 392.0],  // A7
    ];

    const stepMs = 290;
    this._musicTimer = window.setInterval(() => {
      if (!this.started || !this.ctx || !this.musicEnabled || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const step = this._musicStep % 32;
      this._musicStep += 1;

      // Warm sub-bass pulse
      const bass = bassNotes[step];
      if (bass) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(bass, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.24, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(g);
        g.connect(this.musicBus);
        osc.start(now);
        osc.stop(now + 0.27);
      }

      // Soft Rhodes-like chord swell every 8 steps (each bar)
      if (step % 8 === 0) {
        const chord = chords[Math.floor(step / 8) % chords.length];
        for (const freq of chord) {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.055, now + 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + 1.85);
          osc.connect(g);
          g.connect(this.musicBus);
          osc.start(now);
          osc.stop(now + 1.9);
        }
      }

      // Subtle off-beat hi-hat tick
      if (step % 2 === 1) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(step % 4 === 3 ? 6200 : 4800, now);
        g.gain.setValueAtTime(0.015, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
        osc.connect(g);
        g.connect(this.musicBus);
        osc.start(now);
        osc.stop(now + 0.035);
      }
    }, stepMs);
  }

  setSfxEnabled(on) {
    this.sfxEnabled = Boolean(on);
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setTargetAtTime(this.sfxEnabled ? 0.72 : 0, this.ctx.currentTime, 0.04);
    }
  }

  setMusicEnabled(on) {
    this.musicEnabled = Boolean(on);
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.setTargetAtTime(this.musicEnabled ? 0.24 : 0, this.ctx.currentTime, 0.08);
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
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110 + intensity * 35, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.08);
    gain.gain.setValueAtTime(0.14 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  playWallBump(intensity = 0.7) {
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.12);
    gain.gain.setValueAtTime(0.22 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playVoiceBlip(pitch = 200) {
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    const jitter = (Math.random() - 0.5) * 18;
    osc.frequency.setValueAtTime(pitch + jitter, now);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.036);
  }

  playClick() {
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.04);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.05);
  }
}
