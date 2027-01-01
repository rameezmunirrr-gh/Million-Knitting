/* buying a machine: the player runs out of the shop towards the spot, is amazed, then watches it slam down */
let rv=null;const HEROES={},puffs=[];
const revealBox=document.createElement("div");revealBox.hidden=true;
revealBox.style.cssText="position:absolute;inset:0;z-index:9;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:12% 12px 24px;text-align:center;font:800 clamp(24px,5vw,54px) 'Baloo 2',sans-serif;color:#fff;text-shadow:0 3px 0 #7a1f46,0 0 18px #000;cursor:pointer";
revealBox.className="rv";revealBox.innerHTML="<div></div><small style='font-size:15px'>Click to skip</small>";$("game").appendChild(revealBox);
SFX.slam=()=>{note(110,.7,.3,0,"sine",35);note(523,.5,.08,0,"square",180);note(1245,.9,.05,.02);rustle(300,.6,.4);rustle(3200,.25,.15)};

/* hearts and stars that bubble up around her */
const sparks=new T.Group();{const tex=["\u2605","\u2665"].map((ch,i)=>{const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d");x.font="56px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillStyle=i?"#ff5d8f":"#ffd21f";x.fillText(ch,32,34);return new T.CanvasTexture(c)});
 for(let i=0;i<12;i++)sparks.add(new T.Sprite(new T.SpriteMaterial({map:tex[i%2]})))}
function reveal(id,item){const objs=id==="loom"?[loom]:extras.filter(e=>e.userData.need===id);if(!objs.length)return;
 const col=OUTFITS[(S.outfit||0)%OUTFITS.length][1],hero=HEROES[col]||(window.forceMan=true,HEROES[col]=person(col));window.forceMan=false;
 if(id==="loom")loom.visible=true;
 const box3=new T.Box3();for(const o of objs){o.visible=true;box3.expandByObject(o)}
 const c=box3.getCenter(new T.Vector3()),size=box3.getSize(new T.Vector3()),
  /* the way from the counter to the spot. She stops short of the station, so she never runs through it */
  dist=Math.hypot(c.x,c.z)||1,side=Math.abs(c.x)>Math.abs(c.z),ux=side?Math.sign(c.x):0,uz=side?0:Math.sign(c.z)||1,run=Math.max(SH+2.8,Math.min(8.5,dist-3.5)),
  /* sewing machines and carriers beside a table are filmed closer and from higher */
  near=/^(sew\d|tailor|ctray|csack|ccart|tray|sack|cart)$/.test(id),far=near?Math.max(2.4,Math.max(size.x,size.z,size.y)*.8+1.1):Math.max(4.5,Math.min(11,Math.max(size.x,size.z)*.9+3));
 rv={t:0,id,item,objs,base:objs.map(o=>o.position.y),c,ux,uz,run,hero,hit:false,
  eye:new T.Vector3(c.x>0?c.x-far:c.x+far,near?Math.max(2.3,c.y+1.3):2,c.z+(near?far*.3:2.5))};
 /* station signs would sit on top of the banner */
 for(const s of signs)s.visible=false;
 /* never film from inside the shop's walls */
 if(Math.abs(rv.eye.x)<SH+1&&Math.abs(rv.eye.z)<SH+1)rv.eye.x=(Math.sign(c.x)||1)*(SH+1);
 hero.visible=true;hero.add(sparks);sparks.visible=false;hero.position.set(ux*(SH+.8),0,uz*(SH+.8));hero.rotation.y=Math.atan2(ux,uz);
 playing=false;mouseHeld=actHeld=false;$("game").classList.add("reveal");revealBox.hidden=false;revealBox.firstChild.textContent=""}

function endReveal(){if(!rv)return;rv.objs.forEach((o,i)=>o.position.y=rv.base[i]);rv.hero.visible=false;rv.hero.scale.set(1,1,1);rv.hero.userData.face=rv.hero.userData.mouth=null;rv.hero.remove(sparks);for(const s of signs)s.visible=true;for(const p of puffs.splice(0))scene.remove(p.m);
 $("game").classList.remove("reveal");revealBox.hidden=true;rv=null;playing=true;shopShut=true;for(const k in keys)keys[k]=false}
revealBox.onclick=endReveal;
addEventListener("keydown",e=>{if(rv&&["Space","Enter","Escape"].includes(e.code))endReveal()});

function burst(c){for(let i=0;i<34;i++){const spark=i>=14,a=Math.random()*6.283,v=spark?4+Math.random()*4:1.5+Math.random();
 const m=new T.Mesh(new T.SphereGeometry(spark?.05:.16,6,5),new T.MeshBasicMaterial({color:spark?"#ffd21f":"#d8ccb8",transparent:true}));
 m.position.set(c.x+Math.cos(a)*.8,.15,c.z+Math.sin(a)*.8);scene.add(m);puffs.push({m,spark,life:1,v:new T.Vector3(Math.cos(a)*v,spark?2+Math.random()*4:.4,Math.sin(a)*v)})}}

function revealTick(dt){if(!rv)return;const t=rv.t+=dt,{ux,uz,run,hero,c,objs}=rv;
 const fall=Math.max(0,Math.min(1,(t-4.3)/.4));
 /* out of sight until it drops */
 objs.forEach((o,i)=>{o.visible=t>=4.3;o.position.y=rv.base[i]+14*(1-fall*fall)});
 const f=FOLK.find(f=>f.g===hero),sx=uz,sz=-ux,face=Math.atan2(ux,uz),say_=h=>revealBox.firstChild.innerHTML=h,
  arm=(i,x,z,bend)=>{f.arms[i].sh.rotation.set(x,0,f.arms[i].k*z);f.arms[i].el.rotation.x=bend},both=(x,z,bend)=>{arm(0,x,z,bend);arm(1,x,z,bend)},
  hop=(a,w)=>{const q=Math.abs(Math.sin(t*w));hero.position.y=q*a;hero.scale.set(1,.93+.11*Math.min(1,q*2),1)},
  JOY={"Face_Details:Key 2":1,"Eye L":1,"Eye R":1},AWE={"Eyebrows:Key 2":1},U=hero.userData;
 const at=SH+.8+(run-SH-.8)*Math.min(1,t/1.8),x=ux*at,z=uz*at;hero.position.set(x,0,z);hero.scale.set(1,1,1);hero.rotation.y=face;
 sparks.visible=t>=1.8;sparks.children.forEach((q,i)=>{const k=(t*.6+i/12)%1,w=i*.52+t*1.5;q.position.set(Math.cos(w)*(.35+k*.35),.7+k*1.1,Math.sin(w)*(.35+k*.35));q.scale.setScalar(.16*Math.sin(k*3.1416))});
 const front=()=>{cam.position.set(x+ux*1.6+sx*.9,1.35,z+uz*1.6+sz*.9);cam.lookAt(x,1.05,z)};
 if(t<1.8){/* an eager run, arms flung about */
  U.mouth="smile";U.face=null;for(const l of f.legs){l.hip.rotation.x*=1.5;l.knee.rotation.x*=1.4}
  const q=Math.sin(t*13);arm(0,-.7+q,.5,-1.1);arm(1,-.7-q,.5,-1.1);hop(.07,13);say_("");
  cam.position.set(x+ux*3.2+sx*2.4,2.4,z+uz*3.2+sz*2.4);cam.lookAt(x,1.2,z)}
 else if(t<2.9){/* gasp: a startled little jump, hands to her cheeks */
  U.mouth="o";U.face=AWE;const k=Math.min(1,(t-1.8)*5);hero.position.y=Math.sin(Math.min(1,(t-1.8)*2.5)*3.1416)*.3;
  both(-.95*k,-.12*k,-2.35*k);f.head.rotation.set(-.15,0,Math.sin(t*9)*.05);say_("!!!");front()}
 else if(t<4){/* points at the spot, bouncing */
  U.mouth="smile";U.face=AWE;hop(.14,11);arm(0,-1.55,.1,0);arm(1,-.9,-.1,-2.3);f.head.rotation.set(-.2,.25,0);say_("Look, look!!");front()}
 else if(t<6){hero.position.y=0;cam.position.copy(rv.eye);cam.lookAt(c.x,t<4.3?3.5:Math.max(1,c.y),c.z);if(t<4.7)say_("");
  if(!rv.hit&&fall>=1){rv.hit=true;sfx("slam");burst(c)}
  if(rv.hit)say_(`${rv.item.name.toUpperCase()}!<br><span style="font-size:.6em;color:#ffe27a">${rv.item.eff}</span>`);
  const q=Math.max(0,1-(t-4.7)/.6);if(rv.hit&&q>0){cam.position.x+=(Math.random()-.5)*.35*q;cam.position.y+=(Math.random()-.5)*.35*q}}
 else{/* celebration, facing us with the new thing behind her: jumps, a spin, then happy claps */
  U.mouth="smile";hero.rotation.y=face+Math.PI;const k=t-6;
  if(k<1){U.face=JOY;hop(.42,6.283);both(-2.6,.45+Math.sin(t*14)*.15,-.25);f.head.rotation.set(-.2,0,Math.sin(t*8)*.12)}
  else if(k<1.8){U.face=AWE;hero.rotation.y+=(k-1)/.8*6.283;hero.position.y=Math.sin((k-1)/.8*3.1416)*.45;both(-1.2,1.1,-.2)}
  else{U.face=JOY;hop(.1,9);const q=Math.abs(Math.sin(t*12));both(-1.15,-.12-q*.22,-1);f.head.rotation.set(0,0,Math.sin(t*5)*.18)}
  for(const l of f.legs)if(hero.position.y>.12)l.knee.rotation.x=.9;
  cam.position.set(x-ux*2.2+sx*.6,1.45,z-uz*2.2+sz*.6);cam.lookAt(x,1.2,z)}
 for(const p of puffs){p.life-=dt*(p.spark?1.4:.9);p.m.position.addScaledVector(p.v,dt);if(p.spark)p.v.y-=12*dt;else p.m.scale.multiplyScalar(1+dt*1.2);p.m.material.opacity=Math.max(0,p.life)*(p.spark?1:.7)}
 if(t>9)endReveal()}
