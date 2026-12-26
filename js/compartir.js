/* Compartir un tune, un set o una sesión con un enlace. Lo propio va entero dentro del enlace. Solo en la web propia: en claude.ai se comparte la página.
   Lo recibido se limpia, se enseña aparte y no toca lo de cada uno hasta que lo copia. */
(function (root) {
  'use strict';
  if (!root.ATRIL) return;
  const D = Datos, G = Guardar, C = {}, K = 'atril.recibido', COL = ['sets', 'sesiones', 'tunes']; let R = {}; try { R = JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { R = {}; }
  const pasa = (b, T) => new Response(new Blob([b]).stream().pipeThrough(new T('deflate-raw'))).arrayBuffer().then(x => new Uint8Array(x));
  const aTexto = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const aBytes = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  C.puede = () => typeof CompressionStream === 'function';
  C.recibido = id => COL.some(c => R[c] && R[c][id]);
  const mete = () => { for (const c of COL) for (const id in R[c] || {}) { const x = G.sano(c, R[c][id]); if (x) G.compart[c].set(id, x); } };
  /* j: {sets, sesiones, tunes} */
  C.enlace = async function (j) {
    const lim = d => { const x = Object.assign({}, d); delete x.cre; delete x.cam; return x; }, o = {}; for (const c of COL) if (j[c] && j[c].length) o[c] = j[c].map(lim);
    return C.base() + '#abre-' + aTexto(await pasa(new TextEncoder().encode(JSON.stringify(o)), CompressionStream));
  };
  C.base = () => location.origin + location.pathname;
  /* un tune de los libros va con su dirección; una versión propia, entera. Si el navegador no sabe comprimirla, va el tune del que sale */
  C.deTune = async function (o) { const d = o.b === 'yo' && (G.tunes.get(o.id) || G.compart.tunes.get(o.id)); return d && C.puede() ? C.enlace({ tunes: [d] }) : C.base() + (d ? d.base ? '#t-' + d.base : '' : '#t-' + o.id); };
  /* un set o una sesión: lo justo, lo que ahora mismo se ve, sin fechas ni valores que ya son los de siempre */
  C.de = async function (s, tipo) {
    if (!s.doc || !C.puede()) return s.doc ? '' : C.base() + '#' + (tipo === 'set' ? 'set-' : 'ses-') + s.id;
    const vez = x => Object.assign({ id: x.id }, x.x !== 3 ? { x: x.x } : {}, x.tr ? { tr: x.tr } : {}, x.bpm ? { bpm: x.bpm } : {}, x.min ? { min: x.min } : {}), foto = q => Object.assign({ n: q.n, t: q.T.filter(x => x.id).map(vez) }, q.bpm && q.doc ? { bpm: q.bpm } : {}), usa = new Set(), mira = q => { for (const x of q.T) if (G.tunes.has(x.id)) usa.add(x.id); };
    const j = {}; if (tipo === 'set') { mira(s); j.sets = [Object.assign({ id: s.id }, foto(s), s.nota ? { nota: s.nota } : {})]; } else { for (const p of s.I) if (p.set) mira(p.set); j.sesiones = [Object.assign({ id: s.id, n: s.n, pausa: s.pausa }, s.fecha ? { fecha: s.fecha } : {}, s.lugar ? { lugar: s.lugar } : {}, s.nota ? { nota: s.nota } : {}, { i: s.I.map(p => Object.assign(p.set ? foto(p.set) : { txt: p.txt, min: p.min }, p.quien ? { quien: p.quien } : {})) })]; }
    if (usa.size) j.tunes = [...usa].map(i => G.tunes.get(i)); return C.enlace(j);
  };
  C.abre = async function (t) {
    try {
      if (t.length > 200000) throw new Error('largo'); const j = JSON.parse(new TextDecoder().decode(await pasa(aBytes(t), DecompressionStream))), N = {}; let ir = '';
      for (const c of COL) for (const d of (Array.isArray(j[c]) ? j[c] : []).slice(0, 200)) { const x = G.sano(c, d); if (!x) continue; (N[c] = N[c] || {})[x.id] = x; if (c === 'sesiones') ir = 'ses-' + x.id; else if (c === 'sets' && !ir) ir = 'set-' + x.id; else if (c === 'tunes' && !ir) ir = 't-' + x.id; }
      if (!ir) throw new Error('vacío'); R = N; try { localStorage.setItem(K, JSON.stringify(R)); } catch (e) { /* se ve igual, sin guardar */ } mete(); D.ponMias(G.todosTunes()); location.replace('#' + ir);
    } catch (e) { UI.aviso('Ese enlace no está completo. Pide que te lo pasen otra vez.'); location.replace('#sesiones'); }
  };
  /* en el móvil, el menú de compartir del sistema; en el ordenador se copia el enlace. El título va también como texto, porque WhatsApp solo enseña eso */
  C.manda = async function (tit, url) { const t = tit + ' · ' + root.ATRIL.nombre; if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: t, text: t, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } UI.copia(url); };
  C.LARGO = 12000;
  C.tune = async function (o) { const u = await C.deTune(o); if (u.length > C.LARGO) { UI.aviso('El enlace sale demasiado largo. Pasa mejor el fichero ABC.'); return; } C.manda(o.t, u); };
  mete(); root.Compartir = C;
})(self);
