/* Piezas comunes de la interfaz. */
(function (root) {
  'use strict';
  const U = {};
  U.$ = (s, r) => (r || document).querySelector(s); U.$$ = (s, r) => [...(r || document).querySelectorAll(s)];
  U.esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.ic = (n, c) => `<svg class="i${c ? ' ' + c : ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  U.dur = s => { s = Math.round(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? h + ':' + String(m).padStart(2, '0') + ':' + x : m + ':' + x; };
  U.n = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
  U.boton = (act, icono, txt, x) => `<button type="button" class="b ${x && x.c || ''}" data-a="${act}"${x && x.d ? ' ' + x.d : ''}>${icono ? U.ic(icono) : ''}${txt ? `<span>${txt}</span>` : ''}</button>`;
  U.icono = (act, icono, eti, d) => `<button type="button" class="ic" data-a="${act}" aria-label="${U.esc(eti)}" title="${U.esc(eti)}"${d ? ' ' + d : ''}>${U.ic(icono)}</button>`;
  /* menú en casillas: se ven enteras las que caben en dos filas y el resto sale al tocar «Más»; ninguna queda cortada.
     L: [{ t: texto, n: número, on: elegida, d: atributos }] */
  const abiertas = new Set();
  U.casillas = function (el, L, clave, mas) {
    if (!el) return; const pinta = () => {
      const s = getComputedStyle(el), W = (el.clientWidth || 390) - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), col = Math.max(2, Math.floor((W + 7) / 111)), sitio = col * (col < 3 ? 3 : 2), ab = abiertas.has(clave), ac = el.contains(document.activeElement) ? document.activeElement.dataset.i : null; let V = L;
      if (L.length > sitio && !ab) { V = L.slice(0, sitio - 1); const z = L.filter(x => x.on && !V.includes(x)).slice(0, sitio - 2); if (z.length) V = V.slice(0, sitio - 1 - z.length).concat(z); }
      el.style.setProperty('--col', col);
      el.innerHTML = V.map(x => `<button type="button" class="cas" data-i="${L.indexOf(x)}" ${x.d} aria-pressed="${!!x.on}"><span>${x.t}</span>${x.n === undefined ? '' : ` <small>${x.n}</small>`}</button>`).join('') + (L.length > sitio ? `<button type="button" class="cas otras" data-i="mas" aria-expanded="${ab}"><span>${ab ? 'Menos' : mas}</span></button>` : '');
      const b = U.$('.otras', el); if (b) b.onclick = e => { e.stopPropagation(); if (ab) abiertas.delete(clave); else abiertas.add(clave); pinta(); }; if (ac) { const f = U.$(`[data-i="${ac}"]`, el); if (f) f.focus(); }
    }; el.className = 'casillas'; el._casillas = pinta; pinta();
  };
  /* enlaces de ancho libre: se ven enteros los que caben en «max» renglones y el resto sale al tocar el último */
  U.renglones = function (el, max, clave) {
    if (!el) return; const H = [...el.children], b = document.createElement('button'), n = k => '+' + U.n(k, 'versión', 'versiones'); b.type = 'button'; b.className = 'chip mas-v'; el.append(b);
    const cabe = (A, W) => { let x = 0, r = 1; for (const a of A) { if (x && x + 7 + a > W) { r++; x = 0; } x += (x ? 7 : 0) + a; } return r <= max; };
    const pinta = () => {
      const ab = abiertas.has(clave); H.forEach(h => { h.hidden = false; }); b.hidden = false; b.setAttribute('aria-expanded', ab); b.textContent = ab ? 'Menos' : n(H.length);
      const s = getComputedStyle(el), W = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), A = H.map(h => h.getBoundingClientRect().width), z = b.getBoundingClientRect().width, ac = H.findIndex(h => h.hasAttribute('aria-current'));
      if (!W || cabe(A, W)) { b.hidden = true; return; } if (ab) return;
      let S = []; for (let k = H.length - 1; k > 0; k--) { S = H.map((h, i) => i).filter(i => i < k || i === ac); if (cabe(S.map(i => A[i]).concat(z), W)) break; }
      H.forEach((h, i) => { h.hidden = !S.includes(i); }); b.textContent = n(H.length - S.length);
    };
    b.onclick = e => { e.stopPropagation(); if (abiertas.has(clave)) abiertas.delete(clave); else abiertas.add(clave); pinta(); }; el._casillas = pinta; pinta();
  };
  const remide = q => { for (const e of U.$$(q)) if (e._casillas) e._casillas(); }; let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth === ancho) return; ancho = innerWidth; remide('.casillas,.vers'); });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => remide('.vers')); /* con la letra definitiva cambian los anchos */
  let tm = 0;
  U.aviso = function (t, boton, f) {
    const a = U.$('#aviso'); a.textContent = ''; const s = document.createElement('span'); s.textContent = t; a.append(s);
    if (boton) { const b = document.createElement('button'); b.type = 'button'; b.textContent = boton; b.onclick = () => { a.textContent = ''; f(); }; a.append(b); }
    clearTimeout(tm); tm = setTimeout(() => { a.textContent = ''; }, boton ? 8000 : 4200);
  };
  /* hoja emergente; devuelve el diálogo para poder repintarlo */
  U.hoja = function (tit, html, al) {
    const d = document.createElement('dialog'); d.setAttribute('aria-label', tit);
    d.innerHTML = `<div class="cabd"><h2>${U.esc(tit)}</h2><button type="button" class="ic" data-cierra aria-label="Cerrar">${U.ic('x')}</button></div><div class="d"></div>`;
    U.$('.d', d).innerHTML = html; document.body.append(d);
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-cierra]')) d.close(); });
    d.addEventListener('close', () => { d.remove(); al && al(); }); d.showModal(); d.cuerpo = U.$('.d', d); return d;
  };
  U.pregunta = (tit, txt, si, f) => { const d = U.hoja(tit, `<p>${U.esc(txt)}</p><div class="fila-b"><button type="button" class="b mal" data-si>${U.esc(si)}</button><button type="button" class="b" data-cierra>Cancelar</button></div>`); U.$('[data-si]', d).onclick = () => { d.close(); f(); }; };
  U.copia = async function (t) { try { await navigator.clipboard.writeText(t); U.aviso('Copiado al portapapeles.'); } catch (e) { const d = U.hoja('Copiar', '<p>El navegador no deja copiar solo. Mantén pulsado el texto para copiarlo.</p><textarea class="abc" rows="12" readonly aria-label="Texto para copiar"></textarea>'); const a = U.$('textarea', d); a.value = t; a.select(); } };
  /* descargas: solo por el servicio de la página */
  U.baja = async function (nombre, datos) {
    if (!(root.claude && root.claude.use)) { /* fuera de claude.ai, la descarga normal del navegador */
      try { const b = datos instanceof Blob ? datos : new Blob([datos], { type: { pdf: 'application/pdf', mid: 'audio/midi', zip: 'application/zip', csv: 'text/csv;charset=utf-8', html: 'text/html;charset=utf-8', ics: 'text/calendar;charset=utf-8', json: 'application/json', musicxml: 'application/vnd.recordare.musicxml+xml' }[nombre.split('.').pop()] || 'text/plain;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return true; } catch (e) { U.aviso('No se ha podido descargar el fichero.'); return false; }
    }
    let s = null; try { s = root.claude && root.claude.use ? await Promise.race([root.claude.use('downloads'), new Promise(r => setTimeout(r, 12000, null))]) : null; } catch (e) { s = null; }
    if (!s) { if (typeof datos === 'string') { U.aviso('Aquí no se puede descargar. Te dejo el texto para copiarlo.'); U.copia(datos); } else U.aviso('Este visor no permite descargar ficheros. Abre la página en claude.ai.'); return false; }
    try { await s.save({ filename: nombre, data: datos }); return true; } catch (e) {
      const c = e && e.code; if (c === 'declined') return false;
      U.aviso(c === 'host_unavailable' ? 'Esta versión de la app no puede guardar ficheros. Abre la página en el navegador o en un ordenador.' : c === 'rate_limited' ? 'Hay otra descarga esperando respuesta. Prueba en unos segundos.' : c === 'too_large' ? 'El fichero es demasiado grande para guardarlo aquí. Prueba con menos páginas.' : 'No se ha podido descargar el fichero.'); return false;
    }
  };
  U.fichero = s => (s || 'tune').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/\s+/g, ' ').slice(0, 60) || 'tune';
  U.mes = f => { const [a, m] = f.split('-').map(Number); return new Date(a, m - 1, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }); };
  U.fecha = f => { if (!f) return ''; const [a, m, d] = f.slice(0, 10).split('-').map(Number); return new Date(a, m - 1, d).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
  root.UI = U;
})(self);
