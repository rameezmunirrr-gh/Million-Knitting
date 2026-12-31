/* Loose cloth: one thin knitted sheet folded back and forth, with rounded folds. Loads after town.js */
const WEAVES={},weave_=c=>{if(!WEAVES[c]){const m=WEAVES[c]=knit(c).clone();m.side=T.DoubleSide}return WEAVES[c]};
const FOLDS={};
function foldGeo(w,d,layers,gap){const key=[w,d,layers,gap].join();if(FOLDS[key])return FOLDS[key];
 const r=gap/2,flat=d-gap,arc=Math.PI*r,total=layers*flat+(layers-1)*arc,g=new T.PlaneGeometry(w,1,10,layers*16),p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++){const a=p.getX(i)/w*2,s=(p.getY(i)+.5)*total,k=Math.min(layers-1,Math.floor(s/(flat+arc))),q=s-k*(flat+arc),dir=k%2?-1:1;
  let z,y=k*gap;if(q<=flat)z=dir*(q-flat/2);else{const t=(q-flat)/r;z=dir*(flat/2+Math.sin(t)*r);y+=r*(1-Math.cos(t))}
  /* soft edges droop, and each layer creases a little differently */
  y+=Math.sin(a*4+k*2.1+z*14)*gap*.13-a**4*gap*.3;
  p.setXYZ(i,a*w/2*(1-.03*((k*3)%2))+Math.sin(z*11+k)*w*.012,y,z);uv.setXY(i,uv.getX(i)*w*1.6,s*1.6)}
 g.computeVertexNormals();return FOLDS[key]=g}
/* y is the underside of the stack */
function folded_(par,c,w,d,x=0,y=0,z=0,layers=3,gap=.022){const m=new T.Mesh(foldGeo(w,d,layers,gap),weave_(c));m.position.set(x,y,z);m.userData.cloth=true;par.add(m);return m}
