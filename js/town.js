/* ---------- world ---------- */
const T=THREE,R3=new T.WebGLRenderer({canvas:$("view"),antialias:true});R3.setPixelRatio(Math.min(2,devicePixelRatio));
const scene=new T.Scene();scene.background=new T.Color("#a9d8ee");scene.fog=new T.Fog("#a9d8ee",70,220);
const cam=new T.PerspectiveCamera(72,1,.1,500);cam.rotation.order="YXZ";scene.add(cam);
scene.add(new T.HemisphereLight("#ffffff","#5c7a48",.62));const sun=new T.DirectionalLight("#fff1cc",.42);sun.position.set(30,50,20);scene.add(sun);
const mats={},M=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c}));
function mesh(geo,col,x=0,y=0,z=0,par=scene){const m=new T.Mesh(geo,M(col));m.position.set(x,y,z);par.add(m);return m}
const box=(w,h,d,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p);
const ball=(r,c,x,y,z,p)=>mesh(new T.SphereGeometry(r,20,16),c,x,y,z,p);
const cyl=(a,b,h,c,x,y,z,p)=>mesh(new T.CylinderGeometry(a,b,h,12),c,x,y,z,p);
const cone=(r,h,c,x,y,z,p,n=12)=>mesh(new T.ConeGeometry(r,h,n),c,x,y,z,p);
const group=(x=0,y=0,z=0,p=scene)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
box(400,1,400,"#79b86a",0,-.5,0);
/* ground textures are painted on small canvases, so no image files are needed */
function paint(base,dots,joints){const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");g.fillStyle=base;g.fillRect(0,0,128,128);
 for(let i=0;i<900;i++){g.fillStyle=dots[i%dots.length];g.fillRect((i*73+i*i*7)%128,(i*151+i*i*3)%128,2,2)}
 if(joints){g.fillStyle=joints;for(let y=0;y<128;y+=32){g.fillRect(0,y,128,3);for(let x=(y/32%2)*32;x<128;x+=64)g.fillRect(x,y,3,32)}}return c}
const GRASS=(()=>{const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");g.fillStyle="#76ab55";g.fillRect(0,0,256,256);g.lineWidth=2;
 for(let i=0;i<2400;i++){const x=(i*97+i*i*13)%256,y=(i*57+i*i*31)%256;g.strokeStyle=["#639a47","#87ba63","#96c46a","#5d9144","#a3c96c"][i%5];g.beginPath();g.moveTo(x,y);g.lineTo(x+(i%7)-3,y-5-(i%5));g.stroke()}return c})(),PAVE=paint("#c9b49a",["#bda78d","#d6c3aa"],"#94816b");
function surface(img,geo,y,rx,ry){const t=new T.CanvasTexture(img);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;const m=new T.Mesh(geo,new T.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;m.position.y=y;scene.add(m);return m}
const strip=(img,w,len,x,z,y)=>{const m=surface(img,new T.PlaneGeometry(w,len),y,w/2,len/2);m.position.x=x;m.position.z=z;return m};
/* tarmac for the road and the square: a repeating tile of stone chips, with a bump map so the sun catches them,
   and over the square one sheet of wear (stains, patches, cracks) that never repeats */
const chance=(()=>{let n=7;return()=>(n=n*16807%2147483647)/2147483647})();
const canvas=size=>{const c=document.createElement("canvas");c.width=c.height=size;return[c,c.getContext("2d")]};
/* draws at x,y and again across the edges, so the tile has no seams */
const wrapped=(size,x,y,r,draw)=>{for(const dx of[-size,0,size])for(const dy of[-size,0,size])if(x+dx>-r&&x+dx<size+r&&y+dy>-r&&y+dy<size+r)draw(x+dx,y+dy)};
function soft(g,x,y,r,rgb,alpha){const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,`rgba(${rgb},${alpha})`);f.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)}
const[TAR,TARBUMP]=(()=>{const S=512,[c,g]=canvas(S),[h,b]=canvas(S);g.fillStyle="#4d5058";g.fillRect(0,0,S,S);b.fillStyle="#606060";b.fillRect(0,0,S,S);
 for(let i=0;i<50;i++){const x=chance()*S,y=chance()*S,r=30+chance()*70,rgb=i%2?"28,30,36":"120,122,128";wrapped(S,x,y,r,(x,y)=>soft(g,x,y,r,rgb,.16))}
 const chips=["#383a41","#42454c","#575a62","#64666d","#75767b","#716c66","#35373e"];
 for(let i=0;i<15000;i++){const x=chance()*S,y=chance()*S,r=.6+chance()**3*1.7,col=chips[Math.floor(chance()*chips.length)],turn=chance()*3,flat=.55+chance()*.45,top=Math.floor(110+chance()*145);
  wrapped(S,x,y,r,(x,y)=>{for(const[ctx,fill,off]of[[g,"rgba(15,16,20,.55)",1],[g,col,0],[b,`rgb(${top},${top},${top})`,0]]){ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x+off,y+off,r,r*flat,turn,0,7);ctx.fill()}})}
 return[c,h]})();
const WEAR=(()=>{const S=1024,[c,g]=canvas(S),at=()=>[S*(.08+chance()*.84),S*(.08+chance()*.84)];
 for(let i=0;i<120;i++){const[x,y]=at();soft(g,x,y,20+chance()*90,i%3?"18,20,26":"165,160,150",.1+chance()*.1)}
 /* darker patches where the surface was repaired */
 for(let i=0;i<7;i++){const[x,y]=at(),w=30+chance()*70,d=20+chance()*45;g.save();g.translate(x,y);g.rotate(chance()*3);g.fillStyle="rgba(20,21,26,.32)";g.fillRect(-w/2,-d/2,w,d);g.strokeStyle="rgba(10,10,14,.5)";g.lineWidth=2;g.strokeRect(-w/2,-d/2,w,d);g.restore()}
 g.lineCap="round";
 for(let i=0;i<16;i++){let[x,y]=at(),a=chance()*6.283;const n=8+Math.floor(chance()*22);for(let j=0;j<n;j++){a+=(chance()-.5)*1.1;const px=x,py=y;x+=Math.cos(a)*9;y+=Math.sin(a)*9;g.strokeStyle="rgba(10,11,14,.48)";g.lineWidth=1.4*(1-j/n)+.4;g.beginPath();g.moveTo(px,py);g.lineTo(x,y);g.stroke()}}
 return c})();
const tar=(c,rx,ry)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
function tarmac(geo,y,w,len){const m=new T.Mesh(geo,new T.MeshPhongMaterial({map:tar(TAR,w/5,len/5),bumpMap:tar(TARBUMP,w/5,len/5),bumpScale:.025,specular:"#26282e",shininess:14}));m.rotation.x=-Math.PI/2;m.position.y=y;scene.add(m);return m}
const PATH_R=21.3;
/* the path bends inward to pass in front of the two walk-in buildings */
function pathR(a){const d=Math.min(...[2.24,-2.24].map(c=>Math.abs(Math.atan2(Math.sin(a-c),Math.cos(a-c))))),k=Math.max(0,Math.min(1,(.55-d)/.43));return PATH_R-3.4*k*k*(3-2*k)}
/* tarmac all the way out to the footpath */
{const s=new T.Shape(Array.from({length:181},(_,i)=>{const a=i/180*Math.PI*2,r=pathR(a);return new T.Vector2(Math.sin(a)*r,-Math.cos(a)*r)}));tarmac(new T.ShapeGeometry(s),.048,1,1)}
tarmac(new T.PlaneGeometry(11,61),.045,11,61).position.z=-49;tarmac(new T.CircleGeometry(18,64),.05,36,36);
{const m=new T.Mesh(new T.CircleGeometry(18,64),new T.MeshLambertMaterial({map:tar(WEAR,1,1),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.052;scene.add(m)}
for(const k of[-1,1]){strip(PAVE,2.2,61,k*6.6,-49,.055);box(.25,.16,61,"#d9d6ce",k*5.55,.08,-49);box(.14,.02,61,"#eeeeee",k*5.1,.06,-49)}
for(let z=-78;z<-19;z+=4)box(.22,.02,2,"#ffd21f",0,.065,z);
const TOWNTREES=[[-10,-21],[10,-22],[-21.5,-6],[-27,6],[-10,20],[3,23],[-4,24],[23,13],[26,-7],[-26,-8],[-25,11],[15,21]];
for(const z of[-22,-8,7,16])for(const x of[-18,18]){cyl(.07,.1,3.2,"#3a3f55",x,1.6,z);ball(.22,"#ffe9a0",x,3.3,z)}
/* the digital counter beside the road to the ball: how much yarn is still on it */
const BOARD_AT={x:7.5,z:-17.6,turn:-.38};
const yarnBoard=(()=>{const g=group(BOARD_AT.x,0,BOARD_AT.z);g.rotation.y=BOARD_AT.turn;
 for(const k of[-1,1]){cyl(.09,.11,2.4,"#3a3f55",k*1.6,1.2,0,g);box(.42,.14,.42,"#d9d6ce",k*1.6,.07,0,g)}
 box(4.5,2.1,.24,"#3a3f55",0,3.25,0,g);box(4.7,.14,.4,"#d9d6ce",0,4.36,0,g);
 const c=document.createElement("canvas");c.width=1024;c.height=448;const x=c.getContext("2d"),tex=new T.CanvasTexture(c);tex.anisotropy=8;
 /* it lights itself, so it reads the same in shade */
 mesh(new T.PlaneGeometry(4.24,1.855),"#000",0,3.25,.125,g).material=new T.MeshBasicMaterial({map:tex});
 /* seven-segment figures: which bars are lit for 0 to 9 */
 const LIT=["abcdef","bc","abged","abgcd","fgbc","afgcd","afgedc","abc","abcdefg","abcdfg"],W=76,H=176,B=16,
  BARS={a:[0,0,1],g:[0,H/2,1],d:[0,H,1],f:[0,0,0],b:[W,0,0],e:[0,H/2,0],c:[W,H/2,0]};
 const bar=([px,py,flat],ox,oy)=>{const len=flat?W:H/2,h=B/2;x.save();x.translate(ox+px,oy+py);if(!flat)x.rotate(Math.PI/2);x.beginPath();
  x.moveTo(2,0);x.lineTo(2+h,-h);x.lineTo(len-2-h,-h);x.lineTo(len-2,0);x.lineTo(len-2-h,h);x.lineTo(2+h,h);x.fill();x.restore()};
 let shown=null;
 const across=d=>d>=1?`${d.toFixed(1)} m`:`${Math.round(d*100)} cm`;
 return n=>{if(n===shown)return;shown=n;x.fillStyle="#0b0d16";x.fillRect(0,0,1024,448);
  x.textAlign="center";x.textBaseline="middle";x.font="800 64px Nunito,sans-serif";x.fillStyle="#ff8fb8";x.fillText("YARN LEFT",512,66);
  x.font="800 48px Nunito,sans-serif";x.fillStyle="#9aa3c7";x.fillText(`METRES  ·  BALL ${across(ballRadius(n)*2)} WIDE`,512,390);
  const text=n.toLocaleString("en-US"),wide=[...text].reduce((a,ch)=>a+(ch===","?34:W+26),-26);let at=(1024-wide)/2;
  /* a full billion is wider than the screen, so the figures squeeze to fit */
  x.save();x.translate(512,0);x.scale(Math.min(1,950/wide),1);x.translate(-512,0);
  for(const ch of text){if(ch===","){x.fillStyle="#ffc93c";x.beginPath();x.arc(at+2,148+H,10,0,7);x.fill();x.fillRect(at+2,148+H,10,22);at+=34;continue}
   for(const k in BARS){x.fillStyle=LIT[ch].includes(k)?"#ffc93c":"#1d2033";bar(BARS[k],at,148)}at+=W+26}
  x.restore();tex.needsUpdate=true}})();
/* mountain */
const mount=group(0,0,-42),yarnBall=group(0,0,0,mount);
/* its own dice, so that drawing the ball does not move the trees and everything else placed by chance() */
const ballDice=(()=>{let n=11;return()=>(n=n*16807%2147483647)/2147483647})();
/* the layers underneath: hundreds of strands painted on the core, each wound right round it, so no gap looks flat */
{const W=2048,H=1024,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.fillStyle="#8e2150";g.fillRect(0,0,W,H);g.lineCap="round";
 const TINT=["#b0306a","#c4356f","#d9487f","#a82a5c","#cf4278"],n=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),p=new T.Vector3();
 for(let k=0;k<420;k++){n.set(ballDice()-.5,ballDice()-.5,ballDice()-.5).normalize();u.set(1,0,0).cross(n).normalize();v.crossVectors(n,u);
  const pts=[];for(let i=0,last;i<=180;i++){const a=i/180*Math.PI*2;p.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
   const x=((Math.atan2(p.z,-p.x)/(Math.PI*2)+1)%1)*W,y=Math.acos(Math.max(-1,Math.min(1,p.y)))/Math.PI*H;
   pts.push([x,y,last!==undefined&&Math.abs(x-last)<W/2]);last=x}
  for(const[width,style,off]of[[9,"rgba(50,0,24,.55)",2],[6,TINT[k%5],0],[1.6,"rgba(255,190,215,.4)",-1.5]]){g.lineWidth=width;g.strokeStyle=style;g.beginPath();
   for(const[x,y,join]of pts)join?g.lineTo(x,y+off):g.moveTo(x,y+off);g.stroke()}}
 const tex=new T.CanvasTexture(c);tex.anisotropy=8;
 yarnBall.add(new T.Mesh(new T.SphereGeometry(.985,72,48),new T.MeshLambertMaterial({map:tex,emissive:"#35091c"})))}
/* the top layer: bands of plied strands lying side by side. One instanced ring keeps it to a single draw call */
{const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");g.fillStyle="#e4e4e4";g.fillRect(0,0,64,64);
 /* the twist of the plies: a shadowed groove, then a lit crest, over and over */
 for(const[style,width,dx]of[["rgba(70,0,34,.32)",6,0],["rgba(255,255,255,.7)",8,9]]){g.strokeStyle=style;g.lineWidth=width;for(let x=-64;x<128;x+=21.33){g.beginPath();g.moveTo(x+dx,0);g.lineTo(x+dx+32,64);g.stroke()}}
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(80,1);tex.anisotropy=8;
 const B=34,N=10,rings=new T.InstancedMesh(new T.TorusGeometry(1,.0088,5,88),new T.MeshLambertMaterial({map:tex,emissive:"#3d0d21"}),B*N),o=new T.Object3D(),col=new T.Color(),Z=new T.Vector3(0,0,1),
  SHADES=["#d9487f","#c4356f","#e8739f","#b92f68","#e05a8d"];
 for(let i=0;i<B;i++){const y=1-(i+.5)*2/B,a=i*2.39996,q=Math.sqrt(1-y*y),n=new T.Vector3(q*Math.cos(a),y,q*Math.sin(a)),shift=((i*7)%11-5)*.04;
  for(let j=0;j<N;j++){const h=shift+(j-(N-1)/2)*.0165,s=Math.sqrt(1-h*h)*(.998+((i*7)%B)*.00036+Math.sin(j*2.1+i)*.0008);
   o.quaternion.setFromUnitVectors(Z,n);o.position.copy(n).multiplyScalar(h);o.scale.set(s,s,1);o.updateMatrix();rings.setMatrixAt(i*N+j,o.matrix);
   rings.setColorAt(i*N+j,col.set(SHADES[(i+(j%3===0?1:0))%5]).offsetHSL(0,0,Math.sin(j*5+i*3)*.025))}}
 yarnBall.add(rings)}
/* a few strands that have slipped and stand a little proud of the rest */
{const mat=new T.MeshLambertMaterial({color:"#ee82ac",emissive:"#4a1028"}),n=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();
 for(let k=0;k<9;k++){n.set(ballDice()-.5,ballDice()-.5,ballDice()-.5).normalize();u.set(0,1,0).cross(n).normalize();v.crossVectors(n,u);
  const span=.35+ballDice()*.5,lift=.025+ballDice()*.03,lean=(ballDice()-.5)*.3;
  const pts=Array.from({length:9},(_,i)=>{const t=i/8,a=(t-.5)*span;return n.clone().multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a)).addScaledVector(v,Math.sin(t*Math.PI)*lean*span).setLength(1.008+Math.sin(t*Math.PI)*lift)});
  yarnBall.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.0045,5),mat))}}
/* The ball's size is worked out from the yarn on it. 1 unit is 1 m. Wound yarn fills about 60% of its space, so with
   3.12 mm chunky yarn:  4/3 pi r^3 x PACK = metres x pi (d/2)^2.  A billion metres is a ball 29 m across */
const YARN_D=.00312,PACK=.6,ballRadius=m=>Math.cbrt(Math.max(0,m)*3*YARN_D*YARN_D/(16*PACK));
const FULL_R=ballRadius(TOTAL);
let mr=FULL_R,onBoard=TOTAL;
/* a chalk ring the width of the full ball, to judge the shrinking by */
for(let i=0;i<60;i+=2){const m=mesh(new T.RingGeometry(FULL_R-.12,FULL_R+.12,4,1,i*Math.PI/30,Math.PI/36),"#f4f1ea",0,.075,-42);m.rotation.x=-Math.PI/2}
for(const c of["#c4356f","#e8739f","#a82a5c"]){M(c).emissive=new T.Color(c);M(c).emissiveIntensity=.28}
/* ---------- clothes ---------- */
/* rows of V stitches painted once. It is nearly white, so the material colour still decides the colour */
const KNIT=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");g.fillStyle="#d4d4d4";g.fillRect(0,0,64,64);g.lineCap="round";g.lineWidth=5.5;g.strokeStyle="#fff";
 for(let x=0;x<64;x+=16)for(let y=-16;y<80;y+=11){g.beginPath();g.moveTo(x+3,y);g.lineTo(x+7,y+10);g.moveTo(x+13,y);g.lineTo(x+9,y+10);g.stroke()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(5,5);t.anisotropy=4;return t})();
const knits={},knit=c=>{if(!knits[c]){const m=knits[c]=M(c).clone();m.map=KNIT;if(m.emissive.getHex())m.emissiveMap=KNIT}return knits[c]};
const fabric=m=>{m.material=knit("#"+m.material.color.getHexString());return m};
const KINDS=["shirt","pants","sweater","sock","hat","scarf"],ART={shirt:"a shirt",pants:"a pair of pants",sweater:"a sweater",sock:"a pair of socks",hat:"a woolly hat",scarf:"a scarf"};
const COL={shirt:["#2f86d6","#1f5f9c"],pants:["#6a55b8","#493a85"],sweater:["#d6456f","#9c2c4e"],sock:["#f2a81d","#b87a0a"],hat:["#2a9d78","#1c6e54"],scarf:["#e4572e","#a83a1b"]};
function flat(pts,col,par,x=0,y=0){const sh=new T.Shape();pts.forEach((q,i)=>i?sh.lineTo(q[0],q[1]):sh.moveTo(q[0],q[1]));
 const geo=new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,bevelSegments:2});geo.translate(0,0,-.06);return fabric(mesh(geo,col,x,y,0,par))}
/* every piece is about 1 unit tall, so callers only choose a scale */
function garment(kind,par){const g=group(0,0,0,par),[c,d]=COL[kind],trim=(w,h,x,y)=>fabric(box(w,h,.2,d,x,y,0,g));
 if(kind==="shirt"){flat([[-.3,-.5],[.3,-.5],[.3,.14],[.42,.08],[.56,.3],[.3,.5],[.13,.5],[0,.38],[-.13,.5],[-.3,.5],[-.56,.3],[-.42,.08],[-.3,.14]],c,g);trim(.6,.06,0,-.47);for(const y of[.22,.04,-.14,-.32])ball(.028,"#ffffff",0,y,.1,g)}
 if(kind==="pants"){flat([[-.34,.5],[.34,.5],[.4,-.5],[.11,-.5],[0,.08],[-.11,-.5],[-.4,-.5]],c,g);trim(.68,.11,0,.45);trim(.28,.07,-.255,-.47);trim(.28,.07,.255,-.47)}
 if(kind==="sweater"){flat([[-.28,-.5],[.28,-.5],[.3,.18],[.43,-.34],[.6,-.3],[.45,.42],[.18,.5],[-.18,.5],[-.45,.42],[-.6,-.3],[-.43,-.34],[-.3,.18]],c,g);trim(.58,.1,0,-.45);trim(.34,.09,0,.5);for(const y of[.14,-.08])trim(.54,.05,0,y)}
 if(kind==="sock")for(const x of[-.27,.23]){flat([[-.14,.5],[.12,.5],[.12,-.14],[.34,-.3],[.26,-.5],[0,-.46],[-.14,-.26]],c,g,x);trim(.3,.12,x-.01,.44)}
 if(kind==="hat"){flat([[-.44,-.34],[.44,-.34],[.4,.02],[.24,.26],[0,.34],[-.24,.26],[-.4,.02]],c,g);trim(.96,.18,0,-.34);ball(.13,"#ffffff",0,.42,0,g)}
 if(kind==="scarf"){flat([[-.17,-.5],[.17,-.5],[.17,.5],[-.17,.5]],c,g);for(const y of[-.34,-.2,.2,.34])trim(.36,.07,0,y);for(let i=-2;i<=2;i++)box(.03,.14,.05,d,i*.07,-.57,0,g)}
 return g}
/* piece code = kind + 6 x colour. Colour 0 is the pink of the huge yarn */
const DYES=[["#e8739f","#c4356f"],["#4a90e2","#2b5fa8"],["#f4c430","#c99a10"],["#4caf6e","#2f7d4a"],["#9b6bd3","#6c42a3"]];
function dye(g,k,c){g.traverse(m=>{if(!m.isMesh)return;if(m.userData.role===undefined)m.userData.role=m.material===knit(COL[KINDS[k]][0])?0:m.material===knit(COL[KINDS[k]][1])?1:-1;if(m.userData.role>=0)m.material=knit(DYES[c][m.userData.role])})}
/* folded clothes lie flat: a thin soft slab with rounded, drooping edges and a few creases */
const PIECE=.38,SLABS={};
function softSlab(w,t,dp,col,par,y=0){const key=`${w},${t},${dp}`;if(!SLABS[key]){const g=new T.BoxGeometry(w,t,dp,10,1,10),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const a=p.getX(i)/w*2,b=p.getZ(i)/dp*2,h=p.getY(i),edge=Math.max(a**6,b**6);
   p.setXYZ(i,p.getX(i)*(1-.09*b**4),h*(1-.65*edge)-.022*a*a*b*b+(h>0?.007*Math.sin(a*6+b*3)*(1-edge):-.012*edge),p.getZ(i)*(1-.09*a**4))}
  g.computeVertexNormals();SLABS[key]=g}
 return fabric(mesh(SLABS[key],col,0,y,0,par))}
const PROTO={};
/* a thin layer of cloth with rounded edges. pts are [x, z] seen from above, y is its underside */
function ply(g,pts,col,y,t=.012){const sh=new T.Shape(),n=pts.length,mid=i=>[(pts[i%n][0]+pts[(i+1)%n][0])/2,-(pts[i%n][1]+pts[(i+1)%n][1])/2];
 /* corners are eased, so nothing looks cut from card */
 sh.moveTo(...mid(n-1));for(let i=0;i<n;i++){const[x,z]=pts[i],[px,pz]=pts[(i+n-1)%n],[qx,qz]=pts[(i+1)%n],near=(ax,az)=>{const k=Math.min(.4,.05/(Math.hypot(ax-x,az-z)||1));return[x+(ax-x)*k,-(z+(az-z)*k)]};
  sh.lineTo(...near(px,pz));sh.quadraticCurveTo(x,-z,...near(qx,qz))}
 const b=Math.min(.009,t*.6),geo=new T.ExtrudeGeometry(sh,{depth:t,bevelThickness:b,bevelSize:b*1.4,bevelOffset:-b*1.4,bevelSegments:3,curveSegments:5});geo.rotateX(-Math.PI/2);geo.translate(0,y+b,0);
 return fabric(mesh(geo,col,0,0,0,g))}
function foldedPiece(kind,par){if(!PROTO[kind]){const g=group(0,0,0,null||scene),[c,d]=COL[kind],
  rect=(x,z,w,l,a=0)=>[[-w,-l],[w,-l],[w,l],[-w,l]].map(([u,v])=>[x+(u*Math.cos(a)-v*Math.sin(a))/2,z+(u*Math.sin(a)+v*Math.cos(a))/2]),
  band=(x,z,w,l,y,a=0,col=d)=>ply(g,rect(x,z,w,l,a),col,y,.004),
  ribs=(x,z,w,l,y,k)=>{for(let i=0;i<k;i++)band(x-w/2+(i+.5)*w/k,z,w/k*.55,l,y)};
 if(kind==="shirt"||kind==="sweater"){
  /* back of the garment, then both sides folded over it */
  ply(g,rect(0,.005,.66,.74),c,-.029,.012);ply(g,rect(0,0,.6,.7),c,-.008,.012);
  for(const s of[-1,1]){ply(g,[[s*.3,-.35],[s*.13,-.35],[s*.17,.2],[s*.3,.24]],c,.012,.005);
   const a=s*(kind==="shirt"?.28:.5);ply(g,rect(s*.17,-.07,.14,.44,a),c,.018+(s>0?.004:0),.004);
   band(s*(.17-.21*Math.sin(Math.abs(a))),-.07+.2*Math.cos(a),.14,.055,.028+(s>0?.004:0),a)}
  if(kind==="shirt"){band(0,.04,.05,.58,.022);for(const z of[-.14,0,.14,.27])ball(.017,"#ffffff",0,.034,z,g);
   ply(g,rect(0,-.33,.2,.07),d,.024,.006);for(const s of[-1,1])ply(g,[[0,-.31],[s*.15,-.37],[s*.13,-.22]],c,.034,.006)}
  else{const n=mesh(new T.TorusGeometry(.105,.022,8,20,Math.PI),d,0,.03,-.33,g);n.rotation.x=Math.PI/2;fabric(n);ribs(0,.32,.6,.08,.016,13)}}
 else if(kind==="pants"){ply(g,[[-.42,-.27],[.42,-.22],[.42,.2],[-.42,.27]],c,-.029,.014);ply(g,[[-.42,-.25],[.14,-.22],[.14,.23],[-.42,.25]],c,-.004,.016);
  band(-.37,0,.09,.52,.022);for(const z of[-.16,0,.16])band(-.37,z,.11,.03,.028,0,c);ball(.02,"#ffffff",-.37,.037,.08,g);
  band(-.21,-.16,.17,.012,.022,.75);band(-.11,.02,.012,.44,.022);band(.29,-.01,.27,.012,-.001);band(.38,-.01,.045,.42,-.001)}
 else if(kind==="scarf"){ply(g,rect(0,.03,.74,.3),c,-.029,.012);ply(g,rect(.02,-.03,.72,.3,.04),c,-.007,.012);ply(g,rect(-.04,.02,.62,.27,-.05),c,.015,.012);
  for(const x of[-.25,-.18,.12,.19])band(x,.02-(x+.04)*.05,.03,.27,.038,-.05);for(let i=-4;i<=4;i++)band(.43,.03+i*.031,.11,.012,-.02,i*.03)}
 else if(kind==="sock"){for(const[x,z,a,y]of[[-.1,.02,-.2,-.029],[.12,-.02,.14,-.004]]){
   const at=pts=>pts.map(([u,v])=>[x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]);
   ply(g,at([[-.11,-.36],[.09,-.36],[.09,.08],[.27,.22],[.25,.34],[.14,.37],[-.05,.27],[-.11,.15]]),c,y,.014);
   ply(g,at([[-.11,-.36],[.09,-.36],[.09,-.25],[-.11,-.25]]),d,y+.022,.005);ply(g,at([[.19,.17],[.27,.22],[.25,.34],[.14,.37]]),d,y+.022,.004);ply(g,at([[-.11,.08],[-.02,.17],[-.11,.19]]),d,y+.022,.004)}}
 else{ply(g,[[-.29,.13],[-.27,-.1],[-.15,-.25],[0,-.29],[.15,-.25],[.27,-.1],[.29,.13]],c,-.029,.022);ply(g,rect(0,.19,.62,.15),c,-.022,.022);ribs(0,.19,.6,.15,.01,12);
  for(const x of[-.13,0,.13])band(x,-.06,.012,.3,.002,-x*1.6);const p=ball(.085,"#ffffff",0,.01,-.33,g);p.scale.y=.45}
 merge(g);scene.remove(g);PROTO[kind]=g}
 const q=PROTO[kind].clone();par.add(q);return q}
/* one of each kind, show() picks which is visible. Socks and hats keep their shapes, laid flat */
function wardrobe(par,size){const root=group(0,0,0,par),all=KINDS.map(k=>{const g=foldedPiece(k,root);g.scale.setScalar(size);return g});
 return{root,show(i){all.forEach((g,n)=>g.visible=n===i%6);dye(all[i%6],i%6,Math.floor(i/6)%5)}}}
/* one mixed stack: pants at the bottom, tops above, socks and hats resting on top */
const RANK=[1,0,1,3,3,2];
function clothPile(par,size=PIECE,max=8){const root=group(0,0,0,par),items=Array.from({length:max},()=>wardrobe(root,size));
 return{root,set(codes,sway=0){const list=codes.slice(0,max).sort((a,b)=>RANK[a%6]-RANK[b%6]),soft=list.filter(k=>RANK[k%6]<3).length,loose=list.length-soft;
  items.forEach((w,i)=>{const q=w.root;q.visible=i<list.length;if(!q.visible)return;w.show(list[i]);const j=i-soft,side=j>=0&&loose>1;
   q.position.set((side?(j%2?.2:-.2):Math.sin(i*2.3)*.025)*size+sway*i,(Math.min(i,soft)*.056+(side?Math.floor(j/4)*.09:0))*size,(side?(j%4<2?-.14:.18):Math.cos(i*1.7)*.025)*size);
   q.rotation.y=Math.sin(i*4.1)*(j<0?.07:.5)})}}}
/* several bags at fixed places. Call the result with one piece code per bag to show */
function bagSet(par,spots,size){const bags=spots.map(([x,y,z])=>{const b=shoppingBag(par);b.root.position.set(x,y,z);b.root.scale.setScalar(size);b.root.visible=false;return b});
 return codes=>bags.forEach((b,i)=>{b.root.visible=i<codes.length;if(i<codes.length)b.dye(codes[i])})}
/* stations */
const signs=[];function sign(text,x,y,z,p=scene){const c=document.createElement("canvas");c.width=512;c.height=128;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,512,128);g.fillStyle="#252a4a";g.font="800 62px Nunito,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(text,256,66);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));s.scale.set(2.8,.7,1);s.position.set(x,y,z);p.add(s);signs.push(s);return s}
/* a paper shopping bag, about 0.4 wide, with rope handles and tissue showing */
function shoppingBag(par){const g=group(0,0,0,par),body=box(.36,.4,.19,DYES[0][0],0,0,0,g),rim=box(.37,.05,.2,DYES[0][1],0,.2,0,g);
 for(const z of[-.07,.07])mesh(new T.TorusGeometry(.085,.012,6,16,Math.PI),"#7b553a",0,.22,z,g);
 for(const[x,a]of[[-.09,.3],[0,-.1],[.09,-.35]])cone(.055,.13,"#ffffff",x,.25,0,g).rotation.z=a;
 box(.13,.13,.012,"#ffffff",0,0,.1,g);
 return{root:g,dye(code){const c=DYES[Math.floor(code/6)%5];body.material=M(c[0]);rim.material=M(c[1])}}}
