/* ---------- houses ---------- */
/* wall, roof and wallpaper patterns are painted on canvases. One tile covers 2 m on every surface */
const TILE=2;
function pattern(base,draw){const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");g.fillStyle=base;g.fillRect(0,0,256,256);draw(g);
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return new T.MeshLambertMaterial({map:t,emissiveMap:t,emissive:"#333333"})}
const fillR=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const bricks=(base,shades,mortar)=>pattern(mortar,g=>{for(let r=0;r<16;r++)for(let i=-1;i<8;i++){const x=i*32+(r%2)*16;fillR(g,shades[((i+8)*7+r*3)%shades.length],x+2,r*16+2,29,13);fillR(g,"rgba(255,255,255,.16)",x+2,r*16+2,29,2)}});
const boards=(base,h=28.444)=>pattern(base,g=>{for(let y=0;y<256;y+=h){fillR(g,"rgba(255,255,255,.3)",0,y,256,3);fillR(g,"rgba(0,0,0,.2)",0,y+h-4,256,4)}});
const plaster=(base,dots)=>pattern(base,g=>{for(let i=0;i<2600;i++)fillR(g,dots[i%dots.length],(i*97+i*i*13)%256,(i*57+i*i*31)%256,3,3)});
const shingles=(base,dark)=>pattern(base,g=>{for(let r=0;r<8;r++)for(let i=-1;i<9;i++){const x=i*32+(r%2)*16,y=r*32;g.fillStyle=(i+r*3+9)%4?base:dark;g.beginPath();g.moveTo(x,y);g.lineTo(x+31,y);g.lineTo(x+31,y+22);g.quadraticCurveTo(x+16,y+38,x,y+22);g.fill();g.strokeStyle="rgba(0,0,0,.35)";g.lineWidth=3;g.stroke()}});
const stones=()=>pattern("#8d857c",g=>{for(let r=0;r<6;r++)for(let i=-1;i<5;i++){const x=i*64+(r%2)*32,y=r*42.67;fillR(g,["#b7ada1","#a89e93","#c3bab0","#9d948a"][(i*5+r*3+20)%4],x+4,y+4,56,35)}});
const stripes=(base,line,dot)=>pattern(base,g=>{for(let x=0;x<256;x+=64){fillR(g,line,x,0,22,256);fillR(g,"#fff",x+26,0,3,256);for(let y=16;y<256;y+=64){g.fillStyle=dot;g.beginPath();g.arc(x+46,y+(x%128?32:0),7,0,7);g.fill()}}});
const damask=(base,line,dot)=>pattern(base,g=>{g.strokeStyle=line;g.lineWidth=5;for(let x=-256;x<512;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x+256,256);g.moveTo(x,256);g.lineTo(x+256,0);g.stroke()}g.fillStyle=dot;for(let y=32;y<256;y+=64)for(let x=0;x<=256;x+=64){g.beginPath();g.arc(x,y,8,0,7);g.fill()}});
const WALL={brick:bricks("#b5553d",["#b5553d","#a84a35","#c2664a","#9e4330"],"#d8cbbb"),shopBrick:bricks("#c9764a",["#c9764a","#bd6b42","#d68457"],"#ead9c4"),
 blue:boards("#8fbfd0"),yellow:boards("#f2c14e"),cream:plaster("#f1dfc0",["#e7d2ae","#f8ebd2","#dcc59e"]),white:plaster("#f4efe2",["#e9e2d2","#fffaf0"]),stone:stones()};
const ROOF={red:shingles("#a8433a","#8c332d"),slate:shingles("#56627a","#444f66"),plum:shingles("#7a3d55","#633044"),green:shingles("#4f7f64","#406a52")};
const PAPER={home:stripes("#f7e6c4","#e9b9a6","#c4356f"),shop:damask("#cfe3dc","#a9c9be","#2a9d78"),floor:boards("#b9875a",32)};
/* indoor surfaces get little light from the sky, so they light themselves more */
for(const m of[PAPER.home,PAPER.shop,PAPER.floor])m.emissive.set("#555555");
const CEILING=new T.MeshLambertMaterial({color:"#f3ead8",emissive:"#8a847a"});
/* stretches a geometry's UVs so that patterns keep the same size on large and small parts */
function scaleUV(geo,sizes){const uv=geo.attributes.uv,per=uv.count/sizes.length;for(let i=0;i<uv.count;i++){const[a,b]=sizes[Math.floor(i/per)];uv.setXY(i,uv.getX(i)*a/TILE,uv.getY(i)*b/TILE)}return geo}
function part(geo,mat,x,y,z,par){const m=new T.Mesh(geo,typeof mat==="string"?M(mat):mat);m.position.set(x,y,z);par.add(m);return m}
/* a box that takes a pattern or a plain colour */
const slab=(w,h,d,mat,x,y,z,par)=>part(scaleUV(new T.BoxGeometry(w,h,d),[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]]),mat,x,y,z,par);
/* two sloped roof sides and two triangle ends. w is across the slope, len along the ridge, which runs along z */
function gable(par,w,len,y,rise,roof,wall,over=.35){const half=w/2+over,slope=Math.hypot(half,rise),a=Math.atan2(rise,half);
 for(const s of[-1,1])slab(slope,.16,len+over*2,roof,s*half/2,y+rise/2,0,par).rotation.z=-s*a;
 slab(.22,.14,len+over*2+.05,"#4a3550",0,y+rise+.07,0,par);
 const sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(0,rise*(w/2)/half);
 for(const s of[-1,1]){const g=new T.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false});g.translate(0,0,-.1);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/TILE,uv.getY(i)/TILE);part(g,wall,0,y,s*(len/2-.1),par)}}
/* four sloped sides meeting at a point */
function hip(par,w,d,y,rise,roof){const g=new T.ConeGeometry(Math.SQRT1_2,1,4,1,true);g.rotateY(Math.PI/4);g.scale(w,rise,d);const flat=g.toNonIndexed();flat.computeVertexNormals();const uv=flat.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(w+d)*2/TILE,uv.getY(i)*Math.hypot(rise,w/2)/TILE);
 part(flat,roof,0,y+rise/2,0,par)}
/* everything below faces +z. Turn the group to face another way */
function pane(par,x,y,z,w=.9,h=1,shutter,flowers,ry=0){const g=group(x,y,z,par);g.rotation.y=ry;
 slab(w+.16,h+.16,.08,"#ffffff",0,0,0,g);slab(w,h,.06,"#9fd3ea",0,0,.03,g);slab(.05,h,.04,"#ffffff",0,0,.07,g);slab(w,.05,.04,"#ffffff",0,0,.07,g);slab(w+.3,.09,.2,"#e8ded0",0,-h/2-.12,.06,g);
 if(shutter)for(const s of[-1,1]){const x2=s*(w/2+.26);slab(.32,h+.1,.07,shutter,x2,0,.02,g);for(let i=-2;i<=2;i++)slab(.26,.035,.03,"#ffffff",x2,i*h*.17,.07,g)}
 if(flowers){slab(w+.1,.2,.24,"#8a5a32",0,-h/2-.27,.14,g);for(let i=0;i<6;i++){const fx=-w/2+.08+i*(w-.16)/5;part(new T.SphereGeometry(.09,8,6),i%2?"#3f8a57":["#ff6fa5","#ffd21f","#ffffff"][i%3],fx,-h/2-.13,.16,g)}}}
function door(par,x,z,col){slab(1.24,2.12,.1,"#ffffff",x,1.06,z,par);slab(1.02,1.96,.08,col,x,.98,z+.05,par);for(const y of[.55,1.35])slab(.7,.55,.03,"#ffffff",x,y,z+.095,par).scale.set(1,1,.3);
 for(const y of[.55,1.35])slab(.62,.47,.03,col,x,y,z+.11,par);part(new T.SphereGeometry(.06,10,8),"#ffd21f",x+.36,1,z+.15,par);slab(1.6,.16,.7,WALL.stone,x,.08,z+.35,par)}
function chimney(par,x,y,z,h=1.4){slab(.6,h,.6,WALL.brick,x,y,z,par);slab(.75,.14,.75,"#6e6a66",x,y+h/2+.07,z,par);part(new T.CylinderGeometry(.13,.16,.35,10),"#b5553d",x,y+h/2+.3,z,par)}
function porch(par,w,y,z,roof){slab(w,.12,1.1,roof,0,y,z+.5,par).rotation.x=.18;for(const s of[-1,1])part(new T.CylinderGeometry(.07,.09,y-.1,10),"#ffffff",s*(w/2-.15),(y-.1)/2,z+.92,par)}
/* draws the still parts of a building as one mesh per material, so detail costs little */
function merge(g){const by=new Map();g.updateMatrixWorld(true);const back=new T.Matrix4().copy(g.matrixWorld).invert(),old=[];
 g.traverse(m=>{if(m.isMesh){(by.get(m.material)||by.set(m.material,[]).get(m.material)).push(m);old.push(m)}});
 for(const[mat,list]of by){const out={position:[],normal:[],uv:[]};for(const m of list){const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(new T.Matrix4().multiplyMatrices(back,m.matrixWorld));for(const k in out)for(const v of q.attributes[k].array)out[k].push(v);q.dispose()}
  const all=new T.BufferGeometry();for(const k in out)all.setAttribute(k,new T.Float32BufferAttribute(out[k],k==="uv"?2:3));g.add(new T.Mesh(all,mat))}
 for(const m of old)m.parent.remove(m)}
/* four town houses, each a different shape */
const STYLES=[
 /* two floors of red brick, slate roof and a porch */
 g=>{slab(4.8,4.6,3.8,WALL.brick,0,2.3,0,g);slab(5,.3,4,WALL.stone,0,.15,0,g);const top=group(0,0,0,g);top.rotation.y=1.5708;gable(top,3.8,4.8,4.6,1.7,ROOF.slate,WALL.brick);
  door(g,0,1.9,"#2f5d7c");porch(g,2.2,2.55,1.9,ROOF.slate);for(const x of[-1.55,1.55])pane(g,x,1.5,1.93,.8,1,"#2f5d7c",true);for(const x of[-1.55,0,1.55])pane(g,x,3.55,1.93,.75,.9,"#2f5d7c");
  for(const s of[-1,1])pane(g,s*2.43,3.3,0,.8,.9,null,false,s*1.5708);chimney(g,1.5,5.6,-.6)},
 /* low blue cottage with a hip roof and a dormer window */
 g=>{slab(5.2,2.8,3.8,WALL.blue,0,1.4,0,g);slab(5.4,.25,4,WALL.stone,0,.12,0,g);for(const x of[-2.6,2.6])for(const z of[-1.9,1.9])slab(.18,2.8,.18,"#ffffff",x,1.4,z,g);hip(g,6,4.6,2.8,2.1,ROOF.red);
  slab(1.5,1,1.2,WALL.blue,0,3.55,1.2,g);const d=group(0,0,1.25,g);gable(d,1.5,1.25,4.05,.6,ROOF.red,WALL.blue,.15);pane(g,0,3.55,1.83,.7,.65);
  door(g,0,1.9,"#c0392b");porch(g,1.9,2.4,1.9,ROOF.red);for(const x of[-1.75,1.75])pane(g,x,1.45,1.93,.95,1,"#ffffff",true);for(const s of[-1,1])pane(g,s*2.63,1.5,0,1,1,null,false,s*1.5708);chimney(g,-1.6,3.9,-.4)},
 /* cream plaster with a round tower */
 g=>{slab(3.9,3.4,3.8,WALL.cream,-.55,1.7,0,g);const t=group(-.55,0,0,g);gable(t,3.9,3.8,3.4,1.9,ROOF.green,WALL.cream,.25);
  const tw=new T.CylinderGeometry(1.15,1.15,4.6,20);const uv=tw.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*7.2/TILE,uv.getY(i)*4.6/TILE);part(tw,WALL.cream,1.55,2.3,.75,g);part(new T.ConeGeometry(1.45,2,20),"#406a52",1.55,5.6,.75,g);part(new T.SphereGeometry(.12,10,8),"#ffd21f",1.55,6.65,.75,g);
  for(const y of[.12,2.6,4.55])part(new T.CylinderGeometry(1.22,1.22,.18,20),"#c9b49a",1.55,y,.75,g);pane(g,1.55,1.5,1.9,.6,.9);pane(g,1.55,3.55,1.9,.6,.8);
  door(g,-.7,1.9,"#7a4bb5");pane(g,-1.9,1.5,1.93,.55,1,null,true);pane(g,-.7,3,1.93,1.1,.7,null,false);pane(g,-2.53,1.6,0,1,1,"#7a4bb5",true,-1.5708);chimney(g,-1.7,4.7,-.8,1.1)},
 /* white house with dark timber frame and a steep roof */
 g=>{slab(4.6,3,3.8,WALL.white,0,1.5,0,g);slab(4.8,.5,4,WALL.stone,0,.25,0,g);gable(g,4.6,3.8,3,2.9,ROOF.plum,WALL.white,.45);const B="#5e3c22",z=1.93;
  for(const x of[-2.25,-.85,.85,2.25])slab(.16,2.6,.08,B,x,1.75,z,g);for(const y of[.56,2.95])slab(4.7,.16,.09,B,0,y,z,g);for(const s of[-1,1]){slab(.13,1.75,.08,B,s*1.55,1.75,z-.01,g).rotation.z=s*.7;slab(.13,1.7,.08,B,s*.75,3.9,z-.01,g).rotation.z=-s*.55}slab(.14,2.2,.08,B,0,4.1,z-.02,g);
  door(g,0,1.92,"#8a5a32");for(const x of[-1.55,1.55])pane(g,x,1.7,1.98,.8,.85,"#4f7f64",true);pane(g,0,3.7,1.98,.8,.8,null,true);for(const s of[-1,1])pane(g,s*2.33,1.7,0,.9,.9,null,false,s*1.5708);chimney(g,1.4,4.9,-.7,1.6)}];
function house(x,z,style,ry=0,par=scene){const g=group(x,0,z,par);g.rotation.y=ry;STYLES[style](g);merge(g);return g}
const HOMES=[[-25,1],[24.7,3],[-21,14],[10,24]];HOMES.forEach(([x,z],i)=>house(x,z,i,Math.atan2(-x,-z)));
/* the two walk-in buildings: walls are built in stations.js, everything else here. d: which way the door faces on x */
function dressRoom(x,z,d,shop){const g=group(x,0,z);g.rotation.y=d*Math.PI/2;
 /* from here +z is the front, the room is 7 wide (x) and 8 deep (z) */
 const wall=shop?WALL.shopBrick:WALL.yellow,paper=shop?PAPER.shop:PAPER.home,trim=shop?"#2a9d78":"#c4356f",roof=shop?ROOF.green:ROOF.plum;
 slab(7.3,.14,8.3,CEILING,0,3.47,0,g);gable(g,7,8,3.55,2.1,roof,wall,.4);chimney(g,shop?2:-2,5.3,-2,1.5);
 slab(6.6,.04,7.6,PAPER.floor,0,.11,0,g);
 /* wallpaper, skirting and rail on the inside faces */
 const lining=(w,px,pz,ry)=>{const q=group(px,0,pz,g);q.rotation.y=ry;slab(w,3.3,.03,paper,0,1.75,0,q);slab(w,.22,.05,"#ffffff",0,.22,.02,q);slab(w,.08,.05,trim,0,1.05,.02,q);slab(w,.12,.05,"#ffffff",0,3.33,.02,q)};
 lining(6.7,0,-3.83,0);lining(7.65,-3.33,0,1.5708);lining(7.65,3.33,0,-1.5708);for(const s of[-1,1])lining(2.15,s*2.27,3.83,Math.PI);
 part(new T.SphereGeometry(.22,12,10),"#ffe9a0",0,3.2,0,g);part(new T.CylinderGeometry(.02,.02,.3,6),"#444a63",0,3.38,0,g);
 /* door frame and lintel, front windows and corner posts */
 slab(2.4,.65,.3,wall,0,3.08,4,g);for(const s of[-1,1])slab(.16,2.75,.42,"#ffffff",s*1.22,1.37,4,g);slab(2.6,.16,.42,"#ffffff",0,2.78,4,g);slab(2.2,.06,.7,WALL.stone,0,.05,4.4,g);
 for(const s of[-1,1])pane(g,s*2.35,1.75,4.16,1.2,1.3,shop?null:"#c4356f",!shop);
 for(const a of[-1,1])for(const b of[-1,1])slab(.24,3.4,.24,"#ffffff",a*3.5,1.7,b*4,g);
 for(const s of[-1,1])for(const pz of[-2,2]){pane(g,s*3.66,1.8,pz,1.1,1.2,null,false,s*1.5708);pane(g,s*3.3,1.95,pz,1.1,1.1,null,false,-s*1.5708)}
 pane(g,0,4.45,4.02,.9,.8);
 if(shop){for(let i=0;i<8;i++)slab(.82,.08,.95,i%2?"#ffffff":"#2a9d78",-2.87+i*.82,2.72,4.55,g).rotation.x=.3;
  for(const y of[1.3,2.05]){slab(2.6,.07,.3,"#8a5a32",0,y,-3.66,g);for(let i=0;i<6;i++)part(new T.SphereGeometry(.14,10,8),["#c4356f","#4a90e2","#f4c430","#4caf6e","#9b6bd3","#e8739f"][(i+(y>1.5?3:0))%6],-1.05+i*.42,y+.17,-3.66,g)}}
 else{porch(g,2.6,2.95,4,roof);slab(2.6,.03,3,"#c4356f",0,.14,0,g);slab(2.2,.035,2.6,"#f7e6c4",0,.145,0,g);
  for(const[px,c]of[[-1.3,"#5aa9e6"],[0,"#e8739f"],[1.3,"#4caf6e"]]){slab(.9,.7,.05,"#8a5a32",px,2.1,-3.78,g);slab(.74,.54,.03,"#f8f0dc",px,2.1,-3.74,g);part(new T.SphereGeometry(.17,10,8),c,px,2.08,-3.73,g).scale.z=.15}}
 merge(g)}
