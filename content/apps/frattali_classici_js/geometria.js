// Frattali classici in 2D. Nessun livello precalcolato: ogni frattale è una ricorsione su sottoalberi.
// Il livello n è la profondità della costruzione; la figura è normalizzata in modo che ogni livello occupi
// la stessa area (il pezzo di livello n ha lato ρ⁻ⁿ). Con una vista (x0,y0,x1,y1, s, minPx) la ricorsione
// si ferma appena un sottoalbero è più piccolo di minPx pixel (lo si disegna come corda o come figura piena)
// e non scende nei sottoalberi fuori dallo schermo. Senza vista (v = null) la ricorsione arriva fino al livello n esatto.
//
// Zoom profondo: la vista porta un'origine (ox + oxl, oy + oyl) in doppia-doppia precisione e le posizioni dei pezzi
// si sommano anche loro in doppia-doppia; i punti escono già relativi all'origine, piccoli numeri ordinari.
// Così il centro della vista non si confonde con i pezzi vicini anche oltre ×10¹⁵, dove un numero solo non basta più.
// Colori: le curve ricominciano il giro dei colori sul pezzo di livello v.m (grande come lo schermo), con v.kRel giri
// per pezzo; le figure piene mandano anche i buchi di ogni livello ('h' triangolo, 'q' quadrato, t = profondità).
//
// Tre famiglie:
//  - tartaruga (koch, fiocco, Hilbert, drago): sistema di Lindenmayer con F, + e − a passo ρ⁻ⁿ;
//  - Peano: nove sottocurve in serpentina (3×3), ognuna con una delle 8 simmetrie del quadrato;
//  - figure piene (Sierpiński, tappeto, polvere di Cantor): trasformazioni affini di un triangolo o un quadrato.
(function (radice) {
  'use strict';

  var R3 = Math.sqrt(3) / 2;
  var KMAX = 240; // profondità massima: il drago (ρ = √2) arriva a 2⁻¹²⁰
  var MIN_LATO = 4; // pixel: il lato di livello automatico

  // ---------- Affini: [a, b, c, d, e, f] → (x, y) ↦ (a x + c y + e, b x + d y + f)
  function prodotto(A, B) { // A∘B
    return [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1],
      A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3],
      A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
  }
  function applica(A, x, y) { return [A[0] * x + A[2] * y + A[4], A[1] * x + A[3] * y + A[5]]; }
  function norma(A) { return Math.sqrt(A[0] * A[0] + A[1] * A[1] + A[2] * A[2] + A[3] * A[3]); }

  // ---------- Doppia-doppia: un numero come somma hi + lo (somma esatta di Knuth)
  var DD = [0, 0];
  function piu(hi, lo, b) { // (hi + lo) + b → DD
    var s = hi + b, bb = s - hi, err = (hi - (s - bb)) + (b - bb) + lo, h = s + err;
    DD[0] = h; DD[1] = err - (h - s);
    return DD;
  }
  // Origine della vista (zero senza vista: coordinate assolute)
  var O = { x: 0, xl: 0, y: 0, yl: 0 };
  function origine(v) {
    O.x = v && v.ox || 0; O.xl = v && v.oxl || 0; O.y = v && v.oy || 0; O.yl = v && v.oyl || 0;
  }
  // affine con traslazione in doppia-doppia: [a, b, c, d, e, f, el, fl]
  function prodottoDD(A, M) {
    var ox = A[0] * M[4] + A[2] * M[5], oy = A[1] * M[4] + A[3] * M[5];
    var e = piu(A[4], A[6], ox), e0 = e[0], e1 = e[1];
    var f = piu(A[5], A[7], oy);
    return [A[0] * M[0] + A[2] * M[1], A[1] * M[0] + A[3] * M[1], A[0] * M[2] + A[2] * M[3], A[1] * M[2] + A[3] * M[3], e0, f[0], e1, f[1]];
  }
  var P = [0, 0];
  function applicaRel(A, x, y) { // punto relativo all'origine
    P[0] = ((A[4] - O.x) + (A[6] - O.xl)) + (A[0] * x + A[2] * y);
    P[1] = ((A[5] - O.y) + (A[7] - O.yl)) + (A[1] * x + A[3] * y);
    return P;
  }
  var IDENTITA = [1, 0, 0, 1, 0, 0, 0, 0];
  // giro dei colori delle curve: si ricomincia sul pezzo di profondità v.m
  function giro(v, d, t0, span) {
    if (v && v.m === d) { GIRO[0] = 0; GIRO[1] = v.kRel || 1; } else { GIRO[0] = t0; GIRO[1] = span; }
    return GIRO;
  }
  var GIRO = [0, 1];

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
      var tab = memo[c] || (memo[c] = []); // una tabella per simbolo, indicizzata dal livello (niente stringhe a ogni passo)
      if (tab[k]) return tab[k];
      var x = 0, y = 0, a = 0, r = 0, f = 0, i, q, cs, sn;
      for (i = 0; i < regole[c].length; i++) {
        q = nodo(regole[c].charAt(i), k - 1);
        r = Math.max(r, Math.hypot(x, y) + q.r);
        cs = Math.cos(a); sn = Math.sin(a);
        x += cs * q.dx - sn * q.dy; y += sn * q.dx + cs * q.dy;
        a += q.da; f += q.f;
      }
      return (tab[k] = { dx: x, dy: y, da: a, r: r, f: f });
    }

    // Disegna il livello n: emit('L', x0, y0, x1, y1, t). v = null: esatto, altrimenti con potatura.
    function percorri(n, v, emit) {
      var sigma = Math.pow(rho, -n);
      origine(v);
      var st = { x: 0, xl: 0, y: 0, yl: 0, a: -n * phi }; // la rotazione φ per livello tiene fermo l'orientamento (drago)
      var fTot = 0, i, c;
      for (i = 0; i < assioma.length; i++) fTot += nodo(assioma.charAt(i), n).f;
      var cum = 0;
      function rx() { return (st.x - O.x) + (st.xl - O.xl); }
      function ry() { return (st.y - O.y) + (st.yl - O.yl); }
      function muovi(dx, dy) { var p = piu(st.x, st.xl, dx); st.x = p[0]; st.xl = p[1]; p = piu(st.y, st.yl, dy); st.y = p[0]; st.yl = p[1]; }
      function terminale(c, t) {
        if (c === 'F') {
          var dx = sigma * Math.cos(st.a), dy = sigma * Math.sin(st.a), x = rx(), y = ry();
          emit('L', x, y, x + dx, y + dy, 0, 0, t);
          muovi(dx, dy);
        } else if (c === '+') st.a += angolo;
        else if (c === '-') st.a -= angolo;
      }
      function avanza(q) {
        var cs = Math.cos(st.a), sn = Math.sin(st.a);
        muovi(sigma * (cs * q.dx - sn * q.dy), sigma * (sn * q.dx + cs * q.dy));
        st.a += q.da;
      }
      function visita(c, k, t0, span) {
        if (k === 0 || !regole.hasOwnProperty(c)) { terminale(c, t0 + span / 2); return; }
        var q = nodo(c, k), r = q.r * sigma;
        var g = giro(v, n - k, t0, span); t0 = g[0]; span = g[1];
        if (v) {
          var x = rx(), y = ry();
          if (x + r < v.x0 || x - r > v.x1 || y + r < v.y0 || y - r > v.y1) { avanza(q); return; }
          if (r * v.s < v.minPx) { // troppo piccolo: una corda che va dal punto d'entrata a quello d'uscita
            var cs = Math.cos(st.a), sn = Math.sin(st.a);
            emit('L', x, y, x + sigma * (cs * q.dx - sn * q.dy), y + sigma * (sn * q.dx + cs * q.dy), 0, 0, t0 + span / 2);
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
      origine(v);
      (function visita(A, k, t0, span) {
        if (k === 0) return; // un solo centro di cella: niente da tracciare
        var g = giro(v, n - k, t0, span), i, p, q; t0 = g[0]; span = g[1];
        var cen = applicaRel(A, 0.5, 0.5), cx = cen[0], cy = cen[1], r = 0.7072 * norma(A);
        if (v) {
          if (cx + r < v.x0 || cx - r > v.x1 || cy + r < v.y0 || cy - r > v.y1) return;
          if (r * v.s < v.minPx) {
            p = applicaRel(A, PEANO_IN[k][0], PEANO_IN[k][1]); var px = p[0], py = p[1];
            q = applicaRel(A, PEANO_OUT[k][0], PEANO_OUT[k][1]);
            emit('L', px, py, q[0], q[1], 0, 0, t0 + span / 2);
            return;
          }
        }
        var figli = [];
        for (i = 0; i < 9; i++) figli.push(prodottoDD(A, PEANO_C[i]));
        for (i = 0; i < 9; i++) {
          visita(figli[i], k - 1, t0 + span * i / 9, span / 9);
          if (i < 8) { // il collegamento tra l'uscita di una sottocurva e l'entrata della successiva
            p = applicaRel(figli[i], PEANO_OUT[k - 1][0], PEANO_OUT[k - 1][1]); var ux = p[0], uy = p[1];
            q = applicaRel(figli[i + 1], PEANO_IN[k - 1][0], PEANO_IN[k - 1][1]);
            emit('L', ux, uy, q[0], q[1], 0, 0, t0 + span * (i + 0.5) / 9);
          }
        }
      })(IDENTITA, n, 0, 1);
    }
    return { percorri: percorri, livello: function (n) { return Math.pow(3, -n); } };
  }

  // ---------- Figure piene
  // Ogni figura: il pezzo base (triangolo o quadrato unitario), i figli come affini di ratio 1/ρ, i buchi del livello
  // (in coordinate del pezzo: triangoli [x1,y1,x2,y2,x3,y3] o quadrati [x, y, lato]).
  function Figura(base, figli, rho, somma, buchi) {
    var cu = 0.5, cv = base === 'tri' ? R3 / 3 : 0.5;
    var raggio = base === 'tri' ? 0.6 : 0.7072;
    function percorri(n, v, emit) {
      origine(v);
      (function visita(A, k) {
        var cen = applicaRel(A, cu, cv), cx = cen[0], cy = cen[1], r = raggio * norma(A), a, b, c;
        if (v) {
          if (cx + r < v.x0 || cx - r > v.x1 || cy + r < v.y0 || cy - r > v.y1) return;
        }
        var t = v ? (cx + cy + O.x + O.y) / somma : (cx + cy) / somma; // posizione nella figura, per il colore
        // v.soloBuchi: chi disegna ha già dipinto la figura intera e vuole solo i buchi, quindi i pezzi più piccoli
        // (la grande maggioranza) non si visitano nemmeno
        if (v && v.soloBuchi && (k === 0 || r * v.s < v.minPx)) return;
        if (k === 0 || (v && r * v.s < v.minPx)) { // pezzo pieno, anche quando è troppo piccolo per vedere i buchi
          if (base === 'tri') {
            a = applicaRel(A, 0, 0).slice(); b = applicaRel(A, 1, 0).slice(); c = applicaRel(A, 0.5, R3);
            emit('T', a[0], a[1], b[0], b[1], c[0], c[1], t);
          } else {
            a = applicaRel(A, 0, 0);
            emit('Q', a[0], a[1], A[0], 0, 0, 0, t);
          }
          return;
        }
        var d = n - k; // profondità del pezzo: colora i suoi buchi
        for (var j = 0; j < buchi.length; j++) {
          var h = buchi[j];
          if (h.length === 6) {
            a = applicaRel(A, h[0], h[1]).slice(); b = applicaRel(A, h[2], h[3]).slice(); c = applicaRel(A, h[4], h[5]);
            emit('h', a[0], a[1], b[0], b[1], c[0], c[1], d);
          } else {
            a = applicaRel(A, h[0], h[1]);
            emit('q', a[0], a[1], A[0] * h[2], 0, 0, 0, d);
          }
        }
        if (v && v.soloBuchi && k === 1) { if (v.pezzo) v.pezzo(cx, cy); return; } // i figli sarebbero solo pezzi pieni
        for (var i = 0; i < figli.length; i++) visita(prodottoDD(A, figli[i]), k - 1);
      })(IDENTITA, n);
    }
    return { percorri: percorri, base: base, livello: function (n) { return Math.pow(rho, -n); } };
  }
  function sc(s, x, y) { return [s, 0, 0, s, x, y]; }
  var TAPPETO = [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
  var CANTOR = [[0, 0], [2, 0], [0, 2], [2, 2]];

  // Ogni voce: nome, dimensione di Hausdorff (per la lezione), livello massimo della scheda (cursore) e motore.
  // rho è il rapporto di scala tra un livello e il successivo.
  // giri: quanti pezzi nuovi nascono da uno a ogni livello (per far scorrere i colori delle curve con lo zoom)
  var FRATTALI = {
    sierpinski: {
      figura: true,
      nome: 'Triangolo di Sierpiński', dimensione: Math.log(3) / Math.log(2), nmax: 10, rho: 2,
      motore: Figura('tri', [sc(0.5, 0, 0), sc(0.5, 0.5, 0), sc(0.5, 0.25, R3 / 2)], 2, 1 + R3, [[0.5, 0, 0.75, R3 / 2, 0.25, R3 / 2]])
    },
    tappeto: {
      figura: true,
      nome: 'Tappeto di Sierpiński (Menger in 2D)', dimensione: Math.log(8) / Math.log(3), nmax: 6, rho: 3,
      motore: Figura('quad', TAPPETO.map(function (c) { return sc(1 / 3, c[0] / 3, c[1] / 3); }), 3, 2, [[1 / 3, 1 / 3, 1 / 3]])
    },
    cantor: {
      figura: true,
      nome: 'Polvere di Cantor (2D)', dimensione: Math.log(4) / Math.log(3), nmax: 8, rho: 3,
      motore: Figura('quad', CANTOR.map(function (c) { return sc(1 / 3, c[0] / 3, c[1] / 3); }), 3, 2,
        [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]].map(function (c) { return [c[0] / 3, c[1] / 3, 1 / 3]; }))
    },
    koch: {
      rami: 4, nome: 'Curva di Koch', dimensione: Math.log(4) / Math.log(3), nmax: 8, rho: 3,
      motore: Tartaruga('F', { F: 'F+F--F+F' }, Math.PI / 3, 3, 0)
    },
    fiocco: {
      rami: 4, nome: 'Fiocco di Koch', dimensione: Math.log(4) / Math.log(3), nmax: 7, rho: 3,
      motore: Tartaruga('F--F--F', { F: 'F+F--F+F' }, Math.PI / 3, 3, 0)
    },
    peano: { rami: 9, nome: 'Curva di Peano', dimensione: 2, nmax: 5, rho: 3, motore: Peano() },
    hilbert: {
      rami: 4, nome: 'Curva di Hilbert', dimensione: 2, nmax: 9, rho: 2,
      motore: Tartaruga('A', { A: '+BF-AFA-FB+', B: '-AF+BFB+FA-' }, Math.PI / 2, 2, 0)
    },
    drago: {
      rami: 2, nome: 'Curva del drago', dimensione: 2, nmax: 17, rho: Math.SQRT2,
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
      else if (tipo === 'Q') { ampli(a, bb); ampli(a + c, bb + c); }
    });
    return (riquadri[id] = b);
  }

  var api = { FRATTALI: FRATTALI, percorri: percorri, livelloAuto: livelloAuto, inquadratura: inquadratura, ordine: Object.keys(FRATTALI) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  radice.FrattaliGeometria = api;
})(typeof window !== 'undefined' ? window : globalThis);
