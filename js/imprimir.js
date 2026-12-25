/* Impresión: compone un PDF en A4 con partituras, chuletas de primeros compases, rejillas o lista de temas. */
(function (root) {
  'use strict';
  const { $, esc, ic, hoja, aviso, dur } = UI, D = Datos, G = Guardar; const I = {}; let libs = null;
  const guion = u => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = Primero.ver(u); s.onload = ok; s.onerror = () => mal(new Error(u)); document.head.append(s); });
  const cargar = () => libs || (libs = (async () => { await guion('lib/jspdf.umd.min.js'); await guion('lib/svg2pdf.umd.min.js'); })().catch(e => { libs = null; throw e; }));
  /* las fuentes propias del PDF solo cubren el alfabeto latino occidental */
  const lat = s => String(s || '').replace(/♭/g, 'b').replace(/♯/g, '#').replace(/→/g, '>').replace(/×/g, 'x').replace(/[“”]/g, '"').replace(/[’‘]/g, "'").replace(/[^\u0000-\u00ff]/g, c => { const n = c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return /^[\u0000-\u00ff]+$/.test(n) ? n : ''; });
  const MG = 14, AN = 182, ALTO = 283;
  class Hoja {
    constructor(pie, p) { this.p = p || new root.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }); this.y = MG + 4; this.pie = pie; this.p.setTextColor(20); }
    hueco(h) { if (this.y + h > ALTO) this.salta(); } salta() { this.p.addPage(); this.y = MG + 4; }
    txt(t, z, o) { o = o || {}; const p = this.p; p.setFont(o.f || 'helvetica', o.e || 'normal'); p.setFontSize(z); p.setTextColor(o.g || 20); const L = p.splitTextToSize(lat(t), o.w || AN), h = z * 0.3528 * 1.22; for (const l of L) { this.hueco(h); p.text(l, (o.x || MG), this.y + z * 0.3); this.y += h; } }
    titulo(t, sub, min) { this.hueco(min || 44); this.txt(t, 19, { f: 'times', e: 'bold' }); if (sub) this.txt(sub, 9.5, { g: 90 }); this.y += 2; }
    talla(s) { const v = (s.getAttribute('viewBox') || '').split(/\s+/).map(Number); return v.length === 4 ? [v[2], v[3], true] : [+s.getAttribute('width') || s.getBoundingClientRect().width, +s.getAttribute('height') || s.getBoundingClientRect().height, false]; }
    async svg(s, k, x) { const [w, h, vb] = this.talla(s); if (w * k > AN) k = AN / w; this.hueco(h * k); if (!vb) s.setAttribute('viewBox', `0 0 ${w} ${h}`); await this.p.svg(s, { x: x || MG, y: this.y, width: w * k, height: h * k }); this.y += h * k; }
    rejilla(P, latino) {
      const p = this.p, n = 8, cw = (AN - 13) / n, h = 9.5; p.setTextColor(20);
      for (const q of P) { let c = 0; while (c < q.c.length) { const f = q.c.slice(c, c + n); this.hueco(h + 1); const y = this.y; if (!c) { p.setFont('times', 'bold'); p.setFontSize(15); p.text(lat(q.l).slice(0, 7), MG, y + 6.4); if (q.x > 1) { p.setFont('helvetica', 'normal'); p.setFontSize(8); p.text('x' + q.x, MG, y + 9.4); } } p.setDrawColor(60); p.setLineWidth(0.5); p.line(MG + 13, y, MG + 13, y + h); f.forEach((b, i) => { const x = MG + 13 + i * cw; p.setLineWidth(i % 4 === 3 || i === f.length - 1 ? 0.5 : 0.2); p.line(x + cw, y, x + cw, y + h); const t = b.ch.map(a => a.t === '·' ? '.' : lat(Partitura.nombre(a.t, latino))); if (b.sigue !== undefined && b.sigue !== null && b.ch.length) t.unshift('.'); if (!t.length) t.push(b.sigue ? '.' : ''); if (b.v) { p.setFont('helvetica', 'normal'); p.setFontSize(7); p.text(b.v + '.', x + 0.8, y + 2.6); } p.setFont('helvetica', 'bold'); let z = 12; const s = t.join('  '); p.setFontSize(z); while (p.getTextWidth(s) > cw - 2 && z > 6) p.setFontSize(z -= 0.5); p.text(s, x + cw / 2, y + 6.3, { align: 'center' }); }); this.y += h + 1; c += n; } this.y += 1.5; }
    }
    fin(nombre) { const p = this.p, n = p.getNumberOfPages(); for (let i = 1; i <= n; i++) { p.setPage(i); p.setFont('helvetica', 'normal'); p.setFontSize(8); p.setTextColor(110); p.text(lat(this.pie).slice(0, 110), MG, 291); p.text(i + ' / ' + n, MG + AN, 291, { align: 'right' }); } return { blob: p.output('blob'), n, nombre }; }
  }
  /* hoja de ensayo: ocupa lo mismo, pero no dibuja. Sirve para saber si un set cabe en una página */
  class Ensayo extends Hoja {
    constructor(H) { super('', H.p); this.y = H.y; } hueco() { } salta() { }
    txt(t, z, o) { o = o || {}; const p = this.p; p.setFont(o.f || 'helvetica', o.e || 'normal'); p.setFontSize(z); this.y += p.splitTextToSize(lat(t), o.w || AN).length * z * 0.3528 * 1.22; }
    async svg(s, k) { const [w, h] = this.talla(s); this.y += h * Math.min(k, AN / w); }
    rejilla(P) { for (const q of P) this.y += Math.ceil(q.c.length / 8) * 10.5 + 1.5; }
  }
  /* dibuja fuera de la pantalla y pasa cada pentagrama al PDF, para poder cortar la página entre líneas */
  async function musica(H, abc, o) {
    const c = document.createElement('div'); c.style.cssText = 'position:fixed;left:-4000px;top:0;width:900px;color:#111;background:#fff'; document.body.append(c); const k = 0.238 * (o.z || 1), w = AN / k;
    try {
      let t = abc.replace(/^(T|C|S|B|R):.*\n/gm, ''); if (o.sin) t = Abc.stripChords(t); t = o.rec ? Partitura.recorte(t, o.rec).replace(/\[P:[^\]]*\]/g, '') : Abc.reflow(t, { width: o.zr ? AN / 0.238 / o.zr : w, chords: !o.sin });
      if (o.rec) { const z = Abc.splitHeader(t).bodyAt; t = t.slice(0, z) + t.slice(z).replace(/\n/g, ' ') + '\n'; }
      ABCJS.renderAbc(c, t, { staffwidth: w - 3, scale: 1, oneSvgPerLine: true, paddingleft: 1, paddingright: 2, paddingtop: 0, paddingbottom: 0, foregroundColor: '#111', format: { gchordfont: 'Helvetica 15 bold', partsfont: 'Helvetica 14 bold', repeatfont: 'Helvetica 12', annotationfont: 'Helvetica 12', stretchlast: o.rec ? true : 0.55 } });
      if (o.latino && !o.sin) for (const q of c.querySelectorAll('.abcjs-chord tspan, text')) if (Abc.parseChord(q.textContent.trim()) && !q.children.length) q.textContent = lat(Partitura.nombre(q.textContent.trim(), true));
      for (const q of c.querySelectorAll('[font-family]')) q.setAttribute('font-family', q.getAttribute('font-family').replace(/["']/g, '').toLowerCase());
      for (const s of [...c.querySelectorAll('svg')]) await H.svg(s, k); H.y += 2;
    } finally { c.remove(); }
  }
  const sub = (o, k, x) => [D.tipo(o.r), o.m, k ? D.tono(k) : '', o.tp ? 'negra = ' + o.tp : '', o.c, '[' + D.cita(o) + ']', x].filter(Boolean).join(' · ');
  async function tune(H, o, abc, op, x) {
    const R = abc && Abc.parse(abc), k = R ? Abc.keyName(R.key) : o.k, ac = R && R.bars.some(b => b.chords.length);
    H.titulo((x && x.num ? x.num + '. ' : '') + o.t, sub(o, o.k ? k : '', x && x.x), op.tipo === 'chuleta' ? 40 : 48);
    if (op.tipo === 'acordes' || !o.abc) { if (o.g) H.rejilla(App.rejFicha(o.g), op.latino); else if (ac) H.rejilla(Acordes.partes(R), op.latino); else H.txt((o.n || []).join(' ') || 'Sin acordes en la fuente.', 10, { g: 60 }); }
    else await musica(H, abc, { z: op.z, zr: op.zr, sin: op.sin, latino: op.latino, rec: op.tipo === 'chuleta' ? 4 : 0 });
    if (op.tipo !== 'chuleta' && o.w && o.w.length) H.txt(o.w.map(([n, d, e]) => `Compás ${n}: suma ${d} corcheas de ${e}, como en ${o.b === 'll' ? 'el PDF' : 'el libro'}.`).join(' '), 8, { g: 110 }); H.y += 3;
  }
  function ventana(tit, tipos, hacer, nombre) {
    const op = I.op || (I.op = { z: 1, sin: false }); if (!tipos.some(t => t[0] === op.tipo)) op.tipo = tipos[0][0]; let listo = null;
    const d = hoja(tit, `<div class="chips w">${tipos.map(([k, t]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="${op.tipo === k}">${t}</button>`).join('')}</div><p class="nota" id="ixp"></p><label class="c">Tamaño<select id="iz"><option value="1">Normal</option><option value="1.25"${op.z === 1.25 ? ' selected' : ''}>Grande</option><option value="0.82"${op.z === 0.82 ? ' selected' : ''}>Pequeño, más música por página</option></select></label><label class="chk"><input type="checkbox" id="isin"${op.sin ? ' checked' : ''}> Sin acordes en la partitura</label><div class="fila-b"><button type="button" class="b p" id="iya">${ic('impresora')}Crear PDF</button></div><div id="iest" role="status"></div><p class="nota">Se descarga un PDF en A4. Para imprimirlo, ábrelo y usa la opción de imprimir del móvil o del ordenador.</p>`);
    const ex = () => { $('#ixp', d).textContent = (tipos.find(t => t[0] === op.tipo) || [])[2] || ''; }; ex(); let para = false; d.addEventListener('close', () => { para = true; });
    d.addEventListener('click', async e => {
      const c = e.target.closest('[data-k]'); if (c) { op.tipo = c.dataset.k; for (const x of d.querySelectorAll('[data-k]')) x.setAttribute('aria-pressed', x === c); ex(); listo = null; $('#iest', d).textContent = ''; }
      if (e.target.closest('#iotra') && listo) UI.baja(listo.nombre, listo.blob);
      if (e.target.closest('#iya')) {
        const b = $('#iya', d), s = $('#iest', d); if (b.disabled) return; b.disabled = true; s.innerHTML = '<div class="lin"><i></i></div><p class="nota">Preparando…</p>';
        try { await cargar(); await document.fonts.ready; listo = await hacer(Object.assign({}, op, { latino: !!G.prefs.latino }), async (n, t) => { const l = $('.lin i', s); if (l) l.style.width = n / t * 100 + '%'; const p = $('p', s); if (p) p.textContent = `Componiendo ${n} de ${t}…`; await new Promise(r => setTimeout(r)); if (para) throw new Error('cancelado'); }); listo.nombre = nombre(op) + '.pdf'; const ok = await UI.baja(listo.nombre, listo.blob); s.innerHTML = `<p class="nota">${ok ? 'Hecho' : 'El PDF está preparado'}: ${UI.n(listo.n, 'página', 'páginas')}.</p><button type="button" class="b" id="iotra">${ok ? 'Descargar otra vez' : 'Descargar'}</button>`; }
        catch (err) { if (!para) s.innerHTML = `<p class="nota">${/jspdf|svg2pdf/.test(err.message) ? 'No se han podido cargar las herramientas de PDF. Comprueba la conexión.' : 'No se ha podido componer el PDF.'}</p>`; if (!para) console.error(err); } b.disabled = false;
      }
    }); d.addEventListener('change', e => { if (e.target.id === 'iz') op.z = +e.target.value; if (e.target.id === 'isin') op.sin = e.target.checked; });
  }
  const PIE = 'Atril de música celta · ' + new Date().toLocaleDateString('es-ES');
  I.hojaTune = (o, tr) => ventana('Imprimir', [['partitura', 'Partitura', 'Toda la melodía, con sus acordes si los tiene.'], ['acordes', 'Solo acordes', 'La rejilla por partes, para acompañar.']], async op => { const H = new Hoja(o.t + ' [' + D.cita(o) + '] · ' + PIE); let t = D.abcCorto(o); if (tr) t = Abc.transpose(t, tr); await tune(H, o, t, op); return H.fin(); }, op => UI.fichero(o.t + (op.tipo === 'acordes' ? ' acordes' : '')));
  const TS = [['partitura', 'Partituras', 'Cada tune completo.'], ['chuleta', 'Chuleta', 'Los cuatro primeros compases de cada tune, para recordar cómo empieza.'], ['acordes', 'Acordes', 'Rejillas por partes, para acompañar.']];
  I.hojaSet = s => ventana('Imprimir el set', TS, async (op, av) => { const H = new Hoja(s.n + ' · ' + PIE); H.txt(s.n, 24, { f: 'times', e: 'bold' }); H.txt(Sets.tipo(s) + ' · ' + s.T.map(x => Partitura.nombre(Sets.tono(x), false)).join(' > ') + ' · ' + dur(Sets.dur(s)) + (s.cita ? ' · [' + s.cita + ']' : ''), 10, { g: 90 }); H.y += 4; if (s.nota) { H.txt(s.nota, 10); H.y += 3; } const L = s.T.filter(x => x.o); for (let i = 0; i < L.length; i++) { await av(i + 1, L.length); const x = L[i]; await tune(H, x.o, abcDe(x), op, { num: i + 1, x: 'x' + x.x }); } return H.fin(); }, op => UI.fichero(s.n + ' ' + op.tipo));
  /* el orden de la sesión; devuelve dónde ha quedado cada número, para apuntar después su página */
  function lista(H, s, op, cuad) {
    const p = H.p, sitio = []; let ac = 0;
    s.I.forEach((q, i) => {
      const d = Sets.durP(q), T = q.set ? q.set.T.filter(x => x.o) : [], l2 = T.map(x => x.o.t + (Sets.tono(x) ? ' (' + Partitura.nombre(Sets.tono(x), false) + ')' : '')).join(', ');
      p.setFont('helvetica', 'normal'); p.setFontSize(10.5 * op.z); const L = p.splitTextToSize(lat(l2), AN - 38), h = (7 + L.length * 4.6) * op.z + 3; H.hueco(h); const y = H.y; sitio.push([p.getNumberOfPages(), y]);
      p.setTextColor(20); p.setFont('times', 'bold'); p.setFontSize(19 * op.z); p.text(lat(String(q.num || i + 1)), MG, y + 6 * op.z); p.setFontSize(15 * op.z); p.text(lat(q.set ? Sets.nomP(q, i) : q.txt).slice(0, 62), MG + 14, y + 5.6 * op.z);
      p.setFont('helvetica', 'normal'); p.setFontSize(10.5 * op.z); L.forEach((t, j) => p.text(t, MG + 14, y + (10.6 + j * 4.6) * op.z)); p.setFontSize(9.5); p.setTextColor(90);
      const R = cuad ? ['', d ? dur(d) : ''] : [d ? dur(d) : 's/d', dur(ac)]; R.forEach((x, j) => { if (x) p.text(x, MG + AN, y + 5 + j * 4.4, { align: 'right' }); }); if (q.quien) p.text(lat('Arranca: ' + q.quien), MG + AN, y + 13.8, { align: 'right' });
      ac += d + s.pausa; H.y += Math.max(h, q.quien ? 17 : 0); p.setDrawColor(200); p.setLineWidth(0.2); p.line(MG, H.y - 1.4, MG + AN, H.y - 1.4);
    });
    return sitio;
  }
  const abcDe = x => { const t = x.o.abc ? D.abcCorto(x.o) : null; return t && x.tr ? Abc.transpose(t, x.tr) : t; };
  /* un set por hoja. Si no cabe, primero se encoge sin tocar los cortes de línea y después se meten más compases por línea; si ni así, ocupa dos hojas */
  const TALLAS = [[1, 1], [0.96, 1], [0.92, 1], [0.88, 1], [0.84, 1], [0.8, 1], [0.76, 1], [0.72, 1], [0.84], [0.8], [0.76], [0.72]];
  async function hojaDe(H, q, i, op) {
    const T = q.set.T.filter(x => x.o), monta = async (h, [z, r]) => {
      h.txt((q.num || i + 1) + '. ' + Sets.nomP(q, i), 24, { f: 'times', e: 'bold' }); h.txt([T.map(x => Partitura.nombre(Sets.tono(x) || '?', false)).join(' > '), dur(Sets.dur(q.set)), q.quien ? 'arranca ' + q.quien : ''].filter(Boolean).join(' · '), 10, { g: 90 }); if (q.set.nota) h.txt(q.set.nota, 9.5); h.y += 3;
      for (const x of T) await tune(h, x.o, abcDe(x), Object.assign({}, op, { tipo: 'partitura', z: z * op.z, zr: r ? op.z : 0 }), { x: 'x' + x.x });
    };
    for (const z of TALLAS) { const e = new Ensayo(H); await monta(e, z); if (e.y - 5 <= ALTO) { await monta(H, z); return z; } }
    await monta(H, TALLAS[0]); return null;
  }
  I.hojaSesion = s => ventana('Imprimir la sesión', [['lista', 'Lista', 'El orden con duraciones, tonalidades y quién arranca. Ideal para el suelo o el atril.'], ['cuaderno', 'Cuaderno', 'Índice con páginas y cada set en su hoja, con las partituras.'], ...TS], async (op, av) => {
    const H = new Hoja(s.n + ' · ' + PIE), cu = op.tipo === 'cuaderno'; H.txt(s.n, 26, { f: 'times', e: 'bold' }); H.txt([s.fecha ? UI.fecha(s.fecha) : '', s.lugar, UI.n(s.I.length, 'número', 'números'), dur(Sets.durSes(s)) + ' en total'].filter(Boolean).join(' · '), 10.5, { g: 90 }); H.y += 5;
    if (op.tipo === 'lista' || cu) { if (s.nota) { H.txt(s.nota, 10); H.y += 3; } const sitio = lista(H, s, cu ? Object.assign({}, op, { z: 1 }) : op, cu); if (!cu) return H.fin(); const pg = [];
      for (let i = 0; i < s.I.length; i++) { await av(i + 1, s.I.length); const q = s.I[i]; if (!q.set || !q.set.T.some(x => x.o)) continue; H.salta(); pg[i] = H.p.getNumberOfPages(); await hojaDe(H, q, i, op); }
      pg.forEach((n, i) => { H.p.setPage(sitio[i][0]); H.p.setFont('helvetica', 'bold'); H.p.setFontSize(11); H.p.setTextColor(20); H.p.text('p. ' + n, MG + AN, sitio[i][1] + 5, { align: 'right' }); }); return H.fin(); }
    const L = s.I.flatMap((q, i) => q.set ? q.set.T.filter(x => x.o).map((x, j) => ({ x, num: (q.num || i + 1) + (q.set.T.length > 1 ? (/[a-z]$/.test(q.num || '') ? '-' + (j + 1) : 'abcdefgh'[j]) : '') })) : []); for (let i = 0; i < L.length; i++) { await av(i + 1, L.length); const { x, num } = L[i]; await tune(H, x.o, abcDe(x), op, { num, x: 'x' + x.x }); } return H.fin();
  }, op => UI.fichero(s.n + ' ' + op.tipo));
  I._ = { Hoja, tune, cargar }; root.Imprimir = I; void esc; void aviso;
})(self);
