// Frattali classici in 2D: geometria di ogni livello, normalizzata in un quadrato di lato 1 (y verso l'alto).
// Curve (Koch, Peano, Hilbert, drago, Lévy): segmenti di lunghezza uguale, generati per riscrittura con una
// tartaruga. Figure piene (triangolo e tappeto di Sierpiński, polvere di Cantor): liste di triangoli o quadrati.
// Il livello n è un intero ≥ 0; ogni frattale ha un livello massimo nmax, oltre il quale il numero di pezzi cresce troppo.
(function (radice) {
  'use strict';

  // Riscrittura con tartaruga: ogni simbolo con regola diventa la sequenza della regola, n volte;
  // F disegna un segmento, + e − girano di `angolo`. Niente stringa intermedia: va per ricorsione.
  function curva(assioma, regole, angolo, n) {
    var pts = [0, 0], x = 0, y = 0, a = 0;
    function terminale(c) {
      if (c === 'F') { x += Math.cos(a); y += Math.sin(a); pts.push(x, y); }
      else if (c === '+') a += angolo;
      else if (c === '-') a -= angolo;
    }
    function passo(c, k) {
      if (k === 0 || !regole.hasOwnProperty(c)) { terminale(c); return; }
      var r = regole[c];
      for (var i = 0; i < r.length; i++) passo(r.charAt(i), k - 1);
    }
    for (var i = 0; i < assioma.length; i++) passo(assioma.charAt(i), n);
    return pts;
  }

  // Normalizza in un quadrato di lato 1 e ricava la lunghezza del segmento (il «lato» del livello).
  function normalizza(pts) {
    var minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity, i;
    for (i = 0; i < pts.length; i += 2) {
      if (pts[i] < minx) minx = pts[i]; if (pts[i] > maxx) maxx = pts[i];
      if (pts[i + 1] < miny) miny = pts[i + 1]; if (pts[i + 1] > maxy) maxy = pts[i + 1];
    }
    var lato = Math.max(maxx - minx, maxy - miny) || 1;
    var out = new Float64Array(pts.length);
    for (i = 0; i < pts.length; i += 2) { out[i] = (pts[i] - minx) / lato; out[i + 1] = (pts[i + 1] - miny) / lato; }
    var seg = Math.hypot(out[2] - out[0], out[3] - out[1]);
    return { dati: out, lato: seg };
  }

  var R3 = Math.sqrt(3) / 2;

  // Curve a segmenti
  function koch(n) { return normalizza(curva('F', { F: 'F+F--F+F' }, Math.PI / 3, n)); }
  function fioccoKoch(n) { return normalizza(curva('F--F--F', { F: 'F+F--F+F' }, Math.PI / 3, n)); }
  // Peano: nove sottocurve in ordine a serpentina (3×3). Ogni sottocurva è la precedente ruotata o riflessa
  // con una delle 8 simmetrie del quadrato (T); T è stata cercata una volta sola e verificata: l'uscita di una
  // sottocurva tocca l'entrata della successiva. I punti sono i centri delle celle di una griglia 3ⁿ×3ⁿ.
  var PEANO_ORDINE = [[0, 0], [0, 1], [0, 2], [1, 2], [1, 1], [1, 0], [2, 0], [2, 1], [2, 2]];
  var PEANO_T = [0, 1, 0, 2, 3, 2, 0, 1, 0];
  function simmetria(t, x, y, M) {
    switch (t) {
      case 0: return [x, y]; case 1: return [M - x, y]; case 2: return [x, M - y]; case 3: return [M - x, M - y];
      case 4: return [y, x]; case 5: return [M - y, x]; case 6: return [y, M - x]; default: return [M - y, M - x];
    }
  }
  function peano(n) {
    var base = [0, 0], M = 0;
    for (var k = 1; k <= n; k++) {
      var S = M + 1, nuova = [];
      for (var b = 0; b < 9; b++) {
        for (var i = 0; i < base.length; i += 2) {
          var q = simmetria(PEANO_T[b], base[i], base[i + 1], M);
          nuova.push(PEANO_ORDINE[b][0] * S + q[0], PEANO_ORDINE[b][1] * S + q[1]);
        }
      }
      base = nuova; M = 3 * S - 1;
    }
    return normalizza(base);
  }
  function hilbert(n) { return normalizza(curva('A', { A: '+BF-AFA-FB+', B: '-AF+BFB+FA-' }, Math.PI / 2, n)); }
  function drago(n) { return normalizza(curva('FX', { X: 'X+YF+', Y: '-FX-Y' }, Math.PI / 2, n)); }

  // Figure piene. Triangoli: stride 6 (tre vertici); quadrati: stride 3 (angolo in basso a sinistra e lato).
  function sierpinskiTriangolo(n) {
    var cur = [0, 0, 1, 0, 0.5, R3];
    for (var k = 0; k < n; k++) {
      var nx = [];
      for (var i = 0; i < cur.length; i += 6) {
        var ax = cur[i], ay = cur[i + 1], bx = cur[i + 2], by = cur[i + 3], cx = cur[i + 4], cy = cur[i + 5];
        var mabx = (ax + bx) / 2, maby = (ay + by) / 2, macx = (ax + cx) / 2, macy = (ay + cy) / 2, mbcx = (bx + cx) / 2, mbcy = (by + cy) / 2;
        nx.push(ax, ay, mabx, maby, macx, macy, mabx, maby, bx, by, mbcx, mbcy, macx, macy, mbcx, mbcy, cx, cy);
      }
      cur = nx;
    }
    return { forma: 'tri', dati: Float64Array.from(cur), lato: Math.pow(2, -n), bbox: [0, 0, 1, R3] };
  }
  // Quadrati: celle 3×3 tenute (tappeto: tutte tranne il centro; polvere di Cantor: solo gli angoli)
  function quadrati(n, celle) {
    var cur = [0, 0, 1];
    for (var k = 0; k < n; k++) {
      var nx = [];
      for (var i = 0; i < cur.length; i += 3) {
        var x = cur[i], y = cur[i + 1], s = cur[i + 2] / 3;
        for (var j = 0; j < celle.length; j++) nx.push(x + celle[j][0] * s, y + celle[j][1] * s, s);
      }
      cur = nx;
    }
    return { forma: 'quad', dati: Float64Array.from(cur), lato: Math.pow(3, -n), bbox: [0, 0, 1, 1] };
  }
  var TAPPETO = [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
  var CANTOR = [[0, 0], [2, 0], [0, 2], [2, 2]];

  // Ogni voce: nome, dimensione di Hausdorff (per la lezione), livello massimo e generatore.
  var FRATTALI = {
    sierpinski: { nome: 'Triangolo di Sierpiński', dimensione: Math.log(3) / Math.log(2), nmax: 10, genera: sierpinskiTriangolo },
    tappeto: { nome: 'Tappeto di Sierpiński (Menger in 2D)', dimensione: Math.log(8) / Math.log(3), nmax: 6, genera: function (n) { return quadrati(n, TAPPETO); } },
    cantor: { nome: 'Polvere di Cantor (2D)', dimensione: Math.log(4) / Math.log(3), nmax: 8, genera: function (n) { return quadrati(n, CANTOR); } },
    koch: { nome: 'Curva di Koch', dimensione: Math.log(4) / Math.log(3), nmax: 8, genera: koch },
    fiocco: { nome: 'Fiocco di Koch', dimensione: Math.log(4) / Math.log(3), nmax: 7, genera: fioccoKoch },
    peano: { nome: 'Curva di Peano', dimensione: 2, nmax: 5, genera: peano },
    hilbert: { nome: 'Curva di Hilbert', dimensione: 2, nmax: 9, genera: hilbert },
    drago: { nome: 'Curva del drago', dimensione: 2, nmax: 17, genera: drago }
  };

  // Geometria del livello n, con memoria per non ricalcolarla a ogni fotogramma.
  var memoria = {};
  function genera(id, n) {
    var f = FRATTALI[id];
    if (!f) throw new Error('frattale sconosciuto: ' + id);
    n = Math.max(0, Math.min(f.nmax, Math.floor(n)));
    var chiave = id + ':' + n;
    if (!memoria[chiave]) {
      var g = f.genera(n);
      if (!g.bbox) {
        var b = [Infinity, Infinity, -Infinity, -Infinity];
        for (var i = 0; i < g.dati.length; i += 2) { b[0] = Math.min(b[0], g.dati[i]); b[1] = Math.min(b[1], g.dati[i + 1]); b[2] = Math.max(b[2], g.dati[i]); b[3] = Math.max(b[3], g.dati[i + 1]); }
        g.bbox = b;
      }
      g.tipo = g.forma ? 'figure' : 'linee';
      memoria = {}; // si tiene solo il livello corrente: il dettaglio cresce e torna indietro di continuo
      memoria[chiave] = g;
    }
    return memoria[chiave];
  }
  // Numero di segmenti o figure del livello
  function conteggio(g) { return g.forma ? g.dati.length / (g.forma === 'tri' ? 6 : 3) : g.dati.length / 2 - 1; }

  var api = { FRATTALI: FRATTALI, genera: genera, conteggio: conteggio, ordine: Object.keys(FRATTALI) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  radice.FrattaliGeometria = api;
})(typeof window !== 'undefined' ? window : globalThis);
