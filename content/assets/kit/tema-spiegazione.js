/* Tema chiaro per le spiegazioni animate («Spiegami») nate solo scure.
   Le animazioni sono disegnate su canvas con palette scure pensate a mano: nel tema chiaro la pagina
   si capovolge (invert + hue-rotate di 180°): il nero diventa carta, il bianco inchiostro, ogni colore
   tiene la sua tinta e passa da chiaro su scuro a scuro su chiaro, con lo stesso contrasto.
   Emoji e immagini si capovolgono una seconda volta e tornano come sono, anche quelle disegnate sulla tela.
   Si carica nella <head>, senza defer, prima dello stile della pagina. Chiave condivisa: orfini_theme.
   Con data-radice="html" sullo <script> il filtro va sull'elemento radice invece che sul body: serve alle pagine
   con elementi fissi che scorrono (finestre, avvisi), perché solo la radice filtrata non sposta i position: fixed.
   È il tema chiaro della serie Arcade Challenge. Segue anche l'evento ok:tema del kit (pulsante nella pagina). */
(function () {
  'use strict';
  var FILTRO = 'invert(0.96) hue-rotate(180deg)';
  var html = document.documentElement;
  var radice = document.currentScript && document.currentScript.getAttribute('data-radice') === 'html' ? 'html' : 'body';
  function applica(t) {
    if (t === 'light') html.setAttribute('data-tema-spiegazione', 'chiaro');
    else html.removeAttribute('data-tema-spiegazione');
  }
  try { applica(localStorage.getItem('orfini_theme')); } catch (e) { /* storage non disponibile */ }
  // l'app che apre la spiegazione in una finestra cambia tema: la spiegazione la segue
  window.addEventListener('storage', function (e) { if (e.key === 'orfini_theme') applica(e.newValue); });
  document.addEventListener('ok:tema', function (e) { applica(e.detail); });

  var css = (radice === 'html'
    ? 'html[data-tema-spiegazione="chiaro"]{filter:' + FILTRO + ';color-scheme:light}'
    : 'html[data-tema-spiegazione="chiaro"]{background:#f5f5f5;color-scheme:light}' +
      'html[data-tema-spiegazione="chiaro"] body{filter:' + FILTRO + ';min-height:100vh}') +
    'html[data-tema-spiegazione="chiaro"] img,html[data-tema-spiegazione="chiaro"] video,html[data-tema-spiegazione="chiaro"] iframe,' +
    'html[data-tema-spiegazione="chiaro"] .em-dritta{filter:' + FILTRO + '}';
  var st = document.createElement('style');
  st.textContent = css;
  (document.head || html).appendChild(st);

  // solo le emoji a colori (non frecce, ▶, ✔ e simili, che sono testo e devono capovolgersi come il testo)
  var EMOJI = /((?:\p{Emoji_Presentation}|\p{Extended_Pictographic}️)(?:️|[\u{1F3FB}-\u{1F3FF}]|‍\p{Extended_Pictographic}️?)*)/u;
  var chiaro = function () { return html.getAttribute('data-tema-spiegazione') === 'chiaro'; };

  // emoji nel testo della pagina: un involucro che le capovolge di nuovo
  function avvolgi(radice) {
    var w = document.createTreeWalker(radice, NodeFilter.SHOW_TEXT, null), nodi = [], n;
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (!p || /^(SCRIPT|STYLE|TEXTAREA|TITLE)$/.test(p.nodeName) || (p.classList && p.classList.contains('em-dritta'))) continue;
      if (EMOJI.test(n.nodeValue)) nodi.push(n);
    }
    nodi.forEach(function (t) {
      var parti = t.nodeValue.split(EMOJI), f = document.createDocumentFragment();
      parti.forEach(function (s, i) {
        if (!s) return;
        if (i % 2) { var sp = document.createElement('span'); sp.className = 'em-dritta'; sp.textContent = s; f.appendChild(sp); }
        else f.appendChild(document.createTextNode(s));
      });
      t.parentNode.replaceChild(f, t);
    });
  }
  function osserva() {
    avvolgi(document.body);
    new MutationObserver(function (lista) {
      lista.forEach(function (m) {
        m.addedNodes.forEach(function (x) {
          if (x.nodeType === 1 && !x.classList.contains('em-dritta')) avvolgi(x);
          else if (x.nodeType === 3 && x.parentNode && !(x.parentNode.classList && x.parentNode.classList.contains('em-dritta'))) avvolgi(x.parentNode);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', osserva); else osserva();

  // emoji disegnate sulla tela: si scrivono a pezzi, e i pezzi con le emoji con il filtro che le raddrizza
  var C = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (!C || !('filter' in C)) return;
  var fill = C.fillText;
  C.fillText = function (testo, x, y, max) {
    var s = String(testo);
    if (!chiaro() || !EMOJI.test(s) || max !== undefined) return fill.apply(this, arguments);
    var parti = s.split(EMOJI).filter(function (p) { return p; });
    var larghi = parti.map(function (p) { return this.measureText(p).width; }, this);
    var tot = larghi.reduce(function (a, b) { return a + b; }, 0);
    var al = this.textAlign, dir = this.direction === 'rtl';
    var x0 = al === 'center' ? x - tot / 2 : (al === 'right' || (al === 'end' && !dir) || (al === 'start' && dir)) ? x - tot : x;
    var filtro = this.filter;
    this.textAlign = 'left';
    for (var i = 0; i < parti.length; i++) {
      var em = EMOJI.test(parti[i]);
      this.filter = em ? (filtro && filtro !== 'none' ? filtro + ' ' : '') + FILTRO : filtro;
      fill.call(this, parti[i], x0, y);
      x0 += larghi[i];
    }
    this.filter = filtro;
    this.textAlign = al;
  };
})();
