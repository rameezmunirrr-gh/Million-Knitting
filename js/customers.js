/* the line at the selling table: slot 0 is being served */
const slot=i=>[-13-i*1.7,0],/* each house's door, just outside the footpath */
homeAngle=i=>{const[x,z]=HOMES[i%HOMES.length];return Math.atan2(x,z)},homeDoor=i=>{const[x,z]=HOMES[i%HOMES.length],k=1-3/Math.hypot(x,z);return[x*k,z*k]};
const people=["#5aa9e6","#d1495b","#2a9d78","#f4a300","#8e5bd1","#f28c52","#4a78c2","#c35a9a","#6a994e","#b5651d","#3d8b8b","#7d6b91"].map((c,i)=>{const g=person(c),bag=group(0,1.2,.42,g);g.visible=false;return{g,bag,items:[],path:[],pace:[1,.65,1.35,.8,1.55,.95][i%6]}});
const queue=people.slice(0,5);queue.forEach((c,i)=>{c.g.visible=true;c.g.position.set(slot(i)[0],0,0);c.g.rotation.y=Math.PI/2;c.path=[slot(i)]});
let visits=0,autoT=0;
const ready=()=>{const c=queue[0];return Math.hypot(c.g.position.x-slot(0)[0],c.g.position.z)<.05};
/* buyers carry their clothes home in shopping bags: one for a single piece, otherwise at least two,
   and one for every colour bought, shared between their hands */
function holdUp(c,kinds){if(!c.bags){const arms=FOLK.find(f=>f.g===c.g).arms;c.bags=Array.from({length:6},(_,i)=>{const a=arms[i%2],j=i>>1,b=shoppingBag(a.el);b.root.position.set(a.k*j*.11,-.62-j*.04,0);b.root.rotation.y=1.5708;return b})}
 const first=[...new Map(kinds.map(k=>[Math.floor(k/6),k])).values()],n=kinds.length<2?kinds.length:Math.max(2,first.length),show=first.length>1?first:kinds;
 c.bags.forEach((b,i)=>{b.root.visible=i<n;if(i<n)b.dye(show[i%show.length])})}
function nextCustomer(kinds){const c=queue.shift(),n0=visits++,a=homeAngle(n0),home=homeDoor(n0),west=a<-1.2;
 /* the buyer holds up the purchase for a moment, steps out of line to their own side and walks home */
 holdUp(c,kinds);c.wait=.4;c.speed=3.5*c.pace;/* step out of line, join the footpath (some cross the truck road to get there), then follow it home */
 c.path=west?[[-13,3],[-19.5,3],...ringWay(-1.43,a),home]:[[-12,3.5],...ringWay(-.6,a),home];
 /* everyone steps forward one after another, not all at once */
 queue.forEach((p,i)=>{p.wait=.7+i*.25;p.speed=2.8;if(p.path.length>1)p.path[p.path.length-1]=slot(i);else p.path=[slot(i)]});
 /* once the end of the line is free, a new person walks up from behind */
 const idle=people.filter(p=>p!==c&&!queue.includes(p)),n=idle.find(p=>!p.g.visible)||idle[0];
 people.push(...people.splice(people.indexOf(n),1));
 n.g.visible=false;holdUp(n,[]);const from=visits%2?0:2,start=homeDoor(from);n.g.position.set(start[0],0,start[1]);n.wait=1.8;n.speed=4*n.pace;n.joining=true;n.path=[...ringWay(homeAngle(from),-Math.PI/2),slot(4)];queue.push(n)}
function moveCustomers(dt){for(const c of people){const at=c.g.position,inLine=queue.includes(c);
  if(c.wait>0){c.wait-=dt;if(c.wait>0)continue}
  if(c.joining){c.joining=false;c.g.visible=true}
  if(!c.g.visible)continue;let step=(c.speed||3)*dt;
  while(c.path.length&&step>0){const[x,z]=c.path[0],d=Math.hypot(x-at.x,z-at.z);if(d>.01)c.face=Math.atan2(x-at.x,z-at.z);
   if(d<=step){at.x=x;at.z=z;step-=d;c.path.shift()}else{at.x+=(x-at.x)/d*step;at.z+=(z-at.z)/d*step;step=0}}
  if(!c.path.length){if(inLine)c.face=Math.PI/2;else c.g.visible=false}
  {const t=c.face===undefined?Math.PI/2:c.face,turn=Math.atan2(Math.sin(t-c.g.rotation.y),Math.cos(t-c.g.rotation.y));c.g.rotation.y+=turn*Math.min(1,dt*10)}
  at.y=S.done?Math.abs(Math.sin(clock*5+at.x+at.z))*.25:0}}
const arrow=group();const tip=cone(.45,.9,"#ffd21f",0,0,0,arrow,4);tip.rotation.x=Math.PI;tip.material=new T.MeshBasicMaterial({color:"#ffcc00"});
