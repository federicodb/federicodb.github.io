// Frattali classici in 2D. Nessun livello precalcolato: ogni frattale è una ricorsione su sottoalberi.
// Il livello n è la profondità della costruzione; la figura è normalizzata in modo che ogni livello occupi
// la stessa area (il pezzo di livello n ha lato ρ⁻ⁿ). Con una vista (x0,y0,x1,y1, s, minPx) la ricorsione
// si ferma appena un sottoalbero è più piccolo di minPx pixel (lo si disegna come corda o come figura piena)
// e non scende nei sottoalberi fuori dallo schermo: così lo zoom è illimitato, come la precisione dei numeri
// permette. Senza vista (v = null) la ricorsione arriva fino al livello n esatto, come prima.
//
// Tre famiglie:
//  - tartaruga (koch, fiocco, Hilbert, drago): sistema di Lindenmayer con F, + e − a passo ρ⁻ⁿ;
//  - Peano: nove sottocurve in serpentina (3×3), ognuna con una delle 8 simmetrie del quadrato;
//  - figure piene (Sierpiński, tappeto, polvere di Cantor): trasformazioni affini di un triangolo o un quadrato.
(function (radice) {
  'use strict';

  var R3 = Math.sqrt(3) / 2;
  var KMAX = 120; // profondità precalcolate: oltre, i numeri non distinguono più i pezzi
  var MIN_LATO = 4; // pixel: il lato di livello automatico

  // ---------- Affini: [a, b, c, d, e, f] → (x, y) ↦ (a x + c y + e, b x + d y + f)
  function prodotto(A, B) { // A∘B
    return [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1],
      A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3],
      A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
  }
  function applica(A, x, y) { return [A[0] * x + A[2] * y + A[4], A[1] * x + A[3] * y + A[5]]; }
  function norma(A) { return Math.sqrt(A[0] * A[0] + A[1] * A[1] + A[2] * A[2] + A[3] * A[3]); }

  // ---------- Tartaruga
  // Per ogni simbolo c e profondità k: spostamento (dx, dy) in unità di passo, variazione dell'angolo, raggio che contiene
  // il sottoalbero attorno al suo punto di partenza, numero di F (per colorare in ordine lungo la curva).
  function Tartaruga(assioma, regole, angolo, rho, phi) {
    var memo = {};
    function base(c) {
      if (c === 'F') return { dx: 1, dy: 0, da: 0, r: 1, f: 1 };
      if (c === '+') return { dx: 0, dy: 0, da: angolo, r: 0, f: 0 };
      if (c === '-') return { dx: 0, dy: 0, da: -angolo, r: 0, f: 0 };
      return { dx: 0, dy: 0, da: 0, r: 0, f: 0 };
    }
    function nodo(c, k) {
      if (k === 0 || !regole.hasOwnProperty(c)) return base(c);
      var chiave = c + ':' + k;
      if (memo[chiave]) return memo[chiave];
      var x = 0, y = 0, a = 0, r = 0, f = 0, i, q, cs, sn;
      for (i = 0; i < regole[c].length; i++) {
        q = nodo(regole[c].charAt(i), k - 1);
        r = Math.max(r, Math.hypot(x, y) + q.r);
        cs = Math.cos(a); sn = Math.sin(a);
        x += cs * q.dx - sn * q.dy; y += sn * q.dx + cs * q.dy;
        a += q.da; f += q.f;
      }
      return (memo[chiave] = { dx: x, dy: y, da: a, r: r, f: f });
    }

    // Disegna il livello n: emit('L', x0, y0, x1, y1, t). v = null: esatto, altrimenti con potatura.
    function percorri(n, v, emit) {
      var sigma = Math.pow(rho, -n);
      var st = { x: 0, y: 0, a: -n * phi }; // la rotazione φ per livello tiene fermo l'orientamento (drago)
      var fTot = 0, i, c;
      for (i = 0; i < assioma.length; i++) fTot += nodo(assioma.charAt(i), n).f;
      var cum = 0;
      function terminale(c, t) {
        if (c === 'F') {
          var nx = st.x + sigma * Math.cos(st.a), ny = st.y + sigma * Math.sin(st.a);
          emit('L', st.x, st.y, nx, ny, 0, 0, t);
          st.x = nx; st.y = ny;
        } else if (c === '+') st.a += angolo;
        else if (c === '-') st.a -= angolo;
      }
      function avanza(q) {
        var cs = Math.cos(st.a), sn = Math.sin(st.a);
        st.x += sigma * (cs * q.dx - sn * q.dy); st.y += sigma * (sn * q.dx + cs * q.dy);
        st.a += q.da;
      }
      function visita(c, k, t0, span) {
        if (k === 0 || !regole.hasOwnProperty(c)) { terminale(c, t0 + span / 2); return; }
        var q = nodo(c, k), r = q.r * sigma;
        if (v) {
          if (st.x + r < v.x0 || st.x - r > v.x1 || st.y + r < v.y0 || st.y - r > v.y1) { avanza(q); return; }
          if (r * v.s < v.minPx) { // troppo piccolo: una corda che va dal punto d'entrata a quello d'uscita
            var cs = Math.cos(st.a), sn = Math.sin(st.a);
            var ex = st.x + sigma * (cs * q.dx - sn * q.dy), ey = st.y + sigma * (sn * q.dx + cs * q.dy);
            emit('L', st.x, st.y, ex, ey, 0, 0, t0 + span / 2);
            avanza(q);
            return;
          }
        }
        var regola = regole[c], cumL = 0, F = q.f, j;
        for (j = 0; j < regola.length; j++) {
          var ch = regola.charAt(j), fc = nodo(ch, k - 1).f;
          visita(ch, k - 1, t0 + span * cumL / F, F > 0 ? span * fc / F : 0);
          cumL += fc;
        }
      }
      for (i = 0; i < assioma.length; i++) {
        c = assioma.charAt(i);
        var fc2 = nodo(c, n).f;
        visita(c, n, fTot > 0 ? cum / fTot : 0, fTot > 0 ? fc2 / fTot : 0);
        cum += fc2;
      }
    }
    return { percorri: percorri, livello: function (n) { return Math.pow(rho, -n); } };
  }

  // ---------- Peano
  // Nove sottocurve in serpentina; ogni sottocurva è la precedente trasformata con una simmetria del quadrato (T).
  // I punti sono i centri delle celle (verificati: l'uscita di una sottocurva tocca l'entrata della successiva).
  var PEANO_ORDINE = [[0, 0], [0, 1], [0, 2], [1, 2], [1, 1], [1, 0], [2, 0], [2, 1], [2, 2]];
  var PEANO_T = [0, 1, 0, 2, 3, 2, 0, 1, 0];
  function simmetria(t, x, y) { // nel quadrato unitario
    switch (t) {
      case 0: return [x, y]; case 1: return [1 - x, y]; case 2: return [x, 1 - y]; case 3: return [1 - x, 1 - y];
      case 4: return [y, x]; case 5: return [1 - y, x]; case 6: return [y, 1 - x]; default: return [1 - y, 1 - x];
    }
  }
  // Affine di una funzione affine del quadrato (ricavata da tre punti)
  function affineDi(fn) {
    var o = fn(0, 0), p = fn(1, 0), q = fn(0, 1);
    return [p[0] - o[0], p[1] - o[1], q[0] - o[0], q[1] - o[1], o[0], o[1]];
  }
  var PEANO_C = PEANO_ORDINE.map(function (o, b) {
    var S = affineDi(function (x, y) { return simmetria(PEANO_T[b], x, y); });
    return [S[0] / 3, S[1] / 3, S[2] / 3, S[3] / 3, (S[4] + o[0]) / 3, (S[5] + o[1]) / 3];
  });
  // Entrata e uscita del livello k (in coordinate unitarie): primo e ultimo centro di cella
  var PEANO_IN = [[0.5, 0.5]], PEANO_OUT = [[0.5, 0.5]];
  for (var pk = 1; pk <= KMAX; pk++) {
    PEANO_IN.push(applica(PEANO_C[0], PEANO_IN[pk - 1][0], PEANO_IN[pk - 1][1]));
    PEANO_OUT.push(applica(PEANO_C[8], PEANO_OUT[pk - 1][0], PEANO_OUT[pk - 1][1]));
  }
  function Peano() {
    function percorri(n, v, emit) {
      var identita = [1, 0, 0, 1, 0, 0];
      (function visita(A, k, t0, span) {
        if (k === 0) return; // un solo centro di cella: niente da tracciare
        var cen = applica(A, 0.5, 0.5), r = 0.7072 * norma(A), i;
        if (v) {
          if (cen[0] + r < v.x0 || cen[0] - r > v.x1 || cen[1] + r < v.y0 || cen[1] - r > v.y1) return;
          if (r * v.s < v.minPx) {
            var p = applica(A, PEANO_IN[k][0], PEANO_IN[k][1]), q = applica(A, PEANO_OUT[k][0], PEANO_OUT[k][1]);
            emit('L', p[0], p[1], q[0], q[1], 0, 0, t0 + span / 2);
            return;
          }
        }
        var figli = [];
        for (i = 0; i < 9; i++) figli.push(prodotto(A, PEANO_C[i]));
        for (i = 0; i < 9; i++) {
          visita(figli[i], k - 1, t0 + span * i / 9, span / 9);
          if (i < 8) { // il collegamento tra l'uscita di una sottocurva e l'entrata della successiva
            var u = applica(figli[i], PEANO_OUT[k - 1][0], PEANO_OUT[k - 1][1]);
            var w = applica(figli[i + 1], PEANO_IN[k - 1][0], PEANO_IN[k - 1][1]);
            emit('L', u[0], u[1], w[0], w[1], 0, 0, t0 + span * (i + 0.5) / 9);
          }
        }
      })(identita, n, 0, 1);
    }
    return { percorri: percorri, livello: function (n) { return Math.pow(3, -n); } };
  }

  // ---------- Figure piene
  // Ogni figura: il pezzo base (triangolo o quadrato unitario), i figli come affini di ratio 1/ρ.
  function Figura(base, figli, rho, somma) {
    var cu = 0.5, cv = base === 'tri' ? R3 / 3 : 0.5;
    var raggio = base === 'tri' ? 0.6 : 0.7072;
    function percorri(n, v, emit) {
      (function visita(A, k, t0, span) {
        var cen = applica(A, cu, cv), r = raggio * norma(A);
        if (v) {
          if (cen[0] + r < v.x0 || cen[0] - r > v.x1 || cen[1] + r < v.y0 || cen[1] - r > v.y1) return;
        }
        if (k === 0 || (v && r * v.s < v.minPx)) { // pezzo pieno, anche quando è troppo piccolo per vedere i buchi
          if (base === 'tri') {
            var a = applica(A, 0, 0), b = applica(A, 1, 0), c = applica(A, 0.5, R3);
            emit('T', a[0], a[1], b[0], b[1], c[0], c[1], (cen[0] + cen[1]) / somma);
          } else {
            emit('Q', A[4], A[5], A[0], 0, 0, 0, (A[4] + A[0] / 2 + A[5] + A[0] / 2) / somma);
          }
          return;
        }
        for (var i = 0; i < figli.length; i++) visita(prodotto(A, figli[i]), k - 1, t0, span);
      })([1, 0, 0, 1, 0, 0], n, 0, 1);
    }
    return { percorri: percorri, livello: function (n) { return Math.pow(rho, -n); } };
  }
  function sc(s, x, y) { return [s, 0, 0, s, x, y]; }
  var TAPPETO = [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
  var CANTOR = [[0, 0], [2, 0], [0, 2], [2, 2]];

  // Ogni voce: nome, dimensione di Hausdorff (per la lezione), livello massimo della scheda (cursore) e motore.
  // rho è il rapporto di scala tra un livello e il successivo.
  var FRATTALI = {
    sierpinski: {
      figura: true,
      nome: 'Triangolo di Sierpiński', dimensione: Math.log(3) / Math.log(2), nmax: 10, rho: 2,
      motore: Figura('tri', [sc(0.5, 0, 0), sc(0.5, 0.5, 0), sc(0.5, 0.25, R3 / 2)], 2, 1 + R3)
    },
    tappeto: {
      figura: true,
      nome: 'Tappeto di Sierpiński (Menger in 2D)', dimensione: Math.log(8) / Math.log(3), nmax: 6, rho: 3,
      motore: Figura('quad', TAPPETO.map(function (c) { return sc(1 / 3, c[0] / 3, c[1] / 3); }), 3, 2)
    },
    cantor: {
      figura: true,
      nome: 'Polvere di Cantor (2D)', dimensione: Math.log(4) / Math.log(3), nmax: 8, rho: 3,
      motore: Figura('quad', CANTOR.map(function (c) { return sc(1 / 3, c[0] / 3, c[1] / 3); }), 3, 2)
    },
    koch: {
      nome: 'Curva di Koch', dimensione: Math.log(4) / Math.log(3), nmax: 8, rho: 3,
      motore: Tartaruga('F', { F: 'F+F--F+F' }, Math.PI / 3, 3, 0)
    },
    fiocco: {
      nome: 'Fiocco di Koch', dimensione: Math.log(4) / Math.log(3), nmax: 7, rho: 3,
      motore: Tartaruga('F--F--F', { F: 'F+F--F+F' }, Math.PI / 3, 3, 0)
    },
    peano: { nome: 'Curva di Peano', dimensione: 2, nmax: 5, rho: 3, motore: Peano() },
    hilbert: {
      nome: 'Curva di Hilbert', dimensione: 2, nmax: 9, rho: 2,
      motore: Tartaruga('A', { A: '+BF-AFA-FB+', B: '-AF+BFB+FA-' }, Math.PI / 2, 2, 0)
    },
    drago: {
      nome: 'Curva del drago', dimensione: 2, nmax: 17, rho: Math.SQRT2,
      motore: Tartaruga('FX', { X: 'X+YF+', Y: '-FX-Y' }, Math.PI / 2, Math.SQRT2, Math.PI / 4)
    }
  };

  // Disegna il livello n del frattale id. v = { x0, y0, x1, y1, s, minPx } per la vista (null: esatto).
  // emit(tipo, a, b, c, d, e, f, t): 'L' segmento (a,b)→(c,d); 'T' triangolo (a,b,c,d,e,f); 'Q' quadrato (a,b = angolo, c = lato).
  // t ∈ [0,1] è la posizione lungo la figura, per il colore.
  function percorri(id, n, v, emit) {
    var f = FRATTALI[id];
    if (!f) throw new Error('frattale sconosciuto: ' + id);
    f.motore.percorri(Math.max(0, Math.min(KMAX, Math.floor(n))), v, emit);
  }

  // Livello automatico: il più alto in cui il lato di un pezzo resta di almeno MIN_LATO pixel.
  function livelloAuto(id, s) {
    var rho = FRATTALI[id].rho, n = 0;
    while (n < KMAX && Math.pow(rho, -(n + 1)) * s >= MIN_LATO) n++;
    return n;
  }

  // Riquadro del frattale (per inquadrarlo): calcolato sul livello 4, che è già molto vicino al limite.
  var riquadri = {};
  function inquadratura(id) {
    if (riquadri[id]) return riquadri[id];
    var b = [Infinity, Infinity, -Infinity, -Infinity];
    function ampli(x, y) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
    percorri(id, Math.min(4, FRATTALI[id].nmax), null, function (tipo, a, bb, c, d, e, g) {
      if (tipo === 'L') { ampli(a, bb); ampli(c, d); }
      else if (tipo === 'T') { ampli(a, bb); ampli(c, d); ampli(e, g); }
      else { ampli(a, bb); ampli(a + c, bb + c); }
    });
    return (riquadri[id] = b);
  }

  var api = { FRATTALI: FRATTALI, percorri: percorri, livelloAuto: livelloAuto, inquadratura: inquadratura, ordine: Object.keys(FRATTALI) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  radice.FrattaliGeometria = api;
})(typeof window !== 'undefined' ? window : globalThis);
