/* ---------- the cat: it snatches your very first metre of yarn, then plays with it nearby ---------- */
const CAT_SPOT=new T.Vector3(22,0,-9.6),CAT_FUR="#e8913a";
const cat=group(),catBody=group(0,0,0,cat),catBall=yarn(scene,.2,0,.2,0);catBall.scale.setScalar(.8);
/* the model has no skeleton, so the whole body bobs, tips and turns. It faces +x, and the game's cat faces +z */
{const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(CAT_MESH.pos,3));g.setIndex(CAT_MESH.idx);g.computeVertexNormals();
 const m=mesh(g,CAT_FUR,0,0,0,catBody);m.rotation.y=-Math.PI/2;m.scale.setScalar(.85);m.material.side=T.DoubleSide;m.castShadow=true}
SOLIDS.push([CAT_SPOT.x,CAT_SPOT.z,0,0,.8,()=>!!S.cat||S.used>0]);
let catCine=null,catTime=0;
const catLook=new T.Vector3();
function catPose(x,z,face,run,y=0){cat.position.set(x,y+(run?Math.abs(Math.sin(catTime*11))*.12:0),z);cat.rotation.y=face;catBody.rotation.x=run?Math.sin(catTime*22)*.09:0}
/* nosing the ball from side to side, with a pounce every few seconds */
function catPlay(){const t=catTime,{x,z}=CAT_SPOT,side=Math.sin(t*2.6),pounce=Math.max(0,Math.sin(t*.9)-.85)/.15;
 catPose(x,z+pounce*.3,side*.3,false,pounce*.3);catBody.rotation.x=.08-pounce*.3+Math.abs(side)*.05;
 catBall.position.set(x+side*.45,.2,z+.95+pounce*.3);catBall.rotation.z=-side*2.25}
/* the main character, seen from outside while the cat robs her */
const IN_HANDS=new T.Vector3(.22,.84,-9.55),FACING=Math.PI-.7;
function startSnatch(){const col=OUTFITS[(S.outfit||0)%OUTFITS.length][1],hero=HEROES[col]||(window.forceMan=true,HEROES[col]=person(col));window.forceMan=false;
 hero.visible=true;hero.position.set(0,0,-9.25);hero.rotation.y=FACING;catCine={t:0,hero};playing=false;mouseHeld=actHeld=false;for(const k in keys)keys[k]=false;
 $("game").classList.add("reveal");revealBox.hidden=false;revealBox.firstChild.textContent="";catLook.set(0,.75,-9.4);for(const s of signs)s.visible=false}
function endSnatch(){catCine.hero.visible=false;catCine.hero.userData.face=null;catCine=null;for(const s of signs)s.visible=true;S.cat=1;S.hand=null;S.hn=0;playing=true;$("game").classList.remove("reveal");revealBox.hidden=true;save();
 say("A cat took your first metre! Pull another from the reel.")}
revealBox.addEventListener("click",()=>{if(catCine)endSnatch()});
addEventListener("keydown",e=>{if(catCine&&catCine.t>1&&["Space","Enter","Escape"].includes(e.code))endSnatch()});
/* the cutscene: run in (to 1.5s), leap and grab (to 2.1s), dash off (to 4.8s), play (to 7.5s) */
/* she holds the ball in both hands, throws them up when it goes, then turns to watch */
function heroReact(t,hero){const f=FOLK.find(f=>f.g===hero),lost=t>=1.75,up=t<3.2;
 for(const a of f.arms){a.sh.rotation.set(!lost?-.55:up?-2.1:-.2,0,a.k*(!lost?-.12:up?.55:.1));a.el.rotation.x=!lost?-1.15:up?-.7:-.2}
 hero.userData.face=lost?{"Eyebrows:Key 2":1}:null;
 const want=t<2.4?FACING:Math.atan2(cat.position.x-hero.position.x,cat.position.z-hero.position.z),turn=Math.atan2(Math.sin(want-hero.rotation.y),Math.cos(want-hero.rotation.y));hero.rotation.y+=turn*.12}
function catTick(dt){catTime+=dt;if(!catCine&&!S.cat&&S.used===0&&S.hand==="yarn"&&playing)startSnatch();
 cat.visible=catBall.visible=!!catCine||!!S.cat||S.used>0;if(!cat.visible)return;
 if(!catCine){catPlay();return}
 const t=catCine.t+=dt,grab=new T.Vector3(-.9,0,-10.1),from=new T.Vector3(-6,0,-9.4),p=new T.Vector3();catBody.rotation.x=0;
 if(t<1.5){p.lerpVectors(from,grab,t/1.5);catPose(p.x,p.z,Math.atan2(grab.x-from.x,grab.z-from.z),true);catBall.position.copy(IN_HANDS)}
 /* the leap goes past her hands, taking the ball on the way through */
 else if(t<2.1){const q=(t-1.5)/.6;catPose(grab.x+1.9*q,grab.z+.25*q,Math.PI/2,false,Math.sin(q*Math.PI)*.6);catBody.rotation.x=-.5*Math.cos(q*Math.PI);
  if(q<.42)catBall.position.copy(IN_HANDS);else catBall.position.set(cat.position.x+.7,cat.position.y+.45,cat.position.z)}
 else if(t<4.8){const q=(t-2.1)/2.7,x0=grab.x+1.9,z0=grab.z+.25,dx=CAT_SPOT.x-x0,dz=CAT_SPOT.z-z0,face=Math.atan2(dx,dz);catPose(x0+dx*q,z0+dz*q,face,true);
  catBall.position.set(cat.position.x+Math.sin(face)*.75,.45,cat.position.z+Math.cos(face)*.75)}
 else catPlay();
 revealBox.firstChild.textContent=t<2.1?"":t<4.8?"Hey! That cat took your yarn!":"Looks like it has a new toy.";
 heroReact(t,catCine.hero);
 catLook.lerp(t<2.7?new T.Vector3(0,.75,-9.4):new T.Vector3(cat.position.x,.55,cat.position.z),Math.min(1,dt*6));
 /* beside the grab, then trailing the cat across the road, then settled on the lawn */
 if(t<2.7)cam.position.set(2.2,1.35,-10.2);else if(t<4.8)cam.position.set(cat.position.x-3.5,2.1,cat.position.z+3.2);else cam.position.set(19.6,1.5,-6.4);
 cam.lookAt(catLook);
 if(t>=7.5)endSnatch()}
