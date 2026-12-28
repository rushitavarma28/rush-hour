// ---------------------------------------------------------------------
// Fully procedural cozy soundtrack + SFX (Web Audio). No audio files.
// ---------------------------------------------------------------------

const BPM = 70;
const BEAT = 60 / BPM;

const NOTE = {
  C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.0, A2: 110.0, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
};

const CHORDS = [
  { name: 'Fmaj7', notes: ['F3', 'A3', 'C4', 'E4'], bass: 'F2', melody: ['A4', 'C5', 'E5', 'C5'] },
  { name: 'Em7', notes: ['E3', 'G3', 'B3', 'D4'], bass: 'E2', melody: ['G4', 'B4', 'D5', 'B4'] },
  { name: 'Dm7', notes: ['D3', 'F3', 'A3', 'C4'], bass: 'D2', melody: ['F4', 'A4', 'C5', 'A4'] },
  { name: 'Cmaj7', notes: ['C3', 'E3', 'G3', 'B3'], bass: 'C2', melody: ['E4', 'G4', 'B4', 'G4'] },
];

export class AudioManager {
  constructor(settings) {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.musicTimer = null;
    this.step = 0;
    this.nextNoteTime = 0;
    this.started = false;
    this.musicOn = settings?.music ?? true;
    this.sfxOn = settings?.sfx ?? true;
    this.musicVolume = settings?.musicVolume ?? 0.55;
    this.sfxVolume = settings?.sfxVolume ?? 0.8;
    this.crackle = null;
    this.musicSuspended = false;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicOn ? this.musicVolume * 0.55 : 0;
      this.musicGain.connect(this.master);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxOn ? this.sfxVolume * 0.8 : 0;
      this.sfxGain.connect(this.master);
      this.noiseBuffer = this.makeNoiseBuffer(2.5);
      this.startMusic();
    } catch (err) {
      console.warn('[Rush Hour] Audio unavailable:', err);
    }
  }

  applySettings(settings) {
    this.musicOn = !!settings.music;
    this.sfxOn = !!settings.sfx;
    this.musicVolume = settings.musicVolume ?? 0.55;
    this.sfxVolume = settings.sfxVolume ?? 0.8;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(t);
    this.musicGain.gain.linearRampToValueAtTime(this.musicOn ? this.musicVolume * 0.55 : 0, t + 0.25);
    this.sfxGain.gain.cancelScheduledValues(t);
    this.sfxGain.gain.linearRampToValueAtTime(this.sfxOn ? this.sfxVolume * 0.8 : 0, t + 0.1);
  }

  makeNoiseBuffer(seconds) {
    const ctx = this.ctx;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    return buffer;
  }

  startMusic() {
    if (!this.ctx || this.started) return;
    this.started = true;
    this.nextNoteTime = this.ctx.currentTime + 0.15;
    // cosy vinyl crackle
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1500;
      filter.Q.value = 0.4;
      const g = this.ctx.createGain();
      g.gain.value = 0.035;
      src.connect(filter).connect(g).connect(this.musicGain);
      src.start();
      this.crackle = { src, g };
    } catch { /* audio is optional */ }
    this.musicTimer = setInterval(() => this.scheduler(), 220);
  }

  scheduler() {
    if (!this.ctx || this.musicSuspended) return;
    // After a tab-hidden pause the next note time can be in the past; jump
    // forward instead of scheduling a burst of hundreds of stale notes.
    if (this.nextNoteTime < this.ctx.currentTime) this.nextNoteTime = this.ctx.currentTime + 0.05;
    while (this.nextNoteTime < this.ctx.currentTime + 0.6) {
      this.scheduleStep(this.step, this.nextNoteTime);
      this.nextNoteTime += BEAT / 2;
      this.step += 1;
    }
  }

  scheduleStep(step, time) {
    const chord = CHORDS[Math.floor(step / 16) % CHORDS.length];
    const pos = step % 16;
    if (pos === 0) {
      // soft pads, 8 beats
      chord.notes.forEach((n, i) => this.pad(NOTE[n], time + i * 0.02, 8 * BEAT * 0.96, 0.028));
      this.bass(NOTE[chord.bass], time + 0.02, 6 * BEAT, 0.05);
    }
    if (pos === 8) {
      this.bass(NOTE[chord.bass], time, 5 * BEAT, 0.035);
    }
    // lazy melody, sparse
    if ([0, 3, 6, 10, 13].includes(pos)) {
      const note = chord.melody[(pos + Math.floor(step / 16)) % chord.melody.length];
      this.pluck(NOTE[note] * 2, time, 0.05 + (pos % 3) * 0.01);
    }
    // brushed pulse on 2 and 4
    if (pos === 4 || pos === 12) this.brush(time);
    // tiny high sparkle
    if (pos === 15 && step % 64 === 63) this.pluck(NOTE[chord.melody[2]] * 4, time, 0.022);
  }

  pad(freq, time, dur, vol) {
    const ctx = this.ctx;
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1100;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(vol, time + 0.9);
    gain.gain.setValueAtTime(vol, time + dur - 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = freq;
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = freq * 2.003;
    const g2 = ctx.createGain();
    g2.gain.value = 0.18;
    osc1.connect(gain);
    osc2.connect(g2).connect(gain);
    gain.connect(filter).connect(this.musicGain);
    osc1.start(time); osc2.start(time);
    osc1.stop(time + dur + 0.05); osc2.stop(time + dur + 0.05);
  }

  bass(freq, time, dur, vol) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(vol, time + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    osc.connect(gain).connect(filter).connect(this.musicGain);
    osc.start(time); osc.stop(time + dur + 0.05);
  }

  pluck(freq, time, vol) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(vol, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.3);
    osc.connect(gain).connect(this.musicGain);
    osc.start(time); osc.stop(time + 1.35);
  }

  brush(time) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.04, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);
    src.connect(filter).connect(gain).connect(this.musicGain);
    src.start(time); src.stop(time + 0.25);
  }

  // ------------------------------------------------------------------
  // SFX
  // ------------------------------------------------------------------
  play(name, volume = 1) {
    if (!this.ctx || !this.sfxOn) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    const t = this.ctx.currentTime;
    switch (name) {
      case 'click': this.tone(520, 0.055, 'square', 0.05 * volume, t, 300); break;
      case 'hover': this.tone(720, 0.025, 'sine', 0.018 * volume, t); break;
      case 'open': this.chime([523.25, 659.25], 0.7, 0.08 * volume); break;
      case 'close': this.chime([440, 329.63], 0.45, 0.06 * volume); break;
      case 'bell': this.bell(t, volume); break;
      case 'cash': this.cash(t, volume); break;
      case 'success': this.chime([523.25, 659.25, 783.99, 1046.5], 1.1, 0.1 * volume); break;
      case 'error': this.tone(220, 0.18, 'sawtooth', 0.07 * volume, t, 130); break;
      case 'heart': this.chime([392, 523.25], 0.8, 0.06 * volume); break;
      case 'grind': this.noise(0.75, 1800, 0.07 * volume, 'bandpass', 700); break;
      case 'brew': this.noise(1.1, 900, 0.06 * volume, 'lowpass'); this.tone(90, 0.9, 'sine', 0.03 * volume, t); break;
      case 'steam': this.noise(0.85, 3800, 0.05 * volume, 'highpass', 2600); break;
      case 'pour': this.noise(0.9, 1200, 0.05 * volume, 'bandpass', 900, 1600); break;
      case 'ice': this.ice(t, volume); break;
      case 'stir': this.noise(0.4, 1800, 0.03 * volume, 'bandpass', 1200); break;
      case 'page': this.noise(0.15, 2600, 0.035 * volume, 'highpass', 1600); break;
      case 'switch': this.noise(0.06, 1700, 0.055 * volume, 'bandpass', 900); this.tone(190, 0.07, 'square', 0.035 * volume, t, 130); break;
      case 'step': this.noise(0.08, 420, 0.028 * volume, 'lowpass'); break;
      case 'meow': this.meow(t, volume); break;
      case 'purr': this.purr(t, volume); break;
      case 'order': this.chime([587.33, 880], 0.8, 0.07 * volume); break;
      case 'tick': this.tone(1200, 0.03, 'square', 0.015 * volume, t); break;
      case 'trash': this.noise(0.25, 900, 0.05 * volume, 'lowpass'); break;
      default: this.tone(600, 0.04, 'sine', 0.03 * volume, t);
    }
  }

  tone(freq, dur, type, vol, time, endFreq) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, time + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(vol, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(gain).connect(this.sfxGain);
    osc.start(time); osc.stop(time + dur + 0.02);
  }

  noise(dur, cutoff, vol, type = 'lowpass', freq = 800, endFreq) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq || cutoff, ctx.currentTime);
    if (endFreq) filter.frequency.linearRampToValueAtTime(endFreq, ctx.currentTime + dur);
    filter.Q.value = 0.7;
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(gain).connect(this.sfxGain);
    src.start(t); src.stop(t + dur + 0.05);
  }

  chime(freqs, dur, vol) {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = ctx.createGain();
      const st = t + i * 0.045;
      g.gain.setValueAtTime(0.0001, st);
      g.gain.exponentialRampToValueAtTime(vol, st + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, st + dur * 0.55);
      osc.connect(g).connect(this.sfxGain);
      osc.start(st); osc.stop(st + dur);
    });
  }

  bell(t, volume = 1) {
    const ctx = this.ctx;
    [880, 1320, 1760].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t + i * 0.01);
      g.gain.exponentialRampToValueAtTime((0.055 - i * 0.015) * volume, t + 0.02 + i * 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(g).connect(this.sfxGain);
      osc.start(t); osc.stop(t + 1);
    });
  }

  cash(t, volume = 1) {
    const ctx = this.ctx;
    [1046.5, 1318.5, 1568].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const g = ctx.createGain();
      const st = t + i * 0.06;
      g.gain.setValueAtTime(0.0001, st);
      g.gain.exponentialRampToValueAtTime(0.055 * volume, st + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.5);
      osc.connect(g).connect(this.sfxGain);
      osc.start(st); osc.stop(st + 0.55);
    });
  }

  ice(t, volume = 1) {
    for (let i = 0; i < 3; i++) {
      const f = 2400 + i * 700 + Math.random() * 300;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      const st = t + i * 0.07;
      g.gain.setValueAtTime(0.0001, st);
      g.gain.exponentialRampToValueAtTime(0.03 * volume, st + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.15);
      osc.connect(g).connect(this.sfxGain);
      osc.start(st); osc.stop(st + 0.2);
    }
  }

  meow(t, volume = 1) {
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(500, t);
    osc.frequency.linearRampToValueAtTime(760, t + 0.12);
    osc.frequency.linearRampToValueAtTime(420, t + 0.42);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05 * volume, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    osc.connect(g).connect(this.sfxGain);
    osc.start(t); osc.stop(t + 0.5);
  }

  purr(t, volume = 1) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.035 * volume, t + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    src.connect(filter).connect(g).connect(this.sfxGain);
    src.start(t); src.stop(t + 1.3);
  }

  suspendMusic() {
    this.musicSuspended = true;
  }

  resumeMusic() {
    this.musicSuspended = false;
  }
}
