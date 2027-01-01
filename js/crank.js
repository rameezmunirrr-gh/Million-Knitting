/* Winding the reel cart by hand. While you hold to pull, you step round to the handle and turn it.
   S.wound is how much of the pull is already on the spool (0 to 1), kept when you let go. Loads after links.js */
const cranking=()=>!!job&&job.kind==="pull"&&stands("reel")&&carrier()!=="reel";
/* where you stand: side on to the handle, so the grip runs across in front of you, turned a little to watch the spool */
const CRANK_AT={x:2.92,z:-12.04,yaw:-1.87,pitch:-.6},WALK_TIME=.45;
/* walks you there, round the cart and not through it. The winding starts once you arrive */
function crankTick(dt){if(!cranking())return;const j=job,{x,z}=CRANK_AT;vel.x=vel.z=0;
 if(!j.path){const path=[];
  if(me.z>-12.2){const side=me.z>-11||me.x>=x?Math.max(me.x,5):Math.min(me.x,2.2);path.push([side,Math.min(Math.max(me.z,-12.55),-9.6)],[side,-12.55])}
  path.push([x,-12.55],[x,z]);j.path=path;
  let len=0,px=me.x,pz=me.z;for(const[a,b]of path){len+=Math.hypot(a-px,b-pz);px=a;pz=b}j.speed=Math.max(4,len/WALK_TIME)}
 let step=j.speed*dt;
 while(j.path.length&&step>0){const[a,b]=j.path[0],d=Math.hypot(a-me.x,b-me.z);
  if(d<=step){me.x=a;me.z=b;step-=d;j.path.shift()}else{me.x+=(a-me.x)*step/d;me.z+=(b-me.z)*step/d;step=0}}
 const k=Math.min(1,dt*10),turn=Math.atan2(Math.sin(CRANK_AT.yaw-look.yaw),Math.cos(CRANK_AT.yaw-look.yaw));
 look.yaw+=turn*k;look.pitch+=(CRANK_AT.pitch-look.pitch)*k;
 j.ready=!j.path.length&&Math.abs(turn)<.15}
/* Holding the grip. HOLLOW is the middle of the space inside the curled fingers, in the hand's own frame, and ACROSS
   the line the grip takes through it; both were measured from the hand mesh at a curl of HOLD */
const HOLD=1.4,HOLLOW=new T.Vector3(.0018,-.0525,-.027),ACROSS=new T.Vector3(.997,0,.081).normalize();
/* how far along the grip each hand holds: the right one near the end, the left one further in */
const ALONG_GRIP=[.08,.245];
/* a point on the grip, as a hand sees it: hands turn with your body (not your head's tilt), and the left one is a mirror image */
function gripPoint(x,right){const v=gear_("reel").userData.crank.localToWorld(new T.Vector3(x,-.26,0)).sub(cam.position).applyAxisAngle(UPWARD_,-look.yaw);if(!right)v.x=-v.x;return v}
/* wraps a hand round the grip: the grip runs through the hollow of the fist, and the wrist points back to your shoulder */
function holdGrip(hand,right){gear_("reel").updateMatrixWorld(true);
 const i=right?0:1,at_=gripPoint(ALONG_GRIP[i],right),bar=gripPoint(.32,right).sub(gripPoint(0,right)).normalize(),
  back=ARM_ROOT.clone().sub(at_);
 /* thumbs point towards each other, as on a bar you push */
 if(bar.x<0)bar.negate();back.addScaledVector(bar,-back.dot(bar)).normalize();
 const q=hand.h.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(bar,new T.Vector3().crossVectors(back,bar),back));
 q.multiply(new T.Quaternion().setFromUnitVectors(ACROSS,new T.Vector3(1,0,0)));
 hand.h.position.copy(at_).sub(HOLLOW.clone().applyQuaternion(q));
 if(Math.abs(hand.bend-HOLD)>.004){hand.bend=HOLD;curl(hand.skin,HOLD)}
 reachArm(hand);
 /* so that letting go moves on smoothly from here */
 const{position:p,rotation:r}=hand.h;hand.cur=[p.x,p.y,p.z,r.x,r.y,r.z,HOLD]}
