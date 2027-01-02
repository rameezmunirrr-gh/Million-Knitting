/* ---------- the opening cutscene. It only takes over the camera and what is shown, after the frame loop has set them.
   It never moves the player or touches the save, so ending or skipping it needs very little undoing ---------- */
let introCine=null;
const isNewGame=()=>!S.used&&!S.money&&!S.hand&&!S.cat&&!Object.keys(S.o).length;
const HERO_WHO="Heroine",MAYOR_WHO="Mayor";
/* len: seconds. eye and look: where the camera starts and ends. say: [from, to, speaker, line], seconds into the shot */
const SHOTS=[
 {name:"Sky opens",len:7,eye:[[24,34,34],[14,27,24]],look:[[0,2,-12],[0,10,-30]]},
 {name:"Panic",len:7,eye:[[3,2,-5],[2,2,-9]],look:[[0,16,-42],[0,8,-42]]},
 {name:"Heroine comes out",len:7,eye:[[8,1.8,-10],[10.5,1.6,-12]],look:[[15,1.4,-15],[15,1.6,-15]]},
 {name:"Impact",len:6,eye:[[-4,4,-14],[-3.5,4.5,-18]],look:[[0,6,-42],[0,3,-42]]},
 {name:"The problem",len:10,eye:[[-5,1.8,-2],[-6.5,1.7,-3]],look:[[-10,1.5,-4],[-10,1.5,-4]],
  say:[[.6,3.4,HERO_WHO,"It's a Huge Knit!!"],[4,9.6,MAYOR_WHO,"Oh no, the road is blocked, we can't call for help! And our people can't travel!"]]},
 {name:"The plan",len:10,eye:[[17,10,15],[-17,10,15]],look:[[0,1,-2],[0,1,-2]],
  say:[[5.2,9.6,HERO_WHO,"Don't worry mayor, I'm gonna make this catastrophe a good news."]]},
 {name:"Work begins",len:6,eye:[[5,2.4,-5],[1.5,1.9,-7]],look:[[0,1.2,-11],[0,1.2,-11]],handover:true}];
const INTRO_LEN=SHOTS.reduce((a,s)=>a+s.len,0);

const cineBox=document.createElement("div");cineBox.className="rv cine";cineBox.hidden=true;
cineBox.innerHTML='<div class="fade"></div><div class="note"></div><button type="button">Skip intro</button><div class="cap" aria-live="polite" hidden><b></b><span></span></div>';
$("game").appendChild(cineBox);
const[cineFade,cineNote,cineSkip,cineCap]=cineBox.children;
/* the figures on the yarn board are the only flat plane in its group */
const boardFace=scene.children.filter(o=>Math.abs(o.position.x-BOARD_AT.x)<.01&&Math.abs(o.position.z-BOARD_AT.z)<.01).flatMap(o=>o.children).find(m=>m.isMesh&&m.geometry.type==="PlaneGeometry");

function clearInput(){mouseHeld=actHeld=false;for(const k in keys)keys[k]=false;stick.x=stick.y=0}
function startIntro(){if(introCine||rv||catCine)return;
 introCine={t:0,signs:signs.map(s=>s.visible),fov:cam.fov};
 if(job)release();chain=null;vel.x=vel.z=0;playing=false;shopShut=true;robe.hidden=true;$("shopbox").hidden=true;clearInput();
 if(document.pointerLockElement)document.exitPointerLock();
 $("game").classList.add("reveal");cineBox.hidden=false;cineFade.style.opacity=1;cineCap.hidden=true}
function endIntro(){if(!introCine)return;
 signs.forEach((s,i)=>s.visible=introCine.signs[i]);boardFace.visible=true;
 cam.fov=introCine.fov;cam.updateProjectionMatrix();introCine=null;
 $("game").classList.remove("reveal");cineBox.hidden=true;playing=true;shopShut=true;clearInput();
 if(isNewGame())say("Follow the yellow arrow.")}

cineSkip.onclick=endIntro;
/* capture, so the key that skips does not also work or pull in the game */
addEventListener("keydown",e=>{if(!introCine||e.ctrlKey||e.metaKey||e.altKey||e.code==="Tab"||/^F\d/.test(e.code))return;
 e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&["Space","Enter","Escape"].includes(e.code))endIntro()},true);

const ease01=u=>u<=0?0:u>=1?1:u*u*u*(u*(u*6-15)+10);
const camA=new T.Vector3(),camB=new T.Vector3(),gameEye=new T.Vector3(),gameTurn=new T.Quaternion();
const between=(v,[a,b],u)=>v.fromArray(a).lerp(camB.fromArray(b),u);
function introTick(dt){if(!introCine)return;const t=introCine.t+=dt;if(t>=INTRO_LEN){endIntro();return}
 let i=0,from=0;while(t>=from+SHOTS[i].len)from+=SHOTS[i++].len;
 const shot=SHOTS[i],into=t-from,u=ease01(into/shot.len);
 /* the loop has just put the camera in the player's eyes: remember that, for the glide at the end */
 gameEye.copy(cam.position);gameTurn.copy(cam.quaternion);
 cam.position.copy(between(camA,shot.eye,u));cam.lookAt(between(camA,shot.look,u));
 if(shot.handover){const k=ease01((into-shot.len+3)/3);cam.position.lerp(gameEye,k);cam.quaternion.slerp(gameTurn,k)}
 else{/* nothing of the game's guidance until the last shot */
  arrow.visible=false;for(const r of rings)r.visible=false;for(const s of signs)s.visible=false;
  for(const s of[outCount,sewnCount,binCount,clothCount])s.hide();boardFace.visible=false}
 if(shot.handover){signs.forEach((s,n)=>s.visible=introCine.signs[n]);boardFace.visible=true}
 /* black at the very start, and a short dip wherever the camera jumps. None into the player's view */
 const dip=Math.max(i?1-into/.35:1-t/1.2,shot.handover?0:1-(shot.len-into)/.35);
 cineFade.style.opacity=Math.max(0,Math.min(1,dip));
 const line=(shot.say||[]).find(([a,b])=>into>=a&&into<b);cineCap.hidden=!line;
 if(line){cineCap.className="cap"+(line[2]===MAYOR_WHO?" mayor":"");cineCap.firstChild.textContent=line[2];cineCap.lastChild.textContent=line[3]}
 /* placeholder label for checking the timing; goes in step 6 */
 cineNote.textContent=`Shot ${i+1}: ${shot.name} · ${t.toFixed(1)} s of ${INTRO_LEN} s`}
$("watch").onclick=()=>{openMenu(false);startIntro()};
