/* Botón de fondo claro u oscuro en las páginas sueltas: aviso legal, anexo estadístico y página de error. La elección se guarda donde la
   guarda la página principal (las preferencias, en este navegador), así que vale para todas. */
(() => {
  'use strict';
  const b = document.getElementById('tema'), en = document.documentElement.lang === 'en'; if (!b || !self.Primero) return;
  const pinta = () => { const o = Primero.oscuro(), t = en ? (o ? 'Switch to a light background' : 'Switch to a dark background') : o ? 'Switch to light background' : 'Switch to dark background'; b.hidden = false; b.title = t; b.setAttribute('aria-label', t); b.classList.toggle('noche', o); };
  b.addEventListener('click', () => {
    const m = Primero.oscuro() ? 'claro' : 'oscuro'; Primero.pon(m);
    try { const p = JSON.parse(localStorage.getItem('atril.prefs') || 'null') || {}; p.tema = m; p.cam = new Date().toISOString(); localStorage.setItem('atril.prefs', JSON.stringify(p)); } catch (e) { /* sin almacén, dura lo que la página */ }
  });
  Primero.al(pinta); pinta();
})();
