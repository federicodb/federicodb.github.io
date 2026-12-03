// Il Polinomio Ignoto: sospetti (carte), domande dell'interrogatorio, confessioni e validatore.
// Ogni carta nasce dai suoi fattori: la scomposizione completa è nota e verificata (valida()).
import * as A from './algebra.js';

export function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const intero = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const scegli = (rng, v) => v[Math.floor(rng() * v.length)];
const conSegno = (rng, lo, hi) => intero(rng, lo, hi) * (rng() < 0.5 ? -1 : 1);
export function mescola(rng, v) {
  const r = v.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

const P = A.poly;
const lin = (a, b) => P([[a, 1, 0], [b, 0, 0]]);          // ax + b
const linXY = (a, b) => P([[a, 1, 0], [b, 0, 1]]);        // ax + by
const linY = (b) => P([[1, 0, 1], [b, 0, 0]]);            // y + b
const s = (k, ...f) => ({ k, f: f.map(([p, e = 1]) => ({ p, e })) });

// ---------- Famiglie di sospetti ----------
// gen(rng) → { s } (scomponibile) oppure { p } (irriducibile), null se i numeri estratti non vanno bene.
function irriducibileX(rng) {
  const r = rng();
  if (r < 0.34) { const b = intero(rng, 1, 9); return P([[1, 2, 0], [b * b, 0, 0]]); }      // x² + b²
  if (r < 0.67) { const d = conSegno(rng, 1, 6); return P([[1, 2, 0], [d, 1, 0], [d * d, 0, 0]]); } // falso quadrato
  const b = conSegno(rng, 1, 8), c = conSegno(rng, 1, 12);
  return P([[1, 2, 0], [b, 1, 0], [c, 0, 0]]);
}

export const FAMIGLIE = {
  rt: { tipo: 'rt', gen(rng) {
    const b = conSegno(rng, 1, 9);
    if (rng() < 0.4) return { s: s([intero(rng, 2, 6), 0, 0], [lin(1, b)]) };
    const a = intero(rng, 1, 3);
    if (A.mcd(a, b) !== 1) return null;
    return { s: s([intero(rng, 1, 5), 1, 0], [lin(a, b)]) };
  } },
  diff: { tipo: 'diff', gen(rng, liv) {
    const a = liv ? scegli(rng, [1, 1, 2, 3]) : 1, b = intero(rng, 1, 9);
    if (A.mcd(a, b) !== 1) return null;
    return { s: s([1, 0, 0], [lin(a, -b)], [lin(a, b)]) };
  } },
  quad: { tipo: 'quad', gen(rng, liv) {
    const a = liv ? scegli(rng, [1, 1, 2, 3]) : 1, b = conSegno(rng, 1, a > 1 ? 5 : 8);
    if (A.mcd(a, b) !== 1) return null;
    return { s: s([1, 0, 0], [lin(a, b), 2]) };
  } },
  sp: { tipo: 'sp', gen(rng) {
    const p = conSegno(rng, 1, 7), q = conSegno(rng, 1, 7);
    if (p === q || p === -q) return null;
    return { s: s([1, 0, 0], [lin(1, p)], [lin(1, q)]) };
  } },
  irr: { tipo: 'irr', gen(rng) {
    const p = irriducibileX(rng);
    return A.irriducibile(p) ? { p } : null;
  } },
  // dal livello Ispettore: due metodi in fila e raccoglimento parziale
  kDiff: { tipo: 'diff', gen(rng) {
    const b = intero(rng, 1, 6);
    return { s: s(scegli(rng, [[2, 0, 0], [3, 0, 0], [5, 0, 0], [1, 1, 0], [2, 1, 0]]), [lin(1, -b)], [lin(1, b)]) };
  } },
  kQuad: { tipo: 'quad', gen(rng) {
    return { s: s(scegli(rng, [[2, 0, 0], [3, 0, 0], [4, 0, 0], [1, 1, 0]]), [lin(1, conSegno(rng, 1, 5)), 2]) };
  } },
  kSp: { tipo: 'sp', gen(rng) {
    const p = conSegno(rng, 1, 5), q = conSegno(rng, 1, 5);
    if (p === q || p === -q) return null;
    return { s: s(scegli(rng, [[2, 0, 0], [3, 0, 0], [1, 1, 0]]), [lin(1, p)], [lin(1, q)]) };
  } },
  kIrr: { tipo: 'irr', gen(rng) {
    const q = irriducibileX(rng);
    if (!A.irriducibile(q)) return null;
    return { s: s(scegli(rng, [[2, 0, 0], [3, 0, 0], [5, 0, 0], [1, 1, 0]]), [q]) };
  } },
  parz: { tipo: 'parz', gen(rng) {
    const a = intero(rng, 1, 9), b = conSegno(rng, 1, 9);
    return { s: s([1, 0, 0], [P([[1, 2, 0], [a, 0, 0]])], [lin(1, b)]) };
  } },
  // dal livello Commissario: due lettere
  diffY: { tipo: 'diff', gen(rng) {
    const a = intero(rng, 1, 3), b = intero(rng, 1, 5);
    if (A.mcd(a, b) !== 1 || (a === 1 && b === 1 && rng() < 0.7)) return null;
    return { s: s([1, 0, 0], [linXY(a, -b)], [linXY(a, b)]) };
  } },
  quadY: { tipo: 'quad', gen(rng) {
    const a = intero(rng, 1, 3), b = conSegno(rng, 1, 4);
    if (A.mcd(a, b) !== 1) return null;
    return { s: s([1, 0, 0], [linXY(a, b), 2]) };
  } },
  parzY: { tipo: 'parz', gen(rng) {
    return { s: s([1, 0, 0], [lin(1, conSegno(rng, 1, 7))], [linY(conSegno(rng, 1, 7))]) };
  } },
  rtY: { tipo: 'rt', gen(rng) {
    const k = intero(rng, 1, 5);
    return rng() < 0.5 ? { s: s([k, 1, 0], [linY(conSegno(rng, 1, 9))]) }
      : { s: s([k, 0, 1], [lin(1, conSegno(rng, 1, 9))]) };
  } },
  irrY: { tipo: 'irr', gen(rng) {
    const b = intero(rng, 1, 6);
    return { p: P([[1, 2, 0], [b * b, 0, 2]]) };
  } },
};

export const LIVELLI = [
  { nome: 'Recluta', n: 12, famiglie: ['rt', 'diff', 'quad', 'sp', 'irr'] },
  { nome: 'Ispettore', n: 16, famiglie: ['rt', 'diff', 'quad', 'sp', 'irr', 'kDiff', 'kQuad', 'kSp', 'kIrr', 'parz'] },
  { nome: 'Commissario', n: 24, famiglie: ['rt', 'diff', 'quad', 'sp', 'irr', 'kDiff', 'kQuad', 'kSp', 'kIrr', 'parz',
    'diffY', 'quadY', 'parzY', 'rtY', 'irrY'] },
];

/** Soprannomi dell'album: si scoprono solo a caso chiuso, per non suggerire il metodo. */
export const SCHEDARIO = {
  rt: { nome: 'Il Collezionista', come: 'Raccoglimento totale: un fattore comune a tutti i termini.' },
  diff: { nome: 'Lo Sdoppiato', come: 'Differenza di quadrati: A² − B² = (A − B)(A + B).' },
  quad: { nome: 'Il Gemello', come: 'Quadrato di binomio: A² ± 2AB + B² = (A ± B)².' },
  sp: { nome: 'Il Socio', come: 'Trinomio somma e prodotto: x² + sx + p = (x + a)(x + b) con a + b = s e ab = p.' },
  parz: { nome: 'La Banda dei Quattro', come: 'Raccoglimento parziale: quattro termini raccolti a coppie.' },
  irr: { nome: 'L\'Incorruttibile', come: 'Irriducibile: su ℤ non si scompone (al più si raccoglie un fattore comune).' },
};
export const RARI = {
  doppio: { nome: 'Il Doppiogiochista', come: 'Due metodi in fila: prima il raccoglimento, poi un prodotto notevole o un trinomio.' },
  forestiero: { nome: 'Il Forestiero', come: 'Parla due lettere: x e y.' },
};

function costruisci(fam, r) {
  const p = r.s ? A.sviluppa(r.s) : r.p;
  const t = A.termini(p);
  const comune = !!r.s && !(r.s.k[0] === 1 && !r.s.k[1] && !r.s.k[2]);
  const tipo = FAMIGLIE[fam].tipo;
  const fattori = r.s ? [...new Set(r.s.f.filter(({ p: f }) => A.grado(f) === 1).map(({ p: f }) => A.fattoreTex(f)))] : [];
  return {
    fam, tipo, p, s: r.s || null, tex: A.tex(p), testo: A.testo(p),
    soluzione: r.s ? A.scomposizioneTex(r.s) : null,
    nT: t.length, grado: A.grado(p), y: A.conY(p), meno: t.some((m) => m.c < 0), dir1: t[0].c === 1,
    noto: p.has('0,0'), comune, fattori,
    doppio: comune && ['quad', 'diff', 'sp', 'parz'].includes(tipo),
  };
}

/** Un sospetto della famiglia `fam` (anche per altri giochi, es. il Memory); null se l'estrazione non va. */
export function sospetto(fam, rng, liv = 2) {
  const r = FAMIGLIE[fam].gen(rng, liv);
  return r ? costruisci(fam, r) : null;
}

// ---------- Domande ----------
const DOMANDE_FISSE = [
  { id: 't2', g: 'occhio', liv: 0, testo: 'Ha esattamente 2 termini?', f: (c) => c.nT === 2, ragione: (c) => `ha ${c.nT} termini` },
  { id: 't3', g: 'occhio', liv: 0, testo: 'Ha esattamente 3 termini?', f: (c) => c.nT === 3, ragione: (c) => `ha ${c.nT} termini` },
  { id: 'meno', g: 'occhio', liv: 0, testo: 'Ha almeno un termine con il segno meno?', f: (c) => c.meno, ragione: (c) => c.meno ? 'c\'è un segno meno' : 'tutti i segni sono +' },
  { id: 'noto', g: 'occhio', liv: 0, testo: 'C\'è un termine senza lettere (termine noto)?', f: (c) => c.noto, ragione: (c) => c.noto ? 'c\'è il termine noto' : 'ogni termine ha almeno una lettera' },
  { id: 'dir1', g: 'occhio', liv: 0, testo: 'Il primo termine, così come è scritto, ha coefficiente 1?', f: (c) => c.dir1, ragione: (c) => c.dir1 ? 'il primo coefficiente è 1' : 'il primo coefficiente non è 1' },
  { id: 'g3', g: 'occhio', liv: 1, testo: 'Ha grado 3?', f: (c) => c.grado === 3, ragione: (c) => `ha grado ${c.grado}` },
  { id: 'y', g: 'occhio', liv: 2, testo: 'Contiene la lettera y?', f: (c) => c.y, ragione: (c) => c.y ? 'contiene la y' : 'non contiene la y' },
  { id: 'scomp', g: 'scomponi', liv: 0, testo: 'Si può scomporre (con coefficienti interi)?', f: (c) => !!c.s },
  { id: 'comune', g: 'scomponi', liv: 0, testo: 'Ha un fattore comune a tutti i termini (un numero o una lettera)?', f: (c) => c.comune },
  { id: 'quad', g: 'scomponi', liv: 0, testo: 'Dopo l\'eventuale raccoglimento totale, è un quadrato di binomio?', f: (c) => c.tipo === 'quad' },
  { id: 'diff', g: 'scomponi', liv: 0, testo: 'Dopo l\'eventuale raccoglimento totale, è una differenza di quadrati?', f: (c) => c.tipo === 'diff' },
  { id: 'sp', g: 'scomponi', liv: 0, testo: 'Dopo l\'eventuale raccoglimento totale, è un trinomio (x + a)(x + b) con a ≠ b?', f: (c) => c.tipo === 'sp' },
  { id: 'parz', g: 'scomponi', liv: 1, testo: 'Ha 4 termini che si raccolgono a coppie (raccoglimento parziale)?', f: (c) => c.tipo === 'parz' },
  { id: 'doppio', g: 'scomponi', liv: 1, testo: 'Per scomporlo del tutto servono due metodi in fila (raccoglimento, poi un altro)?', f: (c) => c.doppio },
];

/** Domande del livello: quelle fisse più «(…) è un fattore?» per ogni fattore di primo grado sul tabellone. */
export function domandeDel(liv, carte) {
  const fattori = [...new Set(carte.flatMap((c) => c.fattori))].sort((a, b) => a.localeCompare(b, 'it', { numeric: true }));
  return [
    ...DOMANDE_FISSE.filter((d) => d.liv <= liv),
    ...fattori.map((t) => ({ id: 'f:' + t, g: 'fattori', liv, tex: t, testo: `(${t}) è un fattore?`, f: (c) => c.fattori.includes(t) })),
  ];
}

const firma = (c, domande) => domande.map((d) => (d.f(c) ? 1 : 0)).join('');

/** Tabellone: carte tutte diverse e a due a due distinguibili con le domande del livello. */
export function tabellone(seme, liv) {
  const rng = mulberry32(seme >>> 0);
  const L = LIVELLI[liv];
  for (let giro = 0; giro < 50; giro++) {
    const carte = [];
    const sequenza = [];
    while (sequenza.length < L.n * 2) sequenza.push(...mescola(rng, L.famiglie));
    for (const fam of sequenza) {
      if (carte.length === L.n) break;
      for (let t = 0; t < 30; t++) {
        const r = FAMIGLIE[fam].gen(rng, liv);
        if (!r) continue;
        const c = costruisci(fam, r);
        if (carte.some((d) => d.tex === c.tex)) continue;
        const dom = domandeDel(liv, [...carte, c]);
        const f = firma(c, dom);
        if (carte.some((d) => firma(d, dom) === f)) continue;
        carte.push(c);
        break;
      }
    }
    if (carte.length === L.n) {
      carte.forEach((c, i) => { c.id = i; c.numero = String(i + 1).padStart(2, '0'); });
      return { carte, domande: domandeDel(liv, carte), colpevole: Math.floor(rng() * L.n), rng };
    }
  }
  throw new Error('tabellone impossibile');
}

// ---------- Confessione: la scomposizione giusta tra quattro ----------
const meno = (p) => { const t = A.termini(p); const q = new Map(p); const u = t[t.length - 1]; q.set(u.a + ',' + u.b, -u.c); return q; };

function falsiPerIrriducibile(q) {
  // x² + bx + c (o con y): le scomposizioni «a occhio» che uno studente prova
  const t = A.termini(q);
  if (t.length < 2 || A.grado(q) !== 2) return [];
  const conY = A.conY(q);
  const L = (b) => (conY ? linXY(1, b) : lin(1, b));
  const c = t[t.length - 1].c, b = t.length === 3 ? t[1].c : 0;
  const out = [];
  const d = Math.round(Math.sqrt(Math.abs(c)));
  if (d * d === Math.abs(c) && d) {
    out.push([[L(b < 0 ? -d : d), 2]]);
    out.push([[L(-d)], [L(d)]]);
  }
  for (let p = 1; p <= Math.abs(c); p++) {
    if (c % p) continue;
    const r = c / p;
    if (p + r !== b) out.push([[L(p)], [L(r)]]);
    if (-p - r !== b && out.length < 4) out.push([[L(-p)], [L(-r)]]);
    if (out.length >= 4) break;
  }
  return out;
}

export function confessione(c, rng) {
  const giusta = c.s ? c.soluzione : null;
  const candidati = [];
  const aggiungi = (sc) => {
    const v = A.sviluppa(sc);
    const tex = A.scomposizioneTex(sc);
    if (tex === giusta || candidati.some((x) => x.tex === tex)) return;
    if (!A.uguali(v, c.p)) candidati.push({ tex, tipo: 'sbagliata', nota: `Sviluppa: $${tex} = ${A.tex(v)}$, non $${c.tex}$.` });
    else if (sc.f.some(({ p }) => A.irriducibile(p) !== true)) {
      const resto = sc.f.find(({ p }) => A.irriducibile(p) !== true).p;
      candidati.push({ tex, tipo: 'incompleta', nota: `Il valore è giusto, ma non è finita: $${A.tex(resto)}$ si scompone ancora.` });
    }
  };
  if (c.s) {
    const { k, f } = c.s;
    f.forEach((x, i) => { if (A.grado(x.p) === 1) aggiungi({ k, f: f.map((y, j) => (j === i ? { p: meno(y.p), e: y.e } : y)) }); });
    if (f.length === 1 && f[0].e === 2) aggiungi({ k, f: [{ p: f[0].p, e: 1 }, { p: meno(f[0].p), e: 1 }] });
    if (c.comune) aggiungi({ k: [1, 0, 0], f });
    if (c.comune && f.length) {
      let dentro = A.poly([[1]]);
      for (const x of f) dentro = A.prodotto(dentro, A.potenza(x.p, x.e));
      if (f.length > 1 || f[0].e > 1) aggiungi({ k, f: [{ p: dentro, e: 1 }] });
    }
    f.forEach((x, i) => {
      if (A.grado(x.p) !== 2) return;
      for (const falso of falsiPerIrriducibile(x.p)) {
        aggiungi({ k, f: [...f.slice(0, i), ...falso.map(([p, e = 1]) => ({ p, e })), ...f.slice(i + 1)] });
      }
    });
  } else {
    for (const falso of falsiPerIrriducibile(c.p)) aggiungi({ k: [1, 0, 0], f: falso.map(([p, e = 1]) => ({ p, e })) });
  }
  const incompleta = candidati.filter((x) => x.tipo === 'incompleta').slice(0, 1);
  const sbagliate = mescola(rng, candidati.filter((x) => x.tipo === 'sbagliata'));
  const NON = '\\text{non si scompone}';
  const opzioni = [];
  if (giusta) {
    opzioni.push({ tex: giusta, tipo: 'giusta', nota: 'Scomposizione completa: ogni fattore è irriducibile.' });
    opzioni.push({ tex: NON, tipo: 'sbagliata', nota: 'Invece si scompone: guarda il metodo che hai scoperto con le domande.' });
  } else {
    opzioni.push({ tex: NON, tipo: 'giusta', nota: 'Esatto: è irriducibile su ℤ.' });
  }
  opzioni.push(...incompleta);
  for (const x of sbagliate) if (opzioni.length < 4) opzioni.push(x);
  return mescola(rng, opzioni);
}

// ---------- Il rettangolo delle aree (prova visiva della scomposizione) ----------
export function rettangolo(c) {
  if (!c.s) return null;
  const { k, f } = c.s;
  const lati = f.flatMap(({ p, e }) => Array(e).fill(p));
  const kTex = (k[0] === 1 && !k[1] && !k[2]) ? '' : A.monomioTex(k[0], k[1], k[2], true);
  let righe, colonne, fuori = '';
  if (lati.length === 1) { righe = [A.poly([k])]; colonne = A.termini(lati[0]).map((t) => A.poly([[t.c, t.a, t.b]])); }
  else {
    fuori = kTex;
    righe = A.termini(lati[0]).map((t) => A.poly([[t.c, t.a, t.b]]));
    colonne = A.termini(lati[1]).map((t) => A.poly([[t.c, t.a, t.b]]));
  }
  const celle = righe.map((r) => colonne.map((q) => A.prodotto(r, q)));
  const gruppi = new Map();
  celle.flat().forEach((m) => { const key = [...m.keys()][0]; gruppi.set(key, [...(gruppi.get(key) || []), m.get(key)]); });
  const stato = (m) => {
    const g = gruppi.get([...m.keys()][0]);
    if (g.length < 2) return '';
    return g.reduce((x, y) => x + y, 0) === 0 ? 'annulla' : 'somma';
  };
  return {
    fuori, righe: righe.map(A.tex), colonne: colonne.map(A.tex),
    celle: celle.map((r) => r.map((m) => ({ tex: A.tex(m), stato: stato(m) }))),
  };
}

/** Perché un trinomio non si scompone: due interi con somma e prodotto giusti non esistono. */
export function perchéIrriducibile(c) {
  const q = c.s ? c.s.f[0].p : c.p;
  const t = A.termini(q);
  const b = t.length === 3 ? t[1].c : 0, cc = t[t.length - 1].c;
  const delta = b * b - 4 * cc;
  return `Servono due interi con somma $${b}$ e prodotto $${cc}$: non esistono (il discriminante $${b}^2-4\\cdot${cc < 0 ? '(' + cc + ')' : cc} = ${delta}$ non è un quadrato perfetto).`;
}

// ---------- Validatore (usato dai test e da ?test) ----------
export function valida(seme, liv) {
  const errori = [];
  const T = tabellone(seme, liv);
  const { carte, domande } = T;
  if (carte.length !== LIVELLI[liv].n) errori.push('numero di carte');
  if (new Set(carte.map((c) => c.tex)).size !== carte.length) errori.push('carte doppie');
  for (const c of carte) {
    if (c.s) {
      if (!A.uguali(A.sviluppa(c.s), c.p)) errori.push(c.tex + ': scomposizione sbagliata');
      if (c.s.f.some(({ p }) => A.irriducibile(p) !== true)) errori.push(c.tex + ': scomposizione non completa');
      if (A.contenuto(c.p).join() !== c.s.k.join()) errori.push(c.tex + ': raccoglimento totale incompleto');
    } else if (A.irriducibile(c.p) !== true) errori.push(c.tex + ': dichiarato irriducibile');
    const op = confessione(c, mulberry32(seme));
    if (op.filter((o) => o.tipo === 'giusta').length !== 1) errori.push(c.tex + ': confessione senza una sola risposta giusta');
    if (op.length < 3) errori.push(c.tex + ': poche opzioni');
  }
  const firme = carte.map((c) => firma(c, domande));
  if (new Set(firme).size !== carte.length) errori.push('due carte indistinguibili');
  return errori;
}
