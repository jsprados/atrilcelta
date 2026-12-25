/* Compartir un set o una sesión con un enlace que lleva todo dentro. Solo en la web propia: en claude.ai se comparte la página.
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
    return location.origin + location.pathname + '#abre-' + aTexto(await pasa(new TextEncoder().encode(JSON.stringify(o)), CompressionStream));
  };
  C.abre = async function (t) {
    try {
      if (t.length > 200000) throw new Error('largo'); const j = JSON.parse(new TextDecoder().decode(await pasa(aBytes(t), DecompressionStream))), N = {}; let ir = '';
      for (const c of COL) for (const d of (Array.isArray(j[c]) ? j[c] : []).slice(0, 200)) { const x = G.sano(c, d); if (!x) continue; (N[c] = N[c] || {})[x.id] = x; if (c === 'sesiones') ir = 'ses-' + x.id; else if (c === 'sets' && !ir) ir = 'set-' + x.id; }
      if (!ir) throw new Error('vacío'); R = N; try { localStorage.setItem(K, JSON.stringify(R)); } catch (e) { /* se ve igual, sin guardar */ } mete(); D.ponMias(G.todosTunes()); location.replace('#' + ir);
    } catch (e) { UI.aviso('Ese enlace no está completo. Pide que te lo pasen otra vez.'); location.replace('#sesiones'); }
  };
  C.manda = async function (tit, url) { if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: tit, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } UI.copia(url); };
  mete(); root.Compartir = C;
})(self);
