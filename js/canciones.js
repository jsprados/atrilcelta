/* Canciones: lista por temas, letra con acordes, fichas de los cancioneros y letra propia de cada cual.
   Letra y melodía completas solo van las de dominio público; de las demás hay ficha con el libro y la página. */
(function (root) {
  'use strict';
  const { $, $$, esc, ic, boton, icono, aviso } = UI, D = Datos, G = Guardar, S = Sonido, C = { q: '', con: '1', tema: '', libro: '', n: 0 };
  const TEMAS = { amor: 'Amor', despedida: 'Despedida', 'emigración': 'Emigración', historia: 'Historia', taberna: 'Taberna', humor: 'Humor', tierra: 'Tierra', ciudad: 'Ciudad', mar: 'Mar', camino: 'Camino', infantil: 'Infantil', fe: 'Fe' };
  const todas = () => D.tunes.filter(o => o.b === 'ca'), pref = () => G.prefs;
  C.TEMAS = TEMAS;

  /* ---------- letra ---------- */
  const nomAc = (t, tr, K) => t.split(' ').map(x => { const y = tr && Abc.parseChord(x) ? Abc.chordIn(x, tr, K) : x; return Partitura.nombre(y, pref().latino); }).join(' ');
  const ancho = t => t.length + (/m/.test(t) ? 0.4 : 0); /* la eme es más ancha que las otras letras */
  /* un renglón «[G]In a field by the [D7]river» → palabras con su acorde encima, sin partir ninguna */
  C.renglon = function (l, ac, tr, K) {
    if (!ac) return esc(D.sinAc(l)); const P = []; let pal = [], a = null; const cierra = () => { if (pal.length) P.push(pal); pal = []; };
    for (const t of l.split(/(\[[^\]]+\]|\s+)/)) { if (!t) continue; if (/^\[/.test(t)) { if (a) pal.push([a, '']); a = t.slice(1, -1); } else if (/^\s/.test(t)) { if (a) { pal.push([a, '']); a = null; } cierra(); } else { pal.push([a, t]); a = null; } }
    /* un acorde suelto al final va pegado a la última palabra, para que no quede solo en un renglón */
    if (a && !pal.length && P.length) { P[P.length - 1].push([null, ' '], [a, '']); a = null; } if (a) pal.push([a, '']); cierra();
    return P.map(w => { const h = w.map(([c, t]) => c ? `<span class="ac" data-c="${esc(nomAc(c, tr, K))}" style="--n:${ancho(nomAc(c, tr, K))}">${esc(t) || '&#8203;'}</span>` : esc(t)).join(''); return w.some(x => x[0]) ? `<span class="pal">${h}</span>` : h; }).join(' ');
  };
  C.html = (E, ac, tr, desde, K) => E.map((e, i) => i < (desde || 0) ? '' : `<div class="est">${e.map((p, k) => p[0] === 2 ? '<p class="rep">Estribillo</p>' : `<div class="${p[0] === 1 ? 'estr' : 'ver'}">${p[0] === 1 ? '<b class="eti">Estribillo</b>' : !k && E.length > 1 ? `<b class="eti n">${i + 1}</b>` : ''}${p.slice(1).map(l => `<p${ac && /\[/.test(l) ? ' class="cac"' : ''}>${C.renglon(l, ac, tr, K)}</p>`).join('')}</div>`).join('')}</div>`).join('');
  /* letra pegada por quien usa la página: vale con [acordes] dentro o con una línea de acordes encima de cada renglón */
  /* un acorde escrito como lo escribe la gente: Am7, F#m, Bb/D, y también SOL7 o LAm */
  const AC = /^\(?(?:[A-G]|DO|RE|MI|FA|SOL|LA|SI)[#b♯♭]?(?:maj|min|dim|aug|sus|add|m|M|\+|°|º)?\d{0,2}(?:(?:sus|add|maj|dim|[#b♯♭])\d{1,2})*(?:\/(?:[A-G]|DO|RE|MI|FA|SOL|LA|SI)[#b♯♭]?)?\)?$/, LAT = { DO: 'C', RE: 'D', MI: 'E', FA: 'F', SOL: 'G', LA: 'A', SI: 'B' };
  const soloAc = l => !!l.trim() && l.trim().split(/\s+/).every(x => AC.test(x)), ingles = x => x.replace(/^\(|\)$/g, '').replace(/^(DO|RE|MI|FA|SOL|LA|SI)|(?<=\/)(DO|RE|MI|FA|SOL|LA|SI)/g, t => LAT[t]).replace(/♯/g, '#').replace(/♭/g, 'b').replace(/°|º/g, 'dim');
  C.leer = function (t) {
    const L = t.replace(/\r/g, '').replace(/\t/g, '    ').split('\n').map(l => l.replace(/\{(?:t|title|st|subtitle|c|comment)[^}]*\}/gi, '')), R = [];
    for (let i = 0; i < L.length; i++) {
      if (!/\[/.test(L[i]) && soloAc(L[i])) { const s = L[i + 1]; if (s && s.trim() && !soloAc(s)) { let o = s.padEnd(L[i].length); for (const m of [...L[i].matchAll(/\S+/g)].reverse()) { let k = m.index; while (o[k] === ' ' && /\S/.test(o.slice(k))) k++; if (k && /\S/.test(o[k - 1]) && /\S/.test(o[k] || '') && (k < 2 || o[k - 2] === ' ')) k--; /* encima de un hueco, va con la palabra que sigue; encima de la segunda letra, con la palabra entera */ o = o.slice(0, k) + '[' + ingles(m[0]) + ']' + o.slice(k); } R.push(o.trimEnd()); i++; } else R.push(L[i].trim().split(/\s+/).map(x => '[' + ingles(x) + ']').join(' ')); } else R.push(L[i].trimEnd().replace(/\[([^\]]+)\]/g, (m, x) => AC.test(x.trim()) ? '[' + ingles(x.trim()) + ']' : m));
    }
    const E = []; let e = null; for (const l of R) { if (!l.trim()) { e = null; continue; } if (!e) { e = [[0]]; E.push(e); } if (/^\W*(estribillo|chorus|coro|soc)\W*$/i.test(l)) { e[0][0] = 1; continue; } if (/^\W*eoc\W*$/i.test(l)) continue; e[0].push(l); } for (const x of E) if (x[0].length === 1) x[0][0] = 2; return E;
  };
  C.mia = o => G.marcas.letra && G.marcas.letra[D.familia(o)] || '';
  C.letraDe = o => { const m = C.mia(o); return o.le || (m ? C.leer(m) : null); };
  /* texto para copiar: los acordes en su línea, encima de la letra */
  C.texto = function (o, tr, ac) {
    const f = l => { if (!ac || !/\[/.test(l)) return D.sinAc(l); let a = '', b = ''; for (const t of l.split(/(\[[^\]]+\])/)) { if (/^\[/.test(t)) { const n = nomAc(t.slice(1, -1), tr, o.k); a = a.padEnd(Math.max(b.length, a ? a.length + 1 : 0)); if (a.length > b.length) b = b.padEnd(a.length); a += n; } else b += t; } return a.trimEnd() + '\n' + b.trimEnd(); };
    return o.t + '\n' + (o.c ? o.c + '\n' : '') + '\n' + C.letraDe(o).map(e => e.map(p => p[0] === 2 ? '(Estribillo)' : (p[0] === 1 ? 'Estribillo\n' : '') + p.slice(1).map(f).join('\n')).join('\n')).join('\n\n') + '\n';
  };
  /* fichero ChordPro */
  C.chordpro = function (o, tr) {
    const k = o.k && (tr ? Abc.keyName(Abc.newKey(Abc.parseKey(o.k), tr)) : o.k), f = l => l.replace(/\[([^\]]+)\]/g, (m, x) => '[' + x.split(' ').map(y => tr && Abc.parseChord(y) ? Abc.chordIn(y, tr, o.k) : y).join(' ') + ']').replace(/\u2011/g, '-');
    return ['{title: ' + o.t + '}', ...(o.c ? ['{subtitle: ' + o.c + '}'] : []), ...(k ? ['{key: ' + k + '}'] : []), ...(o.m ? ['{time: ' + o.m + '}'] : []), ...(o.bp ? ['{tempo: ' + o.bp + '}'] : []), '', ...C.letraDe(o).flatMap(e => [...e.flatMap(p => p[0] === 2 ? ['{chorus}'] : p[0] === 1 ? ['{start_of_chorus}', ...p.slice(1).map(f), '{end_of_chorus}'] : p.slice(1).map(f)), ''])].join('\n').trimEnd() + '\n';
  };
  const tonos = `<div class="grupo" role="group" aria-label="Transportar">${icono('tr', 'menos', 'Bajar medio tono', 'data-v="-1"')}<output id="otr"></output>${icono('tr', 'mas', 'Subir medio tono', 'data-v="1"')}</div>`;
  const nota = n => esc(Partitura.nombre(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'][(n % 12 + 12) % 12], pref().latino)) + (Math.floor(n / 12) - 1);
  /* tunes con la melodía de la canción, uno por familia */
  const suenan = o => { const F = new Set(); return (o.mel || []).map(i => D.id.get(i)).filter(v => v && v.abc && !F.has(D.familia(v)) && F.add(D.familia(v))); };
  /* otras canciones que se cantan con la misma melodía */
  const otras = o => [...new Set([D.familia(o), ...(o.mel || []).filter(i => D.id.has(i)).map(i => D.familia(D.id.get(i)))].flatMap(f => [...(D.letra.get(f) || []), ...(D.fam.get(f) || [])]))].map(i => D.id.get(i)).filter(v => v && v.b === 'ca' && v.id !== o.id);
  /* ---------- qué se ve de una canción: partitura, letra y acordes, juntos o por separado ---------- */
  /* pref().vc guarda las letras p, l y a de lo elegido. Si una canción no tiene algo, se enseña lo que haya */
  C.ve = function (o) { const L = C.letraDe(o), ha = { p: !!o.abc, l: !!L, a: D.conAc(o, L) }, q = pref().vc || 'pla', v = { p: ha.p && q.includes('p'), l: ha.l && q.includes('l'), a: ha.a && q.includes('a') }; if (!v.p && !v.l && !v.a) { v.l = ha.l; v.p = ha.p && !ha.l; } return Object.assign(v, { ha }); };
  C.pon = function (q) { G.prefs.vc = [...new Set((pref().vc || 'pla') + q)].join(''); App.mudo = true; G.guardaPrefs(); App.mudo = false; };
  C.tabCancion = function (c) {
    const o = App.o, v = C.ve(o), T = [['p', 'Partitura'], ['l', 'Letra'], ['a', 'Acordes']].filter(([k]) => v.ha[k]);
    c.innerHTML = `${T.length > 1 ? `<div class="barra fila-b ver" role="group" aria-label="Qué se ve de la canción"><span>Ver</span>${T.map(([k, t]) => `<button type="button" class="b mini" data-a="vecan" data-v="${k}" aria-pressed="${v[k]}">${t}</button>`).join('')}</div>` : ''}${v.p ? '<div id="cpar"></div>' : ''}${v.l ? '<div id="clet"></div>' : ''}${v.a && !v.p && !v.l ? '<div id="crej"></div>' : ''}`;
    if (v.p) App.tabPartitura($('#cpar')); if (v.l) C.tabLetra($('#clet'));
    const r = $('#crej'); if (r) { const t = App.abcActual(), R = t && Abc.parse(t); r.innerHTML = R && R.bars.some(b => b.chords.length) ? App.rejilla(Acordes.partes(R), pref().latino, true) + `<p class="nota">${esc(D.deAcordes(o))}</p>` : `<div class="letra con" lang="${o.lg || 'en'}">${C.html(C.letraDe(o), true, App.tr, 0, o.k)}</div>`; if (R) App.vistas.push({ id: o.id, rej: r, pane: $('#ficha') }); }
  };
  C.tabLetra = function (c) {
    const o = App.o, E = C.letraDe(o), ve = C.ve(o), jun = ve.p, hay = E.some(e => e.some(p => p.slice(1).some(l => /\[/.test(l)))), ac = hay && ve.a, mia = !o.le, M = suenan(o),
      LA = mia || !hay || o.ap ? [] : o.mu.filter(x => !/^(SITM|MOF|JOA|JOF)$/.test(x[0])), dac = LA.length ? 'Acordes a partir de ' + LA.map(x => '[' + esc(D.citaLib(x)) + ']').join(' y ') + ', simplificados, y repartidos por las demás estrofas' : 'Acordes puestos aquí';
    c.innerHTML = `<div class="barra fila-b">${hay && !jun ? tonos : ''}<div class="grupo" role="group" aria-label="Tamaño de la letra">${icono('zletra', 'chica', 'Letra más pequeña', 'data-v="-1"')}${icono('zletra', 'grande', 'Letra más grande', 'data-v="1"')}</div>${boton('copialetra', 'copia', '<span class="largo">Copiar</span>', { c: 'mini', d: 'aria-label="Copiar la letra" title="Copiar la letra"' })}${jun ? '' : boton('descarga', 'baja', '<span class="largo">Descargar</span>', { c: 'mini', d: 'aria-label="Descargar o imprimir" title="Descargar o imprimir"' })}<button type="button" class="b mini" data-a="sube" aria-pressed="false" title="La letra sube sola mientras tocas">Desplazar</button></div>
<div class="letra${ac ? ' con' : ''}" lang="${o.lg || 'en'}" style="font-size:${Math.round(18 * (pref().zl || 1) * 10) / 10}px">${C.html(E, ac, App.tr, 0, o.k)}</div>
<p class="nota">${mia ? 'Letra que has pegado tú. Solo la ves tú.' : !hay ? `Letra de dominio público, copiada de [${esc(D.citaLib(o.mu[0]))}]. El libro la trae sin música y sin acordes.${M.length ? ' La melodía está en la biblioteca, con su partitura: ' + M.map(v => `<a href="#t-${v.id}">${esc(v.t)}</a>`).join(' y ') + '.' : ''}` : o.dl ? `Letra de dominio público, copiada de [${esc(D.citaLib(o.dl))}]. ${dac} [Propuesta].` : `Letra de dominio público. ${dac} [Propuesta].`} ${!mia && hay && !o.sy ? 'La partitura no se copia porque no está claro de quién es la melodía.' : ''}</p>${o.sy && o.rg ? `<p class="nota">La melodía va de <b>${nota(o.rg[0] + App.tr)}</b> a <b>${nota(o.rg[1] + App.tr)}</b>${App.tr ? ' en el tono que has puesto' : ''}. C4 es el do central: si te queda alta o baja, cambia el tono arriba.</p>` : ''}`;
    const t = jun ? null : $('#otr'); if (t) t.textContent = App.tr ? (App.tr > 0 ? '+' : '−') + Math.abs(App.tr) : 'Tono'; paraSubir(); columnas();
  };

  /* en pantallas anchas, una letra larga va en dos columnas para verla entera */
  function columnas() { const l = $('.letra'), Z = $('#ficha'); if (!l) return; l.classList.remove('col2'); if (l.parentNode.clientWidth > 760 && l.scrollHeight > Z.clientHeight * 0.5) l.classList.add('col2'); }

  /* ---------- ficha: contexto y libros ---------- */
  const enlaces = C.enlaces = o => `<div class="fila-b">${[['Letra y versiones', 'https://www.google.com/search?q=' + encodeURIComponent('"' + o.t + '" irish song lyrics')], ['YouTube', 'https://www.youtube.com/results?search_query=' + encodeURIComponent(o.t + ' irish song')]].map(([n, u]) => `<a class="b mini" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${ic('sale')}${n}</a>`).join('')}</div>`;
  C.tabFicha = function (c) {
    const o = App.o, mel = (o.mel || []).map(i => D.id.get(i)).filter(v => v && v.b !== 'ca'), otr = otras(o), mia = C.mia(o), us = !o.abc && o.us ? o.us.filter(x => Abc.parseChord(x)) : [];
    c.innerHTML = `${o.no ? `<div class="hist"><p>${Historia.citas(o.no)}</p></div>` : ''}${!o.le ? `<p class="nota">Aquí va solo la ficha: no consta que la letra y la música sean de dominio público, y esta página la puede ver cualquiera.${mia ? '' : ' Si tienes el libro, puedes pegar tu letra más abajo.'}</p>` : ''}
<h3>Dónde está</h3><ul class="l">${o.li.map(([b, p]) => `<li><div class="cu"><b>${esc(D.LIB[b][0])}</b><small>[${esc(D.citaLib([b, p]))}] · ${esc(D.LIB[b][1] || '')}</small></div></li>`).join('')}</ul>${o.mu ? `<p class="nota">La ${o.sy ? 'melodía de esta página está tomada de' : D.conAc(o) ? 'música está en' : 'letra de esta página está tomada de'} ${o.mu.map(x => '[' + esc(D.citaLib(x)) + ']').join(' y ')}.${o.dl ? ` La letra, de [${esc(D.citaLib(o.dl))}].` : ''}</p>` : ''}
${mel.length ? `<h3>La misma melodía, sin letra</h3><ul class="l">${mel.map(v => `<li><a href="#t-${v.id}"><span class="nom">${esc(v.t)}</span><small>${esc(D.tipo(v.r))}${v.k ? ' · ' + App.tono(v.k) : ''} · ${esc(D.cita(v))}</small></a></li>`).join('')}</ul>` : ''}
${otr.length ? `<h3>La misma melodía, con otra letra</h3><ul class="l">${otr.map(v => `<li><a href="#t-${v.id}"><span class="nom">${esc(v.t)}</span><small>${v.abc ? 'Con partitura' : v.le ? 'Solo letra' : 'Solo ficha'} · ${esc(D.corta(v))}</small></a></li>`).join('')}</ul>` : ''}
${us.length ? `<h3>Acordes que usa</h3><p class="nota">${us.map(x => '<b>' + esc(Partitura.nombre(x, pref().latino)) + '</b>').join(', ')} [IS p. ${esc((o.li.find(x => x[0] === 'IS') || [])[1])}].${o.k ? ' El tono, ' + App.tono(o.k) + ', se ha deducido de ellos.' : ''}</p><div class="dig" id="dig"></div>` : ''}
${o.le ? '' : `<h3>Mi letra</h3><p class="nota">Pega la letra con los acordes entre corchetes, [G]así, o en una línea encima de cada renglón. Deja una línea en blanco entre estrofas. ${G.modo === 'local' ? 'Se guarda solo en este navegador.' : 'Solo la ves tú.'}</p><label class="sr" for="miletra">Mi letra de ${esc(o.t)}</label><textarea id="miletra" class="abc" rows="${mia ? 12 : 5}" maxlength="8000" spellcheck="false">${esc(mia)}</textarea><div class="fila-b" style="margin-top:8px">${boton('guardaletra', 'hecho', 'Guardar mi letra', { c: 'p' })}</div>`}
<h3>Seguir buscando</h3>${enlaces(o)}`;
    if (us.length) Acordes.cargar().then(() => { const g = $('#dig'); if (g) g.innerHTML = us.slice(0, 12).map(x => { const d = Acordes.digitar(x, pref().afin || 'estandar'), f = d && (d.f[0] || (d.s[0] && d.s[0][0])); return f ? `<figure><figcaption>${esc(Partitura.nombre(x, pref().latino))}</figcaption><button type="button" class="ic" style="width:auto;height:auto;color:var(--ink)" data-a="oye" data-f="${f}" data-t="${pref().afin || 'estandar'}" aria-label="Oír ${esc(x)}">${Acordes.dibujo(f, esc(x))}</button></figure>` : ''; }).join(''); }).catch(() => { });
  };

  /* ---------- lista ---------- */
  const busca = o => o._l || (o._l = o._x + ' ' + D.norm((o.le || []).flatMap(D.estrofa).join(' ')) + ' ' + (o.tm || []).map(t => D.norm(TEMAS[t] || t)).join(' ')), orden = (a, b) => a._o < b._o ? -1 : 1;
  const verso = o => { const l = o.le && o.le[0] && o.le[0][0] && D.sinAc(o.le[0][0][1] || ''); return l ? l.replace(/[,;:]$/, '') + '…' : ''; };
  /* C.con: '1', las que llevan letra; 'p', las que además llevan partitura; '', todas */
  const vale = o => !C.con || (C.con === 'p' ? !!o.abc : !!(o.le || C.mia(o)));
  function filtra() {
    const w = D.norm(C.q).split(' ').filter(Boolean);
    return todas().filter(o => vale(o) && (!C.tema || (o.tm || []).includes(C.tema)) && (!C.libro || o.li.some(x => x[0] === C.libro)) && w.every(x => busca(o).includes(x))).sort((a, b) => w.length ? (b._t.includes(D.norm(C.q)) - a._t.includes(D.norm(C.q))) || orden(a, b) : orden(a, b));
  }
  const fila = o => { const f = D.familia(o), fav = G.marcas.fav[f], v = verso(o); return `<li class="t can" data-id="${o.id}"${App.o && App.o.id === o.id ? ' aria-current="true"' : ''}><a href="#t-${o.id}"><span class="nom">${esc(o.t)}</span>${v ? `<span class="verso" lang="${o.lg || 'en'}">${esc(v)}</span>` : ''}<span class="meta">${o.abc ? C.con ? '' : '<b>Con partitura</b> · ' : o.le ? '<b>Solo letra</b> · ' : C.mia(o) ? '<b>Mi letra</b> · ' : ''}${(o.tm || []).map(t => esc(TEMAS[t] || t)).join(', ')}${o.y ? ' · ' + esc(o.y) : ''} · ${esc(D.corta(o))}</span></a><button type="button" class="ic" data-a="fav" data-f="${esc(f)}" aria-pressed="${!!fav}" aria-label="Favorita: ${esc(o.t)}">${ic('estrella', 'est')}</button></li>`; };
  function pinta() {
    const L = filtra(), u = $('#cl'); if (!u) return; u.innerHTML = L.map(fila).join(''); $('#ccu').textContent = UI.n(L.length, 'canción', 'canciones');
    $('#cva').innerHTML = L.length ? '' : `<div class="vacio"><p>Ninguna canción con eso${C.con === 'p' ? ' entre las que llevan partitura' : C.con ? ' entre las que llevan letra' : ''}.</p>${C.con ? boton('cantodas', '', 'Buscar en todas las fichas') : ''}</div>`;
  }
  function chips() {
    const T = todas(), n = t => T.filter(o => vale(o) && (o.tm || []).includes(t)).length;
    UI.casillas($('#cch'), [{ t: 'Con letra', n: T.filter(o => o.le || C.mia(o)).length, on: C.con === '1', d: 'data-a="cancon" data-v="1"' }, { t: 'Con partitura', n: T.filter(o => o.abc).length, on: C.con === 'p', d: 'data-a="cancon" data-v="p"' }, { t: 'Todas', n: T.length, on: !C.con, d: 'data-a="cancon" data-v=""' }].concat(Object.keys(TEMAS).filter(t => n(t) || C.tema === t).sort((a, b) => n(b) - n(a)).map(t => ({ t: TEMAS[t], n: n(t), on: C.tema === t, d: `data-a="cantema" data-v="${t}"` }))), 'temas', 'Más temas', 3);
  }
  function lista() {
    const L = $('#lista'); L.classList.remove('sininc');
    L.innerHTML = `<div class="busca"><div class="campo">${ic('lupa')}<label class="sr" for="cq">Buscar canción</label><input id="cq" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Título, autor o un trozo de la letra" value="${esc(C.q)}"></div></div><div class="casillas" id="cch" role="group" aria-label="Con letra y por temas"></div><div class="cuenta"><span id="ccu" role="status"></span><select id="cli" aria-label="Libro">${[['', 'Todos los libros'], ...['CL', 'IS', 'BK', 'AL', 'BJ', 'PB', 'CD', 'MOF', 'WAL', 'DOV', 'LI', 'APP', 'HL', 'BE', 'FAM', 'EMI'].map(b => [b, D.LIB[b][2] || D.LIB[b][0].split(/, (?:de|arreglos|for)\b| \(PDF\)| v4/)[0]])].map(([k, t]) => `<option value="${k}"${C.libro === k ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></div><ul id="cl"></ul><div id="cva"></div>`;
    chips(); pinta(); $('#cq').addEventListener('input', e => { C.q = e.target.value; clearTimeout(C.tq); C.tq = setTimeout(pinta, 140); }); $('#cli').addEventListener('change', e => { C.libro = e.target.value; pinta(); });
  }
  C.refresca = () => { if (App.sec === 'canciones' && $('#cl')) { const y = $('#lista').scrollTop; chips(); pinta(); $('#lista').scrollTop = y; } };
  App.secciones.canciones = { lista, defecto: () => { const a = App.o && App.o.b === 'ca' ? App.o : filtra()[0] || todas()[0]; if (a) App.ver(a.id); } };

  /* ---------- la letra sube sola mientras se toca ---------- */
  let rel = 0, y0 = 0; function paraSubir() { if (rel) { cancelAnimationFrame(rel); rel = 0; } for (const b of $$('[data-a=sube]')) b.setAttribute('aria-pressed', 'false'); }
  C.para = paraSubir;
  Object.assign(App.acciones, {
    cancon: b => { C.con = b.dataset.v; chips(); pinta(); }, cantodas: () => { C.con = ''; chips(); pinta(); },
    cantema: b => { C.tema = C.tema === b.dataset.v ? '' : b.dataset.v; chips(); pinta(); $('#lista').scrollTop = 0; },
    zletra: b => { G.prefs.zl = Math.max(0.7, Math.min(2.4, Math.round(((pref().zl || 1) + b.dataset.v * 0.1) * 100) / 100)); App.mudo = true; G.guardaPrefs(); App.mudo = false; const l = $('.letra'); if (l) l.style.fontSize = Math.round(18 * G.prefs.zl * 10) / 10 + 'px'; columnas(); },
    vecan: b => {
      const v = C.ve(App.o), k = b.dataset.v, q = new Set(pref().vc || 'pla'); for (const x of 'pla') if (v.ha[x]) v[x] ? q.add(x) : q.delete(x); q.has(k) ? q.delete(k) : q.add(k);
      if (![...'pla'].some(x => v.ha[x] && q.has(x))) return aviso('Deja al menos una cosa a la vista.');
      G.prefs.vc = [...'pla'].filter(x => q.has(x)).join(''); App.mudo = true; G.guardaPrefs(); App.mudo = false; App.pintaTab(); const n = $(`[data-a=vecan][data-v="${k}"]`); if (n) n.focus();
    },
    copialetra: () => UI.copia(C.texto(App.o, App.tr, C.ve(App.o).a)),
    guardaletra: () => { const v = $('#miletra').value.trim(); G.marca('letra', D.familia(App.o), v); aviso(v ? 'Letra guardada.' : 'Letra borrada.'); if (v) { App.tabC = 'cancion'; App.tab = 'cancion'; } App.ver(App.o.id); C.refresca(); },
    sube: b => {
      if (rel) return paraSubir(); const Z = $('#ficha'); y0 = Z.scrollTop; b.setAttribute('aria-pressed', 'true'); let t = performance.now(); const o = App.o, v = Math.max(6, Math.min(40, Z.scrollHeight / Math.max(90, (o.q ? D.vuelta(o, App.bpmDe(o)) * o.le.length : 200)))); /* píxeles por segundo: lo que dura cantarla entera */
      const paso = n => { if (!b.isConnected) { rel = 0; return; } const d = Math.min(0.2, (n - t) / 1000); t = n; if (Math.abs(Z.scrollTop - y0) > 40) y0 = Z.scrollTop; y0 += v * d; Z.scrollTop = y0; if (y0 >= Z.scrollHeight - Z.clientHeight) return paraSubir(); rel = requestAnimationFrame(paso); }; rel = requestAnimationFrame(paso);
    }
  });
  void S; root.Canciones = C;
})(self);
