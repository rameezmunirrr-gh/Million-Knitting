/* A realistic jute sack, both parked and in your arms: woven burlap, lumpy filled body, gathered neck,
   stitched side seams, twisted rope tie, sewn patch and loose fibres. Loads after carry.js. No image files */
{
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const canvas=(n,draw)=>{const c=document.createElement("canvas");c.width=c.height=n;draw(c.getContext("2d"),n);return c};
const tex=(c,rx=1,ry=1)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
/* the weave: uneven threads passing over and under each other. A second canvas holds their height */
const N=512,STEP=8,high=canvas(N,g=>{g.fillStyle="#000";g.fillRect(0,0,N,N)}),
 cloth=canvas(N,g=>{g.fillStyle="#6e5230";g.fillRect(0,0,N,N);const h=high.getContext("2d");
  const warp=Array.from({length:N/STEP},()=>[rnd(),rnd()]),weft=warp.map(()=>[rnd(),rnd()]);
  for(let i=0;i<N/STEP;i++)for(let j=0;j<N/STEP;j++){const up=(i+j)%2,[a,b]=up?warp[i]:weft[j],w=5+a*3,l=STEP+2,
    x=i*STEP+(STEP-(up?w:l))/2,y=j*STEP+(STEP-(up?l:w))/2,lit=50+b*16+rnd()*6;
   g.fillStyle=`hsl(${33+b*6},${38+a*10}%,${lit}%)`;g.fillRect(x,y,up?w:l,up?l:w);
   g.fillStyle="rgba(255,236,190,.28)";g.fillRect(x+(up?w*.3:0),y+(up?0:w*.3),up?1.5:l,up?l:1.5);
   const v=150+a*90|0;h.fillStyle=`rgb(${v},${v},${v})`;h.fillRect(x+1,y+1,(up?w:l)-2,(up?l:w)-2)}
  for(let i=0;i<2600;i++){const x=rnd()*N,y=rnd()*N,a=rnd()*6.3,d=3+rnd()*12;g.strokeStyle=rnd()<.5?"rgba(70,48,22,.35)":"rgba(244,222,170,.4)";g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);g.stroke()}}),
 normals=canvas(N,g=>{const s=high.getContext("2d").getImageData(0,0,N,N).data,out=g.createImageData(N,N),at=(x,y)=>s[(((y+N)%N)*N+(x+N)%N)*4]/255;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(at(x-1,y)-at(x+1,y))*1.6,dy=(at(x,y+1)-at(x,y-1))*1.6,m=Math.hypot(dx,dy,1),k=(y*N+x)*4;
   out.data.set([128+127*dx/m,128+127*dy/m,128+127/m,255],k)}g.putImageData(out,0,0)});
const std=o=>new T.MeshStandardMaterial(Object.assign({roughness:.96,metalness:0},o)),
 bumps=tex(normals,4,3),SKIN=std({map:tex(cloth,4,3),normalMap:bumps,vertexColors:true,side:T.DoubleSide}),
 FAR=new T.MeshLambertMaterial({map:SKIN.map,vertexColors:true,side:T.DoubleSide}),
 ROPE=std({color:"#b89a63",map:tex(cloth,6,.5)}),THREAD=std({color:"#4a3620"}),
 FUZZ=new T.LineBasicMaterial({color:"#c9a96e",transparent:true,opacity:.75});
/* the shape: radius and height from base to mouth */
const side=new T.CatmullRomCurve3([[0,.004],[.31,0],[.45,.05],[.5,.18],[.49,.36],[.44,.55],[.33,.75],[.18,.9],[.097,.96],[.1,1],[.17,1.08],[.26,1.17]].map(([r,y])=>new T.Vector3(r,y,0)),false,"centripetal");
const step=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},bell=(x,w)=>Math.exp(-x*x/(w*w));
/* a: angle round the sack, 0 is the front. v: 0 at the base, 1 at the mouth */
function surf(a,v,out=0){const p=side.getPoint(v),y=p.y,belly=step(.04,.2,y)*(1-step(.5,.8,y)),neck=step(.55,.85,y)*(1-.75*bell(y-.975,.035));
 const lumps=belly*(.026*Math.sin(a*3+y*7)+.018*Math.sin(a*5-y*13+2)+.01*Math.sin(a*9+y*21)),
  folds=neck*.026*Math.pow(Math.abs(Math.sin(a*7.5+Math.sin(a*3)*1.4)),.6)-neck*.016,
  creases=bell(y-.08,.07)*.014*Math.sin(a*13+y*30),seams=.014*(bell(a-1.5708,.06)+bell(a+1.5708,.06))*(1-step(.8,.95,y));
 const r=p.x>.001?p.x+lumps+folds+creases+seams+out:0,mouth=step(1.02,1.17,y);
 return new T.Vector3(Math.sin(a)*r,y+mouth*(.028*Math.sin(a*5+1)+.016*Math.sin(a*11))+belly*.006*Math.sin(a*4),Math.cos(a)*r*(1-.08*belly))}
function grid(cols,rows,a0,a1,v0,v1,out){const pos=[],uv=[],col=[],idx=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const a=a0+(a1-a0)*i/cols,v=v0+(v1-v0)*j/rows,p=surf(a,v,out);pos.push(p.x,p.y,p.z);uv.push(i/cols,j/rows);
  /* baked shade: dusty base, tight neck and the bottoms of folds are darker */
  const neck=step(.6,.85,p.y),s=(.72+.28*step(0,.22,p.y))*(1-.3*bell(p.y-.965,.06))*(1-neck*.22*(1-Math.abs(Math.sin(a*7.5+Math.sin(a*3)*1.4))))+.04*Math.sin(a*4+p.y*9);col.push(s,s*.985,s*.95)}
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=j*(cols+1)+i,u=k+cols+1;idx.push(k,k+1,u,k+1,u+1,u)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 if(a1-a0>6){const n=g.attributes.normal;for(let j=0;j<=rows;j++){const a=j*(cols+1),b=a+cols,m=new T.Vector3().fromBufferAttribute(n,a).add(new T.Vector3().fromBufferAttribute(n,b)).normalize();n.setXYZ(a,m.x,m.y,m.z);n.setXYZ(b,m.x,m.y,m.z)}}
 return g}
const put=(g,geo,mat)=>{const m=new T.Mesh(geo,mat);g.add(m);return m},vec=(x,y,z)=>new T.Vector3(x,y,z),
 tube=(g,pts,r,mat,seg=48)=>put(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),seg,r,5),mat);
/* rope: two strands twisted round a path */
function rope(g,pts,twists){const path=new T.CatmullRomCurve3(pts),n=twists*8,f=path.computeFrenetFrames(n);
 for(const ph of[0,Math.PI])tube(g,Array.from({length:n+1},(_,i)=>{const a=i/n*twists*6.283+ph;return path.getPointAt(i/n).addScaledVector(f.normals[i],Math.cos(a)*.011).addScaledVector(f.binormals[i],Math.sin(a)*.011)}),.013,ROPE,n)}
const patch=std({normalMap:bumps,map:tex(canvas(256,g=>{g.drawImage(cloth,0,0,256,256);g.fillStyle="rgba(240,226,196,.72)";g.fillRect(0,0,256,256);
 g.strokeStyle="#6a4a28";g.lineWidth=5;g.setLineDash([14,9]);g.strokeRect(13,13,230,230);g.setLineDash([]);
 g.strokeStyle="rgba(150,34,84,.85)";g.lineWidth=7;g.beginPath();g.arc(128,122,66,0,6.3);g.stroke();
 for(let i=0;i<3;i++){g.beginPath();g.ellipse(128,122,64,22+i*7,i*1.05+.5,0,6.3);g.stroke()}
 g.beginPath();g.moveTo(170,173);g.bezierCurveTo(205,215,150,222,96,210);g.stroke()}))});
function sackModel(g,skin){
 put(g,grid(72,52,-Math.PI,Math.PI,0,1,0),skin);
 /* rope and thread are joined by material at the end, to keep the draw calls few */
 const bits=group(0,0,0,g);
 put(g,grid(12,10,-.43,.43,.25,.48,.009),patch);
 /* hem at the mouth */
 tube(bits,Array.from({length:73},(_,i)=>surf(-Math.PI+i/72*6.283,1,.002)),.009,ROPE,72);
 /* hand stitches up both side seams */
 for(const s of[-1.5708,1.5708])for(let i=0;i<30;i++){const v=.12+i*.022,j=i%2?.035:-.035;tube(bits,[surf(s-j,v,.006),surf(s+j,v+.012,.006)],.0045,THREAD,1)}
 /* tie: three turns, a knot and two hanging ends */
 rope(bits,Array.from({length:49},(_,i)=>{const a=i/48*6.283*3;return vec(Math.sin(a)*.128,.94+i*.0011,Math.cos(a)*.128)}),24);
 put(bits,new T.TorusKnotGeometry(.026,.015,32,6,2,3),ROPE).position.set(.03,.965,.142);
 for(const pts of[[[.03,.96,.15],[.09,.9,.24],[.13,.78,.33],[.17,.65,.43]],[[.02,.96,.15],[-.02,.88,.25],[-.07,.77,.34],[-.06,.68,.41]]]){
  rope(bits,pts.map(p=>vec(...p)),9);const e=pts[3];for(let i=0;i<14;i++)tube(bits,[vec(...e),vec(e[0]+(rnd()-.5)*.06,e[1]-.04-rnd()*.04,e[2]+(rnd()-.5)*.05)],.0028,ROPE,1)}
 /* loose fibres along the mouth and across the body */
 const fz=[];for(let i=0;i<1100;i++){const edge=i<500,a=rnd()*6.283,v=edge?.995:.05+rnd()*.85,p=surf(a,v),d=edge?.035:.018;
  const q=p.clone().add(vec(Math.sin(a)*d*rnd()+(rnd()-.5)*.02,(edge?rnd()*d:(rnd()-.5)*.02),Math.cos(a)*d*rnd()+(rnd()-.5)*.02));fz.push(p.x,p.y,p.z,q.x,q.y,q.z)}
 const lg=new T.BufferGeometry();lg.setAttribute("position",new T.Float32BufferAttribute(fz,3));g.add(new T.LineSegments(lg,FUZZ));merge(bits)}
/* the parked sack, with a soft shadow where it rests */
const parked=gear_("sack");parked.clear();sackModel(parked,FAR);
const shade=tex(canvas(128,g=>{const r=g.createRadialGradient(64,64,20,64,64,64);r.addColorStop(0,"rgba(30,20,10,.5)");r.addColorStop(1,"rgba(30,20,10,0)");g.fillStyle=r;g.fillRect(0,0,128,128)}));
const floor=put(parked,new T.PlaneGeometry(1.35,1.3),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}));floor.rotation.x=-Math.PI/2;floor.position.y=.012;
/* the one in your arms: same sack, same size and place as before so your hands still meet it */
const held=inArms.sack;held.clear();const body=group(0,-.42,0,held);body.scale.setScalar(.52);sackModel(body,SKIN);
/* the parked sack settles only a little, not squashed flat */
const fill=fillCarriers;fillCarriers=function(){fill();parked.scale.y=.86};
}
