import { PianoVoice } from "./piano-voice.js";

export class VoiceManager {
  constructor({ contextManager, getBuffer, maxVoices = 32, onChange = () => {} }) {
    this.contextManager = contextManager;
    this.getBuffer = getBuffer;
    this.maxVoices = maxVoices;
    this.onChange = onChange;
    this.voices = new Map();
    this.heldByPitch = new Map();
    this.nextId = 1;
  }

  async noteOn(pitch, velocity = 100) {
    const context = await this.contextManager.unlock();
    const buffer = this.getBuffer(pitch, context);
    const id = this.nextId++;

    if (this.voices.size >= this.maxVoices) {
      const oldest = this.voices.values().next().value;
      oldest?.release();
    }

    let voice;
    voice = new PianoVoice({
      context,
      destination: this.contextManager.destination,
      buffer,
      velocity,
      onEnded: () => {
        this.voices.delete(id);
        this.removeHeldReference(pitch, id);
        this.onChange(this.voices.size);
      }
    });

    this.voices.set(id, voice);
    const held = this.heldByPitch.get(pitch) ?? [];
    held.push(id);
    this.heldByPitch.set(pitch, held);
    voice.start();
    this.onChange(this.voices.size);
    return id;
  }

  noteOff(pitch) {
    const held = this.heldByPitch.get(pitch);
    if (!held?.length) return;

    const id = held.shift();
    if (held.length === 0) this.heldByPitch.delete(pitch);
    const voice = this.voices.get(id);
    voice?.release();
  }

  releaseAll() {
    for (const voice of this.voices.values()) voice.release();
    this.heldByPitch.clear();
  }

  removeHeldReference(pitch, id) {
    const held = this.heldByPitch.get(pitch);
    if (!held) return;
    const remaining = held.filter(voiceId => voiceId !== id);
    if (remaining.length) this.heldByPitch.set(pitch, remaining);
    else this.heldByPitch.delete(pitch);
  }
}