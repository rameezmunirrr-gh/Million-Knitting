/* The lines that join the works together: yarn threads, cloth strips, a drive belt and the zipline.
   Each one shows only while the things at both its ends are standing. Loads after rules.js */
const links=[];
function link(on){const g=group();g.visible=false;links.push({g,on});return g}
/* a taut thread through the points, and a flat strip of cloth through them */
const yarnLine=(g,pts,r=.03,c=PINK)=>{for(let i=1;i<pts.length;i++)strut(g,pts[i-1],pts[i],r,c)};
function clothLine(g,pts,w=.34){for(let i=1;i<pts.length;i++){const a=V(pts[i-1]),b=V(pts[i]),d=b.clone().sub(a),m=box(w,.025,d.length(),ROSE,0,0,0,g);
 m.position.copy(a).addScaledVector(d,.5);m.lookAt(b)}
 for(const p of pts.slice(1,-1)){const q=cyl(.07,.07,w+.1,SILVER,p[0],p[1],p[2],g),n=V(pts[pts.length-1]).sub(V(pts[0]));q.quaternion.setFromUnitVectors(V([0,1,0]),V([-n.z,0,n.x]).normalize())}}
/* a post from the ground (or a table top) up to a guide eye */
const post=(g,[x,y,z],foot=0)=>{strut(g,[x,foot,z],[x,y,z],.035,DARK);ring(g,.07,.018,SILVER,x,y,z,"y")};
const up=id=>()=>stands(id);
/* puller drum to the reel cart parked beside it */
yarnLine(link(()=>stands("reel")&&carrier()!=="reel"),[[.72,1.93,-11],[3.55,1.7,-11]]);
/* puller drum up onto the rim of the giant winding wheel */
yarnLine(link(up("wheel")),[[-.6,1.95,-11],[-3.86,4.06,-11]]);
/* puller drum, over two posts, down onto the head of the yarn conveyor */
{const g=link(up("belt"));post(g,[1.05,3,-11]);post(g,[5.86,2.7,-15.14]);yarnLine(g,[[.72,1.93,-11],[1.05,3,-11],[5.86,2.7,-15.14],[6.6,.85,-14.4]])}
/* yarn leaves the far end of the conveyor for the guide on the knitting table */
const GUIDE=[11.9,2.75,-.55];
{const g=link(up("belt"));post(g,[15.2,2.7,-5.6]);yarnLine(g,[[14.5,.85,-6.5],[15.2,2.7,-5.6],GUIDE])}
/* where each knitting machine takes its yarn in, and how far its side is from its middle */
const INTAKE={loom:[15,2.1,-.25],crank:[14.55,2.04,-.35],circ:[14.28,2.55,0],pedal:[14.9,2.55,0],motor:[14.7,2.05,.1],drum:[15,2.45,0],mega:[15,4.05,0]},
 DEEP={needles:.6,loom:.75,crank:.55,circ:.65,pedal:.85,motor:1,drum:1.35,mega:1.55};
{const g=link(()=>P.mach!=="needles"&&(stands("belt")||S.bin>=.001));post(g,GUIDE,1.09);yarnLine(g,[[11.6,1.3,.05],GUIDE])}
for(const[id,at_]of Object.entries(INTAKE)){yarnLine(link(()=>P.mach===id&&(stands("belt")||S.bin>=.001)),[GUIDE,at_])}
{const g=link(()=>stands("mega")&&!!S.o.twin);yarnLine(g,[INTAKE.mega,[15,2.98,2.85],[15,2.98,5.15]])}
/* the auto-knit motor drives the machine with a belt */
const driveBox=[15.3,-2,.05,1,0,()=>!S.done&&stands("auto")&&P.mach!=="needles"];SOLIDS.push(driveBox);
for(const[id,d]of Object.entries(DEEP))if(id!=="needles"){const g=link(()=>stands("auto")&&P.mach===id);for(const y of[.72,1])yarnLine(g,[[15.3,y,-3.05],[15.3,y,-d+.1]],.025,BLACK);ring(g,.14,.035,GOLD,15.3,.86,-d+.1,"x")}
/* cloth from the knitting place up to the cloth conveyor, and from its far end down to the sewing table */
const BELT_A=[13.54,3.22,7.46],BELT_B=[7.46,3.22,13.54];
for(const[id,d]of Object.entries(DEEP)){const g=link(()=>stands("cbelt")&&P.mach===id),from=id==="needles"?[11.3,1.12,.6]:[15.15,.65,d-.05],top=[from[0],3.3,from[2]+.25];post(g,[top[0]+.25,3.3,top[2]]);clothLine(g,[from,top,BELT_A])}
{const g=link(up("cbelt"));post(g,[1.3,3.25,11.75]);clothLine(g,[BELT_B,[1.1,3.22,11.5],[.45,1.08,11.15]])}
/* a sewing machine takes its cloth from the table */
{const g=link(()=>/\d/.test(P.sewId||""));post(g,[-.75,2.6,11.75]);post(g,[-.75,2.6,14.1]);clothLine(g,[[-.5,1.08,11.3],[-.75,2.6,11.75],[-.75,2.6,14.1],[-.45,1.2,15.3]],.3)}
/* the zipline: from the sewing table, along the high wire, down to the packing table. Parcels ride all of it */
const ZIP=[[-.9,1.65,11.3],[-1.3,3.6,11.9],[-4.84,4.5,16.16],[-16.16,4.5,4.84],[-12.2,3.6,3],[-11,1.65,2.45]].map(V);
{const g=link(up("zip"));for(let i=1;i<ZIP.length;i++)strut(g,ZIP[i-1].toArray(),ZIP[i].toArray(),.025,"#333");post(g,[-1.3,3.6,11.9]);post(g,[-12.2,3.6,3])}
const zipLoad=add("zip",group());for(const p of parcels)zipLoad.add(p);
const zipLen=ZIP.slice(1).map((q,i)=>q.distanceTo(ZIP[i])),zipAll=zipLen.reduce((a,b)=>a+b);
function linkTick(t){for(const l of links)l.g.visible=!S.done&&!rv&&!!l.on();
 const d=DEEP[P.mach]||.75;driveBox[1]=(-3.05-d)/2;driveBox[3]=(3.05-d)/2;
 parcels.forEach((p,i)=>{let s=(t*4+i*zipAll/parcels.length)%zipAll,k=0;while(s>zipLen[k])s-=zipLen[k++];p.position.lerpVectors(ZIP[k],ZIP[k+1],s/zipLen[k]);p.position.y-=.3})}
