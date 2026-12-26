// the ground: real grass, earth and running water, with shadows from the sun
export const NO=`float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
// light at a place: shadow from the houses and trees, and slow cloud shadows
export const SH=`uniform highp sampler2DShadow shT;uniform mat4 shM;uniform float cloud,t;float lit4(vec3 p){vec3 s=(shM*vec4(p,1.)).xyz*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;const float e=.8/2048.;return .25*(texture(shT,s+vec3(e,e,0.))+texture(shT,s+vec3(-e,e,0.))+texture(shT,s+vec3(e,-e,0.))+texture(shT,s+vec3(-e,-e,0.)));}float lit1(vec3 p){vec3 s=(shM*vec4(p,1.)).xyz*.5+.5;return texture(shT,s);}float cloudAt(vec2 p){return 1.-cloud*smoothstep(.50,.72,vn(p*.0042+vec2(t*.022,t*.009)));}`;
export async function makeGround(T,{ren,sc,inner,U,MT,meshes,url=s=>s}){
 const{GZ,CX,CZ}=MT,MW=1679,MH=937,gx=x=>x-CX,gz=y=>(y-CZ)*GZ;
 const load=(u,rep)=>new Promise((r,j)=>new T.TextureLoader().load(url(u),t=>{t.colorSpace=T.NoColorSpace;t.flipY=false;t.anisotropy=rep?4:1;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;else t.generateMipmaps=false,t.minFilter=T.LinearFilter;r(t)},undefined,j));
 const[m1,m2,tile,wave,gb]=await Promise.all([load('m1.png'),load('m2.png'),load('tile.webp',1),load('wave.png',1),fetch(url('grass.bin')).then(r=>r.arrayBuffer())]);
 Object.assign(U,{m1:{value:m1},m2:{value:m2},tile:{value:tile},wave:{value:wave}});
 /* sun shadows: drawn once for each time of day, not every frame */
 const rt=new T.WebGLRenderTarget(2048,2048,{depthBuffer:true});rt.depthTexture=new T.DepthTexture(2048,2048,T.UnsignedIntType);rt.depthTexture.compareFunction=T.LessEqualCompare;rt.depthTexture.magFilter=rt.depthTexture.minFilter=T.LinearFilter;
 U.shT={value:rt.depthTexture};U.shM={value:new T.Matrix4()};U.invI={value:new T.Matrix4()};
 const dM=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{shM:U.shM,invI:U.invI},vertexShader:'uniform mat4 shM,invI;void main(){gl_Position=shM*invI*modelMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
 const dc=new T.OrthographicCamera(-1,1,1,-1,0,1);dc.layers.set(1);for(const m of meshes)m.layers.enable(1);
 const lastS=new T.Vector3(),z=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3();
 function shadows(){U.invI.value.copy(inner.matrixWorld).invert();const s=U.sun.value;if(s.distanceToSquared(lastS)<1e-5)return;lastS.copy(s);
  z.copy(s).normalize();x.set(0,1,0).cross(z).normalize();y.copy(z).cross(x);let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9,Z0=1e9,Z1=-1e9;for(const a of[-845,845])for(const b of[-20,330])for(const c of[-735,540]){const q=x.x*a+x.y*b+x.z*c,w=y.x*a+y.y*b+y.z*c,e=z.x*a+z.y*b+z.z*c;X0=Math.min(X0,q);X1=Math.max(X1,q);Y0=Math.min(Y0,w);Y1=Math.max(Y1,w);Z0=Math.min(Z0,e);Z1=Math.max(Z1,e)}
  const A=2/(X1-X0),B=2/(Y1-Y0),C=2/(Z1-Z0);U.shM.value.set(A*x.x,A*x.y,A*x.z,-(X0+X1)/(X1-X0),B*y.x,B*y.y,B*y.z,-(Y0+Y1)/(Y1-Y0),-C*z.x,-C*z.y,-C*z.z,(Z0+Z1)/(Z1-Z0),0,0,0,1);
  const xe=ren.xr.enabled,cur=ren.getRenderTarget(),om=sc.overrideMaterial;ren.xr.enabled=false;const v=U.shT.value;U.shT.value=null;sc.overrideMaterial=dM;ren.setRenderTarget(rt);ren.clear();ren.render(sc,dc);ren.setRenderTarget(cur);sc.overrideMaterial=om;U.shT.value=v;ren.xr.enabled=xe}
 /* one sheet; earth, grass, stone and water are decided per pixel */
 const n=48,m=30,p=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)p.push(gx(i/n*MW),0,gz(104+(MH-104)*j/m));for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;ix.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
 const GR=`vec3 grassC(vec2 p){float a=vn(p*.0085),b=vn(p*.031+9.);return mix(vec3(.27,.45,.085),vec3(.52,.66,.17),clamp(a*.75+b*.4-.08,0.,1.));}`;
 const mt=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 vp,ev;void main(){vp=position;ev=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:NO+SH+GR+`uniform sampler2D g0,g1,m1,m2,tile,wave;uniform float mx,snow,glow;uniform vec3 tint,shade,sun,skyA,skyB,deep;varying vec3 vp,ev;
 const vec2 SZ=vec2(1679.,937.);vec2 pic(vec2 p){return vec2(p.x+${CX}.,p.y/${GZ}+${CZ}.)/SZ;}
 vec3 paint(vec2 q){vec3 a=texture2D(g0,q).rgb;return mx>0.?mix(a,texture2D(g1,q).rgb,mx):a;}
 void main(){vec2 P=vp.xz,q=pic(P);vec3 V=normalize(ev);vec3 m=texture2D(m1,q).rgb,k2=texture2D(m2,q).rgb;float wob=vn(P*.16)*.6+vn(P*.43)*.4-.5;float wd=(m.g-.5)*96.+wob*5.,pd=(m.r-.5)*64.+wob*9.;
 vec3 T1=texture2D(tile,P/250.).rgb,T2=texture2D(tile,P.yx/93.+.37).rgb;float dirtL=T1.g*.6/.46+T2.g*.4/.46,grL=T1.r*.5/.44+T2.r*.5/.44;
 float sl=lit4(vec3(P.x,1.5,P.y))*cloudAt(P);vec3 L=mix(shade,vec3(1.03),sl)*gt;vec3 warm=mode_warm*k2.b*glow;vec3 c;
 if(wd>0.){vec2 kv=V.xz/max(V.y,.16);vec2 P1=P-kv*7.;float w1=(texture2D(m1,pic(P1)).g-.5)*96.+(vn(P1*.16)*.6+vn(P1*.43)*.4-.5)*5.;
  if(w1<0.){float dn=clamp(wd/max(length(kv)*7.,.5),0.,1.);c=mix(vec3(.36,.29,.19),vec3(.16,.13,.10),dn)*(T2.g*2.1+.05);c=mix(c,vec3(.80,.86,.95),snow*(1.-dn)*.8);c*=L*.85;c+=warm*.4*c;}
  else{vec2 F=(k2.rg-.5)*2.;F.y*=1.5;float sp=length(F);vec2 fu=P1/170.;float a=fract(t*.42),b=fract(a+.5),w=abs(1.-2.*a);F*=.34;
   vec3 A=texture2D(wave,fu-F*a).rgb,B=texture2D(wave,fu+.43-F*b).rgb,W=mix(A,B,w);vec3 A2=texture2D(wave,fu*2.7-F*2.2*a+.2).rgb,B2=texture2D(wave,fu*2.7+.61-F*2.2*b).rgb,W2=mix(A2,B2,w);
   vec2 s=(W.rg-.5)*1.05+(W2.rg-.5)*.75;vec2 fd=P1-vec2(591.,-512.);float e=length(fd*vec2(1.,1.25));s+=normalize(fd+.01)*sin(e*.20-t*6.)*.34*exp(-e/85.);vec3 N=normalize(vec3(-s.x,1.35,-s.y));
   float dp=3.+30.*smoothstep(0.,44.,w1);vec2 P2=P1-kv*.62*dp+N.xz*dp*.35;vec3 bt=texture2D(tile,P2/120.).rgb;vec3 bed=mix(vec3(.50,.44,.31),vec3(.33,.36,.27),vn(P2*.05))*(bt.g*2.3);float ca=texture2D(wave,P2/105.+vec2(t*.021,-t*.017)).b*texture2D(wave,P2/88.-vec2(t*.019,t*.023)).b;bed*=.72+1.5*ca*ca*sl;
   vec3 ab=exp(-dp*vec3(.095,.040,.028));vec3 D=deep;c=mix(D,bed*L,ab);
   float nv=max(dot(N,V),0.),fr=.03+.97*pow(1.-nv,5.);vec3 R=reflect(-V,N);vec3 sky=mix(skyA,skyB,smoothstep(.05,.8,R.y));sky=mix(sky,sky*.45,smoothstep(.3,-.3,R.z*.8+.35)*.35);c=mix(c,sky,clamp(fr*1.15+.05,0.,1.));
   float hs=pow(max(dot(R,sun),0.),90.);c+=vec3(1.,.96,.86)*tint*hs*sl*1.1;float gli=smoothstep(.62,.80,W.b*.5+W2.b*.5);c+=skyA*gli*.16*(.4+.6*sl);
   c+=mode_warm*glow*(k2.b*.35+.30*texture2D(m2,pic(P1+N.xz*60.)).b)*smoothstep(.1,.5,abs(s.x)+abs(s.y));
   float fo=smoothstep(5.,.5,w1+(W2.b-.42)*10.)*.62;fo=max(fo,smoothstep(.93,1.25,sp*W.b*1.35)*.35);float ff=smoothstep(86.,22.,e+(W2.b*.6+W.b*.4)*-62.+34.);fo=max(fo,ff);c=mix(c,mix(vec3(.80,.90,.96),vec3(1.),W2.b)*mix(shade,vec3(1.),.35+.65*sl)*mix(tint,vec3(1.),.25),clamp(fo,0.,.94));}
 }else{
  float pa=smoothstep(-1.6,1.6,pd),bank=smoothstep(9.,0.,-wd);
  vec3 gr=grassC(P)*mix(.50,1.22,clamp(grL*.92-.2,0.,1.3));
  vec3 di=mix(vec3(.60,.46,.30),vec3(.73,.60,.42),vn(P*.05))*(dirtL*dirtL*.62+.36)*(.86+.28*T1.b);di*=.80+.20*smoothstep(0.,7.,pd);
  c=mix(gr,di,pa);c=mix(c,vec3(.40,.33,.22)*dirtL,bank*(1.-pa)*.55);
  float sn=snow*clamp(1.-pa*(.72+.3*wob)-k2.b*.30,0.,1.);sn*=smoothstep(.0,.35,grL*.9+vn(P*.06)*.5-.35+.3);vec3 sw=vec3(.90,.94,1.)*(.86+.12*T2.g/.46*.5+.10*vn(P*.028));sw+=step(.9965,h1(floor(P*1.3)))*.25*sl;c=mix(c,sw,sn);
  c*=L;c+=c*warm*1.7;c=mix(c,paint(q)*mix(.72,1.,sl),smoothstep(.35,.65,m.b));}
 gl_FragColor=vec4(c,1.);}`.replace(/mode_warm/g,'warmC')}));mt.material.fragmentShader=mt.material.fragmentShader.replace('uniform vec3 tint','uniform vec3 warmC,gt,tint');mt.frustumCulled=false;mt.renderOrder=1;inner.add(mt);
 /* blades of grass */
 const R=new Int16Array(gb),N=R.length/2,ps=new Int16Array(N*3*2),at=new Uint8Array(N*3*4);let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0;i<N;i++){const a=rnd()*255,h=rnd()*255,b=rnd()*255;for(let c=0;c<3;c++){const k=i*3+c;ps[k*2]=R[i*2];ps[k*2+1]=R[i*2+1];at.set([c*127,a,h,b],k*4)}}
 const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(ps,2));bg.setAttribute('k',new T.BufferAttribute(at,4,true));
 U.bw={value:1};bg.boundingSphere=new T.Sphere(new T.Vector3(),1200);const bm=new T.Mesh(bg,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:NO+SH+GR+`attribute vec4 k;uniform vec3 gt,shade,warmC;uniform float snow,glow,bw;uniform sampler2D m2;varying vec3 vc;void main(){vec2 r=position.xy/32.;float tp=step(.25,k.x)*step(k.x,.75);float sg=k.x<.25?-1.:k.x>.75?1.:0.;float an=k.y*6.283;vec2 d=vec2(cos(an),sin(an)),o=vec2(-d.y,d.x);float H=(5.5+7.5*k.z*k.z)*(1.-.45*snow*step(k.w,.82));
  float w=sin(t*1.7+r.x*.021+r.y*.013)*.5+sin(t*2.9+r.x*.05-r.y*.04+k.w*2.)*.25+.35*sin(t*.6+r.x*.006);vec3 p=vec3(r.x,0.,r.y);p.xz+=d*sg*(1.0+.5*k.w)*bw;p.xz+=tp*(o*H*(.25+.45*k.w)+vec2(1.,.45)*w*H*.26);p.y=tp*H;
  float s=lit1(vec3(r.x,4.,r.y))*cloudAt(r);vec3 b=grassC(r)*(.78+.5*k.w);b=mix(b,b*vec3(1.25,1.05,.7),step(.93,k.z)*.7);b*=mix(.52,1.32,tp);b=mix(b,vec3(.86,.91,1.),snow*mix(.97,.30+.5*tp,step(.82,k.w)));vec3 L=mix(shade,vec3(1.03),s)*gt;vec2 q=vec2((r.x+${CX}.)/1679.,(r.y/${GZ}+${CZ}.)/937.);vc=b*L*(1.+1.5*warmC*glow*texture2D(m2,q).b);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:'varying vec3 vc;void main(){gl_FragColor=vec4(vc,1.);}'}));bm.frustumCulled=false;inner.add(bm);
 let q=1;function grass(scale,quality){q=quality;const f=Math.min(1,(.52+.3*Math.max(0,scale-.8))*q);bg.setDrawRange(0,Math.floor(N*f)*3);U.bw.value=Math.min(1.5,1/Math.sqrt(f))}grass(1,1);
 return{shadows,grass,ground:mt,blades:bm,rt}}
