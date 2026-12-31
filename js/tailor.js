/* the hired tailor at a treadle sewing machine, a measuring tape round his neck, and the dress he is making.
   His feet rock the treadle, the rod turns the big wheel, the belt turns the small wheel on the machine and that
   drives the needle. Loads after sewing.js */
const tailorSeat=add("tailor",group(-2.05,0,11.2));tailorSeat.rotation.y=-2.02;
window.forceMan=true;const tailor=person("#2a9d78",tailorSeat);window.forceMan=false;tailor.scale.setScalar(1);
const tailorMan=FOLK[FOLK.length-1];
let tailorTick=()=>{};
{const S0=tailorSeat,IRON=shine("#22242c","#07080a"),BLACKGLOSS=shine("#15161b","#050506"),WOODTOP=shine("#8a3f22","#1c0b05"),
  still=group(0,0,0,S0),V3=(x,y,z)=>new T.Vector3(x,y,z),UP=V3(0,1,0);
 /* a round bar between two points */
 const bar=(a,b,r,m,p=still)=>{const d=V3(...b).sub(V3(...a)),q=part(new T.CylinderGeometry(r,r,d.length(),8),m,0,0,0,p);q.position.copy(V3(...a)).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(UP,d.normalize());return q};
 /* the stool */
 mc(still,.21,.07,WOODTOP,0,.47,-.04);for(let i=0;i<4;i++){const a=.785+i*1.5708;bar([Math.cos(a)*.13,.45,-.04+Math.sin(a)*.13],[Math.cos(a)*.21,0,-.04+Math.sin(a)*.21],.025,IRON)}
 /* table top, longer on the needle side (his left, +x) */
 mb(still,1.45,.05,.58,WOODTOP,.1,.82,.66);mb(still,1.47,.02,.6,MT.brass,.1,.788,.66);
 /* cast iron side frames with curled feet, joined by a back rail */
 for(const x of[-.53,.55]){bar([x,.8,.46],[x,.06,.38],.025,IRON);bar([x,.8,.86],[x,.06,.96],.025,IRON);bar([x,.06,.38],[x,.06,.96],.025,IRON);bar([x,.66,.45],[x,.3,.93],.016,IRON);bar([x,.66,.87],[x,.3,.4],.016,IRON);
  for(const z of[.38,.96])part(new T.SphereGeometry(.045,10,8),IRON,x,.045,z,still);part(new T.TorusGeometry(.09,.014,6,18),IRON,x,.47,.665,still).rotation.y=1.5708}
 bar([-.53,.62,.89],[.55,.62,.89],.022,IRON);bar([-.53,.5,.9],[.55,.5,.9],.022,IRON);mb(still,.34,.1,.02,MT.brass,.02,.56,.9);bar([-.53,.11,.55],[.55,.11,.55],.018,IRON);
 /* the machine head: bed, pillar, curved arm and needle end, in black with gold trim */
 const head=(w,h,d,m,x,y,z)=>mb(still,w,h,d,m,x,y,z);
 head(.62,.05,.24,MT.chrome,-.03,.87,.66);head(.14,.3,.15,BLACKGLOSS,-.24,1.03,.66);mc(still,.072,.44,BLACKGLOSS,-.03,1.2,.66,"x");head(.13,.2,.14,BLACKGLOSS,.19,1.15,.66);mc(still,.07,.14,BLACKGLOSS,.19,1.24,.66,"y");head(.03,.17,.12,MT.chrome,.26,1.15,.66);
 for(const s of[-1,1]){head(.36,.035,.006,MT.brass,-.03,1.2,.66+s*.074);head(.2,.012,.008,MT.red,-.03,1.2,.66+s*.077);mc(still,.045,.01,MT.brass,-.24,1.11,.66+s*.079,"z")}
 for(const x of[-.14,.04]){mc(still,.006,.13,MT.chrome,x,1.33,.66);mc(still,.03,.075,M("#c4356f"),x,1.33,.66)}
 bar([.04,1.37,.66],[.2,1.29,.73],.003,M("#c4356f"));bar([.2,1.29,.73],[.19,1.05,.66],.003,M("#c4356f"));
 /* moving parts: the needle bar, the two wheels, the belt, the treadle and its rod */
 const needle=group(.19,1.02,.66,S0);mc(needle,.012,.1,MT.chrome,0,0,0);mc(needle,.004,.07,MT.chrome,0,-.08,0);
 const foot=head(.06,.012,.08,MT.chrome,.19,.9,.66);
 const wheelAt=(x,y,z,R,tube,spokeN)=>{const w=group(x,y,z,S0),rim=part(new T.TorusGeometry(R,tube,10,36),IRON,0,0,0,w);rim.rotation.y=1.5708;
  for(let i=0;i<spokeN;i++){const a=i/spokeN*6.2832;bar([0,0,0],[0,Math.cos(a)*R,Math.sin(a)*R],tube*.55,IRON,w)}mc(w,R*.16,.05,MT.chrome,0,0,0,"x");return w};
 const fly=wheelAt(-.44,.42,.68,.27,.022,6),hand=wheelAt(-.36,1.08,.66,.1,.022,6);bar([-.32,1.08,.66],[-.24,1.08,.66],.025,MT.chrome);
 for(const s of[-1,1])bar([-.42,.42,.68+s*.275],[-.37,1.08,.66+s*.105],.007,M("#7a5230"));
 const treadle=group(-.02,.11,.55,S0);for(const x of[-.3,.3])mb(treadle,.03,.025,.34,IRON,x,0,0);for(const z of[-.16,.16])mb(treadle,.62,.025,.03,IRON,0,0,z);
 for(let i=-6;i<=6;i++)mb(treadle,.022,.015,.3,IRON,i*.045,0,0);
 const rod=part(new T.CylinderGeometry(.014,.014,1,8),MT.chrome,0,0,0,S0),crank=part(new T.SphereGeometry(.03,10,8),MT.brass,0,0,0,S0),A=V3(0,0,0),B=V3(0,0,0);
 /* the cloth: it runs under the foot, hangs over the far edge and creeps through while he sews */
 const seam=(()=>{const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,128,128);g.fillStyle="#d9d9d9";for(let x=0;x<128;x+=8)g.fillRect(x,0,3,128);
   g.fillStyle="#555";for(let y=4;y<128;y+=16)g.fillRect(62,y,4,9);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t})();
 const fabricMat=new T.MeshLambertMaterial({map:seam,color:"#e8739f",side:T.DoubleSide});
 {const g=new T.PlaneGeometry(.34,.75,4,16);g.rotateX(-Math.PI/2);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const z=p.getZ(i)+.73,over=Math.max(0,z-.93);p.setY(i,.899-over*over*5+Math.sin(p.getX(i)*30+z*14)*.003);p.setZ(i,over?.93+over*.35:z)}
  g.computeVertexNormals();const q=new T.Mesh(g,fabricMat);q.position.x=.14;S0.add(q)}
 /* the dress on its stand: bodice first, then the skirt grows downwards, then the trim */
 const stand=group(1.2,0,.72,S0),dressMat=new T.MeshLambertMaterial({color:"#e8739f",side:T.DoubleSide}),trimMat=M("#ffffff");
 mc(stand,.2,.04,IRON,0,.02,0);mc(stand,.018,1.15,MT.chrome,0,.6,0);part(new T.SphereGeometry(.04,10,8),MT.brass,0,1.56,0,stand);
 const lathe=(pts,m,par)=>part(new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),28),m,0,0,0,par);
 const bodice=lathe([[.1,1.02],[.13,1.18],[.165,1.33],[.15,1.42],[.06,1.49],[.045,1.53]],dressMat,stand);
 const skirt=group(0,1.03,0,stand),cloth=lathe([[.34,-.56],[.27,-.4],[.19,-.22],[.102,0]],dressMat,skirt);
 {const p=cloth.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(x,z),k=1+.09*Math.sin(a*10)*-p.getY(i)/.56;p.setX(i,x*k);p.setZ(i,z*k)}cloth.geometry.computeVertexNormals()}
 const trim=group(0,0,0,stand);for(const[r,y]of[[.107,1.03],[.05,1.52]])part(new T.TorusGeometry(r,.014,8,28),trimMat,0,y,0,trim).rotation.x=1.5708;for(const y of[1.14,1.23,1.32])part(new T.SphereGeometry(.016,8,6),trimMat,0,y,.132+(y-1.14)*.19,trim);
 merge(still);

 /* measuring tape: inches, halves and eighths, black on blue, with a brass tip at both ends */
 {const c=document.createElement("canvas");c.width=2048;c.height=96;const g=c.getContext("2d"),IN=64;g.fillStyle="#5cc4ec";g.fillRect(0,0,2048,96);g.fillStyle="#10131a";g.textAlign="center";g.textBaseline="middle";g.font="bold 44px Georgia,serif";
  for(let i=0;i<=2048/(IN/8);i++){const x=i*IN/8,h=i%8===0?38:i%4===0?27:16;g.fillRect(x,0,i%8?2:4,h);g.fillRect(x,96-h*.5,2,h*.5);if(i%8===0&&i)g.fillText(String(i/8),x-18,58)}
  const tex=new T.CanvasTexture(c);tex.anisotropy=8;
  /* [point on his chest and shoulders, the way the flat of the tape faces there] */
  const PATH=[[[-.125,1.05,.213],[0,0,1]],[[-.128,1.27,.222],[0,0,1]],[[-.135,1.45,.224],[0,.1,1]],[[-.14,1.55,.182],[0,.7,.7]],[[-.14,1.625,.075],[-.2,1,.25]],[[-.118,1.668,-.035],[-.4,1,-.3]],[[0,1.672,-.11],[0,.5,-1]],
   [[.118,1.668,-.035],[.4,1,-.3]],[[.14,1.625,.075],[.2,1,.25]],[[.14,1.55,.182],[0,.7,.7]],[[.132,1.45,.224],[0,.1,1]],[[.122,1.3,.222],[0,0,1]],[[.115,1.17,.214],[0,0,1]]];
  const line=new T.CatmullRomCurve3(PATH.map(p=>V3(...p[0]))),face=new T.CatmullRomCurve3(PATH.map(p=>V3(...p[1]).normalize())),N=120,W=.026,pos=[],uv=[],index=[];
  for(let i=0;i<=N;i++){const t=i/N,p=line.getPoint(t),n=face.getPoint(t).normalize(),side=line.getTangent(t).cross(n).normalize();
   for(const s of[-1,1])pos.push(p.x+side.x*W*s,p.y+side.y*W*s,p.z+side.z*W*s),uv.push(i/N,(1-s)/2);
   if(i){const a=(i-1)*2;index.push(a,a+2,a+1,a+1,a+2,a+3)}}
  const geo=new T.BufferGeometry();geo.setIndex(index);geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  tailorMan.body.add(new T.Mesh(geo,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,emissive:"#333333",emissiveMap:tex})));
  for(const i of[0,PATH.length-1]){const[x,y,z]=PATH[i][0];mb(tailorMan.body,.058,.045,.008,MT.brass,x,y-.02,z+.002);part(new T.SphereGeometry(.007,8,6),IRON,x,y-.028,z+.008,tailorMan.body)}}

 let phase=0,made=1,speed=0,colour=0;
 tailorTick=dt=>{if(!(dt>0)||!S0.visible)return;const f=tailorMan,work=!S.done&&S.cloth>=.001;
  speed+=((work?(boosted(3)?11:8):0)-speed)*Math.min(1,dt*3);phase+=speed*dt;const k=speed/8,s=Math.sin(phase);
  /* the treadle rocks, and his feet ride on it */
  const tilt=s*.2*k;treadle.rotation.x=tilt;
  f.body.position.set(0,-.32,0);f.body.rotation.x=work?.12:.02;
  f.legs.forEach((l,i)=>{l.hip.rotation.x=-1.48-tilt*.12;l.knee.rotation.x=1.38+tilt*.75});
  /* wheels, rod and needle all follow the same turn */
  fly.rotation.x=phase;hand.rotation.x=phase*2.7;
  A.set(-.34,.11-Math.sin(tilt)*.14,.55+.14);B.set(-.39,.42+Math.cos(phase)*.09,.68+Math.sin(phase)*.09);crank.position.copy(B);
  rod.position.copy(A).add(B).multiplyScalar(.5);rod.scale.y=A.distanceTo(B);rod.quaternion.setFromUnitVectors(UP,B.clone().sub(A).normalize());
  needle.position.y=1.02-(1+Math.sin(phase*5))*.022*Math.min(1,k);
  seam.offset.y=(seam.offset.y+dt*.22*k)%1;
  /* hands guide the cloth; when there is none he sits back with them in his lap */
  f.arms.forEach((a,i)=>{const push=work?Math.sin(phase*.5+i*2)*.07:0;
   a.sh.rotation.set(work?-.5-push:-.25,0,a.k*(work?.02:.06));a.el.rotation.x=work?-1.12+push:-.95});
  f.head.rotation.set(work?.2:Math.sin(clock*.6)*.05,work?.06*Math.sin(clock*.9):Math.sin(clock*.4)*.4,0);
  /* one dress every few seconds of work, in the dyes you own */
  if(work){made+=dt*.11*speed/8;if(made>=1.35){made=0;colour=(colour+1)%owned(S.o).length}}
  const tone=DYES[owned(S.o)[colour%owned(S.o).length]][0];dressMat.color.set(tone);fabricMat.color.set(tone);
  bodice.visible=made>.08;const grow=Math.max(0,Math.min(1,(made-.25)/.6));skirt.visible=grow>0;skirt.scale.set(.6+.4*grow,grow||.01,.6+.4*grow);trim.visible=made>=.92}}
{const rest=animate;animate=dt=>{rest(dt);tailorTick(dt)}}
