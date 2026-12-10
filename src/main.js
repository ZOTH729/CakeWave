import { AudioContextManager } from "./audio/audio-context.js";
import { Piano } from "./instruments/piano/piano.js";
import { PianoRoll } from "./piano-roll/piano-roll.js";
import { Sequencer } from "./music/sequencer.js";

const status=document.querySelector("#audio-status"),voiceCount=document.querySelector("#voice-count"),keyboard=document.querySelector("#keyboard");
const manager=new AudioContextManager();
const piano=new Piano(manager,count=>voiceCount.textContent=String(count));
const sequencer=new Sequencer({piano,contextManager:manager,onStateChange:value=>status.textContent=value});
const defs=[["C4",0,"white","KeyA"],["C♯",1,"black","KeyW"],["D4",2,"white","KeyS"],["D♯",3,"black","KeyE"],["E4",4,"white","KeyD"],["F4",5,"white","KeyF"],["F♯",6,"black","KeyT"],["G4",7,"white","KeyG"],["G♯",8,"black","KeyY"],["A4",9,"white","KeyH"],["A♯",10,"black","KeyU"],["B4",11,"white","KeyJ"],["C5",12,"white","KeyK"]];
const pointers=new Map(),physical=new Set();
function createKey(d){const b=document.createElement("button");b.type="button";b.className="key "+d[2];b.dataset.pitch=String(60+d[1]);b.dataset.code=d[3];const s=document.createElement("span");s.className="key-label";s.textContent=d[0];b.append(s);return b}
const whites=defs.filter(d=>d[2]==="white");whites.forEach(d=>keyboard.append(createKey(d)));
defs.filter(d=>d[2]==="black").forEach(d=>{const b=createKey(d);b.style.left=((Math.floor(d[1]/2)+.68)/whites.length*100)+"%";keyboard.append(b)});
async function on(p,key,held){try{await piano.noteOn(p,100);if(!held()){piano.noteOff(p);return}key?.classList.add("active");status.textContent="Áudio ativo"}catch(e){status.textContent="Falha no áudio";console.error(e)}}
function off(p,key){piano.noteOff(p);key?.classList.remove("active")}
keyboard.addEventListener("pointerdown",e=>{const k=e.target.closest(".key");if(!k)return;e.preventDefault();k.setPointerCapture(e.pointerId);const p=+k.dataset.pitch;pointers.set(e.pointerId,{p,k});on(p,k,()=>pointers.has(e.pointerId))});
function release(e){const a=pointers.get(e.pointerId);if(!a)return;off(a.p,a.k);pointers.delete(e.pointerId)}
["pointerup","pointercancel","lostpointercapture"].forEach(type=>keyboard.addEventListener(type,release));
const byCode=new Map(defs.map(d=>[d[3],d]));
window.addEventListener("keydown",e=>{const d=byCode.get(e.code);if(!d||e.repeat||physical.has(e.code)||e.ctrlKey||e.altKey||e.metaKey)return;physical.add(e.code);on(60+d[1],keyboard.querySelector('[data-code="'+e.code+'"]'),()=>physical.has(e.code))});
window.addEventListener("keyup",e=>{const d=byCode.get(e.code);if(!d||!physical.has(e.code))return;physical.delete(e.code);off(60+d[1],keyboard.querySelector('[data-code="'+e.code+'"]'))});
window.addEventListener("blur",()=>{physical.clear();pointers.clear();piano.releaseAll();keyboard.querySelectorAll(".active").forEach(k=>k.classList.remove("active"))});
const roll=new PianoRoll({labels:document.querySelector("#pitch-labels"),ruler:document.querySelector("#bar-ruler"),grid:document.querySelector("#note-grid"),velocity:document.querySelector("#velocity-content"),count:document.querySelector("#note-count"),snap:document.querySelector("#snap"),length:document.querySelector("#note-length"),snapLabel:document.querySelector("#snap-label"),zoomLabel:document.querySelector("#zoom-label"),zoomMeta:document.querySelector("#zoom-meta"),zoomIn:document.querySelector("#zoom-in"),zoomOut:document.querySelector("#zoom-out")});
document.querySelector("#play-button").addEventListener("click",()=>sequencer.play(roll.notes,document.querySelector("#bpm").value));
document.querySelector("#stop-button").addEventListener("click",()=>sequencer.stop());
window.addEventListener("keydown",e=>{if(e.code==="Space"&&!["INPUT","SELECT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();sequencer.playing?sequencer.stop():sequencer.play(roll.notes,document.querySelector("#bpm").value)}});
