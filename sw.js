/* Atril Celta sin conexión. Toda la copia es de una misma versión: la nueva se prepara aparte y entra cuando se acepta. */
const V = 'atril-a866adeadbb4', LISTA = ["./", "app.css", "manifest.webmanifest", "aviso.html", "js/abc.js", "js/acordes.js", "js/app.js", "js/aprender.js", "js/arranca.js", "js/atril.js", "js/compartir.js", "js/datos.js", "js/digitos.js", "js/edicion.js", "js/editor.js", "js/enlaces.js", "js/exportar.js", "js/guardar.js", "js/historia.js", "js/imprimir.js", "js/midi.js", "js/mxl.js", "js/parejas.js", "js/partitura.js", "js/sets.js", "js/sonido.js", "js/sugerir.js", "js/ui.js", "lib/abcjs-basic-min.js", "lib/jspdf.umd.min.js", "lib/svg2pdf.umd.min.js", "fonts/atkinson-latin-ext.woff2", "fonts/atkinson-latin.woff2", "fonts/grenze-latin-600.woff2", "fonts/grenze-latin-700.woff2", "fonts/grenze-latin-ext-600.woff2", "fonts/grenze-latin-ext-700.woff2", "data/armonia.json", "data/canciones.json", "data/cd.json", "data/curso.json", "data/digitaciones.json", "data/enlaces.json", "data/fichas.json", "data/historias.json", "data/kss-datos.json", "data/kss.json", "data/lola.json", "data/navidad.json", "data/nh.json", "data/programas.json", "data/rb.json", "data/rejillas.json", "data/relaciones.json", "data/sesiones-abc.json", "data/sets.json", "data/top30.json", "iconos/icono.svg", "iconos/icono-192.png"];
addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(V); await c.addAll(LISTA.map(u => new Request(u, { cache: 'reload' }))); })()));
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('atril-') && k !== V) await caches.delete(k); await clients.claim(); })()));
addEventListener('message', e => { if (e.data === 'ya') skipWaiting(); });
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  const base = new URL('./', location).pathname, inicio = q.mode === 'navigate' && (u.pathname === base || u.pathname === base + 'index.html');
  e.respondWith((async () => {
    const c = await caches.open(V), hay = await c.match(inicio ? './' : q, { ignoreSearch: inicio, ignoreVary: true }); if (hay) return hay;
    const r = await fetch(q); if (r.ok && r.status === 200 && r.type === 'basic' && /\/(audio|iconos)\//.test(u.pathname)) c.put(q, r.clone()).catch(() => { });
    return r;
  })());
});
