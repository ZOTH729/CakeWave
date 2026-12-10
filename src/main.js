import { AudioEngine } from "./audio/audio-engine.js";
import { InstrumentEngine } from "./instruments/instrument-engine.js";
import { KeyboardInput } from "./midi/keyboard-input.js";
import { PianoKeyboard } from "./piano/piano-keyboard.js";

const $ = selector => document.querySelector(selector);
const audio = new AudioEngine();
const instrument = new InstrumentEngine(audio);
const status = $("#audio-status");
const voiceCount = $("#voice-count");
const activeNote = $("#active-note");
const activeByPitch = new Map();

const keyboard = new PianoKeyboard($("#keyboard"), $("#keyboard-viewport"), {
  onNoteOn: midi => startNote(midi),
  onNoteOff: id => instrument.noteOff(id)
});

function startNote(midi) {
  const velocity = Number($("#velocity").value);
  return instrument.noteOn(midi, velocity);
}

function noteName(midi) {
  const names = ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
  return names[midi % 12] + (Math.floor(midi / 12) - 1);
}

audio.onVoiceChange = (count, midi, started) => {
  const pitchCount = activeByPitch.get(midi) || 0;
  const next = started ? pitchCount + 1 : Math.max(0, pitchCount - 1);
  if (next) activeByPitch.set(midi, next);
  else activeByPitch.delete(midi);
  keyboard.setActive(midi, next > 0);
  voiceCount.textContent = count + (count === 1 ? " VOICE" : " VOICES");
  activeNote.textContent = activeByPitch.size ? [...activeByPitch.keys()].map(noteName).join(" · ") : "Nenhuma nota pressionada";
  if (started) status.textContent = "Áudio ativo";
};

const physical = new KeyboardInput({
  onNoteOn: midi => startNote(midi),
  onNoteOff: id => instrument.noteOff(id),
  onOctave: direction => changeOctave(direction),
  onSustain: enabled => setPedal("sustain", enabled)
});

function changeOctave(direction) {
  physical.setOctave(physical.octave + direction);
  updateOctaveLabel();
}

function updateOctaveLabel() {
  const octave = physical.octave;
  $("#octave-label").textContent = "C" + octave + " – C" + (octave + 1);
}

function setPedal(name, enabled) {
  if (name === "sustain") audio.setSustain(enabled);
  if (name === "sostenuto") audio.setSostenuto(enabled);
  if (name === "soft") audio.set("soft", enabled);
  $("#" + name)?.setAttribute("aria-pressed", String(enabled));
}

const controls = {
  volume: ["volume-value", value => value + "%", value => audio.set("volume", Number(value) / 100)],
  velocity: ["velocity-value", value => value, value => audio.set("velocity", Number(value))],
  tuning: ["tuning-value", value => value + " Hz", value => audio.set("tuning", Number(value))],
  attack: ["attack-value", value => value + " ms", value => audio.set("attack", Number(value) / 1000)],
  decay: ["decay-value", value => value + " ms", value => audio.set("decay", Number(value) / 1000)],
  "sustain-level": ["sustain-value", value => value + "%", value => audio.set("sustainLevel", Number(value) / 100)],
  release: ["release-value", value => value + " ms", value => audio.set("release", Number(value) / 1000)],
  reverb: ["reverb-value", value => value + "%", value => audio.set("reverb", Number(value) / 100)]
};

for (const [id, [output, format, apply]] of Object.entries(controls)) {
  const input = $("#" + id);
  const update = () => {
    const value = input.value;
    $("#" + output).textContent = format(value);
    apply(value);
  };
  input.addEventListener("input", update);
  update();
}

$("#octave-down").addEventListener("click", () => changeOctave(-1));
$("#octave-up").addEventListener("click", () => changeOctave(1));
$("#sustain").addEventListener("click", () => setPedal("sustain", $("#sustain").getAttribute("aria-pressed") !== "true"));
$("#soft").addEventListener("click", () => setPedal("soft", $("#soft").getAttribute("aria-pressed") !== "true"));
$("#sostenuto").addEventListener("click", () => setPedal("sostenuto", $("#sostenuto").getAttribute("aria-pressed") !== "true"));

const instrumentDetails = {
  piano: ["Grand Piano","Acoustic · Additive piano synthesis"],
  guitar: ["Electric Guitar","Plucked string · Karplus–Strong synthesis"],
  acoustic: ["Acoustic Guitar","Plucked string · Karplus–Strong synthesis"],
  bass: ["Electric Bass","Low string · Karplus–Strong synthesis"]
};
$("#instrument-select").addEventListener("change", event => {
  const name = event.target.value;
  instrument.select(name);
  $("#instrument-title").textContent = instrumentDetails[name][0];
  $("#instrument-subtitle").textContent = instrumentDetails[name][1];
  status.textContent = "Instrumento alterado";
});

window.addEventListener("blur", () => {
  audio.releaseAll();
  $("#keyboard").querySelectorAll(".active").forEach(key => key.classList.remove("active"));
  activeByPitch.clear();
  activeNote.textContent = "Nenhuma nota pressionada";
});
updateOctaveLabel();