/* Exportar un tune, un set o una sesión: PDF, página para tableta, ABC, MIDI, MusicXML, hoja de cálculo, texto, calendario y fichero de Atril. */
(function (root) {
  'use strict';
  const { $, esc, ic, hoja, aviso, dur } = UI, D = Datos, G = Guardar, S = Sonido, E = {}; const op = { rep: 2, acomp: 'guitar', bodhran: false, vivo: false, junto: false };
  const web = () => !(root.claude && root.claude.use), nom = s => UI.fichero(s), dos = n => String(n).padStart(2, '0');
  /* claude.ai solo deja bajar ciertos tipos de fichero: los demás van dentro de un ZIP con su extensión de verdad */
  const suelto = (n, d) => web() ? UI.baja(n, d) : UI.baja(n.replace(/\.(\w+)$/, (t, x) => ' ' + x.toUpperCase() + '.zip'), Midi.zip([{ n, d }]));
  const abcDe = it => it.abc, fila = (k, t, x, i) => `<li><button type="button" class="exp" data-x="${k}">${ic(i || 'baja')}<span><b>${t}</b><small>${x}</small></span></button></li>`;
  const midi = (items, tit, nota) => { const T = S.compon(items, { rolls: op.vivo, swing: op.vivo ? S.op.swing : 0.5 }); return Midi.haz(T, items, { titulo: tit, nota, inst: S.op.inst, acomp: op.acomp, voces: S.vocesDe, bodhran: op.bodhran }); };
  const opsMidi = u => `<details class="x"><summary>Opciones del MIDI</summary><div class="dos">${u ? `<label class="c">Vueltas<select id="xrep">${[1, 2, 3, 4].map(n => `<option${op.rep === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}<label class="c">Acompañamiento<select id="xac">${[['guitar', 'Guitarra'], ['piano', 'Piano'], ['', 'Solo la melodía']].map(([k, n]) => `<option value="${k}"${op.acomp === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div><label class="chk"><input type="checkbox" id="xbo"${op.bodhran ? ' checked' : ''}> Con pista de bodhrán</label><label class="chk"><input type="checkbox" id="xvi"${op.vivo ? ' checked' : ''}> Como suena aquí, con balanceo y adornos. Sin marcar, notas rectas, mejor para editarlas</label>${u === 0 ? `<label class="chk"><input type="checkbox" id="xju"${op.junto ? ' checked' : ''}> Toda la sesión en un solo fichero, en vez de uno por set</label>` : ''}</details>`;
  function ventana(tit, listas, hacer, u) {
    const d = hoja(tit, listas.map(([h, L]) => `<h3>${h}</h3><ul class="expl">${L.join('')}</ul>`).join('') + opsMidi(u) + `<p class="nota" id="xest" role="status"></p>${web() ? '' : '<p class="nota">claude.ai no deja bajar ficheros .mid ni .musicxml sueltos: van dentro de un ZIP. Al abrirlo está el fichero de siempre.</p>'}`);
    d.addEventListener('change', e => { const t = e.target; if (t.id === 'xrep') op.rep = +t.value; if (t.id === 'xac') op.acomp = t.value; if (t.id === 'xbo') op.bodhran = t.checked; if (t.id === 'xvi') op.vivo = t.checked; if (t.id === 'xju') op.junto = t.checked; });
    d.addEventListener('click', async e => {
      const b = e.target.closest('[data-x]'); if (!b || b.disabled) return; const k = b.dataset.x, est = $('#xest', d); if (k === 'pdf') { d.close(); return hacer('pdf'); }
      b.disabled = true; est.textContent = 'Preparando…'; await new Promise(r => setTimeout(r, 20));
      try { const r = await hacer(k, t => { est.textContent = t; return new Promise(x => setTimeout(x)); }); est.textContent = r === false ? '' : k === 'txt' ? '' : 'Hecho.'; } catch (x) { console.error(x); est.textContent = 'No se ha podido crear el fichero.'; } b.disabled = false;
    }); return d;
  }
  /* en la web propia, además, un enlace con el set o la sesión dentro */
  const enl = () => root.Compartir && Compartir.puede() ? [f('enl', 'Enlace para compartir', 'Quien lo abra ve lo mismo y puede guardarlo en lo suyo')] : [], daEnlace = async (s, tipo) => {
    /* va lo justo: lo que ahora mismo se ve, sin fechas ni valores que ya son los de siempre */
    const vez = x => Object.assign({ id: x.id }, x.x !== 3 ? { x: x.x } : {}, x.tr ? { tr: x.tr } : {}, x.bpm ? { bpm: x.bpm } : {}), foto = q => Object.assign({ n: q.n, t: q.T.filter(x => x.id).map(vez) }, q.bpm && q.doc ? { bpm: q.bpm } : {}), usa = new Set(), mira = q => { for (const x of q.T) if (G.tunes.has(x.id)) usa.add(x.id); };
    let j = {}; if (tipo === 'set') { mira(s); j.sets = [Object.assign({ id: s.id }, foto(s), s.nota ? { nota: s.nota } : {})]; } else { for (const p of s.I) if (p.set) mira(p.set); j.sesiones = [Object.assign({ id: s.id, n: s.n, pausa: s.pausa }, s.fecha ? { fecha: s.fecha } : {}, s.lugar ? { lugar: s.lugar } : {}, s.nota ? { nota: s.nota } : {}, { i: s.I.map(p => Object.assign(p.set ? foto(p.set) : { txt: p.txt, min: p.min }, p.quien ? { quien: p.quien } : {})) })]; }
    if (usa.size) j.tunes = [...usa].map(i => G.tunes.get(i)); const u = s.doc ? await Compartir.enlace(j) : location.origin + location.pathname + '#' + (tipo === 'set' ? 'set-' : 'ses-') + s.id;
    if (u.length > 12000) { UI.aviso('El enlace sale demasiado largo. Pasa mejor el fichero de Atril.'); return false; } Compartir.manda(s.n, u); return false; };
  const F = { enl: ['enl', 'Enlace', 'enlace'], pdf: ['pdf', 'PDF', 'impresora'], html: ['html', 'Página para tableta', 'atril'], abc: ['abc', 'ABC', 'baja'], midi: ['midi', 'MIDI', 'nota'], mxl: ['mxl', 'MusicXML', 'baja'], csv: ['csv', 'Hoja de cálculo', 'rejilla'], txt: ['txt', 'Texto para un mensaje', 'copia'], ics: ['ics', 'Cita de calendario', 'reloj'], json: ['json', 'Fichero de Atril', 'libro'] };
  const f = (k, x) => fila(F[k][0], F[k][1], x, F[k][2]);

  /* ---------- un tune ---------- */
  E.tune = function (o, tr) {
    const abc = o.abc ? (tr ? Abc.transpose(D.abc(o), tr) : D.abc(o)) : null, it = () => App.itemDe(o, op.rep, null, tr), n = nom(o.t);
    ventana('Descargar «' + o.t + '»', [['Para tocar', [f('pdf', o.abc ? 'Partitura o solo acordes, en A4' : 'Los acordes, en A4')]], ['Para otros programas', [...(abc ? [f('abc', 'EasyABC, ABC Transcription Tools, thesession.org'), f('midi', 'Para oírlo, ralentizarlo o practicar encima en cualquier aparato'), f('mxl', 'MuseScore, Sibelius, Finale o Dorico')] : [f('midi', 'Los acordes, para practicar encima')])]]], k => {
      if (k === 'pdf') return Imprimir.hojaTune(o, tr); if (k === 'abc') return web() ? UI.baja(n + '.abc', abc) : UI.baja(n + ' abc.txt', abc);
      if (k === 'midi') return suelto(n + '.mid', midi([it()], o.t, D.cita(o))); if (k === 'mxl') return suelto(n + '.musicxml', Mxl.haz(tr ? Abc.transpose(D.abcCorto(o), tr) : D.abcCorto(o), { t: o.t, c: o.c, src: D.cita(o), bpm: App.bpmDe(o) }));
    }, 1);
  };

  /* ---------- un set ---------- */
  const itemsSet = s => Sets.colaDe(s), mxSet = (s, pre) => s.T.filter(x => x.o && x.o.abc).map((x, j) => ({ n: pre + dos(j + 1) + ' ' + nom(x.o.t) + '.musicxml', d: Mxl.haz(x.tr ? Abc.transpose(D.abcCorto(x.o), x.tr) : D.abcCorto(x.o), { t: x.o.t, c: x.o.c, src: D.cita(x.o), bpm: Sets.bpmDe(s, x) }) }));
  const CAB = ['Número', 'Set', 'Orden', 'Tune', 'Tipo', 'Compás', 'Tonalidad', 'Vueltas', 'Pulsos por minuto', 'Duración', 'Empieza en', 'Arranca', 'Fuente'];
  const cel = x => { x = String(x === undefined || x === null ? '' : x); if (/^[=+@-]/.test(x)) x = "'" + x; return /[;"\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }, csv = L => '\uFEFF' + [CAB, ...L].map(r => r.map(cel).join(';')).join('\r\n') + '\r\n';
  const filasSet = (s, num, ini, quien, n) => { let t = ini; return s.T.map((x, j) => { const d = Sets.durT(s, x), r = [num, n || s.n, j + 1, x.o ? x.o.t : 'tune borrado', x.o ? D.tipo(x.o.r) : '', x.o ? x.o.m || '' : '', D.tono(Sets.tono(x)), x.x, x.o ? Math.round(Sets.bpmDe(s, x)) : '', d ? dur(d) : '', dur(t), j ? '' : quien || '', x.o ? D.cita(x.o) : '']; t += d; return r; }); };
  const paquete = (ses, sets) => { const ids = new Set(); for (const s of sets) for (const x of s.T) if (x.id && G.tunes.has(x.id)) ids.add(x.id); return JSON.stringify({ formato: 'atril-1', fecha: new Date().toISOString(), sets: sets.map(s => s.doc).filter(Boolean), sesiones: ses ? [ses] : [], tunes: [...ids].map(i => G.tunes.get(i)) }, null, 1); };
  E.set = function (s) {
    const n = nom(s.n), con = s.T.some(x => x.o && x.o.abc);
    ventana('Exportar «' + s.n + '»', [['Para tocar', [f('pdf', 'Partituras, primeros compases o acordes, en A4'), ...(con ? [f('html', 'Todas las partituras en un fichero que se abre sin conexión')] : [])]], ['Para otros programas', con ? [f('abc', 'Un solo fichero con los tunes en orden'), f('midi', 'El set seguido, con sus vueltas y tempos'), f('mxl', 'Un fichero por tune: MuseScore, Sibelius, Finale o Dorico')] : [f('midi', 'Los acordes, para practicar encima')]], ['Para organizarse', [...enl(), f('txt', 'Copia la lista para pegarla en WhatsApp o en un correo'), f('csv', 'Tunes, tonalidades, vueltas, tempos y fuentes'), ...(s.doc ? [f('json', 'Para abrirlo en otro Atril con Más, Restaurar copia')] : [])]]], async (k, av) => {
      if (k === 'enl') return daEnlace(s, 'set'); if (k === 'pdf') return Imprimir.hojaSet(s); if (k === 'txt') return UI.copia(Sets.texto(s)); if (k === 'csv') return UI.baja(n + '.csv', csv(filasSet(s, 1, 0, '')));
      if (k === 'abc') { const t = Sets.libro([{ s, i: 0, solo: 1 }]); return web() ? UI.baja(n + '.abc', t) : UI.baja(n + ' abc.txt', t); } if (k === 'midi') return suelto(n + '.mid', midi(itemsSet(s), s.n)); if (k === 'mxl') return UI.baja(n + ' MusicXML.zip', Midi.zip(mxSet(s, '')));
      if (k === 'html') return UI.baja(n + '.html', await pagina(s.n, [{ set: s, num: '' }], '', av)); if (k === 'json') return UI.baja(n + ' atril.json', paquete(null, [s]));
    });
  };

  /* ---------- una sesión ---------- */
  E.sesion = function (s) {
    const n = nom(s.n), P = s.I.map((p, i) => ({ p, i, num: p.num || i + 1, n: p.set ? Sets.nomP(p, i) : p.txt })), con = P.some(x => x.p.set && x.p.set.T.some(t => t.o && t.o.abc));
    ventana('Exportar «' + s.n + '»', [['Para tocar', [f('pdf', 'Cuaderno con índice, lista de temas, partituras, primeros compases o acordes'), ...(con ? [f('html', 'Todas las partituras en un fichero que se abre sin conexión, con índice')] : [])]], ['Para otros programas', con ? [f('abc', 'Un solo fichero con todos los tunes en orden'), f('midi', 'Un fichero por set, o la sesión entera seguida'), f('mxl', 'Un fichero por tune, en carpetas por set')] : []], ['Para organizarse', [...enl(), f('txt', 'Copia el orden para pegarlo en WhatsApp o en un correo'), f('csv', 'Cada tune con su set, tonalidad, vueltas, tempo, hora de entrada y fuente'), ...(s.fecha ? [f('ics', 'La fecha y el lugar, con el orden de los sets en las notas')] : []), ...(s.doc ? [f('json', 'Para abrirla en otro Atril con Más, Restaurar copia')] : [])]]].filter(x => x[1].length), async (k, av) => {
      if (k === 'enl') return daEnlace(s, 'ses'); if (k === 'pdf') return Imprimir.hojaSesion(s); if (k === 'txt') return UI.copia(Sets.textoSes(s));
      if (k === 'csv') { let t = 0; const L = []; for (const x of P) { if (x.p.set) L.push(...filasSet(x.p.set, x.num, t, x.p.quien, x.n)); else L.push([x.num, x.n, '', '', 'Canción o descanso', '', '', '', '', dur(x.p.min * 60), dur(t), x.p.quien || '', '']); t += Sets.durP(x.p) + s.pausa; } return UI.baja(n + '.csv', csv(L)); }
      if (k === 'abc') { const t = Sets.libro(P.filter(x => x.p.set).map(x => ({ s: x.p.set, i: x.i, p: x.p }))); return web() ? UI.baja(n + '.abc', t) : UI.baja(n + ' abc.txt', t); }
      if (k === 'midi') { if (op.junto) return suelto(n + '.mid', midi(P.filter(x => x.p.set).flatMap(x => itemsSet(x.p.set)), s.n)); const Z = []; for (const x of P) if (x.p.set) { const it = itemsSet(x.p.set); if (it.length) Z.push({ n: dos(x.num) + ' ' + nom(x.n + ' ' + it.map(q => q.t).join(', ')).slice(0, 90).trim() + '.mid', d: midi(it, x.n) }); await av(`Preparando ${x.i + 1} de ${P.length}…`); } return UI.baja(n + ' MIDI.zip', Midi.zip(Z)); }
      if (k === 'mxl') { const Z = []; for (const x of P) if (x.p.set) Z.push(...mxSet(x.p.set, dos(x.num) + ' ' + nom(x.n) + '/')); return UI.baja(n + ' MusicXML.zip', Midi.zip(Z)); }
      if (k === 'html') return UI.baja(n + '.html', await pagina(s.n, P.map(x => ({ set: x.p.set, txt: x.p.txt, num: x.num, n: x.n, quien: x.p.quien, min: x.p.min })), [s.fecha ? UI.fecha(s.fecha) : '', s.lugar, dur(Sets.durSes(s)) + ' en total'].filter(Boolean).join(' · '), av));
      if (k === 'ics') return UI.baja(n + '.ics', cita(s)); if (k === 'json') return UI.baja(n + ' atril.json', paquete(s.doc, P.map(x => x.p.set).filter(Boolean)));
    }, 0);
  };
  function cita(s) {
    const q = t => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'), f8 = f => f.slice(0, 10).replace(/-/g, ''), d2 = new Date(s.fecha + 'T12:00:00Z'); d2.setUTCDate(d2.getUTCDate() + 1);
    const dobla = l => { const b = new TextEncoder().encode(l), o = []; let i = 0; while (i < b.length) { let n = Math.min(b.length, i + (i ? 73 : 74)); while (n < b.length && (b[n] & 0xc0) === 0x80) n--; o.push((i ? ' ' : '') + new TextDecoder().decode(b.slice(i, n))); i = n; } return o.join('\r\n'); };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Atril de musica celta//ES', 'BEGIN:VEVENT', 'UID:' + s.id + '@atril', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART;VALUE=DATE:' + f8(s.fecha), 'DTEND;VALUE=DATE:' + f8(d2.toISOString()), 'SUMMARY:' + q(s.n), ...(s.lugar ? ['LOCATION:' + q(s.lugar)] : []), 'DESCRIPTION:' + q(Sets.textoSes(s)), 'END:VEVENT', 'END:VCALENDAR'].map(dobla).join('\r\n') + '\r\n';
  }

  /* página suelta: todo dentro de un fichero, sin programas ni conexión */
  async function pagina(tit, P, sub, av) {
    const caja = document.createElement('div'); caja.style.cssText = 'position:fixed;left:-4000px;top:0;width:860px'; document.body.append(caja); const B = [], I = []; let k = 0; const tot = P.reduce((s, p) => s + (p.set ? p.set.T.length : 0), 0), lat = !!G.prefs.latino;
    try {
      for (const [i, p] of P.entries()) {
        const cab = (p.num ? p.num + '. ' : '') + (p.n || (p.set ? p.set.n : p.txt)); I.push(`<li><a href="#n${i}">${esc(cab)}</a>${p.set ? `<small>${p.set.T.filter(x => x.o).map(x => esc(x.o.t)).join(', ')}</small>` : ''}</li>`); if (!p.set) { B.push(`<section id="n${i}"><h2>${esc(cab)}</h2><p class="s">${p.min} min</p></section>`); continue; }
        let h = `<section id="n${i}"><h2>${esc(cab)}</h2><p class="s">${[p.set.T.map(x => Partitura.nombre(Sets.tono(x) || '?', lat)).join(' → '), dur(Sets.dur(p.set)), p.quien ? 'arranca ' + p.quien : ''].filter(Boolean).map(esc).join(' · ')}</p>${p.set.nota ? `<p>${esc(p.set.nota)}</p>` : ''}`;
        for (const x of p.set.T) {
          k++; if (!x.o) continue; const o = x.o; h += `<article><h3>${esc(o.t)}</h3><p class="s">${[D.tipo(o.r), o.m, D.tono(Sets.tono(x)), '×' + x.x, Math.round(Sets.bpmDe(p.set, x)) + ' por minuto', '[' + D.cita(o) + ']'].filter(Boolean).map(esc).join(' · ')}</p>`;
          if (o.abc) { let t = D.abcCorto(o); if (x.tr) t = Abc.transpose(t, x.tr); caja.textContent = ''; const c = document.createElement('div'); caja.append(c); Partitura.dibuja(c, t, { ancho: 840, zoom: 1, acordes: true, latino: lat }); for (const s of c.querySelectorAll('svg')) { const w = s.getAttribute('width'), a = s.getAttribute('height'); if (!s.getAttribute('viewBox') && w && a) s.setAttribute('viewBox', `0 0 ${parseFloat(w)} ${parseFloat(a)}`); s.removeAttribute('width'); s.removeAttribute('height'); s.removeAttribute('style'); for (const q of s.querySelectorAll('[class]')) if (!/chord/.test(q.getAttribute('class'))) q.removeAttribute('class'); else q.setAttribute('class', 'ac'); for (const q of s.querySelectorAll('[data-name],[data-index],[tabindex],[selectable]')) for (const at of ['data-name', 'data-index', 'tabindex', 'selectable']) q.removeAttribute(at); h += new XMLSerializer().serializeToString(s).replace(/(\d+\.\d{2})\d+/g, '$1'); } }
          else if (o.g) h += `<pre>${o.g.map(g => esc(g.l + (g.x > 1 ? ' ×' + g.x : '')) + '  | ' + g.b.map(esc).join(' | ') + ' |').join('\n')}</pre>`; h += '</article>'; if (av && k % 4 === 0) await av(`Componiendo ${k} de ${tot}…`);
        } B.push(h + '</section>');
      }
    } finally { caja.remove(); }
    return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(tit)}</title><style>:root{color-scheme:light dark}body{margin:0 auto;max-width:1000px;padding:18px 16px 60px;font:17px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1d1517;background:#fff}h1,h2,h3{font-family:Georgia,serif;line-height:1.1;margin:0}h1{font-size:34px}h2{font-size:28px;color:#a51d2a}h3{font-size:22px}.s,small{color:#645759;font-size:15px;margin:4px 0 8px}small{display:block}ol,ul{list-style:none;padding:0}nav li{border-bottom:1px solid #dcd4d3}nav a{display:block;padding:10px 0 2px;font-weight:600;color:#0a6070;text-decoration:none}nav small{padding-bottom:8px}section{border-top:3px solid #a51d2a;padding-top:14px;margin-top:34px}article{margin-top:20px}svg{display:block;width:100%;height:auto;overflow:visible}.ac,.ac *{fill:#0a6070}pre{overflow:auto}.v{position:fixed;right:14px;bottom:14px;background:#a51d2a;color:#fff;padding:12px 16px;border-radius:24px;text-decoration:none}@media(prefers-color-scheme:dark){body{color:#f3ebeb;background:#171213}h2{color:#ff9d92}.s,small{color:#b9abad}nav a{color:#7ad1df}nav li{border-color:#443739}.ac,.ac *{fill:#7ad1df}}@media print{.v{display:none}section{break-before:page}body{max-width:none}}</style></head><body><h1 id="ini">${esc(tit)}</h1>${sub ? `<p class="s">${esc(sub)}</p>` : ''}${P.length > 1 ? `<nav><ul>${I.join('')}</ul></nav>` : ''}${B.join('\n')}<p class="s">Hecho con Atril de música celta el ${esc(new Date().toLocaleDateString('es-ES'))}.</p>${P.length > 1 ? '<a class="v" href="#ini">Índice</a>' : ''}</body></html>`;
  }
  E.web = web; root.Exportar = E;
})(self);
