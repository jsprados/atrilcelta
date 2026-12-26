/* Pruebas en un navegador de verdad. Hace falta Playwright: npm i playwright && npx playwright install chromium
   node pruebas/navegador.js [carpeta de la web] [chromium|firefox|webkit]
   Vigilan arreglos de la auditoría del 26 de diciembre de 2026. Si alguna falla, sale con error. */
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), pw = require('playwright');
const W = path.resolve(process.argv[2] || path.join(__dirname, '..')), MOTOR = process.argv[3] || 'chromium', zz = ms => new Promise(r => setTimeout(r, ms));
const M = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', mp3: 'audio/mpeg', webmanifest: 'application/manifest+json' };
const S = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(W, u); if (!f.startsWith(W) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-cache' }); fs.createReadStream(f).pipe(r); });
let mal = 0; const di = (id, t, e) => { if (e.length) mal++; console.log((e.length ? 'MAL  ' : 'bien ') + id + ' ' + t + (e.length ? ' · ' + e.length + ': ' + e.slice(0, 6).join('; ') : '')); };
/* el texto de un PDF de jsPDF: se abren sus trozos comprimidos y se juntan las cadenas */
const textoPDF = b => { let t = '', i = 0; const s = b.toString('latin1'); while ((i = s.indexOf('stream', i)) >= 0) { if (s.slice(i - 3, i) === 'end') { i += 6; continue; } const a = s[i + 6] === '\r' ? i + 8 : i + 7, z = s.indexOf('endstream', a); let d = b.subarray(a, z); try { d = zlib.inflateSync(d); } catch (e) { /* sin comprimir */ } t += d.toString('latin1'); i = z + 9; } return [...t.matchAll(/\(((?:\\.|[^()\\])*)\)\s*Tj/g)].map(m => m[1].replace(/\\([()\\])/g, '$1')).join('\n'); };
(async () => {
  await new Promise(r => S.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${S.address().port}/`, b = await pw[MOTOR].launch(process.env.CHROME && MOTOR === 'chromium' ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {});
  const abre = async ruta => { const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); await p.goto(U + ruta); await p.waitForFunction(() => window.Datos && Datos.completo, null, { timeout: 60000 }); return p; };
  const va = async (p, h) => { await p.evaluate(x => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = x; }, h); await zz(900); };

  /* N9: la pestaña dice en qué apartado se está */
  for (const [ruta, sec] of [['', { sets: 'Sets', sesiones: 'Sesiones', aprender: 'Aprender', canciones: 'Canciones', mas: 'Más' }], ['en/', { sets: 'Sets', sesiones: 'Sessions', aprender: 'Learn', canciones: 'Songs', mas: 'More' }]]) {
    const p = await abre(ruta), e = [], n = await p.evaluate(() => ATRIL.nombre); if (await p.title() !== n) e.push('la portada dice ' + await p.title());
    for (const h in sec) { await va(p, h); const t = await p.title(); if (t !== sec[h] + ' · ' + n) e.push('#' + h + ' dice ' + t); }
    for (const h of ['set-cd-005', 'ses-lola', 'lec-whistle-1', 'enlaces', 'canales', 'nuevo', 't-cd084c']) { await va(p, h); const t = await p.title(), k = await p.evaluate(() => { const x = document.querySelector('#ficha h2'); return x ? x.textContent.trim() : ''; }); if (!k || t !== k + ' · ' + n) e.push('#' + h + ' dice ' + t); }
    di('N9', 'la pestaña lleva el nombre de cada apartado, set y lección (/' + ruta + ')', e); await p.close();
  }

  /* N5: lo que se descarga lleva la edición y la licencia, y N6 y N7: la ficha dice el tono y el título del libro */
  const p = await abre(''); await p.evaluate(() => { window.__b = []; UI.baja = async (n, d) => { const u = new Uint8Array(await (d.arrayBuffer ? d.arrayBuffer() : new Blob([d]).arrayBuffer())); let t = ''; for (let i = 0; i < u.length; i += 30000) t += String.fromCharCode(...u.subarray(i, i + 30000)); window.__b.push([n, btoa(t)]); return true; }; });
  const ids = await p.evaluate(() => { const V = {}; for (const o of Datos.tunes) if (o.abc && !V[o.b] && Datos.credito && Datos.credito(o)) V[o.b] = [o.id, Datos.credito(o)]; return V; }), e5 = await p.evaluate(() => !!Datos.credito) ? [] : ['la web no pone créditos'], junta = s => s.replace(/\s+/g, ' ');
  for (const [lib, [id, cr]] of Object.entries(ids)) {
    await p.evaluate(() => { window.__b.length = 0; }); await va(p, 't-' + id);
    for (const k of ['abc', 'midi', 'mxl', 'pdf']) { await p.evaluate(k => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.querySelector('#ficha [data-a=descarga]').click(); const b = [...document.querySelectorAll('dialog[open] [data-x]')].find(b => b.dataset.x === k); if (b) b.click(); }, k); if (k === 'pdf') { await zz(300); await p.evaluate(() => { const b = document.querySelector('dialog[open] #iya'); if (b) b.click(); }); } const c = await p.waitForFunction(n => window.__b.length >= n, ['abc', 'midi', 'mxl', 'pdf'].indexOf(k) + 1, { timeout: 25000 }).catch(() => null); if (!c) e5.push(lib + ': no baja ' + k); }
    for (const [n, d] of await p.evaluate(() => window.__b)) { const B = Buffer.from(d, 'base64'), x = n.split('.').pop(), t = junta(x === 'pdf' ? Buffer.from(textoPDF(B), 'latin1').toString('latin1') : B.toString('utf8')), lic = junta(cr); if (x === 'abc') { if (!t.includes('B:')) e5.push(lib + ' abc'); } else if (!t.includes(x === 'musicxml' ? lic.replace(/&/g, '&amp;') : lic.slice(0, 60))) e5.push(lib + ' ' + x + ' no lleva «' + lic.slice(0, 40) + '…»'); }
  }
  di('N5', 'el ABC, el MIDI, el MusicXML y el PDF de cada libro llevan su procedencia y su licencia', e5);
  const e6 = []; for (const [h, r] of [['t-ph13024', /pone D mayor\. Por las notas y el final es B menor/], ['t-cd153a', /escribe «Bo Mhin Na Toitean»/], ['t-cd084c', /deja copiarlo, usarlo y disfrutarlo/]]) { await va(p, h); const t = await p.evaluate(() => document.querySelector('#ficha').innerText); if (!r.test(t)) e6.push(h + ' no lo dice'); }
  di('N6', 'la ficha dice qué tono y qué título trae el libro, y el permiso de Craobh Dugan', e6);
  /* N16: un tune con dos títulos sale buscando por cualquiera de los dos */
  const e16 = []; for (const L of [['The Halfway House', 'Turnpike'], ["Harper's Fancy", "Harper's Frolic"], ['The Galway hornpipe', "Dan Lowry's Hornpipe"]]) { const f = []; for (const q of L) { await va(p, 'tunes'); await p.fill('#q', q); await zz(700); f.push(await p.evaluate(q => { const r = [...document.querySelectorAll('#tl li.t')].find(x => x.querySelector('.nom').textContent.toLowerCase() === q.toLowerCase()); return r ? Datos.familia(Datos.id.get(r.dataset.id)) : ''; }, q)); } if (!f[0] || f[0] !== f[1]) e16.push(L.join(' y ') + ': ' + f.join(', ')); }
  di('N16', 'un tune con dos títulos sale una vez, y se encuentra por los dos', e16);
  await b.close(); S.close(); console.log(mal ? mal + ' pruebas fallan' : 'todas bien'); process.exit(mal ? 1 : 0);
})();
