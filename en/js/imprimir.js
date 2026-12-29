/* Impresión: compone un PDF en A4 con partituras, chuletas de primeros compases, rejillas o lista de temas. La vista previa enseña ese mismo PDF y deja cambiar tamaño, márgenes y saltos de página. */
(function (root) {
  'use strict';
  const { $, esc, ic, hoja, aviso, dur } = UI, D = Datos, G = Guardar; const I = {}; let libs = null;
  const guion = u => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = Primero.ver(u); s.onload = ok; s.onerror = () => mal(new Error(u)); document.head.append(s); });
  const cargar = () => libs || (libs = (async () => { await guion('../lib/jspdf.umd.min.js'); await guion('../lib/svg2pdf.umd.min.js'); if (root.Compartir) await guion('../lib/qrcode.min.js'); })().catch(e => { libs = null; throw e; }));
  /* las fuentes propias del PDF solo cubren el alfabeto latino occidental */
  const lat = s => String(s || '').replace(/♭/g, 'b').replace(/♯/g, '#').replace(/→/g, '>').replace(/×/g, 'x').replace(/[“”]/g, '"').replace(/[’‘]/g, "'").replace(/[\u2010\u2011]/g, '-').replace(/…/g, '...').replace(/[^\u0000-\u00ff]/g, c => { const n = c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return /^[\u0000-\u00ff]+$/.test(n) ? n : ''; });
  /* márgenes: el lateral lo elige quien imprime. Abajo quedan siempre 14 mm para el pie */
  let MG = 14, AN = 182, ALTO = 283, SUP = 18; const margen = m => { MG = m; AN = 210 - 2 * m; SUP = m + 4; ALTO = Math.min(283, 297 - m); };
  /* en la web propia, la dirección va al pie de cada página y un QR en la primera abre lo mismo que se imprime */
  const WEB = root.Compartir ? location.host + location.pathname.replace(/(index\.html)?$/, '').replace(/\/$/, '') : '', dirT = async o => root.Compartir ? Compartir.deTune(o) : '', dirS = async (s, t) => root.Compartir ? Compartir.de(s, t) : '';
  class Hoja {
    constructor(pie, p, url) { this.p = p || new root.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }); this.y = SUP; this.pie = pie; this.marcas = []; this.C = new Map(); this.Y = new Map(); this.qs = this.qb = 0; if (url) this.qr(url); this.p.setTextColor(20); }
    /* arriba a la derecha. Cuanto más largo el enlace, más grande; si no cabe en 36 mm, se queda solo la dirección del pie */
    qr(u) {
      if (u.length > 850) return; const p = this.p, c = root.qrcode(0, u.length > 90 ? 'L' : 'M'); c.addData(u, 'Byte'); c.make(); const n = c.getModuleCount(), m = n < 34 ? 0.6 : n < 60 ? 0.5 : 36 / n, s = n * m, x = MG + AN - s, y = 9; p.setFillColor(0);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (c.isDark(i, j)) { const k = j; while (j + 1 < n && c.isDark(i, j + 1)) j++; p.rect(x + k * m, y + i * m, (j - k + 1) * m + 0.01, m + 0.01, 'F'); }
      p.link(x, y, s, s, { url: u }); p.setFont('helvetica', 'normal'); p.setFontSize(6); p.setTextColor(90); p.text(lat('Open it online'), x + s / 2, y + s + m * 4 + 1, { align: 'center' }); this.qs = s; this.qb = y + s + m * 4 + 3;
    }
    /* lo que no es texto empieza por debajo del QR; los renglones de texto se quedan a su izquierda */
    get junto() { return this.y < this.qb && this.p.getNumberOfPages() === 1; } libra() { if (this.junto) this.y = this.qb; }
    hueco(h) { if (this.y + h > ALTO) this.salta(); } salta() { this.Y.set(this.p.getNumberOfPages(), this.y); this.p.addPage(); this.y = SUP; }
    /* procedencia y licencia de lo que hay en esta página */
    usa(o) { const t = D.credito(o), n = this.p.getNumberOfPages(); if (t) (this.C.get(n) || this.C.set(n, new Set()).get(n)).add(t); }
    txt(t, z, o) { o = o || {}; const p = this.p; p.setFont(o.f || 'helvetica', o.e || 'normal'); p.setFontSize(z); p.setTextColor(o.g || 20); const L = p.splitTextToSize(lat(t), Math.min(o.w || AN, this.junto ? AN - this.qs - 5 : AN)), h = z * 0.3528 * 1.22; for (const l of L) { this.hueco(h); p.text(l, (o.x || MG), this.y + z * 0.3); this.y += h; } }
    titulo(t, sub, min, z) { z = Math.max(0.62, Math.min(1.25, z || 1)); this.hueco((min || 44) * z); this.txt(t, 19 * z, { f: 'times', e: 'bold' }); if (sub) this.txt(sub, 9.5 * Math.max(0.8, z), { g: 90 }); this.y += 2 * z; }
    talla(s) { const v = (s.getAttribute('viewBox') || '').split(/\s+/).map(Number); return v.length === 4 ? [v[2], v[3], true] : [+s.getAttribute('width') || s.getBoundingClientRect().width, +s.getAttribute('height') || s.getBoundingClientRect().height, false]; }
    async svg(s, k, x) { this.libra(); const [w, h, vb] = this.talla(s); if (w * k > AN) k = AN / w; this.hueco(h * k); if (!vb) s.setAttribute('viewBox', `0 0 ${w} ${h}`); await this.p.svg(s, { x: x || MG, y: this.y, width: w * k, height: h * k }); this.y += h * k; }
    rejilla(P, latino, g) {
      g = g || 1; this.libra(); const p = this.p, n = g > 1.15 ? 4 : 8, cw = (AN - 13) / n * (g < 1 ? Math.max(g, 0.6) : 1), h = 9.5 * g; p.setTextColor(20);
      for (const q of P) { let c = 0; while (c < q.c.length) { const f = q.c.slice(c, c + n); this.hueco(h + g); const y = this.y; if (!c) { p.setFont('times', 'bold'); p.setFontSize(15 * Math.min(g, 1.1)); p.text(lat(q.l).slice(0, 7), MG, y + 6.4 * g); if (q.x > 1) { p.setFont('helvetica', 'normal'); p.setFontSize(8 * Math.min(g, 1.1)); p.text('x' + q.x, MG, y + 9.4 * g); } } p.setDrawColor(60); p.setLineWidth(0.5); p.line(MG + 13, y, MG + 13, y + h); f.forEach((b, i) => { const x = MG + 13 + i * cw; p.setLineWidth(i % 4 === 3 || i === f.length - 1 ? 0.5 : 0.2); p.line(x + cw, y, x + cw, y + h); const t = b.ch.map(a => a.t === '·' ? '.' : lat(Partitura.nombre(a.t, latino))); if (b.sigue !== undefined && b.sigue !== null && b.ch.length) t.unshift('.'); if (!t.length) t.push(b.sigue ? '.' : ''); if (b.v) { p.setFont('helvetica', 'normal'); p.setFontSize(7 * g); p.text(b.v + '.', x + 0.8, y + 2.6 * g); } p.setFont('helvetica', 'bold'); let z = 12 * g; const s = t.join('  '); p.setFontSize(z); while (p.getTextWidth(s) > cw - 2 && z > 5) p.setFontSize(z -= 0.5); p.text(s, x + cw / 2, y + 6.3 * g, { align: 'center' }); }); this.y += h + g; c += n; } this.y += 1.5 * g; }
    }
    /* letra por estrofas, con los acordes encima. Prueba a una columna, a dos y con letra algo menor hasta que cabe en la página; si no hay manera, sigue en la siguiente */
    planLetra(E, o) {
      const p = this.p, sg = 9, sep = 8, w2 = (AN - sep) / 2;
      const parte = l => { if (o.sin) return { s: lat(D.sinAc(l)), ac: [] }; const ac = []; let s = ''; for (const t of l.split(/(\[[^\]]+\])/)) if (/^\[/.test(t)) ac.push([s.length, t.slice(1, -1).split(' ').map(x => lat(Partitura.nombre(o.tr && Abc.parseChord(x) ? Abc.chordIn(x, o.tr, o.K) : x, o.latino))).join(' ')]); else s += lat(t); return { s, ac }; };
      const plan = (z, y0, dos) => {
        const hl = z * 0.3528 * 1.26, ha = z * 0.88 * 0.3528 * 1.18, w = (dos ? w2 : AN) - sg; p.setFont('helvetica', 'normal'); p.setFontSize(z); let largo = 0;
        /* corta un renglón largo por la última palabra que cabe */
        const corta = l => { const R = []; let { s, ac } = l, pri = true; largo = Math.max(largo, p.getTextWidth(s)); while (p.getTextWidth(s) > w - (pri ? 0 : 4)) { let k = s.length; while (k > 0 && p.getTextWidth(s.slice(0, k)) > w - (pri ? 0 : 4)) k = s.lastIndexOf(' ', k - 1); if (k <= 0) break; R.push({ s: s.slice(0, k), ac: ac.filter(a => a[0] < k), sg: !pri }); ac = ac.filter(a => a[0] >= k).map(([i, t]) => [Math.max(0, i - k - 1), t]); s = s.slice(k + 1); pri = false; } R.push({ s, ac, sg: !pri }); return R; };
        const B = E.map((e, i) => { const L = []; e.forEach((q, k) => { if (q[0] === 2) { L.push({ rep: 1, h: hl }); return; } if (q[0] === 1) L.push({ eti: 1, h: hl * 0.95, es: 1 }); q.slice(1).forEach((l, j) => corta(parte(l)).forEach((r, g) => L.push(Object.assign(r, { h: hl + (r.ac.length ? ha : 0), num: !k && !j && !g && q[0] === 0 && E.length + (o.desde || 0) > 1 ? i + 1 + (o.desde || 0) : 0, es: q[0] === 1 })))); }); return { L, h: L.reduce((s, l) => s + l.h, 0) }; });
        const hueco = hl * 0.8, alto = X => X.reduce((s, b) => s + b.h + hueco, 0) - hueco, R = { z, hl, dos, B, hueco, corte: Infinity, largo, alto: alto(B) }; R.cabe = !dos && y0 + alto(B) <= ALTO;
        if (dos && largo < (w2 - sg) * 1.3) for (let i = 1, mejor = 1e9; i < B.length; i++) { const d = Math.max(alto(B.slice(0, i)), alto(B.slice(i))); if (d < mejor && y0 + d <= ALTO) { mejor = d; R.corte = i; R.cabe = true; R.alto = d; } }
        return R;
      };
      const base = 11.5 * (o.z || 1), prueba = y => { for (const k of [1, 0.93, 0.87, 0.81]) for (const d of [false, true]) { const q = plan(base * k, y, d); if (q.cabe) return q; } return null; };
      return { plan, prueba, base, sg, sep, w2 };
    }
    letra(E, o) {
      this.libra(); const p = this.p, { plan, prueba, base, sg, sep, w2 } = this.planLetra(E, o); let P = null, nueva = false;
      P = prueba(this.y); if (!P && o.desde) { P = prueba(SUP); nueva = true; } if (nueva) this.salta(); if (!P) { const q = plan(base, this.y, true); P = q.largo < (w2 - sg) * 1.3 ? q : plan(base, this.y, false); }
      const { z, hl, dos, B, hueco } = P; let col = 0, y0 = this.y, bajo = y0; const otra = () => { bajo = Math.max(bajo, this.y); if (dos && !col) { col = 1; this.y = y0; } else { this.salta(); y0 = bajo = this.y; col = 0; } };
      B.forEach((b, i) => {
        if (i === P.corte) otra(); else if (!P.cabe && this.y > y0 && this.y + b.h > ALTO && b.h < ALTO - SUP) otra();
        for (const l of b.L) {
          if (this.y + l.h > ALTO + 0.01) otra();
          const xx = MG + (col ? w2 + sep : 0) + sg; if (l.es) { p.setDrawColor(10, 96, 112); p.setLineWidth(0.7); p.line(xx - 4, this.y, xx - 4, this.y + l.h); }
          if (l.rep || l.eti) { p.setFont('helvetica', l.rep ? 'italic' : 'bold'); p.setFontSize(z * 0.86); p.setTextColor(l.rep ? 90 : 60); p.text('Chorus', xx, this.y + hl * 0.72); this.y += l.h; continue; }
          const dx = l.sg ? 4 : 0, yt = this.y + l.h - hl * 0.27; if (l.num) { p.setFont('times', 'bold'); p.setFontSize(z * 1.15); p.setTextColor(165, 29, 42); p.text(String(l.num), xx - sg, yt); }
          let fin = -9; for (const [k, t] of l.ac) { p.setFont('helvetica', 'normal'); p.setFontSize(z); let a = p.getTextWidth(l.s.slice(0, k)); if (a < fin + 1.2) a = fin + 1.2; p.setFont('helvetica', 'bold'); p.setFontSize(z * 0.88); p.setTextColor(10, 96, 112); p.text(t, xx + dx + a, yt - hl * 0.92); fin = a + p.getTextWidth(t); }
          p.setFont('helvetica', 'normal'); p.setFontSize(z); p.setTextColor(20); p.text(l.s, xx + dx, yt); this.y += l.h;
        } this.y += hueco;
      }); this.y = Math.max(bajo, this.y);
    }
    fin(nombre) {
      const p = this.p, corta = S => { p.setFont('helvetica', 'normal'); p.setFontSize(6); return [...S].flatMap(t => p.splitTextToSize(lat(t), AN)); }, cabe = (i, R) => 287.4 - R.length * 2.4 > (this.Y.get(i) || 0); p.setPage(p.getNumberOfPages()); this.Y.set(p.getNumberOfPages(), this.y);
      /* al pie de cada página si cabe; si en alguna no cabe, además todas juntas al final */
      if ([...this.C].some(([i, S]) => !cabe(i, corta(S)))) { const T = [...new Set([...this.C.values()].flatMap(S => [...S]))]; this.y += 3; this.hueco(8 + T.length * 6); this.txt('Sources and licences', 9, { e: 'bold' }); for (const t of T) this.txt(t, 7, { g: 90 }); this.Y.set(p.getNumberOfPages(), this.y); }
      const n = p.getNumberOfPages(); for (let i = 1; i <= n; i++) { p.setPage(i); const R = corta(this.C.get(i) || []); if (cabe(i, R)) { p.setTextColor(110); R.forEach((t, j) => p.text(t, MG, 287.4 - (R.length - 1 - j) * 2.4)); } p.setPage(i); p.setFont('helvetica', 'normal'); p.setFontSize(8); p.setTextColor(110); const d = (WEB ? WEB + '  ·  ' : '') + i + ' / ' + n, w = p.getTextWidth(d); p.text(d, MG + AN, 291, { align: 'right' }); if (WEB) p.link(MG + AN - w, 288, w, 4, { url: Compartir.base() }); const T = p.splitTextToSize(lat(this.pie), AN - w - 6); p.text(T[0] + (T.length > 1 ? '...' : ''), MG, 291); } return { blob: p.output('blob'), n, nombre, marcas: this.marcas }; }
  }
  /* hoja de ensayo: ocupa lo mismo, pero no dibuja. Sirve para saber si un set cabe en una página */
  class Ensayo extends Hoja {
    constructor(H) { super('', H.p); this.y = H.y; this.qs = H.qs; this.qb = H.qb; } hueco() { } salta() { } usa() { }
    txt(t, z, o) { o = o || {}; const p = this.p; p.setFont(o.f || 'helvetica', o.e || 'normal'); p.setFontSize(z); this.y += p.splitTextToSize(lat(t), Math.min(o.w || AN, this.junto ? AN - this.qs - 5 : AN)).length * z * 0.3528 * 1.22; }
    async svg(s, k) { this.libra(); const [w, h] = this.talla(s); this.y += h * Math.min(k, AN / w); }
    rejilla(P, l, g) { this.libra(); g = g || 1; const n = g > 1.15 ? 4 : 8; for (const q of P) this.y += (Math.ceil(q.c.length / n) * 10.5 + 1.5) * g; }
    letra(E, o) { this.libra(); const { plan, prueba, base } = this.planLetra(E, o); this.y += (prueba(this.y) || plan(base, this.y, false)).alto; }
  }
  /* dibuja fuera de la pantalla y pasa cada pentagrama al PDF, para poder cortar la página entre líneas */
  const YA = new Map(), suelta = () => { for (const x of YA.values()) x.c.remove(); YA.clear(); };
  async function musica(H, abc, o) {
    const clave = JSON.stringify([abc, o, AN]); let x = YA.get(clave); if (!x) { x = dibuja(abc, o); YA.set(clave, x); if (YA.size > 400) { const k = YA.keys().next().value; YA.get(k).c.remove(); YA.delete(k); } }
    for (const s of x.S) await H.svg(s, x.k); H.y += 2;
  }
  function dibuja(abc, o) {
    const c = document.createElement('div'); c.style.cssText = 'position:fixed;left:-4000px;top:0;width:900px;color:#111;background:#fff'; document.body.append(c); const k = 0.238 * (o.z || 1), w = AN / k;
    {
      let t = abc.replace(/^(T|C|S|B|R):.*\n/gm, ''); if (o.sin) t = Abc.stripChords(t); t = o.rec ? Partitura.recorte(t, o.rec).replace(/\[P:[^\]]*\]/g, '') : Abc.reflow(t, { width: o.zr ? AN / 0.238 / o.zr : w, chords: !o.sin, sy: o.sy }); if (o.sy && !o.rec) t = Abc.words(t, o.sy);
      if (o.rec) { const z = Abc.splitHeader(t).bodyAt; t = t.slice(0, z) + t.slice(z).replace(/\n/g, ' ') + '\n'; }
      const z2 = o.v2 && !o.rec ? Voz2.junta(t, Abc.parse(t), o.v2.op, o.v2.partes) : null; if (z2) t = z2.txt;
      ABCJS.renderAbc(c, Partitura.entra(t), { staffwidth: w - 3, scale: 1, oneSvgPerLine: true, paddingleft: 1, paddingright: 2, paddingtop: 0, paddingbottom: 0, foregroundColor: '#111', ...(o.sy ? { minPadding: 5 } : {}), ...(o.tab && !z2 && !o.sy && !o.rec ? { tablature: Partitura.tabla(o.tab) } : {}), format: { gchordfont: 'Helvetica 15 bold', vocalfont: 'Helvetica 11', partsfont: 'Helvetica 14 bold', repeatfont: 'Helvetica 12', annotationfont: 'Helvetica 12', stretchlast: o.rec ? true : 0.55 } });
      Partitura.sale(c); if (o.latino && !o.sin) for (const q of c.querySelectorAll('.abcjs-chord tspan, text')) if (Abc.parseChord(q.textContent.trim()) && !q.children.length) q.textContent = lat(Partitura.nombre(q.textContent.trim(), true));
      /* las fuentes del PDF no tienen sostenido, bemol ni comillas curvas: se escriben con letras que sí tienen */
      for (const q of c.querySelectorAll('text, tspan')) if (!q.children.length && /[^\u0000-\u00ff]/.test(q.textContent)) q.textContent = lat(q.textContent);
      for (const q of c.querySelectorAll('[font-family]')) q.setAttribute('font-family', q.getAttribute('font-family').replace(/["']/g, '').toLowerCase());
    }
    return { c, k, S: [...c.querySelectorAll('svg')] };
  }
  const sub = (o, k, x) => [D.tipo(o.r), o.m, k ? D.tono(k) : '', o.tp ? 'quarter = ' + o.tp : '', o.c, '[' + D.cita(o) + ']', x].filter(Boolean).join(' · ');
  async function tune(H, o, abc, op, x) {
    const tr = (x && x.tr) || 0, le = Canciones.letraDe(o), nada = !o.abc && !o.g, R = abc && Abc.parse(abc), k = R ? Abc.keyName(R.key) : o.k && tr ? Abc.keyName(Abc.newKey(Abc.parseKey(o.k), tr)) : o.k, ac = R && R.bars.some(b => b.chords.length);
    H.titulo((x && x.num ? x.num + '. ' : '') + o.t, sub(o, o.k ? k : '', nada ? '' : x && x.x), op.tipo === 'chuleta' ? 40 : 48, op.z); H.usa(o);
    /* lo que solo tiene letra sale con su letra, sea cual sea lo que se imprima */
    if (le && (op.tipo === 'letra' || nada)) H.letra(op.tipo === 'chuleta' ? [[le[0][0].slice(0, 5)]] : le, { z: op.z, tr, K: o.k, latino: op.latino, sin: op.sin });
    else if (op.tipo === 'acordes' || !o.abc) { if (o.g) H.rejilla(App.rejFicha(o.g), op.latino, op.z); else if (ac) H.rejilla(Acordes.partes(R), op.latino, op.z); else H.txt(nada ? 'No score in Atril. It is in [' + D.cita(o) + '].' : (o.n || []).join(' ') || 'No chords in the source.', 10, { g: 60 }); }
    else await musica(H, abc, { z: op.z, zr: op.zr, sin: op.sin, tab: op.tab, latino: op.latino, rec: op.tipo === 'chuleta' ? 4 : 0, v2: op.v2 && op.tipo === 'partitura' ? App.v2de(o.r, abc) : null, sy: op.tipo === 'chuleta' ? null : o.sy });
    if (op.tipo === 'partitura' && o.abc && le && le.length > 1) { H.y += 2; H.letra(le.slice(1), { z: (op.z || 1) * 0.92, sin: 1, desde: 1 }); }
    if (op.tipo !== 'chuleta' && o.w && o.w.length) H.txt(o.w.map(([n, d, e]) => `Bar ${n}: adds up to ${d} eighth notes instead of ${e}, as in ${o.b === 'll' ? 'the PDF' : 'the book'}.`).join(' '), 8, { g: 110 }); H.usa(o); H.y += 3 * Math.min(1, op.z || 1);
  }
  /* visor del propio PDF, para enseñarlo antes de guardarlo. Solo se pide al abrir esta ventana */
  let visor = null; const cargaVisor = () => visor || (visor = guion('../lib/pdf.min.js').then(() => { root.pdfjsLib.GlobalWorkerOptions.workerSrc = Primero.ver('../lib/pdf.worker.min.js'); return root.pdfjsLib; }).catch(e => { visor = null; throw e; }));
  const MARG = [[6, 'Minimal, 6 mm'], [10, 'Narrow, 10 mm'], [14, 'Normal, 14 mm'], [20, 'Wide, 20 mm'], [25, 'For binding, 25 mm']], TAM = [50, 60, 70, 82, 90, 100, 110, 125, 140];
  function ventana(tit, tipos, hacer, nombre, conSets) {
    const op = I.op || (I.op = { z: 1, mg: 14, sal: 'auto', sin: false, v2: true }); if (!tipos.some(t => t[0] === op.tipo)) op.tipo = tipos[0][0]; op.cortes = new Map(); op.tab = G.prefs.tab || ''; let listo = null, turno = 0, reloj = 0, curso = null, doc = null, vig = null, para = false, foco = null;
    const SAL = [['auto', 'Where needed, never splitting a tune'], ...(conSets ? [['set', 'Every set on a new page']] : []), ...(conSets !== undefined ? [['tune', 'Every tune on a new page']] : [])];
    const d = hoja(tit, `<div class="chips w">${tipos.map(([k, t]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="${op.tipo === k}">${t}</button>`).join('')}</div><p class="nota" id="ixp"></p>
<div class="dos"><label class="c">Size<select id="iz">${TAM.map(n => `<option value="${n / 100}"${Math.round(op.z * 100) === n ? ' selected' : ''}>${n} %${n === 100 ? ', normal' : n === 82 ? ', small' : n === 125 ? ', large' : ''}</option>`).join('')}</select></label><label class="c">Margins<select id="img">${MARG.map(([n, x]) => `<option value="${n}"${op.mg === n ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>
${SAL.length > 1 ? `<label class="c" id="isalc">Page breaks<select id="isal">${SAL.map(([k, x]) => `<option value="${k}">${x}</option>`).join('')}</select></label>` : ''}${tipos[0][3] ? '' : `<label class="chk"><input type="checkbox" id="isin"${op.sin ? ' checked' : ''}> No chords in the score</label><label class="chk"><input type="checkbox" id="itab"${op.tab ? ' checked' : ''}> With mandolin tablature</label>${App.v2on() ? `<label class="chk"><input type="checkbox" id="iv2"${op.v2 ? ' checked' : ''}> With the second voice on another staff</label>` : ''}`}<div class="fila-b"><button type="button" class="b p" id="iya">${ic('impresora')}Create PDF</button></div><div id="iest" role="status"></div><h3>Preview</h3><p class="nota" id="ivn"></p><div id="iprev"></div><p class="nota">You get an A4 PDF. To print it, open it and use the print option of your phone or computer, with the scale at 100%.</p>`);
    d.classList.add('previa-pdf');
    const ex = () => { $('#ixp', d).textContent = (tipos.find(t => t[0] === op.tipo) || [])[2] || ''; const s = $('#isalc', d); if (s) { s.hidden = op.tipo === 'lista'; const v = op.tipo === 'cuaderno' && !op.saltoPuesto ? 'set' : op.sal; $('#isal', d).value = SAL.some(x => x[0] === v) ? v : 'auto'; } }; ex();
    d.addEventListener('close', () => { para = true; turno++; clearTimeout(reloj); if (vig) vig.disconnect(); if (doc) doc.destroy(); suelta(); });
    const est = h => { $('#iest', d).innerHTML = h; };
    /* compone con lo que hay puesto; si cambia algo a mitad, se deja y se empieza otra vez */
    function compone() {
      const yo = ++turno, antes = curso; listo = null; return curso = (async () => {
        await antes; if (yo !== turno || para) return null;
        est('<div class="lin"><i></i></div><p class="nota">Getting it ready…</p>');
        try {
          await cargar(); await document.fonts.ready; if (yo !== turno) return null; margen(op.mg);
          const r = await hacer(Object.assign({}, op, { sal: ($('#isal', d) || {}).value || 'auto', latino: !!G.prefs.latino }), async (n, t) => { const l = $('#iest .lin i', d); if (l) l.style.width = n / t * 100 + '%'; const p = $('#iest p', d); if (p) p.textContent = `Laying out ${n} of ${t}…`; await new Promise(q => setTimeout(q)); if (yo !== turno || para) throw new Error('cancelado'); });
          if (yo !== turno || para) return null; r.nombre = nombre(op) + '.pdf'; listo = r; est(`<p class="nota">${UI.n(r.n, 'page', 'pages')}.${r.marcas.some(m => m.chico) ? ' A tune longer than a page has been shrunk so as not to split it.' : ''}${r.marcas.some(m => m.parte) ? ' One tune does not fit on a page even when shrunk: it goes on overleaf.' : ''}</p>`); ensena(r, yo); return r;
        } catch (err) { if (yo !== turno || para) return null; est(`<p class="nota">${/jspdf|svg2pdf/.test(err.message) ? 'The PDF tools could not be loaded. Check your connection.' : 'The PDF could not be laid out.'}</p>`); console.error(err); return null; } finally { margen(14); }
      })();
    }
    const cambia = ms => { listo = null; turno++; clearTimeout(reloj); reloj = setTimeout(compone, ms === undefined ? 250 : ms); };
    /* una página por hoja, dibujada al acercarse; encima, un botón por tune para poner o quitar el salto */
    async function ensena(r, yo) {
      const z = $('#iprev', d), nota = $('#ivn', d), arriba = z.scrollTop; let L; try { L = await cargaVisor(); } catch (e) { nota.textContent = 'The preview could not be loaded. The PDF can still be made.'; return; }
      const nuevo = await L.getDocument({ data: new Uint8Array(await r.blob.arrayBuffer()), isEvalSupported: false }).promise; if (yo !== turno || para) { nuevo.destroy(); return; } if (doc) doc.destroy(); doc = nuevo; if (vig) vig.disconnect();
      nota.textContent = r.marcas.length > 1 ? 'Every tune has its button: press it to start the tune on a new page, or to join it to the one before.' : '';
      z.innerHTML = Array.from({ length: r.n }, (_, i) => `<figure class="pg"><div class="ho"><canvas data-pg="${i + 1}" role="img" aria-label="Page ${i + 1} of ${r.n}"></canvas>${r.marcas.map((m, j) => [m, j]).filter(([m, j]) => m.pg === i + 1 && j).map(([m]) => `<button type="button" class="salto${m.mano !== undefined ? ' mano' : ''}" data-salto="${esc(m.k)}" data-v="${m.salto ? 0 : 1}" style="top:${(m.y / 297 * 100).toFixed(2)}%" aria-label="${esc((m.salto ? 'Join to the one before: ' : 'Start on a new page: ') + m.n)}">${m.salto ? 'Join' : 'Break'}</button>`).join('')}</div><figcaption>${i + 1} / ${r.n}</figcaption></figure>`).join('');
      z.scrollTop = arriba; if (foco) { const n = [...z.querySelectorAll('[data-salto]')].find(x => x.dataset.salto === foco); foco = null; if (n) n.focus({ preventScroll: true }); } vig = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { vig.unobserve(e.target); pinta(e.target); } }, { root: z, rootMargin: '700px' }); for (const c of z.querySelectorAll('canvas')) vig.observe(c);
      async function pinta(c) { try { const p = await nuevo.getPage(+c.dataset.pg), w = c.parentElement.clientWidth || 300, v0 = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: w / v0.width * Math.min(2, devicePixelRatio || 1) }); c.width = Math.round(v.width); c.height = Math.round(v.height); await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; c.dataset.ya = 1; } catch (e) { if (yo === turno && !para) console.error(e); } }
    }
    d.addEventListener('click', async e => {
      const c = e.target.closest('[data-k]'); if (c && !c.dataset.salto) { op.tipo = c.dataset.k; op.cortes.clear(); for (const x of d.querySelectorAll('.chips [data-k]')) x.setAttribute('aria-pressed', x === c); ex(); cambia(0); }
      const s = e.target.closest('[data-salto]'); if (s) { const k = s.dataset.salto, v = s.dataset.v === '1'; op.cortes.set(k, v); foco = k; cambia(0); }
      if (e.target.closest('#iya')) {
        const b = $('#iya', d); if (b.disabled) return; b.disabled = true; if (!listo) { clearTimeout(reloj); await compone(); } const r = listo; if (r && !para) { const ok = await UI.baja(r.nombre, r.blob); est(`<p class="nota">${ok ? 'Done' : 'The PDF is ready'}: ${UI.n(r.n, 'page', 'pages')}.</p>`); } b.disabled = false;
      }
    });
    d.addEventListener('change', e => { const x = e.target; if (x.id === 'iz') op.z = +x.value; if (x.id === 'img') op.mg = +x.value; if (x.id === 'isal') { op.sal = x.value; op.saltoPuesto = true; op.cortes.clear(); } if (x.id === 'isin') op.sin = x.checked; if (x.id === 'iv2') op.v2 = x.checked; if (x.id === 'itab') { op.tab = x.checked ? 'mandolin' : ''; if (op.tab) op.v2 = false; const v = $('#iv2', d); if (v) v.checked = op.v2; } cambia(); });
    cambia(0);
  }
  /* coloca un tune. Nunca lo parte si cabe en una página: pasa a la siguiente o, si es más largo que una hoja entera, se encoge hasta el 60 %. Los saltos puestos a mano mandan */
  async function bloque(H, op, clave, nombre, haz, sal) {
    const c = op.cortes && op.cortes.get(clave), vacia = () => H.y <= SUP + 0.5; let z = op.z, chico = false;
    if (c === true || c === undefined && sal) { if (!vacia()) H.salta(); }
    const mide = async (y, k) => { const e = new Ensayo(H); if (y !== H.y) e.qb = 0; e.y = y; await haz(e, Object.assign({}, op, { z: k })); return e.y - 5 * Math.min(1, k); };
    let fin = await mide(H.y, z); if (fin > ALTO && !vacia() && c !== false) { const f2 = await mide(SUP, z); if (f2 <= ALTO || fin - H.y > (ALTO - SUP) * 0.6 || ALTO - H.y < (ALTO - SUP) * 0.4) { H.salta(); fin = f2; } }
    if (fin > ALTO) for (const k of [0.94, 0.88, 0.82, 0.76, 0.7, 0.65, 0.6]) { if (await mide(H.y, op.z * k) <= ALTO) { z = op.z * k; chico = true; break; } }
    H.marcas.push({ k: clave, n: nombre, pg: H.p.getNumberOfPages(), y: H.y, salto: vacia(), mano: c, chico, parte: fin > ALTO && !chico }); await haz(H, Object.assign({}, op, { z }));
  }
  const PIE = (root.ATRIL ? ATRIL.nombre : 'Atril, Celtic music') + ' · ' + new Date().toLocaleDateString('en-GB');
  const TT = o => Canciones.letraDe(o) ? [D.conAc(o, Canciones.letraDe(o)) ? ['letra', 'Lyrics and chords', 'All the lyrics, with each chord above its syllable.'] : ['letra', 'Lyrics', 'All the words, verse by verse.', 1], ...(o.abc ? [['partitura', 'Score with lyrics', 'The melody with the first verse underneath and the others at the end.']] : []), ...(o.abc || o.g ? [['acordes', 'Chords only', 'The chord grid, part by part, for accompanying.']] : [])] : [['partitura', 'Score', 'The whole melody, with its chords if it has any.'], ['acordes', 'Chords only', 'The chord grid, part by part, for accompanying.']];
  I.hojaTune = (o, tr) => ventana('Print', TT(o), async op => { const H = new Hoja(o.t + ' [' + D.cita(o) + '] · ' + PIE, null, await dirT(o)); let t = o.abc ? D.abcCorto(o) : null; if (t && tr) t = Abc.transpose(t, tr); await bloque(H, op, 't', o.t, (h, q) => tune(h, o, t, q, { tr })); return H.fin(); }, op => UI.fichero(o.t + (op.tipo === 'acordes' ? ' chords' : op.tipo === 'letra' ? ' lyrics' : '')));
  const TS = [['partitura', 'Scores', 'Every tune in full.'], ['chuleta', 'Crib sheet', 'The first four bars of each tune, to remember how it starts.'], ['acordes', 'Chords', 'Chord grids, part by part, for accompanying.']];
  I.hojaSet = s => ventana('Print the set', TS, async (op, av) => { const H = new Hoja(s.n + ' · ' + PIE, null, await dirS(s, 'set')); H.txt(s.n, 24, { f: 'times', e: 'bold' }); H.txt(Sets.tipo(s) + ' · ' + s.T.map(x => Partitura.nombre(Sets.tono(x) || '?', false)).join(' > ') + ' · ' + dur(Sets.dur(s)) + (s.cita ? ' · [' + s.cita + ']' : ''), 10, { g: 90 }); H.y += 4; if (s.nota) { H.txt(s.nota, 10); H.y += 3; } const L = s.T.filter(x => x.o); for (let i = 0; i < L.length; i++) { await av(i + 1, L.length); const x = L[i]; await bloque(H, op, String(i), x.o.t, (h, q) => tune(h, x.o, abcDe(x), q, { num: i + 1, x: 'x' + x.x, tr: x.tr }), op.sal === 'tune' && i); } return H.fin(); }, op => UI.fichero(s.n + ' ' + { partitura: 'scores', chuleta: 'crib sheet', acordes: 'chords', lista: 'list', cuaderno: 'booklet' }[op.tipo]), false);
  /* el orden de la sesión; devuelve dónde ha quedado cada número, para apuntar después su página */
  function lista(H, s, op, cuad) {
    H.libra(); const p = H.p, sitio = []; let ac = 0;
    s.I.forEach((q, i) => {
      const d = Sets.durP(q), T = q.set ? q.set.T.filter(x => x.o) : [], l2 = T.map(x => x.o.t + (Sets.tono(x) ? ' (' + Partitura.nombre(Sets.tono(x), false) + ')' : '')).join(', ');
      p.setFont('helvetica', 'normal'); p.setFontSize(10.5 * op.z); const L = p.splitTextToSize(lat(l2), AN - 38), h = (7 + L.length * 4.6) * op.z + 3; H.hueco(h); const y = H.y; sitio.push([p.getNumberOfPages(), y]);
      p.setTextColor(20); p.setFont('times', 'bold'); p.setFontSize(19 * op.z); p.text(lat(String(q.num || i + 1)), MG, y + 6 * op.z); p.setFontSize(15 * op.z); p.text(lat(q.set ? Sets.nomP(q, i) : q.txt).slice(0, 62), MG + 14, y + 5.6 * op.z);
      p.setFont('helvetica', 'normal'); p.setFontSize(10.5 * op.z); L.forEach((t, j) => p.text(t, MG + 14, y + (10.6 + j * 4.6) * op.z)); p.setFontSize(9.5); p.setTextColor(90);
      const R = cuad ? ['', d ? dur(d) : ''] : [d ? dur(d) : 's/d', dur(ac)]; R.forEach((x, j) => { if (x) p.text(x, MG + AN, y + 5 + j * 4.4, { align: 'right' }); }); if (q.quien) p.text(lat('Started by: ' + q.quien), MG + AN, y + 13.8, { align: 'right' });
      ac += d + s.pausa; H.y += Math.max(h, q.quien ? 17 : 0); p.setDrawColor(200); p.setLineWidth(0.2); p.line(MG, H.y - 1.4, MG + AN, H.y - 1.4);
    });
    return sitio;
  }
  const abcDe = x => { const t = x.o.abc ? D.abcCorto(x.o) : null; return t && x.tr ? Abc.transpose(t, x.tr) : t; };
  /* el cuaderno: cabecera del set y sus tunes. Con un set por hoja, primero se encoge sin tocar los cortes de línea y después se meten más compases por línea; si ni así, ocupa dos hojas sin partir ningún tune */
  const TALLAS = [[1, 1], [0.96, 1], [0.92, 1], [0.88, 1], [0.84, 1], [0.8, 1], [0.76, 1], [0.72, 1], [0.84], [0.8], [0.76], [0.72]];
  async function hojaDe(H, q, i, op) {
    const T = q.set.T.filter(x => x.o), kz = Math.max(0.65, Math.min(1.15, op.z)), cab = h => { h.txt((q.num || i + 1) + '. ' + Sets.nomP(q, i), 24 * kz, { f: 'times', e: 'bold' }); h.txt([T.map(x => Partitura.nombre(Sets.tono(x) || '?', false)).join(' > '), dur(Sets.dur(q.set)), q.quien ? 'arranca ' + q.quien : ''].filter(Boolean).join(' · '), 10 * Math.max(0.85, kz), { g: 90 }); if (q.set.nota) h.txt(q.set.nota, 9.5); h.y += 3 * kz; };
    const de = (x, j, z, r) => (h, o) => { if (!j) cab(h); return tune(h, x.o, abcDe(x), Object.assign({}, o, { tipo: 'partitura', z: (o.z || 1) * z, zr: r ? op.z : 0 }), { x: 'x' + x.x, tr: x.tr }); }, toca = T.some((x, j) => j && op.cortes.has(i + '-' + j)), nueva = op.sal !== 'auto'; let t = [1, 0];
    if (op.sal === 'set' && !toca) { if (op.cortes.get(i + '-0') !== false && H.y > SUP + 0.5) H.salta(); for (const z of TALLAS) { const e = new Ensayo(H); for (const [j, x] of T.entries()) await de(x, j, z[0], z[1])(e, op); if (e.y - 5 <= ALTO) { t = z; break; } } }
    let pg = 0; for (const [j, x] of T.entries()) { const n = H.marcas.length; await bloque(H, op, i + '-' + j, x.o.t, de(x, j, t[0], t[1]), j ? op.sal === 'tune' : nueva); if (!j) pg = H.marcas[n].pg; } return pg;
  }
  I.hojaSesion = s => ventana('Print the session', [['lista', 'List', 'The running order with lengths, keys and who starts. Ideal for the floor or the stand.'], ['cuaderno', 'Booklet', 'Contents with page numbers and each set on its own sheet, with the scores.'], ...TS], async (op, av) => {
    const H = new Hoja(s.n + ' · ' + PIE, null, await dirS(s, 'ses')), cu = op.tipo === 'cuaderno'; H.txt(s.n, 26, { f: 'times', e: 'bold' }); H.txt([s.fecha ? UI.fecha(s.fecha) : '', s.lugar, UI.n(s.I.length, 'item', 'items'), dur(Sets.durSes(s)) + ' in total'].filter(Boolean).join(' · '), 10.5, { g: 90 }); H.y += 5;
    if (op.tipo === 'lista' || cu) { if (s.nota) { H.txt(s.nota, 10); H.y += 3; } const sitio = lista(H, s, cu ? Object.assign({}, op, { z: Math.max(0.7, Math.min(1.1, op.z)) }) : op, cu); if (!cu) return H.fin(); const pg = [];
      for (let i = 0; i < s.I.length; i++) { await av(i + 1, s.I.length); const q = s.I[i]; if (!q.set || !q.set.T.some(x => x.o)) continue; if (!pg.length) H.salta(); pg[i] = await hojaDe(H, q, i, op); }
      pg.forEach((n, i) => { H.p.setPage(sitio[i][0]); H.p.setFont('helvetica', 'bold'); H.p.setFontSize(11); H.p.setTextColor(20); H.p.text('p. ' + n, MG + AN, sitio[i][1] + 5, { align: 'right' }); }); return H.fin(); }
    const L = s.I.flatMap((q, i) => q.set ? q.set.T.filter(x => x.o).map((x, j) => ({ x, i, j, num: (q.num || i + 1) + (q.set.T.length > 1 ? (/[a-z]$/.test(q.num || '') ? '-' + (j + 1) : 'abcdefgh'[j]) : '') })) : []); for (let i = 0; i < L.length; i++) { await av(i + 1, L.length); const { x, num, j } = L[i]; await bloque(H, op, L[i].i + '-' + j, x.o.t, (h, q) => tune(h, x.o, abcDe(x), q, { num, x: 'x' + x.x, tr: x.tr }), i && (op.sal === 'tune' || op.sal === 'set' && !j)); } return H.fin();
  }, op => UI.fichero(s.n + ' ' + { partitura: 'scores', chuleta: 'crib sheet', acordes: 'chords', lista: 'list', cuaderno: 'booklet' }[op.tipo]), true);
  I._ = { Hoja, tune, cargar, margen, suelta }; root.Imprimir = I; void esc; void aviso;
})(self);
