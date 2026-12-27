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
  H.citas = t => esc(t).replace(/\[CG\]/g, '<i class="fu">[General knowledge]</i>').replace(/\[((?:SITM|MII|MCN|GTS|OTA|300|CL|IS|BK|AL|BJ|PB|CD|KSS|RB|NHT|PC|MOF|JOA|JOF|WAL|DOV|LI|APP|HL|BE|FAM|EMI)\b[^\]]*)\]/g, '<i class="fu">[$1]</i>');
  const de = x => 'from ' + x;
  /* fuentes antiguas del catálogo de Fleischmann. Clase 1: melodía cotejada; 2: entrada a la que remite el catálogo; 3: solo coincide el título */
  const may = s => s.charAt(0).toUpperCase() + s.slice(1);
  const fuente = ([y, w, t, n, p, c, x]) => { x = x || {}; return `<li><b>${esc(y)}</b><span>${c === 1 ? `${/^Name unknown/.test(t) ? 'Untitled' : '“' + esc(t) + '”'}, in ${esc(w.replace(/\.$/, ''))}` : esc(may(w.replace(/\.$/, '')))}${x.a ? `, to the air of ${esc(x.a)}` : ''}.${c === 2 ? ` This is the entry the catalogue refers to${t ? '; its index calls it ' + esc(t) : ''}.` : c === 3 && t ? ` In the index: ${esc(t)}.` : ''}${x.i ? ` Taken ${esc(de(x.i))}.` : ''}${x.c ? ` The same entry later cites ${esc(x.c)}.` : ''} <i class="fu">[SITM no. ${n}${p ? ', p. ' + p : ''}]</i></span></li>`; };
  function crono(L) {
    const A = L.filter(e => e[5] !== 3), Q = A.length ? A : L, n = 5, ol = x => `<ol class="crono">${x.map(fuente).join('')}</ol>`;
    return [A.length ? `The earliest source given in Fleischmann's catalogue dates from <b>${esc(A[0][0])}</b>${A[0][5] === 2 ? ', by cross-reference' : ''}.` : `Fleischmann's index has this title in ${Q.length === 1 ? 'one source' : 'sources'} from <b>${Q.map(e => esc(e[0])).join('</b> and <b>')}</b>. Only the title matches: the melody could not be compared.`,
      ol(Q.slice(0, n)) , Q.length > n ? `<div><details class="x"><summary>${Q.length - n} more sources</summary>${ol(Q.slice(n))}</details></div>` : '', A.length ? '<p class="nota">' + (A.some(e => e[5] === 1) ? 'Entries with their own title and page have been compared with the score in Atril, by program and by eye. ' : '') + (A.some(e => e[5] === 2) ? 'The others come from cross-references: their music is in volume I, which has not been consulted.' : '') + '</p>' : ''];
  }
  const larsen = (L, o) => L.map(([t, , p, w]) => `Grey Larsen transcribes it${D.norm(t).replace(/^(the|an?) /, '') !== o._o ? ' as “' + esc(t) + '”' : ''}${w ? /^partly, /.test(w) ? ', partly ' + esc(de(w.slice(8))) : ', ' + esc(de(w)) : ''} <i class="fu">[300 p. ${p}]</i>.`);
  const CG = '<i class="fu">[General knowledge]</i>', cita = o => `<a href="#t-${o.id}" class="fu">[${esc(D.cita(o))}]</a>`, KP = k => `<i class="fu">[KSS p. ${esc(k.pg)}]</i>`;
  const N = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'], nota = p => (p < 60 ? 'low-string ' : p < 72 ? 'low ' : p < 84 ? 'middle ' : 'high ') + N[p % 12];
  const lista = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
  const TIPO = {
    reel: 'Reel: two broad beats per bar. The eighth notes roll along with weight on the 1st and the 5th, and the off-beat pushes.', jig: 'Jig: two beats of three eighth notes. The first has weight, the second is short and the third leads into the next.', 'slip jig': 'Slip jig: three beats of three eighth notes. It dances rather than runs: lean on the first and let the third breathe.',
    hornpipe: 'Hornpipe: swung eighth notes, long and short, with the three quarter notes at the end of each part planted firmly. Slower than a reel.', polka: 'Polka: two quarter notes per bar and the accent at the back, above all in Sliabh Luachra.', slide: 'Slide: four groups of three in two long steps. Think in phrases, not in eighth notes.',
    waltz: 'Waltz: a broad beat on 1 and the other two light. Long, slurred phrases.', march: 'March: a steady step. Best at a tempo you could walk to.', air: 'Air: unhurried and with a flexible pulse, like a song. Few ornaments, and long ones.', mazurka: 'Mazurka: three-four time with the weight shifted to the second or third beat.',
    song: 'Song: the voice leads. The accompaniment sits underneath, changes chord on the strong word and breathes where the singer breathes.',
    barndance: 'Barndance: like an easy-going hornpipe, four beats and plenty of swing.', strathspey: 'Strathspey: four beats and the Scots snap, a sixteenth note and a dotted eighth.', schottische: 'Schottische: a relative of the barndance, with four marked beats.', 'set dance': 'Set dance: music for fixed steps; the dancer sets the tempo and the parts are not all the same length.', fling: 'Fling: similar to the schottische, with marked dotted rhythms.', clog: 'Clog: a hornpipe for dancing in clogs, strongly dotted and at an easy pace.'
  };
  const MODO = { '': 'In a major key I, IV and V are enough; the relative minor darkens it.', mix: 'Mixolydian: the two chords that matter are I and VII, a tone below. No dominant seventh.', dor: 'Dorian: minor I and major VII do almost everything. The major IV brings light.', m: 'Minor: minor I, VII and VI. A major dominant sounds like different music: minor V or VII is better.' };
  /* compases de una vuelta: el final segundo ocupa el sitio del primero, no se suma */
  const compases = p => { let v = ''; return p.c.filter(c => { if (c.v) v = c.v; return !v || /(^|\D)1(\D|$)/.test(v); }).length; };
  /* lo que se puede leer en la propia partitura */
  H.analiza = function (o) {
    if (!o.abc) return null; const R = Abc.parse(D.abcCorto(o)), E = R.ev.filter(e => !e.rest), ps = E.flatMap(e => e.p), P = Acordes.partes(R), pc = [...new Set(ps.map(p => p % 12))], mn = Math.min(...ps), mx = Math.max(...ps); let sal = 0, may = 0;
    for (let i = 1; i < E.length; i++) { const d = Math.abs(Math.max(...E[i].p) - Math.max(...E[i - 1].p)); if (d >= 7) sal++; if (d > may) may = d; }
    const L = []; L.push(`${P.length} ${P.length === 1 ? 'part' : 'parts'}: ${P.map(p => p.l + ', ' + compases(p) + ' bars' + (p.x > 1 ? ', repeated' : '')).slice(0, 8).join('; ')}.`);
    L.push(`It goes from ${nota(mn)} to ${nota(mx)} and uses ${pc.length} different notes${pc.length === 5 ? ': it is pentatonic, very easy to ornament and vary' : pc.length === 6 ? ': one note of the scale is missing, and that gap allows chords with no third' : ''}.`);
    if (pc.includes(0) && pc.includes(1)) L.push('Both C natural and C# appear: watch which one is played where. On the whistle, C natural is oxxooo.'); if (pc.includes(5) && pc.includes(6)) L.push('It mixes F natural and F#.');
    L.push(o.wh ? 'It fits completely on a D whistle.' : mn < 62 ? 'It goes below low D: on a D whistle some notes have to change octave.' : mx > 83 ? 'It goes above high B: it has to be adapted for the whistle and for first position on the fiddle.' : 'It has a note that needs a half-hole on a D whistle.');
    if (mn >= 62 && mx <= 83) L.push('On the fiddle it is played in first position without using the G string.'); if (sal / E.length > 0.12) L.push(`It has many big leaps, of up to ${may} semitones: practise the string or octave changes separately.`); return { L, ni: o.ni };
  };
  /* el mismo título en otros sitios, en otra pestaña */
  /* título limpio para buscarlo fuera: sin paréntesis ni número de versión */
  H.titulo = o => o.t.replace(/\s*\([^)]*\)\s*$/, '').replace(/ #?\d+$/, '');
  H.busca = o => { const q = encodeURIComponent(H.titulo(o)); return `<div class="fila-b">${[['The Session', 'https://thesession.org/tunes/search?q=' + q], ['Tune Archive', 'https://tunearch.org/w/index.php?search=' + q], ['YouTube', 'https://www.youtube.com/results?search_query=' + q + '+irish+' + encodeURIComponent(o.r === 'otro' ? 'tune' : o.r)]].map(([n, u]) => `<a class="b mini" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${n}</a>`).join('')}</div>`; };
  H.NIVEL = ['', 'Beginner', 'Easy', 'Medium', 'Challenging', 'Advanced'];
  H.abre = async function (o) {
    const d = hoja(o.t, '<p class="nota">Opening…</p>'); d.classList.add('hist'); try { await H.cargar(); } catch (e) { d.cuerpo.innerHTML = '<p class="nota">The story could not be loaded. Check your connection.</p>'; return; }
    const f = D.familia(o), V = D.versiones(o), t = X.t[f] || {}, ks = (D.kss && D.kss[f]) || [], S = [], orig = X.o[f] || {}, tits = [...new Set(V.flatMap(v => [v.t, ...(v.alt || [])]))], todo = tits.join(' ; '), sec = (h, L) => { L = L.filter(Boolean); if (L.length) S.push(`<section><h3>${h}</h3>${L.map(x => /^<(ul|ol|div|p)/.test(x) ? x : `<p>${x}</p>`).join('')}</section>`); }, dud = t.d ? ' <i class="fu">Oral tradition or disputed fact.</i>' : '';
    if (o.no) sec('What it is about', [H.citas(o.no)]);
    /* título */
    const glo = X.g.filter(([r]) => r.test(o.t) || (!t.s && r.test(todo))).map(x => x[1]).slice(0, 3), otros = tits.filter(x => D.norm(x) !== D.norm(o.t)).map(x => x.replace(/\s*\((\d|[A-G]|alt.*?|Key.*?)\)$/i, '')).filter((x, i, a) => a.findIndex(y => D.norm(y) === D.norm(x)) === i && D.norm(x) !== D.norm(o.t));
    sec('What it means', [t.s ? esc(t.s) + ' ' + CG : glo.length ? glo.map(esc).join(' ') + ' ' + CG : '', otros.length ? 'In the books it also appears as ' + lista(otros.slice(0, 7).map(x => '“' + esc(x) + '”')) + '.' : '']);
    /* origen y autoría */
    const quien = D.autor, au = new Map(); for (const v of V) if (v.c && !/^tradi(cional|tional)$/i.test(v.c)) { const k = quien(v.c); if (!au.has(k)) au.set(k, []); au.get(k).push(v.cg ? CG : cita(v)); } for (const k of ks) for (const c of (k.c || []).map(quien)) { if (!au.has(c)) au.set(c, []); au.get(c).push(KP(k)); }
    const tra = V.filter(v => /^tradi(cional|tional)$/i.test(v.c || '')), or = [...new Set([...V.flatMap(v => v.b === 'ks' ? v.or || [] : []), ...ks.flatMap(k => k.o || [])])], oh = V.filter(v => /^p[hxp]$/.test(v.b) && v.or);
    const nl = new Set(V.filter(v => !/^(yo|co|ca)$/.test(v.b) && !D.FUENTES[v.b].su).map(v => v.b)).size;
    /* los libros de dominio público dan una fecha segura: el tune ya estaba impreso */
    const dp = V.map(v => [v, D.FUENTES[v.b].dp]).filter(x => x[1]).sort((a, b) => a[1][0] - b[1][0]).slice(0, 7).map(([v, F]) => `<li><b>${esc(F[1])}</b><span>“${esc(v.t)}”, in ${esc(F[2])}.${v.ap ? ` The book gives ${esc(v.ap)} as its source.` : ''} ${cita(v)}</span></li>`);
    sec('Where it comes from', [...(orig.o ? crono(orig.o) : []), dp.length ? `<ol class="crono">${dp.join('')}</ol>` : '', o.b === 'ca' && o.c ? esc(o.c) + ' ' + cita(o) + '.' : '', t.h ? esc(t.h) + ' ' + (t.w ? t.w.map(([n, u]) => `<a class="fu" href="${esc(u)}" target="_blank" rel="noopener noreferrer">[${esc(n)}]</a>`).join(' ') : CG) + dud : '', au.size && o.b !== 'ca' ? 'Composer according to the books: ' + [...au].map(([c, L]) => '<b>' + esc(c) + '</b> ' + [...new Set(L)].slice(0, 3).join(' ')).join('; ') + '.' : '', !au.size && !D.esCan(o) ? tra.length ? 'The books give it as traditional, with no known composer ' + tra.slice(0, 2).map(cita).join(' ') + '.' : nl ? `${nl === 1 ? 'One book in the project has it, with no author' : nl + ' books in the project have it and none names an author'}. That does not prove it is traditional.` : '' : au.size && tra.length ? 'Others give it as traditional ' + tra.slice(0, 2).map(cita).join(' ') + ': the attribution is not unanimous.' : '', or.length ? 'Origin noted by King Street Sessions: ' + lista(or.map(esc)) + '.' : '', oh.length ? 'Paul Hardy gives its origin as ' + oh.slice(0, 2).map(v => '“' + v.or.map(esc).join('; ') + '” ' + cita(v)).join(', ') + '.' : '']);
    /* primero quien sale por la fuente o la grabación; después quien nombra el título o la autoría */
    const liga = (orig.p || []).map(k => X.k.get(k)), per = [...liga, ...X.p.filter(p => p.r && !liga.includes(p) && (p.r.test(todo) || [...au.keys()].some(c => p.r.test(c))) && !((t.s || '') + (t.h || '')).includes(p.n.split(' ').pop()))]; sec('Who\'s who', per.slice(0, 6).map(p => `<b>${esc(p.n)}.</b> ${H.citas(p.t)}`));
    /* grabaciones y fuentes que citan los libros */
    const dis = ks.flatMap(k => (k.d || []).map(x => esc(x) + ' ' + KP(k))).concat(V.flatMap(v => (v.dis || []).map(x => esc(x) + ' ' + cita(v)))), src = V.filter(v => v.b === 'nh' && v.src).map(v => esc(v.src) + ' ' + cita(v)), li = V.filter(v => v.b === 'pc').map(v => 'Pete Cooper discusses it in Irish Fiddle Solos ' + cita(v) + '.');
    sec('Who plays it', [t.q ? esc(t.q) + ' ' + CG : '', dis.length ? 'Recordings cited by King Street Sessions: ' + dis.slice(0, 5).join('; ') + '.' : '', src.length ? 'Sources cited by the New Hampshire book: ' + src.slice(0, 4).join(' ') : '', ...larsen(orig.l || [], o), ...li]);
    if (!o.no) sec('What the books tell', (orig.m || []).map(H.citas));
    /* agrupación */
    const imp = Sugerir.impresos(o).slice(0, 4); if (!D.esCan(o)) sec('What it is grouped with', [t.g ? esc(t.g) + ' ' + CG : '', imp.length ? '<ul class="l">' + imp.map(x => `<li><a href="#set-${x.s.id}"><span class="nom">${x.T.map(q => esc(q.t)).join(' → ')}</span><small>[${esc(D.citaSet(x.s))}]</small></a></li>`).join('') + '</ul>' : '', { air: 'Airs are usually played on their own, or as the opening of a livelier set.', waltz: 'Waltzes are played singly or in pairs.', song: 'Songs stand alone, between one set and the next.', carol: 'Carols are linked by metre and key.', 'set dance': 'Set dances are played on their own, for the dance.', march: 'Marches go in pairs, or open a set of reels.' }[o.r] || `The usual thing is a set of two to four ${esc((D.PLURAL[o.r] || 'tunes').toLowerCase())}, each played two to four times.`, o.abc ? `<div class="fila-b">${boton('', 'varita', 'See pairings for this tune', { d: 'data-par' })}</div>` : '']);
    /* cómo tocarlo */
    const an = H.analiza(o), k = o.k && Abc.parseKey(o.k), te = D.marcas(o);
    sec('How to play it', [t.c ? esc(t.c) + ' <i class="fu">[Suggestion]</i>' : '', TIPO[o.r] && (o.r !== 'song' || o.abc || o.le) ? esc(TIPO[o.r]) + (o.bp ? ` Starting tempo: ${o.bp}, ${esc(D.pulso(o.m))} per minute. <i class="fu">[Suggestion]</i>` : ` From ${te[0]} for practice to ${te[1]} in a session, ${esc(D.pulso(o.m))} per minute.`) : '', k && MODO[k.mode] ? 'To accompany in ' + App.tono(o.k) + ': ' + esc(MODO[k.mode]) : '', an ? '<ul class="pts">' + an.L.map(x => `<li>${esc(x)}</li>`).join('') + (an.ni ? `<li>Estimated level: <b>${H.NIVEL[an.ni]}</b>, ${an.ni} out of 5, based on leaps, speed and notes outside the scale.</li>` : '') + `</ul><p><i class="fu">[Worked out from the score in ${esc(D.corta(o))}]</i></p>` : '']);
    S.push(`<section><h3>Keep looking</h3>${D.esCan(o) ? Canciones.enlaces(o) : H.busca(o)}</section>`);
    const usa = [...new Set([...S.join('').matchAll(/\[(SITM|MII|MCN|GTS|OTA|300|CL|IS|BK|AL|BJ|PB|MOF|JOA|JOF|WAL|DOV|LI|APP|HL|BE|FAM|EMI) ?/g)].map(m => m[1]))];
    d.cuerpo.innerHTML = S.join('') + (usa.length ? `<details class="x"><summary>Books cited</summary><ul class="pts">${usa.map(b => `<li><b>${b}</b>: ${esc(D.LIB[b][0])}</li>`).join('')}</ul></details>` : '') + `<p class="nota">These texts were written by a language model, Claude. What is marked [General knowledge] does not come from the project's books and has not been checked against them: take it as a starting point.</p>`;
    d.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) d.close(); if (e.target.closest('[data-par]')) { d.close(); App.tab = 'parejas'; if (App.o && App.o.id === o.id) App.ver(o.id); else location.hash = 't-' + o.id; } });
  };
  /* ---------- todas las personas ---------- */
  const G2 = { q: '' };
  H.gente = async function () {
    const Z = $('#ficha'); App.o = null; App.H = null; App.id = null; App.vistas = App.vistas.filter(v => v.fija); Z.scrollTop = 0; Z.innerHTML = '<div class="vacio"><p>Opening…</p></div>';
    try { await H.cargar(); } catch (e) { Z.innerHTML = '<div class="vacio"><h2>Could not be opened</h2><p>Check your connection and try again.</p></div>'; return; }
    if (location.hash !== '#gente') return;
    if (!X.de || X.n !== D.tunes.length) { X.n = D.tunes.length; X.de = new Map(X.p.map(p => [p, []])); for (const [f, ids] of D.fam) { const V = ids.map(i => D.id.get(i)).filter(v => v && v.b !== 'yo'); if (!V.length) continue; const s = V.flatMap(v => [v.t, ...(v.alt || []), v.c || '']).join(' ; '), k = (X.o[f] || {}).p || [], o = V.find(v => v.abc) || V[0]; for (const p of X.p) if ((p.k && k.includes(p.k)) || (p.r && p.r.test(s))) X.de.get(p).push(o); } }
    const P = X.p.slice().sort((a, b) => D.norm(a.n) < D.norm(b.n) ? -1 : 1);
    Z.innerHTML = `<div class="hoja hist"><h2>Who's who</h2><p class="alt">Musicians, harpers, collectors, publishers and lyricists who appear in the stories of the tunes and songs: ${P.length} people.</p><label class="sr" for="gq">Search people</label><input type="search" id="gq" autocomplete="off" placeholder="Search: harper, Kerry, Bunting…" value="${esc(G2.q)}" style="margin:14px 0 6px"><div id="gl"></div></div>`;
    const pinta = () => { const w = D.norm(G2.q).split(' ').filter(Boolean), L = P.filter(p => w.every(x => D.norm(p.n + ' ' + p.t).includes(x))); $('#gl').innerHTML = L.length ? L.map(p => { const T = X.de.get(p); return `<section class="per"><h3>${esc(p.n)}</h3><p>${H.citas(p.t)}</p>${T.length ? `<details class="x" data-p="${P.indexOf(p)}"><summary>${UI.n(T.length, 'tune or song', 'tunes and songs')}</summary><ul class="l"></ul></details>` : ''}</section>`; }).join('') : '<p class="nota">Nobody matches that search.</p>'; };
    pinta(); $('#gq').addEventListener('input', e => { G2.q = e.target.value; pinta(); });
    $('#gl').addEventListener('toggle', e => { const x = e.target.closest('details[data-p]'), u = x && $('ul', x); if (x && x.open && !u.firstChild) u.innerHTML = X.de.get(P[+x.dataset.p]).slice().sort((a, b) => a._o < b._o ? -1 : 1).map(o => `<li><a href="#t-${o.id}"><span class="nom">${esc(o.t)}</span><small>${esc(D.tipo(o.r))} · ${esc(D.corta(o))}</small></a></li>`).join(''); }, true);
  };
  root.Historia = H;
})(self);
