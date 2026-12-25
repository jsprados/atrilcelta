/* Almacén: sets, sesiones, versiones propias, marcas y preferencias.
   Usa la base de datos de la página; si no está disponible, guarda en este navegador.
   Lo que se crea mientras se conecta, o cuando falla un guardado, no se pierde: queda aquí y se sube después. */
(function (root) {
  'use strict';
  const COL = ['sets', 'sesiones', 'tunes'], PRE = 'atril.';
  const G = { modo: 'cargando', sets: new Map(), sesiones: new Map(), tunes: new Map(), marcas: { fav: {}, est: {}, nota: {}, letra: {} }, prefs: {}, pend: 0, fallo: '', soloAqui: 0, visita: false, compart: { sets: new Map(), sesiones: new Map(), tunes: new Map() } };
  /* las versiones propias y las que comparte quien lleva la página */
  G.todosTunes = () => [...G.tunes.values(), ...[...G.compart.tunes.values()].filter(t => !G.tunes.has(t.id))];
  /* al copiar algo compartido se copian también las versiones propias que usa, para que no dependa de nadie */
  G.adopta = ids => { for (const i of new Set(ids)) if (!G.tunes.has(i) && G.compart.tunes.has(i)) G.pon('tunes', G.compart.tunes.get(i), true); };
  const oy = new Set(), espera = new Map(), cola = new Map(), hist = [];
  /* claves «colección/id» tocadas sin nube, o que la nube ha rechazado: no se borran al llegar los datos */
  const sueltas = new Set();
  let db = null, priv = null, caida = false, marcasListas = false, toques = [];
  const copia = x => JSON.parse(JSON.stringify(x)), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const lee = k => { try { return JSON.parse(localStorage.getItem(PRE + k) || 'null'); } catch (e) { return null; } };
  const pon = (k, v) => { try { localStorage.setItem(PRE + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  G.al = f => { oy.add(f); return () => oy.delete(f); };
  const avisa = q => { for (const f of [...oy]) f(q); };
  G.nuevoId = () => { let s = 'k' + Date.now().toString(36); for (let i = 0; i < 4; i++) s += 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]; return s; };

  /* copia de un documento en este navegador, sin tocar los demás */
  function enLocal(c, id) { const o = lee(c) || {}; if (G[c].has(id)) o[id] = G[c].get(id); else delete o[id]; if (!pon(c, o)) G.fallo = 'Este navegador no deja guardar. Haz una copia desde Más.'; }
  const olvida = (c, id) => { const o = lee(c); if (o && o[id]) { delete o[id]; pon(c, o); } };
  const falta = (c, k, d) => { const v = G[c].get(k); return sueltas.has(c + '/' + k) || !v || (v.cam || '') < (d.cam || ''); };
  function cuentaAqui() { let n = 0; for (const c of COL) { const o = lee(c) || {}; for (const k in o) if (falta(c, k, o[k])) n++; } if (n !== G.soloAqui) { G.soloAqui = n; avisa('aqui'); } }

  function aLocal() {
    if (G.modo === 'nube' && !caida) return;
    G.modo = 'local'; for (const c of COL) { const o = lee(c) || {}; for (const k in o) if (!G[c].has(k)) G[c].set(k, o[k]); } avisa('todo');
  }
  /* las marcas van por tune, no por versión: si dos fichas que estaban separadas ahora son el mismo tune, sus marcas pasan a la ficha común */
  const casa = v => {
    const D = root.Datos; if (!D || !D.listo) return v;
    for (const k in v) for (const f of Object.keys(v[k])) { const o = D.id.get(f), g = o && D.familia(o); if (!o || g === f) continue; if (v[k][g] === undefined) v[k][g] = v[k][f]; else if (k === 'nota' && v[k][g] !== v[k][f]) v[k][g] += '\n' + v[k][f]; delete v[k][f]; }
    return v;
  };
  /* otra vez, cuando llega la segunda parte de la biblioteca */
  G.recasa = () => { const a = JSON.stringify(G.marcas); casa(G.marcas); if (JSON.stringify(G.marcas) !== a) avisa('marcas'); };
  G.iniciar = async function () {
    Object.assign(G.prefs, lee('prefs') || {});
    const m = lee('marcas'); if (m) G.marcas = casa(Object.assign({ fav: {}, est: {}, nota: {}, letra: {} }, m));
    const limite = setTimeout(aLocal, 9000);
    /* se piden a la vez para no sumar esperas */
    const quien = root.claude && root.claude.use ? Promise.resolve().then(() => root.claude.use('user')).catch(() => null) : null;
    try { db = root.claude && root.claude.use ? await root.claude.use('db') : null; } catch (e) { db = null; }
    if (!db) { clearTimeout(limite); aLocal(); return; }
    /* quien abre la página sin permiso para escribir ve lo del dueño aparte y guarda lo suyo en su navegador */
    let u = null; try { u = await Promise.race([quien, espero(5000)]); if (u && !(await u.isOwner()) && (await u.can('data.write')) !== true && !(await u.canEdit())) G.visita = true; } catch (e) { u = null; }
    if (G.visita) {
      clearTimeout(limite); aLocal();
      for (const c of COL) db.collection(c).onSnapshot(s => { const M = G.compart[c]; M.clear(); for (const d of s.docs) { const x = G.sano(c, Object.assign(copia(d.data()), { id: d.id })); if (x) M.set(d.id, x); } avisa('compart'); }, () => { });
    }
    const vistas = new Set(), firmes = new Set();
    if (!G.visita) for (const c of COL) {
      db.collection(c).onSnapshot(s => {
        const ids = new Set(), seguro = !(s.metadata && s.metadata.fromCache); let cambia = false;
        for (const d of s.docs) { ids.add(d.id); const k = c + '/' + d.id; if (espera.has(k) || sueltas.has(k)) continue; const v = d.data(); if (!igual(v, G[c].get(d.id))) { G[c].set(d.id, copia(v)); cambia = true; } }
        if (seguro) for (const k of [...G[c].keys()]) if (!ids.has(k) && !espera.has(c + '/' + k) && !sueltas.has(c + '/' + k)) { G[c].delete(k); cambia = true; }
        vistas.add(c); if (seguro) firmes.add(c);
        if (vistas.size === COL.length && G.modo !== 'nube' && !caida) { clearTimeout(limite); G.modo = 'nube'; cambia = true; }
        if (firmes.size === COL.length) { subeSueltas(); cuentaAqui(); }
        avisa(cambia ? c : 'estado');
      }, e => corta(e));
    }
    try {
      if (!u) u = await quien; const id = u && await u.id();
      if (id) {
        priv = db.collection('data/users/' + id);
        priv.doc('marcas').onSnapshot(s => {
          if (s.metadata && s.metadata.fromCache && !s.exists) return;
          if (s.exists && !espera.has('marcas')) { const v = casa(Object.assign({ fav: {}, est: {}, nota: {}, letra: {} }, copia(s.data()))); for (const [k, f, x] of toques) if (x === null) delete v[k][f]; else v[k][f] = x; G.marcas = v; pon('marcas', v); avisa('marcas'); }
          if (!(s.metadata && s.metadata.fromCache)) { marcasListas = true; if (toques.length) { toques = []; G.guardaMarcas(); } }
        }, () => { priv = null; });
        priv.doc('prefs').onSnapshot(s => { if (s.exists && !espera.has('prefs')) { const v = s.data(); if ((v.cam || '') > (G.prefs.cam || '')) { for (const k in G.prefs) delete G.prefs[k]; Object.assign(G.prefs, copia(v)); pon('prefs', G.prefs); avisa('prefs'); } } }, () => { });
      }
    } catch (e) { priv = null; }
  };
  /* la conexión se ha perdido del todo: se sigue en este navegador */
  function corta(e) { if (caida) return; caida = true; G.fallo = 'Se ha perdido la conexión con el almacén' + (e && e.code ? ' (' + e.code + ')' : '') + '. Lo nuevo se guarda en este navegador.'; for (const k of espera.keys()) if (k.includes('/')) { const [c, id] = k.split('/'); sueltas.add(k); enLocal(c, id); } espera.clear(); G.pend = 0; aLocal(); avisa('estado'); }
  function subeSueltas() { if (caida) return; for (const k of [...sueltas]) { const [c, id] = k.split('/'); sueltas.delete(k); manda(c, id); } }

  const espero = ms => new Promise(r => setTimeout(r, ms));
  function escribe(clave, hazlo) {
    /* una escritura cada vez por documento; si llegan varias seguidas solo se envía la última */
    espera.set(clave, hazlo); G.pend = espera.size; if (cola.has(clave)) return;
    const trabaja = async () => {
      let intentos = 0; await espero(350);
      while (espera.has(clave)) {
        const h = espera.get(clave);
        try { await h(); if (espera.get(clave) !== h) { intentos = 0; continue; } if (!caida) G.fallo = ''; const [c, id] = clave.split('/'); if (id) olvida(c, id); espera.delete(clave); }
        catch (e) {
          const q = e && e.code; if (espera.get(clave) !== h) continue;
          if ((q === 'unavailable' || q === 'resource_exhausted' || !q) && intentos < 5) { intentos++; G.fallo = 'No se ha podido guardar todavía. Reintentando…'; avisa('estado'); await espero(1500 * 2 ** intentos + Math.random() * 600); continue; }
          const [c, id] = clave.split('/'); if (id) { sueltas.add(clave); enLocal(c, id); }
          G.fallo = q === 'quota_exceeded' ? 'El almacén de la página está lleno. Se ha guardado en este navegador.' : q === 'invalid_argument' ? 'No tienes permiso para guardar en esta página. Se ha guardado en este navegador.' : 'No se ha podido guardar en la página. Está en este navegador: haz una copia desde Más.';
          espera.delete(clave);
        }
      }
      cola.delete(clave); G.pend = espera.size; if (G.modo === 'nube') cuentaAqui(); avisa('estado');
    };
    cola.set(clave, trabaja());
  }
  const manda = (c, id) => escribe(c + '/' + id, () => G[c].has(id) ? db.collection(c).doc(id).set(copia(G[c].get(id))) : db.collection(c).doc(id).delete());
  function apunta(c, id) { if (db && G.modo === 'nube' && !caida) manda(c, id); else { sueltas.add(c + '/' + id); enLocal(c, id); } }

  G.pon = function (c, doc, mudo) {
    if (!mudo) recuerda(c, doc.id);
    const ahora = new Date().toISOString(); doc = copia(doc); doc.cam = ahora; if (!doc.cre) doc.cre = ahora;
    /* en la web propia todo vive en el navegador: se le pide que no lo borre por falta de uso */
    if (root.ATRIL && !G.fijo && navigator.storage && navigator.storage.persist) { G.fijo = 1; navigator.storage.persist().catch(() => { }); }
    G[c].set(doc.id, doc); apunta(c, doc.id); avisa(c); return doc;
  };
  G.quita = function (c, id, mudo) { if (!mudo) recuerda(c, id); G[c].delete(id); apunta(c, id); if (G.modo === 'nube') olvida(c, id); avisa(c); };
  function recuerda(c, id) { hist.push({ c, id, antes: G[c].has(id) ? copia(G[c].get(id)) : null }); if (hist.length > 60) hist.shift(); }
  G.puedeDeshacer = (c, id) => hist.some(h => (!c || h.c === c) && (!id || h.id === id));
  G.deshacer = function (c, id) {
    for (let i = hist.length - 1; i >= 0; i--) {
      const h = hist[i]; if ((c && h.c !== c) || (id && h.id !== id)) continue;
      hist.splice(i, 1); if (h.antes) G.pon(h.c, h.antes, true); else G.quita(h.c, h.id, true); return h;
    }
    return null;
  };
  /* marca suelta: fav, est o nota de un tune; antes de tener los datos de la nube se apunta el cambio y se aplica encima */
  G.marca = function (k, f, v) { if (v === null || v === '' || v === 0) delete G.marcas[k][f]; else G.marcas[k][f] = v; if (priv ? !marcasListas : G.modo !== 'local') toques.push([k, f, v || null]); G.guardaMarcas(); };
  G.guardaMarcas = function () { pon('marcas', G.marcas); if (priv && marcasListas && !caida) escribe('marcas', () => priv.doc('marcas').set(copia(G.marcas))); avisa('marcas'); };
  G.guardaPrefs = () => { G.prefs.cam = new Date().toISOString(); pon('prefs', G.prefs); if (priv && !caida) escribe('prefs', () => priv.doc('prefs').set(copia(G.prefs))); };
  /* sube lo que solo estaba en este navegador */
  G.subirLocales = function () { let n = 0; for (const c of COL) { const o = lee(c) || {}; for (const k in o) if (falta(c, k, o[k])) { sueltas.delete(c + '/' + k); G.pon(c, o[k], true); n++; } } return n; };

  /* lo que llega de un fichero o de otra persona se limpia: solo campos conocidos, con su tipo y un límite */
  const ID = v => typeof v === 'string' && /^[A-Za-z0-9]{3,40}$/.test(v), tx = (v, n) => typeof v === 'string' ? v.slice(0, n) : typeof v === 'number' ? String(v) : '', nu = (v, a, b, d) => { v = typeof v === 'number' || typeof v === 'string' && v.trim() ? +v : NaN; return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; }, li = v => Array.isArray(v) ? v : [];
  const con = (o, x) => { for (const k in x) if (x[k] !== undefined && x[k] !== '' && x[k] !== null) o[k] = x[k]; return o; };
  const vez = x => x && ID(x.id) ? con({ id: x.id, x: Math.round(nu(x.x, 1, 20, 3)), tr: Math.round(nu(x.tr, -11, 11, 0)) }, { bpm: nu(x.bpm, 30, 300), min: nu(x.min, 0.5, 60) }) : null, veces = v => li(v).slice(0, 200).map(vez).filter(Boolean);
  const SANO = {
    sets: d => con({ n: tx(d.n, 90) || 'Set sin nombre', t: veces(d.t), nota: tx(d.nota, 4000) }, { bpm: nu(d.bpm, 30, 300) }),
    sesiones: d => ({ n: tx(d.n, 90) || 'Sesión sin nombre', fecha: /^\d{4}-\d\d-\d\d/.test(d.fecha) ? tx(d.fecha, 16) : '', lugar: tx(d.lugar, 90), nota: tx(d.nota, 4000), pausa: nu(d.pausa, 0, 600, 30),
      i: li(d.i).slice(0, 300).map(x => !x || typeof x !== 'object' ? null : x.txt !== undefined ? { txt: tx(x.txt, 90) || 'Descanso', min: nu(x.min, 0.5, 120, 4), quien: tx(x.quien, 60) } : con({ n: tx(x.n, 90) || 'Set', t: veces(x.t), quien: tx(x.quien, 60) }, { s: ID(x.s) ? x.s : '', bpm: nu(x.bpm, 30, 300) })).filter(Boolean) }),
    tunes: d => typeof d.abc !== 'string' || !d.abc.trim() ? null : con({ t: tx(d.t, 160) || 'Sin título', r: /^[a-z -]{2,20}$/.test(d.r) ? d.r : 'otro', m: /^(\d{1,2}\/\d{1,2}|C\|?)$/.test(d.m) ? d.m : '4/4', k: /^[A-G][#b]?\s?[A-Za-z]{0,10}$/.test(d.k) ? d.k : 'C', abc: d.abc.slice(0, 40000) }, { l: /^1\/\d{1,2}$/.test(d.l) ? d.l : '', c: tx(d.c, 200), v: tx(d.v, 60), base: ID(d.base) ? d.base : '', alt: li(d.alt).length ? li(d.alt).slice(0, 12).map(x => tx(x, 160)).filter(Boolean) : '', unica: d.unica ? 1 : '', ki: d.ki ? nu(d.ki, 0, 9) : '', tp: nu(d.tp, 20, 500), x: li(d.x).length ? li(d.x).slice(0, 12).map(v => v && typeof v.abc === 'string' ? { h: tx(v.h, 200), abc: v.abc.slice(0, 20000) } : null).filter(Boolean) : '' })
  };
  G.sano = (c, d) => { if (!d || typeof d !== 'object' || !ID(d.id)) return null; const x = SANO[c](d); return x && con(Object.assign({ id: d.id }, x), { cre: /^\d{4}-/.test(d.cre) ? tx(d.cre, 30) : '', cam: /^\d{4}-/.test(d.cam) ? tx(d.cam, 30) : '' }); };

  G.copia = () => ({ formato: 'atril-1', fecha: new Date().toISOString(), sets: [...G.sets.values()], sesiones: [...G.sesiones.values()], tunes: [...G.tunes.values()], marcas: G.marcas });
  G.restaura = function (j) {
    if (!j || j.formato !== 'atril-1') throw new Error('El fichero no es una copia de este atril.');
    const n = { fuera: 0 }; for (const c of COL) { n[c] = 0; for (const d of li(j[c])) { const x = G.sano(c, d); if (x) { G.pon(c, x); n[c]++; } else n.fuera++; } }
    const m = j.marcas && typeof j.marcas === 'object' ? casa(Object.fromEntries(['fav', 'est', 'nota', 'letra'].map(k => [k, j.marcas[k] && typeof j.marcas[k] === 'object' ? copia(j.marcas[k]) : {}]))) : null; if (m) for (const k of ['fav', 'est', 'nota', 'letra']) for (const f of Object.keys(m[k])) if (ID(f)) G.marca(k, f, k === 'nota' ? tx(m[k][f], 4000) : k === 'letra' ? tx(m[k][f], 8000) : k === 'fav' ? 1 : typeof m[k][f] === 'number' ? nu(m[k][f], 0, 9, 0) : tx(m[k][f], 12));
    return n;
  };
  root.Guardar = G;
})(self);
