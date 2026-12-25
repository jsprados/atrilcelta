/* Modo atril: un tune por pantalla, letra grande, sin nada más alrededor. */
(function (root) {
  'use strict';
  const { $, $$, esc, ic, icono } = UI, S = Sonido, G = Guardar; const T = {}; let L = [], i = 0, wl = null, modo = 'partitura';
  T.abre = function (tit, cola, ruta) {
    if (!cola.length) return UI.aviso('No hay música que poner en el atril.'); L = cola; i = 0; const Z = $('#atril'); Z.hidden = false; T.ruta = ruta; T.tit = tit;
    Z.innerHTML = `<div class="ab">${icono('atcierra', 'x', 'Cerrar el atril')}${icono('atant', 'izq', 'Anterior')}<p id="atp"></p>${icono('atsig', 'der', 'Siguiente')}${icono('atmodo', 'rejilla', 'Partitura o acordes')}${icono('attoca', 'play', 'Reproducir desde aquí')}</div><div class="pags" id="atg" tabindex="0">${L.map((x, k) => `<section class="pag" data-k="${k}" aria-label="${esc(x.t)}"></section>`).join('')}</div>`;
    const g = $('#atg'); g.addEventListener('scroll', () => { const k = Math.round(g.scrollLeft / g.clientWidth); if (k !== i && k >= 0 && k < L.length) { i = k; pinta(); } }, { passive: true }); g.focus({ preventScroll: true }); pinta(); (async () => { try { wl = await navigator.wakeLock.request('screen'); } catch (e) { wl = null; } })();
  };
  function pinta() {
    $('#atp').textContent = `${i + 1} de ${L.length} · ${T.tit}`; for (const k of [i, i + 1, i - 1]) { const p = $(`#atg [data-k="${k}"]`); if (p && !p.firstChild) pagina(p, k); } for (const p of $$('#atg .pag')) if (Math.abs(+p.dataset.k - i) > 3 && p.firstChild) { p.textContent = ''; App.vistas = App.vistas.filter(v => !(v.fija && v.x === +p.dataset.k)); }
  }
  function pagina(p, k) {
    const x = L[k], o = Datos.id.get(x.id), R = Abc.parse(x.abc), solo = !o || !o.abc; p.innerHTML = `<h2>${esc(x.t)}</h2><p class="sub">${esc(Datos.tipo(x.r))} · ${App.tono(Abc.keyName(R.key))} · ×${x.x}${o && o.tp ? ' · <span class="nob">negra = ' + o.tp + '</span>' : ''}${o ? ' · [' + esc(Datos.cita(o)) + ']' : ''}</p><div class="m"></div>${L[k + 1] ? `<p class="nota">Después: <b>${esc(L[k + 1].t)}</b>, ${App.tono(Abc.keyName(Abc.parse(L[k + 1].abc).key))}</p>` : ''}`; const m = $('.m', p); App.vistas = App.vistas.filter(v => !(v.fija && v.x === k));
    if (modo === 'acordes' || solo) { m.innerHTML = App.rejilla(o && o.g && solo ? App.rejFicha(o.g) : Acordes.partes(R), G.prefs.latino, !solo); App.vistas.push({ fija: 1, x: k, ruta: T.ruta, rej: m, pane: p }); }
    else { m.className = 'm papel'; const H = Partitura.dibuja(m, x.abc, { ancho: m.clientWidth - 8, zoom: (G.prefs.zoom || 1) * (innerWidth > 700 ? 1.35 : 1.08), acordes: G.prefs.sinac !== true, latino: G.prefs.latino }); App.vistas.push({ fija: 1, x: k, ruta: T.ruta, H, pane: p }); }
  }
  const va = d => { const g = $('#atg'); g.scrollTo({ left: (i + d) * g.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  T.cierra = () => { const Z = $('#atril'); if (Z.hidden) return; Z.hidden = true; Z.textContent = ''; App.vistas = App.vistas.filter(v => !v.fija); if (wl) { wl.release().catch(() => { }); wl = null; } };
  Object.assign(App.acciones, {
    atcierra: T.cierra, atant: () => { if (i > 0) va(-1); }, atsig: () => { if (i < L.length - 1) va(1); }, atmodo: () => { modo = modo === 'acordes' ? 'partitura' : 'acordes'; for (const p of $$('#atg .pag')) p.textContent = ''; pinta(); },
    attoca: () => { if (S.sonando) return S.pausa(); if (App.ruta !== T.ruta || S.cola.length !== L.length) App.tocaCola(L, T.ruta); const s = S.T.seg[i]; S.play(s ? s.t : 0); }
  });
  App.alCambiar = k => { if (!$('#atril').hidden && S.sonando && App.ruta === T.ruta && k !== i) { const g = $('#atg'); g.scrollTo({ left: k * g.clientWidth }); } const b = $('#atril [data-a=attoca]'); if (b) b.innerHTML = ic(S.sonando ? 'pausa' : 'play'); };
  addEventListener('keydown', e => { if ($('#atril').hidden) return; if (e.key === 'Escape') T.cierra(); if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); App.acciones.atsig(); } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); App.acciones.atant(); } });
  S.al(q => { if (q === 'estado') { const b = $('#atril [data-a=attoca]'); if (b) b.innerHTML = ic(S.sonando ? 'pausa' : 'play'); } }); root.Atril = T;
})(self);
