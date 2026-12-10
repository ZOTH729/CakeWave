import { AudioContextManager } from "./audio/audio-context.js";
import { Piano } from "./instruments/piano/piano.js";

const status = document.querySelector("#audio-status");
const voiceCount = document.querySelector("#voice-count");
const keyboardElement = document.querySelector("#keyboard");
const contextManager = new AudioContextManager();
const piano = new Piano(contextManager, count => {
  voiceCount.textContent = String(count);
});

const firstMidiNote = 60;
const keyDefinitions = [
  { semitone: 0, type: "white", label: "C4", code: "KeyA" },
  { semitone: 1, type: "black", label: "C♯", code: "KeyW" },
  { semitone: 2, type: "white", label: "D4", code: "KeyS" },
  { semitone: 3, type: "black", label: "D♯", code: "KeyE" },
  { semitone: 4, type: "white", label: "E4", code: "KeyD" },
  { semitone: 5, type: "white", label: "F4", code: "KeyF" },
  { semitone: 6, type: "black", label: "F♯", code: "KeyT" },
  { semitone: 7, type: "white", label: "G4", code: "KeyG" },
  { semitone: 8, type: "black", label: "G♯", code: "KeyY" },
  { semitone: 9, type: "white", label: "A4", code: "KeyH" },
  { semitone: 10, type: "black", label: "A♯", code: "KeyU" },
  { semitone: 11, type: "white", label: "B4", code: "KeyJ" },
  { semitone: 12, type: "white", label: "C5", code: "KeyK" }
];

const activePointers = new Map();
const activePhysicalKeys = new Set();

function createKeyboard() {
  const whiteDefinitions = keyDefinitions.filter(def => def.type === "white");
  const blackDefinitions = keyDefinitions.filter(def => def.type === "black");

  for (const definition of whiteDefinitions) {
    const key = createKey(definition);
    keyboardElement.append(key);
  }

  for (const definition of blackDefinitions) {
    const key = createKey(definition);
    const whiteIndex = Math.floor(definition.semitone / 2);
    key.style.left = `${((whiteIndex + 0.68) / whiteDefinitions.length) * 100}%`;
    keyboardElement.append(key);
  }
}

function createKey(definition) {
  const key = document.createElement("button");
  key.type = "button";
  key.className = `key ${definition.type}`;
  key.dataset.pitch = String(firstMidiNote + definition.semitone);
  key.dataset.code = definition.code;
  key.setAttribute("aria-label", definition.label);
  const label = document.createElement("span");
  label.className = "key-label";
  label.textContent = definition.label;
  key.append(label);
  return key;
}

async function startNote(pitch, keyElement, stillHeld) {
  try {
    await piano.noteOn(pitch, 100);
    if (!stillHeld()) {
      piano.noteOff(pitch);
      return;
    }
    keyElement?.classList.add("active");
    status.textContent = "Motor de áudio ativo";
  } catch (error) {
    status.textContent = "Falha ao iniciar áudio";
    console.error(error);
  }
}

function stopNote(pitch, keyElement) {
  piano.noteOff(pitch);
  keyElement?.classList.remove("active");
}

keyboardElement.addEventListener("pointerdown", event => {
  const key = event.target.closest(".key");
  if (!key) return;
  event.preventDefault();
  key.setPointerCapture(event.pointerId);
  const pitch = Number(key.dataset.pitch);
  activePointers.set(event.pointerId, { pitch, key });
  startNote(pitch, key, () => activePointers.has(event.pointerId));
});

function releasePointer(event) {
  const active = activePointers.get(event.pointerId);
  if (!active) return;
  stopNote(active.pitch, active.key);
  activePointers.delete(event.pointerId);
}

keyboardElement.addEventListener("pointerup", releasePointer);
keyboardElement.addEventListener("pointercancel", releasePointer);
keyboardElement.addEventListener("lostpointercapture", releasePointer);

const keyByCode = new Map(keyDefinitions.map(def => [def.code, def]));
window.addEventListener("keydown", event => {
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
  const definition = keyByCode.get(event.code);
  if (!definition || activePhysicalKeys.has(event.code)) return;
  activePhysicalKeys.add(event.code);
  const key = keyboardElement.querySelector(`[data-code="${event.code}"]`);
  startNote(firstMidiNote + definition.semitone, key, () => activePhysicalKeys.has(event.code));
});

window.addEventListener("keyup", event => {
  const definition = keyByCode.get(event.code);
  if (!definition || !activePhysicalKeys.has(event.code)) return;
  activePhysicalKeys.delete(event.code);
  const key = keyboardElement.querySelector(`[data-code="${event.code}"]`);
  stopNote(firstMidiNote + definition.semitone, key);
});

window.addEventListener("blur", () => {
  activePhysicalKeys.clear();
  activePointers.clear();
  piano.releaseAll();
  keyboardElement.querySelectorAll(".key.active").forEach(key => key.classList.remove("active"));
});

createKeyboard();