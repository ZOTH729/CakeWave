export class PianoVoice {
  constructor({ context, destination, buffer, velocity, startTime = context.currentTime, releaseSeconds = 0.22, onEnded }) {
    this.context = context;
    this.source = context.createBufferSource();
    this.gain = context.createGain();
    this.velocity = Math.max(1, Math.min(127, velocity)) / 127;
    this.startTime = startTime;
    this.releaseSeconds = releaseSeconds;
    this.released = false;
    this.ended = false;
    this.onEnded = onEnded;

    this.source.buffer = buffer;
    this.gain.gain.setValueAtTime(0, startTime);
    this.gain.gain.linearRampToValueAtTime(this.velocity * 0.82, startTime + 0.008);
    this.source.connect(this.gain);
    this.gain.connect(destination);
    this.source.onended = () => this.dispose();
  }

  start(when = this.startTime) {
    this.source.start(when);
  }

  release(when = this.context.currentTime, force = false) {
    if (this.ended || (this.released && !force)) return;
    this.released = true;
    const requestedTime = Math.max(this.context.currentTime, when);
    if (requestedTime < this.startTime) {
      this.gain.gain.cancelScheduledValues(requestedTime);
      this.gain.gain.setValueAtTime(0, requestedTime);
      this.source.stop(requestedTime);
      return;
    }
    const now = Math.max(requestedTime, this.startTime + 0.008);
    const gain = this.gain.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(this.velocity * 0.82, now);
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