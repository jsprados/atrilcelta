/* Lo primero que se ejecuta: el fondo elegido, para que la página no destelle al abrir, y la vigilancia de que llega entera. */
(function (root) {
  'use strict';
  const H = document.documentElement, ATR = { claro: 'light', oscuro: 'dark' }, mq = matchMedia('(prefers-color-scheme:dark)'), oy = [];
  const P = { modo: 'auto' };
  /* «ajeno» es el tema que pone quien enseña la página (claude.ai); con «auto» manda ese y, si no hay, el del dispositivo */
  let ajeno = H.getAttribute('data-theme');
  P.oscuro = () => { const a = H.getAttribute('data-theme'); return a ? a === 'dark' : mq.matches; };
  const obs = new MutationObserver(() => { ajeno = H.getAttribute('data-theme'); aplica(); });
  function aplica() {
    const v = ATR[P.modo] || ajeno; if (v) { if (H.getAttribute('data-theme') !== v) H.setAttribute('data-theme', v); } else if (H.hasAttribute('data-theme')) H.removeAttribute('data-theme');
    obs.takeRecords(); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = P.oscuro() ? '#7a1721' : '#a51d2a';
    for (const f of oy) f();
  }
  P.pon = m => { P.modo = ATR[m] ? m : 'auto'; aplica(); };
  P.al = f => { oy.push(f); };
  let guardado = null; try { guardado = JSON.parse(localStorage.getItem('atril.prefs') || 'null'); } catch (e) { guardado = null; }
  obs.observe(H, { attributes: true, attributeFilter: ['data-theme'] }); mq.addEventListener('change', aplica); P.pon(guardado && guardado.tema);

  /* La portada se ve al entrar sin más y con #inicio. Con cualquier otra dirección, «dentro» la quita; va aquí para que funcione antes de que lleguen los datos. */
  P.enPortada = () => /^#?(inicio)?$/.test(location.hash);
  P.sitio = () => { const p = P.enPortada(); H.classList.toggle('dentro', !p); return p; }; P.sitio();
  /* el menú marca el apartado también mientras se carga; después se encarga app.js */
  const menu = () => { if (root.Datos && Datos.listo) return; for (const a of document.querySelectorAll('#nav a')) if (a.hash === location.hash) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); };
  addEventListener('hashchange', () => { if (P.sitio()) document.getElementById('portada').scrollTop = 0; menu(); }); document.addEventListener('DOMContentLoaded', menu);
  /* lo que se busca desde la portada: si los tunes todavía no han llegado, queda apuntado y se busca al llegar */
  P.dicho = ''; document.addEventListener('submit', e => { if (e.target.id !== 'pbusca') return; e.preventDefault(); const q = e.target.elements.q.value.trim(); if (root.Datos && Datos.listo) return App.busca(q); P.dicho = q; const c = document.querySelector('#previa #q'); if (c) c.value = q; location.hash = 'tunes'; });

  /* El principio de la lista viene ya escrito en la página, para que se vea al momento al pasar a Tunes. No vale si se entra por otra dirección o si la lista está puesta de otra manera. */
  P.sinPrevia = () => H.classList.add('sinprevia');
  const enLista = () => P.enPortada() || location.hash === '#tunes', otra = () => { if (!enLista()) { P.sinPrevia(); removeEventListener('hashchange', otra); } };
  if (!enLista() || guardado && (guardado.sininc || guardado.orden && guardado.orden !== 'titulo')) P.sinPrevia(); else addEventListener('hashchange', otra);

  /* dirección con su versión: así nunca se mezclan ficheros de dos versiones */
  P.ver = u => u + (root.ATRIL && root.ATRIL.v ? '?v=' + root.ATRIL.v : '');

  /* En la web propia, si falta algún fichero (una subida a medias, un corte) se pide otra vez y se recarga. A la tercera se avisa. */
  const web = H.hasAttribute('data-web'), CUENTA = 'atril.arreglo', PIEZAS = 'ABCJS Abc Datos Guardar Sonido Partitura Acordes Sugerir UI Midi Mxl Digitos App Sets Exportar Historia Parejas Enlaces Aprender Editor Imprimir Atril'.split(' '), PIEZAS_WEB = 'ATRIL Compartir'.split(' '); /* en una sola cadena: son nombres de programa y no se traducen */
  P.faltan = () => PIEZAS.concat(web ? PIEZAS_WEB : []).filter(x => !root[x]);
  const espera = ms => new Promise(r => setTimeout(r, ms));
  async function pide() {
    const U = [...document.querySelectorAll('script[src],link[rel=stylesheet],link[rel=preload][as=fetch]')].map(x => x.src || x.href);
    await Promise.all(U.map(u => fetch(u, { cache: 'reload' }).then(r => r.arrayBuffer()).catch(() => 0))); location.reload();
  }
  let ya = false;
  P.arregla = async function () {
    const c = document.getElementById('carga'); if (!web || !c || ya) return false; ya = true;
    let n = 3; try { n = +(sessionStorage.getItem(CUENTA) || 0); } catch (e) { n = 3; }
    const p = c.querySelector('p');
    if (n < 3) { if (p) p.textContent = 'Falta un trozo de la página. Lo pido otra vez…'; try { sessionStorage.setItem(CUENTA, n + 1); } catch (e) { n = 3; } }
    if (n < 3) { await espera([700, 3000, 8000][n]); await pide(); return true; }
    P.sinPrevia(); c.innerHTML = '<h2>No ha llegado entera</h2><p>Falta algún fichero o se ha cortado la conexión. Tus sets y sesiones no se han perdido.</p><p><button type="button" class="b p">Volver a intentarlo</button></p>';
    c.querySelector('button').onclick = e => { e.target.disabled = true; e.target.textContent = 'Pidiendo los ficheros…'; try { sessionStorage.removeItem(CUENTA); } catch (x) { } pide(); };
    return true;
  };
  P.entera = () => { try { sessionStorage.removeItem(CUENTA); } catch (e) { } };
  addEventListener('load', () => { if (document.getElementById('carga') && P.faltan().length) P.arregla(); });
  root.Primero = P;
})(self);
