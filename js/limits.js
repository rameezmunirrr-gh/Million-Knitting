/* How many finished goods each table holds, and the counter floating over it.
   The limit is there so you can carry a load on without first using up everything that is waiting.
   By hand it is 16 rounds of the machine, about half a minute of work at most. Automated, it is far out of reach. */
const roomy=per=>Math.max(1e6,1000*per);
const outCap=()=>P.auto?roomy(P.K):16*(P.K<=2?1:P.K);          /* cloth on the knitting table */
const sewnCap=()=>P.tailor?roomy(P.SK):16*P.SK;                /* clothes on the sewing table */
const outRoom=()=>Math.max(0,outCap()-S.out),sewnRoom=()=>Math.max(0,sewnCap()-S.sewn);
function counter(x,y,z){const c=document.createElement("canvas");c.width=384;c.height=112;const tex=new T.CanvasTexture(c),s=new T.Sprite(new T.SpriteMaterial({map:tex}));
 s.position.set(x,y,z);s.visible=false;scene.add(s);let was="";
 const show=(have,cap,auto,word)=>{s.visible=!S.done&&!rv&&have>=.001;if(!s.visible)return;
  const full=!auto&&cap-have<.001,n=Math.ceil(have-.001),text=auto?`${fmt(n)} ${word}`:full?`${fmt(n)}/${fmt(cap)} full`:`${fmt(n)}/${fmt(cap)}`;
  const k=Math.max(.45,Math.min(1,Math.hypot(me.x-x,me.z-z)/9));s.scale.set(1.9*k,.55*k,1);
  if(text===was)return;was=text;const g=c.getContext("2d");g.fillStyle=full?"#c4356f":"#fff";g.fillRect(0,0,384,112);g.fillStyle=full?"#fff":"#252a4a";
  let px=64;do{g.font=`800 ${px}px Nunito,sans-serif`;px-=4}while(g.measureText(text).width>360);g.textAlign="center";g.textBaseline="middle";g.fillText(text,192,58);tex.needsUpdate=true};
 show.hide=()=>s.visible=false;return show}
const outCount=counter(11,2.15,0),sewnCount=counter(1.75,1.7,10.9),
 /* the yarn waiting for the loom and the cloth waiting to be sewn */
 binCount=counter(12.2,1.75,-5.2),clothCount=counter(-1.7,1.6,10.45);
function limitTick(){outCount(S.out,outCap(),P.auto,"cloth");sewnCount(S.sewn,sewnCap(),P.tailor,"clothes");
 binCount(S.o.belt?S.bin:0,P.bin,true,"m yarn");clothCount(S.cloth,0,true,"m cloth")}
