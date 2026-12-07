// audio.js — a whole soundscape from oscillators and noise.
//
// One job: sound, with zero audio files. Waves and wind are filtered
// noise on slow LFOs; the gull, horn, match strike, purr, and clicks are
// small synth recipes. Everything is guarded: without WebAudio the game
// simply stays silent and plays on.

export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientOn = false;
  }

  /** Create/resume the context. Call from a user gesture. */
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      if (!this.ambientOn) { this.startAmbient(); this.ambientOn = true; }
    } catch { /* silence is acceptable */ }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  noiseBuffer() {
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  startAmbient() {
    const ctx = this.ctx;
    // Waves: lowpassed noise swelling slowly.
    const waveSrc = ctx.createBufferSource();
    waveSrc.buffer = this.noiseBuffer(); waveSrc.loop = true;
    const waveFilter = ctx.createBiquadFilter();
    waveFilter.type = 'lowpass'; waveFilter.frequency.value = 420;
    const waveGain = ctx.createGain(); waveGain.gain.value = 0.10;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.06;
    lfo.connect(lfoGain); lfoGain.connect(waveGain.gain);
    waveSrc.connect(waveFilter); waveFilter.connect(waveGain); waveGain.connect(this.master);
    waveSrc.start(); lfo.start();
    // Wind: bandpassed noise, thinner and higher.
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = this.noiseBuffer(); windSrc.loop = true;
    windSrc.playbackRate.value = 0.7;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass'; windFilter.frequency.value = 900; windFilter.Q.value = 0.6;
    const windGain = ctx.createGain(); windGain.gain.value = 0.035;
    const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.05;
    const lfo2Gain = ctx.createGain(); lfo2Gain.gain.value = 0.02;
    lfo2.connect(lfo2Gain); lfo2Gain.connect(windGain.gain);
    windSrc.connect(windFilter); windFilter.connect(windGain); windGain.connect(this.master);
    windSrc.start(); lfo2.start();
  }

  tone(freq, dur, { type = 'sine', gain = 0.15, slide = null, delay = 0 } = {}) {
    if (!this.ctx || this.muted) return;
    try {
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      osc.type = type; osc.frequency.setValueAtTime(freq, t);
      if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g); g.connect(this.master);
      osc.start(t); osc.stop(t + dur + 0.05);
    } catch { /* ignore */ }
  }

  burst(dur, { freq = 2000, gain = 0.12, type = 'highpass', delay = 0 } = {}) {
    if (!this.ctx || this.muted) return;
    try {
      const t = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer();
      const f = this.ctx.createBiquadFilter();
      f.type = type; f.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(f); f.connect(g); g.connect(this.master);
      src.start(t); src.stop(t + dur + 0.05);
    } catch { /* ignore */ }
  }

  play(name) {
    if (!this.ctx || this.muted) return;
    switch (name) {
      case 'select': this.tone(660, 0.07, { gain: 0.06 }); break;
      case 'take': this.tone(523, 0.1, { gain: 0.08 }); this.tone(784, 0.12, { gain: 0.08, delay: 0.07 }); break;
      case 'unlock': this.tone(392, 0.08, { type: 'square', gain: 0.05 }); this.tone(587, 0.14, { gain: 0.07, delay: 0.08 }); break;
      case 'locked': this.tone(180, 0.12, { type: 'square', gain: 0.06 }); break;
      case 'creak': this.tone(140, 0.3, { type: 'sawtooth', gain: 0.03, slide: 90 }); break;
      case 'lift': this.burst(0.15, { freq: 800, type: 'bandpass', gain: 0.08 }); break;
      case 'page': this.burst(0.12, { freq: 2500, gain: 0.06 }); break;
      case 'radio': this.burst(0.35, { freq: 1200, type: 'bandpass', gain: 0.07 }); break;
      case 'pour': this.burst(0.5, { freq: 600, type: 'lowpass', gain: 0.1 }); break;
      case 'polish': this.burst(0.3, { freq: 3000, gain: 0.05 }); this.burst(0.3, { freq: 3200, gain: 0.04, delay: 0.25 }); break;
      case 'strike': this.burst(0.08, { freq: 3500, gain: 0.14 }); break;
      case 'ignite': this.burst(0.1, { freq: 3500, gain: 0.14 }); this.tone(98, 1.2, { gain: 0.05, delay: 0.1 }); this.tone(523, 0.5, { gain: 0.05, delay: 0.15 }); this.tone(784, 0.7, { gain: 0.05, delay: 0.3 }); break;
      case 'purr': for (let i = 0; i < 5; i++) this.tone(55, 0.16, { type: 'triangle', gain: 0.12, delay: i * 0.2 }); break;
      case 'gull': this.tone(1400, 0.35, { type: 'sawtooth', gain: 0.04, slide: 800 }); this.tone(1300, 0.3, { type: 'sawtooth', gain: 0.03, slide: 750, delay: 0.4 }); break;
      case 'horn': this.tone(110, 1.4, { type: 'sawtooth', gain: 0.09 }); this.tone(165, 1.4, { type: 'sawtooth', gain: 0.05 }); this.tone(110, 1.2, { type: 'sawtooth', gain: 0.09, delay: 1.7 }); break;
      case 'steps': this.burst(0.06, { freq: 500, type: 'lowpass', gain: 0.08 }); this.burst(0.06, { freq: 500, type: 'lowpass', gain: 0.07, delay: 0.16 }); break;
      case 'flag': this.burst(0.22, { freq: 900, type: 'bandpass', gain: 0.07 }); this.burst(0.18, { freq: 1100, type: 'bandpass', gain: 0.05, delay: 0.12 }); break;
      case 'flash': this.tone(1175, 0.16, { gain: 0.1 }); this.tone(1760, 0.3, { gain: 0.08, delay: 0.09 }); break;
      case 'miss': this.tone(220, 0.28, { type: 'triangle', gain: 0.08, slide: 160 }); break;
      default: break;
    }
  }
}
