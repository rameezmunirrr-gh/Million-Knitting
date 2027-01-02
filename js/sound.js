/* every sound is synthesised here, so there are no audio files to download */
let music=true,noise,tune=0,nextNote=0;
try{music=localStorage.getItem(KEY+"-music")!=="off"}catch(e){}
const audio=()=>{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const b=ac.createBuffer(1,ac.sampleRate/4,ac.sampleRate);b.getChannelData(0).forEach((_,i,d)=>d[i]=Math.random()*2-1);noise=b}
 if(ac.state==="suspended"&&!document.hidden)ac.resume();return ac};
/* one soft note: frequency, length, loudness, start delay, wave and the pitch it slides to */
function note(f,len,vol=.06,wait=0,type="triangle",to){const t=ac.currentTime+wait,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len+.02)}
/* a short puff of filtered noise, for yarn and cloth */
function rustle(f,len,vol){const t=ac.currentTime,s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;q.type="bandpass";q.frequency.value=f;q.Q.value=1.2;
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(q).connect(g).connect(ac.destination);s.start(t);s.stop(t+len)}
const SFX={
 huss:()=>{rustle(850+Math.random()*200,.16,.08);note(190,.11,.022,0,"sine",110)},
 step:()=>{rustle(420+Math.random()*160,.06,.028);note(85,.06,.01,0,"sine",50)},
 tread:()=>rustle(1700+Math.random()*600,.09,.016),
 start:()=>note(300,.09,.05,0,"sine",450),
 pull:()=>{rustle(700+Math.random()*500,.12,.09);note(150,.1,.03,0,"sine",220)},
 knit:()=>{note(1500+Math.random()*300,.035,.025);note(1150,.03,.018,.06)},
 /* bigger machines sound heavier and faster */
 sew:()=>{const k=+(P.sewId.slice(3)||1);rustle(3200,.03,.09);note(200-k*18,.04+k*.008,.03+k*.004,0,"square");if(k>2)note(1900+k*150,.03,.015,.055)},
 roll:()=>{rustle(130+Math.random()*60,.2,.2);if(Math.random()<.12)note(1700+Math.random()*300,.07,.01,0,"sine",1500)},
 press:()=>{note(70,.28,.14,0,"sine",35);rustle(2400,.18,.07)},
 sell:()=>{note(988,.09,.05,0,"square");note(1319,.28,.05,.08,"square")},
 buy:()=>[523,659,784].forEach((f,i)=>note(f,.18,.06,i*.07)),
 free:()=>[659,784,988,1319].forEach((f,i)=>note(f,.22,.05,i*.08)),
 find:()=>[784,740,784,1047,1568].forEach((f,i)=>note(f,.2,.045,i*.09,"sine"))};
function sfx(name){if(!sound)return;try{audio();SFX[name]()}catch(e){}}
/* a gentle eight-bar loop: bass and a plucked melody. 0 is a rest */
const BASS=[131,110,87,98,131,110,87,98];
const MELODY=[523,0,659,784,0,659,587,0,440,0,523,659,0,523,440,0,349,0,440,523,0,587,523,0,392,0,494,587,0,659,587,0,
 659,0,784,880,0,784,659,0,523,0,659,880,0,784,659,0,698,0,523,440,0,523,587,0,587,0,494,392,0,440,494,0];
/* notes are queued a little ahead, so a slow frame does not upset the rhythm */
setInterval(()=>{if(!sound||!music||!playing||!ac||ac.state!=="running")return;const beat=.27;if(nextNote<ac.currentTime)nextNote=ac.currentTime+.05;
 while(nextNote<ac.currentTime+.4){const wait=nextNote-ac.currentTime,i=tune%MELODY.length;if(i%8===0)note(BASS[i/8],beat*6,.035,wait,"sine");if(i%8===4)note(BASS[(i-4)/8]*1.5,beat*3,.02,wait,"sine");
  if(MELODY[i])note(MELODY[i],beat*1.6,.022,wait);tune++;nextNote+=beat}},100);
document.addEventListener("visibilitychange",()=>{if(!ac)return;if(document.hidden)ac.suspend();else ac.resume()});
