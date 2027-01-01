/* your body: drawn in its own pass so the table and reel never cut through it. This scene turns with you (left and right)
   and its camera only tilts, so looking up or down moves your eyes and leaves your arms and body where they are */
const hs=new T.Scene(),hc=new T.PerspectiveCamera(72,1,.05,20);R3.autoClear=false;
hs.add(new T.HemisphereLight("#ffffff","#8a6a55",.75));{const l=new T.DirectionalLight("#fff4dc",.45);l.position.set(-1,2,1);hs.add(l)}
const SLEEVE="#0f7c78";
const tex=src=>{const t=new T.TextureLoader().load(src);t.anisotropy=4;return t};
/* the texture in hand-model.js has its blotches evened out. Part of the skin also glows with its own texture, so shading cannot muddy it and the colour matches the supplied model */
const skinMap=tex(HANDMESH.skin),skinMat=new T.MeshPhongMaterial({map:skinMap,emissiveMap:skinMap,color:"#999999",emissive:"#76767c",normalMap:tex(HANDMESH.bump),normalScale:new T.Vector2(.22,.22),side:T.DoubleSide,shininess:12,specular:"#2a1d18"});
/* one hand's own copy of the mesh, so each can bend its fingers separately */
function handMesh(){const{uv,index,pid}=HANDMESH,g=new T.BufferGeometry();g.setIndex(index);g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
 for(const n of["position","normal"])g.setAttribute(n,new T.BufferAttribute(new Float32Array(pid.length*3),3));
 const m=new T.Mesh(g,skinMat);m.frustumCulled=false;return m}
/* how far the skin is pushed outwards to make fingers and arm chunkier, and how much wider and deeper the whole hand is */
const PLUMP=.0022,GIRTH=1.05;
/* bends the fingers: every vertex turns about each joint it sits beyond, fingertip joint first */
const V3=()=>new T.Vector3(),J=HANDMESH.joints.map(([pivots,axis])=>({p:pivots.map(q=>V3().fromArray(q)),a:V3().fromArray(axis)}));
const bent=HANDMESH.rig.map(V3),norms=HANDMESH.rig.map(V3),tv=V3(),e1=V3(),e2=V3();
function curl(mesh,c){const{pos,rig,pid,index}=HANDMESH;
 bent.forEach((v,i)=>{v.fromArray(pos,i*3);for(const[f,...w]of rig[i]){const j=J[f],a=f===4?[c*.2,c*.35,0]:[c*(.7+f*.05),c*.85,c*.55];
  for(let k=2;k>=0;k--)if(w[k]&&a[k]){tv.copy(v).sub(j.p[k]).applyAxisAngle(j.a,a[k]*w[k]).add(j.p[k]);v.copy(tv)}}});
 /* normals are worked out per model vertex, so texture seams do not show as creases */
 for(const n of norms)n.set(0,0,0);
 for(let i=0;i<index.length;i+=3){const a=pid[index[i]],b=pid[index[i+1]],d=pid[index[i+2]];e1.subVectors(bent[b],bent[a]);e2.subVectors(bent[d],bent[a]);e1.cross(e2);norms[a].add(e1);norms[b].add(e1);norms[d].add(e1)}
 for(const n of norms)n.normalize();
 const P=mesh.geometry.attributes.position,N=mesh.geometry.attributes.normal;pid.forEach((v,i)=>{const p=bent[v],n=norms[v];P.setXYZ(i,p.x+n.x*PLUMP,p.y+n.y*PLUMP,p.z+n.z*PLUMP);N.setXYZ(i,n.x,n.y,n.z)});P.needsUpdate=N.needsUpdate=true}
/* Each arm hangs from a shoulder fixed to your body, just behind and below the view. The two bones keep their length,
   so the elbow opens and closes to put the wrist wherever the hand is (two-bone inverse kinematics) */
const ARM_UPPER=.54,ARM_FORE=.54,ARM_ROOT=new T.Vector3(.2,-.4,.25);
const armTop=new T.Vector3(),armBend=new T.Vector3(),armEnd=new T.Vector3(),along=new T.Vector3(),pole=new T.Vector3(),ARM_AXIS=new T.Vector3(0,1,0);
const armBone=(m,a,b)=>{m.position.copy(a).add(b).multiplyScalar(.5);pole.copy(b).sub(a);m.scale.y=pole.length()/m.geometry.parameters.height;m.quaternion.setFromUnitVectors(ARM_AXIS,pole.normalize())};
function reachArm({h,arm}){armEnd.set(0,0,.2).applyEuler(h.rotation).add(h.position);
 armTop.copy(ARM_ROOT);along.copy(armEnd).sub(armTop);let d=along.length();along.divideScalar(d);
 /* past arm's length you lean in: the shoulder follows, so the arm never comes apart */
 const max=(ARM_UPPER+ARM_FORE)*.985;if(d>max){armTop.addScaledVector(along,d-max);d=max}
 const a=(ARM_UPPER*ARM_UPPER-ARM_FORE*ARM_FORE+d*d)/(2*d),out=Math.sqrt(Math.max(0,ARM_UPPER*ARM_UPPER-a*a));
 /* the elbow points down, out and back, as yours does */
 pole.set(.45,-.7,.7);pole.addScaledVector(along,-pole.dot(along)).normalize();
 armBend.copy(armTop).addScaledVector(along,a).addScaledVector(pole,out);
 armBone(arm.upper,armTop,armBend);armBone(arm.fore,armBend,armEnd);arm.elbow.position.copy(armBend);arm.wrist.position.copy(armEnd);arm.shoulder.position.copy(armTop)}
function makeHand(mirror){const side=group(0,0,0,hs);if(mirror)side.scale.x=-1;const h=group(0,0,0,side),skin=handMesh();skin.scale.set(GIRTH,GIRTH,1.18);h.add(skin);
 const tube=(a,b,len,z,col)=>{const c=cyl(a,b,len,col,0,0,z,h);c.rotation.x=-Math.PI/2};
 tube(.078,.078,.04,.21,"#0b5f5c");
 const needle=group(-.02,.01,-.09,h);needle.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-.82,-.38,-.42).normalize());
 cyl(.009,.009,.42,"#e8e8ee",0,.07,0,needle);ball(.018,"#f2b134",0,-.14,0,needle);needle.visible=false;
 /* the sleeve: upper arm, elbow and forearm, placed by reachArm() */
 const arm={shoulder:ball(.07,SLEEVE,0,0,0,side),upper:cyl(.062,.07,ARM_UPPER,SLEEVE,0,0,0,side),fore:cyl(.064,.062,ARM_FORE,SLEEVE,0,0,0,side),elbow:ball(.063,SLEEVE,0,0,0,side),wrist:ball(.062,SLEEVE,0,0,0,side)};
 return{h,skin,needle,arm,cur:null,bend:null}}
const handR=makeHand(false),handL=makeHand(true);
/* the rest of you, dressed as your character is: hoodie, white hem, bare legs, socks and pink shoes. The floor is 1.75 below your eyes */
const HIP=-.93,BACK_=.26,body_=group(0,0,0,hs),torso=group(0,HIP,BACK_,body_);
{const lathe=(pts,c,par)=>{const m=mesh(new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),24),c,0,0,0,par);m.scale.z=.64;return m};
 lathe([[.155,0],[.165,.08],[.15,.2],[.175,.34],[.2,.46],[.205,.54],[.15,.62],[.065,.66],[.058,.72]],SLEEVE,torso);
 lathe([[.162,-.005],[.168,.045]],"#0b5f5c",torso);
 box(.19,.11,.015,"#0b5f5c",0,.16,-.099,torso);box(.008,.3,.008,"#ffffff",0,.38,-.122,torso);
 for(const x of[-.045,.045]){box(.008,.17,.008,"#ffffff",x,.47,-.128,torso);ball(.011,"#ffffff",x,.38,-.128,torso)}
 lathe([[.225,-.17],[.2,-.08],[.158,.012]],"#f7f3f0",torso)}
const legs_=[1,-1].map(k=>{const skin="#eeb9a2",hip=group(k*.095,HIP,BACK_-.06,body_),knee=group(0,-.4,-.03,hip);
 cyl(.072,.052,.4,skin,0,-.2,0,hip);ball(.052,skin,0,0,0,knee);cyl(.052,.038,.34,skin,0,-.17,0,knee);
 cyl(.047,.044,.15,"#ffffff",0,-.32,0,knee);
 ball(1,"#e8919c",0,-.385,-.085,knee).scale.set(.07,.048,.15);box(.12,.022,.28,"#ffffff",0,-.413,-.085,knee);
 return{hip,knee,k}});
function bodyTick(){body_.position.y=-gait.bob;
 /* the legs swing against the arms, and the knee folds as each one comes through */
 legs_.forEach(({hip,knee},i)=>{const w=gait.ph+(i?0:Math.PI);hip.rotation.x=Math.sin(w)*.5*gait.a;knee.rotation.x=-Math.max(0,Math.cos(w))*.9*gait.a});
 /* when your hands go past arm's length, you bend forward from the hips to follow them */
 const reach=[handR,handL].reduce((s,q)=>s+Math.max(0,ARM_ROOT.z-q.arm.shoulder.position.z),0)/2;torso.rotation.x=-Math.min(.35,reach*.8)}
/* a point given ahead of your body, in the world. Head tilt plays no part */
const fromBody=v=>v.applyAxisAngle(UPWARD_,look.yaw).add(cam.position),UPWARD_=new T.Vector3(0,1,0);
const hYarn=group(0,0,0,hs);ball(.115,"#c4356f",0,0,0,hYarn);for(let i=0;i<6;i++)mesh(new T.TorusGeometry(.117,.007,6,30),"#e8739f",0,0,0,hYarn).rotation.set(i*1.1,i*1.9,i*.6);
/* clothes are always carried in shopping bags: one in your hand, or several on the tray */
const hGood=group(0,0,0,hs),handBag=shoppingBag(hGood);handBag.root.scale.setScalar(.6);
const tray=group(0,0,0,hs);box(.48,.03,.4,"#a46a3f",0,0,0,tray);for(const z of[-.2,.2])box(.5,.06,.025,"#7b553a",0,.01,z,tray);
const trayBags=bagSet(tray,[-.09,.09].flatMap(z=>[-.174,-.058,.058,.174].map(x=>[x,.085,z])),.32);
/* packing at the sewing table: folded clothes are swept in from both sides, into open bags */
const sweep=group(0,0,0,hs),sweepBags=bagSet(sweep,[[-.14,0,0],[.14,0,0]],.62),swept=Array.from({length:8},()=>wardrobe(sweep,.5));
const work=group(0,0,0,hs);ball(.065,"#c4356f",0,-.04,0,work);const making=wardrobe(work,PIECE);
/* the pulled thread lives in the world: one end stays on the reel, the other follows your hands */
const pulled=cyl(.012,.012,1,"#c4356f",0,0,0),REEL=new T.Vector3(0,1.97,-11),UPWARD=new T.Vector3(0,1,0);pulled.visible=false;
function stretchThread(){if(!pulled.visible)return;cam.updateMatrixWorld();const end=fromBody(new T.Vector3(0,cam.aspect<.8?-.25:-.38,-.8)),dir=end.clone().sub(REEL);
 pulled.scale.y=dir.length();pulled.position.copy(REEL).add(end).multiplyScalar(.5);pulled.quaternion.setFromUnitVectors(UPWARD,dir.normalize())}
/* pose: x, y, z, pitch, yaw, roll, finger curl */
function pose(hand,p,dt){if(!hand.cur)hand.cur=p.slice();const c=hand.cur,k=Math.min(1,dt*14);for(let i=0;i<7;i++)c[i]+=(p[i]-c[i])*k;
 hand.h.position.set(c[0],c[1],c[2]);hand.h.rotation.set(c[3],c[4],c[5]);if(hand.bend===null||Math.abs(c[6]-hand.bend)>.004){hand.bend=c[6];curl(hand.skin,c[6])}reachArm(hand)}
const hCloth=new T.Group();hs.add(hCloth);for(let i=0;i<4;i++)folded_(hCloth,i%2?"#e8739f":"#d9588a",.32-i*.008,.22,0,i*.034,0,2,.015);
/* Walking. One step is half a turn of ph. The head is lowest as a heel lands, highest as you pass over that leg, and
   sways towards the foot that carries you. It follows the ground you really cover, so walking into a wall is still */
const gait={ph:0,a:0,x:0,z:0,bob:0,side:0,roll:0},GENTLE=matchMedia("(prefers-reduced-motion:reduce)").matches?.3:1;
function gaitTick(dt){const d=Math.hypot(me.x-gait.x,me.z-gait.z);gait.x=me.x;gait.z=me.z;if(!(dt>0))return;
 const v=playing&&d<1?d/dt:0,walking=v>.6;gait.a+=((walking?Math.min(1,v/P.walk):0)-gait.a)*Math.min(1,dt*8);
 if(walking)gait.ph+=Math.PI*(1.5+.14*v)*dt;
 const k=gait.a*GENTLE*(pushing()?.6:1);gait.bob=Math.cos(gait.ph*2)*.038*k;gait.side=Math.cos(gait.ph)*.028*k;gait.roll=-Math.cos(gait.ph)*.005*k}
function animateHands(dt){
 if(hc.aspect!==cam.aspect){hc.aspect=cam.aspect;hc.updateProjectionMatrix()}
 const narrow=cam.aspect<.8,fov=narrow&&!cranking()?88:72;if(hc.fov!==fov){hc.fov=fov;hc.updateProjectionMatrix()}const kx=narrow?Math.max(.55,cam.aspect*1.15):1,up=narrow?.17:.04,kind=job&&job.kind,q=job?Math.min(1,job.t/job.dur):0;
 const trayOn=holdingCarrier()==="tray",packs=kind==="take"&&job.i===3,walking=gait.a>.15,sway=walking?Math.cos(gait.ph*2)*.016*gait.a:Math.sin(clock*1.8)*.006;
 hc.rotation.set(look.pitch-Math.atan(gait.bob/6),0,gait.roll);
 for(const[hand,ph]of[[handR,0],[handL,Math.PI]]){let p;
  if(kind==="pull"&&!stands("reel")){const w=Math.sin(clock*9+ph);p=[.13,-.42+Math.max(0,Math.cos(clock*9+ph))*.05,-.86+w*.15,.2,.3,-1.3,w>0?1.3:.55]}
  else if(kind==="knit"||kind==="sew"){const w=Math.sin(clock*12+ph);p=[.21+w*.012,-.4+w*.02,-.86,.25,.45,-.85,1.05]}
  else if(packs){/* each hand reaches out wide and drags a load in towards the bags, by turns */
   const w=(q*3+(ph?.5:0))%1,out=w<.7?1-w/.7:(w-.7)/.3;p=[.12+.34*out,-.43+(w<.7?0:.07*Math.sin((w-.7)/.3*Math.PI)),-.86,.2,.2+.4*out,-1.5,.8]}
  else if(trayOn)p=[.27,-.48,-.9,.1,.15,-2.75,.3];
  /* one bag hangs from your right hand; the left stays free */
  else if(S.hand==="goods"&&ph===0)p=[.23,-.35,-.85,.2,.2,-1.5,1.35];
  else if(S.hand&&S.hand!=="goods")p=[.19,-.44,-.95,.25,.4,-1.35,.6];
  else{/* empty hands hang by your sides, out of sight unless you look down. Walking swings them opposite to each other,
   and each comes up into view on its way forward */
   const hang=[.32,-1.4,.08,-1.45,.1,-1.35,.45],t=.5+.5*Math.sin(gait.ph+ph),back=[.36,-1,-.2,-.9,.2,-1.2,.55],front=[.36,-.54,-.86,.3,.25,-1.15,.55];
   p=hang.map((v,i)=>v+(back[i]+(front[i]-back[i])*t-v)*gait.a)}
  if(kind==="drop"||kind==="take"&&!packs)p[1]-=Math.sin(q*Math.PI)*.12;
  p[0]*=kx;if(p[1]>-1.2)p[1]+=up;
  /* hands close round the handle of what you push, or go under what you carry */
  const side=ph?-1:1;if(pushing()){const g=gripInView(side);p=[Math.max(-.5,Math.min(.5,g.x*side))*kx,Math.max(-.62,Math.min(-.2,g.y))+up*.5,Math.max(-1.15,Math.min(-.7,g.z+.04)),.15,.2,-1.45,1.5]}
  else if(holdingCarrier()&&!trayOn)p=[(holdingCarrier()==="sack"?.275:.3)*kx,(holdingCarrier()==="sack"?-.46:-.42)+up+sway,-.95,.15,.25,-1.9,.9];
  /* once you reach the reel cart your hands stay exactly on it, without lagging behind the handle */
  if(cranking()&&job.ready)holdGrip(hand,!ph);else pose(hand,p,dt);hand.needle.visible=(kind==="knit"&&!S.o.loom)||(kind==="sew"&&!S.o.sew)}
 hCloth.visible=S.hand==="cloth"||kind==="knit";hCloth.position.set(0,-.42+up+sway,-.95);hCloth.scale.y=kind==="knit"?.2+.8*q:1;hCloth.rotation.set(sway*2.5,0,walking?Math.sin(gait.ph)*.05*gait.a:0);
 const size=1+Math.min(.45,Math.log10(1+S.hn)/14),dip=kind==="drop"?Math.sin(q*Math.PI)*.12:0;
 hYarn.visible=S.hand==="yarn";hYarn.position.set(0,-.37+up+sway-dip,-.98);hYarn.scale.setScalar(size);
 hGood.visible=S.hand==="goods"&&!carrier();
 const wob=walking?Math.sin(gait.ph*2)*.004:0;
 if(hGood.visible){handBag.dye(carried(0));hGood.position.set(.23*kx,-.54+up+sway+wob,-.86);hGood.rotation.set(0,-.25,walking?Math.sin(gait.ph)*.07*gait.a:0)}
 tray.visible=trayOn;tray.position.set(0,-.4+up+sway,-.95);tray.scale.setScalar(Math.min(1,kx+.1));
 trayBags(trayOn?bagCodes(8):[]);
 sweep.visible=packs;
 if(packs){const n=Math.min(8,Math.ceil(Math.min(P.D,S.sewn)-.001));sweep.position.set(0,-.5+up,-1.02);sweep.scale.setScalar(Math.min(1,kx+.1));
  sweepBags(Array.from({length:Math.min(2,n)},(_,i)=>dyed(firstReady()+i)));
  swept.forEach((w,i)=>{const t=(q-i*.07)/.45,m=w.root,s=i%2?1:-1;m.visible=i<n&&t<1;if(!m.visible)return;w.show(dyed(firstReady()+i));const e=Math.max(0,t);
   /* it waits on the table, slides in, then tips into the bag */
   m.position.set(s*(.55-.41*e)+(t<=0?s*(i>>1)*.015:0),.06+(t<=0?(i>>1)*.035:Math.sin(e*Math.PI)*.16+.08*e),.02);m.rotation.z=s*e*e*.9;m.scale.setScalar(1-.35*e*e)})}
 work.visible=kind==="sew";making.show(dyed(firstReady()+Math.floor(S.sewn)));making.root.scale.y=.3+.7*q;making.root.position.y=.05;work.position.set(0,-.42+up+Math.sin(clock*12)*.008,-.92);
 const push=pushing(),arms=holdingCarrier();if(push||arms&&!trayOn)hYarn.visible=hGood.visible=hCloth.visible=tray.visible=false;
 for(const id in inArms){const g=inArms[id];g.visible=arms===id;g.position.set(0,-.31+up+sway,-1);g.scale.setScalar(Math.min(1,kx+.1));g.rotation.x=.12}
 pulled.visible=kind==="pull"&&!stands("reel");bodyTick()}
