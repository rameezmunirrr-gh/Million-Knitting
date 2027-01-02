/* ---------- grass, flowers, trees, rocks and hills. Shapes are built once and repeated, so thousands stay cheap ---------- */
const wind={value:0},gale={value:0}; /* gale: 0 in play, up to 1 in the intro */
/* the same "random" numbers every time, so the town looks the same on each visit */
let seed=7;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*(seed/2147483647)};
/* a material that bends in the wind, more the higher up */
function breezy(amount,from){const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:"#111a0c"});
 m.onBeforeCompile=s=>{s.uniforms.wind=wind;s.uniforms.gale=gale;s.vertexShader="uniform float wind,gale;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 float gust=sin(wind*1.7+instanceMatrix[3][0]*.35+instanceMatrix[3][2]*.22)+.4*sin(wind*3.9+instanceMatrix[3][0]);
 gust=gust*(1.+gale*2.5)+gale*3.;float lift=max(position.y-${from.toFixed(2)},0.);transformed.x+=gust*lift*${amount.toFixed(3)};transformed.z+=gust*lift*${(amount*.6).toFixed(3)};`)};
 m.customProgramCacheKey=()=>"wind"+amount+"/"+from;return m}
/* joins coloured pieces into one shape. shade darkens the lower side of each piece */
function blend(list){const pos=[],nor=[],col=[],c=new T.Color();
 for(const[geo,colour,shade=0]of list){const g=geo.index?geo.toNonIndexed():geo;g.computeBoundingBox();const{min,max}=g.boundingBox,p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){c.set(colour).multiplyScalar(1-shade*(1-(p.getY(i)-min.y)/(max.y-min.y||1)));pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));col.push(c.r,c.g,c.b)}}
 const out=new T.BufferGeometry();for(const[k,v]of[["position",pos],["normal",nor],["color",col]])out.setAttribute(k,new T.Float32BufferAttribute(v,3));return out}
/* places: [x, z, size, turn, tint] */
function scatter(geo,mat,places,y=.03){const m=new T.InstancedMesh(geo,mat,places.length),o=new T.Object3D(),c=new T.Color();m.frustumCulled=false;
 places.forEach(([x,z,s=1,ry=0,tint="#ffffff"],i)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(tint))});scene.add(m);return m}
/* a lumpy ball with flat faces */
function lump(r,x,y,z,rough=.22){const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position,seen={};
 for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();seen[k]=seen[k]||1+rnd(-rough,rough);p.setXYZ(i,p.getX(i)*seen[k]+x,p.getY(i)*seen[k]+y,p.getZ(i)*seen[k]+z)}g.computeVertexNormals();return g}
/* a tapered limb from a to b */
function limb(a,b,r1,r2){const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),g=new T.CylinderGeometry(r2,r1,d.length(),7,1,true);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize())));g.translate(A.x+d.x/2,A.y+d.y/2,A.z+d.z/2);return g}
/* small pointed leaves sticking out of a crown, which break up its round outline */
/* trees far away are built with few leaves */
let detail=1;
function leaves(list,cx,cy,cz,r,n,colours,size){n=Math.round(n*detail);for(let i=0;i<n;i++){const y=rnd(-.8,1),a=rnd(0,6.283),q=Math.sqrt(1-y*y),g=new T.ConeGeometry(size*.55,size*1.5,3,1);g.rotateX(rnd(-1.2,1.2));g.rotateZ(rnd(-1.2,1.2));g.translate(cx+Math.cos(a)*q*r,cy+y*r*.85,cz+Math.sin(a)*q*r);list.push([g,colours[i%colours.length]])}}
function crown(list,blobs,colours,leaf=.17){blobs.forEach(([x,y,z,r],i)=>{list.push([lump(r,x,y,z),colours[i%colours.length],.38]);leaves(list,x,y,z,r*1.02,Math.round(r*34),colours,leaf)})}
function oak(fruit){const t=[[limb([0,0,0],[0,2.1,0],.3,.19),"#7a5236",.3]];
 for(let i=0;i<5;i++){const a=i*1.257;t.push([limb([0,0,0],[Math.cos(a)*.55,-.02,Math.sin(a)*.55],.14,.03).translate(0,.14,0),"#6b472f"])}
 const blobs=[[0,3.55,0,1.15],[.95,3,.2,.82],[-.9,3.05,-.25,.88],[.15,2.95,.95,.72],[-.2,3.1,-.95,.7],[.35,4.35,-.2,.72]];
 for(const[x,y,z]of blobs.slice(1,5))t.push([limb([0,1.75,0],[x*.85,y-.25,z*.85],.13,.06),"#7a5236"]);
 crown(t,blobs,["#4f9a47","#5fac4e","#428a40","#6db955"]);
 if(fruit)for(let i=0;i<22;i++){const b=blobs[i%5],a=rnd(0,6.28),y=rnd(-.6,.3),q=Math.sqrt(1-y*y);t.push([lump(.1,b[0]+Math.cos(a)*q*b[3]*1.08,b[1]+y*b[3],b[2]+Math.sin(a)*q*b[3]*1.08,0),"#d8392f"])}
 return blend(t)}
function birch(){const t=[[limb([0,0,0],[.08,3.4,0],.17,.08),"#e9e6da",.15]];for(let i=0;i<9;i++){const y=.35+i*.3,a=i*2.4;const g=new T.BoxGeometry(.14,.045,.05);g.rotateY(-a+1.5708);g.translate(Math.cos(a)*(.165-i*.008)+y*.02,y,Math.sin(a)*(.165-i*.008));t.push([g,"#3d3a36"])}
 const blobs=[[.1,4.3,0,.72],[.45,3.55,.25,.55],[-.4,3.45,-.2,.6],[-.15,3.95,.35,.52],[.2,4.95,-.1,.45]];for(const[x,y,z]of blobs.slice(1,3))t.push([limb([.05,2.5,0],[x,y-.2,z],.06,.03),"#e9e6da"]);
 crown(t,blobs,["#8fc04f","#a7cf58","#7fb045"],.13);return blend(t)}
function pine(){const t=[[limb([0,0,0],[0,1.6,0],.24,.15),"#6b472f",.3]];
 [[1.55,1.5,1.7],[1.3,2.3,1.55],[1.05,3.05,1.4],[.78,3.75,1.25],[.5,4.4,1.1]].forEach(([r,y,h],i)=>{const g=new T.ConeGeometry(r,h,14,1),p=g.attributes.position;
  for(let j=0;j<p.count;j++)if(p.getY(j)<0){const a=Math.atan2(p.getZ(j),p.getX(j)),k=Math.round(a/6.2832*14),s=k%2?.74:1.1;p.setXYZ(j,p.getX(j)*s,p.getY(j)+(k%2?.22:-.06),p.getZ(j)*s)}
  const flat=g.toNonIndexed();flat.computeVertexNormals();flat.rotateY(i*.5);flat.translate(0,y,0);t.push([flat,i%2?"#35784a":"#2f6d43",.35])});return blend(t)}
const TREE_MAT=breezy(.011,1.6),KINDS_OF_TREE=[oak(),birch(),pine(),oak(true)];
/* trees inside the town keep their old places */
KINDS_OF_TREE.forEach((g,k)=>scatter(g,TREE_MAT,TOWNTREES.map(([x,z],i)=>[x,z,[1,1.12,.95,1.05][i%4],i*2.1,"#ffffff",[0,1,3,0,2,1,3,0,1,0,2,3][i]]).filter(t=>t[5]===k).map(t=>t.slice(0,5))));
/* forest beyond the wall, thinning towards the hills */
detail=.12;const FAR_TREES=[oak(),birch(),pine(),oak()];detail=1;
const hills=(x,z)=>{const d=Math.hypot(x,z),t=Math.max(0,Math.min(1,(d-60)/50)),road=z<0?Math.max(0,Math.min(1,(Math.abs(x)-18)/22)):1;
 return t*t*(3-2*t)*road*(9+6*Math.sin(x*.045+1)*Math.cos(z*.037)+4*Math.sin((x+z)*.021))};
{const far=[[],[],[],[]],rocks=[],tints=["#ffffff","#d9f0c8","#fff3c4","#c8e6d0"];
 for(let i=0;i<620;i++){const a=i*2.39996,d=32.5+rnd(0,1)**1.3*75,x=Math.cos(a)*d,z=Math.sin(a)*d;if(z<0&&Math.abs(x)<17)continue;
  if(i%9===4){rocks.push([x,z,rnd(.6,1.7),rnd(0,6)]);continue}
  far[i%7<4?2:i%7===4?1:0].push([x,z,rnd(.75,1.35),rnd(0,6),tints[i%4]])}
 /* planted in eight slices round the town, so that the slices behind you are not drawn */
 far.forEach((all,k)=>{for(let w=0;w<8;w++){const list=all.filter(([x,z])=>(Math.floor((Math.atan2(z,x)/6.28319+1)*8)%8)===w);if(!list.length)continue;
  const geo=new T.BufferGeometry();for(const n in FAR_TREES[k].attributes)geo.setAttribute(n,FAR_TREES[k].attributes[n]);
  const byHeight=new T.InstancedMesh(geo,TREE_MAT,list.length),o=new T.Object3D(),c=new T.Color(),around=new T.Box3();
  list.forEach(([x,z,s,ry,tint],i)=>{o.position.set(x,hills(x,z),z);o.rotation.y=ry;o.scale.setScalar(s);o.updateMatrix();byHeight.setMatrixAt(i,o.matrix);byHeight.setColorAt(i,c.set(tint));around.expandByPoint(o.position)});
  /* the engine culls by the shape's sphere, so it is stretched over the whole slice */
  geo.boundingSphere=around.getBoundingSphere(new T.Sphere());geo.boundingSphere.radius+=9;scene.add(byHeight)}});
 const rock=blend([[lump(1,0,.3,0,.3),"#98928a",.35],[lump(.55,.9,.15,.3,.3),"#857f79",.3]]);
 const rm=new T.InstancedMesh(rock,new T.MeshLambertMaterial({vertexColors:true}),rocks.length),o=new T.Object3D();rm.frustumCulled=false;rocks.forEach(([x,z,s,ry],i)=>{o.position.set(x,hills(x,z),z);o.rotation.y=ry;o.scale.setScalar(s);o.updateMatrix();rm.setMatrixAt(i,o.matrix)});scene.add(rm)}
/* the ground: one sheet with light and dark patches, flat in town and rising into hills far away */
{const g=new T.PlaneGeometry(420,420,150,150);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=[],c=new T.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=hills(x,z);p.setY(i,y);const n=Math.sin(x*.21+Math.sin(z*.13)*2)*Math.cos(z*.17+Math.sin(x*.09)*2);
  c.set("#ffffff").lerp(new T.Color(n>0?"#f0f5a8":"#9fcf9a"),Math.min(1,Math.abs(n))*.8);if(y>4)c.lerp(new T.Color("#9ec3b0"),Math.min(.7,(y-4)/14));col.push(c.r,c.g,c.b)}
 g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const t=new T.CanvasTexture(GRASS);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(105,105);t.anisotropy=4;const m=new T.Mesh(g,new T.MeshLambertMaterial({map:t,vertexColors:true}));m.position.y=.028;scene.add(m)}
/* is this spot free lawn? Not road, path, building, bench or cycle lane */
const lawn=(x,z)=>Math.hypot(x,z)>pathR(Math.atan2(x,z))+1.2&&!(Math.abs(x)<8&&z<30&&z>-80)&&!(Math.abs(Math.abs(x)-30.3)<.9&&z>-85)&&!(z>=0&&Math.abs(Math.hypot(x,z)-30.3)<.9)&&!(z<0&&Math.abs(Math.abs(x)-13.7)<.8&&z<-27)&&!(x>6.7&&x<9.6&&z>-25&&z<21)
 &&!HOMES.some(([a,b])=>Math.hypot(x-a,z-b)<3.3)&&!ROOMS.some(([a,b])=>Math.abs(x-a)<4.8&&Math.abs(z-b)<4.6)
 &&![[-21,.84],[20.2,2.5],[-17.6,11.8],[8.6,20.6],[15,-15],[-17,-15]].some(([a,b])=>Math.abs(z-b)<1.25&&x*a>0&&Math.abs(x)<Math.abs(a)+.3)
 &&!(x<-8.4&&x>-10&&[3.6,14.5,-11.8].some(b=>Math.abs(z-b)<1.3))&&!(x>10&&x<11.4&&Math.abs(z-12)<1.3);
const spot=(rmax)=>{for(;;){const a=rnd(0,6.283),d=Math.sqrt(rnd())*rmax,x=Math.cos(a)*d,z=Math.sin(a)*d;if(lawn(x,z))return[x,z]}};
{const blades=[];for(let i=0;i<7;i++){const a=i*.9,h=rnd(.12,.27),lean=rnd(.03,.11),cx=Math.cos(a)*.09,cz=Math.sin(a)*.09,g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute([cx-Math.sin(a)*.028,0,cz+Math.cos(a)*.028,cx+Math.sin(a)*.028,0,cz-Math.cos(a)*.028,cx+Math.cos(a)*lean,h,cz+Math.sin(a)*lean],3));g.setAttribute("normal",new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));
  blades.push([g,i%2?"#90c65c":"#7ab24e",.18])}
 const tints=["#ffffff","#e8ffd0","#fff6b8","#cfe8c4"];
 scatter(blend(blades),breezy(.28,0),Array.from({length:6500},(_,i)=>{const[x,z]=spot(i<5000?29:50);/* the cat has flattened the grass where it plays */return[x,z,rnd(.5,1.05)*(Math.hypot(x-22,z+9.6)<1.7?.3:1),rnd(0,6),tints[i%4]]}));
 /* flowers grow in little groups */
 for(const petal of["#ffffff","#ffd83d","#ff7fae","#b58cf0"]){const parts=[[limb([0,0,0],[0,.24,0],.012,.01),"#5a9140"]];for(let i=0;i<5;i++){const a=i*1.257,g=new T.SphereGeometry(.045,6,4);g.scale(1,.35,.65);g.rotateY(-a);g.translate(Math.cos(a)*.048,.25,Math.sin(a)*.048);parts.push([g,petal])}parts.push([lump(.032,0,.265,0,0),petal==="#ffd83d"?"#c9781f":"#ffd21f"]);
  const places=[];for(let k=0;k<22;k++){const[x,z]=spot(29);for(let i=0;i<7;i++){const a=x+rnd(-.7,.7),b=z+rnd(-.7,.7);if(lawn(a,b))places.push([a,b,rnd(.8,1.3),rnd(0,6)])}}scatter(blend(parts),breezy(.18,0),places)}
 const bush=[];for(const[x,y,z,r]of[[0,.34,0,.45],[.42,.26,.2,.33],[-.4,.25,.1,.32],[.05,.22,-.36,.3]]){bush.push([lump(r,x,y,z),"#3f8a4c",.4]);leaves(bush,x,y,z,r,14,["#4f9e55","#357c45"],.09)}
 scatter(blend(bush),breezy(.02,.2),[[-23,5],[-23.8,-4],[22,7],[22,-2],[-19,18],[-23,10],[13,25],[7,25],[16,-20],[-16,-20]].map(([x,z],i)=>[x+.4,z,1.15,i*1.7]))}
