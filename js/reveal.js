/* buying a machine: the player steps out of the shop in awe, then watches it slam down */
let rv=null;const HEROES={},puffs=[];
const revealBox=document.createElement("div");revealBox.hidden=true;
revealBox.style.cssText="position:absolute;inset:0;z-index:9;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:12% 12px 24px;text-align:center;font:800 clamp(24px,5vw,54px) 'Baloo 2',sans-serif;color:#fff;text-shadow:0 3px 0 #7a1f46,0 0 18px #000;cursor:pointer";
revealBox.className="rv";revealBox.innerHTML="<div></div><small style='font-size:15px'>Click to skip</small>";$("game").appendChild(revealBox);
SFX.slam=()=>{note(110,.7,.3,0,"sine",35);note(523,.5,.08,0,"square",180);note(1245,.9,.05,.02);rustle(300,.6,.4);rustle(3200,.25,.15)};

function reveal(id,item){const objs=id==="loom"?[loom]:extras.filter(e=>e.userData.need===id);if(!objs.length)return;
 const col=OUTFITS[(S.outfit||0)%OUTFITS.length][1],hero=HEROES[col]||(window.forceMan=true,HEROES[col]=person(col));window.forceMan=false;
 if(id==="loom")loom.visible=true;
 const box3=new T.Box3();for(const o of objs){o.visible=true;box3.expandByObject(o)}
 const c=box3.getCenter(new T.Vector3()),size=box3.getSize(new T.Vector3()),[rx,rz,d]=ROOMS[1],
  /* sewing machines and cloth carriers are filmed closer and from higher, over the sewing table */
  near=/^(sew\d|ctray|csack|ccart)$/.test(id),far=near?Math.max(2.4,Math.max(size.x,size.z,size.y)*.8+1.1):Math.max(4.5,Math.min(11,Math.max(size.x,size.z)*.9+3));
 rv={t:0,id,item,objs,base:objs.map(o=>o.position.y),c,d,door:rx+4*d,z:rz,hero,hit:false,
  eye:new T.Vector3(c.x>0?c.x-far:c.x+far,near?Math.max(2.3,c.y+1.3):2,c.z+(near?far*.3:2.5))};
 /* station signs would sit on top of the banner */
 for(const s of signs)s.visible=false;
 hero.visible=true;hero.position.set(rv.door-d*.8,0,rz);hero.rotation.y=d*1.5708;
 playing=false;mouseHeld=actHeld=false;$("game").classList.add("reveal");revealBox.hidden=false;revealBox.firstChild.textContent=""}

function endReveal(){if(!rv)return;rv.objs.forEach((o,i)=>o.position.y=rv.base[i]);rv.hero.visible=false;for(const s of signs)s.visible=true;for(const p of puffs.splice(0))scene.remove(p.m);
 $("game").classList.remove("reveal");revealBox.hidden=true;rv=null;playing=true;shopShut=false}
revealBox.onclick=endReveal;
addEventListener("keydown",e=>{if(rv&&["Space","Enter","Escape"].includes(e.code))endReveal()});

function burst(c){for(let i=0;i<34;i++){const spark=i>=14,a=Math.random()*6.283,v=spark?4+Math.random()*4:1.5+Math.random();
 const m=new T.Mesh(new T.SphereGeometry(spark?.05:.16,6,5),new T.MeshBasicMaterial({color:spark?"#ffd21f":"#d8ccb8",transparent:true}));
 m.position.set(c.x+Math.cos(a)*.8,.15,c.z+Math.sin(a)*.8);scene.add(m);puffs.push({m,spark,life:1,v:new T.Vector3(Math.cos(a)*v,spark?2+Math.random()*4:.4,Math.sin(a)*v)})}}

function revealTick(dt){if(!rv)return;const t=rv.t+=dt,{d,door,z,hero,c,objs}=rv;
 const fall=Math.max(0,Math.min(1,(t-4.3)/.4));
 /* out of sight until it drops */
 objs.forEach((o,i)=>{o.visible=t>=4.3;o.position.y=rv.base[i]+14*(1-fall*fall)});
 if(t<3){const k=Math.min(1,t/1.5);hero.position.x=door+d*(-.8+3*k);
  if(t>1.6){const u=Math.min(1,(t-1.6)*4);for(const m of FOLK.find(f=>f.g===hero).arms){m.sh.rotation.set(-2.3*u,0,m.k*.5*u);m.el.rotation.x=-.6*u}
   FOLK.find(f=>f.g===hero).head.rotation.set(-.3*u,0,0);hero.position.y=Math.abs(Math.sin(Math.min(1,(t-1.6)*2)*3.1416))*.18;revealBox.firstChild.textContent="WOW!"}
  cam.position.set(door+d*(6.5-t*.5),2.3,z+1.8);cam.lookAt(hero.position.x,1.45,z)}
 else{hero.visible=false;cam.position.copy(rv.eye);
  if(t<4.7)revealBox.firstChild.textContent="";
  cam.lookAt(c.x,t<4.3?3.5-Math.max(0,t-3.6)*3:Math.max(1,c.y),c.z);
  if(!rv.hit&&fall>=1){rv.hit=true;sfx("slam");burst(c);revealBox.firstChild.innerHTML=`${rv.item.name.toUpperCase()}!<br><span style="font-size:.6em;color:#ffe27a">${rv.item.eff}</span>`}
  const q=Math.max(0,1-(t-4.7)/.6);if(rv.hit&&q>0){cam.position.x+=(Math.random()-.5)*.35*q;cam.position.y+=(Math.random()-.5)*.35*q}}
 for(const p of puffs){p.life-=dt*(p.spark?1.4:.9);p.m.position.addScaledVector(p.v,dt);if(p.spark)p.v.y-=12*dt;else p.m.scale.multiplyScalar(1+dt*1.2);p.m.material.opacity=Math.max(0,p.life)*(p.spark?1:.7)}
 if(t>7.5)endReveal()}
