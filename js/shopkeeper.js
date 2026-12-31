/* the woman behind the shop counter (mesh in shopkeeper-model.js). Load after people.js, before stations.js.
   Her file has no skeleton or face shapes, so both are made here. */
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
/* arm directions for her right side (x is mirrored for the left): [upper arm, forearm] */
const ARM={rest:[[-.22,-.975,0],[-.1,-.99,.1]],wave:[[-.8,-.55,.2],[-.25,.93,.25]],clap:[[-.16,-.88,.45],[.75,.3,.59]],
 cheer:[[-.7,.7,0],[-.2,.98,0]],think:[[-.25,-.9,.35],[.55,.75,.38]],stretch:[[-.5,.86,-.1],[.25,.96,0]]};
/* how much thicker than the model her body is (1 = as modelled). Height, head and arm length stay the same */
const THICK=1.25;
/* widens a mesh still in the arms-out pose: the trunk and legs about her middle, the arms about their own line, fading out at the neck and wrists */
function thicken(pos,arms){for(let i=0;i<pos.length;i+=3){const x=pos[i],y=pos[i+1],ax=Math.abs(x),a=arms&&y>1.1?smooth((ax-.085)/.11):0,
  k=1+(THICK-1)*(1-(a?smooth((ax-.5)/.08):smooth((y-1.29)/.05)));
 pos[i]=ax<.12?x*k:Math.sign(x)*(ax+.12*(k-1));if(a)pos[i+1]+=a*(y-1.275)*(k-1);pos[i+2]*=k}}
let keeperTick=()=>{};
function shopkeeper(){const g=group(),body=group(0,0,0,g),model=group(0,0,0,body),head=group(0,1.33,0,model),neck=group(0,-1.33,0,head),tx={},parts={},face=[];
 model.scale.setScalar(1.25);
 const data=(s,A)=>new A(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),load=new T.TextureLoader();
 for(const k in KEEPER.tex){tx[k]=load.load(KEEPER.tex[k]);tx[k].wrapS=tx[k].wrapT=T.RepeatWrapping}
 /* shoulder and elbow bones for each arm: -1 is her right, 1 her left */
 const bone=(x,y,par)=>{const b=new T.Bone();b.position.set(x,y,0);par.add(b);return b};
 const arms=[-1,1].map(s=>{const sh=bone(s*.12*THICK,1.275,model);return{s,sh,el:bone(s*.27,0,sh)}});
 for(const q of KEEPER.parts){const geo=new T.BufferGeometry(),map=tx[q.mat]||null,pos=Float32Array.from(data(q.p,Int16Array),v=>v/1e4),skinned=q.name==="body"||q.name==="Top";
  geo.setAttribute("position",new T.BufferAttribute(pos,3));
  geo.setAttribute("normal",new T.BufferAttribute(data(q.n,Int8Array),3,true));
  geo.setAttribute("uv",new T.BufferAttribute(data(q.t,Float32Array),2));
  geo.setIndex(new T.BufferAttribute(data(q.i,Uint16Array),1));
  const mat=new T.MeshLambertMaterial({map,color:map?"#ffffff":KEEPER.skin,emissive:map?"#000000":KEEPER.skin,side:T.DoubleSide,transparent:q.mat==="FACE",depthWrite:q.mat!=="FACE",skinning:skinned});
  if(!map){mat.color.multiplyScalar(.62);mat.emissive.multiplyScalar(.4);mat.emissive.g*=.93;mat.emissive.b*=.9}
  let m;
  if(skinned){const ids=[],w=[];
   for(let i=0;i<pos.length;i+=3){const x=Math.abs(pos[i]),right=pos[i]<0?1:3,a=pos[i+1]>1.1?smooth((x-.085)/.11):0,b=smooth((x-.35)/.08);
    ids.push(0,right,right+1,0);w.push(1-a,a*(1-b),a*b,0)}
   thicken(pos,true);
   geo.setAttribute("skinIndex",new T.Uint16BufferAttribute(ids,4));geo.setAttribute("skinWeight",new T.Float32BufferAttribute(w,4));
   m=new T.SkinnedMesh(geo,mat);m.frustumCulled=false;model.add(m)}
  else{if(q.name==="bot"||q.name==="scarf")thicken(pos,false);m=new T.Mesh(geo,mat);(/^(Head|hair|eyes|ceja|boca)$/.test(q.name)?neck:model).add(m)}
  parts[q.name]=m;if(/^(eyes|ceja|boca)$/.test(q.name))face.push(m)}
 /* the root bone stays put; the rest are in the order the skin indices expect */
 const root=bone(0,0,model);g.updateMatrixWorld(true);
 const skeleton=new T.Skeleton([root,arms[0].sh,arms[0].el,arms[1].sh,arms[1].el]);
 for(const n of["body","Top"])parts[n].bind(skeleton,parts[n].matrixWorld);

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
 const up=new T.Vector3(),fore=new T.Vector3(),out=new T.Vector3(),q=new T.Quaternion(),qe=new T.Quaternion();
 let act="rest",left=0,near=false,bought=null,party=false,idle=4,turns=0;
 const start=(a,t)=>{act=a;left=t};
 express("calm");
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
  for(const a of arms){const one=act==="wave"||act==="think",name=one&&a.s>0?"rest":act,[u,f]=ARM[name],m=-a.s;
   up.set(u[0]*m,u[1],u[2]).normalize();fore.set(f[0]*m,f[1],f[2]).normalize();
   if(name==="wave")fore.x+=Math.sin(clock*9)*.45;if(name==="clap")fore.x+=a.s*(.5+.5*Math.sin(clock*16))*.45;if(name==="cheer")fore.x+=Math.sin(clock*9)*.3*a.s;
   out.set(a.s,0,0);const k=Math.min(1,dt*(name==="clap"||name==="wave"?25:9));
   q.setFromUnitVectors(out,up);a.sh.quaternion.slerp(q,k);
   q.setFromUnitVectors(out,fore.normalize());qe.copy(a.sh.quaternion).invert().multiply(q);a.el.quaternion.slerp(qe,k)}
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
