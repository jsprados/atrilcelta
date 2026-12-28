/* Qué suena: melodía, acordes, segunda voz, bodhrán y metrónomo. Cada pista se enciende, se queda sola o se mezcla con las demás, con su instrumento y su volumen.
   Lo elegido vale para todos los tunes y se guarda con las preferencias. */
(function (root) {
  'use strict';
  const { $, $$, esc, ic, boton } = UI, S = Sonido, G = Guardar, M = {};
  M.PISTAS = { mel: 'Melodía', ac: 'Acordes', v2: 'Segunda voz', bo: 'Bodhrán', me: 'Metrónomo' };
  const VOL = { mel: 'vm', ac: 'va', v2: 'vv', bo: 'vb', me: 'vc' }, LADO = { mel: 'pm', v2: 'pv' };
  M.ACOMP = { guitar: 'Guitarra', mandolin: 'Mandolina', piano: 'Piano', harp: 'Arpa', accordion: 'Acordeón, notas largas', pipes: 'Gaita: bordones y reguladores', hurdy: 'Zanfona: bordones' };
  M.on = k => k === 'mel' ? !S.op.mm : k === 'ac' ? !S.op.ma && !!S.op.acomp : k === 'v2' ? App.v2on() && !S.op.m2 : k === 'bo' ? !S.op.mb : !S.op.mc;
  /* lo guardado por versiones anteriores: allí el volumen a cero o «Ninguno» querían decir apagado */
  M.lee = s => { s = Object.assign({}, s); if (s.mb === undefined) { s.mb = !(s.vb > 0); if (s.mb) delete s.vb; s.mc = !(s.vc > 0); if (s.mc) delete s.vc; if (s.acomp === '') { s.ma = true; s.acomp = 'guitar'; } } return s; };
  let tG = 0;
  M.guarda = () => { clearTimeout(tG); tG = 0; const o = S.op, q = {}; for (const k of ['inst', 'acomp', 'vm', 'va', 'vb', 'vc', 'ma', 'mb', 'mc', 'nb', 'entrada', 'rolls', 'sube', 'cada', 'meta', 'bt', 'ped', 'ped5', 'vp']) q[k] = o[k]; G.prefs.son = q; App.mudo = true; G.guardaPrefs(); App.mudo = false; };
  const luego = () => { clearTimeout(tG); tG = setTimeout(M.guarda, 350); };
  M.pon = function (k, si) {
    const o = S.op; if (k === 'mel') o.mm = !si; if (k === 'bo') o.mb = !si; if (k === 'me') o.mc = !si;
    if (k === 'ac') { o.ma = !si; if (si) { o.acomp = o.acomp || 'guitar'; S.instrumento(o.acomp); } }
    if (k === 'v2') { o.m2 = !si; if (si && !App.v2on()) App.alternaV2(); }
    if (si && !o[VOL[k]]) o[VOL[k]] = k === 'mel' ? 1 : k === 'ac' ? 0.55 : k === 'me' ? 0.6 : 0.8; S.mezcla(); luego();
  };
  M.sola = k => { for (const x in M.PISTAS) if (x !== k && M.on(x)) M.pon(x, false); M.pon(k, true); M.repinta(); };
  M.todas = () => { for (const x in M.PISTAS) M.pon(x, x !== 'me'); M.repinta(); };
  M.tipo = () => { const r = S.cola.length ? S.cola[S.segEn(S.pos)].r : ''; return Taller.slug(Ritmo.TIPOS.includes(r) ? r : 'reel'); };
  const niveles = () => Ritmo.NIVELES.map((n, i) => `<option value="${i + 1}"${S.op.nb === i + 1 ? ' selected' : ''}>${n}</option>`).join('');
  /* la fila de botones de cada tune */
  M.fichas = r => `<div class="suena" data-r="${esc(r || '')}" role="group" aria-label="Qué suena">${dentro()}</div>`;
  const dentro = () => `<span>Suena</span>${Object.entries(M.PISTAS).map(([k, n]) => `<button type="button" class="chip" data-mz="on" data-k="${k}" aria-pressed="${M.on(k)}">${n}</button>`).join('')}${M.on('bo') ? `<select data-mz="nb" class="mini" aria-label="Nivel del bodhrán">${niveles()}</select>` : ''}${boton('mezcla', 'ajuste', 'Mezclador', { c: 'mini' })}`;
  /* la mesa, en el panel de reproducción */
  const op = (L, v) => Object.entries(L).map(([k, n]) => `<option value="${k}"${v === k ? ' selected' : ''}>${esc(n)}</option>`).join('');
  M.mesa = function () {
    const o = S.op, el = { mel: `<select data-mz="inst" aria-label="Instrumento de la melodía">${op(S.INST, o.inst)}</select>`, ac: `<select data-mz="acomp" aria-label="Instrumento de los acordes">${op(M.ACOMP, o.acomp)}</select>`, v2: `<select data-mz="iv" aria-label="Instrumento de la segunda voz"><option value="">El de la melodía</option>${op(S.INST, o.iv)}</select>`, bo: `<select data-mz="nb" aria-label="Nivel del bodhrán">${niveles()}</select>`, me: '' };
    if (o.acomp === 'hurdy') el.ac += '<p class="nota">Los bordones dan la tónica y la quinta, sin cambiar de acorde. Solo suenan en tunes en C, en G, en D y en A.</p>';
    if (o.acomp === 'pipes') el.ac += '<p class="nota">Los bordones dan D y solo suenan en tunes en D, en G y en A. En los demás tonos quedan los reguladores.</p>';
    return `<div class="mesa"><div class="fila-b"><button type="button" class="b mini" data-mz="todas">Todo menos el metrónomo</button></div>${Object.entries(M.PISTAS).map(([k, n]) => `<div class="pista${LADO[k] ? '' : ' una'}${M.on(k) ? '' : ' muda'}" role="group" aria-label="${n}"><button type="button" class="b" data-mz="on" data-k="${k}" aria-pressed="${M.on(k)}">${n}</button><button type="button" class="b mini" data-mz="sola" data-k="${k}" aria-label="${n}, sola">Sola</button>${el[k]}<label><span>Volumen</span><input type="range" data-mz="vol" data-k="${k}" min="0" max="1.4" step="0.05" value="${o[VOL[k]]}" aria-label="Volumen: ${n}"></label>${LADO[k] ? `<label><span>Lado, de izquierda a derecha</span><input type="range" data-mz="lado" data-k="${k}" min="-1" max="1" step="0.05" value="${o[LADO[k]] || 0}" aria-label="Lado: ${n}"></label>` : ''}</div>`).join('')}<p class="nota">Para practicar, deja solo el bodhrán, o quita la pista que vas a tocar tú. ${Ritmo.QUE[(o.nb || 2) - 1]} El ritmo solo, sin tune, está en el <a href="#metronomo-${M.tipo()}">metrónomo</a>.</p></div>`;
  };
  M.repinta = function () {
    const a = document.activeElement, f = a && a.dataset && a.dataset.mz && [a.dataset.mz, a.dataset.k, a.closest('.mesa') ? '.mesa' : '.suena'];
    for (const c of $$('.suena')) c.innerHTML = dentro(); for (const c of $$('.mesa')) c.outerHTML = M.mesa();
    if (f && !a.isConnected) { const n = $(`${f[2]} [data-mz="${f[0]}"]${f[1] ? `[data-k="${f[1]}"]` : ''}`); if (n) n.focus(); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('button[data-mz]'); if (!b) return; const k = b.dataset.k, q = b.dataset.mz; if (q === 'on') { M.pon(k, !M.on(k)); M.repinta(); } if (q === 'sola') M.sola(k); if (q === 'todas') M.todas(); });
  document.addEventListener('change', e => {
    const t = e.target, q = t.dataset && t.tagName === 'SELECT' && t.dataset.mz; if (!q) return; const o = S.op;
    if (q === 'nb') { o.nb = +t.value; if (S.T) App.rehaz(); } if (q === 'inst') { o.inst = t.value; S.instrumento(t.value).then(App.pintaRep); } if (q === 'acomp') { o.acomp = t.value; o.ma = false; S.instrumento(t.value); } if (q === 'iv') { App.prefV2({ iv: t.value }); S.instrumento(t.value); }
    M.guarda(); M.repinta();
  });
  document.addEventListener('input', e => { const t = e.target, q = t.dataset && t.type === 'range' && t.dataset.mz; if (!q) return; const k = t.dataset.k, v = +t.value; S.op[(q === 'vol' ? VOL : LADO)[k]] = v; S.mezcla(); if (k === 'v2' || q === 'lado') { clearTimeout(M.t2); M.t2 = setTimeout(() => App.prefV2({ [(q === 'vol' ? VOL : LADO)[k]]: v }), 350); } else luego(); });
  root.Mezcla = M;
})(self);
