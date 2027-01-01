/* bigger sewing machines and the cloth carriers. Still parts are merged; moving parts stay separate */
const shine=(c,glow="#000000")=>new T.MeshPhongMaterial({color:c,specular:"#ffffff",shininess:70,emissive:glow});
const MT={chrome:shine("#c3ccd9","#2a2f3a"),steel:shine("#6d7690","#151823"),gun:shine("#2c3147","#0b0c14"),brass:shine("#d8a020","#3a2806"),red:shine("#c8283c","#300409"),blue:shine("#2467c9","#06173a"),teal:shine("#14948c","#04302d"),
 lamp:shine("#fff2b0","#c9a227"),green:shine("#4cd964","#1d7a30")};
const mb=(g,w,h,d,m,x,y,z)=>part(new T.BoxGeometry(w,h,d),m,x,y,z,g);
const mc=(g,r,len,m,x,y,z,ax="y",r2=r,n=20)=>{const q=part(new T.CylinderGeometry(r,r2,len,n),m,x,y,z,g);if(ax==="x")q.rotation.z=1.5708;if(ax==="z")q.rotation.x=1.5708;return q};
const rivets=(g,x0,x1,y,z,n)=>{for(let i=0;i<n;i++)part(new T.SphereGeometry(.03,8,6),MT.chrome,x0+(x1-x0)*i/(n-1),y,z,g)};
const roll=(g,c,x,y,z,len=.6,r=.11)=>{const q=mc(g,r,len,M(c),x,y,z,"x");for(const s of[-1,1])mc(g,r*.35,.02,MT.chrome,x+s*(len/2+.01),y,z,"x");return q};
const cone_=(g,c,x,y,z)=>{const q=mc(g,.03,.22,M(c),x,y+.11,z,"y",.09,12);mc(g,.1,.02,MT.gun,x,y,z);return q};
/* thread and cloth that must only show dyes you own. n spreads the parts over those colours, in the lighter
   and darker shade by turns. These parts go on a machine's outer group, because merged parts share one material */
const dyedParts=[],tint=(m,n)=>{dyedParts.push([m,n]);return m};
/* the cloth stacked on the loom table wears your dyes, like the cloth on the carriers */
folded.forEach((m,i)=>tint(m,i));
/* and so do the pieces on the conveyor, on the packing table and in your arms */
for(const list of[bolts,packing.children.filter(m=>m.userData.cloth),hCloth.children])list.forEach((m,i)=>tint(m,i));
function recolour(){const have=owned(S.o);for(const[m,n]of dyedParts){const c=DYES[have[n%have.length]][Math.floor(n/have.length)%2];m.material=m.userData.cloth?weave_(c):M(c)}
 /* the shop's pictures of these are taken again */
 if(typeof shots==="object")for(const id of["sew2","sew3","sew4","sew5","ctray","csack","ccart"])delete shots[id]}
/* stitch: parts that jab up and down while that machine is the one sewing */
const stitch=[],jab=(p,by,x,y,z,drop,speed,phase=0)=>{const g=group(x,y,z,p);g.userData={by,y,drop,speed,phase};stitch.push(g);return g};
const flywheel=(p,by,R,x,y,z,ax="x")=>turn(spokes(p,R,GOLD,x,y,z,ax,6),by);
function machineAt(id,x,z){const out=at(id,x,z),still=group(0,0,0,out);return[out,still]}
const needleBar=(g,h=.26)=>{mc(g,.035,h,MT.chrome,0,0,0);mc(g,.009,.14,MT.chrome,0,-h/2-.06,0);mb(g,.1,.06,.1,MT.brass,0,h/2,0)};

/* 2. electric sewing machine: steel bench, red head, motor and lamp */
{const[o,g]=machineAt("sew2",0,15.5);
 mb(g,1.4,.1,.85,MT.chrome,0,.95,0);for(const a of[-.62,.62])for(const b of[-.35,.35])mc(g,.045,.9,MT.steel,a,.45,b);mb(g,1.24,.06,.06,MT.steel,0,.3,-.35);mb(g,.7,.05,.4,MT.gun,0,.12,.1);
 mb(g,.95,.12,.34,MT.red,0,1.06,0);mb(g,.24,.55,.28,MT.red,.34,1.36,0);mb(g,.82,.2,.26,MT.red,.02,1.71,0);mb(g,.2,.22,.24,MT.red,-.34,1.54,0);rivets(g,-.32,.4,1.72,.14,6);
 mc(g,.17,.4,MT.blue,.34,.65,0,"z");for(let i=-2;i<=2;i++)mc(g,.182,.025,MT.gun,.34,.65,i*.07,"z");mc(g,.012,.55,MT.gun,.44,.9,.2);
 mc(g,.02,.6,MT.chrome,-.62,1.3,-.3);mc(g,.04,.16,MT.chrome,-.55,1.62,-.3,"z",.11);part(new T.SphereGeometry(.06,10,8),MT.lamp,-.55,1.56,-.3,g);
 tint(cone_(o,"#e8739f",.45,1.82,0),0);tint(cone_(o,"#e8739f",.22,1.82,0),1);roll(g,"#e8739f",0,1.04,.32,.8,.05);
 needleBar(jab(o,"sew2",-.34,1.34,0,.09,22));flywheel(o,"sew2",.2,.55,1.6,0);merge(g)}
/* 3. overlock machine: heavy blue body, four thread cones on a rack and twin needles */
{const[o,g]=machineAt("sew3",0,15.5);
 mb(g,1.3,.75,1,MT.gun,0,.4,0);mb(g,1.4,.1,1.1,MT.chrome,0,.83,0);for(const s of[-.45,0,.45])mb(g,.3,.4,.03,MT.steel,s,.4,.52);rivets(g,-.6,.6,.72,.52,9);
 mb(g,.9,.5,.55,MT.blue,.1,1.13,-.05);mc(g,.275,.9,MT.blue,.1,1.38,-.05,"x");for(const x of[-.28,.48])mc(g,.29,.05,MT.chrome,x,1.38,-.05,"x");
 mb(g,.34,.18,.5,MT.chrome,-.45,1.5,-.05);mb(g,.55,.05,.45,MT.steel,-.55,.9,.1);
 for(const x of[-.3,.5])mc(g,.022,1.15,MT.chrome,x,1.95,-.38);mc(g,.02,.9,MT.chrome,.1,2.5,-.38,"x");
 for(let i=0;i<4;i++){const x=-.22+i*.22;for(const q of[cone_(o,"#e8739f",x,1.7,-.3),strut(o,[x,1.92,-.3],[x,2.5,-.38],.006,"#e8739f"),strut(o,[x,2.5,-.38],[-.45,1.58,.05],.006,"#e8739f")])tint(q,i)}
 for(const[x,c]of[[.2,MT.green],[.35,MT.lamp],[.5,MT.red]])part(new T.SphereGeometry(.045,10,8),c,x,1.18,.24,g);
 for(const dz of[-.09,.09])needleBar(jab(o,"sew3",-.5,1.26,dz,.11,30,dz*30));flywheel(o,"sew3",.3,.68,1.38,-.05);merge(g)}
/* 4. industrial stitcher: long steel bed under a gantry with four needle heads */
{const[o,g]=machineAt("sew4",0,15.5);
 mb(g,2.5,.22,1,MT.gun,0,.8,0);mb(g,2.5,.05,.82,MT.chrome,0,.94,0);for(const x of[-1.1,1.1])for(const z of[-.38,.38]){mb(g,.18,.7,.18,MT.steel,x,.35,z);mb(g,.3,.06,.3,MT.gun,x,.03,z)}
 for(const x of[-1.16,1.16]){mb(g,.2,1.25,.34,MT.blue,x,1.55,-.25);rivets(g,x,x+.001,1.2,-.07,2);mc(g,.12,.1,MT.brass,x,2.22,-.25)}
 mb(g,2.55,.3,.4,MT.blue,0,2.05,-.25);mb(g,2.55,.06,.42,MT.brass,0,1.87,-.25);rivets(g,-1.15,1.15,2.12,-.04,14);
 roll(g,"#e8739f",0,1.1,.3,2.1,.13);mb(g,2.1,.012,.55,M("#e8739f"),0,.975,0);
 for(let i=0;i<4;i++){const x=-.75+i*.5;mb(g,.24,.34,.3,MT.chrome,x,1.68,-.14);tint(cone_(o,"#e8739f",x,2.2,-.25),i);
  const n=jab(o,"sew4",x,1.36,0,.2,18,i*1.6);needleBar(n,.3);mb(g,.1,.04,.14,MT.brass,x,.99,0)}
 for(const s of[-1,1])flywheel(o,"sew4",.34,s*1.38,2.05,-.25);motor(g,-.55,.34,.25);merge(g)}
/* 5. stitching line: a powered conveyor running under three arched sewing heads */
const moving=[];
{const[o,g]=machineAt("sew5",0,15.5);
 mb(g,3.3,.18,.85,MT.gun,0,.72,0);mb(g,3.3,.04,.66,MT.steel,0,.83,0);for(const x of[-1.5,-.5,.5,1.5])for(const z of[-.32,.32])mb(g,.12,.65,.12,MT.steel,x,.32,z);
 for(const z of[-.45,.45])mb(g,3.35,.14,.07,MT.brass,0,.86,z);
 for(let i=0;i<3;i++){const x=-1.05+i*1.05;for(const z of[-.55,.55])mc(g,.07,1.5,MT.chrome,x,.95,z);mb(g,.4,.34,1.25,MT.red,x,1.82,0);mb(g,.44,.06,1.29,MT.chrome,x,2.02,0);mc(g,.11,.14,MT.gun,x,2.12,0);part(new T.SphereGeometry(.08,10,8),[MT.green,MT.lamp,MT.green][i],x,2.24,0,g);rivets(g,x-.14,x+.14,1.82,.64,3);
  const n=jab(o,"sew5",x,1.4,0,.26,16,i*2.1);needleBar(n,.42);mb(n,.3,.07,.3,MT.chrome,0,-.22,0);flywheel(o,"sew5",.22,x+.26,1.82,0)}
 for(const x of[-1.68,1.68]){const r=roller(o,.17,.8,SILVER,x,.72,0,"sew5");r.rotation.y=1.5708}
 for(let i=0;i<4;i++){const b=tint(mb(o,.42,.07,.46,M("#e8739f"),0,.89,0),i);b.userData.i=i;moving.push(b)}
 motor(g,.9,.3,.1);merge(g)}
/* 6. giant stitching press: four columns, hydraulic rams and a needle plate that slams down */
{const[o,g]=machineAt("sew6",0,15.5);
 mb(g,2.2,.55,2.3,MT.gun,0,.28,0);mb(g,2,.1,2.1,MT.chrome,0,.6,0);for(let i=0;i<11;i++){mb(g,.2,.12,.03,i%2?MT.gun:MT.brass,-1+i*.2,.45,1.17);mb(g,.03,.12,.2,i%2?MT.gun:MT.brass,1.12,.45,-1+i*.2)}
 for(const x of[-.92,.92])for(const z of[-.95,.95]){mc(g,.14,3.5,MT.chrome,x,2.2,z);for(const y of[.72,3.55])mc(g,.2,.16,MT.brass,x,y,z);mc(g,.1,.2,MT.gun,x,4.12,z)}
 mb(g,2.3,.55,2.4,MT.red,0,3.85,0);mb(g,2.36,.1,2.46,MT.brass,0,3.56,0);rivets(g,-1,1,3.9,1.22,12);
 for(const x of[-.5,.5]){mc(g,.26,.7,MT.steel,x,4.45,0);mc(g,.3,.1,MT.brass,x,4.82,0);strut(g,[x,4.7,0],[x*1.9,4.1,-1.1],.05,BLACK)}
 part(new T.SphereGeometry(.14,12,10),MT.lamp,0,4.3,1,g);roll(g,"#e8739f",0,.82,.85,1.7,.16);mb(g,1.6,.06,1.4,M("#e8739f"),0,.68,0);
 const head=jab(o,"sew6",0,2.5,0,1.45,4.5);mb(head,2,.34,2.1,MT.blue,0,0,0);mb(head,2.04,.08,2.14,MT.chrome,0,-.2,0);for(const x of[-.5,.5])mc(head,.14,1.5,MT.chrome,x,.9,0);for(let i=0;i<5;i++)for(let j=0;j<5;j++)mc(head,.012,.2,MT.chrome,-.6+i*.3,-.33,-.6+j*.3);rivets(head,-.85,.85,0,1.07,10);
 for(const z of[-.6,.6])flywheel(o,"sew6",.55,1.35,3.85,z);motor(g,.2,.8,-.95);merge(g)}

/* cloth carriers. Each parks beside the loom table, and travels with you while it holds cloth */
{const[o,g]=machineAt("ctray",...CLOTH_SPOT),W=M("#b5854a"),D=M("#7b553a");
 mb(g,.62,.06,.46,D,0,.42,0);for(const z of[-.24,.24])mb(g,.66,.26,.05,W,0,.55,z);for(const x of[-.32,.32])mb(g,.05,.26,.5,W,x,.55,0);for(const y of[.48,.62])mb(g,.69,.03,.54,D,0,y,0).scale.set(1,1,1);
 const h=part(new T.TorusGeometry(.3,.025,8,20,Math.PI),D,0,.66,0,g);for(let i=0;i<3;i++)tint(folded_(o,"#e8739f",.17,.38,-.19+i*.19,.45,0,i===1?6:5,.036),i);for(const x of[-.22,.22])for(const z of[-.15,.15])mb(g,.05,.4,.05,D,x,.2,z);merge(g)}
{const[o,g]=machineAt("csack",...CLOTH_SPOT);
 mb(g,.95,.08,1.25,MT.teal,0,.42,0);for(const x of[-.45,.45])for(const z of[-.58,.58]){mc(g,.028,.75,MT.chrome,x,.82,z);mc(g,.16,.09,MT.gun,x,.16,z,"x");mc(g,.07,.1,MT.chrome,x,.16,z,"x");mb(g,.05,.2,.05,MT.steel,x,.3,z)}
 for(const x of[-.45,.45])for(const y of[.8,1.18])mb(g,.05,.05,1.2,MT.chrome,x,y,0);mc(g,.035,.95,MT.brass,0,1.2,.66,"x");
 for(let i=0;i<4;i++)for(let j=0;j<(i<2?3:2);j++)tint(folded_(o,"#e8739f",.78,.27,0,.47+j*.19,-.42+i*.28,4,.047),i+j);merge(g)}
{const[o,g]=machineAt("ccart",...CLOTH_SPOT);
 mb(g,1.45,.14,1.9,MT.gun,0,.6,0);for(const x of[-.7,.7]){mb(g,.08,.62,1.85,MT.blue,x,.98,0);mb(g,.1,.07,1.9,MT.brass,x,1.32,0);for(let i=0;i<6;i++)part(new T.SphereGeometry(.03,8,6),MT.chrome,x*1.07,.8,-.75+i*.3,g)}
 mb(g,1.45,.62,.08,MT.blue,0,.98,-.94);mb(g,.9,.07,.07,MT.brass,0,1.1,1.25);for(const x of[-.42,.42])strut(g,[x,.62,.9],[x,1.1,1.25],.035,SILVER);
 for(const x of[-.82,.82])for(const z of[-.55,.55]){mc(g,.34,.14,MT.gun,x,.34,z,"x");mc(g,.19,.16,MT.chrome,x,.34,z,"x");mc(g,.07,.19,MT.brass,x,.34,z,"x")}
 for(let j=0;j<3;j++)for(let i=0;i<4-j;i++)tint(folded_(o,"#e8739f",1.22,.33,0,.68+j*.23,-.6+i*.36+j*.18,4,.055),i+j*2);
 for(const x of[-.55,.55])part(new T.SphereGeometry(.09,10,8),MT.lamp,x,.98,-1,g);merge(g)}
for(const id of["ctray","csack","ccart"]){const g=gear_(id);HOME.set(id,{p:g.position.clone(),y:g.rotation.y});LOADS[id]=g.children.filter(m=>m.userData.cloth).sort((a,b)=>a.position.y-b.position.y)}
