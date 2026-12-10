export class PianoVoice {
  constructor({ context, destination, buffer, velocity, releaseSeconds = 0.22, onEnded }) {
    this.context = context;
    this.source = context.createBufferSource();
    this.gain = context.createGain();
    this.velocity = Math.max(1, Math.min(127, velocity)) / 127;
    this.releaseSeconds = releaseSeconds;
    this.released = false;
    this.ended = false;
    this.onEnded = onEnded;

    this.source.buffer = buffer;
    this.gain.gain.setValueAtTime(0, context.currentTime);
    this.gain.gain.linearRampToValueAtTime(this.velocity * 0.82, context.currentTime + 0.008);
    this.source.connect(this.gain);
    this.gain.connect(destination);
    this.source.onended = () => this.dispose();
  }

  start(when = this.context.currentTime) {
    this.source.start(when);
  }

  release(when = this.context.currentTime) {
    if (this.released || this.ended) return;
    this.released = true;

    const now = Math.max(this.context.currentTime, when);
    const gain = this.gain.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(0.0001, gain.value), now);
    gain.linearRampToValueAtTime(0.0001, now + this.releaseSeconds);
    this.source.stop(now + this.releaseSeconds + 0.015);
  }

  dispose() {
    if (this.ended) return;
    this.ended = true;
    this.source.onended = null;
    this.source.disconnect();
    this.gain.disconnect();
    this.onEnded?.();
  }
}