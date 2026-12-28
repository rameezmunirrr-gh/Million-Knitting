/* hands: drawn in their own pass so the table and reel never cut through them */
const hs=new T.Scene(),hc=new T.PerspectiveCamera(72,1,.05,20);R3.autoClear=false;
hs.add(new T.HemisphereLight("#ffffff","#8a6a55",.75));{const l=new T.DirectionalLight("#fff4dc",.45);l.position.set(-1,2,1);hs.add(l)}
const SKIN="#e0a47e",SLEEVE="#0f7c78",NAIL="#f3c4ae";
function seg(len,r,par){const c=cyl(r*.92,r,len,SKIN,0,0,-len/2,par);c.rotation.x=-Math.PI/2;ball(r,SKIN,0,0,0,par);ball(r*.92,SKIN,0,0,-len,par)}
function makeHand(mirror){const side=group(0,0,0,hs);if(mirror)side.scale.x=-1;const h=group(0,0,0,side),joints=[],tips=[];
 ball(1,SKIN,0,0,0,h).scale.set(.085,.047,.095);
 for(const[x,l]of[[-.059,.98],[-.02,1.1],[.02,1.05],[.058,.83]]){const a=group(x,0,-.066,h);seg(.066*l,.022,a);const b=group(0,0,-.066*l,a);seg(.055*l,.02,b);joints.push(a);tips.push(b);
  ball(.012,NAIL,0,.0155,-.043*l,b).scale.set(1,.4,1.5)}
 const base=group(-.068,-.008,.025,h);base.rotation.y=.75;seg(.066,.032,base);const tip=group(0,0,-.066,base);seg(.05,.029,tip);
 const tube=(a,b,len,z,col)=>{const c=cyl(a,b,len,col,0,0,z,h);c.rotation.x=-Math.PI/2};
 tube(.058,.064,.13,.13,SKIN);tube(.08,.098,.34,.35,SLEEVE);tube(.09,.09,.04,.19,"#0b5f5c");
 const needle=group(-.02,.01,-.09,h);needle.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-.82,-.38,-.42).normalize());
 cyl(.009,.009,.42,"#e8e8ee",0,.07,0,needle);ball(.018,"#f2b134",0,-.14,0,needle);needle.visible=false;
 return{h,joints,tips,base,tip,needle,cur:null}}
const handR=makeHand(false),handL=makeHand(true);
const hYarn=group(0,0,0,hs);ball(.115,"#c4356f",0,0,0,hYarn);for(let i=0;i<6;i++)mesh(new T.TorusGeometry(.117,.007,6,30),"#e8739f",0,0,0,hYarn).rotation.set(i*1.1,i*1.9,i*.6);
const hGood=group(0,0,0,hs),held=wardrobe(hGood,.3),held2=wardrobe(hGood,.3);
const tray=group(0,0,0,hs);box(.52,.03,.3,"#a46a3f",0,0,0,tray);for(const z of[-.15,.15])box(.54,.06,.025,"#7b553a",0,.01,z,tray);
const trayItems=Array.from({length:8},(_,i)=>{const w=wardrobe(tray,.11),q=w.root;q.userData.w=w;q.rotation.x=-1.5708;q.position.set(-.18+(i%4)*.12,.035,i<4?-.07:.065);return q});
const work=group(0,0,0,hs);ball(.065,"#c4356f",0,-.04,0,work);const making=wardrobe(work,.2);
/* the pulled thread lives in the world: one end stays on the reel, the other follows your hands */
const pulled=cyl(.012,.012,1,"#c4356f",0,0,0),REEL=new T.Vector3(0,1.4,-20.5),UPWARD=new T.Vector3(0,1,0);pulled.visible=false;
function stretchThread(){if(!pulled.visible)return;cam.updateMatrixWorld();const end=cam.localToWorld(new T.Vector3(0,cam.aspect<.8?-.25:-.38,-.8)),dir=end.clone().sub(REEL);
 pulled.scale.y=dir.length();pulled.position.copy(REEL).add(end).multiplyScalar(.5);pulled.quaternion.setFromUnitVectors(UPWARD,dir.normalize())}
/* pose: x, y, z, pitch, yaw, roll, finger curl */
function pose(hand,p,dt){if(!hand.cur)hand.cur=p.slice();const c=hand.cur,k=Math.min(1,dt*14);for(let i=0;i<7;i++)c[i]+=(p[i]-c[i])*k;
 hand.h.position.set(c[0],c[1],c[2]);hand.h.rotation.set(c[3],c[4],c[5]);hand.joints.forEach((j,i)=>j.rotation.x=-c[6]*(1+i*.08));hand.tips.forEach(j=>j.rotation.x=-c[6]*.9);hand.base.rotation.x=-c[6]*.25;hand.tip.rotation.y=-c[6]*.45}
function animateHands(dt,moving){
 if(hc.aspect!==cam.aspect){hc.aspect=cam.aspect;hc.updateProjectionMatrix()}
 const narrow=cam.aspect<.8,kx=narrow?Math.max(.55,cam.aspect*1.15):1,up=narrow?.17:.04,kind=job&&job.kind,q=job?Math.min(1,job.t/job.dur):0;
 const trayOn=S.hand==="goods"&&!!S.o.tray,sway=moving?Math.sin(clock*11)*.018:Math.sin(clock*1.8)*.006;
 for(const[hand,ph]of[[handR,0],[handL,Math.PI]]){let p;
  if(kind==="pull"){const w=Math.sin(clock*9+ph);p=[.13,-.42+Math.max(0,Math.cos(clock*9+ph))*.05,-.86+w*.15,.2,.3,-1.3,w>0?1.3:.55]}
  else if(kind==="knit"){const w=Math.sin(clock*12+ph);p=[.21+w*.012,-.4+w*.02,-.86,.25,.45,-.85,1.05]}
  else if(trayOn)p=[.27,-.48,-.9,.1,.15,-2.75,.3];
  else if(S.hand)p=[.19,-.44,-.95,.25,.4,-1.35,.6];
  else p=[.43,-.45+sway*(ph?-1:1),-.93,.45,.3,-.75,.45];
  if(kind==="serve"){const r=Math.sin(q*Math.PI);p[2]-=r*.4;p[1]+=r*.08}
  if(kind==="drop"||kind==="take")p[1]-=Math.sin(q*Math.PI)*.12;
  p[0]*=kx;p[1]+=up;pose(hand,p,dt);hand.needle.visible=kind==="knit"&&!S.o.loom}
 const reach=kind==="serve"?Math.sin(q*Math.PI):0,size=1+Math.min(.45,Math.log10(1+S.hn)/14),dip=kind==="drop"?Math.sin(q*Math.PI)*.12:0;
 hYarn.visible=S.hand==="yarn";hYarn.position.set(0,-.37+up+sway-dip,-.98);hYarn.scale.setScalar(size);
 hGood.visible=S.hand==="goods"&&!trayOn;{const two=S.hn>1;held.show(carried(0));held2.show(carried(1));held2.root.visible=two;held.root.position.x=two?-.11:0;held2.root.position.x=.11;held.root.scale.setScalar(two?.75:1);held2.root.scale.setScalar(.75)}
 trayItems.forEach((q,i)=>{q.visible=i<Math.ceil(S.hn);q.userData.w.show(carried(i))});hGood.position.set(0,-.36+up+sway+reach*.08,-.98-reach*.4);
 tray.visible=trayOn;tray.position.set(0,-.4+up+sway+reach*.08,-.95-reach*.4);tray.scale.setScalar(Math.min(1,kx+.1));
 work.visible=kind==="knit";making.show(S.made);making.root.scale.y=.2+.8*q;making.root.position.y=.14-.08*q;work.position.set(0,-.42+up+Math.sin(clock*12)*.008,-.92);
 pulled.visible=kind==="pull"}
