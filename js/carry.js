/* Carriers. Barrows and carts are solid things you push by a handle; baskets and sacks are held in your arms.
   While pushing, the carrier's body collides like yours does, so nothing passes through anything */
const PUSHED=["reel","barrow","cart","csack","ccart"],HELD=["basket","sack","tray","ctray"];
/* y turns the model so its handle end faces you. w: wheels as [x, y, z, radius] in the model's own frame */
const RIG={reel:{y:0,w:[[.74,.32,.62,.32],[.74,.32,-.62,.32]]},barrow:{y:-1.5708,w:[[.12,.3,-.7,.22]],axle:"model"},cart:{y:0,w:[[.76,.3,.65,.3],[.76,.3,-.65,.3]]},
 csack:{y:0,w:[[.5,.16,.58,.16],[.5,.16,-.58,.16]]},ccart:{y:0,w:[[.86,.34,.55,.34],[.86,.34,-.55,.34]]}};
/* how far ahead of you the handle is, and how high */
const GRIP=1,GRIP_Y=1.2;
for(const id of PUSHED){const c=RIG[id],g=gear_(id),home=g.position.clone();
 /* measure the model with its handle end towards +z */
 g.position.set(0,0,0);g.rotation.set(0,c.y,0);g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g);g.rotation.set(0,0,0);g.position.copy(home);
 c.back=b.max.z;c.front=b.min.z;c.half=Math.max(b.max.x,-b.min.x);c.grip=b.max.z+.12;
 /* the handle, built in a group turned back to the model's own frame */
 const h=group(0,0,0,g);h.rotation.y=-c.y;for(const x of[-.3,.3]){strut(h,[x,.55,c.back-.3],[x,GRIP_Y,c.grip],.03,SILVER);const q=cyl(.045,.045,.2,BLACK,x,GRIP_Y,c.grip,h);q.rotation.z=1.5708}strut(h,[-.42,GRIP_Y,c.grip],[.42,GRIP_Y,c.grip],.028,SILVER);
 /* spoked wheels that turn as you push */
 c.wheels=[];for(const[x,y,z,r]of c.w)if(c.axle==="model"){const w=group(z,y,0,g);for(const s of[-1,1]){const d=group(0,0,s*(x-.02),w);ring(d,r*.82,r*.07,SILVER,0,0,0);for(let i=0;i<3;i++)box(r*.1,r*1.6,r*.1,GOLD,0,0,0,d).rotation.z=i*1.047}c.wheels.push({g:w,axis:"z",r})}
  else{const w=group(0,y,z,g);for(const s of[-1,1]){const d=group(s*(x+.09),0,0,w);ring(d,r*.82,r*.07,SILVER,0,0,0,"x");for(let i=0;i<3;i++)box(r*.1,r*1.6,r*.1,GOLD,0,0,0,d).rotation.x=i*1.047}c.wheels.push({g:w,axis:"x",r})}}

/* h: the way the carrier points. ease: just picked up, so it backs out gently. v: your speed, which builds up slowly under a load */
const CR={id:null,h:0,ease:0,x:0,z:0,rumble:0};
const vel={x:0,z:0};
const pushing=()=>{const c=carrier();return c&&PUSHED.includes(c)?c:null};
const holdingCarrier=()=>{const c=carrier();return c&&HELD.includes(c)?c:null};
/* circles that cover the carrier, as distances ahead of you */
function hull(id){const c=RIG[id],r=Math.min(c.half,.85),a=GRIP+.15+r*.6,b=Math.max(a,GRIP+(c.grip-c.front)-r),n=Math.max(1,Math.ceil((b-a)/(r*.9))+1);
 return Array.from({length:n},(_,i)=>({d:n===1?b:a+(b-a)*i/(n-1),r}))}
const hullPoints=(id,h)=>hull(id).map(q=>({x:me.x-Math.sin(h)*q.d,z:me.z-Math.cos(h)*q.d,r:q.r}));
/* how deep the carrier would be in something if it pointed this way */
function overlap(id,h){let worst=0;const list=[...movers(),...SOLIDS];for(const q of hullPoints(id,h)){const[x,z]=pushOut(q.x,q.z,q.r,list);worst+=Math.hypot(x-q.x,z-q.z)}return worst}
function carryPhysics(dt){const id=pushing();
 if(!id){CR.id=null;return}
 if(CR.id!==id){CR.id=id;CR.ease=.8;
  /* take hold of it pointing as near to your view as there is room */
  CR.h=look.yaw;if(overlap(id,CR.h)>.05)for(const a of[.3,-.3,.6,-.6,.9,-.9])if(overlap(id,look.yaw+a)<.05){CR.h=look.yaw+a;break}}
 CR.ease-=dt;
 const turn=Math.atan2(Math.sin(look.yaw-CR.h),Math.cos(look.yaw-CR.h));CR.h+=turn*Math.min(1,dt*7);
 const list=[...movers(),...SOLIDS],limit=CR.ease>0?4*dt:9,x0=me.x,z0=me.z;
 for(let pass=0;pass<4;pass++)for(const q of hullPoints(id,CR.h)){let[x,z]=pushOut(q.x,q.z,q.r,list);
  /* the yarn ball and the town wall stop the carrier too */
  if(!S.done){const dx=x,dz=z+42,d=Math.hypot(dx,dz)||1,min=mr+q.r*.6;if(d<min){x=dx/d*min;z=-42+dz/d*min}}
  [x,z]=inTown(x,z,q.r);
  me.x+=x-q.x;me.z+=z-q.z}
 /* just picked up: back out at a walking pace instead of jumping */
 {const mx=me.x-x0,mz=me.z-z0,m=Math.hypot(mx,mz);if(m>limit){me.x=x0+mx*limit/m;me.z=z0+mz*limit/m}}
 collide();bounds()}
/* places the carrier in front of you, turns its wheels and rattles it */
function placeCarrier(id,g,moved,dt){const c=RIG[id],d=GRIP+c.grip,fx=-Math.sin(CR.h),fz=-Math.cos(CR.h),roll=Math.min(1,moved/Math.max(dt,.001)/6);
 g.position.set(me.x+fx*d,Math.abs(Math.sin(clock*23))*.018*roll,me.z+fz*d);g.rotation.set(0,CR.h+c.y,Math.sin(clock*17)*.008*roll);
 /* forwards or backwards */
 const dir=(me.x-CR.x)*fx+(me.z-CR.z)*fz<0?-1:1;for(const w of c.wheels)w.g.rotation[w.axis]+=(w.axis==="x"?-1:1)*dir*moved/w.r;
 if(moved>.01&&moved<1&&(CR.rumble-=moved)<0){CR.rumble=.75;sfx("roll")}
 CR.x=me.x;CR.z=me.z}
/* where the two handle grips are, as seen by your hands */
function gripInView(side){const h=CR.h,x=me.x-Math.sin(h)*GRIP+Math.cos(h)*.3*side,z=me.z-Math.cos(h)*GRIP-Math.sin(h)*.3*side;/* seen from your body, so tilting your head does not move your hands off the handle */return new T.Vector3(x,GRIP_Y,z).sub(cam.position).applyAxisAngle(UPWARD_,-look.yaw)}
/* baskets and sacks in your arms, drawn with your hands */
const inArms={};
{const load=(g,colours,y,r)=>colours.forEach((c,i)=>{const b=group((i-(colours.length-1)/2)*r*1.5,y+(i%2)*r*.35,(i%2)*-r*.5,g);ball(r,c,0,0,0,b);for(let k=0;k<4;k++)mesh(new T.TorusGeometry(r*1.01,r*.07,6,20),"#e8739f",0,0,0,b).rotation.set(k*1.3,k*2.1,k)});
 const weave=(g,w,d,h)=>{box(w,.02,d,"#7b553a",0,-h,0,g);for(const s of[-1,1]){box(w,h,.025,"#b5854a",0,-h/2,s*d/2,g);box(.025,h,d,"#b5854a",s*w/2,-h/2,0,g);box(w+.03,.028,.04,"#7b553a",0,0,s*d/2,g);box(.04,.028,d,"#7b553a",s*w/2,0,0,g);for(const y of[.3,.65])box(w+.006,.012,.03,"#8a6436",0,-h*y,s*d/2,g)}};
 const basket=inArms.basket=group(0,0,0,hs);weave(basket,.46,.3,.15);load(basket,["#c4356f","#c4356f","#c4356f"],-.02,.085);
 const ctray=inArms.ctray=group(0,0,0,hs);weave(ctray,.52,.32,.11);for(let i=0;i<3;i++)tint(folded_(ctray,"#e8739f",.15,.27,-.165+i*.165,-.1,0,i===1?5:4,.027),i);
 /* one big tied sack. The bags are inside it, so none of them show */
 const sack=inArms.sack=group(0,0,0,hs),skin=mesh(new T.LatheGeometry([[0,0],[.38,.02],[.48,.18],[.46,.5],[.3,.82],[.12,.96],[.16,1.08],[.25,1.18],[0,1.1]].map(([x,y])=>new T.Vector2(x,y)),28),"#c9a66b",0,-.42,0,sack);skin.scale.setScalar(.52);mesh(new T.TorusGeometry(.068,.018,8,24),"#c4356f",0,.085,0,sack).rotation.x=1.5708}
/* shopping bags in the bed of the delivery cart */
const cartBags=bagSet(gear_("cart"),[-.7,-.23,.23,.7].flatMap(z=>[-.4,0,.4].map(x=>[x,.82,z])),1.05);
const trayTop=bagSet(gear_("tray"),[-.17,.17].flatMap(z=>[-.36,-.12,.12,.36].map(x=>[x,.93,z])),.55);
const armLoads={basket:inArms.basket.children.filter(o=>o.type==="Group"),ctray:inArms.ctray.children.filter(o=>o.userData.cloth)};
/* yarn balls swell one after another, cloth and bags are added one by one, the reel winds thicker
   and the sack stands up as it fills */
function fillCarriers(){const[f,level]=loading(),packing=!!job&&job.kind==="take"&&job.i===3;
 const fill=(id,items,lv)=>items.forEach((m,i)=>{
  if(id==="basket"||id==="barrow"){const k=Math.min(1,lv*items.length-i);m.visible=k>0;m.scale.setScalar(.35+.65*Math.max(0,k))}
  else m.visible=i<filled(lv,items.length)});
 for(const id in LOADS){/* the reel cart keeps what you have wound on, even after you let go */
  const lv=id===f?level:id==="reel"&&S.wound?Math.min(1,S.wound*Math.min(P.G,unpulled())/P.G):0;
  if(id==="reel"){for(const m of LOADS.reel.children)if(m.isMesh){m.visible=lv>0;m.geometry.setDrawRange(0,Math.ceil(m.geometry.index.count/3*lv)*3)}}
  else fill(id,LOADS[id],lv)}
 for(const id in armLoads)fill(id,armLoads[id],id===f?level:0);
 const codes=n=>Array.from({length:filled(level,n)},(_,i)=>packing?dyed(firstReady()+i):carried(i));
 cartBags(f==="cart"?codes(12):[]);trayTop(f==="tray"?codes(8):[]);
 gear_("sack").scale.y=.45+.55*(f==="sack"?level:0)}
recolour();
