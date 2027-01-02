/* ---------- input ---------- */
const view=$("view"),touch=matchMedia("(pointer:coarse)").matches;let drag=null;
const mouseLook=()=>{if(document.pointerLockElement){document.exitPointerLock();return}const no=()=>say("Mouse look is not available here. Drag or use the arrow keys.");try{const q=view.requestPointerLock();q&&q.catch&&q.catch(no)}catch(e){no()}};
const openMenu=on=>{$("menu").hidden=!on;$("menubtn").setAttribute("aria-expanded",on)};
$("menubtn").onclick=()=>openMenu($("menu").hidden);
addEventListener("pointerdown",e=>{if(!$("tools").contains(e.target))openMenu(false)});addEventListener("keydown",e=>{if(e.key==="Escape")openMenu(false)});
$("mlook").onclick=()=>{openMenu(false);mouseLook()};
document.addEventListener("pointerlockchange",()=>{drag=null;say(document.pointerLockElement?"Mouse look on. Press Esc to use the buttons.":"Mouse look off. Drag to look.")});
view.addEventListener("pointerdown",e=>{if(document.pointerLockElement===view){mouseHeld=true;act();return}drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};if(e.pointerType==="mouse"&&e.button===0){mouseHeld=true;if(!inRoom(1))act()}try{view.setPointerCapture(e.pointerId)}catch(x){}});
addEventListener("pointermove",e=>{let dx,dy;if(document.pointerLockElement===view){dx=e.movementX;dy=e.movementY}else if(drag&&e.pointerId===drag.id){dx=e.clientX-drag.x;dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.abs(dx)+Math.abs(dy);dx*=1.8;dy*=1.8}else return;look.yaw-=dx*.0025;look.pitch=Math.max(-1.35,Math.min(1.2,look.pitch-dy*.0025))});
addEventListener("pointerup",e=>{if(e.pointerType==="mouse")mouseHeld=false;if(drag&&e.pointerId===drag.id){if(drag.moved<10&&!e.button&&inRoom(1))act();drag=null}});addEventListener("pointercancel",()=>{drag=null;mouseHeld=false});
const st_=$("stick"),knob=st_.firstElementChild;let sid=null;
function move(e){const b=st_.getBoundingClientRect();let x=(e.clientX-b.left-52)/40,y=(e.clientY-b.top-52)/40,l=Math.hypot(x,y);if(l>1){x/=l;y/=l}stick.x=x;stick.y=y;knob.style.transform=`translate(${x*30}px,${y*30}px)`}
st_.onpointerdown=e=>{sid=e.pointerId;st_.setPointerCapture(sid);move(e)};st_.onpointermove=e=>{if(e.pointerId===sid)move(e)};
st_.onpointerup=st_.onpointercancel=()=>{sid=null;stick.x=stick.y=0;knob.style.transform=""};
$("act").onpointerdown=e=>{e.preventDefault();actHeld=true;try{$("act").setPointerCapture(e.pointerId)}catch(x){}act()};
$("act").onpointerup=$("act").onpointercancel=$("act").onlostpointercapture=()=>{actHeld=false};
addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;keys[e.code]=true;if(e.code.startsWith("Arrow"))e.preventDefault();if(e.repeat)return;if(e.code==="KeyE"||e.code==="Space"){e.preventDefault();act()}if(e.code==="KeyV")mouseLook();});
addEventListener("keyup",e=>keys[e.code]=false);addEventListener("blur",()=>{for(const k in keys)keys[k]=false;mouseHeld=actHeld=false});
$("shut").onclick=()=>{shopShut=true};addEventListener("keydown",e=>{if(e.key==="Escape")shopShut=true});
$("shop").onclick=e=>{const b=e.target.closest("button");if(b)buy(b.dataset.id)};
$("snd").onclick=e=>{sound=!sound;e.target.textContent=sound?"Sound on":"Sound off";sfx("start")};
$("mus").onclick=e=>{music=!music;e.target.textContent=music?"Music on":"Music off";try{localStorage.setItem(KEY+"-music",music?"on":"off")}catch(x){}if(music){sound=true;$("snd").textContent="Sound on";try{audio()}catch(x){}}};
if(!music)$("mus").textContent="Music off";
if(S.used>0||S.money>0||S.hand)$("start").textContent="Continue";
$("start").onclick=()=>{sound=true;$("snd").textContent="Sound on";try{audio()}catch(e){}playing=true;$("intro").hidden=true;if(S.done)finish();else if(isNewGame())startIntro();else if(!S.used&&!S.hand)say("Follow the yellow arrow.")};
function restart(){S=fill();P=params(S.o,0);recolour();job=null;kp=0;knitT=0;shopKey=null;S.found=0;$("end").hidden=true;me.x=19;me.z=-15;look.yaw=1.5708;wear();look.pitch=.02;mr=FULL_R;onBoard=TOTAL;save();hud();say("A fresh billion metres. Follow the yellow arrow.")}
let armed=0;$("reset").onclick=e=>{if(Date.now()-armed<4000){armed=0;e.target.textContent="Restart";restart()}else{armed=Date.now();e.target.textContent="Tap again to erase";setTimeout(()=>e.target.textContent="Restart",4000)}};
$("again").onclick=restart;$("close").onclick=()=>$("end").hidden=true;
for(const b of document.querySelectorAll("button"))b.addEventListener("click",()=>b.blur());
addEventListener("visibilitychange",()=>{save();prev=performance.now()});addEventListener("pagehide",save);
wear();hud();requestAnimationFrame(frame);
/* started only once the game has drawn, so loading does not eat the three glows */
requestAnimationFrame(()=>requestAnimationFrame(()=>$("howto").classList.add("go")));
/* the controls stay on screen, into the game, until one of them is used */
{
const how=$("howto"),used=["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyV","Escape","KeyE","Space"];
let gone=false;
const dismiss=()=>{if(gone)return;gone=true;how.classList.add("out");setTimeout(()=>how.remove(),500)};
addEventListener("keydown",e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&used.includes(e.code))dismiss()});
for(const id of["view","stick","act"])$(id).addEventListener("pointerdown",dismiss);
$("start").addEventListener("click",()=>{if(gone)return;how.classList.add("play");$("game").appendChild(how);
 /* out of the way while the intro cutscene plays */
 const wait=setInterval(()=>{how.hidden=!!introCine;if(gone)clearInterval(wait)},100)});
}
