/* the main character (KaosVS model), her hoodie colours and the wardrobe. Load after reveal.js */
const DRESSES=[["pink hoodie","#ffffff","#f6d9d3"],["sky hoodie","#a9d4ff","#a8c4ee"],["mint hoodie","#b4f0cd","#aad6bb"],["sunny hoodie","#ffe38a","#f4cf78"],["lilac hoodie","#d9bfff","#c9ade0"],["cherry hoodie","#ff8f9d","#e8808c"]];
OUTFITS.splice(0,OUTFITS.length,...DRESSES.map(d=>[d[0],d[2]]));
let girl;
function buildGirl(){const n0=FOLK.length,g=group(),body=group(0,0,0,g),bin=Uint8Array.from(atob(GIRL.fbx),c=>c.charCodeAt(0)),o=new T.FBXLoader().parse(bin.buffer,""),L=new T.TextureLoader(),tx={},bones={},faces=[];
 for(const k in GIRL.tex)tx[k]=L.load(GIRL.tex[k]);
 let top;o.traverse(m=>{if(m.isBone&&!bones[m.name])bones[m.name]=m;if(!m.isMesh)return;
  const map=m.name==="Hair"?tx.Hair:/Socks|Sweatshirt|Shoes/.test(m.name)?tx.Clothes:tx.Body;
  m.geometry.clearGroups();m.material=new T.MeshBasicMaterial({map,color:"#f4eeee",skinning:!!m.isSkinnedMesh,morphTargets:!!m.morphTargetInfluences,side:T.DoubleSide});m.frustumCulled=false;
  if(m.name==="Sweatshirt")top=m.material;if(m.morphTargetInfluences)faces.push(m)});
 const box3=new T.Box3().setFromObject(o),k=1.35/(box3.max.y-box3.min.y);o.scale.multiplyScalar(k);o.position.y=-box3.min.y*k;body.add(o);
 /* stand-in joints: the game's animation moves these, and they are copied to the skeleton */
 const d=()=>new T.Group(),head=d(),legs=[0,1].map(()=>({hip:d(),knee:d()})),arms=[-1,1].map(s=>({sh:d(),el:d(),k:s}));
 g.updateMatrixWorld(true);const rest=new Map();
 const find=re=>bones[Object.keys(bones).find(n=>re.test(n))];
 /* turn a bone by q, given in the character's own axes */
 const set=(b,q)=>{if(!b)return;let r=rest.get(b);if(!r){const p=b.parent.getWorldQuaternion(new T.Quaternion());r={p,q:b.quaternion.clone()};rest.set(b,r)}
  b.quaternion.copy(r.p).invert().multiply(q).multiply(r.p).multiply(r.q)};
 const E=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
 const rig={arm:["R","L"].map(s=>find(new RegExp("^upper_?arm\\.?"+s,"i"))),fore:["R","L"].map(s=>find(new RegExp("^fore_?arm\\.?"+s,"i"))),
  thigh:["R","L"].map(s=>find(new RegExp("^thigh\\.?"+s,"i"))),shin:["R","L"].map(s=>find(new RegExp("^shin\\.?"+s,"i"))),head:find(/^head|^spine0?0?6$/i)||find(/neck/i)};
 for(const b of Object.values(rig).flat())set(b,E(0,0,0));
 /* the model's mouth shapes barely show, so a drawn mouth is pinned to the head where shape "A" moves the face */
 const paint=draw=>{const c=document.createElement("canvas");c.width=c.height=64;draw(c.getContext("2d"));return new T.CanvasTexture(c)},
  lips=(x,path)=>{x.fillStyle="#8e2f45";x.strokeStyle="#5e1c2c";x.lineWidth=4;x.beginPath();path();x.closePath();x.fill();x.stroke();x.save();x.clip();x.fillStyle="#f08a98";x.beginPath();x.ellipse(32,54,17,11,0,0,7);x.fill();x.restore()};
 const MOUTHS={o:paint(x=>lips(x,()=>x.ellipse(32,32,16,24,0,0,7))),smile:paint(x=>lips(x,()=>{x.moveTo(6,18);x.lineTo(58,18);x.bezierCurveTo(52,66,12,66,6,18)}))};
 const mouth=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,map:MOUTHS.o}));mouth.visible=false;
 /* the "A" shape moves nothing, so find the eyes by what blinking moves and put the mouth below them */
 for(const m of faces){const i=m.morphTargetDictionary["Eye L"],j=m.morphTargetDictionary["Eye R"],p=m.geometry.attributes.position;if(i===undefined||j===undefined)continue;
  const sum=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3();let n=0;g.updateMatrixWorld(true);
  for(const k of[i,j]){const q=m.geometry.morphAttributes.position[k];for(let l=0;l<p.count;l++){w.fromBufferAttribute(q,l);if(!m.geometry.morphTargetsRelative)w.sub(v.fromBufferAttribute(p,l));const d=w.length();if(d>1e-5){sum.addScaledVector(v.fromBufferAttribute(p,l).applyMatrix4(m.matrixWorld),d);n+=d}}}
  if(!n)continue;sum.divideScalar(n);const y=sum.y-.085,hit=new T.Raycaster(new T.Vector3(0,y,2),new T.Vector3(0,0,-1)).intersectObject(m)[0];
  mouth.position.set(0,y,(hit?hit.point.z:sum.z)+.008);g.add(mouth);if(rig.head)rig.head.attach(mouth)}
 const size=mouth.scale.clone();
 const pose=()=>{const want=g.userData.mouth;mouth.visible=!!want;if(want){mouth.material.map=MOUTHS[want];const s=want==="o"?[.04,.052]:[.075,.055];mouth.scale.set(size.x*s[0],size.y*s[1],1)}arms.forEach((a,i)=>{const down=E(0,0,-a.k*.85);set(rig.arm[i],E(a.sh.rotation.x,0,a.sh.rotation.z).multiply(down));set(rig.fore[i],down.clone().invert().multiply(E(a.el.rotation.x,0,0)).multiply(down))});
  legs.forEach((l,i)=>{set(rig.thigh[i],E(l.hip.rotation.x,0,0));set(rig.shin[i],E(l.knee.rotation.x,0,0))});set(rig.head,E(head.rotation.x,head.rotation.y,0));
  const blink=performance.now()%3800<130?1:0,wow=arms[0].sh.rotation.x<-1.2&&!S.done?1:0;
  for(const m of faces){const D=m.morphTargetDictionary,I=m.morphTargetInfluences;const F=g.userData.face;if(F){for(const n in D)I[D[n]]=F[m.name+":"+n]??F[n]??(blink&&/^Eye/.test(n)?1:0);continue}for(const n in D)I[D[n]]=0;for(const n of["Eye L","Eye R","Eyelash L","Eyelash R"])if(n in D)I[D[n]]=blink;if("O"in D)I[D.O]=wow}};
 g.updateMatrixWorld=function(f){pose();T.Group.prototype.updateMatrixWorld.call(this,f)};
 FOLK.length=n0;FOLK.push({g,body,head,legs,arms,x:0,z:0,ph:0,a:0});g.visible=false;return{g,top}}
function heroine(i){girl=girl||buildGirl();girl.top.color.set(DRESSES[i][1]).multiplyScalar(.96);return girl.g}
DRESSES.forEach((d,i)=>Object.defineProperty(HEROES,d[2],{get:()=>heroine(i)}));
wear=()=>{const d=DRESSES[(S.outfit||0)%DRESSES.length];M(SLEEVE).color.set(d[2]);M("#0b5f5c").color.set("#e8919c");if(girl)heroine((S.outfit||0)%DRESSES.length)};
/* wardrobe menu */
function portrait(i,yaw=.3){shot("needles");const{r,sc}=shooter,g=heroine(i),p=g.parent,_=g.traverse(c=>c.layers.set(0)),v=g.visible,pos=g.position.clone(),ry=g.rotation.y;
 sc.add(g);g.visible=true;g.position.set(0,0,0);g.rotation.y=yaw;const cam=new T.OrthographicCamera(-.75,.75,.75,-.75,.1,50);cam.position.set(0,.7,8);cam.lookAt(0,.7,0);
 r.render(sc,cam);const url=r.domElement.toDataURL();p.add(g);g.visible=v;g.position.copy(pos);g.rotation.y=ry;return url}
const robe=document.createElement("div");robe.className="p";robe.hidden=true;robe.style.cssText="left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,94vw);max-height:90%;overflow:auto;z-index:6;background:#fff;box-sizing:border-box";$("game").appendChild(robe);
const shutRobe=()=>{robe.hidden=true;playing=true};
function openRobe(){playing=false;mouseHeld=actHeld=false;for(const k in keys)keys[k]=false;document.pointerLockElement&&document.exitPointerLock();
 robe.innerHTML="<div style='display:flex;justify-content:space-between;margin-bottom:8px'><b>Wardrobe</b><button data-x>Close</button></div><div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px'>"+DRESSES.map((d,i)=>`<button data-i="${i}" style="background:${i===(S.outfit||0)?"#f8dbe7":"#eceef5"};color:var(--ink)"><img src="${portrait(i)}" alt="" style="width:100%"><br>${d[0][0].toUpperCase()+d[0].slice(1)}</button>`).join("")+"</div>";heroine((S.outfit||0)%DRESSES.length);robe.hidden=false}
robe.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.i){S.outfit=+b.dataset.i;wear();save();say(`You changed into your ${DRESSES[S.outfit][0]}.`)}shutRobe()};
addEventListener("keydown",e=>{if(e.code==="Escape"&&!robe.hidden)shutRobe()});
{const old=done;done=function(k,i){if(k==="change")openRobe();else old(k,i)}}
wear();
heroine((S.outfit||0)%DRESSES.length);
