/* ---------- the circular footpath and the truck's run (loads after upgrades.js) ---------- */
const PATH_R=21.3;
/* the path bends inward to pass in front of the two walk-in buildings */
function pathR(a){const d=Math.min(...[2.24,-2.24].map(c=>Math.abs(Math.atan2(Math.sin(a-c),Math.cos(a-c))))),k=Math.max(0,Math.min(1,(.55-d)/.43));return PATH_R-3.4*k*k*(3-2*k)}
const ringAt=(a,r=pathR(a))=>[Math.sin(a)*r,Math.cos(a)*r];
/* points along the footpath from angle a to angle b, the short way round */
function ringWay(a,b){const d=Math.atan2(Math.sin(b-a),Math.cos(b-a)),n=Math.max(1,Math.ceil(Math.abs(d)/.15));return Array.from({length:n+1},(_,i)=>ringAt(a+d*i/n))}
{const strip=(from,to,c,y)=>{const pos=[],idx=[],N=180;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2;for(const o of[from,to]){const[x,z]=ringAt(a,pathR(a)+o);pos.push(x,y,z)}if(i<N){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));m.receiveShadow=true;scene.add(m)};
 strip(-.75,.75,"#c9bda6",.056);for(const o of[-.82,.82])strip(o-.08,o+.08,"#8f8777",.06)}

/* the truck drives between the sewing table and the selling table: load, drive, unload, back up empty */
const TRUCK_R=15.5,FROM=-.31,TO=-1.19,TRUCK_SPEED=9,STOP=.6;
const lorry={a:FROM,state:"load",wait:STOP};
const cargo=group(0,0,0,truck);for(const[x,y,z]of[[-.7,1.07,-.3],[0,1.07,.35],[.65,1.07,-.25],[-.3,1.55,0],[.4,1.55,.2]])parcel(cargo,x,y,z,.62);
function placeTruck(){const[x,z]=ringAt(lorry.a,TRUCK_R);truck.position.set(x,0,z);
 /* the cab (local +x) points toward the selling table */
 truck.rotation.y=Math.atan2(-Math.sin(lorry.a),-Math.cos(lorry.a))}
/* someone just ahead, in the direction of travel */
function truckBlocked(dir){const[x,z]=ringAt(lorry.a,TRUCK_R),fx=Math.cos(lorry.a)*dir,fz=-Math.sin(lorry.a)*dir;
 return[me,...people.filter(p=>p.g.visible).map(p=>p.g.position)].some(q=>{const ax=q.x-x,az=q.z-z,ahead=ax*fx+az*fz;return ahead>.5&&ahead<3.8&&Math.abs(ax*fz-az*fx)<1.3})}
/* game logic: clothes leave the table when loaded and are paid for on arrival */
function truckStep(dt){if(!S.o.truck||S.done)return;S.lorry=S.lorry||0;
 if(lorry.state==="load"){if((lorry.wait-=dt)>0)return;const m=S.sewn;if(m<.001&&!S.lorry)return;S.sewn-=m;S.first+=m;S.lorry+=m;lorry.state="go"}
 else if(lorry.state==="unload"){if((lorry.wait-=dt)>0)return;lorry.state="back"}
 else{const dir=lorry.state==="go"?-1:1,end=dir<0?TO:FROM;if(truckBlocked(dir))return;
  lorry.a+=dir*TRUCK_SPEED/TRUCK_R*dt;
  if(dir<0?lorry.a<=end:lorry.a>=end){lorry.a=end;lorry.wait=STOP;
   if(dir<0){sell(S.lorry);S.lorry=0;autoSold=true;lorry.state="unload"}else lorry.state="load"}}}
function truckDraw(){cargo.visible=(S.lorry||0)>0;placeTruck()}
/* collision: two circles along the truck */
function truckBodies(){if(!truck.visible)return[];const c=Math.cos(truck.rotation.y),s=-Math.sin(truck.rotation.y),{x,z}=truck.position;return[-.4,1.4].map(k=>[x+c*k,z+s*k,0,0,1.05])}

/* ---------- ducking under the yarn thread from the ball to the reel ---------- */
/* 0 well clear of the thread, 1 right under it */
function underThread(x,z){if(!strand.visible||z>-11.7||z<strand.position.z-strand.scale.y/2)return 0;return Math.max(0,Math.min(1,(1.7-Math.abs(x))/1.1))}
let stoop=0;const worldAt=new T.Vector3();
/* runs after animate(), which resets every joint each frame */
function duckTick(dt){const ease=Math.min(1,dt*10);stoop+=(underThread(me.x,me.z)-stoop)*ease;
 for(const f of FOLK){const{x,z}=f.g.getWorldPosition(worldAt);f.duck=(f.duck||0)+(underThread(x,z)-(f.duck||0))*ease;const k=f.duck;if(k<.001)continue;
  const ride=f.g.userData.ride,lean=(ride?1.35-.32:1.25)*k,q=ride?0:.69*k,all=f.body.rotation.x+lean;
  /* bend at the waist: the hips stay over the feet while the chest tips forward */
  f.body.position.y+=.9*(Math.cos(f.body.rotation.x)-Math.cos(all))-(ride?.12:.2)*k;f.body.position.z-=.9*(Math.sin(all)-Math.sin(f.body.rotation.x));f.body.rotation.x=all;
  for(const l of f.legs){l.hip.rotation.x-=lean+q;l.knee.rotation.x+=2*q}
  for(const m of f.arms)m.sh.rotation.x-=lean*(ride?.8:.5);
  f.head.rotation.x-=.7*k}}

/* ---------- giving way: step off the footpath onto the inner grass, then back ---------- */
const SIDE=1.15;
/* is q close enough along the path to (x,z) that the two would touch? */
function meets(x,z,q,look){const r=Math.hypot(q.x,q.z),a=Math.atan2(x,z),b=Math.atan2(q.x,q.z);
 return Math.abs(r-pathR(b))<1.6&&Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)))*PATH_R<look}
/* strollers give way to customers and to earlier strollers, cyclists to everyone before them */
function giveWay(q,dt){const all=[...walkers,...riders],p=q.g.position,buyers=people.filter(c=>c.g.visible&&!queue.includes(c));
 const near=[...all.slice(0,all.indexOf(q)).map(o=>[o.g.position,o]),...buyers.map(c=>[c.g.position,c])]
  .some(([at,o])=>meets(p.x,p.z,at,1.2+.45*(q.speed+(o.speed||3))));
 q.off=(q.off||0)+((near?SIDE:0)-(q.off||0))*Math.min(1,dt*5);return q.off}
/* customers follow fixed routes, so only the drawn body steps aside when two of them pass */
function dodgeBuyers(dt){const out=people.filter(c=>c.g.visible&&!queue.includes(c));
 for(const c of people){const{x,z}=c.g.position,near=out.includes(c)&&out.slice(0,out.indexOf(c)).some(o=>meets(x,z,o.g.position,2.5));
  c.off=(c.off||0)+((near?SIDE:0)-(c.off||0))*Math.min(1,dt*5);if(c.off<.01)continue;
  const f=FOLK.find(f=>f.g===c.g),r=Math.hypot(x,z)||1,k=c.off/r/c.g.scale.x,vx=-x*k,vz=-z*k,cos=Math.cos(c.g.rotation.y),sin=Math.sin(c.g.rotation.y);
  f.body.position.x+=vx*cos-vz*sin;f.body.position.z+=vx*sin+vz*cos}}
