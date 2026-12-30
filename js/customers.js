/* the line at the selling table: slot 0 is being served */
const slot=i=>[0,19+i*1.7],homeDoor=i=>{const h=HOMES[i%HOMES.length];return[h[0]*.84,h[1]*.84]};
const people=["#5aa9e6","#d1495b","#2a9d78","#f4a300","#8e5bd1","#f28c52","#4a78c2","#c35a9a","#6a994e","#b5651d","#3d8b8b","#7d6b91"].map((c,i)=>{const g=person(c),bag=group(0,1.2,.42,g);g.visible=false;return{g,bag,items:[],path:[],pace:[1,.65,1.35,.8,1.55,.95][i%6]}});
const queue=people.slice(0,5);queue.forEach((c,i)=>{c.g.visible=true;c.g.position.set(0,0,slot(i)[1]);c.g.rotation.y=Math.PI;c.path=[slot(i)]});
let visits=0,autoT=0;
const ready=()=>{const c=queue[0];return Math.hypot(c.g.position.x,c.g.position.z-slot(0)[1])<.05};
/* buyers carry their clothes home in shopping bags: one for a small order, one in each hand for more */
function holdUp(c,kinds){if(!c.bags)c.bags=FOLK.find(f=>f.g===c.g).arms.map(a=>{const b=shoppingBag(a.el);b.root.position.set(0,-.62,0);b.root.rotation.y=1.5708;return b});
 const n=!kinds.length?0:kinds.length<3?1:2;c.bags.forEach((b,i)=>{b.root.visible=i<n;if(i<n)b.dye(kinds[i%kinds.length])})}
function nextCustomer(kinds){const c=queue.shift(),home=homeDoor(visits++),side=home[0]<0?-1:1;
 /* the buyer holds up the purchase for a moment, steps out of line to their own side and walks home */
 holdUp(c,kinds);c.wait=.4;c.speed=3.5*c.pace;/* straight out to the pavement first, so nobody walks through the machines. West of the road is the truck's lane */
 const lane=side<0?-5.9:6.6;/* cross to the far house just short of the bench on the west verge */
 const z=side<0&&home[1]>10?home[1]-2.4:home[1];c.path=[[side*2.6,19],[lane,19],[lane,z],...(z===home[1]?[]:[[-12,z]]),home];
 /* everyone steps forward one after another, not all at once */
 queue.forEach((p,i)=>{p.wait=.7+i*.25;p.speed=2.8;if(p.path.length>1)p.path[p.path.length-1]=slot(i);else p.path=[slot(i)]});
 /* once the end of the line is free, a new person walks up from behind */
 const idle=people.filter(p=>p!==c&&!queue.includes(p)),n=idle.find(p=>!p.g.visible)||idle[0];
 people.push(...people.splice(people.indexOf(n),1));
 n.g.visible=false;holdUp(n,[]);n.g.position.set(visits%2?4:-4,0,28.4);n.wait=1.8;n.speed=4*n.pace;n.joining=true;n.path=[[0,27.4],slot(4)];queue.push(n)}
function moveCustomers(dt){for(const c of people){const at=c.g.position,inLine=queue.includes(c);
  if(c.wait>0){c.wait-=dt;if(c.wait>0)continue}
  if(c.joining){c.joining=false;c.g.visible=true}
  if(!c.g.visible)continue;let step=(c.speed||3)*dt;
  while(c.path.length&&step>0){const[x,z]=c.path[0],d=Math.hypot(x-at.x,z-at.z);if(d>.01)c.face=Math.atan2(x-at.x,z-at.z);
   if(d<=step){at.x=x;at.z=z;step-=d;c.path.shift()}else{at.x+=(x-at.x)/d*step;at.z+=(z-at.z)/d*step;step=0}}
  if(!c.path.length){if(inLine)c.face=Math.PI;else c.g.visible=false}
  {const t=c.face===undefined?Math.PI:c.face,turn=Math.atan2(Math.sin(t-c.g.rotation.y),Math.cos(t-c.g.rotation.y));c.g.rotation.y+=turn*Math.min(1,dt*10)}
  at.y=S.done?Math.abs(Math.sin(clock*5+at.x+at.z))*.25:0}}
const arrow=group();const tip=cone(.45,.9,"#ffd21f",0,0,0,arrow,4);tip.rotation.x=Math.PI;tip.material=new T.MeshBasicMaterial({color:"#ffcc00"});
