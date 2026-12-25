/* Arranque. En claude.ai, al publicarse una versión nueva la página se recarga y vuelve a donde estabas.
   En una web normal, un trabajador guarda la página para abrirla sin conexión y avisa cuando hay versión nueva. */
(function (root) {
  'use strict';
  const hot = root.claude && root.claude.hot, empieza = d => App.iniciar(d && d.h !== undefined ? d : null);
  if (hot && hot.snapshot) hot.snapshot(() => App.estado());
  if (hot && hot.ready) hot.ready(empieza); else empieza(hot && hot.data);
  /* al cambiar de idioma se sigue en el mismo sitio */
  const len = document.getElementById('idioma'); if (len) len.addEventListener('click', () => { len.href = len.href.split('#')[0] + location.hash; });
  if (!root.ATRIL || !('serviceWorker' in navigator) || !/^https:$/.test(location.protocol) && location.hostname !== 'localhost') return;
  /* la copia para usar sin conexión se prepara cuando ya ha llegado la biblioteca, para no quitarle red ni procesador */
  const habia = !!navigator.serviceWorker.controller; let ido = false, pedido = false; /* si la página ya venía de una copia guardada */
  addEventListener('load', async () => {
    for (let i = 0; i < 40 && !Datos.completo; i++) await new Promise(r => setTimeout(r, 500)); await new Promise(r => setTimeout(r, 1200));
    try {
      const r = await navigator.serviceWorker.register('sw.js');
      const ofrece = w => UI.aviso('Hay una versión nueva de la página.', 'Actualizar', () => { pedido = true; w.postMessage('ya'); });
      navigator.serviceWorker.addEventListener('controllerchange', () => { if ((habia || pedido) && !ido) { ido = true; location.reload(); } });
      if (r.waiting && habia) ofrece(r.waiting);
      r.addEventListener('updatefound', () => { const w = r.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ofrece(w); }); });
    } catch (e) { /* sin trabajador la página funciona igual, con conexión */ }
  });
})(self);
