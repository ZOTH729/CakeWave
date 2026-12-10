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

  async noteOn(pitch, velocity = 100) {
    return this.voices.noteOn(pitch, velocity);
  }

  noteOff(pitch) {
    this.voices.noteOff(pitch);
  }

  releaseAll() {
    this.voices.releaseAll();
  }
}