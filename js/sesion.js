/* La sesión entera en el atril: una barra con todos los números, que se arrastra; la lista, para saltar a cualquiera o a otra sesión; y una parada al acabar cada uno, hasta que se pulsa la barra espaciadora.
   Un número es un set, una canción o un descanso. Lo que no tiene música que tocar no corre en la barra: es una parada más.
   N: los números, con sus páginas y sus tunes. Q: lo que suena, en orden, que es la misma lista de páginas con música del atril. */
(function (root) {
  'use strict';
  const { $, $$, esc, ic, boton, hoja, dur } = UI, S = Sonido, G = Guardar, Z = {};
  let N = [], Q = [], F = null, de = [], ini = [], tot = 0, ruta = '', esp = -1, arr = false, viva = false, txt = '', vt = -1, cual = -2;
  const para = () => G.prefs.parases !== false, mia = () => App.ruta === ruta && S.cola === Q;
  const marca = () => { for (const x of Q) delete x.fin; if (para()) for (const n of N) if (n.z >= 0) Q[n.z].fin = 1; };
  /* segundos de música, al tempo de cada tune y sin contar lo que se haya acelerado */
  const seg = p => { let k = 0; while (k < F.length - 1 && p >= F[k].fin - 1e-6) k++; const s = F[k]; return ini[k] + Math.max(0, p - s.t) * 60 / (s.bpm * s.beat); };
  const pos = x => { let k = 0; while (k < F.length - 1 && x >= ini[k + 1] - 1e-6) k++; const s = F[k]; return Math.min(s.t + Math.max(0, x - ini[k]) * s.bpm * s.beat / 60, s.fin - 0.02); };
  const mide = T => { F = T.seg; ini = []; tot = 0; F.forEach((s, k) => { ini[k] = tot; tot += (s.fin - s.t) * 60 / (s.bpm * s.beat); }); for (const n of N) if (n.a >= 0) { n.s = ini[n.a]; n.d = (n.z + 1 < F.length ? ini[n.z + 1] : tot) - n.s; } };
  /* pone la sesión en el reproductor. Si ya estaba, sigue por donde iba */
  function carga(otra) {
    if (!Q.length || mia() && !otra) return; const sigue = App.ruta === ruta && S.cola.length === Q.length && S.T, p = sigue ? S.ahora() : 0, k = sigue ? S.segEn(p) : 0, d = sigue ? p - S.T.seg[k].t : 0, son = sigue && S.sonando;
    S.pausa(); S.bucle = null; App.parte = ''; if (!sigue) S.op.escala = 1; S.pos = 0; S.preparar(Q); App.ruta = ruta; mide(S.T); S.pos = sigue ? Math.min(F[k].t + d, F[k].fin - 0.02) : 0; App.pintaRep();
    if (son) { const e = S.op.entrada; S.op.entrada = 0; S.play(S.pos); S.op.entrada = e; }
  }
  /* el número en el que se está: el que se espera o el que suena */
  const num = () => esp >= 0 ? esp : mia() ? de[S.segEn(S.ahora())] : N.findIndex(n => n.a >= 0), dePag = p => N.findIndex(n => p >= n.pag && p < n.pag + n.cuantas);

  Z.html = function (numeros, L, M, r) {
    N = numeros; Q = M; ruta = r; esp = -1; arr = false; de = []; txt = ''; vt = -1; cual = -2; F = null; tot = 0;
    N.forEach((n, i) => { n.T = L.slice(n.pag, n.pag + n.cuantas).map((x, j) => ({ t: x.t, pag: n.pag + j, k: M.indexOf(x) })); const K = n.T.map(x => x.k).filter(k => k >= 0); n.a = K.length ? K[0] : -1; n.z = K.length ? K[K.length - 1] : -1; for (const k of K) de[k] = i; });
    marca();
    return `<div id="sesb"><p id="atnow" aria-live="off"></p><p class="sr" role="status" id="sesv"></p><div class="sest"><span id="sesa"></span><div id="sesp" role="slider" tabindex="0" aria-label="Avance de toda la sesión" aria-valuemin="0"><div class="tr"></div><i></i><output hidden></output></div><span id="sesr"></span></div><div class="sesm">${boton('sesant', 'izq', 'Set', { d: 'aria-label="Set anterior"' })}${boton('sesmen', '', '−10 s', { c: 'd10', d: 'aria-label="−10 s, atrasar"' })}${boton('sesmas', '', '+10 s', { c: 'd10', d: 'aria-label="+10 s, adelantar"' })}<button type="button" class="b" data-a="sessig" aria-label="Set siguiente"><span>Set</span>${ic('der')}</button>${boton('seslis', 'lista', 'Lista')}</div></div>`;
  };
  Z.abre = function () {
    /* si suena otra cosa no se corta: la sesión entra en el reproductor al tocarla */
    if (Q.length) { if (!S.sonando || App.ruta === ruta) carga(); if (!F) mide(S.compon(Q)); } else F = []; viva = true;
    $('#sesp .tr').innerHTML = N.map(n => n.a < 0 ? '<span class="mudo"></span>' : `<span style="flex-grow:${Math.max(n.d, 1)};--c:${n.c}"></span>`).join('');
    const b = $('#sesp'); b.setAttribute('aria-valuemax', Math.round(tot)); if (!Q.length) b.parentNode.hidden = true;
    const ve = e => { const q = sitio(e.clientX), n = N[q.i], o = $('output', b), w = b.clientWidth; if (!n) return; o.hidden = false; o.textContent = (n.a < 0 ? '' : dur(q.s / S.op.escala) + ' · ') + n.num + '. ' + n.n + (n.a < 0 ? '' : ' · ' + Q[S.segEn(pos(q.s))].t); const m = o.offsetWidth / 2; o.style.left = Math.max(0, Math.min(w - 2 * m, q.x - m)) + 'px'; if (arr) $('i', b).style.transform = `translateX(${q.x}px)`; };
    const sinVer = () => { $('output', b).hidden = true; };
    b.addEventListener('pointerdown', e => { if (e.button) return; arr = true; try { b.setPointerCapture(e.pointerId); } catch (x) { /* sin captura también vale */ } carga(); ve(e); });
    b.addEventListener('pointermove', e => { if (arr || e.pointerType === 'mouse') ve(e); });
    b.addEventListener('pointerup', e => { if (!arr) return; arr = false; sinVer(); const q = sitio(e.clientX); if (N[q.i].a < 0) irN(q.i); else irP(pos(q.s)); });
    b.addEventListener('pointercancel', () => { arr = false; sinVer(); pinta(); }); b.addEventListener('pointerleave', () => { if (!arr) sinVer(); });
    /* si ya iba por la mitad, el atril se abre por donde va */
    if (mia() && (S.sonando || S.pos > 0)) { if (!S.sonando && S.paradas.some(c => Math.abs(c - S.pos) < 0.05)) { S.pos = S.paradas.find(c => Math.abs(c - S.pos) < 0.05); espera(); } else Atril.ve(pagDe(S.segEn(S.ahora()))); }
    else if (N[0].a < 0) esp = 0;
    pinta();
  };
  Z.cierra = () => { viva = false; esp = -1; arr = false; };
  const pagDe = k => N[de[k]].T.find(x => x.k === k).pag;

  /* ---------- la barra ---------- */
  function sitio(cx) {
    const b = $('#sesp'), T = $$('.tr span', b), x = Math.max(0, Math.min(b.clientWidth, cx - b.getBoundingClientRect().left)); let i = 0; while (i < T.length - 1 && x >= T[i + 1].offsetLeft - 1) i++;
    const n = N[i], t = T[i]; return { i, x, s: n.a < 0 ? 0 : n.s + Math.max(0, Math.min(1, (x - t.offsetLeft) / t.offsetWidth)) * n.d };
  }
  function pinta() {
    if (!viva || !$('#sesb')) return; ahora(); if (!Q.length) return;
    const b = $('#sesp'), T = $$('.tr span', b), i = num(), n = N[i], p = mia() ? S.ahora() : 0, mudo = n.a < 0, s = mudo || esp >= 0 ? (mudo ? antesDe(i) : n.s) : seg(p), f = mudo ? 0.5 : Math.max(0, Math.min(1, (s - n.s) / n.d)), e = S.op.escala;
    if (i !== cual) { cual = i; T.forEach((t, k) => t.style.setProperty('--p', k < i ? '100%' : '0%')); } T[i].style.setProperty('--p', f * 100 + '%');
    if (!arr) $('i', b).style.transform = `translateX(${T[i].offsetLeft + f * T[i].offsetWidth}px)`;
    const a = dur(s / e), r = `quedan ${dur((tot - s) / e)}`; if ($('#sesa').textContent !== a) $('#sesa').textContent = a; if ($('#sesr').textContent !== r) $('#sesr').textContent = r;
    if (Math.round(s) !== vt) { vt = Math.round(s); b.setAttribute('aria-valuenow', vt); } const v = `${a}, número ${n.num}, ${n.n}`; if (b.getAttribute('aria-valuetext') !== v && (!S.sonando || document.activeElement !== b || vt % 10 === 0)) b.setAttribute('aria-valuetext', v);
  }
  /* los segundos de música que van antes de un número que no suena */
  const antesDe = i => { for (let k = i; k < N.length; k++) if (N[k].a >= 0) return N[k].s; return tot; };
  function ahora() {
    const z = $('#atnow'), i = num(), n = N[i] || N[0], de0 = `Número ${n.num} de ${N[N.length - 1].num}`; let h, v = '';
    if (esp >= 0) {
      const q = n.quien ? ` · arranca ${esc(n.quien)}` : '', m = n.a < 0;
      h = m ? `<span>${de0} · <b>${esc(n.n)}</b>${n.min ? ` · ${n.min} min` : ' · sin música en Atril'}${q}</span>` : `<span>Sigue el ${esc(n.num)}, <b>${esc(n.n)}</b>: ${n.T.map(x => esc(x.t)).join(', ')}${q}</span>`; v = m ? `Ahora, ${n.n}. Barra espaciadora para seguir.` : `Parado. Sigue el ${n.num}, ${n.n}. Barra espaciadora para continuar.`;
      h += `<button type="button" class="b p" data-a="sescon">${ic('play', 'lleno')}<span>${m ? 'Seguir' : 'Continuar'} <small class="tec">barra espaciadora</small></span></button>`;
    } else if (mia() && S.sonando) {
      const p = S.ahora(), k = S.segEn(p), it = Q[k], c = S.compasEn(p), R = S.T.seg[k].R, des = k < n.z ? Q[k + 1] : null, sig = N[i + 1];
      h = `<span>${de0} · <b>${esc(it.t)}</b>${S.enCuenta() ? ' · compás de entrada' : `${it.x > 1 ? ` · vuelta ${Math.min(it.x, (c.v || 0) + 1)} de ${it.x}` : ''} · compás ${R.bars[c.bar].no || c.bar + 1}`}${des ? ` · después: <b>${esc(des.t)}</b>` : sig ? ` · después: ${para() ? 'parada y ' : ''}<b>${esc(sig.n)}</b>` : ' · es el último'}</span>`;
    } else if (mia() && S.pos > 0) h = `<span>${de0} · <b>${esc(Q[S.segEn(S.pos)].t)}</b> · en pausa<span class="tec">. Barra espaciadora para seguir</span></span>`;
    else h = Q.length ? `<span>${UI.n(N.length, 'número', 'números')} y ${UI.n(Q.length, 'tune', 'tunes')} con música. Pulsa reproducir<span class="tec"> o la barra espaciadora</span>.</span>` : '<span>Esta sesión no tiene música que reproducir.</span>';
    if (h !== txt || !z.firstChild) { txt = h; z.innerHTML = h; $('#sesb').classList.toggle('esp', esp >= 0); const s = $('#sesv'); if (s.textContent !== v) s.textContent = v; }
  }

  /* ---------- moverse ---------- */
  function irP(p) { esp = -1; carga(); if (S.bucle) S.ponBucle(null); S.ir(p); Atril.ve(pagDe(S.segEn(S.pos))); pinta(); }
  function irN(i) {
    const n = N[i = Math.max(0, Math.min(N.length - 1, i))]; if (n.a >= 0) { irP(F[n.a].t); Atril.ve(n.pag); return; }
    carga(); S.pausa(); esp = i; Atril.ve(n.pag); pinta();
  }
  const salta = s => { if (!Q.length) return; carga(); const i = num(), x = esp >= 0 ? antesDe(i) : seg(S.ahora()); irP(x + s * S.op.escala >= tot ? F[F.length - 1].fin - 0.02 : pos(Math.max(0, x + s * S.op.escala))); };
  const otro = d => { carga(); const i = num(), n = N[i]; if (d < 0 && esp < 0 && mia() && (seg(S.ahora()) - n.s) / S.op.escala > 3) return irN(i); irN(i + d); };
  /* se ha acabado un número: se enseña el que viene y se espera */
  function espera() { const k = S.segEn(S.pos); esp = de[k - 1] + 1; Atril.ve(N[esp].pag); txt = ''; pinta(); }
  function sigue() {
    if (esp < 0 || S.cargando) return; carga(); const n = N[esp];
    if (n.a >= 0) { esp = -1; if (S.bucle) S.ponBucle(null); Atril.ve(n.pag); S.play(F[n.a].t); return; }
    if (esp === N.length - 1) { esp = -1; if (Q.length) S.pos = 0; pinta(); return UI.aviso('Fin de la sesión.'); }
    esp++; if (!para() && N[esp].a >= 0) return sigue(); Atril.ve(N[esp].pag); pinta();
  }
  /* el botón de reproducir: desde la página que se ve. Si es la del tune que estaba en pausa, sigue por donde iba */
  Z.toca = function () {
    if (S.cargando) return; if (mia() && S.sonando) return S.pausa(); carga(); const pg = Atril.pag(), i = dePag(pg), n = N[i]; if (esp === i) return sigue(); if (n.a < 0) { esp = i; return sigue(); }
    const x = n.T.find(t => t.pag >= pg && t.k >= 0), k = x ? x.k : n.a; esp = -1; if (S.bucle) S.ponBucle(null); S.play(S.segEn(S.pos) === k ? S.pos : F[k].t);
  };
  const espacio = () => { if (!(mia() && S.sonando) && esp >= 0) sigue(); else Z.toca(); };

  /* ---------- la lista ---------- */
  function lista() {
    const i = num(), pg = Atril.pag(), SE = Sets.todasSes(), d = hoja('Toda la sesión', `<div class="seslis"><label class="par"><input type="checkbox" id="sespar"${para() ? ' checked' : ''}><span>Parar después de cada set y esperar</span></label>${SE.reduce((a, x) => a + x[1].length, 0) > 1 ? `<label class="c">Ir a otra sesión<select id="sesotra">${SE.map(([t, L]) => `<optgroup label="${t}">${L.map(([id, n]) => `<option value="${esc(id)}"${'ses-' + id === ruta ? ' selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select></label>` : ''}<ol>${N.map((n, j) => `<li${j === i ? ' aria-current="true"' : ''}><button type="button" class="nu" data-n="${j}"><span>${esc(n.num)}. ${esc(n.n)}</span><small>${n.a >= 0 ? dur(n.s / S.op.escala) : n.min ? n.min + ' min' : 'sin música'}</small></button>${n.min ? '' : n.T.map(x => `<button type="button" class="tu" data-k="${x.k}" data-g="${x.pag}"${x.pag === pg ? ' aria-current="true"' : ''}><span>${esc(x.t)}</span>${x.k < 0 && n.a >= 0 ? '<small>sin música</small>' : ''}</button>`).join('')}</li>`).join('')}</ol></div>`, () => Atril.foco());
    const c = $('li[aria-current]', d); if (c && i) { c.scrollIntoView({ block: 'center' }); $('.nu', c).focus({ preventScroll: true }); }
    d.addEventListener('click', e => { const n = e.target.closest('[data-n]'), t = e.target.closest('[data-k]'); if (!n && !t) return; d.close(); if (n) return irN(+n.dataset.n); if (+t.dataset.k >= 0) irP(F[+t.dataset.k].t); else { irN(dePag(+t.dataset.g)); Atril.ve(+t.dataset.g); } });
    $('#sespar', d).addEventListener('change', e => { G.prefs.parases = e.target.checked; App.mudo = true; G.guardaPrefs(); App.mudo = false; marca(); if (mia()) carga(true); else if (Q.length) mide(S.compon(Q)); txt = ''; pinta(); });
    const o = $('#sesotra', d); if (o) o.addEventListener('change', () => { const id = o.value; d.close(); S.pausa(); Sets.atrilSes(id); if (location.hash !== '#ses-' + id) location.hash = 'ses-' + id; });
  }
  Object.assign(App.acciones, { sesant: () => otro(-1), sessig: () => otro(1), sesmen: () => salta(-10), sesmas: () => salta(10), seslis: lista, sescon: () => { sigue(); Atril.foco(); } });

  S.al(q => {
    if (!viva) return; if (q === 'estado' && S.sonando && esp >= 0) esp = -1; if (q === 'espera' && mia()) return espera();
    if (q === 'fin' && mia() && de[Q.length - 1] < N.length - 1) { esp = de[Q.length - 1] + 1; Atril.ve(N[esp].pag); } if (q === 'pos' || q === 'estado' || q === 'tempo' || q === 'fin') pinta();
  });
  addEventListener('resize', () => { if (viva) requestAnimationFrame(pinta); });
  /* al tocar un botón con el dedo o el ratón, el foco vuelve a la página: así la barra espaciadora no lo pulsa otra vez */
  document.addEventListener('click', e => { if (viva && e.detail && e.target.closest('#atril button') && !$('dialog')) Atril.foco(); });
  /* antes que los demás atajos. Las flechas mueven el tiempo solo con la barra de la sesión elegida; si no, pasan la página, que es lo que hacen los pedales */
  addEventListener('keydown', e => {
    if (!viva || e.ctrlKey || e.metaKey || e.altKey) return; if ($('dialog')) { e.stopPropagation(); return; }
    const hecho = f => { e.preventDefault(); e.stopPropagation(); f(); };
    if (e.code === 'Space' || e.key === ' ') { if (e.target.closest && e.target.closest('button,a,input,select')) return; return hecho(() => { if (!e.repeat) espacio(); }); }
    if (e.key === 'l' || e.key === 'L') return hecho(lista); if (!e.target || e.target.id !== 'sesp') return;
    const s = { ArrowLeft: -10, ArrowDown: -10, ArrowRight: 10, ArrowUp: 10 }[e.key]; if (s) return hecho(() => salta(s)); if (e.key === 'Home') hecho(() => irN(0)); if (e.key === 'End') hecho(() => irN(N.length - 1));
  }, true);
  root.Sesion = Z;
})(self);
