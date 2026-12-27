/* Modo atril: un tune por pantalla, letra grande, sin nada más alrededor. */
(function (root) {
  'use strict';
  const { $, $$, esc, ic, icono } = UI, S = Sonido, G = Guardar; const T = {}; let L = [], M = [], i = 0, wl = null, modo = 'partitura'; /* L: las páginas. M: las que además suenan, en el orden del reproductor */
  T.abre = function (tit, cola, ruta) {
    if (!cola.length) return UI.aviso('There is nothing to put on the music stand.'); L = cola; M = L.filter(x => x.abc); i = 0; const Z = $('#atril'); Z.hidden = false; T.ruta = ruta; T.tit = tit;
    Z.innerHTML = `<div class="ab">${icono('atcierra', 'x', 'Close the music stand')}${icono('atant', 'izq', 'Previous')}<p id="atp"></p>${icono('atsig', 'der', 'Next')}${icono('atmodo', 'rejilla', 'Score or chords')}${icono('attoca', 'play', 'Play from here')}</div><div class="pags" id="atg" tabindex="-1">${L.map((x, k) => `<section class="pag" data-k="${k}" tabindex="0" aria-label="${esc(x.t)}"></section>`).join('')}</div>`;
    const g = $('#atg'); g.addEventListener('scroll', () => { const k = Math.round(g.scrollLeft / g.clientWidth); if (k !== i && k >= 0 && k < L.length) { i = k; pinta(); if (g.contains(document.activeElement)) foco(); } }, { passive: true }); foco(); pinta(); (async () => { try { wl = await navigator.wakeLock.request('screen'); } catch (e) { wl = null; } })();
  };
  /* el foco va en la página que se ve, para poder subir y bajar con el teclado */
  const foco = () => { const p = $(`#atg [data-k="${i}"]`); if (p) p.focus({ preventScroll: true }); };
  function pinta() {
    $('#atp').textContent = `${i + 1} of ${L.length} · ${T.tit}`; for (const k of [i, i + 1, i - 1]) { const p = $(`#atg [data-k="${k}"]`); if (p && !p.firstChild) pagina(p, k); } for (const p of $$('#atg .pag')) if (Math.abs(+p.dataset.k - i) > 3 && p.firstChild) { p.textContent = ''; App.vistas = App.vistas.filter(v => !(v.fija && v.pg === +p.dataset.k)); }
  }
  const tono = x => { const o = Datos.id.get(x.id), k = x.abc ? Abc.keyName(Abc.parse(x.abc).key) : o && o.k ? (x.tr ? Abc.keyName(Abc.newKey(Abc.parseKey(o.k), x.tr)) : o.k) : ''; return k ? App.tono(k) : ''; };
  function pagina(p, k) {
    const x = L[k], o = Datos.id.get(x.id), R = x.abc ? Abc.parse(x.abc) : null, solo = !o || !o.abc, le = o && Canciones.letraDe(o), ton = tono(x), des = L[k + 1], tn = des ? tono(des) : ''; p.innerHTML = `<h2>${esc(x.t)}</h2><p class="sub">${esc(Datos.tipo(x.r))}${ton ? ' · ' + ton : ''}${R ? ' · ×' + x.x : ''}${o && o.tp ? ' · <span class="nob">quarter = ' + o.tp + '</span>' : ''}${o ? ' · [' + esc(Datos.cita(o)) + ']' : ''}</p><div class="m"></div>${des ? `<p class="nota">Next: <b>${esc(des.t)}</b>${tn ? ', ' + tn : ''}</p>` : ''}`; const m = $('.m', p), mx = M.indexOf(x); App.vistas = App.vistas.filter(v => !(v.fija && v.pg === k));
    if (!R && !le) { m.innerHTML = `<p class="nota">There is no score and no lyrics in Atril.${o ? ' It is in [' + esc(Datos.cita(o)) + '].' : ''}${o && o.b === 'ca' ? ' You can paste your own lyrics in its Info tab.' : ''}</p>`; }
    else if (le && (!R || modo === 'acordes')) { m.innerHTML = `<div class="letra con" lang="${o.lg || 'en'}" style="font-size:${innerWidth > 700 ? 23 : 19}px">${Canciones.html(le, true, x.tr || 0, 0, o.k)}</div>`; }
    else if (modo === 'acordes' || solo) { m.innerHTML = App.rejilla(o && o.g && solo ? App.rejFicha(o.g) : Acordes.partes(R), G.prefs.latino, !solo); App.vistas.push({ fija: 1, pg: k, x: mx, ruta: T.ruta, rej: m, pane: p }); }
    else { m.className = 'm papel'; const H = Partitura.dibuja(m, x.abc, { ancho: m.clientWidth - 8, zoom: (G.prefs.zoom || 1) * (innerWidth > 700 ? 1.35 : o && o.sy ? 1 : 1.08), acordes: G.prefs.sinac !== true, latino: G.prefs.latino, sy: G.prefs.sinlet !== true && o && o.sy, v2: App.v2de(x.r, x.abc) }); App.vistas.push({ fija: 1, pg: k, x: mx, ruta: T.ruta, H, pane: p }); if (o && o.le && o.le.length > 1) m.insertAdjacentHTML('afterend', `<div class="letra" lang="${o.lg || 'en'}" style="font-size:${innerWidth > 700 ? 21 : 18}px">${Canciones.html(o.le, false, 0, 1)}</div>`); }
  }
  const va = d => { const g = $('#atg'); g.scrollTo({ left: (i + d) * g.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  T.cierra = () => { const Z = $('#atril'); if (Z.hidden) return; Z.hidden = true; Z.textContent = ''; App.vistas = App.vistas.filter(v => !v.fija); if (wl) { wl.release().catch(() => { }); wl = null; } };
  Object.assign(App.acciones, {
    atcierra: T.cierra, atant: () => { if (i > 0) va(-1); }, atsig: () => { if (i < L.length - 1) va(1); }, atmodo: () => { modo = modo === 'acordes' ? 'partitura' : 'acordes'; for (const p of $$('#atg .pag')) p.textContent = ''; pinta(); },
    attoca: () => { if (S.sonando) return S.pausa(); const k = M.indexOf(L[i]); if (k < 0) return UI.aviso('There is no melody to play here.'); if (App.ruta !== T.ruta || S.cola.length !== M.length) App.tocaCola(M, T.ruta); const s = S.T.seg[k]; S.play(s ? s.t : 0); }
  });
  App.alCambiar = q => { const k = L.indexOf(M[q]); if (!$('#atril').hidden && S.sonando && App.ruta === T.ruta && k >= 0 && k !== i) { const g = $('#atg'); g.scrollTo({ left: k * g.clientWidth }); } const b = $('#atril [data-a=attoca]'); if (b) b.innerHTML = ic(S.sonando ? 'pausa' : 'play'); };
  addEventListener('keydown', e => { if ($('#atril').hidden) return; if (e.key === 'Escape') T.cierra(); if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); App.acciones.atsig(); } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); App.acciones.atant(); } });
  S.al(q => { if (q === 'estado') { const b = $('#atril [data-a=attoca]'); if (b) b.innerHTML = ic(S.sonando ? 'pausa' : 'play'); } }); root.Atril = T;
})(self);
