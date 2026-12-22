/**
 * GLASS RAIN — Procedural Web Audio API Soundscape & Foley
 * Zero external audio files. Safe autoplay unlock + mute toggle.
 */
(function () {
  class NoirAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.ambientGain = null;
      this.muted = false;
      this.started = false;
      this.lastTypeTime = 0;
      this.thunderTimer = null;
    }

    init(startMuted = false) {
      this.muted = startMuted;
      if (this.started) {
        this.applyMute();
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.72;
      this.master.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.28;
      this.ambientGain.connect(this.master);

      this._startRainLoop();
      this._startNoirDrone();
      this._scheduleThunder();
      this.started = true;
    }

    unlock() {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    setMuted(muted) {
      this.muted = muted;
      this.applyMute();
    }

    toggleMute() {
      this.muted = !this.muted;
      if (!this.started && !this.muted) {
        this.init(false);
      } else {
        this.applyMute();
      }
      return this.muted;
    }

    applyMute() {
      if (!this.master || !this.ctx) return;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.72, now, 0.08);
    }

    _startRainLoop() {
      const ctx = this.ctx;
      const sampleRate = ctx.sampleRate;
      const bufferSize = sampleRate * 4;
      const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
      const data = buffer.getChannelData(0);

      // Pink-ish noise for soft coastal rain hiss
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }

      const rainSource = ctx.createBufferSource();
      rainSource.buffer = buffer;
      rainSource.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.45;

      // Gentle breathing wind swell
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.09;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 320;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.9;

      rainSource.connect(filter);
      filter.connect(rainGain);
      rainGain.connect(this.ambientGain);
      rainSource.start();
    }

    _startNoirDrone() {
      const ctx = this.ctx;
      const freqs = [55, 82.41, 130.81]; // A1, E2, C3 moody minor chord
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 260;

      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.12;

      lp.connect(droneGain);
      droneGain.connect(this.ambientGain);

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.value = f;
        osc.detune.value = (idx - 1) * 6;
        const g = ctx.createGain();
        g.gain.value = idx === 0 ? 0.35 : 0.25;
        osc.connect(g);
        g.connect(lp);
        osc.start();
      });
    }

    _scheduleThunder() {
      if (this.thunderTimer) clearTimeout(this.thunderTimer);
      this.thunderTimer = setTimeout(() => {
        if (!this.muted && this.ctx && this.ctx.state === 'running') {
          this.thunder();
        }
        this._scheduleThunder();
      }, 15000 + Math.random() * 18000);
    }

    thunder() {
      if (!this.ctx || this.muted) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const dur = 3.2;
      const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        const env = Math.sin(Math.min(1, i / (ctx.sampleRate * 0.25)) * Math.PI * 0.5) * Math.exp(-i / (ctx.sampleRate * 1.1));
        d[i] = (Math.random() * 2 - 1) * env;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(160, now);
      lp.frequency.exponentialRampToValueAtTime(48, now + dur);
      const g = ctx.createGain();
      g.gain.value = 0.22;
      src.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      src.start(now);
    }

    click() {
      if (!this.ctx || this.muted) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.055);
    }

    paper() {
      if (!this.ctx || this.muted) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.14), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2400, now);
      bp.frequency.exponentialRampToValueAtTime(900, now + 0.14);
      bp.Q.value = 1.2;
      const g = ctx.createGain();
      g.gain.value = 0.16;
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now);
    }

    discover() {
      if (!this.ctx || this.muted) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 987.77]; // C5 E5 B5 airy noir glass chime
      notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.001, now + i * 0.06);
        g.gain.linearRampToValueAtTime(0.11, now + i * 0.06 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.55);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.6);
      });
    }

    linkValid() {
      if (!this.ctx || this.muted) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const notes = [293.66, 440, 587.33]; // D4 A4 D5 crisp lock
      notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.12, now + i * 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.45);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.5);
      });
    }

    linkInvalid() {
      if (!this.ctx || this.muted) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.linearRampToValueAtTime(98, now + 0.22);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 620;
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.25);
    }

    typeTick() {
      if (!this.ctx || this.muted) return;
      const nowMs = performance.now();
      if (nowMs - this.lastTypeTime < 42) return;
      this.lastTypeTime = nowMs;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = 780 + Math.random() * 240;
      g.gain.setValueAtTime(0.018, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.025);
    }

    contradiction() {
      if (!this.ctx || this.muted) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;

      // Sub bass slam
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(135, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + 0.55);
      subG.gain.setValueAtTime(0.38, now);
      subG.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      sub.connect(subG);
      subG.connect(this.master);
      sub.start(now);
      sub.stop(now + 0.65);

      // Sharp noir brass dissonance sting
      [220, 233.08, 329.63, 440].forEach((f) => {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = f;
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(2800, now);
        lp.frequency.exponentialRampToValueAtTime(480, now + 0.9);
        g.gain.setValueAtTime(0.09, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + 1.0);
      });
    }

    ending(type) {
      if (!this.ctx || this.muted) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const chords = {
        true: [220, 261.63, 329.63, 392, 493.88],
        frame: [196, 233.08, 293.66, 369.99],
        cold: [146.83, 174.61, 207.65]
      };
      (chords[type] || chords.cold).forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type === 'true' ? 'triangle' : 'sawtooth';
        osc.frequency.value = f;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = type === 'true' ? 1800 : 750;
        g.gain.setValueAtTime(0.001, now + i * 0.12);
        g.gain.linearRampToValueAtTime(0.09, now + i * 0.12 + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.12);
        osc.stop(now + 2.7);
      });
    }
  }

  window.NoirAudio = new NoirAudio();
})();
