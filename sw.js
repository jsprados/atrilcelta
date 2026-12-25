/* Atril Celta sin conexión. Toda la copia es de una misma versión: la nueva se prepara aparte, se comprueba y entra cuando se acepta. */
const V = 'atril-75c15de42bb7', Q = '?v=75c15de42bb7', LISTA = [["./", "ffb8b35e37772455"], ["app.css", "2f64c340c082937d"], ["manifest.webmanifest", "1bae6df41939d7f5"], ["aviso.html", "f51634cf24e42d10"], ["js/abc.js", "02d03487040f5655"], ["js/acordes.js", "29943c0be8e02da4"], ["js/app.js", "a74424c7476f99f8"], ["js/aprender.js", "bfeb56fad78aadd7"], ["js/arranca.js", "38d01a5b1f306c3a"], ["js/atril.js", "22fc1bb900fda5a3"], ["js/compartir.js", "0301da0dfc274bf2"], ["js/datos.js", "af446c5b5638a715"], ["js/digitos.js", "bac3a3c9a87cefaa"], ["js/edicion.js", "9e7fd807d7b7c012"], ["js/editor.js", "c8e1c83a00137237"], ["js/enlaces.js", "f9485a870a009075"], ["js/exportar.js", "c3f857b6b809b139"], ["js/guardar.js", "be45707f01768dcd"], ["js/historia.js", "26b7ed996705a226"], ["js/imprimir.js", "eef96a3aa7beaef2"], ["js/midi.js", "6fb5cd773cc680b7"], ["js/mxl.js", "5741f5341e0f4643"], ["js/parejas.js", "bb53f72231a7f927"], ["js/partitura.js", "5859605037685daa"], ["js/primero.js", "dc0b1f25fca88e74"], ["js/sets.js", "e31094e241c089cb"], ["js/sonido.js", "0872897255958288"], ["js/sugerir.js", "c56197c5829749b8"], ["js/ui.js", "055d581325970f75"], ["lib/abcjs-basic-min.js", "3fcddd048a86ee4c"], ["lib/jspdf.umd.min.js", "e6551fcdc32f09d6"], ["lib/svg2pdf.umd.min.js", "84d81b1e15641abd"], ["fonts/atkinson-latin-ext.woff2", "7dae0c6c66af1aec"], ["fonts/atkinson-latin.woff2", "18b2a1a39a2fa298"], ["fonts/grenze-latin-600.woff2", "41597f15dbc04b9f"], ["fonts/grenze-latin-700.woff2", "389cf92f25e05980"], ["fonts/grenze-latin-ext-600.woff2", "cad1707d5eefefc7"], ["fonts/grenze-latin-ext-700.woff2", "988af48a87aeec01"], ["data/armonia.json", "ec91c3c99b2947d0"], ["data/canciones.json", "3cefc0ad61045910"], ["data/cd.json", "023965630e318c90"], ["data/curso.json", "e2054b1ab1644f0b"], ["data/digitaciones.json", "c59a95e9ccc53f25"], ["data/enlaces.json", "bb2accbab6eb9c42"], ["data/fichas.json", "dbb866cce270cb80"], ["data/historias.json", "a69e90878a96b196"], ["data/kss-datos.json", "7d82f2b02e165338"], ["data/kss.json", "0606e6e16430d21a"], ["data/lola.json", "4a02d0b74a2f9e15"], ["data/navidad.json", "eceabcb7bce644c5"], ["data/nh.json", "ad4291e24b14702c"], ["data/programas.json", "8482a5d221bf1ed1"], ["data/rb.json", "072716ffad9e75fd"], ["data/rejillas.json", "4f53cda18c2baa0c"], ["data/relaciones.json", "6d9398a1c26e8ae9"], ["data/sesiones-abc.json", "19d8b4a5972e1b5d"], ["data/sets.json", "0820352a7a9e112d"], ["data/top30.json", "cd1a873884d4219a"], ["iconos/icono.svg", "a0c25a320e288332"], ["iconos/icono-192.png", "8e6a5909b224f163"]];
const huella = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
async function trae(c, u, h) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(/^(\.\/|fonts\/|iconos\/)/.test(u) ? u : u + Q, { cache: i || u === './' ? 'reload' : 'default' }); if (!r.ok) throw 0;
      const b = await r.arrayBuffer(); if (await huella(b) !== h) throw 0;
      const H = new Headers(r.headers); H.delete('content-encoding'); H.delete('content-length'); await c.put(u, new Response(b, { status: 200, headers: H })); return;
    } catch (e) { await new Promise(s => setTimeout(s, 700 * (i + 1) ** 2)); }
  }
  throw new Error('no llega entero: ' + u);
}
addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(V); await Promise.all(LISTA.map(([u, h]) => trae(c, u, h))); })()));
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('atril-') && k !== V) await caches.delete(k); await clients.claim(); })()));
addEventListener('message', e => { if (e.data === 'ya') skipWaiting(); });
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  const base = new URL('./', location).pathname, inicio = q.mode === 'navigate' && (u.pathname === base || u.pathname === base + 'index.html');
  e.respondWith((async () => {
    const c = await caches.open(V), hay = q.cache === 'reload' ? null : await c.match(inicio ? './' : q, { ignoreSearch: true, ignoreVary: true }); if (hay) return hay;
    const r = await fetch(q); if (r.ok && r.status === 200 && r.type === 'basic' && /\/(audio|iconos)\//.test(u.pathname)) c.put(q, r.clone()).catch(() => { });
    return r;
  })());
});
