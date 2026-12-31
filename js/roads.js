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
