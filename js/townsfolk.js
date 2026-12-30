/* ---------- townspeople who are not queueing ---------- */
const COATS=["#d1495b","#4a78c2","#6a994e","#8e5bd1","#f28c52","#3d8b8b","#c35a9a","#b5651d","#5aa9e6","#7d6b91","#d69a12"];
/* strollers: [lane x, start z, speed]. The west pavement is the truck's road once you own it */
const walkers=[[6.1,-18,.8],[6.6,2,1.5],[6.1,14,2.4],[6.6,23,1.1],[-6.2,-10,1],[-6.7,9,1.9]].map(([x,z,speed],i)=>{const g=person(COATS[i]);g.position.set(x,0,z);return{g,x,speed,dir:i%2?-1:1,rest:0}});
/* benches face the road. [x, z, what the sitter does] */
const benches=[[-9.2,3.6,"read"],[-9.2,14.5,"rest"],[-9.2,-11.8,"rest"],[10.6,12,"read"]];
benches.forEach(([x,z,doing],i)=>{const face=x<0?1:-1,b=group(x,0,z);b.rotation.y=face*1.5708;
 for(const k of[-.12,.08,.28])box(1.8,.06,.17,"#a46a3f",0,.5,k-.08,b);for(const y of[.75,.98])box(1.8,.17,.06,"#a46a3f",0,y,-.33,b);
 for(const s of[-.82,.82]){for(const k of[-.24,.22])box(.08,.5,.08,"#3a3f55",s,.25,k,b);box(.08,.6,.08,"#3a3f55",s,.75,-.33,b);box(.08,.06,.6,"#3a3f55",s,.68,-.04,b)}merge(b);
 const g=person(COATS[6+i]);g.position.set(x-face*.02,0,z+(i%2?.3:-.3));g.rotation.y=face*1.5708;g.userData.sit=doing;
 if(doing==="read"){const paper=group(0,.93,.47,g);paper.rotation.x=-.45;for(const s of[-1,1])box(.2,.28,.012,"#f6f1e4",s*.1,0,0,paper).rotation.y=-s*.2;for(let k=0;k<4;k++)for(const s of[-1,1])box(.14,.012,.016,"#8a8578",s*.1,.08-k*.05,.008,paper)}
 SOLIDS.push([x,z,.45,.95])});
/* cyclists ride a long loop on the east side, between the pavement and the trees */
const LOOP=[[7.25,-24],[7.25,20],[9.1,20],[9.1,-24]];
const riders=[["#2a9d78",4.2,0],["#f4a300",2.8,2]].map(([coat,speed,at],i)=>{const g=group(...[LOOP[at][0],0,LOOP[at][1]]),bike=group(0,0,0,g),wheels=[];
 for(const z of[-.55,.55]){const w=group(0,.36,z,bike),turn=group(0,0,0,w);w.rotation.y=1.5708;mesh(new T.TorusGeometry(.33,.035,8,28),"#222222",0,0,0,turn);for(let k=0;k<4;k++)box(.012,.62,.012,"#d5d9e4",0,0,0,turn).rotation.z=k*.785;wheels.push(turn)}
 const tube=(a,b)=>{const p=new T.Vector3(0,...a),d=new T.Vector3(0,...b).sub(p),m=cyl(.022,.022,d.length(),i?"#c0392b":"#2f62c9",0,0,0,bike);m.position.copy(p).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())};
 for(const[a,b]of[[[.36,-.55],[.38,-.05]],[[.38,-.05],[.86,-.22]],[[.86,-.22],[.36,-.55]],[[.38,-.05],[.92,.38]],[[.86,-.22],[.92,.38]],[[1.1,.33],[.36,.55]]])tube(a,b);
 box(.11,.05,.24,"#222222",0,.9,-.23,bike);box(.52,.035,.035,"#222222",0,1.12,.33,bike);box(.24,.18,.2,"#b5854a",0,.95,.6,bike);
 const rider=person(coat,g);rider.userData.ride=true;const f=FOLK[FOLK.length-1];
 return{g,f,wheels,speed,next:(at+1)%4}});
/* stop for the player rather than walking through */
const inWay=(x,z,dx,dz,far)=>[{x:me.x,z:me.z,r:0},...(pushing()&&CR.id?hullPoints(CR.id,CR.h):[])].some(q=>{const ax=q.x-x,az=q.z-z;return Math.hypot(ax,az)<far+q.r&&ax*dx+az*dz>0});
function moveTownsfolk(dt){
 for(const w of walkers){const p=w.g.position;w.g.visible=!(w.x<0&&truck.visible);
  if(S.done||inWay(p.x,p.z,0,w.dir,1.3))continue;
  if(w.rest>0){w.rest-=dt;continue}
  p.z+=w.dir*w.speed*dt;if(p.z>24||p.z<-24){p.z=Math.sign(p.z)*24;w.dir*=-1;w.rest=1+Math.random()*3}
  const t=w.dir>0?0:Math.PI,turn=Math.atan2(Math.sin(t-w.g.rotation.y),Math.cos(t-w.g.rotation.y));w.g.rotation.y+=turn*Math.min(1,dt*6)}
 for(const r of riders){const p=r.g.position,[x,z]=LOOP[r.next],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)||1;
  const t=Math.atan2(dx,dz),turn=Math.atan2(Math.sin(t-r.g.rotation.y),Math.cos(t-r.g.rotation.y));r.g.rotation.y+=turn*Math.min(1,dt*7);
  if(inWay(p.x,p.z,dx/d,dz/d,2.2))continue;
  const go=Math.min(d,r.speed*dt);p.x+=dx/d*go;p.z+=dz/d*go;if(d<=go+.01)r.next=(r.next+1)%4;
  r.f.ph+=go*3;for(const w of r.wheels)w.rotation.z-=go/.36}}
/* what the player bumps into */
const townBodies=()=>[...walkers.filter(w=>w.g.visible),...riders].map(q=>[q.g.position.x,q.g.position.z,0,0,.28]);
