// the hooded shadow of the blood moon, plus smoke and spray
const rand=(a,b)=>a+Math.random()*(b-a);
import{makeShadow,ROUTES_ as SHD_R}from'./shadow.js';
export function makeAir(T,{inner,U,V,WIN}){
 /* soft puffs */
 const N=150,pp=new Float32Array(N*3),pc=new Float32Array(N*4),ps=new Float32Array(N),L=[];const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(pp,3).setUsage(T.DynamicDrawUsage));G.setAttribute('c',new T.BufferAttribute(pc,4).setUsage(T.DynamicDrawUsage));G.setAttribute('s',new T.BufferAttribute(ps,1).setUsage(T.DynamicDrawUsage));
 const pU={value:1},pts=new T.Points(G,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{ps:pU},vertexShader:'attribute vec4 c;attribute float s;uniform float ps;varying vec4 v;void main(){v=c;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(220.,s*ps*length(modelViewMatrix[0].xyz)/-p.z);}',fragmentShader:'varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=1.-d;gl_FragColor=vec4(v.rgb,v.a*a*a*(3.-2.*a));}'}));pts.frustumCulled=false;pts.renderOrder=5;inner.add(pts);
 const puff=(p,n,c,o={})=>{for(let i=0;i<n&&L.length<N;i++)L.push({x:p.x+rand(-1,1)*(o.w??9),y:p.y+rand(-1,1)*(o.h??9),z:p.z+rand(-1,1)*(o.d??9),vx:rand(-1,1)*(o.v??14)+(o.wx||0),vy:rand(.3,1)*(o.up??16),vz:rand(-1,1)*(o.v??14)+(o.wz||0),a:0,life:rand(.7,1.3)*(o.life||.8),r:rand(.7,1.3)*(o.r||20),c,al:o.al??.8})};
 const SHD=makeShadow(T);Object.assign(U,{aT:{value:SHD.tx},aR:{value:SHD.rect},aOn:{value:0}});const p=V();let fT=0,near=null;
 /* from the picture to the wall the window is on */
 const to3=(x,y,r)=>{const w=WIN[r];return p.set(w.c[0]+w.t[0]*(x-w.p[0])+w.n[0]*7,w.c[1]+(w.p[1]-y),w.c[2]+w.t[2]*(x-w.p[0])+w.n[2]*7)};
 const routeOf=(x,y)=>{let o=0,d=1e9;SHD_R.forEach(([x0,x1,a,b],i)=>{const q=Math.hypot(Math.max(x0-x,0,x-x1),Math.max(a-y,0,y-b));if(q<d){d=q;o=i}});return o};
 function step(now,dt,eye,mode){
  if(mode=='blood'){SHD.step(now/1000,dt);U.aOn.value=SHD.on?1:0;for(const w of SHD.wisps)if(w.on&&!w.seen){w.seen=1;const x=+w.a.cx,y=+w.a.cy;if(Number.isFinite(x)){const q=to3(x,y,routeOf(x,y));puff(q,1,[.07,.024,.03],{r:11,al:.6,w:2,h:2,d:2,v:7,up:9,life:.6})}else w.seen=0}else if(!w.on)w.seen=0}else U.aOn.value=0;
  // spray where the water lands, smoke from the kitchen
  fT-=dt;if(fT<0){fT=.055;const k=U.tint.value;puff({x:591+rand(-34,34),y:10,z:-516},1,[.86*Math.min(1,k.x+.12),.93*Math.min(1,k.y+.12),Math.min(1,k.z+.1)],{r:34,al:.34,up:34,v:9,wz:12,life:1.5})}
  let n=0;for(let i=L.length-1;i>=0;i--){const e=L[i];e.a+=dt;if(e.a>e.life){L.splice(i,1);continue}e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt;e.vx*=1-dt*.8;e.vz*=1-dt*.8}
  for(const e of L){const k=e.a/e.life;pp.set([e.x,e.y,e.z],n*3);pc.set([...e.c,e.al*Math.min(1,k*6)*(1-k)],n*4);ps[n]=e.r*(.6+k*.9);n++}G.setDrawRange(0,n);for(const k of['position','c','s'])G.attributes[k].needsUpdate=true}
 return{step,puff,pU,SHD}}
