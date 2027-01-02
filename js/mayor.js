/* The mayor: black tail coat, top hat, red sash and a pigeon on his left shoulder.
   Needs people.js and anime.js to build him, and rules.js to place him (the end of this file).
   Use: const mayor=makeMayor(parent); mayor.face("happy"); mayor.play("wave"); and mayor.tick(dt) every frame.
   He is taken out of FOLK, so animate() leaves him alone and tick() moves him. */
const MAYOR_FACES=["calm","happy","proud","worried","surprised","stern","wink"];
/* seconds each action lasts, and the face that goes with it */
const MAYOR_ACTS={wave:[3,"happy"],tip:[2.8,"proud"],bow:[2.8,"calm"],speech:[5,"proud"],point:[2.8,"stern"],clap:[3,"happy"],cheer:[3.5,"happy"],worry:[4,"worried"],feed:[4,"happy"]};
const PIGEON_ACTS={coo:1.8,peck:1.8,flap:1.6,hat:5};

/* the same face as manPaint(), with the eyes, brows and mouth drawn for each expression */
function mayorPaint(name,shut){const c=document.createElement("canvas");c.width=c.height=512;const g=c.getContext("2d"),skin="#e0a47e",brow="#77726b";g.fillStyle=skin;g.fillRect(0,0,512,512);
 const X=x=>(.5+x/.44)*512,Y=y=>(.5-y/.48)*512,el=(x,y,a,b,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
 const line=(pts,w,col)=>{g.lineCap="round";g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(pts[0],pts[1]);g.quadraticCurveTo(pts[2],pts[3],pts[4],pts[5]);g.stroke()};
 let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let i=0;i<1500;i++){const x=(rnd()-.5)*.22,y=-.16-rnd()*.075;el(X(x),Y(y),1,1,"rgba(90,80,75,.22)")}
 /* how far the eyes open, and how the inner and outer ends of the brows move */
 const open={surprised:1.45,proud:.6,stern:.7,worried:1.1}[name]||1,
  [inner,outer]={happy:[5,6],proud:[2,7],worried:[18,-4],surprised:[17,17],stern:[-13,4],wink:[4,6]}[name]||[0,0];
 for(const k of[-1,1]){const x=X(k*.062),y=Y(.012),closed=shut||name==="happy"||name==="wink"&&k>0;
  el(x,y-5,35,20,"rgba(150,85,65,.16)");
  if(closed)line([x-27,y+3,x,y+(shut?12:-15),x+27,y+3],5,"#3a221c");
  else{g.save();g.beginPath();g.moveTo(x-28,y);g.quadraticCurveTo(x,y-19*open,x+28,y-1);g.quadraticCurveTo(x,y+13*open,x-28,y);g.clip();g.fillStyle="#f4eeea";g.fillRect(x-30,y-30,60,60);
   const r=name==="surprised"?9.5:11.5;el(x,y-2,r,r,"#5a3418");el(x,y-2,5,5,"#120b08");el(x-4,y-6,3,3,"#fff");g.restore();
   line([x-29,y,x,y-20*open,x+30,y-2],4.5,"#3a221c")}
  line([x-22,y+9,x,y+17,x+23,y+6],2,"rgba(110,65,55,.55)");
  /* brows: k*-36 is the end by the nose */
  line([x-k*31,y-27-inner,x,y-42-(inner+outer)/2,x+k*36,y-31-outer],11,brow)}
 for(const k of[-1,1]){el(X(k*.022),Y(-.082),9,7,"rgba(150,75,60,.28)");el(X(k*.016),Y(-.087),5,2.5,"rgba(70,30,25,.6)")}
 if(name==="happy"||name==="wink")for(const k of[-1,1])el(X(k*.085),Y(-.065),30,17,"rgba(225,90,90,.28)");
 if(name==="worried")for(const[dy,w]of[[.098,.055],[.118,.04]])line([X(-w),Y(dy),X(0),Y(dy+.012),X(w),Y(dy)],2.5,"rgba(120,70,55,.6)");
 const L=X(-.05),R=X(.05),m=X(0);
 if(name==="surprised"){el(m,Y(-.142),21,25,"#b9675f");el(m,Y(-.142),13,17,"#4a1c1c")}
 else if(name==="happy"){g.fillStyle="#6e2b2b";g.beginPath();g.moveTo(L-4,Y(-.124));g.quadraticCurveTo(m,Y(-.134),R+4,Y(-.124));g.quadraticCurveTo(m,Y(-.182),L-4,Y(-.124));g.fill();line([L+10,Y(-.133),m,Y(-.141),R-10,Y(-.133)],8,"#fbf6f0")}
 else{const ends={proud:-.122,wink:-.122,worried:-.148,stern:-.14}[name]||-.131,mid={proud:-.146,wink:-.148,worried:-.124,stern:-.132}[name]||-.135;
  line([L,Y(ends),m,Y(mid),R,Y(ends)],11,"#b9675f");line([L,Y(ends),m,Y(mid),R,Y(ends)],3,"#6e332f")}
 const t=new T.CanvasTexture(c);t.anisotropy=4;return t}

function mayorPigeon(){const g=new T.Group(),body=group(0,.1,0,g),grey="#8f99ad",pale="#b9c1d1",dark="#4f586e";
 oval(.09,grey,0,0,-.01,.95,.9,1.45,body);oval(.072,pale,0,-.012,.045,1,1,1.1,body);
 const neck=group(0,.04,.08,body);oval(.045,"#4e8f80",0,.028,.008,1,1.35,1,neck);oval(.047,"#7a5f9e",0,.002,0,1.02,.7,1.02,neck);
 const head=group(0,.092,.022,neck);oval(.047,grey,0,0,0,1,1,1.08,head);
 const beak=mesh(new T.ConeGeometry(.015,.05,10),"#3b3f4a",0,-.008,.068,head);beak.rotation.x=1.5708;oval(.012,"#f2f2f2",0,.006,.048,1.1,.7,1,head);
 const lids=[];for(const k of[-1,1]){oval(.012,"#f28c28",k*.04,.01,.022,.5,1,1,head);oval(.0062,"#111111",k*.046,.01,.024,.5,1,1,head);lids.push(oval(.014,grey,k*.043,.01,.023,.55,1,1,head))}
 const wings=[-1,1].map(k=>{const w=group(k*.075,.035,.02,body);oval(.06,dark,k*.012,-.028,-.05,.32,.85,1.9,w);for(const z of[-.05,-.095])oval(.022,"#262b3a",k*.031,-.038,z,.25,1.3,.55,w);return{w,k}});
 const tail=group(0,-.005,-.12,body);box(.085,.018,.11,dark,0,0,-.04,tail);box(.09,.02,.025,"#262b3a",0,0,-.095,tail);
 for(const k of[-1,1]){rod(.006,.006,.06,"#e0707a",k*.03,.035,0,g);for(const a of[-.6,0,.6])rod(.004,.004,.03,"#e0707a",k*.03+Math.sin(a)*.014,.006,.012+Math.cos(a)*.008,g).rotation.set(1.5708,0,-a)}
 return{g,body,neck,head,wings,tail,lids}}

function makeMayor(parent=scene){
 const skin="#e0a47e",grey="#b9b6b0",black="#1b1b21",trim="#0e0e12",red="#c0392b",gold="#e5b53a",white="#f6f3ec";
 const n=FOLK.length,was=window.forceMan;window.forceMan=true;const root=person(black,parent),f=FOLK.pop();
 const{body,arms,legs}=f,head=f.head;
 /* give him his own skin, head and black trousers whatever place he has in the line */
 root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.material===M(SKINS[n%5]))o.material=M(skin)});
 body.children.filter(o=>o.isMesh&&!o.isSkinnedMesh&&o.material===M("#ffffff")).forEach(o=>o.visible=false);
 body.children.filter(o=>o.isSkinnedMesh).slice(-2).forEach(o=>o.material=cloth(black));
 head.clear();face(head,skin,grey,8);window.forceMan=was;
 const faceMesh=head.children[0],maps={};
 const mat=new T.MeshLambertMaterial({map:mayorPaint("calm"),emissive:"#1c100c"});faceMesh.material=mat;
 const map=k=>maps[k]||(maps[k]=mayorPaint(k.replace("-shut",""),k.endsWith("-shut")));
 root.scale.setScalar(1.02);

 /* moustache */
 for(const k of[-1,1]){oval(.03,grey,k*.028,-.108,.168,1.35,.42,.55,head).rotation.z=-k*.28;oval(.015,grey,k*.066,-.114,.154,1.5,.55,.6,head).rotation.z=k*.35}
 /* top hat with a red band */
 const hat=group(0,.175,.006,head);
 mesh(new T.CylinderGeometry(.248,.248,.02,32),black,0,0,0,hat);mesh(new T.TorusGeometry(.248,.012,8,32),trim,0,0,0,hat).rotation.x=1.5708;
 mesh(new T.CylinderGeometry(.194,.182,.27,32),black,0,.14,0,hat);mesh(new T.CylinderGeometry(.187,.185,.055,32),red,0,.04,0,hat);mesh(new T.CylinderGeometry(.196,.196,.012,32),trim,0,.278,0,hat);
 box(.04,.04,.012,gold,0,.04,.188,hat);

 /* how far forward the front of the coat is at a point, so things can lie on it */
 const RX=[[.88,.285,.2],[1,.268,.19],[1.14,.262,.188],[1.3,.285,.2],[1.44,.325,.2],[1.53,.3,.175],[1.59,.2,.14],[1.64,.1,.095]];
 const front=(x,y,out=.012)=>{let i=1;while(i<RX.length-1&&y>RX[i][0])i++;const a=RX[i-1],b=RX[i],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))),rx=a[1]+(b[1]-a[1])*t,rz=a[2]+(b[2]-a[2])*t;
  return rz*Math.sqrt(Math.max(0,1-(x/rx)**2))*1.04+out};
 /* a flat patch on the chest, from rows of [height, left x, right x] */
 const patch=(rows,c,out)=>{const pos=[],id=[],N=8;rows.forEach(([y,l,r],j)=>{for(let i=0;i<=N;i++){const x=l+(r-l)*i/N;pos.push(x,y,front(x,y,out))}
   if(j)for(let i=0;i<N;i++){const a=(j-1)*(N+1)+i,b=a+N+1;id.push(a,b,a+1,a+1,b,b+1)}});
  const q=new T.BufferGeometry();q.setIndex(id);q.setAttribute("position",new T.Float32BufferAttribute(pos,3));q.computeVertexNormals();
  const m=new T.Mesh(q,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));body.add(m);return m};
 const steps=(from,to,k,fn)=>Array.from({length:k+1},(_,i)=>fn(from+(to-from)*i/k,i/k));
 /* white shirt front, lapels, bow tie */
 patch(steps(1.6,1.24,8,(y,u)=>[y,-.085*(1-u)-.004,.085*(1-u)+.004]),white,.013);
 for(const s of[-1,1])patch(steps(1.6,1.2,8,(y,u)=>{const a=.085*(1-u)+.002,w=.012+.062*Math.sin(Math.min(1,u*1.25+.12)*3.1416);return[y,...[s*a,s*(a+w)].sort((p,q)=>p-q)]}),trim,.018);
 for(const s of[-1,1]){const c=mesh(new T.ConeGeometry(.028,.055,8),red,s*.03,1.575,front(0,1.575,.02),body);c.rotation.z=s*1.5708;c.scale.z=.5}
 ball(.015,red,0,1.575,front(0,1.575,.026),body);
 /* red sash from the right shoulder to the left hip */
 patch(steps(1.585,.98,18,(y,u)=>{const x=-.19+.36*u;return[y,x-.045,x+.045]}),red,.024);
 const medal=group(.14,1.33,front(.14,1.33,.03),body);mesh(new T.CylinderGeometry(.042,.042,.012,20),gold,0,0,0,medal).rotation.x=1.5708;for(let i=0;i<8;i++)box(.012,.105,.006,gold,0,0,-.002,medal).rotation.z=i*.3927;ball(.016,red,0,0,.008,medal);
 for(const y of[1.17,1.07,.97])oval(.017,gold,-.075,y,front(-.075,y,.012),1,1,.6,body);
 /* belt line, coat tails open at the front, cuffs */
 const hem=mesh(new T.CylinderGeometry(.274,.29,.045,28,1,true),trim,0,.9,0,body);hem.scale.z=.73;
 const tails=new T.Mesh(new T.CylinderGeometry(.285,.33,.45,32,4,true,.62,6.2832-1.24),new T.MeshLambertMaterial({color:black,side:T.DoubleSide}));tails.position.y=.665;tails.scale.z=.72;body.add(tails);
 for(const{el}of arms){mesh(new T.CylinderGeometry(.074,.074,.028,14),white,0,-.29,0,el);ball(.012,gold,0,-.25,.074,el)}

 const bird=mayorPigeon();body.add(bird.g);
 const PERCH=new T.Vector3(.305,1.572,-.01),TOP=new T.Vector3(),spot=new T.Vector3();bird.g.position.copy(PERCH);
 const seed=ball(.014,"#e8c45a",0,-.37,.03,arms[1].el);seed.visible=false;

 /* [upper arm, forearm] directions. x points away from the body, so one pose serves either arm */
 const POSE={rest:[[.13,-1,0],[.06,-1,.14]],wave:[[.85,-.3,.2],[.25,.95,.2]],tip:[[.65,.6,.5],[-.6,.8,0]],bow:[[.2,-.85,.4],[-.9,.15,.45]],back:[[.15,-.9,-.4],[-.5,-.6,-.4]],
  speech:[[.4,-.85,.35],[.25,.15,.95]],point:[[.3,-.05,1],[.1,.08,1]],clap:[[.16,-.88,.45],[-.75,.3,.6]],cheer:[[.5,.87,0],[.15,1,.05]],worry:[[.75,.4,.35],[-.75,.65,-.15]],
  hip:[[.7,-.72,-.05],[-.75,-.66,.1]],feed:[[.5,-.75,.45],[-.4,.9,.25]]};
 const DOWN=new T.Vector3(0,-1,0),v=new T.Vector3(),q=new T.Quaternion(),qi=new T.Quaternion();
 let act="rest",left=0,pa="rest",pl=0,mood="calm",t=0,shown="",nextBird=2,flight=0;
 const api={root,head,bird,
  face(name){if(MAYOR_FACES.includes(name))mood=name},
  play(name){if(PIGEON_ACTS[name]){pa=name;pl=PIGEON_ACTS[name]}else if(MAYOR_ACTS[name]){act=name;left=MAYOR_ACTS[name][0];if(name==="feed"){pa="peck";pl=left}if(name==="worry"||name==="cheer"){pa="flap";pl=1.6}}},
  /* drop whatever he and the pigeon are doing */
  calm(){act=pa="rest";left=pl=0},
  get mood(){return mood},get action(){return act},
  tick(dt){if(!(dt>0))return;t+=dt;left-=dt;pl-=dt;if(left<=0)act="rest";if(pl<=0)pa="rest";
   if(pa==="rest"&&(nextBird-=dt)<=0){nextBird=4+Math.random()*4;api.play(Math.random()<.6?"coo":"peck")}
   const now=act==="rest"?mood:MAYOR_ACTS[act][1],key=now+(t%3.8<.13&&now!=="happy"?"-shut":"");
   if(key!==shown){shown=key;mat.map=map(key)}
   const k=Math.min(1,dt*9);
   arms.forEach(a=>{const s=a.k;let p="rest";
    if(act==="clap"||act==="cheer"||act==="worry")p=act;
    else if((act==="wave"||act==="tip"||act==="speech"||act==="point")&&s<0)p=act;
    else if(act==="bow")p=s<0?"bow":"back";
    else if(act==="feed"&&s>0)p="feed";
    else if((act==="speech"||act==="point")&&s>0||mood==="proud"&&s<0&&act==="rest")p="hip";
    const[u,w]=POSE[p];v.set(u[0]*s,u[1],u[2]).normalize();q.setFromUnitVectors(DOWN,v);a.sh.quaternion.slerp(q,k);
    v.set(w[0]*s,w[1],w[2]);
    if(p==="wave")v.x+=Math.sin(t*9)*.45;if(p==="clap")v.x+=s*(.5+.5*Math.sin(t*16))*.45;if(p==="cheer")v.x+=Math.sin(t*9)*.3*s;
    if(p==="speech"){v.x+=Math.sin(t*2.6)*.5;v.y+=Math.sin(t*5)*.25}
    q.setFromUnitVectors(DOWN,v.normalize());qi.copy(a.sh.quaternion).invert().multiply(q);a.el.quaternion.slerp(qi,k)});
   const ease=(o,key,to,speed=6)=>o[key]+=(to-o[key])*Math.min(1,dt*speed);
   ease(body.rotation,"x",act==="bow"?.5:mood==="proud"&&act==="rest"?-.05:0);
   /* he bows from the hips: the body tips about hip height and the legs stay upright */
   const b=body.rotation.x;body.position.set(0,.9*(1-Math.cos(b))+(act==="cheer"?Math.abs(Math.sin(t*7))*.12:Math.sin(t*1.8)*.006),-.9*Math.sin(b));
   for(const{hip,knee}of legs){hip.rotation.x=-b;knee.rotation.x=0}
   ease(head.rotation,"y",act==="feed"?.5:act==="worry"?Math.sin(t*5)*.25:act==="rest"?Math.sin(t*.5)*.25:0);
   ease(head.rotation,"x",act==="feed"?.12:act==="bow"?.15:now==="proud"?-.08:now==="worried"&&act!=="worry"?.12:act==="speech"?Math.sin(t*3)*.06:0);
   ease(head.rotation,"z",now==="wink"?-.12:act==="wave"?-.07:0);
   /* the hat lifts in his hand when he tips it */
   const tip=act==="tip"&&left<2.4&&left>.5;ease(hat.position,"y",tip?.3:.175);ease(hat.position,"x",tip?-.1:0);ease(hat.rotation,"z",tip?.35:0);
   seed.visible=act==="feed";

   /* the pigeon: hops up to the hat and back, pecks, coos and flaps */
   const up=pa==="hat"&&pl>.8;flight=Math.max(0,Math.min(1,flight+(up?1:-1)*dt*1.7));
   head.updateMatrix();hat.updateMatrix();TOP.set(0,.29,0).applyMatrix4(hat.matrix).applyMatrix4(head.matrix);
   spot.copy(PERCH).lerp(TOP,flight);spot.y+=Math.sin(flight*3.1416)*.28;bird.g.position.copy(spot);bird.g.rotation.y=Math.sin(flight*3.1416)*-1.2;
   const flying=flight>.02&&flight<.98||pa==="flap";
   for(const{w,k:s}of bird.wings)ease(w.rotation,"z",flying?s*(1.25+Math.sin(t*34)*.8):0,30);
   const peck=pa==="peck"?Math.max(0,Math.sin(t*11)):0,coo=pa==="coo"?1:0;
   bird.neck.rotation.x=peck*.75+coo*Math.sin(t*9)*.22;bird.neck.scale.setScalar(1+coo*.12*Math.abs(Math.sin(t*9)));
   /* pigeons move the head in quick jerks. While pecking a seed it turns to the hand */
   ease(bird.head.rotation,"y",act==="feed"?.5:[0,.7,-.5,.2,-.8,0][Math.floor(t*1.3)%6],18);
   bird.head.rotation.z=Math.floor(t*.7)%5===0?.28:0;
   bird.tail.rotation.x=flying?.3:coo*Math.sin(t*9)*.15;
   for(const l of bird.lids)l.visible=t%2.9<.1;
   bird.body.position.y=.1+(flying?Math.sin(t*34)*.008:Math.sin(t*3)*.002)}};
 api.tick(.016);return api}

/* ---------- his place in town: beside the selling table, clear of the queue (loads after rules.js) ---------- */
const MAYOR_AT=[-10,-4];
const mayor=makeMayor();mayor.root.position.set(MAYOR_AT[0],0,MAYOR_AT[1]);
const MAYOR_HOME=Math.atan2(-MAYOR_AT[0],-MAYOR_AT[1]);mayor.root.rotation.y=MAYOR_HOME;
SOLIDS.push([...MAYOR_AT,0,0,.4]);
let mayorNear=false,mayorOwn=null,mayorClap=false,mayorIdle=8;
/* he notices you, claps for what you buy, feeds the pigeon while you are away and cheers when the road opens */
function mayorTick(dt){if(!(dt>0))return;
 /* the intro directs him itself */
 if(typeof introCine!=="undefined"&&introCine){mayor.tick(dt);return}
 const dx=me.x-MAYOR_AT[0],dz=me.z-MAYOR_AT[1],d=Math.hypot(dx,dz),was=mayorNear;mayorNear=playing&&d<(was?7.5:6);
 const have=Object.values(S.o).reduce((a,b)=>a+b,0);if(mayorOwn!==null&&have>mayorOwn)mayorClap=true;else if(have<mayorOwn)mayorClap=false;mayorOwn=have;
 /* nothing sold yet means the road has only just been blocked */
 mayor.face(S.done?"happy":!S.used?"worried":mayorNear?"happy":"calm");
 if(S.done){if(mayor.action!=="cheer")mayor.play("cheer")}
 else if(mayorClap&&playing&&!rv&&d<14){mayorClap=false;mayor.play("clap")}
 else if(mayorNear&&!was&&mayor.action==="rest")mayor.play(S.used?"tip":"worry");
 else if(playing&&d>9&&mayor.action==="rest"&&(mayorIdle-=dt)<=0){mayorIdle=10+Math.random()*8;mayor.play(Math.random()<.75?"feed":"hat")}
 const want=mayorNear?Math.atan2(dx,dz):MAYOR_HOME,turn=Math.atan2(Math.sin(want-mayor.root.rotation.y),Math.cos(want-mayor.root.rotation.y));mayor.root.rotation.y+=turn*Math.min(1,dt*4);
 mayor.tick(dt)}
{const rest=animate;animate=dt=>{rest(dt);mayorTick(dt)}}
