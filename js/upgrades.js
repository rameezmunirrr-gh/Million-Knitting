/* things that appear with upgrades */
const extras=[];const add=(n,g)=>{g.userData.need=n;extras.push(g);return g};
const nani=add("auto",person("#8e5bd1"));
const goats=[0,1,2,3].map(i=>{const g=group();box(1,.55,.55,"#f3efe6",0,.7,0,g);ball(.27,"#f3efe6",.65,1,0,g);for(const a of[-.35,.35])for(const b of[-.18,.18])box(.12,.45,.12,"#555",a,.22,b,g);box(.55,.25,.6,"#c4356f",0,1.08,0,g);return add(i<2?"reel":"cart",g)});
const truck=add("truck",group());box(2.4,1.4,1.6,"#f4a300",0,1.2,0,truck);box(1,1,1.6,"#d1495b",1.75,1,0,truck);for(const a of[-.8,1.6])for(const b of[-.85,.85])ball(.35,"#222",a,.35,b,truck);
const factory=add("motor",group(-44,0,8));box(8,5,7,"#8d93b5",0,2.5,0,factory);for(const s of[-2,2])cyl(.6,.7,5,"#666c8c",s,7,0,factory);for(let i=-3;i<4;i+=2)box(.1,1.2,1,"#ffe27a",4.05,2.5,i,factory);
const crank=add("crank",group(-2.5,0,-3));box(1,1,1,"#666c8c",0,.5,0,crank);const wheel=mesh(new T.TorusGeometry(.45,.08,8,20),"#333",0,1.3,0,crank);
const spiders=Array.from({length:9},(_,i)=>{const g=group();ball(.6,"#2b2f45",0,0,0,g);for(let k=0;k<8;k++){const l=box(1.8,.1,.1,"#2b2f45",0,0,0,g);l.rotation.set(0,k*.8,.3)}return add(i<3?"belt":"loader",g)});
const cranes=[-1,1].map((s,i)=>{const g=group(s*20,0,-36);box(.8,22,.8,"#d98e04",0,11,0,g);box(14,.6,.6,"#d98e04",-s*6,22,0,g);const r=box(.1,8,.1,"#444",-s*12,18,0,g);ball(1.2,"#e8739f",-s*12,13,0,g);return add(i?"mega":"wheel",g)});
const ships=[0,1,2].map(i=>{const g=group();const b=ball(2,"#f28c52",0,0,0,g);b.scale.set(2.2,1,1);box(2.4,.8,1.2,"#7a3d55",0,-2.3,0,g);return add(i?"twin":"drum",g)});
/* trapped things */
const SPOTS=[[-4,-23],[5,-18],[-10,-8],[10,-6],[-16,5],[15,10],[-11,22],[-10,8],[20,16],[8,8]];
const finds=SPOTS.map(([x,z],i)=>{const g=group(x,0,z);g.visible=false;
 if(i==0){const b=cyl(.3,.3,.1,"#f2b134",0,.06,0,g)}
 if(i==1){ball(.45,"#5aa9e6",0,.45,0,g);const s=cyl(.08,.12,.6,"#5aa9e6",.55,.6,0,g);s.rotation.z=-.9}
 if(i==2){for(const s of[-.6,.6])mesh(new T.TorusGeometry(.45,.06,8,20),"#252a4a",s,.5,0,g);box(1.2,.1,.1,"#d1495b",0,.8,0,g);box(.1,.6,.1,"#d1495b",0,.7,0,g)}
 if(i==3){cyl(.05,.05,2.4,"#444",0,1.2,0,g);cone(1.3,.7,"#8e5bd1",0,2.5,0,g)}
 if(i==4){box(1.8,.9,.9,"#fff",0,.55,0,g);ball(.45,"#fff",1.1,.9,0,g);ball(.3,"#333",-.3,.9,.35,g)}
 if(i==5){box(2,1.2,.8,"#222",0,1,0,g);box(1.9,.1,.35,"#fff",0,.95,.55,g);for(const s of[-.8,.8])box(.15,.5,.15,"#222",s,.25,0,g)}
 if(i==6)house(0,0,"#f2c14e",0,g);
 if(i==7){box(5,2,2,"#f4a300",0,1.5,0,g);for(let k=-2;k<2;k++)box(.7,.7,2.05,"#cfefff",k*1.1+.4,1.9,0,g);for(const a of[-1.6,1.6])for(const b of[-1,1])ball(.45,"#222",a,.45,b,g)}
 if(i==8){cyl(1,1.5,9,"#fff",0,4.5,0,g);for(const y of[3,6])cyl(1.3,1.35,1,"#d1495b",0,y,0,g);ball(.9,"#ffe27a",0,9.6,0,g)}
 if(i==9){const p=cyl(1.4,1.4,.1,"#6b4a5e",0,.08,0,g);for(const[a,b]of[[-1.7,-1],[-.6,-2],[.6,-2],[1.7,-1]])cyl(.5,.5,.1,"#6b4a5e",a,.08,b,g)}
 return g});
const belt=add("belt",group());box(1,.12,16,"#555a70",-3,.55,-13,belt);const lumps=Array.from({length:9},()=>ball(.28,"#c4356f",-3,.85,0,belt));
const zipG=add("zip",group());for(const z of[-3,17])box(.12,4.6,.12,"#666c8c",4,2.3,z,zipG);box(.05,.05,20,"#333",4,4.5,7,zipG);const parcels=[0,1,2].map(()=>box(.4,.4,.5,"#d9a066",4,4.2,0,zipG));
const cars=["#2f86d6","#f4a300","#2a9d78"].map(c=>{const g=group();box(2,.8,3.6,c,0,.8,0,g);box(1.8,.7,1.8,"#cfefff",0,1.5,0,g);for(const a of[-1,1])for(const b of[-1.2,1.2])ball(.4,"#222",a,.4,b,g);return g});

