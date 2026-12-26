// his village sound, generated live: the original code, only the scene weights come from the headset app
const rand=(a,b)=>a+Math.random()*(b-a),W=1679,ORDER=['day','sunset','night','blood'];
const store={get(k,d){try{const v=localStorage.getItem('village.'+k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('village.'+k,v)}catch(e){}}};
const cur={day:0,sunset:0,night:0,blood:0};let specialMode='off',tg={day:0,sunset:0,night:0,blood:0};const targets=()=>tg;
let ctx = null, master = null, soundOn = false, bus = {}, SG = {}, reverb = null, NB = {};
const LAYERS = ['water', 'nature', 'arch', 'music'];
const safeMix = k => { const n=Number(store.get('mix.'+k,1)); return Number.isFinite(n)?Math.min(1.5,Math.max(0,n)):1; };
const mix = { water:safeMix('water'), nature:safeMix('nature'), arch:safeMix('arch'), music:safeMix('music') };
const D4 = 293.66;
const YO = [D4, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99];          // bright pentatonic (day)
const IN = [D4, 311.13, 392.0, 440.0, 466.16, 587.33, 622.25, 783.99];          // melancholic pentatonic (night)
const CRIMSON = [D4, 349.23, 392.0, 466.16, 523.25, 587.33, 698.46, 783.99];    // wistful crimson mode
const DARK = [220.0, 233.08, 293.66, 311.13, 415.3, 440.0];                      // dissonant set (blood moon)

function mkNoise(type, sec) {
  const b = ctx.createBuffer(2, ctx.sampleRate * sec, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch); let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (type === 'white') d[i] = w * 0.5;
      else if (type === 'pink') { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.12; }
      else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }   // brown
    }
  }
  return b;
}
const F = (type, f, q = 0.7) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
const G = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
const P = v => { if (!ctx.createStereoPanner) return G(1); const p = ctx.createStereoPanner(); p.pan.value = v; return p; };
function loop(type, rate = 1) { const s = ctx.createBufferSource(); s.buffer = NB[type]; s.loop = true; s.playbackRate.value = rate; s.start(0, rand(0, 8)); return s; }
function lfo(freq, depth, target, offset = 0) { const o = ctx.createOscillator(); o.frequency.value = freq; const g = G(depth); o.connect(g).connect(target); o.start(ctx.currentTime + offset); return o; }
function chain(...nodes) { for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]); return nodes[nodes.length - 1]; }
function impulse(sec, decay) { const b = ctx.createBuffer(2, ctx.sampleRate * sec, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, decay); } return b; }
const wet = (node, amt) => { const g = G(amt); node.connect(g).connect(reverb); return node; };
function env(g, t, a, peak, hold, rel) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel); }
function stopAt(n, t) { try { n.stop(t); } catch (e) {} }

/* ---------- one-shot sound events ---------- */
const EV = {
  bird(d, t) { const type = (Math.random() * 4) | 0, n = 2 + ((Math.random() * 4) | 0), pan = P(rand(-0.8, 0.8)), out = wet(chain(pan, d), 0.15), vol = rand(0.006, 0.014);
    for (let i = 0; i < n; i++) { const tt = t + i * [0.13, 0.22, 0.09, 0.3][type], o = ctx.createOscillator(), g = G(0);
      const [f0, f1, du] = [[rand(2600, 3000), rand(3800, 4400), 0.08], [rand(4200, 4600), rand(2400, 2800), 0.16], [rand(3300, 3600), rand(3500, 3900), 0.05], [rand(1800, 2100), rand(2600, 2900), 0.2]][type];
      o.frequency.setValueAtTime(f0, tt); o.frequency.exponentialRampToValueAtTime(f1, tt + du); env(g, tt, du * 0.25, vol, 0, du * 0.75); o.connect(g).connect(pan); o.start(tt); stopAt(o, tt + du + 0.05); } },
  bubbles(d, t, k = 1) { const n = 2 + ((Math.random() * 5) | 0), pan = P(rand(0.1, 0.8)); pan.connect(d);
    for (let i = 0; i < n; i++) { const tt = t + rand(0, 0.6), o = ctx.createOscillator(), g = G(0), f = rand(350, 900) * k;
      o.frequency.setValueAtTime(f, tt); o.frequency.exponentialRampToValueAtTime(f * rand(1.6, 2.4), tt + 0.04); env(g, tt, 0.004, rand(0.002, 0.006), 0, 0.04); o.connect(g).connect(pan); o.start(tt); stopAt(o, tt + 0.08); } },
  splash(d, t, k = 1) { const s = loop('white'), f = F('bandpass', rand(900, 1800) * k, 0.8), g = G(0), pan = P(rand(0, 0.7)); env(g, t, 0.01, rand(0.01, 0.02), 0.03, rand(0.15, 0.3)); chain(s, f, g, pan, d); stopAt(s, t + 0.6); },
  cicadas(d, t) { const dur = rand(5, 11), o = ctx.createOscillator(), am = ctx.createOscillator(), amg = G(0.5), g = G(0), pan = P(rand(-0.9, -0.3));
    o.frequency.value = rand(4300, 5200); am.type = 'square'; am.frequency.value = rand(55, 80); const vca = G(0.5); am.connect(amg).connect(vca.gain);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.0025, t + 1.5); g.gain.setValueAtTime(0.0025, t + dur - 2); g.gain.linearRampToValueAtTime(0, t + dur);
    chain(o, vca, F('lowpass', 6000), g, pan, d); o.start(t); am.start(t); stopAt(o, t + dur + 0.1); stopAt(am, t + dur + 0.1); },
  crickets(d, t) { const pan = P(rand(-0.9, 0.9)); pan.connect(d); const f = rand(4100, 4700), reps = 3 + ((Math.random() * 4) | 0);
    for (let r = 0; r < reps; r++) for (let i = 0; i < 3; i++) { const tt = t + r * rand(0.45, 0.6) + i * 0.035, o = ctx.createOscillator(), g = G(0); o.frequency.value = f; env(g, tt, 0.004, 0.003, 0.01, 0.015); o.connect(g).connect(pan); o.start(tt); stopAt(o, tt + 0.05); } },
  leaves(d, t) { const s = loop('white'), f = F('highpass', rand(2500, 4500)), g = G(0), pan = P(rand(-0.8, 0.8)), dur = rand(1.2, 2.6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(rand(0.004, 0.008), t + dur * 0.4); g.gain.linearRampToValueAtTime(0, t + dur); chain(s, f, g, pan, d); stopAt(s, t + dur + 0.1); },
  chimes(d, t) { const pan = P(rand(-0.6, 0.6)), out = wet(chain(pan, d), 0.35), n = 2 + ((Math.random() * 4) | 0), notes = [880, 987.77, 1174.66, 1318.51, 1479.98];
    for (let i = 0; i < n; i++) { const tt = t + rand(0, 1.4), f = notes[(Math.random() * notes.length) | 0];
      [[1, 0.006, 2.6], [2.76, 0.0025, 1.2], [5.4, 0.0012, 0.6]].forEach(([m, v, dec]) => { const o = ctx.createOscillator(), g = G(0); o.frequency.value = f * m; env(g, tt, 0.002, v, 0, dec); o.connect(g).connect(pan); o.start(tt); stopAt(o, tt + dec + 0.1); }); } },
  creak(d, t, k = 1) { const o = ctx.createOscillator(), f = F('bandpass', rand(450, 900) * k, 6), g = G(0), pan = P(rand(-0.7, 0.7)), dur = rand(0.35, 0.9);
    o.type = 'sawtooth'; o.frequency.setValueAtTime(rand(70, 120) * k, t); o.frequency.linearRampToValueAtTime(rand(90, 160) * k, t + dur); lfo(rand(12, 22), 8, o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.006, t + 0.08); g.gain.linearRampToValueAtTime(0.004, t + dur * 0.7); g.gain.linearRampToValueAtTime(0, t + dur); chain(o, f, g, pan, d); o.start(t); stopAt(o, t + dur + 0.1); },
  crackle(d, t, k = 1) { const pan = P(rand(-0.5, 0.5)); pan.connect(d); const n = 3 + ((Math.random() * 8) | 0);
    for (let i = 0; i < n; i++) { const tt = t + rand(0, 0.9), s = loop('white'), f = F('highpass', rand(1500, 4000)), g = G(0); env(g, tt, 0.001, rand(0.004, 0.012) * k, 0, rand(0.004, 0.02)); chain(s, f, g, pan); stopAt(s, tt + 0.05); } },
  owl(d, t) { const pan = P(rand(-0.9, 0.9)), lp = F('lowpass', 900), out = wet(chain(lp, pan, d), 0.5), pattern = Math.random() < 0.5 ? [0, 0.55, 0.8] : [0, 0.7];
    pattern.forEach((dt, i) => { const tt = t + dt, o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = G(0), f = rand(360, 400) - i * 8;
      o.frequency.setValueAtTime(f, tt); o.frequency.linearRampToValueAtTime(f * 0.93, tt + 0.38); o2.frequency.value = f * 2; const g2 = G(0.15);
      env(g, tt, 0.06, 0.012, 0.12, 0.25); o.connect(g); o2.connect(g2).connect(g); g.connect(lp); o.start(tt); o2.start(tt); stopAt(o, tt + 0.6); stopAt(o2, tt + 0.6); }); },
  ice(d, t) { const pan = P(rand(0.2, 0.9)), out = wet(chain(pan, d), 0.4), o = ctx.createOscillator(), g = G(0), f = rand(1400, 2400);
    o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * rand(0.35, 0.55), t + rand(0.15, 0.35)); env(g, t, 0.002, 0.004, 0, 0.3); o.connect(g).connect(pan); o.start(t); stopAt(o, t + 0.5); EV.crackle(pan, t, 0.4); },
  crow(d, t, vol = 1) { const pan = P(rand(-0.9, 0.9)), lp = F('lowpass', 2800), out = wet(chain(lp, pan, d), 0.6), n = 2 + ((Math.random() * 2) | 0);
    for (let i = 0; i < n; i++) { const tt = t + i * rand(0.42, 0.55), o = ctx.createOscillator(), g = G(0), f1 = F('bandpass', 1150, 5), f2 = F('bandpass', 2500, 6), f0 = rand(480, 560);
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, tt); o.frequency.linearRampToValueAtTime(f0 * 0.78, tt + 0.3); env(g, tt, 0.02, 0.02 * vol, 0.12, 0.16);
      o.connect(f1).connect(g); o.connect(f2).connect(g); g.connect(lp); o.start(tt); stopAt(o, tt + 0.4); }
    const ft = t + n * 0.5 + 0.2, s = loop('white'), bp = F('bandpass', 900, 1.2), am = G(0), g = G(0); lfo(13, 1, am.gain);   // wing flutter, then silence
    g.gain.setValueAtTime(0, ft); g.gain.linearRampToValueAtTime(0.008 * vol, ft + 0.1); g.gain.linearRampToValueAtTime(0, ft + 0.9); chain(s, bp, am, g, lp); stopAt(s, ft + 1); },
  flute(d, t, scale, mood) {   // shakuhachi-like phrase: breathy, slow attack, late vibrato, sparse
    const pan = P(rand(-0.4, 0.4)), out = wet(chain(pan, d), mood === 'dark' ? 0.8 : 0.55), n = mood === 'day' ? 3 + ((Math.random() * 3) | 0) : 2 + ((Math.random() * 2) | 0);
    let idx = 2 + ((Math.random() * 3) | 0), tt = t;
    for (let i = 0; i < n; i++) {
      idx = Math.max(0, Math.min(scale.length - 1, idx + [-2, -1, -1, 1, 1, 2][(Math.random() * 6) | 0])); if (i === n - 1 && mood !== 'dark') idx = Math.random() < 0.6 ? 0 : 3;
      const f = scale[idx] * (mood === 'night' ? 0.5 : mood === 'dark' ? 1 : 1), dur = mood === 'day' ? rand(0.7, 1.6) : rand(1.6, 3.2);
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = G(0), og2 = G(0.25), vib = G(0);
      o.frequency.setValueAtTime(f * 0.97, tt); o.frequency.linearRampToValueAtTime(f, tt + 0.18); if (mood === 'dark') o.frequency.linearRampToValueAtTime(f * 0.97, tt + dur);
      o2.type = 'triangle'; o2.frequency.value = f; const vo = ctx.createOscillator(); vo.frequency.value = rand(4.5, 5.5); vo.connect(vib).connect(o.frequency); vib.gain.setValueAtTime(0, tt); vib.gain.linearRampToValueAtTime(f * 0.012, tt + dur * 0.8);
      const br = loop('white'), bf = F('bandpass', f * 2, 3), bg = G(0); env(bg, tt, 0.05, 0.004, dur * 0.3, dur * 0.5);
      env(g, tt, 0.25, mood === 'dark' ? 0.009 : 0.011, dur - 0.5, 0.6);
      o.connect(g); o2.connect(og2).connect(g); g.connect(pan); chain(br, bf, bg, pan);
      [o, o2, vo].forEach(x => { x.start(tt); stopAt(x, tt + dur + 1); }); stopAt(br, tt + dur + 1);
      tt += dur + rand(0.05, mood === 'day' ? 0.4 : 1.2);
    } },
  koto(d, t, scale, low) {   // plucked strings: bright attack, fast decay, slight pitch drop
    const pan = P(rand(-0.5, 0.5)), out = wet(chain(pan, d), 0.4), n = low ? 1 + ((Math.random() * 2) | 0) : 2 + ((Math.random() * 4) | 0);
    for (let i = 0; i < n; i++) { const tt = t + i * rand(0.25, 0.6), f = scale[(Math.random() * scale.length) | 0] * (low ? 0.5 : 1), dec = low ? rand(2, 3.5) : rand(1.2, 2.2);
      [[1, 0.012], [2, 0.006], [3, 0.003], [4, 0.0015]].forEach(([m, v]) => { const o = ctx.createOscillator(), g = G(0); o.frequency.setValueAtTime(f * m * 1.01, tt); o.frequency.exponentialRampToValueAtTime(f * m, tt + 0.08);
        env(g, tt, 0.003, v, 0, dec / m); o.connect(g).connect(pan); o.start(tt); stopAt(o, tt + dec + 0.1); }); } },
  drum(d, t) { const o = ctx.createOscillator(), g = G(0), lp = F('lowpass', 180); o.frequency.setValueAtTime(72, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.45);
    env(g, t, 0.01, 0.03, 0.05, 0.7); chain(o, g, lp); wet(lp, 0.5).connect(d); o.start(t); stopAt(o, t + 1); },
  whisper(d, t) { const s = loop('white'), f1 = F('bandpass', rand(700, 1200), 6), f2 = F('bandpass', rand(1800, 2800), 8), am = G(0), g = G(0), pan = P(rand(-1, 1)), dur = rand(1.6, 3.2);
    f1.frequency.setValueAtTime(rand(600, 1300), t); f1.frequency.linearRampToValueAtTime(rand(600, 1300), t + dur); f2.frequency.linearRampToValueAtTime(rand(1700, 2900), t + dur);
    lfo(rand(3.5, 6), 1, am.gain); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.004, t + dur * 0.3); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(f1).connect(am); s.connect(f2).connect(am); wet(chain(am, g, pan), 0.9).connect(d); stopAt(s, t + dur + 0.2); },
  pulse(d, t, vol = 1) {   // otherworldly pulse: a sub swell with a rising shimmer that cuts off
    const o = ctx.createOscillator(), g = G(0); o.frequency.value = 38; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05 * vol, t + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2); chain(o, g, d); o.start(t); stopAt(o, t + 3.5);
    const s = loop('white'), hp = F('highpass', 3500), sg = G(0); sg.gain.setValueAtTime(0, t); sg.gain.linearRampToValueAtTime(0.006 * vol, t + 1.15); sg.gain.linearRampToValueAtTime(0, t + 1.25); wet(chain(s, hp, sg), 1).connect(d); stopAt(s, t + 1.5); },
  rumble(d, t, vol = 1) { const s = loop('brown'), lp = F('lowpass', 110), g = G(0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09 * vol, t + 2.5); g.gain.linearRampToValueAtTime(0, t + 7); chain(s, lp, g, d); stopAt(s, t + 7.5); },
};

/* Outdoor event audio shares the existing nature/architecture layer buses and mute control. */
const outdoorSoundCue = (kind, scene, x=W/2) => {
  if (!ctx || !soundOn || !SG[scene] || cur[scene] < .55 || targets()[scene] < .55) return;
  const at=ctx.currentTime+.03, layer=kind==='crow'||kind==='wind'?'nature':'arch';
  const target=SG[scene][layer];
  try {
    if(kind==='crow') EV.crow(target,at,.52);
    else if(kind==='wind') EV.leaves(target,at);
    else if(kind==='sacred'||kind==='glint') {
      const o=ctx.createOscillator(), g=G(0), p=P(Math.max(-.8,Math.min(.8,x/W*1.6-.8)));
      o.type='sine';o.frequency.setValueAtTime(kind==='sacred'?659:880,at);
      o.frequency.exponentialRampToValueAtTime(kind==='sacred'?987:1320,at+.28);
      env(g,at,.015,kind==='sacred'?.009:.004,0,kind==='sacred'?1.5:.55);
      chain(o,g,p,target);o.start(at);stopAt(o,at+2);
    }
  } catch(e){ /* event must never interrupt the ambience */ }
};

/* ---------- what each mode is made of ---------- */
const SCENE_SOUND = {
  day: { cont() {
      const w = this.L.water, n = this.L.nature;
      chain(loop('pink'), F('lowpass', 1400), F('highpass', 120), G(0.06), P(0.45), w);           // distant waterfall
      const rv = G(0.028); chain(loop('pink', 0.9), F('bandpass', 700, 0.6), rv, P(0.25), w); lfo(0.13, 0.01, rv.gain);  // river
      const br = G(0.035); chain(loop('pink', 0.8), F('lowpass', 520), br, n); lfo(0.07, 0.02, br.gain);   // breeze
    }, ev: [['water', 0.12, 0.5, (d, t) => EV.bubbles(d, t)], ['water', 4, 10, (d, t) => EV.splash(d, t)], ['nature', 3, 10, EV.bird], ['nature', 12, 26, EV.cicadas], ['nature', 4, 9, EV.leaves],
           ['arch', 14, 30, EV.chimes], ['arch', 18, 40, (d, t) => EV.creak(d, t)], ['music', 10, 20, (d, t) => EV.flute(d, t, YO, 'day')], ['music', 9, 18, (d, t) => EV.koto(d, t, YO, false)]] },
  sunset: { cont() {
      const w = this.L.water, n = this.L.nature;
      chain(loop('pink'), F('lowpass', 1200), F('highpass', 120), G(0.05), P(0.45), w);
      const rv = G(0.024); chain(loop('pink', 0.9), F('bandpass', 650, 0.6), rv, P(0.25), w); lfo(0.11, 0.008, rv.gain);
      const br = G(0.03); chain(loop('pink', 0.8), F('lowpass', 480), br, n); lfo(0.06, 0.018, br.gain);
    }, ev: [['water', 0.15, 0.6, (d, t) => EV.bubbles(d, t)], ['water', 5, 12, (d, t) => EV.splash(d, t)], ['nature', 7, 16, EV.bird], ['nature', 1.5, 4, EV.crickets], ['nature', 6, 12, EV.leaves],
           ['arch', 16, 34, EV.chimes], ['arch', 3, 7, (d, t) => EV.crackle(d, t, 0.6)], ['arch', 20, 40, (d, t) => EV.creak(d, t)], ['music', 14, 26, (d, t) => EV.flute(d, t, YO, 'night')], ['music', 12, 22, (d, t) => EV.koto(d, t, YO, true)]] },
  night: { cont() {
      const w = this.L.water, n = this.L.nature;
      chain(loop('pink'), F('lowpass', 800), F('highpass', 100), G(0.04), P(0.45), w);           // softened waterfall
      chain(loop('pink', 0.85), F('bandpass', 480, 0.6), G(0.016), P(0.3), w);                   // river under ice
      const wf = F('bandpass', 450, 1.5), wg = G(0.03); chain(loop('pink', 0.7), wf, wg, n); lfo(0.05, 200, wf.frequency); lfo(0.09, 0.015, wg.gain);   // cold wind
      const wh = G(0.0035); chain(loop('white'), F('bandpass', 1250, 18), wh, P(-0.4), n); lfo(0.04, 0.003, wh.gain);                                    // faint whistle through pines
    }, ev: [['water', 0.5, 1.6, (d, t) => EV.bubbles(d, t, 0.8)], ['water', 9, 22, EV.ice], ['nature', 25, 60, EV.owl], ['arch', 1.2, 3.5, (d, t) => EV.crackle(d, t, 0.7)], ['arch', 22, 45, (d, t) => EV.creak(d, t)],
           ['music', 22, 40, (d, t) => EV.flute(d, t, IN, 'night')], ['music', 16, 32, (d, t) => EV.koto(d, t, IN, true)]] },
  crimson: { cont() {
      const w = this.L.water, n = this.L.nature, a = this.L.arch;
      chain(loop('pink'), F('lowpass', 980), F('highpass', 110), G(0.048), P(0.45), w);
      chain(loop('pink', 0.82), F('bandpass', 560, 0.7), G(0.02), P(0.28), w);
      const wf = F('bandpass', 520, 1.2), wg = G(0.024); chain(loop('pink', 0.72), wf, wg, n); lfo(0.055, 160, wf.frequency); lfo(0.085, 0.012, wg.gain);
      const emb = G(0.003); chain(loop('white'), F('bandpass', 2100, 14), emb, P(0.25), a); lfo(0.05, 0.0025, emb.gain);
    }, ev: [['water', 0.35, 1.0, (d, t) => EV.bubbles(d, t, 0.9)], ['water', 7, 16, (d, t) => EV.splash(d, t, 0.8)], ['nature', 10, 24, EV.leaves], ['nature', 75, 150, (d, t) => EV.crow(d, t, 0.32)], ['nature', 55, 120, EV.owl],
           ['arch', 24, 55, EV.chimes], ['arch', 16, 32, (d, t) => EV.creak(d, t, 0.9)], ['arch', 6, 15, (d, t) => EV.crackle(d, t, 0.26)],
           ['music', 28, 55, (d, t) => EV.flute(d, t, CRIMSON, 'night')], ['music', 26, 45, (d, t) => EV.koto(d, t, CRIMSON, true)], ['music', 42, 85, (d,t)=>EV.flute(d,t,CRIMSON,'night')]] },
  blood: { cont() {
      const w = this.L.water, n = this.L.nature, m = this.L.music;
      chain(loop('brown'), F('lowpass', 420), G(0.07), P(0.45), w);                              // darker, muffled waterfall
      chain(loop('pink', 0.7), F('bandpass', 300, 0.8), G(0.02), P(0.3), w);
      const gg = G(0.03); chain(loop('pink', 0.6), F('lowpass', 340), gg, n); lfo(0.045, 0.028, gg.gain);   // cold gusts
      const lp = F('lowpass', 180, 4); lfo(0.03, 90, lp.frequency);                                   // low drone that slowly opens and closes
      [55, 58.27, 82.4].forEach((f, i) => { const o = ctx.createOscillator(); o.type = i === 2 ? 'sine' : 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); });
      chain(lp, G(0.016), m);
    }, ev: [['water', 1.5, 4, (d, t) => EV.bubbles(d, t, 0.5)], ['nature', 28, 55, (d, t) => EV.crow(d, t)], ['arch', 6, 14, (d, t) => EV.creak(d, t, 0.8)], ['arch', 2.5, 6, (d, t) => EV.crackle(d, t, 0.5)],
           ['music', 4.5, 7, EV.drum], ['music', 16, 30, (d, t) => EV.flute(d, t, DARK, 'dark')], ['music', 9, 20, EV.whisper], ['music', 18, 34, EV.pulse]] },
};

function buildAudio() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = G(0); master.connect(ctx.destination);
  NB = { white: mkNoise('white', 8), pink: mkNoise('pink', 8), brown: mkNoise('brown', 8) };
  reverb = ctx.createConvolver(); reverb.buffer = impulse(3.5, 2.6); chain(reverb, G(0.6), master);
  LAYERS.forEach(l => { bus[l] = G(mix[l]); bus[l].connect(master); });
  for (const s of ORDER) {
    SG[s] = {}; LAYERS.forEach(l => { SG[s][l] = G(0); SG[s][l].connect(bus[l]); });
    const def = SCENE_SOUND[s]; def.L = SG[s]; def.cont();
    def.timers = def.ev.map(([layer, a, b, fn]) => ({ layer, a, b, fn, next: ctx.currentTime + rand(0.5, b) }));
  }
  setInterval(scheduler, 100);
}
let prevBlood = 0;
function scheduler() {
  if (!ctx || !soundOn || document.hidden) return;
  const now = ctx.currentTime;
  for (const s of ORDER) { const w = cur[s], def = SCENE_SOUND[s];
    for (const tm of def.timers) if (now >= tm.next) { tm.next = now + rand(tm.a, tm.b); if (w > 0.65 && targets()[s] > 0.65) tm.fn(SG[s][tm.layer], now + 0.05); } }
  // entering the blood moon: low rumble, one distant crow, a soft supernatural pulse, then the eerie bed takes over
  if (specialMode === 'blood' && prevBlood === 0) { EV.rumble(bus.music, now + 0.1); EV.crow(bus.nature, now + 2.6, 0.8); EV.pulse(bus.music, now + 4.6, 1.2); }
  prevBlood = specialMode === 'blood' ? 1 : 0;
}
function audioUpdate() {
  if (!ctx || ctx.state !== 'running') return; const now = ctx.currentTime;
  for (const s of ORDER) LAYERS.forEach(l => SG[s][l].gain.setTargetAtTime(cur[s], now, 0.25));
}
setInterval(audioUpdate, 120);
function setSound(on) {
  soundOn = on; 
  if (on) { if (!ctx) buildAudio(); ctx.resume(); prevBlood = specialMode === 'blood' ? 1 : 0; master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0.55, ctx.currentTime, 1); }
  else if (ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0, ctx.currentTime, 0.2); }
}

export const sound={get on(){return soundOn},set(on){setSound(on)},wake(){if(ctx&&soundOn&&ctx.state!='running')ctx.resume()},cue:outdoorSoundCue,weights(w,mode){Object.assign(cur,w);specialMode=mode=='blood'?'blood':'off';if(!tg[mode])tg={day:0,sunset:0,night:0,blood:0,[mode]:1}},get ctx(){return ctx},get master(){return master}};
