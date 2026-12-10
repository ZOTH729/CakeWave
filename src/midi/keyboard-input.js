const KEY_NOTES = [
  ["KeyA",0],["KeyW",1],["KeyS",2],["KeyE",3],["KeyD",4],
  ["KeyF",5],["KeyT",6],["KeyG",7],["KeyY",8],["KeyH",9],
  ["KeyU",10],["KeyJ",11],["KeyK",12]
];

export class KeyboardInput {
  constructor({ onNoteOn, onNoteOff, onOctave, onSustain }) {
    this.onNoteOn = onNoteOn;
    this.onNoteOff = onNoteOff;
    this.onOctave = onOctave;
    this.onSustain = onSustain;
    this.held = new Map();
    this.octave = 4;
    this.bind();
  }

  bind() {
    window.addEventListener("keydown", event => {
      if (this.isTyping()) return;
      if (event.code === "KeyZ" && !event.repeat) { this.onOctave(-1); return; }
      if (event.code === "KeyX" && !event.repeat) { this.onOctave(1); return; }
      if (event.code === "Space") { event.preventDefault(); if (!event.repeat) this.onSustain(true); return; }
      const entry = KEY_NOTES.find(([code]) => code === event.code);
      if (!entry || event.repeat || this.held.has(event.code) || event.ctrlKey || event.altKey || event.metaKey) return;
      event.preventDefault();
      const midi = (this.octave + 1) * 12 + entry[1];
      const id = this.onNoteOn(midi);
      this.held.set(event.code, { midi, id });
    });

    window.addEventListener("keyup", event => {
      if (event.code === "Space") { this.onSustain(false); return; }
      const held = this.held.get(event.code);
      if (!held) return;
      this.onNoteOff(held.id);
      this.held.delete(event.code);
    });

    window.addEventListener("blur", () => this.releaseAll());
  }

  isTyping() {
    const el = document.activeElement;
    return el && (["INPUT","SELECT","TEXTAREA"].includes(el.tagName) || el.isContentEditable);
  }

  releaseAll() {
    for (const {id} of this.held.values()) this.onNoteOff(id);
    this.held.clear();
    this.onSustain(false);
  }

  setOctave(value) { this.octave = Math.max(0, Math.min(7, value)); }
}