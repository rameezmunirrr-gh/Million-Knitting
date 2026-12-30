/* hands: drawn in their own pass so the table and reel never cut through them */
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
const PLUMP=.0036,GIRTH=1.39;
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
function makeHand(mirror){const side=group(0,0,0,hs);if(mirror)side.scale.x=-1;const h=group(0,0,0,side),skin=handMesh();skin.scale.set(GIRTH,GIRTH,1.18);h.add(skin);
 const tube=(a,b,len,z,col)=>{const c=cyl(a,b,len,col,0,0,z,h);c.rotation.x=-Math.PI/2};
 tube(.07,.09,.34,.37,SLEEVE);tube(.078,.078,.04,.21,"#0b5f5c");
 const needle=group(-.02,.01,-.09,h);needle.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-.82,-.38,-.42).normalize());
 cyl(.009,.009,.42,"#e8e8ee",0,.07,0,needle);ball(.018,"#f2b134",0,-.14,0,needle);needle.visible=false;
 /* the rest of the sleeve, so the arm never ends in mid-air when you reach forward */
 const rest=cyl(.09,.105,.8,SLEEVE,0,0,.93,h);rest.rotation.x=-Math.PI/2;rest.visible=false;
 return{h,skin,needle,rest,cur:null,bend:null}}
const handR=makeHand(false),handL=makeHand(true);
const hYarn=group(0,0,0,hs);ball(.115,"#c4356f",0,0,0,hYarn);for(let i=0;i<6;i++)mesh(new T.TorusGeometry(.117,.007,6,30),"#e8739f",0,0,0,hYarn).rotation.set(i*1.1,i*1.9,i*.6);
const hGood=group(0,0,0,hs),held=clothPile(hGood);
const tray=group(0,0,0,hs);box(.48,.03,.4,"#a46a3f",0,0,0,tray);for(const z of[-.2,.2])box(.5,.06,.025,"#7b553a",0,.01,z,tray);
const trayPile=clothPile(tray);trayPile.root.position.y=.032;
const work=group(0,0,0,hs);ball(.065,"#c4356f",0,-.04,0,work);const making=wardrobe(work,PIECE);
/* the pulled thread lives in the world: one end stays on the reel, the other follows your hands */
const pulled=cyl(.012,.012,1,"#c4356f",0,0,0),REEL=new T.Vector3(0,1.4,-20.5),UPWARD=new T.Vector3(0,1,0);pulled.visible=false;
function stretchThread(){if(!pulled.visible)return;cam.updateMatrixWorld();const end=cam.localToWorld(new T.Vector3(0,cam.aspect<.8?-.25:-.38,-.8)),dir=end.clone().sub(REEL);
 pulled.scale.y=dir.length();pulled.position.copy(REEL).add(end).multiplyScalar(.5);pulled.quaternion.setFromUnitVectors(UPWARD,dir.normalize())}
/* pose: x, y, z, pitch, yaw, roll, finger curl */
function pose(hand,p,dt){if(!hand.cur)hand.cur=p.slice();const c=hand.cur,k=Math.min(1,dt*14);for(let i=0;i<7;i++)c[i]+=(p[i]-c[i])*k;
 hand.h.position.set(c[0],c[1],c[2]);hand.h.rotation.set(c[3],c[4],c[5]);if(hand.bend===null||Math.abs(c[6]-hand.bend)>.004){hand.bend=c[6];curl(hand.skin,c[6])}}
const hCloth=new T.Group();hs.add(hCloth);for(let i=0;i<4;i++)box(.3,.028,.2,i%2?"#e8739f":"#d9588a",0,i*.032,0,hCloth);
function animateHands(dt,moving){
 if(hc.aspect!==cam.aspect){hc.aspect=cam.aspect;hc.updateProjectionMatrix()}
 const narrow=cam.aspect<.8,fov=narrow?88:72;if(hc.fov!==fov){hc.fov=fov;hc.updateProjectionMatrix()}const kx=narrow?Math.max(.55,cam.aspect*1.15):1,up=narrow?.17:.04,kind=job&&job.kind,q=job?Math.min(1,job.t/job.dur):0;
 const trayOn=S.hand==="goods"&&!!S.o.tray,sway=moving?Math.sin(clock*11)*.018:Math.sin(clock*1.8)*.006;
 for(const[hand,ph]of[[handR,0],[handL,Math.PI]]){let p;
  if(kind==="pull"){const w=Math.sin(clock*9+ph);p=[.13,-.42+Math.max(0,Math.cos(clock*9+ph))*.05,-.86+w*.15,.2,.3,-1.3,w>0?1.3:.55]}
  else if(kind==="knit"||kind==="sew"){const w=Math.sin(clock*12+ph);p=[.21+w*.012,-.4+w*.02,-.86,.25,.45,-.85,1.05]}
  else if(trayOn)p=[.27,-.48,-.9,.1,.15,-2.75,.3];
  else if(S.hand)p=[.19,-.44,-.95,.25,.4,-1.35,.6];
  else p=[.43,-.45+sway*(ph?-1:1),-.93,.45,.3,-.75,.45];
  if(kind==="serve"){const r=Math.sin(q*Math.PI);p[2]-=r*.4;p[1]+=r*.08}
  if(kind==="drop"||kind==="take")p[1]-=Math.sin(q*Math.PI)*.12;
  p[0]*=kx;p[1]+=up;
  /* hands close round the handle of what you push, or go under what you carry */
  const side=ph?-1:1;if(pushing()){const g=gripInView(side);p=[Math.max(-.5,Math.min(.5,g.x*side))*kx,Math.max(-.62,Math.min(-.2,g.y))+up*.5,Math.max(-1.15,Math.min(-.7,g.z+.04)),.15,.2,-1.45,1.5]}
  else if(holdingCarrier())p=[(holdingCarrier()==="sack"?.25:.3)*kx,-.42+up+sway,-.95,.15,.25,-1.9,.9];
  pose(hand,p,dt);hand.rest.visible=!!(pushing()||holdingCarrier());hand.needle.visible=(kind==="knit"&&!S.o.loom)||(kind==="sew"&&!S.o.sew)}
 hCloth.visible=S.hand==="cloth"||kind==="knit";hCloth.position.set(0,-.42+up+sway,-.95);hCloth.scale.y=kind==="knit"?.2+.8*q:1;
 const reach=kind==="serve"?Math.sin(q*Math.PI):0,size=1+Math.min(.45,Math.log10(1+S.hn)/14),dip=kind==="drop"?Math.sin(q*Math.PI)*.12:0;
 hYarn.visible=S.hand==="yarn";hYarn.position.set(0,-.37+up+sway-dip,-.98);hYarn.scale.setScalar(size);
 hGood.visible=S.hand==="goods"&&!trayOn;
 const load=S.hand==="goods"&&!(job&&job.kind==="serve")?Array.from({length:Math.min(8,Math.ceil(S.hn))},(_,i)=>carried(i)):[],wob=moving?Math.sin(clock*11)*.004:0;held.set(load,wob);trayPile.set(load,wob);held.root.rotation.x=.18;
 hGood.position.set(0,-.36+up+sway+reach*.08,-.98-reach*.4);
 tray.visible=trayOn;tray.position.set(0,-.4+up+sway+reach*.08,-.95-reach*.4);tray.scale.setScalar(Math.min(1,kx+.1));
 work.visible=kind==="sew";making.show(dyed(firstReady()+Math.floor(S.sewn)));making.root.scale.y=.3+.7*q;making.root.position.y=.05;work.position.set(0,-.42+up+Math.sin(clock*12)*.008,-.92);
 const push=pushing(),arms=holdingCarrier();if(push||arms)hYarn.visible=hGood.visible=hCloth.visible=tray.visible=false;
 for(const id in inArms){const g=inArms[id];g.visible=arms===id;g.position.set(0,-.31+up+sway,-1);g.scale.setScalar(Math.min(1,kx+.1));g.rotation.x=.12}
 pulled.visible=kind==="pull"}
