// Timbre provisório para validar o motor enquanto o banco de samples não é integrado.
// Gera um buffer decaído com harmônicos. Não substitui uma gravação real de piano.
export function createPrototypePianoBuffer(context, midiNote, duration = 3.5) {
  const sampleRate = context.sampleRate;
  const length = Math.floor(sampleRate * duration);
  const buffer = context.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  const frequency = 440 * Math.pow(2, (midiNote - 69) / 12);
  const partials = [
    [1, 1], [2, 0.48], [3, 0.22], [4, 0.12], [5, 0.07], [6, 0.035]
  ];

  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    let value = 0;

    for (const [harmonic, amplitude] of partials) {
      const decay = Math.exp(-time * (1.25 + harmonic * 0.22));
      value += Math.sin(2 * Math.PI * frequency * harmonic * time) * amplitude * decay;
    }

    const attack = Math.min(1, time / 0.004);
    data[i] = value * attack * 0.18;
  }

  return buffer;
}