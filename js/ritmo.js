/* Ritmos de bodhrán por tipo de tune, en cuatro niveles. Los usan el reproductor de cada tune, el metrónomo y el curso.
   Una letra por corchea: G grave fuerte, g grave suave, A agudo fuerte, a agudo suave, r aro, d dos semicorcheas, t tresillo de negra (ocupa dos), - silencio.
   Cada nivel es una frase de uno, dos, cuatro u ocho compases que se repite. Son propuestas de Atril: en sesión manda lo que pida el tune. */
(function (root) {
  'use strict';
  const T = {};
  T.NIVELES = ['Pulso', 'Básico', 'Sesión', 'Con adornos'];
  T.QUE = ['Solo los tiempos: para no perderse.', 'Todas las corcheas, con el peso en el pulso.', 'Grave en el pulso y agudo a la contra, con un cierre cada cuatro compases.', 'Frases de ocho compases con tresillos, síncopas y aro.'];
  const P = {
    reel: ['4/4', ['G---G---'], ['GaaaGaaa'], ['GaAaGaAa', 'GaAaGaAa', 'GaAaGaAa', 'GaAaGgAa'], ['GaAaGaAa', 'GaAaGat-', 'GaAaGaAa', 'GaaAaaAa', 'GaAaGaAa', 't-AaGaAa', 'GaAgaGAa', 'GaArt-Ar']],
    hornpipe: ['4/4', ['G---G---'], ['GaaaGaaa'], ['GaAaGaAa', 'GaAaGaAa', 'GaAaGaAa', 'GaAaGaGa'], ['GaAaGat-', 'GaAat-Aa', 'GaAaGat-', 'GaAaG-G-', 'GaAaGaAa', 't-AaGat-', 'GaAat-Aa', 'G-G-G-ga']],
    march: ['4/4', ['G---G---'], ['G-a-G-a-'], ['G-aaG-aa', 'G-aaG-aa', 'G-aaG-aa', 'G-aaGaaa'], ['G-aaG-t-', 'G-aaGaaa', 'G-aaG-t-', 'Gat-G-G-']],
    strathspey: ['4/4', ['G---G---'], ['G-a-G-a-'], ['G-AaG-Aa', 'G-AaG-Aa', 'G-AaG-Aa', 'G-AaGaA-'], ['GaAat-Aa', 'G-Aat-t-', 'GaAaG-Aa', 'Gat-GaA-']],
    polka: ['2/4', ['G-G-'], ['GaGa'], ['gAGA', 'gAGA', 'gAGA', 'GAgA'], ['gAGA', 'gAGd', 'gAGA', 'GdGA', 'gAGA', 'gdGA', 'gAGd', 'GAGr']],
    jig: ['6/8', ['G--G--'], ['GaaGaa'], ['GaaAaa', 'GaaAaa', 'GaaAaa', 'GaAgaA'], ['GaaAaa', 'GdaAaa', 'GaaAaa', 'GaAaAa', 'GaaAda', 'GaaAaa', 'GdaAda', 'GaAgdr']],
    'slip jig': ['9/8', ['G--G--G--'], ['GaaGaaGaa'], ['GaaAaaAaa', 'GaaAaaAaa', 'GaaAaaAaa', 'GaaAaaAag'], ['GaaAaaAaa', 'GdaAaaAda', 'GaaAaaAaa', 'GaAaAaAda']],
    slide: ['12/8', ['G-----G-----'], ['G-aG-aG-aG-a'], ['G-aA-aG-aA-a', 'G-aA-aGaaAaa'], ['G-aA-aG-aA-a', 'G-aA-aGdaA-a', 'GaaA-aG-aA-a', 'G-aAdaGaAaAa']],
    waltz: ['3/4', ['G-----'], ['G-a-a-'], ['G-a-a-', 'G-a-aa', 'G-a-a-', 'G-aaa-'], ['G-a-a-', 'G-aaaa', 'Gaa-aa', 'G-t-a-']],
    mazurka: ['3/4', ['G-G---'], ['g-G-a-'], ['g-G-a-', 'gaG-a-', 'g-G-a-', 'gaGaa-'], ['gaG-a-', 'g-Gaaa', 'gaG-t-', 'gaGaG-']],
    air: ['4/4', ['g-------'], ['g---a---'], ['g---a-a-'], ['g-a-g-a-', 'g---a-a-']]
  };
  const IGUAL = { barndance: 'hornpipe', fling: 'hornpipe', schottische: 'hornpipe', clog: 'hornpipe', 'two-step': 'march', 'muiñeira': 'jig', polska: 'mazurka', song: 'air' };
  /* los que se eligen en el metrónomo, con su compás de siempre */
  T.TIPOS = ['reel', 'jig', 'slip jig', 'hornpipe', 'polka', 'slide', 'waltz', 'march', 'mazurka', 'strathspey', 'barndance', 'air'];
  T.compasDe = t => (P[t] || P[IGUAL[t]] || P.reel)[0];
  const LARGO = m => { const [a, b] = String(m).split('/').map(Number); return a && b ? a * 8 / b : 8; }, TER = m => /^(3|6|9|12)\/8$/.test(m);
  const PUNT = { 6: 'jig', 9: 'slip jig', 12: 'slide', 3: 'jig' };
  /* {s: letras, k: cuánto dura cada una en corcheas} del compás i de la frase */
  T.compas = function (m, tipo, nivel, i) {
    m = m === 'C' ? '4/4' : m === 'C|' ? '2/2' : String(m || '4/4'); const L = LARGO(m), n = Math.max(1, Math.min(4, nivel || 2)); i = Math.max(0, i || 0);
    let t = P[tipo] ? tipo : IGUAL[tipo], q = t && P[t], de = q && LARGO(q[0]); const da = (F, j) => F[j % F.length];
    /* un tipo escrito en otro compás: la danza ternaria va con ritmo ternario */
    if (!q || (TER(m) !== TER(q[0]) && t !== 'air')) { t = TER(m) ? PUNT[L] || 'jig' : L === 6 ? 'waltz' : L === 4 ? 'polka' : 'reel'; q = P[t]; de = LARGO(q[0]); }
    const F = q[n];
    if (L === de) return { s: da(F, i), k: 1 };
    if (L * 2 === de) return /^(reel|hornpipe|strathspey)$/.test(t) ? { s: da(F, i), k: 0.5 } : { s: da(F, i >> 1).slice(i % 2 ? L : 0, i % 2 ? undefined : L), k: 1 };
    if (L === de * 2) return { s: da(F, 2 * i) + da(F, 2 * i + 1), k: 1 };
    /* compases raros: el pulso y, desde el segundo nivel, lo que cae entre medias */
    const be = TER(m) ? 3 : 2; let s = ''; for (let j = 0; j < Math.round(L); j++) s += t === 'air' ? (j ? j % be === 0 && n > 1 ? 'a' : '-' : 'g') : j % be === 0 ? (j && n > 2 && (j / be) % 2 ? 'A' : 'G') : n > 1 ? 'a' : '-'; return { s, k: 1 };
  };
  /* letras → golpes: [posición en corcheas, g grave · a agudo · r aro, fuerza] */
  T.golpes = (s, k) => [...s].flatMap((x, j) => x === '-' ? [] : x === 't' ? [[j, 'a', 0.7], [j + 2 / 3, 'a', 0.5], [j + 4 / 3, 'a', 0.62]] : x === 'd' ? [[j, 'a', 0.55], [j + 0.5, 'a', 0.45]] : [[j, x.toLowerCase(), x === 'G' ? 1 : x === 'A' ? 0.85 : x === 'r' ? 0.7 : 0.4]]).map(([p, q, v]) => [p * (k || 1), q, v]);
  T.frase = (m, tipo, nivel) => { const t = P[tipo] ? tipo : IGUAL[tipo]; return Math.max(1, t ? P[t][nivel].length : 1); };
  T.SIM = { '-': '', G: '●', g: '●', A: '●', a: '●', r: '×', t: '3', d: '2' }; T.NOMBRE = { '-': 'silencio', G: 'grave fuerte', g: 'grave suave', A: 'agudo fuerte', a: 'agudo suave', r: 'aro', t: 'tresillo', d: 'dos semicorcheas' };
  /* balanceo: retrasa la segunda corchea de cada pareja */
  T.mece = (p, sw, k) => { k = k || 1; const x = p / k, b = Math.floor(x / 2 + 1e-6) * 2, f = x - b; return (b + (f <= 1 ? f * 2 * sw : 2 * sw + (f - 1) * 2 * (1 - sw))) * k; };
  if (typeof module !== 'undefined' && module.exports) module.exports = T; else root.Ritmo = T;
})(typeof self !== 'undefined' ? self : this);
