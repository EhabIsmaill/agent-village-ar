// the shadow of the blood moon: the village's own code, unchanged. It runs on light stand-ins for the page's SVG
// elements, and what it draws is shown inside the lit windows of the 3D houses.
class N{constructor(t){this.t=t;this.a={};this.c=[];this.style={}}setAttribute(k,v){this.a[k]=v}appendChild(n){this.c.push(n);n.p=this;return n}}
const rand=(a,b)=>a+Math.random()*(b-a),RAD=Math.PI/180,U=[];
const el=(t,a,p)=>{const e=new N(t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
function pool(parent,tag,attrs){const free=[];return{get(){const e=free.pop()||el(tag,attrs||{},parent);e.style.display='';e.on=1;return e},put(e){e.style.display='none';e.on=0;free.push(e)}}}
const root=new N('g'),defs=new N('defs'),key='blood',ROUTES={"mask":null,"routes":[[317.1,329.1,200.5,237.5,12.0],[306.4,321.4,279.8,304.8,15.0],[164.3,257.1,421.0,498.0,12.0],[293.2,306.2,419.1,448.1,13.0],[490.3,606.5,475.1,524.1,18.0],[785.1,909.5,343.5,381.8,19.0],[926.1,937.1,407.7,437.7,11.0],[466.2,506.2,687.6,718.6,40.0],[590.6,603.6,670.5,689.5,13.0],[308.3,321.3,747.7,770.7,13.0],[250.1,271.1,770.6,804.6,21.0],[1227.3,1280.2,259.0,287.0,6.0],[1186.4,1230.4,267.7,317.7,44.0],[1422.7,1459.7,415.1,450.1,37.0],[1418.6,1468.6,469.3,519.3,50.0],[1286.9,1350.9,610.4,638.4,64.0],[1279.1,1371.0,701.8,748.2,18.0],[1224.8,1248.3,625.4,648.8,5.0],[974.0,998.0,744.5,766.5,24.0]]},S={assassin:ROUTES};const mkMask=()=>{},outdoorSoundCue=()=>{};
/* ================= as written in the village ================= */
/* ---- assassin shadow (blood moon): blinks between lit windows, streaks across rooftops ---- */
  if (S.assassin) {
    mkMask('ma-' + key, S.assassin.mask);
    const ag = el('g', { mask: `url(#ma-${key})` }, root);
    const fig = el('g', {}, ag); // avoid SVG Gaussian blur shimmering at fractional zoom
    const rimP = el('path', { fill: 'none', stroke: '#c0121e', 'stroke-width': 0.05, 'stroke-opacity': .55, 'stroke-linejoin': 'round' }, fig);
    const bodyP = el('path', { fill: '#050102' }, fig);
    // A distinct long-haired, high-collared silhouette. The face is never illuminated.
    const hairP=el('path',{d:'M.09,.09 Q-.04,-.015 -.15,.08 L-.19,.50 L-.075,.36 L.01,.43 L.08,.27 L.15,.46 L.17,.15Z',fill:'#030204'},fig);
    const collarP=el('path',{d:'M-.23,.34 L-.29,.16 L-.11,.25 L.06,.30 L.23,.16 L.30,.34 L.12,.46 L-.10,.45Z',fill:'#070305'},fig);
    const eyes=el('g',{opacity:0},fig);
    el('path',{d:'M-.075 .205 l.044 -.005 M.055 .203 l.039 -.008',stroke:'#f03a49','stroke-width':'.016','stroke-linecap':'round'},eyes);
    let glintUntil=0;
    fig.style.display = 'none';
    const fx = el('g', {}, root);                       // un-masked: motion streaks + smoke wisps
    const streak = el('g', {}, fx); streak.style.display = 'none';
    const ghosts = [0, 1, 2, 3].map(i => el('ellipse', { rx: 1, ry: 1, fill: i ? '#0a0204' : '#020001', opacity: 0 }, streak));
    const streakRim = el('ellipse', { rx: 1, ry: 1, fill: 'none', stroke: '#b0101a', 'stroke-width': .5, opacity: 0 }, streak);
    const wispPool = pool(el('g', { fill: '#120608' }, fx), 'circle'); const wisps = [];
    const R = S.assassin.routes.map(([x0, x1, yt, yb, wmin]) => ({ x0, x1, yt, yb, wh: yb - yt, hs: Math.min((yb - yt) * 0.95, wmin * 1.25), cx: (x0 + x1) / 2 }));
    // low, forward-leaning runner; cloak streams back and ripples (unit height, facing +x)
    const shape = (t) => {
      const w1 = 0.05 * Math.sin(t * 22), w2 = 0.06 * Math.sin(t * 22 + 1.3), w3 = 0.05 * Math.sin(t * 22 + 2.4);
      return `M0.34,0.24 C0.35,0.09 0.15,0.03 0.07,0.12 L0.01,0.2 C-0.2,0.22 -0.46,${(0.24 + w1).toFixed(3)} -0.7,${(0.3 + w1).toFixed(3)} L-0.58,${(0.42 + w2).toFixed(3)} L-0.74,${(0.5 + w2).toFixed(3)} L-0.52,${(0.6 + w3).toFixed(3)} L-0.62,${(0.76 + w3).toFixed(3)} C-0.36,0.8 -0.1,0.86 0.04,0.96 L0.24,0.96 C0.3,0.76 0.33,0.56 0.3,0.42 C0.37,0.36 0.37,0.3 0.34,0.24 Z`;
    };
    const puff = (x, y, n) => { for (let i = 0; i < n; i++) { const e = wispPool.get(); wisps.push({ e, x: x + rand(-4, 4), y: y + rand(-4, 4), vx: rand(-10, 10), vy: rand(-14, -4), age: 0, life: rand(0.35, 0.8), r: rand(0.8, 2.2) }); } };
    const A = { st: 'wait', wait: rand(14, 29), seq: [], i: 0 };
    function nextSpot(from) {
      const c = R.filter(r => r !== from).sort((a, b) => Math.hypot(a.cx - from.cx, a.yt - from.yt) - Math.hypot(b.cx - from.cx, b.yt - from.yt));
      return c[(Math.random() * Math.min(5, c.length)) | 0];
    }
    function startSpot(sp) {
      const dir = Math.random() < 0.5 ? 1 : -1, m = sp.hs * 0.5;
      Object.assign(A, { st: 'pass', sp, dir, x: dir > 0 ? sp.x0 - m : sp.x1 + m, end: dir > 0 ? sp.x1 + m : sp.x0 - m,
        speed: rand(150, 260), hold: Math.random() < 0.35 ? rand(0.18, 0.48) : 0, holdAt: rand(0.35, 0.65), t0: A.x });
      A.t0 = A.x; glintUntil= Math.random()<.26 ? rand(.09,.20) : 0; fig.style.display = '';
    }
    function startStreak(a, b) {
      // Ninja substitution: most hops are instantaneous, with no upward acceleration.
      if (Math.random() < .94) {
        fig.style.display='none'; streak.style.display='none';
        puff(a.cx, a.yt, 3);
        startSpot(b);
        outdoorSoundCue('crow', key, a.cx);
        return;
      }
      const ax = a.cx, ay = a.yt - a.wh * 0.2, bx = b.cx, by = b.yt - b.wh * 0.2, far = Math.hypot(bx - ax, by - ay) > 120;
      Object.assign(A, { st: 'streak', ax, ay, bx, by, qx: (ax + bx) / 2, qy: Math.min(ay, by) - (far ? rand(40, 80) : 10), u: 0, dur: far ? rand(0.22, 0.32) : rand(0.12, 0.18), next: b });
      fig.style.display = 'none'; streak.style.display = ''; puff(ax, ay, 5);
    }
    const bez = (u) => [(1 - u) * (1 - u) * A.ax + 2 * (1 - u) * u * A.qx + u * u * A.bx, (1 - u) * (1 - u) * A.ay + 2 * (1 - u) * u * A.qy + u * u * A.by];
    U.push((t, dt, wind) => {
      if (A.st === 'wait') {
        if ((A.wait -= dt) <= 0) { let sp = R[(Math.random() * R.length) | 0]; A.seq = [sp]; for (let k = 0, n = 1 + ((Math.random() * 3) | 0); k < n; k++) A.seq.push(sp = nextSpot(sp)); A.i = 0; startSpot(A.seq[0]); }
      } else if (A.st === 'pass') {
        const sp = A.sp, prog = Math.abs(A.x - A.t0) / Math.abs(A.end - A.t0);
        if (A.hold > 0 && prog >= A.holdAt) { A.hold -= dt; } else A.x += A.dir * A.speed * dt;
        const lean = A.hold > 0 && prog >= A.holdAt ? 0 : 1;
        bodyP.setAttribute('d', shape(t)); rimP.setAttribute('d', shape(t)); eyes.setAttribute('opacity', glintUntil>0 && A.hold>0 && prog>=A.holdAt ? '.90':'0'); glintUntil=Math.max(0,glintUntil-dt);
        fig.setAttribute('transform', `translate(${A.x.toFixed(2)} ${(sp.yt + sp.wh * 0.14).toFixed(2)}) scale(${(sp.hs * A.dir * (0.85 + 0.15 * lean)).toFixed(2)} ${sp.hs.toFixed(2)})`);
        if (Math.random() < dt * 10) puff(A.x - A.dir * sp.hs * 0.4, sp.yt + sp.wh * 0.5, 1);
        if ((A.dir > 0 && A.x >= A.end) || (A.dir < 0 && A.x <= A.end)) {
          if (++A.i < A.seq.length) startStreak(sp, A.seq[A.i]);
          else { fig.style.display = 'none'; puff(A.x, sp.yt + sp.wh * 0.4, 6); A.st = 'wait'; A.wait = rand(19, 43); }
        }
      } else if (A.st === 'streak') {
        A.u += dt / A.dur; const u = Math.min(1, A.u);
        const [x, y] = bez(u), [x2, y2] = bez(Math.min(1, u + 0.02)), ang = Math.atan2(y2 - y, x2 - x) / RAD;
        ghosts.forEach((g, i) => { const [gx, gy] = bez(Math.max(0, u - i * 0.07));
          g.setAttribute('cx', gx.toFixed(1)); g.setAttribute('cy', gy.toFixed(1)); g.setAttribute('rx', (14 - i * 2.5).toFixed(1)); g.setAttribute('ry', (1.8 - i * 0.3).toFixed(2));
          g.setAttribute('transform', `rotate(${ang.toFixed(1)} ${gx.toFixed(1)} ${gy.toFixed(1)})`); g.setAttribute('opacity', ((0.85 - i * 0.22) * Math.sin(Math.PI * u)).toFixed(2)); });
        streakRim.setAttribute('cx', x.toFixed(1)); streakRim.setAttribute('cy', y.toFixed(1)); streakRim.setAttribute('rx', 14); streakRim.setAttribute('ry', 1.9);
        streakRim.setAttribute('transform', `rotate(${ang.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`); streakRim.setAttribute('opacity', (0.5 * Math.sin(Math.PI * u)).toFixed(2));
        if (Math.random() < dt * 25) puff(x, y, 1);
        if (u >= 1) { streak.style.display = 'none'; puff(A.bx, A.by, 4); startSpot(A.next); }
      }
      for (let i = wisps.length - 1; i >= 0; i--) {
        const w = wisps[i]; w.age += dt; const u = w.age / w.life;
        if (u >= 1) { wispPool.put(w.e); wisps.splice(i, 1); continue; }
        w.x += (w.vx + wind * 0.5) * dt; w.y += w.vy * dt;
        w.e.setAttribute('cx', w.x.toFixed(1)); w.e.setAttribute('cy', w.y.toFixed(1)); w.e.setAttribute('r', (w.r * (1 + u * 1.5)).toFixed(2)); w.e.setAttribute('opacity', (0.7 * (1 - u)).toFixed(2));
      }
    });
  }

  
/* ============================================================= */
const ag=root.c[0],fig=ag.c[0],fx=root.c[1],streak=fx.c[0],wg=root.c[2]||fx.c[1];
export const ROUTES_=ROUTES.routes;
export function makeShadow(T){const Z=256,SZ=72,cv=document.createElement('canvas');cv.width=cv.height=Z;const x=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.colorSpace=T.NoColorSpace;tx.flipY=false;tx.premultiplyAlpha=true;tx.generateMipmaps=false;tx.minFilter=T.LinearFilter;const rect=new T.Vector4(0,0,1,1);
 const wisps=[];const find=n=>{for(const c of n.c){if(c.t=='circle')wisps.push(c);else find(c)}};
 return{tx,rect,on:false,wisps,streak,step(t,dt){for(const f of U)f(t,dt,0);const m=/translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+) ([-\d.]+)\)/.exec(fig.a.transform||'');this.on=fig.style.display!='none'&&!!m;
  if(this.on){const X=+m[1],Y=+m[2],sx=+m[3],sy=+m[4];this.x=X;this.y=Y;const x0=X-SZ/2,y0=Y+sy/2-SZ/2;rect.set(x0,y0,1/SZ,1/SZ);x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,Z,Z);const k=Z/SZ;for(const q of fig.c){const d=(n,al)=>{const o=al*(n.a.opacity===undefined?1:+n.a.opacity);if(o<=0)return;if(n.t=='g'){n.c.forEach(c=>d(c,o));return}x.setTransform(sx*k,0,0,sy*k,(X-x0)*k,(Y-y0)*k);const p=new Path2D(n.a.d);if(n.a.fill&&n.a.fill!='none'){x.globalAlpha=o;x.fillStyle=n.a.fill;x.fill(p)}if(n.a.stroke){x.globalAlpha=o*+(n.a['stroke-opacity']??1);x.strokeStyle=n.a.stroke;x.lineWidth=+n.a['stroke-width'];x.lineJoin='round';x.lineCap=n.a['stroke-linecap']||'butt';x.stroke(p)}};d(q,1)}tx.needsUpdate=true}
  wisps.length=0;find(root);}}}
