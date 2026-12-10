export class SampleLoader {
  constructor(audioContextManager) {
    this.audioContextManager = audioContextManager;
    this.cache = new Map();
  }

  async load(url) {
    const cached = this.cache.get(url);
    if (cached) return cached;

    const context = await this.audioContextManager.unlock();
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Falha ao carregar sample: ${response.status} ${response.statusText}`);

    const buffer = await response.arrayBuffer();
    const audioBuffer = await context.decodeAudioData(buffer);
    this.cache.set(url, audioBuffer);
    return audioBuffer;
  }

  get(url) {
    return this.cache.get(url) ?? null;
  }

  clear() {
    this.cache.clear();
  }
}