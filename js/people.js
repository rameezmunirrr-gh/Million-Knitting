/* jointed people: hips, knees, shoulders and elbows are pivots that animate() swings */
const FOLK=[],SKINS=["#c98d66","#e0a47e","#a86f4c","#f0c39b","#8a5a3c"],HAIR=["#2b1d16","#4a2d20","#111111","#8a5a2b","#b9b6b0"],LEGS=["#333a5c","#4a4a55","#5b4636","#2f5d7c"];
/* shapes are shared between people, so each one is built only once */
const GEO={},geo=(key,make)=>GEO[key]||(GEO[key]=make());
/* a rounded body part turned from [radius, height] pairs, listed from bottom to top */
const turned=(key,pts,c,par)=>mesh(geo(key,()=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),14)),c,0,0,0,par);
/* a ball stretched into an oval */
function oval(r,c,x,y,z,sx,sy,sz,par){const m=mesh(geo("o"+r,()=>new T.SphereGeometry(r,14,10)),c,x,y,z,par);m.scale.set(sx,sy,sz);return m}
const rod=(a,b,len,c,x,y,z,par)=>mesh(geo(`r${a},${b},${len}`,()=>new T.CylinderGeometry(a,b,len,8)),c,x,y,z,par);
/* joins the parts of one joint that share a colour, so a detailed person stays cheap to draw */
function bake(g){const by=new Map();for(const m of[...g.children]){if(!m.isMesh)continue;(by.get(m.material)||by.set(m.material,[]).get(m.material)).push(m)}
 for(const[mat,list]of by){if(list.length<2)continue;const pos=[],nor=[];
  for(const m of list){m.updateMatrix();const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrix);for(const v of q.attributes.position.array)pos.push(v);for(const v of q.attributes.normal.array)nor.push(v);q.dispose();g.remove(m)}
  const all=new T.BufferGeometry();all.setAttribute("position",new T.Float32BufferAttribute(pos,3));all.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.add(new T.Mesh(all,mat))}
 for(const c of g.children)if(!c.isMesh)bake(c)}
function face(head,skin,hair,n){
 mesh(geo("skull",()=>new T.SphereGeometry(.19,24,18)),skin,0,0,0,head).scale.set(.95,1.12,1);oval(.14,skin,0,-.08,.035,1,.75,1,head);
 for(const k of[-1,1]){oval(.036,"#ffffff",k*.072,.02,.17,1.15,.75,.5,head);oval(.018,["#3b2416","#2f5d7c","#4a6b3a"][n%3],k*.072,.02,.186,1,1,.5,head);oval(.008,"#111111",k*.072,.02,.194,1,1,.5,head);
  oval(.038,skin,k*.072,.042,.172,1.25,.4,.6,head);box(.068,.016,.022,hair,k*.074,.07,.174,head).rotation.z=-k*.08;
  oval(.045,skin,k*.178,0,0,.45,1,.7,head);oval(.022,"#a8705a",k*.194,0,.006,.3,1,.7,head)}
 rod(.011,.022,.078,skin,0,-.022,.187,head).rotation.x=-.25;oval(.023,skin,0,-.056,.191,1,.8,.9,head);for(const k of[-1,1])oval(.015,skin,k*.022,-.063,.185,1,.8,1,head);
 oval(.042,"#9c4a48",0,-.101,.17,1,.17,.35,head);oval(.036,"#b8635c",0,-.118,.168,1,.22,.35,head);
 /* four hairstyles: short, long, bun, fringe */
 const style=n%4,cap=mesh(geo("cap",()=>new T.SphereGeometry(.2,20,12,0,6.2832,0,1.4)),hair,0,.004,-.006,head);cap.scale.set(.98,1.14,1.04);cap.rotation.x=-.45;
 if(style===1){oval(.19,hair,0,-.07,-.065,1.05,1.25,.7,head);for(const k of[-1,1])oval(.06,hair,k*.163,-.08,-.035,.6,2,1,head)}
 if(style===2)oval(.085,hair,0,.13,-.17,1,1,1,head);
 if(style===3)for(let i=-2;i<=2;i++)oval(.055,hair,i*.052,.165-Math.abs(i)*.012,.12,1,.65,1,head)}
/* hand hanging from the wrist: palm, four fingers and a thumb. k is -1 for the left arm, 1 for the right */
function hand(el,skin,k){const wrist=group(0,-.29,0,el),h=group(0,.29,0,wrist);wrist.scale.setScalar(1.25);wrist.rotation.y=k*.55;
 oval(.05,skin,0,-.325,0,.62,1.15,1,h);
 [-.033,-.011,.011,.033].forEach((z,i)=>{const len=[.07,.082,.085,.072][i];rod(.013,.011,len,skin,-k*.006,-.365-len/2,z,h).rotation.z=-k*.2;oval(.011,skin,-k*(.006+len*.1),-.365-len,z,1,1,1,h)});
 rod(.017,.012,.07,skin,-k*.014,-.34,.052,h).rotation.x=-.55;oval(.012,skin,-k*.014,-.37,.07,1,1,1,h)}
function person(col,p=scene){const n=FOLK.length,skin=SKINS[n%5],hair=HAIR[(n*3)%5],leg=LEGS[(n*7)%4],g=group(0,0,0,p),body=group(0,0,0,g);
 const trim="#"+new T.Color(col).multiplyScalar(.68).getHexString(),longSleeves=n%3!==1;
 const legs=[-.12,.12].map(x=>{const hip=group(x,.9,0,body);turned("thigh",[[0,-.47],[.074,-.44],[.09,-.34],[.118,-.16],[.122,-.04],[.085,.03],[0,.05]],leg,hip);
  const knee=group(0,-.44,0,hip);oval(.076,leg,0,0,.004,1,1.1,1,knee);turned("calf",[[0,-.42],[.052,-.4],[.056,-.34],[.09,-.15],[.084,-.05],[.072,.02],[0,.04]],leg,knee);
  rod(.06,.064,.05,trim,0,-.375,0,knee);oval(.082,"#3a2b22",0,-.417,.055,1,.7,1.75,knee);box(.166,.03,.3,"#1d1612",0,-.458,.055,knee);for(const z of[.075,.115])box(.07,.012,.012,"#e8e2d6",0,-.358-(z-.075)*.4,z,knee);return{hip,knee}});
 turned("hips",[[0,.83],[.14,.85],[.215,.93],[.205,1.03],[0,1.04]],leg,body).scale.z=.68;
 turned("torso",[[0,.99],[.2,1],[.195,1.1],[.235,1.25],[.295,1.4],[.3,1.47],[.265,1.535],[.18,1.59],[.1,1.62],[0,1.625]],col,body).scale.z=.64;
 rod(.208,.208,.055,"#2a211c",0,1.015,0,body).scale.z=.68;box(.07,.045,.02,"#d9b44a",0,1.015,.142,body);
 rod(.075,.095,.16,skin,0,1.66,0,body);mesh(geo("collar",()=>new T.TorusGeometry(.093,.022,8,20)),trim,0,1.605,0,body).rotation.x=1.5708;
 if(n%2===0)for(const y of[1.5,1.39,1.28,1.17])oval(.016,"#ffffff",0,y,.15+(y-1.17)*.12,1,1,.6,body);
 const head=group(0,1.87,0,body);face(head,skin,hair,n);
 const arms=[-1,1].map(k=>{const sh=group(k*.34,1.49,0,body);turned("upper",[[0,-.34],[.05,-.32],[.066,-.2],[.082,-.08],[.082,-.01],[0,.02]],longSleeves?col:skin,sh);
  if(!longSleeves)turned("short",[[.079,-.15],[.093,-.06],[.09,-.01],[0,.03]],col,sh);
  oval(.093,col,0,-.012,0,1.04,.85,1,sh);
  const el=group(0,-.32,0,sh);oval(.052,longSleeves?col:skin,0,0,0,1,1,1,el);turned("fore",[[0,-.3],[.033,-.28],[.045,-.2],[.064,-.08],[.052,.01],[0,.03]],longSleeves?col:skin,el);
  if(longSleeves)rod(.043,.043,.04,trim,0,-.26,0,el);hand(el,skin,k);return{sh,el,k}});
 bake(g);
 FOLK.push({g,body,head,legs,arms,x:0,z:0,ph:n*1.3,a:0});return g}
function animate(dt){if(!(dt>0))return;for(const f of FOLK){const{x,z}=f.g.position,d=Math.hypot(x-f.x,z-f.z);f.x=x;f.z=z;
  /* a: 0 standing, 1 walking. Big jumps are teleports, not steps */
  const moving=d>.002&&d<1;f.a+=((moving?1:0)-f.a)*Math.min(1,dt*10);if(moving)f.ph+=d*3.5;
  const a=f.a,carry=f.g.userData.carry,cheer=S.done&&!carry,idle=Math.sin(clock*1.6+f.ph);
  f.legs.forEach((l,i)=>{const w=f.ph+i*Math.PI;l.hip.rotation.x=Math.sin(w)*.55*a;l.knee.rotation.x=Math.max(0,-Math.cos(w))*.95*a});
  f.arms.forEach((m,i)=>{const w=f.ph+i*Math.PI;let up=-Math.sin(w)*.5*a+idle*.03,bend=-.12-.3*a,out=.09;
   if(carry){up=-.35;bend=-1.25;out=.04}if(f.g.userData.work){up=-.6+Math.sin(clock*9+i*Math.PI)*.15;bend=-.9}if(cheer){up=-2.6+Math.sin(clock*8+i)*.3;out=.35;bend=-.2}
   m.sh.rotation.set(up,0,m.k*out);m.el.rotation.x=bend});
  f.body.position.y=Math.abs(Math.cos(f.ph))*.05*a-.02*a;f.body.rotation.x=.05*a;f.head.rotation.y=Math.sin(clock*.5+f.ph)*.35*(1-a)}}
