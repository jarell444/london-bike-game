// Procedural Web Audio Engine — E-Bike Motor, Wet Drift, Kerb Bumps, Rain, Voice Blips & London Groove

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.musicEnabled = true;
    this.started = false;
    this.background = false;
    this.announcement = null;
    this.sfxBus = null;
    this.musicBus = null;
    this.motorOsc = null;
    this.motorGain = null;
    this.motorFilter = null;
    this.driftGain = null;
    this.rainGain = null;
    this._musicStep = 0;
    this._musicTimer = null;
    this.chaseMode = false;
    this.sirenOsc = null;
    this.sirenGain = null;
    this.sirenFilter = null;
    this._sirenPhase = 0;
  }

  setBackground(hidden) {
    if (this.background === hidden) return;
    this.background = hidden;
    if (this.announcement) {
      if (hidden) this.announcement.pause();
      else if (this.sfxEnabled && !this.announcement.ended) this.announcement.play().catch(() => {});
    }
    if (!this.ctx || this.ctx.state === 'closed') return;
    // Mute immediately even if Android delays the asynchronous context transition.
    this.output.gain.value = hidden ? 0 : 1;
    (hidden ? this.ctx.suspend() : this.ctx.resume()).catch(() => {});
  }

  unlock() {
    if (this.background) return;
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;

    this.ctx = new AC();
    this.started = true;

    this.output = this.ctx.createGain();
    this.output.connect(this.ctx.destination);
    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = this.sfxEnabled ? 0.72 : 0;
    this.sfxBus.connect(this.output);

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = this.musicEnabled ? 0.24 : 0;
    this.musicBus.connect(this.output);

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

    // 4. UK Two-Tone Met Police Siren (gain stays 0 until active chase)
    this.sirenOsc = this.ctx.createOscillator();
    this.sirenOsc.type = 'sawtooth';
    this.sirenOsc.frequency.value = 660;
    this.sirenFilter = this.ctx.createBiquadFilter();
    this.sirenFilter.type = 'lowpass';
    this.sirenFilter.frequency.value = 1400;
    this.sirenGain = this.ctx.createGain();
    this.sirenGain.gain.value = 0;
    this.sirenOsc.connect(this.sirenFilter);
    this.sirenFilter.connect(this.sirenGain);
    this.sirenGain.connect(this.sfxBus);
    this.sirenOsc.start();

    // 5. Chill London UK-garage / lo-fi synth groove (102 BPM eighth notes)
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

    const stepMs = 240;
    this._musicTimer = window.setInterval(() => {
      if (this.background || !this.started || !this.ctx || !this.musicEnabled || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const step = this._musicStep % 32;
      this._musicStep += 1;

      // In chill mode play half-density groove; in chase mode play full double-time pulse!
      const isChase = this.chaseMode;

      // Sub-bass pulse
      const bass = bassNotes[step];
      if (bass || (isChase && step % 2 === 0)) {
        const freq = bass || 73.42;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = isChase ? 'sawtooth' : 'triangle';
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.value = isChase ? 420 : 280;
        osc.frequency.setValueAtTime(isChase ? freq * 1.0 : freq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(isChase ? 0.22 : 0.24, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + (isChase ? 0.17 : 0.23));
        osc.connect(flt);
        flt.connect(g);
        g.connect(this.musicBus);
        osc.start(now);
        osc.stop(now + 0.24);
      }

      // Soft Rhodes-like chord swell every 8 steps (stabs in chase mode)
      if (step % 8 === 0 || (isChase && step % 8 === 3)) {
        const chord = chords[Math.floor(step / 8) % chords.length];
        for (const freq of chord) {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = isChase ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(isChase ? 0.045 : 0.055, now + 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, now + (isChase ? 0.28 : 1.7));
          osc.connect(g);
          g.connect(this.musicBus);
          osc.start(now);
          osc.stop(now + (isChase ? 0.32 : 1.75));
        }
      }

      // Hi-hat tick (tighter UK-garage shuffle during chase)
      if (step % 2 === 1 || (isChase && step % 4 === 2)) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(step % 4 === 3 ? 6400 : 4800, now);
        g.gain.setValueAtTime(isChase ? 0.024 : 0.014, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
        osc.connect(g);
        g.connect(this.musicBus);
        osc.start(now);
        osc.stop(now + 0.032);
      }
    }, stepMs);
  }

  setChaseMode(active) {
    this.chaseMode = Boolean(active);
  }

  setIndoorMode(indoor) {
    if (!this.started || !this.ctx || !this.rainGain) return;
    this.rainGain.gain.setTargetAtTime(indoor ? 0.014 : 0.055, this.ctx.currentTime, 0.12);
  }

  playSUV(cue) {
    if (!this.ctx || !this.sfxEnabled) return;
    const ctx=this.ctx;
    const note=(start,end,delay,duration,volume,type)=>{
      const osc=ctx.createOscillator(), gain=ctx.createGain();
      const at=ctx.currentTime+delay;
      osc.type=type;
      osc.frequency.setValueAtTime(start,at);
      osc.frequency.exponentialRampToValueAtTime(end,at+duration);
      gain.gain.setValueAtTime(0,at);
      gain.gain.linearRampToValueAtTime(volume,at+.025);
      gain.gain.exponentialRampToValueAtTime(.001,at+duration);
      osc.connect(gain).connect(this.sfxBus);
      osc.start(at);
      osc.stop(at+duration);
    };
    if (cue==='radio') {
      note(1220,980,0,.08,.055,'sine');
      for (let i=0;i<8;i++) note(180+Math.random()*220,130+Math.random()*270,.1+i*.074,.085,.021,'sawtooth');
      note(830,1120,.78,.09,.055,'sine');
    } else if (cue==='open') {
      note(650,210,0,.08,.08,'square');
      note(170,52,.08,.21,.25,'triangle');
    } else if (cue==='door') {
      note(270,45,.24,.23,.45,'triangle');
      note(800,130,.26,.09,.09,'square');
      note(36,83,.53,.78,.22,'sawtooth');
    } else {
      note(58,185,0,1.55,.24,'sawtooth');
      note(111,361,.08,1.4,.17,'triangle');
    }
  }

  playShopBell() {
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const chimes = [1318.5, 1760];
    chimes.forEach((f, idx) => {
      const t = now + idx * 0.09;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  playHorn() {
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    // Classic dual-tone British car horn (F4 + A4)
    [349.23, 440.0].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      flt.type = 'lowpass';
      flt.frequency.value = 950;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.065, now + 0.02);
      g.gain.setValueAtTime(0.065, now + 0.22);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + 0.32);
    });
  }

  playNearMiss() {
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(1100, now + 0.11);
    g.gain.setValueAtTime(0.075, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playPhoneRing(tone=0, short=false) {
    if (tone===2) return;
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < (short?1:2); i++) {
      const t = now + i * 0.16;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(tone?440:780, t);
      osc.frequency.setValueAtTime(tone?660:1040, t + 0.06);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.14);
    }
  }

  playSnatch() {
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const notes = [440, 660, 880];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.045;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.075, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  playCash() {
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 880, 1174.66];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.07;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  playMissionPassed() {
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.11;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + (idx === 3 ? 0.65 : 0.24));
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + (idx === 3 ? 0.68 : 0.26));
    });
  }

  playCaught() {
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.35);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.4);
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
      this.musicBus.gain.cancelScheduledValues(this.ctx.currentTime);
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

  updatePoliceSiren(active, closestDist = 300, dt = 0.016) {
    if (!this.started || !this.ctx || !this.sirenGain || !this.sirenOsc) return;
    const now = this.ctx.currentTime;
    if (!this.sfxEnabled || !active) {
      this.sirenGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }
    this._sirenPhase += dt;
    const highTone = Math.floor(this._sirenPhase / 0.4) % 2 === 0;
    this.sirenOsc.frequency.setTargetAtTime(highTone ? 880 : 660, now, 0.025);
    const prox = Math.max(0.18, Math.min(1, 1 - (closestDist - 90) / 520));
    this.sirenGain.gain.setTargetAtTime(0.068 * prox, now, 0.08);
  }

  playBusted() {
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    // Duck the score until the release fade. The title lands at 0.9s.
    const music=this.musicBus.gain;
    music.cancelScheduledValues(now);
    music.setTargetAtTime(0,now,.055);
    music.setTargetAtTime(this.musicEnabled ? .24 : 0,now+3.5,.35);
    this.sirenGain.gain.setTargetAtTime(0,now,.03);
    const grit=this.ctx.createWaveShaper();
    grit.curve=Float32Array.from({length:257},(_,i)=>Math.tanh((i-128)/52)*.53);
    grit.connect(this.sfxBus);
    const tone=(offset,start,end,duration,level,type)=>{
      const t=now+offset;
      const osc=this.ctx.createOscillator(), volume=this.ctx.createGain();
      osc.type=type;
      osc.frequency.setValueAtTime(start,t);
      osc.frequency.exponentialRampToValueAtTime(end,t+duration);
      volume.gain.setValueAtTime(0,t);
      volume.gain.linearRampToValueAtTime(level,t+.012);
      volume.gain.exponentialRampToValueAtTime(.0001,t+duration);
      osc.connect(volume);
      volume.connect(grit);
      osc.start(t);
      osc.stop(t+duration);
    };
    tone(0,270,57,.8,.58,'sine');
    tone(0,480,112,.36,.19,'triangle');
    // Midrange harmonics survive small phone speakers. Reflections decay separately.
    for (const [delay,gain] of [[0,1],[.16,.28],[.32,.12],[.48,.05]]) {
      tone(.9+delay,392,130,1.8,.32*gain,'triangle');
      tone(.9+delay,294,98,1.9,.22*gain,'sawtooth');
      for (const hz of [812,1163,1757]) tone(.9+delay,hz,hz*.91,.58,.10*gain,'sine');
    }
  }

  playHeatClear() {
    if (!this.started || !this.ctx || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 987.77].forEach((freq, idx) => {
      const t = now + idx * 0.08;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }
}
