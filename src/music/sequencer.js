const TICKS_PER_BEAT = 480;

export class Sequencer {
  constructor({ piano, contextManager, onStateChange = () => {} }) {
    this.piano = piano;
    this.contextManager = contextManager;
    this.onStateChange = onStateChange;
    this.playing = false;
    this.stopTimer = null;
    this.runId = 0;
  }

  async play(notes, bpm = 120) {
    this.stop();
    if (!notes.length) {
      this.onStateChange("Adicione notas antes de reproduzir.");
      return;
    }

    const context = await this.contextManager.unlock();
    const tempo = Math.max(20, Math.min(300, Number(bpm) || 120));
    const secondsPerTick = 60 / tempo / TICKS_PER_BEAT;
    const startAt = context.currentTime + 0.08;
    const lastTick = Math.max(...notes.map(note => note.start + note.duration));
    const runId = ++this.runId;
    this.playing = true;
    this.onStateChange("Reproduzindo");

    for (const note of [...notes].sort((a, b) => a.start - b.start)) {
      if (!this.playing || runId !== this.runId) return;
      const noteStart = startAt + note.start * secondsPerTick;
      const noteEnd = noteStart + Math.max(0.01, note.duration * secondsPerTick);
      try {
        const voiceId = await this.piano.noteOn(note.pitch, note.velocity ?? 100, noteStart);
        if (!this.playing || runId !== this.runId) {
          this.piano.noteOffById(voiceId, context.currentTime);
          return;
        }
        this.piano.noteOffById(voiceId, noteEnd);
      } catch (error) {
        this.stop();
        this.onStateChange("Erro ao reproduzir. Verifique o áudio.");
        console.error(error);
        return;
      }
    }

    const totalMs = Math.max(0, (lastTick * secondsPerTick + 0.2) * 1000);
    this.stopTimer = window.setTimeout(() => {
      if (runId !== this.runId) return;
      this.playing = false;
      this.onStateChange("Pronto");
    }, totalMs);
  }

  stop() {
    this.runId += 1;
    this.playing = false;
    if (this.stopTimer !== null) {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
    this.piano.releaseAll();
    this.onStateChange("Pronto");
  }
}