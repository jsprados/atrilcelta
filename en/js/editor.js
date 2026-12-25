/* Editor de ABC: vista previa, comprobación de compases y guardado como versión propia. */
(function (root) {
  'use strict';
  const { $, $$, esc, ic, boton, aviso, n: nn } = UI, D = Datos, G = Guardar, A = App.acciones;
  const Ed = {}; let suelto = null;
  const VACIO = { t: '', r: 'reel', m: '4/4', l: '1/8', k: 'D', c: '', abc: '|:"D"D2FA d2AF|"G"G2BG "D"F2DF|"D"D2FA dAFA|"A"EFGE "D"D2D2:|' };
  const SIMB = ['|', '|:', ':|', '[1', '[2', '||', '|]', '(3', '~', '"', "'", ',', '/', '^', '_', '=', '{', '}', '-', '>', 'z'];
  Ed.borrador = () => App.edit && App.edit.sucio ? { id: App.edit.id, d: App.edit.d } : null;
  Ed.abre = function (id) {
    const o = id && D.id.get(id), Z = $('#ficha'); if (id && (!o || !o.abc)) { Z.innerHTML = '<div class="vacio"><h2>That tune cannot be edited here</h2><a class="b" href="#tunes">See the tunes</a></div>'; return; }
    const b = App.borr || suelto; App.borr = null; const vale = b && (b.id || null) === (id || null); suelto = null;
    const d = vale ? b.d : o ? { t: o.t, r: o.r, m: o.m, l: o.l || '1/8', k: o.k, c: o.c || '', abc: o.abc } : Object.assign({}, VACIO);
    App.edit = { id: id || null, o, d, sucio: vale }; App.verS = null; App.H = null; App.vistas = App.vistas.filter(v => v.fija);
    Z.innerHTML = `<div class="hoja"><h2 style="font-size:32px">${o ? 'Edit ' + esc(o.t) : 'New tune'}</h2><p class="nota">${o ? o.b === 'yo' ? 'You are changing your own version.' : 'This is saved as your own version; the original in [' + esc(D.cita(o)) + '] is not touched.' : 'Write the melody in ABC. You can delete the example.'}</p>
<label class="c">Title<input type="text" id="et" maxlength="120" value="${esc(d.t)}"></label><div class="dos"><label class="c">Type<select id="er">${Object.entries(D.TIPOS).map(([k, t]) => `<option value="${k}"${d.r === k ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label><label class="c">Time signature (M:)<input type="text" id="em" autocomplete="off" value="${esc(d.m)}"></label><label class="c">Key (K:)<input type="text" id="ek" placeholder="D, Em, Ador, Dmix" autocomplete="off" autocapitalize="off" value="${esc(d.k)}"></label><label class="c">Unit (L:)<select id="el">${['1/8', '1/16', '1/4'].map(x => `<option${d.l === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>
<label class="c">Composer or source<input type="text" id="ec" maxlength="120" value="${esc(d.c)}"></label>
<label class="c" for="ea">Music in ABC</label><div class="chips scroll" style="padding:0 0 8px" id="esim" aria-label="Symbols">${SIMB.map(x => `<button type="button" class="chip" data-s="${esc(x)}" style="min-width:44px;min-height:44px;justify-content:center;font-family:ui-monospace,Menlo,monospace">${esc(x)}</button>`).join('')}</div>
<textarea class="abc" id="ea" rows="11" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off">${esc(d.abc)}</textarea><div id="echk" role="status" style="margin-top:10px"></div><div class="papel" id="epap"></div>
<div class="fila-b" style="margin-top:16px">${o ? boton('ednuevo', 'copia', 'Save as a separate tune') : ''}${boton('eddeja', 'x', 'Discard')}</div><div class="fila-b pega">${boton('edguarda', '', o && o.b === 'yo' ? 'Save changes' : o ? 'Save my version' : 'Save', { c: 'p' })}${boton('edoye', 'play', 'Listen')}</div></div>`;
    Z.scrollTop = 0; for (const [i, k] of [['et', 't'], ['er', 'r'], ['em', 'm'], ['ek', 'k'], ['el', 'l'], ['ec', 'c'], ['ea', 'abc']]) $('#' + i).addEventListener('input', e => { App.edit.d[k] = e.target.value; App.edit.sucio = true; clearTimeout(Ed.t); Ed.t = setTimeout(revisa, k === 'abc' ? 260 : 80); });
    $('#esim').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const a = $('#ea'), s = b.dataset.s, i = a.selectionStart, j = a.selectionEnd, par = s === '"' && i !== j; a.focus(); a.setRangeText(par ? '"' + a.value.slice(i, j) + '"' : s, i, j, 'end'); a.dispatchEvent(new Event('input', { bubbles: true })); });
    $('#esim').addEventListener('pointerdown', e => { if (e.target.closest('[data-s]')) e.preventDefault(); }); revisa();
  };
  const texto = d => `X:1\nM:${d.m || '4/4'}\nL:${d.l || '1/8'}\nK:${d.k || 'C'}\n${d.abc || ''}\n`;
  function revisa() {
    const d = App.edit && App.edit.d; if (!d || !$('#echk')) return; const L = [], K = Abc.parseKey(d.k); if (!K.ok) L.push('The key is not clear. Examples: D, Em, Ador, Dmix, F#m.'); if (!Abc.meterLen(d.m)) L.push('The time signature is not clear. Examples: 4/4, 6/8, C|.');
    let R; try { R = Abc.parse(texto(d)); } catch (e) { $('#echk').innerHTML = '<ul class="ojo"><li>The music cannot be read.</li></ul>'; return; }
    for (const e of R.err) L.push('There is an ' + e.t + '.'); for (const w of Abc.check(R)) L.push(`<b>Bar ${w.no}:</b> adds up to ${Abc.frac(w.d)} eighth notes and the metre calls for ${Abc.frac(w.e)}.`);
    const H = Partitura.dibuja($('#epap'), texto(d), { ancho: $('#epap').clientWidth - 8, zoom: G.prefs.zoom || 1, latino: G.prefs.latino, toca: k => { const e = H.R.ev[k], S0 = Abc.parse(texto(d)).ev[k]; if (e && S0) { const a = $('#ea'), z = Abc.splitHeader(texto(d)).bodyAt; a.focus(); a.setSelectionRange(S0.c0 - z, S0.c1 - z); } } }); App.H = H; App.vistas = App.vistas.filter(v => v.fija); App.vistas.push({ id: '_ed', H, pane: $('#ficha') });
    for (const w of (H.w || []).slice(0, 3)) L.push('abcjs says: ' + esc(String(w).replace(/<[^>]+>/g, '').replace(/^Music Line:\d+:\d+:\s*/, '').slice(0, 140)));
    const c = Abc.roundLen(R) / (Abc.meterLen(d.m) || 8); $('#echk').innerHTML = (L.length ? `<ul class="ojo">${L.slice(0, 12).map(x => `<li>${x}</li>`).join('')}${L.length > 12 ? `<li>And ${L.length - 12} more notes.</li>` : ''}</ul>` : '') + `<p class="nota">${nn(R.bars.filter(b => b.d > 0).length, 'bar written', 'bars written')}, ${(Math.round(c * 10) / 10).toLocaleString('en-GB')} when played with repeats${L.length ? '' : '. The bars add up'}.</p>`;
  }
  function guarda(aparte) {
    const { o, d } = App.edit; if (!d.t.trim()) { aviso('The title is missing.'); $('#et').focus(); return; } if (!Abc.parseKey(d.k).ok) { aviso('Check the key before saving.'); $('#ek').focus(); return; } if (!Abc.parse(texto(d)).ev.length) { aviso('There are no notes to save.'); return; }
    const x = { t: d.t.trim(), r: d.r, m: d.m.trim(), l: d.l, k: Abc.keyName(Abc.parseKey(d.k)), abc: d.abc.trimEnd() }; if (d.c.trim()) x.c = d.c.trim(); let id;
    if (o && !aparte) { App.edit = null; const cuerpo = x.abc; delete x.abc; const n = App.guardaMusica(o, cuerpo, x); id = n.id; App.salta = false; } else { id = G.nuevoId(); App.edit = null; G.pon('tunes', Object.assign({ id, v: 'My own tune' }, x)); D.ponMias(G.todosTunes()); }
    suelto = null; App.tab = 'partitura'; App.o = null; if (location.hash === '#t-' + id) App.ruta1(); else location.hash = 't-' + id; aviso('Saved.');
  }
  Object.assign(A, {
    edguarda: () => guarda(false), ednuevo: () => guarda(true), eddeja: () => { const o = App.edit && App.edit.o; App.edit = null; suelto = null; location.hash = o ? 't-' + o.id : 'mas'; },
    edoye: () => { const d = App.edit.d; if (Sonido.sonando) return Sonido.pausa(); Sonido.op.escala = 1; Sonido.pos = 0; Sonido.bucle = null; Sonido.preparar([{ id: '_ed', t: d.t || 'New tune', abc: texto(d), m: d.m, r: d.r, x: 1, bpm: App.bpmDe({ r: d.r }) }]); App.ruta = location.hash.slice(1); Sonido.play(0); }
  });
  /* al salir con cambios sin guardar, el borrador queda a mano */
  App.dejar = function (h) { const e = App.edit; if (!e || h === 'nuevo' && !e.id || h === 'editar-' + e.id) return true; if (e.sucio) { suelto = { id: e.id, d: e.d }; const v = e.id ? 'editar-' + e.id : 'nuevo'; setTimeout(() => aviso('You have unsaved changes.', 'Go back', () => { location.hash = v; }), 60); } App.edit = null; return true; };
  root.Editor = Ed; void $$; void ic;
})(self);
