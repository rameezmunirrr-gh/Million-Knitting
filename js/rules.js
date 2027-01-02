/* ---------- collisions ---------- */
/* [x, z, half width, half depth, rounding, when it exists]. A circle is a box of size 0 with rounding. */
const own=id=>()=>stands(id),got=i=>()=>S.found>i;
const SOLIDS=[...WALLS,...TOWNTREES.map(([x,z])=>[x,z,0,0,.32]),...[-22,-8,7,16].flatMap(z=>[[-18,z,0,0,.1],[18,z,0,0,.1]]),...HOMES.map(([x,z])=>[x,z,0,0,2.9]),
 [0,-11,1.1,.55],[11,0,1.2,.7],[15,0,1.02,1.03,0,own("loom")],[-11,0,.55,1.3],[1.65,10.9,.5,.75],[-16.4,0,3.4,0,.4],[22.4,-15,.4,1.3],[0,0,1.1,1.1],[1.9,-11,.75,.03,0,()=>!S.done&&stands("reel")&&carrier()!=="reel"],
 [15,0,.62,.56,0,own("crank")],[0,11,1,.55],[0,15.49,.76,.32,0,own("sew1")],[0,16.2,0,0,.2,own("sew1")],[-.07,11.75,0,0,.3,own("tailor")],[10.55,2.4,.6,.15,0,()=>!S.done&&[1,2,3,4].some(i=>S.o["dye"+i])],
 ...[["needles",12.6,-2.6,.25,.25],["basket",3.8,-12,0,0,.6],["barrow",3.95,-12,1.15,.43],["tray",...GOODS_SPOT,.5,.35],["sack",...GOODS_SPOT,0,0,.5],["reel",3.6,-11,.95,.8],["cart",...GOODS_SPOT,.8,1.1],["sew2",0,15.5,.7,.43],["sew3",0,15.5,.7,.55],["sew4",0,15.5,1.45,.55],["sew5",0,15.5,1.85,.65],["sew6",0,15.5,1.15,1.2],["ctray",...CLOTH_SPOT,.36,.28],["csack",...CLOTH_SPOT,.55,.75],["ccart",...CLOTH_SPOT,.92,1.2],["auto",15,-3.2,.3,.3],
  ["motor",15,0,.75,1.2],["loader",4.7,-15.9,.6,.6],["wheel",-5,-11,1.9,.6],["drum",15,.2,1.2,1.62],["mega",15,0,.8,1.89],["twin",15,4,.8,2.2]].map(([id,x,z,hx,hz,r=0])=>[x,z,hx,hz,r,own(id)]),[15,0,0,0,.85,own("circ")],[15.18,0,.95,1.07,0,own("pedal")],
 [-4,-20,0,0,.3,got(0)],[14.5,-20.5,0,0,.55,got(1)],[-14.5,-14,0,0,1,got(2)],[20.5,12,0,0,.1,got(3)],[-22.5,9.5,0,0,1.2,got(4)],[15,18.5,0,0,1.1,got(5)],
 [-8,25,2.5,2,0,got(6)],[-14,21,2.5,1.2,0,got(7)],[20,16,0,0,1.5,got(8)],
 ...[[-23,5],[-23.8,-4],[22,7],[22,-2],[-19,18],[-23,10],[13,25],[7,25],[16,-20],[-16,-20]].map(([x,z])=>[x+.4,z,0,0,.6])];
/* low run of the yarn conveyor, a slanted line outside the pulling and knitting areas */
/* the legs of the yarn counter beside the road */
for(const k of[-1,1])SOLIDS.push([BOARD_AT.x+k*1.6*Math.cos(BOARD_AT.turn),BOARD_AT.z-k*1.6*Math.sin(BOARD_AT.turn),0,0,.2]);
for(let i=-5;i<=5;i++)SOLIDS.push([10.5+i*.75,-10.5+i*.75,0,0,.5,own("belt")]);
const inRoom=i=>i===1?Math.abs(me.x)<SH&&Math.abs(me.z)<SH:Math.abs(me.x-ROOMS[i][0])<3.9&&Math.abs(me.z-ROOMS[i][1])<3.4;
const atRobe=()=>Math.hypot(me.x-22,me.z+15)<2.4;
/* the tailor's box goes where he does */
const tailorBox=SOLIDS.find(q=>q[0]===-.07&&q[1]===11.75);tailorBox.tailor=true;
/* a carrier travelling with you must not block you; the motor's box moves with it */
for(const q of SOLIDS){if(q[0]===15&&q[1]===-3.2)q.auto=true;for(const[id,x,z]of[["reel",3.6,-11],["barrow",3.95,-12],["basket",3.8,-12],["cart",...GOODS_SPOT],["sack",...GOODS_SPOT],["tray",...GOODS_SPOT],["ctray",...CLOTH_SPOT],["csack",...CLOTH_SPOT],["ccart",...CLOTH_SPOT]])if(q[0]===x&&q[1]===z){const on=q[5];q[5]=()=>on()&&carrier()!==id}}
/* stay inside the round town or on the road */
function inTown(px,pz,r=.4){const d=Math.hypot(px,pz),R=29.8-r,W=13.2-r;if(d<=R||(Math.abs(px)<=W&&pz<0&&pz>=-78))return[px,pz];
 const a=[px*R/d,pz*R/d],b=[Math.max(-W,Math.min(W,px)),Math.max(-78,Math.min(0,pz))],far=q=>Math.hypot(q[0]-px,q[1]-pz);return far(a)<far(b)?a:b}
function bounds(){[me.x,me.z]=inTown(me.x,me.z)}
const OUTFITS=[["teal","#0f7c78"],["red","#c0392b"],["blue","#2f62c9"],["purple","#7a4bb5"],["mustard","#d69a12"]];
let wear=()=>M(SLEEVE).color.set(OUTFITS[(S.outfit||0)%OUTFITS.length][1]);
/* the truck moves, so its box is rebuilt every frame. They come first so fixed walls and posts win */
const movers=()=>[...townBodies(),...truckBodies()];
/* moves a circle of radius R out of everything solid */
function pushOut(px,pz,R,list){for(const[x,z,hx,hz,round=0,on]of list){if(on&&!on())continue;
 const dx=px-x,dz=pz-z,ex=dx-Math.max(-hx,Math.min(hx,dx)),ez=dz-Math.max(-hz,Math.min(hz,dz)),d=Math.hypot(ex,ez),min=R+round;
 if(d>=min)continue;
 if(d>1e-6){px+=ex/d*(min-d);pz+=ez/d*(min-d)}
 else if(hx+min-Math.abs(dx)<hz+min-Math.abs(dz))px=x+(dx<0?-1:1)*(hx+min);
 else pz=z+(dz<0?-1:1)*(hz+min)}
 return[px,pz]}
function collide(){[me.x,me.z]=pushOut(me.x,me.z,.4,[...movers(),...SOLIDS])}
/* ---------- play ---------- */
const me={x:19,z:-15},look={yaw:1.5708,pitch:.02},keys={},stick={x:0,y:0};
const unpulled=()=>Math.max(0,TOTAL-S.used-S.bin-S.out-S.cloth-S.sewn-S.hn-(S.lorry||0));
/* the clothes in your bags, as one piece code per bag to draw */
const bagCodes=max=>S.hand==="goods"?Array.from({length:Math.max(1,Math.min(max,Math.ceil(S.hn-.001)))},(_,i)=>carried(i)):[];
/* really inside a station's circle, with none of the leeway nearest() gives for staying there */
function inStation(i){if(inRoom(1))return false;const s=ST[i],id=pushing();return Math.hypot(me.x-s.x,me.z-s.z)<2.8||!!id&&hullPoints(id,CR.id===id?CR.h:look.yaw).some(q=>Math.hypot(q.x-s.x,q.z-s.z)<2.7+q.r*.5)}
/* walking into the selling place with bags sells them as soon as a customer is there. No key needed */
function sellBags(){if(S.hand!=="goods"||!ready()||!inStation(2))return;
 const m=S.hn,kinds=bagCodes(8);S.hand=null;S.hn=0;sell(m);nextCustomer(kinds,m);
 say(m<=2?`Sold ${(m>1?[0,1]:[0]).map(i=>ART[KINDS[carried(i)%6]]).join(" and ")} for ${cash(m*P.price)}.`:`Sold ${fmt(m)} m of clothes for ${cash(m*P.price)}.`);sfx("sell");save()}
/* a station counts when you stand at it, or any part of what you push is inside its circle. You stay at it until you step well away */
let lastST=-1;
function nearest(){if(inRoom(1))return lastST=-1;const id=pushing(),load=id?hullPoints(id,CR.id===id?CR.h:look.yaw):[];
 const i=ST.findIndex(s=>Math.hypot(me.x-s.x,me.z-s.z)<2.8||load.some(q=>Math.hypot(q.x-s.x,q.z-s.z)<2.7+q.r*.5));
 if(i>=0)return lastST=i;const s=ST[lastST];return s&&Math.hypot(me.x-s.x,me.z-s.z)<7.2?lastST:-1}
/* S.dm lists [first piece number, colours] so clothes already waiting keep theirs when a dye is bought */
/* a new garment takes the next shape and the next colour you own */
function dyed(n){let c=S.dm[0][1];for(const[from,set]of S.dm)if(n>=from)c=set;return n%6+6*c[(n+Math.floor(n/6))%c.length]}
function sew(m){if(m<=0)return;S.cloth-=m;S.sewn+=m}
/* S.first numbers the oldest finished piece still on the table. A piece's number fixes its shape and colour,
   so no list is needed however many pieces are waiting */
const firstReady=()=>Math.floor(S.first+1e-6);
/* kind of the i-th piece being carried */
const carried=i=>dyed(S.ht+i);
function sell(m){S.used+=m;S.money+=m*P.price}
/* the station that needs you next, or -1 when everything runs itself */
function target(){if(S.hand==="yarn")return 1;if(S.hand==="goods")return 2;if(S.hand==="cloth")return 3;
 if((!P.tailor&&S.cloth>=.001)||(!P.zip&&S.sewn>=.001))return 3;
 if(!P.cbelt&&S.out>0&&(S.out>=P.DC||S.bin<.001||P.auto))return 1;if(!P.auto&&S.bin>=.001)return 1;
 if(unpulled()>=.001&&(!P.belt||S.o.loader))return 0;if(!P.cbelt&&S.out>0)return 1;return -1}
/* knitting lasts only while E, Space, the mouse button or Use is held down */
let mouseHeld=false,actHeld=false,knitT=0;
/* metres pulled since the last frame; the loop turns the yarn ball by this much */
let reeled=0;
/* what is on the ball right now: not yet pulled, less whatever the pull under way (or left on the reel) has taken */
const onBall=()=>Math.max(0,unpulled()-(job&&job.kind==="pull"?job.spun||0:S.wound||0)*Math.min(P.G,unpulled()));
const holding=()=>!!(keys.KeyE||keys.Space||mouseHeld||actHeld);
/* by hand or loom it is one piece at a time; the bigger machines still make a batch */
/* the loader and the winding wheel pull far more than any cart holds, so the yarn goes to the loom by itself */
const hauled=()=>!!(S.o.loader||S.o.wheel);
const knitTime=()=>P.K<=2?P.tk/P.K:P.tk;
const canKnit=()=>playing&&!S.done&&nearest()===1&&!S.hand&&!P.auto&&S.bin>=.001&&outRoom()>=.001;
const canSew=()=>playing&&!S.done&&nearest()===3&&!S.hand&&!P.tailor&&S.cloth>=.001&&sewnRoom()>=.001;
const sewTime=()=>P.st;
/* holding E beside an automated knitter or the hired tailor makes it work faster. Beside means at its station or at the machine */
const BOOST=1.2,MACHINE_AT={1:[15,0],3:[0,15.5]};
const beside=i=>nearest()===i||Math.hypot(me.x-MACHINE_AT[i][0],me.z-MACHINE_AT[i][1])<3.5;
const boostable=i=>playing&&!S.done&&(i===1?P.auto&&S.bin>=.001&&outRoom()>=.001:P.tailor&&S.cloth>=.001&&sewnRoom()>=.001)&&beside(i);
const boosted=i=>holding()&&boostable(i);
/* against you sewing: slow on his own, as fast as you while you hold E beside him */
const tailorPace=()=>boosted(3)?1:P.tp;
let boostTick=0;
function start(kind,dur,i){job={kind,dur,i,t:0};if(kind==="knit"||kind==="sew")job.t=job.from=Math.min(knitT,dur*.95);sfx("start")}
/* letting go keeps the half-made piece for later. A quick tap picks up finished goods instead */
/* every action is a hold: letting go stops it. Weaving and sewing keep their progress */
function release(){if(job.kind==="knit"||job.kind==="sew")knitT=job.t;if(cranking())S.wound=job.t/job.dur;job=null}
function act(){if(!playing||S.done)return;const i=nearest();
 if(atRobe()){if(!job)start("change",.6,i);return}
 if(inRoom(1)){shopShut=!shopShut;return}
 if(job)return;
 if(i<0&&(boostable(1)||boostable(3)))return;
 if(i<0){const t=target();say(t<0?"Everything is running by itself. Buy upgrades from the shop.":`Walk to the sign "${ST[t].num}. ${ST[t].n}" first.`);return}
 if(i===0){if(S.hand==="goods"||S.hand==="cloth")say("Your hands are full.");else if(S.hand==="yarn")say("Take this yarn to the knitting table.");else if(unpulled()<.001)say("No yarn left to pull.");else{start("pull",P.tg,0);if(stands("reel")){job.spun=S.wound||0;job.t=job.spun*job.dur}}}
 if(i===3){if(S.hand==="cloth")start("drop",P.dump,3);else if(S.hand)say(S.hand==="goods"?"Take your bags to the stall.":"Take this yarn to the loom.");else if(!P.tailor&&S.cloth>=.001&&sewnRoom()>=.001)start("sew",sewTime(),3);else if(!P.zip&&S.sewn>0)start("take",P.pack,3);else if(!boostable(3))say(sewnRoom()<.001?"The table is full. The zipline is clearing it.":"Nothing to sew yet. Bring cloth from the loom.")}
 if(i===1){if(S.hand==="cloth")say("Take this cloth to the sewing table.");else if(S.hand==="yarn")start("drop",P.dump,1);else if(S.hand==="goods")say("Take your bags to the stall.");
   else if(!P.auto&&S.bin>=.001&&outRoom()>=.001)start("knit",knitTime(),1);else if(!P.cbelt&&S.out>0)start("take",P.dump,1);else if(!boostable(1))say(outRoom()<.001?"The table is full. The conveyor is clearing it.":"Nothing to knit yet. Bring yarn from the reel.")}
 if(i===2)say(S.hand==="goods"?"The next customer is stepping up. Your bags sell when they arrive.":"Bring bags of clothes here to sell them.")}
function done(k,i){
 if(k==="pull"){S.wound=0;const m=Math.min(P.G,unpulled());if(hauled()){S.bin+=m;say(`${Math.floor(m).toLocaleString("en-US")} m went straight to the loom.`)}else{S.hand="yarn";S.hn=m}}
 if(k==="drop"){if(i===3)S.cloth+=S.hn;else S.bin+=S.hn;S.hand=null;S.hn=0;}
 if(k==="knit"){const m=Math.min(P.K<=2?1:P.K,S.bin,outRoom());knitT=0;S.bin-=m;S.out+=m;S.made++;if(holding()&&canKnit()){start("knit",knitTime(),1);job.chained=true}}
 if(k==="change"){S.outfit=((S.outfit||0)+1)%5;wear();say(`You changed into your ${OUTFITS[S.outfit][0]} outfit.`);save()}
 if(k==="take"&&i===1){S.hand="cloth";S.hn=Math.min(P.DC,S.out);S.out-=S.hn}
 if(k==="sew"){knitT=0;sew(Math.min(P.SK,S.cloth,sewnRoom()));if(holding()&&canSew()){start("sew",sewTime(),3);job.chained=true}}
 if(k==="take"&&i===3){S.hand="goods";S.ht=firstReady();S.hn=Math.min(P.D,S.sewn);S.sewn-=S.hn;S.first+=S.hn}}
/* one long hold carries on to the next job at the same station: unload, knit or sew, then pick up */
let chain=null;
function carryOn(){if(!holding()||nearest()!==chain){chain=null;return}if(job)return;const i=chain;
 if(canKnit()&&i===1)start("knit",knitTime(),1);else if(canSew()&&i===3)start("sew",sewTime(),3);
 else if(!S.hand&&(i===1&&!P.cbelt&&S.out>=.001||i===3&&!P.zip&&S.sewn>=.001))start("take",i===3?P.pack:P.dump,i);else return;
 job.chained=true}
let skp=0,autoSold=false;
function step(dt){if(S.done||!playing)return;if(S.used>0||S.hn>0)S.time+=dt;
 sellBags();
 if(job&&!holding())release();
 if(job){if(job.i!==nearest()){job=null}else if(!cranking()||job.ready){job.t+=dt;if((job.tick=(job.tick||0)-dt)<=0&&(job.kind==="pull"||job.kind==="knit"||job.kind==="sew")){job.tick=job.kind==="sew"?.11:.19;sfx(job.kind)}if(job.kind==="pull"){const q=Math.min(1,job.t/job.dur);reeled+=(q-(job.spun||0))*Math.min(P.G,unpulled());job.spun=q}if(job.t>=job.dur){const k=job.kind,i=job.i;job=null;done(k,i);if(k!=="change"&&holding())chain=i}}}
 if(chain!==null)carryOn();
 if(!job&&(boosted(1)||boosted(3))){if((boostTick-=dt)<=0){boostTick=.16;sfx(boosted(1)?"knit":"sew")}}
 /* machines that work without you */
 if(P.belt){const room=Math.max(0,P.bin-S.bin);const m=Math.min(P.belt*dt,room,unpulled());S.bin+=m;reeled+=m}
 if(P.auto){kp+=dt/P.tk*(boosted(1)?BOOST:1);const cycles=Math.floor(kp);if(cycles){kp-=cycles;const m=Math.min(cycles*P.K,S.bin,outRoom());S.bin-=m;S.out+=m;S.made+=cycles}}
 if(P.tailor){skp+=dt/P.st*tailorPace();const c=Math.floor(skp);if(c){skp-=c;sew(Math.min(c*P.SK,S.cloth,sewnRoom()))}}
 if(P.cbelt){const c=Math.min(P.cbelt*dt,S.out);S.out-=c;S.cloth+=c}
 truckStep(dt);
 /* the zipline carries its share all the time. With a truck, it works while the truck is out, and the truck takes the rest */
 if(P.zip&&(!S.o.truck||lorry.state!=="load")){const m=Math.min(P.zipRate*dt,S.sewn);if(m>0){S.sewn-=m;S.first+=m;sell(m);autoSold=true;autoQty+=m}}
 while(S.n<FREE.length&&S.used>=FREE[S.n][0]-1e-6){say(`Free upgrade: ${FREE[S.n][1].toLowerCase()}.`);S.n++;P=params(S.o,S.n);sfx("free");save()}
 while(S.found<FINDS.length&&S.used>=FINDS[S.found][1]){say(`A ${FINDS[S.found][0].toLowerCase()} came out of the yarn!`);S.found++;sfx("find")}
 if(TOTAL-S.used<.5){S.used=TOTAL;S.done=true;job=null;S.hand=null;S.hn=0;save();finish()}}
function buy(id){const it=shopList(S.o).find(x=>x.id===id);if(!it||S.money<it.price-1e-6)return;S.money-=it.price;S.o[id]=(S.o[id]||0)+1;if(id.startsWith("dye")){const from=Math.ceil(S.first+S.sewn-1e-6);S.dm=S.dm.filter(m=>m[0]<from).concat([[from,owned(S.o)]]);recolour()}P=params(S.o,S.n);say(`${it.name}: ${it.eff.toLowerCase()}.`);sfx("buy");shopKey=null;save();hud();placeTailor();if(EQ.some(e=>e[0]===id))reveal(id,it)}
/* the one line of guidance, as [key to hold, what it does]. Empty when the screen already shows it */
function guide(){const t=target(),i=nearest(),key=touch?"Use":"E",hold=x=>[key,x],none=["",""];
 if(S.done)return none;
 if(atRobe())return job?none:hold("Change clothes");
 if(inRoom(1))return shopShut?(touch?["Tap","Open shop"]:["E","Open shop"]):none;
 const help=boostable(1)?1:boostable(3)?3:0;
 if(help&&holding())return["",help===3?"Tailor at full speed":`Machine +${Math.round((BOOST-1)*100)}%`];
 if(job)return none;
 if(help&&!(i===help&&!S.hand&&(help===1?!P.cbelt&&S.out>=.001:!P.zip&&S.sewn>=.001)))return hold(help===1?"Speed up knitting":"Speed up sewing");
 if(t<0)return none;
 if(i===3&&canSew())return hold("Sew");
 if(i===1&&canKnit())return hold(S.o.loom?"Weave":"Knit");
 if(i===1&&!S.hand&&!P.cbelt&&!P.auto&&outRoom()<.001)return hold("Table full: pick up cloth");
 if(i===3&&!S.hand&&!P.zip&&!P.tailor&&sewnRoom()<.001)return hold("Table full: pack clothes");
 if(i===t){if(t===2)return none;return hold(t===0?"Pull yarn":t===1?(S.hand?"Unload yarn":"Pick up cloth"):S.hand?"Unload cloth":"Pack clothes")}
 return["",t===2?"Take your bags to the stall":`Go to ${ST[t].num}. ${ST[t].n}`]}
/* a counter rolls to its new total through the figures in between, however big the jump. It takes about as long as the
   gap since the last change, so a busy counter never stands still */
function roller(){let shown=null,goal=0,rate=0,since=0;
 return(value,dt)=>{since+=dt;if(shown===null)shown=goal=value;
  if(value!==goal){const time=value<shown?.5:Math.max(.5,Math.min(2.5,since*1.15));goal=value;rate=Math.abs(goal-shown)/time;since=0}
  const left=goal-shown,step=rate*dt*(.85+Math.random()*.3);/* uneven steps, so the last figures keep changing too */
  shown=Math.abs(left)<=step?goal:shown+Math.sign(left)*step;return shown}}
const rollCash=roller(),rollYarn=roller();let boardT=0;
function counters(dt){const money=cash(rollCash(S.money+1e-6,dt));
 for(const el of[$("money"),$("chapter").querySelector("b")])if(el&&el.textContent!==money)el.textContent=money;
 /* the board is a picture that has to be redrawn, so 30 times a second is enough */
 onBoard=rollYarn(onBall(),dt);const yarn=Math.ceil(onBoard);if((boardT+=dt)>.033){boardT=0;yarnBoard(yarn)}}
function hud(){
 const held=S.hand?`Carrying ${fmt(S.hn)} ${S.hand==="goods"?"clothes":`m ${S.hand}`}`:"";
 $("inv").textContent=held;$("inv").hidden=!held;
 const [key_,text]=guide(),goal=(key_?`<kbd>${key_}</kbd>`:"")+text;
 if($("goal").dataset.now!==goal){$("goal").dataset.now=goal;$("goal").innerHTML=goal}$("goal").hidden=!goal;
 $("cyc").parentElement.hidden=!job;$("cyc").style.width=job?Math.min(100,job.t/job.dur*100)+"%":"0";
 $("chapter").innerHTML=`Your money: <b>${$("money").textContent}</b> · ${Object.values(S.o).reduce((a,b)=>a+b,0)} of ${EQ.length+AD.length*4} bought · Free upgrades: ${S.n} of ${FREE.length}`+(S.n<FREE.length?`, next at ${fmt(FREE[S.n][0])} m`:"");
 const key=JSON.stringify(S.o);if(key!==shopKey){shopKey=key;catalogue()}
 shopRefresh()}
const FINDS=[["Lost button",40],["Teapot",600],["Bicycle",8e3],["Umbrella stand",1e5],["Sleepy cow",1e6],["Piano",1e7],["Whole house",5e7],["School bus",2e8],["Lighthouse",5e8],["Giant paw print",9.5e8]];
function finish(){me.x=0;me.z=-7;look.yaw=0;look.pitch=.1;document.exitPointerLock&&document.exitPointerLock();const m=Math.floor(S.time/60);
 $("endtext").textContent=`You unravelled all 1,000,000,000 metres in ${Math.floor(m/60)} h ${m%60} min. The road is open, cars are driving through and the whole town is celebrating you.`;$("end").hidden=false}
S.found=S.found||0;
