/* Modo atril: un tune por pantalla, letra grande, sin nada más alrededor. Sirve para un tune o una canción, con todas sus versiones, para un set y para una sesión.
   La pantalla completa quita además la barra del navegador, donde el aparato lo permite. */
(function (root) {
  'use strict';
  const { $, $$, esc, ic, icono } = UI, S = Sonido, G = Guardar; const T = {}; let L = [], M = [], i = 0, wl = null, modo = 'partitura', antes = null; /* L: las páginas. M: las que además suenan, en el orden del reproductor */
  /* ---------- pantalla completa ---------- */
  const R = document.documentElement; T.puede = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled); if (!T.puede) document.body.classList.add('noplena');
  const plena = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const entra = () => { if (!T.puede || plena()) return; try { const p = (R.requestFullscreen || R.webkitRequestFullscreen).call(R, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => { }); } catch (e) { /* el navegador no la da: queda el atril */ } };
  const sale = () => { if (!plena()) return; try { const p = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (p && p.catch) p.catch(() => { }); } catch (e) { /* ya estaba fuera */ } };
  const pintaPlena = () => { const b = $('#atril [data-a=atplena]'), s = plena(), t = s ? 'Salir de la pantalla completa' : 'Pantalla completa'; if (b) { b.innerHTML = ic(s ? 'encoge' : 'plena'); b.setAttribute('aria-label', t); b.title = t; } };
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, pintaPlena);
  /* op: { plena, vers: las páginas son versiones del mismo tune, i: por cuál se abre, ses: los números de una sesión (sesion.js) } */
  T.abre = function (tit, cola, ruta, op) {
    op = op || {}; if (!cola.length) return UI.aviso('No hay nada que poner en el atril.'); if (op.plena) entra(); if ($('#atril').hidden) antes = document.activeElement; else App.vistas = App.vistas.filter(v => !v.fija); L = cola; M = L.filter(x => x.abc); i = op.i || 0; const Z = $('#atril'); Z.hidden = false; T.ruta = ruta; T.tit = tit; T.vers = !!op.vers; T.ses = !!op.ses; modo = 'partitura';
    Z.innerHTML = `<div class="ab">${icono('atcierra', 'x', 'Cerrar el atril')}${L.length > 1 ? icono('atant', 'izq', T.vers ? 'Versión anterior' : 'Anterior') : ''}<p id="atp"></p>${L.length > 1 ? icono('atsig', 'der', T.vers ? 'Versión siguiente' : 'Siguiente') : ''}${icono('atmodo', 'rejilla', 'Partitura o acordes')}${icono('attoca', 'play', 'Reproducir desde aquí')}${icono('atplena', 'plena', 'Pantalla completa', 'data-p="1"')}</div><div class="pags" id="atg" tabindex="-1">${L.map((x, k) => `<section class="pag" data-k="${k}" tabindex="0" aria-label="${esc(x.t)}"></section>`).join('')}</div>`;
    /* en un set o una sesión, una línea dice qué suena, por dónde va y qué viene */
    if (T.ses) Z.insertAdjacentHTML('beforeend', Sesion.html(op.ses, L, M, ruta)); else if (M.length && !T.vers) Z.insertAdjacentHTML('beforeend', '<p id="atnow" aria-live="off"></p>'); ahora();
    const g = $('#atg'); if (i) g.scrollLeft = i * g.clientWidth; g.addEventListener('scroll', () => { if (T.quieta) return; const k = Math.round(g.scrollLeft / g.clientWidth); if (k !== i && k >= 0 && k < L.length) { i = k; pinta(); if (g.contains(document.activeElement)) foco(); } }, { passive: true }); foco(); pinta(); pintaPlena(); if (T.ses) Sesion.abre(); toca(); (async () => { try { if (!wl) wl = await navigator.wakeLock.request('screen'); } catch (e) { wl = null; } })();
  };
  /* el foco va en la página que se ve, para poder subir y bajar con el teclado */
  const foco = T.foco = () => { const p = $(`#atg [data-k="${i}"]`); if (p) p.focus({ preventScroll: true }); };
  /* para sesion.js: qué página se ve, y ponerse en otra de golpe */
  T.pag = () => i; T.ve = k => { const g = $('#atg'); if (k < 0 || k >= L.length) return; i = k; g.scrollTo({ left: k * g.clientWidth, behavior: 'instant' }); pinta(); };
  function pinta() {
    $('#atp').innerHTML = L.length === 1 ? esc(T.tit) : T.vers ? `<span class="largo">Versión </span>${i + 1} de ${L.length}<span class="largo"> · ${esc(T.tit)}</span>` : `${i + 1} de ${L.length} · ${esc(T.tit)}`; for (const k of [i, i + 1, i - 1]) { const p = $(`#atg [data-k="${k}"]`); if (p && !p.firstChild) pagina(p, k); } for (const p of $$('#atg .pag')) if (Math.abs(+p.dataset.k - i) > 3 && p.firstChild) { p.textContent = ''; App.vistas = App.vistas.filter(v => !(v.fija && v.pg === +p.dataset.k)); }
  }
  /* al girar el móvil o cambiar de tamaño se vuelve a dibujar al ancho nuevo, sin perder la página */
  let rz = 0, W = innerWidth, A = innerHeight; addEventListener('resize', () => { if ($('#atril').hidden || (innerWidth === W && innerHeight === A)) return; T.quieta = true; clearTimeout(rz); rz = setTimeout(() => { W = innerWidth; A = innerHeight; if ($('#atril').hidden) { T.quieta = false; return; } const g = $('#atg'); for (const p of $$('.pag', g)) p.textContent = ''; App.vistas = App.vistas.filter(v => !v.fija); g.scrollLeft = i * g.clientWidth; pinta(); T.quieta = false; }, 160); });
  const tono = x => { const o = Datos.id.get(x.id), k = x.abc ? Abc.keyName(Abc.parse(x.abc).key) : o && o.k ? (x.tr ? Abc.keyName(Abc.newKey(Abc.parseKey(o.k), x.tr)) : o.k) : ''; return k ? App.tono(k) : ''; };
  /* la partitura entera con sus acordes cabe en la pantalla: se encoge lo necesario, hasta un mínimo que aún se lee; si ni así, se desliza */
  function ajusta(p, m, z0, traza) {
    const MIN = innerHeight <= 520 ? 0.45 : 0.55, sobra = () => (m.getBoundingClientRect().bottom - p.getBoundingClientRect().top + p.scrollTop) - (p.clientHeight - 6);
    let z = z0, H = traza(z);
    for (let n = 0; n < 7 && z > MIN && sobra() > 0; n++) { const alto = m.offsetHeight, hueco = alto - sobra(); z = Math.max(MIN, z * Math.min(0.92, Math.sqrt(Math.max(0, hueco) / alto))); H = traza(z); }
    return H;
  }
  function pagina(p, k) {
    /* una canción, una charla o un descanso de la sesión: no hay música, pero ocupa su sitio */
    if (L[k].txt) { const x = L[k], des = L[k + 1]; App.vistas = App.vistas.filter(v => !(v.fija && v.pg === k)); p.innerHTML = `<h2>${esc(x.t)}</h2><p class="sub">Canción o descanso · ${x.min} min${x.quien ? ` · arranca ${esc(x.quien)}` : ''}</p>${des ? `<p class="nota">Después: <b>${esc(des.t)}</b></p>` : ''}`; return; }
    const x = L[k], o = Datos.id.get(x.id), R = x.abc ? Abc.parse(x.abc) : null, solo = !o || !o.abc, le = o && Canciones.letraDe(o), ton = tono(x), des = L[k + 1], tn = des ? tono(des) : '', dd = des && Datos.id.get(des.id); p.innerHTML = `<h2>${esc(x.t)}</h2><p class="sub">${esc(Datos.tipo(x.r))}${ton ? ' · ' + ton : ''}${R && !T.vers ? ' · ×' + x.x : ''}${o && o.tp ? ' · <span class="nob">negra = ' + o.tp + '</span>' : ''}${o ? ' · [' + esc(Datos.cita(o)) + ']' : ''}${T.vers && o && Datos.esComun(o) ? ' · la más común' : ''}</p><div class="m"></div>${des ? T.vers ? `<p class="nota">Versión siguiente: <b>[${esc(dd ? Datos.cita(dd) : des.t)}]</b>${tn ? ', ' + tn : ''}</p>` : `<p class="nota">Después: <b>${esc(des.t)}</b>${tn ? ', ' + tn : ''}</p>` : ''}`; const m = $('.m', p), sitio = T.vers ? { x: 0, ruta: 't-' + x.id } : { x: M.indexOf(x), ruta: T.ruta }; App.vistas = App.vistas.filter(v => !(v.fija && v.pg === k));
    if (!R && !le) { m.innerHTML = `<p class="nota">No hay partitura ni letra en Atril.${o ? ' Está en [' + esc(Datos.cita(o)) + '].' : ''}${o && o.b === 'ca' ? ' Puedes pegar tu letra en su ficha.' : ''}</p>`; }
    else if (le && (!R || modo === 'acordes')) { m.innerHTML = `<div class="letra con" lang="${o.lg || 'en'}" style="font-size:${innerWidth > 700 ? 23 : 19}px">${Canciones.html(le, true, x.tr || 0, 0, o.k)}</div>`; }
    else if (modo === 'acordes' || solo) { m.innerHTML = App.rejilla(o && o.g && solo ? App.rejFicha(o.g) : Acordes.partes(R), G.prefs.latino, !solo); App.vistas.push(Object.assign({ fija: 1, pg: k, rej: m, pane: p }, sitio)); }
    else { m.className = 'm papel'; const z0 = (G.prefs.zoom || 1) * (innerWidth > 700 ? 1.35 : o && o.sy ? 1 : 1.08), traza = z => Partitura.dibuja(m, x.abc, { ancho: m.clientWidth - 8, zoom: z, acordes: G.prefs.sinac !== true, latino: G.prefs.latino, tab: G.prefs.tab, sy: G.prefs.sinlet !== true && o && o.sy, v2: App.v2de(x.r, x.abc) }); const H = le ? traza(z0) : ajusta(p, m, z0, traza); App.vistas.push(Object.assign({ fija: 1, pg: k, H, pane: p }, sitio)); if (o && o.le && o.le.length > 1) m.insertAdjacentHTML('afterend', `<div class="letra" lang="${o.lg || 'en'}" style="font-size:${innerWidth > 700 ? 21 : 18}px">${Canciones.html(o.le, false, 0, 1)}</div>`); }
  }
  const va = d => { const g = $('#atg'); g.scrollTo({ left: (i + d) * g.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  T.cierra = () => { const Z = $('#atril'); if (Z.hidden) return; sale(); if (T.ses) Sesion.cierra(); T.ses = false; Z.hidden = true; Z.textContent = ''; App.vistas = App.vistas.filter(v => !v.fija); if (wl) { wl.release().catch(() => { }); wl = null; } if (antes && antes.isConnected) antes.focus({ preventScroll: true }); antes = null; };
  let antesTxt = '';
  function ahora() {
    const z = $('#atnow'); if (!z || T.ses) return; let h;
    if (S.sonando && App.ruta === T.ruta && S.T) {
      const p = S.ahora(), k = S.segEn(p), it = S.cola[k], b = S.compasEn(p), R = S.T.seg[k].R, des = S.cola[k + 1];
      h = S.enCuenta() ? `<b>${esc(it.t)}</b> · compás de entrada` : `<b>${esc(it.t)}</b>${it.x > 1 ? ` · vuelta ${Math.min(it.x, (b.v || 0) + 1)} de ${it.x}` : ''} · compás ${R.bars[b.bar].no || b.bar + 1}${des ? ` · después: <b>${esc(des.t)}</b>` : ' · es el último'}`;
    } else h = M.length > 1 ? `${M.length} tunes seguidos. Pulsa reproducir.` : 'Pulsa reproducir para oírlo.';
    if (h !== antesTxt || !z.firstChild) { antesTxt = h; z.innerHTML = h; }
  }
  S.al(q => { if (q === 'pos' || q === 'estado') ahora(); });
  const toca = () => { const b = $('#atril [data-a=attoca]'); if (b) b.innerHTML = ic(S.sonando ? 'pausa' : 'play'); };
  Object.assign(App.acciones, {
    atcierra: T.cierra, atant: () => { if (i > 0) va(-1); }, atsig: () => { if (i < L.length - 1) va(1); }, atplena: () => plena() ? sale() : entra(), atmodo: () => { modo = modo === 'acordes' ? 'partitura' : 'acordes'; for (const p of $$('#atg .pag')) p.textContent = ''; pinta(); },
    attoca: () => {
      if (T.ses) return Sesion.toca(); if (S.sonando) return S.pausa(); const x = L[i], k = M.indexOf(x); if (k < 0) return UI.aviso('Aquí no hay melodía que tocar.');
      /* entre versiones se toca solo la que se ve; en un set o una sesión se sigue con lo que venga */
      if (T.vers) { if (App.ruta !== 't-' + x.id || S.cola.length !== 1 || S.cola[0].id !== x.id || S.cola[0].abc !== x.abc) return App.tocaCola([x], 't-' + x.id); return S.play(); }
      if (App.ruta !== T.ruta || S.cola.length !== M.length) App.tocaCola(M, T.ruta); const s = S.T.seg[k]; S.play(s ? s.t : 0);
    }
  });
  App.alCambiar = q => { const k = L.indexOf(M[q]); if (!$('#atril').hidden && !T.vers && S.sonando && App.ruta === T.ruta && k >= 0 && k !== i) { const g = $('#atg'); g.scrollTo({ left: k * g.clientWidth }); } toca(); };
  addEventListener('keydown', e => { if ($('#atril').hidden) return; if (e.key === 'Escape') T.cierra(); if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); App.acciones.atsig(); } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); App.acciones.atant(); } if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) App.acciones.atplena(); });
  S.al(q => { if (q === 'estado') toca(); }); root.Atril = T;
})(self);
