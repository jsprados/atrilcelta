/* Altura de un sonido a partir de un trozo de onda: autocorrelación normalizada (McLeod y Wyvill, 2005), afinada con varios periodos seguidos. */
(function (root) {
  'use strict';
  const T = {};
  /* x: muestras; sr: muestras por segundo → {f: hercios, c: claridad de 0 a 1, v: volumen} o null si no hay nada claro */
  T.detecta = function (x, sr, min, max) {
    min = min || 52; max = max || 2400; const N = x.length, M = Math.min(N >> 1, Math.floor(sr / min)), m0 = Math.max(2, Math.floor(sr / max)); let me = 0, v = 0;
    for (let i = 0; i < N; i++) me += x[i]; me /= N; const y = new Float32Array(N); for (let i = 0; i < N; i++) { y[i] = x[i] - me; v += y[i] * y[i]; } v = Math.sqrt(v / N); if (v < 0.0025) return { f: 0, c: 0, v };
    const n = new Float32Array(M + 2); let e = 2 * v * v * N; for (let t = 0; t < M + 2; t++) { let a = 0; for (let i = 0; i < N - t; i++) a += y[i] * y[i + t]; if (t) e -= y[t - 1] * y[t - 1] + y[N - t] * y[N - t]; n[t] = e > 1e-9 ? 2 * a / e : 0; }
    /* un pico por cada tramo positivo, después del primer paso por cero */
    const P = []; let t = 1; while (t < M && n[t] > 0) t++; let mx = 0;
    while (t < M) { while (t < M && n[t] <= 0) t++; let b = t; while (t < M && n[t] > 0) { if (n[t] > n[b]) b = t; t++; } if (b < M && b >= m0 && n[b] > 0 && n[b] >= n[b - 1] && n[b] >= n[b + 1]) { P.push(b); mx = Math.max(mx, n[b]); } }
    if (!P.length || mx < 0.5) return { f: 0, c: mx, v }; const p = P.find(q => n[q] >= 0.9 * mx);
    const fino = q => { const a = n[q - 1], b = n[q], c = n[q + 1], d = a - 2 * b + c; return d ? q + 0.5 * (a - c) / d : q; };
    let T1 = fino(p), c = n[p];
    for (let k = 2; k * T1 < M - 2 && k <= 24; k++) { let q = Math.round(k * T1); while (q + 1 < M && n[q + 1] > n[q]) q++; while (q > 1 && n[q - 1] > n[q]) q--; if (n[q] < 0.8 * c || Math.abs(q - k * T1) > Math.max(1.5, 0.012 * k * T1)) break; T1 = fino(q) / k; }
    return { f: sr / T1, c, v };
  };
  T.midi = (f, a4) => 69 + 12 * Math.log2(f / (a4 || 440)); T.hz = (p, a4) => (a4 || 440) * 2 ** ((p - 69) / 12);
  if (typeof module !== 'undefined' && module.exports) module.exports = T; else root.Tono = T;
})(typeof self !== 'undefined' ? self : this);
