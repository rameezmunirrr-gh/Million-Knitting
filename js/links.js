/* The lines that join the works together: yarn threads, cloth strips, a drive belt and the zipline.
   Each one shows only while the things at both its ends are standing. Loads after rules.js */
const links=[];
function link(on,flow){const g=group();g.visible=false;g.userData.moving=[];links.push({g,on,flow});return g}
/* a striped skin, so that a thread or cloth strip is seen to run while material is going along it */
function skin(mesh,c,len,per,dir){const p=mesh.geometry.parameters,cloth=p.depth!==undefined,n=len===1?800:Math.max(12,Math.ceil(len*(cloth?8:36)));
 let t=null;
 if(cloth){t=KNIT.clone();t.needsUpdate=true;t.repeat.set(2,Math.max(1,Math.round(len*6)));mesh.material=new T.MeshLambertMaterial({map:t,vertexColors:true,emissive:"#1e1e1e",side:T.DoubleSide})}
 else mesh.material=new T.MeshLambertMaterial({vertexColors:true,emissive:"#3a0c20"});
 /* cut into many short pieces along its length, so that it can bend, and twist like rope */
 mesh.geometry=cloth?new T.BoxGeometry(p.width,.007,p.depth,8,1,n):new T.CylinderGeometry(thin(p.radiusTop),thin(p.radiusBottom),p.height,12,n);
 const a=mesh.geometry.attributes;if(cloth)mesh.geometry.setAttribute("color",new T.BufferAttribute(new Float32Array(a.position.count*3),3));
 const turns=cloth?null:Float32Array.from({length:a.position.count},(_,i)=>1.5*Math.atan2(a.position.getZ(i),a.position.getX(i)));
 if(!cloth)mesh.geometry.setAttribute("color",new T.BufferAttribute(new Float32Array(a.position.count*3),3));
 mesh.frustumCulled=false;
 /* cloth edges curl down. Its weight and movement are worked out in drape() */
 if(cloth){const q=a.position;for(let i=0;i<q.count;i++){const u=q.getZ(i)/p.depth+.5,e=q.getX(i)/p.width*2;q.setY(i,q.getY(i)-.028*e**4*Math.min(1,4*Math.sin(Math.PI*u)))}mesh.geometry.computeVertexNormals()}
 return{t,per,dir,mesh,cloth,turns,flat:a.position.array.slice(),still:true,up:new Float32Array(NODES),vup:new Float32Array(NODES),side:new Float32Array(NODES),vside:new Float32Array(NODES),sag:-1,owed:0,run:0}}
const thin=r=>Math.max(.022,r*.52),NODES=32,GROOVE=new T.Color("#a82a5c"),CREST=new T.Color("#f26b9f");
/* a thread is a string held at both ends. Each point is pulled by its two neighbours (tension), loses speed (damping)
   and, while material runs through, gets small uneven tugs from the end it comes from. It hangs a little when idle and draws tight when pulled */
function twang(m,dt,amp,ran){const g=m.mesh.geometry,p=g.parameters,len=p.height*m.mesh.scale.y,N=NODES,
  slack=Math.min(.3,len*(amp>0?.006:.022)),sag=m.sag<0?slack:m.sag+(slack-m.sag)*Math.min(1,dt*(amp>0?9:4));
 let energy=0;
 for(m.owed=Math.min(.1,m.owed+dt);m.owed>=1/60;m.owed-=1/60)for(const[x,v,k]of[[m.up,m.vup,1],[m.side,m.vside,.7]]){
  if(amp>0&&Math.random()<.16){const at=m.dir<0?2+Math.random()*6|0:N-3-(Math.random()*6|0),hit=(Math.random()-.5)*.034*k*amp*Math.min(1,len/2.5);v[at]+=hit;v[at-1]+=hit/2;v[at+1]+=hit/2}
  for(let i=1;i<N-1;i++)v[i]=(v[i]+.3*(x[i-1]+x[i+1]-2*x[i]))*.972;
  for(let i=1;i<N-1;i++)x[i]+=v[i]}
 for(let i=0;i<N;i++)energy=Math.max(energy,Math.abs(m.up[i]),Math.abs(m.side[i]));
 if(amp<=0&&ran===m.run&&energy<.002&&m.still&&Math.abs(sag-m.sag)<.001)return;
 m.still=energy<.002;m.sag=sag;m.run=ran;
 const a=g.attributes.position,col=g.attributes.color.array,go=-m.dir;
 ALONG.set(0,1,0);UP.set(0,1,0).applyQuaternion(TURN.copy(m.mesh.quaternion).invert());UP.addScaledVector(ALONG,-UP.dot(ALONG));
 const level=UP.length();if(level<.2)UP.set(1,0,0);UP.normalize();SIDE_.crossVectors(ALONG,UP);
 for(let i=0;i<a.count;i++){const j=i*3,s=Math.max(0,Math.min(1,m.flat[j+1]/p.height+.5)),q=s*(N-1),n=Math.min(N-2,q|0),f=q-n,
   up=m.up[n]+(m.up[n+1]-m.up[n])*f-sag*level*4*s*(1-s),side=m.side[n]+(m.side[n+1]-m.side[n])*f;
  const lay=Math.abs(Math.cos(m.turns[i]-(s*len-go*ran*.25)*22)),f2=.6+.4*lay,shade=Math.sqrt(lay);
  a.array[j]=m.flat[j]*f2+UP.x*up+SIDE_.x*side;a.array[j+1]=m.flat[j+1]+UP.y*up+SIDE_.y*side;a.array[j+2]=m.flat[j+2]*f2+UP.z*up+SIDE_.z*side;
  col[j]=GROOVE.r+(CREST.r-GROOVE.r)*shade;col[j+1]=GROOVE.g+(CREST.g-GROOVE.g)*shade;col[j+2]=GROOVE.b+(CREST.b-GROOVE.b)*shade}
 a.needsUpdate=true;g.attributes.color.needsUpdate=true}
/* A strip of cloth running fast between rollers. It is held at both ends and hangs in a shallow curve under its own
   weight (longer spans hang lower, upright ones not at all). The rollers knock it as it passes over them; each knock
   is carried along with the cloth while it spreads and dies away, so it jumps and shivers but does not wave or twist.
   u is how far each point is from its hanging shape, v how fast it is moving */
const UP=new T.Vector3(),SIDE_=new T.Vector3(),ALONG=new T.Vector3(),TURN=new T.Quaternion();
const POINTS=28,KNOCKED=new Float32Array(POINTS),MOVING_=new Float32Array(POINTS),
 WAVE=15,          /* how fast a knock spreads through the tight cloth, metres a second */
 DAMP=3.5,         /* how quickly it dies away */
 RUN=2.4;          /* how far the cloth travels for each unit of flow */
/* one short step: the knocks move downstream with the cloth, then the tension pulls each point towards its neighbours */
function clothStep(m,h,len,amp){const{u,v}=m,N=POINTS,dx=len/(N-1),shift=amp*RUN*1.2*h/dx;
 if(shift>0){KNOCKED.set(u);MOVING_.set(v);for(let i=1;i<N-1;i++){const q=m.dir>0?Math.max(0,i-shift):Math.min(N-1,i+shift),n=Math.min(N-2,q|0),f=q-n;
   u[i]=KNOCKED[n]+(KNOCKED[n+1]-KNOCKED[n])*f;v[i]=MOVING_[n]+(MOVING_[n+1]-MOVING_[n])*f}}
 const pull=Math.min(.45/(h*h),WAVE*WAVE/(dx*dx));
 for(let i=1;i<N-1;i++)v[i]+=(pull*(u[i-1]+u[i+1]-2*u[i])-DAMP*v[i])*h;
 for(let i=1;i<N-1;i++)u[i]+=v[i]*h;
 if(amp<=0)return;const size=amp*Math.min(1,len/2.5);
 /* the roller it has just left: small, frequent knocks */
 if(Math.random()<h*14){const at=m.dir>0?2+Math.random()*3|0:N-3-(Math.random()*3|0),hit=(Math.random()-.5)*1.5*size;v[at]+=hit;v[at-1]+=hit*.5;v[at+1]+=hit*.5}
 /* now and then a lump jolts the whole span, mostly upwards, and it drops back */
 if(Math.random()<h*2.2){const hit=(Math.random()*.8-.25)*size;for(let i=1;i<N-1;i++)v[i]+=hit*Math.sin(Math.PI*i/(N-1))}}
/* your dyes, in bands that ride along with the cloth */
const BAND=.8,SHADE=new T.Color();
function dyeBands(m,len,ph){const have=owned(S.o),key=have.join(),travel=ph*RUN*m.dir;if(m.key===key&&m.at===travel)return;m.key=key;m.at=travel;
 const g=m.mesh.geometry,col=g.attributes.color,depth=g.parameters.depth;
 for(let i=0;i<col.count;i++){const s=(m.flat[i*3+2]/depth+.5)*len+m.start-travel,k=Math.floor(s/BAND),c=have[((k%have.length)+have.length)%have.length];
  SHADE.set(DYES[c][0]);col.setXYZ(i,SHADE.r,SHADE.g,SHADE.b)}
 col.needsUpdate=true}
function drape(m,ph,amp,dt){const g=m.mesh.geometry,a=g.attributes.position,p=g.parameters,len=p.depth*m.mesh.scale.z,N=POINTS;
 if(!m.u){m.u=new Float32Array(N);m.v=new Float32Array(N);m.owed=0;m.sag=null}
 dyeBands(m,len,ph);
 /* the weave runs at the same speed as the bands */
 m.t.offset.y=(m.dir*ph*RUN*m.t.repeat.y/len)%1;
 for(m.owed=Math.min(.05,m.owed+dt);m.owed>=1/120;m.owed-=1/120)clothStep(m,1/120,len,amp);
 let energy=0;for(let i=0;i<N;i++)energy=Math.max(energy,Math.abs(m.u[i]),Math.abs(m.v[i])*.1);
 /* which way is down for this strip: none of its weight bends a strip that runs straight up */
 UP.set(0,1,0).applyQuaternion(TURN.copy(m.mesh.quaternion).invert());UP.z=0;const level=UP.length();
 if(level>.05)UP.divideScalar(level);else UP.set(0,1,0);
 /* it draws tighter, and so straighter, while it is being pulled along */
 const want=Math.min(.38,.011*len*len)*level*(amp>0?1:1.25),sag=m.sag===null?want:m.sag+(want-m.sag)*Math.min(1,dt*5);
 if(amp<=0&&energy<.002&&m.sag!==null&&Math.abs(sag-m.sag)<.0005)return;m.sag=sag;
 for(let i=0;i<a.count;i++){const j=i*3,s=Math.max(0,Math.min(1,m.flat[j+2]/p.depth+.5)),q=s*(N-1),n=Math.min(N-2,q|0),f=q-n,
   shake=m.u[n]+(m.u[n+1]-m.u[n])*f,e=m.flat[j]/p.width*2,
   /* the loose edges shiver a little more than the middle */
   d=shake*(1+.18*e*e)-sag*4*s*(1-s);
  a.array[j]=m.flat[j]+UP.x*d;a.array[j+1]=m.flat[j+1]+UP.y*d;a.array[j+2]=m.flat[j+2]}
 a.needsUpdate=true;g.computeVertexNormals()}
/* what is flowing just now. Each stays on for a moment, so short gaps between batches do not make it stutter */
const runFor={pull:0,knit:0,cloth:0,sew:0,zip:0},phase={pull:0,knit:0,cloth:0,sew:0,zip:0},SPEED={pull:2.6,knit:1.8,cloth:1.2,sew:.9,zip:4};
function flows(){if(!playing||S.done)return{};const k=job&&job.kind,knit=k==="knit"||!!(P.auto&&S.bin>=.001&&outRoom()>=.001),sew=k==="sew"||!!(P.tailor&&S.cloth>=.001&&sewnRoom()>=.001);
 return{pull:k==="pull"||!!(P.belt&&unpulled()>=.001&&(knit||S.bin<P.bin-.001)),knit,cloth:!!P.cbelt&&(knit||S.out>=.001),sew,zip:!!P.zip&&S.sewn>=.001}}
let flowAt=0;
function flowTick(t){const dt=Math.min(.1,Math.max(0,t-flowAt)),now=flows();flowAt=t;
 for(const k in runFor){runFor[k]=now[k]?.35:Math.max(0,runFor[k]-dt);if(runFor[k]>0)phase[k]+=dt*SPEED[k]}
 for(const l of links)for(const m of l.g.userData.moving){if(!l.g.visible)continue;if(m.cloth)drape(m,phase[l.flow],runFor[l.flow]/.35,dt);else twang(m,dt,runFor[l.flow]/.35,phase[l.flow])}
 const u=strand.userData.run||(strand.userData.run=skin(strand,"#c4356f",1,3,-1));twang(u,dt,runFor.pull/.35,phase.pull);
 /* the yarn in your hands is the same rope */
 const h=pulled.userData.run||(pulled.userData.run=skin(pulled,"#c4356f",1,4,-1));if(pulled.visible)twang(h,dt,runFor.pull/.35,phase.pull);
 for(const b of driveBelts){b.t.offset.y=(-phase.knit*5)%1;for(const w of b.wheels)w.rotation.x=phase.knit*8}
 lumps.forEach((b,i)=>b.position.z=-21+((phase.pull*(S.o.belt3?5.4:S.o.belt2?3.1:1.5)+i*1.3)%12));bolts.forEach((b,i)=>b.position.z=-4+((phase.cloth*(S.o.cbelt2?5:1.8)+i*1.43)%8.6))}
/* a taut thread through the points, and a flat strip of cloth through them */
const yarnLine=(g,pts,r=.03,c=PINK,dir=-1)=>{for(let i=1;i<pts.length;i++){const m=strut(g,pts[i-1],pts[i],r,c);g.userData.moving.push(skin(m,c,V(pts[i-1]).distanceTo(V(pts[i])),4,dir))}};
function clothLine(g,pts,w=.34){let run=0;for(let i=1;i<pts.length;i++){const a=V(pts[i-1]),b=V(pts[i]),d=b.clone().sub(a),m=box(w,.025,d.length(),ROSE,0,0,0,g);
 m.position.copy(a).addScaledVector(d,.5);m.lookAt(b);const k=skin(m,ROSE,d.length(),2.5,1);k.start=run;run+=d.length();g.userData.moving.push(k)}
 for(const p of pts.slice(1,-1)){const q=cyl(.07,.07,w+.1,SILVER,p[0],p[1],p[2],g),n=V(pts[pts.length-1]).sub(V(pts[0]));q.quaternion.setFromUnitVectors(V([0,1,0]),V([-n.z,0,n.x]).normalize())}}
/* a post from the ground (or a table top) up to a guide eye */
const post=(g,[x,y,z],foot=0)=>{strut(g,[x,foot,z],[x,y,z],.035,DARK);ring(g,.07,.018,SILVER,x,y,z,"y")};
const up=id=>()=>stands(id);
/* the puller drum. Yarn from the ball winds on over the top, so the back of the drum rises and the top moves towards you.
   Every thread that leaves it peels off the rising back and goes up to a guide eye, then on to where it is wanted */
const DRUM={y:1.4,z:-11,r:.57},BACK=DRUM.z-DRUM.r,EYE=3.25;
/* the yarn wound on the drum: tightly laid turns of twisted rope from flange to flange, with a few looser
   passes crossing over them so the turning is easy to see. All of it is one mesh, to stay light on phones */
function winding(lay_,detail=96,sides=10){const pos=[],col=[],idx=[],c=new T.Color(),TAU=Math.PI*2;
 /* one rope wrapped round the drum: from x0 to x1 in `turns` turns at radius R, `thick` across its own radius */
 const rope=(x0,x1,turns,R,thick,start,tints,sway=0)=>{const path=new T.Curve();
  path.getPoint=(u,out=new T.Vector3())=>{const a=start+u*turns*TAU,r=R+.004*Math.sin(a*2.3);
   return out.set(x0+(x1-x0)*u+sway*Math.sin(a*1.7),Math.cos(a)*r,Math.sin(a)*r)};
  const n=Math.ceil(Math.abs(turns)*detail),g=new T.TubeGeometry(path,n,thick,sides),p=g.attributes.position,len=Math.abs(turns)*TAU*R,base=pos.length/3,q=new T.Vector3(),o=new T.Vector3();
  for(let i=0;i<=n;i++){path.getPointAt(i/n,o);const tint=tints[Math.floor(i/n*Math.abs(turns))%tints.length];
   for(let j=0;j<=sides;j++){const k=i*(sides+1)+j,lay=Math.abs(Math.cos(j/sides*TAU*1.5-i/n*len*26));
    q.fromBufferAttribute(p,k).sub(o).multiplyScalar(.7+.3*lay).add(o);pos.push(q.x,q.y,q.z);
    c.set("#6e1239").lerp(new T.Color(tint),lay);col.push(c.r,c.g,c.b)}}
  for(const v of g.index.array)idx.push(base+v);g.dispose()};
 lay_(rope,["#e8739f","#d9588a","#f26b9f","#c4356f","#ee82ac"]);
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 return new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,emissive:"#2c0818"}))}
puller.add(winding((rope,tints)=>{rope(-.775,.775,28,.565,.031,0,tints);
 /* a full turn laid at each end, so the core never shows beside the flanges */
 for(const x of[-.775,.775])rope(x,x,1,.562,.033,x,["#d9588a"]);
 rope(-.74,.74,4.5,.597,.017,1,["#f58db5"],.03);
 rope(.74,-.74,3.5,.601,.017,3.5,["#c4356f"],.04)}));
/* the reel cart's drum is wound the same way. The rope is listed in the order it goes on, layer over layer from
   side to side, so that drawing only the first part of it shows a part-filled drum */
{const drum=LOADS.reel;for(const m of drum.children.filter(m=>m.isMesh))drum.remove(m);
 drum.add(winding((rope,tints)=>{[.17,.26,.35,.44].forEach((R,i)=>{const s=i%2?-1:1;rope(-.41*s,.41*s,13.5,R,.031,i*2,tints.slice(i).concat(tints.slice(0,i)))});
  rope(-.39,.39,2.5,.474,.017,1,["#f58db5"],.025);rope(.39,-.39,2,.478,.017,3.5,["#c4356f"],.03)},64,8))}
for(const x of[-.84,.84])spokes(puller,.64,DARK,x,0,0);
{const g=group();for(const x of[-1.08,1.08])strut(g,[x,0,BACK],[x,EYE,BACK],.045,DARK);strut(g,[-1.08,EYE,BACK],[1.08,EYE,BACK],.035,DARK);for(const x of[-.6,.35,.6])ring(g,.07,.018,SILVER,x,EYE,BACK,"x")}
/* where a thread from [u,v] just touches the upper side of a wheel of radius r centred at [cu,cv] */
function wheelTouch([u,v],[cu,cv],r){const d=Math.hypot(u-cu,v-cv),t=Math.atan2(v-cv,u-cu),q=Math.acos(Math.min(1,r/d)),a=Math.sin(t+q)>Math.sin(t-q)?t+q:t-q;return[cu+r*Math.cos(a),cv+r*Math.sin(a)]}
const offDrum=(x,...on)=>[[x,DRUM.y,BACK],[x,EYE,BACK],...on];
/* to the reel cart parked beside it. Its end is moved along to wherever the yarn is going on to the spool. Once the yarn
   goes off by itself (the conveyor), the cart is only threaded while you pull onto it by hand */
const handPull=()=>!!job&&job.kind==="pull";
const cartLine=link(()=>stands("reel")&&carrier()!=="reel"&&(!P.belt||handPull()),"pull");
yarnLine(cartLine,offDrum(.6,[...wheelTouch([.6,EYE],[3.6,1.22],.5),-11]));
function cartThread(){if(!cartLine.visible)return;const m=LOADS.reel.children.find(o=>o.isMesh),g=m.geometry;
 /* the last piece of rope drawn says how far along and how high the winding has got. An empty spool ties on at the
    axle, where the first turn starts */
 const n=m.visible?Math.min(g.drawRange.count,g.index.count):0,p=g.attributes.position,i=n?g.index.array[n-1]:0;
 const along=n?p.getX(i):-.41,r=n?Math.hypot(p.getY(i),p.getZ(i)):.07;
 const a=V([.6,EYE,BACK]),[u,v]=wheelTouch([.6,EYE],[3.6,1.22],r),b=V([u,v,-11-along]),d=b.clone().sub(a),len=d.length();
 const s=cartLine.userData.moving[cartLine.userData.moving.length-1].mesh;
 s.scale.y=len/s.geometry.parameters.height;s.position.copy(a).addScaledVector(d,.5);s.quaternion.setFromUnitVectors(V([0,1,0]),d.divideScalar(len))}
/* to the giant winding wheel, over the top of its rim */
yarnLine(link(up("wheel"),"pull"),offDrum(-.6,[...wheelTouch([-.6,EYE],[-5,2.3],2.1),-11]));
/* over a post and down onto the head of the yarn conveyor */
{const g=link(up("belt"),"pull");post(g,[5.86,2.7,-15.14]);yarnLine(g,offDrum(.35,[5.86,2.7,-15.14],[6.6,.85,-14.4]))}
/* every spool turns at the speed the yarn runs, the way the yarn goes onto it. The cart's spool only takes yarn when
   you pull, so it stands still otherwise */
const spool_=need=>spun.find(o=>o.userData.by===need);
const ON_DRUM=V([0,1,0]),LAND=V([0,0,0]);
let reelAt=0;
function drumTick(){const d=phase.pull;puller.rotation.x=d/DRUM.r;if(handPull()&&(!cranking()||job.ready)){const r=spool_("reel");r.rotation.x+=(d-reelAt)/.5;gear_("reel").userData.crank.rotation.x=r.rotation.x}reelAt=d;spool_("wheel").rotation.x=-d/2.1;}
/* The big thread: a straight line that just touches the top of the ball and the top of the drum, so it peels off the one
   and winds on to the other at any size. THREAD keeps its two ends, as [z, y] */
const THREAD={from:[-42,2*FULL_R],to:[DRUM.z,DRUM.y]};
function layThread(){const cy=mr*.97,dz=DRUM.z+42,dy=DRUM.y-cy,D=Math.hypot(dz,dy),
  a=Math.atan2(dy,dz)+Math.acos(Math.max(-1,Math.min(1,(mr*1.005-DRUM.r)/D))),c=Math.cos(a),s=Math.sin(a);
 const from=THREAD.from=[-42+mr*1.005*c,cy+mr*1.005*s],to=THREAD.to=[DRUM.z+DRUM.r*c,DRUM.y+DRUM.r*s];
 LAND.set(0,to[1]-from[1],to[0]-from[0]);const L=LAND.length();strand.visible=!S.done&&onBoard>0;
 strand.scale.y=strand.userData.len=L;strand.position.set(0,(from[1]+to[1])/2,(from[0]+to[0])/2);strand.quaternion.setFromUnitVectors(ON_DRUM,LAND.divideScalar(L))}
/* yarn leaves the far end of the conveyor for the guide on the knitting table */
const GUIDE=[11.9,2.75,-.55];
{const g=link(up("belt"),"pull");post(g,[15.2,2.7,-5.6]);yarnLine(g,[[14.5,.85,-6.5],[15.2,2.7,-5.6],GUIDE])}
/* where each knitting machine takes its yarn in, and how far its side is from its middle */
const INTAKE={loom:[15,2.1,-.25],crank:[14.55,2.04,-.35],circ:[14.28,2.55,0],pedal:[14.9,2.55,0],motor:[14.7,2.05,.1],drum:[15,2.45,0],mega:[15,4.05,0]},
 DEEP={needles:.6,loom:.75,crank:.55,circ:.65,pedal:.85,motor:1,drum:1.35,mega:1.55};
/* the guide post is there to catch the thread from the conveyor. Without one the thread runs straight off the table */
const ON_TABLE=[11.6,1.3,.05];
{const g=link(()=>P.mach!=="needles"&&stands("belt"),"knit");post(g,GUIDE,1.09);yarnLine(g,[ON_TABLE,GUIDE])}
for(const[id,at_]of Object.entries(INTAKE)){yarnLine(link(()=>P.mach===id&&stands("belt"),"knit"),[GUIDE,at_]);
 yarnLine(link(()=>P.mach===id&&!stands("belt")&&S.bin>=.001,"knit"),[ON_TABLE,at_])}
{const g=link(()=>stands("mega")&&!!S.o.twin,"knit");yarnLine(g,[INTAKE.mega,[15,2.98,2.85],[15,2.98,5.15]])}
/* the auto-knit motor drives the machine with a belt */
const driveBox=[15.3,-2,.05,1,0,()=>!S.done&&stands("auto")&&P.mach!=="needles"];SOLIDS.push(driveBox);
for(const[id,d]of Object.entries(DEEP))if(id!=="needles"){const g=link(()=>stands("auto")&&P.mach===id,"knit");driveBelt(g,[15.3,.86,-3.05],[15.3,.86,-d+.1],.14,2)}
/* cloth from the knitting place up to the cloth conveyor, and from its far end down to the sewing table */
const BELT_A=[13.54,3.22,7.46],BELT_B=[7.46,3.22,13.54];
for(const[id,d]of Object.entries(DEEP)){const g=link(()=>stands("cbelt")&&P.mach===id,"cloth"),from=id==="needles"?[11.3,1.12,.6]:[15.15,.65,d-.05],top=[from[0],3.3,from[2]+.25];post(g,[top[0]+.25,3.3,top[2]]);clothLine(g,[from,top,BELT_A])}
{const g=link(up("cbelt"),"cloth");post(g,[1.3,3.25,11.75]);clothLine(g,[BELT_B,[1.1,3.22,11.5],[.45,1.08,11.15]])}
/* a sewing machine takes its cloth from the table */
{const g=link(()=>/\d/.test(P.sewId||""),"sew");post(g,[-.75,2.6,11.75]);post(g,[-.75,2.6,14.1]);clothLine(g,[[-.5,1.08,11.3],[-.75,2.6,11.75],[-.75,2.6,14.1],[-.45,1.2,15.3]],.3)}
/* the zipline: from the sewing table, along the high wire, down to the selling table. Parcels ride all of it */
const ZIP=[[-.9,1.65,11.3],[-1.3,3.6,11.9],[-4.84,4.5,16.16],[-16.16,4.5,4.84],[-12.2,3.6,3],[-11,1.65,1]].map(V);
{const g=link(up("zip"));for(let i=1;i<ZIP.length;i++)strut(g,ZIP[i-1].toArray(),ZIP[i].toArray(),.025,"#333");post(g,[-1.3,3.6,11.9]);post(g,[-12.2,3.6,3])}
const zipLoad=add("zip",group());for(const p of parcels)zipLoad.add(p);
const zipLen=ZIP.slice(1).map((q,i)=>q.distanceTo(ZIP[i])),zipAll=zipLen.reduce((a,b)=>a+b);
function linkTick(t){drumTick();for(const l of links){const cloth=l.g.userData.moving.some(m=>m.cloth);l.g.visible=!S.done&&!rv&&!!l.on()&&(!cloth||runFor[l.flow]>0)}cartThread();flowTick(t);
 for(const b of lumps)b.visible=runFor.pull>0;for(const b of bolts)b.visible=runFor.cloth>0;for(const p of parcels)p.visible=runFor.zip>0;
 const d=DEEP[P.mach]||.75;driveBox[1]=(-3.05-d)/2;driveBox[3]=(3.05-d)/2;
 parcels.forEach((p,i)=>{let s=(phase.zip+i*zipAll/parcels.length)%zipAll,k=0;while(s>zipLen[k])s-=zipLen[k++];p.position.lerpVectors(ZIP[k],ZIP[k+1],s/zipLen[k]);p.position.y-=.3})}
