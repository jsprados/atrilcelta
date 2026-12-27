/* Partitura: dibuja con abcjs, ajusta las líneas al ancho, resalta lo que suena y dibuja los incipits. */
(function (root) {
  'use strict';
  const P = {};
  const LAT = { C: ['DO', 'do'], D: ['RE', 're'], E: ['MI', 'mi'], F: ['FA', 'fa'], G: ['SOL', 'sol'], A: ['LA', 'la'], B: ['SI', 'si'] };
  /* nombre visible de un acorde: anglosajón, o latino como en la lista del concierto (SOL mayor, sol menor) */
  P.nombre = function (c, latino) {
    if (!c) return ''; let s = c.replace(/([A-G])b(?=[^a-z]|m|$)/g, '$1♭').replace(/#/g, '♯'); if (!latino) return s;
    const dos = /^([A-G][^()/]*)\/([A-G][♭♯]?(?:m7?|7))$/.exec(s); if (dos) return P.nombre(dos[1], true) + '/' + P.nombre(dos[2], true);
    const m = /^(\(?)([A-G])([♭♯]?)(m(?!aj)|dim)?([^/]*)(?:\/([A-G])([♭♯]?))?(.*)$/.exec(s); if (!m) return s;
    return m[1] + LAT[m[2]][m[4] === 'm' ? 1 : 0] + m[3] + (m[4] === 'dim' ? 'º' : '') + m[5] + (m[6] ? '/' + LAT[m[6]][0] + m[7] : '') + m[8];
  };
  const LETRA = p => { const n = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'][p % 12]; const o = Math.floor(p / 12) - 1; return n + (o >= 6 ? "''" : o === 5 ? "'" : o <= 3 ? ',' : ''); };
  /* añade una línea de letras (nombre de cada nota) debajo de cada pentagrama */
  function conLetras(txt) {
    const R = Abc.parse(txt), head = txt.slice(0, R.bodyAt), L = txt.slice(R.bodyAt).replace(/\n$/, '').split('\n'); let pos = R.bodyAt, k = 0; const out = [];
    for (const l of L) { const fin = pos + l.length, w = []; let b = -1; while (k < R.ev.length && R.ev[k].n0 < fin) { const e = R.ev[k]; if (b >= 0 && e.bar !== b) w.push('|'); b = e.bar; if (!e.rest) w.push(LETRA(Math.max(...e.p)).replace('-', '')); k++; } out.push(l); if (w.length) out.push('w: ' + w.join(' ')); pos = fin + 1; }
    return head + out.join('\n') + '\n';
  }
  /* «D/Am» es en el libro «D o Am». abcjs toma lo que sigue a la barra por un bajo y escribe «D/A»: se le da con otra barra, que ocupa lo mismo, y en el dibujo vuelve la de siempre */
  P.entra = t => t.replace(/"([A-G][^"()/]*)\/([A-G][#b]?(?:m7?|7))"/g, '"$1\u2215$2"');
  P.sale = caja => { for (const q of caja.querySelectorAll('text, tspan')) if (!q.children.length && q.textContent.includes('\u2215')) q.textContent = q.textContent.replace(/\u2215/g, '/'); };
  /* quita del texto lo que la página ya muestra fuera (títulos, tipo) */
  const soloMusica = t => t.replace(/^(T|C|S|B|R|O|A|H|N|Z|D|F|G|Q):.*\n/gm, '');

  /* tablatura de abcjs, debajo de cada pentagrama: la línea de arriba es la cuerda más aguda */
  const TAB = { mandolin: { instrument: 'mandolin', label: '', tuning: ['G,', 'D', 'A', 'e'] }, guitar: { instrument: 'guitar', label: '', tuning: ['E,', 'A,', 'D', 'G', 'B', 'e'] } };
  P.tabla = k => TAB[k] ? [Object.assign({ hideTabSymbol: false }, TAB[k])] : undefined;

  P.dibuja = function (el, abc, o) {
    o = o || {}; const W = Math.max(220, o.ancho || el.clientWidth || 340), z = (o.zoom || 1) * (o.sy && W < 480 ? 0.9 : 1); let t = soloMusica(abc);
    if (o.acordes === false) t = Abc.stripChords(t);
    const w = W / z; t = o.fijo ? t : Abc.reflow(t, { width: w, chords: o.acordes !== false, sy: o.sy });
    if (o.sy) t = Abc.words(t, o.sy); if (o.letras) t = conLetras(t);
    /* segunda voz: el mismo ABC con otro pentagrama; lo añadido va delante y detrás, así que las posiciones solo se corren */
    const Z2 = o.v2 && root.Voz2 ? Voz2.junta(t, Abc.parse(t), o.v2.op, o.v2.partes) : null, off = Z2 ? Z2.off : 0;
    el.textContent = '';
    const caja = document.createElement('div'); el.append(caja);
    const V = ABCJS.renderAbc(caja, P.entra(Z2 ? Z2.txt : t), {
      staffwidth: W - 3 * z, scale: z, add_classes: true, foregroundColor: 'currentColor', selectionColor: 'currentColor', paddingleft: 1, paddingright: 2, paddingtop: 2, paddingbottom: o.pie || 6, ...(o.sy ? { minPadding: 5 } : {}), ...(o.tab && !Z2 && !o.sy ? { tablature: P.tabla(o.tab) } : {}),
      clickListener: o.toca ? (e, n, c) => { const k = e && e.startChar >= off ? evento(e.startChar - off, e.endChar - off) : -1; if (k >= 0) o.toca(k, e.startChar); } : undefined, selectTypes: o.toca ? ['note', 'gracenotes'] : [],
      format: { gchordfont: 'Helvetica ' + (o.fuente || 15) + ' bold', vocalfont: 'Helvetica ' + (o.sy ? 11 : 12), partsfont: 'Helvetica 14 bold', annotationfont: 'Helvetica 12', repeatfont: 'Helvetica 12', wordsfont: 'Helvetica 12', stretchlast: 0.55 }
    })[0];
    /* por dentro el dibujo mide wi x hi; en la página, z veces eso. abcjs apunta el tamaño ya agrandado si z pasa de 1, y sin encoger si no llega */
    const svg = caja.querySelector('svg'); if (svg) { svg.style.display = 'block'; const u = Math.max(1, z), wi = +svg.getAttribute('width') / u, hi = +svg.getAttribute('height') / u, e = Math.min(z, W / wi), r = n => Math.round(n * 10) / 10; svg.style.transform = 'none'; svg.setAttribute('viewBox', `0 0 ${wi} ${hi}`); svg.setAttribute('width', r(wi * e)); svg.setAttribute('height', r(hi * e)); caja.style.width = 'auto'; caja.style.height = 'auto'; if (!o.toca) svg.setAttribute('aria-hidden', 'true'); }
    P.sale(caja); if (o.latino && o.acordes !== false) for (const c of caja.querySelectorAll('.abcjs-chord')) { const s = c.querySelector('tspan') || c; const x = s.textContent.trim(); if (Abc.parseChord(x)) s.textContent = P.nombre(x, true); }
    const R = Abc.parse(t); Abc.check(R); const els = new Array(R.ev.length), arr = R.ev.map((e, i) => [e.c0, e.c1, i]);
    function evento(a, b) { for (const [x, y, i] of arr) if (x < b && y > a) return i; return -1; }
    const lin = new Array(R.ev.length);
    (V ? V.lines : []).forEach((l, li) => { for (const s of l.staff || []) for (const v of s.voices || []) for (const e of v) if (e.el_type === 'note' && e.abselem) { const k = evento(e.startChar - off, e.endChar - off); if (k >= 0 && !els[k]) { els[k] = e.abselem.elemset || []; lin[k] = li; } } });
    if (Z2) caja.classList.add('dosv');
    const H = { R, V, els, v2: Z2 && Z2.res, lin, txt: t, el, act: -1, w: V && V.warnings || [] };
    H.marca = k => { if (k === H.act) return; if (H.act >= 0) for (const g of els[H.act] || []) g.classList.remove('suena'); H.act = k; if (k >= 0) for (const g of els[k] || []) g.classList.add('suena'); };
    H.caja = k => { const g = (els[k] || [])[0]; return g ? g.getBoundingClientRect() : null; };
    H.pinta = (ks, cls) => { for (const g of el.querySelectorAll('.' + cls)) g.classList.remove(cls); for (const k of ks) for (const g of els[k] || []) g.classList.add(cls); };
    return H;
  };

  /* primeros compases de un tune */
  P.recorte = function (abc, n) {
    const R = Abc.parse(abc); let c = 0, f = 0; for (const b of R.bars) { if (b.d >= (Abc.meterLen(b.meter) || 8) - 0.01) c++; f = b.c1; if (c >= n) break; }
    return abc.slice(0, f).replace(/\|\|?$/, '') + '|\n';
  };
  P.incipit = function (el, o, compases) {
    let t; try { t = P.recorte(Abc.stripChords(Datos.abcCorto(o)), compases || 2).replace(/\[P:[^\]]*\]/g, '').replace(/\n(?=[^\n])/g, (m, i, s) => /^[A-Z]:/.test(s.slice(i + 1)) || /K:[^\n]*$/.test(s.slice(0, i)) ? '\n' : ' '); } catch (e) { return; }
    const W = el.clientWidth || 320, z = W < 420 ? 0.78 : 0.86; el.textContent = '';
    ABCJS.renderAbc(el, t, { staffwidth: W / z - 3, scale: z, add_classes: false, foregroundColor: 'currentColor', paddingleft: 1, paddingright: 1, paddingtop: 0, paddingbottom: 0, format: { stretchlast: true } });
    const s = el.querySelector('svg'); if (!s) return; s.setAttribute('aria-hidden', 'true'); s.style.display = 'block';
    /* abcjs escala con transform; aquí se pasa a viewBox y, si no cabe, se reduce entero en vez de cortarse */
    const w = +s.getAttribute('width'), h = +s.getAttribute('height'), e = Math.min(z, W / w); s.style.transform = 'none'; s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('width', Math.round(w * e)); s.setAttribute('height', Math.round(h * e)); el.style.height = 'auto'; el.style.width = 'auto';
  };
  /* dibuja los incipits solo cuando la fila entra en pantalla */
  let ojo = null; const cola = []; let activo = false;
  P.vigila = function (nodos) {
    if (!ojo) ojo = new IntersectionObserver(L => { for (const x of L) if (x.isIntersecting) { ojo.unobserve(x.target); cola.push(x.target); } if (!activo) { activo = true; requestAnimationFrame(turno); } }, { rootMargin: '240px 0px' });
    for (const n of nodos) ojo.observe(n);
  };
  function turno() { const t = performance.now(); while (cola.length && performance.now() - t < 9) { const n = cola.shift(); if (!n.isConnected) continue; const o = Datos.id.get(n.dataset.inc); if (o && o.abc) P.incipit(n, o); } if (cola.length) requestAnimationFrame(turno); else activo = false; }
  root.Partitura = P;
})(self);
