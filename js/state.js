const $=id=>document.getElementById(id),KEY="yarn-mountain-3d-v2";
if(!window.THREE){$("intro").firstElementChild.textContent="The 3D engine did not load. Check your connection and reload.";throw new Error("three missing")}
const fill=()=>({money:0,used:0,o:{},n:0,hand:null,hn:0,made:0,ht:0,bin:0,out:0,cloth:0,sewn:0,first:0,time:0,done:false});
let S=fill();try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.o)S=Object.assign(fill(),x)}catch(e){}
let P=params(S.o,S.n),sound=false,ac,shopKey=null,shopShut=false,playing=false,job=null,kp=0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const fmt=n=>n>=1e9?(n/1e9).toFixed(1)+"B":n>=1e6?(n/1e6).toFixed(n>=1e8?0:1)+"M":Math.floor(n).toLocaleString("en-US");
function beep(f,len=.08){if(!sound)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.06,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+len);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+len)}catch(e){}}
const say=t=>$("msg").textContent=t;

