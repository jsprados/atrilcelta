/* Motor ABC: lee un tune en ABC 2.1, comprueba los compases, desarrolla repeticiones,
   transporta, coloca acordes y reparte los compases en líneas.
   Todas las duraciones van en corcheas (una redonda = 8). Sirve igual en el navegador y en Node. */
(function (root) {
  'use strict';
  const NAT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const LET = 'CDEFGAB';
  const FIF = ['Fb', 'Cb', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'A#'];
  const C0 = FIF.indexOf('C');
  const SHARP = 'FCGDAEB', FLAT = 'BEADGCF';
  const MODES = { '': 0, maj: 0, ion: 0, mix: -1, dor: -2, m: -3, min: -3, aeo: -3, phr: -4, loc: -5, lyd: 1 };
  const EPS = 1e-6;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);

  /* ---------- tonalidad ---------- */
  function parseKey(k) {
    const m = /^\s*([A-G])([#b]?)\s*([A-Za-z]*)/.exec(k || '');
    if (!m) return { tonic: 'C', mode: '', sig: 0, ok: false, raw: k || '' };
    const w = m[3].toLowerCase();
    let mode = '';
    if (/^(clef|treble|bass|alto|tenor|octave|transpose|middle|exp|stafflines)/.test(w)) mode = '';
    else if (w.startsWith('maj') || w.startsWith('ion')) mode = '';
    else if (/^(mix|dor|phr|lyd|loc)/.test(w)) mode = w.slice(0, 3);
    else if (w.startsWith('m') || w.startsWith('aeo')) mode = 'm';
    const tonic = m[1] + m[2];
    return { tonic, mode, sig: FIF.indexOf(tonic) - C0 + MODES[mode], ok: true, raw: k };
  }
  const keyName = k => k.tonic + (k.mode === 'm' ? 'm' : k.mode);
  function sigMap(n) {
    const o = {};
    if (n > 0) for (const c of SHARP.slice(0, n)) o[c] = 1;
    if (n < 0) for (const c of FLAT.slice(0, -n)) o[c] = -1;
    return o;
  }
  const pcOf = t => (NAT[t[0]] + (t[1] === '#' ? 1 : t[1] === 'b' ? -1 : 0) + 12) % 12;

  /* ---------- compás ---------- */
  function meterLen(m) {
    m = (m || '4/4').trim();
    if (m === 'C' || m === 'C|') return 8;
    const x = /^\(?([\d+\s]+)\)?\s*\/\s*(\d+)/.exec(m);
    if (!x) return 0;
    return x[1].split('+').reduce((s, a) => s + (+a || 0), 0) * 8 / +x[2];
  }
  /* corcheas por pulso: 3 en compases compuestos, 2 en los simples */
  function beatLen(m) {
    m = (m || '4/4').trim();
    const x = /^(\d+)\/(\d+)$/.exec(m);
    if (x && +x[2] === 8 && +x[1] % 3 === 0 && +x[1] > 3) return 3;
    if (x && +x[2] === 8 && +x[1] === 3) return 3;
    return 2;
  }

  /* ---------- lectura ---------- */
  function splitHeader(src) {
    /* devuelve la cabecera como objeto y la posición donde empieza la música */
    const H = {}; let pos = 0, bodyAt = 0, seenK = false;
    const lines = src.split('\n');
    for (const ln of lines) {
      const m = /^([A-Za-z]):\s?(.*)$/.exec(ln);
      if (seenK) break;
      if (m && !/^\s*%/.test(ln)) {
        const v = m[2].replace(/\s*%.*$/, '').trim();
        if (m[1] in H) { if (m[1] === 'T') H.T2 = (H.T2 ? H.T2 + '\n' : '') + v; else if (/[CHNSZ]/.test(m[1])) H[m[1]] += '\n' + v; else H[m[1]] = v; }
        else H[m[1]] = v;
        pos += ln.length + 1;
        if (m[1] === 'K') { seenK = true; bodyAt = pos; }
      } else if (/^\s*(%.*)?$/.test(ln)) pos += ln.length + 1;
      else { bodyAt = pos; break; }
    }
    return { H, bodyAt: Math.min(bodyAt, src.length), hasK: seenK };
  }

  const reNote = /(\^\^|\^|__|_|=)?([A-Ga-g])([,']*)/y;
  const reDur = /(\d+)?(\/+)?(\d+)?/y;

  function parse(src, def) {
    def = def || {};
    const { H, bodyAt } = splitHeader(src);
    const K0 = parseKey(H.K || def.K || 'C');
    const M0 = H.M && H.M !== 'none' ? H.M : def.M || '4/4';
    const frac = s => { const m = /(\d+)\s*\/\s*(\d+)/.exec(s || ''); return m ? +m[1] / +m[2] : null; };
    let L = frac(H.L);
    if (L === null) L = frac(def.L);
    if (L === null) { const r = meterLen(M0) / 8; L = r < 0.75 ? 1 / 16 : 1 / 8; }
    const R = { H, key: K0, meter: M0, unit: L * 8, bodyAt, ev: [], bars: [], err: [], voices: false };
    let i = bodyAt, n = src.length, unit = L * 8, key = K0, sm = sigMap(K0.sig), acc = {}, meter = M0;
    let tup = null, broken = null, chord = null, grace = null, deco = '', names = {};
    let bar = newBar(i, '');
    function newBar(at, left) {
      return { c0: at, c1: at, left, right: '', volta: null, part: null, meter, key, n0: R.ev.length, n1: 0, d: 0, chords: [], txt: [] };
    }
    function closeBar(tok, at, end) {
      bar.right = tok; bar.c1 = at; bar.cEnd = end; bar.n1 = R.ev.length;
      const empty = bar.n1 === bar.n0 && bar.d < EPS;
      if (empty && !bar.volta) {
        /* barras seguidas: se acumula el signo en el compás anterior y en el siguiente */
        if (R.bars.length) { const p = R.bars[R.bars.length - 1]; p.right += ' ' + tok; p.cEnd = end; }
        const left = bar.left + ' ' + tok, pt = bar.part;
        bar = newBar(end, left); bar.part = pt;
      } else {
        R.bars.push(bar); bar = newBar(end, tok);
      }
      acc = {};
    }
    function dur(at) {
      reDur.lastIndex = at; const m = reDur.exec(src);
      const a = m[1] ? +m[1] : 1; const b = m[2] ? (m[3] ? +m[3] : 2 ** m[2].length) : 1;
      const used = m[2] ? m[0].length : (m[1] || '').length;
      return [a / b, at + used];
    }
    function pitch(m) {
      const l = m[2].toUpperCase(), o = (m[2] === l ? 4 : 5) + (m[3].match(/'/g) || []).length - (m[3].match(/,/g) || []).length;
      let al;
      if (m[1]) { al = { '^': 1, '^^': 2, _: -1, __: -2, '=': 0 }[m[1]]; acc[l + o] = al; }
      else {
        al = (l + o) in acc ? acc[l + o] : sm[l] || 0;
        /* una nota ligada conserva la alteración aunque cambie el compás */
        const q = R.ev[R.ev.length - 1];
        if (q && q.tie && q.bar !== R.bars.length && q.nm[l + o] !== undefined) al = q.nm[l + o];
      }
      names[l + o] = al;
      return 12 * (o + 1) + NAT[l] + al;
    }
    function push(ps, d, rest, c0, c1) {
      d *= unit;
      if (tup) { d = d * tup.q / tup.p; if (--tup.r === 0) tup = null; }
      if (broken) { d *= broken; broken = null; }
      const e = { p: ps, d, pos: bar.d, bar: R.bars.length, rest: !!rest, ch: chord ? chord.t : null, c0: chord ? chord.c0 : c0, n0: c0, c1, deco, grace, tie: false, nm: names };
      names = {};
      if (tup) e.tup = true;
      if (chord) bar.chords.push({ pos: bar.d, t: chord.t, c0: chord.c0, c1: chord.c1, e: R.ev.length });
      chord = null; grace = null; deco = '';
      R.ev.push(e); bar.d += d;
      return e;
    }
    let bol = true;
    while (i < n) {
      const c = src[i];
      if (c === '\n') { i++; bol = true; continue; }
      if (bol) {
        bol = false;
        const e = src.indexOf('\n', i), ln = src.slice(i, e < 0 ? n : e);
        const f = /^([A-Za-z]):(.*)$/.exec(ln);
        if (/^\s*%/.test(ln)) { i += ln.length; continue; }
        if (f && !/^\|/.test(ln)) {
          field(f[1], f[2].replace(/%.*$/, '').trim(), i);
          i += ln.length; continue;
        }
      }
      if (c === '%') { const e = src.indexOf('\n', i); i = e < 0 ? n : e; continue; }
      if (c === ' ' || c === '\t' || c === '\r' || c === '\\' || c === '`' || c === '$') { i++; continue; }
      if (c === 'y') { i++; while (/[\d/]/.test(src[i] || '')) i++; continue; }
      if (c === '"') {
        const j = src.indexOf('"', i + 1);
        if (j < 0) { R.err.push({ t: 'comillas sin cerrar', at: i }); break; }
        const q = src.slice(i + 1, j);
        if (q && !/^[\^_<>@]/.test(q)) {
          /* dos cifrados seguidos: manda el primero, el segundo es la alternativa del libro */
          if (chord) bar.chords.push({ pos: bar.d, t: q, c0: i, c1: j + 1, e: R.ev.length, alt: true });
          else chord = { t: q, c0: i, c1: j + 1 };
        } else if (q) bar.txt.push(q);
        i = j + 1; continue;
      }
      if (c === '!' || c === '+') {
        const j = src.indexOf(c, i + 1);
        if (j > 0 && j < i + 24) { deco += ' ' + src.slice(i + 1, j); i = j + 1; } else i++;
        continue;
      }
      if (c === '{') {
        const j = src.indexOf('}', i);
        if (j < 0) { R.err.push({ t: 'nota de adorno sin cerrar', at: i }); i++; continue; }
        const g = []; let k = i + 1;
        while (k < j) { reNote.lastIndex = k; const m = reNote.exec(src); if (!m) { k++; continue; } g.push(pitch(m)); k = reNote.lastIndex; k = dur(k)[1]; }
        names = {}; grace = g; i = j + 1; continue;
      }
      if (c === '[') {
        let m = /^\[([A-Za-z]):([^\]]*)\]/.exec(src.slice(i, i + 200));
        if (m) { field(m[1], m[2].trim(), i, true); i += m[0].length; continue; }
        m = /^\[(\d[\d,.\-]*)/.exec(src.slice(i, i + 20));
        if (m) { volta(m[1], i); i += m[0].length; continue; }
        m = /^\["([^"]*)"/.exec(src.slice(i, i + 40));
        if (src[i + 1] === '|') { closeBar('[|', i, i + 2 + (src[i + 2] === ']' ? 1 : 0)); i = bar.c0; continue; }
        const j = src.indexOf(']', i);
        if (j < 0) { R.err.push({ t: 'corchete sin cerrar', at: i }); i++; continue; }
        const ps = []; let k = i + 1, dd = null, ti = false;
        while (k < j) {
          reNote.lastIndex = k; const q = reNote.exec(src);
          if (!q || reNote.lastIndex > j) { if (src[k] === '-') ti = true; k++; continue; }
          ps.push(pitch(q)); const z = dur(reNote.lastIndex); if (dd === null) dd = z[0]; k = z[1];
        }
        const z = dur(j + 1);
        if (!ps.length) { i = z[1]; continue; }
        const e = push(ps, z[0] * (dd || 1), false, i, z[1]); i = z[1];
        i = after(e, i); if (ti) e.tie = true;
        continue;
      }
      if (c === ':' || c === '|') {
        const m = /^(::|:\|:|:\|\]|:\|+|\|\]|\|\||\|:+(?!\|)|\|(?=:\|)|\||:)/.exec(src.slice(i, i + 6));
        let tok = m[0];
        if (tok === ':') { i++; continue; }
        closeBar(tok, i, i + tok.length); i += tok.length;
        const v = /^\s*(\d[\d,.\-]*)(?=[\s"A-Ga-g(~zx^_=[{!.])/.exec(src.slice(i, i + 16));
        if (v && /\d/.test(src[i])) { volta(v[1], i); i += v[0].length; }
        continue;
      }
      if (c === '(') {
        const m = /^\((\d)(?::(\d*))?(?::(\d*))?/.exec(src.slice(i, i + 12));
        if (m) {
          const p = +m[1]; const cmp = beatLen(meter) === 3;
          const q = m[2] ? +m[2] : { 2: 3, 3: 2, 4: 3, 6: 2, 8: 3 }[p] || (cmp ? 3 : 2);
          tup = { p, q, r: m[3] ? +m[3] : p }; i += m[0].length; continue;
        }
        i++; continue;
      }
      if (c === 'z' || c === 'x') { const z = dur(i + 1), e = push([], z[0], true, i, z[1]); i = after(e, z[1]); e.tie = false; continue; } /* también el puntillo detrás de un silencio, «z>g» */
      if (c === 'Z' || c === 'X') { const z = dur(i + 1); push([], z[0] * meterLen(meter) / unit, true, i, z[1]); i = z[1]; continue; }
      reNote.lastIndex = i;
      const m = reNote.exec(src);
      if (m) {
        const p = pitch(m), z = dur(reNote.lastIndex);
        const e = push([p], z[0], false, i, z[1]); i = after(e, z[1]); continue;
      }
      if (c === '~' || c === '.' || /[H-Yh-w]/.test(c)) { deco += c; i++; continue; }
      if (c === ')' || c === '-' || c === '*' || c === '&' || c === '<' || c === '>' || c === ']') { i++; continue; }
      R.err.push({ t: 'signo no reconocido «' + c + '»', at: i }); i++;
    }
    if (R.ev.length > bar.n0 || bar.d > EPS) closeBar('', n, n);
    return R;

    function after(e, at) {
      let k = at;
      while (src[k] === ')') k++;
      if (src[k] === '-') { e.tie = true; k++; }
      let j = k; while (src[j] === ' ') j++;
      if (src[j] === '>' || src[j] === '<') {
        const g = src[j]; let q = 0; while (src[j + q] === g) q++;
        const f = 1 / 2 ** q, was = e.d;
        e.d = g === '>' ? was * (2 - f) : was * f; bar.d += e.d - was; broken = g === '>' ? f : 2 - f;
        return j + q;
      }
      return k;
    }
    function volta(t, at) {
      const s = new Set();
      for (const p of t.split(',')) { const r = /^(\d+)-(\d+)$/.exec(p); if (r) for (let q = +r[1]; q <= +r[2]; q++) s.add(q); else if (+p) s.add(+p); }
      if (bar.d > EPS || R.ev.length > bar.n0) { closeBar('', at, at); }
      bar.volta = [...s];
    }
    function field(f, v, at, inline) {
      if (f === 'K') { key = parseKey(v); if (!key.ok && /^(clef|treble|bass)/i.test(v)) key = K0; sm = sigMap(key.sig); acc = {}; if (bar.d < EPS) bar.key = key; else bar.key2 = key; bar.kc = true; }
      else if (f === 'M') { meter = v; if (bar.d < EPS) bar.meter = v; }
      else if (f === 'L') { const m = /(\d+)\s*\/\s*(\d+)/.exec(v); if (m) unit = +m[1] / +m[2] * 8; }
      else if (f === 'P') bar.part = v;
      else if (f === 'V') R.voices = true;
      else if (f === 'T' && !inline) bar.txt.push(v);
    }
  }

  /* ---------- repeticiones ---------- */
  const isStart = s => /\|:|::|:\|:/.test(s || '');
  const isEnd = s => /:\||::/.test(s || '');
  const isDouble = s => /\|\||\|\]|\[\|/.test(s || '');
  function order(R) {
    const B = R.bars, n = B.length, out = []; if (!n) return out;
    let start = 0, pass = 1, i = 0, guard = 0, group = false, inV = false;
    const nextVolta = (from, p) => {
      /* busca, en el mismo grupo de finales, la casilla que toca en la pasada p */
      for (let j = from; j < n; j++) { if (j > from && isStart(B[j].left) && !B[j].volta) return -1; if (B[j].volta && B[j].volta.includes(p)) return j; }
      return -1;
    };
    const endGroup = from => {
      /* primer compás después de la última casilla del grupo */
      let j = from, last = from;
      while (j < n) {
        if (B[j].volta) last = j;
        if (j > from && !B[j].volta && (isStart(B[j].left) || ((isDouble(B[j - 1].right) || isEnd(B[j - 1].right)) && last < j))) return j;
        j++;
      }
      return n;
    };
    while (i < n && guard++ < 20000) {
      const b = B[i];
      if (i !== start && isStart(b.left) && !b.volta) { start = i; pass = 1; group = inV = false; }
      if (b.volta) {
        if (b.volta.includes(1) && !b.volta.includes(pass)) otraParte(i);
        group = inV = true;
        if (!b.volta.includes(pass)) {
          const j = nextVolta(i + 1, pass);
          if (j >= 0) i = j;
          else {
            const e = endGroup(i);
            if (inner(i)) { i = e; inV = false; continue; }
            start = e; pass = 1; group = inV = false; i = e; continue;
          }
        }
      }
      out.push(i);
      const r = B[i].right;
      if (isEnd(r)) {
        const more = group ? nextVolta(start, pass + 1) >= 0 : pass < 2;
        if (more) { pass++; i = start; inV = false; continue; }
        if (group) { const e = endGroup(i); if (e > i + 1 && B[i + 1] && B[i + 1].volta) { i = e; start = e; pass = 1; group = inV = false; continue; } }
        start = i + 1; pass = 1; group = inV = false;
      } else if (isDouble(r)) {
        if (inV && inner(i)) { i = endGroup(i); inV = false; continue; }
        if (inV || !later(i + 1)) { start = i + 1; pass = 1; group = inV = false; }
      }
      i++;
    }
    return out;
    /* casillas de una parte que no trae signo de principio, «…:|2 … | … |1 … :|2 … |»: la parte empieza donde acaba la casilla 2 de la anterior, que mide lo mismo que su casilla 1 */
    function otraParte(at) {
      let a = -1, u = -1; for (let j = start; j < at; j++) if (B[j].volta) { if (a < 0) a = j; u = j; }
      if (u < 0 || !B[u].volta.includes(pass)) return;
      let e = a; while (e < u && !isEnd(B[e].right)) e++; if (e >= u) return; /* la casilla 1 tiene que acabar en «:|» */
      start = Math.min(u + e - a + 1, at); pass = 1;
    }
    /* casillas a mitad de parte: ninguna lleva signo de repetición y la repetición llega después */
    function inner(at) {
      let a = at; while (a > start && !(B[a].volta && B[a].volta.includes(1))) a--;
      const e = endGroup(a);
      for (let j = a; j < e; j++) if (isEnd(B[j].right)) return false;
      for (let j = e; j < n; j++) { if (isStart(B[j].left)) return false; if (isEnd(B[j].right)) return true; if (B[j].volta) return false; }
      return false;
    }
    /* una doble barra dentro de |: … :| no corta la repetición */
    function later(from) {
      if (!isStart(B[start].left)) return false;
      for (let j = from; j < n; j++) { if (isStart(B[j].left)) return false; if (isEnd(B[j].right) || B[j].volta) return true; }
      return false;
    }
  }

  /* ---------- compás de cierre ----------
     El que va suelto detrás de la última repetición («Out», «End», un calderón) no es parte de la vuelta: solo se toca al acabar.
     Puede llevar delante el trozo que completa el compás de la repetición. Se reconoce porque sin él la vuelta mide un múltiplo de cuatro compases y con él no.
     Da el sitio en R.bars donde empieza el cierre, o -1 */
  function coda(R, seq) {
    seq = seq || order(R); const B = R.bars, z = B.length - 1, full = meterLen(R.meter); if (!full || seq.length < 9 || seq[seq.length - 1] !== z) return -1;
    const n = seq.reduce((s, k) => s + B[k].d, 0) / full, sobra = x => Math.abs(x - Math.round(x / 4) * 4); let d = 0;
    for (let i = z; i > z - 2 && i > 0; i--) {
      const b = B[i], p = B[i - 1]; if (b.volta || b.d < EPS || isStart(b.left) || isEnd(b.right) || seq[seq.length - 1 - (z - i)] !== i) return -1;
      d += b.d; if (d > full + EPS) return -1; if (!isEnd(p.right) && !isDouble(p.right)) continue;
      let u = i - 1; while (u >= 0 && !isEnd(B[u].right)) { if (isStart(B[u].left)) return -1; u--; } if (u < 0) return -1;
      const r = sobra(n - d / full); return r < 0.51 && sobra(n) > r + 0.12 ? i : -1;
    }
    return -1;
  }
  const sinCierre = (R, q, c) => c < 0 ? q : q.slice(0, q.length - (R.bars.length - c)), durCierre = (R, c) => c < 0 ? 0 : R.bars.slice(c).reduce((s, b) => s + b.d, 0);

  /* corcheas que faltan a un compás para llegar a su barra: 0 si llega o si se pasa un poco */
  const falta = b => { const f = meterLen(b.meter) || b.d, r = b.d % f; return r < EPS || f - r < EPS || (b.d > f && r < f / 2) ? 0 : f - r; };

  /* ---------- línea de tiempo ---------- */
  /* opt: rounds, vueltas; sinCoda, para lo que sigue con otro tune */
  function timeline(R, opt) {
    opt = opt || {};
    const todo = order(R), cd = coda(R, todo), corta = sinCierre(R, todo, cd), notes = [], chords = [], bars = []; let t = 0, tie = {}, cur = null;
    const rounds = opt.rounds || 1; let first = true;
    for (let v = 0; v < rounds; v++) {
      const T0 = t, seq = v < rounds - 1 || opt.sinCoda ? corta : todo;
      for (let s = 0; s < seq.length; s++) {
        const b = R.bars[seq[s]], full = meterLen(b.meter) || b.d;
        const pick = s === 0 && b.d < full - EPS;
        if (s === 0 && v > 0 && bars.length) {
          /* para que la vuelta entre a compás: lo que falta al último compás lo pone la anacrusa, y si no llega, se espera. Si no cabe, porque el último compás ya está completo o casi, la anacrusa no se repite */
          const z = falta(R.bars[corta[corta.length - 1]]), cabe = !pick || b.d <= z + EPS, x = cabe && pick ? z - b.d : z;
          if (x > EPS) { bars[bars.length - 1].d += x; t += x; }
          if (!cabe) continue;
        }
        bars.push({ t, d: b.d, bar: seq[s], round: v, full, pick, beat: beatLen(b.meter) });
        for (const c of b.chords) if (!c.alt) {
          /* «/F#» solo mueve el bajo del acorde que suena */
          const n = /^\/[A-G]/.test(c.t) && cur ? cur.replace(/\/.*$/, '') + c.t : c.t;
          chords.push({ t: t + c.pos, t0: n, bar: seq[s] }); cur = n;
        }
        for (let k = b.n0; k < b.n1; k++) {
          const e = R.ev[k], at = t + e.pos;
          if (e.rest) { tie = {}; continue; }
          const nt = {};
          for (const p of e.p) {
            if (tie[p] && Math.abs(tie[p].t + tie[p].d - at) < 1e-4) { tie[p].d += e.d; tie[p].also.push([k, at]); if (e.tie) nt[p] = tie[p]; }
            else { const o = { t: at, d: e.d, p, e: k, also: [], gr: p === e.p[0] ? e.grace : null, deco: e.deco, top: p === Math.max(...e.p) }; notes.push(o); if (e.tie) nt[p] = o; }
          }
          tie = nt;
        }
        t += b.d;
      }
      if (v === 0 && opt.onRound) opt.onRound(t - T0);
      first = false;
    }
    return { notes, chords, bars, len: t, seq: todo, coda: opt.sinCoda ? 0 : durCierre(R, cd) };
  }
  const roundLen = R => { const q = order(R); return sinCierre(R, q, coda(R, q)).reduce((s, i) => s + R.bars[i].d, 0); };

  /* ---------- comprobación aritmética ---------- */
  /* lo que mide el último compás cuando se queda corto y ninguna anacrusa lo completa: [corcheas que tiene, corcheas que pide], o null */
  function corto(R) {
    const B = R.bars.filter(b => b.d > EPS), z = B[B.length - 1]; if (!z) return null; const full = meterLen(z.meter) || meterLen(R.meter); if (!full || z.d >= full - EPS) return null;
    const abre = s => isStart(s) || isDouble(s) || isEnd(s);
    for (let i = 0; i < B.length; i++) { const b = B[i], e = meterLen(b.meter) || full; if ((!i || abre(b.left) || abre(B[i - 1].right) || b.volta) && b.d < e - EPS && Math.abs(e - b.d - z.d) < 1e-4) return null; }
    return [z.d, full];
  }
  function check(R) {
    const B = R.bars, idx = [], out = []; const picks = []; let no = 0;
    B.forEach((b, i) => { if (b.d > EPS) idx.push(i); });
    const eq = (a, b) => Math.abs(a - b) < 1e-4, open = s => isStart(s) || isDouble(s) || isEnd(s);
    const main = meterLen(R.meter) || 8;
    const suena = new Set(R.ev.filter(e => !e.rest).map(e => e.bar)), calla = (i, d, e) => d > e && !suena.has(i) && eq(d / e, Math.round(d / e)); // «Z7»: siete compases de silencio en uno
    const info = idx.map((i, k) => {
      const b = B[i], p = k ? B[idx[k - 1]] : null, q = k + 1 < idx.length ? B[idx[k + 1]] : null;
      const st = !p || open(b.left) || open(p.right) || !!b.volta, en = !q || open(b.right) || !!q.volta || open(q.left);
      const e = meterLen(b.meter) || main;
      if (st && b.d < e - EPS) picks.push(b.d);
      return { st, en, e };
    });
    idx.forEach((i, k) => {
      const b = B[i], { st, en, e } = info[k], d = b.d;
      if (!(st && d < e - EPS && !(en && d >= e / 2)) || (k > 0 && eq(d, e))) no++;
      b.no = Math.max(no, 1);
      if (eq(d, e) || eq(d, main) || calla(i, d, e)) return;
      if (d < e && st) return;
      if (d < e && en && (picks.some(p => eq(p, e - d)) || k === idx.length - 1)) return;
      if (k + 1 < idx.length && eq(d + B[idx[k + 1]].d, e)) return;
      if (k > 0 && eq(d + B[idx[k - 1]].d, e)) return;
      out.push({ bar: i, no: b.no, d, e });
    });
    return out;
  }
  function frac(x) {
    for (const q of [1, 2, 3, 4, 6, 8, 12, 16, 24]) { const n = Math.round(x * q); if (Math.abs(n / q - x) < 1e-4) { const g = gcd(n, q); return q / g === 1 ? String(n / g) : n / g + '/' + q / g; } }
    return x.toFixed(2);
  }

  /* ---------- acordes ---------- */
  const reCh = /^\(?([A-G])([#b♯♭]?)([^/()]*)(?:\/([A-G])([#b♯♭]?))?\)?$/;
  const norm = a => (a === '♯' ? '#' : a === '♭' ? 'b' : a || '');
  function parseChord(s) {
    s = (s || '').trim();
    /* «Bm(G)» y «D/Am»: primero el acorde principal, después la alternativa del libro */
    const x = /^([A-G][^()/]*)\((.*)\)$/.exec(s) || /^([A-G][^()/]*)\/([A-G][#b♯♭]?(?:m|7|m7))$/.exec(s);
    if (x && x[1]) { const p = parseChord(x[1]); if (p) p.alt = x[2]; return p; }
    const m = reCh.exec(s); if (!m) return null;
    const root = m[1] + norm(m[2]), q = m[3].trim(), bass = m[4] ? m[4] + norm(m[5]) : null;
    const r = pcOf(root), l = q.toLowerCase(); let iv;
    if (/^(m(?!aj)|min|-)/.test(q)) iv = [0, 3, 7]; else if (/^(dim|°|o)/.test(l)) iv = [0, 3, 6]; else if (/^(aug|\+)/.test(l)) iv = [0, 4, 8];
    else if (/^5/.test(q)) iv = [0, 7]; else if (/sus2|^2$/.test(l)) iv = [0, 2, 7]; else if (/sus/.test(l)) iv = [0, 5, 7]; else iv = [0, 4, 7];
    if (/maj7|M7|∆/.test(q)) iv.push(11); else if (/dim7/.test(l)) iv.push(9); else if (/7|9|11|13/.test(q)) iv.push(10);
    if (/(^|[^1])6/.test(q)) iv.push(9);
    if (/9|add2/.test(q)) iv.push(14);
    if (/7sus4/.test(l)) iv = [0, 5, 7, 10];
    return { root, bass, r, b: bass ? pcOf(bass) : r, iv, minor: iv[1] === 3, q, par: /^\(/.test(s) };
  }
  const chordTok = s => !!parseChord(s);

  /* ---------- transporte ---------- */
  function shiftKeyName(t, S) {
    /* elige la escritura con menos alteraciones */
    const pc = (pcOf(t) + S + 1200) % 12;
    return ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'][pc];
  }
  function newKey(k, S) {
    const cand = FIF.filter(t => pcOf(t) === ((pcOf(k.tonic) + S) % 12 + 12) % 12);
    let best = null;
    for (const t of cand) { const sg = FIF.indexOf(t) - C0 + MODES[k.mode]; if (Math.abs(sg) > 6) continue; if (!best || Math.abs(sg) < Math.abs(best.sig) || (Math.abs(sg) === Math.abs(best.sig) && sg > 0)) best = { tonic: t, mode: k.mode, sig: sg, ok: true }; }
    return best || { tonic: shiftKeyName(k.tonic, S), mode: k.mode, sig: 0, ok: true };
  }
  function shiftName(t, dl, S) {
    const l = LET[(LET.indexOf(t[0]) + dl % 7 + 70) % 7], want = ((pcOf(t) + S) % 12 + 12) % 12;
    let a = ((want - NAT[l]) % 12 + 18) % 12 - 6;
    if (a === 0) return l; if (a === 1) return l + '#'; if (a === -1) return l + 'b';
    return ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'][want];
  }
  function chordShift(ch, S, dl) {
    if (!S || !/^[()/A-G#b♯♭majdinsuogtr+\-°º0-9 ,M]*$/.test(ch) || !/[A-G]/.test(ch)) return ch;
    const f = t => dl === undefined || dl === null ? ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'][((pcOf(t) + S) % 12 + 12) % 12] : shiftName(t, dl, S);
    return ch.replace(/([A-G])([#b♯♭]?)/g, (_, l, a) => f(l + norm(a)));
  }
  /* pasos diatónicos entre dos tonos, coherentes con los semitonos */
  function pasos(k, q, S) {
    const d = LET.indexOf(q.tonic[0]) - LET.indexOf(k.tonic[0]), alt = t => t[1] === '#' ? 1 : t[1] === 'b' ? -1 : 0, semi = NAT[q.tonic[0]] - NAT[k.tonic[0]] + alt(q.tonic) - alt(k.tonic);
    return d + 7 * Math.round((S - semi) / 12);
  }
  /* un acorde transportado y escrito como pide el tono nuevo: de G a A♭, la dominante es E♭ y la tónica A♭, no G♯ */
  function chordIn(ch, S, K) { if (!S) return ch; if (!K) return chordShift(ch, S); const k = parseKey(K); return chordShift(ch, S, pasos(k, newKey(k, S), S)); }
  /* transporta el texto entero: mantiene la escritura diatónica y las alteraciones escritas */
  function transpose(src, S) {
    if (!S) return src;
    const { H, bodyAt } = splitHeader(src);
    let key = parseKey(H.K || 'C'), nk = newKey(key, S), acc = {}, out = '', i = 0;
    const step = (k, q) => pasos(k, q, S);
    let dl = step(key, nk), sm = sigMap(key.sig), sn = sigMap(nk.sig), nacc = {}, tied = null;
    const keyTxt = v => { const m = /^\s*([A-G][#b]?)(.*)$/.exec(v); if (!m) return v; const k = parseKey(v), q = newKey(k, S); key = k; nk = q; dl = step(k, q); sm = sigMap(k.sig); sn = sigMap(q.sig); acc = {}; nacc = {}; return q.tonic + m[2]; };
    out = src.slice(0, bodyAt).replace(/^K:\s*([^\n%]*)/m, (_, v) => 'K:' + keyTxt(v.trim()));
    i = bodyAt; let bol = true; const n = src.length;
    while (i < n) {
      const c = src[i];
      if (c === '\n') { out += c; i++; bol = true; continue; }
      if (bol) {
        bol = false; const e = src.indexOf('\n', i), ln = src.slice(i, e < 0 ? n : e), f = /^([A-Za-z]):(.*)$/.exec(ln);
        if (/^\s*%/.test(ln) || f) { out += f && f[1] === 'K' ? 'K:' + keyTxt(f[2].trim()) : ln; i += ln.length; continue; }
      }
      if (c === '"') { const j = src.indexOf('"', i + 1); if (j < 0) { out += src.slice(i); break; } const q = src.slice(i + 1, j); out += '"' + (/^[\^_<>@]/.test(q) ? q : chordShift(q, S, dl)) + '"'; i = j + 1; continue; }
      if (c === '!') { const j = src.indexOf('!', i + 1); if (j > 0 && j < i + 24) { out += src.slice(i, j + 1); i = j + 1; continue; } }
      if (c === '%') { const e = src.indexOf('\n', i); out += src.slice(i, e < 0 ? n : e); i = e < 0 ? n : e; continue; }
      if (c === '[') { const m = /^\[([A-Za-z]):([^\]]*)\]/.exec(src.slice(i, i + 200)); if (m) { out += '[' + m[1] + ':' + (m[1] === 'K' ? keyTxt(m[2].trim()) : m[2]) + ']'; i += m[0].length; continue; } }
      if (c === '|') { acc = {}; nacc = {}; out += c; i++; continue; }
      reNote.lastIndex = i; const m = reNote.exec(src);
      if (m) {
        const l = m[2].toUpperCase(), o = (m[2] === l ? 4 : 5) + (m[3].match(/'/g) || []).length - (m[3].match(/,/g) || []).length;
        let al, held = false;
        if (m[1]) { al = { '^': 1, '^^': 2, _: -1, __: -2, '=': 0 }[m[1]]; acc[l + o] = al; }
        else { al = (l + o) in acc ? acc[l + o] : sm[l] || 0; if (tied && tied[0] === l + o && tied[1] !== al) { al = tied[1]; held = true; } }
        tied = /^[\d/]*\)*-/.test(src.slice(reNote.lastIndex, reNote.lastIndex + 8)) ? [l + o, al] : null;
        const abs = o * 7 + LET.indexOf(l) + dl, l2 = LET[((abs % 7) + 7) % 7], o2 = Math.floor(abs / 7);
        const semi = 12 * o + NAT[l] + al + S, a2 = semi - (12 * o2 + NAT[l2]);
        const cur = (l2 + o2) in nacc ? nacc[l2 + o2] : sn[l2] || 0; let sg = '';
        if (m[1] || a2 !== cur) { sg = { 1: '^', 2: '^^', '-1': '_', '-2': '__', 0: '=' }[a2]; if (sg === undefined || (held && !m[1])) sg = ''; else nacc[l2 + o2] = a2; }
        out += sg + (o2 >= 5 ? l2.toLowerCase() + "'".repeat(o2 - 5) : l2 + ','.repeat(Math.max(0, 4 - o2))); i = reNote.lastIndex; continue;
      }
      out += c; i++;
    }
    return out;
  }

  /* pone, cambia o quita el acorde que va delante de la nota número k */
  function delante(src, at, body) {
    /* delante de adornos, ligaduras y grupos que pertenecen a la nota */
    for (; ;) { const p = src[at - 1]; if (p === '}') { at = src.lastIndexOf('{', at - 1); continue; } if (p && /[~.uvTMHLPSOR]/.test(p) && at - 1 > body - 1) { at--; continue; } if (p === '!') { const j = src.lastIndexOf('!', at - 2); if (j >= 0 && at - j < 26) { at = j; continue; } } const g = /\(\d(?::\d*){0,2}$/.exec(src.slice(Math.max(body, at - 8), at)); if (g) { at -= g[0].length; continue; } break; }
    return at;
  }
  /* varios acordes de una vez en una partitura que no lleva ninguno: L = [[número de nota, acorde], …] */
  function pones(src, L, nev) { const R = parse(src); if (nev && R.ev.length !== nev) return null; const o = []; let p = 0; for (const [k, t] of L) { const e = R.ev[k]; if (!e) return null; const at = delante(src, e.n0, R.bodyAt); o.push(src.slice(p, at), '"' + t + '"'); p = at; } return o.join('') + src.slice(p); }
  function setChord(src, k, name, def) {
    const R = parse(src, def), e = R.ev[k]; if (!e) return src;
    const b = R.bars[e.bar], had = b && b.chords.find(c => c.e === k && !c.alt), ins = name ? '"' + name + '"' : '';
    if (had) return src.slice(0, had.c0) + ins + src.slice(had.c1);
    const at = delante(src, e.n0, R.bodyAt);
    return src.slice(0, at) + ins + src.slice(at);
  }
  /* las comillas se leen por parejas: así una anotación «"^Pause"» no arrastra la música que la sigue */
  const stripChords = src => { const { bodyAt } = splitHeader(src); return src.slice(0, bodyAt) + src.slice(bodyAt).replace(/"([^"\n]*)"/g, (t, q) => /^[\^_<>@]/.test(q) ? t : ''); };

  /* ---------- reparto en líneas ---------- */
  function widthOf(R, b, o) {
    /* ancho orientativo de un compás en unidades de partitura */
    let w = 14; const nn = b.n1 - b.n0; let lastCh = -99, x = 0;
    for (let k = b.n0; k < b.n1; k++) {
      const e = R.ev[k]; const ch = o.chords !== false && b.chords.find(c => c.e === k && !c.alt);
      if (ch) { const need = ch.t.length * 8 + 6; if (x - lastCh < need && lastCh > -90) x = lastCh + need; lastCh = x; }
      const a = (o.note || 13.6) * (0.78 + 0.34 * Math.log2(1 + Math.max(e.d, 0.25))); x += (o.anc ? Math.max(a, o.anc[k] || 0) : a) + (e.grace ? 8 * e.grace.length : 0);
    }
    w += x; if (b.volta) w += 6; if (/:/.test(b.left)) w += 10; if (/:/.test(b.right)) w += 8; if (b.kc) w += 26;
    return Math.max(w, nn ? 34 : 24);
  }
  function reflow(src, o) {
    /* recoloca los saltos de línea para que quepan en o.width; no toca ninguna nota */
    src = src.replace(/:\|\|:/g, '::').replace(/\|\|:/g, '|:'); /* escrito de otra manera, el signo de repetición se partía en dos al cambiar de línea y no se dibujaba */
    const R = parse(src, o.def), B = R.bars; if (!B.length || !o.width) return src;
    /* con letra debajo, cada nota pide al menos el ancho de su sílaba */
    if (o.sy) { let n = 0; o = Object.assign({}, o, { anc: R.ev.map(e => { if (e.rest) return 0; const s = o.sy[n++] || ''; return /^[_*]?$/.test(s) ? 0 : s.length * 7 + 10; }) }); }
    const W = B.map(b => widthOf(R, b, o)), lead = 46 + Math.abs(R.key.sig) * 8, avail = o.width - lead, ancho = o.width > 560 && !o.sy;
    const brk = new Set(), sect = []; let s0 = 0;
    for (let i = 1; i < B.length; i++) {
      const l = B[i - 1].right, dbl = isDouble(l) || isEnd(l) || isStart(l) || isStart(B[i].left);
      if (dbl && !B[i].volta) { sect.push([s0, i]); s0 = i; }
    }
    sect.push([s0, B.length]);
    /* una anacrusa suelta se queda en la línea de la parte que abre */
    for (let q = 0; q < sect.length - 1; q++) {
      const [a, z] = sect[q];
      if (z - a === 1 && !B[a].volta && B[a].d < (meterLen(B[a].meter) || 8) - 1e-4) { sect[q + 1][0] = a; sect.splice(q, 1); q--; }
    }
    for (const [a, z] of sect) {
      /* une a la sección siguiente las anacrusas sueltas */
      const m = z - a, full = i => B[i].d >= (meterLen(B[i].meter) || 8) - 1e-4;
      let num = 0; const cnt = []; for (let i = a; i < z; i++) { if (full(i) || i > a) num++; cnt.push(num); }
      const best = Array(m + 1).fill(Infinity), prev = Array(m + 1).fill(0); best[0] = 0;
      for (let j = 1; j <= m; j++) for (let i = j - 1; i >= 0; i--) {
        let w = a + i === 0 ? 24 : 0; for (let k = i; k < j; k++) w += W[a + k];
        if (w > avail * (ancho ? 1.22 : 1.1) && j - i > 1) break;
        const ratio = w / avail; let c = ratio > 1 ? (ancho ? 0.6 + (ratio - 1) * 10 : 4 + (ratio - 1) * 60) : (1 - ratio) ** 2 * (j === m ? 1.1 : 2.2);
        const nb = j < m ? cnt[j - 1] : 0;
        if (j < m && !nb) c += 9; /* la anacrusa no se queda sola */
        if (ancho && j - i === 1 && B[a + i].volta && !B[a + i].volta.includes(1)) c += 1.5;
        if (j < m) { c += nb % 2 ? (ancho ? 1.7 : 0.75) : nb % 4 ? (ancho ? 0.3 : 0.12) : 0; if (B[a + j].volta && !B[a + j].volta.includes(1)) c += 0.35; }
        c += 0.06;
        if (best[i] + c < best[j]) { best[j] = best[i] + c; prev[j] = i; }
      }
      let j = m; while (j > 0) { j = prev[j]; if (j > 0) brk.add(a + j); }
      if (a > 0) brk.add(a);
    }
    /* reescribe: quita saltos, mantiene campos de línea propia */
    const head = src.slice(0, R.bodyAt); let out = '', pos = R.bodyAt;
    const clean = t => t.replace(/(^\s*|\|\s*)(\d[\d,\-]*)(?=[\s"A-Ga-g(~zx^_=[{!.])/g, '$1[$2').replace(/^\s*([A-Za-z]):([^\n]*)$/gm, (x, f, v) => /[KMLPV]/.test(f) ? '[' + f + ':' + v.trim() + ']' : '').replace(/\n+/g, ' ');
    B.forEach((b, i) => {
      if (i && brk.has(i)) {
        /* la barra de inicio |: va al principio de la línea nueva */
        let cut = b.c0; const prevTxt = src.slice(pos, cut); let t = clean(prevTxt);
        const m = /((?:\[[A-Za-z]:[^\]]*\]\s*)*)(\|:|::|\[\|)?\s*$/.exec(t), tail = m[1].trim(), rep = m[2] || '';
        t = t.slice(0, m.index).replace(/\s+$/, '');
        const shut = /[|\]]$/.test(t);
        if (rep === '::') t += ':|\n' + tail + '|:';
        else if (rep === '[|') t += (shut ? '' : '|') + '\n' + tail + '[|';
        else if (rep) t += (shut ? B[i - 1].volta && /[^|:]\|$/.test(t) ? '|' : '' : '|') + '\n' + tail + '|:'; /* cierra la casilla antes de la parte nueva */
        else t += '\n' + tail;
        out += t; pos = cut;
      }
    });
    out += clean(src.slice(pos));
    return head + out.replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n').replace(/([|:]) +(\[\d)/g, '$1$2').trimEnd() + '\n';
  }

  /* ---------- varios tunes en un fichero ---------- */
  function splitBook(txt) {
    txt = txt.replace(/\r\n?/g, '\n').replace(/^\uFEFF/, '');
    const parts = txt.split(/(?=^X:)/m).filter(p => /^X:/.test(p) || (/^K:/m.test(p) && /^T:/m.test(p)));
    return parts.map(p => p.replace(/\n\s*\n[\s\S]*$/, '\n').trim() + '\n').filter(p => /^K:/m.test(p));
  }

  /* letra: una sílaba por nota, en el orden en que se cantan. «Dan-» se une a la siguiente, «_» alarga la anterior y «*» deja la nota sin letra */
  function words(src, sy) {
    const R = parse(src), L = src.slice(R.bodyAt).replace(/\n$/, '').split('\n'), out = []; let pos = R.bodyAt, k = 0, n = 0;
    for (const l of L) {
      const fin = pos + l.length; let w = ''; while (k < R.ev.length && R.ev[k].n0 < fin) { const e = R.ev[k++]; if (e.rest) continue; const s = (sy[n++] || '*').replace(/\u2011-$/, '-').replace(/\u2011/g, '\\-'); w += (/^[_*]$/.test(s) || /[^\\]-$|^-$|-_$/.test(w) ? '' : ' ') + s; }
      out.push(l); if (w) out.push('w: ' + w.trim()); pos = fin + 1;
    }
    return src.slice(0, R.bodyAt) + out.join('\n') + '\n';
  }

  const API = { words, parse, parseKey, keyName, meterLen, beatLen, order, coda, timeline, roundLen, check, corto, frac, parseChord, chordShift, chordIn, transpose, newKey, setChord, pones, stripChords, reflow, splitHeader, splitBook, pcOf, sigMap, NAT };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Abc = API;
})(typeof self !== 'undefined' ? self : this);
