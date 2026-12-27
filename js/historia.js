/* Historia de cada tune: qué significa el título, de dónde sale, quién lo toca, con qué se agrupa y cómo abordarlo.
   Cada dato lleva su origen: página del libro, conocimiento general sin cotejar, o cálculo hecho sobre la partitura. */
(function (root) {
  'use strict';
  const { $, esc, ic, hoja, boton } = UI, D = Datos, H = {}; let X = null, carga = null;
  const trae = n => fetch(Primero.ver('data/' + n + '.json')).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  H.cargar = () => carga || (carga = Promise.all([trae('historias'), trae('origenes')]).then(([j, q]) => {
    const vie = j.p.map(([r, n, t]) => ({ r: new RegExp(r, 'i'), n, t: t + ' [CG]' })), nue = q.p.map(([k, r, n, t]) => ({ k, r: r ? new RegExp(r, 'i') : (vie.find(v => v.n === n) || {}).r, n, t }));
    X = { t: j.t, g: j.g.map(([r, t]) => [new RegExp(r, 'i'), t]), o: q.f, p: [...nue, ...vie.filter(v => !nue.some(x => x.n === v.n))] }; X.k = new Map(nue.map(p => [p.k, p])); return X;
  }).catch(e => { carga = null; throw e; }));
  /* citas dentro de un texto: [CG] es conocimiento general; el resto, libro y página */
  H.citas = t => esc(t).replace(/\[CG\]/g, '<i class="fu">[Conocimiento general]</i>').replace(/\[((?:SITM|MII|MCN|GTS|OTA|300|CL|IS|BK|AL|BJ|PB|CD|KSS|RB|NHT|PC|MOF|JOA|JOF|WAL|DOV|LI|APP|HL|BE|FAM|EMI)\b[^\]]*)\]/g, '<i class="fu">[$1]</i>');
  const de = x => /^el /.test(x) ? 'del ' + x.slice(3) : 'de ' + x;
  /* fuentes antiguas del catálogo de Fleischmann. Clase 1: melodía cotejada; 2: entrada a la que remite el catálogo; 3: solo coincide el título */
  const may = s => s.charAt(0).toUpperCase() + s.slice(1);
  const fuente = ([y, w, t, n, p, c, x]) => { x = x || {}; return `<li><b>${esc(y)}</b><span>${c === 1 ? `${/^Name unknown/.test(t) ? 'Sin título' : '«' + esc(t) + '»'}, en ${esc(w.replace(/\.$/, ''))}` : esc(may(w.replace(/\.$/, '')))}${x.a ? `, con el aire de ${esc(x.a)}` : ''}.${c === 2 ? ` Es la entrada a la que remite el catálogo${t ? '; su índice la llama ' + esc(t) : ''}.` : c === 3 && t ? ` En el índice: ${esc(t)}.` : ''}${x.i ? ` Tomada ${esc(de(x.i))}.` : ''}${x.c ? ` La misma entrada cita después ${esc(x.c)}.` : ''} <i class="fu">[SITM n.º ${n}${p ? ', p. ' + p : ''}]</i></span></li>`; };
  function crono(L) {
    const A = L.filter(e => e[5] !== 3), Q = A.length ? A : L, n = 5, ol = x => `<ol class="crono">${x.map(fuente).join('')}</ol>`;
    return [A.length ? `La fuente más antigua que da el catálogo de Fleischmann es de <b>${esc(A[0][0])}</b>${A[0][5] === 2 ? ', por remisión' : ''}.` : `El índice de Fleischmann lleva este título a ${Q.length === 1 ? 'una fuente' : 'fuentes'} de <b>${Q.map(e => esc(e[0])).join('</b> y <b>')}</b>. Solo coincide el título: la melodía no se ha podido cotejar.`,
      ol(Q.slice(0, n)) , Q.length > n ? `<div><details class="x"><summary>Otras ${Q.length - n} fuentes</summary>${ol(Q.slice(n))}</details></div>` : '', A.length ? '<p class="nota">' + (A.some(e => e[5] === 1) ? 'Las entradas con título propio y página se han comparado con la partitura de Atril, por programa y a la vista. ' : '') + (A.some(e => e[5] === 2) ? 'Las demás salen por remisión: su partitura está en el tomo I, que no se ha consultado.' : '') + '</p>' : ''];
  }
  const larsen = (L, o) => L.map(([t, , p, w]) => `Grey Larsen ${o.r === 'song' ? 'la' : 'lo'} transcribe${D.norm(t).replace(/^(the|an?) /, '') !== o._o ? ' como «' + esc(t) + '»' : ''}${w ? /^en parte, /.test(w) ? ', en parte a partir ' + esc(de(w.slice(10))) : ', a partir ' + esc(de(w)) : ''} <i class="fu">[300 p. ${p}]</i>.`);
  const CG = '<i class="fu">[Conocimiento general]</i>', cita = o => `<a href="#t-${o.id}" class="fu">[${esc(D.cita(o))}]</a>`, KP = k => `<i class="fu">[KSS p. ${esc(k.pg)}]</i>`;
  const N = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'], nota = p => N[p % 12] + (p < 60 ? ' de la cuerda de G' : p < 72 ? ' grave' : p < 84 ? ' media' : ' aguda');
  const lista = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' y ' + L[L.length - 1];
  const TIPO = {
    reel: 'Reel: dos pulsos anchos por compás. Las corcheas ruedan con apoyo en la 1 y la 5, y el contratiempo empuja.', jig: 'Jig: dos pulsos de tres corcheas. La primera pesa, la segunda es corta y la tercera lleva a la siguiente.', 'slip jig': 'Slip jig: tres pulsos de tres corcheas. Baila más que corre: apoya el primero y deja respirar el tercero.',
    hornpipe: 'Hornpipe: corcheas con swing, larga y corta, y las tres negras del final de cada parte bien plantadas. Más lento que el reel.', polka: 'Polka: dos negras por compás y el acento atrás, sobre todo en Sliabh Luachra.', slide: 'Slide: cuatro grupos de tres en dos pasos largos. Se piensa por frases, no por corcheas.',
    waltz: 'Vals: un pulso ancho en el 1 y los otros dos ligeros. Frases largas y ligadas.', march: 'Marcha: paso constante. Mejor un tempo que se pueda andar.', air: 'Air: sin prisa y con pulso flexible, como una canción. Los adornos son pocos y largos.', mazurka: 'Mazurka: tres por cuatro con el peso desplazado al segundo o tercer tiempo.',
    song: 'Canción: manda la voz. El acompañamiento va por debajo, cambia de acorde con la palabra fuerte y respira donde respira quien canta.',
    barndance: 'Barndance: como un hornpipe tranquilo, cuatro pulsos y mucho balanceo.', strathspey: 'Strathspey: cuatro pulsos y el snap escocés, semicorchea y corchea con puntillo.', schottische: 'Schottische: pariente del barndance, con cuatro pulsos marcados.', 'set dance': 'Set dance: música para unos pasos fijos; el tempo lo manda quien baila y las partes no miden lo mismo.', fling: 'Fling: parecido al schottische, con puntillos marcados.', clog: 'Clog: hornpipe para bailar con zuecos, muy punteado y a paso cómodo.'
  };
  const MODO = { '': 'En mayor bastan I, IV y V; con el relativo menor se oscurece.', mix: 'Mixolidio: los dos acordes que mandan son el I y el VII, un tono más abajo. Nada de dominante con séptima.', dor: 'Dórico: I menor y VII mayor lo resuelven casi todo. El IV mayor da luz.', m: 'Menor: I menor, VII y VI. La dominante mayor suena a otra música: mejor el V menor o el VII.' };
  /* compases de una vuelta: el final segundo ocupa el sitio del primero, no se suma */
  const compases = p => { let v = ''; return p.c.filter(c => { if (c.v) v = c.v; return !v || /(^|\D)1(\D|$)/.test(v); }).length; };
  /* lo que se puede leer en la propia partitura */
  H.analiza = function (o) {
    if (!o.abc) return null; const R = Abc.parse(D.abcCorto(o)), E = R.ev.filter(e => !e.rest), ps = E.flatMap(e => e.p), P = Acordes.partes(R), pc = [...new Set(ps.map(p => p % 12))], mn = Math.min(...ps), mx = Math.max(...ps); let sal = 0, may = 0;
    for (let i = 1; i < E.length; i++) { const d = Math.abs(Math.max(...E[i].p) - Math.max(...E[i - 1].p)); if (d >= 7) sal++; if (d > may) may = d; }
    const L = []; L.push(`${P.length} ${P.length === 1 ? 'parte' : 'partes'}: ${P.map(p => p.l + ' de ' + compases(p) + (p.x > 1 ? ', con repetición' : '')).slice(0, 8).join('; ')}.`);
    L.push(`Va de la ${nota(mn)} a la ${nota(mx)} y usa ${pc.length} notas distintas${pc.length === 5 ? ': es pentatónico, muy fácil de adornar y de variar' : pc.length === 6 ? ': le falta una nota de la escala, y ese hueco permite acordes sin tercera' : ''}.`);
    if (pc.includes(0) && pc.includes(1)) L.push('Aparecen C natural y C#: fíjate en cuál toca en cada sitio. En whistle, la C natural es oxxooo.'); if (pc.includes(5) && pc.includes(6)) L.push('Mezcla F natural y F#.');
    L.push(o.wh ? 'Cabe entero en un whistle en D.' : mn < 62 ? 'Baja de la D grave: en whistle en D hay que cambiar de octava alguna nota.' : mx > 83 ? 'Pasa de la B aguda: en whistle y en primera posición de violín hay que adaptarlo.' : 'Lleva alguna nota que en whistle en D pide medio agujero.');
    if (mn >= 62 && mx <= 83) L.push('En violín se toca en primera posición y sin la cuerda de G.'); if (sal / E.length > 0.12) L.push(`Tiene muchos saltos grandes, hasta de ${may} semitonos: estudia los cambios de cuerda o de octava por separado.`); return { L, ni: o.ni };
  };
  /* el mismo título en otros sitios, en otra pestaña */
  /* título limpio para buscarlo fuera: sin paréntesis ni número de versión */
  H.titulo = o => o.t.replace(/\s*\([^)]*\)\s*$/, '').replace(/ #?\d+$/, '');
  H.busca = o => { const q = encodeURIComponent(H.titulo(o)); return `<div class="fila-b">${[['The Session', 'https://thesession.org/tunes/search?q=' + q], ['Tune Archive', 'https://tunearch.org/w/index.php?search=' + q], ['YouTube', 'https://www.youtube.com/results?search_query=' + q + '+irish+' + encodeURIComponent(o.r === 'otro' ? 'tune' : o.r)]].map(([n, u]) => `<a class="b mini" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${n}</a>`).join('')}</div>`; };
  H.NIVEL = ['', 'Inicial', 'Fácil', 'Medio', 'Exigente', 'Avanzado'];
  H.abre = async function (o) {
    const d = hoja(o.t, '<p class="nota">Abriendo…</p>'); d.classList.add('hist'); try { await H.cargar(); } catch (e) { d.cuerpo.innerHTML = '<p class="nota">No se ha podido cargar la historia. Comprueba la conexión.</p>'; return; }
    const f = D.familia(o), V = D.versiones(o), t = X.t[f] || {}, ks = (D.kss && D.kss[f]) || [], S = [], orig = X.o[f] || {}, tits = [...new Set(V.flatMap(v => [v.t, ...(v.alt || [])]))], todo = tits.join(' ; '), sec = (h, L) => { L = L.filter(Boolean); if (L.length) S.push(`<section><h3>${h}</h3>${L.map(x => /^<(ul|ol|div|p)/.test(x) ? x : `<p>${x}</p>`).join('')}</section>`); }, dud = t.d ? ' <i class="fu">Tradición oral o dato discutido.</i>' : '';
    if (o.no) sec('De qué va', [H.citas(o.no)]);
    /* título */
    const glo = X.g.filter(([r]) => r.test(o.t) || (!t.s && r.test(todo))).map(x => x[1]).slice(0, 3), otros = tits.filter(x => D.norm(x) !== D.norm(o.t)).map(x => x.replace(/\s*\((\d|[A-G]|alt.*?|Key.*?)\)$/i, '')).filter((x, i, a) => a.findIndex(y => D.norm(y) === D.norm(x)) === i && D.norm(x) !== D.norm(o.t));
    sec('Qué quiere decir', [t.s ? esc(t.s) + ' ' + CG : glo.length ? glo.map(esc).join(' ') + ' ' + CG : '', otros.length ? 'En los libros aparece también como ' + lista(otros.slice(0, 7).map(x => '«' + esc(x) + '»')) + '.' : '']);
    /* origen y autoría */
    const quien = D.autor, au = new Map(); for (const v of V) if (v.c && !/^tradi(cional|tional)$/i.test(v.c)) { const k = quien(v.c); if (!au.has(k)) au.set(k, []); au.get(k).push(v.cg ? CG : cita(v)); } for (const k of ks) for (const c of (k.c || []).map(quien)) { if (!au.has(c)) au.set(c, []); au.get(c).push(KP(k)); }
    const tra = V.filter(v => /^tradi(cional|tional)$/i.test(v.c || '')), or = [...new Set([...V.flatMap(v => v.b === 'ks' ? v.or || [] : []), ...ks.flatMap(k => k.o || [])])], oh = V.filter(v => /^p[hxp]$/.test(v.b) && v.or);
    const nl = new Set(V.filter(v => !/^(yo|co|ca)$/.test(v.b) && !D.FUENTES[v.b].su).map(v => v.b)).size;
    /* los libros de dominio público dan una fecha segura: el tune ya estaba impreso */
    const dp = V.map(v => [v, D.FUENTES[v.b].dp]).filter(x => x[1]).sort((a, b) => a[1][0] - b[1][0]).slice(0, 7).map(([v, F]) => `<li><b>${esc(F[1])}</b><span>«${esc(v.t)}», en ${esc(F[2])}.${v.ap ? ` El libro da como fuente a ${esc(v.ap)}.` : ''} ${cita(v)}</span></li>`);
    sec('De dónde viene', [...(orig.o ? crono(orig.o) : []), dp.length ? `<ol class="crono">${dp.join('')}</ol>` : '', o.b === 'ca' && o.c ? esc(o.c) + ' ' + cita(o) + '.' : '', t.h ? esc(t.h) + ' ' + (t.w ? t.w.map(([n, u]) => `<a class="fu" href="${esc(u)}" target="_blank" rel="noopener noreferrer">[${esc(n)}]</a>`).join(' ') : CG) + dud : '', au.size && o.b !== 'ca' ? 'Autoría según los libros: ' + [...au].map(([c, L]) => '<b>' + esc(c) + '</b> ' + [...new Set(L)].slice(0, 3).join(' ')).join('; ') + '.' : '', !au.size && !D.esCan(o) ? tra.length ? 'Los libros lo dan como tradicional, sin autor conocido ' + tra.slice(0, 2).map(cita).join(' ') + '.' : nl ? `${nl === 1 ? 'Un libro del proyecto lo trae, sin dar autor' : nl + ' libros del proyecto lo traen y ninguno da autor'}. Eso no prueba que sea tradicional.` : '' : au.size && tra.length ? 'Otros lo dan como tradicional ' + tra.slice(0, 2).map(cita).join(' ') + ': la atribución no es unánime.' : '', or.length ? 'Procedencia que anota King Street Sessions: ' + lista(or.map(esc)) + '.' : '', oh.length ? 'Paul Hardy anota como procedencia ' + oh.slice(0, 2).map(v => '«' + v.or.map(esc).join('; ') + '» ' + cita(v)).join(', ') + '.' : '']);
    /* primero quien sale por la fuente o la grabación; después quien nombra el título o la autoría */
    const liga = (orig.p || []).map(k => X.k.get(k)), per = [...liga, ...X.p.filter(p => p.r && !liga.includes(p) && (p.r.test(todo) || [...au.keys()].some(c => p.r.test(c))) && !((t.s || '') + (t.h || '')).includes(p.n.split(' ').pop()))]; sec('Quién es quién', per.slice(0, 6).map(p => `<b>${esc(p.n)}.</b> ${H.citas(p.t)}`));
    /* grabaciones y fuentes que citan los libros */
    const dis = ks.flatMap(k => (k.d || []).map(x => esc(x) + ' ' + KP(k))).concat(V.flatMap(v => (v.dis || []).map(x => esc(x) + ' ' + cita(v)))), src = V.filter(v => v.b === 'nh' && v.src).map(v => esc(v.src) + ' ' + cita(v)), li = V.filter(v => v.b === 'pc').map(v => 'Pete Cooper lo comenta en Irish Fiddle Solos ' + cita(v) + '.');
    sec('Quién lo toca', [t.q ? esc(t.q) + ' ' + CG : '', dis.length ? 'Grabaciones que cita King Street Sessions: ' + dis.slice(0, 5).join('; ') + '.' : '', src.length ? 'Fuentes que cita el libro de New Hampshire: ' + src.slice(0, 4).join(' ') : '', ...larsen(orig.l || [], o), ...li]);
    if (!o.no) sec('Lo que cuentan los libros', (orig.m || []).map(H.citas));
    /* agrupación */
    const imp = Sugerir.impresos(o).slice(0, 4); if (!D.esCan(o)) sec('Con qué se agrupa', [t.g ? esc(t.g) + ' ' + CG : '', imp.length ? '<ul class="l">' + imp.map(x => `<li><a href="#set-${x.s.id}"><span class="nom">${x.T.map(q => esc(q.t)).join(' → ')}</span><small>[${esc(D.citaSet(x.s))}]</small></a></li>`).join('') + '</ul>' : '', { air: 'Los airs suelen tocarse solos, o como entrada de un set más movido.', waltz: 'Los valses van solos o de dos en dos.', song: 'Las canciones van sueltas, entre set y set.', carol: 'Los villancicos se encadenan por compás y tono.', 'set dance': 'Los set dances se tocan solos, para el baile.', march: 'Las marchas van de dos en dos, o abren un set de reels.' }[o.r] || `Lo habitual es un set de dos a cuatro ${esc((D.PLURAL[o.r] || 'tunes').toLowerCase())}, cada uno de dos a cuatro vueltas.`, o.abc ? `<div class="fila-b">${boton('', 'varita', 'Ver parejas para este tune', { d: 'data-par' })}</div>` : '']);
    /* cómo tocarlo */
    const an = H.analiza(o), k = o.k && Abc.parseKey(o.k), te = D.marcas(o);
    sec('Cómo tocarlo', [t.c ? esc(t.c) + ' <i class="fu">[Propuesta]</i>' : '', TIPO[o.r] && (o.r !== 'song' || o.abc || o.le) ? esc(TIPO[o.r]) + (o.bp ? ` Tempo de partida: ${o.bp}, ${esc(D.pulso(o.m))} por minuto. <i class="fu">[Propuesta]</i>` : ` De ${te[0]} para estudiar a ${te[1]} en sesión, ${esc(D.pulso(o.m))} por minuto.`) : '', k && MODO[k.mode] ? 'Para acompañar en ' + App.tono(o.k) + ': ' + esc(MODO[k.mode]) : '', an ? '<ul class="pts">' + an.L.map(x => `<li>${esc(x)}</li>`).join('') + (an.ni ? `<li>Nivel estimado: <b>${H.NIVEL[an.ni]}</b>, ${an.ni} de 5, por saltos, velocidad y notas fuera de la escala.</li>` : '') + `</ul><p><i class="fu">[Calculado sobre la partitura de ${esc(D.corta(o))}]</i></p>` : '']);
    S.push(`<section><h3>Seguir buscando</h3>${D.esCan(o) ? Canciones.enlaces(o) : H.busca(o)}</section>`);
    const usa = [...new Set([...S.join('').matchAll(/\[(SITM|MII|MCN|GTS|OTA|300|CL|IS|BK|AL|BJ|PB|MOF|JOA|JOF|WAL|DOV|LI|APP|HL|BE|FAM|EMI) ?/g)].map(m => m[1]))];
    d.cuerpo.innerHTML = S.join('') + (usa.length ? `<details class="x"><summary>Libros citados</summary><ul class="pts">${usa.map(b => `<li><b>${b}</b>: ${esc(D.LIB[b][0])}</li>`).join('')}</ul></details>` : '') + `<p class="nota">Los textos los ha redactado un modelo de lenguaje, Claude. Lo marcado como [Conocimiento general] no sale de los libros del proyecto y no está cotejado con ellos: tómalo como punto de partida.</p>`;
    d.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) d.close(); if (e.target.closest('[data-par]')) { d.close(); App.tab = 'parejas'; if (App.o && App.o.id === o.id) App.ver(o.id); else location.hash = 't-' + o.id; } });
  };
  /* ---------- todas las personas ---------- */
  const G2 = { q: '' };
  H.gente = async function () {
    const Z = $('#ficha'); App.o = null; App.H = null; App.id = null; App.vistas = App.vistas.filter(v => v.fija); Z.scrollTop = 0; Z.innerHTML = '<div class="vacio"><p>Abriendo…</p></div>';
    try { await H.cargar(); } catch (e) { Z.innerHTML = '<div class="vacio"><h2>No se ha podido abrir</h2><p>Comprueba la conexión y vuelve a entrar.</p></div>'; return; }
    if (location.hash !== '#gente') return;
    if (!X.de || X.n !== D.tunes.length) { X.n = D.tunes.length; X.de = new Map(X.p.map(p => [p, []])); for (const [f, ids] of D.fam) { const V = ids.map(i => D.id.get(i)).filter(v => v && v.b !== 'yo'); if (!V.length) continue; const s = V.flatMap(v => [v.t, ...(v.alt || []), v.c || '']).join(' ; '), k = (X.o[f] || {}).p || [], o = V.find(v => v.abc) || V[0]; for (const p of X.p) if ((p.k && k.includes(p.k)) || (p.r && p.r.test(s))) X.de.get(p).push(o); } }
    const P = X.p.slice().sort((a, b) => D.norm(a.n) < D.norm(b.n) ? -1 : 1);
    Z.innerHTML = `<div class="hoja hist"><h2>Quién es quién</h2><p class="alt">Músicos, arpistas, recopiladores, editores y letristas que salen en las historias de los tunes y las canciones: ${P.length} personas.</p><label class="sr" for="gq">Buscar persona</label><input type="search" id="gq" autocomplete="off" placeholder="Buscar: arpista, Kerry, Bunting…" value="${esc(G2.q)}" style="margin:14px 0 6px"><div id="gl"></div></div>`;
    const pinta = () => { const w = D.norm(G2.q).split(' ').filter(Boolean), L = P.filter(p => w.every(x => D.norm(p.n + ' ' + p.t).includes(x))); $('#gl').innerHTML = L.length ? L.map(p => { const T = X.de.get(p); return `<section class="per"><h3>${esc(p.n)}</h3><p>${H.citas(p.t)}</p>${T.length ? `<details class="x" data-p="${P.indexOf(p)}"><summary>${UI.n(T.length, 'tune o canción', 'tunes y canciones')}</summary><ul class="l"></ul></details>` : ''}</section>`; }).join('') : '<p class="nota">Nadie coincide con esa búsqueda.</p>'; };
    pinta(); $('#gq').addEventListener('input', e => { G2.q = e.target.value; pinta(); });
    $('#gl').addEventListener('toggle', e => { const x = e.target.closest('details[data-p]'), u = x && $('ul', x); if (x && x.open && !u.firstChild) u.innerHTML = X.de.get(P[+x.dataset.p]).slice().sort((a, b) => a._o < b._o ? -1 : 1).map(o => `<li><a href="#t-${o.id}"><span class="nom">${esc(o.t)}</span><small>${esc(D.tipo(o.r))} · ${esc(D.corta(o))}</small></a></li>`).join(''); }, true);
  };
  root.Historia = H;
})(self);
