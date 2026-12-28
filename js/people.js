/* jointed people: hips, knees, shoulders and elbows are pivots that animate() swings */
const FOLK=[],SKINS=["#c98d66","#e0a47e","#a86f4c","#f0c39b","#8a5a3c"],HAIR=["#2b1d16","#4a2d20","#111111","#8a5a2b","#b9b6b0"],LEGS=["#333a5c","#4a4a55","#5b4636","#2f5d7c"];
function person(col,p=scene){const n=FOLK.length,skin=SKINS[n%5],hair=HAIR[(n*3)%5],leg=LEGS[(n*7)%4],g=group(0,0,0,p),body=group(0,0,0,g);
 const limb=(r,len,c,par)=>cyl(r,r*.82,len,c,0,-len/2,0,par);
 const legs=[-.14,.14].map(x=>{const hip=group(x,.9,0,body);limb(.12,.44,leg,hip);const knee=group(0,-.44,0,hip);ball(.1,leg,0,0,0,knee);limb(.1,.42,leg,knee);box(.18,.1,.32,"#2a211c",0,-.42,.07,knee);return{hip,knee}});
 cyl(.25,.23,.16,leg,0,.93,0,body);cyl(.29,.23,.55,col,0,1.27,0,body).scale.z=.7;ball(.29,col,0,1.52,0,body).scale.set(1,.45,.7);
 cyl(.08,.08,.12,skin,0,1.66,0,body);const head=group(0,1.88,0,body);ball(.22,skin,0,0,0,head);
 mesh(new T.SphereGeometry(.235,16,10,0,6.2832,0,1.35),hair,0,.015,-.02,head).rotation.x=-.3;if(n%2)ball(.14,hair,0,-.06,-.17,head);
 for(const x of[-.08,.08])ball(.028,"#222222",x,.01,.2,head);box(.09,.02,.02,"#8a3b3b",0,-.09,.2,head);ball(.035,skin,0,-.035,.22,head);
 const arms=[-1,1].map(k=>{const sh=group(k*.34,1.5,0,body);ball(.1,col,0,0,0,sh);limb(.085,.32,col,sh);const el=group(0,-.32,0,sh);ball(.07,col,0,0,0,el);limb(.065,.3,skin,el);ball(.075,skin,0,-.33,0,el);return{sh,el,k}});
 FOLK.push({g,body,head,legs,arms,x:0,z:0,ph:n*1.3,a:0});return g}
function animate(dt){if(!(dt>0))return;for(const f of FOLK){const{x,z}=f.g.position,d=Math.hypot(x-f.x,z-f.z);f.x=x;f.z=z;
  /* a: 0 standing, 1 walking. Big jumps are teleports, not steps */
  const moving=d>.002&&d<1;f.a+=((moving?1:0)-f.a)*Math.min(1,dt*10);if(moving)f.ph+=d*3.5;
  const a=f.a,carry=f.g.userData.carry,cheer=S.done&&!carry,idle=Math.sin(clock*1.6+f.ph);
  f.legs.forEach((l,i)=>{const w=f.ph+i*Math.PI;l.hip.rotation.x=Math.sin(w)*.55*a;l.knee.rotation.x=Math.max(0,-Math.cos(w))*.95*a});
  f.arms.forEach((m,i)=>{const w=f.ph+i*Math.PI;let up=-Math.sin(w)*.5*a+idle*.03,bend=-.12-.3*a,out=.09;
   if(carry){up=-.35;bend=-1.25;out=.04}if(f.g.userData.work){up=-.6+Math.sin(clock*9+i*Math.PI)*.15;bend=-.9}if(cheer){up=-2.6+Math.sin(clock*8+i)*.3;out=.35;bend=-.2}
   m.sh.rotation.set(up,0,m.k*out);m.el.rotation.x=bend});
  f.body.position.y=Math.abs(Math.cos(f.ph))*.05*a-.02*a;f.body.rotation.x=.05*a;f.head.rotation.y=Math.sin(clock*.5+f.ph)*.35*(1-a)}}
