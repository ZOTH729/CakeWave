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

  async noteOn(pitch, velocity = 100, when) {
    const context = await this.contextManager.unlock();
    const startTime = Math.max(context.currentTime, when ?? context.currentTime);
    const buffer = this.getBuffer(pitch, context);
    const id = this.nextId++;

    if (this.voices.size >= this.maxVoices) {
      const oldest = this.voices.values().next().value;
      oldest?.release(context.currentTime);
    }

    const voice = new PianoVoice({
      context,
      destination: this.contextManager.destination,
      buffer,
      velocity,
      startTime,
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
    voice.start(startTime);
    this.onChange(this.voices.size);
    return id;
  }

  noteOff(pitch, when) {
    const held = this.heldByPitch.get(pitch);
    if (!held?.length) return;
    const id = held.shift();
    if (!held.length) this.heldByPitch.delete(pitch);
    this.voices.get(id)?.release(when);
  }

  noteOffById(id, when) {
    for (const [pitch, held] of this.heldByPitch) {
      const index = held.indexOf(id);
      if (index !== -1) {
        held.splice(index, 1);
        if (!held.length) this.heldByPitch.delete(pitch);
        break;
      }
    }
    this.voices.get(id)?.release(when);
  }

  releaseAll() {
    const now = this.contextManager.context?.currentTime ?? 0;
    for (const voice of this.voices.values()) voice.release(now, true);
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