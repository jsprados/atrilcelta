/* Práctica: notas pedales que suenan solas, el registro de lo que se ha tocado y el atajo del modo atril.
   El registro se guarda solo en este aparato. */
(function (root) {
  'use strict';
  const { $, $$, esc, ic, boton, aviso } = UI, S = Sonido, D = Datos, G = Guardar, P = {};
  P.NOTAS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  P.nombre = i => Partitura.nombre(P.NOTAS[i], G.prefs.latino);
  P.tonos = v => [0, 3, 6, 9, 12].map(n => `<option value="${n}"${(v || 0) === n ? ' selected' : ''}>${n ? '+' + n + ' semitonos' : 'El de siempre'}</option>`).join('');

  /* ---------- notas pedales ---------- */
  const X = { pc: null, q: false, v: 0.6, cent: 0 };
  const suena = () => { if (X.pc === null) { S.audio(); } S.pedal('libre', X.pc, { q: X.q, v: X.v, cent: X.cent }); for (const b of $$('[data-ped]')) b.setAttribute('aria-pressed', +b.dataset.ped === X.pc); };
  const para = () => { if (X.pc === null) return; X.pc = null; suena(); };
  function pedales() {
    Taller.marco(`<h2>Notas pedales</h2><p class="nota">Toca una nota para que suene seguida y vuelve a tocarla para pararla. Sigue sonando mientras usas el resto de la página.</p><div class="chips w" role="group" aria-label="Nota">${P.NOTAS.map((n, i) => `<button type="button" class="chip" data-ped="${i}" aria-pressed="${X.pc === i}">${esc(P.nombre(i))}</button>`).join('')}</div>
<label class="chk"><input type="checkbox" id="dq"${X.q ? ' checked' : ''}> Con la quinta</label><label class="c">Volumen<input type="range" id="dv" min="0" max="1.4" step="0.05" value="${X.v}"></label><label class="c">Ajuste fino, en centésimas de semitono<input type="number" id="dc" min="-50" max="50" value="${X.cent}"></label>`);
    $('#dq').addEventListener('change', e => { X.q = e.target.checked; if (X.pc !== null) suena(); });
    $('#dv').addEventListener('input', e => { X.v = +e.target.value; if (X.pc !== null) suena(); });
    $('#dc').addEventListener('change', e => { X.cent = Math.max(-50, Math.min(50, +e.target.value || 0)); if (X.pc !== null) suena(); });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-ped]'); if (b) { const i = +b.dataset.ped; X.pc = X.pc === i ? null : i; suena(); }
    if (e.target.closest('button[data-a=micro]')) para(); /* el afinador oiría la nota */
  }, true);

  /* ---------- registro de práctica ---------- */
  const CLAVE = 'atril-practica', PASO = 5;
  const lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } };
  const dia = (atras) => { const d = new Date(); d.setDate(d.getDate() - (atras || 0)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  setInterval(() => {
    const son = S.sonando, T = root.Taller; if (!son && !(T && (T.metro.on || T.afina.on))) return;
    const R = lee(), h = dia(), q = R[h] || (R[h] = { s: 0, t: [] }); q.s += PASO;
    if (son && S.cola.length) { const it = S.cola[S.segEn(S.ahora())]; if (it && D.id.has(it.id) && !q.t.includes(it.id)) q.t.push(it.id); }
    const dias = Object.keys(R).sort(); while (dias.length > 60) delete R[dias.shift()];
    try { localStorage.setItem(CLAVE, JSON.stringify(R)); } catch (e) { /* sin sitio donde guardar: no se apunta */ }
    if ($('.practica')) practica();
  }, PASO * 1000);
  const rato = s => s < 60 ? 'menos de un minuto' : s < 3600 ? Math.round(s / 60) + ' min' : Math.floor(s / 3600) + ' h ' + Math.round(s % 3600 / 60) + ' min';
  function practica() {
    const R = lee(), hoy = R[dia()] || { s: 0, t: [] }, L = Array.from({ length: 7 }, (_, i) => dia(i)), sem = L.reduce((a, d) => a + (R[d] ? R[d].s : 0), 0), tunes = hoy.t.filter(i => D.id.has(i));
    Taller.marco(`<div class="practica"><h2>Mi práctica</h2><p class="nota">Cuenta el tiempo con el reproductor, el metrónomo o el afinador en marcha. Se guarda solo en este aparato.</p><table class="practica-t"><tbody><tr><td>Hoy</td><td>${hoy.s ? rato(hoy.s) : 'nada todavía'}</td></tr><tr><td>Últimos siete días</td><td>${sem ? rato(sem) : 'nada todavía'}</td></tr></tbody></table>${tunes.length ? `<h3>Tocado hoy</h3><ul>${tunes.map(i => `<li><a href="#t-${i}">${esc(D.id.get(i).t)}</a></li>`).join('')}</ul>` : ''}${Object.keys(R).length ? `<div class="fila-b">${boton('borrapractica', 'x', 'Borrar el registro', { c: 'mini' })}</div>` : ''}</div>`);
  }
  P.ver = h => h === 'pedales' ? pedales() : practica();
  Object.assign(App.acciones, { borrapractica: () => UI.pregunta('Borrar el registro', 'Se borra el tiempo y los tunes apuntados en este aparato.', 'Borrar', () => { try { localStorage.removeItem(CLAVE); } catch (e) { /* nada que borrar */ } practica(); }) });

  /* la tecla M abre y cierra el modo atril */
  document.addEventListener('keydown', e => {
    if (e.key !== 'm' && e.key !== 'M' || e.ctrlKey || e.altKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || $('dialog')) return;
    if (!$('#atril').hidden) Atril.cierra(); else if (App.o && App.legibles(App.o).length) App.abreAtril(false);
  });
  root.Practica = P;
})(self);
