/* ---------- the opening cutscene. It only takes over the camera and what is shown, after the frame loop has set them.
   It never moves the player or touches the save, so ending or skipping it needs very little undoing ---------- */
let introCine=null;
const isNewGame=()=>!S.used&&!S.money&&!S.hand&&!S.cat&&!Object.keys(S.o).length;
const HERO_WHO="Heroine",MAYOR_WHO="Mayor";
/* len: seconds. eye and look: where the camera starts and ends. say: [from, to, speaker, line], seconds into the shot */
const SHOTS=[
 {name:"Sky opens",len:7,eye:[[14,34,52],[4,22,46]],look:[[0,0,-5],[0,26,-60]]},
 {name:"Panic",len:7,eye:[[2.5,1.8,-6.5],[1,1.7,-8]],look:[[0,2,-24],[0,24,-42]]},
 {name:"Heroine comes out",len:7,eye:[[5,1.8,-9.5],[6.5,1.6,-10.8]],look:[[14,1.4,-15],[12,1.2,-15]],
  cut:{at:3.8,eye:[[9.5,1.05,-16.5],[9.85,1.1,-16.2]],look:[[11.2,1.05,-15],[11.2,1.12,-15]]}},
 {name:"Impact",len:6,eye:[[-5,7,-6],[-6,10,-7]],look:[[0,13,-42],[0,8,-42]]},
 {name:"The problem",len:10,eye:[[5.2,1.2,-10.9],[4.95,1.15,-11.35]],look:[[3.75,1.13,-13.2],[3.75,1.13,-13.2]],
  cut:{at:3.7,eye:[[2.25,1.55,-9.8],[1.85,1.65,-10.6]],look:[[1.05,1.45,-12.8],[1,1.55,-12.8]]},
  say:[[.6,3.4,HERO_WHO,"It's a Huge Knit!!"],[4,9.6,MAYOR_WHO,"Oh no, the road is blocked, we can't call for help! And our people can't travel!"]]},
 {name:"The plan",len:10,eye:[[17,10,15],[-17,10,15]],look:[[0,1,-2],[0,1,-2]],
  say:[[5.2,9.6,HERO_WHO,"Don't worry mayor, I'm gonna make this catastrophe a good news."]]},
 {name:"Work begins",len:6,eye:[[5,2.4,-5],[1.5,1.9,-7]],look:[[0,1.2,-11],[0,1.2,-11]],handover:true}];
const LAND_AT=22.2;
const INTRO_LEN=SHOTS.reduce((a,s)=>a+s.len,0);

const cineBox=document.createElement("div");cineBox.className="rv cine";cineBox.hidden=true;
cineBox.innerHTML='<div class="fade"></div><div class="note"></div><button type="button">Skip intro</button><div class="cap" aria-live="polite" hidden><b></b><span></span></div>';
$("game").appendChild(cineBox);
const[cineFade,cineNote,cineSkip,cineCap]=cineBox.children;
/* the figures on the yarn board are the only flat plane in its group */
const boardFace=scene.children.filter(o=>Math.abs(o.position.x-BOARD_AT.x)<.01&&Math.abs(o.position.z-BOARD_AT.z)<.01).flatMap(o=>o.children).find(m=>m.isMesh&&m.geometry.type==="PlaneGeometry");

function clearInput(){mouseHeld=actHeld=false;for(const k in keys)keys[k]=false;stick.x=stick.y=0}
function startIntro(){if(introCine||rv||catCine)return;
 introCine={t:0,signs:signs.map(s=>s.visible),fov:cam.fov,...stageStart()};
 if(job)release();chain=null;vel.x=vel.z=0;playing=false;shopShut=true;robe.hidden=true;$("shopbox").hidden=true;clearInput();
 if(document.pointerLockElement)document.exitPointerLock();
 $("game").classList.add("reveal");cineBox.hidden=false;cineFade.style.opacity=1;cineCap.hidden=true}
function endIntro(){if(!introCine)return;
 signs.forEach((s,i)=>s.visible=introCine.signs[i]);boardFace.visible=true;stageEnd(introCine);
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
 const shot=SHOTS[i],into=t-from,cut=shot.cut&&into>=shot.cut.at?shot.cut:null,view=cut||shot,
  u=ease01(cut?(into-cut.at)/(shot.len-cut.at):into/(shot.cut?shot.cut.at:shot.len));
 /* the loop has just put the camera in the player's eyes: remember that, for the glide at the end */
 gameEye.copy(cam.position);gameTurn.copy(cam.quaternion);
 cam.position.copy(between(camA,view.eye,u));cam.lookAt(between(camA,view.look,u));
 /* the ground jumps when the ball lands */
 const quake=t<LAND_AT?0:Math.max(0,1-(t-LAND_AT)/1.5)**2;cam.position.x+=(Math.random()-.5)*.9*quake;cam.position.y+=(Math.random()-.5)*.9*quake;
 if(shot.handover){const k=ease01((into-shot.len+3)/3);cam.position.lerp(gameEye,k);cam.quaternion.slerp(gameTurn,k)}
 else{/* nothing of the game's guidance until the last shot */
  arrow.visible=false;for(const r of rings)r.visible=false;for(const s of signs)s.visible=false;
  for(const s of[outCount,sewnCount,binCount,clothCount])s.hide();boardFace.visible=false}
 if(shot.handover){signs.forEach((s,n)=>s.visible=introCine.signs[n]);boardFace.visible=true}
 /* black at the very start, and a short dip wherever the camera jumps. None into the player's view */
 const dip=Math.max(i?1-into/.35:1-t/1.2,shot.handover?0:1-(shot.len-into)/.35);
 cineFade.style.opacity=Math.max(0,Math.min(1,dip));
 stageTick(t,dt,i);
 const line=(shot.say||[]).find(([a,b])=>into>=a&&into<b);cineCap.hidden=!line;
 if(line){cineCap.className="cap"+(line[2]===MAYOR_WHO?" mayor":"");cineCap.firstChild.textContent=line[2];cineCap.lastChild.textContent=line[3]}
 /* placeholder label for checking the timing; goes in step 6 */
 cineNote.textContent=`Shot ${i+1}: ${shot.name} · ${t.toFixed(1)} s of ${INTRO_LEN} s`}
/* ----- the stage: a town with an empty road, clouds that open, the falling ball, wind and panic ----- */
const span=(t,a,b)=>ease01((t-a)/(b-a));
const dot=(stops,size=128)=>{const c=document.createElement("canvas");c.width=c.height=size;const g=c.getContext("2d"),f=g.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
 for(const[at,col]of stops)f.addColorStop(at,col);g.fillStyle=f;g.fillRect(0,0,size,size);return new T.CanvasTexture(c)};
const shout=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");g.font="900 58px sans-serif";g.textAlign="center";g.textBaseline="middle";g.lineWidth=9;g.strokeStyle="#fff";g.strokeText("!",32,34);g.fillStyle="#c4356f";g.fillText("!",32,34);return new T.CanvasTexture(c)})();
const gapeGeo=new T.SphereGeometry(.03,10,8),gapeMat=new T.MeshBasicMaterial({color:"#4a1c1c"});
const cineTint=document.createElement("div");cineTint.className="tint";cineBox.prepend(cineTint);
/* where the crowd ends up, clear of the reel */
const CROWD=[[-3.6,-13],[-2,-17],[2.8,-14],[4.4,-17],[-5.5,-16]];
const SPOTS_HIDE=[...ST,{x:BOARD_AT.x,z:BOARD_AT.z}];
const saved=o=>({o,pos:o.position.clone(),ry:o.rotation.y,vis:o.visible});
function stageStart(){
 /* whatever stands on the four work spots (and the yarn board) is not there yet */
 const skip=new Set([mount,mayor.root,arrow,ballShade,strand,...rings,...FOLK.map(f=>f.g)]),box3=new T.Box3(),c=new T.Vector3(),s=new T.Vector3();
 const props=scene.children.filter(o=>{if(skip.has(o)||o.isLight||o.isCamera)return false;box3.setFromObject(o);if(box3.isEmpty())return false;
  box3.getCenter(c);box3.getSize(s);return s.x<12&&s.z<12&&box3.max.y>.3&&SPOTS_HIDE.some(p=>Math.hypot(c.x-p.x,c.z-p.z)<4.8)}).map(o=>({o,vis:o.visible}));
 const fx=new T.Group();scene.add(fx);
  /* a lumpy cloud: a few soft balls, flat along the bottom */
 const pc=document.createElement("canvas");pc.width=256;pc.height=160;{const g=pc.getContext("2d");for(const[x,y,r]of[[60,105,45],[105,75,58],[160,70,62],[200,108,46],[130,108,50]]){
  const f=g.createRadialGradient(x,y-r*.3,r*.2,x,y,r);f.addColorStop(0,"#fff");f.addColorStop(.72,"rgba(232,238,250,.95)");f.addColorStop(1,"rgba(205,216,238,0)");g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()}}
 const puffTex=new T.CanvasTexture(pc);
 const clouds=Array.from({length:40},(_,i)=>{const m=new T.Sprite(new T.SpriteMaterial({map:puffTex,transparent:true,depthWrite:false,fog:false,opacity:0}));
  fx.add(m);return{m,a:i*2.4,r:58*Math.sqrt((i+.5)/40),w:24+(i*7)%13}});
 const glow=new T.Sprite(new T.SpriteMaterial({map:dot([[0,"rgba(255,255,240,1)"],[.4,"rgba(255,226,150,.55)"],[1,"rgba(255,210,120,0)"]]),transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,opacity:0}));
 glow.position.set(0,62,-52);fx.add(glow);
 const lp=new Float32Array(240);for(let i=0;i<80;i++)lp.set([Math.random()*44-22,.5+Math.random()*8,Math.random()*44-32],i*3);
 const leafGeo=new T.BufferGeometry();leafGeo.setAttribute("position",new T.BufferAttribute(lp,3));
 const lc=document.createElement("canvas");lc.width=lc.height=32;{const g=lc.getContext("2d");g.fillStyle="#fff";g.beginPath();g.ellipse(16,16,14,7,-.7,0,7);g.fill()}
 const leafLook={color:"#8fbf3f",map:new T.CanvasTexture(lc),transparent:true,alphaTest:.05,opacity:0};
 const leaves=new T.Points(leafGeo,new T.PointsMaterial({...leafLook,size:.24}));
 /* the landing: a ring of dust and a burst of leaves from around the foot of the ball */
 const dustTex=dot([[0,"rgba(214,198,170,.95)"],[.6,"rgba(206,190,162,.6)"],[1,"rgba(200,185,160,0)"]],64);
 const dust=Array.from({length:44},(_,k)=>{const m=new T.Sprite(new T.SpriteMaterial({map:dustTex,transparent:true,depthWrite:false,opacity:0}));m.visible=false;fx.add(m);return{m,a:k/44*6.283,v:.75+(k*7%11)/22}});
 const bp=new Float32Array(360),bv=Array.from({length:120},(_,k)=>{const a=k*2.4,s=4+Math.random()*9;return{a,s,up:4+Math.random()*9}});
 const burstGeo=new T.BufferGeometry();burstGeo.setAttribute("position",new T.BufferAttribute(bp,3));
 const burst=new T.Points(burstGeo,new T.PointsMaterial({...leafLook,size:.45}));burst.frustumCulled=false;burst.visible=false;fx.add(burst);
 const hero=heroine((S.outfit||0)%DRESSES.length),her=FOLK.find(f=>f.g===hero);leaves.frustumCulled=false;fx.add(leaves);
 const roll=[...walkers,...riders].map(q=>({q,a:q.a,...saved(q.g)}));
 const crowd=queue.map(c=>saved(c.g));
 const folk=[...walkers.map(w=>w.g),...riders.map(r=>r.f.g),...FOLK.filter(f=>f.g.userData.sit).map(f=>f.g),...queue.map(c=>c.g)].map((g,i)=>{
  const f=FOLK.find(f=>f.g===g),gape=new T.Mesh(gapeGeo,gapeMat),mark=new T.Sprite(new T.SpriteMaterial({map:shout,transparent:true}));
  gape.position.set(0,-.108,.176);gape.scale.set(.9,1.25,.5);f.head.add(gape);mark.position.set(0,2.45,0);mark.scale.setScalar(.45);g.add(mark);gape.visible=mark.visible=false;
  return{f,gape,mark,i,ry:g.rotation.y,y:g.position.y,rider:!!g.userData.ride}});
 const mayorWas=saved(mayor.root),talk=new T.Mesh(gapeGeo,gapeMat);talk.position.set(0,-.142,.172);talk.visible=false;mayor.head.add(talk);
 return{mayorWas,talk,props,fx,clouds,glow,leaves,roll,crowd,folk,dust,burst,bv,hero,her,blow:0}}
function stageEnd(c){
 for(const{o,vis}of c.props)o.visible=vis;
 for(const{o,pos,ry}of c.crowd){o.position.copy(pos);o.rotation.y=ry}
 for(const{q,a,pos,ry}of c.roll){q.a=a;q.g.position.copy(pos);q.g.rotation.y=ry}
 for(const p of c.folk){p.f.head.remove(p.gape);p.f.g.remove(p.mark);p.f.head.rotation.z=0;p.mark.material.dispose();if(!p.rider){p.f.g.rotation.y=p.ry;p.f.g.position.y=p.y}}
 scene.remove(c.fx);c.fx.traverse(o=>{if(o.material){o.material.map&&o.material.map.dispose();o.material.dispose()}});c.leaves.geometry.dispose();c.burst.geometry.dispose();
 c.hero.visible=false;c.hero.userData.face=c.hero.userData.mouth=null;c.her.head.rotation.set(0,0,0);
 mayor.calm();mayor.face("worried");mayor.head.remove(c.talk);mayor.root.position.copy(c.mayorWas.pos);mayor.root.rotation.y=c.mayorWas.ry;
 gale.value=0}
function stageTick(t,dt,i){const C=introCine;
 const early=i<5,last=i===6;
 for(const{o,vis}of C.props)o.visible=early?false:vis;
 if(early){strand.visible=false;for(const p of C.props)p.o.visible=false}
 cat.visible=catBall.visible=trail.visible=false;for(const c of cars)c.visible=false;
 /* clouds gather, then are pushed out into a widening ring */
 const in_=span(t,.8,3.4),open=span(t,3.8,6.4),away=span(t,22,27);
 for(const c of C.clouds){const r=Math.max(c.r*(1.9-.9*in_),open*46+c.r*.4),a=c.a+t*.03;c.m.position.set(Math.cos(a)*r,60+(c.w%5),-52+Math.sin(a)*r);
  c.m.scale.set(c.w,c.w*.62,1);c.m.material.opacity=in_*(1-away)*.95;c.m.material.color.setScalar(1-.3*in_*(1-open))}
 C.glow.scale.setScalar(20+open*75);C.glow.material.opacity=open*(1-away)*.9;
 cineTint.style.opacity=.4*in_*(1-.75*open)*(1-away);
 /* the ball: nothing until the sky is open, then it comes down through the hole and lands at 22.2 s */
 const land=FULL_R*.97,q=Math.max(0,Math.min(1,(t-21)/(LAND_AT-21)));
 mount.visible=t>=7;mount.scale.setScalar(FULL_R);mount.position.y=t<14?74-30*((t-7)/7)**1.5:t<21?44-6*(t-14)/7:38-(38-land)*q*q;
 ballShade.visible=t>=21;ballShade.scale.set(FULL_R*2.3*q,FULL_R*2.3*q,1);
 if(t<LAND_AT)strand.visible=false;
 /* it squashes as it hits, wobbles and settles */
 const since=t-LAND_AT;
 if(since>0&&since<1.4){const s=Math.cos(since*11)*Math.exp(-since*4);mount.scale.set(FULL_R*(1+.09*s),FULL_R*(1-.14*s),FULL_R*(1+.09*s));mount.position.y=land*(1-.14*s)}
 const flying=since>0&&since<4.5;C.burst.visible=flying;
 for(const d of C.dust){d.m.visible=flying;if(!flying)continue;const r=7+19*d.v*(1-Math.exp(-since*2));d.m.position.set(Math.cos(d.a)*r,1+since*.6,-42+Math.sin(d.a)*r);
  d.m.scale.setScalar(3+since*2.2*d.v);d.m.material.opacity=Math.max(0,1-since/3.5)}
 if(flying){const p=C.burst.geometry.attributes.position;C.bv.forEach((v,k)=>{const r=8+v.s*(1-Math.exp(-since*1.4))*1.6;p.setXYZ(k,Math.cos(v.a)*r,Math.max(.1,.5+v.up*since-4.5*since*since),-42+Math.sin(v.a)*r)});
  p.needsUpdate=true;C.burst.material.opacity=Math.min(1,4.5-since)}
 herTick(t,i);
 /* wind */
 const g=gale.value=span(t,6.5,9)*(1-span(t,23,28));wind.value=clock+(C.blow+=dt*g*1.6);
 const lp=C.leaves.geometry.attributes.position;for(let k=0;k<lp.count;k++){let x=lp.getX(k)+dt*(6+k%5)*g;if(x>22)x-=44;lp.setXYZ(k,x,lp.getY(k)+Math.sin(t*6+k)*dt,lp.getZ(k))}
 lp.needsUpdate=true;C.leaves.material.opacity=g;
 /* the crowd strolls into the square, and everyone goes back to their own places for the last shot */
 const walk=Math.max(0,7.4-t);
 C.crowd.forEach((c,k)=>{if(last){c.o.position.copy(c.pos);c.o.rotation.y=c.ry;return}const d=k%2?1:-1;/* they back away to leave room for the talking */
  c.o.position.set(CROWD[k][0]+d*walk*.8,0,CROWD[k][1]-(i>=4?7:0));c.o.rotation.y=-d*Math.PI/2});
 for(const r of C.roll){if(t<7.6||last){r.held=null;continue}
  r.held=r.held||{a:r.q.a,p:r.q.g.position.clone()};
  /* nobody stands in front of her house when she comes out */
  while(i>1&&Math.hypot(r.held.p.x-14,r.held.p.z+15)<9){r.held.a+=.3;const[x,z]=ringAt(r.held.a);r.held.p.set(x,0,z)}r.q.a=r.held.a;r.q.g.position.copy(r.held.p)}
 for(const p of C.folk){const{f,i:n}=p,from=7.5+(n*.37)%1.3,on=t>=from&&t<27;
  p.gape.visible=on;p.mark.visible=on&&(t-from)%2.4<1.5;
  if(!on){if(!p.rider&&(last||t<from)){f.g.position.y=p.y;if(!queue.some(c=>c.g===f.g))f.g.rotation.y=p.ry}f.head.rotation.z=0;continue}
  const k=span(t,from,from+.35),at=f.g.position;
  if(!p.rider&&!f.g.userData.sit){const want=Math.atan2(-at.x,-42-at.z),was=p.face??f.g.rotation.y;
   f.g.rotation.y=p.face=was+Math.atan2(Math.sin(want-was),Math.cos(want-was))*Math.min(1,dt*7);f.g.position.y=p.y+Math.abs(Math.sin((t-from)*9))*.2*Math.max(0,1-(t-from))}
  f.head.rotation.x=-.55*k;f.head.rotation.z=Math.sin(t*11+n)*.07;
  const arm=(a,x,z,bend)=>{a.sh.rotation.set(x*k,0,a.k*z*k);a.el.rotation.x=bend*k},[l,r]=f.arms;
  const duck=t>=LAND_AT&&t<LAND_AT+1.3;
  if(duck){f.head.rotation.x=.3;if(!p.rider&&!f.g.userData.sit)f.g.position.y=p.y+Math.sin(Math.min(1,(t-LAND_AT)*3)*3.1416)*.35}
  if(p.rider)arm(r,-2.5,.1,0);
  else if(duck){arm(l,-2.2,-.1,-2.3);arm(r,-2.2,-.1,-2.3)}
  else if(n%3===0){arm(r,-2.4,.1,0);arm(l,-.9,-.1,-2.2)}                                     /* points at the sky */
  else if(n%3===1){arm(l,-2.5,.35,-2);arm(r,-2.5,.35,-2)}                                    /* hands on the head */
  else{const w=Math.sin(t*13+n)*.4;arm(l,-2.6,.55+w,-.4);arm(r,-2.6,.55-w,-.4)}}}           /* flails */
/* ----- shot 3: she hurries out of her door, stops on the footpath, looks up and gasps ----- */
function herTick(t,i){const{hero,her}=introCine;hero.visible=i===2||i===4;talkTick(t,i);if(i!==2)return;
 const s=t-14,go=Math.max(0,Math.min(1,(s-.4)/2.2)),x=18.4-7.2*(go*(2-go)),z=-15,U=hero.userData,
  arm=(a,up,out,bend)=>{a.sh.rotation.set(up,0,a.k*out);a.el.rotation.x=bend},[l,r]=her.arms,
  up=span(s,3,3.6),gasp=span(s,4,4.35),toBall=Math.atan2(-x,-42-z),turn=span(s,2.4,3.1);
 hero.position.set(x,groundAt(x,z),z);
 /* out of the door facing the street, then round towards the shadow in the sky */
 hero.rotation.y=-1.5708+Math.atan2(Math.sin(toBall+1.5708),Math.cos(toBall+1.5708))*turn;
 U.face=s>3?{"Eyebrows:Key 2":1}:null;U.mouth=s>3.3?"o":null;
 if(go>0&&go<1){const q=Math.sin(t*13);arm(l,-.5+q*.7,.25,-1.3);arm(r,-.5-q*.7,.25,-1.3)}
 else{arm(l,-.95*gasp,.09-.21*gasp,-.12-2.23*gasp);arm(r,-.95*gasp,.09-.21*gasp,-.12-2.23*gasp)}
 her.head.rotation.set(-.4*up,0,s>4?Math.sin(t*9)*.04*Math.max(0,1-(s-4)/2):0);
 /* a startled little jump */
 hero.position.y+=Math.sin(Math.max(0,Math.min(1,(s-4)*2.4))*3.1416)*.22}
/* ----- shot 5: she points at the ball and shouts, then the mayor clutches his head ----- */
function talkTick(t,i){const{hero,her,talk,mayorWas}=introCine,here=i===4||i===5,s=t-27;
 mayor.root.position.copy(mayorWas.pos);mayor.root.rotation.y=mayorWas.ry;talk.visible=false;
 if(!here){if(mayor.action==="worry")mayor.calm();return}
 mayor.root.position.set(.8,0,-12.8);mayor.root.rotation.y=.45;
 const speaking=i===4&&s>=4&&s<9.2;
 mayor.face(s<3.7?"surprised":"worried");
 if(i===4&&s>=3.7){mayor.play("worry");talk.visible=speaking;talk.scale.set(1.5,.35+1.1*Math.abs(Math.sin(t*11)),.5)}
 else if(mayor.action==="worry")mayor.calm();
 if(i!==4)return;
 const U=hero.userData,up=span(s,.5,.9),[l,r]=her.arms,yaw=.85;
 hero.position.set(3.9,0,-13.1);hero.rotation.y=yaw;
 /* while he talks she stands beside him, turned his way */
 if(s>=3.7){hero.position.set(2.25,0,-13);hero.rotation.y=-.7}
 U.face={"Eyebrows:Key 2":1};U.mouth=s>=.6&&s<3?(Math.sin(t*15)>0?"o":"smile"):"o";

 if(s>=3.7){for(const a of her.arms){a.sh.rotation.set(-.95,0,-a.k*.12);a.el.rotation.x=-2.35}her.head.rotation.set(0,0,.08);hero.position.y=0;return}
  /* one arm flung out at the ball, the other fist tucked up in excitement */
 r.sh.rotation.set(-.35*up,0,r.k*(.09+1.95*up));r.el.rotation.x=-.12*(1-up);
 l.sh.rotation.set(-.7*up,0,l.k*.1);l.el.rotation.x=-1.9*up;
 her.head.rotation.set(-.12,0,Math.sin(t*7)*.05*up);
 hero.position.y=Math.sin(Math.max(0,Math.min(1,(s-.5)*2.2))*3.1416)*.25}
$("watch").onclick=()=>{openMenu(false);startIntro()};
