// Esempi delle tre spiegazioni di Scomposizioni II, presi da polygen.js (lo stesso generatore di Arcade e Quest).
// Da ogni seme nasce un esempio; si scartano quelli che non stanno bene sul palco (tabelle troppo larghe,
// troppi candidati, nessun tentativo prima della radice), mai quelli «difficili»: la fascia è la fase 1.
import * as G from '../../../allenamento/js/engine/polygen.js';

export { G };
export const pronto = G.caricaFasce();

const rngDi = (seme) => G.rngDaSeme(Number(seme) >>> 0);
const corto = (tex, max = 34) => tex.replace(/\\[a-z]+|[{}]/g, '').length <= max;

/** Ruffini: polinomio di grado 3 o 4, uno-tre candidati provati prima della radice; poi una catena di 2-3 passaggi */
export function esempioRuffini(seme) {
  const rng = rngDi(seme);
  let es, cat;
  for (let i = 0; i < 4000; i++) {
    es = G.genera('ruffini', 1, 1, rng);
    const ru = es.ruffini, n = ru.coeffs.length - 1;
    if (n >= 3 && n <= 4 && ru.pos >= 2 && ru.pos <= 4 && ru.coeffs.every((c) => Math.abs(c) <= 12)
      && G.candidati(ru.coeffs.at(-1)).length <= 12 && corto(es.testo, 30)) break;
  }
  for (let i = 0; i < 4000; i++) {
    cat = G.genera('catena', 2, 1, rng);
    if (cat.passaggi.length >= 2 && cat.passaggi.length <= 3 && cat.passaggi.every((p) => corto(p.tex, 40)) && corto(cat.testo, 34)) break;
  }
  const ru = es.ruffini, l = ru.lettera;
  const P = G.poli(ru.coeffs.map((c, i) => [c, { [l]: ru.coeffs.length - 1 - i }]));
  const prove = ru.candidati.slice(0, ru.pos)   // pos conta da 1: fino alla radice compresa
   .map((a) => ({ a, v: G.valuta(P, { [l]: a }) }));
  const tab = G.tabellaRuffini(ru.coeffs, ru.radice);
  const Q = G.poli(tab.quoziente.map((c, i) => [c, { [l]: tab.quoziente.length - 1 - i }]));
  const fattore = G.texP(G.differenza(G.lett(l), G.cost(ru.radice)));
  return { es, cat, ru, l, prove, tab, Q: G.texP(Q), fattore, cand: G.candidati(ru.coeffs.at(-1)), termine: ru.coeffs.at(-1) };
}

/** MCD e mcm: polinomi già scomposti (due), poi un esercizio completo da scomporre */
export function esempioMcd(seme) {
  const rng = rngDi(seme);
  let es, comp;
  for (let i = 0; i < 4000; i++) {
    es = G.genera('mcdmcm-vista', 3, 1, rng);
    const N = es.fattorizzazioni.map(G.normalizzaF);
    const chiavi = new Set(N.flatMap((F) => F.f.map((x) => G.canonP(x.p))));
    if (N.length === 2 && chiavi.size >= 3 && chiavi.size <= 4 && es.testi.every((t) => corto(t, 30))) break;
  }
  for (let i = 0; i < 4000; i++) {
    comp = G.genera('mcdmcm', 4, 1, rng);
    if (comp.testi.length === 2 && comp.passaggi.every((p) => corto(p.tex, 44))) break;
  }
  const N = es.fattorizzazioni.map(G.normalizzaF);
  const fattori = [];
  for (const F of N) for (const x of F.f) if (!fattori.some((y) => G.canonP(y) === G.canonP(x.p))) fattori.push(x.p);
  const esp = N.map((F) => fattori.map((p) => F.f.find((x) => G.canonP(x.p) === G.canonP(p))?.e || 0));
  const mcd = G.mcdF(N), mcm = G.mcmF(N);
  // un fattore di primo grado per mostrare gli opposti: (x − 3) e (3 − x)
  // se il testo scrive un fattore «al contrario» (3 − b) si usa quello, altrimenti un binomio di primo grado
  const scritto = es.fattorizzazioni.flatMap((F) => F.f.map((x) => x.p)).find((p) => p.size === 2 && G.grado(p) === 1 && G.termini(p)[0].c < 0);
  const bin = scritto ? G.opposto(scritto) : fattori.find((p) => G.grado(p) === 1 && p.size === 2 && G.termini(p)[1].c < 0)
    || G.differenza(G.lett(G.lettereDi(fattori[0])[0] || 'x'), G.cost(3));
  return {
    es, comp, N, Ntex: N.map((F) => G.texFn(F)), fattori: fattori.map((p) => G.texP(p)), esp, ks: N.map((F) => F.k),
    mcd: { k: mcd.k, tex: G.texF(mcd) }, mcm: { k: mcm.k, tex: G.texF(mcm) },
    bin: G.texP(bin), opp: G.texP(G.opposto(bin)), oppNelTesto: !!scritto,
  };
}

/** Frazioni: una da semplificare con un addendo uguale sopra e sotto (per l'errore tipico), poi un denominatore comune */
export function esempioFrazioni(seme) {
  const rng = rngDi(seme);
  let es, den, falso;
  for (let i = 0; i < 4000; i++) {
    es = G.genera('semplifica', 5, 1, rng);
    falso = addendoComune(es);
    if (falso && es.soluzione.ce.length >= 2 && es.soluzione.ce.length <= 3 && corto(es.passaggi[0].tex, 40)) break;
  }
  for (let i = 0; i < 4000; i++) {
    den = G.genera('denominatore', 5, 1, rng);
    if (den.passaggi.every((p) => corto(p.tex, 44)) && corto(den.testo, 44)) break;
  }
  const s = es.soluzione, l = s.lettera;
  const [FN, FD] = es.fattorizzazioni;
  // fattori cancellati: quelli del MCD
  return { es, den, l, falso, ce: s.ce, N: G.texFn(FN), D: G.texFn(FD), mcd: G.texF(s.mcd), N2: G.texF(s.N), D2: G.texF(s.D),
    Nbar: texBarrato(FN, s.mcd), Dbar: texBarrato(FD, s.mcd), Dtesto: es.testi[1], Ntesto: es.testi[0], fattoriD: G.normalizzaF(FD).f.filter((x) => G.lettereDi(x.p).length).map((x) => ({ tex: G.texP(x.p), e: x.e, radice: radiceDi(x.p) })) };
}
/** Una fattorizzazione con i fattori del MCD barrati (in rosso): quello che si semplifica */
function texBarrato(F, M) {
  const N = G.normalizzaF(F), m = G.normalizzaF(M), X = (t) => `{\\color{#ff4d6d}\\cancel{${t}}}`;
  const pw = (b, e) => (e === 1 ? b : `${b}^{${e}}`);
  const k = Math.abs(N.k), km = Math.abs(m.k);
  let s = N.k < 0 ? '-' : '';
  if (km !== 1) s += k / km === 1 ? X(k) : `${X(k)}^{\\,${k / km}}`;
  else if (k !== 1) s += k;
  for (const { p, e } of N.f) {
    const t = G.texP(p), b = /^[a-z]$/.test(t) ? t : `(${t})`;
    const em = m.f.find((x) => G.canonP(x.p) === G.canonP(p))?.e || 0;
    s += em === 0 ? pw(b, e) : em === e ? X(pw(b, e)) : pw(b, e - em) + X(pw(b, em));
  }
  return s || '1';
}
/** Radice di un fattore di primo grado (o null) */
function radiceDi(p) {
  if (G.grado(p) !== 1) return null;
  const ts = G.termini(p), a = ts[0].c, b = ts[1]?.c || 0;
  return -b / a;
}
/** Un addendo uguale sopra e sotto: lo «semplifica» chi sbaglia. Restituisce i valori in un punto per confrontare */
function addendoComune(es) {
  const [PN, PD] = es.fattorizzazioni.map(G.espandiF), l = es.soluzione.lettera;
  const tN = G.termini(PN), tD = G.termini(PD);
  const comune = tN.find((a) => tD.some((b) => b.c === a.c && G.canonP(G.poli([[1, b.m]])) === G.canonP(G.poli([[1, a.m]]))));
  if (!comune) return null;
  const mono = G.poli([[comune.c, comune.m]]);
  const rN = G.differenza(PN, mono), rD = G.differenza(PD, mono);
  if (G.nullo(rN) || G.nullo(rD)) return null;
  const v = [1, 2, 3, 4, 5].find((x) => !es.soluzione.ce.includes(x) && G.valuta(rD, { [l]: x }) !== 0);
  if (v == null) return null;
  const val = { [l]: v };
  return { mono: G.texP(mono), rN: G.texP(rN), rD: G.texP(rD), v, giusto: [G.valuta(PN, val), G.valuta(PD, val)], sbagliato: [G.valuta(rN, val), G.valuta(rD, val)] };
}
