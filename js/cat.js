/* ---------- the cat: it snatches your very first metre of yarn, then plays with it nearby ---------- */
const CAT_SPOT=new T.Vector3(6.5,0,-13.5),CAT_FUR="#e8913a",CAT_DARK="#b5651d";
const cat=group(),catBody=group(0,0,0,cat),catLegs=[],catBall=yarn(scene,.2,0,.2,0);
/* the cat faces +z */
{const b=ball(.2,CAT_FUR,0,.36,0,catBody);b.scale.set(.9,.85,1.55);
 const head=group(0,.55,.33,catBody);ball(.16,CAT_FUR,0,0,0,head);ball(.075,"#fbe8d0",0,-.045,.12,head);ball(.022,"#e5677d",0,-.01,.19,head);
 for(const k of[-1,1]){const ear=mesh(new T.ConeGeometry(.065,.13,4),CAT_DARK,k*.09,.15,0,head);ear.rotation.z=-k*.3;ball(.025,"#1d1d1d",k*.065,.035,.14,head)}
 for(const z of[-.16,0,.14])box(.3,.03,.05,CAT_DARK,0,.525,z,catBody);
 for(const x of[-.1,.1])for(const z of[-.19,.2]){const leg=group(x,.3,z,catBody);cyl(.045,.04,.28,CAT_FUR,0,-.14,0,leg);ball(.052,"#fbe8d0",0,-.27,.02,leg);catLegs.push(leg)}}
const catTail=group(0,.42,-.3,catBody);{let p=catTail;for(let i=0;i<5;i++){p=group(0,i?.11:0,0,p);cyl(.035,.04,.13,i>3?CAT_DARK:CAT_FUR,0,.06,0,p)}}
SOLIDS.push([CAT_SPOT.x,CAT_SPOT.z,0,0,.8,()=>!!S.cat||S.used>0]);
let catCine=null,catTime=0;
const catLook=new T.Vector3();
function catPose(x,z,face,run,y=0){cat.position.set(x,y,z);cat.rotation.y=face;catLegs.forEach((l,i)=>l.rotation.x=run?Math.sin(catTime*18+(i%3?Math.PI:0))*.7:0)}
function catTail_(speed){let p=catTail;p.rotation.x=-.6;for(let i=0;i<5;i++){p=p.children.find(c=>c.type==="Group");p.rotation.x=.22;p.rotation.z=Math.sin(catTime*speed-i*.7)*.25}}
/* batting the ball from paw to paw, with a pounce every few seconds */
function catPlay(){const t=catTime,{x,z}=CAT_SPOT,side=Math.sin(t*2.6),pounce=Math.max(0,Math.sin(t*.9)-.85)/.15;
 catPose(x,z+pounce*.3,0,false,pounce*.25);catBody.rotation.x=.12-pounce*.3;
 catBall.position.set(x+side*.42,.2,z+.72+pounce*.25);catBall.rotation.z=-side*2.1;
 for(const i of[1,3])catLegs[i].rotation.x=-Math.max(0,(i===1?-side:side))*1.1;catTail_(3)}
function startSnatch(){catCine={t:0};playing=false;mouseHeld=actHeld=false;for(const k in keys)keys[k]=false;
 $("game").classList.add("reveal");revealBox.hidden=false;revealBox.firstChild.textContent="";catLook.set(0,1,-10);for(const s of signs)s.visible=false}
function endSnatch(){catCine=null;for(const s of signs)s.visible=true;S.cat=1;S.hand=null;S.hn=0;playing=true;$("game").classList.remove("reveal");revealBox.hidden=true;save();
 say("A cat took your first metre! Pull another from the reel.")}
revealBox.addEventListener("click",()=>{if(catCine)endSnatch()});
addEventListener("keydown",e=>{if(catCine&&catCine.t>1&&["Space","Enter","Escape"].includes(e.code))endSnatch()});
/* the cutscene: run in (to 1.5s), leap and grab (to 2.1s), dash off (to 3.8s), play (to 6.5s) */
function catTick(dt){catTime+=dt;if(!catCine&&!S.cat&&S.used===0&&S.hand==="yarn"&&playing)startSnatch();
 cat.visible=catBall.visible=!!catCine||!!S.cat||S.used>0;if(!cat.visible)return;
 if(!catCine){catPlay();return}
 const t=catCine.t+=dt,grab=new T.Vector3(0,0,-10),from=new T.Vector3(-6,0,-9),p=new T.Vector3();catBody.rotation.x=0;catTail_(8);
 if(t<1.5){p.lerpVectors(from,grab,t/1.5);catPose(p.x,p.z,Math.atan2(6,-1),true);catBall.position.set(0,.95,-10)}
 else if(t<2.1){const q=(t-1.5)/.6;catPose(q*.5,-10,Math.PI/2,false,Math.sin(q*Math.PI)*.85);catBody.rotation.x=-.5*Math.cos(q*Math.PI);
  if(q<.4)catBall.position.set(0,.95,-10);else catBall.position.set(cat.position.x+.55,cat.position.y+.45,-10)}
 else if(t<3.8){const q=(t-2.1)/1.7,dx=CAT_SPOT.x-.5,dz=CAT_SPOT.z+10,face=Math.atan2(dx,dz);catPose(.5+dx*q,-10+dz*q,face,true);
  catBall.position.set(cat.position.x+Math.sin(face)*.55,.42,cat.position.z+Math.cos(face)*.55)}
 else catPlay();
 revealBox.firstChild.textContent=t<2.1?"":t<3.8?"Hey! That cat took your yarn!":"Looks like it has a new toy.";
 catLook.lerp(new T.Vector3(cat.position.x,.55,cat.position.z),Math.min(1,dt*6));
 cam.position.set(t<2.1?1.2:t<3.8?2.6:4.6,t<2.1?1.9:1.5,t<2.1?-6.6:t<3.8?-9.4:-10.8);cam.lookAt(catLook);
 if(t>=6.5)endSnatch()}
