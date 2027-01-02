/* shop menu: tabs, then For sale (cheapest first), Locked, and Owned at the bottom. Styles are in style.css.
   A new item in data.js must be added to TABS (otherwise it shows under All only). */
const TABS=[["all","All"],["pull","Pull","basket barrow reel loader wheel belt belt2 belt3 deep pull claws lgears bin bmotor"],
 ["loom","Loom","needles loom crank circ pedal motor auto drum mega twin dye1 dye2 dye3 dye4 gears"],
 ["sew","Sewing","sew sew1 sew2 sew3 sew4 sew5 sew6 tailor train ctray csack ccart cbelt cbelt2"],
 ["sell","Selling","tray sack cart zip truck wrap shed"],["me","Player","strap shoes unload"]];
/* improvements: a related machine's picture, or an icon for the player's own */
const PICS={deep:"basket",pull:"barrow",claws:"loader",lgears:"drum",bin:"belt",bmotor:"belt",gears:"needles",train:"🧵",wrap:"tray",shed:"zip",strap:"🎒",shoes:"👟",unload:"📦"};
/* shown together with the machine they are fitted to */
const WITH={belt2:["belt"],belt3:["belt","belt2"],cbelt2:["cbelt"]},LONG=/^(belt|cbelt|zip)/;
let tab="all",shooter;const shots={};
function shot(id){if(id in shots)return shots[id];
 const objs=[id,...WITH[id]||[]].flatMap(i=>i==="loom"?[loom]:extras.filter(e=>e.userData.need===i));
 if(!objs.length)return shots[id]="";
 try{if(!shooter){const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(192,192);
   const sc=new T.Scene(),l=new T.DirectionalLight("#fff1cc",.42);l.position.set(30,50,20);sc.add(new T.HemisphereLight("#ffffff","#5c7a48",.7),l);shooter={r,sc}}
  const{r,sc}=shooter,was=objs.map(o=>[o,o.parent,o.visible]),box3=new T.Box3();
  /* a sack that is standing empty is still pictured upright */
  const tall=objs.map(o=>o.scale.y);for(const o of objs){o.scale.y=1;sc.add(o);o.visible=true;o.traverse(c=>c.layers.set(0));box3.expandByObject(o)}
  const c=box3.getCenter(new T.Vector3()),s=box3.getSize(new T.Vector3());let h=s.length()*.46;
  /* long runs would be a thin line: frame a close-up of one end */
  if(LONG.test(id)){h=2;c.z=box3.min.z+1.8;c.y=Math.max(c.y,box3.max.y-1.2)}
  /* look from the side that faces the road */
  const cam=new T.OrthographicCamera(-h,h,h,-h,.1,200);cam.position.set(c.x+(c.x>0?-20:20),c.y+12,c.z+16);cam.lookAt(c);
  r.render(sc,cam);shots[id]=r.domElement.toDataURL();
  was.forEach(([o,p,v],i)=>{p.add(o);o.visible=v;o.scale.y=tall[i]});}catch(e){console.warn(e);shots[id]=""}
 return shots[id]}
function catalogue(){const name=id=>EQ.find(e=>e[0]===id)[1],box=$("shop"),ids=(TABS.find(t=>t[0]===tab)[2]||"").split(" ");box.textContent="";
 const inTab=a=>tab==="all"||ids.includes(a.id),sale=[],locked=[],owned=[];
 for(const[id,title,price,needs,eff]of EQ){const miss=needs.filter(x=>!S.o[x]),it={id,title,note:eff,price};
  if(S.o[id])owned.push(it);else if(miss.length)locked.push({...it,miss:miss.map(name).join(" + ")});else sale.push(it)}
 for(const[id,title,needs,eff,costs]of AD){const level=S.o[id]||0,it={id,title,note:eff,price:costs[Math.min(level,3)],level};
  if(level>=4)owned.push(it);else if(needs.some(x=>S.o[x]))sale.push(it);else locked.push({...it,miss:needs.map(name).join(" or ")})}
 const card=(it,state)=>{const p=PICS[it.id]||it.id,src=/\W/.test(p)?"":shot(p),el=document.createElement("div");el.className="up "+state;
  const pips=it.level===undefined?"":`<span class="pips" aria-label="level ${it.level} of 4">${[0,1,2,3].map(i=>`<i${i<it.level?" class=on":""}></i>`).join("")}</span>`;
  el.innerHTML=`<div class="pic">${src?`<img src="${src}" alt="">`:/\W/.test(p)?p:""}</div><div class="what"><b>${it.title}</b>${pips}<small>${it.note}</small>${
   state==="sale"?`<div class="save"><i></i></div><em></em>`:state==="locked"?`<em>Needs ${it.miss}</em>`:""}</div>`+
   (state==="sale"?`<button data-id="${it.id}" data-price="${it.price}"><span></span>${cash(it.price)}</button>`
    :`<button disabled>${state==="owned"?`<span>✓</span>${it.level===undefined?"Owned":"Max"}`:`<span>🔒 Locked</span>${cash(it.price)}`}</button>`);return el};
 for(const[state,title,list]of[["sale","For sale",sale],["locked","Locked",locked],["owned","Owned",owned]]){
  const mine=list.filter(inTab);if(state!=="owned")mine.sort((a,b)=>a.price-b.price);if(!mine.length)continue;
  const h=document.createElement("h3");h.className=state;h.innerHTML=`${title} <span>${mine.length}</span>`;box.appendChild(h);
  for(const it of mine)box.appendChild(card(it,state))}
 /* each tab shows how many things in it are for sale */
 for(const b of $("tabs").children){const list=(TABS.find(t=>t[0]===b.dataset.tab)[2]||"").split(" ");b.dataset.ids=sale.filter(i=>b.dataset.tab==="all"||list.includes(i.id)).map(i=>i.price).join(" ")}
 shopRefresh()}
/* money changes all the time: recolour in place, so nothing moves under the pointer */
function shopRefresh(){for(const b of $("shop").querySelectorAll("button[data-price]")){const price=+b.dataset.price,can=S.money>=price-1e-6,el=b.parentElement;
  b.disabled=!can;el.classList.toggle("short",!can);el.classList.toggle("ready",can);b.firstChild.textContent=can?"Buy":"Save up";
  el.querySelector(".save i").style.width=Math.min(100,100*S.money/price)+"%";el.querySelector("em").textContent=can?"":`${cash(Math.ceil(price-S.money))} more needed`}
 for(const b of $("tabs").children){const n=(b.dataset.ids||"").split(" ").filter(p=>p&&S.money>=+p-1e-6).length,i=b.lastChild;i.textContent=n||"";i.hidden=!n}}
{const bar=document.createElement("div");bar.id="tabs";$("shophead").appendChild(bar);
 for(const[id,label]of TABS){const b=document.createElement("button");b.dataset.tab=id;b.innerHTML=`${label}<i hidden></i>`;b.setAttribute("aria-pressed",id===tab);
  b.onclick=()=>{tab=id;for(const x of bar.children)x.setAttribute("aria-pressed",x===b);b.blur();shopKey=null;hud();$("shop").scrollTop=0};bar.appendChild(b)}}
