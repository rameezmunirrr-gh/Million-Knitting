/* things that appear with upgrades */
/* one machine per job: only the best one stands */
const KNITS=["needles","loom","crank","circ","pedal","motor","drum","mega"],PARKED=[["reel","barrow","basket"],["cart","sack","tray"],["ccart","csack","ctray"]];
function stands(id){if(!S.o[id])return false;if(KNITS.includes(id))return id===(P.mach||"needles");if(/^sew\d?$/.test(id))return id===P.sewId;const c=PARKED.find(l=>l.includes(id));if(!c)return true;const what=c===PARKED[0]?"":c===PARKED[1]?"goods":"cloth";
 if((what==="goods"&&S.o.zip||what==="cloth"&&S.o.cbelt)&&S.hand!==what)return false;return c.find(x=>S.o[x])===id}
const extras=[];const add=(n,g)=>{g.userData.need=n;extras.push(g);return g};
const truck=add("truck",group());box(2.4,1.4,1.6,"#f4a300",0,1.2,0,truck);box(1,1,1.6,"#d1495b",1.75,1,0,truck);for(const a of[-.8,1.6])for(const b of[-.85,.85])ball(.35,"#222",a,.35,b,truck);
/* crank knitter: table, needle cylinder, spoked flywheel and handle */
const crank=add("crank",group(15,0,0));box(1,.1,1,"#8a5a32",0,.75,0,crank);for(const a of[-.4,.4])for(const b of[-.4,.4])box(.1,.75,.1,"#5e3c22",a,.37,b,crank);
cyl(.28,.32,.35,"#8d93b5",-.15,.98,0,crank);for(let i=0;i<22;i++){const a=i*.2856;box(.025,.22,.025,"#d5d9e4",-.15+Math.cos(a)*.26,1.24,Math.sin(a)*.26,crank)}cyl(.22,.18,.5,"#e8739f",-.15,.45,0,crank);
const wheel=group(.2,1.25,.42,crank);mesh(new T.TorusGeometry(.4,.05,8,28),"#333",0,0,0,wheel);for(let i=0;i<4;i++)box(.05,.8,.05,"#d98e04",0,0,0,wheel).rotation.z=i*.785;cyl(.045,.045,.2,"#c0392b",0,.4,.1,wheel).rotation.x=1.5708;
box(.12,.55,.12,"#444a63",.2,1.03,.3,crank);box(.06,.9,.06,"#444a63",-.45,1.25,-.35,crank);cyl(.02,.14,.34,"#c4356f",-.45,1.87,-.35,crank);
/* circular knitter: a needle cylinder that turns, with the knitted tube hanging under it */
const circ=add("circ",group(15,0,0)),circHead=group(0,1.25,0,circ);
for(let i=0;i<3;i++){const a=i*2.094,l=box(.09,1.25,.09,"#666c8c",Math.cos(a)*.58,.62,Math.sin(a)*.58,circ)}
mesh(new T.TorusGeometry(.6,.06,8,24),"#666c8c",0,1.15,0,circ).rotation.x=1.5708;
cyl(.5,.5,.22,"#8d93b5",0,0,0,circHead);
for(let i=0;i<24;i++){const a=i/24*6.2832;box(.035,.3,.035,i%6?"#e4e7ee":"#f2b134",Math.cos(a)*.47,.24,Math.sin(a)*.47,circHead)}
cyl(.4,.34,.75,"#e8739f",0,.72,0,circ);for(const y of[.48,.72,.96])cyl(.41,.41,.07,"#c4356f",0,y,0,circ);
box(.07,1.1,.07,"#444",-.72,1.7,0,circ);box(.65,.06,.06,"#444",-.42,2.24,0,circ);cone(.2,.42,"#c4356f",-.72,2.48,0,circ);
/* pedal loom: a big floor loom with a bench, a swinging beater and two treadles. Its front faces the road centre */
const pedal=add("pedal",group(15,0,0)),treadles=[],beater=group(0,1.95,0,pedal);
{const W="#8a5a32",D="#6d4525",b=(w,h,d,x,y,z,c=W,p=pedal)=>box(w,h,d,c,x,y,z,p);
 for(const z of[-.75,.75]){for(const x of[-.7,.5])b(.14,1.1,.14,x,.55,z);b(.12,2.15,.12,-.1,1.07,z);b(1.3,.1,.1,-.1,1,z,D)}
 b(.16,.16,1.62,-.1,2.1,0,D);b(.14,.14,1.5,.5,1,0,D);b(.14,.14,1.5,-.7,1,0,D);
 b(.75,.03,1.25,.12,1.08,0,"#e8739f");b(.45,.02,1.25,-.45,1.08,0,"#efe9dc");
 b(.06,1,.06,0,-.5,-.68,D,beater);b(.06,1,.06,0,-.5,.68,D,beater);b(.1,.16,1.4,0,-.86,0,D,beater);
 for(const z of[-.22,.22])treadles.push(b(.7,.06,.2,.45,.18,z,D));
 b(.34,.1,1.2,.95,.66,0,D);for(const z of[-.5,.5])b(.1,.62,.1,.95,.31,z)}
/* trapped things */
const SPOTS=[[-4,-20],[14.5,-20.5],[-14.5,-14],[20.5,12],[-22.5,9.5],[15,18.5],[-8,25],[-14,21],[20,16],[23,9.5]];
const finds=SPOTS.map(([x,z],i)=>{const g=group(x,0,z);g.visible=false;
 if(i==0){const b=cyl(.3,.3,.1,"#f2b134",0,.06,0,g)}
 if(i==1){ball(.45,"#5aa9e6",0,.45,0,g);const s=cyl(.08,.12,.6,"#5aa9e6",.55,.6,0,g);s.rotation.z=-.9}
 if(i==2){for(const s of[-.6,.6])mesh(new T.TorusGeometry(.45,.06,8,20),"#252a4a",s,.5,0,g);box(1.2,.1,.1,"#d1495b",0,.8,0,g);box(.1,.6,.1,"#d1495b",0,.7,0,g)}
 if(i==3){cyl(.05,.05,2.4,"#444",0,1.2,0,g);cone(1.3,.7,"#8e5bd1",0,2.5,0,g)}
 if(i==4){box(1.8,.9,.9,"#fff",0,.55,0,g);ball(.45,"#fff",1.1,.9,0,g);ball(.3,"#333",-.3,.9,.35,g)}
 if(i==5){box(2,1.2,.8,"#222",0,1,0,g);box(1.9,.1,.35,"#fff",0,.95,.55,g);for(const s of[-.8,.8])box(.15,.5,.15,"#222",s,.25,0,g)}
 if(i==6)house(0,0,1,0,g);
 if(i==7){box(5,2,2,"#f4a300",0,1.5,0,g);for(let k=-2;k<2;k++)box(.7,.7,2.05,"#cfefff",k*1.1+.4,1.9,0,g);for(const a of[-1.6,1.6])for(const b of[-1,1])ball(.45,"#222",a,.45,b,g)}
 if(i==8){cyl(1,1.5,9,"#fff",0,4.5,0,g);for(const y of[3,6])cyl(1.3,1.35,1,"#d1495b",0,y,0,g);ball(.9,"#ffe27a",0,9.6,0,g)}
 if(i==9){const p=cyl(1.4,1.4,.1,"#6b4a5e",0,.08,0,g);for(const[a,b]of[[-1.7,-1],[-.6,-2],[.6,-2],[1.7,-1]])cyl(.5,.5,.1,"#6b4a5e",a,.08,b,g)}
 return g});
const belt=add("belt",group());box(1,.12,12,"#555a70",-3,.55,-15,belt);const lumps=Array.from({length:9},()=>ball(.28,"#c4356f",-3,.85,0,belt));
/* cloth conveyor: an overhead belt from the loom to the sewing table, carrying rolls of cloth */
const cbeltG=add("cbelt",group());for(const z of[-4,4.6])box(.14,3,.14,"#666c8c",-2.7,1.5,z,cbeltG);box(.8,.08,8.8,"#555a70",-2.7,3.05,.3,cbeltG);
const bolts=Array.from({length:6},()=>{return folded_(cbeltG,"#e8739f",.62,.44,-2.7,3.1,0,4,.04)});
const expressG=add("cbelt2",group());
const fastG=add("belt2",group()),expG=add("belt3",group());
const zipG=add("zip",group());for(const z of[1,17])box(.12,4.6,.12,"#666c8c",4,2.3,z,zipG);const parcels=[0,1,2].map(()=>box(.4,.4,.5,"#d9a066",4,4.2,0,zipG));
const cars=["#2f86d6","#f4a300","#2a9d78"].map(c=>{const g=group();box(2,.8,3.6,c,0,.8,0,g);box(1.8,.7,1.8,"#cfefff",0,1.5,0,g);for(const a of[-1,1])for(const b of[-1.2,1.2])ball(.4,"#222",a,.4,b,g);return g});
/* transport runs outside the walking lines: each old straight run is turned as one piece */
function reroute(list,x,z,a,cx,cz){for(const g of list){const w=group(x,0,z);w.rotation.y=a;w.add(g);g.position.set(-cx,0,-cz)}}
reroute([belt,fastG,expG],10.5,-10.5,.7854,-3,-15);reroute([cbeltG,expressG],10.5,10.5,-.7854,-2.7,.3);reroute([zipG],-10.5,10.5,-2.3562,4,9);
/* every machine and tool is a real object at the place where it works */
const PINK="#c4356f",ROSE="#e8739f",WOOD="#8a5a32",DW="#5e3c22",STEEL="#8d93b5",SILVER="#d5d9e4",DARK="#444a63",BLACK="#222",GOLD="#d98e04",CREAM="#efe9dc",RED="#c0392b",GLASS="#bfe6f7";
const at=(need,x,z)=>add(need,group(x,0,z)),spun=[],bobbing=[],V=(a)=>new T.Vector3(...a);
function strut(p,a,b,r,c){const s=V(a),d=V(b).sub(s),m=cyl(r,r,d.length(),c,0,0,0,p);m.position.copy(s).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V([0,1,0]),d.normalize());return m}
/* ring facing along axis x, y or z */
function ring(p,R,r,c,x,y,z,ax="z"){const m=mesh(new T.TorusGeometry(R,r,...R<.3?[5,14]:[8,32]),c,x,y,z,p);if(ax==="x")m.rotation.y=1.5708;if(ax==="y")m.rotation.x=1.5708;return m}
function yarn(p,r,x,y,z,c=PINK){const g=group(x,y,z,p);ball(r*.96,c,0,0,0,g);for(let i=0;i<9;i++)ring(g,r*.97,r*.06,i%2?ROSE:c,0,0,0).rotation.set(i*1.7,i*2.9,i);merge(g);return g}
function spool(p,x,y,z,s=1,c=PINK){const g=group(x,y,z,p);g.scale.setScalar(s);for(const h of[-.2,.2])cyl(.16,.16,.04,WOOD,0,h,0,g);cyl(.12,.12,.36,c,0,0,0,g);for(const h of[-.1,0,.1])ring(g,.12,.012,ROSE,0,h,0,"y");merge(g);return g}
function spokes(p,R,c,x,y,z,ax="x",n=8){const g=group(x,y,z,p),h=group(0,0,0,g);if(ax==="x")h.rotation.y=1.5708;ring(h,R,R*.09,c,0,0,0);for(let i=0;i<n/2;i++)box(R*.08,R*2,R*.08,c,0,0,0,h).rotation.z=i*6.2832/n;cyl(R*.18,R*.18,R*.3,DARK,0,0,0,h).rotation.x=1.5708;return g}
function gear(p,R,x,y,z,c=GOLD){const g=group(x,y,z,p);cyl(R,R,.08,c,0,0,0,g).rotation.z=1.5708;for(let i=0;i<10;i++){const a=i*.6283;box(.08,R*.22,R*.2,c,0,Math.cos(a)*R*1.05,Math.sin(a)*R*1.05,g).rotation.x=a}cyl(R*.25,R*.25,.12,DARK,0,0,0,g).rotation.z=1.5708;return g}
const turn=(g,need)=>{g.userData.by=need;spun.push(g);return g};
/* a drive belt running round two pulleys, a and b being their centres on x axles. The first `ends` of them are drawn */
const driveBelts=[];
function driveBelt(p,a,b,R,ends){const A=V(a),u=V(b).sub(A),len=u.length();u.divideScalar(len);const v=u.clone().cross(V([1,0,0])),
  k=document.createElement("canvas");k.width=4;k.height=32;const x=k.getContext("2d");x.fillStyle="#1c1c1f";x.fillRect(0,0,4,32);x.fillStyle="#6a6a72";x.fillRect(0,0,4,7);
 const t=new T.CanvasTexture(k);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,len*4);const skin_=new T.MeshLambertMaterial({map:t}),wheels_=[];
 for(const s of[1,-1]){const m=mesh(new T.CylinderGeometry(.024,.024,len,8),"#1c1c1f",0,0,0,p);m.material=skin_;m.position.copy(A).addScaledVector(u,len/2).addScaledVector(v,R*s);m.quaternion.setFromUnitVectors(V([0,1,0]),u.clone().multiplyScalar(s))}
 [a,b].forEach((c,i)=>{const w=mesh(new T.TorusGeometry(R,.016,6,24),"#1c1c1f",...c,p);w.rotation.y=1.5708;if(i<ends)wheels_.push(spokes(p,R*.82,SILVER,...c,"x",6))});
 driveBelts.push({t,wheels:wheels_})}
/* drum of yarn on an x axle, with end flanges and wound ridges */
function roller(p,r,w,c,x,y,z,need){const g=group(x,y,z,p);cyl(r,r,w,c,0,0,0,g).rotation.z=1.5708;for(let i=1;i<7;i++)ring(g,r,r*.035,i%2?ROSE:PINK,-w/2+i*w/7,0,0,"x");for(const s of[-w/2,w/2]){spokes(g,r*1.08,DARK,s,0,0)}return turn(g,need)}
const wheels=(p,x,z,r=.22)=>{for(const a of[-x,x])for(const b of[-z,z]){ring(p,r*.8,r*.25,BLACK,a,r,b,"x");spokes(p,r*.6,SILVER,a,r,b,"x",6)}};
function parcel(p,x,y,z,s,c="#d9a066"){const g=group(x,y,z,p);box(s,s*.8,s,c,0,0,0,g);box(s*1.02,s*.82,s*.14,PINK,0,0,0,g);box(s*.14,s*.82,s*1.02,PINK,0,0,0,g);for(const k of[-1,1])ring(g,s*.1,s*.035,PINK,k*s*.1,s*.46,0);merge(g);return g}
function motor(p,x,y,z){const g=group(x,y,z,p);cyl(.22,.22,.5,"#2f62c9",0,0,0,g).rotation.x=1.5708;for(let i=-2;i<3;i++)ring(g,.23,.018,DARK,0,0,i*.08);box(.16,.12,.2,DARK,0,.24,0,g);ball(.035,"#4cd964",0,.31,.05,g);box(.5,.08,.4,DARK,0,-.25,0,g);return g}
/* needle jar */
{const g=at("needles",12.6,-2.6);box(.55,.06,.55,WOOD,0,.55,0,g);for(const a of[-.22,.22])for(const b of[-.22,.22])strut(g,[a,0,b],[a*.8,.55,b*.8],.035,DW);cyl(.14,.11,.3,"#5aa9e6",0,.73,0,g);ring(g,.14,.015,CREAM,0,.88,0,"y");for(let i=0;i<5;i++){const a=i*1.256,x=Math.cos(a)*.15,z=Math.sin(a)*.15;strut(g,[0,.62,0],[x,1.28,z],.012,i%2?SILVER:"#d9a066");ball(.03,PINK,x,1.29,z,g)}yarn(g,.1,.18,.68,.16)}
/* what each carrier holds, so that it can stand empty while parked */
const LOADS={};
/* woven basket */
{const g=at("basket",3.8,-12);cyl(.55,.42,.5,"#b5854a",0,.27,0,g);for(let i=0;i<6;i++)ring(g,.43+i*.026,.028,i%2?WOOD:"#c99a5b",0,.06+i*.09,0,"y");for(let i=0;i<20;i++){const a=i*.314;strut(g,[Math.cos(a)*.44,.04,Math.sin(a)*.44],[Math.cos(a)*.58,.52,Math.sin(a)*.58],.018,DW)}ring(g,.55,.04,DW,0,.55,0,"z");LOADS.basket=[[-.22,.08],[.23,.1],[0,-.22]].map(([x,z])=>yarn(g,.23,x,.6,z))}
/* wheelbarrow */
{const g=at("barrow",3.8,-12);box(.9,.06,.65,"#2a9d78",0,.5,0,g);for(const z of[-.38,.38]){box(1.1,.4,.05,"#2a9d78",0,.7,z,g).rotation.x=z*.5;ring(g,.02,.02,SILVER,0,.9,z);strut(g,[-.7,.3,z*.3],[1.05,.68,z],.035,WOOD);strut(g,[1.05,.68,z],[1.3,.73,z],.05,BLACK);strut(g,[.4,.5,z*.8],[.55,.02,z*.9],.035,DARK)}for(const x of[-.52,.52])box(.05,.38,.72,"#238566",x,.68,0,g);ring(g,.22,.08,BLACK,-.7,.3,0);spokes(g,.17,SILVER,-.7,.3,0,"z");LOADS.barrow=[yarn(g,.3,-.2,.9,0),yarn(g,.22,.28,.84,.08,ROSE)]}
/* gift tray */
{const g=at("tray",...GOODS_SPOT);box(.9,.05,.6,WOOD,0,.72,0,g);for(const a of[-.38,.38])for(const b of[-.23,.23])box(.07,.72,.07,DW,a,.36,b,g);box(1.05,.04,.72,"#e8c07a",0,.79,0,g);for(const z of[-.36,.36])box(1.05,.1,.03,WOOD,0,.83,z,g);for(const x of[-.53,.53]){box(.03,.1,.72,WOOD,x,.83,0,g);ring(g,.11,.022,GOLD,x*1.06,.87,0,"x")}}
/* cloth delivery sack with a tied neck */
{const g=at("sack",...GOODS_SPOT),pts=[[0,0],[.38,.02],[.48,.18],[.46,.5],[.3,.82],[.12,.96],[.16,1.08],[.25,1.18]].map(([x,y])=>new T.Vector2(x,y));const s=mesh(new T.LatheGeometry(pts,18),"#c9a66b",0,0,0,g);s.material.side=T.DoubleSide;ring(g,.13,.035,PINK,0,.97,0,"y");strut(g,[.1,.97,.08],[.3,.7,.3],.015,PINK);strut(g,[.08,.97,.1],[.16,.66,.4],.015,PINK);box(.26,.22,.02,CREAM,0,.42,.475,g);yarn(g,.07,0,.42,.49)}
/* reel cart */
{const g=at("reel",3.6,-11);g.rotation.y=1.5708;box(1.3,.14,1.8,WOOD,0,.55,0,g);for(let i=-3;i<4;i++)box(1.32,.02,.03,DW,0,.63,i*.26,g);wheels(g,.74,.62,.32);const drum=roller(g,.48,.9,ROSE,0,1.22,0,"reel");
 /* a bare axle, in its own group so that it stays when the yarn is hidden */
 cyl(.07,.07,.9,SILVER,0,0,0,group(0,0,0,drum)).rotation.z=1.5708;LOADS.reel=drum;for(const x of[-.58,.58])for(const z of[-.3,.3])strut(g,[x,.6,z],[x,1.22,0],.04,DARK);/* the winding handle on the end of the axle. It turns with the spool, and grip is where your hand goes */
 strut(g,[.45,1.22,0],[.86,1.22,0],.05,SILVER);const crank=group(.86,1.22,0,g);strut(crank,[0,0,0],[0,-.26,0],.04,SILVER);strut(crank,[0,-.26,0],[.32,-.26,0],.028,RED);ball(.04,RED,.33,-.26,0,crank);g.userData.crank=crank;for(const x of[-.3,.3])strut(g,[x,.55,.9],[x*.6,.55,1.5],.035,DARK);strut(g,[-.22,.55,1.5],[.22,.55,1.5],.045,BLACK)}
/* delivery cart */
{const g=at("cart",...GOODS_SPOT);box(1.3,.1,2,"#2f62c9",0,.55,0,g);for(const x of[-.65,.65]){for(const y of[.72,.92])box(.05,.13,2,"#4a7fe0",x,y,0,g);for(const z of[-.98,0,.98])box(.09,.5,.09,DARK,x,.8,z,g)}for(const z of[-1,1])box(1.3,.35,.05,"#2f62c9",0,.76,z,g);wheels(g,.76,.65,.3);for(const x of[-.45,.45])strut(g,[x,.55,1],[x,.8,1.75],.035,DARK);strut(g,[-.45,.8,1.75],[.45,.8,1.75],.045,BLACK)}
/* auto-knit motor driving a needle wheel */
{const g=at("auto",15,-3.2);box(.6,.55,.6,STEEL,0,.28,0,g);motor(g,0,.84,0);turn(gear(g,.17,.3,.84,.15),"auto");turn(gear(g,.11,.3,.6,.15,SILVER),"auto");strut(g,[0,.95,-.2],[.4,1.3,-.4],.025,SILVER);spool(g,-.18,1.2,-.18,.7)}
/* motor knitter: three feed rollers, needle bar, cloth and control panel */
{const g=at("motor",15,0);box(1.4,.25,1.9,DARK,0,.13,0,g);for(const z of[-.9,.9])box(1.3,1.3,.1,STEEL,0,.85,z,g);for(const[x,y,z]of[[-.3,1.6,-.5],[-.3,1.6,.1],[-.3,1.6,.6]])spool(g,x,y+.2,z,1.3);box(1,.08,1.7,STEEL,-.1,1.55,0,g);for(const z of[-.45,.45])roller(g,.2,.6,ROSE,-.2,.75,z,"motor");box(.12,.1,1.7,SILVER,.55,1.3,0,g);for(let i=0;i<28;i++)box(.02,.22,.02,SILVER,.55,1.17,-.8+i*.059,g);box(.04,.75,1.6,ROSE,.62,.68,0,g);for(let i=0;i<6;i++)box(.05,.04,1.62,PINK,.625,.38+i*.12,0,g);box(.35,.4,.08,DARK,.35,1.1,.99,g);for(let i=0;i<3;i++)ball(.04,["#4cd964","#ffd21f",RED][i],.25+i*.1,1.18,1.04,g);turn(gear(g,.24,.72,1.35,.9),"motor");motor(g,-.45,.55,0);cyl(.12,.14,1.1,DARK,-.55,2,-.75,g);ring(g,.13,.03,BLACK,-.55,2.55,-.75,"y")}
/* yarn loader crane with a three-finger claw */
{const g=at("loader",4.7,-15.9);g.rotation.y=-.653;box(1,.25,1.2,DARK,0,.13,0,g);for(let i=0;i<8;i++)box(1.02,.1,.07,i%2?BLACK:GOLD,0,.28,-.52+i*.15,g);cyl(.3,.36,.35,STEEL,0,.5,0,g);for(const x of[-.15,.15])for(const z of[-.15,.15])strut(g,[x,.6,z],[x,3,z],.035,GOLD);for(let y=.7;y<2.9;y+=.4){strut(g,[.15,y,-.15],[.15,y+.4,.15],.02,GOLD);strut(g,[-.15,y,.15],[.15,y+.4,.15],.02,GOLD)}box(.42,.42,.42,GOLD,0,3.1,0,g);box(.3,.25,.3,GLASS,0,3.42,0,g);const arm=group(0,3.05,0,g);for(const z of[-.12,.12]){strut(arm,[0,0,z],[1.9,0,z],.05,GOLD);strut(arm,[0,.45,0],[1.8,0,z],.012,BLACK)}for(let i=0;i<5;i++)strut(arm,[i*.38,0,-.12],[i*.38+.38,0,.12],.02,GOLD);ring(arm,.12,.03,SILVER,1.8,-.08,0);strut(arm,[1.8,-.1,0],[1.8,-.85,0],.018,BLACK);ball(.12,DARK,1.8,-.9,0,arm);for(let i=0;i<3;i++){const a=i*2.094,x=1.8+Math.cos(a)*.38,z=Math.sin(a)*.38;strut(arm,[1.8,-.9,0],[x,-1.15,z],.035,SILVER);strut(arm,[x,-1.15,z],[1.8+Math.cos(a)*.18,-1.5,Math.sin(a)*.18],.03,SILVER)}yarn(arm,.28,1.8,-1.27,0);bobbing.push(arm)}
/* giant winding wheel */
{const g=at("wheel",-5,-11);g.rotation.y=1.5708;const w=turn(spokes(g,1.9,GOLD,0,2.3,0,"x",12),"wheel");ring(w,1.65,.05,WOOD,0,0,0,"x");ring(w,2.07,.05,PINK,0,0,0,"x");roller(w,.6,.6,PINK,0,0,0,"wheel");for(const x of[-.5,.5]){for(const z of[-1,1])strut(g,[x,0,z],[x,2.3,0],.09,DARK);strut(g,[x,1,-.55],[x,1,.55],.06,DARK);box(.2,.3,.3,STEEL,x,2.3,0,g)}strut(g,[-.65,2.3,0],[.65,2.3,0],.08,SILVER);motor(g,.55,.32,.7)}
/* giant knitting drum: needle ring on a turning barrel */
{const g=at("drum",15,0);for(const z of[-1.2,1.2]){box(1.7,.2,.35,DARK,0,.1,z,g);for(const x of[-.7,.7])strut(g,[x,.1,z],[0,1.5,z],.11,STEEL);cyl(.2,.2,.4,GOLD,0,1.5,z,g).rotation.x=1.5708}const d=roller(g,.95,1.9,ROSE,0,1.5,0,"drum");d.rotation.y=1.5708;for(let i=0;i<32;i++){const a=i*.19635;strut(d,[.9,Math.cos(a)*.98,Math.sin(a)*.98],[1.2,Math.cos(a)*1.02,Math.sin(a)*1.02],.018,SILVER)}motor(g,-.6,.35,1.6);turn(gear(g,.35,.25,1.5,1.4),"drum");box(.8,.12,2,ROSE,-.9,.18,0,g);for(const z of[-.6,0,.6])spool(g,.75,.42,z,1.4)}
/* big looms: frame, warp, cloth roll, spools, gears and a moving beater */
function bigLoom(g,w,h){for(const z of[-w/2,w/2]){for(const x of[-.35,.35])box(.18,h,.18,WOOD,x,h/2,z,g);box(1.6,.18,.3,DW,0,.09,z,g);box(.9,.14,.14,DW,0,h,z,g);box(.9,.14,.14,DW,0,.75,z,g);strut(g,[-.35,h*.55,z],[.35,h*.85,z],.05,DW)}box(.25,.25,w+.3,WOOD,0,h+.1,0,g);for(let i=0;i<=24;i++)box(.02,h-.8,.02,CREAM,0,h/2+.3,-w/2+.15+i*(w-.3)/24,g);box(.07,h*.32,w-.3,ROSE,.02,.75+h*.16,0,g);for(let i=0;i<5;i++)box(.09,.05,w-.3,PINK,.02,.85+i*h*.065,0,g);const r=cyl(.22,.22,w-.2,ROSE,.1,.62,0,g);r.rotation.x=1.5708;const bar=box(.16,.16,w,GOLD,.2,h*.65,0,g);bar.userData.y=h*.65;for(const z of[-.3,0,.3])spool(g,0,h+.45,z*w,1.2);return bar}
const bars=[];
{const g=at("mega",15,0);bars.push(bigLoom(g,2.8,3.8));box(.1,.12,3,SILVER,.4,3.3,0,g);box(.3,.25,.45,RED,.4,3.15,.4,g);for(const z of[-1.55,1.55])turn(gear(g,.3,.35,.75,z),"mega");for(const x of[-.55,.55])for(let y=.2;y<3.7;y+=.35)box(.06,.04,.35,SILVER,x*.8,y,-1.65,g)}
{const g=at("twin",15,4);for(const z of[-1.15,1.15]){const l=group(0,0,z,g);bars.push(bigLoom(l,1.3,2.8))}box(.7,.8,.7,"#2f62c9",0,.45,0,g);motor(g,0,1.12,0);strut(g,[.5,.75,-1.9],[.5,.75,1.9],.05,SILVER);for(const z of[-1.9,0,1.9])turn(gear(g,.3,.5,.75,z),"twin");for(const z of[-.95,.95]){turn(spokes(g,.28,DARK,.5,1.8,z),"twin");driveBelt(g,[.5,.75,z],[.5,1.8,z],.28,1)}}
/* details for the hand loom, belt, zipline and truck */
{for(const x of[-.9,.9]){spokes(loom,.17,DW,x*1.1,.46,.68,"x",6)}for(const x of[-.3,.3])box(.18,.04,.45,DW,x,.12,.55,loom).rotation.x=.2;box(1.3,.08,.3,WOOD,0,.55,1.15,loom);for(const x of[-.55,.55])box(.08,.55,.25,DW,x,.27,1.15,loom);box(.9,.3,.02,PINK,0,.75,.75,loom);spool(loom,.9,1.3,.1,.6)}
for(const x of[-3.5,-2.5]){box(.08,.16,12,DARK,x,.66,-15,belt);for(let z=-20.5;z<-9;z+=2.5){box(.1,.6,.1,STEEL,x,.3,z,belt);cyl(.09,.09,.1,SILVER,x,.56,z,belt).rotation.z=1.5708}}motor(belt,-3,.35,-8.7);
for(const z of[1,17]){box(.6,.12,.6,DARK,4,.06,z,zipG);spokes(zipG,.25,GOLD,4,4.62,z,"x",6);strut(zipG,[4,3.2,z],[4,4.5,z+(z<9?.8:-.8)],.04,STEEL)}for(const p of parcels){ring(p,.09,.02,SILVER,0,.34,0,"x");strut(p,[0,.2,0],[0,.3,0],.012,BLACK);box(.42,.42,.07,PINK,0,0,0,p)}
for(let i=0;i<3;i++){const a=i*2.094+1;spool(circ,Math.cos(a)*.8,.22,Math.sin(a)*.8,1.1);strut(circ,[Math.cos(a)*.8,.4,Math.sin(a)*.8],[0,2.2,0],.008,PINK)}turn(gear(circ,.2,.66,1.02,0),"circ");motor(circ,-.2,.28,0);
for(const z of[-.82,.82])turn(gear(pedal,.22,-.7,1,z),"pedal");spool(pedal,-.1,2.4,0,1.2);for(let i=0;i<22;i++)box(.9,.006,.006,CREAM,-.25,1.11,-.55+i*.052,pedal);
/* rails, end rollers and a motor for the cloth conveyor */
for(const x of[-3.14,-2.26])box(.07,.16,8.8,DARK,x,3.13,.3,cbeltG);for(const z of[-4.1,4.7]){roller(cbeltG,.14,.86,SILVER,-2.7,3.01,z,"cbelt");box(.5,.1,.5,DARK,-2.7,.05,z<0?-4:4.6,cbeltG)}motor(cbeltG,-2.7,2.72,-3.6);
/* express conveyor: gold arches, warning lights and two more motors */
for(let i=0;i<6;i++){const z=-3.4+i*1.5;for(const x of[-3.2,-2.2])strut(expressG,[x,3.05,z],[x,3.75,z],.04,GOLD);strut(expressG,[-3.2,3.75,z],[-2.2,3.75,z],.04,GOLD);ball(.07,i%2?RED:"#ffd21f",-2.7,3.83,z,expressG)}
for(const x of[-3.2,-2.2])strut(expressG,[x,3.75,-3.4],[x,3.75,4.1],.035,SILVER);motor(expressG,-2.7,2.72,.3);motor(expressG,-2.7,2.72,4.2);
/* faster yarn conveyors: steel hoops and motors, then gold arches with warning lights */
for(let i=0;i<5;i++){const z=-20+i*2.5;for(const x of[-3.6,-2.4])strut(fastG,[x,.6,z],[x,1.5,z],.035,SILVER);strut(fastG,[-3.6,1.5,z],[-2.4,1.5,z],.035,SILVER)}motor(fastG,-3,.35,-20.9);motor(fastG,-3,.35,-14.5);
for(let i=0;i<5;i++){const z=-19+i*2.5;for(const x of[-3.75,-2.25])strut(expG,[x,0,z],[x,2.1,z],.06,GOLD);strut(expG,[-3.75,2.1,z],[-2.25,2.1,z],.06,GOLD);ball(.09,i%2?RED:"#ffd21f",-3,2.22,z,expG)}
for(const x of[-3.75,-2.25])strut(expG,[x,2.1,-19],[x,2.1,-9],.045,GOLD);
/* truck cab, windows, lights and load */
truck.clear();{const t=truck,Y="#f4a300",C="#d1495b";box(3.9,.2,1.5,DARK,.4,.55,0,t);box(2.4,.1,1.7,WOOD,0,.72,0,t);for(const z of[-.82,.82])for(const y of[.95,1.25])box(2.4,.2,.07,Y,0,y,z,t);box(.08,.6,1.7,Y,-1.2,1.05,0,t);box(1,.75,1.6,C,1.8,1.05,0,t);for(const a of[1.3,2.1])for(const b of[-.72,.72])box(.06,.7,.06,C,a,1.75,b,t);box(.08,.4,1.5,C,1.28,1.6,0,t);box(.95,.08,1.66,CREAM,1.7,2.12,0,t);for(const z of[-.76,.76]){box(.8,.05,.05,C,1.7,1.52,z*.95,t);box(.14,.04,.03,BLACK,1.5,1.35,z*1.07,t);ball(.11,"#ffe27a",2.3,.95,z*.75,t);box(.08,.2,.2,DARK,2.15,1.6,z*1.18,t)}for(let i=0;i<4;i++)box(.04,.05,.8,SILVER,2.32,.8+i*.11,0,t);box(.15,.16,1.75,SILVER,2.35,.6,0,t);for(const x of[-.7,1.7])for(const z of[-.85,.85]){ring(t,.28,.13,BLACK,x,.4,z);spokes(t,.22,SILVER,x,.4,z,"z",6)}}
/* sewing machine and the dye pots beside the loom */
const machine=at("sew",.15,10.95),sewNeedle=box(.03,.3,.03,SILVER,-.22,1.42,0,machine);box(.75,.09,.34,DARK,0,1.07,0,machine);box(.16,.5,.22,"#2b2f45",.25,1.35,0,machine);box(.62,.16,.2,"#2b2f45",0,1.65,0,machine);box(.14,.14,.16,"#2b2f45",-.22,1.55,0,machine);spokes(machine,.14,GOLD,.4,1.62,0,"x",6);spool(machine,.18,1.9,0,.6);box(.3,.03,.4,ROSE,-.25,1.13,.05,machine);
for(let i=1;i<5;i++){const g=at("dye"+i,10.1+i*.3,2.4),c=DYES[i][0];cyl(.13,.1,.28,"#e4e7ee",0,.64,0,g);cyl(.11,.11,.02,c,0,.79,0,g);ring(g,.13,.014,c,0,.68,0,"y");box(.3,.05,.3,WOOD,0,.47,0,g);box(.07,.45,.07,DW,0,.23,0,g);strut(g,[0,.7,0],[.1,1.05,.05],.015,WOOD)}

/* carts travel with you while loaded, and the auto-knit motor sits at whichever machine is working */
const gear_=id=>extras.find(e=>e.userData.need===id),HOME=new Map(["reel","barrow","basket","cart","sack","tray"].map(id=>[id,{p:gear_(id).position.clone(),y:gear_(id).rotation.y}]));
const AUTO_AT={loom:[15,-3.2]};const OLD_AUTO={loom:[-1.1,-7.6],crank:[-2.5,-7.1],circ:[-4.4,-7.4],pedal:[-4.3,-1.2],motor:[-4.4,-11.6],drum:[2.3,-12.8],mega:[2.8,-9.1]};
/* the carrier being filled or used, and how full it is from 0 to 1. While you hold to pull, pick up or pack,
   it fills where it is parked; after that it stays as full as the load you carry */
const FOR={yarn:["reel","barrow","basket"],cloth:["ccart","csack","ctray"],goods:["cart","sack","tray"]};
function loading(){const taking=job&&(job.kind==="pull"&&!hauled()||job.kind==="take"),
  what=!taking?S.hand:job.kind==="pull"?"yarn":job.i===1?"cloth":"goods";if(!what||S.done)return[null,0];
 const id=FOR[what].find(i=>S.o[i])||null,cap=what==="yarn"?P.G:what==="cloth"?P.DC:P.D,
  have=taking?Math.min(cap,what==="yarn"?unpulled():what==="cloth"?S.out:S.sewn)*Math.min(1,job.t/job.dur):S.hn;
 return[id,id?Math.min(1,have/cap):0]}
/* how many of n pieces show at this level: none when empty, at least one as soon as anything is in */
const filled=(level,n)=>level>0?Math.max(1,Math.ceil(level*n-1e-6)):0;
/* id of the carrier in use, or null: the best one you own for what is in your hands */
const carrier=()=>!S.hand||S.done?null:(S.hand==="yarn"?["reel","barrow","basket"]:S.hand==="goods"?["cart","sack","tray"]:["ccart","csack","ctray"]).find(id=>S.o[id])||null;
let lastX=0,lastZ=0;
function moveGear(dt=.016){const c=carrier(),moved=Math.hypot(me.x-lastX,me.z-lastZ);lastX=me.x;lastZ=me.z;
 for(const[id,home]of HOME){const g=gear_(id);if(id!==c){g.position.copy(home.p);g.rotation.set(0,home.y,0);continue}
  /* a basket or sack is in your arms, so it is not also standing in the road */
  if(HELD.includes(id))g.visible=false;else placeCarrier(id,g,moved,dt)}
 fillCarriers();
 const a=AUTO_AT[P.mach]||AUTO_AT.loom,m=gear_("auto");m.position.set(a[0],0,a[1]);
 const solid=SOLIDS.find(q=>q.auto);if(solid){solid[0]=a[0];solid[1]=a[1]}}
/* join the still parts of each machine that share a material, so phones draw far fewer objects.
   Parts that another file moves on its own are left alone */
{const keep=new Set([sewNeedle,...bars,...parcels,...lumps,...bolts,shuttle]);
 const join=g=>{const by=new Map();for(const m of[...g.children]){if(m.children.length)join(m);else if(m.isMesh&&!m.isInstancedMesh&&!m.isSkinnedMesh&&!keep.has(m)&&m.geometry.attributes.uv&&m.geometry.attributes.normal)(by.get(m.material)||by.set(m.material,[]).get(m.material)).push(m)}
  for(const[mat,list]of by){if(list.length<2)continue;const pos=[],nor=[],uv=[];
   for(const m of list){m.updateMatrix();const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrix);
    for(const[a,out]of[["position",pos],["normal",nor],["uv",uv]])for(const v of q.attributes[a].array)out.push(v);q.dispose();g.remove(m)}
   const all=new T.BufferGeometry();[["position",pos,3],["normal",nor,3],["uv",uv,2]].forEach(([a,v,n])=>all.setAttribute(a,new T.Float32BufferAttribute(v,n)));g.add(new T.Mesh(all,mat))}};
 new Set([...extras,loom]).forEach(join)}
