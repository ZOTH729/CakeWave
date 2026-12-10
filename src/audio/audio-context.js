export class AudioContextManager {
  constructor() {
    this.context = null;
  }

  async unlock() {
    if (!this.context) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) throw new Error("Este navegador não oferece suporte à Web Audio API.");
      this.context = new Context({ latencyHint: "interactive" });
    }

    if (this.context.state !== "running") {
      await this.context.resume();
    }

    return this.context;
  }

  get currentTime() {
    if (!this.context) throw new Error("AudioContext ainda não foi inicializado.");
    return this.context.currentTime;
  }

  get destination() {
    if (!this.context) throw new Error("AudioContext ainda não foi inicializado.");
    return this.context.destination;
  }
}