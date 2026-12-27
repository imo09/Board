/* [board] - tema della pagina: automatico (segue il dispositivo), chiaro o scuro.
   Si carica in testa a index.html, prima del primo disegno, così la pagina non lampeggia. La scelta resta su questo dispositivo. */
(function () {
  'use strict';
  var CHIAVE = 'board.tema', COLORI = { chiaro: '#F4ECE0', scuro: '#171C22' };   // gli stessi --carta di index.html
  var sistema = matchMedia('(prefers-color-scheme: dark)'), scelto = 'auto';
  try { scelto = localStorage.getItem(CHIAVE); } catch (e) {}
  if (!COLORI[scelto]) scelto = 'auto';

  function applica() {
    var t = scelto === 'auto' ? (sistema.matches ? 'scuro' : 'chiaro') : scelto;
    document.documentElement.setAttribute('data-tema', t);
    document.querySelector('meta[name="theme-color"]').content = COLORI[t];
  }
  applica();
  // in automatico segue il dispositivo anche a pagina aperta
  if (sistema.addEventListener) sistema.addEventListener('change', applica); else sistema.addListener(applica);

  window.boardTema = {
    scelto: function () { return scelto; },
    scegli: function (t) {
      scelto = COLORI[t] ? t : 'auto';
      try { if (scelto === 'auto') localStorage.removeItem(CHIAVE); else localStorage.setItem(CHIAVE, scelto); } catch (e) {}
      applica();
    }
  };
})();
