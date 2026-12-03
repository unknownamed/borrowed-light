import { nights, available, solve } from "./engine.js";
const get = id => document.getElementById(id);
let index = 0, selected = 0, placed = [], sound = false, audio;
const hours = ["18","19","20","21","22","23","00","01"];
const ready = "Select a print from the tray, then its starting slot.";
function cue(high) {
  if (!sound) return;
  audio ??= new AudioContext();
  const wave=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime;
  wave.type="sine";wave.frequency.setValueAtTime(high?440:165,t);gain.gain.setValueAtTime(.055,t);gain.gain.exponentialRampToValueAtTime(.001,t+.2);
  wave.connect(gain);gain.connect(audio.destination);wave.start(t);wave.stop(t+.21);
}
function time(t){return hours[t]+":00"}
function message(text){get("note").textContent=text}
function render(note=ready) {
  const n=nights[index], complete=placed.length===n.jobs.length;
  get("issue").textContent="Community darkroom  /  Night "+(index+1);
  get("title").textContent=n.title;get("story").textContent=n.story;
  get("level").textContent=(index+1)+" / "+nights.length;get("progress").textContent=placed.length+" / "+n.jobs.length+" scheduled";
  const grid=get("grid");grid.replaceChildren(document.createElement("span"));
  for(const h of hours){const label=document.createElement("div");label.className="hour";label.textContent=h;grid.append(label)}
  n.grid.forEach((row,r)=>{
    const label=document.createElement("div");label.className="bench";label.textContent=n.benches[r];grid.append(label);
    for(let t=0;t<row.length;t++){
      const b=document.createElement("button"), p=placed.find(p=>p.row===r&&t>=p.slot&&t<=p.slot+n.jobs[p.job][1]);
      let kind="open", txt="·", desc="available";
      if(row[t]!=="." ){kind="reserved";txt="×";desc="neighbour’s booking"}
      if(p){const end=t===p.slot+n.jobs[p.job][1];kind=end?"cool":"expose";txt=end?"↺":String.fromCharCode(65+p.job);desc=n.jobs[p.job][0]+(end?" clean-up":" exposure")}
      b.className="cell "+kind;b.textContent=txt;b.title=b.ariaLabel=n.benches[r]+" "+time(t)+", "+desc;
      b.addEventListener("click",()=>play(r,t));grid.append(b);
    }
  });
  const tray=get("tray");tray.replaceChildren();
  n.jobs.forEach(([name,len],j)=>{
    const existing=placed.find(p=>p.job===j), b=document.createElement("button");
    b.className="job"+(existing?" placed":"")+(selected===j&&!existing?" selected":"");
    b.setAttribute("aria-pressed",String(j===selected&&!existing));
    const label=document.createElement("span");label.textContent=String.fromCharCode(65+j)+" · "+name;
    const duration=document.createElement("small");duration.textContent=existing?"Remove ↶":len+" + 1";
    b.append(label,duration);
    b.onclick=()=>{if(existing)placed=placed.filter(p=>p!==existing);selected=j;render("Place "+name+" in "+(len+1)+" consecutive free slots, including clean-up.")};
    tray.append(b);
  });
  get("undo").disabled=!placed.length;get("hint").disabled=complete;get("next").hidden=!complete;
  get("next").textContent=index===nights.length-1?"Play again ↺":"Next night →";
  message(complete?n.after:note);
}
function play(row,slot){
  const n=nights[index];
  if(selected===undefined){message("All prints are scheduled. Move on or remove a print from the tray.");return}
  if(!available(n,placed,selected,row,slot)){
    cue(false);message("That run is unavailable. The exposure and clean-up must both fit before the next booking or closing time.");return;
  }
  const name=n.jobs[selected][0];placed.push({job:selected,row,slot});cue(true);
  selected=n.jobs.findIndex((_,j)=>!placed.some(p=>p.job===j));if(selected===-1)selected=undefined;
  render(name+" scheduled. The last slot is reserved for clearing your bench.");
}
get("undo").onclick=()=>{const last=placed.pop();if(last)selected=last.job;render("Last placement removed.")};
get("restart").onclick=()=>{selected=0;placed=[];render()};
get("next").onclick=()=>{index=(index+1)%nights.length;selected=0;placed=[];render()};
get("hint").onclick=()=>{
  const n=nights[index], solution=solve(n,placed);
  if(!solution){message("These placements leave too little connected time. Undo or remove a print, then try again.");return}
  const p=solution.find(p=>!placed.some(item=>item.job===p.job));if(!p)return;
  selected=p.job;render("Try "+n.jobs[p.job][0]+" on the "+n.benches[p.row].toLowerCase()+" bench at "+time(p.slot)+".");
};
get("sound").onclick=()=>{sound=!sound;get("sound").textContent=sound?"Sound on":"Sound off";get("sound").setAttribute("aria-pressed",String(sound));cue(true)};
render();
