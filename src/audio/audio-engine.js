export class AudioEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.wet = null;
    this.dry = null;
    this.convolver = null;
    this.active = new Map();
    this.nextId = 1;
    this.settings = { volume: .85, tuning: 440, attack: .012, decay: .18, sustainLevel: .72, release: .35, reverb: .18, velocity: 100, soft: false, sustain: false, sostenuto: false };
    this.sustained = new Set();
    this.captured = new Set();
    this.onVoiceChange = () => {};
  }

  async unlock() {
    if (!this.context) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) throw new Error("Web Audio API não disponível neste navegador.");
      this.context = new Ctx({ latencyHint: "interactive" });
      this.master = this.context.createGain();
      this.dry = this.context.createGain();
      this.wet = this.context.createGain();
      this.convolver = this.context.createConvolver();
      this.convolver.buffer = this.makeImpulse(1.8, 2.4);
      this.dry.connect(this.master);
      this.wet.connect(this.convolver);
      this.convolver.connect(this.master);
      this.master.connect(this.context.destination);
      this.applySettings();
    }
    if (this.context.state !== "running") await this.context.resume();
    return this.context;
  }

  makeImpulse(seconds, decay) {
    const length = Math.floor(this.context.sampleRate * seconds);
    const buffer = this.context.createBuffer(2, length, this.context.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
    return buffer;
  }

  applySettings() {
    if (!this.context) return;
    const now = this.context.currentTime;
    this.master.gain.setTargetAtTime(this.settings.volume, now, .015);
    this.dry.gain.setTargetAtTime(1 - this.settings.reverb * .35, now, .02);
    this.wet.gain.setTargetAtTime(this.settings.reverb, now, .02);
  }

  set(name, value) {
    if (!(name in this.settings)) return;
    this.settings[name] = value;
    if (name === "volume" || name === "reverb") this.applySettings();
  }

  frequency(midi) {
    return this.settings.tuning * Math.pow(2, (midi - 69) / 12);
  }

  async noteOn(midi, velocity = this.settings.velocity, instrument = "piano") {
    const context = await this.unlock();
    const id = this.nextId++;
    const now = context.currentTime;
    const gain = context.createGain();
    const filter = context.createBiquadFilter();
    const softFactor = this.settings.soft ? .62 : 1;
    const level = Math.max(.001, Math.min(127, velocity) / 127) * .16 * softFactor;
    const attack = this.settings.attack;
    gain.gain.setValueAtTime(.0001, now);
    const decay = this.settings.decay;
    const sustainLevel = level * this.settings.sustainLevel;
    gain.gain.linearRampToValueAtTime(level, now + attack);
    gain.gain.linearRampToValueAtTime(sustainLevel, now + attack + decay);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(this.settings.soft ? 4200 : 12000, now);
    filter.connect(gain);
    gain.connect(this.dry);
    gain.connect(this.wet);

    const nodes = [];
    const frequency = this.frequency(midi);
    if (instrument === "guitar" || instrument === "acoustic" || instrument === "bass") {
      const source = context.createBufferSource();
      source.buffer = this.makePluckBuffer(frequency, instrument === "bass" ? 1.7 : 2.6, instrument === "acoustic" ? .994 : .986);
      source.playbackRate.value = 1;
      source.connect(filter);
      source.start(now);
      nodes.push(source);
    } else {
      const partials = [[1,1],[2,.42],[3,.2],[4,.105],[5,.055],[6,.025]];
      for (const [harmonic, amplitude] of partials) {
        const osc = context.createOscillator();
        const partialGain = context.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(frequency * harmonic, now);
        partialGain.gain.value = amplitude;
        osc.connect(partialGain);
        partialGain.connect(filter);
        osc.start(now);
        nodes.push(osc, partialGain);
      }
    }

    const voice = { id, midi, gain, filter, nodes, instrument, released: false, sustained: false };
    this.active.set(id, voice);
    this.onVoiceChange(this.active.size, midi, true);
    return id;
  }

  makePluckBuffer(frequency, duration, damping) {
    const rate = Math.min(this.context.sampleRate, 22050);
    const length = Math.floor(rate * duration);
    const buffer = this.context.createBuffer(1, length, rate);
    const data = buffer.getChannelData(0);
    const period = Math.max(2, Math.round(rate / frequency));
    const ring = new Float32Array(period);
    for (let i = 0; i < period; i++) ring[i] = Math.random() * 2 - 1;
    for (let i = 0; i < length; i++) {
      const current = i % period;
      const next = (current + 1) % period;
      const value = (ring[current] + ring[next]) * .5 * damping;
      ring[current] = value;
      data[i] = value;
    }
    return buffer;
  }

  noteOff(id) {
    const voice = this.active.get(id);
    if (!voice || voice.released) return;
    if (this.settings.sustain || this.captured.has(id)) {
      voice.sustained = true;
      this.sustained.add(id);
      return;
    }
    this.releaseVoice(voice);
  }

  releaseVoice(voice) {
    if (!voice || voice.released) return;
    voice.released = true;
    const now = this.context.currentTime;
    const duration = this.settings.release;
    const param = voice.gain.gain;
    param.cancelScheduledValues(now);
    param.setValueAtTime(Math.max(.0001, param.value), now);
    param.setTargetAtTime(.0001, now, Math.max(.015, duration / 5));
    const finish = Math.max(.08, duration * 1.25);
    window.setTimeout(() => {
      for (const node of voice.nodes) {
        try { node.stop(); } catch {}
        try { node.disconnect(); } catch {}
      }
      voice.filter.disconnect();
      voice.gain.disconnect();
      this.active.delete(voice.id);
      this.sustained.delete(voice.id);
      this.captured.delete(voice.id);
      this.onVoiceChange(this.active.size, voice.midi, false);
    }, finish * 1000);
  }

  setSustain(enabled) {
    this.settings.sustain = enabled;
    if (!enabled) this.flushSustain();
  }

  flushSustain() {
    for (const id of [...this.sustained]) {
      if (!this.captured.has(id)) this.releaseVoice(this.active.get(id));
    }
  }

  setSostenuto(enabled) {
    this.settings.sostenuto = enabled;
    if (enabled) {
      for (const [id, voice] of this.active) if (!voice.released) this.captured.add(id);
    } else {
      this.captured.clear();
      if (!this.settings.sustain) this.flushSustain();
    }
  }

  releaseAll() {
    this.settings.sustain = false;
    this.settings.sostenuto = false;
    this.captured.clear();
    this.sustained.clear();
    for (const voice of this.active.values()) this.releaseVoice(voice);
  }

  get voiceCount() { return this.active.size; }
}