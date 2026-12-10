export class InstrumentEngine {
  constructor(audio) { this.audio = audio; this.current = "piano"; }
  select(name) { this.current = name; }
  noteOn(midi, velocity) { return this.audio.noteOn(midi, velocity, this.current); }
  noteOff(id) { this.audio.noteOff(id); }
}