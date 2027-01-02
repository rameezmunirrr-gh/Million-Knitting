/* the line at the selling table: slot 0 is being served */
const slot=i=>[-13-i*1.7,0],/* each house's door, just outside the footpath */
homeAngle=i=>{const[x,z]=HOMES[i%HOMES.length];return Math.atan2(x,z)},homeDoor=i=>{const[x,z]=HOMES[i%HOMES.length],k=1-3/Math.hypot(x,z);return[x*k,z*k]};
const people=["#5aa9e6","#d1495b","#2a9d78","#f4a300","#8e5bd1","#f28c52","#4a78c2","#c35a9a","#6a994e","#b5651d","#3d8b8b","#7d6b91"].map((c,i)=>{const g=person(c),bag=group(0,1.2,.42,g);g.visible=false;return{g,bag,items:[],path:[],pace:[1,.65,1.35,.8,1.55,.95][i%6]}});
const queue=people.slice(0,5);queue.forEach((c,i)=>{c.g.visible=true;c.g.position.set(slot(i)[0],0,0);c.g.rotation.y=Math.PI/2;c.path=[slot(i)]});
let visits=0,autoT=0;
const ready=()=>{const c=queue[0];return Math.hypot(c.g.position.x-slot(0)[0],c.g.position.z)<.05};
/* how a buyer takes the clothes home, by how many there are: shopping bags for a few, a basket for more, a trolley for a big order */
const carrierFor=n=>n<=16?"bags":n<=64?"basket":"trolley";
/* a wire shopping trolley with a red handle, built the first time someone needs one */
function makeTrolley(par){const g=group(0,0,.45,par),W="#c9d2da",F="#9fb4be",RED="#d2322a",ORANGE="#ef6322";
 const bar=(a,b,r=.012,c=W)=>strut(g,a,b,r,c),
  /* the basket's corners: near the handle it is taller than at the nose */
  top=[[-.34,1.04,.08],[.34,1.04,.08],[.27,.96,.98],[-.27,.96,.98]],low=[[-.29,.56,.16],[.29,.56,.16],[.23,.62,.9],[-.23,.62,.9]],
  mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
 for(let i=0;i<4;i++){const j=(i+1)%4;bar(top[i],top[j],.018);bar(low[i],low[j]);bar(mix(low[i],top[i],.55),mix(low[j],top[j],.55),.008);
  for(let k=0;k<7;k++)bar(mix(low[i],low[j],k/7),mix(top[i],top[j],k/7),.006)}
 for(let k=1;k<7;k++)bar(mix(low[0],low[1],k/7),mix(low[3],low[2],k/7),.006);
 for(const s of[-1,1]){bar([s*.34,1.04,.08],[s*.34,1.16,-.02],.016,F);bar([s*.29,.56,.16],[s*.27,.2,.08],.018,F);bar([s*.27,.2,.08],[s*.24,.18,.92],.018,F);bar([s*.23,.62,.9],[s*.24,.18,.92],.014,F);bar([s*.27,.2,.08],[s*.2,.62,.5],.012,F);
  box(.08,.07,.1,ORANGE,s*.34,1.17,-.03,g);
  for(const z of[.1,.9]){ring(g,.07,.03,"#222222",s*.26,.1,z,"x");cyl(.045,.045,.05,"#9aa0a8",s*.26,.1,z,g).rotation.z=1.5708;box(.04,.08,.05,F,s*.26,.17,z,g)}}
 bar([-.34,1.18,-.04],[.34,1.18,-.04],.028,RED);bar([-.25,.2,.5],[.25,.2,.5],.01,F);box(.34,.025,.2,ORANGE,0,.86,.2,g).rotation.x=-.35;
 /* what is in it: folded clothes piled up */
 const load=Array.from({length:18},(_,i)=>{const w=wardrobe(g,.5);w.root.position.set((i%2?.13:-.13)+Math.sin(i*5)*.02,.6+Math.floor(i/6)*.11+(i%6>1?.01:0),.3+Math.floor(i%6/2)*.24);w.root.rotation.y=Math.sin(i*3.7)*.4;return w});
 return{root:g,load}}
/* a hand basket that hangs from the forearm */
function makeBasket(par){const g=group(.03,-.48,.06,par),W="#b5854a",D="#7b553a";box(.24,.02,.38,D,0,-.17,0,g);
 for(const s of[-1,1]){box(.025,.15,.4,W,s*.125,-.09,0,g);box(.27,.15,.025,W,0,-.09,s*.19,g);box(.03,.025,.42,D,s*.13,-.015,0,g)}
 mesh(new T.TorusGeometry(.14,.014,6,18,Math.PI),D,0,-.01,0,g).rotation.y=1.5708;
 const load=Array.from({length:6},(_,i)=>{const w=wardrobe(g,.3);w.root.position.set(0,-.13+Math.floor(i/2)*.045,i%2?.08:-.08);return w});
 return{root:g,load}}
/* kinds: the pieces to show. m: how many were bought */
function holdUp(c,kinds,m=kinds.length){const arms=FOLK.find(f=>f.g===c.g).arms,how=m?carrierFor(m):"";
 if(!c.bags)c.bags=Array.from({length:6},(_,i)=>{const a=arms[i%2],j=i>>1,b=shoppingBag(a.el);b.root.position.set(a.k*j*.11,-.62-j*.04,0);b.root.rotation.y=1.5708;b.root.visible=false;return b});
 const first=[...new Map(kinds.map(k=>[Math.floor(k/6),k])).values()],n=how!=="bags"?0:m<2?1:Math.min(4,Math.max(2,Math.ceil(m/4),first.length)),show=first.length>1?first:kinds;
 c.bags.forEach((b,i)=>{b.root.visible=i<n;if(i<n)b.dye(show[i%show.length])});
 const fill=(q,count)=>q.load.forEach((w,i)=>{w.root.visible=i<count;if(i<count)w.show(kinds[i%kinds.length])});
 if(how==="basket"){c.basket=c.basket||makeBasket(arms[1].el);fill(c.basket,Math.min(6,Math.ceil(m/10)))}
 if(how==="trolley"){c.trolley=c.trolley||makeTrolley(c.g);fill(c.trolley,Math.min(18,Math.ceil(m/12)))}
 if(c.basket)c.basket.root.visible=how==="basket";if(c.trolley)c.trolley.root.visible=how==="trolley";
 /* both hands on the trolley's handle */
 c.g.userData.carry=how==="trolley"}
/* the purchase crosses the counter: it flies from the stall into the buyer's hands, then shows as carried */
const HANDED=.6,flying=Array.from({length:6},()=>{const b=shoppingBag(scene);b.root.scale.setScalar(.7);b.root.visible=false;return b});
/* once there is a seller (life.js), he packs the order instead, which takes longer */
let sale=null,packer=null;
function finishSale(){if(sale.packed)packer.end();holdUp(sale.c,sale.kinds,sale.m);for(const b of flying)b.root.visible=false;sale=null}
/* returns how long the buyer waits for their things */
function handOver(c,kinds,m){if(sale)finishSale();sale={c,kinds,m,t:0,packed:!!packer&&packer.ready()};holdUp(c,[]);
 if(sale.packed){packer.start(sale);return packer.dur}
 const n=Math.min(6,Math.ceil(m/8)||1);flying.forEach((b,i)=>{b.on=i<n;if(b.on)b.dye(kinds[i%kinds.length])});return HANDED}
function saleTick(dt){if(!sale)return;sale.t+=dt;const to=sale.c.g.position;
 if(sale.packed){packer.tick(sale);if(sale.t>=packer.dur)finishSale();return}
 flying.forEach((b,i)=>{const q=(sale.t-i*.05)/(HANDED-.3);b.root.visible=b.on&&q>0&&q<1;b.root.position.set(-11+(to.x+.3+11)*q,1.25+Math.sin(q*Math.PI)*.6,to.z*q+(i%3-1)*.18*(1-q))});
 if(sale.t>=HANDED)finishSale()}
function nextCustomer(kinds,m=kinds.length){const c=queue.shift(),n0=visits++,a=homeAngle(n0),home=homeDoor(n0),west=a<-1.2;
 /* the buyer holds up the purchase for a moment, steps out of line to their own side and walks home */
 const held=handOver(c,kinds,m);c.wait=held+.35;c.speed=3.5*c.pace;/* step out of line, join the footpath (some cross the truck road to get there), then follow it home */
 c.path=west?[[-13,3],[-19.5,3],...ringWay(-1.43,a),home]:[[-12,3.5],...ringWay(-.6,a),home];
 /* everyone steps forward one after another, not all at once */
 queue.forEach((p,i)=>{p.wait=Math.max(.7,held+.15)+i*.25;p.speed=2.8;if(p.path.length>1)p.path[p.path.length-1]=slot(i);else p.path=[slot(i)]});
 /* once the end of the line is free, a new person walks up from behind */
 const idle=people.filter(p=>p!==c&&!queue.includes(p)),n=idle.find(p=>!p.g.visible)||idle[0];
 people.push(...people.splice(people.indexOf(n),1));
 n.g.visible=false;holdUp(n,[]);const from=visits%2?0:2,start=homeDoor(from);n.g.position.set(start[0],0,start[1]);n.wait=1.8;n.speed=4*n.pace;n.joining=true;n.path=[...ringWay(homeAngle(from),-Math.PI/2),slot(4)];queue.push(n)}
function moveCustomers(dt){saleTick(dt);for(const c of people){const at=c.g.position,inLine=queue.includes(c);
  if(c.wait>0){c.wait-=dt;if(c.wait>0)continue}
  if(c.joining){c.joining=false;c.g.visible=true}
  if(!c.g.visible)continue;let step=(c.speed||3)*dt;
  while(c.path.length&&step>0){const[x,z]=c.path[0],d=Math.hypot(x-at.x,z-at.z);if(d>.01)c.face=Math.atan2(x-at.x,z-at.z);
   if(d<=step){at.x=x;at.z=z;step-=d;c.path.shift()}else{at.x+=(x-at.x)/d*step;at.z+=(z-at.z)/d*step;step=0}}
  if(!c.path.length){if(inLine)c.face=Math.PI/2;else c.g.visible=false}
  {const t=c.face===undefined?Math.PI/2:c.face,turn=Math.atan2(Math.sin(t-c.g.rotation.y),Math.cos(t-c.g.rotation.y));c.g.rotation.y+=turn*Math.min(1,dt*10)}
  at.y=S.done?Math.abs(Math.sin(clock*5+at.x+at.z))*.25:0}}
const arrow=group();const tip=cone(.45,.9,"#ffd21f",0,0,0,arrow,4);tip.rotation.x=Math.PI;tip.material=new T.MeshBasicMaterial({color:"#ffcc00"});
