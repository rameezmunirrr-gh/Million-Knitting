/* ---------- keeping it smooth: draw only what can be seen, at a resolution the machine can manage ---------- */
let perfTick=()=>{};
{
/* Resolution. Every second the average frame time is checked: slow frames lower the resolution, a long smooth run raises it again */
const MIN=.75,MAX=Math.min(devicePixelRatio,1.5);
let ratio=MAX,ceiling=MAX,last=0,sum=0,count=0,smooth=0,raised=false;
function resolution(now){const gap=now-last;last=now;
 /* a long gap is a hidden tab or a pause, not a slow frame */
 if(gap>0&&gap<200){sum+=gap;count++}
 if(sum<1000||count<5)return;const avg=sum/count;sum=count=0;
 if(avg>21){smooth=0;if(ratio>MIN){/* if the last step up caused this, do not try that step again */if(raised)ceiling=ratio-.125;raised=false;R3.setPixelRatio(ratio=Math.max(MIN,ratio-.125))}}
 else if(avg<18&&++smooth>=6&&ratio<ceiling){smooth=0;raised=true;R3.setPixelRatio(ratio=Math.min(ceiling,ratio+.125))}}
/* Things too small on screen to make out are left undrawn, and so are people behind you. This uses camera layers, so the
   game's own show and hide settings are never touched. The camera only sees layer 0 */
const TINY=1.2;  /* radius on screen, in pixels */
const at=new T.Vector3(),size=new T.Vector3(),ball_=new T.Sphere(),view_=new T.Frustum(),mat=new T.Matrix4();
const away=new Set();
function tinyPart(o,pixels){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();
 const e=o.matrixWorld.elements,s=Math.sqrt(Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10]));
 at.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
 return g.boundingSphere.radius*s*pixels<TINY*at.distanceTo(cam.position)}
/* every object is set afresh, so something handed from one owner to another cannot stay hidden */
function sweep_(o,pixels,gone){gone=gone||away.has(o);
 if(o.isMesh||o.isSprite)o.layers.set(gone||!o.isSprite&&!o.isInstancedMesh&&!o.isSkinnedMesh&&tinyPart(o,pixels)?1:0);
 for(const c of o.children)sweep_(c,pixels,gone)}
const pixels=()=>$("game").clientHeight/2/Math.tan(cam.fov*Math.PI/360);
/* people are made of many parts, and their clothes are never culled by the engine, so each is checked as a whole */
function people_(){cam.updateMatrixWorld();view_.setFromProjectionMatrix(mat.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const roots=FOLK.map(f=>f.g);roots.push(mayor.root);
 for(const g of roots){g.getWorldPosition(ball_.center);ball_.center.y+=1.2;ball_.radius=2.2;
  const out=!view_.intersectsSphere(ball_);if(out===away.has(g))continue;
  if(out)away.add(g);else away.delete(g);sweep_(g,pixels(),false)}}
/* road markings never move, so each kind is joined into one shape */
for(const[type,colour]of[["RingGeometry","#f4f1ea"],["BoxGeometry","#ffd21f"],["BoxGeometry","#eeeeee"],["BoxGeometry","#d9d6ce"]]){const g=group();
 for(const m of[...scene.children])if(m.isMesh&&m.geometry.type===type&&m.material===M(colour)&&m.position.y<.1)g.add(m);merge(g)}
let n=0;
perfTick=now=>{resolution(now);if(rv||catCine||introCine){/* cut scenes move the camera about: draw everything */scene.traverse(o=>o.layers.set(0));away.clear();return}
 people_();if(n++%12===0)sweep_(scene,pixels(),false)};
R3.setPixelRatio(ratio)}
