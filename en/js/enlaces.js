/* Enlaces de interés y canales de YouTube, con categorías, orden alfabético y buscador. */
(function (root) {
  'use strict';
  const { $, esc, ic } = UI, D = Datos, E = { orden: 'cat', q: '' }; let X = null;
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
<p class="nota">The descriptions are our own. Addresses checked on ${esc(UI.fecha(X.fecha).replace(/^\S+ /, ''))}. Atril has no connection with these pages and is not responsible for what they publish.</p></div>`;
    $('#eq').addEventListener('input', e => { E.q = e.target.value; pinta(cual); }); $('#eo').addEventListener('change', e => { E.orden = e.target.value; pinta(cual); }); pinta(cual);
  };
  root.Enlaces = E;
})(self);
