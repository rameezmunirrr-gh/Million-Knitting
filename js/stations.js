const ST=[{n:"Pull yarn",num:1,x:0,z:-21},{n:"Loom",num:2,x:0,z:-6},{n:"Sell",num:4,x:0,z:17},{n:"Sew",num:3,x:0,z:6}];
{const g=group(0,0,-21);for(const s of[-1,1])box(.25,1.8,.25,"#7b553a",s,.9,0,g);const r=cyl(.55,.55,1.6,"#e8739f",0,1.4,0,g);r.rotation.z=1.57;sign("1. Pull yarn",0,2.8,0,g)}
const strand=cyl(.07,.07,1,"#c4356f",0,1.4,0);strand.rotation.x=1.57;
const tableYarn=[],tableNeedles=[],folded=[];
const tableG=group(0,0,-6);{const g=tableG;box(2.4,.18,1.4,"#a46a3f",0,1,0,g);for(const a of[-1,1])for(const b of[-.5,.5])box(.14,1,.14,"#7b553a",a,.5,b,g);for(const[x,y,z]of[[.75,1.3,.2],[.35,1.3,.05],[.8,1.3,-.3],[.6,1.66,.02],[.3,1.3,-.38]])tableYarn.push(ball(.22,"#c4356f",x,y,z,g));for(const s of[-1,1]){const n=cyl(.02,.02,.8,"#ddd",-.1+s*.02,1.12,-.35,g);n.rotation.set(1.57,0,s*.6);tableNeedles.push(n)}
 for(let i=0;i<8;i++)folded.push(fabric(box(.34,.07,.3,i%2?"#e8739f":"#d9588a",-.96+(i%3)*.39,1.13+Math.floor(i/6)*.08,-.35+(Math.floor(i/3)%2)*.42,g)));sign("2. Loom",0,2.9,-6)}
const loom=group(0,0,-6),shuttle=box(.34,.08,.12,"#c4356f",0,1.09,.12,loom);loom.visible=false;
{const W="#b5601f",D="#8f4715",b=(w,h,d,x,y,z,c=W)=>box(w,h,d,c,x,y,z,loom);
 for(const x of[-.9,.9]){b(.18,1.15,.18,x,.575,.65);b(.18,1.15,.18,x,.575,-.65);b(.14,2.1,.14,x*.82,1.05,-.25);b(.14,.12,1.5,x,.3,0,D);b(.14,.12,1.5,x,.92,0,D)}
 for(const z of[.65,-.65]){b(2,.14,.12,0,.2,z);b(1.9,.12,.12,0,1,z)}
 b(1.9,.17,.17,0,2,-.25);for(const x of[-.45,.45])b(.07,.5,.04,x,1.72,-.14,"#c9ced8");
 b(1.45,.08,.08,0,1.55,-.25,D);b(1.45,.08,.08,0,1.02,-.25,D);
 for(let i=0;i<25;i++){const x=-.6+i*.05;b(.008,.55,.008,x,1.29,-.25,"#efe9dc");b(.008,.008,.95,x,1.07,.22,"#efe9dc");b(.008,.6,.008,x,.77,.72,"#efe9dc")}
 const r=cyl(.13,.13,1.35,"#f4efe2",0,.46,.68,loom);r.rotation.z=1.5708}
{const g=group(0,0,17);box(2.6,1,1.1,"#a46a3f",0,.5,0,g);for(const s of[-1.3,1.3])box(.14,2.8,.14,"#7b553a",s,1.4,0,g);for(let i=0;i<6;i++)box(.45,.15,1.6,i%2?"#fff":"#c4356f",-1.12+i*.45,2.8,0,g);sign("4. Sell",0,3.5,0,g)}
/* packing table: clothes go into a shopping bag here before the buyer gets them */
const packing=group(2.35,0,17);box(1.5,.12,1,"#a46a3f",0,.94,0,packing);for(const x of[-.65,.65])for(const z of[-.4,.4])box(.1,.9,.1,"#7b553a",x,.45,z,packing);
for(let i=0;i<4;i++)box(.36,.025,.4,i%2?"#e8739f":"#d9588a",.48,1.02+i*.027,.2,packing);cyl(.09,.09,.5,"#ffffff",.45,1.09,-.3,packing).rotation.z=1.5708;
const packBag=shoppingBag(packing),packPile=clothPile(packing,.34);packBag.root.position.set(-.2,1.22,0);
/* sewing table: the hand needle is free, finished clothes pile up beside it */
const sewn=[];{const g=group(0,0,6);box(2,.14,1.1,"#a46a3f",0,.95,0,g);for(const a of[-.9,.9])for(const b of[-.45,.45])box(.12,.9,.12,"#7b553a",a,.45,b,g);ball(.11,"#c0392b",.75,1.08,.3,g);cyl(.012,.012,.4,"#eee",.75,1.22,.3,g).rotation.z=.5;
 sewn.push(clothPile(g));sewn[0].root.position.set(-.25,1.05,0);sign("3. Sew",0,2.6,0,g)}
/* walk-in rooms. d: which way the door faces on x */
const ROOMS=[[19,-15,-1,"#f2c14e","My house"],[-21,-15,1,"#e8905a","Shop"]],WALLS=[];
for(const[x,z,d,c,name]of ROOMS){for(const[a,b,w,l]of[[-4*d,0,.3,7],[0,-3.5,8,.3],[0,3.5,8,.3],[4*d,-2.35,.3,2.3],[4*d,2.35,.3,2.3]]){slab(w,3.4,l,d<0?WALL.yellow:WALL.shopBrick,x+a,1.7,z+b,scene);WALLS.push([x+a,z+b,w/2,l/2])}
 dressRoom(x,z,d,name==="Shop");sign(name,x+4.9*d,3.9,z)}
/* wardrobe in the house */
box(.8,2.6,2.6,"#7b553a",22.4,1.3,-15);for(let i=0;i<4;i++){const g=garment(["shirt","sweater","pants","hat"][i],scene);g.position.set(21.9,1.6,-15.9+i*.6);g.rotation.y=-1.57;g.scale.setScalar(.5)}
/* shop counter */
box(.9,1,3,"#a46a3f",-23,.5,-15);const keeper=person("#d1495b");keeper.position.set(-24,0,-15);keeper.rotation.y=1.57;
for(let i=0;i<64;i++){const a=i/64*6.2832,x=Math.cos(a)*30.3,z=Math.sin(a)*30.3;if(z<0&&Math.abs(x)<13.5||ROOMS.some(([rx,rz])=>Math.abs(x-rx)<5&&Math.abs(z-rz)<5))continue;box(.8,1.8,3.1,"#9a8f86",x,.9,z).rotation.y=-a}
for(let z=-27;z>-84;z-=3)for(const s of[-13.7,13.7])box(.8,1.8,3.1,"#9a8f86",s,.9,z);
for(let i=0;i<150;i++){const a=i*2.4,d=33+(i*7)%24,x=Math.cos(a)*d,z=Math.sin(a)*d;if(z<0&&Math.abs(x)<17)continue;if(i%4){cyl(.3,.4,1.6,"#7b553a",x,.8,z);cone(1.7,3.4,"#3f8a57",x,3.2,z)}else ball(1.3,"#77757d",x,.5,z)}
/* [from z, to z, colour]: pull, loom, sew, sell */
for(const[a,b,c]of[[-24.5,-13.5,"#ff6fa5"],[-12.8,.2,"#4aa3ff"],[2.4,9.8,"#ffc933"],[11.6,19.8,"#4cd98a"]]){const m=new T.Mesh(new T.PlaneGeometry(10,b-a),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.2,depthWrite:false}));m.rotation.x=-1.5708;m.position.set(0,.048,(a+b)/2);scene.add(m)}
const rings=ST.map(s=>{const m=new T.Mesh(new T.RingGeometry(2.45,2.7,48),new T.MeshBasicMaterial({color:"#ffffff",transparent:true,opacity:.3,depthWrite:false}));m.rotation.x=-1.5708;m.position.set(s.x,.06,s.z);scene.add(m);return m});
