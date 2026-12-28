/* MIDI estándar (formato 1) y ZIP sin compresión, escritos aquí para no depender de nadie.
   Las posiciones llegan en corcheas; una negra son 480 pulsos. */
(function (root) {
  'use strict';
  const Abc = root.Abc || require('./abc.js'), M = {}, PPN = 480, U = PPN / 2;
  /* programa General MIDI, contando desde 0 */
  M.GM = { fiddle: 40, whistle: 78, flute: 73, accordion: 21, banjo: 105, mandolin: 25, piano: 0, guitar: 25, harp: 46, pipes: 109, hurdy: 110 };
  const vlq = n => { const b = [n & 127]; while ((n >>= 7)) b.unshift((n & 127) | 128); return b; };
  const txt = s => [...new TextEncoder().encode(String(s))];
  const meta = (k, d) => [0xff, k, ...vlq(d.length), ...d], u16 = n => [n >> 8 & 255, n & 255], u32 = n => [n >>> 24 & 255, n >> 16 & 255, n >> 8 & 255, n & 255];
  const pista = L => { L.sort((a, b) => a.t - b.t || a.o - b.o); const d = []; let u = 0; for (const e of L) { const t = Math.max(u, Math.round(e.t)); d.push(...vlq(t - u), ...e.b); u = t; } d.push(0, 0xff, 0x2f, 0); return [0x4d, 0x54, 0x72, 0x6b, ...u32(d.length), ...d]; };
  /* T: línea de tiempo de Sonido.compon; items: lo que se toca, en el mismo orden */
  M.haz = function (T, items, op) {
    op = op || {}; const C = [], N = [], A = [], D = []; const q = t => t * U;
    C.push({ t: 0, o: 0, b: meta(3, txt(op.titulo || (items[0] && items[0].t) || 'Atril')) }); C.push({ t: 0, o: 0, b: meta(1, txt('Atril de musica celta' + (op.nota ? '. ' + op.nota : ''))) }); for (const c of op.cred || []) C.push({ t: 0, o: 0, b: meta(2, txt(c)) });
    T.seg.forEach((s, i) => {
      const t = q(s.t), n = s.bpm * s.beat / 2, m = /^(\d+)\/(\d+)$/.exec(s.R.meter === 'C' ? '4/4' : s.R.meter === 'C|' ? '2/2' : s.R.meter) || [0, 4, 4], k = s.R.key || { sig: 0, mode: '' };
      C.push({ t, o: 1, b: meta(0x51, u32(Math.round(6e7 / n)).slice(1)) }, { t, o: 1, b: meta(0x58, [+m[1], Math.round(Math.log2(+m[2])), s.beat === 3 ? 36 : 24, 8]) }, { t, o: 1, b: meta(0x59, [(k.sig + 256) & 255, k.mode === 'm' ? 1 : 0]) }, { t, o: 2, b: meta(6, txt(items[i].t || 'Tune ' + (i + 1))) });
    });
    const can = (P, c, prog, nom) => { P.push({ t: 0, o: 0, b: meta(3, txt(nom)) }); if (prog >= 0) P.push({ t: 0, o: 0, b: [0xc0 | c, prog] }); };
    const nota = (P, c, t, d, p, v) => { if (p < 0 || p > 127 || d <= 0) return; v = Math.max(1, Math.min(127, Math.round(v))); P.push({ t, o: 5, b: [0x90 | c, p, v] }, { t: t + Math.max(8, d), o: 3, b: [0x80 | c, p, 0] }); };
    const inst = op.inst || 'fiddle', ac = op.acomp;
    can(N, 0, M.GM[inst], 'Melodia'); for (const n of T.N) nota(N, 0, q(n.t), q(n.d) - 6, n.p, 62 + 40 * n.v);
    const P = [C, N], V2 = [];
    if (T.V && T.V.length) { can(V2, 2, M.GM[op.iv || inst], 'Segunda voz'); for (const n of T.V) nota(V2, 2, q(n.t), q(n.d) - 6, n.p, 50 + 34 * n.v); P.push(V2); }
    if (ac && T.A.length && op.voces) {
      can(A, 1, M.GM[ac], 'Acordes');
      if (ac === 'hurdy') { for (const a of T.A) if (a.cam) for (const p of op.roncon(T.seg[a.x].R)) nota(A, 1, q(a.t), q(a.dc), p, 44); }
      else if (ac === 'pipes') { for (const a of T.A) if (a.cam) { for (const p of op.regula(a.c)) nota(A, 1, q(a.t), q(a.dc) * 0.92, p, 60); for (const p of op.bordon(T.seg[a.x].R)) nota(A, 1, q(a.t), q(a.dc), p, 40); } }
      else for (const a of T.A) { const V = op.voces(a.c), d = q(a.d); if (a.q === 'b' || a.q === 'q') { nota(A, 1, q(a.t), Math.min(d * 1.5, 700), a.q === 'b' ? V.bajo : V.quinta, 88 * a.v); if (ac === 'guitar') for (const p of V.v.slice(0, 3)) nota(A, 1, q(a.t), d * 0.9, p, 44 * a.v); } else for (const p of V.v) nota(A, 1, q(a.t), d * 0.9, p, 66 * a.v); }
      P.push(A);
    }
    if (op.bodhran && T.E.length) { can(D, 9, -1, 'Bodhran'); for (const e of T.E) nota(D, 9, q(e.t), 60, e.q === 'g' ? 64 : e.q === 'a' ? 63 : 37, 100 * e.v); P.push(D); }
    return new Uint8Array([0x4d, 0x54, 0x68, 0x64, ...u32(6), ...u16(1), ...u16(P.length), ...u16(PPN), ...P.flatMap(pista)]);
  };
  /* lee lo que ha escrito, para poder comprobarlo */
  M.lee = function (b) {
    let p = 0; const r = n => { let v = 0; while (n--) v = v * 256 + b[p++]; return v; }, v = () => { let x = 0, c; do { c = b[p++]; x = x << 7 | (c & 127); } while (c & 128); return x; };
    if (r(4) !== 0x4d546864) throw new Error('No es MIDI'); const l = r(4), f = r(2), n = r(2), ppn = r(2); p += l - 6; const out = { f, ppn, pistas: [] };
    for (let i = 0; i < n; i++) { if (r(4) !== 0x4d54726b) throw new Error('Pista mal formada'); const fin = r(4) + p, e = []; let t = 0, st = 0; while (p < fin) { t += v(); let s = b[p]; if (s & 128) p++; else s = st; if (s === 0xff) { const k = b[p++], z = v(); e.push({ t, k: 'm' + k, d: b.slice(p, p + z) }); p += z; } else { st = s; const c = s >> 4, d = c === 12 || c === 13 ? [b[p++]] : [b[p++], b[p++]]; e.push({ t, k: c, c: s & 15, d }); } } if (p !== fin) throw new Error('Longitud de pista'); out.pistas.push(e); }
    if (p !== b.length) throw new Error('Sobran datos'); return out;
  };
  /* ---------- ZIP ---------- */
  let tab = null; const crc = b => { if (!tab) { tab = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; tab[i] = c >>> 0; } } let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = tab[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const l16 = n => [n & 255, n >> 8 & 255], l32 = n => [n & 255, n >> 8 & 255, n >> 16 & 255, n >>> 24 & 255];
  M.zip = function (F) {
    const h = new Date(), dt = [...l16(h.getHours() << 11 | h.getMinutes() << 5 | h.getSeconds() >> 1), ...l16(Math.max(0, h.getFullYear() - 1980) << 9 | (h.getMonth() + 1) << 5 | h.getDate())], tr = [], dir = []; let of = 0;
    for (const f of F) { const n = new TextEncoder().encode(f.n), d = typeof f.d === 'string' ? new TextEncoder().encode(f.d) : f.d, c = crc(d), com = [...l16(20), ...l16(0x800), ...l16(0), ...dt, ...l32(c), ...l32(d.length), ...l32(d.length), ...l16(n.length), ...l16(0)]; const cab = new Uint8Array([0x50, 0x4b, 3, 4, ...com]); tr.push(cab, n, d); dir.push(new Uint8Array([0x50, 0x4b, 1, 2, ...l16(20), ...com, ...l16(0), ...l16(0), ...l16(0), ...l32(0), ...l32(of)]), n); of += cab.length + n.length + d.length; }
    const td = dir.reduce((s, x) => s + x.length, 0); const T = [...tr, ...dir, new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...l16(F.length), ...l16(F.length), ...l32(td), ...l32(of), 0, 0])];
    const o = new Uint8Array(T.reduce((s, x) => s + x.length, 0)); let p = 0; for (const x of T) { o.set(x, p); p += x.length; } return o;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else root.Midi = M;
})(typeof self !== 'undefined' ? self : this);
