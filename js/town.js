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
const GRASS=paint("#79ad5c",["#6a9c4f","#8bbd6b","#97b85f"]),ASPHALT=paint("#4d5058",["#44474e","#5b5e66","#6b6d73"]),PAVE=paint("#c9b49a",["#bda78d","#d6c3aa"],"#94816b");
function surface(img,geo,y,rx,ry){const t=new T.CanvasTexture(img);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;const m=new T.Mesh(geo,new T.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;m.position.y=y;scene.add(m);return m}
const strip=(img,w,len,x,z,y)=>{const m=surface(img,new T.PlaneGeometry(w,len),y,w/2,len/2);m.position.x=x;m.position.z=z;return m};
surface(GRASS,new T.CircleGeometry(30,64),.03,20,20);strip(GRASS,27,58,0,-55,.028);
strip(ASPHALT,11,109,0,-25,.045);
for(const k of[-1,1]){strip(PAVE,2.2,109,k*6.6,-25,.055);box(.25,.16,109,"#d9d6ce",k*5.55,.08,-25);box(.14,.02,109,"#eeeeee",k*5.1,.06,-25)}
for(let z=-78;z<28;z+=4)box(.22,.02,2,"#ffd21f",0,.065,z);
/* footpaths from the pavement to every door: [door x, door z] */
for(const[x,z]of[[-21,.84],[20.2,2.5],[-17.6,11.8],[8.6,20.6],[15,-15],[-17,-15]]){const k=x<0?-1:1,len=Math.abs(x-k*7.6);if(len>.3){const m=strip(PAVE,len,2,k*(7.6+len/2),z,.05);m.material.map.repeat.set(len/2,1)}}
const TOWNTREES=[[-11,-22],[11,-22],[-12,-4],[12,-4],[-17,9],[17,8],[-10,17],[15,20],[-17,-6],[19,-6],[-9,26],[23,11]];
for(const[x,z]of TOWNTREES){cyl(.22,.32,2.4,"#7b553a",x,1.2,z);for(const[a,b,c,r]of[[0,3.3,0,1.3],[.7,2.9,.2,.8],[-.6,3,-.3,.9]])ball(r,r>1?"#4f9a52":"#438a4a",x+a,b,z+c);
 for(let i=0;i<6;i++)ball(.09,i%2?"#ffe066":"#f2769b",x+Math.cos(i)*.85,.14,z+Math.sin(i)*.85)}
for(const z of[-22,-8,7,16])for(const x of[-8,8]){cyl(.07,.1,3.2,"#3a3f55",x,1.6,z);ball(.22,"#ffe9a0",x,3.3,z)}
for(const[x,z]of[[-23,5],[-22,-4],[22,7],[22,-2],[-19,18],[-23,10],[13,25],[7,25],[16,-20],[-16,-20]])for(let i=0;i<3;i++)ball(.45-i*.07,"#3f8a57",x+i*.45,.3,z+(i%2)*.3);
function house(x,z,col,ry=0,par=scene){const g=group(x,0,z,par);g.rotation.y=ry;box(5,3.4,4,col,0,1.7,0,g);const r=cone(4,2.4,"#7a3d55",0,4.6,0,g,4);r.rotation.y=Math.PI/4;box(1,1.8,.1,"#4a3550",0,.9,2.03,g);for(const s of[-1.6,1.6])box(.9,.9,.1,"#fff3b0",s,2,2.03,g);return g}
const HOMES=[[-25,1,"#fbe0b5"],[24,3,"#bfe3d0"],[-21,14,"#c9d4f5"],[10,24,"#f6c5cf"]];for(const[x,z,c]of HOMES)house(x,z,c,Math.atan2(-x,-z));
/* mountain */
const mount=group(0,0,-42),yarnBall=group(0,0,0,mount);ball(.985,"#a82a5c",0,0,0,yarnBall);
/* wound yarn: bands of thin twisted strands lying side by side. One instanced ring keeps it to a single draw call */
{const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,64,64);
 g.strokeStyle="rgba(90,0,40,.28)";g.lineWidth=5;for(let x=-64;x<128;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x+32,64);g.stroke()}
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(90,1);tex.anisotropy=4;
 const B=24,N=9,rings=new T.InstancedMesh(new T.TorusGeometry(1,.013,6,96),new T.MeshLambertMaterial({map:tex,emissive:"#451027"}),B*N),o=new T.Object3D(),col=new T.Color(),Z=new T.Vector3(0,0,1),
  SHADES=["#d9487f","#c4356f","#e8739f","#b92f68","#e05a8d"];
 for(let i=0;i<B;i++){const y=1-(i+.5)*2/B,a=i*2.39996,q=Math.sqrt(1-y*y),n=new T.Vector3(q*Math.cos(a),y,q*Math.sin(a)),shift=((i*7)%11-5)*.035;
  for(let j=0;j<N;j++){const h=shift+(j-(N-1)/2)*.025,s=Math.sqrt(1-h*h)*(1+((i*5)%B)*.0007);
   o.quaternion.setFromUnitVectors(Z,n);o.position.copy(n).multiplyScalar(h);o.scale.set(s,s,1);o.updateMatrix();rings.setMatrixAt(i*N+j,o.matrix);
   rings.setColorAt(i*N+j,col.set(SHADES[(i+(j%3===0?1:0))%5]))}}
 yarnBall.add(rings)}
let mr=14.5;
for(const c of["#c4356f","#e8739f","#a82a5c"]){M(c).emissive=new T.Color(c);M(c).emissiveIntensity=.28}
/* ---------- clothes ---------- */
const KINDS=["shirt","pants","sweater","sock","hat","scarf"],ART={shirt:"a shirt",pants:"a pair of pants",sweater:"a sweater",sock:"a pair of socks",hat:"a woolly hat",scarf:"a scarf"};
const COL={shirt:["#2f86d6","#1f5f9c"],pants:["#6a55b8","#493a85"],sweater:["#d6456f","#9c2c4e"],sock:["#f2a81d","#b87a0a"],hat:["#2a9d78","#1c6e54"],scarf:["#e4572e","#a83a1b"]};
function flat(pts,col,par,x=0,y=0){const sh=new T.Shape();pts.forEach((q,i)=>i?sh.lineTo(q[0],q[1]):sh.moveTo(q[0],q[1]));
 const geo=new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,bevelSegments:2});geo.translate(0,0,-.06);return mesh(geo,col,x,y,0,par)}
/* every piece is about 1 unit tall, so callers only choose a scale */
function garment(kind,par){const g=group(0,0,0,par),[c,d]=COL[kind],trim=(w,h,x,y)=>box(w,h,.2,d,x,y,0,g);
 if(kind==="shirt"){flat([[-.3,-.5],[.3,-.5],[.3,.14],[.42,.08],[.56,.3],[.3,.5],[.13,.5],[0,.38],[-.13,.5],[-.3,.5],[-.56,.3],[-.42,.08],[-.3,.14]],c,g);trim(.6,.06,0,-.47);for(const y of[.22,.04,-.14,-.32])ball(.028,"#ffffff",0,y,.1,g)}
 if(kind==="pants"){flat([[-.34,.5],[.34,.5],[.4,-.5],[.11,-.5],[0,.08],[-.11,-.5],[-.4,-.5]],c,g);trim(.68,.11,0,.45);trim(.28,.07,-.255,-.47);trim(.28,.07,.255,-.47)}
 if(kind==="sweater"){flat([[-.28,-.5],[.28,-.5],[.3,.18],[.43,-.34],[.6,-.3],[.45,.42],[.18,.5],[-.18,.5],[-.45,.42],[-.6,-.3],[-.43,-.34],[-.3,.18]],c,g);trim(.58,.1,0,-.45);trim(.34,.09,0,.5);for(const y of[.14,-.08])trim(.54,.05,0,y)}
 if(kind==="sock")for(const x of[-.27,.23]){flat([[-.14,.5],[.12,.5],[.12,-.14],[.34,-.3],[.26,-.5],[0,-.46],[-.14,-.26]],c,g,x);trim(.3,.12,x-.01,.44)}
 if(kind==="hat"){flat([[-.44,-.34],[.44,-.34],[.4,.02],[.24,.26],[0,.34],[-.24,.26],[-.4,.02]],c,g);trim(.96,.18,0,-.34);ball(.13,"#ffffff",0,.42,0,g)}
 if(kind==="scarf"){flat([[-.17,-.5],[.17,-.5],[.17,.5],[-.17,.5]],c,g);for(const y of[-.34,-.2,.2,.34])trim(.36,.07,0,y);for(let i=-2;i<=2;i++)box(.03,.14,.05,d,i*.07,-.57,0,g)}
 return g}
/* piece code = kind + 6 x colour. Colour 0 is the pink of the huge yarn */
const DYES=[["#e8739f","#c4356f"],["#4a90e2","#2b5fa8"],["#f4c430","#c99a10"],["#4caf6e","#2f7d4a"],["#9b6bd3","#6c42a3"]];
function dye(g,k,c){g.traverse(m=>{if(!m.isMesh)return;if(m.userData.role===undefined)m.userData.role=m.material===M(COL[KINDS[k]][0])?0:m.material===M(COL[KINDS[k]][1])?1:-1;if(m.userData.role>=0)m.material=M(DYES[c][m.userData.role])})}
/* one of each kind, show() picks which is visible */
function wardrobe(par,size){const root=group(0,0,0,par),all=KINDS.map(k=>{const g=garment(k,root);g.scale.setScalar(size);return g});return{root,show(i){all.forEach((g,n)=>g.visible=n===i%6);dye(all[i%6],i%6,Math.floor(i/6)%5)}}}
/* stations */
const signs=[];function sign(text,x,y,z,p=scene){const c=document.createElement("canvas");c.width=512;c.height=128;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,512,128);g.fillStyle="#252a4a";g.font="800 62px Nunito,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(text,256,66);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));s.scale.set(2.8,.7,1);s.position.set(x,y,z);p.add(s);signs.push(s);return s}
