let truckAt=0,pressed=false,spinTo=0,spin=0,clock=0,hudT=0,saveT=0,prev=performance.now(),shown=null;
/* only the machine doing the knitting moves */
const run=id=>P.mach===id&&(!!job&&job.kind==="knit"||!!S.o.auto&&S.bin>=.001);
function frame(now){const dt=Math.max(0,Math.min(.1,(now-prev)/1000));prev=now;clock+=dt;step(dt);
 const w=$("game").clientWidth,h=$("game").clientHeight;if(shown!==w+"x"+h){shown=w+"x"+h;R3.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 let f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-stick.y,r=(keys.KeyD?1:0)-(keys.KeyA?1:0)+stick.x;
 if(playing){look.yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*2.2*dt;look.pitch=Math.max(-1.2,Math.min(1.2,look.pitch+((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*1.6*dt))}
 const len=Math.hypot(f,r);if(len>1){f/=len;r/=len}
 if(playing){const v=S.hand==="yarn"?P.vYarn:S.hand==="goods"||S.hand==="cloth"?P.vGood:P.walk,s=Math.sin(look.yaw),c=Math.cos(look.yaw),tx=(-s*f+c*r)*v,tz=(-c*f-s*r)*v;
  /* a loaded barrow or cart takes a moment to get going and to stop */
  const k=pushing()?Math.min(1,dt*4.5):1;vel.x+=(tx-vel.x)*k;vel.z+=(tz-vel.z)*k;me.x+=vel.x*dt;me.z+=vel.z*dt}
 collide();bounds();carryPhysics(dt);
 /* the ball is only the yarn still on it, including the part of a pull already under way */
 const frac=Math.max(0,unpulled()-(job&&job.kind==="pull"?(job.spun||0)*Math.min(P.G,unpulled()):0))/TOTAL;mr+=((frac>0?2+12.5*Math.sqrt(frac):.01)-mr)*Math.min(1,dt*3);mount.scale.setScalar(mr);mount.position.set(0,mr*.93,-42);mount.visible=!S.done;
 if(!S.done){const dx=me.x,dz=me.z+42,d=Math.hypot(dx,dz)||1,min=mr+.6;if(d<min){me.x=dx/d*min;me.z=-42+dz/d*min}}
 cam.position.set(me.x,1.75+(len>.1?Math.sin(clock*(pushing()?8:11))*(pushing()?.035:.06):0),me.z);cam.rotation.set(look.pitch,look.yaw,0);
 /* one turn per circumference of yarn pulled, eased, and never faster than a turn every 2 s */
 spinTo=Math.min(spinTo+reeled/Math.max(2,mr),spin+1.6);reeled=0;
 spin+=Math.min((spinTo-spin)*Math.min(1,dt*4),Math.PI*dt);yarnBall.rotation.x=-spin;
 /* the thread leaves from the surface of the ball at reel height */
 const dy=1.4-mr*.93,from=-42+Math.sqrt(Math.max(0,mr*mr-dy*dy)),L=Math.max(.1,-11-from);strand.scale.y=L;strand.position.z=from+L/2;strand.visible=!S.done&&from<-11;
 const wig=job?Math.sin(clock*14):0,knitting=job&&job.kind==="knit";animateHands(dt,len>.1&&playing);stretchThread();
 const t=target();arrow.visible=t>=0&&!S.done&&!job;if(t>=0)arrow.position.set(ST[t].x,4.2+Math.sin(clock*4)*.25,ST[t].z);arrow.rotation.y=clock*2;arrow.scale.setScalar(Math.max(.3,Math.min(.8,Math.hypot(me.x-arrow.position.x,me.z-arrow.position.z)/12)));
 {const w=new T.Vector3();for(const g of signs){g.getWorldPosition(w);const k=Math.max(.35,Math.min(1,Math.hypot(me.x-w.x,me.z-w.z)/9));g.scale.set(2.8*k,.7*k,1)}}
 /* automatic deliveries keep the line moving too */
 if(playing&&!S.done&&P.zip&&autoSold&&(autoT+=dt)>2.5&&ready()){autoT=0;autoSold=false;nextCustomer([1,2].map(i=>dyed(Math.max(0,firstReady()-i))))}
 moveCustomers(dt);moveTownsfolk(dt);wind.value=clock;animate(dt);
 {const n=S.bin<1?0:Math.min(5,1+Math.floor(Math.log10(S.bin)/1.3));tableYarn.forEach((b,i)=>b.visible=i<n);folded.forEach((q,i)=>q.visible=i<Math.ceil(S.out-.001));const k=Math.min(8,Math.ceil(S.sewn-.001));sewn[0].set(Array.from({length:Math.max(0,k)},(_,i)=>dyed(firstReady()+i)));for(const q of tableNeedles)q.visible=!knitting}
 {const on=!!job&&job.kind==="serve",q=on?Math.min(1,job.t/job.dur):0,load=on?Array.from({length:Math.min(8,Math.ceil(S.hn))},(_,i)=>carried(i)):[];
  packBag.root.visible=on;if(on)packBag.dye(load[0]||0);packPile.set(q<.75?load:[]);packPile.root.position.set(-.2,1.75-q*.7,0);packPile.root.scale.setScalar(1-q*.45)}
 {const t=S.done?-1:target();rings.forEach((r,i)=>{r.visible=!S.done;r.material.color.set(i===t?"#ffd21f":"#ffffff");r.material.opacity=i===t?.65+Math.sin(clock*4)*.25:.28})}
 sewNeedle.position.y=1.42+(job&&job.kind==="sew"||S.o.tailor&&S.cloth>=.001?Math.abs(Math.sin(clock*18))*.1:0);tailor.userData.work=S.cloth>=.001;
 /* the loom takes the centre spot and the table moves beside it */
 loom.visible=stands("loom");shuttle.position.x=run("loom")?Math.sin(clock*7)*.55:-.55;if(S.o.loom)for(const q of tableNeedles)q.visible=false;
 for(const e of extras)e.visible=!S.done&&(e.userData.need==="twin"?!!S.o.twin:stands(e.userData.need));moveGear(dt);
  {const pulling=!!job&&job.kind==="pull",sewing=!!job&&job.kind==="sew"||!!S.o.tailor&&S.cloth>=.001,busy=n=>n.startsWith("sew")?sewing&&P.sewId===n:n==="reel"||n==="wheel"?pulling:n==="auto"?!!S.o.auto&&S.bin>=.001:n==="twin"?run("mega"):n==="cbelt"||run(n);/* needle heads of the best sewing machine jab while cloth is being sewn; the press falls fast and lifts slowly */
   for(const n of stitch){const u=n.userData,on=busy(u.by),q=on?Math.max(0,Math.sin(clock*u.speed+u.phase)):0;n.position.y=u.y-u.drop*(u.by==="sew6"?q**4:q)}
   if(busy("sew6")){const hit=Math.sin(clock*4.5)>.97;if(hit&&!pressed&&Math.hypot(me.x,me.z-15.5)<14)sfx("press");pressed=hit}
   moving.forEach(b=>b.position.x=-1.45+((( busy("sew5")?clock*.9:0)+b.userData.i*.72)%2.9));
   for(const r of spun)if(busy(r.userData.by))r.rotation.x+=dt*(r.userData.by==="wheel"?1.5:4)*(boosted(1)||(sewing&&boosted(3)&&r.userData.by===P.sewId)?1.8:1);
   for(const a of bobbing)a.rotation.z=Math.sin(clock*1.5)*.18;bars.forEach(b=>b.position.y=b.userData.y+(run("mega")?Math.sin(clock*4)*.35:0))}
 /* the truck waits for anyone crossing in front of it */
 {const z=(truckAt%30)-15;if(!people.some(p=>p.g.visible&&Math.abs(p.g.position.x+21)<1.6&&p.g.position.z-z>-1&&p.g.position.z-z<4))truckAt+=9*dt;truck.position.set(-21,0,(truckAt%30)-15)}truck.rotation.y=-1.5708;wheel.rotation.z=run("crank")?clock*5:0;
  {const q=run("pedal")?Math.sin(clock*6):0;circHead.rotation.y=run("circ")?clock*4:0;beater.rotation.z=q*.3;treadles.forEach((p,i)=>p.rotation.z=(i?-q:q)*.14)}
 lumps.forEach((b,i)=>b.position.z=-21+((clock*(S.o.belt3?14:S.o.belt2?8:4)+i*1.3)%12));bolts.forEach((b,i)=>b.position.z=-4+((clock*(S.o.cbelt2?6:2.2)+i*1.43)%8.6));linkTick(clock);limitTick();doorTick(dt);
 finds.forEach((g,i)=>g.visible=i<S.found);
 cars.forEach((c,i)=>{c.visible=S.done;c.position.set(i%2?3:-3,0,((i%2?1:-1)*clock*12+i*30)%90*(i%2?1:1));c.position.z=((c.position.z+90)%60)-80});
 {const inShop=inRoom(1);if(!inShop)shopShut=true;const show=playing&&inShop&&!shopShut;if(show&&$("shopbox").hidden&&document.pointerLockElement)document.exitPointerLock();$("shopbox").hidden=!show}
 revealTick(dt);R3.clear();R3.render(scene,cam);if(!rv){R3.clearDepth();R3.render(hs,hc)}hudT+=dt;saveT+=dt;if(hudT>.1){hud();hudT=0}if(saveT>3){save();saveT=0}requestAnimationFrame(frame)}

