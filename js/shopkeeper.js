/* the woman behind the shop counter (mesh in shopkeeper-model.js). Load after people.js, before stations.js.
   Her file has no skeleton or face shapes, so the arm joints and faces are made here. */
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
/* arm poses for her right side (x is mirrored for the left), in the model's own units:
   [where the wrist goes, which way the elbow points, which way the fingers point, which way the palm faces] */
const ARM={rest:[[-.235,.8,.02],[-.3,0,-1],[-.08,-1,.08],[1,0,0]],wave:[[-.39,1.34,.08],[-.7,-1,0],[-.1,1,.05],[0,0,1]],
 clap:[[-.034,1.11,.21],[-1,-.7,0],[.1,.5,.86],[1,0,0]],cheer:[[-.37,1.55,.04],[-1,-.3,0],[-.2,1,0],[0,0,1]],
 think:[[-.06,1.23,.125],[-.35,-1,.25],[.45,.88,-.12],[.1,0,-1]],stretch:[[-.175,1.615,-.02],[-1,0,.05],[.2,1,0],[0,0,1]]};
/* where her arm's joints are in the mesh, after thickening: distance out from the middle, and the line the arm runs along */
const SHOULDER=.15,ELBOW=.37,WRIST=.575,ARM_Y=1.217,ARM_Z=-.028;
/* how much thicker than the model her body is (1 = as modelled). Height, head and arm length stay the same */
const THICK=1.25;
/* widens a mesh still in the arms-out pose: the trunk and legs about her middle, the arms about their own line, fading out at the neck and wrists */
function thicken(pos,arms){for(let i=0;i<pos.length;i+=3){const x=pos[i],y=pos[i+1],ax=Math.abs(x),a=arms&&y>1.1?smooth((ax-.085)/.11):0,
  k=1+(THICK-1)*(1-(a?smooth((ax-.5)/.08):smooth((y-1.29)/.05)));
 pos[i]=ax<.12?x*k:Math.sign(x)*(ax+.12*(k-1));if(a)pos[i+1]+=a*(y-ARM_Y)*(k-1);pos[i+2]=pos[i+2]*k-a*ARM_Z*(k-1)}}
/* Bends the arms of a mesh. Rotations are shared out along the arm (shoulder, elbow, twist of the forearm, wrist),
   each vertex turning by its own fraction about the joint, so the sleeve keeps its width instead of pinching */
function armSkin(geo){const P=geo.attributes.position,N=geo.attributes.normal,p0=Float32Array.from(P.array),n0=Float32Array.from(N.array,v=>N.normalized?v/127:v),
  n=new T.BufferAttribute(new Float32Array(n0),3),list=[],v=new T.Vector3(),m=new T.Vector3(),qs=new T.Quaternion(),id=new T.Quaternion(),X=new T.Vector3(1,0,0);
 geo.setAttribute("normal",n);
 for(let i=0;i<P.count;i++){const x=p0[i*3],ax=Math.abs(x),w=p0[i*3+1]>1.1?smooth((ax-.08)/.18):0;
  if(w)list.push([i*3,x<0?0:1,w,smooth((ax-ELBOW+.065)/.13),Math.max(0,Math.min(1,(ax-ELBOW)/(WRIST-ELBOW-.02))),smooth((ax-WRIST+.025)/.05)])}
 const turn=(q,f,s,x)=>{if(!f)return;qs.copy(id).slerp(q,f);v.x-=s*x;v.y-=ARM_Y;v.z-=ARM_Z;v.applyQuaternion(qs);v.x+=s*x;v.y+=ARM_Y;v.z+=ARM_Z;m.applyQuaternion(qs)};
 const tw=new T.Quaternion();
 return arms=>{for(const[j,a,w,e,t,h]of list){const r=arms[a],s=r.s;v.set(p0[j],p0[j+1],p0[j+2]);m.set(n0[j],n0[j+1],n0[j+2]);
   turn(r.wrist,h,s,WRIST);if(t){tw.setFromAxisAngle(X,r.twist*t);turn(tw,1,s,ELBOW)}turn(r.elbow,e,s,ELBOW);turn(r.shoulder,w,s,SHOULDER);
   P.array[j]=v.x;P.array[j+1]=v.y;P.array[j+2]=v.z;n.array[j]=m.x;n.array[j+1]=m.y;n.array[j+2]=m.z}
  P.needsUpdate=n.needsUpdate=true}}
/* the joint turns that put one arm (s: -1 her right, 1 her left) into a pose */
const solveArm=(()=>{const V=()=>new T.Vector3(),S=V(),W=V(),d=V(),pole=V(),E=V(),u=V(),f=V(),h=V(),palm=V(),bend=V(),a0=V(),now=V(),want=V(),c=V(),
  M=new T.Matrix4(),R=new T.Matrix4(),qu=new T.Quaternion(),qf=new T.Quaternion(),qw=new T.Quaternion(),qh=new T.Quaternion(),fwd=new T.Vector3(0,0,1);
 const across=(out,v,axis)=>out.copy(v).addScaledVector(axis,-v.dot(axis));
 const basis=(m,a,b)=>m.makeBasis(a,b,c.crossVectors(a,b));
 return(s,[wp,pp,hp,np],out)=>{const k=-s,L1=ELBOW-SHOULDER,L2=WRIST-ELBOW,set=(v,[x,y,z])=>v.set(x*k,y,z);
  S.set(s*SHOULDER,ARM_Y,ARM_Z);set(W,wp);d.subVectors(W,S);
  const D=Math.max(.07,Math.min((L1+L2)*.999,d.length()));d.normalize();
  /* two bones: the elbow sits off the shoulder to wrist line, on the side the pole points */
  const along=(L1*L1-L2*L2+D*D)/(2*D),off=Math.sqrt(Math.max(0,L1*L1-along*along));
  across(pole,set(E,pp),d).normalize();E.copy(S).addScaledVector(d,along).addScaledVector(pole,off);
  u.subVectors(E,S).normalize();f.copy(S).addScaledVector(d,D).sub(E).normalize();
  /* the upper arm rolls so that the elbow folds the natural way */
  across(bend,f,u);const l=bend.length();bend.addScaledVector(across(c,fwd,u),Math.max(0,.3-l)).normalize();
  a0.set(s,0,0);basis(M,a0,fwd);basis(R,u,bend);qu.setFromRotationMatrix(R.multiply(M.transpose()));
  out.shoulder.copy(qu);
  qf.setFromUnitVectors(u,f).multiply(qu);out.elbow.copy(qu).invert().multiply(qf);
  /* the forearm twists to turn the palm the right way */
  across(now,now.set(0,-1,0).applyQuaternion(qf),f).normalize();across(want,set(palm,np),f).normalize();
  let turn=Math.atan2(c.crossVectors(now,want).dot(f),now.dot(want))*s;turn=Math.max(-2.7,Math.min(2.7,turn));out.twist=turn;
  qf.multiply(qw.setFromAxisAngle(a0.set(1,0,0),turn));
  set(h,hp).normalize();const a=f.angleTo(h);if(a>.9)h.lerp(f,1-.9/a).normalize();
  qh.setFromUnitVectors(f,h).multiply(qf);out.wrist.copy(qf).invert().multiply(qh)}})();
let keeperTick=()=>{};
function shopkeeper(){const g=group(),body=group(0,0,0,g),model=group(0,0,0,body),head=group(0,1.33,0,model),neck=group(0,-1.33,0,head),tx={},parts={},face=[];
 model.scale.setScalar(1.25);
 const data=(s,A)=>new A(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),load=new T.TextureLoader();
 for(const k in KEEPER.tex){tx[k]=load.load(KEEPER.tex[k]);tx[k].wrapS=tx[k].wrapT=T.RepeatWrapping}
 /* each arm's joint turns: -1 is her right, 1 her left */
 const rig=()=>({shoulder:new T.Quaternion(),elbow:new T.Quaternion(),wrist:new T.Quaternion(),twist:0});
 const arms=[-1,1].map(s=>({s,...rig()})),goal=rig(),skins=[];
 for(const q of KEEPER.parts){const geo=new T.BufferGeometry(),map=tx[q.mat]||null,pos=Float32Array.from(data(q.p,Int16Array),v=>v/1e4),skinned=q.name==="body"||q.name==="Top";
  geo.setAttribute("position",new T.BufferAttribute(pos,3));
  geo.setAttribute("normal",new T.BufferAttribute(data(q.n,Int8Array),3,true));
  geo.setAttribute("uv",new T.BufferAttribute(data(q.t,Float32Array),2));
  let index=data(q.i,Uint16Array);
  /* her arms under the sleeves are never seen, and would show through when bent */
  if(q.name==="body"){const hid=i=>{const x=Math.abs(pos[i*3]);return pos[i*3+1]>1.1&&x>.1&&x<.52},keep=[];
   for(let i=0;i<index.length;i+=3)if(!(hid(index[i])&&hid(index[i+1])&&hid(index[i+2])))keep.push(index[i],index[i+1],index[i+2]);index=new Uint16Array(keep)}
  geo.setIndex(new T.BufferAttribute(index,1));
  const mat=new T.MeshLambertMaterial({map,color:map?"#ffffff":KEEPER.skin,emissive:map?"#000000":KEEPER.skin,side:T.DoubleSide,transparent:q.mat==="FACE",depthWrite:q.mat!=="FACE"});
  if(!map){mat.color.multiplyScalar(.62);mat.emissive.multiplyScalar(.4);mat.emissive.g*=.93;mat.emissive.b*=.9}
  let m;
  if(skinned){thicken(pos,true);m=new T.Mesh(geo,mat);m.frustumCulled=false;model.add(m);skins.push(armSkin(geo))}
  else{if(q.name==="bot"||q.name==="scarf")thicken(pos,false);m=new T.Mesh(geo,mat);(/^(Head|hair|eyes|ceja|boca)$/.test(q.name)?neck:model).add(m)}
  parts[q.name]=m;if(/^(eyes|ceja|boca)$/.test(q.name))face.push(m)}

 /* expressions are painted on a patch that follows the front of her face. "calm" is the model's own closed eyes */
 const W=.17,Y0=1.325,H=.17,N=28,ray=new T.Raycaster(),skin=new T.Mesh(parts.Head.geometry,new T.MeshBasicMaterial({side:T.DoubleSide})),pos=[],uv=[],index=[],hit=[];
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=(i/N-.5)*W,y=Y0+j/N*H;ray.set(new T.Vector3(x,y,1),new T.Vector3(0,0,-1));const h=ray.intersectObject(skin)[0];
  hit.push(!!h&&h.point.z>.04);pos.push(x,y,h?h.point.z+.0025:0);uv.push(i/N,j/N)}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;if([a,b,c,d].every(k=>hit[k]))index.push(a,b,c,b,d,c)}
 const patchGeo=new T.BufferGeometry();patchGeo.setIndex(index);patchGeo.setAttribute("position",new T.Float32BufferAttribute(pos,3));patchGeo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
 const paint=name=>{const c=document.createElement("canvas");c.width=c.height=512;const d=c.getContext("2d"),X=x=>(x/W+.5)*512,Y=y=>(1-(y-Y0)/H)*512,S=512/W;
  const oval=(x,y,rx,ry,col)=>{d.fillStyle=col;d.beginPath();d.ellipse(X(x),Y(y),rx*S,ry*S,0,0,7);d.fill()};
  const curve=(x,y,w,bend,thick,col="#2a1718")=>{d.strokeStyle=col;d.lineWidth=thick*S;d.lineCap="round";d.beginPath();d.moveTo(X(x-w),Y(y));d.quadraticCurveTo(X(x),Y(y+bend),X(x+w),Y(y));d.stroke()};
  for(const s of[-1,1]){const x=s*.042,y=1.433,shut=name==="happy"||name==="wink"&&s>0,big=name==="wow"?1.18:1;
   if(shut)curve(x,y-.004,.019,.02,.0045);
   else{oval(x,y,.016*big,.015*big,"#ffffff");oval(x,y-.001,.0105*big,.0135*big,"#8a2630");oval(x,y-.002,.0055,.0075,"#1c0c10");oval(x+.004,y+.005,.0035,.0035,"#ffffff");curve(x,y+.010*big,.020,.012*big,.0045)}
   curve(x,name==="wow"?1.479:1.468,.019,.006,.0028);
   if(name==="happy"||name==="wink")oval(s*.055,1.400,.014,.007,"rgba(235,90,100,.38)")}
  if(name==="wow")oval(0,1.362,.007,.01,"#7d2f35");
  else if(name==="happy"){d.fillStyle="#8c333b";d.beginPath();d.moveTo(X(-.02),Y(1.372));d.lineTo(X(.02),Y(1.372));d.quadraticCurveTo(X(0),Y(1.338),X(-.02),Y(1.372));d.fill()}
  else curve(0,1.366,.016,-.012,.0035,"#8c333b");
  return new T.CanvasTexture(c)};
 const patches={};for(const n of["open","happy","wink","wow"])patches[n]=paint(n);
 const patch=new T.Mesh(patchGeo,new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:patches.open}));neck.add(patch);
 const express=n=>{const calm=n==="calm";patch.visible=!calm;for(const m of face)m.visible=calm;if(!calm)patch.material.map=patches[n]};

 /* actions: she notices you, greets you, celebrates what you buy and passes the time when you are away */
 let act="rest",left=0,near=false,bought=null,party=false,idle=4,turns=0;
 const start=(a,t)=>{act=a;left=t};
 express("calm");
 for(const a of arms)solveArm(a.s,ARM.rest,a);for(const bend of skins)bend(arms);
 keeperTick=dt=>{if(!(dt>0))return;
  const dx=me.x-g.position.x,dz=me.z-g.position.z,d=Math.hypot(dx,dz),was=near;near=d<(was?6.5:5.2);
  const have=Object.values(S.o).reduce((a,b)=>a+b,0);if(bought!==null&&have>bought)party=true;bought=have;
  left-=dt;if(left<=0)act="rest";
  if(S.done)start("cheer",.2);
  else if(party&&d<12&&!rv){party=false;start("clap",4)}
  else if(near&&!was&&act!=="clap")start("wave",2.8);
  else if(!near&&act==="rest"&&(idle-=dt)<=0){idle=6+Math.random()*5;start(++turns%2?"think":"stretch",3.2)}
  /* face */
  const blink=clock%3.6<.14;
  express(act==="clap"&&left>3.1?"wow":act==="cheer"||act==="clap"||act==="wave"?"happy":act==="stretch"?"calm":near?(blink?"calm":d<3&&clock%9<.8?"wink":"open"):"calm");
  /* arms ease towards the pose. Only her right hand waves or goes to her chin */
  for(const a of arms){const one=act==="wave"||act==="think",name=one&&a.s>0?"rest":act,pose=ARM[name].map(v=>v.slice()),[wrist,,hand]=pose;
   if(name==="wave"){const w=Math.sin(clock*9);wrist[0]+=w*.05;hand[0]+=w*.45}
   if(name==="clap"){const open=.5+.5*Math.sin(clock*16);wrist[0]-=open*.075}
   if(name==="cheer")wrist[0]+=Math.sin(clock*9)*.05;
   solveArm(a.s,pose,goal);const k=Math.min(1,dt*(name==="clap"||name==="wave"?22:8));
   a.shoulder.slerp(goal.shoulder,k);a.elbow.slerp(goal.elbow,k);a.wrist.slerp(goal.wrist,k);a.twist+=(goal.twist-a.twist)*k}
  for(const bend of skins)bend(arms);
  /* turn to face you, look around otherwise, and hop when happy */
  const want=near?Math.atan2(dx,dz):0,diff=Math.atan2(Math.sin(want-g.rotation.y),Math.cos(want-g.rotation.y));g.rotation.y+=diff*Math.min(1,dt*4);
  const k=Math.min(1,dt*6);
  head.rotation.y+=((near?0:Math.sin(clock*.5)*.45)-head.rotation.y)*k;
  head.rotation.x+=((act==="stretch"?-.2:near?.05:0)-head.rotation.x)*k;
  head.rotation.z+=((act==="think"?.16:act==="wave"?-.1:0)-head.rotation.z)*k;
  body.position.y=act==="cheer"?Math.abs(Math.sin(clock*7))*.12:act==="clap"?Math.abs(Math.sin(clock*8))*.04:Math.sin(clock*1.8)*.008};
 /* she keeps a place among the townspeople, so everyone after her looks as before; these stand-ins take animate()'s moves */
 const s=()=>new T.Group();
 FOLK.push({g,body:s(),head:s(),legs:[0,1].map(()=>({hip:s(),knee:s()})),arms:[-1,1].map(k=>({sh:s(),el:s(),k})),x:0,z:0,ph:0,a:0});return g}
{const rest=animate;animate=dt=>{rest(dt);keeperTick(dt)}}
