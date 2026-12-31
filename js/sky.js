/* ---------- the sky: gradient, sun, drifting clouds and a few birds ---------- */
{const SUN=new T.Vector3(-.72,.4,-.42).normalize(),sky=new T.Group();scene.add(sky);
 sun.position.copy(SUN).multiplyScalar(60);sun.intensity=.5;scene.fog.color.set("#cfe8f6");scene.background.set("#cfe8f6");
 const dome=new T.Mesh(new T.SphereGeometry(420,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{sunDir:{value:SUN}},
  vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:`uniform vec3 sunDir;varying vec3 d;
  void main(){vec3 n=normalize(d);float h=max(n.y,0.),a=max(dot(n,sunDir),0.);
   /* pale at the horizon, deeper blue overhead */
   vec3 c=mix(vec3(.81,.91,.965),vec3(.53,.78,.95),smoothstep(0.,.22,h));c=mix(c,vec3(.23,.52,.86),smoothstep(.2,.85,h));
   /* warm haze, a soft halo and the sun itself */
   c+=vec3(1.,.82,.5)*(pow(a,6.)*.18+pow(a,60.)*.35+pow(a,600.)*.6);c=mix(c,vec3(1.,.97,.82),smoothstep(.99915,.99945,a));
   gl_FragColor=vec4(c,1.);}`}));
 dome.renderOrder=-10;dome.frustumCulled=false;sky.add(dome);
 /* a few cloud shapes painted once, then reused */
 const puff=()=>{const c=document.createElement("canvas");c.width=256;c.height=128;const g=c.getContext("2d");
  for(let i=0;i<26;i++){const x=50+Math.random()*156,r=14+Math.random()*26*(1-Math.abs(x-128)/150),y=92-r*.55-Math.random()*14,f=g.createRadialGradient(x,y-r*.3,0,x,y,r);
   f.addColorStop(0,"rgba(255,255,255,.95)");f.addColorStop(.65,"rgba(244,248,255,.7)");f.addColorStop(1,"rgba(226,236,250,0)");g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  return new T.CanvasTexture(c)};
 const shapes=[puff(),puff(),puff(),puff()];
 const clouds=Array.from({length:22},(_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:shapes[i%4],transparent:true,depthWrite:false,fog:false,opacity:.75+Math.random()*.25})),w=100+Math.random()*110;
  s.scale.set(w,w*.5,1);s.renderOrder=-9;sky.add(s);return{s,a:i/22*6.283+Math.random()*.2,e:.13+Math.random()*.42,v:.003+Math.random()*.004}});
 const wing=new T.BufferGeometry();wing.setAttribute("position",new T.Float32BufferAttribute([0,0,.25,0,0,-.25,1.1,0,-.1],3));
 const ink=new T.MeshBasicMaterial({color:"#3d4660",side:T.DoubleSide});
 const birds=Array.from({length:6},(_,i)=>{const g=new T.Group(),wings=[1,-1].map(k=>{const m=new T.Mesh(wing,ink);m.scale.x=k;g.add(m);return m});scene.add(g);return{g,wings,i}});
 dome.onBeforeRender=(r,sc,camera)=>{const t=performance.now()/1000;
  /* the sky stays centred on the viewer, so it never gets closer */
  sky.position.set(camera.position.x,0,camera.position.z);sky.updateMatrixWorld(true);
  for(const c of clouds){const a=c.a+t*c.v,R=370;c.s.position.set(Math.cos(a)*Math.cos(c.e)*R,Math.sin(c.e)*R,Math.sin(a)*Math.cos(c.e)*R);c.s.updateMatrixWorld()}
  for(const b of birds){const a=t*.12+b.i*.16+(b.i>2?3:0),R=38+(b.i%3)*2.5;b.g.position.set(Math.cos(a)*R,24+(b.i%3)*1.3+Math.sin(t+b.i)*.6,Math.sin(a)*R);b.g.rotation.y=-a;
   const flap=Math.sin(t*7+b.i*1.7)*.55;b.wings[0].rotation.z=flap;b.wings[1].rotation.z=-flap;b.g.updateMatrixWorld(true)}}}
