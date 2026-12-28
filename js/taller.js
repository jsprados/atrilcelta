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
    guitar: { n: 'Guitarra', s: 'guitar', a: { std: ['Estándar, EADGBE', [40, 45, 50, 55, 59, 64]], dropd: ['Drop D, DADGBE', [38, 45, 50, 55, 59, 64]], dadgad: ['DADGAD', [38, 45, 50, 55, 57, 62]] } },
    fiddle: { n: 'Violín', s: 'fiddle', a: { std: ['GDAE', [55, 62, 69, 76]], aeae: ['AEAE, para tunes en A', [57, 64, 69, 76]] } },
    mandolin: { n: 'Mandolina irlandesa', s: 'mandolin', dos: 1, a: { std: ['GDAE, como el violín', [55, 62, 69, 76]], gdad: ['GDAD, abierta', [55, 62, 69, 74]], aeae: ['AEAE, para tunes en A', [57, 64, 69, 76]], octava: ['Mandolina de octava, GDAE', [43, 50, 57, 64]] } },
    tenor: { n: 'Banjo tenor', s: 'banjo', a: { std: ['GDAE irlandés, una octava bajo el violín', [43, 50, 57, 64]], cgda: ['CGDA', [48, 55, 62, 69]] } },
    bouzouki: { n: 'Bouzouki', s: 'guitar', dos: 1, a: { gdad: ['GDAD', [43, 50, 57, 62]], gdae: ['GDAE', [43, 50, 57, 64]], adad: ['ADAD', [45, 50, 57, 62]] } },
    banjo5: { n: 'Banjo de cinco cuerdas', s: 'banjo', a: { g: ['Sol abierto, gDGBD', [67, 50, 55, 59, 62]] } },
    harp: { n: 'Arpa irlandesa', s: 'harp', a: { c: ['En C, palancas bajadas', ARPA_C], eb: ['En E bemol, palancas bajadas', ARPA_C.map(p => BEM.has(p % 12) ? p - 1 : p)] } },
    whistle: { n: 'Whistle en D', s: 'whistle', tubo: 1, a: { d: ['Las notas para comprobar', [74, 78, 81, 86]] } },
    flute: { n: 'Flauta en D', s: 'flute', tubo: 1, a: { d: ['Las notas para comprobar', [62, 66, 69, 74, 81]] } },
    /* chanter: el orden en que se comprueba. Bordones y reguladores: Crowley (1936), pp. 15 y 19 */
    /* nombres y alturas relativas de las cuerdas: Wikipedia, Hurdy-gurdy. La de una cantante por octava, Nowotnik (2016), p. 11 */
    hurdy: { n: 'Zanfona en G y C', s: 'hurdy', a: { octavas: ['Cantantes en G, a una octava', [43, 48, 55, 60, 55, 67]], unisono: ['Cantantes en G, al unísono', [43, 48, 55, 60, 67, 67]] } },
    pipes: { n: 'Gaita irlandesa', s: 'pipes', tubo: 1, a: { chanter: ['Chanter en D', [62, 64, 66, 67, 69, 71, 72, 73, 74, 76, 78, 79, 81, 83]], bordones: ['Bordones en D: bajo, barítono y tenor', [38, 50, 62]], reguladores: ['Reguladores en D', [55, 57, 59, 60, 62, 66, 67, 69, 71, 72]], c: ['Chanter en C', [60, 62, 64, 65, 67, 69, 70, 71, 72, 74, 76, 77, 79, 81]], b: ['Chanter en B', [59, 61, 63, 64, 66, 68, 69, 70, 71, 73, 75, 76, 78, 80]], bb: ['Chanter en B bemol', [58, 60, 62, 63, 65, 67, 68, 69, 70, 72, 74, 75, 77, 79]] } }
  };
  /* [SKY] Patrick Sky, The Chanter Reed (2003); [CRO] Tadhg Crowley, How to Play the Irish Uilleann Pipes (1936) */
  const GAITA = {
    chanter: 'Toca diez minutos antes de fiarte de la aguja: con la lengüeta fría no vale [SKY p. 4]. Cada nota sube si aprietas más el saco y baja si aflojas, así que busca primero una presión que no se mueva. Mira sobre todo D grave, D de atrás y E aguda, que son las que más se van [SKY p. 5].',
    bordones: 'Se afinan moviendo la corredera de cada uno: hacia fuera baja y hacia dentro sube. Empieza por el tenor contra la A del chanter, sigue con el barítono y acaba con el bajo. Cuando las ondas que se oyen entre los dos desaparecen, está [CRO p. 16].',
    reguladores: 'Cada nota se compara con la misma del chanter: G, A, B y C en el bajo; D, F#, G y A en el barítono; F#, G, A, B y C en el tenor [CRO pp. 19-22]. Si no tienes práctica, no toques las lengüetas: que lo haga un gaitero.'
  };
  const A = { id: '', af: '', cu: null, ya: new Set(), on: false }, a4 = () => pre('taller').a4 || 440, cuerdas = () => A.id ? W.AFIN[A.id].a[A.af][1] : null;
  const chips = (a, b) => `<div class="chips w" role="group" aria-label="Qué herramienta">${a.map(([h, t]) => `<a class="chip" href="#${h}"${h === b ? ' aria-current="true"' : ''}>${t}</a>`).join('')}</div>`;
  function afinador(id) {
    const T = W.AFIN[id]; A.id = T ? id : ''; A.cu = null; A.ya.clear(); if (T) { const g = (pre('taller').af || {})[id]; A.af = T.a[g] ? g : Object.keys(T.a)[0]; }
    const ult = pre('taller').ins || 'guitar';
    marco(`<h2>Afinador</h2>${chips([['afinador', 'Genérico'], ['afinador-' + (A.id || ult), 'Por instrumento']], A.id ? 'afinador-' + A.id : 'afinador')}
${A.id ? `<div class="dos"><label class="c">Instrumento<select id="tins">${Object.entries(W.AFIN).map(([k, x]) => `<option value="${k}"${k === id ? ' selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label><label class="c">Afinación<select id="taf">${Object.entries(T.a).map(([k, x]) => `<option value="${k}"${k === A.af ? ' selected' : ''}>${esc(x[0])}</option>`).join('')}</select></label></div>` : '<p class="alt">Dice qué nota suena y cuánto le falta. Vale para cualquier instrumento y para la voz.</p>'}
<div class="afi" id="afi"><div class="no" id="afn">–</div><div class="regla" aria-hidden="true">${[-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50].map(c => `<i class="${c ? c % 50 ? '' : 'g' : 'c'}" style="left:${c + 50}%"></i>`).join('')}<u id="afu"></u><span style="left:0">−50</span><span style="left:50%">0</span><span style="left:100%">+50</span></div><div class="di" id="afd" role="status" aria-live="polite"></div><div class="da" id="afh"></div><div class="nivelmic" aria-hidden="true"><b id="afv"></b></div></div>
<div class="fila-b" style="justify-content:center">${boton('micro', 'play', 'Encender el micrófono', { c: 'p' })}</div><div id="afq"></div>
${A.id ? `<h3>${T.tubo ? 'Notas' : 'Cuerdas'}</h3><div class="cuerdas" id="afc"></div><p class="nota">${id === 'pipes' ? GAITA[A.af] || GAITA.chanter : T.tubo ? 'No se afina cada nota: se mueve la cabeza o la bomba hasta que D y A queden en su sitio. Sopla como cuando tocas, porque soplar más fuerte sube el tono.' : `Toca una para oírla y afinar solo esa. ${T.dos ? 'Las cuerdas van por parejas: tapa una mientras afinas la otra. ' : ''}Afina siempre subiendo: si te pasas, afloja y vuelve a subir.`}${id === 'harp' ? ' Empieza por el centro y repasa todo al final: al tensar unas cuerdas, las otras bajan un poco.' : ''}</p>` : ''}
<label class="c" style="max-width:300px">A de referencia, en hercios<input type="number" id="ta4" inputmode="numeric" min="400" max="480" step="1" value="${a4()}"></label><p class="nota">En sesión lo normal es 440. Si hay una gaita o un acordeón, mandan ellos: pide que te den un A y ponlo aquí.</p>
<p class="nota">El sonido se analiza en tu aparato. No se graba ni sale de él.</p>`);
    pintaCuerdas(); $('#ta4').addEventListener('change', e => { const v = Math.max(400, Math.min(480, Math.round(+e.target.value) || 440)); e.target.value = v; guarda('taller', { a4: v }); });
    if (A.id) { guarda('taller', { ins: id }); $('#tins').addEventListener('change', e => { location.hash = 'afinador-' + e.target.value; }); $('#taf').addEventListener('change', e => { A.af = e.target.value; A.cu = null; A.ya.clear(); guarda('taller', { af: Object.assign({}, pre('taller').af, { [A.id]: A.af }) }); pintaCuerdas(); }); }
    pintaMicro();
  }
  function pintaCuerdas() {
    const c = $('#afc'); if (!c) return; const L = cuerdas(), h = A.id === 'harp';
    c.innerHTML = L.map((p, i) => `<button type="button" class="b${h ? p % 12 === 0 ? ' cC' : p % 12 === 5 ? ' cF' : '' : ''}${A.ya.has(i) ? ' ya' : ''}" data-tc="${i}" aria-pressed="${A.cu === i}" aria-label="${W.AFIN[A.id].tubo ? 'Nota' : 'Cuerda ' + (h ? i + 1 : L.length - i)}, ${nota(p)}${A.ya.has(i) ? ', afinada' : ''}">${nota(p)}<small>${oct(p)}</small></button>`).join('') + (A.cu !== null ? '<button type="button" class="b" data-tc="auto">Todas</button>' : '');
  }
  /* el arpa en E bemol y las gaitas en C y en B bemol se nombran con bemoles */
  const nota = p => A.id === 'harp' && A.af === 'eb' || A.id === 'pipes' && /^bb?$|^c$/.test(A.af) && A.af !== 'b' ? Partitura.nombre({ 3: 'Eb', 8: 'Ab', 10: 'Bb' }[p % 12] || NOM[p % 12], G.prefs.latino) : nom(p);
  let mic = null, an = null, hilo = 0, buf = null, L5 = [], quieto = 0, callado = 0, dicho = '';
  const puede = () => { const P = document.permissionsPolicy || document.featurePolicy; try { return !P || P.allowsFeature('microphone'); } catch (e) { return true; } };
  async function enciende() {
    const q = $('#afq'); q.innerHTML = ''; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !puede()) return fallo('Esta página no tiene permiso del servidor para usar el micrófono. Mientras tanto, afina de oído con las notas de abajo.');
    S.pausa(); metroPara();
    try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { return fallo(e && e.name === 'NotFoundError' ? 'No encuentro ningún micrófono.' : 'El navegador no deja usar el micrófono. Dale permiso en el candado de la barra de direcciones y vuelve a probar.'); }
    if (!$('#afi')) { mic.getTracks().forEach(t => t.stop()); mic = null; return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) { /* solo iPhone */ }
    const ac = S.audio(); an = ac.createAnalyser(); an.fftSize = 4096; an.smoothingTimeConstant = 0; const f = ac.createMediaStreamSource(mic); f.connect(an); an.fuente = f; buf = new Float32Array(an.fftSize); L5 = []; A.on = true; mic.getAudioTracks()[0].addEventListener('ended', () => apaga()); pintaMicro(); clearInterval(hilo); hilo = setInterval(oye, 55);
  }
  const fallo = t => { const q = $('#afq'); if (q) q.innerHTML = `<div class="ojo"><p>${esc(t)}</p></div>`; };
  function apaga() { clearInterval(hilo); if (an) { try { an.fuente.disconnect(); } catch (e) { /* ya suelto */ } } if (mic) mic.getTracks().forEach(t => t.stop()); mic = an = null; A.on = false; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* solo iPhone */ } pintaMicro(); vacia(); }
  function pintaMicro() { const b = $('[data-a=micro]'); if (!b) return; b.innerHTML = ic(A.on ? 'pausa' : 'play') + `<span>${A.on ? 'Apagar el micrófono' : 'Encender el micrófono'}</span>`; if (A.on && !dicho) di('Toca una nota.'); }
  function vacia() { const z = $('#afi'); if (!z) return; delete z.dataset.e; $('#afn').textContent = '–'; $('#afh').textContent = ''; $('#afv').style.width = '0'; dicho = ''; di(A.on ? 'Toca una nota.' : ''); }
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
    $('#afh').textContent = `${num(f || Tono.hz(m, a4()), 1)} Hz · ${Math.round(c) === 0 ? 'en su sitio' : (Math.abs(c) >= 100 ? num(Math.abs(c) / 100, 1) + ' semitonos' : Math.round(Math.abs(c)) + ' cents') + (c < 0 ? ' por debajo' : ' por encima')}`;
    di(e === 'ok' ? 'Afinada' : L && Math.abs(c) > 250 ? 'Está muy lejos: comprueba que es esa ' + (T.tubo ? 'nota' : 'cuerda') : T && A.id === 'pipes' ? (A.af === 'bordones' ? (c < 0 ? 'Está bajo: mete la corredera' : 'Está alto: saca la corredera') : c < 0 ? 'Está baja: aprieta un poco el saco' : 'Está alta: afloja un poco el saco') : T && T.tubo ? (c < 0 ? 'Está baja: mete la cabeza' : 'Está alta: saca la cabeza') : L ? (c < 0 ? 'Está baja: aprieta' : 'Está alta: afloja') : c < 0 ? 'Está baja' : 'Está alta');
    quieto = e === 'ok' ? quieto + 1 : 0; if (L && quieto === 9 && !A.ya.has(i)) { A.ya.add(i); pintaCuerdas(); if (A.ya.size === L.length) aviso('Todas afinadas.'); } return { meta, c, e, i };
  };

  /* ---------- metrónomo ---------- */
  const TIPOS = Ritmo.TIPOS, slug = t => t.replace(/ /g, '-').replace('ñ', 'n'), deSlug = s => TIPOS.find(t => slug(t) === s);
  const X = { tipo: '', bpm: 100, on: false, ini: 0, bar: 0, k: 0, ev: null }, SON = { clic: 'Clic', madera: 'Madera', bodhran: 'Bodhrán' };
  const mp = () => Object.assign({ b: 100, n: 4, sub: 1, ac: [2, 1, 1, 1], son: 'clic', sube: 0, cada: 4, tope: 140, suena: 4, calla: 0, tipo: 'reel', nivel: 2, clic: false, vol: 0.9 }, pre('metro'));
  const beat = () => X.tipo ? Abc.beatLen(Ritmo.compasDe(X.tipo)) : 1, seg = () => 60 / X.bpm / beat(); /* segundos por corchea, o por pulso en el genérico */
  const LIM = [20, 320], tempos = t => (G.prefs.tempos && G.prefs.tempos[t]) || D.TEMPO[t] || D.TEMPO.otro;
  function metronomo(s) {
    const c = mp(), t = deSlug(s); if (X.on && X.tipo !== (t || '')) metroPara(); X.tipo = t || ''; const M = Ritmo.NIVELES; if (t) guarda('metro', { tipo: t });
    if (!X.on) X.bpm = t ? (c.bt || {})[t] || tempos(t)[0] : c.b;
    marco(`<h2>Metrónomo</h2>${chips([['metronomo', 'Genérico'], ['metronomo-' + slug(t || c.tipo), 'Por tipo de tune']], t ? 'metronomo-' + slug(t) : 'metronomo')}
${t ? `<label class="c" style="margin-top:12px">Tipo de tune<select id="mti">${TIPOS.map(x => `<option value="${slug(x)}"${x === t ? ' selected' : ''}>${esc(D.TIPOS[x])}, ${Ritmo.compasDe(x)}</option>`).join('')}</select></label>` : ''}
<div class="gran2"><button type="button" class="b" data-tm="-1" aria-label="Más lento">${ic('menos')}</button><b><span id="mbp">${X.bpm}</span><small>${t && beat() === 3 ? 'negras con puntillo por minuto' : t ? 'negras por minuto' : 'pulsos por minuto'}</small></b><button type="button" class="b" data-tm="1" aria-label="Más rápido">${ic('mas')}</button></div><label class="sr" for="mra">Velocidad</label><input type="range" id="mra" min="${LIM[0]}" max="${t ? 260 : LIM[1]}" value="${X.bpm}">
<div class="fila-b" style="justify-content:center">${boton('metro', X.on ? 'pausa' : 'play', X.on ? 'Parar' : 'Empezar', { c: 'p' })}<button type="button" class="b" data-tm="tap">Marcar el pulso</button>${t ? tempos(t).map((v, i) => `<button type="button" class="b mini" data-tm="v${v}">${i ? 'Sesión' : 'Estudio'} ${v}</button>`).join('') : ''}</div>
${t ? `<h3>Bodhrán</h3><div class="chips w" role="group" aria-label="Nivel">${M.map((n, i) => `<button type="button" class="chip" data-tn="${i + 1}" aria-pressed="${c.nivel === i + 1}">${n}</button>`).join('')}</div><p class="nota" id="mqu"></p><div class="celdas bod" id="mce" role="img"></div><label class="chk"><input type="checkbox" id="mcl"${c.clic ? ' checked' : ''}> Un clic encima, en cada pulso</label>` : `<h3>Compás</h3><div class="golpes" id="mgo"></div><p class="nota">Toca un pulso para cambiarlo: fuerte, normal o callado.</p><div class="dos"><label class="c">Pulsos por compás<select id="mn">${Array.from({ length: 12 }, (_, i) => i + 1).map(n => `<option${n === c.n ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label class="c">Entre pulso y pulso<select id="msu">${[['1', 'Nada'], ['2', 'Dos corcheas'], ['3', 'Tresillo'], ['4', 'Semicorcheas']].map(([v, n]) => `<option value="${v}"${+v === c.sub ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div><label class="c">Sonido<select id="mso">${Object.entries(SON).map(([k, n]) => `<option value="${k}"${k === c.son ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`}
<label class="c">Volumen<input type="range" id="mvo" min="0" max="1.4" step="0.05" value="${c.vol}"></label>${t ? `<label class="c">Tono del bodhrán<select id="mbt">${Practica.tonos(S.op.bt)}</select></label>` : ''}
<details class="x"${c.sube || c.calla ? ' open' : ''}><summary>Para estudiar</summary><div class="dos"><label class="c">Subir la velocidad<select data-me="sube">${[0, 2, 4, 6, 10].map(n => `<option value="${n}"${n === c.sube ? ' selected' : ''}>${n ? n + ' más' : 'No'}</option>`).join('')}</select></label><label class="c">Cada cuántos compases<select data-me="cada">${[2, 4, 8, 16, 32].map(n => `<option${n === c.cada ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label class="c">Hasta<input type="number" data-me="tope" min="30" max="320" value="${c.tope}"></label></div><div class="dos"><label class="c">Compases que suena<select data-me="suena">${[1, 2, 4, 8].map(n => `<option${n === c.suena ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label class="c">Compases que calla<select data-me="calla">${[0, 1, 2, 4, 8].map(n => `<option value="${n}"${n === c.calla ? ' selected' : ''}>${n || 'Ninguno'}</option>`).join('')}</select></label></div><p class="nota">Si calla unos compases y al volver caes con él, llevas el pulso tú.</p></details>
${t ? `<div class="fila-b">${boton('metrotune', 'nota', `Tocar ${{ polka: 'una', mazurka: 'una', march: 'una' , jig: 'una', 'slip jig': 'una'}[t] || 'un'} ${esc(D.TIPOS[t].toLowerCase())} con este ritmo`)}</div><p class="nota">Los ritmos son propuestas de Atril [Propuesta]. En la ficha de cada tune, el botón «Bodhrán» toca el que le va a su tipo, y puede sonar solo.</p>` : ''}`);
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
  const pintaBoton = () => { const b = $('[data-a=metro]'); if (b) b.innerHTML = ic(X.on ? 'pausa' : 'play') + `<span>${X.on ? 'Parar' : 'Empezar'}</span>`; };
  function pintaCeldas(i) { const z = $('#mce'); if (!z) return; const c = mp(), q = Ritmo.compas(Ritmo.compasDe(X.tipo), X.tipo, c.nivel, i), be = beat(); if (z.dataset.s !== q.s) { z.dataset.s = q.s; z.innerHTML = [...q.s].map((x, j) => `<span class="k${x === '-' ? '0' : x}${j % be === 0 ? ' pu' : ''}"><b>${'GgAa'.includes(x) ? '<i></i>' : Ritmo.SIM[x]}</b><small>${j % 2 ? '↑' : '↓'}</small></span>`).join(''); z.setAttribute('aria-label', [...q.s].map(x => Ritmo.NOMBRE[x]).join(', ')); } $('#mqu').textContent = Ritmo.QUE[c.nivel - 1]; }
  function pintaGolpes() { const z = $('#mgo'); if (!z) return; const c = mp(); z.innerHTML = Array.from({ length: c.n }, (_, i) => { const a = c.ac[i] === undefined ? 1 : c.ac[i]; return `<button type="button" class="${a === 2 ? 'f' : a ? '' : 'n'}" data-tg="${i}" aria-label="Pulso ${i + 1}: ${a === 2 ? 'fuerte' : a ? 'normal' : 'callado'}. Cambiar">${i + 1}</button>`; }).join(''); }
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
