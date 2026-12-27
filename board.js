/* [board] 1.8.1 - come si comporta la pagina.
   I contenuti (app, skill, descrizioni) stanno in index.html: per aggiungerne non serve toccare questo file. */
(function () {
  'use strict';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function leggi(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function scrivi(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var EN = !/^it\b/i.test(navigator.language || 'it');
  var T = EN ? {
    apri: 'Open', notaTocco: 'Or tap the icon again.', notaRapido: 'Press and hold an icon to see these details again.',
    ios: 'On iPhone it opens in the browser, with separate data: the installed app opens from the Home Screen.',
    come: 'How it works', contiene: 'Contents', leggi: 'Read all', sintesi: 'Summary', copia: 'Copy text', copiato: 'Copied',
    nonCopiato: 'Copy failed', scarica: 'Download .', carico: 'Loading', errore: 'File not reachable: try again when online.',
    esempio: 'example', tipoSkill: 'Markdown skill', chiudi: 'Close', minuti: function (n) { return 'About ' + n + ' min read.'; },
    condividi: 'Share', prendi: 'Download', versione: ', version ',
    nuova: function (a, b) { return 'You have ' + a + ': ' + b + ' is here.'; }, ultima: function (a) { return 'You have ' + a + ': it is the latest version.'; }, tocco: 'On tap: open the app right away', chiudiAvviso: 'Close notice', impostazioni: 'Settings'
  } : {
    apri: 'Apri', notaTocco: "Oppure tocca di nuovo l'icona.", notaRapido: "Tieni premuta un'icona per rivedere questi dettagli.",
    ios: "Su iPhone si apre nel browser, con dati separati: l'app installata si apre dalla schermata Home.",
    come: 'Come funziona', contiene: 'Contiene', leggi: 'Leggi tutto', sintesi: 'Sintesi', copia: 'Copia testo', copiato: 'Copiato',
    nonCopiato: 'Copia non riuscita', scarica: 'Scarica .', carico: 'Caricamento', errore: 'File non raggiungibile: riprova con la rete attiva.',
    esempio: 'esempio', tipoSkill: 'skill in Markdown', chiudi: 'Chiudi', minuti: function (n) { return 'Circa ' + n + ' min di lettura.'; },
    condividi: 'Condividi', prendi: 'Scarica', versione: ', versione ',
    nuova: function (a, b) { return 'Hai la ' + a + ": qui c'è la " + b + '.'; }, ultima: function (a) { return 'Hai la ' + a + ": è l'ultima versione."; }, tocco: "Al tocco: apri subito l'app", chiudiAvviso: 'Chiudi avviso', impostazioni: 'Impostazioni'
  };
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // Scorciatoie dalla pressione lunga sull'icona di [board] (Android): ?apri=folio porta subito a folio
  var Q = new URLSearchParams(location.search), chiesta = Q.get('apri');
  var meta = /^[a-z]+$/.test(chiesta || '') && $('.app[data-id="' + chiesta + '"]');
  if (meta && !daScaricare(meta)) { location.replace(meta.href); return; }
  // ?dettagli=giano apre subito il riquadro di un'app; installata=0.3.2 è la versione che ha chi arriva (lo manda giano da "Cerca una versione nuova")
  var dettagli = /^[a-z]+$/.test(Q.get('dettagli') || '') ? Q.get('dettagli') : '';
  var installata = /^\d+(\.\d+){0,3}$/.test(Q.get('installata') || '') ? Q.get('installata') : '';

  // Funziona anche senza rete; le skill vengono salvate appena il service worker è attivo
  if ('serviceWorker' in navigator) {
    // Nuova versione scaricata: lo dice sw.js con un messaggio, o con il segno lasciato in cache se la pagina non era ancora pronta
    navigator.serviceWorker.addEventListener('message', function (e) { if (e.data === 'board-novita') novita(); });
    if (navigator.serviceWorker.controller && window.caches) caches.match('novita').then(function (r) { if (r) novita(); }, function () {});
    navigator.serviceWorker.register('sw.js').catch(function () {});
    var riscalda = function () { $$('.skill').forEach(function (s) { fetch(sorgente(s)).catch(function () {}); }); };
    if (navigator.serviceWorker.controller) setTimeout(riscalda, 1200);
    else navigator.serviceWorker.addEventListener('controllerchange', function () { setTimeout(riscalda, 300); }, { once: true });
  }

  // App che non si apre ma si scarica (per esempio un APK): ha l'attributo download
  function daScaricare(v) { return v.hasAttribute('download'); }

  function traduci(radice) {
    if (EN) $$('[data-en]', radice).forEach(function (n) { n.textContent = n.getAttribute('data-en'); });
  }
  if (EN) { document.documentElement.lang = 'en'; traduci(document); }

  // Avviso di nuova versione: non ricarica da solo, per non interrompere la lettura
  var avviso = $('#avviso');
  $('.avviso-chiudi', avviso).setAttribute('aria-label', T.chiudiAvviso);
  function novita() { avviso.hidden = false; }
  avviso.addEventListener('click', function (e) {
    if (e.target.closest('.avviso-chiudi')) avviso.hidden = true;
    else if (e.target.closest('.avviso-testo')) location.reload();
  });

  // Interruttore "Al tocco": Dettagli (spento) o Apri (acceso). Stessa impostazione salvata del vecchio "Apri al primo tocco"
  var rapido = $('#rapido'), scelta = rapido.parentNode;
  rapido.checked = leggi('board.rapido') === '1';
  rapido.setAttribute('aria-label', T.tocco);
  // col dito o col mouse vale la metà toccata, non lo scambio: toccare "Dettagli" lascia Dettagli
  rapido.addEventListener('click', function (e) {
    if (!e.detail) return;
    var r = scelta.getBoundingClientRect();
    rapido.checked = e.clientX > r.left + r.width / 2;
  });
  rapido.addEventListener('change', function () { scrivi('board.rapido', rapido.checked ? '1' : '0'); nota(); });

  // Impostazioni: l'ingranaggio apre il riquadro con il tema (la scelta la applica e la ricorda tema.js)
  var ingranaggio = $('#ingranaggio'), impostazioni = $('#impostazioni');
  ingranaggio.setAttribute('aria-label', T.impostazioni);
  function apriImpostazioni(si) { impostazioni.hidden = !si; ingranaggio.setAttribute('aria-expanded', String(si)); }
  ingranaggio.addEventListener('click', function () { apriImpostazioni(impostazioni.hidden); });
  $$('input', impostazioni).forEach(function (i) {
    i.checked = i.value === boardTema.scelto();
    i.addEventListener('change', function () { boardTema.scegli(i.value); });
  });

  // ---------- riquadro dei dettagli ----------
  var P = $('#pannello'), pIco = $('.p-ico', P), pNome = $('#pNome'), pSotto = $('.p-sotto', P),
      pCorpo = $('.p-corpo', P), pAzioni = $('.p-azioni', P);
  var corrente = null, lettura = false, testi = {}, pronti = {};
  $('.p-chiudi', P).setAttribute('aria-label', T.chiudi);
  $('.p-condividi', P).setAttribute('aria-label', T.condividi);
  if (history.state && history.state.pannello) history.replaceState(null, '');

  function mostra(v) {
    apriImpostazioni(false);
    if (!P.classList.contains('aperto')) { try { history.pushState({ pannello: 1 }, ''); } catch (e) {} }
    if (corrente) corrente.setAttribute('aria-expanded', 'false');
    corrente = v;
    v.setAttribute('aria-expanded', 'true');
    pIco.innerHTML = $('.ico', v).innerHTML;
    pIco.classList.toggle('skill-ico', v.classList.contains('skill'));
    pNome.textContent = $('.nm', v).textContent;
    if (v.classList.contains('app')) dettagliApp(v); else dettagliSkill(v);
    P.classList.add('aperto');
    document.body.classList.add('aperto');
  }

  function chiudi(dallaStoria) {
    if (!P.classList.contains('aperto')) return;
    P.classList.remove('aperto', 'lettura');
    document.body.classList.remove('aperto', 'lettura');
    if (corrente) corrente.setAttribute('aria-expanded', 'false');
    corrente = null;
    lettura = false;
    if (!dallaStoria && history.state && history.state.pannello) history.back();
  }
  addEventListener('popstate', function () { chiudi(true); });

  function dettagliApp(v) {
    lettura = false;
    P.classList.remove('lettura');
    document.body.classList.remove('lettura');
    var file = daScaricare(v);
    pSotto.textContent = categoria(v) + (v.dataset.sotto ? sotto(v) : new URL(v.href).hostname);
    pCorpo.innerHTML = '';
    pCorpo.appendChild(v.parentNode.querySelector('template.info').content.cloneNode(true));
    traduci(pCorpo);
    var ul = $('ul', pCorpo);
    if (ul) ul.insertAdjacentHTML('beforebegin', '<h3 class="p-etichetta">' + T.come + '</h3>');
    pAzioni.innerHTML = '<a class="btn primario" id="pApri" href="' + esc(v.href) + '"' + (file ? ' download' : '') + '>' +
      esc((file ? T.prendi : T.apri) + ' ' + pNome.textContent) + '</a>' +
      '<p class="p-nota p-stato" id="pStato" hidden></p><p class="p-nota" id="pNota"></p>' + (IOS && !file ? '<p class="p-nota">' + T.ios + '</p>' : '');
    nota();
    if (v.dataset.versione) versione(v);
    pCorpo.scrollTop = 0;
  }
  // Versione di un'app da scaricare: sta in un file .json accanto al file, riscritto a ogni versione nuova
  function sotto(v, n) { return ((EN && v.dataset.sottoEn) || v.dataset.sotto) + (n ? T.versione + n : ''); }
  function versione(v) {
    fetch(v.dataset.versione, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      var n = String(j.versione || ''), stato = $('#pStato');
      if (corrente !== v || !/^\d+(\.\d+){0,3}$/.test(n)) return;
      pSotto.textContent = categoria(v) + sotto(v, n);
      if (stato && installata && v.dataset.id === dettagli) { stato.textContent = prima(installata, n) ? T.nuova(installata, n) : T.ultima(installata); stato.hidden = false; }
    }).catch(function () {});
  }
  // 0.3.2 viene prima di 0.3.10: si confrontano i numeri, non le lettere
  function prima(a, b) {
    a = a.split('.'); b = b.split('.');
    for (var i = 0; i < Math.max(a.length, b.length); i++) { var d = (+a[i] || 0) - (+b[i] || 0); if (d) return d < 0; }
    return false;
  }
  function categoria(v) { var cat = v.closest('.categoria'); return cat ? $('.sez-titolo', cat).textContent + ' - ' : ''; }
  function nota() { var n = $('#pNota'); if (n) n.textContent = rapido.checked && !(corrente && daScaricare(corrente)) ? T.notaRapido : T.notaTocco; }

  function dettagliSkill(v) {
    // si scarica il file della skill: il .skill con tutti i file collegati, oppure il solo .md
    var pacchetto = sorgente(v);
    pSotto.innerHTML = '<span>' + esc(categoria(v) + T.tipoSkill) + '</span>' + (v.hasAttribute('data-esempio') ? '<span class="tag">' + T.esempio + '</span>' : '');
    pAzioni.innerHTML = '<button class="btn primario" id="pLeggi" type="button"></button>' +
      '<button class="btn" id="pCopia" type="button">' + T.copia + '</button>' +
      '<a class="btn" id="pScarica" href="' + esc(pacchetto) + '" download="' + esc(pacchetto.split('/').pop()) + '">' + esc(T.scarica + pacchetto.split('.').pop()) + '</a>';
    sintesi(v);
  }

  function sintesi(v) {
    lettura = false;
    P.classList.remove('lettura');
    document.body.classList.remove('lettura');
    $('#pLeggi').textContent = T.leggi;
    pCorpo.innerHTML = '<p class="p-desc">' + esc($('.sintesi', v).textContent) + '</p>' +
      '<h3 class="p-etichetta">' + T.contiene + '</h3><div id="pIndice" class="p-nota">' + T.carico + '</div>';
    pCorpo.scrollTop = 0;
    carica(sorgente(v)).then(function (md) {
      var posto = $('#pIndice');
      if (corrente !== v || lettura || !posto) return;
      var testo = corpo(md);
      var titoli = (testo.match(/^##\s+.+$/gm) || []).map(function (t) { return t.replace(/^##\s+/, '').replace(/[*`]/g, ''); });
      var parole = testo.split(/\s+/).filter(Boolean).length;
      posto.outerHTML = (titoli.length ? '<ul>' + titoli.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
        '<p class="p-nota">' + T.minuti(Math.max(1, Math.round(parole / 200))) + '</p>';
    }, function () { var posto = $('#pIndice'); if (corrente === v && posto) posto.textContent = T.errore; });
  }

  function leggiTutto(v) {
    lettura = true;
    P.classList.add('lettura');
    document.body.classList.add('lettura');
    $('#pLeggi').textContent = T.sintesi;
    pCorpo.innerHTML = '<div class="md p-nota">' + T.carico + '</div>';
    pCorpo.scrollTop = 0;
    carica(sorgente(v)).then(function (md) {
      if (corrente === v && lettura) { pCorpo.firstChild.className = 'md'; pCorpo.firstChild.innerHTML = rendi(md); }
    }, function () { if (corrente === v && lettura) pCorpo.firstChild.textContent = T.errore; });
  }

  // Una skill è un solo file: .skill (zip) da cui si legge SKILL.md, oppure un .md
  function sorgente(v) { return v.dataset.skill || v.dataset.md; }
  function carica(url) {
    if (!testi[url]) {
      testi[url] = fetch(url).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return /\.(skill|zip)$/i.test(url) ? r.arrayBuffer().then(leggiSkill) : r.text();
      });
      testi[url].then(function (t) { pronti[url] = t; }, function () { delete testi[url]; });
    }
    return testi[url];
  }

  // Legge nome/SKILL.md dall'archivio: salvato senza compressione si legge subito, compresso serve DecompressionStream
  function leggiSkill(buf) {
    var d = new DataView(buf), u8 = new Uint8Array(buf), testo = function (b) { return new TextDecoder().decode(b); }, i, k;
    for (i = buf.byteLength - 22; i >= 0 && d.getUint32(i, true) !== 0x06054b50; i--);
    if (i < 0) throw new Error('zip');
    for (k = d.getUint16(i + 10, true), i = d.getUint32(i + 16, true); k > 0; k--) {
      var metodo = d.getUint16(i + 10, true), dim = d.getUint32(i + 20, true), ln = d.getUint16(i + 28, true),
          loc = d.getUint32(i + 42, true), nome = testo(u8.subarray(i + 46, i + 46 + ln));
      if (/^([^\/]+\/)?SKILL\.md$/.test(nome)) {
        var inizio = loc + 30 + d.getUint16(loc + 26, true) + d.getUint16(loc + 28, true), dati = u8.subarray(inizio, inizio + dim);
        if (metodo === 0) return testo(dati);
        if (metodo === 8 && window.DecompressionStream) return new Response(new Blob([dati]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
        throw new Error('compressione');
      }
      i += 46 + ln + d.getUint16(i + 30, true) + d.getUint16(i + 32, true);
    }
    throw new Error('SKILL.md');
  }

  function copia(btn) {
    var url = sorgente(corrente);
    var fatto = function () { esito(btn, T.copiato); }, fallito = function () { esito(btn, T.nonCopiato); };
    // il testo è già scaricato all'apertura del riquadro: la copia parte subito, dentro il tocco
    if (pronti[url] != null) appunti(pronti[url]).then(fatto, fallito);
    else carica(url).then(appunti).then(fatto, fallito);
  }
  function appunti(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    var a = document.createElement('textarea');
    a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(a); a.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    a.remove();
    return ok ? Promise.resolve() : Promise.reject(new Error('copia'));
  }
  function esito(btn, testo) {
    btn.textContent = testo;
    clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.textContent = T.copia; }, 1600);
  }

  // ---------- condividi: foglio di condivisione del telefono, altrimenti appunti ----------
  // Nessun server: i dati passano solo dalla funzione di condivisione del dispositivo.
  function condividi(btn) {
    var v = corrente, nome = $('.nm', v).textContent, dati, file = null;
    if (v.classList.contains('app')) {
      var d = v.parentNode.querySelector('template.info').content.querySelector('.p-desc');
      dati = { title: nome, text: nome + ' - ' + ((EN && d.getAttribute('data-en')) || d.textContent), url: v.href };
    } else {
      dati = { title: nome, text: nome + ' - ' + $('.sintesi', v).textContent, url: new URL('./', location.href).href };
      var url = sorgente(v);
      // il testo come file .md, se il telefono lo accetta (è già scaricato all'apertura del riquadro)
      if (pronti[url] != null && window.File && navigator.canShare) {
        try {
          var f = new File([pronti[url]], v.dataset.id + '.md', { type: 'text/markdown' });
          if (navigator.canShare({ files: [f] })) file = { title: nome, files: [f] };
        } catch (e) {}
      }
    }
    var testo = dati.text + '\n' + dati.url;
    var copiaTesto = function () { appunti(testo).then(function () { fatto(btn); }, function () {}); };
    if (!navigator.share) { copiaTesto(); return; }
    navigator.share(file || dati).catch(function (e) {
      if (e && e.name === 'AbortError') return;                       // foglio chiuso senza scegliere: nessun errore
      if (file) navigator.share(dati).catch(function (e2) { if (!e2 || e2.name !== 'AbortError') copiaTesto(); });   // file rifiutato: testo con link
      else copiaTesto();
    });
  }
  function fatto(btn) {
    btn.classList.add('fatto');
    $('.p-esito', btn).textContent = T.copiato;
    clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.classList.remove('fatto'); $('.p-esito', btn).textContent = ''; }, 1600);
  }

  P.addEventListener('click', function (e) {
    if (e.target.closest('.p-chiudi')) chiudi();
    else if (e.target.closest('.p-condividi')) condividi(e.target.closest('.p-condividi'));
    else if (e.target.closest('#pLeggi')) { if (lettura) sintesi(corrente); else leggiTutto(corrente); }
    else if (e.target.closest('#pCopia')) copia(e.target.closest('#pCopia'));
  });

  // ---------- tocchi ----------
  // Tocco: dettagli (oppure apre subito, se l'interruttore è acceso). Secondo tocco sulla stessa voce: apre l'app o legge tutta la skill.
  // Pressione lunga o clic destro: sempre i dettagli.
  var lungo = false, timer = null, x0 = 0, y0 = 0;
  document.addEventListener('pointerdown', function (e) {
    lungo = false;
    clearTimeout(timer);
    var v = e.target.closest('.voce');
    if (!v || e.pointerType === 'mouse') return;
    x0 = e.clientX; y0 = e.clientY;
    timer = setTimeout(function () { lungo = true; mostra(v); if (navigator.vibrate) navigator.vibrate(8); }, 450);
  });
  document.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 12) clearTimeout(timer); });
  ['pointerup', 'pointercancel'].forEach(function (t) { document.addEventListener(t, function () { clearTimeout(timer); }); });
  document.addEventListener('contextmenu', function (e) {
    var v = e.target.closest('.voce');
    if (!v) return;
    e.preventDefault();
    if (!lungo) mostra(v);
  });

  // il rilascio dopo una pressione lunga non vale come tocco, anche se cade sul riquadro appena aperto (per esempio su Apri)
  document.addEventListener('click', function (e) {
    if (lungo) { lungo = false; e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.ingranaggio, .impostazioni')) apriImpostazioni(false);
    var v = e.target.closest('.voce');
    if (v) {
      if (v.classList.contains('app')) {
        // un file da scaricare mostra sempre prima i dettagli, anche con l'interruttore su Apri
        if ((rapido.checked && !daScaricare(v)) || corrente === v || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        mostra(v);
      } else if (corrente === v) {
        if (!lettura) leggiTutto(v);
      } else {
        mostra(v);
      }
      return;
    }
    if (!e.target.closest('.pannello, .interruttore, .avviso')) chiudi();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!impostazioni.hidden) { apriImpostazioni(false); ingranaggio.focus(); } else chiudi();
  });
  var aperta = dettagli && $('.app[data-id="' + dettagli + '"]');
  if (aperta) mostra(aperta);

  // ---------- Markdown essenziale: titoli, paragrafi, elenchi, tabelle, codice, citazioni ----------
  function corpo(md) { return md.replace(/\r\n?/g, '\n').replace(/^---\n[\s\S]*?\n---\n*/, ''); }
  function inl(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[\s(])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }
  function celle(r) { return r.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return inl(c.trim()); }); }
  var VOCE = /^\s*([-*+]|\d+[.)])\s+(.*)$/;
  function rendi(md) {
    var r = corpo(md).split('\n'), h = '', i = 0, m;
    while (i < r.length) {
      var l = r[i];
      if (!l.trim()) { i++; continue; }
      if (/^```/.test(l)) {
        var c = []; i++;
        while (i < r.length && !/^```/.test(r[i])) c.push(r[i++]);
        i++; h += '<pre><code>' + esc(c.join('\n')) + '</code></pre>'; continue;
      }
      if ((m = l.match(/^(#{1,3})\s+(.*)$/))) { var n = m[1].length + 2; h += '<h' + n + '>' + inl(m[2]) + '</h' + n + '>'; i++; continue; }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { h += '<hr>'; i++; continue; }
      if (/^\s*\|/.test(l) && /^\s*\|?\s*:?-{2,}/.test(r[i + 1] || '')) {
        var t = '<div class="tabella"><table><thead><tr>' + celle(l).map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>';
        i += 2;
        while (i < r.length && /^\s*\|/.test(r[i])) t += '<tr>' + celle(r[i++]).map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>';
        h += t + '</tbody></table></div>'; continue;
      }
      if ((m = l.match(VOCE))) {
        var ord = /\d/.test(m[1]), voci = [];
        while (i < r.length && (m = r[i].match(VOCE)) && /\d/.test(m[1]) === ord) { voci.push('<li>' + inl(m[2]) + '</li>'); i++; }
        h += (ord ? '<ol>' : '<ul>') + voci.join('') + (ord ? '</ol>' : '</ul>'); continue;
      }
      if (/^>/.test(l)) {
        var q = [];
        while (i < r.length && /^>/.test(r[i])) q.push(r[i++].replace(/^>\s?/, ''));
        h += '<blockquote>' + inl(q.join(' ')) + '</blockquote>'; continue;
      }
      var p = [r[i++]];
      while (i < r.length && r[i].trim() && !/^(#{1,3}\s|```|>|\s*\|)/.test(r[i]) && !VOCE.test(r[i])) p.push(r[i++]);
      h += '<p>' + inl(p.join(' ')) + '</p>';
    }
    return h;
  }
})();
