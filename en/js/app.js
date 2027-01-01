/* Aplicación: rutas, biblioteca y ficha de cada tune. */
(function (root) {
  'use strict';
  const { $, $$, esc, ic, boton, icono, aviso, hoja } = UI, D = Datos, G = Guardar, S = Sonido, P = Partitura;
  const App = { sec: 'tunes', id: null, o: null, tr: 0, H: null, tab: 'partitura', filtro: { q: '', tipos: new Set(), tonos: new Set(), fuentes: new Set(), marcas: new Set(), niveles: new Set(), paises: new Set(), siglos: new Set(), orden: '', agrupar: true, notas: false }, vistas: [], secciones: {} };
  const F = App.filtro, pref = () => G.prefs;
  /* de entrada, primero los tunes que están en más libros: son los que más se tocan; con un toque, de la A a la Z */
  const ORD = () => pref().orden || 'titulo';
  const nomK = k => P.nombre(k, false);
  App.tono = k => esc(D.tono(k).replace(/([A-G])b/, '$1♭').replace('#', '♯'));

  /* ---------- lista de tunes ---------- */
  const CHIPS = ['reel', 'jig', 'slip jig', 'hornpipe', 'polka', 'slide', 'waltz', 'march', 'air', 'mazurka', 'schottische', 'strathspey', 'two-step', 'barndance', 'fling', 'clog', 'set dance', 'dance', 'polska', 'muiñeira', 'carol', 'song', 'otro'];
  /* los tunes ingleses tienen la misma lista, en su apartado: F.ing dice cuál se ve */
  const enTunes = () => App.sec === 'tunes' || App.sec === 'ingleses', losDe = () => F.ing ? D.ingleses : D.tunes;
  let filas = [], vistos = 0, vigia = null, dibujados = new Map();
  function listaTunes() {
    if (!F.orden) F.orden = ORD();
    const L = $('#lista'); const n = nActivos(); F.ing = App.sec === 'ingleses';
    L.innerHTML = `<div class="busca"><div class="campo">${ic('lupa')}<label class="sr" for="q">Search</label><input id="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${F.notas ? 'Notes: G3 GBd edB' : 'Title, composer or set'}" value="${esc(F.q)}"></div>
<button type="button" class="b" data-a="notas" aria-pressed="${F.notas}" aria-label="Search by notes" title="Search by notes">${ic('nota')}</button><button type="button" class="b" data-a="filtros" aria-label="Filters${n ? ': ' + n + ' on' : ''}">${ic('filtro')}<b>${n || ''}</b></button></div>
<nav class="colec" aria-label="Collection"><a href="#tunes"${F.ing ? '' : ' aria-current="true"'}>Celtic</a><a href="#ingleses"${F.ing ? ' aria-current="true"' : ''}>English</a></nav>
<div class="casillas" id="ctipos" role="group" aria-label="Type of tune"></div><div class="cuenta"><span id="cuantos" role="status"></span><button type="button" data-a="az" aria-label="${F.orden === 'titulo' ? 'Common, sort with the most common first' : 'A-Z, sort by title'}">${F.orden === 'titulo' ? 'Common' : 'A-Z'}</button><button type="button" data-a="incipits">${pref().sininc ? 'Show bars' : 'Compact list'}</button></div><ul id="tl"></ul><div class="mas" id="mas"></div>`;
    L.classList.toggle('sininc', !!pref().sininc);
    if (F.ing && !D.conIngleses) {
      /* el aviso va donde irá la lista, y los tipos guardan su sitio: así nada baja al llegar los datos */
      $('#mas').hidden = true; $('#tl').innerHTML = '<li class="vacio"><p>Loading the English tunes…</p></li>';
      const ya = () => { if (App.sec === 'ingleses' && $('#ctipos')) { $('#mas').hidden = false; pintaChips(); buscaYpinta(); } };
      D.cargarIngleses().then(ya, () => { if (App.sec === 'ingleses' && $('#mas')) { $('#tl').textContent = ''; $('#mas').hidden = false; $('#mas').innerHTML = `<div class="vacio"><p>The English tunes have not arrived. Check your connection.</p>${boton('otravez', '', 'Try again')}</div>`; } });
    } else { pintaChips(); buscaYpinta(); }
    $('#q').addEventListener('input', e => { F.q = e.target.value; clearTimeout(App.tq); App.tq = setTimeout(() => { if (!F.ing || D.conIngleses) buscaYpinta(); }, 140); });
  }
  const nActivos = () => F.tonos.size + F.fuentes.size + F.marcas.size + F.niveles.size + F.paises.size + F.siglos.size + (F.orden !== ORD() ? 1 : 0) + (F.agrupar ? 0 : 1);
  /* mientras llega el resto de la biblioteca se enseñan las cuentas finales, que vienen con la página */
  const dePrevia = () => !F.ing && !D.completo && App.previa && F.marcas.has('abc') === !!App.previa.abc ? App.previa : null;
  /* por orden alfabético, los primeros de la biblioteca entera vienen apuntados en la página: así la lista no cambia mientras llega el resto */
  const enOrden = () => !F.ing && !F.q.trim() && !F.tipos.size && F.orden === 'titulo' && ORD() === 'titulo' && F.agrupar && !F.tonos.size && !F.fuentes.size && !F.niveles.size && !F.paises.size && !F.siglos.size && !F.notas && [...F.marcas].every(x => x === 'abc');
  const deAZ = () => { const p = enOrden() && dePrevia(); if (!p || !p.az || !p.az.every(([i]) => D.id.has(i)) || G.tunes.size) return null; return p.az.map(([i, n]) => { const o = D.id.get(i); return { f: D.familia(o), rep: o, p: 0, n }; }); };
  function pintaChips() {
    const pv = dePrevia();
    const v = {}, c = {}; for (const o of losDe()) if (o.abc0 || o.abc || !F.marcas.has('abc')) (v[o.r] = v[o.r] || new Set()).add(D.familia(o)); for (const r in v) c[r] = v[r].size; if (pv) Object.assign(c, pv.t); /* tunes distintos de cada tipo */
    UI.casillas($('#ctipos'), [{ t: 'All', on: !F.tipos.size, d: 'data-a="tipo" data-v=""' }].concat(CHIPS.filter(t => c[t] || F.tipos.has(t)).map(t => ({ t: D.PLURAL[t], n: c[t] || 0, on: F.tipos.has(t), d: `data-a="tipo" data-v="${t}"` }))), 'tipos', 'More types');
  }
  async function buscaYpinta() {
    if (F.notas && F.q.trim()) {
      const R = Abc.parse('X:1\nM:none\nL:1/8\nK:C\n' + F.q.replace(/[^A-Ga-gz,'^_=\d/|() ]/g, '') + '\n'), ps = R.ev.filter(e => !e.rest).map(e => Math.max(...e.p));
      if (ps.length < 5) { filas = []; pintaFilas('Type at least 5 notes in ABC. Key and rhythm do not matter.'); return; }
      if (!D[F.ing ? 'melodiasIng' : 'melodias']) { $('#cuantos').textContent = 'Getting the melodies ready…'; await D.prepararMelodias(x => { const c = $('#cuantos'); if (c) c.textContent = 'Getting the melodies ready… ' + Math.round(x * 100) + ' %'; }, F.ing); if (!F.notas) return; }
      filas = D.porNotas(ps, F.ing).filter(r => !F.tipos.size || F.tipos.has(r.rep.r)); pintaFilas(filas.length ? '' : 'No melody contains those notes. Try fewer, or a different fragment.');
    } else { filas = deAZ() || D.buscar(Object.assign({ estado: G.marcas }, F)); pintaFilas(''); }
  }
  function pintaFilas(msg) {
    const ul = $('#tl'); if (!ul) return; if (vigia) vigia.disconnect(); vigia = null; vistos = 0; dibujados = new Map($$('.inc', ul).filter(n => n.firstChild).map(n => [n.dataset.inc, n])); ul.textContent = '';
    const nt = filas.length, pv = !F.q.trim() && !F.tipos.size && F.orden === 'titulo' && ORD() === 'titulo' && F.agrupar && nActivos() === (F.marcas.has('abc') ? 1 : 0) ? dePrevia() : null;
    $('#cuantos').textContent = msg ? '' : F.notas && F.q.trim() ? UI.n(nt, 'match', 'matches') : F.agrupar ? UI.n(pv ? pv.n : nt, 'tune', 'tunes') + (!F.ing && !D.completo && !pv ? ', and more on the way' : F.orden === 'libros' && nt > 1 && !F.q.trim() ? ', most common first' : F.orden === 'titulo' && nt > 1 && !F.q.trim() ? ', in alphabetical order' : '') : UI.n(nt, 'version', 'versions');
    /* con «Con partitura» puesto, lo que solo está en el índice también se ofrece */
    const ind = !msg && !F.notas && F.marcas.has('abc') && (F.q.trim() || !nt) ? D.buscar(Object.assign({ estado: G.marcas }, F, { marcas: new Set([...F.marcas].filter(x => x !== 'abc')) })).length - nt : 0, bi = ind > 0 ? `<div class="fila-b" style="justify-content:center">${boton('verindice', 'libro', nt ? 'And ' + UI.n(ind, 'more in the index', 'more in the index') : 'Show ' + UI.n(ind, 'entry', 'entries') + ' in the index')}</div>` : '';
    if (!filas.length && bi) { $('#mas').innerHTML = `<div class="vacio"><p>There is no score under that name, but it is in the index of the books.</p>${bi}</div>`; return; }
    App.indice = bi;
    const otra = !msg && !F.notas && F.q.trim() ? `<div class="fila-b" style="justify-content:center"><a class="b" href="#${F.ing ? 'tunes' : 'ingleses'}">${F.ing ? 'Look among the Celtic tunes' : 'Look among the English tunes'}</a></div>` : ''; App.indice = bi + otra;
    if (!filas.length) { $('#mas').innerHTML = `<div class="vacio"><p>${esc(msg || 'No tunes match those filters.')}</p>${otra}${!msg && (nActivos() || F.tipos.size || F.q) ? boton('limpiar', '', 'Clear filters') : ''}</div>`; return; }
    masFilas(); $('#lista').scrollTop = 0;
  }
  /* el tune sale en la búsqueda por el nombre de un set que lo contiene */
  const enCual = o => { const w = D.norm(F.q).split(' '), s = (D.enSets.get(o.id) || []).map(([i]) => D.setId.get(i)).find(s => w.every(x => D.norm(s.n).includes(x))); return s ? ' · in “' + esc(s.n) + '”' : ''; };
  const corta = o => o.b === 'cd' ? 'CD p. ' + o.pg : o.b === 'ca' ? D.corta(o) : D.cita(o);
  App.filaTune = function (r) {
    const o = r.rep, fav = G.marcas.fav[r.f], est = G.marcas.est[r.f];
    return `<li class="t" data-id="${o.id}"${App.o && D.familia(App.o) === r.f ? ' aria-current="true"' : ''}><a href="#t-${o.id}"><span class="nom">${esc(o.t)}</span>${(o.abc0 || o.abc) ? `<span class="inc" data-inc="${o.id}"></span>` : ''}<span class="meta"><b>${esc(D.tipo(o.r))}</b>${o.k ? ' · ' + App.tono(o.k) : ''} · ${esc(corta(o))}${r.n > 1 ? ' · ' + r.n + ' versions' : ''}${!(o.abc0 || o.abc) ? ' · ' + (o.le ? 'lyrics and chords' : o.g || o.nc ? 'chords only' : 'index only') : ''}${est ? ' · ' + (est === 2 ? 'I know it' : 'learning') : ''}${r.err ? ' · with ' + UI.n(r.err, 'different note', 'different notes') : ''}${r.p === 0.3 ? enCual(o) : ''}</span></a><button type="button" class="ic" data-a="fav" data-f="${esc(r.f)}" aria-pressed="${!!fav}" aria-label="Favourite: ${esc(o.t)}">${ic('estrella', 'est')}</button></li>`;
  };
  function masFilas() {
    const ul = $('#tl'), L = filas.slice(vistos, vistos + 60); ul.insertAdjacentHTML('beforeend', L.map(App.filaTune).join('')); vistos += L.length;
    /* lo que ya estaba dibujado se aprovecha: ni parpadea ni se vuelve a calcular */
    if (dibujados.size) for (const n of $$('.inc', ul)) { const v = !n.firstChild && dibujados.get(n.dataset.inc); if (v) { n.append(...v.childNodes); n.style.cssText = v.style.cssText; } }
    if (!pref().sininc) P.vigila($$('.inc', ul).filter(n => !n.firstChild));
    const m = $('#mas'); m.innerHTML = vistos < filas.length ? boton('masfilas', '', 'Show more (' + (filas.length - vistos) + ')') : App.indice || '';
    if (vistos < filas.length && vistos < 300) { const o = vigia = new IntersectionObserver(x => { if (x.some(q => q.isIntersecting)) { o.disconnect(); if (o === vigia && m.isConnected && $('#mas') === m) masFilas(); } }, { root: $('#lista'), rootMargin: '600px' }); o.observe(m); }
  }
  App.refrescaLista = () => { if (enTunes() && (!F.ing || D.conIngleses) && $('#tl')) { const y = $('#lista').scrollTop, v = vistos; filas = F.notas && F.q.trim() ? filas : deAZ() || D.buscar(Object.assign({ estado: G.marcas }, F)); pintaFilas(''); while (vistos < v && vistos < filas.length) masFilas(); $('#lista').scrollTop = y; } };

  function hojaFiltros() {
    const cu = (k, v) => losDe().reduce((n, o) => n + (o[k] === v ? 1 : 0), 0), tonos = {}; for (const o of losDe()) if (o.k) tonos[o.k] = (tonos[o.k] || 0) + 1;
    /* procedencia y siglo cuentan tunes, no versiones */
    const porTune = de => { const m = {}; for (const o of losDe()) if (o.b !== 'ca' && (o.abc0 || o.abc || !F.marcas.has('abc'))) for (const v of de(o)) (m[v] = m[v] || new Set()).add(D.familia(o)); for (const v in m) m[v] = m[v].size; return m; };
    const chip = (c, v, t, n) => `<button type="button" class="chip" data-c="${c}" data-v="${esc(v)}" aria-pressed="${F[c].has(v)}">${t}${n !== undefined ? ` <small>${n}</small>` : ''}</button>`;
    /* de cada criterio se ven las cinco primeras opciones, por orden de peso; el resto, tras «…». Las marcadas se ven siempre */
    const abiertos = new Set(), grupo = (c, L) => {
      const ab = abiertos.has(c), V = ab || L.length <= 5 ? L : L.slice(0, 5).concat(L.slice(5).filter(x => F[c].has(x[0])));
      return `<div class="chips w">${V.map(x => chip(c, ...x)).join('')}${L.length > 5 ? `<button type="button" class="chip puntos" data-mas="${c}" aria-expanded="${ab}" aria-label="${ab ? 'Fewer' : 'Show all options'}">${ab ? 'Fewer' : '…'}</button>` : ''}</div>`;
    };
    const d = hoja('Filters', '', () => { listaTunes(); });
    const pinta = () => {
      const pa = porTune(o => D.paises(o)), si = porTune(o => [D.siglo(o)]);
      d.cuerpo.innerHTML = `<h3>Key</h3>${grupo('tonos', Object.entries(tonos).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, App.tono(k), n]))}
<h3>Book</h3>${grupo('fuentes', D.ORDEN.map(b => [b, esc(D.FUENTES[b].n), cu('b', b)]).filter(x => x[2]).sort((a, b) => b[2] - a[2]))}
<h3>Origin</h3>${D.completo ? `${grupo('paises', Object.keys(D.PAISES).filter(k => pa[k] || F.paises.has(k)).sort((a, b) => (a === 'x') - (b === 'x') || pa[b] - pa[a]).map(k => [k, D.PAISES[k], pa[k] || 0]))}<p class="nota">What a book notes or, if none does, the country of the national collection that has it. It does not prove where the tune was born.</p>` : '<p class="nota">Still loading…</p>'}
<h3>Century</h3>${D.completo ? `${grupo('siglos', ['17', '18', '19', '20', '21', '0'].filter(k => si[k] || F.siglos.has(k)).map(k => [k, D.SIGLOS[k], si[k] || 0]))}<p class="nota">That of the earliest dated record known here, which is not the date of composition.</p>` : '<p class="nota">Still loading…</p>'}
<h3>Estimated level</h3>${grupo('niveles', [1, 2, 3, 4, 5].map(n => [String(n), esc(Historia.NIVEL[n]), cu('ni', n)]))}
<h3>Only those that…</h3>${grupo('marcas', [['abc', 'Have a score'], ['acordes', 'Have chords'], ['comunes', 'Are in 3 books or more'], ['whistle', 'Fit a D whistle or pipes'], ['fav', 'Are favourites'], ['aprendo', 'I am learning'], ['se', 'I know'], ['avisos', 'Have reading notes']])}
<h3>Order</h3><select id="forden" aria-label="Order">${[['titulo', 'By title'], ['libros', 'Those in most books first'], ['tipo', 'By type'], ['tono', 'By key'], ['pagina', 'By book and page']].map(([v, t]) => `<option value="${v}"${F.orden === v ? ' selected' : ''}>${t}</option>`).join('')}</select>
<label class="chk"><input type="checkbox" id="fagr"${F.agrupar ? ' checked' : ''}> One row per tune, with its versions inside</label>
<div class="fila-b">${`<button type="button" class="b p" data-cierra>See ${D.buscar(Object.assign({ estado: G.marcas }, F)).length} results</button>`}<button type="button" class="b" id="flimpia">Clear filters</button><button type="button" class="b" id="fcsv">${ic('baja')}List as CSV</button></div>`;
    }; pinta();
    d.addEventListener('click', e => { const b = e.target.closest('[data-c]'), m = e.target.closest('[data-mas]'), y = d.scrollTop; if (b) { const s = F[b.dataset.c]; s.has(b.dataset.v) ? s.delete(b.dataset.v) : s.add(b.dataset.v); pinta(); d.scrollTop = y; } if (m) { const c = m.dataset.mas; abiertos.has(c) ? abiertos.delete(c) : abiertos.add(c); pinta(); d.scrollTop = y; const f = d.querySelector(`[data-mas="${c}"]`); if (f) f.focus({ preventScroll: true }); } if (e.target.closest('#flimpia')) { limpia(); pinta(); } if (e.target.closest('#fcsv')) bajaCsv(); });
    d.addEventListener('change', e => { if (e.target.id === 'forden') F.orden = e.target.value; if (e.target.id === 'fagr') F.agrupar = e.target.checked; pinta(); });
  }
  /* lista para hoja de cálculo, con las columnas fijas del proyecto */
  function bajaCsv() {
    const q = x => { x = String(x === undefined || x === null ? '' : x); if (/^[=+@-]/.test(x)) x = "'" + x; return /[,"\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
    const L = D.buscar(Object.assign({ estado: G.marcas }, F)).map(r => { const o = r.rep; return [o.t, D.tipo(o.r), o.m || '', D.tono(o.k), o.b === 'yo' ? 'My own version' : o.b === 's' ? 'Irish Session Tunes, Session ' + o.vol : D.FUENTES[o.b].n, o.pg || '', (D.enSets.get(o.id) || []).map(([i]) => D.setId.get(i).n).join(', '), G.marcas.nota[D.familia(o)] || ''].map(q).join(','); });
    UI.baja('tunes.csv', '\uFEFF' + ['Title,Type,Time signature,Key,Source,Page,Set,Notes', ...L].join('\r\n') + '\r\n');
  }
  const deCero = () => { limpia(); if (root.ATRIL && root.ATRIL.publica) F.marcas.add('abc'); };
  /* lo que se escribe en el buscador de la portada se busca en la lista. En pantalla ancha se puede seguir escribiendo allí; en el móvil no, para que el teclado no tape lo encontrado */
  App.busca = q => { deCero(); F.q = q; App.sec = ''; addEventListener('hashchange', () => { if (ancho()) $('#q').focus(); }, { once: true }); location.hash = 'tunes'; };
  const limpia = () => { F.q = ''; F.orden = ORD(); F.agrupar = true; F.notas = false; for (const k of ['tipos', 'tonos', 'fuentes', 'marcas', 'niveles', 'paises', 'siglos']) F[k].clear(); };

  /* ---------- ficha ---------- */
  App.textoDe = o => D.abcCorto(o);
  App.ver = function (id) {
    const o = D.id.get(id), Z = $('#ficha'); App.vistas = App.vistas.filter(v => v.fija);
    /* puede ser uno de los ingleses, que no se cargan de entrada */
    if (!o && D.completo && !D.conIngleses && /^(bf|vm)\d/.test(id)) { Z.innerHTML = '<div class="vacio"><p>Opening…</p></div>'; const h = location.hash, ve = () => { if (location.hash === h) App.ver(id); }; D.cargarIngleses().then(ve, () => { if (location.hash === h) Z.innerHTML = '<div class="vacio"><p>This tune has not arrived. Check your connection and open it again.</p></div>'; }); return; }
    if (!o && !D.completo) { App.espera = true; Z.innerHTML = '<div class="vacio"><p>Opening…</p></div>'; return; }
    if (!o) { Z.innerHTML = `<div class="vacio"><h2>That tune is not here</h2><p>It may be a version of your own that you have deleted.</p><a class="b" href="#tunes">See all tunes</a></div>`; return; }
    const can = D.esCan(o), otro = !App.o || App.o.id !== id; if (otro) { App.tr = App.trPend || 0; App.trPend = 0; App.pon = null; const cam = !App.o || D.familia(App.o) !== D.familia(o);
      /* una ficha sin partitura abre en Acordes, pero el tune siguiente vuelve a la pestaña de antes */
      if (can) { /* las canciones recuerdan su propia pestaña */ if (!App.enCan) App.tabT = App.forz || App.tab; App.forz = ''; App.tab = App.tabC || 'cancion'; } else if (App.enCan) App.tab = App.tabT || 'partitura'; App.enCan = can;
      if (can) { /* nada más que hacer */ } else if (!o.abc) { if (!App.forz && App.tab !== 'acordes' && App.tab !== 'versiones') App.forz = App.tab; if (cam) App.tab = 'acordes'; } else { if (App.forz) App.tab = App.forz; App.forz = ''; if (cam && App.tab === 'abc') App.tab = 'partitura'; } }
    if (!can && !o.abc && App.tab !== 'versiones') App.tab = 'acordes'; App.o = o; App.id = id;
    const V = D.versiones(o), f = D.familia(o), fav = G.marcas.fav[f], est = G.marcas.est[f] || 0;
    const alt = (o.alt || []).filter(a => !o.t.includes(a)); const T = can ? [...(Canciones.letraDe(o) || o.abc ? [['cancion', 'Song']] : []), ...(o.abc ? [['acordes', 'Chords']] : o.le && D.conAc(o) ? [['acordes', 'Chords']] : []), ...(o.b === 'ca' ? [['ficha', 'Info']] : [['versiones', 'Versions']]), ...(o.abc ? [['abc', 'ABC']] : [])] : o.abc ? [['partitura', 'Score'], ['acordes', 'Chords'], ['parejas', 'Pairings'], ['versiones', 'Versions'], ['abc', 'ABC']] : [['acordes', o.g || o.nc ? 'Chords' : 'Info'], ['versiones', 'Versions']]; if (can && !T.some(x => x[0] === App.tab)) App.tab = T[0][0];
    const LE = can ? [] : D.letra.get(f) || [];
    Z.innerHTML = `<div class="hoja"><h2>${esc(o.t)}</h2><div class="subl"><p class="sub">${esc(D.tipo(o.r))}${o.m ? ' · ' + esc(o.m) : ''}<span id="stono"></span>${o.tp ? ' · <span class="nob">quarter = ' + o.tp + '</span>' : ''}</p>${root.Compartir ? icono('pasa', 'comparte', can ? 'Share this song' : 'Share this tune') : ''}${icono('fav', 'estrella', 'Favourite', `data-f="${esc(f)}" aria-pressed="${!!fav}"`).replace('class="i"', 'class="i est"')}${icono('estado', est === 2 ? 'hecho' : est === 1 ? 'libro' : 'marca', est === 2 ? 'I know it' : est === 1 ? 'Learning' : 'Mark as learning', `data-f="${esc(f)}"`)}</div>
<p class="alt">${alt.length ? 'Also: ' + esc(alt.join('; ')) + '. ' : ''}${o.c ? esc(o.c) + '. ' : ''}${o.v && o.b !== 'yo' ? esc(o.v) + '. ' : ''}<b>[${esc(D.cita(o))}]</b></p>
${V.length > 1 || LE.length ? `<div class="vers" role="group" aria-label="Versions of this tune">${V.map(v => { const s = v.id === o.id ? null : D.parecido(o, v); return `<a class="chip" href="#t-${v.id}"${v.id === o.id ? ' aria-current="true"' : ''}>${v.b === 'yo' ? D.ajena(v) ? 'Version you were sent' : 'My version' : v.b === 'co' ? 'Concert' : v.b === 'ca' ? 'Song' : esc(D.clave(v)) + (v.pg ? ' ' + esc(v.pg) : '')}${v.k ? ' <small>' + esc(nomK(v.k)) + (s === 100 ? ' · identical' : s ? ' · ' + s + ' %' : '') + '</small>' : ''}${D.esComun(v) ? '<small class="comun">most common</small>' : ''}</a>`; }).join('')}${LE.map(i => D.id.get(i)).map(v => `<a class="chip" href="#t-${v.id}">${ic('letra')}Song${LE.length > 1 || D.norm(v.t) !== D.norm(o.t) ? ': ' + esc(v.t) : ''}</a>`).join('')}</div>` : ''}
<div class="fila-b acc">${o.abc || o.g || o.nc ? boton('toca', 'play', o.abc ? 'Play' : 'Chords', { c: 'p' }) : ''}${o.abc || o.g ? boton('aset', 'mas', '<span class="largo">Add to a set</span><span class="corto">Set</span>', { d: 'aria-label="Add to a set"' }) : ''}${!can && !o.abc && V.some(v => v.abc) ? (v => `<a class="b p" href="#t-${v.id}">${ic('nota')}Score in ${esc(v.b === 'yo' ? D.ajena(v) ? 'the version you were sent' : 'my version' : D.corta(v))}</a>`)(V.find(v => v.abc)) : ''}${can && !o.abc && o.mel ? (v => v ? `<a class="b p" href="#t-${v.id}">${ic('nota')}Score of the melody</a>` : '')(o.mel.map(i => D.id.get(i)).find(v => v && v.abc)) : ''}${!o.abc && o.g ? boton('historia', 'libro', '<span class="largo">Story</span>', { d: 'aria-label="Story" title="Story"' }) : boton('historia', 'libro', 'Story')}${!o.abc && o.g ? boton('descarga', 'baja', '<span class="largo">Download</span>', { d: 'aria-label="Download as PDF or MIDI" title="Download"' }) : ''}${App.legibles(o).length ? `${boton('atriltune', 'atril', '<span class="largo">Open on the stand</span><span class="corto">Stand</span>', { d: 'aria-label="Open on the stand"' })}${boton('atriltune', 'plena', 'Full screen', { d: 'data-p="1"' })}` : ''}</div>
${o.abc ? Mezcla.fichas(o.r) : ''}<div class="tabs scroll" role="tablist" aria-label="Sections of this page">${T.map(([k, t]) => `<button type="button" role="tab" id="tab-${k}" aria-controls="tabc" data-a="tab" data-v="${k}" aria-selected="${App.tab === k}" tabindex="${App.tab === k ? 0 : -1}">${t}</button>`).join('')}</div><div id="tabc" role="tabpanel" aria-labelledby="tab-${App.tab}"></div></div>`;
    if (otro) Z.scrollTop = 0; UI.tira($('.vers', Z)); pintaTono(); pintaTab(); if (!S.sonando) cargaEnRep(); marcaActual();
  };
  /* lo que se puede poner en el atril: todas las versiones que se leen, en su orden */
  App.legibles = o => D.versiones(o).filter(v => v.abc || v.g || Canciones.letraDe(v));
  App.abreAtril = plena => { const o = App.o, V = App.legibles(o); if (!V.length) return aviso('There is nothing to put on the music stand.'); Atril.abre(o.t, V.map(v => Object.assign({ id: v.id, t: v.t, r: v.r, m: v.m, x: 1, tr: 0, abc: null }, App.itemDe(v, 1, null, v === o ? App.tr : 0) || {})), 't-' + o.id, { vers: true, i: Math.max(0, V.indexOf(o)), plena }); };
  const marcaActual = () => { const f = App.o && D.familia(App.o); for (const li of $$('#tl .t, #cl .t')) { const o = D.id.get(li.dataset.id); if (o && D.familia(o) === f) li.setAttribute('aria-current', 'true'); else li.removeAttribute('aria-current'); } };
  App.abcActual = () => { const o = App.o; let t = o.abc ? D.abcCorto(o) : o.g ? Acordes.abcDeRejilla(o.g, o.m, o.k) : o.nc ? Acordes.abcDeRejilla(D.rejillas[o.nc[0]].g, D.rejillas[o.nc[0]].m || '4/4', 'C') : ''; return App.tr ? Abc.transpose(t, App.tr) : t; };
  function pintaTono() { const e = $('#stono'); if (!e) return; const o = App.o; if (!o.k) { e.textContent = ''; return; } const k = App.tr ? Abc.keyName(Abc.newKey(Abc.parseKey(o.k), App.tr)) : o.k; e.innerHTML = ' · ' + App.tono(k) + (o.ki ? ` <span class="inf">${o.ki === 3 ? 'mode as in other books' : o.ki === 2 ? 'mode uncertain' : 'mode inferred'}</span>` : '') + (App.tr ? ` <span class="inf">(original: ${App.tono(o.k)})</span>` : ''); }
  App.tabPartitura = c => tabPartitura(c); App.pintaTab = () => pintaTab();
  function pintaTab() { const c = $('#tabc'); if (!c) return; Canciones.para(); App.H = null; App.digi = null; App.vistas = App.vistas.filter(v => v.fija); ({ partitura: tabPartitura, acordes: tabAcordes, parejas: Parejas.pinta, versiones: tabVersiones, abc: tabAbc, cancion: Canciones.tabCancion, ficha: Canciones.tabFicha }[App.tab] || tabPartitura)(c); }

  function tabPartitura(c) {
    const o = App.o, z = pref().zoom || 1, can = D.esCan(o);
    c.innerHTML = `<div class="barra fila-b"><div class="grupo" role="group" aria-label="Transpose">${icono('tr', 'menos', 'Down a semitone', 'data-v="-1"')}<output id="otr">${App.tr ? (App.tr > 0 ? '+' : '−') + Math.abs(App.tr) : 'Key'}</output>${icono('tr', 'mas', 'Up a semitone', 'data-v="1"')}</div>
<div class="grupo" role="group" aria-label="Size">${icono('zoom', 'chica', 'Smaller', 'data-v="-1"')}${icono('zoom', 'grande', 'Larger', 'data-v="1"')}</div>${boton('descarga', 'baja', '<span class="largo">Download</span>', { c: 'mini', d: 'aria-label="Download or print: PDF, ABC, MIDI and MusicXML" title="Download or print"' })}${boton('edita', 'lapiz', '<span class="largo">Edit</span>', { c: 'mini', d: 'aria-label="Edit the ABC" title="Edit the ABC"' })}
${can ? '' : `<button type="button" class="b mini" data-a="veracordes" aria-pressed="${pref().sinac !== true}">Chords</button>`}<button type="button" class="b mini" data-a="v2" aria-pressed="${!!v2p().on}" title="Add a computed second voice">Second voice</button><button type="button" class="b mini" data-a="letras" aria-pressed="${!!pref().letras}" title="Show the name of each note">Notes</button>${o.sy ? '' : `<button type="button" class="b mini" data-a="tablat" aria-pressed="${!!pref().tab}" title="Frets for mandolin, fiddle or tenor banjo in GDAE">Tablature</button>`}${o.sy && !can ? `<button type="button" class="b mini" data-a="verletra" aria-pressed="${pref().sinlet !== true}" title="Show the lyrics under the notes">Lyrics</button>` : ''}${App.pon ? '<button type="button" class="b mini" data-a="poner" aria-pressed="true">Add chords</button>' : ''}<select id="dsel" class="mini" aria-label="Show the fingering">${[['', 'Fingering'], ...Object.entries(Digitos.INST)].map(([k, n]) => `<option value="${k}"${(pref().digi || '') === k ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></div>
<div class="v2caja" data-r="${esc(o.r)}">${v2on() ? App.v2html(o.r) : ''}</div><div class="papel" id="papel"></div><div id="ponc"></div><div id="digi"></div>${avisosDe(o)}${(o.x || []).map((x, i) => `<details class="x" data-x="${i}"><summary>${esc(x.h ? 'Variation: ' + x.h : 'Variation')}</summary><div class="papel"></div></details>`).join('')}${can ? '' : otras(o)}`;
    dibuja(); pintaDigi(); vigilaOtras(c);
    for (const d of $$('details.x', c)) d.addEventListener('toggle', () => { const p = $('.papel', d); if (d.open && !p.firstChild) { const x = o.x[+d.dataset.x], m = /^\[K:([^\]]+)\]/.exec(x.abc); let t = `X:1\nM:${o.m}\nL:${o.l || '1/8'}\nK:${m ? m[1] : o.k}\n${m ? x.abc.slice(m[0].length) : x.abc}\n`; if (App.tr) t = Abc.transpose(t, App.tr); P.dibuja(p, t, { ancho: p.clientWidth - 6, zoom: z * 0.9, latino: pref().latino }); } });
  }
  /* las demás versiones con partitura, una debajo de otra y en su orden: se baja con el dedo y se comparan. Cada una se dibuja al acercarse */
  function otras(o) {
    const V = D.versiones(o).filter(v => v.id !== o.id && v.abc); if (!V.length) return ''; const n = (D.comun[D.familia(o)] || []).length;
    return `<section class="otrasv"><h3>${V.length === 1 ? 'The other version' : `The other ${V.length} versions`}</h3><p class="nota">${n > 2 ? 'The most common one comes first: the one most like those in the other books and in the key that recurs most, with today\'s session books ahead of the old ones. If that one has no chords and another carries them from its book, the one with chords goes first. This is counted here, not a fact from the books.' : 'With two versions there is no majority: the one from the session book used most here goes first.'}</p>${V.map(v => { const s = D.parecido(o, v); return `<article class="ov" data-id="${v.id}"><div class="ovc"><a href="#t-${v.id}"><b>${v.b === 'yo' ? D.ajena(v) ? 'Version you were sent' : 'My version' : '[' + esc(D.cita(v)) + ']'}</b>${D.esComun(v) ? '<small class="comun">most common</small>' : ''}<span>${D.norm(v.t) !== D.norm(o.t) ? esc(v.t) + ' · ' : ''}${v.k ? App.tono(v.k) : ''}${s === 100 ? ' · note for note the same' : s ? ' · ' + s + ' % alike' : ''}</span></a>${icono('oyev', 'play', 'Listen to this version: ' + D.cita(v), `data-id="${v.id}"`)}</div><div class="papel"></div></article>`; }).join('')}</section>`;
  }
  let ojoV = null;
  function pintaOtra(a) { const v = D.id.get(a.dataset.id), p = $('.papel', a); if (!v || !v.abc || !p.clientWidth) return; const H = P.dibuja(p, D.abcCorto(v), { ancho: p.clientWidth - 8, zoom: (pref().zoom || 1) * 0.92, acordes: pref().sinac !== true, letras: pref().letras, tab: pref().tab, latino: pref().latino, sy: pref().sinlet !== true && v.sy }); App.vistas = App.vistas.filter(x => x.ov !== v.id); App.vistas.push({ id: v.id, ov: v.id, H, pane: $('#ficha') }); }
  function vigilaOtras(c) { if (ojoV) ojoV.disconnect(); const L = $$('.ov', c); if (!L.length) return; ojoV = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { ojoV.unobserve(e.target); if (e.target.isConnected) pintaOtra(e.target); } }, { root: $('#ficha'), rootMargin: '500px 0px' }); for (const a of L) ojoV.observe(a); }
  App.avisos = avisosDe;
  function avisosDe(o) {
    const L = []; if (D.ajena(o)) { const b = o.base && D.id.get(o.base); L.push(b ? `Someone sent you this version, made from <a href="#t-${b.id}">[${esc(D.cita(b))}]</a>. If you change it, it is saved as yours.` : 'Someone sent you this tune. If you change it, it is saved as yours.'); } else if (o.b === 'yo' && o.base) { const b = D.id.get(o.base); if (b) L.push(`Your own version, based on <a href="#t-${b.id}">[${esc(D.cita(b))}]</a>. The original has not been changed.`); }
    for (const [n, d, e] of o.w || []) L.push(`<b>Bar ${esc(n)}:</b> adds up to ${esc(d)} eighth notes and the metre calls for ${esc(e)}. It is kept as printed in ${o.b === 'll' ? 'the PDF' : D.FUENTES[o.b].dp || D.FUENTES[o.b].su ? 'the transcription' : 'the book'}.`);
    if (o.abc) { const R = Abc.parse(D.abcCorto(o)), u = Abc.corto(R); if (Abc.coda(R) >= 0) L.push('The last bar is the closing bar: it plays only at the end, not every time through.'); else if (u && o.b !== 'yo' && !D.esCan(o)) L.push(`The last bar has ${esc(Abc.frac(u[0]))} eighth notes instead of ${esc(Abc.frac(u[1]))}, and no pickup makes up the rest. It is like that in ${o.b === 'll' ? 'the PDF' : D.FUENTES[o.b].dp || D.FUENTES[o.b].su ? 'the transcription' : 'the book'}. Between rounds the missing time is counted out.`); }
    if (o.abc && o.b !== 'yo' && !(o.n || []).some(n => /ese salto/.test(n))) { const S = { 'd.c.': 'D.C.', 'd.s.': 'D.S.', segno: 'segno', coda: 'coda', fine: 'Fine', fin: 'Fine' }, m = [...new Set([...o.abc.matchAll(/"\^(D\.C\.|D\.S\.|Segno|Coda|Fine?)"|!(segno|coda|fine)!|\+(fine)\+/gi)].map(x => S[(x[1] || x[2] || x[3]).toLowerCase()]))]; if (m.length) L.push(`The book marks ${m.join(', ')}; the player does not make that jump: it plays the parts one after another and starts again from the top on each round.`); }
    if (o.t0) L.push(`${D.FUENTES[o.b].dp ? 'The transcription' : 'The book'} has “${esc(o.t0)}”.`);
    if (o.k0 && !(o.n || []).some(x => /^En el libro la armadura/.test(x))) L.push(`${D.FUENTES[o.b].dp ? 'The transcription' : o.b === 'cd' || o.b === 'ki' || o.b === 'fs' ? 'The book' : 'The ABC in the book'} gives ${App.tono(o.k0)}. ${o.kv ? 'By its notes, and as other books have it,' : 'By its notes and its ending'} it is ${App.tono(o.k)}, with the same key signature.`);
    for (const n of o.n || []) L.push(esc(n)); if (o.ly) L.push(`Has lyrics at the end of the book [CD p. ${esc(o.ly)}].`); if (o.rk) L.push(`Number ${esc(o.rk)} in the list of the most popular tunes on The Session, according to the book.`);
    if (o.ind) L.push('The book\'s own marking: “' + esc(o.ind) + '”.');
    if (D.FUENTES[o.b].om === 2) L.push('Read by eye from the facsimile pages by Claude, a language model, making sure every bar adds up. No person has checked it, so some mistakes may remain. The book is in the public domain and only the melody is here, without the bass or the piano. Where the book has two voices, this is the upper one.');
    else if (D.FUENTES[o.b].om) L.push('Read from the facsimile by a program that recognises printed music, with a check that every bar adds up. It has not been compared by eye with the book, so some mistakes may remain. The book is in the public domain and only the melody is given here' + (o.b === 'lv' || o.b === 'jy' ? ', without the piano bass.' : o.b === 'hy' ? ', without the bowings and fingerings marked in the book.' : o.b === 'sk' ? ', without the piano accompaniment.' : '.') + (o.b === 'sk' ? ` <a href="https://digital.nls.uk/${105831415 + 11 * o.pg}" target="_blank" rel="noopener noreferrer">See the page at the National Library of Scotland</a> (CC BY 4.0).` : ''));
    else if (o.b === 'bf') L.push(`From “${esc(D.libroBfd(o))}”, ${esc(o.an)}. The melody is in the public domain. The ABC is by ${esc(o.z || 'volunteers')} and comes through the <a href="https://doi.org/10.5281/zenodo.14692025" target="_blank" rel="noopener noreferrer">British Folk Database</a>, under a licence: <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.es" target="_blank" rel="noopener noreferrer">CC BY-NC 4.0</a>. Slurs, written ornaments and texts have been removed here, and it has not been checked against the original. The year is the one the database gives: for undated manuscripts it is approximate.`);
    else if (D.FUENTES[o.b].dp) L.push((o.z ? 'Turned into ABC by ' + esc(o.z) + ', a volunteer.' : 'Turned into ABC by volunteers.') + (o.b === 'on' ? ' It comes from the O\'Neill\'s Project, under the GNU GPL, adapted here.' : o.b === 'ws' ? ' It is under the GNU GPL and has been adapted here.' : '') + ' The book is in the public domain. The transcription has no chords and has not been checked against the facsimile.' + (o.b === 'of' ? ' The page is that of the modern edition by Patrick Sky.' : ''));
    if (o.b === 'ki' && o.fu) L.push('Source given by the book: ' + esc(o.fu[0]) + '.');
    if (D.propuesta(o)) L.push('The chords are suggested by a program [Suggestion]: the book has none. Hide them with the “Chords” button, or for good in the Chords tab.');
    if (o.b === 'ks' && o.abc) L.push('This is Michael D. Long\'s own ABC. He allows it to be copied and passed on as long as it is not sold.');
    if (o.b === 'cd' && o.abc) L.push('The book, by the Comhaltas branch in Utica (New York), gives permission to copy, use and enjoy it.');
    if (o.b === 'ki' && o.abc) L.push('The book may be used for learning, with credit and not for profit (<a href="https://creativecommons.org/licenses/by-nc/3.0/deed.es" target="_blank" rel="noopener noreferrer">Creative Commons BY-NC 3.0</a>).');
    if (o.b === 'ph' && o.abc) L.push('From Paul Hardy\'s collection, <a href="https://pghardy.net/tunebooks/" target="_blank" rel="noopener noreferrer">pghardy.net</a>. It may be shared with credit, without selling it and under the same licence (<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es" target="_blank" rel="noopener noreferrer">Creative Commons BY-NC-SA 4.0</a>).');
    if (o.b === 'fs' && o.abc) L.push('The book, by Comhaltas Ceoltóirí Éireann, may be shared as long as it is credited, not sold and kept under the same licence (<a href="https://creativecommons.org/licenses/by-nc-sa/3.0/deed.es" target="_blank" rel="noopener noreferrer">Creative Commons BY-NC-SA 3.0</a>).');
    if (o.b === 'px') L.push('From Paul Hardy\'s Christmas tunebook, <a href="https://pghardy.net/tunebooks/" target="_blank" rel="noopener noreferrer">pghardy.net</a>. It may be shared with credit, without selling it and under the same licence (<a href="https://creativecommons.org/licenses/by-nc-sa/3.0/deed.es" target="_blank" rel="noopener noreferrer">Creative Commons BY-NC-SA 3.0</a>).');
    if (o.b === 'pp') L.push('From Paul Hardy\'s Possible Tunebook, <a href="https://pghardy.net/tunebooks/" target="_blank" rel="noopener noreferrer">pghardy.net</a>. It may be shared with credit, without selling it and under the same licence (<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es" target="_blank" rel="noopener noreferrer">Creative Commons BY-NC-SA 4.0</a>).');
    if (o.b === 'pm') L.push('From the “Pete Mac Tunebook”, edited by Paul Hardy, <a href="https://pghardy.net/tunebooks/" target="_blank" rel="noopener noreferrer">pghardy.net</a>. The author gives these tunes to the public domain (<a href="https://creativecommons.org/publicdomain/zero/1.0/deed.es" target="_blank" rel="noopener noreferrer">CC0 1.0</a>).');
    if (o.b === 'ps' && o.abc) L.push('From Paul Hardy\'s “Songs Tunebook”, <a href="https://pghardy.net/tunebooks/" target="_blank" rel="noopener noreferrer">pghardy.net</a>: the melody and chords are here, without the words. It may be shared with credit, without selling it and under the same licence (<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es" target="_blank" rel="noopener noreferrer">Creative Commons BY-NC-SA 4.0</a>).');
    if (o.b === 'jw' && o.abc) L.push('This is John B. Walsh\'s own ABC, from 1994, kept at <a href="https://www.ceolas.org/tunes/" target="_blank" rel="noopener noreferrer">Ceolas</a>. It may be used, copied and passed on with his notice, but not sold.');
    if (o.b === 'je') L.push(`From John Chambers's Scottish collection. The melody is in the public domain. These are the notes he turned into ABC, without his chords, and they have not been checked against a book.${o.fu ? ' Source he gives: ' + esc(o.fu.join('; ')) + '.' : ''} His collection has no written licence; if he asks for this to be removed, it will be.`);
    if (o.b === 'vm') L.push(`From “${esc(D.libroBfd(o))}”, ${esc(o.an)}. The melody is in the public domain. The ABC is by ${esc(o.z)}, and is on the <a href="${esc(o.u)}" target="_blank" rel="noopener noreferrer">project's website</a>, which allows its use with credit and not for profit. Slurs, written ornaments and texts have been removed here, and it has not been checked against the notebook.`);
    if (o.b === 'br') L.push(`From <a href="${esc(o.u)}" target="_blank" rel="noopener noreferrer">Breizh Partitions</a>, score no. ${esc(o.pg)}, which ${o.co ? 'credits it to “Traditional and Patrick Duplenne”. He transcribed it himself and publishes it under this licence, which is why it is here with its music. ' + (({ 990: 'The score says “arrangement and composition”.', 1000: 'The score says “compositions and arrangements on traditional themes”.', 1014: 'According to the score, the first three themes are traditional and the fourth is his.', 1447: 'According to the score, the first theme is traditional and the other two are his.', 1646: 'The score says it is inspired by Stella splendens, from the Llibre Vermell de Montserrat (1399).', 1839: 'The score gives it as his arrangement.', 1857: 'According to the score, it is inspired by the tour mod koz of the Gallo-Vannetais area.' })[o.pg] || '') : 'gives it as traditional from Brittany.'}${o.dz ? ' Dance: ' + esc(o.dz) + '.' : ''}${o.z ? ' Transcription: ' + esc(o.z) + '.' : ''}${o.ar ? ' Arrangement: ' + esc(o.ar) + '.' : ''} ${o.li === 'dp' ? 'The site gives it as public domain.' : `Licence <a href="https://creativecommons.org/licenses/${D.LICBR[o.li][1]}/deed.es" target="_blank" rel="noopener noreferrer">${D.LICBR[o.li][0]}</a>, which still applies here.`} Adapted: only the melody, turned into ABC, with its repeats folded${o.oc ? ' and in another octave' : ''}. It has not been listened to.`);
    if (o.b === 'as') L.push(`From <a href="${esc(o.u)}" target="_blank" rel="noopener noreferrer">AsturTrad</a>, melody no. ${esc(o.pg)}, which gives it as traditional from ${esc(o.or[0])}${o.lu ? ' (' + esc(o.lu) + ')' : ''}.${o.gr ? ' Recording it cites: ' + esc(o.gr) + '.' : o.rp ? ' Source it cites: ' + esc(o.rp) + '.' : ''} Transcription: ${esc(o.z)}. Licence <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a>, which still applies here. Adapted: the notes are the same, without the part labels.${o.o8 ? ' Part ' + o.o8 + ' is played an octave higher on the repeat.' : ''}`);
    if (o.b === 'fc') L.push(`Quoted from <a href="${esc(o.u)}" target="_blank" rel="noopener noreferrer">The Fiddler's Companion</a>, by Andrew Kuntz, who allows excerpts to be used as long as the work is named and its credits are kept. ${o.z ? 'The transcription is his.' : 'It is unsigned there.'}`);
    if (o.b === 'fc' && o.fu) L.push('Source given by the work: ' + esc(o.fu.join('; ')) + '.');
    if (o.b === 'tr') L.push('Transcribed by the person who runs Atril and sent for this site on 1 January 2027. The chords are a suggestion [Suggestion]: they come from La Lola, moved to this key. The transcription is dedicated to the public domain (CC0 1.0): use it for anything, no credit needed.');
    if (o.b === 'bb') L.push(`From Bill Black's library, the <a href="https://www.capeirish.com/ittl/" target="_blank" rel="noopener noreferrer">Irish Traditional Tune Library</a>, no. ${esc(o.pg)}. He lets people use it and asks to be credited. It has no other written licence: anything he asks to have removed will be removed.`);
    if (o.b === 'bb' && o.fu) L.push('Source noted by Bill Black: ' + esc(o.fu.join('; ')) + '.');
    if (o.b === 'sc' && o.abc) L.push(`From <a href="https://library.bc.edu/ds/connolly/document/${esc(o.nw)}.html" target="_blank" rel="noopener noreferrer">Séamus Connolly's collection</a>, at Boston College. Its page has the recording and what he says about the tune. Credits given there: ${esc(o.to)}. It may be shared and adapted without selling it, crediting whoever composed it (<a href="https://creativecommons.org/licenses/by-nc/4.0/deed.es" target="_blank" rel="noopener noreferrer">Creative Commons BY-NC 4.0</a>).${o.cp ? ' Copyright in the work: ' + esc(o.cp) + '.' : ''}`);
    if (o.b === 'nh' && o.abc) L.push('From Peter Yarensky\'s book. He lets anyone reproduce his tunes as long as his notes go with them, and asks for copies not to be sold. Here it was read from the engraving and turned into ABC.');
    if (o.nt) L.push(`Notes from the book: <span lang="en" translate="no">${esc(o.nt)}</span>`);
    if (o.b === 'nd' && o.abc) L.push('From the Nottingham Music Database, by Eric Foxley. It may be copied and changed under the <a href="../lib/GPL-3.0.txt" target="_blank" rel="noopener">GNU GPL 3</a>.');
    if (o.src) L.push('Source: ' + esc(o.src)); if (o.b !== 'yo' && o.abc && /read from/.test(D.FUENTES[o.b].abc) && D.FUENTES[o.b].om !== 2) L.push('ABC read from the engraving by a program. If something sounds odd, go by page ' + (o.b === 'll' ? 'of the PDF.' : 'of the book.'));
    return L.length ? `<ul class="ojo">${L.map(x => `<li>${x}</li>`).join('')}</ul>` : '';
  }
  function dibuja() {
    const p = $('#papel'); if (!p) return; const t = App.abcActual(), ve = D.esCan(App.o) ? Canciones.ve(App.o) : null, ac = ve ? ve.a : pref().sinac !== true;
    App.H = P.dibuja(p, t, { ancho: App.hojaA4 || p.clientWidth - 8, zoom: App.hojaA4 ? 1 : pref().zoom || 1, acordes: ac, letras: pref().letras, latino: pref().latino, toca: tocaNota, tab: pref().tab, sy: (ve ? ve.l : pref().sinlet !== true) && App.o.sy, v2: App.o.abc && !App.pon ? App.v2de(App.o.r, t) : null });
    App.vistas = App.vistas.filter(v => v.fija); App.vistas.push({ id: App.o.id, H: App.H, pane: $('#ficha') });
    if (App.pon) pintaPon();
    for (const a of $$('.ov')) if ($('.papel', a).firstChild) pintaOtra(a);
  }
  App.dibuja = dibuja;

  /* ---------- segunda voz: lo elegido se guarda en las preferencias y vale para tunes, canciones, sets y sesiones ---------- */
  const v2p = () => pref().v2 || {}, v2on = () => !!v2p().on; App.v2on = v2on; App.partesB = t => Acordes.partes(Abc.parse(t)).map(q => q.c.map(c => c.i));
  /* lo que Partitura necesita para dibujarla, o nada si está quitada */
  App.v2de = (r, t) => v2on() ? { op: Voz2.conf(v2p(), r), partes: App.partesB(t) } : null;
  const V2T = { bordon: 'Tonic and fifth in long notes, like the drones of the pipes.', modal: 'Fourths and fifths on the strong beats: it accompanies without saying major or minor.', duo: 'Follows the melody a third away, or a sixth where that fits the chord better, staying in the key signature.', contra: 'Chord notes that move against the melody.', octava: 'The same melody in another octave, without ornaments or fast notes.' };
  App.ponV2 = () => { const v = v2p(); S.op.v2 = { on: !!v.on, m: v.m, ri: v.ri, po: v.po, pa: v.pa }; S.op.vv = v.vv === undefined ? 0.8 : v.vv; S.op.iv = v.iv || ''; S.op.pm = v.pm || 0; S.op.pv = v.pv || 0; if (!v.on) S.op.m2 = false; S.mezcla(); };
  App.v2html = function (r) {
    const v = v2p(), c = Voz2.conf(v, r), M = Voz2.MODOS, bt = (k, x, t, on) => `<button type="button" class="b mini" data-v2="${k}" data-v="${x}" aria-pressed="${on}">${t}</button>`;
    return `<div class="v2"><label class="c">Second voice<select data-v2="m"><option value="">By tune type: ${esc(M[Voz2.auto(r)])}</option>${Object.entries(M).map(([k, n]) => `<option value="${k}"${v.m === k ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label><p class="nota">${V2T[c.m]} Computed here [Suggestion].</p>
<div class="fila-b"><div class="fila-b" role="group" aria-label="Rhythm of the second voice">${bt('ri', 'todo', 'Full', c.ri === 'todo')}${bt('ri', 'strong', 'Strong beats only', c.ri === 'strong')}</div><div class="fila-b" role="group" aria-label="Position of the second voice">${bt('po', 'bajo', 'Below', c.po === 'bajo')}${bt('po', 'alto', 'Above', c.po === 'alto')}</div></div>
<label class="c">When it plays<select data-v2="pa">${[['siempre', 'All the time'], ['rep', 'Only when each part repeats'], ['b', 'From part B on']].map(([k, n]) => `<option value="${k}"${c.pa === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>`;
  };
  const cajasV2 = () => { for (const c of $$('.v2caja')) c.innerHTML = v2on() ? App.v2html(c.dataset.r) : ''; for (const b of $$('[data-a=v2]')) b.setAttribute('aria-pressed', v2on()); Mezcla.repinta(); };
  /* vuelve a componer lo que hay en el reproductor sin perder el sitio, el tempo ni el bucle */
  App.rehaz = () => { if (!S.cola.length) return; const p = S.sonando ? S.ahora() / S.len : S.pos / (S.len || 1), s = S.sonando, e = S.op.escala, b = S.bucle; S.pausa(); S.preparar(S.cola); S.op.escala = e; S.bucle = b; S.pos = p * S.len; if (s) { const en = S.op.entrada; S.op.entrada = 0; S.play(p * S.len); S.op.entrada = en; } };
  const guardaV2 = x => { G.prefs.v2 = Object.assign({}, v2p(), x); App.mudo = true; G.guardaPrefs(); App.mudo = false; };
  App.alternaV2 = () => { guardaV2({ on: !v2on() }); App.ponV2(); cajasV2(); const q = $('#pv2'); if (q) q.checked = v2on(); if ($('#papel')) dibuja(); App.rehaz(); };
  App.prefV2 = x => { guardaV2(x); App.ponV2(); };
  function cambiaV2(k, v) {
    guardaV2(k === 'm' ? { m: v, ri: '' } : { [k]: v }); App.ponV2(); cajasV2(); if ($('#papel')) dibuja(); App.rehaz();
  }
  document.addEventListener('click', e => { const b = e.target.closest('button[data-v2]'); if (b) cambiaV2(b.dataset.v2, b.dataset.v); });
  document.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.v2 && t.tagName === 'SELECT') { const f = t.dataset.v2; cambiaV2(f, t.value); const n = !t.isConnected && $(`select[data-v2="${f}"]`); if (n) n.focus(); } });
  /* digitación de la nota que suena, para el instrumento elegido */
  function pintaDigi() { const z = $('#digi'), i = pref().digi; App.digi = null; if (!z) return; z.textContent = ''; if (!i || !Digitos.INST[i]) return; const v = document.createElement('div'); v.className = 'vivo'; z.append(v); App.digi = Digitos.vivo(v, i); }
  function tocaNota(k) {
    if (App.selB) return eligeCompas(k);
    if (App.pon) { App.pon.k = k; pintaPon(); return; }
    if (App.digi && App.H && !App.H.R.ev[k].rest) App.digi.pon(Math.max(...App.H.R.ev[k].p));
    if (S.cola.length !== 1 || S.cola[0].id !== App.o.id) { if (S.sonando) return; cargaEnRep(); }
    const n = S.T.N.find(n => n.e === k && !n.ad); if (n) { const b = S.compasEn(n.t); S.ir(S.sonando ? n.t : b ? n.t : 0); if (!S.sonando) App.H.marca(k); }
  }

  /* ---------- poner acordes tocando la partitura ---------- */
  function pintaPon() {
    const c = $('#ponc'); if (!c) return; if (!App.pon) { c.textContent = ''; App.H && App.H.pinta([], 'elegida'); return; }
    const k = App.pon.k, R = App.H.R, e = R.ev[k], key = e ? R.bars[e.bar].key : R.key; App.H.pinta(k >= 0 ? [k] : [], 'elegida');
    const pal = Acordes.paleta(key); if (!e) { c.innerHTML = `<div class="pon"><p>Tap a note in the score to add or change the chord that starts there.</p>${boton('poner', '', 'Finish')}</div>`; return; }
    c.innerHTML = `<div class="pon"><div class="pcab">${icono('ponant', 'izq', 'Previous beat')}<p><b>Bar ${R.bars[e.bar].no || e.bar + 1}</b><span>${e.ch ? 'now ' + esc(P.nombre(e.ch, pref().latino)) : 'no chord on this note'}</span></p>${icono('ponsig', 'der', 'Next beat')}</div><div class="chips">${pal.map(x => `<button type="button" class="chip" data-a="acorde" data-v="${esc(x)}" aria-pressed="${e.ch === x}">${esc(P.nombre(x, pref().latino))}</button>`).join('')}</div>
<div class="fila-b"><button type="button" class="b mini" data-a="otroacorde">Other…</button><button type="button" class="b mini" data-a="acorde" data-v=""${e.ch ? '' : ' disabled'}>Remove</button><button type="button" class="b mini" data-a="deshacer" aria-label="Undo" title="Undo"${App.o.b === 'yo' && G.puedeDeshacer('tunes', App.o.id) ? '' : ' disabled'}>${ic('deshacer')}</button><button type="button" class="b mini p" data-a="poner" style="margin-left:auto">Done</button></div></div>`;
  }
  function mueve(d) {
    const R = App.H.R, e = R.ev[App.pon.k]; if (!e) { App.pon.k = 0; return pintaPon(); }
    let k = App.pon.k; const fuerte = i => { const q = R.ev[i], b = R.bars[q.bar], u = Acordes.unidad(b.meter); return !q.rest && Math.abs(q.pos / u - Math.round(q.pos / u)) < 1e-4; };
    do k += d; while (k > 0 && k < R.ev.length - 1 && !fuerte(k)); if (k >= 0 && k < R.ev.length) App.pon.k = k; pintaPon(); visible(App.H, App.pon.k, $('#ficha'), 0.55);
  }
  function ponAcorde(t) {
    const k = App.pon.k, y = $('#ficha').scrollTop, real = App.tr && t ? Abc.chordIn(t, -App.tr, App.o.k && Abc.keyName(Abc.newKey(Abc.parseKey(App.o.k), App.tr))) : t;
    const abc = Abc.setChord(D.abcCorto(App.o), k, real || null); guardaMusica(App.o, abc.slice(Abc.splitHeader(abc).bodyAt).trimEnd());
    App.pon = { k }; repinta(y); if (t) mueve(1); else pintaPon();
  }
  function repinta(y) { const pon = App.pon, tr = App.tr; App.ver(App.o.id); App.pon = pon; App.tr = tr; if (pon) pintaPon(); $('#ficha').scrollTop = y; }
  /* guarda el cuerpo ABC como versión propia; el original del libro queda intacto */
  function guardaMusica(o, cuerpo, campos) {
    let d = o.b === 'yo' ? G.tunes.get(o.id) : [...G.tunes.values()].find(x => x.base === o.id && x.unica);
    if (!d) { d = { id: G.nuevoId(), base: D.ajena(o) ? o.base || '' : o.id, unica: 1, t: o.t, r: o.r, m: o.m, l: o.l || '1/8', k: o.k, v: 'My version' }; for (const k of ['alt', 'c', 'ki', 'tp']) if (o[k]) d[k] = o[k]; if (o.x) d.x = o.x; if (!d.base) { delete d.base; delete d.unica; } }
    d = Object.assign({}, d, campos || {}, { abc: cuerpo }); G.pon('tunes', d); D.ponMias(G.todosTunes()); const n = D.id.get(d.id);
    if (App.o && App.o.id !== d.id) { App.o = n; App.id = d.id; App.salta = true; location.hash = 't-' + d.id; } else App.o = n; return n;
  }
  App.guardaMusica = guardaMusica;

  /* ---------- pestaña de acordes ---------- */
  App.rejilla = function (partes, lat, marca) {
    return partes.map(p => `<div class="rej"><b>${esc(p.l)}${p.x > 1 ? `<small>×${p.x}</small>` : ''}</b><div class="cc">${p.c.map(c => {
      const q = c.ch.map(x => esc(P.nombre(x.t, lat))); if (c.sigue !== undefined && c.sigue !== null && c.ch.length) q.unshift('<i>·</i>'); if (!q.length) q.push(`<i>${c.sigue ? '·' : ''}</i>`);
      return `<span${c.v ? ` class="v" data-v="${esc(c.v)}."` : ''}${marca ? ` data-bar="${c.i}"` : ''}>${q.join(' ')}</span>`; }).join('')}</div></div>`).join('');
  };
  App.rejFicha = g => g.map(p => ({ l: p.l, x: p.x, c: p.b.map(b => { const m = /^\[(\d) (.*)$/.exec(b), t = (m ? m[2] : b).split(' '); return { v: m && m[1], ch: t.flatMap(x => x === '.' ? [{ t: '·' }] : x.split(',').map(y => ({ t: y }))) }; }) }));
  /* une los renglones partidos de una misma frase y deja aparte los demás */
  const renglones = n => n.reduce((a, t) => { if (a.length && /^[a-z]/.test(t) && !/[.:!?]$/.test(a[a.length - 1])) a[a.length - 1] += ' ' + t; else a.push(t); return a; }, []);
  /* aviso de los acordes que chocan con la melodía */
  function choca(o, R, tiene, lat) {
    const L = tiene ? Acordes.choques(R) : []; if (!L.length) return ''; const n = x => esc(P.nombre(x, lat));
    return `<div class="ojo"><b>Chords that clash with the melody</b><ul>${L.map(x => `<li>${x.no.length > 1 ? 'In bars' : 'In bar'} ${x.no.join(', ')}: ${n(x.t)}, and the melody leans on ${n(x.nota)}. Try ${n(x.otro)}, or ${n(x.quinta)}, with no third.</li>`).join('')}</ul><p>${o.b === 'yo' ? D.ajena(o) ? 'The version you were sent has it like this.' : 'Your version has it like this.' : o.prop ? 'This is a suggested harmony: change it if it does not sound right to you.' : 'The book has it like this. It may be a misprint or a deliberate clash: listen before you change it.'}</p></div>`;
  }
  const PROP = 'Chords suggested by a program [Suggestion]: the book gives the melody without chords. In a test on 475 tunes that already have chords, they matched the book\'s 73% of the time.';
  document.addEventListener('change', e => { if (!e.target.matches || !e.target.matches('[data-prop]')) return; D.sinProp = !e.target.checked; G.prefs.noprop = D.sinProp; G.guardaPrefs(); App.ver(App.o.id); });
  function tabAcordes(c) {
    const o = App.o, lat = pref().latino, af = pref().afin || 'estandar', cej = pref().cej || 0, t = App.abcActual(), R = t ? Abc.parse(t) : null, tiene = R && R.bars.some(b => b.chords.length);
    const NC = D.versiones(o).flatMap(v => (v.nc || []).map(i => D.rejillas[i])).concat((o.b === 'nc' ? o.nc.map(i => D.rejillas[i]) : [])).filter((x, i, a) => x.g.length && a.indexOf(x) === i), CO = D.versiones(o).filter(v => v.b === 'co' && v.g && v.id !== o.id);
    const us = []; if (tiene) for (const b of R.bars) for (const x of b.chords) if (!x.alt) { const p = Abc.parseChord(x.t); if (p) { const n = x.t.replace(/[()].*$/, '').replace(/\/.*$/, '') || x.t; const m = cej ? Abc.chordIn(n, -cej, Abc.keyName(R.key)) : n; if (!us.includes(m)) us.push(m); } }
    if (!us.length && o.us) for (const x of o.us) if (Abc.parseChord(x)) us.push(cej ? Abc.chordIn(x, -cej, o.k) : x);
    const pua = Acordes.PUA[o.r], can = D.esCan(o);
    c.innerHTML = `${o.abc ? `<div class="fila-b" style="margin-bottom:12px">${boton('sugiere', 'varita', tiene ? 'Suggest another harmony' : 'Suggest chords', { c: tiene ? '' : 'p' })}${boton('poner', 'lapiz', 'Add chords by hand')}</div><div id="sug"></div>` : ''}
${o.g ? App.rejilla(App.rejFicha(App.tr ? muta(o.g, App.tr, o.k) : o.g), lat) : tiene ? App.rejilla(Acordes.partes(R), lat, true) : o.abc ? '<p class="nota">The source has no chords for this tune.</p>' : ''}
${tiene || o.g ? `<p class="nota">${o.b === 'yo' ? D.ajena(o) ? 'Chords from the version you were sent.' : 'Chords from your version.' : o.b === 'ca' ? esc(D.deAcordes(o)) : D.propuesta(o) && !o.g ? PROP : 'Chords from the source [' + esc(D.cita(o)) + '].'} The dot means the previous chord carries on.${o.prop ? ' Suggested harmony: try it out with the group first.' : ''}</p>` : ''}${o.abc0 && !o.g ? `<label class="chk"><input type="checkbox" data-prop${D.sinProp ? '' : ' checked'}> Show suggested chords where the book has none</label>` : ''}
${choca(o, R, tiene, lat)}
${(o.ga || []).map(g => `<details class="x"><summary>${esc(g.h)}</summary>${App.rejilla(App.rejFicha(g.g), lat)}</details>`).join('')}
${!o.abc && !can && o.b !== 'co' && o.b !== 'nc' ? `<p class="nota">${o.au ? `${o.au === 2 ? 'It is not clear who composed it' : 'Work still in copyright'}${o.c ? ': ' + esc(o.c) : ''}. ${o.au === 2 ? 'The melody is not given here until that is settled.' : 'Its score cannot be put here without permission from the composer or the heirs.'} ${o.b === 'nd' ? `The score is in the <a href="${esc(D.urlNmd(o))}" target="_blank" rel="noopener noreferrer">Nottingham Music Database</a>, ${esc(o.pg)}.` : o.pg && o.b === 'jw' ? `It is number ${esc(o.pg)} in ${esc(D.FUENTES[o.b].n)}.` : o.pg ? `It is on page ${esc(o.pg)} of ${esc(D.FUENTES[o.b].n)}.` : `It is in ${esc(D.FUENTES[o.b].n)}.`}` : o.es && o.fi ? `Something has to be checked before its score is published: ${o.es === 2 ? 'whether it is the same tune as another one on this site' : 'who composed it'}. Meanwhile, it is on page ${esc(o.pg)} of ${esc(D.FUENTES[o.b].n)}, book ${esc(o.vol)}.` : o.b === 'ob' ? `Index card: Paddy O'Brien, the accordion player from Tipperary, put it in set ${esc(o.pg)} of those he arranged for his ceili band. The rights to those arrangements belong to his family, so the order of the sets is here but none of the notes. The collection is at <a href="https://www.ceolas.org/tunes/" target="_blank" rel="noopener noreferrer">Ceolas</a>.` : o.b === 'ms' ? `Index card: Bernie Stocks transcribed it from tapes of sessions and concerts. It is number ${esc(o.pg)} in book ${esc(o.vol)}, at <a href="https://www.ceolas.org/tunes/" target="_blank" rel="noopener noreferrer">Ceolas</a>. He does not say whether it may be copied, so the music is not here.${o.fu ? ` What he notes about this version: ${esc(o.fu.join('; '))}.` : ''}${o.vol === 1 ? ' In book 1 he warns that he made up many of the titles.' : ''}` : o.b === 'jw' ? `Index card: it is number ${esc(o.pg)} in ${esc(D.FUENTES[o.b].n)}, who took it from another book. His permission does not cover it, so the music is not here.` : o.fi ? `Index entry: it only tells you where the tune is. The score is on page ${esc(o.pg)} of ${esc(D.FUENTES[o.b].n)}.` : `Index entry: the book is a commercial edition with a personal licence, so its music is not copied here. It is on page ${esc(o.pg)}.`}</p>${Enlaces.partitura(o)}${Historia.busca(o)}<p class="nota">If you have it in ABC, paste it and it will be kept as your version of this tune.</p><div class="fila-b">${boton('pegaabc', 'sube', 'Paste the ABC')}</div>` : ''}
${CO.map(v => `<h3>In the concert</h3>${App.rejilla(App.rejFicha(v.g), lat)}<p class="nota"><a href="#t-${v.id}">Number ${esc(v.pg)} on the playlist</a>${v.k ? ', in ' + App.tono(v.k) : ''}.</p>`).join('')}
${NC.length ? `<h3>New Hampshire Chord Book</h3>${NC.map(x => `<p class="nota"><b>${esc(x.t)}</b> [NHC p. ${esc(x.pg)}]${x.n ? '<br>' + renglones(x.n).map(esc).join('<br>') : ''}</p>${App.rejilla(App.rejFicha(x.g), lat)}`).join('')}` : ''}
${us.length ? `<h3>Chord shapes</h3><div class="dos"><label class="c">Tuning<select id="afin">${Object.entries(Acordes.AFIN).map(([k, a]) => `<option value="${k}"${k === af ? ' selected' : ''}>${esc(a.n)}</option>`).join('')}</select></label><label class="c">Capo<select id="cej">${[0, 1, 2, 3, 4, 5, 6, 7].map(n => `<option value="${n}"${n === cej ? ' selected' : ''}>${n ? 'Fret ' + n : 'No capo'}</option>`).join('')}</select></label></div><div class="dig" id="dig"></div><p class="nota">Frets from the lowest string to the highest; × is a string not played. Shapes worked out by program and checked note by note [Suggestion]. Tap a diagram to hear it.</p>` : ''}
${can || o.b === 'co' || o.b === 'nc' ? '' : Enlaces.acordes(o, lat)}
${pua ? `<h3>Picking</h3><div class="pua">${pua[0].split(' ').map((x, i) => `<span class="${pua[1].includes(i) ? 'a' : ''}">${x}</span>`).join('')}</div><p class="nota">${esc(pua[2])}</p>` : ''}${o.abc ? '' : avisosDe(o)}`;
    if (us.length) Acordes.cargar().then(() => { const g = $('#dig'); if (!g) return; g.innerHTML = us.slice(0, 14).map(x => { const d = Acordes.digitar(x, af); if (!d) return ''; return d.f.slice(0, 1).concat(d.s.map(s => s[0])).map((f, i) => `<figure><figcaption>${esc(P.nombre(x, lat))}</figcaption><button type="button" class="ic" style="width:auto;height:auto;color:var(--ink)" data-a="oye" data-f="${f}" data-t="${af}" aria-label="Hear ${esc(x)}">${Acordes.dibujo(f, esc(x))}</button><small>${esc(f)}${i >= d.f.slice(0, 1).length ? '<br>' + esc(d.s[i - d.f.slice(0, 1).length][1]) : ''}</small></figure>`).join(''); }).join(''); }).catch(() => { });
    App.vistas.push({ id: o.id, rej: c, pane: $('#ficha') });
  }
  const muta = (g, n, K) => g.map(p => Object.assign({}, p, { b: p.b.map(b => { const m = /^(\[\d )?(.*)$/.exec(b); return (m[1] || '') + m[2].split(' ').map(x => x.split(',').map(y => Abc.chordIn(y, n, K)).join(',')).join(' '); }) }));
  async function sugiere(nivel) {
    const z = $('#sug'); if (!z) return; z.innerHTML = '<p class="nota">Working it out…</p>'; try { await Acordes.cargar(); } catch (e) { z.innerHTML = '<p class="nota">The harmony data could not be loaded.</p>'; return; }
    nivel = nivel || App.nivel || 'sesion'; App.nivel = nivel; const t = App.abcActual(), L = Acordes.sugerir(t, nivel); App.sug = Acordes.aplicar(t, L);
    z.innerHTML = `<div class="ojo"><div class="fila-b" role="group" aria-label="Level">${[['basico', 'Basic'], ['sesion', 'Session'], ['avanzado', 'Advanced']].map(([k, n]) => `<button type="button" class="b mini" data-a="nivel" data-v="${k}" aria-pressed="${k === nivel}">${n}</button>`).join('')}</div><p style="margin:10px 0">${{ basico: 'One chord per bar.', sesion: 'Changes on the strong beats, one or two per bar.', avanzado: 'Adds relative chords and passing bass notes.' }[nivel]} [Suggestion]</p>${App.rejilla(Acordes.partes(Abc.parse(App.sug)), pref().latino)}
<div class="fila-b">${boton('oyesug', 'play', 'Listen')}${boton('usasug', '', 'Use in my version', { c: 'p' })}${boton('cierrasug', '', 'Close')}</div><p class="nota" style="margin-bottom:0">Learned from the chords in the books. In tests it agrees with the book in 75% of half-bars, about the same as two books agree with each other (74%).</p></div>`;
  }

  /* ---------- pestaña de versiones ---------- */
  function tabVersiones(c) {
    const o = App.o, V = D.versiones(o).filter(v => v.id !== o.id), ids = new Set(V.map(v => v.id)), rel = (D.rel.get(o.base || o.id) || []).filter(r => !ids.has(r.id));
    const hom = rel.filter(r => r.t === 'h'), dud = rel.filter(r => r.t === 'd'), par = rel.filter(r => r.t === 'p' || r.t === 'v'), li = (v, x) => `<li><a href="#t-${v.id}"><span class="nom">${esc(v.t)}</span><small>${esc(D.tipo(v.r))}${v.k ? ' · ' + App.tono(v.k) : ''} · ${esc(D.cita(v))}${v.v ? ' · ' + esc(v.v) : ''}${x || ''}</small></a></li>`;
    const enS = [...new Map(D.versiones(o).flatMap(v => (D.enSets.get(v.id) || []).map(([s]) => [s, v]))).entries()], mios = [...G.sets.values()].filter(s => s.t.some(x => { const q = D.id.get(x.id); return q && D.familia(q) === D.familia(o); }));
    c.innerHTML = `${V.length ? `<h3 style="margin-top:6px">The same tune in other books</h3><ul class="l">${V.map(v => { const s = D.parecido(o, v); return li(v, s === 100 ? ' · note for note the same' : s ? ' · ' + s + ' % alike' : ''); }).join('')}</ul><p class="nota">Grouped by title and by automatic comparison of the notes: this is a deduction, not something the books say.</p>` : '<p class="nota">There is no other version in the project\'s books.</p>'}
${mios.length || enS.length ? `<h3>Sets it appears in</h3><ul class="l">${mios.map(s => `<li><a href="#set-${s.id}"><span class="nom">${esc(s.n)}</span><small>my own set</small></a></li>`).join('')}${enS.map(([id]) => { const s = D.setId.get(id); return `<li><a href="#set-${id}"><span class="nom">${esc(s.n)}</span><small>${esc(D.citaSet(s))} · ${s.t.map(t => esc((D.id.get(t) || {}).t || '')).join(', ')}</small></a></li>`; }).join('')}</ul>` : ''}
${dud.length ? `<h3>Shared title, doubtful relationship</h3><ul class="l">${dud.map(r => li(D.id.get(r.id))).join('')}</ul><p class="nota">They share a title and some turns of phrase, but comparing the notes does not settle whether this is another version or another melody. Listen to both and decide.</p>` : ''}${hom.length ? `<h3>Shared title, different melody</h3><ul class="l">${hom.map(r => li(D.id.get(r.id))).join('')}</ul>` : ''}${par.length ? `<h3>Similar melodies</h3><ul class="l">${par.map(r => li(D.id.get(r.id), ' · ' + r.s + ' % alike')).join('')}</ul>` : ''}
<h3>My notes</h3><label class="sr" for="minota">Notes about this tune</label><textarea id="minota" rows="3" placeholder="Who starts it, which variant we play, where to breathe…">${esc(G.marcas.nota[D.familia(o)] || '')}</textarea>`;
    $('#minota').addEventListener('change', e => { G.marca('note', D.familia(o), e.target.value.trim()); });
  }
  /* ---------- pestaña ABC ---------- */
  function tabAbc(c) {
    const o = App.o, t = App.tr ? Abc.transpose(D.abc(o), App.tr) : D.abc(o);
    c.innerHTML = `<div class="fila-b" style="margin-bottom:12px">${boton('copiaabc', 'copia', 'Copy')}${boton('edita', 'lapiz', 'Edit')}${boton('bajaabc', 'baja', 'Download')}${o.b === 'yo' && !D.ajena(o) ? boton('borratune', 'papelera', 'Delete', { c: 'mal' }) : ''}</div><pre class="abc" id="pabc" tabindex="0"></pre>${o.b === 'yo' && o.base ? '<div id="dif"></div>' : ''}<p class="nota">For EasyABC, ABC Transcription Tools or the editor at thesession.org. ${App.tr ? 'It is transposed, as you see it in the score.' : ''}</p>`;
    $('#pabc').textContent = t; if (o.b === 'yo' && o.base && D.id.get(o.base)) $('#dif').innerHTML = App.diferencias(D.id.get(o.base), o);
  }
  /* compara compás a compás con el original */
  App.diferencias = function (a, b) {
    const tr = o => { const s = D.abcCorto(o), R = Abc.parse(s); Abc.check(R); return R.bars.map(x => ({ no: x.no, t: s.slice(x.c0, x.c1).replace(/\s+/g, ' ').trim() })); }, A = tr(a), B = tr(b), n = A.length, m = B.length;
    const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i].t === B[j].t ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const F = []; let i = 0, j = 0; while (i < n || j < m) { if (i < n && j < m && A[i].t === B[j].t) { i++; j++; continue; } const f = { no: (A[i] || B[j] || {}).no, a: [], b: [] }; while ((i < n || j < m) && !(i < n && j < m && A[i].t === B[j].t)) { if (j >= m || (i < n && L[i + 1][j] >= L[i][j + 1])) f.a.push(A[i++].t); else f.b.push(B[j++].t); } F.push(f); }
    const cam = ['t', 'm', 'k', 'r'].filter(k => a[k] !== b[k]).map(k => `<tr><td>${{ t: 'Title', m: 'Time signature', k: 'Key', r: 'Type' }[k]}</td><td>${esc(a[k])}</td><td>${esc(b[k])}</td></tr>`).join('');
    return `<h3>Changes from [${esc(D.cita(a))}]</h3>${F.length || cam ? `<table class="dif"><thead><tr><th>Bar</th><th>Original</th><th>Your version</th></tr></thead><tbody>${cam}${F.map(f => `<tr><td>${f.no || ''}</td><td>${esc(f.a.join(' | '))}</td><td>${esc(f.b.join(' | '))}</td></tr>`).join('')}</tbody></table>` : '<p class="nota">It is the same as the original.</p>'}`;
  };

  /* ---------- reproductor ---------- */
  App.bpmDe = o => (!o.tp && !o.bp && pref().ult && pref().ult[o.r] && Math.round(pref().ult[o.r] * D.mitad(o))) || D.tempo(o, pref().ritmo || 'sesion', pref().tempos);
  function cargaEnRep(abc, eti) {
    const o = App.o; if (!o) return; const t = abc || App.abcActual(); if (!t) { S.cola = []; pintaRep(); return; }
    S.op.escala = 1; S.pos = 0; S.bucle = null; App.parte = ''; S.preparar([{ id: o.id, t: o.t + (eti || ''), abc: t, m: o.m || '4/4', r: o.r, x: 1, bpm: App.bpmDe(o) }]); App.ruta = 't-' + o.id;
  }
  App.cargaEnRep = cargaEnRep;
  App.tocaCola = function (items, ruta, desde) { S.pausa(); S.op.escala = 1; S.pos = 0; S.bucle = null; App.parte = ''; S.preparar(items); App.ruta = ruta; S.play(desde || 0); };
  App.itemDe = (o, x, bpm, tr) => { let t = o.abc ? D.abcCorto(o) : o.g ? Acordes.abcDeRejilla(o.g, o.m, o.k) : null; if (!t) return null; if (tr) t = Abc.transpose(t, tr); return { id: o.id, t: o.t, abc: t, m: o.m || '4/4', r: o.r, x: x || 3, bpm: bpm || App.bpmDe(o), tr: tr || 0 }; };
  App.pintaRep = () => pintaRep();
  const actual = () => S.cola.length ? S.cola[S.segEn(S.ahora())] : null;
  function pintaRep() {
    const Z = $('#rep'); if (!S.cola.length || !S.T) { Z.hidden = true; return; } Z.hidden = false; const it = actual(), i = S.segEn(S.ahora()), bpm = Math.round(it.bpm * S.op.escala);
    if (!Z.firstChild) Z.innerHTML = `<div class="av" id="rav"><u></u><i></i></div><div class="fila"><button type="button" class="play" data-a="alterna"></button><a class="que" id="rque"><b></b><small></small></a><button type="button" class="bpm" data-a="panel"><span></span> <small></small></button>${icono('panel', 'ajuste', 'Speed, loop and sound')}</div>`;
    const p = $('.play', Z); p.innerHTML = ic(S.sonando || S.cargando ? 'pausa' : 'play', 'lleno'); p.setAttribute('aria-label', S.sonando ? 'Pause' : 'Play'); $('#rque').href = '#' + App.ruta; $('#rque b').textContent = it.t;
    $('#rque small').textContent = (S.cola.length > 1 ? (i + 1) + ' of ' + S.cola.length + ' · ' : '') + (S.cargando ? 'Loading sound…' : S.bucle ? 'Loop: ' + (App.parte || 'section') : S.sonando ? 'Playing' : 'Paused') + ' · ' + S.INST[it.inst || S.op.inst];
    $('.bpm span', Z).textContent = bpm; $('.bpm small', Z).textContent = Abc.beatLen(it.m) === 3 ? 'dotted q.' : 'quarter'; $('.bpm', Z).setAttribute('aria-label', bpm + ' ' + $('.bpm small', Z).textContent + '. Tempo in ' + D.pulso(it.m) + ' per minute. Change the speed');
    const u = $('#rav u'); if (S.bucle) { u.style.left = S.bucle[0] / S.len * 100 + '%'; u.style.width = (Math.min(S.bucle[1], S.len) - S.bucle[0]) / S.len * 100 + '%'; } else u.style.width = 0; barra(S.ahora());
    for (const b of $$('[data-a=oyev]')) b.innerHTML = ic(S.sonando && S.cola.length === 1 && it.id === b.dataset.id ? 'pausa' : 'play');
    for (const b of $$('[data-a=toca]')) { const s = S.sonando && App.o && it.id === App.o.id; b.innerHTML = ic(s ? 'pausa' : 'play') + `<span>${s ? 'Pause' : App.o && !App.o.abc ? 'Chords' : 'Play'}</span>`; }
  }
  App.pintaRep = pintaRep;
  const barra = p => { const i = $('#rav i'); if (i) i.style.width = Math.min(100, p / (S.len || 1) * 100) + '%'; };
  let segAnt = -1, dedo = 0; addEventListener('pointerdown', () => { dedo = performance.now(); }, true); addEventListener('wheel', () => { dedo = performance.now(); }, { capture: true, passive: true });
  function visible(H, k, pane, alt) { const r = H.caja(k); if (!r || !pane) return; const q = pane.getBoundingClientRect(); if (r.top < q.top + 60 || r.bottom > q.top + q.height * (alt || 0.72)) pane.scrollBy({ top: r.top - q.top - q.height * 0.28, behavior: 'smooth' }); }
  S.al((q, x) => {
    if (q === 'pos') {
      barra(x); const i = S.segEn(x); if (i !== segAnt) { segAnt = i; pintaRep(); App.alCambiar && App.alCambiar(i); } const it = S.cola[i], n = S.sonando && !S.enCuenta() ? S.notaEn(x) : null, b = S.compasEn(x);
      for (const v of App.vistas) {
        const mio = v.x !== undefined ? v.x === i && App.ruta === v.ruta : it && v.id === it.id;
        if (v.H) { const k = mio && n ? n.e : -1; if (k !== -1 && k !== v.H.act) { const nl = v.H.lin[k]; if (nl !== v.lin && performance.now() - dedo > 2500) { v.lin = nl; visible(v.H, k, v.pane); } } if (S.sonando || k >= 0) v.H.marca(k); }
        if (v.rej && b) { const c = mio && S.sonando ? b.bar : -1; if (c !== v.bar) { v.bar = c; for (const s of $$('.cc .on', v.rej)) s.classList.remove('on'); const s = c >= 0 && $(`[data-bar="${c}"]`, v.rej); if (s) s.classList.add('on'); } }
      }
    } else if (q === 'aviso') aviso(x); else { if (q === 'estado' && !S.sonando) for (const v of App.vistas) { v.H && v.H.marca(-1); v.bar = null; if (v.rej) for (const s of $$('.cc .on', v.rej)) s.classList.remove('on'); } pintaRep(); if (App.panel) App.panel(q); }
  });

  /* partes del tune como tramos de la línea de tiempo */
  function tramos() {
    const it = actual(), i = S.segEn(S.ahora()), R = S.T.seg[i].R, out = []; const A = Acordes.partes(R);
    for (const p of A) { const a = p.c[0].i, z = p.c[p.c.length - 1].i; let ini = null, fin = null; for (let k = 0; k < S.T.B.length; k++) { const b = S.T.B[k]; if (b.x !== i) continue; const dentro = b.bar >= a - (R.bars[a - 1] && R.bars[a - 1].d < 5 && b.bar === a - 1 && /\|:/.test(R.bars[a - 1].left) ? 1 : 0) && b.bar <= z; if (dentro) { if (ini === null) ini = k; fin = k; } else if (ini !== null) break; } if (ini !== null) out.push({ n: 'Part ' + p.l, r: S.tramo(ini, fin) }); }
    return out;
  }
  function eligeCompas(k) {
    const R = App.H.R, bar = R.ev[k].bar, s = App.selB; if (s.a === undefined) { s.a = bar; pintaBucle(bar, bar); aviso('Now tap the last bar of the loop.'); return; }
    const [a, z] = [Math.min(s.a, bar), Math.max(s.a, bar)]; App.selB = null; if (S.cola.length !== 1 || S.cola[0].id !== App.o.id) { S.pausa(); cargaEnRep(); }
    const A = S.T.B.find(b => b.bar === a), Z = A && S.T.B.find(b => b.bar === z && b.t >= A.t); if (!Z) { aviso('Those bars are not played one after the other. Choose another stretch.'); return; }
    App.parte = 'bars ' + (R.bars[a].no || a + 1) + ' to ' + (R.bars[z].no || z + 1); S.ponBucle([A.t, Z.t + Z.d]); pintaBucle(a, z); S.play();
  }
  function pintaBucle(a, z) { const R = App.H && App.H.R; if (!R) return; const L = []; R.ev.forEach((e, i) => { if (e.bar >= a && e.bar <= z) L.push(i); }); App.H.pinta(L, 'bucle'); }

  function panel() {
    if (App.panel) return; const d = hoja('Playback', '', () => { App.panel = null; Mezcla.guarda(); });
    const pinta = () => {
      const it = actual(); if (!it) return; const bpm = Math.round(it.bpm * S.op.escala), [e, s] = D.marcas(it), B = tramos();
      d.cuerpo.innerHTML = `<div class="tempo"><button type="button" class="b" data-t="-4" aria-label="Slower">${ic('menos')}</button><div style="text-align:center"><span class="gran"><span id="pbpm">${bpm}</span><small>${esc(D.pulso(it.m))} per minute<span class="largo2">, <span id="ppc">${Math.round(S.op.escala * 100)}</span>&nbsp;%</span></small></span></div><button type="button" class="b" data-t="4" aria-label="Faster">${ic('mas')}</button></div>
<label class="sr" for="ptempo">Speed</label><input type="range" id="ptempo" min="${Math.round(e * 0.35)}" max="${Math.round(s * 1.35)}" value="${bpm}"><div class="chips w">${[['Very slow', Math.round(e * 0.6)], ['Practice', e], ['Session', s]].map(([t, v]) => `<button type="button" class="chip" data-v="${v}" aria-pressed="${v === bpm}">${t} <small>${v}</small></button>`).join('')}</div>
<h3>Loop</h3><div class="chips w"><button type="button" class="chip" data-b="no" aria-pressed="${!S.bucle}">Once</button><button type="button" class="chip" data-b="todo" aria-pressed="${!!S.bucle && App.parte === 'todo'}">Repeat all</button>${B.length > 1 ? B.map((b, i) => `<button type="button" class="chip" data-b="${i}" aria-pressed="${!!S.bucle && App.parte === b.n}">${esc(b.n)}</button>`).join('') : ''}${App.H && App.o && it.id === App.o.id ? '<button type="button" class="chip" data-b="sel">Choose bars</button>' : ''}</div>
<h3>Speed trainer</h3><div class="dos"><label class="c">Raise the tempo<select id="psube">${[0, 2, 3, 5, 8].map(n => `<option value="${n}"${S.op.sube === n ? ' selected' : ''}>${n ? '+' + n : 'No'}</option>`).join('')}</select></label><label class="c">Every how many times through<select id="pcada">${[1, 2, 4, 8].map(n => `<option value="${n}"${(S.op.cada || 1) === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label class="c">Up to<input type="number" id="pmeta" inputmode="numeric" min="30" max="300" value="${S.op.meta || ''}"></label></div>
<h3>Drone note</h3><div class="dos"><label class="c">Note<select id="pped">${[['', 'No'], ['tune', 'Each tune’s own'], ...Practica.NOTAS.map((n, i) => [String(i), Practica.nombre(i)])].map(([v, t]) => `<option value="${v}"${String(S.op.ped) === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label><label class="c">Drone volume<input type="range" id="pvp" min="0" max="1.4" step="0.05" value="${S.op.vp}"></label><label class="c">Bodhrán pitch<select id="pbt">${Practica.tonos(S.op.bt)}</select></label></div><label class="chk"><input type="checkbox" id="pped5"${S.op.ped5 ? ' checked' : ''}> Add the fifth to the drone</label>
<h3>What plays</h3>${Mezcla.mesa()}<h3>Second voice</h3><label class="chk"><input type="checkbox" id="pv2"${v2on() ? ' checked' : ''}> Write and play a second voice</label><div class="v2caja" data-r="${esc(it.r)}">${v2on() ? App.v2html(it.r) : ''}</div>
<h3>When playing</h3><label class="chk"><input type="checkbox" id="pent"${S.op.entrada ? ' checked' : ''}> One bar count-in</label><label class="chk"><input type="checkbox" id="prol"${S.op.rolls ? ' checked' : ''}> Play the written ornaments (rolls and grace notes, approximate)</label>
<label class="c">Swing<select id="psw">${[['', 'The usual one for each type'], ['0.5', 'Straight'], ['0.55', 'Light'], ['0.6', 'Medium'], ['0.667', 'Triplet']].map(([v, t]) => `<option value="${v}"${String(S.op.swing === null ? '' : S.op.swing) === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label><p class="nota">If there is no sound on an iPhone, check the silent switch.</p>`;
    }; pinta(); App.panel = q => { if (q === 'tempo') { const it = actual(), b = $('#pbpm', d); if (b && it) { const v = Math.round(it.bpm * S.op.escala); b.textContent = v; $('#ppc', d).textContent = Math.round(S.op.escala * 100); const r = $('#ptempo', d); if (document.activeElement !== r) r.value = v; for (const c of $$('[data-v]:not([data-v2])', d)) c.setAttribute('aria-pressed', +c.dataset.v === v); } } };
    const pon = v => { const it = actual(), [e, s] = D.marcas(it); v = Math.max(Math.round(e * 0.35), Math.min(Math.round(s * 1.35), v)); S.tempo(v / it.bpm); if (S.cola.length === 1 && D.id.has(it.id) && !D.id.get(it.id).tp && !D.id.get(it.id).bp) { G.prefs.ult = Object.assign({}, G.prefs.ult, { [it.r]: Math.round(v / D.mitad(it)) }); } };
    const rehaz = App.rehaz;
    d.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return; const it = actual();
      if (b.dataset.t) pon(Math.round(it.bpm * S.op.escala) + +b.dataset.t); if (b.dataset.v && !b.dataset.v2 && !b.dataset.mz) pon(+b.dataset.v);
      if (b.dataset.b) { const q = b.dataset.b; App.H && App.H.pinta([], 'bucle'); if (q === 'no') { App.parte = ''; S.ponBucle(null); } else if (q === 'todo') { App.parte = 'todo'; S.ponBucle(S.vuelta); } else if (q === 'sel') { App.selB = {}; const can = D.esCan(App.o); App.tab = can ? 'cancion' : 'partitura'; if (can) Canciones.pon('p'); d.close(); if (!$('#papel')) App.ver(App.o.id); aviso('Tap the first bar of the loop in the score.'); return; } else { const t = tramos()[+q]; App.parte = t.n; S.ponBucle(t.r); } pinta(); }
    });
    d.addEventListener('input', ev => { const t = ev.target, v = +t.value; if (t.id === 'ptempo') pon(v); if (t.id === 'pvp') { S.op.vp = v; S.pedalDelTune(); Mezcla.guarda(); } });
    d.addEventListener('change', ev => { const t = ev.target; if (t.id === 'pent') S.op.entrada = t.checked ? 1 : 0; if (t.id === 'prol') { S.op.rolls = t.checked; rehaz(); } if (t.id === 'psw') { S.op.swing = t.value === '' ? null : +t.value; rehaz(); } if (t.id === 'psube') { S.op.sube = +t.value; if (S.op.sube && !S.bucle) { App.parte = 'todo'; S.ponBucle(S.vuelta); pinta(); } Mezcla.guarda(); } if (t.id === 'pcada') { S.op.cada = +t.value; Mezcla.guarda(); } if (t.id === 'pmeta') { S.op.meta = t.value ? Math.max(30, Math.min(300, +t.value)) : 0; Mezcla.guarda(); } if (t.id === 'pped' || t.id === 'pped5') { if (t.id === 'pped') S.op.ped = t.value; else S.op.ped5 = t.checked; S.pedalDelTune(); Mezcla.guarda(); } if (t.id === 'pbt') { S.op.bt = +t.value; Mezcla.guarda(); } if (t.id === 'pv2') A.v2(); });
  }

  /* ---------- añadir a un set ---------- */
  App.anadirASet = function (o) {
    const L = [...G.sets.values()].sort((a, b) => (b.cam || '') < (a.cam || '') ? -1 : 1), tipo = s => { const q = s.t[0] && D.id.get(s.t[0].id); return q ? q.r : ''; };
    L.sort((a, b) => (tipo(b) === o.r) - (tipo(a) === o.r));
    const d = hoja('Add to a set', `<div class="fila-b"><button type="button" class="b p" data-n>${ic('mas')}New set with this tune</button></div><ul class="l">${L.map(s => `<li><button type="button" class="cu" style="border:0;background:none;text-align:left;padding:6px 0" data-s="${s.id}"><span class="nom">${esc(s.n)}</span><small>${s.t.map(x => esc((D.id.get(x.id) || { t: 'deleted tune' }).t)).join(', ') || 'empty'}</small></button></li>`).join('')}</ul>`);
    d.addEventListener('click', e => {
      const n = e.target.closest('[data-n]'), b = e.target.closest('[data-s]'); if (!n && !b) return; d.close();
      if (n) { const s = G.pon('sets', { id: G.nuevoId(), n: o.t, t: [{ id: o.id, x: D.vueltas(o), tr: App.tr || 0 }], nota: '' }); location.hash = 'set-' + s.id; }
      else { const s = JSON.parse(JSON.stringify(G.sets.get(b.dataset.s))); s.t.push({ id: o.id, x: D.vueltas(o), tr: App.tr || 0 }); G.pon('sets', s); aviso('Added to “' + s.n + '”.', 'Undo', () => G.deshacer('sets', s.id)); }
    });
  };

  /* ---------- acciones ---------- */
  const A = App.acciones = {
    tipo: b => { const v = b.dataset.v; if (!v) F.tipos.clear(); else F.tipos.has(v) ? F.tipos.delete(v) : F.tipos.add(v); pintaChips(); buscaYpinta(); },
    filtros: hojaFiltros, limpiar: () => { limpia(); listaTunes(); }, masfilas: masFilas,
    notas: () => { F.notas = !F.notas; F.q = ''; listaTunes(); $('#q').focus(); if (F.notas) $('#cuantos').textContent = 'Find a tune from a fragment, in any key.'; },
    /* el logotipo lleva a la portada, y detrás deja la lista como al entrar: sin filtros y por orden alfabético */
    inicio: () => { deCero(); G.prefs.orden = F.orden = 'titulo'; G.guardaPrefs(); if (App.sec === 'tunes') { listaTunes(); $('#lista').scrollTop = 0; } else if (App.sec === 'ingleses') App.sec = ''; $('#pq').value = ''; if (App.por) $('#portada').scrollTop = 0; else location.hash = 'inicio'; },
    az: () => { G.prefs.orden = F.orden = F.orden === 'titulo' ? 'libros' : 'titulo'; G.guardaPrefs(); listaTunes(); const b = $('[data-a=az]'); if (b) b.focus(); },
    incipits: () => { G.prefs.sininc = !G.prefs.sininc; G.guardaPrefs(); listaTunes(); },
    fav: b => { const f = b.dataset.f; G.marca('fav', f, G.marcas.fav[f] ? null : 1); for (const x of $$('[data-a=fav]')) if (x.dataset.f === f) x.setAttribute('aria-pressed', !!G.marcas.fav[f]); },
    estado: b => { const f = b.dataset.f, n = ((G.marcas.est[f] || 0) + 1) % 3; G.marca('est', f, n); b.innerHTML = ic(n === 2 ? 'hecho' : n === 1 ? 'libro' : 'marca'); const t = n === 2 ? 'I know it' : n === 1 ? 'Learning' : 'Mark as learning'; b.setAttribute('aria-label', t); b.title = t; aviso(n === 2 ? 'Marked: I know it.' : n === 1 ? 'Marked: learning.' : 'Mark removed.'); },
    verindice: () => { F.marcas.delete('abc'); listaTunes(); },
    otravez: () => listaTunes(),
    tab: b => { App.tab = b.dataset.v; if (App.enCan && App.o.le) App.tabC = App.tab; for (const x of $$('.tabs [role=tab]')) { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; } $('#tabc').setAttribute('aria-labelledby', b.id); App.pon = null; pintaTab(); const z = $('#ficha'), t = $('.tabs').offsetTop; if (z.scrollTop > t) z.scrollTop = t; },
    tr: b => { App.tr += +b.dataset.v; if (App.tr > 11 || App.tr < -11) App.tr = 0; pintaTono(); const s = S.sonando && S.cola.length === 1 && S.cola[0].id === App.o.id; pintaTab(); if (s) { const p = S.ahora(), e = S.op.escala, q = S.bucle, n = App.parte; S.pausa(); cargaEnRep(); S.op.escala = e; S.bucle = q; App.parte = n; const en = S.op.entrada; S.op.entrada = 0; S.play(p); S.op.entrada = en; } else if (!S.sonando) cargaEnRep(); },
    zoom: b => { G.prefs.zoom = Math.max(0.6, Math.min(2.2, Math.round(((pref().zoom || 1) + b.dataset.v * 0.15) * 100) / 100)); G.guardaPrefs(); dibuja(); },
    verletra: b => { G.prefs.sinlet = pref().sinlet !== true; b.setAttribute('aria-pressed', !G.prefs.sinlet); App.mudo = true; G.guardaPrefs(); App.mudo = false; dibuja(); },
    v2: () => App.alternaV2(), mezcla: () => { panel(); const m = $('dialog[open] .mesa'); if (m) m.scrollIntoView({ block: 'start' }); },
    veracordes: b => { G.prefs.sinac = pref().sinac !== true; b.setAttribute('aria-pressed', !G.prefs.sinac); G.guardaPrefs(); dibuja(); },
    tablat: b => { G.prefs.tab = pref().tab ? '' : 'mandolin'; b.setAttribute('aria-pressed', !!G.prefs.tab); G.guardaPrefs(); if (G.prefs.tab && App.v2on()) aviso('There is no room for tablature with the second part written out: turn the second part off to see it.'); dibuja(); },
    letras: b => { G.prefs.letras = !pref().letras; b.setAttribute('aria-pressed', G.prefs.letras); G.guardaPrefs(); dibuja(); },
    poner: () => { const suya = App.enCan ? 'cancion' : 'partitura'; if (App.enCan) Canciones.pon('pa'); if (App.tab !== suya) { App.tab = suya; App.pon = { k: -1 }; App.ver(App.o.id); App.pon = { k: -1 }; } else App.pon = App.pon ? null : { k: -1 }; if (App.pon && G.prefs.sinac) { G.prefs.sinac = false; } const x = App.pon; pintaTab(); App.pon = x; pintaPon();
      /* la música sube para que el teclado de acordes no la tape */
      const z = $('#ficha'), p = $('#papel'); if (x && p) { const d = p.getBoundingClientRect().top - z.getBoundingClientRect().top - 62; if (d > 20) z.scrollTop += d; } },
    acorde: b => ponAcorde(b.dataset.v), ponsig: () => mueve(1), ponant: () => mueve(-1),
    otroacorde: () => { const d = hoja('Another chord', `<label class="c">Chord name (Em, D7, G/B, Asus4)<input type="text" id="oac" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button type="button" class="b p" id="oacb">Add</button><p class="nota" id="oace" role="alert"></p>`); const f = () => { let v = $('#oac', d).value.trim().replace(/♯/g, '#').replace(/♭/g, 'b'); v = v.charAt(0).toUpperCase() + v.slice(1); if (!Abc.parseChord(v)) { $('#oace', d).textContent = 'I do not recognise that chord. Examples: Am, F#m, C/E, D7, Gsus4.'; return; } d.close(); ponAcorde(v); }; $('#oacb', d).onclick = f; $('#oac', d).addEventListener('keydown', e => { if (e.key === 'Enter') f(); }); $('#oac', d).focus(); },
    deshacer: () => {
      const y = $('#ficha').scrollTop, id = App.o.id, base = App.o.base, pon = App.pon; if (!G.deshacer('tunes', id)) return; D.ponMias(G.todosTunes());
      if (D.id.get(id)) return repinta(y);
      /* se ha deshecho la creación de la versión: se vuelve al original */
      App.o = null; App.salta = true; location.hash = 't-' + base; App.ver(base); if (pon) { App.pon = pon; pintaTab(); } $('#ficha').scrollTop = y;
    },
    toca: () => { if (S.sonando && S.cola.length === 1 && S.cola[0].id === App.o.id) return S.pausa(); if (S.cola.length !== 1 || S.cola[0].id !== App.o.id) { S.pausa(); cargaEnRep(); } S.play(); }, alterna: () => S.alterna(), panel,
    atriltune: b => App.abreAtril(!!b.dataset.p), oyev: b => { const id = b.dataset.id; if (S.sonando && S.cola.length === 1 && S.cola[0].id === id) return S.pausa(); App.tocaCola([App.itemDe(D.id.get(id), 1)], 't-' + id); },
    aset: () => App.anadirASet(App.o), pasa: () => Compartir.tune(App.o), sugiere: () => sugiere(), nivel: b => sugiere(b.dataset.v), cierrasug: () => { $('#sug').textContent = ''; },
    oyesug: () => { S.pausa(); cargaEnRep(App.sug, ' (suggested chords)'); S.play(); },
    usasug: () => { let t = App.sug; if (App.tr) t = Abc.transpose(t, -App.tr); /* solo se copian los acordes: la melodía es la del original */ const L = []; Abc.parse(t).bars.forEach(b => b.chords.forEach(c => { if (!c.alt) L.push({ e: c.e, t: c.t }); })); const abc = Acordes.aplicar(D.abcCorto(App.o), L); guardaMusica(App.o, abc.slice(Abc.splitHeader(abc).bodyAt).trimEnd()); App.ver(App.o.id); S.pausa(); cargaEnRep(); aviso('Saved in your version.', 'Undo', () => A.deshacer()); },
    oye: b => S.probar(Acordes.notasDe(b.dataset.f, b.dataset.t).map(x => x + (pref().cej || 0))),
    copiaabc: () => UI.copia($('#pabc').textContent), bajaabc: () => UI.baja(UI.fichero(App.o.t) + '.txt', $('#pabc').textContent), edita: () => { location.hash = 'editar-' + App.o.id; }, imprime: () => Imprimir.hojaTune(App.o, App.tr), descarga: () => Exportar.tune(App.o, App.tr), historia: () => Historia.abre(App.o),
    borratune: () => UI.pregunta('Delete this version', 'This deletes “' + App.o.t + '”.' + (App.o.base ? ' The sets and sessions that use it go back to the version in the book.' : ''), 'Delete', () => {
      const o = App.o, T = []; /* los sets y sesiones que la usan pasan a la versión del libro */
      if (o.base) for (const c of ['sets', 'sesiones']) for (const d of [...G[c].values()]) { const q = JSON.parse(JSON.stringify(d)); let n = 0; for (const L of c === 'sets' ? [q.t] : q.i.map(x => x.t || [])) for (const x of L) if (x.id === o.id) { x.id = o.base; n++; } if (n) { G.pon(c, q); T.push([c, q.id]); } }
      G.quita('tunes', o.id); location.hash = o.base ? 't-' + o.base : 'tunes';
      aviso('Version deleted.', 'Undo', () => { G.deshacer('tunes', o.id); for (const [c, id] of T) G.deshacer(c, id); location.hash = 't-' + o.id; });
    })
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled || b.closest('dialog')) return; const f = A[b.dataset.a]; if (f) { e.preventDefault(); f(b, e); } });
  document.addEventListener('change', e => { if (e.target.id === 'afin') { G.prefs.afin = e.target.value; G.guardaPrefs(); pintaTab(); } if (e.target.id === 'cej') { G.prefs.cej = +e.target.value; G.guardaPrefs(); pintaTab(); } if (e.target.id === 'dsel') { G.prefs.digi = e.target.value; App.mudo = true; G.guardaPrefs(); App.mudo = false; pintaDigi(); } });
  /* flechas, Inicio y Fin para pasar de una pestaña a otra */
  document.addEventListener('keydown', e => {
    const t = e.target.closest && e.target.closest('[role=tab]'); if (!t || e.ctrlKey || e.altKey || e.metaKey) return; const L = $$('[role=tab]', t.parentNode), n = L.length, i = L.indexOf(t), k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
    if (k === undefined) return; e.preventDefault(); const z = L[(k + n) % n]; z.click(); z.focus(); z.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  document.addEventListener('keydown', e => { if (e.code === 'Space' && !/INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY/.test(e.target.tagName) && S.cola.length && !$('dialog')) { e.preventDefault(); S.alterna(); } });

  /* ---------- rutas ---------- */
  App.secciones.tunes = { t: 'Atril, Celtic music', lista: listaTunes }; App.secciones.ingleses = { t: 'English tunes', lista: listaTunes };
  App.ruta0 = '';
  function ruta() {
    if (!D.listo) return; let h = 'tunes'; try { h = decodeURIComponent(location.hash.slice(1)) || 'inicio'; } catch (e) { /* dirección mal escrita */ } const m = /^(t|set|ses|editar|curso|lec)-(.+)$/.exec(h), ab = root.Compartir && /^abre-([\w-]+)$/.exec(h), en = /^(enlaces|canales|gente|afinador|metronomo|pedales|practica)(-[a-z0-9-]+)?$/.test(h); let sec = App.sec, det = false;
    if (App.salta) { App.salta = false; App.det = true; App.ruta0 = h; cab(); return; }
    if (App.dejar && App.dejar(h) === false) return;
    App.por = Primero.sitio(); if (App.por) h = 'tunes'; /* en la portada, la lista de tunes queda preparada detrás */
    if (ab) { Compartir.abre(ab[1]); return; }
    if (m) { det = true; sec = { t: !$('#lista').firstChild ? ((D.id.get(m[2]) || {}).b === 'ca' ? 'canciones' : 'tunes') : App.sec, set: 'sets', ses: 'sesiones', editar: 'tunes', curso: 'aprender', lec: 'aprender' }[m[1]]; if (m[1] === 't' && ancho() && App.sec !== 'tunes') sec = App.sec; } else if (h === 'nuevo') { det = true; sec = 'tunes'; } else if (en) { det = true; sec = 'mas'; } else sec = App.secciones[h] ? h : 'tunes';
    if (sec !== App.sec || !$('#lista').firstChild) { App.sec = sec; App.secciones[sec].lista(); $('#lista').scrollTop = 0; }
    App.det = det; document.body.classList.toggle('det', det); if (m || h === 'nuevo' || en) { App.atras = m && m[1] === 't' && /^(set|ses|curso|lec)-/.test(App.ruta0) ? App.ruta0 : m && m[1] === 'lec' ? 'curso-' + m[2].replace(/-\d+$/, '') : sec; }
    if (h !== 'nuevo' && !(m && m[1] === 'editar')) App.edit = null;
    if (m && m[1] === 't') App.ver(m[2]); else if (m && m[1] === 'editar') Editor.abre(m[2]); else if (h === 'nuevo') Editor.abre(null); else if (m) App.secciones[sec].ver(m[2], m[1]); else if (en) h === 'gente' ? Historia.gente() : /^(afinador|metronomo)/.test(h) ? Taller.ver(h) : /^(pedales|practica)$/.test(h) ? Practica.ver(h) : Enlaces.ver(h); else if (App.por) portada(); else if (ancho()) defecto(sec);
    if (det) App.ruta0 = h; cab(); for (const a of $$('#nav a')) { if (!App.por && a.hash.slice(1) === (App.sec === 'ingleses' ? 'tunes' : App.sec)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  }
  const ancho = () => matchMedia('(min-width:900px)').matches; App.ancho = ancho;
  /* sin haber elegido nada, al lado de la lista no se abre ningún tune */
  function defecto(sec) { const z = $('#ficha'); if (App.secciones[sec].defecto) App.secciones[sec].defecto(z); else if (App.o) App.ver(App.o.id); else z.innerHTML = `<div class="vacio"><h2>Choose a tune</h2><p>Tap one on the list and its score will appear here, with its chords, its sound and its history.</p><div class="fila-b"><a class="b" href="#inicio">How it works</a></div></div>`; }
  /* la portada está escrita en index.html. Las notas de sus compases son las primeras de un tune de verdad y se encienden cuando suena; en silencio queda encendida la 9, de muestra */
  function portada() {
    const Z = $('#portada'), b = $('[data-a=oyev]', Z), N = $$('.pent [data-e]', Z), ve = k => { for (const n of N) n.classList.toggle('suena', +n.dataset.e === (k < 0 ? 9 : k)); }; b.disabled = false;
    App.vistas = App.vistas.filter(v => v.fija); App.vistas.push({ id: b.dataset.id, H: { act: -1, lin: [], marca(k) { if (k !== this.act) ve(this.act = k); } } });
  }
  const SECN = { tunes: 'Tunes', ingleses: 'English tunes', canciones: 'Songs', sets: 'Sets', sesiones: 'Sessions', aprender: 'Learn', mas: 'More' };
  /* el título de la pestaña dice dónde se está: el tune, el set, la lección o el apartado. Se rehace cuando llega lo que tardaba */
  function titulo() { const h = App.det && $('#ficha h2'), t = App.det ? (h ? h.textContent.trim() : SECN[App.sec]) : App.por ? '' : SECN[App.sec]; document.title = !root.ATRIL ? (t ? t + ' · ' : '') + 'Atril, Celtic music' : t ? t + ' · ' + root.ATRIL.nombre : root.ATRIL.nombre + ': scores, chords and sound for Irish music'; }
  new MutationObserver(() => { if (D.listo) titulo(); }).observe($('#ficha'), { childList: true });
  function cab() { const v = $('#volver'); v.href = '#' + (App.atras || App.sec); $('#marca span').textContent = App.det && !ancho() ? SECN[/^(set|ses|curso|lec)-/.test(App.atras || '') ? { set: 'sets', ses: 'sesiones', curso: 'aprender', lec: 'aprender' }[App.atras.split('-')[0]] : App.sec] : root.ATRIL ? root.ATRIL.nombre : 'Atril, Celtic music'; titulo(); estadoNube(); }
  function estadoNube() { const b = $('#nube'); const m = G.fallo ? 'fallo' : G.modo; b.innerHTML = ic(m === 'fallo' ? 'alerta' : m === 'local' ? 'local' : m === 'cargando' || G.pend ? 'sube' : 'nube'); const t = G.fallo || (m === 'nube' ? (G.pend ? 'Saving…' : 'Everything saved on the page') : m === 'cargando' ? 'Connecting to storage…' : 'Saved only in this browser'); b.setAttribute('aria-label', t); b.title = t; }
  /* fondo claro u oscuro: el botón cambia al contrario del que se ve; las tres opciones están en Más */
  const ponFondo = m => { G.prefs.tema = m; G.guardaPrefs(); Primero.pon(m); }; A.tema = () => ponFondo(Primero.oscuro() ? 'claro' : 'oscuro'); A.fondo = b => ponFondo(b.dataset.v);
  const pintaFondo = () => { const b = $('#tema'), o = Primero.oscuro(), t = o ? 'Switch to light background' : 'Switch to dark background'; b.innerHTML = ic(o ? 'sol' : 'luna'); b.setAttribute('aria-label', t); b.title = t; for (const x of $$('[data-a=fondo]')) x.setAttribute('aria-pressed', x.dataset.v === Primero.modo); };
  Primero.al(pintaFondo); pintaFondo();
  App.estadoNube = estadoNube; A.nube = () => aviso($('#nube').title + (G.modo === 'local' && !G.fallo ? '. Make a copy from More.' : '.'));
  G.al(q => {
    if (!D.listo) return;
    if (D.completo && !D.conIngleses && /^(sets|sesiones|tunes|todo|compart)$/.test(q) && usaIngleses()) D.cargarIngleses().then(() => { D.ponMias(G.todosTunes()); if (App.alDatos) App.alDatos('todo'); ruta(); }, () => { }); if (q === 'tunes' || q === 'todo' || q === 'compart') { D.ponMias(G.todosTunes()); if (enTunes() && !App.edit) App.refrescaLista(); if (App.o && App.det && !D.id.get(App.o.id) && App.ruta0 === 't-' + App.o.id) ruta(); else if (App.pend === location.hash) { App.pend = null; ruta(); } }
    if (/^(sets|sesiones|todo|aqui|compart)$/.test(q) && App.alDatos) App.alDatos(q);
    if (q === 'prefs') Primero.pon(G.prefs.tema); if (q === 'prefs' && !App.mudo) { if (!S.sonando) { Object.assign(S.op, Mezcla.lee(G.prefs.son)); App.ponV2(); } if (App.o && App.det && !App.pon && !App.edit) App.ver(App.o.id); }
    estadoNube();
  });

  /* ---------- arranque ---------- */
  /* al imprimir, la partitura se dibuja al ancho del papel; después, al de la pantalla */
  addEventListener('beforeprint', () => { if (D.listo && $('#papel')) { App.hojaA4 = 690; dibuja(); } }); addEventListener('afterprint', () => { if (App.hojaA4) { App.hojaA4 = 0; dibuja(); } });
  let rz = 0, wAnt = innerWidth; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (innerWidth === wAnt) return; wAnt = innerWidth; if (!D.listo) return; if ($('#papel')) dibuja(); else if (App.sec === 'aprender') Aprender.redibuja(); for (const n of $$('.inc')) { n.textContent = ''; } P.vigila($$('.inc')); cab(); if (ancho() && !App.det && !App.por) defecto(App.sec); }, 180); });
  const PESO = 860303; /* bytes de los datos de arranque */
  App.iniciar = async function (guardado) {
    const b = $('#carga i'), t = $('#carga p');
    try { await D.cargar(n => { if (b) b.style.width = Math.min(98, n / PESO * 100) + '%'; }); } catch (e) { if (await Primero.arregla()) return; Primero.sinPrevia(); t.textContent = 'The tunes could not be loaded. Check your connection and open the page again.'; return; }
    /* la primera pantalla escrita deja paso a la de verdad, una vez que se ha visto: se conserva lo tecleado, el foco y la altura */
    if ($('#previa')) await new Promise(r => { const t = setTimeout(r, 150); requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); r(); }))); });
    const pv = $('#previa'), caja = pv && $('#q', pv), foco = caja && document.activeElement === caja, alto = $('#lista').scrollTop, dicho = caja ? caja.value : ''; if (pv) App.previa = JSON.parse(pv.dataset.n || 'null'); $('#lista').textContent = '';
    Primero.entera(); G.iniciar(); D.sinProp = !!G.prefs.noprop; Primero.pon(G.prefs.tema); if (root.ATRIL && root.ATRIL.publica) F.marcas.add('abc'); Object.assign(S.op, Mezcla.lee(G.prefs.son)); App.ponV2(); if (guardado && guardado.h) App.recupera(guardado); if (!F.q) F.q = dicho || Primero.dicho; D.ponMias(G.todosTunes());
    App.sec = ''; const h = location.hash; if (/^#(t|editar)-k/.test(h) || /^#(set|ses)-k/.test(h)) App.pend = h; App.sec = 'tunes'; ruta(); addEventListener('hashchange', ruta);
    if (foco && $('#q')) { const q = $('#q'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); } else if (alto && $('#tl')) $('#lista').scrollTop = alto;
    if ($('#ficha').querySelector('.vacio') && App.pend) $('#ficha').innerHTML = '<div class="vacio"><p>Opening…</p></div>';
    fondo(0);
  };
  /* segunda parte de la biblioteca: si falla la red, se vuelve a intentar */
  const usaIngleses = () => { const t = JSON.stringify([[...G.sets.values()], [...G.sesiones.values()], G.todosTunes().map(o => o.base), G.compart && [...G.compart.sets.values(), ...G.compart.sesiones.values()]]); return [...new Set(t.match(/"(?:bf|vm)\d+"/g) || [])].some(x => !D.id.has(x.slice(1, -1))); };
  async function fondo(n) {
    try { await D.cargarFondo(); } catch (e) { if (n < 6) setTimeout(() => fondo(n + 1), 2000 * 2 ** n); else { App.previa = null; if (App.sec === 'tunes' && !App.edit && $('#ctipos')) { pintaChips(); App.refrescaLista(); } } return; }
    /* los sets, sesiones y versiones propias pueden llevar tunes ingleses */
    if (usaIngleses()) { try { await D.cargarIngleses(); } catch (e) { /* se ven como «tune borrado» hasta que vuelva la red */ } }
    G.recasa(); D.ponMias(G.todosTunes()); if (App.sec === 'tunes' && !App.edit && $('#ctipos')) { pintaChips(); App.refrescaLista(); }
    if (App.sec === 'canciones' && !App.espera) Canciones.refresca(); if (App.alDatos) App.alDatos('todo'); const e = document.activeElement, escribe = e && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && $('#ficha').contains(e);
    if (App.espera) { App.espera = false; ruta(); } else if (App.o && !App.edit && !App.pon && !S.sonando && !escribe && !document.querySelector('dialog[open]') && $('#tabc') && D.versiones(App.o).some(v => /^(ks|ki|fs|nd|ph)$/.test(v.b) || D.FUENTES[v.b].su || D.FUENTES[v.b].dp)) App.ver(App.o.id);
  }
  App.estado = () => ({ h: location.hash, q: F.q, n: F.notas, o: F.orden, a: F.agrupar, s: ['tipos', 'tonos', 'fuentes', 'marcas', 'niveles', 'paises', 'siglos'].map(k => [...F[k]]), tr: App.tr, tab: App.tab, ed: App.edit ? Editor.borrador() : null });
  App.recupera = s => { F.q = s.q || ''; F.notas = !!s.n; F.orden = s.o || ORD(); F.agrupar = s.a !== false; ['tipos', 'tonos', 'fuentes', 'marcas', 'niveles', 'paises', 'siglos'].forEach((k, i) => { F[k] = new Set((s.s || [])[i] || []); }); App.trPend = s.tr || 0; App.tab = s.tab === 'letra' ? 'cancion' : s.tab || 'partitura'; App.borr = s.ed || null; if (s.h && s.h !== location.hash) history.replaceState(null, '', s.h); };
  App.ruta1 = ruta; root.App = App;
})(self);
