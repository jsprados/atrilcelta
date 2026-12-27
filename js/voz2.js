/* Segunda voz: la calcula a partir de la melodía, el modo y los acordes. Cinco maneras: bordón, modal abierta, dúo en terceras y sextas, contramelodía y octava.
   Trabaja con el tune ya leído por Abc.parse. Posiciones y duraciones, en corcheas; alturas, en números MIDI. */
(function (root) {
  'use strict';
  const Abc = root.Abc || require('./abc.js'), V = {}, EPS = 1e-4, LO = 55, HI = 88;
  V.MODOS = { bordon: 'Bordón', modal: 'Modal abierta', duo: 'Dúo en terceras', contra: 'Contramelodía', octava: 'Octava limpia' };
  /* lo que mejor suele ir con cada tipo: [modo, ritmo] */
  const AUTO = { air: ['contra', 'fuerte'], song: ['contra', 'fuerte'], waltz: ['contra', 'fuerte'], carol: ['duo', 'todo'], reel: ['modal', 'fuerte'], hornpipe: ['modal', 'fuerte'], strathspey: ['modal', 'fuerte'], barndance: ['modal', 'fuerte'], fling: ['modal', 'fuerte'], clog: ['modal', 'fuerte'], jig: ['duo', 'fuerte'], 'slip jig': ['duo', 'fuerte'], slide: ['duo', 'fuerte'], march: ['duo', 'todo'], polka: ['duo', 'todo'], mazurka: ['duo', 'fuerte'] };
  const RIT = { bordon: 'fuerte', modal: 'fuerte', duo: 'todo', contra: 'fuerte', octava: 'todo' };
  V.auto = r => AUTO[r] ? AUTO[r][0] : 'modal';
  /* las preferencias (algunas en blanco) → lo que se usa de verdad con un tipo de tune */
  V.conf = function (p, r) { p = p || {}; const aut = !p.m || !V.MODOS[p.m], m = aut ? V.auto(r) : p.m; return { m, aut, ri: p.ri || (aut ? (AUTO[r] || ['', 'fuerte'])[1] : RIT[m]), po: p.po === 'alto' ? 'alto' : 'bajo', pa: p.pa || 'siempre' }; };

  /* ---------- escala y acordes ---------- */
  const escala = key => { const sm = Abc.sigMap(key.sig), o = []; for (let k = 2; k < 9; k++) for (const l of 'CDEFGAB') o.push(12 * k + Abc.NAT[l] + (sm[l] || 0)); return o.sort((a, b) => a - b); };
  const grado = (E, p) => { let a = 0, b = E.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (E[m] <= p) a = m; else b = m - 1; } return p - E[a] > 1 && E[a + 1] ? a + 1 : a; };
  const pcs = c => c.iv.map(i => (c.r + i) % 12), mod = n => (n % 12 + 12) % 12;
  /* acorde deducido de las notas de un trozo, cuando el tune no trae cifrado: solo tríadas de la escala */
  function deduce(key, L, fin) {
    const t = Abc.pcOf(key.tonic), S = [...new Set(escala(key).map(p => p % 12))]; let best = null;
    for (const r of S) for (const iv of [[0, 4, 7], [0, 3, 7]]) {
      if (!iv.every(i => S.includes((r + i) % 12))) continue; const g = mod(r - t); let s = g === 0 ? (fin ? 9 : 0.9) : g === 7 || g === 5 ? 0.4 : g === 10 ? 0.45 : 0; for (const [p, w] of L) s += iv.some(i => mod(p) === (r + i) % 12) ? w : -0.7 * w;
      if (!best || s > best.s) best = { s, r, iv };
    }
    return best || { r: t, iv: [0, 7] };
  }

  /* ---------- rejilla de tiempos ---------- */
  function rejilla(b, ri, m) {
    const L = Abc.meterLen(b.meter) || b.d || 8, be = Abc.beatLen(b.meter) || 2, o = []; let u;
    if (m === 'bordon') u = ri === 'todo' ? (be === 3 ? 3 : L === 8 ? 4 : L === 6 ? 2 : be) : L;
    else if (be === 3) { if (ri === 'todo' && (m === 'contra' || m === 'modal')) { for (let i = 0; i < b.d - EPS; i += 3) o.push([i, 2], [i + 2, 1]); return o.filter(x => x[0] < b.d - EPS).map(([a, d]) => [a, Math.min(d, b.d - a)]); } u = 3; }
    else u = ri === 'todo' ? be : L === 8 ? 4 : L === 6 ? (m === 'contra' ? 4 : 6) : be;
    if (L === 6 && be === 2 && u === 4) { for (const [a, d] of [[0, 4], [4, 2]]) if (a < b.d - EPS) o.push([a, Math.min(d, b.d - a)]); return o; }
    for (let i = 0; i < b.d - EPS; i += u) o.push([i, Math.min(u, b.d - i)]); return o;
  }

  /* ---------- la voz, compás a compás ---------- */
  /* op: { m, ri, po, pa }; partes: lista de listas de compases, para «solo parte B». Da { b: [[{ pos, d, p: [..] }]], lo } */
  V.haz = function (R, op, partes) {
    const alto = op.po === 'alto', out = R.bars.map(() => []), B = R.bars, hay = B.some(b => b.chords.some(c => Abc.parseChord(c.t))); let vig = null; const cierre = new Set(); if (B.length) cierre.add(B.length - 1);
    const ev = B.map(b => R.ev.slice(b.n0, b.n1).map(e => ({ pos: e.pos, d: e.d, p: e.rest || !e.p.length ? null : Math.max(...e.p), tie: e.tie })));
    const suena = (i, x) => { let r = null; for (const e of ev[i]) if (e.pos <= x + EPS && e.pos + e.d > x + EPS) r = e; return r; };
    /* acorde de cada trozo */
    const acs = B.map(b => b.chords.filter(c => !c.alt).map(c => [c.pos, Abc.parseChord(c.t)]).filter(c => c[1] && !c[1].par)), antes = []; { let u = null; for (let i = 0; i < B.length; i++) { antes[i] = u; if (acs[i].length) u = acs[i][acs[i].length - 1][1]; } }
    const acorde = (i, x, d) => {
      if (hay) { let c = antes[i]; for (const [q, z] of acs[i]) if (q <= x + EPS) c = z; if (c) return c; for (let k = i; k < B.length; k++) if (acs[k].length) return acs[k][0][1]; }
      const L = []; for (const e of ev[i]) if (e.p !== null && e.pos < x + d - EPS && e.pos + e.d > x + EPS) L.push([e.p, Math.min(e.pos + e.d, x + d) - Math.max(e.pos, x)]); return deduce(B[i].key, L, cierre.has(i) && x + d > B[i].d - EPS);
    };
    const entra = (c, p) => pcs(c).includes(mod(p));
    void vig;

    if (op.m === 'bordon') {
      B.forEach((b, i) => {
        if (b.d < (Abc.meterLen(b.meter) || 8) / 2 - EPS && i === 0) return; const t = Abc.pcOf(b.key.tonic); let g = 55; while (g % 12 !== t) g++; const q = g + 7 <= 69 ? g + 7 : g - 5;
        for (const [a, d] of rejilla(b, op.ri, 'bordon')) {
          /* la quinta releva a la tónica cuando el acorde es el de dominante, que es donde la tónica roza */
          const c = acorde(i, a, d), roce = !entra(c, g) && entra(c, q), p = roce ? [q] : cierre.has(i) || op.ri === 'todo' && a ? [g] : [g, q]; out[i].push({ pos: a, d, p: p.map(x => alto ? x + 12 : x).sort((x, y) => x - y) });
        }
      });
    } else if (op.m === 'octava') {
      const D = R.ev.filter(e => !e.rest).map(e => e.d).sort((a, b) => a - b), fino = (D[D.length >> 1] || 1) < 0.75 ? 0.3 : 0.9;
      B.forEach((b, i) => {
        if (op.ri === 'fuerte') { for (const [a, d] of rejilla(b, Abc.beatLen(b.meter) === 3 ? 'fuerte' : 'todo', 'octava')) { const e = suena(i, a); if (e && e.p !== null) out[i].push({ pos: a, d, p: [e.p] }); } }
        else for (let k = 0; k < ev[i].length;) {
          const e = ev[i][k]; let z = k; while (z < ev[i].length && ev[i][z].p !== null && ev[i][z].d < fino) z++;
          /* dos o más notas rápidas seguidas se quedan en la primera, con la duración de todas */
          if (z - k >= 2) { out[i].push({ pos: e.pos, d: ev[i][z - 1].pos + ev[i][z - 1].d - e.pos, p: [e.p] }); k = z; } else { if (e.p !== null) out[i].push({ pos: e.pos, d: e.d, p: [e.p], tie: e.tie }); k++; }
        }
      });
      for (const L of out) for (const n of L) n.p = [n.p[0] + (alto ? 12 : -12)];
    } else if (op.m === 'duo') {
      const O = alto ? [5, 2, 3] : [-2, -5, -3]; let ult = null, pAnt = null;
      B.forEach((b, i) => {
        const E = escala(b.key), be = Abc.beatLen(b.meter) || 2, uno = (p, x, d, fuerte) => {
          const g = grado(E, p), c = acorde(i, x, d), L = O.map(k => E[g + k]).map((q, k) => ({ q, k })).filter(z => z.q >= LO && z.q <= HI && Math.abs(z.q - p) % 12 !== 6);
          if (!L.length) return p; let z = null; if (fuerte) z = L.find(y => entra(c, y.q)) || null; else if (ult !== null) z = L.find(y => y.k === ult) || null; z = z || L[0]; ult = z.k; return z.q;
        };
        const G = op.ri === 'fuerte' ? rejilla(b, 'fuerte', 'duo').map(([a, d]) => { const e = suena(i, a); return e && { pos: a, d, p: e.p }; }).filter(Boolean) : ev[i];
        for (const e of G) { if (e.p === null) { pAnt = null; continue; } const f = Math.abs(e.pos / be - Math.round(e.pos / be)) < EPS || e.d >= be; out[i].push({ pos: e.pos, d: e.d, p: [uno(e.p, e.pos, e.d, f)], tie: e.tie }); } void pAnt;
      });
      /* una ligadura de valor solo vale si la segunda nota es la misma */
      ata(out);
    } else {
      /* modal y contramelodía: el camino más barato entre las notas posibles de cada trozo */
      const T = []; B.forEach((b, i) => { if (b.d < (Abc.beatLen(b.meter) || 2) - EPS) return; for (const [a, d] of rejilla(b, op.ri, op.m)) { const e = suena(i, a); if (!e || e.p === null) { T.push({ i, a, d, C: null }); continue; } T.push({ i, a, d, mel: e.p, c: acorde(i, a, d), E: escala(b.key), t: Abc.pcOf(b.key.tonic), fin: cierre.has(i) && a + d > b.d - EPS }); } });
      for (const x of T) {
        if (x.C === null) continue; const p = x.mel, C = [], pon = (q, v) => { if (q < LO || q > HI || C.some(z => z.q === q)) return; let s = v; for (const e of ev[x.i]) if (e.p !== null && e.pos < x.a + x.d - EPS && e.pos + e.d > x.a + EPS) { const w = Math.min(e.pos + e.d, x.a + x.d) - Math.max(e.pos, x.a), k = Math.abs(e.p - q) % 12; if (k === 1 || k === 11) s += 1.1 * w; else if ((k === 2 || k === 10) && !entra(x.c, e.p)) s += 0.25 * w; } C.push({ q, s }); };
        const en = q => x.E.includes(q);
        if (op.m === 'modal') {
          for (const [k, v] of alto ? [[7, 0], [5, 0.1], [12, 1.6]] : [[-7, 0], [-5, 0.1], [-12, 1.2]]) if (en(p + k) || entra(x.c, p + k)) pon(p + k, v + (entra(x.c, p + k) ? 0 : 1.4));
          /* donde la quinta o la cuarta no caen en la escala, la raíz o la quinta del acorde que quede más cerca */
          if (!C.length || C.every(z => z.s > 1.5)) for (const r of [x.c.r, (x.c.r + 7) % 12]) for (let q = alto ? p + 3 : p - 12; q <= (alto ? p + 12 : p - 3); q++) if (mod(q) === r) pon(q, 1.2);
        } else for (let q = alto ? p + 3 : Math.max(LO, p - 16); q <= (alto ? p + 13 : p - 3); q++) if (entra(x.c, q)) pon(q, (mod(q) === mod(p) ? 1.1 : 0) + (Math.abs(q - p) > 12 ? 0.7 : 0) + (mod(q - x.c.r) === 3 || mod(q - x.c.r) === 4 ? -0.35 : 0) + (x.fin && mod(q) !== x.t ? 0.8 : 0));
        if (!C.length) pon(Math.max(LO, Math.min(HI, p)), 3); if (!C.length) C.push({ q: p, s: 3 }); x.C = C;
      }
      let prev = null;
      for (const x of T) { if (!x.C) { prev = null; continue; } for (const z of x.C) { z.k = z.s; z.de = null; if (prev) { let m = 1e9; for (const y of prev.C) { const c = y.k + paso(y.q, z.q, prev.mel, x.mel, op.m); if (c < m) { m = c; z.de = y; } } z.k = m + z.s; } } x.pv = prev; prev = x; }
      /* se deshace el camino desde el final de cada tramo sin silencios */
      for (let j = T.length - 1; j >= 0; j--) { const x = T[j]; if (!x.C || x.q) continue; let z = x.C.reduce((a, b) => b.k < a.k ? b : a), y = x; while (y && z) { y.q = z.q; z = z.de; y = y.pv; } }
      for (const x of T) if (x.q) out[x.i].push({ pos: x.a, d: x.d, p: [x.q] });
      /* notas repetidas dentro del mismo tiempo fuerte se juntan */
      for (const L of out) for (let k = L.length - 1; k > 0; k--) if (L[k].p[0] === L[k - 1].p[0] && Math.abs(L[k - 1].pos + L[k - 1].d - L[k].pos) < EPS && L[k - 1].d + L[k].d <= 4 + EPS && op.ri === 'todo') { L[k - 1].d += L[k].d; L.splice(k, 1); }
    }
    if (op.pa === 'b' && partes && partes.length > 1) for (const i of partes[0]) out[i] = [];
    out.forEach(llano);
    const P = out.flatMap(L => L.flatMap(n => n.p)); return { b: out, lo: P.length ? Math.min(...P) : 0, hi: P.length ? Math.max(...P) : 0, n: P.length };
  };
  /* los grupos irregulares que no son un tresillo sencillo se quedan en una sola nota, para poder escribirlos */
  const bin = d => Math.abs(d * 32 - Math.round(d * 32)) < 2e-3, tres = g => g.length === 3 && g.every(q => Math.abs(q.d - g[0].d) < EPS) && g[0].d > 0.3 && bin(g[0].d * 3);
  const llano = L => { for (let k = 0; k < L.length; k++) { if (bin(L[k].d)) continue; if (tres(L.slice(k, k + 3))) { k += 2; continue; } let z = k, d = 0; while (z < L.length && !(d > 0 && bin(d))) d += L[z++].d; L.splice(k, z - k, { pos: L[k].pos, d, p: L[k].p }); } };
  function ata(out) { let u = null; for (const L of out) for (const n of L) { if (u && u.p[0] !== n.p[0]) u.tie = false; u = n.tie ? n : null; } }
  /* coste de pasar de una nota a otra: gusta el paso corto y contrario a la melodía; se evitan las quintas y octavas seguidas en la contramelodía */
  function paso(a, b, ma, mb, m) {
    const s = Math.abs(b - a), dm = Math.sign(mb - ma), dv = Math.sign(b - a); let c = s === 0 ? (m === 'contra' ? 0.9 : 0) : s <= 2 ? 0 : s <= 4 ? 0.6 : s <= 7 ? 1.3 : 3 + (s - 7) * 0.3;
    if (m === 'contra') { if (dm && dv) c += dm === dv ? 0.9 : -0.5; const i = Math.abs(ma - a) % 12, j = Math.abs(mb - b) % 12; if (i === j && (i === 0 || i === 7) && s) c += 2.5; } return c;
  }

  /* ---------- a la línea de tiempo ---------- */
  /* tl: Abc.timeline del mismo R. Con pa «rep» entra en las segundas pasadas; si el tune no repite partes, en las vueltas pares */
  V.suena = function (tl, res, op) {
    const O = [], visto = new Map(), rep = new Set(); for (const b of tl.bars) { const k = b.round + ':' + b.bar; visto.set(k, (visto.get(k) || 0) + 1); if (visto.get(k) > 1) rep.add(b); }
    const hay = rep.size > 0, vueltas = tl.bars.some(b => b.round > 0), va = b => op.pa !== 'rep' || (hay ? rep.has(b) : vueltas ? b.round % 2 === 1 : true); let u = null;
    for (const b of tl.bars) { if (!va(b)) { u = null; continue; } for (const n of res.b[b.bar] || []) { if (u && u.o.length === n.p.length && Math.abs(u.fin - b.t - n.pos) < EPS && u.o.every((x, i) => x.p === n.p[i])) for (const x of u.o) x.d += n.d; else { const o = n.p.map(p => ({ t: b.t + n.pos, d: n.d, p })); O.push(...o); u = { o }; } if (n.tie) u.fin = b.t + n.pos + n.d; else u = null; } }
    return O;
  };

  /* ---------- a ABC, para el segundo pentagrama ---------- */
  const LETR = 'CDEFGAB', nom = (l, oc) => oc >= 5 ? l.toLowerCase() + "'".repeat(oc - 5) : l + ','.repeat(4 - oc);
  function escribe(p, sm, acc) {
    const q = [...LETR].map(l => [l, sm[l] || 0]).find(([l, a]) => mod(Abc.NAT[l] + a) === mod(p)); let l, a;
    if (q) [l, a] = q; else { const n = [...LETR].find(x => Abc.NAT[x] === mod(p)); if (n) { l = n; a = 0; } else { const s = Object.values(sm).some(x => x < 0); l = [...LETR].find(x => mod(Abc.NAT[x] + (s ? -1 : 1)) === mod(p)); a = s ? -1 : 1; } }
    const oc = Math.floor((p - a) / 12) - 1, k = l + oc, v = acc[k] !== undefined ? acc[k] : sm[l] || 0; let t = ''; if (v !== a) { t = a === 1 ? '^' : a === -1 ? '_' : '='; acc[k] = a; } return t + nom(l, oc);
  }
  const VAL = [16, 12, 8, 6, 4, 3, 2, 1.5, 1, 0.75, 0.5, 0.375, 0.25, 0.1875, 0.125, 0.0625], larga = d => { const o = []; while (d > 0.03) { const v = VAL.find(x => x <= d + EPS); if (!v) break; o.push(v); d -= v; } return o; };
  /* t: el ABC tal como se va a dibujar. Da el mismo cuerpo con otras notas: barras, casillas y renglones no se tocan, y así los dos pentagramas casan */
  V.abc = function (t, R, res) {
    const Lm = /^L:\s*(\d+)\/(\d+)/m.exec(t.slice(0, R.bodyAt)), u = Lm ? 8 * Lm[1] / Lm[2] : Abc.meterLen(R.meter) < 6 ? 0.5 : 1, baja = res.lo < LO ? 12 : res.hi > HI ? -12 : 0, fr = d => { const x = Abc.frac(d / u); return x === '1' ? '' : x === '1/2' ? '/' : x; }; let o = '', at = R.bodyAt;
    R.bars.forEach((b, i) => {
      if (b.c0 === undefined || b.c1 < b.c0) return; const sm = Abc.sigMap(b.key.sig), acc = {}, be = Abc.beatLen(b.meter) || 2, txt = ps => { const L = ps.map(p => escribe(p + baja, sm, acc)); return L.length > 1 ? '[' + L.join('') + ']' : L[0]; }, crudo = t.slice(b.c0, b.c1), cam = ((/^\s*\[?\d[\d,.-]*(?=\s*[\s"A-Ga-gxz\[(^_={!~])/.exec(crudo) || /\[\d[\d,.-]*/.exec(crudo) || [''])[0] + ' ').trimStart() + (crudo.match(/\[[KM]:[^\]]*\]/g) || []).join('');
      let s = '', x = 0; const N = res.b[i], pega = (y, z) => { s += (s && Math.abs(y / be - Math.round(y / be)) < EPS ? ' ' : '') + z; };
      const sil = (a, d) => { for (const v of larga(d)) { pega(a, 'z' + fr(v)); a += v; } };
      for (let k = 0; k < N.length; k++) {
        const n = N[k]; if (n.pos > x + EPS) sil(x, n.pos - x);
        const g = N.slice(k, k + 3); if (g.length === 3 && g.every(q => Math.abs(q.d - n.d) < EPS) && Math.abs(n.d * 3 - Math.round(n.d * 3)) < 1e-3 && Math.abs(n.d * 4 - Math.round(n.d * 4)) > 1e-3) { pega(n.pos, '(3' + g.map(q => txt(q.p) + fr(q.d * 1.5)).join('')); x = g[2].pos + g[2].d; k += 2; continue; }
        const L = larga(n.d); let a = n.pos; L.forEach((v, j) => { pega(a, txt(n.p) + fr(v) + (j < L.length - 1 || n.tie ? '-' : '')); a += v; }); x = n.pos + n.d;
      }
      if (x < b.d - EPS) sil(x, b.d - x);
      /* los saltos de línea de la melodía, en el mismo sitio: si no, los dos pentagramas dejan de ir a la vez */
      const lim = crudo.replace(/^[wW]:.*$/gm, ''), fin = /\n\s*$/.test(lim), ini = /^\s*\n/.test(lim) || (!fin && lim.includes('\n') && !cam.includes('\n'));
      o += t.slice(at, b.c0) + (ini ? '\n' : '') + cam + s + (fin ? '\n' : ' '); at = b.c1;
    });
    o += t.slice(at); o = o.replace(/^[wW]:.*\n?/gm, '').replace(/\[[PL]:[^\]]*\]/g, '').replace(/^[PL]:.*\n?/gm, '').replace(/"[^"]*"/g, '').replace(/\n\s*\n+/g, '\n').trimEnd() + '\n';
    return { txt: o, clave: baja > 0 ? 'treble-8' : baja < 0 ? 'treble+8' : 'treble' };
  };
  /* el tune con sus dos voces en un solo ABC */
  V.junta = function (t, R, op, partes) { const res = V.haz(R, op, partes); if (!res.n) return null; const b = V.abc(t, R, res), cab = t.slice(0, R.bodyAt), pre = 'V:1\n'; return { txt: cab + '%%score [1 2]\n' + pre + t.slice(R.bodyAt).trimEnd() + '\nV:2 clef=' + b.clave + '\n' + b.txt, off: '%%score [1 2]\n'.length + pre.length, res }; };
  if (typeof module !== 'undefined' && module.exports) module.exports = V; else root.Voz2 = V;
})(typeof self !== 'undefined' ? self : this);
