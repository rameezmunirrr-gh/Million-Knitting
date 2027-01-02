/* The hired tailor. He brings no machine of his own: he works at the best sewing machine you own and moves on when
   you buy a better one. Also the treadle machine, the second on the ladder. Loads after sewing.js */
let placeTailor;
{
const pt=(x,y,z)=>new T.Vector3(x,y,z),UPWARD=pt(0,1,0);
/* a round bar between two points */
const rail=(a,b,r,m,p)=>{const d=pt(...b).sub(pt(...a)),q=part(new T.CylinderGeometry(r,r,d.length(),8),m,0,0,0,p);q.position.copy(pt(...a)).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(UPWARD,d.normalize());return q};
const IRON=shine("#22242c","#07080a"),BLACKGLOSS=shine("#15161b","#050506"),WOODTOP=shine("#8a3f22","#1c0b05");

/* ---------- the treadle sewing machine ---------- */
let treadleTick=()=>{};
{const[o,still]=machineAt("sew1",0,16.16);
 /* built facing the way its sewer faces, then turned so that the sewer sits behind it, looking at the town */
 o.rotation.y=Math.PI;const S0=group(0,0,0,o);
 /* the stool */
 mc(still,.21,.07,WOODTOP,0,.47,-.04);for(let i=0;i<4;i++){const a=.785+i*1.5708;rail([Math.cos(a)*.13,.45,-.04+Math.sin(a)*.13],[Math.cos(a)*.21,0,-.04+Math.sin(a)*.21],.025,IRON,still)}
 /* table top, longer on the needle side (his left, +x) */
 mb(still,1.45,.05,.58,WOODTOP,.1,.82,.66);mb(still,1.47,.02,.6,MT.brass,.1,.788,.66);
 /* cast iron side frames with curled feet, joined by a back rail */
 for(const x of[-.53,.55]){rail([x,.8,.46],[x,.06,.38],.025,IRON,still);rail([x,.8,.86],[x,.06,.96],.025,IRON,still);rail([x,.06,.38],[x,.06,.96],.025,IRON,still);rail([x,.66,.45],[x,.3,.93],.016,IRON,still);rail([x,.66,.87],[x,.3,.4],.016,IRON,still);
  for(const z of[.38,.96])part(new T.SphereGeometry(.045,10,8),IRON,x,.045,z,still);part(new T.TorusGeometry(.09,.014,6,18),IRON,x,.47,.665,still).rotation.y=1.5708}
 rail([-.53,.62,.89],[.55,.62,.89],.022,IRON,still);rail([-.53,.5,.9],[.55,.5,.9],.022,IRON,still);mb(still,.34,.1,.02,MT.brass,.02,.56,.9);rail([-.53,.11,.55],[.55,.11,.55],.018,IRON,still);
 /* the machine head: bed, pillar, curved arm and needle end, in black with gold trim */
 const head=(w,h,d,m,x,y,z)=>mb(still,w,h,d,m,x,y,z);
 head(.62,.05,.24,MT.chrome,-.03,.87,.66);head(.14,.3,.15,BLACKGLOSS,-.24,1.03,.66);mc(still,.072,.44,BLACKGLOSS,-.03,1.2,.66,"x");head(.13,.2,.14,BLACKGLOSS,.19,1.15,.66);mc(still,.07,.14,BLACKGLOSS,.19,1.24,.66,"y");head(.03,.17,.12,MT.chrome,.26,1.15,.66);
 for(const s of[-1,1]){head(.36,.035,.006,MT.brass,-.03,1.2,.66+s*.074);head(.2,.012,.008,MT.red,-.03,1.2,.66+s*.077);mc(still,.045,.01,MT.brass,-.24,1.11,.66+s*.079,"z")}
 for(const x of[-.14,.04]){mc(still,.006,.13,MT.chrome,x,1.33,.66);mc(still,.03,.075,M("#c4356f"),x,1.33,.66)}
 rail([.04,1.37,.66],[.2,1.29,.73],.003,M("#c4356f"),still);rail([.2,1.29,.73],[.19,1.05,.66],.003,M("#c4356f"),still);
 /* moving parts: the needle bar, the two wheels, the belt, the treadle and its rod */
 const needle=group(.19,1.02,.66,S0);mc(needle,.012,.1,MT.chrome,0,0,0);mc(needle,.004,.07,MT.chrome,0,-.08,0);
 const foot=head(.06,.012,.08,MT.chrome,.19,.9,.66);
 const wheelAt=(x,y,z,R,tube,spokeN)=>{const w=group(x,y,z,S0),rim=part(new T.TorusGeometry(R,tube,10,36),IRON,0,0,0,w);rim.rotation.y=1.5708;
  for(let i=0;i<spokeN;i++){const a=i/spokeN*6.2832;rail([0,0,0],[0,Math.cos(a)*R,Math.sin(a)*R],tube*.55,IRON,w)}mc(w,R*.16,.05,MT.chrome,0,0,0,"x");return w};
 const fly=wheelAt(-.44,.42,.68,.27,.022,6),hand=wheelAt(-.36,1.08,.66,.1,.022,6);rail([-.32,1.08,.66],[-.24,1.08,.66],.025,MT.chrome,still);
 for(const s of[-1,1])rail([-.42,.42,.68+s*.275],[-.37,1.08,.66+s*.105],.007,M("#7a5230"),still);
 const treadle=group(-.02,.11,.55,S0);for(const x of[-.3,.3])mb(treadle,.03,.025,.34,IRON,x,0,0);for(const z of[-.16,.16])mb(treadle,.62,.025,.03,IRON,0,0,z);
 for(let i=-6;i<=6;i++)mb(treadle,.022,.015,.3,IRON,i*.045,0,0);
 /* the cloth: it runs under the foot, hangs over the far edge and creeps through while he sews */
 const seam=(()=>{const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,128,128);g.fillStyle="#d9d9d9";for(let x=0;x<128;x+=8)g.fillRect(x,0,3,128);
   g.fillStyle="#555";for(let y=4;y<128;y+=16)g.fillRect(62,y,4,9);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t})();
 const fabricMat=new T.MeshLambertMaterial({map:seam,color:"#e8739f",side:T.DoubleSide});
 {const g=new T.PlaneGeometry(.34,.75,4,16);g.rotateX(-Math.PI/2);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const z=p.getZ(i)+.73,over=Math.max(0,z-.93);p.setY(i,.899-over*over*5+Math.sin(p.getX(i)*30+z*14)*.003);p.setZ(i,over?.93+over*.35:z)}
  g.computeVertexNormals();const q=new T.Mesh(g,fabricMat);q.position.x=.14;S0.add(q)}

 merge(still);
 const rod=part(new T.CylinderGeometry(.014,.014,1,8),MT.chrome,0,0,0,S0),crank=part(new T.SphereGeometry(.03,10,8),MT.brass,0,0,0,S0),A=pt(0,0,0),B=pt(0,0,0);
 let phase=0,speed=0;
 /* the treadle rocks, and the wheels, rod and needle all follow the same turn. pace is 0 when nobody is sewing */
 treadleTick=(dt,pace)=>{speed+=(10*pace-speed)*Math.min(1,dt*3);phase+=speed*dt;const k=Math.min(1,speed/4),tilt=Math.sin(phase)*.2*k;
  treadle.rotation.x=tilt;fly.rotation.x=phase;hand.rotation.x=phase*2.7;
  A.set(-.34,.11-Math.sin(tilt)*.14,.55+.14);B.set(-.39,.42+Math.cos(phase)*.09,.68+Math.sin(phase)*.09);crank.position.copy(B);
  rod.position.copy(A).add(B).multiplyScalar(.5);rod.scale.y=A.distanceTo(B);rod.quaternion.setFromUnitVectors(UPWARD,B.clone().sub(A).normalize());
  needle.position.y=1.02-(1+Math.sin(phase*5))*.022*k;seam.offset.y=(seam.offset.y+dt*.022*speed)%1;
  fabricMat.color.set(DYES[owned(S.o)[Math.floor(S.sewn/24)%owned(S.o).length]][0]);return{phase,tilt}};
}

/* ---------- the man ---------- */
const tailorSeat=add("tailor",group(-.07,0,11.75));
window.forceMan=true;const tailor=person("#2a9d78",tailorSeat);window.forceMan=false;tailor.scale.setScalar(1);
const tailorMan=FOLK[FOLK.length-1];
/* where he works at each machine. x, z: where he is (he faces the town). lift: how high his stool is, or stands: true.
   reach, h: where his hands go, forward of him and above the ground */
const SPOTS_={
 sew:{x:-.07,z:11.75,lift:.17,reach:.53,h:1.13},
 sew1:{x:0,z:16.2,lift:0,reach:.53,h:.92},
 sew2:{x:-.25,z:16.35,lift:.12,reach:.5,h:1.14},
 sew3:{x:-.45,z:16.55,lift:.08,reach:.55,h:1.02},
 sew4:{x:0,z:16.45,stands:true,reach:.5,h:1.08},
 sew5:{x:.52,z:16.35,stands:true,reach:.46,h:.94},
 sew6:{x:0,z:17.3,stands:true,reach:.36,h:1.16}};
/* the stool he takes with him. The treadle has its own */
const stool=group(0,0,-.04,tailorSeat);let stoolAt=null;
function makeStool(lift){stool.clear();const top=.47+lift;mc(stool,.21,.07,WOODTOP,0,top,0);
 for(let i=0;i<4;i++){const a=.785+i*1.5708;rail([Math.cos(a)*.13,top-.02,Math.sin(a)*.13],[Math.cos(a)*.21,0,Math.sin(a)*.21],.025,IRON,stool)}
 /* a rail for his feet on the higher stools */
 if(lift>.04)for(const[x,z,w,d]of[[0,.44,.5,.07],[-.22,.24,.04,.44],[.22,.24,.04,.44]])mb(stool,w,.035,d,IRON,x,lift-.03,z);merge(stool)}
/* moves him, his stool and his collision box to the best machine */
placeTailor=function(){const id=SPOTS_[P.sewId]?P.sewId:"sew",p=SPOTS_[id];if(stoolAt===id)return p;stoolAt=id;
 tailorSeat.position.set(p.x,0,p.z);tailorSeat.rotation.y=Math.PI;stool.visible=!p.stands&&id!=="sew1";if(stool.visible)makeStool(p.lift);
 tailorBox[0]=p.x;tailorBox[1]=p.z;return p};
/* shoulder and elbow turns that put a hand forward and down from the shoulder */
function armTo(forward,down){const a=.32,b=.37,d=Math.min(a+b-.005,Math.hypot(forward,down)),bend=Math.acos(Math.max(-1,Math.min(1,(d*d-a*a-b*b)/(2*a*b))));
 return[-(Math.atan2(forward,down)-Math.atan2(b*Math.sin(bend),a+b*Math.cos(bend))),-bend]}
 /* measuring tape: inches, halves and eighths, black on blue, with a brass tip at both ends */
 {const c=document.createElement("canvas");c.width=2048;c.height=96;const g=c.getContext("2d"),IN=64;g.fillStyle="#5cc4ec";g.fillRect(0,0,2048,96);g.fillStyle="#10131a";g.textAlign="center";g.textBaseline="middle";g.font="bold 44px Georgia,serif";
  for(let i=0;i<=2048/(IN/8);i++){const x=i*IN/8,h=i%8===0?38:i%4===0?27:16;g.fillRect(x,0,i%8?2:4,h);g.fillRect(x,96-h*.5,2,h*.5);if(i%8===0&&i)g.fillText(String(i/8),x-18,58)}
  const tex=new T.CanvasTexture(c);tex.anisotropy=8;
  /* [point on his chest and shoulders, the way the flat of the tape faces there] */
  const PATH=[[[-.125,1.05,.213],[0,0,1]],[[-.128,1.27,.222],[0,0,1]],[[-.135,1.45,.224],[0,.1,1]],[[-.14,1.55,.182],[0,.7,.7]],[[-.14,1.625,.075],[-.2,1,.25]],[[-.118,1.668,-.035],[-.4,1,-.3]],[[0,1.672,-.11],[0,.5,-1]],
   [[.118,1.668,-.035],[.4,1,-.3]],[[.14,1.625,.075],[.2,1,.25]],[[.14,1.55,.182],[0,.7,.7]],[[.132,1.45,.224],[0,.1,1]],[[.122,1.3,.222],[0,0,1]],[[.115,1.17,.214],[0,0,1]]];
  const line=new T.CatmullRomCurve3(PATH.map(p=>pt(...p[0]))),face=new T.CatmullRomCurve3(PATH.map(p=>pt(...p[1]).normalize())),N=120,W=.026,pos=[],uv=[],index=[];
  for(let i=0;i<=N;i++){const t=i/N,p=line.getPoint(t),n=face.getPoint(t).normalize(),side=line.getTangent(t).cross(n).normalize();
   for(const s of[-1,1])pos.push(p.x+side.x*W*s,p.y+side.y*W*s,p.z+side.z*W*s),uv.push(i/N,(1-s)/2);
   if(i){const a=(i-1)*2;index.push(a,a+2,a+1,a+1,a+2,a+3)}}
  const geo=new T.BufferGeometry();geo.setIndex(index);geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  tailorMan.body.add(new T.Mesh(geo,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,emissive:"#333333",emissiveMap:tex})));
  for(const i of[0,PATH.length-1]){const[x,y,z]=PATH[i][0];mb(tailorMan.body,.058,.045,.008,MT.brass,x,y-.02,z+.002);part(new T.SphereGeometry(.007,8,6),IRON,x,y-.028,z+.008,tailorMan.body)}}


/* the lever he works at the giant press: a post in front of him and a handle that he pulls */
const lever=group(-.31,0,16.93,gear_("sew6"));lever.position.z-=gear_("sew6").position.z;
mc(lever,.16,.06,MT.gun,0,.03,0);mc(lever,.05,1,MT.steel,0,.53,0);mb(lever,.14,.14,.16,MT.brass,0,1.05,0);
const handle=group(0,1.05,0,lever);mc(handle,.022,.34,MT.chrome,0,.14,0);part(new T.SphereGeometry(.055,10,8),MT.red,0,.32,0,handle);
let phase=0;
function tailorTick(dt){if(!(dt>0))return;
 const working=!!P.tailor&&!S.done&&S.cloth>=.001&&sewnRoom()>=.001,pace=working?tailorPace():0,sewingNow=pace||(job&&job.kind==="sew"?1:0),
  t=treadleTick(dt,P.sewId==="sew1"&&!S.done?sewingNow:0);
 const p=placeTailor(),f=tailorMan;
 /* he is already here when a new sewing machine arrives: he stands clear of it, on the far side from the camera, and watches */
 if(rv&&/^sew/.test(rv.id)){const box=new T.Box3();for(const o of rv.objs)box.expandByObject(o);
  /* beside it as the camera sees it, so that the machine never hides him */
  const s=box.getSize(new T.Vector3()),dx=rv.c.x-rv.eye.x,dz=rv.c.z-rv.eye.z,far=Math.hypot(dx,dz)||1,off=Math.max(s.x,s.z)/2+.55,
   x=rv.c.x-dz/far*off,z=rv.c.z+dx/far*off,seat=tailorSeat.position;
  seat.x=x;seat.z=z;tailorSeat.rotation.y=Math.atan2(rv.c.x-x,rv.c.z-z);stool.visible=false;stoolAt=null;
  f.body.position.set(0,0,0);f.body.rotation.x=0;
  for(const l of f.legs){l.hip.rotation.x=l.knee.rotation.x=0;if(l.ankle)l.ankle.rotation.x=0}
  for(const a of f.arms){a.sh.rotation.set(0,0,a.k*.08);a.el.rotation.x=-.12}
  /* his eyes follow the machine down */
  f.head.rotation.set(rv.t<4.3?-.35:rv.t<4.7?-.35+(rv.t-4.3)*1.4:.2,0,0);return}
 phase+=10*pace*dt;const pull=P.sewId==="sew6"&&working?Math.sin(sewClock*4.5)*.4:0;handle.rotation.x=pull;
 if(!tailorSeat.visible)return;
 const treadles=P.sewId==="sew1",lift=p.stands?0:p.lift-.32;
 f.body.position.set(0,lift,0);f.body.rotation.x=working?.12:.02;
 f.legs.forEach(l=>{l.hip.rotation.x=p.stands?0:-1.48-(treadles?t.tilt*.12:0);l.knee.rotation.x=p.stands?0:1.38+(treadles?t.tilt*.75:0);if(l.ankle)l.ankle.rotation.x=-(l.hip.rotation.x+l.knee.rotation.x+f.body.rotation.x)});
 /* hands guide the cloth; with none, they rest in his lap or by his sides */
 const down=1.49+lift-p.h,[sh,el]=armTo(p.reach,down);
 f.arms.forEach((a,i)=>{const push=working?Math.sin(phase*.5+i*2)*.07:0;
  a.sh.rotation.set(working?sh-push:p.stands?0:-.25,0,a.k*(working?-.1:.06));a.el.rotation.x=working?el+push:p.stands?-.12:-.95});
 /* at the press his right hand stays on the lever and goes where the handle goes */
 if(P.sewId==="sew6"&&working){const[a,b]=armTo(.31-.32*Math.sin(pull),1.49-(1.05+.32*Math.cos(pull)));const r=f.arms[1];r.sh.rotation.set(a,0,.02);r.el.rotation.x=b;f.arms[0].sh.rotation.set(0,0,-.06);f.arms[0].el.rotation.x=-.12}
 f.head.rotation.set(working?.22:Math.sin(clock*.6)*.05,working?.06*Math.sin(clock*.9):Math.sin(clock*.4)*.4,0)}
{const rest=animate;animate=dt=>{rest(dt);tailorTick(dt)}}
}
