/* Things that make the works add up: a seller and stock at the stall, cloth waiting on the sewing table, a truck driver,
   a yarn bin and a parcel store that grow, piles for big amounts and a few pieces of furniture. Loads after sky.js */
let craneTick=()=>{},sellerTick=()=>{},outFeed=()=>{};
/* A stack that is delivered, not just shown. Each new piece comes in from `from` spread out flat, folds up on the way
   and lands in its own place. Call the result with how many the stack should hold */
function feed(slots,parent,from){let shown=-1,wait=0;const air=[];
 return(want,dt,travels=true)=>{want=Math.max(0,Math.min(slots.length,want));
  if(shown<0||!travels||want<shown)shown=want;
  while(air.length&&shown+air.length>want)parent.remove(air.pop().q);
  if((wait-=dt)<=0&&shown+air.length<want){const to=slots[shown+air.length],q=to.clone();q.visible=true;parent.add(q);air.push({q,to,t:0});wait=.3}
  for(const f of air){f.t+=dt;const u=Math.min(1,f.t/.8),e=u*u*(3-2*u),fold=Math.max(0,(u-.55)/.45),a=from(),b=f.to.position;
   f.q.position.set(a[0]+(b.x-a[0])*e,a[1]+(b.y-a[1])*e+Math.sin(u*Math.PI)*.95,a[2]+(b.z-a[2])*e);
   f.q.scale.set(1.5-.5*fold,.3+.7*fold,1.35-.35*fold);f.q.rotation.y=f.to.rotation.y}
  while(air.length&&air[0].t>=.8){parent.remove(air.shift().q);shown++}
  slots.forEach((m,i)=>m.visible=i<shown)}}
{
/* ---------- the stall: samples on the counter, and a seller once sales run by themselves ---------- */
const stock=Array.from({length:5},(_,i)=>{const w=wardrobe(scene,.52);w.root.position.set(-11,1.05,-.92+i*.46);w.root.rotation.y=1.5708+Math.sin(i*3)*.2;return w});
window.forceMan=false;const seller=person("#c4356f");seller.position.set(-11,0,-1.95);seller.rotation.y=Math.atan2(-2,1.95);
seller.visible=false;SOLIDS.push([-11,-1.95,0,0,.35,()=>!!S.o.zip]);
/* ---------- the seller packs each order in a hurry: huss, huss, huss ---------- */
{const HOME=[-11,-1.95,Math.atan2(-2,1.95)],WORK=[-12.05,-.85,.15],DUR=2.4,HUSS=[.5,1,1.5];
 const basket=makeBasket(scene);basket.root.position.set(-12.15,.25,-.05);basket.root.scale.setScalar(1.35);
 const bags=[-.22,.06,.34].map((z,i)=>{const b=shoppingBag(scene);b.root.position.set(-12.2+i%2*.12,.2,z);return b});
 const hand=Array.from({length:3},()=>wardrobe(scene,.42));
 /* speech over his head. Taken out of the station signs, which get resized and shown again by other code */
 const says=["Huss!","Huss, huss!","Huss, huss, huss!"].map(t=>{const o=sign(t,0,2.3,0,seller);signs.pop();o.scale.set(1.8,.45,1);o.material.depthTest=false;o.renderOrder=9;return o});
 const hide=()=>{basket.root.visible=false;for(const o of[...bags,...hand,])o.root.visible=false;for(const s of says)s.visible=false};
 let said=0,how="",load=[],busy=0;
 hide();
 packer={dur:DUR,ready:()=>seller.visible,
  start(s){hide();said=0;how=carrierFor(s.m);busy=1;
   if(how==="trolley"){holdUp(s.c,s.kinds,s.m);s.c.g.userData.carry=false;load=s.c.trolley.load.filter(w=>w.root.visible)}
   else if(how==="basket"){basket.root.visible=true;load=basket.load.slice(0,Math.min(6,Math.ceil(s.m/10)));basket.load.forEach((w,i)=>{if(load[i])w.show(s.kinds[i%s.kinds.length])})}
   else{load=[];bags.forEach((b,i)=>{b.root.visible=i<Math.min(3,Math.ceil(s.m/4));b.dye(s.kinds[i%s.kinds.length])})}
   for(const w of how==="basket"?basket.load:load)w.root.visible=false},
  tick(s){const k=Math.max(0,Math.min(1,(s.t-.35)/(DUR-.6)));load.forEach((w,i)=>w.root.visible=i<Math.floor(k*load.length+.01));
   /* piece after piece, off the counter and down into it */
   hand.forEach((w,i)=>{const u=(s.t*2.6+i/3)%1,on=s.t>.35&&s.t<DUR-.2;w.root.visible=on;if(!on)return;w.show(s.kinds[i%s.kinds.length]);
    const to=how==="trolley"?.95:.42;w.root.position.set(-11.05+(-12.1+11.05)*u,1.12+(to-1.12)*u+Math.sin(u*Math.PI)*.45,-.55+.5*u);w.root.rotation.y=u*4});
   if(said<HUSS.length&&s.t>=HUSS[said]){said++;if(Math.hypot(me.x+11,me.z)<14)sfx("huss")}
   /* drawn over the stall's posts, so only close by, or it would show through houses */
   says.forEach((o,i)=>o.visible=i===said-1&&Math.hypot(me.x+11,me.z)<14)},
  end(){hide();busy=0}};
 /* he steps up beside the order, bends to it and works both arms; afterwards he goes back to his place */
 sellerTick=dt=>{if(!seller.visible){if(busy){busy=0;hide()}return}
  const[x,z,yaw]=busy?WORK:HOME,p=seller.position,d=Math.hypot(x-p.x,z-p.z),step=Math.min(d,dt*4);
  if(d>.001){p.x+=(x-p.x)/d*step;p.z+=(z-p.z)/d*step}
  seller.rotation.y+=Math.atan2(Math.sin(yaw-seller.rotation.y),Math.cos(yaw-seller.rotation.y))*Math.min(1,dt*10);
  if(!busy||d>.15)return;const f=FOLK.find(o=>o.g===seller);f.body.rotation.x=.3;f.head.rotation.set(.3,0,0);
  f.arms.forEach((m,i)=>{const w=clock*18+i*Math.PI;m.sh.rotation.set(-1+Math.sin(w)*.55,0,m.k*.08);m.el.rotation.x=-.8+Math.cos(w)*.45})}}
/* ---------- cloth waiting on the sewing table, and the packing table's stock ---------- */
const waiting=Array.from({length:6},(_,i)=>{const m=folded_(scene,"#e8739f",.36,.44,-.72,1.022+i*.047,11.05,3,.015);m.rotation.y=Math.sin(i*5)*.08;return tint(m,i)});
/* off the needles, or out of the side of the machine, on to the knitting table */
outFeed=feed(folded,tableG,()=>P.mach==="needles"?[-.1,1.14,-.35]:[3.2,1.25,.1]);
/* off the end of the cloth conveyor on to the sewing table */
const clothFeed=feed(waiting,scene,()=>[.45,1.12,11.15]);
const packed=packing.children.filter(o=>o.userData.cloth);
/* ---------- the truck's driver ---------- */
window.forceMan=true;const driver=person("#2f62c9",truck);window.forceMan=false;driver.scale.setScalar(.74);driver.position.set(1.62,.74,0);driver.rotation.y=1.5708;driver.userData.sit="rest";
/* ---------- the yarn bin at the end of the conveyor ---------- */
const bin=group(12.2,0,-5.2);
box(1.7,.1,1.3,"#7b553a",0,.06,0,bin);for(const x of[-.85,.85])for(const z of[-.65,.65])box(.1,1.15,.1,"#5e3c22",x,.57,z,bin);
for(const y of[.35,.7,1.05]){for(const z of[-.65,.65])box(1.7,.1,.05,"#b5854a",0,y,z,bin);for(const x of[-.85,.85])box(.05,.1,1.3,"#b5854a",x,y,0,bin)}
const binYarn=Array.from({length:24},(_,i)=>yarn(bin,.23,-.54+(i%4)*.36,.34+Math.floor(i/8)*.34,-.24+Math.floor(i%8/4)*.48,i%3?PINK:ROSE));
SOLIDS.push([12.2,-5.2,.9,.7,0,()=>!!S.o.belt]);
/* ---------- the parcel store, which grows with its upgrades ---------- */
const store=group(-15.2,0,-4.6);store.rotation.y=1.5708;
box(3,.08,1.9,"#8f8777",0,.05,0,store);for(const x of[-1.4,1.4])for(const z of[-.85,.85])box(.12,2.3,.12,"#5e3c22",x,1.15,z,store);
box(3.3,.12,2.3,"#c4356f",0,2.38,0,store);for(let i=0;i<6;i++)box(.55,.13,2.32,"#ffffff",-1.38+i*1.1,2.385,0,store).visible=i<3;
for(const y of[.75,1.45])box(2.8,.06,.8,"#a46a3f",0,y,-.45,store);
const storeParcels=Array.from({length:15},(_,i)=>parcel(store,-1.05+(i%5)*.52,.3+Math.floor(i/5)*.7,-.45,.42));
sign("Parcel store",0,3,0,store);SOLIDS.push([-15.2,-4.6,.95,1.5,0,()=>storeLevel()>0]);
function storeLevel(){return S.o.zip?(S.o.shed||0)+(S.n>=15?1:0):0}
/* ---------- piles beside a table when it holds far more than it can show ---------- */
function pile(x,z){const g=group(x,0,z),crates=Array.from({length:8},(_,i)=>{const c=group((i%2)*.62,Math.floor(i/4)*.5,Math.floor(i%4/2)*.62,g);
  box(.56,.06,.56,"#7b553a",0,.05,0,c);for(const s of[-1,1]){box(.56,.2,.04,"#b5854a",0,.18,s*.27,c);box(.04,.2,.56,"#b5854a",s*.27,.18,0,c)}
  for(let k=0;k<3;k++)tint(folded_(c,"#e8739f",.44,.46,0,.09+k*.09,0,3,.028),i+k);
  /* the crate itself is one shape; the cloth in it stays separate so that it can be dyed */
  {const wood=group(0,0,0,c);for(const m of[...c.children])if(m.isMesh&&!m.userData.cloth)wood.add(m);merge(wood)}return c});
 /* one more crate for every time the amount grows fourfold past what the table shows */
 const show=n=>{const k=n<=16?0:Math.min(8,Math.ceil(Math.log(n/16)/Math.log(4)));crates.forEach((c,i)=>c.visible=i<k)};
 show(0);return show}
const clothPileUp=pile(-2.35,10.4),outPileUp=pile(11.5,1.15),sewnPileUp=pile(-2.35,11.75);
SOLIDS.push([-2.05,10.7,.6,.6,0,()=>S.cloth>16],[11.8,1.45,.6,.5,0,()=>S.out>16],[-2.05,12.05,.6,.6,0,()=>S.sewn>16]);
/* ---------- dye splashes from the pots onto the cloth as it is made ---------- */
const drops=Array.from({length:12},()=>ball(.05,"#ffffff",0,0,0));
/* ---------- what you wear: shoes and a shoulder strap, seen when you look down ---------- */
const soles=legs_.flatMap(({knee})=>knee.children.filter(m=>m.material===M("#e8919c")));
const wings=legs_.map(({knee})=>[-1,1].map(s=>box(.012,.035,.16,"#ffffff",s*.071,-.375,-.09,knee)));
const strap=group(0,0,0,torso);box(.05,.62,.015,"#7b553a",0,.33,-.135,strap).rotation.z=.5;box(.07,.07,.02,"#f2b134",-.03,.38,-.146,strap);
/* ---------- the found things: the ones that were hard to recognise, and all of them face the town ---------- */
finds.forEach(g=>g.rotation.y=Math.atan2(-g.position.x,-g.position.z));
const remake=i=>{finds[i].clear();return finds[i]},B=(g,w,h,d,c,x,y,z)=>box(w,h,d,c,x,y,z,g);
{const g=remake(5),K="#1b1b22";B(g,2,1.25,.7,K,0,.9,-.1);B(g,2.1,.08,.8,K,0,1.57,-.1);B(g,1.9,.12,.4,K,0,.8,.42);B(g,1.75,.04,.3,"#ffffff",0,.88,.45);
 for(let i=0;i<14;i++)if(i%7!==2&&i%7!==6)B(g,.06,.03,.18,K,-.8+i*.125,.92,.39);for(const x of[-.92,.92]){B(g,.12,.8,.12,K,x,.4,.5);B(g,.12,.3,.6,K,x,.15,-.1)}
 B(g,.55,.35,.03,"#f8f0dc",0,1.25,.27);for(const y of[1.18,1.25,1.32])B(g,.4,.015,.005,K,0,y,.29);B(g,1,.08,.35,"#c4356f",0,.5,1.05);for(const x of[-.4,.4])B(g,.08,.46,.08,K,x,.23,1.05)}
{const g=remake(4),W="#f4f1ea",K="#26242a",P="#e8a0a0";
 /* a cow asleep, legs folded under it */
 ball(.75,W,0,.62,0,g).scale.set(1.5,.85,1);for(const[x,y,z,r]of[[-.55,1.05,.3,.28],[.35,1.1,-.25,.33],[.75,.75,.55,.22],[-.8,.7,-.5,.25]])ball(r,K,x,y,z,g).scale.y=.55;
 const head=group(1.25,.85,.25,g);ball(.38,W,0,0,0,head);ball(.24,P,.1,-.13,.24,head).scale.set(1.1,.75,.8);for(const s of[-1,1]){cone(.07,.24,"#d9c58a",s*.2,.36,0,head).rotation.z=-s*.5;ball(.13,K,s*.38,.12,0,head).scale.set(1.3,.6,.5);box(.12,.025,.02,K,s*.14,.07,.355,head)}
 for(const[x,z]of[[.7,.65],[-.55,.65]])box(.55,.2,.24,W,x,.12,z,g);cyl(.035,.035,.8,W,-1.15,.4,.35,g).rotation.z=1.1;ball(.11,K,-1.52,.22,.35,g);ball(.12,"#f2b134",1.25,.5,.45,g)}
{const g=remake(2),R="#d1495b",K="#252a4a",V3_=p=>new T.Vector3(...p);
 for(const x of[-.7,.7]){mesh(new T.TorusGeometry(.48,.05,8,28),K,x,.52,0,g);for(let k=0;k<4;k++)B(g,.015,.92,.015,"#c9ced8",x,.52,0).rotation.z=k*.785;ball(.07,"#c9ced8",x,.52,0,g)}
 const tube=(a,b,c=R)=>strut(g,a,b,.04,c),hub=[0,.45,0],seat=[-.3,1.12,0],neck=[.48,1.12,0];
 tube([-.7,.52,0],hub);tube(hub,seat);tube([-.7,.52,0],seat);tube(seat,neck);tube(hub,neck);tube(neck,[.7,.52,0]);tube(neck,[.4,1.35,0],"#c9ced8");
 B(g,.34,.07,.15,K,-.34,1.18,0);B(g,.06,.06,.6,K,.4,1.36,0);B(g,.1,.04,.3,K,0,.45,0);B(g,.3,.22,.34,"#b5854a",.72,1.14,0)}
/* a new find tumbles out of the ball and bounces to its place */
let seen=S.found;const falling=[];
function findsTick(dt){if(S.found<seen)seen=S.found;
 while(seen<S.found){const g=finds[seen++];falling.push({g,to:g.position.clone(),t:0})}
 for(let i=falling.length-1;i>=0;i--){const f=falling[i],u=Math.min(1,(f.t+=dt)/2.6),from=[0,mr*1.4,-42+mr*.8];
  f.g.position.set(from[0]+(f.to.x-from[0])*u,from[1]*(1-u)+Math.sin(u*Math.PI)*6,from[2]+(f.to.z-from[2])*u);f.g.rotation.x=(1-u)*9;
  if(u>=1){f.g.position.copy(f.to);f.g.rotation.x=0;falling.splice(i,1);sfx("press")}}}
/* ---------- furniture for your house ---------- */
{const g=group(),W="#8a5a32",R="#c4356f";
 B(g,2.5,.3,1.3,W,21,.32,-17.5);B(g,2.35,.2,1.18,"#ffffff",21,.56,-17.5);B(g,1.6,.06,1.22,R,20.65,.69,-17.5);B(g,.5,.14,.8,"#f8f0dc",21.85,.72,-17.5);B(g,.12,1,1.35,W,22.3,.6,-17.5);
 for(const x of[19.9,22.1])for(const z of[-18,-17])B(g,.1,.2,.1,W,x,.1,z);
 cyl(.6,.6,.08,"#d9a566",17.2,.8,-12.7,g);cyl(.07,.09,.75,W,17.2,.4,-12.7,g);cyl(.13,.1,.18,"#5aa9e6",17.3,.94,-12.6,g);yarn(g,.14,17,.98,-12.85);
 for(const x of[16.3,18.1]){B(g,.46,.07,.46,W,x,.48,-12.7);B(g,.07,.6,.46,W,x+(x<17?-.2:.2),.8,-12.7);for(const a of[-.18,.18])for(const b of[-.18,.18])B(g,.06,.46,.06,W,x+a,.23,-12.7+b)}
 B(g,1.8,2,.36,W,17.3,1,-18.1);for(const y of[.45,1,1.55]){B(g,1.65,.4,.04,"#5e3c22",17.3,y+.16,-17.9);for(let i=0;i<10;i++)B(g,.1,.3+(i%3)*.04,.2,["#2f86d6","#f4a300","#2a9d78","#d1495b","#8e5bd1"][i%5],16.6+i*.155,y+.12,-17.9)}
 SOLIDS.push([21,-17.5,1.3,.7],[17.2,-12.7,0,0,.65],[16.3,-12.7,.25,.25],[18.1,-12.7,.25,.25],[17.3,-18.1,.9,.2])}
/* ---------- the loader crane swings from the ball to the reel while yarn is being pulled ---------- */
{const arm=bobbing[0],load=arm.children[arm.children.length-1],BALL=2.54,REEL=4.6;let q=0;
 craneTick=dt=>{const busy=!S.done&&(!!job&&job.kind==="pull"||!!P.belt&&!!S.o.loader&&runFor.pull>0);
  if(busy)q=(q+dt/2.4)%1;else q*=Math.max(0,1-dt*3);
  /* out to the ball empty-clawed, back to the reel with a hank of yarn */
  const carrying=q>=.5,k=carrying?(q-.5)*2:q*2,e=k*k*(3-2*k);arm.rotation.y=carrying?BALL+(REEL-BALL)*e:REEL+(BALL-REEL)*e;load.visible=carrying&&busy}}
recolour();
function lifeTick(dt){if(!(dt>0))return;
 const on=S.used>0&&!S.done,inks=owned(S.o);stock.forEach((w,i)=>{w.root.visible=on&&(!sale||sale.packed)&&i<Math.min(5,1+Math.floor(Math.log10(1+S.used)));if(w.root.visible)w.show(i+6*inks[i%inks.length])});
 seller.visible=!!S.o.zip;sellerTick(dt);
 const k=S.cloth>=.001?Math.min(6,1+Math.floor(Math.log2(1+S.cloth/4)/2)):0;clothFeed(k,dt,!!S.o.cbelt);
 const stocked=S.sewn>=.001||!!job&&job.kind==="take"&&job.i===3;for(const m of packed)m.visible=stocked;
 driver.visible=!!S.o.truck;const load=S.lorry||0,n=load>0?Math.min(cargo.children.length,1+Math.floor(Math.log2(1+load/8))):0;cargo.children.forEach((c,i)=>c.visible=i<n);
 bin.visible=!!S.o.belt;const fill=S.bin>=.001?Math.max(1,Math.ceil(24*Math.min(1,S.bin/P.bin))):0;binYarn.forEach((b,i)=>b.visible=i<fill);
 bin.scale.setScalar(Math.min(1.25,1+Math.max(0,Math.log10(P.bin/20000))*.1));
 const level=storeLevel();store.visible=level>0;if(level){store.scale.setScalar(.75+.08*level);storeParcels.forEach((p,i)=>p.visible=i<level*3)}
 clothPileUp(S.cloth);outPileUp(S.out);sewnPileUp(S.sewn);
 const have=owned(S.o).filter(c=>c),splash=have.length&&runFor.knit>0;
 drops.forEach((d,i)=>{d.visible=!!splash;if(!splash)return;const c=have[i%have.length],u=(clock*1.1+i/12)%1,x=10.1+c*.3;d.material=M(DYES[c][0]);d.position.set(x+(10.5-x)*u,.85+(1.25-.85)*u+Math.sin(u*Math.PI)*.8,2.4+(.2-2.4)*u)});
 const shoes=!!S.o.shoes;for(const m of soles)m.material=M(shoes?"#ffd21f":"#e8919c");for(const pair of wings)for(const w of pair)w.visible=shoes;strap.visible=!!S.o.strap;
 const deep=1+.18*(S.o.deep||0);inArms.basket.scale.y=inArms.basket.scale.x*deep;gear_("basket").scale.y=deep;
 findsTick(dt)}
{const rest=animate;animate=dt=>{rest(dt);lifeTick(dt)}}
}
