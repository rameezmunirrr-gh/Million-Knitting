/* jointed people: hips, knees, shoulders and elbows are pivots that animate() swings */
const FOLK=[],SKINS=["#c98d66","#e0a47e","#a86f4c","#f0c39b","#8a5a3c"],HAIR=["#2b1d16","#4a2d20","#111111","#8a5a2b","#b9b6b0"],LEGS=["#333a5c","#4a4a55","#5b4636","#2f5d7c"];
/* shapes are shared between people, so each one is built only once */
const GEO={},geo=(key,make)=>GEO[key]||(GEO[key]=make());
/* a rounded body part turned from [radius, height] pairs, listed from bottom to top */
const turned=(key,pts,c,par)=>mesh(geo(key,()=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),14)),c,0,0,0,par);
/* a ball stretched into an oval */
function oval(r,c,x,y,z,sx,sy,sz,par){const m=mesh(geo("o"+r,()=>new T.SphereGeometry(r,...r<.03?[8,6]:[12,9])),c,x,y,z,par);m.scale.set(sx,sy,sz);return m}
const rod=(a,b,len,c,x,y,z,par)=>mesh(geo(`r${a},${b},${len}`,()=>new T.CylinderGeometry(a,b,len,8)),c,x,y,z,par);
/* joins the parts of one joint that share a colour, so a detailed person stays cheap to draw */
function bake(g){const by=new Map();for(const m of[...g.children]){if(!m.isMesh)continue;(by.get(m.material)||by.set(m.material,[]).get(m.material)).push(m)}
 for(const[mat,list]of by){if(list.length<2)continue;const pos=[],nor=[];
  for(const m of list){m.updateMatrix();const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrix);for(const v of q.attributes.position.array)pos.push(v);for(const v of q.attributes.normal.array)nor.push(v);q.dispose();g.remove(m)}
  const all=new T.BufferGeometry();all.setAttribute("position",new T.Float32BufferAttribute(pos,3));all.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.add(new T.Mesh(all,mat))}
 for(const c of g.children)if(!c.isMesh)bake(c)}
/* five face shapes. w: width, long: height, jaw: how much of the width is left at the chin, chin: how far it sticks out */
const SHAPES=[{w:1,long:1,jaw:.62,chin:1},{w:1.03,long:.98,jaw:.82,chin:.9},{w:1.07,long:.93,jaw:.74,chin:.5},{w:.93,long:1.08,jaw:.66,chin:1.15},{w:1.04,long:1,jaw:.5,chin:.8}];
const bump=(v,at,size)=>Math.exp(-(((v-at)/size)**2));
/* moves a point of a unit sphere onto the head: jaw, chin, cheekbones, brow, eye sockets and a flatter face */
function skull(s,x,y,z){const t=Math.max(0,-y),front=Math.max(0,z);
 let X=x*.176*s.w*(1-(1-s.jaw)*t**2.2)*(1+.05*bump(y,-.08,.2)*front),Y=y*.214*s.long,Z=z*.19;
 if(z<0)Z*=1-.45*t*t;else Z*=1-.09*front**6;
 const eye=bump(Math.abs(x),.4,.17)*bump(y,.09,.13)*front;
 Z+=-.022*eye+.009*bump(y,.27,.09)*bump(x,0,.6)*front+.022*s.chin*bump(x,0,.3)*bump(y,-.8,.17)*front+.007*bump(Math.abs(x),.55,.2)*bump(y,-.12,.16)*front-.006*bump(y,-.67,.06)*bump(x,0,.25)*front;
 return[X,Y,Z]}
/* how far forward the skin is at a point on the face, so features sit on it */
function skinZ(s,px,py){const y=Math.max(-.98,Math.min(.98,py/(.214*s.long)));let x=px/(.176*s.w*(1-(1-s.jaw)*Math.max(0,-y)**2.2));x=Math.max(-.98,Math.min(.98,x));return skull(s,x,y,Math.sqrt(Math.max(0,1-x*x-y*y)))[2]}
/* a shaped head, or with keep() only the part of it that carries hair */
function headGeo(s,grow=1,keep){const g=new T.SphereGeometry(1,keep?64:28,keep?48:22),p=g.attributes.position,dir=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=skull(s,x,y,z);dir.push([x,y,z]);p.setXYZ(i,q[0]*grow,q[1]*grow,q[2]*grow)}
 if(keep){const id=g.index.array,out=[];for(let i=0;i<id.length;i+=3){const c=[0,1,2].map(k=>(dir[id[i]][k]+dir[id[i+1]][k]+dir[id[i+2]][k])/3);if(keep(...c))out.push(id[i],id[i+1],id[i+2])}g.setIndex(out)}
 g.computeVertexNormals();return g}
/* above the hairline: high on the forehead, over the ears at the sides, low at the back */
const hairline=(x,y,z)=>y>(z>.45?.6-.1*x*x:z>-.1?.26:-.55);
function face(head,skin,hair,n){const i=n%5,s=SHAPES[i];
 mesh(geo("head"+i,()=>headGeo(s)),skin,0,0,0,head);
 const on=(x,y,out=0)=>skinZ(s,x,y)+out,put=(r,c,x,y,out,sx,sy,sz)=>oval(r,c,x,y,on(x,y,out),sx,sy,sz,head);
 const iris=["#3b2416","#2f5d7c","#4a6b3a","#5a3a1c"][n%4];
 for(const k of[-1,1]){const ex=k*.068,ey=.018,z=on(ex,ey,.001);
  oval(.021,"#f4f1ea",ex,ey,z,1.25,.7,.5,head);oval(.011,iris,ex,ey,z+.009,1,1,.45,head);oval(.0052,"#111111",ex,ey,z+.0135,1,1,.5,head);oval(.0024,"#ffffff",ex+.004,ey+.004,z+.016,1,1,.6,head);
  const lid=mesh(geo("lid",()=>new T.TorusGeometry(.027,.0055,6,14,Math.PI)),skin,ex,ey-.001,z+.008,head);lid.scale.set(1.05,.62,1);
  const under=mesh(geo("lid",()=>new T.TorusGeometry(.027,.0055,6,14,Math.PI)),skin,ex,ey+.001,z+.005,head);under.scale.set(1,.5,1);under.rotation.z=Math.PI;
  for(const[dx,dy,tilt]of[[-.022,0,.14],[.001,.006,0],[.023,0,-.2]]){const bx=ex+k*dx;oval(.012,hair,bx,.055+dy,on(bx,.055+dy,.001),1.35,.45,.5,head).rotation.z=k*tilt}
  /* ear: rim, hollow and lobe */
  const side=k*(.172*s.w),ear=group(side,-.005,-.012,head);ear.rotation.y=k*.35;
  oval(.038,skin,0,0,0,.4,1.05,.75,ear);mesh(geo("rim",()=>new T.TorusGeometry(.028,.008,6,16)),skin,k*.012,.006,0,ear).rotation.y=1.5708;oval(.016,"#a8705a",k*.01,-.004,.004,.45,1,.8,ear);oval(.014,skin,k*.006,-.038,.002,.6,1,.8,ear)}
 /* nose: bridge, tip, wings and nostrils. Size differs from person to person */
 const big=[1,1.12,.9,1.05,.94][(n*3)%5];
 rod(.009,.019*big,.074,skin,0,-.012,on(0,-.012,.006),head).rotation.x=-.27;
 put(.019*big,skin,0,-.052,.015,1,.9,1);for(const k of[-1,1]){put(.013*big,skin,k*.019*big,-.057,.006,1,.85,1);put(.005,"#6e3f33",k*.012,-.066,.008,1.2,.5,1)}
 /* lips and the line between them */
 const lip=["#a85450","#b4665c","#96433f"][n%3],wide=[1,1.15,.9][(n*2)%3];
 for(const k of[-1,1])put(.017,lip,k*.014*wide,-.097,.001,1.25*wide,.4,.5);
 put(.026,lip,0,-.114,0,1.15*wide,.34,.45);box(.058*wide,.0035,.006,"#5e2b28",0,-.105,on(0,-.105,.007),head);
 /* five hairstyles: short, long, bun, fringe and nearly bald. Some men wear a beard, some people glasses */
 const style=(n*7+2)%5,beard=style===0&&n%2===0||style===4&&n%3!==1;
 mesh(geo(`hair${i}${style===4}`,()=>headGeo(s,1.055,style===4?(x,y,z)=>y<.45&&hairline(x,y,z):hairline)),hair,0,0,0,head);
 if(style===0||style===3)oval(.11,hair,0,.175*s.long,.02,1.35,.45,1.3,head);
 if(style===1){oval(.17,hair,0,-.06,-.095,1.12,1.35,.62,head);for(const k of[-1,1])oval(.052,hair,k*.17*s.w,-.075,-.05,.7,2.3,1.1,head)}
 if(style===2)oval(.08,hair,0,.12,-.19,1,1,1,head);
 if(style===3)for(let j=-2;j<=2;j++){const x=j*.047,y=.142*s.long-Math.abs(j)*.008;oval(.042,hair,x,y,on(x,y,.008),1,.6,.55,head).rotation.z=-.45}
 if(beard){mesh(geo("beard"+i,()=>headGeo(s,1.04,(x,y,z)=>y<-.6&&z>-.15&&!(y>-.68&&Math.abs(x)<.3))),hair,0,0,0,head);for(const k of[-1,1])put(.014,hair,k*.017,-.083,.008,1.7,.55,.7).rotation.z=-k*.25}
 if(n%4===2){const frame="#2a2a33";for(const k of[-1,1]){mesh(geo("spec",()=>new T.TorusGeometry(.034,.0045,6,20)),frame,k*.068,.018,on(.068,.018,.03),head);/* the arm runs from the lens back to the ear */
  const x0=k*.102,z0=on(.068,.018,.03),x1=k*.182*s.w,z1=-.01;box(.006,.006,Math.hypot(x1-x0,z1-z0),frame,(x0+x1)/2,.022,(z0+z1)/2,head).rotation.y=Math.atan2(x1-x0,z1-z0)}box(.066,.006,.006,frame,0,.028,on(.068,.018,.03),head)}}
/* hand hanging from the wrist: palm, four fingers and a thumb. k is -1 for the left arm, 1 for the right */
function hand(el,skin,k){const wrist=group(0,-.29,0,el),h=group(0,.29,0,wrist);wrist.scale.setScalar(1.25);wrist.rotation.y=k*.55;
 oval(.05,skin,0,-.325,0,.62,1.15,1,h);
 [-.033,-.011,.011,.033].forEach((z,i)=>{const len=[.07,.082,.085,.072][i];rod(.013,.011,len,skin,-k*.006,-.365-len/2,z,h).rotation.z=-k*.2;oval(.011,skin,-k*(.006+len*.1),-.365-len,z,1,1,1,h)});
 rod(.017,.012,.07,skin,-k*.014,-.34,.052,h).rotation.x=-.55;oval(.012,skin,-k*.014,-.37,.07,1,1,1,h)}
/* loose clothes: each garment is one tube of cloth bent by the joints under it, so elbows and knees do not show.
   A ring is [height, half width, half depth, x, weight of each bone] */
const CLOTH={},cloth=c=>CLOTH[c]||(CLOTH[c]=new T.MeshLambertMaterial({color:c,skinning:true,side:T.DoubleSide}));
function tubeShape(rings){const N=18,pos=[],bone=[],weight=[],index=[];
 rings.forEach(([y,rx,rz,x,w],i)=>{for(let j=0;j<N;j++){const a=j/N*6.2832,fold=1+.035*Math.sin(a*5+i*2.3)*(i&&i<rings.length-1?1:.3);
  pos.push(x+Math.sin(a)*rx*fold,y,Math.cos(a)*rz*fold);bone.push(0,1,2,0);weight.push(w[0]||0,w[1]||0,w[2]||0,0);
  if(i){const q=(i-1)*N+j,r=(i-1)*N+(j+1)%N;index.push(q,q+N,r,r,q+N,r+N)}}});
 const g=new T.BufferGeometry();g.setIndex(index);g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("skinIndex",new T.Uint16BufferAttribute(bone,4));g.setAttribute("skinWeight",new T.Float32BufferAttribute(weight,4));g.computeVertexNormals();return g}
function wear1(key,rings,c,bones,body){const m=new T.SkinnedMesh(geo(key,()=>tubeShape(rings())),cloth(c));m.frustumCulled=false;body.add(m);body.updateWorldMatrix(true,true);m.bind(new T.Skeleton(bones),m.matrixWorld)}
/* the rings are listed from the top down */
const shirtRings=()=>[[1.625,.1,.095,0,[1]],[1.585,.2,.14,0,[1]],[1.53,.3,.175,0,[1]],[1.44,.325,.2,0,[1]],[1.3,.285,.2,0,[1]],[1.14,.262,.188,0,[1]],[1,.268,.19,0,[1]],[.885,.285,.2,0,[1]]];
const sleeveRings=(k,long)=>()=>{const x=k*.34,top=[[1.575,.05,.06,k*.27,[1]],[1.535,.088,.095,k*.305,[.6,.4]],[1.47,.103,.106,x,[.15,.85]],[1.39,.1,.102,x,[0,1]]];
 return long?[...top,[1.27,.092,.095,x,[0,1]],[1.21,.09,.092,x,[0,.75,.25]],[1.17,.089,.091,x,[0,.5,.5]],[1.13,.087,.089,x,[0,.25,.75]],[1.02,.08,.082,x,[0,0,1]],[.92,.07,.072,x,[0,0,1]]]
  :[...top,[1.3,.108,.108,x,[0,1]],[1.26,.11,.11,x,[0,1]]]};
const legRings=x=>()=>[[1,.108,.128,x*.9,[1]],[.9,.128,.14,x,[.5,.5]],[.8,.125,.132,x,[0,1]],[.62,.11,.116,x,[0,1]],[.52,.105,.11,x,[0,.75,.25]],[.46,.104,.109,x,[0,.5,.5]],[.4,.103,.108,x,[0,.25,.75]],[.28,.1,.104,x,[0,0,1]],[.14,.1,.106,x,[0,0,1]],[.085,.107,.122,x,[0,0,1]]];
function person(col,p=scene){const n=FOLK.length,skin=SKINS[n%5],hair=HAIR[(n*3)%5],leg=LEGS[(n*7)%4],g=group(0,0,0,p),body=group(0,0,0,g);
 const trim="#"+new T.Color(col).multiplyScalar(.68).getHexString(),longSleeves=n%3!==1;
 const legs=[-.12,.12].map(x=>{const hip=group(x,.9,0,body);const knee=group(0,-.44,0,hip);rod(.05,.045,.09,skin,0,-.375,0,knee);const ankle=group(0,-.42,0,knee);oval(.082,"#3a2b22",0,.003,.055,1,.7,1.75,ankle);box(.166,.03,.3,"#1d1612",0,-.038,.055,ankle);for(const z of[.075,.115])box(.07,.012,.012,"#e8e2d6",0,.062-(z-.075)*.4,z,ankle);return{hip,knee,ankle}});
 turned("hips",[[0,.83],[.14,.85],[.215,.93],[.205,1.03],[0,1.04]],leg,body).scale.z=.68;
 rod(.075,.095,.16,skin,0,1.66,0,body);mesh(geo("collar",()=>new T.TorusGeometry(.093,.022,8,20)),trim,0,1.605,0,body).rotation.x=1.5708;
 if(n%2===0)for(const[y,z]of[[1.47,.201],[1.33,.203],[1.19,.195],[1.05,.19]])oval(.016,"#ffffff",0,y,z,1,1,.6,body);
 const head=group(0,1.87,0,body);face(head,skin,hair,n);
 const arms=[-1,1].map(k=>{const sh=group(k*.34,1.49,0,body);if(!longSleeves)turned("upper",[[0,-.34],[.05,-.32],[.062,-.2],[.07,-.08],[0,-.04]],skin,sh);
  const el=group(0,-.32,0,sh);if(!longSleeves){oval(.052,skin,0,0,0,1,1,1,el);turned("fore",[[0,-.3],[.033,-.28],[.045,-.2],[.058,-.08],[.052,.01],[0,.03]],skin,el)}
  hand(el,skin,k);return{sh,el,k}});
 bake(g);
 wear1("shirt",shirtRings,col,[body],body);
 for(const{sh,el,k}of arms)wear1(`sleeve${k}${longSleeves}`,sleeveRings(k,longSleeves),col,[body,sh,el],body);
 legs.forEach(({hip,knee},i)=>wear1("leg"+i,legRings(i?.12:-.12),leg,[body,hip,knee],body));
 g.scale.setScalar([1,.95,1.04,.91,.98,1.06][n%6]);
 FOLK.push({g,body,head,legs,arms,x:0,z:0,ph:n*1.3,a:0});return g}
/* ----- walking. A foot on the ground stays where it landed while the body passes over it; the other lifts and swings ahead.
   The hips ride at the height the standing leg allows, and the knees are solved from where each ankle has to be ----- */
const STRIDE_K=4.4,STEP=Math.PI/STRIDE_K,THIGH=.44,SHIN=.42,REACH=.855;
function walkLegs(f,a){const lean=.025*a;
 const feet=f.legs.map((l,i)=>{const u=((f.ph/6.2832+i*.5)%1+1)%1,down=u<.5,s=(u-.5)*2;
  const z=STEP*(down?.5-2*u:-.5+s*s*(3-2*s)-s*(1-s)*(1-2*s))*a;
  /* heel first, flat, then off the toes */
  const p=(down?(u<.12?-.15*(1-u/.12):u>.36?.2*(u-.36)/.14:0):.2-.35*s*s*(3-2*s))*a;
  const y=.053*Math.cos(p)+Math.max(0,.205*Math.sin(p),-.095*Math.sin(p))+(down?0:Math.sin(Math.PI*s)**2*.055*a);
  return{z,p,y,down}});
 /* the hips glide: a gentle rise over each standing leg, with no jump from one step to the next */
 const H=.908-a*(.033+.01*Math.cos(2*f.ph));
 f.body.position.set(0,H-.9,-.9*Math.sin(lean));f.body.rotation.x=lean;
 f.legs.forEach((l,i)=>{const{z,p,y}=feet[i],dy=H-y,d=Math.min(THIGH+SHIN-.001,Math.max(.2,Math.hypot(dy,z))),
   hip=-Math.atan2(z,dy)-Math.acos(Math.min(1,(THIGH*THIGH+d*d-SHIN*SHIN)/(2*THIGH*d)))-lean,
   knee=Math.PI-Math.acos(Math.max(-1,(THIGH*THIGH+SHIN*SHIN-d*d)/(2*THIGH*SHIN)));
  l.hip.rotation.x=hip;l.knee.rotation.x=knee;if(l.ankle)l.ankle.rotation.x=p-hip-knee-lean})}
function animate(dt){if(!(dt>0))return;for(const f of FOLK){const{x,z}=f.g.position,d=Math.hypot(x-f.x,z-f.z);f.x=x;f.z=z;
  /* a: 0 standing, 1 walking. Big jumps are teleports, not steps */
  const moving=d>.002&&d<1;f.a+=((moving?1:0)-f.a)*Math.min(1,dt*10);if(moving)f.ph+=d*STRIDE_K/f.g.scale.x;
  const a=f.a,carry=f.g.userData.carry,sit=f.g.userData.sit,ride=f.g.userData.ride,cheer=S.done&&!carry&&!ride,idle=Math.sin(clock*1.6+f.ph);
  f.arms.forEach((m,i)=>{const w=f.ph+i*Math.PI;let up=-Math.sin(w)*.5*a+idle*.03,bend=-.12-.3*a,out=.09;
   if(carry){up=-.35;bend=-1.25;out=.04}if(sit){up=-.45+idle*.02;bend=sit==='read'?-1.35:-.75;out=sit==='read'?-.06:.07}if(ride){up=-1.05;bend=-.25;out=.05}if(f.g.userData.work){up=-.6+Math.sin(clock*9+i*Math.PI)*.15;bend=-.9}if(cheer){up=-2.6+Math.sin(clock*8+i)*.3;out=.35;bend=-.2}
   m.sh.rotation.set(up,0,m.k*out);m.el.rotation.x=bend});
  if(sit||ride){f.body.position.set(0,sit?-.37:.04,ride?-.3:0);f.body.rotation.x=ride?.32:0;
   f.legs.forEach((l,i)=>{const w=f.ph+i*Math.PI;l.hip.rotation.x=sit?-1.5:-.95+Math.sin(w)*.38;l.knee.rotation.x=sit?1.45:1.25+Math.cos(w)*.45;if(l.ankle)l.ankle.rotation.x=-(l.hip.rotation.x+l.knee.rotation.x+f.body.rotation.x)})}
  else walkLegs(f,a);
  f.head.rotation.y=Math.sin(clock*.5+f.ph)*(ride?.08:.35)*(1-a);f.head.rotation.x=sit==='read'?.35:ride?-.25:0}}
