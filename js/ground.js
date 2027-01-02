/* the ground under every character: height of each surface, contact shadows and footfalls */
function groundAt(x,z){const r=Math.hypot(x,z),a=Math.atan2(x,z),ax=Math.abs(x);
 if(Math.abs(r-pathR(a))<=.9)return .06;
 if(z<-18.5&&z>-79.5){if(Math.abs(ax-5.55)<.125)return .16;if(ax<5.5)return .045;if(ax<7.7)return .055}
 return r<pathR(a)?.053:.028}
const FOOT_SHADE=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),f=g.createRadialGradient(32,32,2,32,32,31);f.addColorStop(0,"rgba(0,0,0,.42)");f.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=f;g.fillRect(0,0,64,64);
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})})();
function shadow(par,w,len){const m=new T.Mesh(new T.PlaneGeometry(w,len),FOOT_SHADE);m.rotation.x=-Math.PI/2;m.position.y=.006;par.add(m);return m}
const catShade=shadow(scene,.55,.85);
/* the shadow that sits the great ball on the road; the loop sizes it */
const ballShade=shadow(scene,1,1);ballShade.position.set(0,.085,-42);
/* runs after everything has moved, just before drawing */
function groundTick(){
 for(const f of FOLK){const g=f.g;if(g.parent!==scene)continue;
  if(!f.shade&&!g.userData.sit)f.shade=shadow(g,.8,.8);
  /* anyone in mid jump is left alone */
  if(!g.userData.sit&&g.position.y<.1)g.position.y=groundAt(g.position.x,g.position.z)}
 for(const r of riders){const p=r.g.position;p.y=groundAt(p.x,p.z);r.shade=r.shade||shadow(r.g,.6,1.7)}
 /* the mayor and the standing tailor are posed by their own code; their soles are 13 mm under their origin */
 mayor.root.position.y=groundAt(...MAYOR_AT)+.013;
 const seat=FOLK.find(f=>f.g.parent&&f.g.parent.userData.need==="tailor");if(seat){const q=seat.g.parent.position;q.y=groundAt(q.x,q.z)}
 catShade.visible=cat.visible;if(!cat.visible){trail.position.y=0;return}
 const c=cat.position,y=groundAt(c.x,c.z);
 catShade.position.set(c.x,y+.006,c.z);catShade.rotation.z=cat.rotation.y;
 /* the cat code sets these afresh every frame, so adding to them does not build up */
 c.y+=y+.006;catBall.position.y+=y;trail.position.y=groundAt(catBall.position.x,catBall.position.z)}
let lastStep=0;
function footfall(){const n=Math.floor(gait.ph/Math.PI+.5);if(n===lastStep)return;lastStep=n;if(gait.a>.3)sfx(groundAt(me.x,me.z)>.03?"step":"tread")}
