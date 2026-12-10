const BLACK = new Set([1,3,6,8,10]);
const NAMES = ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];

export class PianoKeyboard {
  constructor(element, viewport, {onNoteOn,onNoteOff}) {
    this.element = element;
    this.viewport = viewport;
    this.onNoteOn = onNoteOn;
    this.onNoteOff = onNoteOff;
    this.pointerVoices = new Map();
    this.render();
    this.bind();
    requestAnimationFrame(() => this.centerC4());
  }

  render() {
    const whitePositions = new Map();
    let whiteIndex = 0;
    for (let midi = 21; midi <= 108; midi++) {
      if (!BLACK.has(midi % 12)) whitePositions.set(midi, whiteIndex++);
    }
    this.element.style.width = (whiteIndex * this.whiteWidth()) + "px";
    for (let midi = 21; midi <= 108; midi++) {
      const black = BLACK.has(midi % 12);
      const key = document.createElement("button");
      key.type = "button";
      key.className = "key " + (black ? "black" : "white");
      key.dataset.midi = midi;
      key.setAttribute("aria-label", NAMES[midi % 12] + (Math.floor(midi / 12) - 1));
      if (!black) {
        key.style.left = (whitePositions.get(midi) * this.whiteWidth()) + "px";
        if (midi % 12 === 0) key.classList.add("root");
      } else {
        const previousWhite = [...whitePositions.keys()].filter(n => n < midi).at(-1);
        key.style.left = ((whitePositions.get(previousWhite) + 1) * this.whiteWidth()) + "px";
      }
      const label = document.createElement("span");
      label.className = "key-label";
      label.textContent = midi % 12 === 0 ? NAMES[0] + (Math.floor(midi / 12) - 1) : "";
      key.append(label);
      this.element.append(key);
    }
  }

  whiteWidth() { return window.matchMedia("(max-width:720px)").matches ? 29 : 34; }

  bind() {
    this.element.addEventListener("pointerdown", async event => {
      const key = event.target.closest(".key");
      if (!key) return;
      event.preventDefault();
      const token = {id:null, key, released:false};
      this.pointerVoices.set(event.pointerId, token);
      key.setPointerCapture(event.pointerId);
      try {
        const id = await this.onNoteOn(Number(key.dataset.midi));
        token.id = id;
        if (token.released) this.onNoteOff(id);
      } catch (error) {
        this.pointerVoices.delete(event.pointerId);
        console.error(error);
      }
    });

    const release = event => {
      const token = this.pointerVoices.get(event.pointerId);
      if (!token) return;
      this.pointerVoices.delete(event.pointerId);
      if (token.id !== null) this.onNoteOff(token.id);
      else token.released = true;
    };
    ["pointerup","pointercancel","lostpointercapture"].forEach(type => this.element.addEventListener(type, release));
  }

  centerC4() {
    const target = this.element.querySelector('[data-midi="60"]');
    if (target) this.viewport.scrollLeft = Math.max(0, target.offsetLeft - this.viewport.clientWidth / 2);
  }

  setActive(midi, active) {
    this.element.querySelector('[data-midi="' + midi + '"]')?.classList.toggle("active", active);
  }

  scrollOctave(direction) {
    const amount = this.whiteWidth() * 7;
    this.viewport.scrollBy({left: direction * amount, behavior:"smooth"});
  }
}