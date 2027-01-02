const $=id=>document.getElementById(id),KEY="yarn-mountain-3d-v2";
if(!window.THREE){$("intro").firstElementChild.textContent="The 3D engine did not load. Check your connection and reload.";throw new Error("three missing")}
const fill=()=>({v:2,money:0,used:0,o:{},n:0,hand:null,hn:0,made:0,ht:0,bin:0,out:0,cloth:0,sewn:0,first:0,time:0,done:false,dm:[[0,[0]]]});
/* dye colours owned; 0 is the plain pink */
function owned(o){return[0,1,2,3,4].filter(i=>!i||o["dye"+i])}
let S=fill();try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.o){S=Object.assign(fill(),x);if(!x.dm)S.dm=[[0,owned(x.o)]];
 /* older saves: the zipline and truck also carried cloth, so give the conveyors that now do it */
 if(!x.v&&(S.o.zip||S.o.truck)){S.o.cbelt=1;if(S.o.truck){S.o.cbelt2=1;S.o.zip=1}}
 /* the treadle came later: anyone with a better machine has passed it */
 if([2,3,4,5,6].some(i=>S.o["sew"+i]))S.o.sew1=1}}catch(e){}
let autoQty=0; /* clothes sold by the zipline and truck since the last buyer */
let P=params(S.o,S.n),sound=false,ac,shopKey=null,shopShut=true,playing=false,job=null,kp=0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const fmt=n=>n>=1e9?(n/1e9).toFixed(1)+"B":n>=1e6?(n/1e6).toFixed(n>=1e8?0:1)+"M":Math.floor(n).toLocaleString("en-US");
/* money is always written out in full, never as 1M or 1B */
const cash=n=>"$"+Math.floor(n).toLocaleString("en-US");
/* a message shows for a few seconds, long enough to read, then fades */
let sayT=0;
const say=t=>{const m=$("msg");m.textContent=t;m.classList.add("on");clearTimeout(sayT);sayT=setTimeout(()=>m.classList.remove("on"),Math.max(3e3,t.length*70))};

