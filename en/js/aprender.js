/* Curso: instrumentos, lecciones, ejercicios que suenan con su digitación, juegos y repertorio por niveles. */
(function (root) {
  'use strict';
  const { $, $$, esc, ic, boton, icono, aviso } = UI, D = Datos, G = Guardar, S = Sonido, P = Partitura, X = Digitos, A = App.acciones, C = {}; let T = null, pend = null, act = null; /* act: ejercicio que suena */
  const NIV = ['First steps', 'Fluency', 'Style', 'With others'], ICO = { base: 'libro', whistle: 'whistle', fiddle: 'violin', guitar: 'guitarra', bouzouki: 'bouzouki', accordion: 'fuelle', bodhran: 'tambor', concertina: 'hexa', harp: 'arpa', pipes: 'gaita', mandolin: 'mando', hurdy: 'zanfona' }, ANC = new Set(['accordion', 'concertina', 'hurdy']), D8 = new Set(['whistle', 'pipes']); /* D8: instrumentos en D con dos octavas justas */
  C.cargar = () => T ? Promise.resolve(T) : pend || (pend = Promise.all([fetch(Primero.ver('data/curso.json')).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }), Enlaces.cargar().catch(() => null)]).then(([j]) => T = j).catch(e => { pend = null; throw e; }));
  const inst = id => T.find(i => i.id === id), hechas = id => ((G.prefs.curso || {})[id] || []), cuenta = i => hechas(i.id).filter(n => n < i.lec.length).length;

  /* ---------- lista de instrumentos ---------- */
  async function lista() {
    const L = $('#lista'); L.classList.remove('sininc'); if (!T) { L.innerHTML = '<div class="vacio"><p>Opening the course…</p></div>'; try { await C.cargar(); } catch (e) { L.innerHTML = '<div class="vacio"><h2>The course could not be opened</h2><p>Check your connection and try again.</p></div>'; return; } if (App.sec !== 'aprender') return; }
    L.innerHTML = `<div class="cur"><p class="alt">A step-by-step course for each instrument. Every exercise plays, slows down and shows you the fingers.</p><ul class="ins">${T.map(i => { const n = cuenta(i); return `<li><a href="#curso-${i.id}"${App.curI === i.id ? ' aria-current="true"' : ''}>${ic(ICO[i.id])}<span><b>${esc(i.n)}</b><small>${esc(i.sub)}</small></span><em>${n ? n + ' of ' + i.lec.length : i.lec.length + ' lessons'}</em></a></li>`; }).join('')}</ul><h2 class="h3">Tools</h2><ul class="ins"><li><a href="#afinador">${ic('diapason')}<span><b>Tuner</b><small>General, or string by string for each instrument</small></span></a></li><li><a href="#metronomo">${ic('metro')}<span><b>Metronome</b><small>General, or with bodhrán by tune type</small></span></a></li></ul></div>`;
    if (App.ancho() && !App.det) defecto();
  }
  const limpia = () => { App.o = null; App.H = null; App.id = null; App.vistas = App.vistas.filter(v => v.fija); };
  function defecto() { if (T) curso('base'); }

  /* ---------- un instrumento ---------- */
  function curso(id) {
    const Z = $('#ficha'), i = inst(id); limpia(); App.curI = id; marca(); if (!i) { Z.innerHTML = '<div class="vacio"><h2>That course is not here</h2><a class="b" href="#aprender">See the instruments</a></div>'; return; }
    const h = hechas(id), sig = i.lec.findIndex((l, n) => !h.includes(n)); Z.scrollTop = 0;
    Z.innerHTML = `<div class="hoja"><h2>${esc(i.n)}</h2><p class="sub">${esc(i.sub)}</p>${i.intro.map(t => `<p>${esc(t)}</p>`).join('')}
<div class="avc" role="img" aria-label="${cuenta(i)} of ${i.lec.length} lessons done"><i style="width:${cuenta(i) / i.lec.length * 100}%"></i></div>
<div class="fila-b"><a class="b p" href="#lec-${id}-${(sig < 0 ? 0 : sig) + 1}">${ic('play')}${sig < 0 ? 'Review from the beginning' : h.length ? 'Go on to lesson ' + (sig + 1) : 'Start'}</a>${Taller.AFIN[id] ? `<a class="b" href="#afinador-${id}">${ic('diapason')}Tune up</a>` : id === 'bodhran' ? `<a class="b" href="#metronomo-reel">${ic('metro')}Rhythms by tune type</a>` : ''}</div>
${i.lec.map((l, n) => (n % 2 === 0 && id !== 'base' ? `<h3>${esc((i.niv || NIV)[n / 2])}</h3>` : n === 0 ? '<h3>Lessons</h3>' : '') + `<a class="lecf" href="#lec-${id}-${n + 1}"><span class="num">${h.includes(n) ? ic('hecho') : n + 1}</span><span><b>${esc(l.t)}</b><small>${esc(l.o)}</small></span></a>`).join('')}
${id !== 'base' ? `<h3>Repertoire by level</h3><p class="nota">Tunes from the library${id === 'whistle' ? ' that fit on a D whistle' : id === 'pipes' ? ' that fit a D chanter' : ''}, the best known at each level. The level is an estimate based on leaps, speed and notes outside the scale.</p><div class="chips w" id="nivs">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="chip" data-a="nivelc" data-v="${n}" data-i="${id}" aria-pressed="${n === 1}">${Historia.NIVEL[n]}</button>`).join('')}</div><ul class="l" id="niv"></ul>` : ''}
${recursos(i)}
<p class="nota">Texts and exercises written for this Atril [Suggestion]. The fingerings have been checked note by note with a program. No course replaces someone who can watch you play: if you can, find some lessons.</p></div>`;
    if (id !== 'base') repertorio(id, 1);
  }
  function recursos(i) {
    const E = Enlaces.datos ? Enlaces.datos() : null, V = E ? i.vid.map(n => [...E.canales, ...E.sitios].find(x => x.n === n)).filter(Boolean) : []; if (!V.length && !i.lee.length) return '';
    return `<h3>To take it further</h3>${V.length ? `<ul class="l enl">${V.map(x => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener noreferrer"><span class="nom">${esc(x.n)}</span><span class="de">${esc(x.d)}</span></a><span class="sale">${ic('sale')}</span></li>`).join('')}</ul>` : ''}${i.lee.length ? `<p class="nota" style="margin-top:12px">Methods: ${i.lee.map(esc).join('; ')}.</p>` : ''}`;
  }
  function repertorio(id, n) {
    const u = $('#niv'); if (!u) return; const L = D.buscar({ marcas: new Set(D8.has(id) ? ['abc', 'whistle'] : ['abc']), estado: G.marcas, orden: 'libros' }).filter(r => r.rep.b !== 'xm' && r.rep.b !== 'yo' && r.rep.ni === n).slice(0, 10); u.innerHTML = L.map(r => filaT(r.rep)).join('');
  }
  const filaT = o => `<li><a href="#t-${o.id}"><span class="nom">${esc(o.t)}</span><small>${esc(D.tipo(o.r))} · ${App.tono(o.k)} · ${esc(D.corta(o))}${o.ni ? ' · level ' + o.ni : ''}</small></a><div class="dosb">${icono('oyelec', 'play', 'Listen ' + o.t, `data-id="${o.id}"`)}</div></li>`;
  /* la versión con partitura que mejor sirve de una familia */
  const mejor = (f, k) => { const V = (D.fam.get(f) || []).map(x => D.id.get(x)).filter(o => o && o.abc && o.b !== 'yo').sort((a, b) => D.ORDEN.indexOf(a.b) - D.ORDEN.indexOf(b.b)); return V.find(o => k && o.wh) || V[0]; };

  /* ---------- una lección ---------- */
  const EJ = new Map(); const cab = (m, k) => `X:1\nM:${m}\nL:1/8\nK:${k}\n`;
  const deAcordes = (m, s) => { const n = Abc.meterLen(m); return s.split('|').map(b => { const c = b.trim().split(/\s+/); return c.map(x => `"${x}"z${Abc.frac(n / c.length)}`).join(''); }).join('|') + '|]'; };
  function leccion(id, n) {
    const Z = $('#ficha'), i = inst(id), l = i && i.lec[n - 1]; limpia(); App.curI = id; marca(); if (!l) { Z.innerHTML = '<div class="vacio"><h2>That lesson is not here</h2><a class="b" href="#aprender">See the instruments</a></div>'; return; }
    EJ.clear(); C.J = null; const h = hechas(id).includes(n - 1), dig = i.dig; let k = 0;
    const B = l.b.map(b => { const q = 'e' + (++k); switch (b[0]) {
      case 'p': return b.slice(1).map(t => `<p>${esc(t)}</p>`).join('');
      case 'pasos': return `<ol class="pasos">${b[1].map(t => `<li>${esc(t)}</li>`).join('')}</ol>`;
      case 'tip': return `<p class="tip"><b>Tip</b> ${esc(b[1])}</p>`; case 'ojo': return `<p class="tip oj2"><b>Watch out</b> ${esc(b[1])}</p>`;
      case 'dig': return `<div class="digs${ANC.has(dig) ? ' anc' : ''}">${b[1].map(p => `<button type="button" data-a="suena" data-p="${p}" aria-label="Hear ${X.nombre(p)}: ${esc(X.texto(dig, p))}"><b>${X.nombre(p)}${X.sube(dig, p) ? '<sup>+</sup>' : ''}</b> ${X.mini(dig, p)} <small>${esc(X.texto(dig, p).replace(', blow harder', '').replace(', more pressure', ''))}</small></button>`).join('')}</div>`;
      case 'mapa': return `<div class="mapa">${X.mapa(dig)}</div><p class="nota">${esc(b[1])}</p>`;
      case 'esc': EJ.set(q, { q, esc: b[1], sel: 0 }); return `<div class="ejer" data-q="${q}"><h3>Scales</h3><div class="chips w" data-esc="${q}"></div><div class="papel"></div>${mando(q)}${dig ? '<div class="vivo"></div>' : ''}</div>`;
      case 'ej': EJ.set(q, { q, t: b[1], m: b[2], k: b[3], abc: cab(b[2], b[3]) + b[4], bpm: b[5], r: b[7], x: 2 }); return `<div class="ejer" data-q="${q}"><h3>${esc(b[1])}</h3>${b[6] ? `<p>${esc(b[6])}</p>` : ''}<div class="papel"></div>${mando(q)}${dig ? '<div class="vivo"></div>' : ''}</div>`;
      case 'ac': EJ.set(q, { q, t: b[1], m: b[2], k: b[3], abc: cab(b[2], b[3]) + deAcordes(b[2], b[4]), bpm: b[5], r: b[6], x: 2, ac: 1 }); return `<div class="ejer" data-q="${q}"><h3>${esc(b[1])}</h3>${b[7] ? `<p>${esc(b[7])}</p>` : ''}<div class="rejx"></div>${mando(q)}</div>`;
      case 'ras': { const m = { 8: '4/4', 6: b[4] === 'waltz' ? '3/4' : '6/8', 4: '2/4', 9: '9/8', 12: '12/8' }[b[2].length]; EJ.set(q, { q, t: b[1], m, k: 'D', abc: cab(m, 'D') + deAcordes(m, 'D|D|G|D'), bpm: b[5], r: b[4], x: 2, pat: b[2].map((g, j) => g === '·' ? null : [j, b[3].includes(j) ? 'b' : g === '↑' ? 's' : 'r', b[3].includes(j) ? 1 : g === '↑' ? 0.36 : 0.5]).filter(Boolean), cel: 1 }); return `<div class="ejer" data-q="${q}"><h3>${esc(b[1])}</h3><p>${esc(b[6])}</p><div class="celdas">${b[2].map((g, j) => `<span class="${b[3].includes(j) ? 'a' : ''}">${g}</span>`).join('')}</div>${mando(q)}</div>`; }
      case 'bod': EJ.set(q, { q, t: b[1], m: b[2], k: 'D', bpm: b[4], r: { '4/4': 'reel', '6/8': 'jig', '2/4': 'polka', '12/8': 'slide', '9/8': 'slip jig', '3/4': 'waltz' }[b[2]], p: [...b[3]], tune: b[6], x: 4, cel: 1 }); return `<div class="ejer" data-q="${q}"><h3>${esc(b[1])}</h3>${b[5] ? `<p>${esc(b[5])}</p>` : ''}<div class="celdas bod"></div>${mando(q)}</div>`;
      /* golpes de la rueda de la zanfona: un número por golpe, un punto donde la rueda sigue sin acento */
      case 'per': EJ.set(q, { q, t: b[1], m: b[2], k: 'C', bpm: b[4], r: b[7] || 'reel', per: [...b[3]], tune: b[6], x: 4, cel: 1 }); return `<div class="ejer" data-q="${q}"><h3>${esc(b[1])}</h3>${b[5] ? `<p>${esc(b[5])}</p>` : ''}<div class="celdas">${[...b[3]].map(g => `<span class="${g === '1' ? 'a' : ''}">${g === '.' ? '·' : g}</span>`).join('')}</div>${mando(q)}</div>`;
      case 'acd': return `<div class="dig acd" data-af="${b[1]}" data-l="${esc(b[2].join(' '))}"></div>`;
      case 'afina': return `<div class="fila-b afi">${X.CUER[b[1] === 'gdad' ? 'bouzouki' : b[1]].map(([p, n], j, L) => `<button type="button" class="b" data-a="suena" data-p="${p}" data-s="${b[1] === 'mandolina' ? 'mandolin' : 'guitar'}">${['1st', '2nd', '3rd'][L.length - j - 1] || L.length - j + 'th'} <b>${n}</b></button>`).join('')}</div><p class="nota">Strings from low to high. Tap each one and tune yours by ear.</p>`;
      case 'tabla': return `<table class="dif tab2"><thead><tr>${b[1].map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${b[2].map(f => `<tr>${f.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      case 'quiz': return `<fieldset class="quiz" data-ok="${b[3]}"><legend>${esc(b[1])}</legend>${b[2].map((o, j) => `<button type="button" class="b" data-a="resp" data-v="${j}">${esc(o)}</button>`).join('')}<p role="status" hidden>${esc(b[4])}</p></fieldset>`;
      case 'juego': EJ.set(q, { q, juego: b[1] }); return `<div class="ejer juego" data-q="${q}"></div>`;
      case 'ritmos': return `<ul class="l rit">${[['reel', 'cd029c'], ['jig', 'cd084c'], ['slip jig', 'cd155a'], ['hornpipe', 'cd054c'], ['polka', 'cd107b'], ['slide', 'cd097a'], ['waltz', 'cd146a']].map(([r, f]) => { const o = mejor(f), m = o.m, n = Abc.meterLen(m), be = Abc.beatLen(m); return `<li><div class="cu"><span class="nom">${esc(D.tipo(r))}</span><span class="pul" aria-hidden="true">${[...Array(n)].map((_, j) => `<i class="${j % be === 0 ? 'f' : ''}"></i>`).join('')}</span><small>${esc(m)}, ${n / be} beats per bar. Playing ${esc(o.t)}</small></div><div class="dosb">${icono('oyelec', 'play', 'Listen ' + D.tipo(r), `data-id="${o.id}"`)}</div></li>`; }).join('')}</ul>`;
      case 'labo': EJ.set(q, { q, t: 'Workbench', m: b[2], k: b[3], cuerpo: b[1], bpm: 96, r: 'polka', x: 1, labo: 1 }); return `<div class="ejer" data-q="${q}"><h3>Workbench</h3><p>Change letters and numbers and see what happens.</p><label class="sr" for="labo">ABC</label><textarea id="labo" class="abc" rows="3" spellcheck="false" autocapitalize="off">${esc(b[1])}</textarea><div class="papel"></div><p class="nota" id="labe" role="status"></p>${mando(q)}</div>`;
      case 'opc': return `<ul class="l opc">${b[1].map(p => { const O = X.opciones(dig, p); return `<li><div class="cu"><span class="nom">${X.nombre(p)}</span><small>${O.map(o => esc((o.b.m ? (o.b.m === 'izquierda' ? 'left hand, ' : 'right hand, ') : '') + X.fila(o.b.f) + ', button ' + o.b.i + ', ' + (o.d === 'e' ? 'push' : 'pull'))).join('<br>')}</small></div><div class="opm">${X.mini(dig, p)}</div></li>`; }).join('')}</ul>`;
      case 'tunes': return `<h3>Tunes for this lesson</h3>${b[2] ? `<p>${esc(b[2])}</p>` : ''}<ul class="l">${b[1].map(f => mejor(f, D8.has(id))).filter(Boolean).map(filaT).join('')}</ul>`;
      case 'lista': return `<h3>Before you go on</h3><div class="chks">${b[1].map(t => `<label class="chk"><input type="checkbox"${h ? ' checked' : ''}> ${esc(t)}</label>`).join('')}</div>`;
    } return ''; }).join('\n');
    Z.innerHTML = `<div class="hoja lec"><p class="sub"><a href="#curso-${id}">${esc(i.n)}</a> · lesson ${n} of ${i.lec.length}</p><h2>${esc(l.t)}</h2><p class="obj">${esc(l.o)}</p>${B}
<h3>Where this comes from</h3><p class="nota">${l.fu ? esc(l.fu) + ' The rest is [General knowledge]' : 'It is [General knowledge]'} and was written by a language model, Claude: no teacher${id === 'base' ? '' : ' of this instrument'} has reviewed it yet. The exercises are [Suggestion].</p>
<div class="pega fila-b">${n > 1 ? `<a class="b" href="#lec-${id}-${n - 1}" aria-label="Previous lesson">${ic('izq')}</a>` : ''}<button type="button" class="b${h ? '' : ' p'}" data-a="lechecha" aria-pressed="${h}">${ic('hecho')}<span>${h ? 'Done' : '<span class="largo">Mark as done</span><span class="corto">Done</span>'}</span></button>${n < i.lec.length ? `<a class="b${h ? ' p' : ''}" href="#lec-${id}-${n + 1}" style="margin-left:auto">Next${ic('der')}</a>` : `<a class="b" href="#curso-${id}" style="margin-left:auto">Repertoire</a>`}</div></div>`;
    Z.scrollTop = 0; C.lec = [id, n]; G.prefs.dig = dig || G.prefs.dig;
    for (const e of EJ.values()) prepara(e, dig); for (const d of $$('.acd', Z)) formas(d); C.inst = dig;
  }
  const mando = q => `<div class="fila-b man"><button type="button" class="b p" data-a="ejtoca" data-q="${q}">${ic('play')}<span>Listen</span></button><button type="button" class="b mini" data-a="ejvel" data-q="${q}" data-v="-1" aria-label="Slower">${ic('menos')}</button><output class="vel"></output><button type="button" class="b mini" data-a="ejvel" data-q="${q}" data-v="1" aria-label="Faster">${ic('mas')}</button></div>`;
  const caja = q => $(`.ejer[data-q="${q}"]`), pinV = e => { const o = $('.vel', caja(e.q)); if (o) o.textContent = e.bpm; };
  /* 24 notas como mucho: una o dos octavas según lo que dé el instrumento */
  const RANGO = { whistle: [62, 83], fiddle: [55, 83], accordion: [60, 83], concertina: [60, 83], harp: [60, 86], pipes: [62, 83], hurdy: [55, 79], mandolina: [55, 83], bouzouki: [55, 81], '': [60, 81] };
  function abcEscala(k, r) {
    const K = Abc.parseKey(k), sm = Abc.sigMap(K.sig), L = 'CDEFGAB'; let li = L.indexOf(K.tonic[0]), oc = 3; const pi = (l, o) => 12 * (o + 1) + Abc.NAT[l] + (sm[l] || 0), txt = (l, o) => o >= 5 ? l.toLowerCase() + "'".repeat(o - 5) : l + ','.repeat(4 - o);
    while (pi(L[li], oc) < r[0]) oc++; const N = [], t0 = pi(L[li], oc), oct = t0 + 24 <= r[1] ? 2 : 1; for (let j = 0; j <= 7 * oct; j++) { const q = li + j; N.push(txt(L[q % 7], oc + Math.floor(q / 7))); }
    const V = [...N, ...N.slice(0, -1).reverse()], B = []; for (let j = 0; j < V.length; j += 4) B.push(V.slice(j, j + 4).map(x => x + '2').join('')); const s = V.length % 4; if (s) B[B.length - 1] = B[B.length - 1].replace(/2$/, String(2 + (4 - s) * 2)); return cab('4/4', k) + B.join('|') + '|]';
  }
  function prepara(e, dig) {
    const c = caja(e.q); if (!c) return; if (e.juego) return juego(e, dig);
    if (e.esc) { const k = e.esc[e.sel]; Object.assign(e, { t: 'Scale of ' + D.tono(k), m: '4/4', k, abc: abcEscala(k, RANGO[dig || '']), bpm: e.bpm || 100, r: 'reel', x: 1 }); $('[data-esc]', c).innerHTML = e.esc.map((x, j) => `<button type="button" class="chip" data-a="ejesc" data-q="${e.q}" data-v="${j}" aria-pressed="${j === e.sel}">${App.tono(x)}</button>`).join(''); }
    if (e.labo) { e.abc = cab(e.m, e.k) + e.cuerpo; const R = Abc.parse(e.abc), w = Abc.check(R); $('#labe').textContent = R.err.length ? 'There is a symbol I do not understand: ' + R.err[0].t + '.' : w.length ? `Bar ${w[0].no} adds up to ${Abc.frac(w[0].d)} eighth notes and should have ${Abc.frac(w[0].e)}.` : `It all adds up: ${R.bars.filter(b => b.d > 1).length} bars.`; }
    const p = $('.papel', c); if (p) { e.H = P.dibuja(p, e.abc, { ancho: p.clientWidth - 6, zoom: (G.prefs.zoom || 1) * 0.95, acordes: true, latino: G.prefs.latino, letras: G.prefs.letras, tab: dig === 'mandolina' ? 'mandolin' : '', toca: k => { const ev = e.H.R.ev[k]; if (ev && !ev.rest) { S.nota(SUENA[C.inst] || S.op.inst, Math.max(...ev.p), 0.8); vivo(e, Math.max(...ev.p)); } } }); }
    const r = $('.rejx', c); if (r) { r.innerHTML = App.rejilla(Acordes.partes(Abc.parse(e.abc)), G.prefs.latino, true); e.rej = r; }
    if (e.p) celdas(e); pinV(e);
  }
  const CIC = '-GgAar', SIM = Ritmo.SIM, NOMB = Ritmo.NOMBRE;
  function celdas(e) { const c = $('.celdas', caja(e.q)), be = Abc.beatLen(e.m); c.innerHTML = e.p.map((x, j) => `<button type="button" class="k${x === '-' ? '0' : x} ${j % be === 0 ? 'pu' : ''}" data-a="bodc" data-q="${e.q}" data-v="${j}" aria-label="Eighth note ${j + 1}: ${NOMB[x]}. Change"><b>${'GgAa'.includes(x) ? '<i></i>' : SIM[x]}</b><small>${j % 2 ? '↑' : '↓'}</small></button>`).join(''); }
  const golpes = p => Ritmo.golpes(p.join(''));
  /* con qué suena cada curso */
  const SUENA = { accordion: 'accordion', concertina: 'accordion', whistle: 'whistle', fiddle: 'fiddle', bouzouki: 'guitar', harp: 'harp', pipes: 'pipes', mandolina: 'mandolin', hurdy: 'hurdy' };
  function cola(e) { const s = SUENA[C.inst]; return colaDe(e).map(x => s && !e.p ? Object.assign(x, { inst: s }, s === 'pipes' || s === 'hurdy' ? { acomp: s } : {}) : x); }
  function colaDe(e) {
    if (e.p) { const o = e.tune && e.con !== false && mejor(e.tune); if (o && o.m && Abc.meterLen(o.m) === Abc.meterLen(e.m)) return [Object.assign(App.itemDe(o, 1, e.bpm), { id: 'lec-' + e.q, t: e.t + ' with ' + o.t, bod: golpes(e.p) })]; return [{ id: 'lec-' + e.q, t: e.t, abc: cab(e.m, 'D') + ('z' + Abc.meterLen(e.m) + '|').repeat(4), m: e.m, r: e.r, x: e.x, bpm: e.bpm, bod: golpes(e.p) }]; }
    if (e.per) { const B = e.per.map((g, i) => g === '.' ? null : [i, 'z', g === '1' ? 0.62 : 0.4]).filter(Boolean), o = e.tune && mejor(e.tune); if (o && o.m && Abc.meterLen(o.m) === Abc.meterLen(e.m)) return [Object.assign(App.itemDe(o, 1, e.bpm), { id: 'lec-' + e.q, t: e.t + ' with ' + o.t, bod: B })]; return [{ id: 'lec-' + e.q, t: e.t, abc: cab(e.m, 'C') + ('"C"C' + Abc.meterLen(e.m) + '|').repeat(4), m: e.m, r: e.r, x: e.x, bpm: e.bpm, bod: B }]; }
    return [{ id: 'lec-' + e.q, t: e.t, abc: e.abc, m: e.m, r: e.r, x: e.x, bpm: e.bpm, pat: e.pat }];
  }
  async function formas(d) {
    try { await Acordes.cargar(); } catch (e) { return; } const af = d.dataset.af; d.innerHTML = d.dataset.l.split(' ').map(x => { const q = Acordes.digitar(x, af); if (!q) return ''; const f = q.f[0] || (q.s[0] && q.s[0][0]); return f ? `<figure><figcaption>${esc(P.nombre(x, G.prefs.latino))}</figcaption><button type="button" class="ic" style="width:auto;height:auto;color:var(--ink)" data-a="oye" data-f="${f}" data-t="${af}" aria-label="Hear ${esc(x)}">${Acordes.dibujo(f, esc(x))}</button><small>${esc(f)}</small></figure>` : ''; }).join('');
  }
  function marca() { for (const a of $$('.ins a')) { if (a.hash === '#curso-' + App.curI) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); } }

  /* ---------- digitación en vivo ---------- */
  function vivo(e, p) { const c = caja(e.q), v = c && $('.vivo', c); if (!v || !C.inst) return; if (!e.V || e.V.el !== v) e.V = X.vivo(v, C.inst); e.V.pon(p); }
  S.al((q, x) => {
    if (App.digi && q === 'pos' && S.sonando && App.o) { const n = S.notaEn(x), it = S.cola[S.segEn(x)]; if (n && it && it.id === App.o.id && n.x === S.segEn(x)) App.digi.pon(Math.max(...S.T.seg[n.x].R.ev[n.e].p)); }
    if (!act || !caja(act.q)) return; const mio = S.cola.length && S.cola[0].id === 'lec-' + act.q;
    if (q === 'pos' && mio && S.sonando) {
      const n = S.notaEn(x), b = S.compasEn(x); if (act.H) act.H.marca(n && !S.enCuenta() ? n.e : -1); if (n && !S.enCuenta() && act.H) vivo(act, Math.max(...act.H.R.ev[n.e].p));
      if (act.rej) { const c = b ? b.bar : -1; if (c !== act.bar) { act.bar = c; for (const s of $$('.cc .on', act.rej)) s.classList.remove('on'); const s = $(`[data-bar="${c}"]`, act.rej); if (s) s.classList.add('on'); } }
      if (act.cel && b) { const L = Abc.meterLen(act.m), off = b.pick && b.d < b.full - 1e-6 ? b.full - b.d : 0, j = S.enCuenta() ? -1 : Math.floor(x - b.t + off + 1e-3) % L; if (j !== act.cj) { act.cj = j; $$('.celdas > *', caja(act.q)).forEach((s, z) => s.classList.toggle('on', z === j)); } }
    } else if (q === 'estado') { for (const b of $$('[data-a=ejtoca]')) { const s = S.sonando && mio && b.dataset.q === act.q; b.innerHTML = ic(s ? 'pausa' : 'play') + `<span>${s ? 'Stop' : 'Listen'}</span>`; } if (!S.sonando) { act.H && act.H.marca(-1); for (const s of $$('.celdas .on, .rejx .on')) s.classList.remove('on'); act.cj = act.bar = null; } }
  });

  /* ---------- juegos ---------- */
  const azar = L => L[Math.floor(Math.random() * L.length)], baraja = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  function juego(e, dig) {
    const c = caja(e.q), J = e.J || (e.J = { bien: 0, tot: 0, racha: 0 }), marcador = `<p class="nota">${J.tot ? J.bien + ' of ' + J.tot + (J.racha > 1 ? ', ' + J.racha + ' in a row' : '') : 'No marks and no hurry: repeat it as often as you like.'}</p>`; let h = '';
    if (e.juego === 'digit') {
      const N = [62, 64, 66, 67, 69, 71, 72, 73, 74, 76, 78, 79].filter(p => X.tiene(dig, p)), p = azar(N.filter(q => q !== J.p)), O = baraja([p, ...baraja(N.filter(q => X.nombre(q) !== X.nombre(p) && (dig !== 'whistle' || X.texto(dig, q) !== X.texto(dig, p)))).filter((q, i, a) => a.findIndex(z => X.nombre(z) === X.nombre(q)) === i).slice(0, 3)]); J.p = p; J.ok = O.indexOf(p); J.al = Math.random() < 0.5 && !ANC.has(dig);
      h = J.al ? `<h3>How do you play ${X.nombre(p)}${p >= 74 ? ' (high)' : ''}?</h3><div class="digs">${O.map((q, i) => `<button type="button" data-a="jug" data-q="${e.q}" data-v="${i}" aria-label="${esc(X.texto(dig, q))}">${X.mini(dig, q)}</button>`).join('')}</div>` : `<h3>Which note is it?</h3><div class="mapa">${X.mapa(dig, { p })}</div>${dig === 'accordion' || dig === 'concertina' ? `<p class="nota">The marked button, on the ${X.opciones(dig, p)[0].d === 'e' ? 'push' : 'pull'}.</p>` : ''}<div class="fila-b">${O.map((q, i) => `<button type="button" class="b" data-a="jug" data-q="${e.q}" data-v="${i}">${X.nombre(q)}</button>`).join('')}</div>`;
    } else if (e.juego === 'tipo') {
      const TI = ['reel', 'jig', 'polka', 'slip jig', 'hornpipe', 'waltz'], r = azar(TI.filter(t => t !== J.r)), L = D.buscar({ tipos: new Set([r]), marcas: new Set(['comunes', 'abc']), estado: G.marcas }), o = azar(L.length ? L : D.buscar({ tipos: new Set([r]), marcas: new Set(['abc']), estado: G.marcas })).rep; J.r = r; J.o = o; J.ok = TI.indexOf(r);
      h = `<h3>Which rhythm is it?</h3><div class="fila-b"><button type="button" class="b p" data-a="jugoye" data-q="${e.q}">${ic('play')}Listen</button></div><div class="fila-b" style="margin-top:10px">${TI.map((t, i) => `<button type="button" class="b" data-a="jug" data-q="${e.q}" data-v="${i}">${esc(D.tipo(t))}</button>`).join('')}</div>`;
    } else {
      const M = ['', 'mix', 'dor', 'm'], NM = ['Major', 'Mixolydian', 'Dorian', 'Minor'], m = azar(M.filter(z => z !== J.m)), t = azar(['D', 'G', 'A', 'E']); J.m = m; J.k = t + m; J.ok = M.indexOf(m);
      h = `<h3>Which mode is it?</h3><div class="fila-b"><button type="button" class="b p" data-a="jugoye" data-q="${e.q}">${ic('play')}Hear the scale</button></div><div class="fila-b" style="margin-top:10px">${NM.map((t, i) => `<button type="button" class="b" data-a="jug" data-q="${e.q}" data-v="${i}">${t}</button>`).join('')}</div>`;
    }
    c.innerHTML = h + `<div class="jres" role="status"></div>` + marcador;
  }
  Object.assign(A, {
    ejtoca: b => { const e = EJ.get(b.dataset.q); if (S.sonando && S.cola[0] && S.cola[0].id === 'lec-' + e.q) return S.pausa(); if (act && act !== e && act.V) { act.V.el.textContent = ''; act.V = null; } act = e; App.tocaCola(cola(e), location.hash.slice(1)); if (C.inst && $('.vivo', caja(e.q))) vivo(e, null); },
    ejvel: b => { const e = EJ.get(b.dataset.q), s = S.sonando && S.cola[0] && S.cola[0].id === 'lec-' + e.q; e.bpm = Math.max(30, Math.min(260, e.bpm + b.dataset.v * 6)); pinV(e); if (s) S.tempo(e.bpm / S.cola[0].bpm); },
    ejesc: b => { const e = EJ.get(b.dataset.q); e.sel = +b.dataset.v; S.pausa(); prepara(e, C.inst); }, suena: b => S.nota(b.dataset.s || SUENA[C.inst] || S.op.inst, +b.dataset.p, 1.4, 0.7),
    bodc: b => { const e = EJ.get(b.dataset.q), j = +b.dataset.v, s = S.sonando && act === e; const i = CIC.indexOf(e.p[j] === 't' ? '-' : e.p[j]); e.p[j] = CIC[(i + 1) % CIC.length]; celdas(e); const n = e.p[j]; if (n !== '-') S.golpe(n.toLowerCase(), n === 'g' || n === 'a' ? 0.45 : 0.9); if (s) { const p = S.ahora(), z = S.op.escala, en = S.op.entrada; S.pausa(); S.preparar(cola(e)); S.op.escala = z; S.op.entrada = 0; S.play(p % S.len); S.op.entrada = en; } },
    resp: b => { const f = b.closest('.quiz'), ok = +f.dataset.ok; for (const x of $$('[data-a=resp]', f)) { x.disabled = true; x.classList.toggle('bien', +x.dataset.v === ok); x.classList.toggle('malo', x === b && +b.dataset.v !== ok); } const p = $('p', f); p.hidden = false; p.textContent = (+b.dataset.v === ok ? 'That\'s it. ' : 'No. ') + p.textContent; },
    jug: b => { const e = EJ.get(b.dataset.q), J = e.J, bien = +b.dataset.v === J.ok, c = caja(e.q); J.tot++; if (bien) { J.bien++; J.racha++; } else J.racha = 0; for (const x of $$('[data-a=jug]', c)) { x.disabled = true; x.classList.toggle('bien', +x.dataset.v === J.ok); x.classList.toggle('malo', x === b && !bien); } $('.jres', c).innerHTML = `<p>${bien ? 'Good.' : 'It was the marked one.'}${J.o ? ` That was <a href="#t-${J.o.id}">${esc(J.o.t)}</a>.` : J.p ? ' ' + esc(X.nombre(J.p) + ': ' + X.texto(C.inst, J.p)) + '.' : ''}</p><button type="button" class="b" data-a="jugotra" data-q="${e.q}">Another</button>`; if (J.p) A.suena({ dataset: { p: J.p } }); },
    jugotra: b => { const e = EJ.get(b.dataset.q); S.pausa(); juego(e, C.inst); if (e.juego !== 'digit') A.jugoye(b); },
    jugoye: b => { const e = EJ.get(b.dataset.q), J = e.J; act = null; if (e.juego === 'tipo') { const it = App.itemDe(J.o, 1); App.tocaCola([Object.assign(it, { id: 'juego', t: 'Which rhythm is it?' })], location.hash.slice(1)); } else App.tocaCola([{ id: 'juego', t: 'Which mode is it?', abc: abcEscala(J.k, [62, 79]), m: '4/4', r: 'air', x: 1, bpm: 130 }], location.hash.slice(1)); },
    oyelec: b => { const o = D.id.get(b.dataset.id); if (S.sonando && S.cola.length === 1 && S.cola[0].id === o.id) return S.pausa(); act = null; const it = App.itemDe(o, 1, D.tempo(o, 'estudio')); App.tocaCola([it], location.hash.slice(1)); },
    nivelc: b => { for (const x of $$('#nivs .chip')) x.setAttribute('aria-pressed', x === b); repertorio(b.dataset.i, +b.dataset.v); },
    lechecha: () => { const [id, n] = C.lec, h = new Set(hechas(id)); if (h.has(n - 1)) h.delete(n - 1); else h.add(n - 1); G.prefs.curso = Object.assign({}, G.prefs.curso, { [id]: [...h].sort((a, b) => a - b) }); App.mudo = true; G.guardaPrefs(); App.mudo = false; const y = $('#ficha').scrollTop; leccion(id, n); $('#ficha').scrollTop = y; if (App.sec === 'aprender' && $('.ins')) lista(); aviso(h.has(n - 1) ? 'Lesson done.' : 'Lesson marked as not done.'); }
  });
  /* los planos de botones suenan al tocarlos */
  document.addEventListener('click', e => { const z = e.target.closest && e.target.closest('.dg.pl [data-p]'); if (z && !z.closest('[data-a]')) A.suena(z); });
  document.addEventListener('input', e => { if (e.target.id === 'labo') { clearTimeout(C.tl); C.tl = setTimeout(() => { const q = e.target.closest('.ejer'); if (!q) return; const L = EJ.get(q.dataset.q); L.cuerpo = e.target.value; prepara(L, ''); }, 260); } });
  C.redibuja = () => { for (const e of EJ.values()) if (!e.juego && caja(e.q) && $('.papel', caja(e.q))) { const V = e.V; prepara(e, C.inst); e.V = V; } };
  App.secciones.aprender = { lista, defecto, ver: async (x, que) => { if (!T) { $('#ficha').innerHTML = '<div class="vacio"><p>Opening…</p></div>'; try { await C.cargar(); } catch (e) { $('#ficha').innerHTML = '<div class="vacio"><h2>The course could not be opened</h2><p>Check your connection.</p></div>'; return; } } if (que === 'curso') curso(x); else { const m = /^(.+)-(\d+)$/.exec(x); if (m) leccion(m[1], +m[2]); else curso(x); } } };
  C.EJ = EJ; C.abcEscala = abcEscala; root.Aprender = C;
})(self);
