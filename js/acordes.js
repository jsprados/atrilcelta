/* Acordes: rejilla por partes, sugerencia de armonía, paleta del tono y digitaciones.
   La sugerencia usa pesos aprendidos de los cifrados de los propios libros (data/armonia.json). */
(function (root) {
  'use strict';
  const Abc = root.Abc || require('./abc.js');
  const A = { modelo: null, formas: null };
  A.cargar = async () => {
    if (!A.modelo) { [A.modelo, A.formas] = await Promise.all(['data/armonia.json', 'data/digitaciones.json'].map(async u => { const r = await fetch(root.Primero.ver(u)); if (!r.ok) throw new Error(u); return r.json(); })); if (root.I18N) root.I18N.datos(A.formas); }
    return A;
  };
  const cierra = s => /:\||\|\||\|\]|::/.test(s || ''), abre = s => /\|:|::/.test(s || '');

  /* ---------- nombres ---------- */
  const PASO = { 0: 0, 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 5, 9: 5, 10: 6, 11: 6 };
  /* grado en semitonos → nombre de la nota escrito como corresponde al tono */
  A.nota = function (tonica, grado) {
    const L = 'CDEFGAB', l = L[(L.indexOf(tonica[0]) + PASO[grado]) % 7], pc = (Abc.pcOf(tonica) + grado) % 12;
    const d = ((pc - Abc.NAT[l]) % 12 + 18) % 12 - 6; if (d === 0) return l; if (d === 1) return l + '#'; if (d === -1) return l + 'b';
    return ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'][pc];
  };
  const MODO = k => ({ '': 'ion', maj: 'ion', lyd: 'ion', mix: 'mix', dor: 'dor' })[k.mode] || 'aeo';
  const PALETA = {
    ion: ['0', '7', '5', '9m', '2m', '4m', '7|7', '10', '2'], mix: ['0', '10', '5', '7m', '0m', '9m', '2m', '7'],
    dor: ['0m', '10', '5', '3', '7m', '8', '0', '2m'], aeo: ['0m', '10', '3', '8', '5m', '7m', '7', '5']
  };
  A.paleta = function (key) { return PALETA[MODO(key)].map(g => { const m = /^(\d+)(m?)(?:\|(.*))?$/.exec(g); return A.nota(key.tonic, +m[1]) + m[2] + (m[3] || ''); }); };

  /* ---------- rejilla a partir de la partitura ---------- */
  A.partes = function (R) {
    const P = []; let p = null, act = null, fin = 0, n1 = 0, n2 = 0; const N = R.bars.length, mudo = b => b.n1 > b.n0 && R.ev.slice(b.n0, b.n1).every(e => e.rest) && !b.chords.length;
    /* hay libros que no cierran la parte después del segundo final: si ya es tan largo como el primero y queda una frase entera, ahí empieza otra */
    const queda = i => { let k = 0; for (let j = i; j < N; j++) { k++; if (R.bars[j].volta || cierra(R.bars[j].right)) break; } return k; };
    R.bars.forEach((b, i) => {
      const ant = R.bars[i - 1]; if (!p && mudo(b)) return;
      if (b.volta) { fin = b.volta.includes(1) ? 1 : 2; if (fin === 1) n1 = 0; n2 = 0; } const suelta = fin === 2 && !b.volta && n2 >= n1 && n1 > 0 && p && p.c.length - n2 >= 8 && queda(i) >= 4, letra = b.part && p && p.c.length && b.part !== p.l; if (fin === 1) n1++; if (fin === 2) n2++;
      if (!p || letra || ((cierra(ant.right) || abre(b.left) || suelta) && !b.volta && !(p.c.length === 0))) { fin = 0; p = { l: b.part || '', x: abre(b.left) ? 2 : 1, c: [] }; P.push(p); }
      const lleno = Abc.meterLen(b.meter) || b.d;
      if (cierra(b.right) && /:/.test(b.right)) p.x = 2;
      if (b.d < lleno * (p.ana ? 0.62 : 0.7) && !p.c.length) { p.ana = 1; if (b.chords.length) act = b.chords[b.chords.length - 1].t; return; }
      if (b.d < lleno * 0.3) return;
      const ch = b.chords.filter(c => !c.alt).map(c => ({ t: c.t, pos: c.pos })), v = !ch.length || ch[0].pos > 1e-6 ? act : null;
      if (ch.length) act = ch[ch.length - 1].t;
      p.c.push({ i, v: b.volta && b.volta.join(','), ch, sigue: v, full: lleno, alt: b.chords.filter(c => c.alt).map(c => c.t) });
    });
    const Q = P.filter(p => p.c.length); Q.forEach((p, i) => { if (!p.l || p.l.length > 14) p.l = i < 26 ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i] : String(i + 1); }); return Q;
  };
  /* rejilla escrita (concierto, Chord Book) → ABC con silencios, para poder acompañar aunque no haya melodía */
  A.abcDeRejilla = function (g, m, k) {
    const L = Abc.meterLen(m) || 8, raro = m === '10/8' ? [3, 2, 2, 3] : null;
    /* casillas en una parte sin repetición propia: se repite todo desde el principio (forma A B A B) */
    const todo = g.some(p => p.x === 1 && p.b.some(b => /^\[1/.test(b))); let s = todo ? '|:' : '';
    g.forEach((p, q) => {
      const veces = p.x > 2 ? p.x : 1, rep = p.x === 2;
      for (let v = 0; v < veces; v++) {
        if (rep) s += '|:';
        p.b.forEach((bar, i) => {
          const e = /^\[(\d) (.*)$/.exec(bar), t = (e ? e[2] : bar).split(' '); if (e) s = s.replace(/\|$/, '') + (e[1] === '1' ? '|[1' : ':|[2');
          const n = t.length, u = raro && n === 4 ? raro : t.map(() => L / n);
          t.forEach((c, j) => { const dos = c.split(','); dos.forEach(d => { s += (d !== '.' ? '"' + d + '"' : '') + 'z' + Abc.frac(u[j] / dos.length); }); s += ' '; });
          s += '|';
        });
        if (rep) s = s.replace(/\|$/, p.b.some(b => /^\[2/.test(b)) ? '||' : ':|'); else if (!todo || q === g.length - 1) s = s.replace(/\|$/, '||'); s += '\n';
      }
    });
    return `X:1\nM:${m || '4/4'}\nL:1/8\nK:${k || 'C'}\n${s}`;
  };

  /* ---------- sugerencia ---------- */
  A.unidad = m => { const L = Abc.meterLen(m) || 8; return L === 6 && Abc.beatLen(m) === 2 ? 6 : L === 12 ? 6 : L === 9 ? 3 : L / 2; };
  /* un tramo por medio compás: peso de cada grado de la escala y sitio dentro de la parte */
  A.tramos = function (R, ton) {
    const S = []; let part = 0, bi = 0;
    R.bars.forEach((b, i) => {
      const L = Abc.meterLen(b.meter) || 8, u = A.unidad(b.meter);
      if (i && (cierra(R.bars[i - 1].right) || abre(b.left)) && !b.volta) { part++; bi = 0; }
      if (b.d < L * 0.62) return;
      const n = Math.max(1, Math.round(L / u));
      for (let q = 0; q < n; q++) {
        const x = new Array(12).fill(0); let s = 0, e0 = -1;
        for (let k = b.n0; k < b.n1; k++) {
          const e = R.ev[k]; if (e.rest) continue; const a = Math.max(e.pos, q * u), z = Math.min(e.pos + e.d, (q + 1) * u); if (z - a <= 1e-6) continue;
          if (e0 < 0 && e.pos >= q * u - 1e-6) e0 = k; const o = e.pos - q * u, bt = o / Abc.beatLen(b.meter); let w = z - a;
          if (Math.abs(o) < 1e-6) w *= 1.7; else if (Math.abs(bt - Math.round(bt)) < 1e-6) w *= 1.25;
          for (const p of e.p) x[(p - ton + 1200) % 12] += w / e.p.length; s += w;
        }
        if (s) for (let j = 0; j < 12; j++) x[j] /= s;
        S.push({ bar: i, q, n, x, part, bi, e: e0, fin: false });
      }
      bi++;
      if (cierra(b.right) || i === R.bars.length - 1) for (let q = 1; q <= n; q++) S[S.length - q].fin = true;
    });
    return S;
  };
  const sitio = s => {
    const f = [s.q === 0 ? 'a' : s.q === s.n - 1 ? 'z' : 'm']; if (s.bi === 0 && s.q === 0) f.push('ini');
    if (s.fin && s.q === s.n - 1) f.push('ult'); else if (s.fin) f.push('pen'); if (s.bi % 4 === 3) f.push('c4' + (s.q === 0 ? 'a' : 'z')); if (s.bi % 4 === 1) f.push('c2'); return f;
  };
  /* mejor recorrido de acordes por toda la melodía */
  A.viterbi = function (m, S, op) {
    const C = m.c, n = C.length, atras = []; let pv = null;
    S.forEach((s, i) => {
      const em = C.map((c, k) => { let v = op.extra && op.extra[c] || 0; for (let j = 0; j < 12; j++) if (s.x[j]) v += m.e[k][j] * s.x[j]; for (const f of sitio(s)) v += m.p[k][f] || 0; if (op.reposo && k === m.tonica && s.q > 0 && !s.fin) v -= op.reposo; return v; });
      if (!pv || (s.part !== S[i - 1].part && s.bi === 0)) { const b = pv ? Math.max(...pv) : 0; atras.push(pv ? new Array(n).fill(pv.indexOf(b)) : null); pv = em.map(v => v + b); return; }
      const T = s.q === 0 ? m.t0 : m.t1, nx = [], bk = [];
      for (let c = 0; c < n; c++) { let best = -Infinity, bi = 0; for (let a = 0; a < n; a++) { const v = pv[a] + T[a][c] - (a !== c ? (s.q === 0 ? op.barra : s.fin ? Math.min(op.medio, 0.3) : op.medio) : 0); if (v > best) { best = v; bi = a; } } nx.push(best + em[c]); bk.push(bi); }
      atras.push(bk); pv = nx;
    });
    const o = new Array(S.length); let c = pv ? pv.indexOf(Math.max(...pv)) : 0; for (let i = S.length - 1; i >= 0; i--) { o[i] = c; if (atras[i]) c = atras[i][c]; } return o;
  };
  const NIVEL = { basico: { barra: 0.1, medio: 99 }, sesion: { barra: 0, medio: 0.15 }, avanzado: { barra: 0, medio: 0, reposo: 0.7, extra: { '9m': 0.7, '2m': 0.7, '4m': 0.8, '3M': 0.6, '8M': 0.6, '7m': 0.4 } } };
  /* devuelve [{e: número de nota, t: acorde}] listo para escribir en el ABC */
  A.sugerir = function (abc, nivel) {
    const R = Abc.parse(abc), out = []; let ini = 0;
    /* cada tramo con su propia tonalidad si el tune modula */
    const S0 = []; R.bars.forEach((b, i) => { if (i && Abc.keyName(b.key) !== Abc.keyName(R.bars[i - 1].key)) { S0.push([ini, i]); ini = i; } }); S0.push([ini, R.bars.length]);
    for (const [a, z] of S0) {
      const key = R.bars[a] ? R.bars[a].key : R.key, ton = Abc.pcOf(key.tonic), m = A.modelo[MODO(key)]; m.tonica = m.c.indexOf(m.c.find(c => /^0/.test(c)));
      const S = A.tramos(R, ton).filter(s => s.bar >= a && s.bar < z); if (!S.length) continue;
      const y = A.viterbi(m, S, NIVEL[nivel] || NIVEL.sesion); let ant = null;
      const nom = S.map((s, i) => { const c = m.c[y[i]]; return A.nota(key.tonic, parseInt(c, 10)) + (/m$/.test(c) ? 'm' : ''); });
      S.forEach((s, i) => {
        let t = nom[i];
        /* nivel avanzado: bajo de paso I/3 → IV cuando el acorde dura al menos un compás */
        if (nivel === 'avanzado' && i > 0 && s.q === s.n - 1 && nom[i - 1] === t && !/m$/.test(t) && nom[i + 1] && nom[i + 1] !== t && !/m$/.test(nom[i + 1]) && (Abc.pcOf(nom[i + 1]) - Abc.pcOf(t) + 12) % 12 === 5) t += '/' + A.nota(t.replace(/m$/, ''), 4);
        if (s.e < 0) return; const nuevaParte = s.bi === 0 && s.q === 0;
        if (t !== ant || nuevaParte || (s.q === 0 && s.n > 0 && ant === null)) out.push({ e: s.e, t }); ant = t;
      });
    }
    /* donde la melodía se apoya en la tercera contraria (el F de Chief O'Neill's sobre D), manda la melodía */
    for (let v = 0; v < 4; v++) {
      const C = A.choques(Abc.parse(A.aplicar(abc, out))); if (!C.length) break;
      for (const c of C) for (const e of c.en) { const x = out.find(y => y.e === e); if (x) x.t = c.otro; else out.push({ e, t: c.otro }); }
    }
    return out.sort((a, b) => a.e - b.e);
  };
  A.aplicar = function (abc, L) { let t = Abc.stripChords(abc); for (const c of L.slice().sort((a, b) => b.e - a.e)) t = Abc.setChord(t, c.e, c.t); return t; };

  /* acordes que chocan: la melodía se apoya en la tercera contraria (C sobre A, C# sobre Am) y no toca la del acorde.
     Se avisa si esa nota ocupa un tercio del acorde, o un cuarto cuando además cae en su comienzo o en tiempo fuerte */
  A.choques = function (R) {
    const M = new Map(), ALT = { '-2': 'bb', '-1': 'b', 0: '', 1: '#', 2: '##' }; let act = null; Abc.check(R);
    R.bars.forEach((b, nb) => {
      const L = b.chords.filter(c => !c.alt).map(c => ({ pos: c.pos, t: c.t })), u = A.unidad(b.meter); if (act && (!L.length || L[0].pos > 1e-4)) L.unshift({ pos: 0, t: act });
      L.forEach((c, i) => {
        const fin = i + 1 < L.length ? L[i + 1].pos : b.d, q = /\(/.test(c.t) ? null : Abc.parseChord(c.t); if (!q || !/^m?(6|7|9)?$/.test(q.q)) return; const me = q.minor;
        const si = (q.r + (me ? 3 : 4)) % 12, no = (q.r + (me ? 4 : 3)) % 12; let mal = 0, bien = false, peso = false, nota = '';
        for (let k = b.n0; k < b.n1; k++) {
          const e = R.ev[k]; if (e.rest || e.pos < c.pos - 1e-4 || e.pos > fin - 1e-4) continue; const p = e.p.map(x => x % 12); if (p.includes(si)) bien = true; if (!p.includes(no)) continue;
          mal += e.d; if (e.pos - c.pos < 1e-4 || Math.abs(e.pos / u - Math.round(e.pos / u)) < 1e-4) peso = true;
          for (const x in e.nm) { const n = x[0].toUpperCase() + (ALT[e.nm[x]] || ''); if (Abc.pcOf(n) === no) nota = n; }
        }
        const du = fin - c.pos; if (bien || !nota || !(mal >= du / 3 - 1e-4 || (peso && mal >= du / 4 - 1e-4))) return;
        const k = c.t + '|' + nota; if (!M.has(k)) M.set(k, { t: c.t, nota, no: [], otro: q.root + (me ? '' : 'm') + (/^m?(6|7|9)$/.exec(q.q) || ['', ''])[1], quinta: q.root + '5', en: [] }); const v = M.get(k), w = b.no || nb + 1; if (!v.no.includes(w)) v.no.push(w);
        let k0 = b.n0; while (k0 < b.n1 - 1 && R.ev[k0].pos < c.pos - 1e-4) k0++; v.en.push(k0);
      });
      if (L.length) act = L[L.length - 1].t;
    });
    return [...M.values()];
  };

  /* ---------- digitaciones ---------- */
  A.AFIN = {
    estandar: { n: 'Estándar', c: 'E A D G B E', m: [40, 45, 50, 55, 59, 64] }, dropd: { n: 'Drop D', c: 'D A D G B E', m: [38, 45, 50, 55, 59, 64] },
    dadgad: { n: 'DADGAD', c: 'D A D G A D', m: [38, 45, 50, 55, 57, 62] }, bouzouki: { n: 'Bouzouki GDAD', c: 'G D A D', m: [43, 50, 57, 62] }, mandolina: { n: 'Mandolina GDAE', c: 'G D A E', m: [55, 62, 69, 76] }
  };
  const CAL = q => { q = q || ''; if (/^m(?!aj)7/.test(q)) return 'm7'; if (/^m6/.test(q)) return 'm6'; if (/^m(?!aj)/.test(q)) return 'm'; if (/maj7|M7/.test(q)) return 'maj7'; if (/dim|°|º/.test(q)) return 'dim'; if (/aug|\+$/.test(q)) return 'aug'; if (/sus2/.test(q)) return 'sus2'; if (/sus/.test(q)) return 'sus4'; if (/^5/.test(q)) return '5'; if (/^6/.test(q)) return '6'; if (/^9/.test(q)) return '9'; if (/7/.test(q)) return '7'; return ''; };
  A.digitar = function (ch, af) { const c = Abc.parseChord(ch); if (!c || !A.formas || !A.formas[af]) return null; const v = A.formas[af][c.r + '|' + CAL(c.q)]; return v ? { f: v[0].filter((x, i) => !i || !/-/.test(x)), s: v[1] } : null; };
  A.trastes = t => t.includes('-') ? t.split('-').map(x => x === 'x' ? -1 : +x) : [...t].map(x => x === 'x' ? -1 : +x);
  A.dibujo = function (t, n) {
    const F = A.trastes(t), k = F.length, m = Math.max(...F), mn = Math.min(...F.filter(f => f > 0).concat(99)), base = m > 4 ? mn : 1, W = 14 * (k - 1), H = 4 * 15, x = i => 12 + i * 14, y = f => 18 + (f - base + 0.5) * 15; let s = '';
    for (let i = 0; i < k; i++) s += `<path d="M${x(i)} 18v${H}"/>`; for (let j = 0; j <= 4; j++) s += `<path d="M12 ${18 + j * 15}h${W}"${j === 0 && base === 1 ? ' stroke-width="3.4"' : ''}/>`;
    F.forEach((f, i) => { s += f < 0 ? `<path d="M${x(i) - 3} 7l6 6m0-6l-6 6"/>` : f === 0 ? `<circle cx="${x(i)}" cy="10" r="3.4" fill="none"/>` : `<circle cx="${x(i)}" cy="${y(f)}" r="5.2" fill="currentColor"/>`; });
    if (base > 1) s += `<text x="${16 + W + 3}" y="${y(base) + 4}" font-size="12" stroke="none" fill="currentColor">${base}</text>`;
    return `<svg viewBox="0 0 ${W + 34} 82" width="${W + 34}" height="82" fill="none" stroke="currentColor" stroke-width="1.2" role="img" aria-label="${n}: ${F.map(f => f < 0 ? 'x' : f).join(' ')}">${s}</svg>`;
  };
  A.notasDe = (t, af) => A.trastes(t).map((f, i) => f < 0 ? null : A.AFIN[af].m[i] + f).filter(x => x !== null);
  /* patrones de púa: D abajo, U arriba; en mayúscula grande los acentuados */
  A.PUA = {
    reel: ['D U D U D U D U', [0, 4], 'Acento en 1 y 3; en el contratiempo si buscas un aire más moderno.'], hornpipe: ['D U D U D U D U', [0, 4], 'Balanceo marcado y más relajado que el reel.'], jig: ['D d U D d U', [0, 3], 'También vale D U D D U D. Acento en 1 y 4.'],
    'slip jig': ['D d U D d U D d U', [0, 3, 6], 'Tres grupos ternarios por compás.'], slide: ['D d U D d U D d U D d U', [0, 6], 'Bote en los tiempos 1 y 3.'], polka: ['D U D U', [2], 'Más peso en el segundo tiempo, a la manera de Sliabh Luachra.'],
    waltz: ['D · D U D U', [0], 'Bajo en el 1 y rasgueo ligero en 2 y 3.'], mazurka: ['D · D U D U', [2, 4], 'El peso cae en el 2 o en el 3.'], march: ['D · D U D · D U', [0, 4], 'Marcado y sin prisa.']
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = A; else root.Acordes = A;
})(typeof self !== 'undefined' ? self : globalThis);
