/* Enlaces de interés y canales de YouTube, con categorías, orden alfabético y buscador. */
(function (root) {
  'use strict';
  const { $, esc, ic } = UI, D = Datos, E = { orden: 'cat', q: '' }; let X = null;
  /* páginas de Vashon Celtic Tunes que llevan a un tune de aquí: {v: {familia: [página, tono]}} */
  let F; const VA = 'https://www.vashonceltictunes.net/irish/';
  /* página de Henrik Norbeck con la partitura de un tune que aquí solo tiene ficha: {n: {familia: [tipo, número]}} */
  const HN = ([r, n]) => 'https://www.norbeck.nu/abc/display.asp?rhythm=' + encodeURIComponent(r).replace(/%20/g, '+') + '&ref=' + n;
  E.fuera = () => F || (F = fetch(Primero.ver('../data/fuera.json')).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { F = null; throw e; }));
  /* dónde está en su fuente la partitura de un tune que aquí solo va en ficha, {p: {familia: [[clave, dato, número]]}}: lo escribe build/ovh.py con cien/enlaces.json */
  const HARDY = 'https://pghardy.net/tunebooks/pgh_', CEO = 'https://www.ceolas.org/pub/tunes/abc.tunes/', EN = {
    nd: x => ['http://www.chezfred.org.uk/freds/music/tunes/' + x, 'On Eric Foxley\'s website'],
    ks: x => ['http://www.braccio.me/session/KingStreetTunebook.pdf#page=' + x, 'In King Street Sessions (PDF, sheet ' + x + ')'],
    ph: x => [HARDY + 'session_tunebook.pdf#page=' + x, 'In Paul Hardy\'s book (PDF, p. ' + x + ')'],
    px: x => [HARDY + 'xmas_tunebook.pdf#page=' + x, 'In Paul Hardy\'s Christmas book (PDF, p. ' + x + ')'],
    pp: x => [HARDY + 'possible_tunebook.pdf#page=' + x, 'In Paul Hardy\'s “Possible Tunebook” (PDF, p. ' + x + ')'],
    ps: () => [HARDY + 'songs_tunebook.pdf', 'In Paul Hardy\'s “Songs Tunebook” (PDF)'],
    jw: (x, n) => [CEO + 'sessionTunes.abc', 'In John B. Walsh\'s tunes (ABC, no. ' + n + ')'],
    ms: (x, n) => [CEO + 'Book' + x + '.abc', 'In “The Microphone\'s Rambles”, book ' + x + ' (ABC, no. ' + n + ')'],
    sc: x => ['https://library.bc.edu/ds/connolly/document/' + x + '.html', 'In Séamus Connolly\'s collection (PDF and recording)'],
    ob: (x, n) => [CEO + 'OBrien.abc', 'In Paddy O\'Brien\'s sets (ABC, set ' + n + ')'],
    fs: (x, n) => ['https://comhaltas.ie/music-more/session-tunes-foinn-seisiun/', 'In Foinn Seisiún, by Comhaltas (p. ' + n + ')'],
    nh: (x, n) => ['https://fiddle-tunes.nhcountrydance.com/', 'On the New Hampshire book\'s website (p. ' + n + ')'],
    cd: (x, n) => ['https://www.uticairish.org/tune-book.html', 'In the Craobh Dugan book (p. ' + n + ')'] };
  E.partitura = o => { const f = D.familia(o); E.fuera().then(x => { const h = $('#partis'); if (!h || h.dataset.f !== f) return; const L = (x.p && x.p[f] || []).filter(y => EN[y[0]]).map(([b, v, n]) => EN[b](v, n)); if (x.n && x.n[f]) L.push([HN(x.n[f]), 'On Henrik Norbeck\'s website']); if (x.v[f]) L.push([VA + 'vcpsm.htm?' + x.v[f][0] + '.jpg', 'En Vashon Celtic Tunes']);
      if (L.length) h.innerHTML = `<h3>Its score, on other websites</h3><div class="fila-b">${L.map(([u, t]) => `<a class="b mini" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`).join('')}</div><p class="nota">It opens on its own page, under its own terms.</p>`; }).catch(() => { });
    return `<div id="partis" data-f="${esc(f)}"></div>`; };
  /* acordes de otras webs: no se copian, se enlazan. El de TradChords busca el título; el de Vashon va a la página del mismo tune */
  E.acordes = (o, lat) => { const f = D.familia(o); E.fuera().then(x => { const h = $('#fuera'), v = x.v[f]; if (!h || h.dataset.f !== f) return; if (!v) return; const e = (u, t) => `<a class="b mini" href="${esc(VA + u)}" target="_blank" rel="noopener noreferrer">${t}</a>`; h.insertAdjacentHTML('beforeend', e('htmchords/' + v[0] + '.htm', 'Vashon Celtic Tunes' + (v[1] ? ', in ' + App.tono(v[1]) : '')));
      /* solo en la edición privada: Steve Austin ofrece su lista para hacerse un cuaderno propio, no para publicarla */
      if (x.g && x.g[f]) h.insertAdjacentHTML('afterend', App.rejilla(App.rejFicha(x.g[f]), lat) + `<p class="nota">Steve Austin's chords, at Vashon Celtic Tunes${v[1] ? ', in ' + App.tono(v[1]) : ''}. They are not published: they are only in this private edition.</p>`); }).catch(() => { });
    return `<h3>Chords on other websites</h3><div class="fila-b" id="fuera" data-f="${esc(f)}"><a class="b mini" href="https://tradchords.org/browse?search=${encodeURIComponent(Historia.titulo(o))}" target="_blank" rel="noopener noreferrer">TradChords</a></div><p class="nota">They open on their own page. Each one suggests its own chords, and they may be in another key.</p>`; };
  E.cargar = () => X ? Promise.resolve(X) : fetch(Primero.ver('data/enlaces.json')).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => X = j);
  const casa = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const fila = (x, cual) => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener noreferrer"><span class="nom">${esc(x.n)}</span><span class="de">${esc(x.d)}</span><small>${cual === 'canales' ? esc(x.e.join(', ')) : esc(casa(x.u)) + ' · in ' + esc(x.e)}${E.orden === 'az' ? ' · ' + esc(x.c) : ''}${x.nv ? ' · address quoted by another source, not opened' : ''}</small></a><span class="sale">${ic('sale')}</span></li>`;
  function pinta(cual) {
    const L = cual === 'enlaces' ? X.sitios : X.canales, q = D.norm(E.q).split(' ').filter(Boolean), V = L.filter(x => q.every(w => D.norm(x.n + ' ' + x.d + ' ' + x.c + ' ' + [].concat(x.e).join(' ')).includes(w))), az = (a, b) => D.norm(a.n) < D.norm(b.n) ? -1 : 1;
    $('#el').innerHTML = !V.length ? '<p class="nota">Nothing matches that search.</p>' : E.orden === 'az' ? `<ul class="l enl">${V.slice().sort(az).map(x => fila(x, cual)).join('')}</ul>` : [...new Set(L.map(x => x.c))].map(c => { const Y = V.filter(x => x.c === c).sort(az); return Y.length ? `<h3>${esc(c)}</h3><ul class="l enl">${Y.map(x => fila(x, cual)).join('')}</ul>` : ''; }).join('');
  }
  E.datos = () => X;
  E.ver = async function (cual) {
    const Z = $('#ficha'); App.o = null; App.H = null; App.id = null; App.vistas = App.vistas.filter(v => v.fija); Z.scrollTop = 0; Z.innerHTML = '<div class="vacio"><p>Opening…</p></div>';
    try { await E.cargar(); } catch (e) { Z.innerHTML = '<div class="vacio"><h2>The links could not be loaded</h2><p>Check your connection and try again.</p></div>'; return; }
    if (!location.hash.startsWith('#' + cual)) return; const si = cual === 'enlaces';
    Z.innerHTML = `<div class="hoja"><h2>${si ? 'Useful sites' : 'YouTube channels'}</h2><p class="alt">${si ? 'Sites for finding tunes, learning, working with ABC and meeting people to play with.' : 'To learn, to listen and to follow the thread.'} They open in another tab.</p>
<div class="fila-b" style="margin:14px 0 4px"><div class="chips w" role="group" aria-label="What to see"><a class="chip" href="#enlaces"${si ? ' aria-current="true"' : ''}>Sites <small>${X.sitios.length}</small></a><a class="chip" href="#canales"${si ? '' : ' aria-current="true"'}>YouTube <small>${X.canales.length}</small></a></div><select id="eo" aria-label="Order" style="width:auto"><option value="cat">By category</option><option value="az"${E.orden === 'az' ? ' selected' : ''}>A to Z</option></select></div>
<label class="sr" for="eq">Search links</label><input type="search" id="eq" autocomplete="off" placeholder="Search: concertina, ABC, festival…" value="${esc(E.q)}"><div id="el"></div>
<p class="nota">The descriptions are our own. Addresses checked in ${esc(UI.mes(X.fecha))}. Atril has no connection with these pages and is not responsible for what they publish.</p></div>`;
    $('#eq').addEventListener('input', e => { E.q = e.target.value; pinta(cual); }); $('#eo').addEventListener('change', e => { E.orden = e.target.value; pinta(cual); }); pinta(cual);
  };
  root.Enlaces = E;
})(self);
