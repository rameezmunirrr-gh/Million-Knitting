const ST=[{n:"Pull yarn",num:1,x:0,z:-11},{n:"Loom",num:2,x:11,z:0},{n:"Sell",num:4,x:-11,z:0},{n:"Sew",num:3,x:0,z:11}];
{const g=group(0,0,-11);for(const s of[-1,1])box(.25,1.8,.25,"#7b553a",s,.9,0,g);var puller=group(0,1.4,0,g);cyl(.54,.54,1.54,"#8f1f4e",0,0,0,puller).rotation.z=1.57;sign("1. Pull yarn",0,2.8,0,g)}
const strand=cyl(.07,.07,1,"#c4356f",0,1.4,0);strand.rotation.x=1.57;
const tableYarn=[],tableNeedles=[],folded=[];
const tableG=group(11,0,0);{const g=tableG;box(2.4,.18,1.4,"#a46a3f",0,1,0,g);for(const a of[-1,1])for(const b of[-.5,.5])box(.14,1,.14,"#7b553a",a,.5,b,g);for(const[x,y,z]of[[.75,1.3,.2],[.35,1.3,.05],[.8,1.3,-.3],[.6,1.66,.02],[.3,1.3,-.38]])tableYarn.push(ball(.22,"#c4356f",x,y,z,g));for(const s of[-1,1]){const n=cyl(.02,.02,.8,"#ddd",-.1+s*.02,1.12,-.35,g);n.rotation.set(1.57,0,s*.6);tableNeedles.push(n)}
 for(let i=0;i<8;i++)folded.push(folded_(g,i%2?"#e8739f":"#d9588a",.35,.32,-.96+(i%3)*.39,1.095+Math.floor(i/6)*.075,-.35+(Math.floor(i/3)%2)*.42));sign("2. Loom",11,2.9,0)}
const loom=group(15,0,0),shuttle=box(.34,.08,.12,"#c4356f",0,1.09,.12,loom);loom.visible=false;
{const W="#b5601f",D="#8f4715",b=(w,h,d,x,y,z,c=W)=>box(w,h,d,c,x,y,z,loom);
 for(const x of[-.9,.9]){b(.18,1.15,.18,x,.575,.65);b(.18,1.15,.18,x,.575,-.65);b(.14,2.1,.14,x*.82,1.05,-.25);b(.14,.12,1.5,x,.3,0,D);b(.14,.12,1.5,x,.92,0,D)}
 for(const z of[.65,-.65]){b(2,.14,.12,0,.2,z);b(1.9,.12,.12,0,1,z)}
 b(1.9,.17,.17,0,2,-.25);for(const x of[-.45,.45])b(.07,.5,.04,x,1.72,-.14,"#c9ced8");
 b(1.45,.08,.08,0,1.55,-.25,D);b(1.45,.08,.08,0,1.02,-.25,D);
 for(let i=0;i<25;i++){const x=-.6+i*.05;b(.008,.55,.008,x,1.29,-.25,"#efe9dc");b(.008,.008,.95,x,1.07,.22,"#efe9dc");b(.008,.6,.008,x,.77,.72,"#efe9dc")}
 const r=cyl(.13,.13,1.35,"#f4efe2",0,.46,.68,loom);r.rotation.z=1.5708}
{const g=group(-11,0,0);g.rotation.y=-1.5708;box(2.6,1,1.1,"#a46a3f",0,.5,0,g);for(const s of[-1.3,1.3])box(.14,2.8,.14,"#7b553a",s,1.4,0,g);for(let i=0;i<6;i++)box(.45,.15,1.6,i%2?"#fff":"#c4356f",-1.12+i*.45,2.8,0,g);sign("4. Sell",0,3.5,0,g)}
/* packing table, against the end of the sewing table: clothes are swept off it into shopping bags here */
const packing=group(1.65,0,10.9);packing.rotation.y=-1.5708;box(1.5,.12,1,"#a46a3f",0,.94,0,packing);for(const x of[-.65,.65])for(const z of[-.4,.4])box(.1,.9,.1,"#7b553a",x,.45,z,packing);
for(let i=0;i<4;i++)folded_(packing,i%2?"#e8739f":"#d9588a",.36,.4,.48,1.005+i*.036,.2,2,.016);cyl(.09,.09,.5,"#ffffff",.45,1.09,-.3,packing).rotation.z=1.5708;
const packBag=shoppingBag(packing),flyers=Array.from({length:8},()=>wardrobe(packing,.34));packBag.root.position.set(-.2,1.22,0);
/* sewing table: the hand needle is free, finished clothes pile up beside it */
const sewn=[];{const g=group(0,0,11);box(2,.14,1.1,"#a46a3f",0,.95,0,g);for(const a of[-.9,.9])for(const b of[-.45,.45])box(.12,.9,.12,"#7b553a",a,.45,b,g);ball(.11,"#c0392b",.75,1.08,.3,g);cyl(.012,.012,.4,"#eee",.75,1.22,.3,g).rotation.z=.5;
 sewn.push(clothPile(g));sewn[0].root.position.set(-.25,1.05,0);sign("3. Sew",0,2.6,0,g)}
/* walk-in rooms. d: which way the door faces on x */
const ROOMS=[[19,-15,-1,"#f2c14e","My house"],[-21,-15,1,"#e8905a","Shop"]],WALLS=[];
for(const[x,z,d,c,name]of ROOMS){for(const[a,b,w,l]of[[-4*d,0,.3,7],[0,-3.5,8,.3],[0,3.5,8,.3],[4*d,-2.35,.3,2.3],[4*d,2.35,.3,2.3]]){slab(w,3.4,l,d<0?WALL.yellow:WALL.shopBrick,x+a,1.7,z+b,scene);WALLS.push([x+a,z+b,w/2,l/2])}
 dressRoom(x,z,d,name==="Shop");if(name!=="Shop")sign(name,x+4.9*d,3.9,z)}
/* wardrobe in the house */
box(.8,2.6,2.6,"#7b553a",22.4,1.3,-15);for(let i=0;i<4;i++){const g=garment(["shirt","sweater","pants","hat"][i],scene);g.position.set(21.9,1.6,-15.9+i*.6);g.rotation.y=-1.57;g.scale.setScalar(.5)}
/* the shop: a closed building in the middle of the square, with sliding doors on all four sides.
   SH is half its width, GAP half a doorway. The counter and the woman behind it stand in the middle */
const SH=4.6,GAP=1.35,DOORS=[];
for(const s of[-1,1]){box(2.2,1,.3,"#a46a3f",0,.5,s*.95);box(.3,1,1.6,"#a46a3f",s*.95,.5,0);box(2.3,.07,.4,"#d9a566",0,1.03,s*.95);box(.4,.07,1.5,"#d9a566",s*.95,1.03,0)}
const keeper=shopkeeper();sign("Shop",0,6.7,0);
{const g=group(),H=3.4,len=SH-GAP,YARN=["#c4356f","#4a90e2","#f4c430","#4caf6e","#9b6bd3","#e8739f"];
 const piece=(make,k,c,par,x,y,z,size)=>{const q=make(KINDS[k],par);dye(q,k,c);q.position.set(x,y,z);q.scale.setScalar(size);return q};
 /* the three kinds of wall display. Each is drawn facing -z, with its back to the wall */
 const shelves=par=>{for(const x of[-1.1,1.1])slab(.08,2.2,.45,"#8a5a32",x,1.1,0,par);for(const y of[.45,1.15,1.85])slab(2.3,.07,.45,"#a46a3f",0,y,0,par)};
 const show=[
  par=>{shelves(par);[.45,1.15,1.85].forEach((y,j)=>{for(let i=0;i<6;i++){const q=part(new T.SphereGeometry(.15,12,10),YARN[(i+j*2)%6],-.85+i*.34,y+.18,0,par);part(new T.TorusGeometry(.152,.012,6,20),"#ffffff",q.position.x,q.position.y,0,par).rotation.set(1+i,j,0)}})},
  par=>{shelves(par);[.45,1.15,1.85].forEach((y,j)=>{for(let i=0;i<4;i++)for(let n=0;n<3-(i+j)%2;n++)piece(foldedPiece,(i+j)%6,(i+j+1)%5,par,-.75+i*.5,y+.06+n*.05,0,.52)})},
  par=>{for(const x of[-1.05,1.05])slab(.07,1.9,.07,"#3a3f55",x,.95,0,par);slab(2.2,.06,.06,"#c9ced8",0,1.9,0,par);slab(2.2,.06,.4,"#a46a3f",0,.1,0,par);[0,2,0,1,2,0].forEach((k,i)=>piece(garment,k,(i*2)%5,par,-.8+i*.32,1.52,0,.62).rotation.y=.55)}];
 slab(SH*2,.04,SH*2,PAPER.floor,0,.11,0,g);
 for(let i=0;i<4;i++){const side=group(0,0,0,g);side.rotation.y=i*Math.PI/2;
  for(const s of[-1,1]){const x=s*(GAP+len/2);
   slab(len,H,.24,WALL.shopBrick,x,H/2,SH,side);slab(len-.12,H-.05,.03,PAPER.shop,x,H/2,SH-.14,side);
   pane(side,x,1.75,SH+.17,1.3,1.3);
   show[(i*2+(s>0))%3](group(s*2.75,0,SH-.4,side));
   slab(.14,2.65,.34,"#ffffff",s*GAP,1.32,SH,side)}
  slab(GAP*2,H-2.6,.24,WALL.shopBrick,0,(H+2.6)/2,SH,side);slab(GAP*2+.2,.14,.34,"#ffffff",0,2.62,SH,side);
  for(let j=0;j<6;j++)slab(.52,.07,.8,j%2?"#ffffff":"#c4356f",-1.3+j*.52,2.82,SH+.45,side).rotation.x=.3;
  slab(2.5,.05,.7,WALL.stone,0,.06,SH+.45,side)}
 /* a display table in each corner: folded clothes, or a mannequin in a sweater */
 [[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([a,b],i)=>{const q=group(a*2.85,0,b*2.85,g);q.rotation.y=Math.atan2(-a,-b);
  if(i%2){part(new T.CylinderGeometry(.3,.34,.08,20),"#3a3f55",0,.16,0,q);part(new T.CylinderGeometry(.035,.035,1,8),"#c9ced8",0,.65,0,q);piece(garment,2,i,q,0,1.35,0,.8);part(new T.SphereGeometry(.14,14,10),"#f1dfc0",0,1.9,0,q);piece(garment,4,4-i,q,0,2.05,0,.36)}
  else{slab(.95,.09,.7,"#d9a566",0,.82,0,q);for(const x of[-.4,.4])for(const z of[-.28,.28])slab(.08,.78,.08,"#8a5a32",x,.41,z,q);
   for(let n=0;n<3;n++){piece(foldedPiece,0,(n+i)%5,q,-.22,.9+n*.05,0,.55);piece(foldedPiece,2,(n+i+2)%5,q,.24,.9+n*.05,0,.55)}}
  WALLS.push([a*2.85,b*2.85,.4,.4])});
 for(const a of[-1,1])for(const b of[-1,1])slab(.34,H,.34,"#ffffff",a*SH,H/2,b*SH,g);
 slab(SH*2+.2,.14,SH*2+.2,CEILING,0,H+.05,0,g);hip(g,SH*2+1,SH*2+1,H+.1,2.4,ROOF.green);
 part(new T.SphereGeometry(.22,12,10),new T.MeshBasicMaterial({color:"#fff0b8"}),0,3.15,0,g);part(new T.CylinderGeometry(.02,.02,.3,6),"#444a63",0,3.33,0,g);
 merge(g);
 for(const s of[-1,1])for(const t of[-1,1]){const at=s*(GAP+len/2);WALLS.push([at,t*SH,len/2,.14],[t*SH,at,.14,len/2],[s*2.75,t*(SH-.4),1.15,.23],[t*(SH-.4),s*2.75,.23,1.15])}}
/* two glass panels per doorway. They slide into the wall as you come near */
{const glass=new T.MeshLambertMaterial({color:"#bfe6f5",transparent:true,opacity:.32,depthWrite:false});
 for(let i=0;i<4;i++){const side=group();side.rotation.y=i*Math.PI/2;
  const panels=[-1,1].map(s=>{const q=group(s*GAP/2,0,SH,side),m=new T.Mesh(new T.BoxGeometry(GAP-.04,2.5,.04),glass);m.position.y=1.3;q.add(m);
   for(const y of[.1,2.52])box(GAP,.09,.07,"#2a9d78",0,y,0,q);for(const x of[-1,1])box(.07,2.45,.07,"#2a9d78",x*(GAP/2-.035),1.3,0,q);box(.05,.4,.1,"#ffd21f",-s*(GAP/2-.15),1.2,0,q);return{q,s}});
  DOORS.push({x:Math.sin(i*Math.PI/2)*SH,z:Math.cos(i*Math.PI/2)*SH,panels,open:0})}}
function doorTick(dt){for(const d of DOORS){const near=!!rv||Math.hypot(me.x-d.x,me.z-d.z)<3;d.open+=((near?1:0)-d.open)*Math.min(1,dt*7);
 for(const{q,s}of d.panels)q.position.x=s*(GAP/2+d.open*(GAP-.08))}}
for(let i=0;i<64;i++){const a=i/64*6.2832,x=Math.cos(a)*30.3,z=Math.sin(a)*30.3;if(z<0&&Math.abs(x)<13.5||ROOMS.some(([rx,rz])=>Math.abs(x-rx)<5&&Math.abs(z-rz)<5))continue;box(.8,1.8,3.1,"#9a8f86",x,.9,z).rotation.y=-a}
for(let z=-27;z>-84;z-=3)for(const s of[-13.7,13.7])box(.8,1.8,3.1,"#9a8f86",s,.9,z);
const rings=ST.map(s=>{const m=new T.Mesh(new T.RingGeometry(2.45,2.7,48),new T.MeshBasicMaterial({color:"#ffffff",transparent:true,opacity:.3,depthWrite:false}));m.rotation.x=-1.5708;m.position.set(s.x,.06,s.z);scene.add(m);return m});
