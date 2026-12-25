/* Sugerencias de sets y de sesiones.
   Primero lo que ya está probado en los libros; después, combinaciones nuevas marcadas como propuesta. */
(function (root) {
  'use strict';
  const G = {}; let sig = null, prev = null, junto = null, camb = null, total = 0;
  const lista = (m, k) => { let v = m.get(k); if (!v) m.set(k, v = []); return v; };
  const modo = k => k.mode === 'm' ? 'm' : k.mode || 'M';
  /* huella del cambio de tono: intervalo entre tónicas y modos */
  const paso = (a, b) => { const x = Abc.parseKey(a), y = Abc.parseKey(b); return (Abc.pcOf(y.tonic) - Abc.pcOf(x.tonic) + 12) % 12 + '|' + modo(x) + '|' + modo(y); };
  /* aprende de los sets impresos qué tune sigue a cuál y qué cambios de tono son habituales */
  G.preparar = function () {
    if (sig) return; sig = new Map(); prev = new Map(); junto = new Map(); camb = new Map();
    for (const s of Datos.sets) {
      const F = s.t.map(i => Datos.id.get(i)).filter(Boolean);
      F.forEach((o, i) => {
        const n = F[i + 1], f = Datos.familia(o);
        if (n) { lista(sig, f).push({ f: Datos.familia(n), s, id: n.id }); lista(prev, Datos.familia(n)).push({ f, s, id: o.id }); if (o.k && n.k) { const p = paso(o.k, n.k); camb.set(p, (camb.get(p) || 0) + 1); total++; } }
        for (const z of F) if (z !== o) lista(junto, f).push({ f: Datos.familia(z), s });
      });
    }
  };
  const extremos = o => { if (o._e) return o._e; const R = Abc.parse(Datos.abcCorto(o)), q = Abc.order(R), n = []; for (const i of [q[0], q[1], q[q.length - 1]]) if (i !== undefined) for (let k = R.bars[i].n0; k < R.bars[i].n1; k++) if (!R.ev[k].rest) n.push([i, Math.max(...R.ev[k].p)]); const ps = R.ev.flatMap(e => e.p); return o._e = { ini: n.length ? n[0][1] : 0, fin: n.length ? n[n.length - 1][1] : 0, med: ps.reduce((a, b) => a + b, 0) / (ps.length || 1) }; };
  const mismoTipo = (a, b) => a === b || (a === 'jig' && b === 'slide') || (a === 'slide' && b === 'jig');

  /* candidatos para seguir a los tunes dados, con sus motivos */
  G.siguiente = function (T, op) {
    G.preparar(); op = op || {}; const at = !!op.delante, u = T[T.length - 1], pu = T[T.length - 2], fam = new Set(T.map(Datos.familia)), out = [], vis = new Map();
    if (!u) return [];
    const pr = new Map(); for (const x of (at ? prev : sig).get(Datos.familia(u)) || []) lista(pr, x.f).push(x.s);
    const jt = new Map(); for (const x of junto.get(Datos.familia(u)) || []) lista(jt, x.f).push(x.s);
    for (const o of Datos.tunes) {
      if (!o.abc || o.b === 'xm') continue; const f = Datos.familia(o); if (fam.has(f)) continue;
      const pf = pr.get(f); if (!pf && !(op.tipo ? o.r === op.tipo : mismoTipo(u.r, o.r))) continue;
      if (op.fuentes && op.fuentes.size && !op.fuentes.has(o.b)) continue; if (op.whistle && !o.wh) continue;
      let p = 0; const m = [];
      if (pf) { p += 7 + Math.min(pf.length, 3); m.push({ prob: 1, t: (at ? 'Played before it in ' : 'Followed by it in ') + [...new Set(pf.map(Datos.citaSet))].slice(0, 2).join(' and in ') }); }
      else if (jt.get(f)) { p += 3.5; m.push({ prob: 1, t: 'They share a set in ' + Datos.citaSet(jt.get(f)[0]) }); }
      if (u.k && o.k) {
        const de = at ? o.k : u.k, a = at ? u.k : o.k, n = camb.get(paso(de, a)) || 0, igual = u.k === o.k; p += Math.log2(1 + n) * 0.75;
        if (igual) { p -= 1.6; if (pu && pu.k === o.k) p -= 6; else m.push({ t: 'Same key: ' + Datos.tono(o.k), ojo: 1 }); } else m.push({ t: Datos.tono(de) + ' → ' + Datos.tono(a) + (n > 7 ? ', a common change in the sets in the books' : '') });
      }
      const pop = Datos.pop(f); p += (op.raro ? -0.5 : 0.55) * (pop - 1); if (pop >= 3) m.push({ t: 'Well known: it is in ' + pop + ' books' });
      if (op.fav && op.fav[f]) p += 1.2;
      if (p > 0.6 || pf) { const v = vis.get(f); const z = { o, f, p, m }; if (!v || z.p > v.p || (z.p === v.p && Datos.ORDEN.indexOf(o.b) < Datos.ORDEN.indexOf(v.o.b))) vis.set(f, z); }
    }
    out.push(...vis.values()); out.sort((a, b) => b.p - a.p); const top = out.slice(0, 40), eu = extremos(u);
    for (const c of top) { const e = extremos(c.o), d = Math.abs(at ? eu.ini - e.fin : e.ini - eu.fin) % 12; if (Math.min(d, 12 - d) <= 5) c.p += 0.4; const sube = at ? eu.med - e.med : e.med - eu.med; if (sube > 2 && sube < 9) { c.p += 0.6; c.m.push({ t: at ? 'Then this one moves up in register' : 'Moves up in register' }); } }
    return top.sort((a, b) => b.p - a.p);
  };
  const azar = (L, p) => { const w = L.map(p), s = w.reduce((a, b) => a + b, 0); let r = Math.random() * s; for (let i = 0; i < L.length; i++) if ((r -= w[i]) <= 0) return L[i]; return L[L.length - 1]; };

  /* sets de los libros que cumplen lo pedido */
  G.probados = function (op) {
    G.preparar(); return Datos.sets.filter(s => {
      const T = s.t.map(i => Datos.id.get(i)); if (T.some(o => !o || !o.abc)) return false; if (T.length < 2 && !op.sueltos) return false;
      if (op.tipo && !T.every(o => mismoTipo(op.tipo, o.r))) return false; if (op.tono && T[0].k !== op.tono && !T.some(o => o.k === op.tono)) return false;
      if (op.n && T.length !== op.n) return false; if (op.con && !T.some(o => Datos.familia(o) === op.con)) return false; if (op.whistle && !T.every(o => o.wh)) return false; return true;
    });
  };
  /* un set nuevo a partir de un tune o de un tipo */
  G.nuevoSet = function (op) {
    G.preparar(); let ini = op.desde && Datos.id.get(op.desde); const n = op.n || 3;
    if (!ini) { const L = Datos.buscar({ tipos: new Set([op.tipo || 'reel']), tonos: op.tono ? new Set([op.tono]) : null, marcas: op.whistle ? new Set(['abc', 'whistle']) : new Set(['abc']) }).filter(f => f.rep.b !== 'xm'); if (!L.length) return null; ini = azar(L, f => op.raro ? 1 / Datos.pop(f.f) : Datos.pop(f.f) ** 2.2).rep; }
    const T = [ini], M = [[]];
    while (T.length < n) { const c = G.siguiente(T, op).slice(0, 7); if (!c.length) break; const e = azar(c, x => Math.exp((x.p - c[0].p) * 0.8)); T.push(e.o); M.push(e.m); }
    const pares = T.slice(1).filter((o, i) => (sig.get(Datos.familia(T[i])) || []).some(x => x.f === Datos.familia(o))).length;
    const entero = Datos.sets.find(s => s.t.length === T.length && s.t.every((t, i) => Datos.familia(Datos.id.get(t)) === Datos.familia(T[i])));
    return { t: T.map(o => o.id), m: M, probado: entero || null, pares };
  };
  /* avisos sobre un set ya hecho */
  G.revisa = function (T) {
    const m = []; const tipos = [...new Set(T.map(o => o.r))]; if (tipos.length > 1) m.push('Mixes ' + tipos.map(t => Datos.tipo(t).toLowerCase()).join(' and ') + ': the change of metre has to be deliberate.');
    for (let i = 2; i < T.length; i++) if (T[i].k && T[i].k === T[i - 1].k && T[i].k === T[i - 2].k) m.push('Three tunes in a row in ' + Datos.tono(T[i].k) + ' (' + (i - 1) + ' to ' + (i + 1) + ').');
    if (T.length > 4) m.push('There are ' + T.length + ' tunes; the usual number is 2 to 4.'); return m;
  };

  /* ---------- sesión ---------- */
  const ENER = { reel: 1, polka: 0.8, slide: 0.76, jig: 0.68, 'slip jig': 0.58, hornpipe: 0.5, barndance: 0.5, march: 0.44, schottische: 0.45, mazurka: 0.34, waltz: 0.2, air: 0.06 };
  /* arranque medio, pico de reels, respiro y cierre fuerte */
  const ARCO = [[0, 0.62], [0.18, 0.72], [0.5, 1], [0.62, 0.7], [0.7, 0.18], [0.78, 0.6], [0.9, 0.85], [1, 1]];
  const energia = x => { for (let i = 1; i < ARCO.length; i++) if (x <= ARCO[i][0]) { const [a, u] = ARCO[i - 1], [b, v] = ARCO[i]; return u + (v - u) * (x - a) / (b - a); } return 1; };
  G.sesion = function (op) {
    G.preparar(); const seg = op.min * 60, out = [], fam = new Set(), usos = {}; let t = 0, ant = null, tAnt = null;
    const dur = T => T.reduce((s, o) => s + (Datos.vuelta(o, Datos.tempo(o, op.ritmo, op.tempos)) || 60) * op.x, 0);
    const pozo = [...(op.mios || []).map(s => ({ mio: 1, s, T: s.t.map(x => Datos.id.get(x.id)).filter(Boolean) })), ...(op.soloMios ? [] : G.probados({ sueltos: true, whistle: op.whistle }).filter(s => s.b !== 'xm').map(s => ({ s, T: s.t.map(i => Datos.id.get(i)) })))].filter(z => z.T.length && z.T.every(o => o.q) && z.T.every(o => op.tipos.has(o.r)));
    while (t < seg - 90 && out.length < 60) {
      const x = Math.min(1, (t + 120) / seg), e = energia(x), L = [];
      for (const z of pozo) {
        if (z.T.some(o => fam.has(Datos.familia(o)))) continue; const r = z.T[0].r, d = dur(z.T); if (t + d > seg * 1.06 + 60) continue; if (z.T.length < 2 && !['waltz', 'air', 'mazurka', 'march'].includes(r)) continue;
        let p = 3 - Math.abs((ENER[r] || 0.5) - e) * 5 - (usos[r] || 0) * 0.42; if (r === ant) p -= 2.6; if (tAnt && z.T[0].k === tAnt) p -= 0.8; if (z.mio) p += 1.6; p += z.T.reduce((s, o) => s + Datos.pop(Datos.familia(o)), 0) / z.T.length * 0.35; L.push([z, p, d]);
      }
      if (!L.length) break; L.sort((a, b) => b[1] - a[1]); const c = azar(L.slice(0, 8), q => Math.exp((q[1] - L[0][1]) * 1.5)); const [z, , d] = c;
      out.push(z); z.T.forEach(o => fam.add(Datos.familia(o))); ant = z.T[0].r; usos[ant] = (usos[ant] || 0) + 1; tAnt = z.T[z.T.length - 1].k; t += d + op.pausa;
    }
    return { sets: out, seg: Math.max(0, t - op.pausa) };
  };
  /* sets impresos en los que está un tune, con su sitio dentro de cada uno */
  G.impresos = function (o) {
    const f = Datos.familia(o), vis = new Set(), L = []; for (const v of Datos.versiones(o)) for (const [s, i] of Datos.enSets.get(v.id) || []) { if (vis.has(s)) continue; vis.add(s); const S = Datos.setId.get(s); L.push({ s: S, i, T: S.t.map(t => Datos.id.get(t)).filter(Boolean) }); }
    void f; return L.filter(x => x.T.length > 1);
  };
  /* ¿funciona este paso entre dos tunes? lo que dicen los libros y lo que se oye */
  G.juzga = function (a, b) {
    G.preparar(); const m = [], fa = Datos.familia(a), fb = Datos.familia(b), q = (sig.get(fa) || []).filter(x => x.f === fb); if (q.length) m.push({ prob: 1, t: 'Printed in ' + [...new Set(q.map(x => Datos.citaSet(x.s)))].join(' and in ') });
    if (a.r !== b.r) m.push({ ojo: 1, t: 'Changes from ' + Datos.tipo(a.r).toLowerCase() + ' to ' + Datos.tipo(b.r).toLowerCase() }); if (a.k && b.k) { const n = camb.get(paso(a.k, b.k)) || 0; m.push({ t: Datos.tono(a.k) + ' → ' + Datos.tono(b.k) + ': ' + (n ? 'appears ' + n + (n === 1 ? ' time' : ' times') + ' in the sets in the books' : 'does not appear in the sets in the books'), ojo: !n }); } return m;
  };
  root.Sugerir = G;
})(self);
