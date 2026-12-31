/* ---------- townspeople who are not queueing ---------- */
const COATS=["#d1495b","#4a78c2","#6a994e","#8e5bd1","#f28c52","#3d8b8b","#c35a9a","#b5651d","#5aa9e6","#7d6b91","#d69a12"];
/* strollers circle the town on the footpath: [start angle, direction, speed] */
const walkers=[[.4,1,.8],[1.7,-1,1.5],[2.6,1,1.4],[4,-1,1.1],[5.2,1,1]].map(([a,dir,speed],i)=>{const g=person(COATS[i]),[x,z]=ringAt(a);g.position.set(x,0,z);return{g,a,dir,speed}});
/* benches face the road. [x, z, what the sitter does] */
const benches=[[24,-5,"read"],[-15.5,17.5,"rest"],[-24,7,"rest"],[18,18,"read"]];
benches.forEach(([x,z,doing],i)=>{const face=x<0?1:-1,b=group(x,0,z);b.rotation.y=face*1.5708;
 for(const k of[-.12,.08,.28])box(1.8,.06,.17,"#a46a3f",0,.5,k-.08,b);for(const y of[.75,.98])box(1.8,.17,.06,"#a46a3f",0,y,-.33,b);
 for(const s of[-.82,.82]){for(const k of[-.24,.22])box(.08,.5,.08,"#3a3f55",s,.25,k,b);box(.08,.6,.08,"#3a3f55",s,.75,-.33,b);box(.08,.06,.6,"#3a3f55",s,.68,-.04,b)}merge(b);
 const g=person(COATS[6+i]);g.position.set(x-face*.02,0,z+(i%2?.3:-.3));g.rotation.y=face*1.5708;g.userData.sit=doing;
 if(doing==="read"){const paper=group(0,.93,.47,g);paper.rotation.x=-.45;for(const s of[-1,1])box(.2,.28,.012,"#f6f1e4",s*.1,0,0,paper).rotation.y=-s*.2;for(let k=0;k<4;k++)for(const s of[-1,1])box(.14,.012,.016,"#8a8578",s*.1,.08-k*.05,.008,paper)}
 SOLIDS.push([x,z,.45,.95])});
/* cyclists ride round the same footpath */
const riders=[["#2a9d78",4.2,1],["#f4a300",2.8,4.6]].map(([coat,speed,a],i)=>{const g=group(Math.sin(a)*21,0,Math.cos(a)*21),bike=group(0,0,0,g),wheels=[];
 for(const z of[-.55,.55]){const w=group(0,.36,z,bike),turn=group(0,0,0,w);w.rotation.y=1.5708;mesh(new T.TorusGeometry(.33,.035,8,28),"#222222",0,0,0,turn);for(let k=0;k<4;k++)box(.012,.62,.012,"#d5d9e4",0,0,0,turn).rotation.z=k*.785;wheels.push(turn)}
 const tube=(a,b)=>{const p=new T.Vector3(0,...a),d=new T.Vector3(0,...b).sub(p),m=cyl(.022,.022,d.length(),i?"#c0392b":"#2f62c9",0,0,0,bike);m.position.copy(p).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())};
 for(const[a,b]of[[[.36,-.55],[.38,-.05]],[[.38,-.05],[.86,-.22]],[[.86,-.22],[.36,-.55]],[[.38,-.05],[.92,.38]],[[.86,-.22],[.92,.38]],[[1.1,.33],[.36,.55]]])tube(a,b);
 box(.11,.05,.24,"#222222",0,.9,-.23,bike);box(.52,.035,.035,"#222222",0,1.12,.33,bike);box(.24,.18,.2,"#b5854a",0,.95,.6,bike);
 const rider=person(coat,g);rider.userData.ride=true;const f=FOLK[FOLK.length-1];
 return{g,f,wheels,speed,a}});
/* stop for the player rather than walking through */
const inWay=(x,z,dx,dz,far)=>[{x:me.x,z:me.z,r:0},...(pushing()&&CR.id?hullPoints(CR.id,CR.h):[])].some(q=>{const ax=q.x-x,az=q.z-z;return Math.hypot(ax,az)<far+q.r&&ax*dx+az*dz>0});
/* moves someone along the circle and turns them to face the way they go */
function goRound(q,dir,dt,far){const p=q.g.position,ox=p.x,oz=p.z,stop=inWay(ox,oz,Math.cos(q.a)*dir,-Math.sin(q.a)*dir,far),go=stop?0:q.speed*dt;
 q.a+=dir*go/pathR(q.a);[p.x,p.z]=ringAt(q.a,pathR(q.a)-giveWay(q,dt));
 /* face the way the feet are really going, including the step aside */
 const mx=p.x-ox,mz=p.z-oz;if(Math.hypot(mx,mz)>1e-4){const t=Math.atan2(mx,mz),turn=Math.atan2(Math.sin(t-q.g.rotation.y),Math.cos(t-q.g.rotation.y));q.g.rotation.y+=turn*Math.min(1,dt*7)}
 return go}
function moveTownsfolk(dt){
 for(const w of walkers){w.g.visible=true;if(!S.done)goRound(w,w.dir,dt,1.3)}
 for(const r of riders){const go=goRound(r,1,dt,2.2);r.f.ph+=go*3;for(const w of r.wheels)w.rotation.z-=go/.36}}
/* what the player bumps into */
const townBodies=()=>[...walkers.filter(w=>w.g.visible),...riders].map(q=>[q.g.position.x,q.g.position.z,0,0,.28]);
