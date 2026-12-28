/* Digitaciones dibujadas: whistle en D, gaita irlandesa, zanfona, arpa, violín, acordeón B/C, concertina anglo C/G, guitarra y bouzouki.
   Todas parten del número MIDI de la nota escrita. */
(function (root) {
  'use strict';
  const X = {}, NOM = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  X.nombre = p => NOM[((p % 12) + 12) % 12];
  X.INST = { whistle: 'Whistle en D', fiddle: 'Violín', accordion: 'Acordeón B/C', concertina: 'Concertina C/G', mandolina: 'Mandolina irlandesa o banjo tenor GDAE', bouzouki: 'Bouzouki GDAD', harp: 'Arpa irlandesa de palancas', pipes: 'Gaita irlandesa en D', hurdy: 'Zanfona en G y C' };
  /* x tapado, o abierto, h medio agujero; de arriba abajo */
  const W = { 62: 'xxxxxx', 63: 'xxxxxh', 64: 'xxxxxo', 65: 'xxxxho', 66: 'xxxxoo', 67: 'xxxooo', 68: 'xxhooo', 69: 'xxoooo', 70: 'xhoooo', 71: 'xooooo', 72: 'oxxooo', 73: 'oooooo', 74: 'oxxxxx', 75: 'xxxxxh', 76: 'xxxxxo', 77: 'xxxxho', 78: 'xxxxoo', 79: 'xxxooo', 80: 'xxhooo', 81: 'xxoooo', 82: 'xhoooo', 83: 'xooooo', 84: 'oxxxoo', 85: 'oooooo', 86: 'oxxxxx' };
  /* chanter de la gaita irlandesa en D, digitación cerrada: pulgar, tres agujeros de la mano de arriba, cuatro de la de abajo y el extremo (x sobre la rodilla, o levantado); después, la llave.
     Las notas naturales y Eb salen de la tabla de Eoin McAuley en The Woodwind Fingering Guide; las llaves y las tres más agudas, de la lámina de Crowley (1936) */
  const G = { 62: 'xxxxxxxxo', 63: 'xxxxxxxox', 64: 'xxxxxxoox', 65: 'xxxxxxooxF', 66: 'xxxxxoxxx', 67: 'xxxxooxxx', 68: 'xxxxooxxxG♯', 69: 'xxxoxxxxx', 70: 'xxxoxxxxxB♭', 71: 'xxooxxxxx', 72: 'xoxxxoxxx', 73: 'xoxxxxxxx', 74: 'oxxxxxxxx' };
  for (let p = 75; p <= 83; p++) G[p] = G[p - 12]; Object.assign(G, { 84: 'xxoxoooox' + 'C', 85: 'xoxxoxxxx', 86: 'xoxxxoooo' });
  X.gaita = p => { const g = G[p]; return g ? { pul: g[0], h: g.slice(1, 8), rod: g[8], ll: g.slice(9) } : null; };
  /* notas que piden más aire o más presión: la segunda octava */
  X.sube = (inst, p) => inst === 'whistle' ? p >= 74 : inst === 'pipes' && p >= 75;
  /* [empujar, tirar] de cada botón, de grave a agudo */
  const FILA = [[55, 59], [60, 62], [64, 65], [67, 69], [72, 71], [76, 74], [79, 77], [84, 81], [88, 83], [91, 86]];
  const ACO = [...FILA.map(([a, b], i) => ({ f: 'B', i: i + 1, e: a - 1, t: b - 1, x: 24 + i * 34, y: 30 })), ...FILA.map(([a, b], i) => ({ f: 'C', i: i + 1, e: a, t: b, x: 41 + i * 34, y: 84 }))];
  /* anglo de 30 botones, disposición Wheatstone/Lachenal en C/G: tres filas por mano */
  const CON = []; const con = (m, y, f, L) => L.forEach(([e, t], i) => CON.push({ m, f, i: i + 1, e, t, x: (m === 'izquierda' ? 22 : 214) + i * 35 + (y === 1 ? 0 : 0), y: 28 + y * 48 + Math.abs(i - 2) * (m === 'izquierda' ? 3 : 3) }));
  con('izquierda', 0, 'de arriba', [[52, 53], [57, 58], [61, 63], [69, 67], [68, 70]]); con('izquierda', 1, 'de C', [[48, 55], [55, 59], [60, 62], [64, 65], [67, 69]]); con('izquierda', 2, 'de G', [[59, 57], [62, 66], [67, 69], [71, 72], [74, 76]]);
  con('derecha', 0, 'de arriba', [[73, 75], [81, 79], [80, 82], [85, 87], [93, 89]]); con('derecha', 1, 'de C', [[72, 71], [76, 74], [79, 77], [84, 81], [88, 83]]); con('derecha', 2, 'de G', [[79, 78], [83, 81], [86, 84], [91, 88], [95, 90]]);
  /* la opción habitual en música irlandesa cuando una nota está en varios botones: mano, fila, botón, e empujar o t tirar */
  const CPREF = { 62: 'izquierda de C 3 t', 64: 'izquierda de C 4 e', 65: 'izquierda de C 4 t', 66: 'izquierda de G 2 t', 67: 'izquierda de C 5 e', 69: 'izquierda de C 5 t', 71: 'derecha de C 1 t', 72: 'izquierda de G 4 t', 73: 'derecha de arriba 1 e', 74: 'derecha de C 2 t', 76: 'derecha de C 2 e', 77: 'derecha de C 3 t', 78: 'derecha de G 1 t', 79: 'derecha de G 1 e', 81: 'derecha de C 4 t', 83: 'derecha de C 5 t', 55: 'izquierda de C 2 e', 57: 'izquierda de G 1 t', 59: 'izquierda de G 1 e', 60: 'izquierda de C 3 e' };
  const APREF = { 0: 'C', 2: 'C', 4: 'C', 5: 'C', 7: 'C', 9: 'C', 11: 'C' };
  const op = (L, p) => L.flatMap(b => [b.e === p ? { b, d: 'e' } : null, b.t === p ? { b, d: 't' } : null]).filter(Boolean);
  X.opciones = function (inst, p) {
    if (inst === 'accordion') { const O = op(ACO, p); return O.sort((a, b) => (b.b.f === APREF[p % 12]) - (a.b.f === APREF[p % 12])); }
    if (inst === 'concertina') { const O = op(CON, p), k = CPREF[p]; return O.sort((a, b) => (nomC(b) === k) - (nomC(a) === k)); }
    return [];
  };
  const nomC = o => o.b.m + ' ' + o.b.f + ' ' + o.b.i + ' ' + o.d;
  const CUER = { fiddle: [[55, 'G'], [62, 'D'], [69, 'A'], [76, 'E']], mandolina: [[55, 'G'], [62, 'D'], [69, 'A'], [76, 'E']], bouzouki: [[55, 'G'], [62, 'D'], [69, 'A'], [74, 'D']], estandar: [[40, 'E'], [45, 'A'], [50, 'D'], [55, 'G'], [59, 'B'], [64, 'E']], dropd: [[38, 'D'], [45, 'A'], [50, 'D'], [55, 'G'], [59, 'B'], [64, 'E']], dadgad: [[38, 'D'], [45, 'A'], [50, 'D'], [55, 'G'], [57, 'A'], [62, 'D']] };
  X.CUER = CUER; const DEDO = [0, 1, 1, 2, 2, 3, 3, 4, 4];
  X.cuerda = function (inst, p) { const C = CUER[inst]; let i = C.length - 1; while (i > 0 && C[i][0] > p) i--; return C[i][0] <= p && p - C[i][0] <= 12 ? { c: i, s: p - C[i][0], n: C[i][1] } : null; };
  /* arpa de palancas de 34 cuerdas, C2 a A6, afinada en C: cada cuerda da su nota natural y, con la palanca subida, medio tono más. C rojas, F azules */
  const NAT = [0, 2, 4, 5, 7, 9, 11], ARPA = []; for (let p = 36; p <= 93; p++) if (NAT.includes(p % 12)) ARPA.push(p);
  X.arpa = p => { if (ARPA.includes(p)) return { b: p, pal: false }; return ARPA.includes(p - 1) ? { b: p - 1, pal: true } : null; };
  /* zanfona con las cantantes en G: 24 teclas, un semitono cada una; las naturales abajo y las alteradas arriba. La cantante grave al aire es G3; por encima de G5 sigue la aguda, G4, con las mismas teclas */
  const TEC = [...Array(24)].map((_, i) => { const p = 56 + i; return { n: i + 1, p, ab: NAT.includes(p % 12) }; }); for (const f of [true, false]) TEC.filter(t => t.ab === f).forEach((t, i) => { t.i = i + 1; });
  X.tecla = p => { if (p < 55 || p > 91) return null; const al = p > 79, n = p - (al ? 67 : 55); return { n, al, t: n ? TEC[n - 1] : null }; };
  /* en palabras */
  X.texto = function (inst, p) {
    if (inst === 'whistle') { const w = W[p]; if (!w) return 'fuera del whistle en D'; return w.replace(/h/g, '½') + (p >= 74 ? ', más aire' : ''); }
    if (inst === 'pipes') { const g = X.gaita(p); if (!g) return 'fuera del chanter'; return (g.pul === 'x' ? '' : 'pulgar abierto, ') + g.h.slice(0, 3) + ' ' + g.h.slice(3) + (g.ll ? ', llave de ' + g.ll : '') + (g.rod === 'x' ? '' : ', fuera de la rodilla') + (p >= 75 ? ', más presión' : ''); }
    if (inst === 'hurdy') { const k = X.tecla(p); if (!k) return 'fuera del teclado'; return (k.t ? (k.t.ab ? 'teclas de abajo, la ' : 'teclas de arriba, la ') + k.t.i : 'cuerda al aire') + (k.al ? ', cantante aguda' : ''); }
    if (inst === 'harp') { const a = X.arpa(p); if (!a) return 'fuera del arpa'; const q = 'cuerda de ' + X.nombre(a.b), col = a.b % 12 === 0 ? ', roja' : a.b % 12 === 5 ? ', azul' : ''; return q + col + (a.pal ? ', palanca subida' : ''); }
    if (inst === 'fiddle') { const q = X.cuerda(inst, p); if (!q || q.s > 8) return q ? 'cuerda de ' + q.n + ', cambia de posición' : 'fuera del violín'; return 'cuerda de ' + q.n + ', ' + (q.s ? 'dedo ' + DEDO[q.s] + (q.s === 1 || q.s === 3 ? ' bajo' : q.s === 6 ? ' alto' : '') : 'al aire'); }
    if (inst === 'accordion' || inst === 'concertina') { const o = X.opciones(inst, p)[0]; if (!o) return 'no está en este instrumento'; return (inst === 'accordion' ? 'fila de ' + o.b.f + ', botón ' + o.b.i : 'mano ' + o.b.m + ', fila ' + o.b.f + ', botón ' + o.b.i) + ', ' + (o.d === 'e' ? 'empujar' : 'tirar'); }
    const q = X.cuerda(inst, p); return q ? 'cuerda de ' + q.n + ', ' + (q.s ? 'traste ' + q.s + (inst === 'mandolina' && q.s < 8 ? ', dedo ' + Math.ceil(q.s / 2) : '') : 'al aire') : 'fuera del mástil';
  };
  X.tiene = (inst, p) => inst === 'whistle' ? !!W[p] : inst === 'pipes' ? !!G[p] : inst === 'hurdy' ? !!X.tecla(p) : inst === 'harp' ? !!X.arpa(p) : inst === 'accordion' || inst === 'concertina' ? !!X.opciones(inst, p).length : (q => !!q && (inst !== 'fiddle' || q.s <= 8))(X.cuerda(inst, p));

  const ag = (x, y, r, c) => c === 'x' ? `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>` : c === 'h' ? `<circle cx="${x}" cy="${y}" r="${r}" class="hu"/><path d="M${x} ${y - r}a${r} ${r} 0 0 0 0 ${2 * r}z" fill="currentColor"/>` : `<circle cx="${x}" cy="${y}" r="${r}" class="hu"/>`;
  /* cuerdas del arpa: a la izquierda las graves; el punto de arriba es la palanca */
  function arpa(L, op) {
    const a = op.p ? X.arpa(op.p) : null, m = op.mini, dx = m ? 13 : 352 / L.length, W2 = m ? 14 + (L.length - 1) * dx : 372, al = m ? 122 : 168, x = i => m ? 7 + i * dx : 10 + (i + 0.5) * dx, y0 = i => 16 + (m ? 0 : i * 1.1), y1 = i => al - 22 - (m ? 0 : i * 2.2);
    return `<svg viewBox="0 0 ${W2} ${al}" class="dg ar${m ? '' : ' pl'}" ${m ? 'aria-hidden="true"' : `role="img" aria-label="${op.p ? esc(X.texto('harp', op.p)) : 'Cuerdas del arpa'}"`}>${L.map((p, i) => { const on = a && a.b === p, c = p % 12 === 0 ? 'cC' : p % 12 === 5 ? 'cF' : ''; return `<g class="${c}${on ? ' son' : ''}"><path d="M${x(i)} ${y0(i)}V${y1(i)}" class="cda"/>${on && a.pal ? `<path d="M${x(i) - 4.500} ${y0(i) + 3}h9" class="pal"/>` : ''}${on ? `<circle cx="${x(i)}" cy="${(y0(i) + y1(i)) / 2}" r="${m ? 5.500 : 7}" class="pun"/>` : ''}${m && !on ? '' : `<text x="${x(i)}" y="${y1(i) + 14}" class="nb">${X.nombre(p)}</text>`}${m ? '' : `<path d="M${x(i) - dx / 2} 0h${dx}v${al}h${-dx}z" class="zo" data-p="${p}"/>`}</g>`; }).join('')}</svg>`;
  }
  /* el chanter: el agujero del pulgar va aparte, porque está detrás, y la barra del final es la rodilla */
  function chanter(p, m) {
    const g = p ? X.gaita(p) : null, h = g ? g.h : 'ooooooo', tap = !g || g.rod === 'x', ll = g && g.ll;
    if (m) { const y = i => 34 + i * 17 + (i > 2 ? 7 : 0); return `<svg viewBox="0 0 54 172" class="dg" aria-hidden="true"><path d="M20 4h14l3 148H17z" class="cu"/>${ag(9, 20, 6, g ? g.pul : 'o')}${[...h].map((c, i) => ag(27, y(i), 6.500, c)).join('')}${ll ? `<path d="M40 ${y(2) + 6}h12v12h-12z" class="llv"/>` : ''}<path d="M10 ${tap ? 155 : 165}h34" class="rod${tap ? '' : ' le'}"/>${p >= 75 ? '<text x="46" y="24" class="mas2">+</text>' : ''}</svg>`; }
    const x = i => 104 + i * 31 + (i > 2 ? 14 : 0); return `<svg viewBox="0 0 372 84" class="dg pl" role="img" aria-label="${g ? esc(X.texto('pipes', p)) : 'Chanter de la gaita'}"><path d="M6 27h26v16H6z" class="cb"/><path d="M32 23l302-5v34l-302-5z" class="cu"/>${ag(62, 35, 8.500, g ? g.pul : 'o')}<circle cx="62" cy="35" r="12" class="det"/>${[...h].map((c, i) => ag(x(i), 35, 10, c)).join('')}${ll ? `<path d="M${x(2) + 15} 4h16v11h-16z" class="llv"/><text x="${x(2) + 38}" y="14" class="et ini">llave de ${ll}</text>` : ''}<path d="M${tap ? 339 : 354} 12v46" class="rod${tap ? '' : ' le'}"/><text x="62" y="72" class="et">pulgar</text><text x="135" y="72" class="et">arriba</text><text x="258" y="72" class="et">abajo</text><text x="346" y="72" class="et">rodilla</text>${p >= 75 ? '<text x="326" y="14" class="mas2">+</text>' : ''}</svg>`;
  }
  /* el teclado: la tecla más grave a la izquierda, junto al clavijero; la rueda queda a la derecha */
  function teclado(p, m) {
    const k = p ? X.tecla(p) : null, x = t => 12 + (t.n - 1) * 14.6, an = 372, al = m ? 76 : 112;
    return `<svg viewBox="0 0 ${an} ${al}" class="dg pl${m ? ' mi' : ''}" role="img" aria-label="${k ? esc(X.texto('hurdy', p)) : 'Teclado de la zanfona'}"><path d="M4 6h364M4 ${m ? 70 : 82}h364" class="me"/>${TEC.map(t => { const on = k && k.t === t, y = t.ab ? (m ? 40 : 46) : 10, h = m ? 26 : 32; return `<g class="bt${on ? ' em' : ''}"><rect x="${x(t)}" y="${y}" width="13" height="${h}" rx="2.500" class="hu"/>${m ? '' : `<text x="${x(t) + 6.500}" y="${y + 20}" class="nb" style="font-size:${t.ab ? 11 : 9}px">${X.nombre(t.p)}</text><rect x="${x(t)}" y="${y}" width="13" height="${h}" class="zo" data-p="${t.p + (k && k.al ? 12 : 0)}"/>`}</g>`; }).join('')}${m ? '' : `<text x="34" y="102" class="et">clavijero</text><text x="346" y="102" class="et">rueda</text><text x="190" y="102" class="et">${k && !k.t ? 'cuerda al aire, sin tecla' : 'aquí debajo, la mano izquierda'}</text>`}</svg>`;
  }
  /* figura pequeña de una nota */
  X.mini = function (inst, p) {
    if (inst === 'whistle') { const w = W[p] || 'oooooo'; return `<svg viewBox="0 0 44 150" class="dg" aria-hidden="true"><path d="M16 4h12v142H16z" class="cu"/>${[...w].map((c, i) => ag(22, 22 + i * 20 + (i > 2 ? 8 : 0), 7.500, c)).join('')}${p >= 74 && p !== 73 ? '<text x="38" y="146" class="mas2">+</text>' : ''}</svg>`; }
    if (inst === 'pipes') return X.gaita(p) ? chanter(p, 1) : '';
    if (inst === 'hurdy') return X.tecla(p) ? teclado(p, 1) : '';
    if (inst === 'accordion' || inst === 'concertina') return X.mapa(inst, { p, mini: 1 });
    if (inst === 'harp') { const a = X.arpa(p); if (!a) return ''; const i = Math.max(0, Math.min(ARPA.length - 7, ARPA.indexOf(a.b) - 3)); return arpa(ARPA.slice(i, i + 7), { p, mini: 1 }); }
    const C = CUER[inst], q = X.cuerda(inst, p), n = 5, tr = inst === 'fiddle' ? 8 : 7, W2 = 20 + (C.length - 1) * 14, y = s => 18 + s * 15; if (!q) return '';
    return `<svg viewBox="0 0 ${W2} ${y(tr) + 8}" class="dg" aria-hidden="true"><path d="M8 18h${W2 - 16}" class="ce"/>${C.map((c, i) => `<path d="M${10 + i * 14} 18V${y(tr)}" class="cd"/>`).join('')}${inst === 'fiddle' ? '' : [...Array(tr)].map((_, i) => `<path d="M8 ${y(i + 1)}h${W2 - 16}" class="tr"/>`).join('')}${q.s ? `<circle cx="${10 + q.c * 14}" cy="${y(q.s) - (inst === 'fiddle' ? 0 : 7.500)}" r="7" fill="currentColor"/><text x="${10 + q.c * 14}" y="${y(q.s) - (inst === 'fiddle' ? 0 : 7.500) + 4}" class="nd">${inst === 'fiddle' ? DEDO[q.s] || '' : q.s}</text>` : `<circle cx="${10 + q.c * 14}" cy="9" r="5" class="hu"/>`}</svg>`; void n;
  };
  /* plano del instrumento; con op.p marca esa nota. Cada parte que suena lleva data-p */
  X.mapa = function (inst, op) {
    op = op || {}; const m = op.mini;
    if (inst === 'hurdy') return teclado(op.p && X.tecla(op.p) ? op.p : 0, m);
    if (inst === 'pipes') return chanter(op.p && X.gaita(op.p) ? op.p : 0);
    if (inst === 'harp') { const a = op.p && X.arpa(op.p), i = a && a.b < 48 ? 0 : a && a.b > 86 ? ARPA.length - 23 : ARPA.indexOf(48); return arpa(ARPA.slice(i, i + 23), op); }
    if (inst === 'accordion' || inst === 'concertina') {
      const L = inst === 'accordion' ? ACO : CON, O = op.p ? X.opciones(inst, op.p) : [], es = (b, d) => O.length && O[0].b === b && O[0].d === d, otra = (b, d) => O.slice(1).some(o => o.b === b && o.d === d), r = 15, an = inst === 'accordion' ? 372 : 380, al = inst === 'accordion' ? 112 : 150;
      const bot = b => { const e = es(b, 'e'), t = es(b, 't'); return `<g class="bt${e ? ' em' : t ? ' ti' : otra(b, 'e') || otra(b, 't') ? ' ot' : ''}"><circle cx="${b.x}" cy="${b.y}" r="${r}" class="hu"/>${m ? '' : `<path d="M${b.x - r} ${b.y}h${2 * r}" class="me"/><text x="${b.x}" y="${b.y - 2.500}" class="nb">${X.nombre(b.e)}</text><text x="${b.x}" y="${b.y + 11}" class="nb">${X.nombre(b.t)}</text><path d="M${b.x - r} ${b.y}a${r} ${r} 0 0 1 ${2 * r} 0z" class="zo" data-p="${b.e}"><title>${X.nombre(b.e)}, empujar</title></path><path d="M${b.x - r} ${b.y}a${r} ${r} 0 0 0 ${2 * r} 0z" class="zo" data-p="${b.t}"><title>${X.nombre(b.t)}, tirar</title></path>`}</g>`; };
      return `<svg viewBox="0 0 ${an} ${al}" class="dg pl${m ? ' mi' : ''}" role="img" aria-label="${m ? esc(X.texto(inst, op.p)) : 'Plano de botones'}">${inst === 'accordion' ? '' : '<path d="M190 14v124" class="me"/>'}${L.map(bot).join('')}</svg>`;
    }
    if (inst === 'whistle') { const w = op.p ? W[op.p] : ''; return `<svg viewBox="0 0 372 74" class="dg pl" role="img" aria-label="${w ? esc(X.texto(inst, op.p)) : 'Whistle'}"><path d="M4 26l40-6v34l-40-6z" class="cb"/><path d="M44 22h320v30H44z" class="cu"/><path d="M56 30h14l4 8H56z" class="hu"/>${[...(w || 'oooooo')].map((c, i) => ag(120 + i * 38 + (i > 2 ? 14 : 0), 37, 10.500, c)).join('')}<text x="158" y="70" class="et">mano de arriba</text><text x="286" y="70" class="et">mano de abajo</text>${op.p >= 74 ? '<text x="352" y="16" class="mas2">+</text>' : ''}</svg>`; }
    const C = CUER[inst], tr = inst === 'fiddle' ? 7 : op.tr || 5, dx = 330 / (tr + 0.4), al = 26 + C.length * 26, x = s => 34 + (s === 0 ? -14 : inst === 'fiddle' ? s * dx - 6 : (s - 0.5) * dx), y = i => 20 + (C.length - 1 - i) * 26, q = op.p ? X.cuerda(inst, op.p) : null; let s = `<svg viewBox="0 0 372 ${al}" class="dg pl" role="img" aria-label="Plano del mástil"><path d="M34 14v${(C.length - 1) * 26 + 12}" class="ce"/>`;
    if (inst !== 'fiddle') for (let i = 1; i <= tr; i++) s += `<path d="M${34 + i * dx} 14v${(C.length - 1) * 26 + 12}" class="tr"/><text x="${34 + (i - 0.5) * dx}" y="${al - 1}" class="et">${i}</text>`; else for (const [d, a] of [[1, 2], [2, 4], [3, 5], [4, 7]]) s += `<text x="${x(a)}" y="${al - 1}" class="et">dedo ${d}</text>`;
    C.forEach(([b, n], i) => { s += `<path d="M34 ${y(i)}H368" class="cd"/>`; for (let k = 0; k <= tr; k++) { const p = b + k, on = q && q.c === i && q.s === k; s += `<g class="bt${on ? ' em' : ''}"><circle cx="${x(k)}" cy="${y(i)}" r="11" class="${on ? 'hu' : 'fo'}"/><text x="${x(k)}" y="${y(i) + 4.500}" class="nb${[1, 3, 6, 8, 10].includes(p % 12) ? ' al' : ''}">${X.nombre(p)}</text><circle cx="${x(k)}" cy="${y(i)}" r="12" class="zo" data-p="${p}"/></g>`; } void n; }); return s + '</svg>';
  };
  /* panel que sigue a la música */
  X.vivo = function (el, inst) { let u = null; const pon = p => { if (p === u) return; u = p; el.innerHTML = p ? `<div class="vn"><b>${X.nombre(p)}</b><span>${X.texto(inst, p)}</span></div>${X.mapa(inst, { p })}` : `<div class="vn"><b>·</b><span>La digitación de cada nota sale aquí al reproducir.</span></div>${X.mapa(inst)}`; }; pon(null); u = undefined; return { pon, el, inst }; };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.Digitos = X;
})(typeof self !== 'undefined' ? self : this);
