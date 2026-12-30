/* shop menu with tabs and cut-out pictures. Replaces catalogue() from rules.js; load after it.
   A new item in data.js must be added to TABS (otherwise it shows under All only). */
const TABS=[["all","All"],["pull","Pulling Yarn","basket barrow reel loader wheel belt belt2 belt3 deep pull claws lgears bin bmotor"],
 ["loom","Loom","needles loom crank circ pedal motor auto drum mega twin dye1 dye2 dye3 dye4 gears"],
 ["sew","Sewing","sew sew2 sew3 sew4 sew5 sew6 tailor ctray csack ccart cbelt cbelt2"],
 ["sell","Selling","tray sack cart zip truck wrap shed"],["me","Player Upgrades","strap shoes unload"]];
/* improvements: a related machine's picture, or an icon for the player's own */
const PICS={deep:"basket",pull:"barrow",claws:"loader",lgears:"drum",bin:"belt",bmotor:"belt",gears:"needles",wrap:"tray",shed:"zip",strap:"🎒",shoes:"👟",unload:"📦"};
/* shown together with the machine they are fitted to */
const WITH={belt2:["belt"],belt3:["belt","belt2"],cbelt2:["cbelt"]},LONG=/^(belt|cbelt|zip)/;
let tab="all",shooter;const shots={};
function shot(id){if(id in shots)return shots[id];
 const objs=[id,...WITH[id]||[]].flatMap(i=>i==="loom"?[loom]:extras.filter(e=>e.userData.need===i));
 if(!objs.length)return shots[id]="";
 try{if(!shooter){const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(192,192);
   const sc=new T.Scene(),l=new T.DirectionalLight("#fff1cc",.42);l.position.set(30,50,20);sc.add(new T.HemisphereLight("#ffffff","#5c7a48",.7),l);shooter={r,sc}}
  const{r,sc}=shooter,was=objs.map(o=>[o,o.parent,o.visible]),box3=new T.Box3();
  for(const o of objs){sc.add(o);o.visible=true;box3.expandByObject(o)}
  const c=box3.getCenter(new T.Vector3()),s=box3.getSize(new T.Vector3());let h=s.length()*.46;
  /* long runs would be a thin line: frame a close-up of one end */
  if(LONG.test(id)){h=2;c.z=box3.min.z+1.8;c.y=Math.max(c.y,box3.max.y-1.2)}
  /* look from the side that faces the road */
  const cam=new T.OrthographicCamera(-h,h,h,-h,.1,200);cam.position.set(c.x+(c.x>0?-20:20),c.y+12,c.z+16);cam.lookAt(c);
  r.render(sc,cam);shots[id]=r.domElement.toDataURL();
  for(const[o,p,v]of was){p.add(o);o.visible=v}}catch(e){console.warn(e);shots[id]=""}
 return shots[id]}
catalogue=function(){const name=id=>EQ.find(e=>e[0]===id)[1],box=$("shop"),ids=(TABS.find(t=>t[0]===tab)[2]||"").split(" ");box.textContent="";
 const inTab=a=>tab==="all"||ids.includes(a[0]);
 const head=t=>{const h=document.createElement("h3");h.textContent=t;box.appendChild(h)};
 const card=(id,title,note,price,label,locked,level)=>{const p=PICS[id]||id,src=/\W/.test(p)?"":shot(p),el=document.createElement("div");el.className="up"+(locked?" locked":"");
  el.innerHTML=`<i>${src?`<img src="${src}" alt="">`:/\W/.test(p)?p:""}${level===undefined?"":`<em>${level}/4</em>`}</i><span>${title}</span><small>${note}</small><button ${label?"disabled":`data-id="${id}" data-price="${price}"`}>${label||"$"+fmt(price)}</button>`;box.appendChild(el)};
 const eq=EQ.filter(inTab).sort((a,b)=>a[2]-b[2]),ad=AD.filter(inTab);
 if(eq.length)head("Machines and equipment");
 for(const[id,title,price,needs,eff]of eq){const miss=needs.filter(x=>!S.o[x]);card(id,title,miss.length?`${eff}. Needs: ${miss.map(name).join(", ")} ($${fmt(price)})`:eff,price,S.o[id]?"Owned":miss.length?"Locked":"",miss.length>0)}
 if(ad.length)head("Improvements (4 levels each)");
 for(const[id,title,needs,eff,costs]of ad){const l=S.o[id]||0,open=needs.some(x=>S.o[x]);card(id,title,open?eff:`${eff}. Needs: ${needs.map(name).join(" or ")}`,costs[Math.min(l,3)],l>=4?"Maxed":open?"":"Locked",!open,l)}};
{const css=document.createElement("style");css.textContent=`
#shophead{flex-wrap:wrap}#tabs{display:flex;gap:4px;width:100%;overflow-x:auto}
#tabs button{flex:none;background:#eceef5;color:var(--ink)}#tabs button[aria-pressed=true]{background:var(--yarn);color:#fff}
#shop{grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.up{grid-template-columns:64px minmax(0,1fr) auto}.up i{grid-column:1;grid-row:1/span 2;position:relative;width:64px;height:64px;display:grid;place-items:center;font:400 34px sans-serif}
.up img{width:64px;height:64px}.up em{position:absolute;right:0;bottom:0;font:800 11px Nunito,sans-serif;background:var(--ink);color:#fff;border-radius:6px;padding:0 4px}
.up span,.up small{grid-column:2}.up button{grid-column:3}`;document.head.appendChild(css);
 const bar=document.createElement("div");bar.id="tabs";$("shophead").appendChild(bar);
 for(const[id,label]of TABS){const b=document.createElement("button");b.textContent=label;b.setAttribute("aria-pressed",id===tab);
  b.onclick=()=>{tab=id;for(const x of bar.children)x.setAttribute("aria-pressed",x===b);b.blur();shopKey=null;hud();$("shopbox").scrollTop=0};bar.appendChild(b)}}
