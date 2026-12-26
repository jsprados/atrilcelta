/* Pruebas de los datos de Atril Celta, sin instalar nada: node pruebas/datos.js [carpeta de la web]
   Cada una vigila un arreglo de la auditoría del 26 de diciembre de 2026. Si alguna falla, sale con error. */
const fs = require('fs'), path = require('path'), W = path.resolve(process.argv[2] || path.join(__dirname, '..')) + '/', Abc = require(W + 'js/abc.js');
const J = f => JSON.parse(fs.readFileSync(W + f, 'utf8')), T = new Map(), LIB = {}; for (const f of fs.readdirSync(W + 'data')) { const j = J('data/' + f), L = Array.isArray(j) ? j : j.tunes; if (Array.isArray(L)) for (const o of L) if (o && o.id && o.t && !Array.isArray(o.t)) T.set(o.id, o); }
const fam = o => o.f || o.id, F = new Map(); for (const o of T.values()) (F.get(fam(o)) || F.set(fam(o), []).get(fam(o))).push(o);
const lee = o => Abc.parse(`X:1\nM:${o.m || '4/4'}\nL:${o.l || '1/8'}\nK:${o.k || 'C'}\n${o.abc}\n`);
let mal = 0; const prueba = (id, t, f) => { let e = []; try { e = f() || []; } catch (x) { e = ['excepción: ' + x.message]; } if (e.length) mal++; console.log((e.length ? 'MAL  ' : 'bien ') + id + ' ' + t + (e.length ? ' · ' + e.length + ': ' + e.slice(0, 6).join('; ') : '')); };

prueba('N1', 'An Coolin lleva sus dos tresillos y sus compases suman', () => { const o = T.get('ki075a'), R = lee(o), e = []; if (Abc.check(R).length) e.push('compases que no suman: ' + Abc.check(R).map(x => x.no)); if ((o.abc.match(/\(3[a-g]/g) || []).length !== 2) e.push('faltan tresillos'); if (o.w) e.push('sigue el aviso'); return e; });
prueba('N1', 'todo compás que no suma lleva su aviso en la ficha', () => { const e = []; for (const o of T.values()) if (o.abc && o.b !== 'ca') { const c = Abc.check(lee(o)).map(x => x.no).join(), w = (o.w || []).map(x => x[0]).join(); if (c !== w) e.push(o.id + ' ' + c + ' / ' + w); } return e; });
/* FIN */
console.log(mal ? mal + ' pruebas fallan' : 'todas bien'); process.exit(mal ? 1 : 0);
