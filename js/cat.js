/* ---------- the cat: it snatches your very first metre of yarn, then plays with it nearby ---------- */
const CAT_SPOT=new T.Vector3(22,0,-9.6);
const cat=group(),catBall=yarn(scene,.2,0,.2,0);catBall.scale.setScalar(.6);const BALL_R=.12;
SOLIDS.push([CAT_SPOT.x,CAT_SPOT.z,0,0,.8,()=>!!S.cat||S.used>0]);
let catCine=null,catTime=0;
const catLook=new T.Vector3();

/* ----- how it is built: +z is forward. The body, legs and tail are soft tubes redrawn every frame from a few joints,
   so the spine bends and the legs fold like a real cat's ----- */
const rig=group(0,0,0,cat);
/* black fur with a sheen along it, and fine streaks so that it does not look like plastic */
const FUR_LINES=(()=>{const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");g.fillStyle="#808080";g.fillRect(0,0,128,128);
 for(let i=0;i<2600;i++){const x=Math.random()*128,y=Math.random()*128,v=Math.random()*255|0;g.strokeStyle=`rgb(${v},${v},${v})`;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*3-1.5,y+5+Math.random()*7);g.stroke()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,2);return t})();
const FUR=new T.MeshPhongMaterial({color:"#17171d",specular:"#3b3f55",shininess:14,emissive:"#050507",bumpMap:FUR_LINES,bumpScale:.012});
const catGloss=(c,e="#000000")=>new T.MeshPhongMaterial({color:c,emissive:e,specular:"#222222",shininess:30});
/* a tube through some joints, thick or thin as asked at each one */
function softTube(joints,mat,parent,sides=12,steps=4){const rings=(joints-1)*steps+1,g=new T.BufferGeometry(),pos=new Float32Array(rings*(sides+1)*3),uv=new Float32Array(rings*(sides+1)*2),idx=[];
 for(let i=0;i<rings;i++)for(let j=0;j<=sides;j++){uv.set([j/sides,i/(rings-1)],(i*(sides+1)+j)*2);if(i<rings-1&&j<sides){const a=i*(sides+1)+j,b=a+sides+1;idx.push(a,a+1,b,b,a+1,b+1)}}
 g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("uv",new T.BufferAttribute(uv,2));g.setIndex(idx);
 const m=new T.Mesh(g,mat);m.frustumCulled=false;m.castShadow=true;parent.add(m);
 const curve=new T.CatmullRomCurve3(Array.from({length:joints},()=>new T.Vector3())),p=new T.Vector3(),t=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),X=new T.Vector3(1,0,0),Z=new T.Vector3(0,0,1);
 m.shape=(pts,rx,ry=rx)=>{pts.forEach((q,i)=>curve.points[i].set(q[0],q[1],q[2]));
  for(let i=0;i<rings;i++){const u=i/(rings-1),k=Math.min(joints-2,i/steps|0),f=i/steps-k,w=rx[k]+(rx[k+1]-rx[k])*f,h=ry[k]+(ry[k+1]-ry[k])*f;
   curve.getPoint(u,p);curve.getPoint(Math.min(1,u+.01),t);curve.getPoint(Math.max(0,u-.01),a);t.sub(a).normalize();
   a.crossVectors(Math.abs(t.x)>.9?Z:X,t).normalize();b.crossVectors(t,a);/* a: across the other way, b: sideways */
   for(let j=0;j<=sides;j++){const q=j/sides*6.2832,c=Math.cos(q),s=Math.sin(q),n=(i*(sides+1)+j)*3;
    pos[n]=p.x+b.x*c*w+a.x*s*h;pos[n+1]=p.y+b.y*c*w+a.y*s*h;pos[n+2]=p.z+b.z*c*w+a.z*s*h}}
  g.attributes.position.needsUpdate=true;g.computeVertexNormals()};
 return m}
/* a solid limb through some joints: closely packed ovals, so that no bend can open a hole or fold a flap out of it */
const OVAL=new T.SphereGeometry(1,20,14);
/* the same black coat without the streaks, which would show as bands across the ovals, and with more sheen to show the shape */
const COAT=FUR.clone();COAT.bumpMap=null;COAT.color.set("#1b1b23");COAT.specular.set("#565c7c");COAT.emissive.set("#08080c");COAT.shininess=11;
function catTube(joints,mat,parent){const N=(joints-1)*12+1,m=new T.InstancedMesh(OVAL,mat,N);m.frustumCulled=false;m.castShadow=true;parent.add(m);
 const curve=new T.CatmullRomCurve3(Array.from({length:joints},()=>new T.Vector3()),false,"centripetal"),p=new T.Vector3(),t=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),mx=new T.Matrix4(),X=new T.Vector3(1,0,0),Z=new T.Vector3(0,0,1),size=new T.Vector3();
 m.shape=(pts,rx,ry=rx)=>{pts.forEach((q,i)=>curve.points[i].set(q[0],q[1],q[2]));
  for(let i=0;i<N;i++){const u=i/(N-1),k=Math.min(joints-2,i/12|0),f=i/12-k,w=rx[k]+(rx[k+1]-rx[k])*f,h=ry[k]+(ry[k+1]-ry[k])*f;
   curve.getPoint(u,p);curve.getTangent(u,t);a.crossVectors(Math.abs(t.x)>.9?Z:X,t).normalize();b.crossVectors(t,a);
   mx.makeBasis(b,a,t).scale(size.set(w,h,Math.min(w,h))).setPosition(p);m.setMatrixAt(i,mx)}
  m.instanceMatrix.needsUpdate=true};
 return m}
const catTorso=catTube(7,COAT,rig),legs=[0,1,2,3].map(i=>catTube(i<2?4:5,COAT,rig)),tail=catTube(8,COAT,rig);
const blob=(p,r,x,y,z,sx=1,sy=1,sz=1,m=FUR)=>{const q=mesh(new T.SphereGeometry(r,16,12),"#000",x,y,z,p);q.material=m;q.scale.set(sx,sy,sz);q.castShadow=true;return q};
/* paws, with toes */
const paws=legs.map(()=>{const g=group(0,0,0,rig);blob(g,.043,0,0,.012,1,.68,1.22);for(const x of[-.026,0,.026])blob(g,.017,x,-.006,.055,1,.9,1.1);return g});
/* the head: skull, cheeks, muzzle, eyes with slit pupils, ears, nose, mouth, tongue and whiskers */
const head=group(0,0,0,rig),eyes=[],lids=[],ears=[];
{blob(head,.108,0,0,0,1.08,.94,.98);for(const s of[-1,1]){blob(head,.058,s*.055,-.035,.035,1.1,.85,1);blob(head,.032,s*.023,-.035,.098,1.05,.8,.9)}
 blob(head,.03,0,-.07,.072,1.1,.7,1);blob(head,.035,0,.005,.085,.85,.8,1);
 blob(head,.014,0,-.017,.127,1.25,.8,.7,catGloss("#5a3a45"));
 for(const s of[-1,1]){const eye=group(s*.047,.018,.088,head);eye.rotation.set(-.08,s*.36,s*.07);eyes.push(eye);
   /* a soft line where the lid closes */
   const lid=mesh(new T.TorusGeometry(.024,.0035,6,14,2.2),"#000",s*.049,.027,.103,head);lid.material=catGloss("#3c3f52");lid.rotation.set(0,s*.36,-1.5708-1.1);lids.push(lid);
  blob(eye,.027,0,0,0,1.1,.92,.55,catGloss("#b7c832","#4a5208"));blob(eye,.022,0,0,.006,.28,.95,.55,catGloss("#050505"));blob(eye,.005,-.008,.009,.019,1,1,.5,catGloss("#ffffff","#888888"))
  const ear=group(s*.062,.078,-.005,head);ears.push(ear);ear.userData.s=s;
  const out=mesh(new T.ConeGeometry(.052,.115,12),"#000",0,.045,0,ear);out.material=FUR;out.scale.z=.55;out.castShadow=true;
  const inn=mesh(new T.ConeGeometry(.033,.082,10),"#000",0,.036,.017,ear);inn.material=catGloss("#4a2c36");inn.scale.z=.35;
  const pts=[];for(let i=0;i<4;i++)pts.push(new T.Vector3(s*.035,-.032-i*.004,.115),new T.Vector3(s*(.17+i*.006),-.012-i*.027,.085-i*.01));
  for(let i=0;i<2;i++)pts.push(new T.Vector3(s*(.035+i*.02),.058,.09),new T.Vector3(s*(.06+i*.04),.11,.105));
  head.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:"#c9c9d2",transparent:true,opacity:.75})))}}
const tongue=blob(head,.015,0,-.058,.104,1,.35,1.6,catGloss("#e06a86"));
/* a red collar with a little brass bell */
const collar=mesh(new T.TorusGeometry(.078,.014,8,24),"#000",0,0,0,rig);collar.material=catGloss("#b3202e","#2a0508");
const bell=blob(rig,.022,0,0,0,1,1,1,shine("#d9a520","#6a5410"));

/* ----- poses. Every number eases from one pose into the next, so the cat never snaps. A paw is [across, up, forward] ----- */
const STAND={hy:.33,hz:-.2,sy:.34,sz:.17,arch:.015,cy:.49,cz:.35,pitch:.05,yaw:0,tilt:0,roll:0,tail:.9,curl:.5,sway:.35,flat:0,eye:1,lick:0,
 fl:[.085,0,.2],fr:[-.085,0,.2],bl:[.095,0,-.21],br:[-.095,0,-.21]};
const pose_=o=>Object.assign({},STAND,o);
const CROUCH=pose_({hy:.25,sy:.19,arch:.03,cy:.27,cz:.37,pitch:-.05,tail:-.15,curl:.1,sway:.9,flat:.35,fl:[.1,0,.31],fr:[-.1,0,.31],bl:[.12,0,-.12],br:[-.12,0,-.12]}),
 SIT=pose_({hy:.13,hz:-.15,sy:.36,sz:.06,arch:-.01,cy:.55,cz:.17,tail:-.2,curl:1.5,sway:.15,fl:[.07,0,.13],fr:[-.07,0,.13],bl:[.15,0,-.04],br:[-.15,0,-.04]}),
 LICK=Object.assign({},SIT,{cy:.47,cz:.22,pitch:.75,tilt:.18,eye:.15,lick:1,fl:[.035,.33,.27]}),
 /* on its back with the toy clutched to its chest, kicking */
 HUG=pose_({hy:.25,hz:-.17,sy:.28,sz:.13,arch:.07,cy:.36,cz:.3,pitch:.55,roll:1.9,tail:0,curl:1,sway:1,flat:.8,eye:.8,
  fl:[.07,.14,.27],fr:[-.07,.14,.27],bl:[.09,.1,.06],br:[-.09,.1,.06]}),
 AIR=pose_({hy:.33,hz:-.25,sy:.37,sz:.2,arch:0,cy:.47,cz:.4,tail:.25,curl:.1,sway:.05,flat:.2,fl:[.07,.22,.48],fr:[-.07,.2,.46],bl:[.09,.14,-.52],br:[-.09,.13,-.5]}),
 TOUCHDOWN=pose_({hy:.34,sy:.22,arch:.05,cy:.33,cz:.38,tail:1.2,flat:.3,fl:[.09,0,.28],fr:[-.09,0,.25],bl:[.1,.05,-.14],br:[-.1,.04,-.17]});
const now=pose_({});for(const k of["fl","fr","bl","br"])now[k]=STAND[k].slice();
function ease(to,dt,rate){const f=1-Math.exp(-rate*dt);for(const k in to){const v=to[k];if(Array.isArray(v))v.forEach((x,i)=>now[k][i]+=(x-now[k][i])*f);else now[k]+=(v-now[k])*f}}
/* a running or walking pose. d is the distance covered: the feet are placed by it, so they do not slide */
function stride(d,gallop){const o=pose_(gallop?{tail:.5,curl:.2,sway:.12,flat:.15}:{tail:1.35,curl:.7}),len=gallop?.95:.36,
  off=gallop?{bl:0,br:.1,fl:.5,fr:.62}:{bl:0,fl:.25,br:.5,fr:.75},down=gallop?.38:.65;
 for(const k in off){const u=((d/len+off[k])%1+1)%1,base=STAND[k],reach=len*down/2,swing=u>down?(u-down)/(1-down):0;
  o[k]=[base[0],swing?Math.sin(swing*Math.PI)*(gallop?.17:.07):0,base[2]+(swing?-reach+2*reach*(.5-.5*Math.cos(swing*Math.PI)):reach-2*reach*u/down)]}
 const c=d/len*6.2832;
 if(gallop){const f=Math.sin(c+.6);/* the back folds and stretches with each bound */
  o.arch=.015+f*.07;o.hz=-.2+f*.05;o.sz=.17-f*.04;o.hy=.33+Math.sin(c)*.035;o.sy=.33-Math.sin(c)*.035;o.cy=.43-Math.sin(c)*.025;o.cz=.4}
 else{o.hy+=Math.sin(c*2)*.008;o.sy+=Math.sin(c*2+1.5)*.008}
 return o}

/* shoulder to paw in two bones, bending the elbow back and the knee forward */
function bend(a,b,l1,l2,dir){const dy=b[1]-a[1],dz=b[2]-a[2],d=Math.max(.02,Math.hypot(dy,dz)),s=Math.max(1,d/(l1+l2-.004)),A=l1*s,B=l2*s,
  along=(A*A-B*B+d*d)/(2*d),off=Math.sqrt(Math.max(0,A*A-along*along))*dir;
 return[(a[0]+b[0])/2,a[1]+dy/d*along-dz/d*off*-1,a[2]+dz/d*along+dy/d*off*-1]}
function draw(){const q=now,t=catTime,breathe=1+Math.sin(t*2.4)*.018,
  hip=[0,q.hy,q.hz],sh=[0,q.sy,q.sz],mid=[0,(q.hy+q.sy)/2+q.arch,(q.hz+q.sz)/2],
  neck=[0,q.sy+(q.cy-q.sy)*.55,q.sz+(q.cz-q.sz)*.55],skull=[0,q.cy-.02,q.cz-.04];
 const rump=[0,q.hy+(q.hy-mid[1])*.15,q.hz-.11];
 catTorso.shape([rump,hip,mid,sh,neck,skull,[0,q.cy,q.cz]],[.045,.118,.105*breathe,.115*breathe,.073,.06,.02],[.05,.128,.118*breathe,.138*breathe,.08,.062,.02]);
 ["fl","fr","bl","br"].forEach((k,i)=>{const p=q[k],front=i<2,x=p[0],paw=[x,p[1]+.03,p[2]];
  if(front){const top=[x*.85,q.sy-.015,q.sz+.01],wrist=[x,paw[1]+.04,paw[2]-.012];legs[i].shape([top,bend(top,wrist,.17,.165,-1),wrist,paw],[.07,.042,.029,.033])}
  else{const top=[x*.85,q.hy,q.hz+.005],hock=[x,paw[1]+.085,paw[2]-.06],knee=bend(top,hock,.175,.17,1),thigh=[(top[0]+knee[0])/2,(top[1]+knee[1])/2,(top[2]+knee[2])/2];
   legs[i].shape([top,thigh,knee,hock,paw],[.072,.075,.046,.028,.033],[.09,.088,.05,.028,.033])}
  paws[i].position.set(paw[0],paw[1],paw[2]);paws[i].rotation.x=p[1]>.05?.5:0});
 /* the tail leaves the rump and curls; a slow wave runs out to the tip, which flicks */
 const pts=[[0,q.hy+.05,q.hz-.07]];let a=q.tail,side=0;
 for(let i=1;i<8;i++){const u=i/7,last=pts[i-1];a+=q.curl*.16*(q.curl>1?0:1);side+=Math.sin(t*(1.6+q.sway*3)-u*3)*q.sway*.22*u+(q.curl>1?.55:0);
  pts.push([last[0]+Math.sin(side)*.075,Math.max(.03,last[1]+Math.sin(a)*.075),last[2]-Math.cos(a)*Math.cos(side)*.075])}
 tail.shape(pts,[.04,.038,.035,.033,.031,.029,.026,.008]);
 head.position.set(0,q.cy,q.cz);head.rotation.set(q.pitch,q.yaw,q.tilt-q.roll*.55,"YXZ");/* on its back it still holds its head up to look */
 const blink=(t%4.3)<.13?.08:1;const open_=q.eye*blink;for(const e of eyes){e.scale.y=Math.max(.15,open_);e.visible=open_>.3}for(const l of lids)l.visible=open_<=.3;
 for(const e of ears){const s=e.userData.s,twitch=((t+s*1.7)%5.1)<.16?.3:0;e.rotation.set(-q.flat*.7,s*(.25+q.flat*.7),-s*(.22+q.flat*.75+twitch))}
 tongue.visible=q.lick>.5;tongue.position.z=.104+Math.max(0,Math.sin(t*9))*.012;
 collar.position.set(0,neck[1]+(q.cy-neck[1])*.08,neck[2]+(q.cz-neck[2])*.08);collar.rotation.set(-Math.atan2(q.cy-sh[1],q.cz-sh[2]),0,0);
 bell.position.set(0,collar.position.y-.075,collar.position.z+.062);
 /* rolling over turns the whole cat about the middle of its body, which sinks to the ground */
 const r=q.roll,h=.28,low=h-Math.min(1,Math.abs(r)/1.9)*.15;rig.rotation.z=r;rig.position.set(Math.sin(r)*h,low-Math.cos(r)*h,0)}

/* ----- the toy of yarn, and the loose end that trails behind it ----- */
const toy={p:new T.Vector3(CAT_SPOT.x,BALL_R,CAT_SPOT.z+.55),v:new T.Vector3()},trail=softTube(16,M("#e0558a"),scene,6,3),trailPts=Array.from({length:16},()=>[CAT_SPOT.x,.012,CAT_SPOT.z+.55]);
function trailTick(dt){const b=catBall.position,last=trailPts[0];
 if(Math.hypot(b.x-last[0],b.z-last[2])>.09){if(Math.hypot(b.x-last[0],b.z-last[2])>2)for(const p of trailPts){p[0]=b.x;p[2]=b.z}trailPts.pop();trailPts.unshift([b.x,b.y-BALL_R*.5,b.z])}
 /* what has left the toy drops to the ground */
 for(let i=1;i<16;i++)trailPts[i][1]=Math.max(.012,trailPts[i][1]-dt*1.6);
 trail.shape([[b.x,Math.max(.012,b.y-BALL_R*.7),b.z],...trailPts.slice(1)],Array(16).fill(.009))}
/* a loose toy rolls, slows, and does not stray far from the cat's patch */
function rollBall(dt){const{p,v}=toy,dx=p.x-CAT_SPOT.x,dz=p.z-CAT_SPOT.z,far=Math.hypot(dx,dz);
 if(far>.6){v.x-=dx/far*(far-.6)*14*dt;v.z-=dz/far*(far-.6)*14*dt}
 v.multiplyScalar(Math.exp(-1.7*dt));p.addScaledVector(v,dt);p.y=BALL_R;
 catBall.position.copy(p);catBall.rotation.x+=v.z*dt/BALL_R;catBall.rotation.z-=v.x*dt/BALL_R}

/* ----- playing: stalk, pounce, roll about with it, bat it to and fro, then sit and wash ----- */
const ACTS=[["stalk",2],["pounce",.55],["land",.45],["hug",3],["up",.6],["bat",3.2],["sit",1.2],["wash",3.4],["watch",1.4]];
let act_=0,actT=0,from_=[0,0],batted=-1;
const turnTo=(want,dt,rate=6)=>{cat.rotation.y+=Math.atan2(Math.sin(want-cat.rotation.y),Math.cos(want-cat.rotation.y))*Math.min(1,dt*rate)};
/* back to its own patch, whether the scene ran to the end, was skipped, or the game was loaded with the cat already there */
function catHome(){cat.position.copy(CAT_SPOT);cat.rotation.y=0;toy.p.set(CAT_SPOT.x,BALL_R,CAT_SPOT.z+.55);toy.v.set(0,0,0);catBall.position.copy(toy.p);act_=actT=0}
catHome();
function catPlay(dt){actT+=dt;const[name,len]=ACTS[act_],t=catTime,c=cat.position,toBall=Math.atan2(toy.p.x-c.x,toy.p.z-c.z),d=Math.hypot(toy.p.x-c.x,toy.p.z-c.z);
 let o=STAND,rate=8,y=0;
 if(name==="stalk"){turnTo(toBall,dt,3);const back=d<.75?-.25:d>1?.25:0;c.x+=Math.sin(toBall)*back*dt;c.z+=Math.cos(toBall)*back*dt;
  o=Object.assign({},CROUCH,{yaw:0});if(actT>len*.55){const w=Math.sin(t*17)*.045;o.bl=[CROUCH.bl[0]+w,0,CROUCH.bl[2]];o.br=[CROUCH.br[0]+w,0,CROUCH.br[2]]}}
 else if(name==="pounce"){const u=Math.min(1,actT/len),to=[toy.p.x-Math.sin(cat.rotation.y)*.3,toy.p.z-Math.cos(cat.rotation.y)*.3];
  c.x=from_[0]+(to[0]-from_[0])*u;c.z=from_[1]+(to[1]-from_[1])*u;y=Math.sin(u*Math.PI)*.3;o=u<.7?AIR:TOUCHDOWN;rate=16}
 else if(name==="land"){o=TOUCHDOWN;rate=14}
 else if(name==="hug"){const kick=Math.sin(t*15);o=Object.assign({},HUG,{yaw:Math.sin(t*5)*.25,tilt:Math.sin(t*3.3)*.25,
   bl:[HUG.bl[0],HUG.bl[1]+Math.max(0,kick)*.1,HUG.bl[2]+kick*.11],br:[HUG.br[0],HUG.br[1]+Math.max(0,-kick)*.1,HUG.br[2]-kick*.11]});rate=10}
 else if(name==="up"){o=STAND;rate=9}
 else if(name==="bat"){turnTo(toBall,dt,5);const n=actT/.8|0,u=actT/.8%1,k=n%2?"fr":"fl",s=n%2?-1:1;
  o=Object.assign({},CROUCH,{hy:.29,sy:.22,cy:.33,flat:.1,sway:.7,yaw:Math.max(-.5,Math.min(.5,Math.atan2(Math.sin(toBall-cat.rotation.y),Math.cos(toBall-cat.rotation.y))))});
  if(u<.55)o[k]=[CROUCH[k][0]+s*Math.sin(u/.55*Math.PI)*.05,Math.sin(u/.55*Math.PI)*.22,.34+Math.sin(u/.55*Math.PI)*.08];
  if(u>.32&&batted!==n){batted=n;const side=cat.rotation.y+1.5708;toy.v.set(-s*Math.sin(side)*.9+Math.sin(toBall)*.25,0,-s*Math.cos(side)*.9+Math.cos(toBall)*.25)}
  if(d>.62){c.x+=Math.sin(toBall)*.35*dt;c.z+=Math.cos(toBall)*.35*dt}rate=18}
 else if(name==="sit"){o=SIT;rate=5}
 else if(name==="wash"){const dab=Math.sin(t*5);o=Object.assign({},LICK,{cy:LICK.cy+dab*.022,pitch:LICK.pitch+dab*.14,fl:[LICK.fl[0],LICK.fl[1]-dab*.012,LICK.fl[2]]});rate=7}
 else{turnTo(toBall,dt,1.5);o=Object.assign({},SIT,{yaw:Math.max(-.8,Math.min(.8,Math.atan2(Math.sin(toBall-cat.rotation.y),Math.cos(toBall-cat.rotation.y)))),pitch:.25,sway:.5});rate=5}
 c.y=y;ease(o,dt,rate);
 if(name==="hug"){draw();rig.updateWorldMatrix(true,false);/* held between its front paws */
  const hold=rig.localToWorld(new T.Vector3(0,(now.fl[1]+now.sy)/2-.01,now.fl[2]+.03));toy.p.copy(hold);toy.v.set(0,0,0);catBall.position.copy(hold);catBall.rotation.z+=Math.sin(t*7)*dt*3}
 else if(name==="pounce"||name==="land"){catBall.position.copy(toy.p)}
 else rollBall(dt);
 if(actT>=len){act_=(act_+1)%ACTS.length;actT=0;from_=[c.x,c.z];
  /* it ends the tumble by letting the toy fall just in front of it */
  if(name==="hug"){toy.p.set(c.x+Math.sin(cat.rotation.y)*.55,BALL_R,c.z+Math.cos(cat.rotation.y)*.55);toy.v.set(Math.sin(cat.rotation.y)*.4,0,Math.cos(cat.rotation.y)*.4)}}}
/* the main character, seen from outside while the cat robs her */
const IN_HANDS=new T.Vector3(.22,.84,-9.55),FACING=Math.PI-.7;
function startSnatch(){const col=OUTFITS[(S.outfit||0)%OUTFITS.length][1],hero=HEROES[col]||(window.forceMan=true,HEROES[col]=person(col));window.forceMan=false;
 hero.visible=true;hero.position.set(0,0,-9.25);hero.rotation.y=FACING;catCine={t:0,hero};playing=false;mouseHeld=actHeld=false;for(const k in keys)keys[k]=false;
 $("game").classList.add("reveal");revealBox.hidden=false;revealBox.firstChild.textContent="";catLook.set(0,.75,-9.4);camFov=cam.fov;stalked=0;for(const s of signs)s.visible=false}
function endSnatch(){if(catCine.t<THERE)catHome();cam.fov=camFov;cam.updateProjectionMatrix();catCine.hero.visible=false;catCine.hero.userData.face=null;catCine=null;for(const s of signs)s.visible=true;S.cat=1;S.hand=null;S.hn=0;playing=true;$("game").classList.remove("reveal");revealBox.hidden=true;save();
 say("A cat took your first metre! Pull another from the reel.")}
revealBox.addEventListener("click",()=>{if(catCine)endSnatch()});
addEventListener("keydown",e=>{if(catCine&&catCine.t>1&&["Space","Enter","Escape"].includes(e.code))endSnatch()});
/* the cutscene: creep up (to 1.5s), wiggle (to 2s), leap and grab her toy in its mouth, land, glance back, run off
   with it (to 5.4s), then play */
const GRAB=2.28,LEAP=[2,2.56],OFF=3.1,THERE=5.4;
let stalked=0,camFov=0;
const mouth=()=>{draw();head.updateWorldMatrix(true,false);return head.localToWorld(new T.Vector3(0,-.075,.15))};
/* she holds the toy in both hands, throws them up when it goes, then turns to watch */
function heroReact(t,hero){const f=FOLK.find(f=>f.g===hero),lost=t>=GRAB,up=t<3.2;
 for(const a of f.arms){a.sh.rotation.set(!lost?-.55:up?-2.1:-.2,0,a.k*(!lost?-.12:up?.55:.1));a.el.rotation.x=!lost?-1.15:up?-.7:-.2}
 hero.userData.face=lost?{"Eyebrows:Key 2":1}:null;
 const want=t<GRAB+.6?FACING:Math.atan2(cat.position.x-hero.position.x,cat.position.z-hero.position.z),turn=Math.atan2(Math.sin(want-hero.rotation.y),Math.cos(want-hero.rotation.y));hero.rotation.y+=turn*.12}
function catTick(dt){catTime+=dt;if(!catCine&&!S.cat&&S.used===0&&S.hand==="yarn"&&playing)startSnatch();
 cat.visible=catBall.visible=trail.visible=!!catCine||!!S.cat||S.used>0;if(!cat.visible)return;
 if(!catCine){catPlay(dt);draw();trailTick(dt);return}
 const t=catCine.t+=dt,c=cat.position,Z=IN_HANDS.z,X0=IN_HANDS.x-1.75,X1=IN_HANDS.x+.75;
 if(t<1.5){const u=t/1.5,x=X0-2.2*(1-u),o=stride(x-X0,false);Object.assign(o,{hy:.25,sy:.22,cy:.3,cz:.38,tail:-.1,curl:.15,sway:.8,flat:.3});
  c.set(x,0,Z);cat.rotation.y=1.5708;ease(o,dt,14);catBall.position.copy(IN_HANDS)}
 else if(t<LEAP[0]){const w=Math.sin(t*19)*.05,o=Object.assign({},CROUCH,{pitch:-.35,bl:[CROUCH.bl[0]+w,0,CROUCH.bl[2]],br:[CROUCH.br[0]+w,0,CROUCH.br[2]]});
  c.set(X0,0,Z);ease(o,dt,10);catBall.position.copy(IN_HANDS)}
 /* one long leap, passing her hands at the top */
 else if(t<LEAP[1]){const u=(t-LEAP[0])/(LEAP[1]-LEAP[0]);c.set(X0+(X1-X0)*u,Math.sin(u*Math.PI)*.42,Z);
  ease(u<.68?AIR:TOUCHDOWN,dt,18);if(t<GRAB)catBall.position.copy(IN_HANDS);else catBall.position.copy(mouth())}
 /* it lands, then looks back at her over its shoulder */
 else if(t<OFF){c.set(X1+Math.min(1,(t-LEAP[1])/.2)*.18,0,Z);ease(t<LEAP[1]+.18?TOUCHDOWN:Object.assign({},STAND,{yaw:2.1,pitch:-.12,tail:1.45,curl:.9,cy:.5,cz:.29}),dt,9);catBall.position.copy(mouth())}
 else if(t<THERE){const u=(t-OFF)/(THERE-OFF),s=u*u*(1.6-.6*u),x0=X1+.18,dx=CAT_SPOT.x-x0,dz=CAT_SPOT.z-Z,far=Math.hypot(dx,dz);
  c.set(x0+dx*s,0,Z+dz*s);turnTo(Math.atan2(dx,dz),dt,10);
  const o=stride(far*s/3.2,true);ease(o,dt,22);c.y=Math.max(0,Math.sin(far*s/3.2/.95*6.2832))*.08;catBall.position.copy(mouth())}
 else{if(!stalked){stalked=1;act_=ACTS.findIndex(a=>a[0]==="hug");actT=0;toy.p.copy(catBall.position);toy.v.set(0,0,0);turnTo(0,1,1)}catPlay(dt);turnTo(0,dt,2)}
 draw();trailTick(dt);
 revealBox.firstChild.textContent=t<GRAB?"":t<THERE?"Hey! That cat took your yarn!":"Looks like it has a new toy.";
 heroReact(t,catCine.hero);
 catLook.lerp(t<OFF?new T.Vector3(Math.max(0,c.x*.5),.7,Z):new T.Vector3(c.x,.35,c.z),Math.min(1,dt*(t<OFF||t>THERE?6:16)));
 /* beside the grab, then trailing the cat across the road, then settled on the lawn */
 if(t<OFF)cam.position.set(2.7,1.05,-11.2);else if(t<THERE)cam.position.set(c.x-1.5,.9,c.z+1.4);else cam.position.set(20.5,.85,-8);
 /* a longer lens than in play, so that the cat can be seen */
 const fov=t<THERE?46:36;if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 cam.lookAt(catLook);
 if(t>=8.4)endSnatch()}
