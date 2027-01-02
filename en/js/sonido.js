/* Reproductor: muestras de instrumento, acompañamiento, metrónomo, velocidad en vivo y bucles.
   La posición se lleva en corcheas; el tempo se puede cambiar mientras suena. */
(function (root) {
  'use strict';
  const META = {"hurdy":{"n":[43,48,52,55,58,61,64,67,70,73,76,79,82,85,88,91],"t0":0.3,"step":3.22,"len":3.1,"loop":[[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75]],"det":[0.0,-1.9,-1.5,0.0,1.9,0.9,-1.5,0.0,-0.6,0.9,0.2,0.0,-0.6,-0.1,0.2,0.0]},"mandolin":{"n":[43,46,49,52,55,58,61,64,67,70,73,76,79,82,85,88,91,94],"t0":0.3,"step":1.82,"len":1.7,"det":[5.1,1.9,-0.7,0.1,-0.1,-1.9,-1.2,-5.2,-1.0,-0.0,0.8,1.4,1.8,-1.2,1.4,-1.5,-1.5,1.5]},"pipes":{"n":[38,44,50,55,58,61,64,67,70,73,76,79,82,85,88],"t0":0.3,"step":3.22,"len":3.1,"loop":[[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75],[1.25,2.75]],"det":[-2.0,2.9,-2.0,0.0,1.9,0.9,-1.5,0.0,-0.6,0.9,0.2,0.0,-0.6,-0.1,0.2]},"harp":{"n":[41,45,49,53,57,61,65,69,73,77,81,85,89,93],"t0":0.3,"step":2.82,"len":2.7,"det":[0.1,-0.3,5.1,-3.3,-3.0,-1.2,0.9,-1.7,-0.7,-4.1,-4.3,5.5,5.6,5.6]},"fiddle":{"n":[55,58,61,64,67,70,73,76,79,82,85,88,91],"t0":0.3,"step":3.22,"len":3.1,"loop":[[1.20902,2.75],[1.26943,2.75],[1.19977,2.75],[1.19098,2.75],[1.23823,2.75],[1.18308,2.75],[1.25429,2.75],[1.16168,2.75],[1.26735,2.75],[1.22816,2.75],[1.2366,2.75],[1.24594,2.75],[1.25066,2.75]],"det":[8.9,6.0,7.5,1.2,-0.5,5.2,7.4,-0.6,-12.2,-14.5,7.5,-5.1,16.5]},"flute":{"n":[58,61,64,67,70,73,76,79,82,85,88,91],"t0":0.3,"step":3.22,"len":3.1,"loop":[[1.17066,2.75],[1.22435,2.75],[1.24866,2.75],[1.16177,2.75],[1.24531,2.75],[1.23778,2.75],[1.15025,2.75],[1.19642,2.75],[1.20776,2.75],[1.26961,2.75],[1.26898,2.75],[1.26961,2.75]],"det":[7.5,8.3,7.2,4.8,-1.5,5.0,3.7,-2.1,1.4,-2.1,-1.3,0.3]},"whistle":{"n":[61,64,67,70,73,76,79,82,85,88,91],"t0":0.3,"step":3.22,"len":3.1,"loop":[[1.26961,2.75],[1.20204,2.75],[1.15025,2.75],[1.23324,2.75],[1.16848,2.75],[1.16177,2.75],[1.26952,2.75],[1.26889,2.75],[1.26907,2.75],[1.15406,2.75],[1.23324,2.75]],"det":[12.4,11.8,11.6,10.2,26.3,14.1,9.7,4.8,0.5,1.8,4.2]},"accordion":{"n":[55,58,61,64,67,70,73,76,79,82,85,88,91],"t0":0.3,"step":3.22,"len":3.1,"loop":[[1.26816,2.75],[1.21002,2.75],[1.18689,2.75],[1.25347,2.75],[1.26771,2.75],[1.15125,2.75],[1.15134,2.75],[1.16993,2.75],[1.26943,2.75],[1.15433,2.75],[1.19705,2.75],[1.22943,2.75],[1.17057,2.75]],"det":[5.2,4.8,-0.1,-1.4,3.1,4.5,1.5,1.0,6.6,5.9,3.8,4.3,5.0]},"banjo":{"n":[50,53,56,59,62,65,68,71,74,77,80,83,86],"t0":0.3,"step":1.82,"len":1.7,"det":[-4.0,2.3,1.5,-0.0,-0.4,-2.3,-2.4,0.3,-1.3,-2.2,-2.9,-3.0,-3.2]},"guitar":{"n":[38,41,44,47,50,53,56,59,62,65,68,71,74,77],"t0":0.3,"step":2.82,"len":2.7,"det":[0.7,0.5,1.7,1.7,-0.1,-0.3,-2.6,-0.8,-0.9,-0.4,-1.0,0.6,0.3,-0.0]},"piano":{"n":[33,37,41,45,49,53,57,61,65,69,73,77,81,85],"t0":0.3,"step":2.82,"len":2.7,"det":[-1.5,-4.1,-7.2,-1.4,-1.1,-0.9,0.8,0.2,1.0,1.1,3.0,8.0,5.6,5.1]}};
  const INST = { fiddle: 'Fiddle', whistle: 'Whistle (recorder)', flute: 'Flute', accordion: 'Accordion', mandolin: 'Mandolin', banjo: 'Banjo', piano: 'Piano', guitar: 'Guitar', harp: 'Irish harp', pipes: 'Uilleann pipes', hurdy: 'Hurdy-gurdy' };
  const S = { sonando: false, cola: [], paradas: [], pos: 0, bucle: null, op: { inst: 'fiddle', acomp: 'guitar', vm: 1, va: 0.55, vb: 0.8, vc: 0.6, mb: true, mc: true, ma: false, nb: 2, entrada: 1, swing: null, rolls: true, escala: 1, sube: 0, cada: 1, meta: 0, bt: 0, ped: '', ped5: false, vp: 0.6, v2: null, vv: 0.8, iv: '', mm: false, m2: false, pm: 0, pv: 0 }, INST };
  const oy = new Set(); S.al = f => { oy.add(f); return () => oy.delete(f); };
  const di = (q, x) => { for (const f of [...oy]) f(q, x); };
  let ac = null, sal = null, comp = null, T = null, ancla = 0, posA = 0, previa = null, reloj = 0, iN = 0, iC = 0, iM = 0, iE = 0, iV = 0, vivas = [], raf = 0, cuenta = 0;
  const buf = {}, carga = {};

  function audio() {
    if (!ac) {
      ac = new (root.AudioContext || root.webkitAudioContext)({ latencyHint: 'interactive' });
      comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.16;
      sal = ac.createGain(); sal.gain.value = 1.5; sal.connect(comp); comp.connect(ac.destination);
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* en el iPhone, suena aunque el móvil esté en silencio */ }
      ac.addEventListener('statechange', () => { if (ac.state !== 'running' && S.sonando) S.pausa(); }); /* una llamada u otra app cortan el sonido */
    }
    if (ac.state !== 'running') ac.resume();
    return ac;
  }
  /* descarga un instrumento; si falla, se usa un sonido sintetizado */
  S.instrumento = function (n) {
    if (!n || buf[n] || !META[n]) return Promise.resolve(buf[n]);
    return carga[n] || (carga[n] = (async () => {
      try {
        const r = await fetch('../audio/' + n + '.mp3'); if (!r.ok) throw new Error(r.status);
        const b = await audio().decodeAudioData(await r.arrayBuffer()), x = b.getChannelData(0);
        let m = 0, k = 0; const z = Math.floor(0.26 * b.sampleRate); for (let i = 0; i < z; i++) { const v = Math.abs(x[i]); if (v > m) { m = v; k = i; } }
        buf[n] = { b, d: m > 0.2 ? k / b.sampleRate - 0.1 : 0 };
      } catch (e) { buf[n] = { sint: true }; di('aviso', 'The sound could not be loaded for ' + (INST[n] || n) + '; a synthesised tone plays instead.'); }
      return buf[n];
    })());
  };
  /* melodía y segunda voz pasan cada una por su canal: silencio y lado cambian al momento, sin cortar lo que suena */
  const canal = {};
  function via(k) {
    if (!canal[k]) { const g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null; if (p) { g.connect(p); p.connect(sal); } else g.connect(sal); canal[k] = { g, p }; mezcla(); }
    return canal[k].g;
  }
  function mezcla() { if (!ac) return; for (const [k, mudo, lado] of [['mel', S.op.mm, S.op.pm], ['v2', S.op.m2, S.op.pv]]) { const c = canal[k]; if (!c) continue; c.g.gain.setTargetAtTime(mudo ? 0 : 1, ac.currentTime, 0.015); if (c.p) c.p.pan.setTargetAtTime(Math.max(-1, Math.min(1, lado || 0)), ac.currentTime, 0.02); } }
  S.mezcla = mezcla;
  function nota(n, p, t, d, v, cola, por, ata) {
    const B = buf[n]; if (!B || v <= 0) return;
    const g = ac.createGain(); g.connect(por || sal); const fin = t + d, rel = cola || 0.05; let src;
    if (B.sint) {
      src = ac.createOscillator(); src.type = 'triangle'; src.frequency.value = 440 * 2 ** ((p - 69) / 12); src.connect(g); src.start(t); v *= 0.35;
    } else {
      const M = META[n]; let i = 0, bd = 99; M.n.forEach((q, k) => { const e = Math.abs(q - p); if (e < bd) { bd = e; i = k; } });
      const r = 2 ** ((p - M.n[i] - (M.det ? M.det[i] / 100 : 0)) / 12), o = M.t0 + i * M.step + B.d;
      src = ac.createBufferSource(); src.buffer = B.b; src.playbackRate.value = r; src.connect(g);
      if (M.loop && d * r > M.len - 0.3) { src.loop = true; src.loopStart = o + M.loop[i][0]; src.loopEnd = o + M.loop[i][1]; src.start(t, o); }
      else src.start(t, o, M.len);
    }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (ata || 0.004)); g.gain.setValueAtTime(v, Math.max(t + (ata || 0.004), fin)); g.gain.linearRampToValueAtTime(0.0001, fin + rel);
    try { src.stop(fin + rel + 0.02); } catch (e) { /* ya parado */ }
    const q = { src, g, fin: fin + rel }; vivas.push(q); src.onended = () => { g.disconnect(); };
  }
  function clic(t, f) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = f ? 1760 : 1175; o.connect(g); g.connect(sal);
    const v = (cuenta && t < ancla ? 0.6 : S.op.mc ? 0 : S.op.vc) * (f ? 0.22 : 0.13); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.045); o.start(t); o.stop(t + 0.05); vivas.push({ src: o, g, fin: t + 0.05 });
  }
  /* bodhrán calculado: los modos de un parche redondo que baja de tono al soltarse, más el roce de la baqueta. Tres versiones de cada golpe para que no suene a máquina */
  const PIEL = { g: { f: 74, cae: 0.62, tau: 0.03, d: 0.3, r: 0.34, lp: 0.16, m: [[1, 1, 1], [1.59, 0.5, 0.55], [2.14, 0.3, 0.36], [2.65, 0.16, 0.24], [3.6, 0.08, 0.15]] }, a: { f: 156, cae: 0.3, tau: 0.018, d: 0.1, r: 0.5, lp: 0.42, m: [[1, 1, 1], [1.5, 0.6, 0.7], [2.2, 0.4, 0.5], [3.1, 0.2, 0.35]] }, r: { f: 790, cae: 0, tau: 0.01, d: 0.028, r: 0.45, lp: 0.8, m: [[1, 1, 1], [1.72, 0.7, 0.8], [2.61, 0.45, 0.6]] } }, piel = {};
  /* el zumbido del perro de la zanfona, calculado: el puente suelto golpea la tapa a la altura de la trompeta, C4, y cada golpe es un chasquido con brillo */
  function perro() {
    const sr = ac.sampleRate, n = Math.ceil(sr * 0.13), T = sr / 261.63; let s = 977; const az = () => (s = (s * 16807) % 2147483647) / 1073741824 - 1;
    return [0, 1, 2].map(k => { const b = ac.createBuffer(1, n, sr), x = b.getChannelData(0); let y = 0, z = 0, mx = 0, a = 1;
      for (let i = 0; i < n; i++) { const f = (i % T) / T; if (i % T < 1) a = 0.8 + 0.2 * az(); const v = a * Math.exp(-f * 9) * (Math.sin(2 * Math.PI * (1700 + 90 * k) * i / sr) + 0.7 * Math.sin(2 * Math.PI * 2900 * i / sr) + 0.5 * az()) + 0.35 * (1 - 2 * f); y += 0.6 * (v - y); z += 0.03 * (y - z); x[i] = (y - z) * Math.min(1, i / (0.006 * sr)) * Math.min(1, (n - i) / (0.055 * sr)); mx = Math.max(mx, Math.abs(x[i])); }
      for (let i = 0; i < n; i++) x[i] *= 0.9 / mx; return b; });
  }
  function parche(q) {
    if (piel[q]) return piel[q]; if (q === 'z') return piel.z = perro(); const P = PIEL[q], sr = ac.sampleRate, n = Math.ceil(sr * (P.d * 2.6 + 0.02)); let s = q.charCodeAt(0) * 131;
    const az = () => (s = (s * 16807) % 2147483647) / 1073741824 - 1;
    return piel[q] = [0, 1, 2].map(k => { const b = ac.createBuffer(1, n, sr), x = b.getChannelData(0), f = P.f * (1 + (k - 1) * 0.022), F = P.m.map(() => az() * 0.4); let y = 0, mx = 0;
      for (let i = 0; i < n; i++) { const t = i / sr, c = f * (t + P.cae * P.tau * (1 - Math.exp(-t / P.tau))); let v = 0; P.m.forEach(([h, a, d], j) => { v += a * Math.exp(-t / (P.d * 0.42 * d)) * Math.sin(2 * Math.PI * h * c + F[j]); }); y += P.lp * (az() - y); v = Math.tanh(v * 0.9 + y * P.r * 6 * Math.exp(-t / (q === 'g' ? 0.008 : 0.006))) * Math.min(1, i / 24) * Math.min(1, (n - i) / 400); x[i] = v; mx = Math.max(mx, Math.abs(v)); }
      for (let i = 0; i < n; i++) x[i] *= 0.92 / mx; return b; });
  }
  let turno = 0;
  function golpe(t, q, v) {
    if (v <= 0) return; const b = parche(q)[turno++ % 3], src = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter(); src.buffer = b; src.playbackRate.value = q === 'z' ? 1 : 2 ** ((S.op.bt || 0) / 12);
    /* flojo suena más apagado, como en el parche de verdad */
    fl.type = 'lowpass'; fl.frequency.value = q === 'r' || q === 'z' ? 9000 : 700 + 5200 * Math.min(1, v); src.connect(fl); fl.connect(g); g.connect(sal); g.gain.setValueAtTime(v * (q === 'g' ? 0.95 : q === 'a' ? 0.62 : 0.4), t); src.start(t); vivas.push({ src, g, fin: t + b.duration }); src.onended = () => g.disconnect();
  }
  /* para el metrónomo: un sonido en un instante del reloj de audio */
  S.enHora = (t, k, v) => { if (/^[gar]$/.test(k)) return golpe(t, k, v); const o = ac.createOscillator(), g = ac.createGain(), m = k[0] === 'm'; o.type = m ? 'sine' : 'square'; o.frequency.value = m ? (k[1] === '1' ? 1320 : k[1] === '2' ? 880 : 660) : k[1] === '1' ? 1760 : k[1] === '2' ? 1175 : 880; o.connect(g); g.connect(sal); const d = m ? 0.09 : 0.045; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * (m ? 0.6 : 0.24), t + 0.002); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.start(t); o.stop(t + d + 0.01); vivas.push({ src: o, g, fin: t + d }); };
  S.calla = () => { if (ac) calla(); };
  S.golpe = async (q, v) => { audio(); golpe(ac.currentTime + 0.02, q, v || 0.8); };
  function calla() { for (const v of vivas) { try { v.g.gain.cancelScheduledValues(0); v.g.gain.setTargetAtTime(0, ac.currentTime, 0.012); v.src.stop(ac.currentTime + 0.06); } catch (e) { /* ya parado */ } } vivas = []; }

  /* ---------- notas pedales ---------- */
  /* una nota tenida, calculada: dos sierras un poco desafinadas, filtradas, y si se quiere la quinta. 'rep' acompaña al tune; 'libre' suena sola */
  const pedales = {};
  S.pedal = function (k, pc, op) {
    const q = pedales[k], vol = 0.075 * (op && op.v !== undefined ? op.v : 0.6), id = pc === null || pc === undefined ? '' : [pc, !!(op && op.q), (op && op.cent) || 0].join();
    if (q && q.id === id) { if (q.vol !== vol) { q.vol = vol; q.g.gain.setTargetAtTime(vol, ac.currentTime, 0.05); } return; }
    if (q) { delete pedales[k]; q.g.gain.cancelScheduledValues(ac.currentTime); q.g.gain.setTargetAtTime(0, ac.currentTime, 0.09); for (const o of q.O) try { o.stop(ac.currentTime + 0.6); } catch (e) { /* ya parado */ } }
    if (id === '') return; audio();
    const g = ac.createGain(), f = ac.createBiquadFilter(), O = [], base = 45 + ((pc - 9 + 12) % 12), hz = p => 440 * 2 ** ((p - 69 + ((op && op.cent) || 0) / 100) / 12);
    f.type = 'lowpass'; f.frequency.value = 950; f.Q.value = 0.5; f.connect(g); g.connect(sal); g.gain.setValueAtTime(0, ac.currentTime); g.gain.setTargetAtTime(vol, ac.currentTime, 0.12);
    const voz = (tipo, p, cent, v) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = tipo; o.frequency.value = hz(p); o.detune.value = cent; a.gain.value = v; o.connect(a); a.connect(f); o.start(); O.push(o); };
    voz('sawtooth', base, -3, 0.5); voz('sawtooth', base, 3, 0.5); voz('triangle', base + 12, 0, 0.45); if (op && op.q) { voz('sawtooth', base + 7, 2, 0.28); voz('triangle', base + 19, -2, 0.2); }
    pedales[k] = { id, vol, g, O };
  };
  S.tonica = R => { const t = R && R.key && R.key.tonic; if (!t) return null; return (Abc.NAT[t[0]] + (/^.[#♯]/.test(t) ? 1 : /^.[b♭]/.test(t) ? 11 : 0)) % 12; };
  const pedalDelTune = () => { if (!ac) return; const p = S.op.ped; S.pedal('rep', !S.sonando || p === '' || !T ? null : p === 'tune' ? S.tonica(T.seg[segDe(S.ahora())].R) : +p, { q: S.op.ped5, v: S.op.vp }); };
  S.pedalDelTune = pedalDelTune;

  /* ---------- acompañamiento ---------- */
  function voces(c) {
    const r = c.r, b = c.b; let bajo = 36 + b; while (bajo < 40) bajo += 12; if (bajo > 51) bajo -= 12;
    const pcs = [...new Set(c.iv.map(i => (r + i) % 12))]; const v = []; let x = 52;
    while (v.length < 4 && x < 72) { if (pcs.includes(x % 12)) v.push(x); x++; }
    const q = bajo + (c.iv.includes(7) ? 7 : c.iv.includes(6) ? 6 : 0); return { bajo, quinta: q > 52 ? q - 12 : q, v };
  }
  /* reguladores de la gaita: los tres tubos con llaves y las notas que tienen. Como mucho suenan dos a la vez, una del bajo y otra de los agudos, sin tercera si se puede */
  const REG = [[55, 57, 59, 60], [62, 66, 67, 69, 71, 72]];
  S.reguladores = function (c) {
    const r = c.r % 12, k = (r + (c.iv.includes(7) ? 7 : c.iv.includes(6) ? 6 : 0)) % 12, P = c.iv.map(i => (r + i) % 12), orden = [r, k, ...P], L = [];
    for (const T of REG) { const p = orden.filter(q => !L.some(x => x % 12 === q)).map(q => T.find(x => x % 12 === q)).find(Boolean) || T.find(x => P.includes(x % 12)); if (p) L.push(p); }
    return L.length ? L : [55 + (r - 55 % 12 + 12) % 12]; /* si el tono no está en la gaita, la raíz sola */
  };
  /* los bordones dan siempre D: solo casan con tunes en D, en G y, a veces, en A */
  /* zanfona en G y C: la tónica y la quinta, y solo en los tonos en que se templan los roncones, C, G, D y A */
  S.roncones = R => ({ C: [48, 55], G: [43, 50, 55], D: [50, 57], A: [45, 52, 57] })[R.key && R.key.tonic] || [];
  S.bordones = R => /^[DGA]$/.test(R.key && R.key.tonic) ? [38, 50, 62] : [];
  /* golpes por compás: [posición en corcheas, tipo, fuerza]; b bajo, q quinta, r rasgueo abajo, s rasgueo arriba */
  function patron(m, tipo) {
    const L = Abc.meterLen(m) || 8;
    if (tipo === 'air' || tipo === 'song') { const o = []; for (let i = 0; i < L; i += Abc.beatLen(m)) o.push([i, i ? 'r' : 'b', i ? 0.5 : 0.9]); return o; }
    if (Abc.beatLen(m) === 3) { const o = []; for (let i = 0; i < L; i += 3) o.push([i, (i / 3) % 2 ? 'r' : i ? 'q' : 'b', (i / 3) % 2 ? 0.8 : 1], [i + 2, 's', 0.42]); return o; }
    if (L === 6) return [[0, 'b', 1], [2, 'r', 0.62], [4, 'r', 0.62], [5, 's', 0.3]];
    if (L === 4) return [[0, 'b', 1], [1, 's', 0.3], [2, 'r', 0.8], [3, 's', 0.42]];
    if (L === 8) return [[0, 'b', 1], [2, 'r', 0.8], [3, 's', 0.42], [4, 'q', 0.9], [6, 'r', 0.8], [7, 's', 0.42]];
    const o = []; for (let i = 0; i < L; i += 2) o.push([i, i ? 'r' : 'b', i ? 0.6 : 1]); return o;
  }

  /* ---------- línea de tiempo de toda la cola ---------- */
  /* op: { rolls, swing }; sin op, lo elegido en el panel */
  /* el ABC de cada tune llega ya en su tono: `tr` solo dice cuánto se ha movido, y aquí no se vuelve a sumar */
  S.compon = function (items, op) {
    op = op || S.op; const N = [], C = [], K = [], B = [], P = [], V2 = [], E = [], seg = [], nb = op.nb || S.op.nb; let t = 0;
    items.forEach((it, x) => {
      const R = Abc.parse(it.abc), tl = Abc.timeline(R, { rounds: it.x || 1, sinCoda: x < items.length - 1 && !it.fin }), beat = Abc.beatLen(R.meter), sw = tipoSwing(it, op);
      const w = warp(tl.bars, R, sw, beat, /^2\/4/.test(it.m || R.meter) && /^(reel|hornpipe|clog|strathspey|fling)$/.test(it.r) ? 0.5 : 1); const t0 = t;
      for (const n of tl.notes) {
        const p = n.p, a = w(n.t), b = w(n.t + n.d); let q = { t: t0 + a, d: b - a, p, e: n.e, x, top: n.top, also: n.also.map(([k, z]) => [k, t0 + w(z)]) };
        const bar = tl.bars.find(z => n.t >= z.t - 1e-6 && n.t < z.t + z.d - 1e-6), pos = bar ? n.t - bar.t : 0;
        if (/\./.test(n.deco || '')) q.d *= 0.5; /* un punto encima: la nota se corta a la mitad */
        q.v = Math.abs(pos) < 1e-6 ? 1 : Math.abs(pos / beat - Math.round(pos / beat)) < 1e-4 ? 0.9 : 0.76;
        if (n.gr && n.gr.length && op.rolls) { const g = Math.min(0.28, q.d / (n.gr.length + 1) * 0.6); n.gr.forEach((gp, i) => N.push({ t: q.t + i * g, d: g, p: gp, e: n.e, x, v: 0.62, ad: 1 })); q.t += g * n.gr.length; q.d -= g * n.gr.length; }
        else if (op.rolls && /~|roll/.test(n.deco || '') && q.d >= 1.9) { roll(N, q, R, x, it); continue; }
        N.push(q);
      }
      for (const c of tl.chords) { const z = Abc.parseChord(c.t0); if (z && !z.par) C.push({ t: t0 + w(c.t), c: Object.assign({}, z, { r: (z.r) % 12, b: (z.b) % 12 }), n: c.t0, x }); }
      let frase = 0; for (const b of tl.bars) {
        B.push({ t: t0 + b.t, d: b.d, bar: b.bar, v: b.round, x, no: R.bars[b.bar], full: b.full, pick: b.pick });
        const off = b.pick ? b.full - b.d : 0; for (let i = 0; i < b.full; i += b.beat) { const z = i - off; if (z >= -1e-6 && z < b.d - 1e-6) K.push({ t: t0 + b.t + z, f: i === 0 }); }
        const pt = it.pat || patron(it.m || R.meter, it.r); if (Math.abs(b.full - Abc.meterLen(it.m || R.meter)) < 1e-6) for (const [z, q, v] of pt) { const y = z - off; if (y >= -1e-6 && y < b.d - 1e-6) P.push({ t: t0 + w(b.t + y), q, v, x }); }
        else for (let i = 0; i < b.d; i += b.beat) P.push({ t: t0 + b.t + i, q: i ? 'r' : 'b', v: i ? 0.6 : 1, x });
        /* bodhrán: el compás de la frase que toca, con el mismo balanceo que la melodía */
        const rit = it.bod ? null : Ritmo.compas(R.bars[b.bar].meter || R.meter, it.r, nb, frase); for (const [z, q, v] of it.bod || Ritmo.golpes(rit.s, rit.k)) { const y = z - off; if (y >= -1e-6 && y < b.d - 1e-6) E.push({ t: t0 + w(b.t + y), q, v, f: it.bod ? 1 : 0 }); } if (!b.pick) frase++;
      }
      /* segunda voz: cada tune de la cola, con lo que le va a su tipo */
      if (op.v2 && op.v2.on && root.Voz2 && !it.pat) { const cf = Voz2.conf(op.v2, it.r); for (const n of Voz2.suena(tl, Voz2.haz(R, cf, cf.pa === 'b' ? Acordes.partes(R).map(q => q.c.map(c => c.i)) : null), cf)) { const a = w(n.t); V2.push({ t: t0 + a, d: w(n.t + n.d) - a, p: n.p, x, v: Math.abs(n.t / beat - Math.round(n.t / beat)) < 1e-4 ? 0.95 : 0.78 }); } }
      t += tl.len; seg.push({ t: t0, fin: t, beat, bpm: it.bpm, R, len: (tl.len - tl.coda) / (it.x || 1), coda: tl.coda });
    });
    N.sort((a, b) => a.t - b.t); V2.sort((a, b) => a.t - b.t);
    /* golpes de acompañamiento con el acorde vigente; los cambios que caen fuera del patrón suenan en su sitio */
    const A = []; let ci = -1, act = null;
    const ev = [...P.map(p => ({ t: p.t, p })), ...C.map(c => ({ t: c.t, c }))].sort((a, b) => a.t - b.t || (a.c ? -1 : 1));
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i];
      if (e.c) { if (act && act.x !== e.c.x) act = null; act = Object.assign({ x: e.c.x }, e.c); const n = ev[i + 1]; const pegado = ev.slice(i + 1, i + 4).some(z => z.p && Math.abs(z.t - e.t) < 0.02); if (!pegado) A.push({ t: e.t, q: 'r', v: 0.7, c: act.c, x: act.x }); else act.nuevo = true; }
      else if (act && act.x === e.p.x) { A.push({ t: e.t, q: act.nuevo && e.p.q !== 'b' && e.p.q !== 'r' ? 'r' : act.nuevo && e.p.q === 'q' ? 'b' : e.p.q, v: act.nuevo ? Math.max(e.p.v, 0.75) : e.p.v, c: act.c, x: act.x }); act.nuevo = false; }
    }
    A.forEach((a, i) => { a.d = (A[i + 1] ? A[i + 1].t : t) - a.t; });
    /* para el acompañamiento de notas largas: dónde se pulsa y cuánto dura cada acorde */
    let cam = null; const nomC = c => c.r + '|' + c.b + '|' + c.iv.join(); for (const a of A) { if (cam && a.x === cam.x && nomC(a.c) === nomC(cam.c) && !(a.q === 'b' && a.t - cam.t >= 15.9)) continue; if (cam) cam.dc = a.t - cam.t; a.cam = 1; cam = a; } if (cam) cam.dc = t - cam.t;
    /* bodhrán: un golpe por sitio del patrón de cada tipo, con más peso en el pulso */
    E.sort((a, b) => a.t - b.t);
    return { N, C, K, B, A, E, V: V2, seg, len: t };
  };
  /* un bucle que entra a compás, del compás a al z de la línea de tiempo: si al último le falta tiempo se espera, y la anacrusa que no cabe en lo que falta no se repite */
  S.tramo = (a, z) => { const x = S.T.B[a], y = S.T.B[z], f = y.full || y.d, r = y.d % f, q = r < 1e-4 || f - r < 1e-4 || (y.d > f && r < f / 2) ? 0 : f - r, p = x.d < x.full - 1e-4 ? x.d : 0; return p > q + 1e-4 ? [x.t + p, y.t + y.d + q] : [x.t, y.t + y.d + q - p]; };
  S.preparar = function (items) { vueltas = 0; S.cola = items; T = S.compon(items); S.len = T.len; S.T = T; S.paradas = T.seg.filter((q, k) => items[k].fin && k < items.length - 1).map(q => q.fin); const c = T.len - (T.seg.length ? T.seg[T.seg.length - 1].coda : 0); S.vuelta = T.B.length ? S.tramo(0, T.B.filter(b => b.t < c - 1e-6).length - 1) : [0, c]; if (S.pos >= T.len) S.pos = 0; di('lista'); };
  S.balanceo = r => tipoSwing({ r }, {});
  const tipoSwing = (it, op) => op.swing !== null && op.swing !== undefined ? op.swing : it.r === 'hornpipe' || it.r === 'barndance' || it.r === 'fling' || it.r === 'schottische' || it.r === 'clog' ? 0.6 : it.r === 'reel' || it.r === 'polka' ? 0.52 : 0.5;
  /* balanceo: retrasa la segunda corchea de cada pareja; no toca tresillos ni puntillos escritos. u: 0.5 si el reel o el hornpipe está escrito en semicorcheas */
  function warp(bars, R, sw, beat, u) {
    if (beat !== 2 || Math.abs(sw - 0.5) < 0.005) return t => t;
    const rec = new Map();
    const recto = (bi, k) => { const b = R.bars[bi], key = bi + ':' + k; if (rec.has(key)) return rec.get(key); let ok = true; for (let i = b.n0; i < b.n1; i++) { const e = R.ev[i], z = e.pos / u; if (z >= k - 1e-6 && z < k + 2 - 1e-6 && Math.abs(z * 2 - Math.round(z * 2)) > 1e-4 || (z > k + 1e-6 && z < k + 2 - 1e-6 && Math.abs(z - k - 1.5) < 1e-4 && e.d / u < 0.6 && !hay(b, k + 1))) { ok = false; break; } } rec.set(key, ok); return ok; };
    const hay = (b, p) => { for (let i = b.n0; i < b.n1; i++) if (Math.abs(R.ev[i].pos / u - p) < 1e-4) return true; return false; };
    let last = 0;
    return t => {
      let i = last; while (i > 0 && bars[i].t > t + 1e-6) i--; while (i + 1 < bars.length && bars[i + 1].t <= t + 1e-6) i++; last = i;
      const b = bars[i]; if (!b) return t; const off = b.pick ? (b.full - b.d) / u % 2 : 0, p = (t - b.t) / u + off, k = Math.floor(p / 2 + 1e-6) * 2, f = p - k;
      if (f < 1e-6 || !recto(b.bar, k - off)) return t;
      const g = f <= 1 ? f * 2 * sw : 2 * sw + (f - 1) * 2 * (1 - sw); return b.t + (k + g - off) * u;
    };
  }
  /* roll aproximado: nota, corte por arriba, nota, golpe por abajo, nota */
  function roll(N, q, R, x, it) {
    const key = R.bars[R.ev[q.e].bar].key, sm = Abc.sigMap(key.sig), pcs = 'CDEFGAB'.split('').map(l => (Abc.NAT[l] + (sm[l] || 0) + 12) % 12), b = q.p;
    let up = b + 1; while (!pcs.includes(((up % 12) + 12) % 12)) up++; up++; while (!pcs.includes(up % 12)) up++; let dn = b - 1; while (!pcs.includes(((dn % 12) + 12) % 12)) dn--;
    const g = 0.17, u = q.d >= 2.9 ? [[0, q.d / 3, q.p, q.v], [q.d / 3, g, up, 0.6], [q.d / 3 + g, q.d / 3 - g, q.p, 0.8], [2 * q.d / 3, g, dn, 0.55], [2 * q.d / 3 + g, q.d / 3 - g, q.p, 0.8]] : [[0, g, up, 0.6], [g, q.d / 2 - g, q.p, q.v], [q.d / 2, g, dn, 0.55], [q.d / 2 + g, q.d / 2 - g, q.p, 0.8]];
    for (const [a, d, p, v] of u) N.push({ t: q.t + a, d, p, e: q.e, x, v, top: true, also: [] });
  }

  /* ---------- transporte ---------- */
  const segDe = p => { const s = T.seg; let i = 0; while (i + 1 < s.length && p >= s[i].fin - 1e-6) i++; return i; };
  S.segundosPorCorchea = p => { const s = T.seg[segDe(p)]; return 60 / (s.bpm * S.op.escala * s.beat); };
  const aTiempo = p => {
    /* posición → instante del reloj de audio, contando los cambios de tempo entre tunes */
    let t = ancla, a = posA, i = segDe(a);
    while (i < T.seg.length && p > T.seg[i].fin) { t += (T.seg[i].fin - a) * 60 / (T.seg[i].bpm * S.op.escala * T.seg[i].beat); a = T.seg[i].fin; i++; }
    i = Math.min(i, T.seg.length - 1); return t + (p - a) * 60 / (T.seg[i].bpm * S.op.escala * T.seg[i].beat);
  };
  /* dónde se calla lo que suena desde p: al cerrar el bucle, en la parada que venga (un tune con `fin` se para al acabar, y espera) o al final */
  const finDe = p => S.bucle ? S.bucle[1] : S.paradas.find(c => c > p + 1e-6) || T.len;
  /* a menos de una centésima de corchea de una parada, lo que toca es lo de después */
  const trasParada = p => S.bucle ? p : S.paradas.find(c => c > p && c - p < 0.01) || p;
  S.ahora = function () {
    if (!S.sonando) return S.pos; const now = ac.currentTime - 0.01; let r = now - ancla, p = posA;
    /* al cerrar un bucle, el final sigue sonando mientras el principio ya está programado */
    if (r <= 0) { if (!previa) return posA; r = now - previa.ancla; p = previa.posA; } else previa = null;
    let i = segDe(p);
    for (; ;) { const s = T.seg[i], k = 60 / (s.bpm * S.op.escala * s.beat), f = (s.fin - p) * k; if (r <= f || i === T.seg.length - 1) { const z = finDe(posA); return Math.min(p + r / k, S.bucle || z >= T.len ? z : z - 1e-3); }; r -= f; p = s.fin; i++; }
  };
  const busca = (L, p) => { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m].t < p - 1e-6) a = m + 1; else b = m; } return a; };
  function situa(p, t) { posA = p; ancla = t; iN = busca(T.N, p); iC = busca(T.A, p); iM = busca(T.K, p); iE = busca(T.E, p); iV = busca(T.V, p); }
  S.play = async function (p) {
    if (!T || !T.seg.length || S.cargando) return; audio(); S.cargando = true; di('estado');
    await Promise.all([S.instrumento(S.op.inst), T.V.length ? S.instrumento(S.op.iv || S.op.inst) : null, S.op.acomp && T.A.length ? S.instrumento(S.op.acomp) : null, ...S.cola.flatMap(x => [S.instrumento(x.inst), S.instrumento(x.acomp)])]); S.cargando = false;
    if (p !== undefined) S.pos = p; if (S.bucle && (S.pos < S.bucle[0] - 1e-6 || S.pos >= S.bucle[1] - 1e-6)) S.pos = S.bucle[0]; if (S.pos >= T.len - 1e-6) S.pos = 0; S.pos = trasParada(S.pos);
    let t = ac.currentTime + 0.12; cuenta = 0;
    if (S.op.entrada) {
      const s = T.seg[segDe(S.pos)], k = 60 / (s.bpm * S.op.escala), b = T.B[Math.max(0, busca(T.B, S.pos + 1e-4) - 1)], full = Abc.meterLen(s.R.meter), n = Math.max(2, Math.round(full / s.beat)); const pick = b && b.d < full - 1e-6 && Math.abs(b.t - S.pos) < 1e-3 ? b.d : 0;
      const tot = n * S.op.entrada * k - pick / s.beat * k; cuenta = 1; ancla = t + tot; for (let i = 0; i < n * S.op.entrada; i++) { if (i * k < tot - 1e-3 || !pick) clic(t + i * k, i % n === 0); } t += tot;
    }
    S.sonando = true; previa = null; situa(S.pos, t); clearInterval(reloj); reloj = setInterval(tic, 25); tic(); cancelAnimationFrame(raf); raf = requestAnimationFrame(pinta); di('estado');
  };
  S.pausa = function () { if (!S.sonando) return; S.pos = S.ahora(); S.sonando = false; clearInterval(reloj); cancelAnimationFrame(raf); calla(); pedalDelTune(); di('estado'); di('pos', S.pos); };
  S.alterna = () => S.sonando ? S.pausa() : S.play();
  S.ir = function (p) { previa = null; p = trasParada(Math.max(0, Math.min(p, T.len - 0.01))); S.pos = p; if (S.sonando) { calla(); situa(p, ac.currentTime + 0.05); } di('pos', p); };
  S.para = function () { S.pausa(); S.pos = S.bucle ? S.bucle[0] : 0; di('pos', S.pos); };
  /* cambia el tempo sin cortar: vuelve a anclar la posición actual */
  S.tempo = function (e) { const p = S.sonando ? S.ahora() : 0, antes = S.sonando && ac.currentTime < ancla; if (S.sonando && !antes) { S.op.escala = e; previa = null; posA = p; ancla = ac.currentTime - 0.01; } else S.op.escala = e; di('tempo'); };
  /* las lecciones suenan con su propio instrumento; lo demás, con el elegido en el mezclador */
  const deTune = (x, k) => { const it = S.cola[x]; return it && it[k] && buf[it[k]] ? it[k] : S.op[k]; };
  const horizonte = () => ac.currentTime + (document.hidden ? 3 : 0.16); /* en segundo plano el reloj del navegador va a saltos de un segundo */
  S.ponBucle = function (b) { vueltas = 0; S.bucle = b; if (b && S.sonando) { const p = S.ahora(); if (p < b[0] || p > b[1]) S.ir(b[0]); else { iN = busca(T.N, p + 0.01); iV = busca(T.V, p + 0.01); } } else if (b) { S.pos = b[0]; di('pos', S.pos); } di('estado'); };

  const PULSA = new Set(['banjo', 'mandolin', 'piano', 'guitar', 'harp']);
  let vueltas = 0;
  /* al cerrar el bucle, cada tantas vueltas sube unas negras por minuto, sin pasar de la meta */
  function sube() {
    const n = S.op; if (!n.sube || ++vueltas % (n.cada || 1)) return; const it = S.cola[segDe(S.bucle[0])]; if (!it) return;
    const va = it.bpm * n.escala, tope = n.meta || it.bpm * 1.6, v = Math.min(tope, va + n.sube); if (v > va + 0.01) { n.escala = v / it.bpm; di('tempo'); }
  }
  function tic() {
    if (!S.sonando) return; pedalDelTune(); const h = horizonte(), fin = finDe(posA), now = ac.currentTime;
    const n = S.op;
    for (; iN < T.N.length && T.N[iN].t < fin - 1e-6; iN++) {
      const e = T.N[iN], t = aTiempo(e.t); if (t > h) break; if (t < now - 0.05) continue;
      const d = aTiempo(Math.min(e.t + e.d, fin)) - t, ins = deTune(e.x, 'inst'), suelta = PULSA.has(ins);
      nota(ins, e.p + (n.oct || 0), Math.max(t, now), suelta ? Math.min(d * 1.02, 2.2) : Math.max(0.03, d * 0.93 - 0.012), 0.62 * e.v * n.vm * (e.top === false ? 0.75 : 1), suelta ? 0.12 : 0.035, via('mel'));
    }
    for (; iV < T.V.length && T.V[iV].t < fin - 1e-6; iV++) {
      const e = T.V[iV], t = aTiempo(e.t); if (t > h) break; if (t < now - 0.05) continue; const q = n.iv && buf[n.iv] ? n.iv : n.inst, d = aTiempo(Math.min(e.t + e.d, fin)) - t, suelta = PULSA.has(q);
      nota(q, e.p + (n.oct || 0), Math.max(t, now), suelta ? Math.min(d * 1.05, 2.6) : Math.max(0.03, d * 0.96 - 0.01), 0.5 * e.v * n.vv, suelta ? 0.2 : 0.05, via('v2'));
    }
    for (; iC < T.A.length && T.A[iC].t < fin - 1e-6; iC++) {
      const a = T.A[iC], t = aTiempo(a.t); if (t > h) break; const aco = deTune(a.x, 'acomp'); if (t < now - 0.05 || !aco || !n.va || n.ma) continue; if (aco === 'pipes') { if (a.cam) { const z = Math.max(t, now), d = aTiempo(Math.min(a.t + a.dc, fin)) - t; S.reguladores(a.c).forEach(p => nota('pipes', p, z, Math.min(d * 0.92, 2.4), 0.24 * n.va, 0.06)); S.bordones(T.seg[a.x].R).forEach((p, i) => nota('pipes', p, z, d, [0.2, 0.16, 0.09][i] * n.va, 0.09, null, 0.09)); } continue; }
      if (aco === 'hurdy') { if (a.cam) { const z = Math.max(t, now), d = aTiempo(Math.min(a.t + a.dc, fin)) - t; S.roncones(T.seg[a.x].R).forEach((p, i) => nota('hurdy', p, z, d, [0.2, 0.13, 0.1][i] * n.va, 0.09, null, 0.09)); } continue; }
      if (aco === 'accordion') { if (a.cam) { const V = voces(a.c), z = Math.max(t, now), d = aTiempo(Math.min(a.t + a.dc, fin)) - t; [V.bajo + 12, ...V.v.map(p => p < 55 ? p + 12 : p)].forEach((p, i) => nota('accordion', p, z, d * 0.97, (i ? 0.2 : 0.26) * n.va, 0.09)); } continue; }
      const d = aTiempo(Math.min(a.t + a.d, fin)) - t, V = voces(a.c), G = aco, z = Math.max(t, now), v = a.v * n.va;
      if (a.q === 'b' || a.q === 'q') { nota(G, a.q === 'b' ? V.bajo : V.quinta, z, Math.min(d * 1.7, 1.6), 0.62 * v, 0.14); if (G === 'guitar') V.v.slice(0, 3).forEach((p, i) => nota(G, p, z + 0.012 + i * 0.007, d * 0.9, 0.2 * v, 0.1)); }
      else { const L = a.q === 's' ? V.v.slice().reverse() : V.v; L.forEach((p, i) => nota(G, p, z + i * (G === 'guitar' ? 0.009 : 0.001), Math.min(d * 0.92, 1.4), (G === 'guitar' ? 0.36 : 0.3) * v, 0.09)); }
    }
    for (; iM < T.K.length && T.K[iM].t < fin - 1e-6; iM++) { const k = T.K[iM], t = aTiempo(k.t); if (t > h) break; if (!n.mc && n.vc > 0 && t > now - 0.02) clic(Math.max(t, now), k.f); }
    for (; iE < T.E.length && T.E[iE].t < fin - 1e-6; iE++) { const k = T.E[iE], t = aTiempo(k.t); if (t > h) break; const vb = k.f || (n.mb ? 0 : n.vb); if (vb > 0 && t > now - 0.03) golpe(Math.max(t, now), k.q, k.v * vb); }
    const tf = aTiempo(fin);
    if (tf < h) {
      if (S.bucle) { sube(); const u = { posA, ancla }; situa(S.bucle[0], tf); previa = u; }
      else if (fin < T.len) { if (now > tf + 0.05) { S.pos = fin; S.sonando = false; clearInterval(reloj); cancelAnimationFrame(raf); vivas = []; pedalDelTune(); di('estado'); di('pos', fin); di('espera'); } }
      else if (now > tf + 0.25) { S.pos = 0; S.sonando = false; clearInterval(reloj); cancelAnimationFrame(raf); vivas = []; pedalDelTune(); di('estado'); di('fin'); }
    }
    if (vivas.length > 300) vivas = vivas.filter(v => v.fin > now);
  }
  function pinta() { if (!S.sonando) return; di('pos', S.ahora()); raf = requestAnimationFrame(pinta); }
  S.enCuenta = () => S.sonando && ac.currentTime < ancla - 0.02;
  S.notaEn = p => { if (!T) return null; let i = busca(T.N, p + 1e-4) - 1; while (i >= 0 && T.N[i].ad) i--; const n = T.N[i]; if (!n || p > n.t + n.d + 0.02) return null; let e = n.e; for (const [k, t] of n.also || []) if (p >= t - 1e-4) e = k; return { e, x: n.x }; };
  S.compasEn = p => { if (!T) return null; return T.B[Math.max(0, busca(T.B, p + 1e-4) - 1)] || null; };
  S.segEn = p => T ? segDe(p) : 0;
  S.probar = async function (ps) { audio(); await S.instrumento(S.op.acomp || 'guitar'); const t = ac.currentTime + 0.02; ps.forEach((p, i) => nota(S.op.acomp || 'guitar', p, t + i * 0.02, 1.2, 0.4, 0.3)); };
  S.vocesDe = voces; S.audio = audio; S.nota = (n, p, d, v) => { audio(); return S.instrumento(n).then(() => nota(n, p, ac.currentTime + 0.02, d || 0.9, v || 0.6, 0.12)); };
  root.Sonido = S;
})(self);
