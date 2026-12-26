// the life of his village outside: his own timings, colours and counts from the original page, placed in real space
// leaves, petals from the cherry trees, snow and frost (night only), fireflies, birds and crows, chimney smoke, fog, flames, embers, moons, sunset lanterns
const rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
const windAt=t=>9+6*Math.sin(t*.23)+3.5*Math.sin(t*.61+1.3)+2*Math.sin(t*1.7+.4);
const LEAF={day:['#6fb43a','#8fcf4a','#f6b6cf','#f9c9da','#5c9e30'],sunset:['#c98a3a','#f6b6cf','#e8a0b8','#8a9a3a'],blood:['#7a1f33','#b0304a','#5a1420','#d2557a']};
const PETAL={day:['#ffe4ee','#fbc4db','#f8a8c9'],sunset:['#ffd5e5','#f7aebc','#e5a77b'],blood:['#6a2438','#93283f','#bb3b54']};
const SMOKE={day:['#f4f4f6','#c8ccd4'],sunset:['#f4ebf2','#b9a9c6'],night:['#f2f7ff','#b9c8e0'],blood:['#cfc9df','#6d6283']};
const MIST={day:'#ffffff',sunset:'#fff2f0',night:'#eaf4ff',blood:'#d8d4ea'},SACRED={day:'#ffe18b',sunset:'#ffc26d',night:'#cfe9ff',blood:'#ce3344'};
export function makeLife(T,{inner,U,V,MT,P,moons,cue}){
 const gx=x=>x-MT.CX,gz=y=>(y-MT.CZ)*MT.GZ,at=MT.at,W=1679,H=937,X0=gx(0),X1=gx(W),ZN=gz(937);
 /* ---- every small thing is one card in a single draw ---- */
 const N=560,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),3));g.setIndex([0,1,2,2,1,3]);
 const A={};for(const k of['iP','iS','iC'])g.setAttribute(k,A[k]=new T.InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(T.DynamicDrawUsage));let n=0;
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{t:U.t},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,side:T.DoubleSide,
 vertexShader:`attribute vec4 iP,iS,iC;varying vec2 u;varying vec4 c;varying float sh,ph,hy;void main(){u=position.xy;c=iC;sh=iS.z;ph=iS.w;float k=length(modelViewMatrix[0].xyz);vec4 p=modelViewMatrix*vec4(iP.xyz,1.);vec3 up=normalize(modelViewMatrix[1].xyz);
 if(sh>3.5&&sh<4.5){vec3 r=normalize(cross(up,normalize(-p.xyz)));p.xyz+=(r*u.x*iS.x+up*(u.y+1.)*iS.y)*k;hy=20.;}
 else{float a=iP.w,s=sin(a),q=cos(a);vec2 o=u*iS.xy;o=vec2(o.x*q-o.y*s,o.x*s+o.y*q);hy=iP.y+o.x*up.x+o.y*up.y;p.xy+=o*k;}
 gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform float t;varying vec2 u;varying vec4 c;varying float sh,ph,hy;
 float drop(vec2 q,float w,float h,float s){q.y/=h;if(q.y<0.||q.y>1.)return 0.;q.x-=s*q.y*q.y;float r=w*(q.y<.22?sqrt(1.-pow(1.-q.y/.22,2.)):pow(1.-(q.y-.22)/.78,.85));return smoothstep(.05,-.03,abs(q.x)-r);}
 void main(){float d=length(u),a=0.;vec3 k=c.rgb;float add=0.;
 if(sh<.5){a=max(0.,1.-d);a=a*a*(3.-2.*a);}
 else if(sh<1.5)a=smoothstep(1.,.72,d);
 else if(sh<2.5){float w=.62*(1.-u.y*u.y),e=abs(u.x)-w;a=smoothstep(.06,-.02,e);k=mix(k,vec3(.165,.10,.10),smoothstep(-.22,-.10,e));k*=1.-.25*smoothstep(.07,.0,abs(u.x));}
 else if(sh<3.5){vec2 q=u;q.x/=.78+.18*u.y;float e=length(q);a=smoothstep(1.,.86,e);k=mix(k,vec3(.27,.16,.2),smoothstep(.80,.95,e)*.55);}
 else if(sh<4.5){float T=t+ph,n1=sin(T*9.1)*.5+sin(T*13.7+ph)*.3+sin(T*23.)*.2,n2=sin(T*6.3+ph*3.)*.6+sin(T*17.9)*.4;vec2 q=vec2(u.x*1.15,(u.y+1.)*.5);float h=.86+.11*n1,s=.34*n2;
  float o=drop(q,.72,h,s),b=drop(q,.49,h*.7,s*.7),i=drop(q,.28,h*.42,s*.4);k=mix(vec3(1.,.353,.10),vec3(1.,.70,.18),b*.95);k=mix(k,vec3(1.,.945,.69),i);a=o*.88;add=.25;}
 else if(sh<5.5){float o=0.;for(int i=0;i<3;i++){float f=float(i)*2.1+ph*6.283;vec2 q=u-vec2(cos(f),sin(f))*.34;float r=1.-min(1.,length(q)/(.52+.12*sin(f*3.)));o=max(o,r*r*(3.-2.*r));}a=o*smoothstep(0.,14.,hy);}
 else if(sh<6.5){a=max(0.,1.-d);a=a*(2.-a)*smoothstep(-2.,34.,hy);}
 else{a=max(0.,1.-d);a*=a;add=1.;}
 a*=c.a;if(a<.004)discard;gl_FragColor=vec4(k*a,a*(1.-add));}`}));m.frustumCulled=false;m.renderOrder=6;inner.add(m);
 const put=(x,y,z,r,sx,sy,sh,ph,c,a)=>{if(n>=N||a<=.004)return;A.iP.setXYZW(n,x,y,z,r);A.iS.setXYZW(n,sx,sy,sh,ph);A.iC.setXYZW(n,c[0],c[1],c[2],a);n++};
 const w={day:0,sunset:0,night:0,blood:0},mixc=(o)=>{const c=[0,0,0];let s=0;for(const k in w){const q=hx(o[k]);s+=w[k];for(let i=0;i<3;i++)c[i]+=q[i]*w[k]}return s?c.map(v=>v/s):hx(o.day)};
 /* ---- birds: two bent wings and a small body ---- */
 const BN=14,bg=new T.BufferGeometry(),bp=new Float32Array(BN*24*3),bc=new Float32Array(BN*24*3),bi=[];for(let b=0;b<BN;b++){const o=b*24;for(const s of[0,6])bi.push(o+s,o+s+1,o+s+2,o+s+2,o+s+1,o+s+3,o+s+2,o+s+3,o+s+4,o+s+4,o+s+3,o+s+5);const q=o+12;for(const[a,c]of[[0,1],[1,2],[2,3],[3,0]])bi.push(q+4,q+a,q+c,q+5,q+c,q+a);bi.push(q+6,q+7,q+8,q+9,q+10,q+11)}
 bg.setAttribute('position',new T.BufferAttribute(bp,3).setUsage(T.DynamicDrawUsage));bg.setAttribute('color',new T.BufferAttribute(bc,3).setUsage(T.DynamicDrawUsage));bg.setIndex(bi);const bm=new T.Mesh(bg,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));bm.frustumCulled=false;inner.add(bm);
 let birds=[],nextBird=rand(5,18);
 function spawn(crows,count,x,row){if(birds.length>8)return;const k=count??(crows?4:2),sx=x!=null?gx(x):Math.random()<.5?X0-40:X1+40,z=gz(row??rand(330,760)),y=crows?rand(190,300):rand(215,320),dir=sx>0?-1:1,vz=rand(-14,14);
  for(let i=0;i<k;i++)birds.push({x:sx+rand(-18,18)*1.6,y:y+rand(-22,22),z:z+rand(-38,38),vx:dir*rand(crows?80:58,crows?145:90),vy:rand(-7,15)*(crows?1:.5),vz,ph:rand(0,6.28),s:rand(crows?1.1:.8,crows?1.8:1.4)*1.35,a:0,life:x!=null?rand(5,9):rand(20,28),crows})}
 const bv=(i,x,y,z,c)=>{bp[i*3]=x;bp[i*3+1]=y;bp[i*3+2]=z;bc.set(c,i*3)};
 function drawBirds(t,dt){birds=birds.filter(b=>b.a<b.life&&b.x>X0-130&&b.x<X1+130);let b_=0;for(const b of birds){if(b_>=BN)break;b.a+=dt;b.x+=b.vx*dt;b.y=Math.min(420,b.y+(b.vy*.4+Math.sin(t*1.4+b.ph)*4)*dt);b.z+=b.vz*dt;
   const ed=Math.min(1,b.a*2.2,(b.life-b.a)*1.8,Math.max(0,(130-Math.max(0,Math.abs(b.x)-W/2))/70)),s=b.s*ed,f=Math.sin(t*(b.crows?15:11)+b.ph),l=Math.hypot(b.vx,b.vz),fx=b.vx/l,fz=b.vz/l,c=b.crows?[.035,.024,.043]:[.173,.196,.255],c2=c.map(v=>v*1.5+.03),o=b_*24;
   const p=(i,a,y,sd,k)=>bv(o+i,b.x+(fx*a-fz*sd)*s,b.y+y*s,b.z+(fz*a+fx*sd)*s,k);
   for(const[q,sd]of[[0,1],[6,-1]]){const y1=2.4+f*1.7,y2=.8+f*4.6;p(q,1.7,.3,.3*sd,c);p(q+1,-1.1,.3,.3*sd,c);p(q+2,2.3,y1,4.6*sd,c2);p(q+3,.3,y1,4.6*sd,c2);p(q+4,-.5,y2,10.5*sd,c);p(q+5,-.9,y2,10.4*sd,c)}
   p(12,3.7,.5,0,c2);p(13,.4,.3,.85,c);p(14,-4.6,.4,0,c);p(15,.4,.3,-.85,c);p(16,.6,1.1,0,c2);p(17,.6,-.6,0,c);const e=b.crows?[.78,.23,.26]:c;p(18,3.3,.9,.25,e);p(19,2.5,1.1,.35,e);p(20,2.5,.6,.55,e);p(21,3.3,.9,-.25,e);p(22,2.5,1.1,-.35,e);p(23,2.5,.6,-.55,e);b_++}
  bg.setDrawRange(0,b_*(24+24+6));bm.visible=b_>0;if(b_)bg.attributes.position.needsUpdate=bg.attributes.color.needsUpdate=true}
 /* ---- the two moons, cut from his night and blood moon pictures ---- */
 const mg=new T.SphereGeometry(1,40,28,0,Math.PI,0,Math.PI);{const p=mg.attributes.position,u=mg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*.49+.5,p.getY(i)*.49+.5)}
 const mk=(k,x,y,r)=>{const M=new T.Mesh(mg,new T.ShaderMaterial({uniforms:{b:{value:moons},o:{value:k},w:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D b;uniform float o;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(b,vec2((u.x+o)*.5,1.-u.y)).rgb,1.);}'}));M.position.set(gx(x),y,gz(118)-40);M.userData.r=r;M.visible=false;M.frustumCulled=false;inner.add(M);return M};
 const mB=mk(0,243,372,66),mN=mk(1,153,372,30);
 /* ---- sunset: his strings of lanterns and the ones floating on the pond ---- */
 const S=new T.Group();inner.add(S);const LG=[],FL=[];{
  const pos=[],col=[],ix=[],add=(geo,M,c,c2)=>{const o=pos.length/3,p=geo.attributes.position,q=V();for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);const y=q.y;q.applyMatrix4(M);pos.push(q.x,q.y,q.z);col.push(...(c2&&y<c2[1]?c2[0]:c))}for(const i of geo.index.array)ix.push(i+o)};
  const wood=[.36,.19,.10],red=[.70,.16,.12],cord=[.13,.07,.07],I=(x,y,z,s=1)=>new T.Matrix4().makeTranslation(x,y,z).scale(V(s,s,s));
  const po=new T.CylinderGeometry(2.4,2.9,1,8).translate(0,.5,0),cap=new T.SphereGeometry(4,10,8),lan=new T.SphereGeometry(6.6,12,9).scale(1,1.12,1),rim=new T.CylinderGeometry(2.8,2.8,1.8,8);
  const pole=(x,yb,h)=>{const m4=new T.Matrix4().makeTranslation(gx(x),0,gz(yb)).scale(V(1,h,1));add(po,m4,wood);add(cap,I(gx(x),h+1,gz(yb)),red);return[gx(x),h-3,gz(yb)]};
  const hang=(a,b,k,sag=17)=>{const f=u=>V(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-sag*4*u*(1-u),a[2]+(b[2]-a[2])*u);add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:9},(_,i)=>f(i/8))),18,.75,5),new T.Matrix4(),cord);for(let i=0;i<k;i++){const p=f((i+.5)/k);p.y-=8.5;add(lan,I(p.x,p.y,p.z),[1,.36,.12],[[1,.74,.26],-1.5]);add(rim,I(p.x,p.y+7,p.z),[.45,.08,.06]);LG.push([p.x,p.y,p.z,rand(0,6.28),rand(0,6.28)])}};
  const to=(x,y,h)=>[gx(x),h,gz(y)],p1=pole(208,262,64),p2=pole(470,262,54),p3=pole(432,377,64),p4=pole(562,348,64),p5=pole(316,418,62),p6=pole(342,525,62),p7=pole(418,575,62),p8=pole(607,606,62),p9=pole(702,652,62),p10=pole(484,820,66),p11=pole(652,762,64),p12=pole(1020,302,46),p13=pole(1083,302,62),p14=pole(1166,390,62),p15=pole(1228,425,62),p16=pole(1097,727,82),p17=pole(1215,606,64);
  hang(p1,to(270,292,60),3,10);hang(to(404,292,60),p2,4,12);hang(p2,to(528,275,58),3,10);hang(p3,p4,6,18);hang(p5,to(474,432,66),7,20);hang(to(620,430,66),to(706,418,62),4,10);hang(to(676,300,62),to(738,330,72),4,10);hang(to(908,330,72),p12,4,12);hang(p12,p13,3,8);hang(p14,p15,4,12);hang(p6,p7,4,12);hang(p7,to(496,640,66),4,12);hang(p8,p9,5,14);hang(p10,p11,7,20);hang(to(1046,745,62),p16,3,8);hang(p16,to(1178,730,64),4,10);hang(p17,to(1194,632,62),1,3);
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('color',new T.Float32BufferAttribute(col,3));G.setIndex(ix);const M=new T.Mesh(G,new T.MeshBasicMaterial({vertexColors:true}));M.frustumCulled=false;S.add(M);
  // paper lanterns on the water: yellow faces, red frame, brightest low down
  const q=[],c=[],j=[],quad=(a,b,d,e,k1,k2)=>{const o=q.length/3;for(const v of[a,b,d,e])q.push(...v);c.push(...k1,...k1,...k2,...k2);j.push(o,o+1,o+2,o,o+2,o+3)};const Y=[1,.97,.62],Y2=[1,.72,.06],R=[.93,.22,.05],s=7,h=15;
  for(let i=0;i<4;i++){const a=i*Math.PI/2,ca=Math.cos(a),sa=Math.sin(a),f=(x,y,z)=>[x*ca+z*sa,y,-x*sa+z*ca];quad(f(-s,0,s),f(s,0,s),f(s,h,s),f(-s,h,s),Y,Y2);const e=(x0,x1,y0,y1)=>quad(f(x0,y0,s+.25),f(x1,y0,s+.25),f(x1,y1,s+.25),f(x0,y1,s+.25),R,R);e(-s,-s+1.5,0,h);e(s-1.5,s,0,h);e(-s,s,0,1.4);e(-s,s,h-1.4,h)}quad([-s,h,s],[s,h,s],[s,h,-s],[-s,h,-s],Y2,Y2);quad([-3.2,h+.3,3.2],[3.2,h+.3,3.2],[3.2,h+.3,-3.2],[-3.2,h+.3,-3.2],Y,Y);
  const LGE=new T.BufferGeometry();LGE.setAttribute('position',new T.Float32BufferAttribute(q,3));LGE.setAttribute('color',new T.Float32BufferAttribute(c,3));LGE.setIndex(j);const LM=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  for(const[x,y,k]of[[1304,335,1],[1348,320,1.05],[1396,303,.7],[1388,347,1.05],[1437,303,1],[1483,292,.65]]){const b=new T.Mesh(LGE,LM);b.position.set(gx(x),0,gz(y));b.scale.setScalar(k);b.rotation.y=.785;b.frustumCulled=false;S.add(b);FL.push({b,ph:rand(0,6.28),f:rand(.7,1.2),x:gx(x),z:gz(y),k})}}
 /* ---- lists ---- */
 const flakes=Array.from({length:170},()=>{const r=Math.pow(Math.random(),2)*1.8+.5;return{r,x:rand(X0,X1),y:rand(0,330),z:rand(gz(125),ZN),vy:10+r*14,ph:rand(0,6.28),amp:rand(4,12)}});
 const frost=Array.from({length:35},()=>({r:rand(.5,1.4),x:rand(X0,X1),y:rand(0,200),z:rand(gz(160),ZN),v:rand(3,9),ph:rand(0,6.28)}));
 const zones=[[20,380,420,560],[60,640,330,800],[1010,560,1180,700],[1040,390,1210,470]],flies=Array.from({length:18},()=>{const z=pick(zones);return{z,x:rand(z[0],z[2]),y:rand(z[1],z[3]),h:rand(12,44),a:rand(0,6.28),v:rand(6,12),ph:rand(0,6.28),f:rand(.6,1.4)}});
 const fogs=Array.from({length:10},(_,i)=>{const l=i<6;return{l,rx:rand(90,160),ry:rand(35,60),x:l?rand(150,420):rand(150,W-150),y:l?rand(170,900):rand(840,925),h:rand(24,46),v:rand(3,8),o:rand(.35,.6),ph:rand(0,6.28)}});
 const trees=[[539,260,66,60],[983,289,100,86],[575,924,92,62],[114,277,72,62]].map(([x,y,h,r])=>({x:gx(x),y:h*.8,z:gz(y)-r*.18,r:r*.5})),SC=[gx(1066),190,gz(600)-46];
 const fires=[[gx(728),40,gz(553)-14,22,40,1,1,0],[gx(913),40,gz(553)-14,22,40,1,1,0],[at.crest[0],at.crest[1]+7,at.crest[2],22,38,.8,1,1.12]]; // his braziers and roof crest: sunset, blood, night
 let leaves=[],nextLeaf=rand(1,3),petals=[],nextPetal=rand(.08,.3),gust=0,smoke=[],nextSmoke=0,emb=[],drops=[],sac=[],sacCd=rand(165,290),cool=rand(26,58),flash=0,mode0='';
 const sc={a:0,from:0,to:0,t:1,dur:1,wait:rand(3,7)},wh=P.wheel.position;P.scope.position.set(at.scope[0],at.scope[1],at.scope[2]);const sax=V(at.scope[5],0,-at.scope[3]).normalize();
 function awaken(){sacCd=rand(240,450);for(let i=0;i<32;i++)sac.push({an:i*2.399,r:rand(7,43),a:0,life:rand(5.5,8.5),dy:rand(-10,25),s:rand(.7,1.8)*1.5});cue?.('sacred',mode0,1042)}
 function rare(){if(Math.random()<.45){awaken();return}if(mode0=='blood'){spawn(true,Math.round(rand(3,6)),rand(990,1400),rand(330,620));cue?.('crow',mode0,1200)}else if(mode0!='night'&&Math.random()<.55){gust=rand(3,6);cue?.('wind',mode0,550)}else{flash=1.2;cue?.('glint',mode0,340)}}
 function step(now,dt,eye,mode){const t=now/1000,wind=windAt(t);n=0;mode0=mode;
  for(const k in w)w[k]=Math.max(0,Math.min(1,w[k]+(k==mode?dt:-dt)/1.4));
  const night=w.night,blood=w.blood,sun=w.sunset,warm=mode!='night',mist=mixc(MIST),tn=[U.tint.value.x,U.tint.value.y,U.tint.value.z],lit=(c,k=.55)=>c.map((v,i)=>v*(1-k+k*Math.min(1.05,tn[i])));
  /* fog first: it lies under everything else */
  if(blood>.01)for(const f of fogs){f.x+=f.v*dt;const lo=f.rx*.8,hi=f.l?430:W-f.rx*.8;if(f.x>hi||f.x<lo)f.x=lo;const e=Math.min(1,(f.x-lo)/60,(hi-f.x)/60);put(gx(f.x),f.h+6*Math.sin(t*.2+f.ph),gz(f.y),0,f.rx,f.ry,6,0,[.30,.265,.31],f.o*(.8+.2*Math.sin(t*.3+f.ph))*blood*Math.max(0,e))}
  /* chimney */
  if((nextSmoke-=dt)<=0&&smoke.length<46){nextSmoke=rand(.09,.16);smoke.push({x:at.chim[0]+rand(-1.2,1.2),y:at.chim[1],z:at.chim[2]+rand(-1.2,1.2),vx:rand(-2,2),vz:rand(-2,2),vy:rand(24,34),a:0,life:rand(4.2,6.5),r0:rand(2.2,3.2),r1:rand(13,22),ph:rand(0,6.28),tf:rand(.8,1.6),ta:rand(5,11),sp:rand(-.7,.7),rot:rand(0,6.28),o:rand(.45,.7),q:Math.random()})}
  const s0=lit(mixc({day:SMOKE.day[0],sunset:SMOKE.sunset[0],night:SMOKE.night[0],blood:SMOKE.blood[0]}),.3),s1=lit(mixc({day:SMOKE.day[1],sunset:SMOKE.sunset[1],night:SMOKE.night[1],blood:SMOKE.blood[1]}),.3);
  smoke=smoke.filter(p=>{p.a+=dt;const u=p.a/p.life;if(u>=1)return false;p.vy*=1-.32*dt;p.vx+=(wind*(.25+u)-p.vx)*.9*dt;p.x+=(p.vx+p.ta*Math.sin(p.ph+p.a*p.tf)*u*.6)*dt;p.z+=(p.vz+p.ta*Math.cos(p.ph+p.a*p.tf)*u*.4)*dt;p.y+=p.vy*dt;p.rot+=p.sp*dt;const r=(p.r0+p.r1*Math.pow(u,.6))*1.35,o=(u<.08?u/.08:Math.pow(1-(u-.08)/.92,1.6))*p.o;put(p.x,p.y,p.z,p.rot,r,r,5,p.q,s0.map((v,i)=>v+(s1[i]-v)*u),o);return true});
  /* leaves on the wind, from the left as in the original */
  gust=Math.max(0,gust-dt);if(warm&&(nextLeaf-=dt)<=0&&leaves.length<6){nextLeaf=rand(1.8,4.5);const l=Math.random()<.85;leaves.push({x:l?X0-20:rand(gx(100),gx(W*.6)),y:l?rand(70,260):300,z:rand(gz(170),ZN),vx:rand(38,70),vy:rand(6,18),vz:rand(-6,6),amp:rand(6,16),f:rand(1.2,2.2),ph:rand(0,6.28),rot:rand(0,6.28),vr:rand(-2.4,2.4),s:rand(.9,1.5)*1.25,t:0,c:lit(hx(pick(LEAF[mode]||LEAF.day)),.4)})}
  leaves=leaves.filter(l=>{l.t+=dt;const y=l.y+l.amp*Math.sin(l.ph+l.t*l.f);if(!l.d)if(y>3){l.x+=(l.vx+wind*1.5)*dt;l.y-=l.vy*dt;l.z+=l.vz*dt;l.rot+=l.vr*dt}else l.d=1e-6;else l.d+=dt;if(l.x>X1+30||l.d>1.5)return false;const fl=Math.cos(l.ph+l.t*l.f*1.7);put(l.x,Math.max(2,y),l.z,l.rot,5*l.s*(.35+.65*Math.abs(fl)),5*l.s,2,0,l.c,Math.min(1,l.t*3,(X1+30-l.x)/40,l.d?(1.5-l.d)/1.2:1));return true});
  /* petals, only from the crowns of the cherry trees */
  if(warm&&(nextPetal-=dt)<=0&&petals.length<35){nextPetal=rand(gust?.03:.14,gust?.11:.32);const sa=mode=='blood'&&Math.random()<.25,o=sa?{x:SC[0],y:SC[1],z:SC[2],r:95}:pick(trees);petals.push({x:o.x+rand(-.65,.65)*o.r,y:o.y+rand(-.3,.35)*o.r,z:o.z+rand(-.65,.65)*o.r,a:0,life:rand(4.5,9),vx:rand(-4,10),vz:rand(-6,9),vy:rand(9,19),ph:rand(0,6.28),f:rand(1,2.7),s:rand(.6,1.25)*1.25,rot:rand(0,6.28),vr:rand(-1.1,1.1),c:lit(hx(pick(PETAL[mode]||PETAL.day)),.35)})}
  petals=petals.filter(p=>{p.a+=dt;if(p.a>p.life)return false;const y=p.y+Math.sin(p.ph+p.a*p.f)*4;if(y>1.6){p.x+=(p.vx+wind*(gust?2.3:.85))*dt;p.z+=p.vz*dt;p.y-=p.vy*dt;p.rot+=p.vr*dt}const sp=Math.cos(p.ph+p.a*p.f*2);put(p.x,Math.max(1.6,y),p.z,p.rot,3*p.s*(.2+.8*Math.abs(sp)),3.6*p.s,3,0,p.c,Math.min(1,p.a*3,(p.life-p.a)*1.8));return true});
  /* snow and frost: night only */
  if(night>.01){for(const f of flakes){f.y-=f.vy*dt;f.x+=(wind*.35*f.r+f.amp*Math.cos(f.ph+t*.9))*dt;f.z+=f.amp*.6*Math.sin(f.ph+t*.7)*dt;if(f.y<0){f.y=330;f.x=rand(X0,X1);f.z=rand(gz(125),ZN)}if(f.x>X1)f.x=X0;put(f.x,f.y,f.z,0,f.r*1.35,f.r*1.35,1,0,[1,1,1],Math.min(1,.45+f.r*.25)*night*Math.min(1,(330-f.y)/30))}
   for(const f of frost){f.y-=f.v*dt;f.x+=wind*.11*dt;if(f.y<0){f.y=210;f.x=rand(X0,X1)}if(f.x>X1)f.x=X0;put(f.x+Math.sin(t*.6+f.ph)*3,f.y,f.z,0,f.r*1.3,f.r*1.3,1,0,[.97,.985,1],(.25+.3*Math.sin(t*.43+f.ph)**2)*night)}}
  /* fireflies over the meadows at dusk */
  if(sun>.01)for(const f of flies){f.a+=rand(-2,2)*dt;f.x+=Math.cos(f.a)*f.v*dt;f.y+=Math.sin(f.a)*f.v*dt*.6;const z=f.z;if(f.x<z[0]||f.x>z[2]||f.y<z[1]||f.y>z[3])f.a+=Math.PI*dt*3;const b=(.1+.9*Math.pow(Math.max(0,Math.sin(t*f.f+f.ph)),3))*sun,h=f.h+5*Math.sin(t*.5+f.ph);put(gx(f.x),h,gz(f.y),0,6.5,6.5,7,0,[.85,1,.42],.8*b);put(gx(f.x),h,gz(f.y),0,1.4,1.4,1,0,[.985,1,.82],b)}
  /* flames, their light and embers */
  for(const F of fires){const o=Math.min(1,sun*F[5]/(F[5]||1)+blood*F[6]+night*(F[7]?1:0));if(o<.01)continue;const k=(sun*F[5]+blood*F[6]+night*F[7])/Math.max(.01,sun+blood+night),h=F[4]*k,fw=F[3]*k,n1=Math.sin(t*9.1+F[0])*.5+Math.sin(t*13.7+F[0]*2)*.3;put(F[0],F[1]+h*.45,F[2],0,fw*2.1,fw*2.1,7,0,[1,.56,.2],(.62+.16*n1)*o);put(F[0],F[1],F[2],0,fw*.8,h*.56,4,F[0]*.13,[1,.6,.2],o);
   if(Math.random()<dt*(h>30?4:1.5)&&emb.length<40)emb.push({x:F[0]+rand(-.25,.25)*fw,y:F[1]+h*.8,z:F[2]+rand(-.25,.25)*fw,vx:rand(-6,6),vz:rand(-6,6),vy:rand(25,45),a:0,life:rand(.9,2),r:rand(.5,1.1)*1.5})}
  emb=emb.filter((p,i)=>{p.a+=dt;if(p.a>p.life)return false;p.vx+=(wind*.8-p.vx)*dt;p.x+=(p.vx+8*Math.sin(p.a*7+i))*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;put(p.x,p.y,p.z,0,p.r,p.r,1,0,[1,.70,.28],1-p.a/p.life);return true});
  /* spray at the foot of the fall and off the wheel */
  for(let k=0,q=Math.min(3,Math.round(46*dt+Math.random()*.6));k<q&&drops.length<60;k++)drops.push({x:591+rand(-32,32),y:5,z:-514+rand(-4,8),vx:rand(-38,38),vy:rand(35,115),vz:rand(0,34),g:420,a:0,r:rand(.6,1.7)*1.2});
  if(Math.random()<dt*18&&drops.length<70){const k=Math.SQRT1_2,q=rand(-15,15),s=rand(-7,7);drops.push({x:wh.x+(q+s)*k,y:4,z:wh.z+(s-q)*k,vx:rand(4,24),vy:rand(20,55),vz:rand(0,16),g:300,a:0,r:rand(.4,.9)*1.4})}
  drops=drops.filter(d=>{d.a+=dt;d.vy-=d.g*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;if(d.y<0||d.a>1.2)return false;put(d.x,d.y,d.z,0,d.r,d.r,1,0,lit(mist,.4),.85-d.a*.6);return true});
  /* the sacred tree wakes up, very rarely; one rare event at a time */
  if((sacCd-=dt)<=0)awaken();if((cool-=dt)<=0){rare();cool=rand(110,220)}
  const cs=mixc(SACRED);sac=sac.filter(p=>{p.a+=dt;if(p.a>=p.life)return false;const u=p.a/p.life,a=p.an+p.a*1.6,r=(p.r+u*62)*1.5,o=Math.sin(Math.PI*u)*.85;const x=SC[0]+Math.cos(a)*r,y=SC[1]+u*62+p.dy,z=SC[2]+Math.sin(a)*r;put(x,y,z,0,p.s*3.4,p.s*3.4,7,0,cs,o*.5);put(x,y,z,0,p.s,p.s,1,0,cs,o);return true});
  if(flash>0){flash-=dt;put(at.scope[0],at.scope[1],at.scope[2],0,42,42,7,0,mode=='blood'?[1,.35,.28]:[1,.98,.86],Math.sin(Math.PI*Math.max(0,flash)/1.2)*.6)}
  /* a glint running over the QA lens every six seconds */
  {const u=(t%6)/6;if(u>.7&&u<.85){const q=(u-.7)/.15*2-1,k=Math.sqrt(1-q*q);for(const s of[1,-1])put(at.lens[0]+q*20*at.lens[5],at.lens[1]+q*6,at.lens[2]-q*20*at.lens[3]+s*9,.6,5,22*k,7,0,[1,1,1],(mode=='blood'?.4:.7)*k)}}
  /* telescope: small pauses, slow sweeps */
  if(sc.t<sc.dur){sc.t+=dt;const e=Math.min(1,sc.t/sc.dur),k=e*e*(3-2*e);sc.a=sc.from+(sc.to-sc.from)*k}else if((sc.wait-=dt)<=0){const s=Math.random()<.35;sc.from=sc.a;sc.to=s?Math.max(-6,Math.min(4,sc.a+rand(-1.2,1.2))):rand(-6,4);sc.t=0;sc.dur=s?rand(.4,.7):rand(1.4,2.6);sc.wait=s?rand(1.5,4):rand(5,12)}P.scope.quaternion.setFromAxisAngle(sax,sc.a*Math.PI/180);
  /* birds by day and sunset, crows under the blood moon, none in the snow */
  if((nextBird-=dt)<=0){if(mode=='blood'){spawn(true);nextBird=rand(70,145)}else if(mode!='night'){spawn(false);nextBird=rand(32,85)}else nextBird=rand(80,130)}drawBirds(t,dt);
  /* moons */
  for(const[M,k,c,q]of[[mB,blood,[1,.165,.165],.55+.3*Math.pow(Math.max(0,Math.sin(t*1.1)),6)+.1*Math.sin(t*.3)],[mN,night,[.875,.918,1],.6+.15*Math.sin(t*.5)]]){M.visible=k>.01;if(!M.visible)continue;const e=k*k*(3-2*k),r=M.userData.r*e;M.scale.setScalar(Math.max(.01,r));M.quaternion.setFromUnitVectors(V(0,0,1),V(eye.x-M.position.x,0,eye.z-M.position.z).normalize());put(M.position.x,M.position.y,M.position.z-4,0,r*2.4,r*2.4,7,0,c,q*e*.9)}
  /* sunset lanterns */
  S.visible=sun>.01;if(S.visible){const e=sun*sun*(3-2*sun);S.scale.y=Math.max(.01,e);for(const l of LG)put(l[0],l[1]*e,l[2],0,17,17,7,0,[1,.42,.13],.34*e*(.84+.065*Math.sin(t*1.17+l[3])+.035*Math.sin(t*2.31+l[4])));for(const f of FL){f.b.position.set(f.x+.9*Math.sin(t*f.f*.43+f.ph*2),.9*Math.sin(t*f.f+f.ph),f.z);f.b.rotation.z=.038*Math.sin(t*f.f*.8+f.ph);put(f.x,7*e,f.z,0,24*f.k,24*f.k,7,0,[1,.55,.15],.4*e)}}
  g.instanceCount=n;for(const k in A)A[k].needsUpdate=true;return w}
 return{step,w,spawn,awaken,rare,get n(){return n},set bird(v){nextBird=v},get smoke(){return smoke},get birds(){return birds}}}
