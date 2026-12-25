/* Con qué tocar cada tune: lo impreso en los libros y lo que encaja por tipo, tonalidad y registro. */
(function (root) {
  'use strict';
  const { $, esc, ic, boton, icono, aviso } = UI, D = Datos, G = Guardar, S = Sonido, A = App.acciones, P = {};
  const nombre = o => esc(o.t), dato = o => (o.k ? App.tono(o.k) + ' · ' : '') + esc(D.corta(o));
  P.pinta = function (c) {
    const o = App.o, imp = Sugerir.impresos(o), f = D.familia(o), op = { fav: G.marcas.fav }, det = o.abc && o.b !== 'xm' ? Sugerir.siguiente([o], op).slice(0, 7) : [], del = o.abc && o.b !== 'xm' ? Sugerir.siguiente([o], Object.assign({ delante: true }, op)).slice(0, 5) : [];
    const mios = [...G.sets.values()].filter(s => s.t.length > 1 && s.t.some(x => { const q = D.id.get(x.id); return q && D.familia(q) === f; }));
    const cand = (x, lado) => `<li><a href="#t-${x.o.id}"><span class="nom">${nombre(x.o)}</span><small>${esc(D.tipo(x.o.r))} · ${dato(x.o)}</small>${x.m.map(m => `<small class="${m.prob ? 'prob' : m.ojo ? 'oj' : ''}">${esc(m.t)}</small>`).join('')}${x.m.some(m => m.prob) ? '' : '<small>[Propuesta]</small>'}</a><div class="dosb">${icono('oyepaso', 'play', 'Escuchar el paso con ' + x.o.t, `data-id="${x.o.id}" data-l="${lado}"`)}${icono('hazpar', 'mas', 'Crear un set con ' + x.o.t, `data-id="${x.o.id}" data-l="${lado}"`)}</div></li>`;
    c.innerHTML = `${mios.length ? `<h3 style="margin-top:6px">En mis sets</h3><ul class="l">${mios.map(s => `<li><a href="#set-${s.id}"><span class="nom">${esc(s.n)}</span><small>${s.t.map(x => { const q = D.id.get(x.id); return q ? D.familia(q) === f ? '<b>' + esc(q.t) + '</b>' : esc(q.t) : ''; }).join(' → ')}</small></a></li>`).join('')}</ul>` : ''}
<h3${mios.length ? '' : ' style="margin-top:6px"'}>Agrupaciones de los libros</h3>${imp.length ? `<ul class="l">${imp.map(x => `<li><a href="#set-${x.s.id}"><span class="nom">${esc(x.s.n)}</span><small class="prob">[${esc(D.citaSet(x.s))}]</small><small>${x.T.map(t => D.familia(t) === f ? '<b>' + esc(t.t) + '</b>' : esc(t.t) + (t.k ? ' (' + esc(Partitura.nombre(t.k, false)) + ')' : '')).join(' → ')}</small></a><div class="dosb">${icono('oyeimp', 'play', 'Escuchar el set ' + x.s.n, `data-id="${x.s.id}"`)}${icono('copiaimp', 'duplica', 'Copiar el set ' + x.s.n + ' a los míos', `data-id="${x.s.id}"`)}</div></li>`).join('')}</ul>` : '<p class="nota">Ningún libro del proyecto lo trae dentro de un set.</p>'}
${det.length ? `<h3>Para tocar detrás</h3><ul class="l">${det.map(x => cand(x, 'd')).join('')}</ul>` : ''}${del.length ? `<h3>Para tocar delante</h3><ul class="l">${del.map(x => cand(x, 'a')).join('')}</ul>` : ''}
${det.length ? `<div class="fila-b" style="margin-top:14px">${boton('tresdesde', 'varita', 'Montar un set que empiece por este', { c: 'p' })}</div><p class="nota">El botón de reproducir toca el final de un tune y el principio del otro. Primero salen las parejas impresas en algún libro; las demás son [Propuesta] y se ordenan por tipo, cambio de tonalidad, registro y lo conocidas que son.</p>` : ''}`;
  };
  Object.assign(A, {
    /* los cuatro últimos compases del primero y la entrada del segundo */
    oyepaso: b => { const x = D.id.get(b.dataset.id), [a, z] = b.dataset.l === 'd' ? [App.o, x] : [x, App.o], tr = q => q.id === App.o.id ? App.tr : 0, L = [App.itemDe(a, 1, null, tr(a)), App.itemDe(z, 1, null, tr(z))]; if (!L[0] || !L[1]) return aviso('Falta la música de uno de los dos.'); const T = S.compon(L), m = Abc.meterLen(L[0].m) || 8; App.tocaCola(L, 't-' + App.o.id, Math.max(0, T.seg[0].fin - 4 * m)); },
    hazpar: b => { const x = D.id.get(b.dataset.id), yo = { id: App.o.id, x: 3, tr: App.tr || 0 }, el = { id: x.id, x: 3, tr: 0 }, T = b.dataset.l === 'd' ? [yo, el] : [el, yo], s = G.pon('sets', { id: G.nuevoId(), n: T.map(t => D.id.get(t.id).t).join(' / ').slice(0, 88), t: T, nota: '' }); location.hash = 'set-' + s.id; },
    oyeimp: b => App.tocaCola(Sets.colaDe(Sets.lee(b.dataset.id)), 't-' + App.o.id), copiaimp: b => { const s = Sets.lee(b.dataset.id), q = G.pon('sets', { id: G.nuevoId(), n: s.n, t: s.T.map(x => ({ id: x.id, x: x.x, tr: 0 })), nota: 'Copiado de [' + s.cita + '].' }); aviso('Copiado a mis sets.', 'Abrir', () => { location.hash = 'set-' + q.id; }); },
    tresdesde: () => Sets.sugiere({ desde: App.o.id, tipo: App.o.r, n: 3, tono: '' })
  });
  root.Parejas = P;
})(self);
