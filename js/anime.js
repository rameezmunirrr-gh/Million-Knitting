/* a flat, pointed lock of hair along a curve */
function lock(par,mat,pts,w){const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),pos=[],id=[],N=14,M=8;
 for(let i=0;i<=N;i++){const u=i/N,p=curve.getPoint(u),d=curve.getTangent(u),out=p.clone().normalize(),a=new T.Vector3().crossVectors(d,out).normalize(),b=new T.Vector3().crossVectors(a,d),r=w*Math.min(1,.55+u*2)*(1-u**2.2);
  for(let j=0;j<M;j++){const q=j/M*6.2832,v=p.clone().addScaledVector(a,Math.cos(q)*r).addScaledVector(b,Math.sin(q)*r*.32);pos.push(v.x,v.y,v.z)}}
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const s=i*M+j,n=i*M+(j+1)%M;id.push(s,n,s+M,n,n+M,s+M)}
 const g=new T.BufferGeometry();g.setIndex(id);g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();const m=new T.Mesh(g,mat);par.add(m);return m}
/* adult head: long face, straight sides, firm jaw, broad chin */
const PROF=[[-.236,0,.10],[-.232,.045,.135],[-.215,.074,.155],[-.185,.103,.158],[-.14,.132,.16],[-.07,.145,.168],[0,.149,.17],[.07,.153,.176],[.13,.15,.178],[.18,.136,.165],[.22,.1,.13],[.24,.055,.08],[.248,0,0]];
function prof(y,k){const n=PROF.length;for(let i=1;i<n;i++){const a=PROF[i-1],b=PROF[i];if(y<=b[0]){const h=b[0]-a[0],t=Math.max(0,(y-a[0])/h),p=PROF[i-2]||a,q=PROF[i+1]||b,
 m0=(b[k]-p[k])/(b[0]-p[0])*h,m1=(q[k]-a[k])/(q[0]-a[0])*h,t2=t*t,t3=t2*t;return Math.max(0,a[k]*(2*t3-3*t2+1)+m0*(t3-2*t2+t)+b[k]*(3*t2-2*t3)+m1*(t3-t2))}}return 0}
function point(y,a,s){const sx=Math.sin(a),cz=Math.cos(a),f=v=>Math.sign(v)*Math.abs(v)**.82;
 const back=y<-.1?Math.max(.45,1+(y+.1)*4):1.08;const x=f(sx)*prof(y,1)*s,h=y>.025||y<-.098?0:y>-.066?(.025-y)/.091:Math.cos((-.066-y)/.032*1.5708),w=.014+.009*Math.exp(-(((y+.07)/.016)**2));
 return[x,y,f(cz)*(cz>0?prof(y,2):prof(y,1)*back*1.12)*s+(cz>0?NOSE*h*Math.exp(-((x/w)**2)):0)]}
function shellGeo(low,s,top=()=>.248){const NA=88,NY=56,pos=[],uv=[],id=[];
 for(let j=0;j<=NA;j++){const u=j/NA*2-1,a=Math.sign(u)*Math.abs(u)**1.4*3.14159;for(let i=0;i<=NY;i++){const l=low(a),y=l+(top(a)-l)*i/NY,q=point(y,a,s);pos.push(...q);if(q[2]>0)uv.push(.5+q[0]/.44,.5+y/.48);else uv.push(.01,.01)}}
 for(let j=0;j<NA;j++)for(let i=0;i<NY;i++){const q=j*(NY+1)+i,n=q+NY+1;id.push(q,n,q+1,n,n+1,q+1)}
 const g=new T.BufferGeometry();g.setIndex(id);g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g}
function manPaint(skin,iris,hair){const c=document.createElement("canvas");c.width=c.height=512;const g=c.getContext("2d");g.fillStyle=skin;g.fillRect(0,0,512,512);
 const X=x=>(.5+x/.44)*512,Y=y=>(.5-y/.48)*512,el=(x,y,a,b,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
 for(let i=0;i<2600;i++){const x=(Math.random()-.5)*.24,y=-.09-Math.random()*.145;if(Math.abs(x)<.045&&y>-.15&&y<-.105)continue;el(X(x),Y(y),1,1,"rgba(60,40,35,.22)")}
 for(const k of[-1,1]){const x=X(k*.062),y=Y(.012);el(x,y-5,35,20,"rgba(150,85,65,.16)");
  g.save();g.beginPath();g.moveTo(x-28,y);g.quadraticCurveTo(x,y-19,x+28,y-1);g.quadraticCurveTo(x,y+13,x-28,y);g.clip();g.fillStyle="#f4eeea";g.fillRect(x-30,y-20,60,40);el(x,y-2,11.5,11.5,iris);el(x,y-2,5,5,"#120b08");el(x-4,y-6,3,3,"#fff");g.restore();
  g.lineCap="round";g.strokeStyle="#3a221c";g.lineWidth=4.5;g.beginPath();g.moveTo(x-29,y);g.quadraticCurveTo(x,y-20,x+30,y-2);g.stroke();
  g.strokeStyle="rgba(110,65,55,.55)";g.lineWidth=2;g.beginPath();g.moveTo(x-22,y+6);g.quadraticCurveTo(x,y+14,x+23,y+3);g.stroke();
  g.fillStyle=hair;g.beginPath();g.moveTo(x-k*36,y-27);g.quadraticCurveTo(x,y-46,x+k*38,y-37);g.lineTo(x+k*40,y-31);g.quadraticCurveTo(x,y-33,x-k*34,y-17);g.fill()}
 for(const k of[-1,1]){el(X(k*.022),Y(-.082),9,7,"rgba(150,75,60,.28)");el(X(k*.016),Y(-.087),5,2.5,"rgba(70,30,25,.6)")}
 g.fillStyle="#b9675f";g.beginPath();g.moveTo(X(-.05),Y(-.129));g.quadraticCurveTo(X(-.018),Y(-.111),X(0),Y(-.119));g.quadraticCurveTo(X(.018),Y(-.111),X(.05),Y(-.129));g.quadraticCurveTo(X(0),Y(-.156),X(-.05),Y(-.129));g.fill();
 g.strokeStyle="#6e332f";g.lineWidth=2.5;g.beginPath();g.moveTo(X(-.05),Y(-.129));g.quadraticCurveTo(X(0),Y(-.134),X(.05),Y(-.129));g.stroke();
 const t=new T.CanvasTexture(c);t.anisotropy=4;return t}
let NOSE=.036;const MANP=PROF.map(p=>[...p]);
const WOMANP=[[-.222,0,.105],[-.215,.032,.132],[-.195,.06,.146],[-.165,.087,.15],[-.12,.116,.155],[-.06,.135,.163],[0,.14,.165],[.07,.145,.172],[.13,.144,.174],[.18,.13,.162],[.22,.096,.128],[.24,.053,.078],[.248,0,0]];
const useProf=p=>{PROF.length=0;PROF.push(...p)};
function womanPaint(skin,iris,hair){const c=document.createElement("canvas");c.width=c.height=512;const g=c.getContext("2d");g.fillStyle=skin;g.fillRect(0,0,512,512);
 const X=x=>(.5+x/.44)*512,Y=y=>(.5-y/.48)*512,el=(x,y,a,b,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
 for(const k of[-1,1]){const x=X(k*.06),y=Y(.008);el(x,y-7,36,21,"rgba(160,90,70,.17)");
  const r=g.createRadialGradient(x+k*12,y+62,2,x+k*12,y+62,40);r.addColorStop(0,"rgba(215,100,90,.24)");r.addColorStop(1,"rgba(215,100,90,0)");g.fillStyle=r;g.fillRect(x-55,y+15,120,95);
  g.save();g.beginPath();g.moveTo(x-30,y+2);g.quadraticCurveTo(x,y-24,x+31,y-4);g.quadraticCurveTo(x,y+16,x-30,y+2);g.clip();g.fillStyle="#f7f2ef";g.fillRect(x-34,y-24,70,48);el(x,y-2,13.5,13.5,iris);el(x,y-2,5.5,5.5,"#14100e");el(x-4,y-7,3.5,3.5,"#fff");g.restore();
  g.lineCap="round";g.strokeStyle="#2a1812";g.lineWidth=5.5;g.beginPath();g.moveTo(x-k*31,y+1);g.quadraticCurveTo(x,y-26,x+k*33,y-5);g.lineTo(x+k*40,y-11);g.stroke();
  g.strokeStyle=hair;g.lineWidth=7;g.beginPath();g.moveTo(x-k*32,y-30);g.quadraticCurveTo(x+k*8,y-52,x+k*40,y-32);g.stroke()}
 for(const k of[-1,1])el(X(k*.015),Y(-.087),4.5,2.3,"rgba(100,45,35,.5)");
 g.fillStyle="#bd6c68";g.beginPath();g.moveTo(X(-.047),Y(-.125));g.quadraticCurveTo(X(-.018),Y(-.102),X(0),Y(-.112));g.quadraticCurveTo(X(.018),Y(-.102),X(.047),Y(-.125));g.quadraticCurveTo(X(0),Y(-.162),X(-.047),Y(-.125));g.fill();
 g.strokeStyle="#7d3a38";g.lineWidth=2.5;g.beginPath();g.moveTo(X(-.047),Y(-.125));g.quadraticCurveTo(X(0),Y(-.129),X(.047),Y(-.125));g.stroke();
 const t=new T.CanvasTexture(c);t.anisotropy=4;return t}

const HEADS={};
const keep=(key,make)=>HEADS[key]||(HEADS[key]=make());
const put=(par,g,m)=>{const x=new T.Mesh(g,m);par.add(x);return x};
const sstep=(a,b,v)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u)};
function wisp(par,key,m,pts,w){const c=HEADS[key];if(c)return put(par,c,m);const x=lock(par,m,pts,w);HEADS[key]=x.geometry;return x}
/* replaces the old face(): called by person() for everyone */
face=function(head,skin,hair,n){const woman=!window.forceMan&&n%2===1,style=Math.floor(n/2)%3,w=woman?"w":"m";
 useProf(woman?WOMANP:MANP);NOSE=woman?.028:.036;
 const iris=["#5a3418","#3b2416","#5d8793","#4a6b3a"][n%4];
 const skinM=keep("s"+w+skin+hair+iris,()=>new T.MeshLambertMaterial({map:(woman?womanPaint:manPaint)(skin,iris,hair),emissive:"#1c100c"}));
 const hm=keep("h"+hair,()=>new T.MeshPhongMaterial({color:hair,specular:"#2a2220",shininess:18,side:T.DoubleSide}));
 put(head,keep("face"+w,()=>shellGeo(()=>woman?-.222:-.236,1)),skinM);
 mesh(geo("neck"+w,()=>new T.CylinderGeometry(woman?.064:.092,woman?.078:.1,.21,20)),skin,0,-.2,-.02,head);
 for(const k of[-1,1])oval(woman?.033:.04,skin,k*(woman?.142:.153),-.012,-.012,.36,1.2,.8,head);
 const cap=(key,low,grow)=>put(head,keep(key,()=>shellGeo(low,grow)),hm);
 if(!woman){/* short sides; style 0 swept up, 1 close crop, 2 side parting */
  cap("mcap",a=>{const t=Math.abs(a);return t<.75?.158:t<1.25?.158-.2*sstep(.75,1.25,t):t<1.75?-.042+.07*sstep(1.4,1.75,t):.028-.15*sstep(1.75,2.5,t)},style===1?1.03:1.045);
  if(style!==1)for(let i=0;i<11;i++){const u=i/10,x=-.12+.24*u,h=(style?.018:.045)*(1-Math.abs(u-.45)),dx=style?.07:.02;
   wisp(head,"q"+style+i,hm,[[x,.165,.172-x*x*2.2],[x+dx,.228+h,.15-x*x],[x+dx+.02,.248+h*.7,.04],[x+.035,.215,-.1]],.036)}
  if(n%3===0)put(head,keep("beard",()=>shellGeo(()=>-.237,1.025,a=>-.152+.11*sstep(.55,1.5,Math.abs(a)))),hm)}
 else{/* style 0 bun, 1 bob, 2 ponytail */
  if(style===1)cap("wbob",a=>{const t=Math.abs(a);return t<.95?.18-.1*sstep(0,.95,t):.08-.27*sstep(.95,1.3,t)},1.09);
  else{cap("wcap",a=>{const t=Math.abs(a);return t<1.15?.18-.1*sstep(0,1.15,t):t<1.8?.08-.04*sstep(1.15,1.8,t):.04-.16*sstep(1.8,2.6,t)},1.05);
   if(style===0)oval(.082,hair,0,.02,-.2,1.05,.95,.8,head);
   else wisp(head,"tail",hm,[[0,.11,-.18],[0,.09,-.27],[0,-.05,-.28],[0,-.2,-.24]],.065)}
  for(const k of[-1,1])wisp(head,"f"+k,hm,[[k*.105,.17,.162],[k*.152,.08,.15],[k*.155,-.04,.13],[k*.14,-.14,.11]],.008)}
 if(n%5===2){const f="#2a2a33";for(const k of[-1,1]){mesh(geo("spec2",()=>new T.TorusGeometry(.036,.004,6,20)),f,k*.061,.01,.19,head);box(.006,.006,.2,f,k*.148,.014,.09,head).rotation.y=-k*.46}box(.05,.005,.005,f,0,.018,.19,head)}
 useProf(MANP);NOSE=.036};
