/* Taller: afinador (genérico y por instrumento) y metrónomo (genérico y por tipo de tune, con bodhrán).
   El micrófono se analiza aquí mismo, en el aparato: no se graba ni se envía nada. */
(function (root) {
  'use strict';
  const { $, $$, esc, ic, boton, aviso } = UI, S = Sonido, D = Datos, G = Guardar, W = {};
  const pre = k => G.prefs[k] || {}, guarda = (k, x) => { G.prefs[k] = Object.assign({}, pre(k), x); App.mudo = true; G.guardaPrefs(); App.mudo = false; };
  const NOM = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], nom = p => Partitura.nombre(NOM[((p % 12) + 12) % 12], G.prefs.latino), oct = p => Math.floor(p / 12) - 1, num = (x, d) => x.toFixed(d).replace('.', document.documentElement.lang === 'en' ? '.' : ',');

  /* ---------- afinador ---------- */
  const ARPA_C = [36, 38, 40, 41, 43, 45, 47, 48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84, 86, 88, 89, 91, 93], BEM = new Set([4, 9, 11]);
  /* cuerdas de grave a aguda, en número MIDI; s: con qué suena la nota de referencia */
  W.AFIN = {
    guitar: { n: 'Guitar', s: 'guitar', a: { std: ['Standard, EADGBE', [40, 45, 50, 55, 59, 64]], dropd: ['Drop D, DADGBE', [38, 45, 50, 55, 59, 64]], dadgad: ['DADGAD', [38, 45, 50, 55, 57, 62]] } },
    fiddle: { n: 'Fiddle', s: 'fiddle', a: { std: ['GDAE', [55, 62, 69, 76]], aeae: ['AEAE, for tunes in A', [57, 64, 69, 76]] } },
    mandolin: { n: 'Irish mandolin', s: 'mandolin', dos: 1, a: { std: ['GDAE, like the fiddle', [55, 62, 69, 76]], gdad: ['GDAD, open', [55, 62, 69, 74]], aeae: ['AEAE, for tunes in A', [57, 64, 69, 76]], octava: ['Octave mandolin, GDAE', [43, 50, 57, 64]] } },
    tenor: { n: 'Tenor banjo', s: 'banjo', a: { std: ['Irish GDAE, an octave below the fiddle', [43, 50, 57, 64]], cgda: ['CGDA', [48, 55, 62, 69]] } },
    bouzouki: { n: 'Bouzouki', s: 'guitar', dos: 1, a: { gdad: ['GDAD', [43, 50, 57, 62]], gdae: ['GDAE', [43, 50, 57, 64]], adad: ['ADAD', [45, 50, 57, 62]] } },
    banjo5: { n: 'Five-string banjo', s: 'banjo', a: { g: ['Open G, gDGBD', [67, 50, 55, 59, 62]] } },
    harp: { n: 'Irish harp', s: 'harp', a: { c: ['In C, levers down', ARPA_C], eb: ['In E flat, levers down', ARPA_C.map(p => BEM.has(p % 12) ? p - 1 : p)] } },
    whistle: { n: 'D whistle', s: 'whistle', tubo: 1, a: { d: ['Notes to check', [74, 78, 81, 86]] } },
    flute: { n: 'D flute', s: 'flute', tubo: 1, a: { d: ['Notes to check', [62, 66, 69, 74, 81]] } },
    /* chanter: el orden en que se comprueba. Bordones y reguladores: Crowley (1936), pp. 15 y 19 */
    /* nombres y alturas relativas de las cuerdas: Wikipedia, Hurdy-gurdy. La de una cantante por octava, Nowotnik (2016), p. 11 */
    hurdy: { n: 'Hurdy-gurdy in G and C', s: 'hurdy', a: { octavas: ['Chanters in G, an octave apart', [43, 48, 55, 60, 55, 67]], unisono: ['Chanters in G, in unison', [43, 48, 55, 60, 67, 67]] } },
    pipes: { n: 'Uilleann pipes', s: 'pipes', tubo: 1, a: { chanter: ['Chanter in D', [62, 64, 66, 67, 69, 71, 72, 73, 74, 76, 78, 79, 81, 83]], bordones: ['Drones in D: bass, baritone and tenor', [38, 50, 62]], reguladores: ['Regulators in D', [55, 57, 59, 60, 62, 66, 67, 69, 71, 72]], c: ['Chanter in C', [60, 62, 64, 65, 67, 69, 70, 71, 72, 74, 76, 77, 79, 81]], b: ['Chanter in B', [59, 61, 63, 64, 66, 68, 69, 70, 71, 73, 75, 76, 78, 80]], bb: ['Chanter in B flat', [58, 60, 62, 63, 65, 67, 68, 69, 70, 72, 74, 75, 77, 79]] } }
  };
  /* [SKY] Patrick Sky, The Chanter Reed (2003); [CRO] Tadhg Crowley, How to Play the Irish Uilleann Pipes (1936) */
  const GAITA = {
    chanter: 'Play for ten minutes before trusting the needle: a cold reed is no use [SKY p. 4]. Every note goes up if you press the bag harder and down if you ease off, so first find a pressure that does not move. Watch low D, back D and high E above all, the ones that stray most [SKY p. 5].',
    bordones: 'They are tuned by moving each one\'s slide: out makes it flatter and in makes it sharper. Start with the tenor against the chanter\'s A, go on to the baritone and finish with the bass. When the waves you hear between the two disappear, it is in tune [CRO p. 16].',
    reguladores: 'Compare each note with the same one on the chanter: G, A, B and C on the bass; D, F#, G and A on the baritone; F#, G, A, B and C on the tenor [CRO pp. 19-22]. If you are not used to it, leave the reeds alone and ask a piper.'
  };
  const A = { id: '', af: '', cu: null, ya: new Set(), on: false }, a4 = () => pre('taller').a4 || 440, cuerdas = () => A.id ? W.AFIN[A.id].a[A.af][1] : null;
  const chips = (a, b) => `<div class="chips w" role="group" aria-label="Which tool">${a.map(([h, t]) => `<a class="chip" href="#${h}"${h === b ? ' aria-current="true"' : ''}>${t}</a>`).join('')}</div>`;
  function afinador(id) {
    const T = W.AFIN[id]; A.id = T ? id : ''; A.cu = null; A.ya.clear(); if (T) { const g = (pre('taller').af || {})[id]; A.af = T.a[g] ? g : Object.keys(T.a)[0]; }
    const ult = pre('taller').ins || 'guitar';
    marco(`<h2>Tuner</h2>${chips([['afinador', 'General'], ['afinador-' + (A.id || ult), 'By instrument']], A.id ? 'afinador-' + A.id : 'afinador')}
${A.id ? `<div class="dos"><label class="c">Instrument<select id="tins">${Object.entries(W.AFIN).map(([k, x]) => `<option value="${k}"${k === id ? ' selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label><label class="c">Tuning<select id="taf">${Object.entries(T.a).map(([k, x]) => `<option value="${k}"${k === A.af ? ' selected' : ''}>${esc(x[0])}</option>`).join('')}</select></label></div>` : '<p class="alt">It tells you which note is sounding and how far off it is. It works for any instrument and for the voice.</p>'}
<div class="afi" id="afi"><div class="no" id="afn">–</div><div class="regla" aria-hidden="true">${[-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50].map(c => `<i class="${c ? c % 50 ? '' : 'g' : 'c'}" style="left:${c + 50}%"></i>`).join('')}<u id="afu"></u><span style="left:0">−50</span><span style="left:50%">0</span><span style="left:100%">+50</span></div><div class="di" id="afd" role="status" aria-live="polite"></div><div class="da" id="afh"></div><div class="nivelmic" aria-hidden="true"><b id="afv"></b></div></div>
<div class="fila-b" style="justify-content:center">${boton('micro', 'play', 'Turn on the microphone', { c: 'p' })}</div><div id="afq"></div>
${A.id ? `<h3>${T.tubo ? 'Notes' : 'Strings'}</h3><div class="cuerdas" id="afc"></div><p class="nota">${id === 'pipes' ? GAITA[A.af] || GAITA.chanter : T.tubo ? 'You don\'t tune each note: move the head or the slide until D and A are right. Blow as you do when playing, because blowing harder raises the pitch.' : `Tap one to hear it and tune only that one. ${T.dos ? 'The strings come in pairs: mute one while you tune the other. ' : ''}Always tune upwards: if you go past the note, slacken and come up again.`}${id === 'harp' ? ' Start in the middle and go over everything at the end: tightening some strings makes the others drop a little.' : ''}</p>` : ''}
<label class="c" style="max-width:300px">Reference A, in hertz<input type="number" id="ta4" inputmode="numeric" min="400" max="480" step="1" value="${a4()}"></label><p class="nota">440 is usual in sessions. If there are pipes or an accordion, they set the pitch: ask for an A and enter it here.</p>
<p class="nota">The sound is analysed on your device. It is not recorded and never leaves it.</p>`);
    pintaCuerdas(); $('#ta4').addEventListener('change', e => { const v = Math.max(400, Math.min(480, Math.round(+e.target.value) || 440)); e.target.value = v; guarda('taller', { a4: v }); });
    if (A.id) { guarda('taller', { ins: id }); $('#tins').addEventListener('change', e => { location.hash = 'afinador-' + e.target.value; }); $('#taf').addEventListener('change', e => { A.af = e.target.value; A.cu = null; A.ya.clear(); guarda('taller', { af: Object.assign({}, pre('taller').af, { [A.id]: A.af }) }); pintaCuerdas(); }); }
    pintaMicro();
  }
  function pintaCuerdas() {
    const c = $('#afc'); if (!c) return; const L = cuerdas(), h = A.id === 'harp';
    c.innerHTML = L.map((p, i) => `<button type="button" class="b${h ? p % 12 === 0 ? ' cC' : p % 12 === 5 ? ' cF' : '' : ''}${A.ya.has(i) ? ' ya' : ''}" data-tc="${i}" aria-pressed="${A.cu === i}" aria-label="${W.AFIN[A.id].tubo ? 'Note' : 'String ' + (h ? i + 1 : L.length - i)}, ${nota(p)}${A.ya.has(i) ? ', in tune' : ''}">${nota(p)}<small>${oct(p)}</small></button>`).join('') + (A.cu !== null ? '<button type="button" class="b" data-tc="auto">All</button>' : '');
  }
  /* el arpa en E bemol y las gaitas en C y en B bemol se nombran con bemoles */
  const nota = p => A.id === 'harp' && A.af === 'eb' || A.id === 'pipes' && /^bb?$|^c$/.test(A.af) && A.af !== 'b' ? Partitura.nombre({ 3: 'Eb', 8: 'Ab', 10: 'Bb' }[p % 12] || NOM[p % 12], G.prefs.latino) : nom(p);
  let mic = null, an = null, hilo = 0, buf = null, L5 = [], quieto = 0, callado = 0, dicho = '';
  const puede = () => { const P = document.permissionsPolicy || document.featurePolicy; try { return !P || P.allowsFeature('microphone'); } catch (e) { return true; } };
  async function enciende() {
    const q = $('#afq'); q.innerHTML = ''; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !puede()) return fallo('This page does not have the server\'s permission to use the microphone. Meanwhile, tune by ear with the notes below.');
    S.pausa(); metroPara();
    try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { return fallo(e && e.name === 'NotFoundError' ? 'I can\'t find a microphone.' : 'The browser won\'t allow the microphone. Give permission from the padlock in the address bar and try again.'); }
    if (!$('#afi')) { mic.getTracks().forEach(t => t.stop()); mic = null; return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) { /* solo iPhone */ }
    const ac = S.audio(); an = ac.createAnalyser(); an.fftSize = 4096; an.smoothingTimeConstant = 0; const f = ac.createMediaStreamSource(mic); f.connect(an); an.fuente = f; buf = new Float32Array(an.fftSize); L5 = []; A.on = true; mic.getAudioTracks()[0].addEventListener('ended', () => apaga()); pintaMicro(); clearInterval(hilo); hilo = setInterval(oye, 55);
  }
  const fallo = t => { const q = $('#afq'); if (q) q.innerHTML = `<div class="ojo"><p>${esc(t)}</p></div>`; };
  function apaga() { clearInterval(hilo); if (an) { try { an.fuente.disconnect(); } catch (e) { /* ya suelto */ } } if (mic) mic.getTracks().forEach(t => t.stop()); mic = an = null; A.on = false; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* solo iPhone */ } pintaMicro(); vacia(); }
  function pintaMicro() { const b = $('[data-a=micro]'); if (!b) return; b.innerHTML = ic(A.on ? 'pausa' : 'play') + `<span>${A.on ? 'Turn off the microphone' : 'Turn on the microphone'}</span>`; if (A.on && !dicho) di('Play a note.'); }
  function vacia() { const z = $('#afi'); if (!z) return; delete z.dataset.e; $('#afn').textContent = '–'; $('#afh').textContent = ''; $('#afv').style.width = '0'; dicho = ''; di(A.on ? 'Play a note.' : ''); }
  function di(t) { if (t === dicho) return; dicho = t; const d = $('#afd'); if (d) d.textContent = t; }
  function oye() {
    if (!an || !$('#afi')) return apaga(); an.getFloatTimeDomainData(buf); const r = Tono.detecta(buf, S.audio().sampleRate); $('#afv').style.width = Math.min(100, Math.round(100 * Math.sqrt(r.v * 4))) + '%';
    if (!r.f || r.c < 0.86) { if (++callado > 14) { L5 = []; quieto = 0; const z = $('#afi'); if (z.dataset.e) vacia(); } return; } callado = 0;
    const m = Tono.midi(r.f, a4()); if (L5.length && Math.abs(m - L5[L5.length - 1]) > 0.6) { L5 = []; quieto = 0; } L5.push(m); if (L5.length > 5) L5.shift(); if (L5.length < 2) return; W.lee(L5.slice().sort((a, b) => a - b)[L5.length >> 1], r.f);
  }
  /* m: altura medida, en semitonos MIDI con decimales */
  W.lee = function (m, f) {
    const L = cuerdas(); let meta = Math.round(m), i = null; if (L) { i = A.cu !== null ? A.cu : L.reduce((b, p, j) => Math.abs(p - m) < Math.abs(L[b] - m) ? j : b, 0); meta = L[i]; }
    const c = (m - meta) * 100, z = $('#afi'), T = L && W.AFIN[A.id], e = Math.abs(c) <= 4 ? 'ok' : c < 0 ? 'bajo' : 'alto'; if (!z) return; z.dataset.e = e; $('#afn').innerHTML = `${esc(nota(meta))}<small>${oct(meta)}</small>`; $('#afu').style.left = Math.max(-50, Math.min(50, c)) + 50 + '%';
    $('#afh').textContent = `${num(f || Tono.hz(m, a4()), 1)} Hz · ${Math.round(c) === 0 ? 'spot on' : (Math.abs(c) >= 100 ? num(Math.abs(c) / 100, 1) + ' semitones' : Math.round(Math.abs(c)) + ' cents') + (c < 0 ? ' below' : ' above')}`;
    di(e === 'ok' ? 'In tune' : L && Math.abs(c) > 250 ? 'Far off: check that it is the right ' + (T.tubo ? 'note' : 'string') : T && A.id === 'pipes' ? (A.af === 'bordones' ? (c < 0 ? 'Flat: push the slide in' : 'Sharp: pull the slide out') : c < 0 ? 'Flat: press the bag a little more' : 'Sharp: ease off the bag a little') : T && T.tubo ? (c < 0 ? 'Flat: push the head in' : 'Sharp: pull the head out') : L ? (c < 0 ? 'Flat: tighten' : 'Sharp: slacken') : c < 0 ? 'Flat' : 'Sharp');
    quieto = e === 'ok' ? quieto + 1 : 0; if (L && quieto === 9 && !A.ya.has(i)) { A.ya.add(i); pintaCuerdas(); if (A.ya.size === L.length) aviso('All in tune.'); } return { meta, c, e, i };
  };

  /* ---------- metrónomo ---------- */
  const TIPOS = Ritmo.TIPOS, slug = t => t.replace(/ /g, '-').replace('ñ', 'n'), deSlug = s => TIPOS.find(t => slug(t) === s);
  const X = { tipo: '', bpm: 100, on: false, ini: 0, bar: 0, k: 0, ev: null }, SON = { clic: 'Click', madera: 'Wood', bodhran: 'Bodhrán' };
  const mp = () => Object.assign({ b: 100, n: 4, sub: 1, ac: [2, 1, 1, 1], son: 'clic', sube: 0, cada: 4, tope: 140, suena: 4, calla: 0, tipo: 'reel', nivel: 2, clic: false, vol: 0.9 }, pre('metro'));
  const beat = () => X.tipo ? Abc.beatLen(Ritmo.compasDe(X.tipo)) : 1, seg = () => 60 / X.bpm / beat(); /* segundos por corchea, o por pulso en el genérico */
  const LIM = [20, 320], tempos = t => (G.prefs.tempos && G.prefs.tempos[t]) || D.TEMPO[t] || D.TEMPO.otro;
  function metronomo(s) {
    const c = mp(), t = deSlug(s); if (X.on && X.tipo !== (t || '')) metroPara(); X.tipo = t || ''; const M = Ritmo.NIVELES; if (t) guarda('metro', { tipo: t });
    if (!X.on) X.bpm = t ? (c.bt || {})[t] || tempos(t)[0] : c.b;
    marco(`<h2>Metronome</h2>${chips([['metronomo', 'General'], ['metronomo-' + slug(t || c.tipo), 'By tune type']], t ? 'metronomo-' + slug(t) : 'metronomo')}
${t ? `<label class="c" style="margin-top:12px">Type of tune<select id="mti">${TIPOS.map(x => `<option value="${slug(x)}"${x === t ? ' selected' : ''}>${esc(D.TIPOS[x])}, ${Ritmo.compasDe(x)}</option>`).join('')}</select></label>` : ''}
<div class="gran2"><button type="button" class="b" data-tm="-1" aria-label="Slower">${ic('menos')}</button><b><span id="mbp">${X.bpm}</span><small>${t && beat() === 3 ? 'dotted quarter notes per minute' : t ? 'quarter notes per minute' : 'beats per minute'}</small></b><button type="button" class="b" data-tm="1" aria-label="Faster">${ic('mas')}</button></div><label class="sr" for="mra">Speed</label><input type="range" id="mra" min="${LIM[0]}" max="${t ? 260 : LIM[1]}" value="${X.bpm}">
<div class="fila-b" style="justify-content:center">${boton('metro', X.on ? 'pausa' : 'play', X.on ? 'Stop' : 'Start', { c: 'p' })}<button type="button" class="b" data-tm="tap">Tap the beat</button>${t ? tempos(t).map((v, i) => `<button type="button" class="b mini" data-tm="v${v}">${i ? 'Session' : 'Practice'} ${v}</button>`).join('') : ''}</div>
${t ? `<h3>Bodhrán</h3><div class="chips w" role="group" aria-label="Level">${M.map((n, i) => `<button type="button" class="chip" data-tn="${i + 1}" aria-pressed="${c.nivel === i + 1}">${n}</button>`).join('')}</div><p class="nota" id="mqu"></p><div class="celdas bod" id="mce" role="img"></div><label class="chk"><input type="checkbox" id="mcl"${c.clic ? ' checked' : ''}> A click on top, on every beat</label>` : `<h3>Time signature</h3><div class="golpes" id="mgo"></div><p class="nota">Tap a beat to change it: strong, normal or silent.</p><div class="dos"><label class="c">Beats per bar<select id="mn">${Array.from({ length: 12 }, (_, i) => i + 1).map(n => `<option${n === c.n ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label class="c">Between beats<select id="msu">${[['1', 'Nothing'], ['2', 'Two eighths'], ['3', 'Triplet'], ['4', 'Sixteenths']].map(([v, n]) => `<option value="${v}"${+v === c.sub ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div><label class="c">Sound<select id="mso">${Object.entries(SON).map(([k, n]) => `<option value="${k}"${k === c.son ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`}
<label class="c">Volume<input type="range" id="mvo" min="0" max="1.4" step="0.05" value="${c.vol}"></label>${t ? `<label class="c">Bodhrán pitch<select id="mbt">${Practica.tonos(S.op.bt)}</select></label>` : ''}
<details class="x"${c.sube || c.calla ? ' open' : ''}><summary>For practice</summary><div class="dos"><label class="c">Speed up<select data-me="sube">${[0, 2, 4, 6, 10].map(n => `<option value="${n}"${n === c.sube ? ' selected' : ''}>${n ? n + ' more' : 'No'}</option>`).join('')}</select></label><label class="c">Every how many bars<select data-me="cada">${[2, 4, 8, 16, 32].map(n => `<option${n === c.cada ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label class="c">Up to<input type="number" data-me="tope" min="30" max="320" value="${c.tope}"></label></div><div class="dos"><label class="c">Bars playing<select data-me="suena">${[1, 2, 4, 8].map(n => `<option${n === c.suena ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label class="c">Bars silent<select data-me="calla">${[0, 1, 2, 4, 8].map(n => `<option value="${n}"${n === c.calla ? ' selected' : ''}>${n || 'None'}</option>`).join('')}</select></label></div><p class="nota">If it goes silent for a few bars and you land together when it returns, you are keeping the beat yourself.</p></details>
${t ? `<div class="fila-b">${boton('metrotune', 'nota', `Play ${t === 'air' ? 'an' : 'a'} ${esc(D.TIPOS[t].toLowerCase())} with this rhythm`)}</div><p class="nota">The rhythms are Atril's own [Suggestion]. On each tune's page, the “Bodhrán” button plays the one that suits its type, and it can play alone.</p>` : ''}`);
    if (t) { $('#mti').addEventListener('change', e => { const o = X.on; metroPara(); location.hash = 'metronomo-' + e.target.value; if (o) setTimeout(empieza, 60); }); $('#mbt').addEventListener('change', e => { S.op.bt = +e.target.value; Mezcla.guarda(); }); $('#mcl').addEventListener('change', e => { guarda('metro', { clic: e.target.checked }); X.ev = null; }); pintaCeldas(0); }
    else { pintaGolpes(); $('#mn').addEventListener('change', e => { const n = +e.target.value, ac = mp().ac.slice(0, n); while (ac.length < n) ac.push(1); guarda('metro', { n, ac }); reinicia(); pintaGolpes(); }); $('#msu').addEventListener('change', e => { guarda('metro', { sub: +e.target.value }); X.ev = null; }); $('#mso').addEventListener('change', e => { guarda('metro', { son: e.target.value }); X.ev = null; }); }
    $('#mra').addEventListener('input', e => ponBpm(+e.target.value)); $('#mvo').addEventListener('input', e => { guarda('metro', { vol: +e.target.value }); });
    for (const q of $$('[data-me]')) q.addEventListener('change', e => guarda('metro', { [e.target.dataset.me]: Math.max(0, +e.target.value || 0) }));
  }
  /* lo que suena en el compás i: [posición, sonido, fuerza, casilla]; la posición va en corcheas o, en el genérico, en pulsos */
  W.compas = function (i, c, tipo) {
    const E = []; if (tipo) { const m = Ritmo.compasDe(tipo), q = Ritmo.compas(m, tipo, c.nivel, i), sw = Abc.beatLen(m) === 2 ? S.balanceo(tipo) : 0.5, w = p => sw === 0.5 ? p : Ritmo.mece(p, sw, 1); for (const [p, k, v] of Ritmo.golpes(q.s, q.k)) E.push([w(p), k, v, Math.floor(p + 1e-6)]); if (c.clic) for (let p = 0; p < q.s.length; p += Abc.beatLen(m)) E.push([p, p ? 'c2' : 'c1', 0.7, -1]); return { L: q.s.length, E: E.sort((a, b) => a[0] - b[0]), s: q.s }; }
    for (let b = 0; b < c.n; b++) { const a = c.ac[b] === undefined ? 1 : c.ac[b]; if (a) E.push([b, c.son === 'bodhran' ? (a === 2 ? 'g' : 'a') : (c.son === 'madera' ? 'm' : 'c') + (a === 2 ? 1 : 2), a === 2 ? 1 : 0.75, b]); for (let j = 1; j < c.sub; j++) E.push([b + j / c.sub, c.son === 'bodhran' ? 'a' : (c.son === 'madera' ? 'm' : 'c') + 3, 0.32, -1]); } return { L: c.n, E };
  };
  let tiros = [], hiloM = 0, pinto = 0, bloqueo = null;
  function empieza() { if (X.on || !$('.taller')) return; apaga(); S.pausa(); const ac = S.audio(); X.on = true; X.bar = 0; X.k = 0; X.ini = ac.currentTime + 0.12; X.ev = null; X.sub = 0; clearInterval(hiloM); hiloM = setInterval(late, 25); late(); cancelAnimationFrame(pinto); pinto = requestAnimationFrame(pinta); pintaBoton(); try { navigator.wakeLock && navigator.wakeLock.request('screen').then(w => { if (X.on) bloqueo = w; else w.release(); }).catch(() => { }); } catch (e) { /* sin permiso para tener la pantalla encendida */ } }
  function metroPara() { if (!X.on) return; X.on = false; clearInterval(hiloM); cancelAnimationFrame(pinto); S.calla(); tiros = []; if (bloqueo) { bloqueo.release().catch(() => { }); bloqueo = null; } pintaBoton(); for (const e of $$('.taller .on')) e.classList.remove('on'); const h = $('.taller'); if (h) h.classList.remove('callado'); }
  const reinicia = () => { if (X.on) { metroPara(); empieza(); } };
  function late() {
    if (!X.on) return; const ac = S.audio(), h = ac.currentTime + (document.hidden ? 2.5 : 0.14);
    for (let g = 0; g < 400; g++) {
      const c = mp(); if (!X.ev) { X.ev = W.compas(X.bar, c, X.tipo); const p = (ac.currentTime - X.ini) / seg(); X.k = X.ev.E.findIndex(e => e[0] >= p - 0.02); if (X.k < 0) X.k = X.ev.E.length; }
      const e = X.ev.E[X.k], mudo = c.calla && X.bar % (c.suena + c.calla) >= c.suena;
      if (e) { const t = X.ini + e[0] * seg(); if (t > h) return; if (t > ac.currentTime - 0.03) { if (!mudo) S.enHora(Math.max(t, ac.currentTime), e[1], e[2] * c.vol); if (e[3] >= 0) tiros.push({ t, i: e[3], b: X.bar, m: mudo }); } X.k++; continue; }
      const f = X.ini + X.ev.L * seg(); if (f > h) return; X.ini = f; X.bar++; X.k = 0; X.ev = null; if (c.sube && X.bar % c.cada === 0 && X.bpm < c.tope) { X.bpm = Math.min(c.tope, X.bpm + c.sube); pintaBpm(); }
      X.ev = W.compas(X.bar, c, X.tipo);
    }
  }
  function ponBpm(v) { v = Math.max(LIM[0], Math.min(LIM[1], Math.round(v))); if (X.on) { const ac = S.audio(), p = (ac.currentTime - X.ini) / seg(); X.bpm = v; X.ini = ac.currentTime - p * seg(); } else X.bpm = v; pintaBpm(); clearTimeout(W.tb); W.tb = setTimeout(() => guarda('metro', X.tipo ? { bt: Object.assign({}, pre('metro').bt, { [X.tipo]: v }) } : { b: v }), 400); }
  const pintaBpm = () => { const b = $('#mbp'); if (!b) return; b.textContent = X.bpm; const r = $('#mra'); if (document.activeElement !== r) r.value = X.bpm; };
  const pintaBoton = () => { const b = $('[data-a=metro]'); if (b) b.innerHTML = ic(X.on ? 'pausa' : 'play') + `<span>${X.on ? 'Stop' : 'Start'}</span>`; };
  function pintaCeldas(i) { const z = $('#mce'); if (!z) return; const c = mp(), q = Ritmo.compas(Ritmo.compasDe(X.tipo), X.tipo, c.nivel, i), be = beat(); if (z.dataset.s !== q.s) { z.dataset.s = q.s; z.innerHTML = [...q.s].map((x, j) => `<span class="k${x === '-' ? '0' : x}${j % be === 0 ? ' pu' : ''}"><b>${'GgAa'.includes(x) ? '<i></i>' : Ritmo.SIM[x]}</b><small>${j % 2 ? '↑' : '↓'}</small></span>`).join(''); z.setAttribute('aria-label', [...q.s].map(x => Ritmo.NOMBRE[x]).join(', ')); } $('#mqu').textContent = Ritmo.QUE[c.nivel - 1]; }
  function pintaGolpes() { const z = $('#mgo'); if (!z) return; const c = mp(); z.innerHTML = Array.from({ length: c.n }, (_, i) => { const a = c.ac[i] === undefined ? 1 : c.ac[i]; return `<button type="button" class="${a === 2 ? 'f' : a ? '' : 'n'}" data-tg="${i}" aria-label="Pulso ${i + 1}: ${a === 2 ? 'strong' : a ? 'normal' : 'silent'}. Cambiar">${i + 1}</button>`; }).join(''); }
  let bVis = -1;
  function pinta() {
    if (!X.on) return; const now = S.audio().currentTime; let u = null; while (tiros.length && tiros[0].t <= now) u = tiros.shift();
    if (u) { if (u.b !== bVis) { bVis = u.b; if (X.tipo) pintaCeldas(u.b); } $('.taller').classList.toggle('callado', !!u.m); const L = X.tipo ? $('#mce') : $('#mgo'); if (L) [...L.children].forEach((e, i) => e.classList.toggle('on', i === u.i)); }
    pinto = requestAnimationFrame(pinta);
  }
  let taps = []; const tap = () => { const t = performance.now(); if (taps.length && t - taps[taps.length - 1] > 2200) taps = []; taps.push(t); if (taps.length > 8) taps.shift(); if (taps.length > 2) ponBpm(60000 * (taps.length - 1) / (t - taps[0])); };

  /* ---------- página ---------- */
  function marco(h) { const Z = $('#ficha'); App.o = null; App.H = null; App.id = null; App.vistas = App.vistas.filter(v => v.fija); Z.scrollTop = 0; Z.innerHTML = `<div class="hoja taller">${h}</div>`; }
  W.ver = h => { const [q, ...r] = h.split('-'), x = r.join('-'); if (q === 'afinador') { metroPara(); if (A.on && A.id !== x) apaga(); afinador(x); } else { apaga(); metronomo(x); } };
  W.marco = marco; W.metro = X; W.afina = A; W.slug = slug;
  addEventListener('hashchange', () => { if (!/^#metronomo/.test(location.hash)) metroPara(); if (!/^#afinador/.test(location.hash) && A.on) apaga(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && A.on) apaga(); }); S.al(q => { if (q === 'estado' && S.sonando) { metroPara(); if (A.on) apaga(); } });
  document.addEventListener('click', e => {
    const b = e.target.closest('.taller button'); if (!b) return; const d = b.dataset;
    if (d.tc) { if (d.tc === 'auto') A.cu = null; else { const i = +d.tc, p = cuerdas()[i]; A.cu = i; A.ya.delete(i); S.nota(W.AFIN[A.id].s, p + 12 * Math.log2(a4() / 440), 2.4, 0.75); } pintaCuerdas(); const n = $(`[data-tc="${d.tc}"]`); if (n) n.focus(); }
    if (d.tm) { if (d.tm === 'tap') tap(); else if (d.tm[0] === 'v') ponBpm(+d.tm.slice(1)); else ponBpm(X.bpm + +d.tm * (X.bpm >= 120 ? 4 : 2)); }
    if (d.tn) { guarda('metro', { nivel: +d.tn }); X.ev = null; for (const x of $$('[data-tn]')) x.setAttribute('aria-pressed', x === b); bVis = -1; pintaCeldas(X.on ? X.bar : 0); }
    if (d.tg) { const c = mp(), i = +d.tg, ac = Array.from({ length: c.n }, (_, j) => c.ac[j] === undefined ? 1 : c.ac[j]); ac[i] = ac[i] === 2 ? 1 : ac[i] ? 0 : 2; guarda('metro', { ac }); X.ev = null; pintaGolpes(); const n = $(`[data-tg="${i}"]`); if (n) n.focus(); }
  });
  Object.assign(App.acciones, {
    micro: () => A.on ? apaga() : enciende(), metro: () => X.on ? metroPara() : empieza(),
    metrotune: () => { const t = X.tipo, F = D.buscar({ tipos: new Set([t]), marcas: new Set(['abc']), estado: G.marcas, orden: 'libros' })[0]; if (!F) return; metroPara(); S.op.nb = mp().nivel; Mezcla.pon('bo', true); location.hash = 't-' + F.rep.id; }
  });
  root.Taller = W;
})(self);
