const PPQ=480,ROW=22,BEAT=48,LOW=48,HIGH=72,NAMES=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
export class PianoRoll{
constructor(e){this.e=e;this.notes=[];this.id=1;this.selected=null;this.tool="draw";this.zoom=1;this.snap=+e.snap.value;this.length=+e.length.value;this.drag=null;this.build();this.bind();this.render()}
build(){for(let p=HIGH;p>=LOW;p--){const n=document.createElement("div");n.className="pitch-label "+(p%12===0?"c-note":"");n.textContent=NAMES[p%12]+(Math.floor(p/12)-1);this.e.labels.append(n)}
for(let b=1;b<=4;b++){const n=document.createElement("div");n.className="bar-number";n.textContent=b;this.e.ruler.append(n)}
for(let p=HIGH;p>=LOW;p--){const r=document.createElement("div");r.className="pitch-row "+(p%12===0?"c-row":[1,3,6,8,10].includes(p%12)?"black-row":"");r.dataset.pitch=p;this.e.grid.append(r)}this.width()}
bind(){this.e.grid.addEventListener("pointerdown",e=>this.down(e));this.e.grid.addEventListener("pointermove",e=>this.move(e));window.addEventListener("pointerup",()=>this.drag=null);window.addEventListener("pointercancel",()=>this.drag=null);
this.e.snap.addEventListener("change",()=>{this.snap=+this.e.snap.value;this.e.snapLabel.textContent=({0:"None",60:"1/32",120:"1/16",240:"1/8",480:"1/4"})[this.snap]});
this.e.length.addEventListener("change",()=>this.length=+this.e.length.value);
this.e.tools.forEach(b=>b.addEventListener("click",()=>this.setTool(b.dataset.tool)));
this.e.zoomIn.addEventListener("click",()=>this.setZoom(Math.min(2,this.zoom+.125)));this.e.zoomOut.addEventListener("click",()=>this.setZoom(Math.max(.5,this.zoom-.125)));
window.addEventListener("keydown",e=>{if(["Delete","Backspace"].includes(e.key)&&this.selected){this.notes=this.notes.filter(n=>n.id!==this.selected);this.selected=null;this.render()}})}
setTool(t){this.tool=t;this.e.tools.forEach(b=>b.classList.toggle("active",b.dataset.tool===t));this.e.hint.textContent=({draw:"Draw: clique na grade para criar uma nota.",paint:"Paint: arraste para inserir várias notas.",select:"Select: arraste notas para mover. Use a borda direita para redimensionar.",slice:"Slice: ferramenta de corte ainda não implementada."})[t]}
setZoom(z){this.zoom=z;this.width();this.e.zoomLabel.textContent=Math.round(z*100)+"%";this.e.zoomMeta.textContent=Math.round(z*100)+"%";this.render()}
width(){const w=BEAT*16*this.zoom;this.e.grid.style.width=w+"px";this.e.grid.parentElement.style.width=w+"px";this.e.ruler.style.width=w+"px";this.e.velocity.style.width=w+"px";this.e.ruler.style.gridTemplateColumns="repeat(4,"+(BEAT*4*this.zoom)+"px)";this.e.grid.querySelectorAll(".pitch-row").forEach(r=>r.style.backgroundSize=(12*this.zoom)+"px 100%, "+(48*this.zoom)+"px 100%")}
snapTick(t){return Math.max(0,this.snap?Math.round(t/this.snap)*this.snap:t)}
point(e){const r=this.e.grid.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;return{tick:this.snapTick(x/(BEAT*this.zoom)*PPQ),pitch:Math.max(LOW,Math.min(HIGH,HIGH-Math.floor(y/ROW)))}}
down(e){if(e.button!==0)return;const block=e.target.closest(".note-block"),pt=this.point(e);
if(block){const n=this.notes.find(x=>x.id===block.dataset.id);if(!n)return;this.selected=n.id;this.drag={type:e.target.classList.contains("resize-handle")?"resize":"move",id:n.id,x:e.clientX,y:e.clientY,start:n.start,duration:n.duration,pitch:n.pitch};this.e.grid.setPointerCapture(e.pointerId);this.render();return}
if(this.tool==="select"||this.tool==="slice")return;
const n={id:"n"+this.id++,pitch:pt.pitch,start:pt.tick,duration:this.length,velocity:100};this.notes.push(n);this.selected=n.id;this.render();
if(this.tool==="paint"){this.drag={type:"paint",id:n.id,last:pt.pitch+":"+pt.tick};this.e.grid.setPointerCapture(e.pointerId)}}
move(e){if(!this.drag)return;const d=this.drag,n=this.notes.find(x=>x.id===d.id);
if(d.type==="paint"){const p=this.point(e),key=p.pitch+":"+p.tick;if(key!==d.last){if(!this.notes.some(x=>x.pitch===p.pitch&&x.start===p.tick)){const x={id:"n"+this.id++,pitch:p.pitch,start:p.tick,duration:this.length,velocity:100};this.notes.push(x);this.selected=x.id;d.id=x.id}d.last=key;this.render()}return}
if(!n)return;const dx=(e.clientX-d.x)/(BEAT*this.zoom)*PPQ,dy=Math.round((e.clientY-d.y)/ROW);
if(d.type==="resize")n.duration=Math.max(this.snap||1,this.snapTick(d.duration+dx));else{n.start=this.snapTick(d.start+dx);n.pitch=Math.max(LOW,Math.min(HIGH,d.pitch-dy))}this.render()}
render(){this.e.grid.querySelectorAll(".note-block").forEach(x=>x.remove());this.e.velocity.innerHTML="";const px=BEAT*this.zoom/PPQ;
for(const n of this.notes){const row=this.e.grid.children[HIGH-n.pitch],b=document.createElement("div");b.className="note-block"+(n.id===this.selected?" selected":"");b.dataset.id=n.id;b.style.left=n.start*px+"px";b.style.width=Math.max(5,n.duration*px)+"px";const h=document.createElement("span");h.className="resize-handle";b.append(h);row.append(b);
const v=document.createElement("div");v.className="velocity-bar"+(n.id===this.selected?" selected":"");v.style.left=(n.start*px+2)+"px";v.style.height=Math.max(4,n.velocity*.68)+"px";this.e.velocity.append(v)}
this.e.count.textContent=this.notes.length+" NOTES"}
}