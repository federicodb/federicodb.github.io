/* ==========================================================================
   ORFINI MATH LAB — KIT DELLE APP (dicembre 2026)
   Script classico da caricare nella <head> SENZA defer: applica tema ed effetti
   prima del primo disegno (niente lampo bianco), poi collega i pulsanti [data-ok-tema].
   Sostituisce theme-toggle.js e orfini-shared.js nelle app che passano al kit.
   Aiuti per i moduli delle app in window.OK.
   ========================================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  var TEMA = 'orfini_theme';

  function leggi(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function scrivi(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* archivio bloccato */ } }

  function applicaTema(t) {
    var chiaro = t === 'light';
    root.classList.toggle('theme-light', chiaro);
    root.setAttribute('data-theme', chiaro ? 'light' : 'dark');
    var cs = document.querySelector('meta[name="color-scheme"]');
    if (cs) cs.content = chiaro ? 'light' : 'dark';
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.content = chiaro ? '#f4f5f7' : '#000000';
  }
  applicaTema(leggi(TEMA) === 'light' ? 'light' : 'dark');
  if (leggi('orfini_effetti') === 'ridotti') root.setAttribute('data-effetti', 'ridotti');

  var SVG = '<svg class="sole" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>'
    + '<svg class="luna" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>';

  function collega() {
    document.querySelectorAll('[data-ok-tema]').forEach(function (b) {
      if (b.dataset.okPronto) return;
      b.dataset.okPronto = '1';
      b.classList.add('ok-tema');
      b.type = 'button';
      b.innerHTML = SVG;
      b.setAttribute('aria-label', 'Cambia tema chiaro/scuro');
      b.title = 'Cambia tema chiaro/scuro';
      b.addEventListener('click', function () {
        var t = root.classList.contains('theme-light') ? 'dark' : 'light';
        applicaTema(t);
        scrivi(TEMA, t);
        document.dispatchEvent(new CustomEvent('ok:tema', { detail: t }));
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', collega); else collega();

  /* ---------- Telefono: scena ferma e spiegazioni piegate ----------
     --ok-testata-h: altezza della testata fissa, così una .ok-scena si ferma appena sotto.
     details.ok-piega: aperti su computer e LIM, chiusi sul telefono all'apertura della pagina (poi decide chi legge). */
  var stretto = window.matchMedia('(max-width: 699px)');
  function telefono() {
    var t = document.querySelector('.ok-testata, [data-ok-testata]');
    var scena = document.querySelector('.ok-scena');
    // il comando che riceve il fuoco (Tab o tocco) non deve finire sotto testata e scena ferme: scroll-padding le scavalca
    var misura = function () {
      var ht = t ? Math.round(t.getBoundingClientRect().height) : 0;
      root.style.setProperty('--ok-testata-h', ht + 'px');
      var hs = scena && stretto.matches && getComputedStyle(scena).position === 'sticky' ? Math.round(scena.getBoundingClientRect().height) : 0;
      root.style.scrollPaddingTop = (ht + hs + 12) + 'px';
    };
    misura();
    if (window.ResizeObserver) { var ro = new ResizeObserver(misura); if (t) ro.observe(t); if (scena) ro.observe(scena); }
    stretto.addEventListener('change', misura);
    if (stretto.matches) document.querySelectorAll('details.ok-piega[open]').forEach(function (d) { d.open = false; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', telefono); else telefono();
  window.addEventListener('storage', function (e) { if (e.key === TEMA) applicaTema(e.newValue === 'light' ? 'light' : 'dark'); });

  // ---------- Aiuti ----------
  function effettiRidotti() {
    return root.getAttribute('data-effetti') === 'ridotti' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /** Formula KaTeX in un elemento (KaTeX locale, caricato con defer prima dei moduli). */
  function kt(el, tex, display) {
    try { window.katex.render(tex, el, { throwOnError: false, displayMode: !!display }); } catch (e) { el.textContent = tex; }
  }
  /** HTML con formule tra $…$ */
  function conFormule(el, html) {
    el.innerHTML = html;
    try { window.renderMathInElement(el, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) { /* resta il testo */ }
  }

  /** Riduce il carattere di `el` finché entra nel suo contenitore (larghezza e altezza), mai sopra `max` px. */
  function adatta(el, max, margine) {
    var box = el.parentElement;
    margine = margine || 12;
    el.style.fontSize = max + 'px';
    var w = box.clientWidth - margine, h = box.clientHeight - margine;
    var f = Math.min(1, w / Math.max(1, el.scrollWidth), h > 0 ? h / Math.max(1, el.scrollHeight) : 1);
    if (f < 1) el.style.fontSize = Math.max(8, max * f * 0.98).toFixed(1) + 'px';
  }

  function avvisi() {
    var a = document.querySelector('.ok-avvisi');
    if (!a) {
      a = document.createElement('div');
      a.className = 'ok-avvisi';
      a.setAttribute('role', 'status');
      a.setAttribute('aria-live', 'polite');
      document.body.appendChild(a);
    }
    return a;
  }
  /** Avviso in basso, con formule; tipo: '', 'si', 'no'. */
  function avviso(html, tipo, ms) {
    var a = avvisi();
    while (a.children.length > 1) a.firstChild.remove();
    var d = document.createElement('div');
    d.className = 'ok-avviso' + (tipo ? ' ' + tipo : '');
    conFormule(d, html);
    a.appendChild(d);
    setTimeout(function () { d.classList.add('via'); setTimeout(function () { d.remove(); }, 300); }, ms || 3600);
    return d;
  }

  // Suoni brevi con WebAudio: spenti finché l'utente non li accende (chiave orfini_suoni).
  var ctx = null;
  function suoniAccesi() { return leggi('orfini_suoni') === 'si'; }
  function suono(tipo, passo) {
    if (!suoniAccesi() || effettiRidotti()) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      var note = { gira: [520], si: [660, 880], no: [220, 180], combo: [660, 880, 1100], vittoria: [523, 659, 784, 1047] }[tipo] || [440];
      var t0 = ctx.currentTime;
      note.forEach(function (f, i) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = tipo === 'no' ? 'triangle' : 'sine';
        o.frequency.value = f * Math.pow(2, (passo || 0) / 12);
        g.gain.setValueAtTime(0.0001, t0 + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.12, t0 + i * 0.08 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.08 + 0.18);
        o.connect(g); g.connect(ctx.destination);
        o.start(t0 + i * 0.08); o.stop(t0 + i * 0.08 + 0.2);
      });
    } catch (e) { /* audio non disponibile */ }
  }
  function impostaSuoni(si) { scrivi('orfini_suoni', si ? 'si' : 'no'); }

  function coriandoli() {
    if (effettiRidotti() || /[?&]test\b/.test(location.search)) return;
    var cv = document.querySelector('.ok-coriandoli');
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'ok-coriandoli'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); }
    var g = cv.getContext('2d');
    cv.width = innerWidth; cv.height = innerHeight;
    var stile = getComputedStyle(root);
    var colori = ['--t1', '--t2', '--t3', '--t4', '--t5'].map(function (v) { return stile.getPropertyValue(v).trim(); });
    var pz = [];
    for (var i = 0; i < 110; i++) pz.push({ x: innerWidth / 2, y: innerHeight / 2.4, vx: (Math.random() - 0.5) * 15, vy: -Math.random() * 15 - 3, r: Math.random() * 6 + 3, c: colori[i % 5], a: Math.random() * 6 });
    var t = 0;
    (function passo() {
      g.clearRect(0, 0, cv.width, cv.height);
      pz.forEach(function (p) { p.vy += 0.4; p.x += p.vx; p.y += p.vy; p.a += 0.2; g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); g.restore(); });
      if (++t < 120) requestAnimationFrame(passo); else g.clearRect(0, 0, cv.width, cv.height);
    })();
  }

  /** PRNG deterministico (stesso seme = stessa partita per tutta la classe). */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /**
   * Altezza riservata: `el` prende come altezza minima quella della più lunga fra le `varianti` (HTML, con formule
   * tra $…$), misurate fuori schermo alla larghezza attuale; si ricalcola quando cambia la larghezza.
   * Così un testo che cambia (esito, messaggio, nota) non sposta i riquadri che stanno sotto.
   */
  function riserva(el, varianti) {
    var larghezza = -1;
    function misura() {
      var w = el.getBoundingClientRect().width;
      if (!w || Math.abs(w - larghezza) < 0.5) return;
      larghezza = w;
      var prova = el.cloneNode(false);
      prova.removeAttribute('id');
      prova.setAttribute('aria-hidden', 'true');
      prova.style.cssText += ';position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;min-height:0;height:auto;box-sizing:border-box;width:' + w + 'px';
      el.parentNode.appendChild(prova);
      var h = 0;
      varianti.forEach(function (v) { conFormule(prova, v); h = Math.max(h, prova.getBoundingClientRect().height); });
      prova.remove();
      el.style.minHeight = Math.ceil(h) + 'px';
    }
    misura();
    if (window.ResizeObserver) new ResizeObserver(misura).observe(el);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { larghezza = -1; misura(); });
    /* chiamata con nuove varianti (es. un nuovo giro di domande) rifà la misura */
    return function (nuove) { if (nuove) varianti = nuove; larghezza = -1; misura(); };
  }

  window.OK = { kt: kt, conFormule: conFormule, adatta: adatta, avviso: avviso, suono: suono, suoniAccesi: suoniAccesi,
    impostaSuoni: impostaSuoni, coriandoli: coriandoli, effettiRidotti: effettiRidotti, mulberry32: mulberry32, leggi: leggi, scrivi: scrivi,
    riserva: riserva };
})();
