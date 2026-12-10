import { VoiceManager } from "../../audio/voice-manager.js";
import { createPrototypePianoBuffer } from "../../audio/piano-tone.js";

export class Piano {
  constructor(contextManager, onVoiceChange) {
    this.contextManager = contextManager;
    this.bufferCache = new Map();
    this.voices = new VoiceManager({
      contextManager,
      getBuffer: (pitch, context) => this.getBuffer(pitch, context),
      maxVoices: 32,
      onChange: onVoiceChange
    });
  }

  getBuffer(pitch, context) {
    if (!this.bufferCache.has(pitch)) {
      this.bufferCache.set(pitch, createPrototypePianoBuffer(context, pitch));
    }
    return this.bufferCache.get(pitch);
  }

  noteOn(pitch, velocity = 100, when) {
    return this.voices.noteOn(pitch, velocity, when);
  }

  noteOff(pitch, when) {
    this.voices.noteOff(pitch, when);
  }

  noteOffById(id, when) {
    this.voices.noteOffById(id, when);
  }

  releaseAll() {
    this.voices.releaseAll();
  }
}