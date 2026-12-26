/* ABC → MusicXML 4.0 de una voz, con acordes, repeticiones, casillas, ligaduras, tresillos y notas de adorno.
   Para MuseScore, Sibelius, Finale, Dorico o cualquier programa que lo lea. */
(function (root) {
  'use strict';
  const Abc = root.Abc || require('./abc.js'), X = {}, DIV = 120; /* partes por negra */
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TIPO = [[16, 'breve'], [8, 'whole'], [4, 'half'], [2, 'quarter'], [1, 'eighth'], [0.5, '16th'], [0.25, '32nd'], [0.125, '64th']];
  const ig = (a, b) => Math.abs(a - b) < 1e-3;
  /* duración en corcheas → [figura, puntillos, notas reales, notas normales] */
  function figura(d) {
    for (const [r, n] of [[1, 1], [3, 2], [2, 3], [4, 3], [5, 4], [5, 2], [6, 4], [7, 4], [7, 8]]) for (const [b, t] of TIPO) for (const [k, p] of [[1, 0], [1.5, 1], [1.75, 2]]) if (ig(d * r / n, b * k)) return [t, p, r, n];
    return ['eighth', 0, 1, 1];
  }
  const GRADO = { '': 'major', m: 'minor', 7: 'dominant', m7: 'minor-seventh', maj7: 'major-seventh', dim: 'diminished', aug: 'augmented', '+': 'augmented', sus4: 'suspended-fourth', sus: 'suspended-fourth', sus2: 'suspended-second', 6: 'major-sixth', m6: 'minor-sixth', 5: 'power', 9: 'dominant-ninth', m9: 'minor-ninth', dim7: 'diminished-seventh' };
  function acorde(t) {
    const m = /^\(?([A-G])([#b♯♭]?)([^/()]*)(?:\/([A-G])([#b♯♭]?))?/.exec(t); if (!m) return `<direction placement="above"><direction-type><words>${esc(t)}</words></direction-type></direction>`;
    const al = a => a === '#' || a === '♯' ? 1 : a === 'b' || a === '♭' ? -1 : 0, q = m[3].replace(/^min/, 'm').replace(/^M7$/, 'maj7').replace(/^add9$/, ''), g = GRADO[q];
    return `<harmony><root><root-step>${m[1]}</root-step>${al(m[2]) ? `<root-alter>${al(m[2])}</root-alter>` : ''}</root><kind text="${esc(m[3])}">${g || 'other'}</kind>${m[4] ? `<bass><bass-step>${m[4]}</bass-step>${al(m[5]) ? `<bass-alter>${al(m[5])}</bass-alter>` : ''}</bass>` : ''}</harmony>`;
  }
  const altura = (p, nm) => { for (const k in nm) { const l = k[0], o = +k.slice(1); if (12 * (o + 1) + Abc.NAT[l] + nm[k] === p) return [l, nm[k], o]; } const N = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'][p % 12]; return [N[0], N[1] === '#' ? 1 : N[1] === 'b' ? -1 : 0, Math.floor(p / 12) - 1]; };
  const tono = p => `<pitch><step>${p[0]}</step>${p[1] ? `<alter>${p[1]}</alter>` : ''}<octave>${p[2]}</octave></pitch>`;
  const MODO = { '': 'major', maj: 'major', m: 'minor', dor: 'dorian', mix: 'mixolydian', phr: 'phrygian', lyd: 'lydian', loc: 'locrian' };
  X.haz = function (abc, op) {
    op = op || {}; const R = Abc.parse(abc), S = []; let k0 = null, m0 = null, liga = {}, ab = null, no = 0, ns = 0, gui = false;
    /* letra: una sílaba por nota; el guion une con la siguiente y «_» alarga */
    const verso = () => { const t = op.sy && op.sy[ns++], sig = op.sy && op.sy[ns]; if (!t || t === '*' || t === '_') return ''; const h = /-$/.test(t), q = h ? (gui ? 'middle' : 'begin') : gui ? 'end' : 'single'; gui = h; return `<lyric number="1"><syllabic>${q}</syllabic><text>${esc(t.replace(/-$/, '').replace(/\u2011/g, '-').replace(/-$/, ''))}</text>${!h && sig === '_' ? '<extend/>' : ''}</lyric>`; };
    const ini = s => /\|:|::|:\|:|\[:/.test(s || ''), fin = s => /:\||::/.test(s || '');
    R.bars.forEach((b, i) => {
      const sig = R.bars[i + 1], lleno = Abc.meterLen(b.meter) || b.d, corto = b.d < lleno - 1e-6, izq = ini(b.left), der = fin(b.right), v = b.volta && b.volta.length ? b.volta.join(', ') : null;
      if (!(corto && (i === 0 || !no))) no++; let s = `<measure number="${corto && i === 0 ? 0 : no || i + 1}"${corto ? ' implicit="yes"' : ''}>`;
      if (izq || v) { s += `<barline location="left">${izq ? '<bar-style>heavy-light</bar-style>' : ''}${v ? `<ending number="${v}" type="start"/>` : ''}${izq ? '<repeat direction="forward"/>' : ''}</barline>`; if (v) ab = v; }
      const k = b.key.sig + b.key.mode, mt = b.meter; if (i === 0 || k !== k0 || mt !== m0) { const z = /^(\d+)\/(\d+)$/.exec(mt === 'C' ? '4/4' : mt === 'C|' ? '2/2' : mt); s += `<attributes>${i ? '' : `<divisions>${DIV}</divisions>`}${k !== k0 ? `<key><fifths>${b.key.sig}</fifths><mode>${MODO[b.key.mode] || 'major'}</mode></key>` : ''}${mt !== m0 && z ? `<time${mt === 'C' ? ' symbol="common"' : mt === 'C|' ? ' symbol="cut"' : ''}><beats>${z[1]}</beats><beat-type>${z[2]}</beat-type></time>` : ''}${i ? '' : '<clef><sign>G</sign><line>2</line></clef>'}</attributes>`; k0 = k; m0 = mt; }
      if (i === 0 && op.bpm) { const t3 = Abc.beatLen(R.meter) === 3; s += `<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit>${t3 ? '<beat-unit-dot/>' : ''}<per-minute>${Math.round(op.bpm)}</per-minute></metronome></direction-type><sound tempo="${+(op.bpm * (t3 ? 1.5 : 1)).toFixed(2)}"/></direction>`; }
      if (b.part) s += `<direction placement="above"><direction-type><rehearsal>${esc(b.part)}</rehearsal></direction-type></direction>`;
      const nue = {}; let gr = 0;
      for (let j = b.n0; j < b.n1; j++) {
        const e = R.ev[j], [t, pt, r, n] = figura(e.d), du = Math.round(e.d * DIV / 2), ant = R.ev[j - 1], pos = R.ev[j + 1];
        for (const c of b.chords) if (c.e === j && !c.alt) s += acorde(c.t);
        if (e.grace) for (const g of e.grace) s += `<note><grace slash="yes"/>${tono(altura(g, {}))}<voice>1</voice><type>eighth</type></note>`;
        const tresAnt = ant && j > b.n0 && figura(ant.d)[2] === r && figura(ant.d)[3] === n, dentro = r !== 1; if (dentro) { if (!tresAnt || gr >= r * 1) { gr = 0; } gr += e.d * r / n / (TIPO.find(x => x[1] === t) || [1])[0]; }
        const abre = dentro && ig(gr, e.d * r / n / (TIPO.find(x => x[1] === t) || [1])[0]), tresPos = pos && j + 1 < b.n1 && figura(pos.d)[2] === r && figura(pos.d)[3] === n, cierra = dentro && (gr >= r - 1e-3 || !tresPos);
        const fg = `<voice>1</voice><type>${t}</type>${'<dot/>'.repeat(pt)}${r !== 1 ? `<time-modification><actual-notes>${r}</actual-notes><normal-notes>${n}</normal-notes></time-modification>` : ''}`;
        if (e.rest) { s += `<note><rest/><duration>${du}</duration>${fg}${dentro && (abre || cierra) ? `<notations>${abre ? '<tuplet type="start" bracket="no"/>' : ''}${cierra ? '<tuplet type="stop"/>' : ''}</notations>` : ''}</note>`; liga = {}; if (cierra) gr = 0; continue; }
        const ly = verso();
        e.p.slice().sort((x, y) => x - y).forEach((p, q) => {
          const paró = liga[p], sale = e.tie, no2 = []; if (paró) no2.push('<tied type="stop"/>'); if (sale) no2.push('<tied type="start"/>'); if (!q && abre) no2.push('<tuplet type="start" bracket="no"/>'); if (!q && cierra) no2.push('<tuplet type="stop"/>');
          if (!q && /~|roll/.test(e.deco || '')) no2.push('<ornaments><turn/></ornaments>'); if (!q && /T|trill/.test(e.deco || '')) no2.push('<ornaments><trill-mark/></ornaments>'); if (!q && /H|fermata/.test(e.deco || '')) no2.push('<fermata/>');
          s += `<note>${q ? '<chord/>' : ''}${tono(altura(p, e.nm))}<duration>${du}</duration>${paró ? '<tie type="stop"/>' : ''}${sale ? '<tie type="start"/>' : ''}${fg}${no2.length ? `<notations>${no2.join('')}</notations>` : ''}${q ? '' : ly}</note>`; });
        const L = {}; if (e.tie) for (const p of e.p) L[p] = 1; liga = L; if (cierra) gr = 0;
      }
      void nue; const cv = ab && (der || !sig || (sig.volta && sig.volta.length) || /\|\||\|\]/.test(b.right) || ini(sig.left));
      if (der || cv || !sig || /\|\||\|\]/.test(b.right)) { s += `<barline location="right"><bar-style>${der || !sig || /\|\]/.test(b.right) ? 'light-heavy' : 'light-light'}</bar-style>${cv ? `<ending number="${ab}" type="${der ? 'stop' : 'discontinue'}"/>` : ''}${der ? '<repeat direction="backward"/>' : ''}</barline>`; if (cv) ab = null; }
      S.push(s + '</measure>');
    });
    return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="4.0"><work><work-title>${esc(op.t)}</work-title></work><identification>${op.c ? `<creator type="composer">${esc(op.c)}</creator>` : ''}${op.cred ? `<rights>${esc(op.cred)}</rights>` : ''}<encoding><software>Atril de música celta</software></encoding>${op.src ? `<source>${esc(op.src)}</source>` : ''}</identification><part-list><score-part id="P1"><part-name>${esc(op.voz || 'Melodía')}</part-name></score-part></part-list><part id="P1">
${S.join('\n')}
</part></score-partwise>
`;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.Mxl = X;
})(typeof self !== 'undefined' ? self : this);
