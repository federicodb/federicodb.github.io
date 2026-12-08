// polygen.js — Orfini Math Lab
// Generatore condiviso di esercizi su scomposizioni (Ruffini compreso), MCD e mcm di polinomi e frazioni
// algebriche. Lo usano l'Arcade «Scomposizioni II» (content/apps/), la Quest e le spiegazioni: stessa casualità,
// stesse fasce di difficoltà (difficolta.json), stesso controllo delle risposte.
//
// PRINCIPIO: ogni esercizio nasce dai suoi fattori irriducibili, che vengono moltiplicati: la soluzione è
// sempre nota. I numeri sono casuali; si scartano gli esercizi che escono dalla fascia di difficoltà.
//
// API
//   await caricaFasce()                             legge difficolta.json (browser e Node); impostaFasce(json) per i test
//   genera(tipo, livello, fase, rng)                → esercizio (descritto in fondo al file)
//   generaNuovo(tipo, livello, fase, rng, storia)   come genera, senza ripetizioni (vedi Storia)
//   difficolta(es)                                  → { coefMax, radiceMax, posRadice, intermedioMax, passaggi, fattori, polinomi }
//   verificaScomposizione(testo, es, { nerdamer })  → { ok, codice, messaggio }  (risposta scritta)
//   verificaPolinomio(testo, es, { nerdamer })      → idem per MCD, mcm, denominatore comune
//   verificaScelta(es, indice)                      → idem per la scelta multipla
//   nuovoSeme(), rngDaSeme(seme)                    seme di partita da crypto.getRandomValues
//   ERRORI                                          catalogo degli errori (codici E0–E8)
// Tipi: riconosci (liv. 0), ruffini (1), catena (2), mcdmcm-vista (3), mcdmcm (4), semplifica, denominatore,
// dominio, ce-equazione, disequazione (5), misto (6, mostro finale), estremo (7, con somma e differenza di cubi).
// Fasi 1–3 (livelli 6 e 7: solo fase 3).

import { createRng, newSeed } from './rng.js';

export const LETTERE = ['x', 'y', 'z', 't', 'a', 'b', 'm', 'n'];

/* ======================================================================
   Interi
   ====================================================================== */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => (a && b ? Math.abs(a * b) / gcd(a, b) : 0);
const divisori = (n) => { n = Math.abs(n); const r = []; for (let d = 1; d <= n; d++) if (n % d === 0) r.push(d); return r; };
/** Candidati di Ruffini nell'ordine in cui si provano a mente: 1, −1, 2, −2, … (divisori del termine noto) */
export const candidati = (termineNoto) => divisori(termineNoto).flatMap((d) => [d, -d]);

/* ======================================================================
   Polinomi a coefficienti interi in più lettere: Map chiave → { c, m }
   (m è il monomio letterale { x: 2, y: 1 }; la chiave è "x^2*y", lettere in ordine alfabetico)
   ====================================================================== */
const chiaveM = (m) => Object.keys(m).filter((l) => m[l]).sort().map((l) => (m[l] === 1 ? l : `${l}^${m[l]}`)).join('*');
const gradoM = (m) => Object.values(m).reduce((s, e) => s + e, 0);
function mulM(a, b) { const r = { ...a }; for (const l in b) r[l] = (r[l] || 0) + b[l]; return r; }

function aggiungi(p, c, m) {
  if (!c) return;
  const mm = {};
  for (const l in m) if (m[l]) mm[l] = m[l];
  const k = chiaveM(mm);
  const v = (p.get(k)?.c || 0) + c;
  if (v) p.set(k, { c: v, m: mm }); else p.delete(k);
}
export function poli(termini) { const p = new Map(); for (const [c, m] of termini) aggiungi(p, c, m); return p; }
export const cost = (c) => poli([[c, {}]]);
export const lett = (l, e = 1) => poli([[1, { [l]: e }]]);
export function somma(...ps) { const r = new Map(); for (const p of ps) for (const { c, m } of p.values()) aggiungi(r, c, m); return r; }
export function scala(p, k) { const r = new Map(); for (const { c, m } of p.values()) aggiungi(r, c * k, m); return r; }
export const opposto = (p) => scala(p, -1);
export const differenza = (p, q) => somma(p, opposto(q));
export function prodotto(...ps) {
  let r = cost(1);
  for (const p of ps) {
    const n = new Map();
    for (const a of r.values()) for (const b of p.values()) aggiungi(n, a.c * b.c, mulM(a.m, b.m));
    r = n;
  }
  return r;
}
export function potenza(p, e) { let r = cost(1); for (let i = 0; i < e; i++) r = prodotto(r, p); return r; }
export const nullo = (p) => p.size === 0;
export const uguali = (p, q) => nullo(differenza(p, q));
export function lettereDi(p) { const s = new Set(); for (const { m } of p.values()) for (const l in m) s.add(l); return [...s].sort(); }
export function grado(p) { let g = 0; for (const { m } of p.values()) g = Math.max(g, gradoM(m)); return g; }
/** Priorità delle lettere nell'ordinare i termini: x, y, z, t, a, b, m, n (così si scrive «x − 3a», non «−3a + x») */
const prioritaL = (l) => { const i = LETTERE.indexOf(l); return i < 0 ? 100 + l.charCodeAt(0) : i; };
const perPriorita = (a, b) => prioritaL(a) - prioritaL(b);
/** Ordine di scrittura: grado decrescente, poi lettere per priorità con esponente decrescente */
function confronta(a, b) {
  const ga = gradoM(a.m), gb = gradoM(b.m);
  if (ga !== gb) return gb - ga;
  for (const l of [...new Set([...Object.keys(a.m), ...Object.keys(b.m)])].sort(perPriorita)) {
    const d = (b.m[l] || 0) - (a.m[l] || 0);
    if (d) return d;
  }
  return 0;
}
export const termini = (p) => [...p.values()].sort(confronta);
export function contenuto(p) { let g = 0; for (const { c } of p.values()) g = gcd(g, c); return g; }
export function coefMax(p) { let M = 0; for (const { c } of p.values()) M = Math.max(M, Math.abs(c)); return M; }
export function valuta(p, val) { let s = 0; for (const { c, m } of p.values()) { let t = c; for (const l in m) t *= val[l] ** m[l]; s += t; } return s; }
/** Coefficienti di un polinomio in una sola lettera, dal grado massimo al termine noto */
export function coeffU(p, l) {
  const g = grado(p), c = new Array(g + 1).fill(0);
  for (const { c: cc, m } of p.values()) c[g - (m[l] || 0)] += cc;
  return c;
}
const daCoeff = (c, l) => poli(c.map((v, i) => [v, { [l]: c.length - 1 - i }]));
function rinomina(p, mappa) {
  const r = new Map();
  for (const { c, m } of p.values()) { const n = {}; for (const l in m) n[mappa[l] || l] = m[l]; aggiungi(r, c, n); }
  return r;
}
export const canonP = (p) => [...p.entries()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).map(([k, { c }]) => `${c}${k ? '*' + k : ''}`).join('+') || '0';
const texMono = (m) => Object.keys(m).sort().map((l) => (m[l] === 1 ? l : `${l}^{${m[l]}}`)).join('');

/** TeX di un polinomio; ordine 'dec' (grado decrescente) o 'cre' (crescente, come «6 − 3x») */
export function texP(p, ordine = 'dec') {
  if (nullo(p)) return '0';
  let ts = termini(p);
  if (ordine === 'cre') ts = ts.reverse();
  else if (ts.length === 2 && ts[0].c < 0 && ts[1].c > 0) ts = [ts[1], ts[0]]; // binomio: «3 − x», non «−x + 3»
  return ts.map(({ c, m }, i) => {
    const lm = texMono(m), a = Math.abs(c);
    const corpo = lm ? (a === 1 ? lm : `${a}${lm}`) : `${a}`;
    return i === 0 ? (c < 0 ? '-' : '') + corpo : (c < 0 ? ' - ' : ' + ') + corpo;
  }).join('');
}
/** Testo semplice (per nerdamer e per i segnaposto delle risposte): 3*x^2*y-2 */
export function testoP(p) {
  if (nullo(p)) return '0';
  return termini(p).map(({ c, m }, i) => {
    const lm = Object.keys(m).sort().map((l) => (m[l] === 1 ? l : `${l}^${m[l]}`)).join('*'), a = Math.abs(c);
    const corpo = lm ? (a === 1 ? lm : `${a}*${lm}`) : `${a}`;
    return i === 0 ? (c < 0 ? '-' : '') + corpo : (c < 0 ? '-' : '+') + corpo;
  }).join('');
}

/* ======================================================================
   Fattorizzazioni: { k, f: [{ p, e }] }
   Una fattorizzazione "mostrata" può avere fattori scritti al contrario, come (3 − x);
   normalizzaF la porta alla forma canonica: fattori primitivi con il primo coefficiente positivo, lettere a parte.
   ====================================================================== */
export const fx = (p, e = 1) => ({ p, e });
export const espandiF = (F) => prodotto(cost(F.k), ...F.f.map(({ p, e }) => potenza(p, e)));
export function normalizzaFattore(p) {
  const c = contenuto(p), u = termini(p)[0].c < 0 ? -c : c;
  const q = new Map();
  for (const { c: cc, m } of p.values()) aggiungi(q, cc / u, m);
  return { u, q };
}
const eMonomio = (p) => p.size === 1;
function ordineFattori(a, b) {
  const ma = eMonomio(a.p), mb = eMonomio(b.p);
  if (ma !== mb) return ma ? -1 : 1;
  const ga = grado(a.p), gb = grado(b.p);
  if (ga !== gb) return ga - gb;
  const ta = texP(a.p), tb = texP(b.p);
  return ta < tb ? -1 : ta > tb ? 1 : 0;
}
export function normalizzaF(F) {
  let k = F.k;
  const mappa = new Map();
  const metti = (q, e) => { const key = canonP(q); const v = mappa.get(key); if (v) v.e += e; else mappa.set(key, { p: q, e }); };
  for (const { p, e } of F.f) {
    if (!e) continue;
    const { u, q } = normalizzaFattore(p);
    k *= u ** e;
    if (eMonomio(q)) { const { m } = termini(q)[0]; for (const l in m) metti(lett(l), m[l] * e); } else metti(q, e);
  }
  return { k, f: [...mappa.values()].filter((x) => x.e > 0).sort(ordineFattori) };
}
export const canonF = (F) => { const N = normalizzaF(F); return `${N.k}|${N.f.map((x) => `${canonP(x.p)}^${x.e}`).join('|')}`; };
const canonFmostrata = (F) => `${F.k}|${F.f.map((x) => `${canonP(x.p)}^${x.e}`).sort().join('|')}`;
const rinominaF = (F, mappa) => ({ k: F.k, f: F.f.map(({ p, e }) => fx(rinomina(p, mappa), e)) });
export const contaFattori = (F) => normalizzaF(F).f.reduce((s, x) => s + x.e, 0);

/** TeX di una fattorizzazione nell'ordine dato: numero, lettere, parentesi */
export function texF(F) {
  const lettere = F.f.filter((x) => eMonomio(x.p)), altri = F.f.filter((x) => !eMonomio(x.p));
  if (F.k === 1 && !lettere.length && altri.length === 1 && altri[0].e === 1) return texP(altri[0].p);
  let s = F.k === 1 ? '' : F.k === -1 ? '-' : `${F.k}`;
  for (const { p, e } of lettere) {
    const t = texP(p);
    s += e === 1 ? t : t.length === 1 ? `${t}^{${e}}` : `(${t})^{${e}}`;
  }
  for (const { p, e } of altri) s += `(${texP(p)})${e > 1 ? `^{${e}}` : ''}`;
  return s === '' ? '1' : s === '-' ? '-1' : s;
}
export const texFn = (F) => texF(normalizzaF(F));

/** MCD: MCD dei coefficienti, fattori comuni con l'esponente minimo. mcm: mcm dei coefficienti, tutti i fattori con l'esponente massimo. */
export function mcdF(Fs) {
  const N = Fs.map(normalizzaF);
  let k = 0;
  for (const F of N) k = gcd(k, F.k);
  const f = [];
  for (const x of N[0].f) {
    const key = canonP(x.p);
    let e = x.e;
    for (const G of N.slice(1)) e = Math.min(e, G.f.find((z) => canonP(z.p) === key)?.e || 0);
    if (e > 0) f.push(fx(x.p, e));
  }
  return { k: k || 1, f: f.sort(ordineFattori) };
}
export function mcmF(Fs) {
  const N = Fs.map(normalizzaF);
  let k = 1;
  for (const F of N) k = lcm(k, F.k);
  const mappa = new Map();
  for (const F of N) for (const x of F.f) {
    const key = canonP(x.p), v = mappa.get(key);
    if (!v || v.e < x.e) mappa.set(key, fx(x.p, x.e));
  }
  return { k, f: [...mappa.values()].sort(ordineFattori) };
}
/** Quoziente esatto di due fattorizzazioni (G divide F): serve per semplificare e per i fattori complementari */
function dividiF(F, G) {
  const A = normalizzaF(F), B = normalizzaF(G);
  const f = A.f.map((x) => fx(x.p, x.e - (B.f.find((y) => canonP(y.p) === canonP(x.p))?.e || 0))).filter((x) => x.e > 0);
  return { k: A.k / B.k, f };
}

/* ======================================================================
   Radici razionali, irriducibilità, Ruffini, cubi
   ====================================================================== */
/** Radici razionali di un polinomio a coefficienti interi (coefficienti dal grado massimo): [[num, den], …] */
export function radiciRazionali(c) {
  const n = c.length - 1, r = [];
  if (n < 1) return r;
  if (c[n] === 0) return [[0, 1], ...radiciRazionali(c.slice(0, -1))];
  for (const d of divisori(c[n])) for (const q of divisori(c[0])) for (const s of [1, -1]) {
    if (gcd(d, q) !== 1) continue;
    let v = 0;
    for (let i = 0; i <= n; i++) v += c[i] * (s * d) ** (n - i) * q ** i;
    if (v === 0 && !r.some(([a, b]) => a === s * d && b === q)) r.push([s * d, q]);
  }
  return r;
}
const omogeneo = (p) => { const g = grado(p); return [...p.values()].every(({ m }) => gradoM(m) === g); };
/** true se il fattore non si scompone sugli interi; null se il caso non è tra quelli che il generatore usa */
export function irriducibile(p) {
  if (nullo(p) || contenuto(p) !== 1) return false;
  if (eMonomio(p)) return gradoM(termini(p)[0].m) === 1;
  const ls = lettereDi(p);
  for (const l of ls) if ([...p.values()].every((t) => t.m[l])) return false;
  const g = grado(p);
  if (g === 1) return true;
  if (p.size === 2) {
    // binomio c1·M1 + c2·M2: con d = MCD di tutti gli esponenti si comporta come c1·X^d + c2
    const [t1, t2] = termini(p);
    const d = [...Object.values(t1.m), ...Object.values(t2.m)].reduce(gcd, 0);
    const r = -t2.c / t1.c, num = Math.abs(-t2.c / gcd(t1.c, t2.c)), den = Math.abs(t1.c / gcd(t1.c, t2.c));
    const quadrato = (v) => Number.isInteger(Math.sqrt(v)), cubo = (v) => Math.round(Math.cbrt(v)) ** 3 === v;
    if (d === 1) return true;
    if (d % 2 === 0 && r > 0 && quadrato(num) && quadrato(den)) return false;
    if (d % 3 === 0 && cubo(num) && cubo(den)) return false;
    if (d === 2 || d === 3) return true;
    return null;
  }
  let q = p;
  if (ls.length === 2 && omogeneo(p)) q = poli([...p.values()].map(({ c, m }) => [c, { [ls[0]]: m[ls[0]] || 0 }]));
  else if (ls.length !== 1) return null;
  const c = coeffU(q, ls[0]);
  if (c.length - 1 !== g) return null;
  if (radiciRazionali(c).length) return false;
  return g <= 3 ? true : null;
}
/** Tabella di Ruffini: coefficienti, prodotti e somme; l'ultima somma è il resto */
export function tabellaRuffini(coeffs, a) {
  const prodotti = [null], somme = [coeffs[0]];
  for (let i = 1; i < coeffs.length; i++) { prodotti.push(a * somme[i - 1]); somme.push(coeffs[i] + prodotti[i]); }
  return { coeffs, a, prodotti, somme, resto: somme[somme.length - 1], quoziente: somme.slice(0, -1) };
}
/** Somma o differenza di cubi: due termini che, tolti numero e lettere comuni, sono cubi perfetti */
function binomioDiCubi(p) {
  if (p.size !== 2) return false;
  const ts = termini(p), c = contenuto(p), min = {};
  for (const l of lettereDi(p)) min[l] = Math.min(...ts.map((t) => t.m[l] || 0));
  const cubo = (v) => Math.round(Math.cbrt(v)) ** 3 === v;
  return ts.every(({ c: cc, m }) => cubo(Math.abs(cc / c)) && Object.keys(m).every((l) => (m[l] - min[l]) % 3 === 0))
    && ts.some(({ m }) => gradoM(m) > gradoM(min));
}
/** Compaiono somme o differenze di cubi? Nel polinomio intero, nei fattori o nel prodotto di due fattori */
function contieneCubi(polys, Fs) {
  if (polys.some(binomioDiCubi)) return true;
  for (const F of Fs) {
    const f = normalizzaF(F).f.filter((x) => !eMonomio(x.p));
    for (let i = 0; i < f.length; i++) {
      if (binomioDiCubi(f[i].p)) return true;
      for (let j = i + 1; j < f.length; j++) if (binomioDiCubi(prodotto(f[i].p, f[j].p))) return true;
    }
  }
  return false;
}

/* ======================================================================
   Catalogo degli errori (feedback dedicato e distrattori). E0 è un'aggiunta: conto sbagliato.
   ====================================================================== */
export const ERRORI = {
  E0: { nome: 'Conto sbagliato', feedback: 'Rifai il conto: con questo valore il resto non è zero, oppure nel quoziente c\'è un segno sbagliato.' },
  E1: { nome: 'Fattori opposti', feedback: '$(a - b)$ e $(b - a)$ sono opposti: $(b - a) = -(a - b)$. Raccogli $-1$ e trattali come lo stesso fattore.' },
  E2: { nome: 'Segno della radice', feedback: 'Se $P(a) = 0$ il fattore è $(x - a)$: con $a = -2$ diventa $(x + 2)$.' },
  E3: { nome: 'Divisori negativi dimenticati', feedback: 'I candidati sono tutti i divisori del termine noto, con il più e con il meno.' },
  E4: { nome: 'Scomposizione incompleta', feedback: 'Un fattore si scompone ancora: controlla ogni parentesi.' },
  E5: { nome: 'Esponente sbagliato', feedback: 'MCD: solo i fattori comuni, con l\'esponente minimo. mcm: tutti i fattori, con l\'esponente massimo.' },
  E6: { nome: 'Coefficienti numerici', feedback: 'Anche i numeri contano: MCD o mcm dei coefficienti, come con gli interi.' },
  E7: { nome: 'Addendi semplificati', feedback: 'Si semplificano solo i fattori, mai gli addendi: sostituisci un numero e confronta.' },
  E8: { nome: 'Condizioni di esistenza', feedback: 'Le C.E. si calcolano sul denominatore di partenza, prima di semplificare.' },
};

/* ======================================================================
   Fasce di difficoltà
   ====================================================================== */
let FASCE = null;
export function impostaFasce(json) { FASCE = json.livelli || json; return FASCE; }
export async function caricaFasce() {
  if (FASCE) return FASCE;
  const url = new URL('./difficolta.json', import.meta.url);
  if (url.protocol === 'file:') {
    const fs = await import('node:fs');
    return impostaFasce(JSON.parse(fs.readFileSync(url, 'utf8')));
  }
  const r = await fetch(url);
  return impostaFasce(await r.json());
}
export const COMPONENTI = ['coefMax', 'radiceMax', 'posRadice', 'intermedioMax', 'passaggi', 'fattori', 'polinomi'];
export function fascia(livello, fase) {
  if (!FASCE) throw new Error('polygen: fasce non caricate (await caricaFasce())');
  const f = FASCE[livello]?.[fase];
  if (!f) throw new Error(`polygen: nessuna fascia per il livello ${livello}, fase ${fase}`);
  return f;
}
export const nellaFascia = (d, fa) => COMPONENTI.every((k) => d[k] >= fa[k][0] && d[k] <= fa[k][1]);

/* ======================================================================
   Aiuti per i generatori
   ====================================================================== */
const bin = (l, r) => poli([[1, { [l]: 1 }], [-r, {}]]); // (l − r)
const lin2 = (l1, c, l2) => poli([[1, { [l1]: 1 }], [c, { [l2]: 1 }]]); // (l1 + c·l2)
const mono = (c, m) => poli([[c, m]]);
const radiciDi = (F) => normalizzaF(F).f.flatMap(({ p }) => {
  const ls = lettereDi(p);
  if (ls.length !== 1) return [];
  if (eMonomio(p)) return [0];
  const c = coeffU(p, ls[0]);
  return c.length === 2 && Math.abs(c[0]) === 1 ? [-c[1] * c[0]] : radiciRazionali(c).filter(([, d]) => d === 1).map(([n]) => n);
}).filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => a - b);
const texCE = (rad, l) => rad.map((r) => `${l} \\neq ${r}`).join(',\\ ');
function texFraz(N, D) {
  if (normalizzaF(D).f.length === 0 && Math.abs(normalizzaF(D).k) === 1) return texF(scalaF(N, normalizzaF(D).k));
  return N.k < 0 ? `-\\dfrac{${texF(scalaF(N, -1))}}{${texF(D)}}` : `\\dfrac{${texF(N)}}{${texF(D)}}`;
}
const scalaF = (F, s) => ({ k: F.k * s, f: F.f });
/** Chiave di un polinomio a meno del segno (MCD e mcm sono definiti a meno del segno) */
const chiaveSegno = (p) => { const t = termini(p); return canonP(t.length && t[0].c < 0 ? opposto(p) : p); };
function scegliOpzioni(rng, corretta, altre, chiave) {
  const viste = new Set([chiave(corretta)]), out = [];
  for (const o of altre) {
    if (!o) continue;
    const k = chiave(o);
    if (viste.has(k)) continue;
    viste.add(k);
    out.push({ ...o, corretta: false });
    if (out.length === 3) break;
  }
  if (out.length < 3) return null;
  return rng.shuffle([{ ...corretta, corretta: true, codice: null }, ...out]);
}
const msg = (codice, extra = '') => (extra ? `${extra} ` : '') + ERRORI[codice].feedback;
/** Classifica il polinomio di secondo grado rimasto dopo Ruffini (per descrivere i passaggi) */
function tecnicaQuadratica(c) {
  const [a, b, cc] = c;
  if (a === 1 && b === 0 && cc < 0 && Number.isInteger(Math.sqrt(-cc))) return 'differenza';
  if (a === 1 && b * b === 4 * cc) return 'quadrato';
  return 'trinomio';
}
/** Tecniche per scomporre un polinomio: raccoglimento (se serve) più una per ogni spezzatura in due fattori */
function tecnicheDi(F) {
  const N = normalizzaF(F), n = N.f.filter((x) => !eMonomio(x.p)).reduce((s, x) => s + x.e, 0);
  return (Math.abs(N.k) !== 1 || N.f.some((x) => eMonomio(x.p)) ? 1 : 0) + Math.max(0, n - 1);
}
const NOMI_TECNICHE = {
  totale: 'raccoglimento totale', parziale: 'raccoglimento parziale', differenza: 'differenza di quadrati',
  quadrato: 'quadrato di binomio', trinomio: 'trinomio speciale', ruffini: 'regola di Ruffini', cubi: 'somma o differenza di cubi',
};

/* ======================================================================
   Livello 0 — Riconoscere la tecnica
   ====================================================================== */
export const TECNICHE = {
  totale: 'Raccoglimento totale', parziale: 'Raccoglimento parziale', differenza: 'Differenza di quadrati',
  quadrato: 'Quadrato di binomio', trinomio: 'Trinomio speciale',
};
const SPIEGA_TECNICA = {
  totale: 'Prima di tutto si guarda se c\'è un fattore comune a <b>tutti</b> i termini.',
  parziale: 'Quattro termini senza un fattore comune a tutti: si raccoglie <b>a gruppi</b>.',
  differenza: 'Due termini quadrati separati da un meno: $A^2 - B^2 = (A - B)(A + B)$.',
  quadrato: 'Tre termini: due quadrati e il loro doppio prodotto, $A^2 \\pm 2AB + B^2 = (A \\pm B)^2$.',
  trinomio: 'Tre termini che non sono un quadrato: due numeri con somma e prodotto giusti.',
};
function monoCasuale(rng, cMin, cMax, lettere) {
  const m = {};
  for (const [l, a, b] of lettere) { const e = rng.int(a, b); if (e) m[l] = e; }
  return { c: rng.int(cMin, cMax), m };
}
const lettereComuni = (p) => lettereDi(p).filter((l) => [...p.values()].every((t) => t.m[l]));

function genRiconosci(rng, fa, { tecnica } = {}) {
  const tec = tecnica || rng.pick(Object.keys(TECNICHE));
  const R = fa.radiceMax[1];
  const [l1, l2, l3] = rng.shuffle(LETTERE).slice(0, 3);
  let F, inter = [];
  if (tec === 'differenza') {
    const A = monoCasuale(rng, 1, 5, [[l1, 1, 3], [l2, 0, 2]]), B = monoCasuale(rng, 1, R, [[l3, 0, 3]]);
    if (gcd(A.c, B.c) !== 1 || (!gradoM(B.m) && B.c === 1 && !gradoM(A.m))) return null;
    const pA = mono(A.c, A.m), pB = mono(B.c, B.m);
    F = { k: 1, f: [fx(differenza(pA, pB)), fx(somma(pA, pB))] };
  } else if (tec === 'quadrato') {
    const A = monoCasuale(rng, 1, 4, [[l1, 1, 3], [l2, 0, 2]]), B = monoCasuale(rng, 1, R, [[l3, 0, 2]]);
    if (gcd(A.c, B.c) !== 1) return null;
    F = { k: 1, f: [fx(somma(mono(A.c, A.m), mono(rng.sign() * B.c, B.m)), 2)] };
    inter = [2 * A.c * B.c];
  } else if (tec === 'trinomio') {
    // (A + p·B)(A + q·B) con A e B monomi senza coefficiente: x² + 5x + 6, x⁴ + x² − 12, a² − ab − 6b², …
    const p = rng.intNot(-R, R), q = rng.intNot(-R, R);
    if (p === q || p === -q) return null;
    const A = monoCasuale(rng, 1, 1, [[l1, 1, 3], [l2, 0, 2]]).m, B = rng.chance(0.5) ? monoCasuale(rng, 1, 1, [[l3, 1, 3]]).m : {};
    F = { k: 1, f: [fx(poli([[1, A], [p, B]])), fx(poli([[1, A], [q, B]]))] };
    inter = [p + q, p * q];
  } else if (tec === 'parziale') {
    // (c·M1 + p·M2)(M3 + q·M4): due binomi qualsiasi il cui prodotto ha quattro termini
    const p = rng.intNot(-R, R), q = rng.intNot(-R, R), c = rng.int(1, 3);
    const lt = [[l1, 0, 2], [l2, 0, 1], [l3, 0, 1]];
    const [M1, M2, M3, M4] = [0, 1, 2, 3].map(() => monoCasuale(rng, 1, 1, lt).m);
    const A = poli([[c, M1], [p, M2]]), B = poli([[1, M3], [q, M4]]);
    if (A.size !== 2 || B.size !== 2 || contenuto(A) !== 1 || lettereComuni(A).length || lettereComuni(B).length) return null;
    if (!gradoM(M1) && !gradoM(M2)) return null;
    F = { k: 1, f: [fx(A), fx(B)] };
    const P = espandiF(F);
    if (P.size !== 4) return null;
    inter = [c * q, p * q];
  } else {
    // raccoglimento totale: k·M·(polinomio interno senza fattori comuni)
    const k = rng.int(2, Math.min(9, R + 3)), M = monoCasuale(rng, 1, 1, [[l1, 0, 2], [l2, 0, 1]]);
    const n = rng.int(2, 3), ts = [];
    for (let i = 0; i < n; i++) { const t = monoCasuale(rng, 1, 6, [[l1, 0, 2], [l2, 0, 1]]); ts.push([rng.sign() * t.c, t.m]); }
    const I = poli(ts);
    if (I.size !== n || contenuto(I) !== 1 || lettereComuni(I).length) return null;
    F = { k, f: [fx(mono(1, M.m)), fx(I)].filter((x) => !(eMonomio(x.p) && !lettereDi(x.p).length)) };
  }
  const P = espandiF(F);
  if (tec !== 'totale' && (contenuto(P) !== 1 || lettereComuni(P).length)) return null;
  const etichette = Object.keys(TECNICHE);
  const opz = scegliOpzioni(rng, { valore: tec, tex: TECNICHE[tec] },
    rng.shuffle(etichette.filter((t) => t !== tec)).map((t) => ({ valore: t, tex: TECNICHE[t], msg: SPIEGA_TECNICA[tec] })), (o) => o.valore);
  return {
    consegna: 'Quale tecnica usi <b>per prima</b> per scomporre questo polinomio?',
    oggetti: [{ poly: P, ordine: rng.chance(0.25) ? 'cre' : 'dec' }],
    fattorizzazioni: [F],
    soluzione: { tecnica: tec, tex: TECNICHE[tec], F },
    passaggi: [{ tecnica: tec, F, tex: texF(F), nota: SPIEGA_TECNICA[tec] }],
    intermedi: inter,
    opzioni: opz,
  };
}

/* ======================================================================
   Livello 1 — Caccia alla radice (Ruffini)
   P = (l − a)·Q con Q senza radici razionali: la radice intera è una sola, la soluzione è unica.
   ====================================================================== */
function quozienteIrriducibile(rng, l, grado2) {
  if (grado2) {
    const p = rng.int(1, 3), b = rng.int(-8, 8), c = rng.int(1, 18);
    if (b * b >= 4 * p * c || gcd(gcd(p, b), c) !== 1) return null;
    return daCoeff([p, b, c], l);
  }
  const p = rng.int(1, 2), b = rng.int(-6, 6), c = rng.int(-6, 6), d = rng.intNot(-15, 15);
  if (gcd(gcd(p, b), gcd(c, d)) !== 1 || radiciRazionali([p, b, c, d]).length) return null;
  return daCoeff([p, b, c, d], l);
}
function datiRuffini(P, l) {
  const cs = coeffU(P, l), cand = candidati(cs[cs.length - 1]);
  const radici = cand.filter((d) => cs.reduce((s, c) => s * d + c, 0) === 0);
  const a = radici[0], tab = tabellaRuffini(cs, a);
  return { coeffs: cs, candidati: cand, radici, radice: a, pos: cand.indexOf(a) + 1, tabella: tab, quoziente: daCoeff(tab.quoziente, l), lettera: l, polinomio: texP(P) };
}
function genRuffini(rng, fa) {
  const l = rng.pick(LETTERE), R = fa.radiceMax[1];
  const a = rng.intNot(-R, R), Q = quozienteIrriducibile(rng, l, rng.chance(0.35));
  if (!Q) return null;
  const F = { k: 1, f: [fx(bin(l, a)), fx(Q)] }, P = espandiF(F);
  const ru = datiRuffini(P, l);
  if (ru.radici.length !== 1) return null;
  const qc = coeffU(Q, l);
  const altroCand = ru.candidati.find((d) => d !== a && d !== -a && (a < 0 ? d > 0 : true));
  const quozCon = (d) => daCoeff(tabellaRuffini(ru.coeffs, d).quoziente, l);
  const qSbagliato = daCoeff(qc.map((v, i) => (i === qc.length - 1 ? -v : v)), l);
  const opz = scegliOpzioni(rng, { F, tex: texF(F) }, [
    { F: { k: 1, f: [fx(bin(l, -a)), fx(Q)] }, codice: 'E2', msg: msg('E2', `La radice è $${a}$, quindi il fattore è $(${texP(bin(l, a))})$.`) },
    altroCand !== undefined && { F: { k: 1, f: [fx(bin(l, altroCand)), fx(quozCon(altroCand))] }, codice: a < 0 && altroCand > 0 ? 'E3' : 'E0', msg: msg(a < 0 && altroCand > 0 ? 'E3' : 'E0', `$P(${altroCand}) \\neq 0$.`) },
    { F: { k: 1, f: [fx(bin(l, a)), fx(qSbagliato)] }, codice: 'E0', msg: msg('E0', 'Controlla l\'ultimo numero della tabella.') },
    { F: { k: 1, f: [fx(bin(l, -a)), fx(quozCon(-a))] }, codice: 'E2', msg: msg('E2') },
  ].map((o) => o && { ...o, tex: texF(o.F) }), (o) => canonF(o.F));
  const nomeP = `P(${l})`;
  return {
    consegna: `Trova la radice intera di $${nomeP}$ tra i divisori del termine noto e scomponi con la regola di Ruffini.`,
    oggetti: [{ poly: P }],
    fattorizzazioni: [F],
    soluzione: { F, tex: texF(F), radice: a, quoziente: Q },
    ruffini: ru,
    passaggi: [
      { tecnica: 'ruffini', nota: `Candidati: $${ru.candidati.slice(0, Math.max(ru.pos, 4)).join(',\\ ')}${ru.candidati.length > Math.max(ru.pos, 4) ? ',\\ \\dots' : ''}$` },
      { tecnica: 'ruffini', nota: `$P(${a}) = 0$: il fattore è $(${texP(bin(l, a))})$.` },
      { tecnica: 'ruffini', F, tex: texF(F), nota: `Quoziente dalla tabella: $${texP(Q)}$.` },
    ],
    intermedi: [...ru.tabella.prodotti.filter((v) => v !== null), ...ru.tabella.somme],
    opzioni: opz,
    opzioniRadice: scegliOpzioni(rng, { valore: a, tex: `${a}` }, [
      { valore: -a, tex: `${-a}`, codice: 'E2', msg: msg('E2') },
      ...ru.candidati.filter((d) => d !== a && d !== -a).slice(0, 4).map((d) => ({ valore: d, tex: `${d}`, codice: a < 0 && d > 0 ? 'E3' : 'E0', msg: msg(a < 0 && d > 0 ? 'E3' : 'E0', `$P(${d}) = ${ru.coeffs.reduce((s, c) => s * d + c, 0)}$.`) })),
      ...[a + 1, a - 1, 2 * a, -a + 1, a + 2, -a - 1, a - 2, 3 * a].filter((d) => d && !ru.candidati.includes(d)).map((d) => ({ valore: d, tex: `${d}`, codice: 'E3', msg: `$${d}$ non divide il termine noto $${ru.coeffs[ru.coeffs.length - 1]}$: non può essere una radice intera.` })),
    ], (o) => String(o.valore)),
  };
}

/* ======================================================================
   Livello 2 — Scomposizione a catena (raccoglimento → Ruffini → prodotto notevole o trinomio)
   Il nucleo è il polinomio rimasto dopo il raccoglimento; nasce da monomi A, B senza lettere in comune
   (A = x, x², …; B = 1 oppure un'altra lettera) e porta con sé gli stati intermedi della scomposizione.
   ====================================================================== */
function nucleo(rng, tipo, l, l2, l3, R) {
  // nei nuclei a due tecniche (biquadratici) A resta di primo grado e B è spesso una seconda lettera
  const due = ['diff2', 'trin2', 'diffcubi'].includes(tipo);
  const A = { [l]: !due && rng.chance(0.4) ? 2 : 1 }, B = rng.chance(due ? 0.8 : 0.7) ? { [l2]: rng.chance(0.6) ? 1 : 2 } : {};
  const a = rng.int(1, 3), b = rng.int(1, R), s = rng.sign();
  const quad = (m) => Object.fromEntries(Object.entries(m).map(([k, e]) => [k, 2 * e]));
  const AB = (sg, ca = a, cb = b) => poli([[ca, A], [sg * cb, B]]); // aA ± bB
  const uno = (f, t, inter = []) => ({ stati: [f], tecniche: [t], intermedi: inter });
  switch (tipo) {
    case 'trin': {
      const p = rng.intNot(-R, R), q = rng.intNot(-R, R);
      if (p === q || p === -q) return null;
      return uno([fx(AB(1, 1, p)), fx(AB(1, 1, q))], 'trinomio', [p + q, p * q]);
    }
    case 'diff': return gcd(a, b) !== 1 ? null : uno([fx(AB(-1)), fx(AB(1))], 'differenza', [a * a, b * b]);
    case 'quad': return gcd(a, b) !== 1 ? null : uno([fx(AB(s), 2)], 'quadrato', [2 * a * b]);
    case 'parz': {
      const p = rng.intNot(-R, R), q = rng.intNot(-R, R), c = rng.int(1, 3);
      const lt = [[l, 0, 2], [l2, 0, 1], [l3, 0, 1]];
      const [M1, M2, M3, M4] = [0, 1, 2, 3].map(() => monoCasuale(rng, 1, 1, lt).m);
      return uno([fx(poli([[c, M1], [p, M2]])), fx(poli([[1, M3], [q, M4]]))], 'parziale', [c * q, p * q]);
    }
    case 'cubi': {
      if (a > 2 || b > 3 || gcd(a, b) !== 1) return null;
      return uno([fx(AB(s)), fx(poli([[a * a, quad(A)], [-s * a * b, mulM(A, B)], [b * b, quad(B)]]))], 'cubi', [a * a * a, b * b * b, a * b]);
    }
    case 'ruff': {
      const r = rng.intNot(-R, R), t = rng.intNot(-R, R), u = rng.intNot(-R, R), scelta = rng.int(1, 3);
      if (scelta === 1 && (r === t || r === -t || u === r || u === t || u === -r || u === -t)) return null;
      if (scelta === 2 && (u === r || u === -r)) return null;
      if (scelta === 3 && (u === r || u === -r)) return null;
      const f = scelta === 1 ? [fx(bin(l, u)), fx(bin(l, r)), fx(bin(l, t))]
        : scelta === 2 ? [fx(bin(l, u)), fx(bin(l, Math.abs(r))), fx(bin(l, -Math.abs(r)))] : [fx(bin(l, u)), fx(bin(l, r), 2)];
      return { stati: [f], ruffini: true };
    }
    case 'diff2': { // a⁴A⁴ − b⁴B⁴ = (a²A² + b²B²)(aA − bB)(aA + bB)
      if (a > 2 || b > 3 || gcd(a, b) !== 1) return null;
      const somma2 = poli([[a * a, quad(A)], [b * b, quad(B)]]);
      return { stati: [[fx(somma2), fx(poli([[a * a, quad(A)], [-b * b, quad(B)]]))], [fx(somma2), fx(AB(-1)), fx(AB(1))]], tecniche: ['differenza', 'differenza'], intermedi: [a * a, b * b] };
    }
    case 'parz2': { // (cM + pN)(a²A² − b²B²): raccoglimento parziale, poi differenza di quadrati
      if (gcd(a, b) !== 1) return null;
      const p = rng.intNot(-R, R), c = rng.int(1, 2);
      const C = poli([[c, monoCasuale(rng, 1, 1, [[l3, 1, 2]]).m], [p, rng.chance(0.5) ? {} : { [l2]: 1 }]]);
      return { stati: [[fx(C), fx(poli([[a * a, quad(A)], [-b * b, quad(B)]]))], [fx(C), fx(AB(-1)), fx(AB(1))]], tecniche: ['parziale', 'differenza'], intermedi: [a * a, b * b, p] };
    }
    case 'trin2': { // (A² − b²B²)(A² + qB²): trinomio in A², poi differenza di quadrati
      const q = rng.intNot(-R, R);
      if (q === b * b || q === -b * b || (q < 0 && Number.isInteger(Math.sqrt(-q)))) return null;
      const altro = poli([[1, quad(A)], [q, quad(B)]]);
      return { stati: [[fx(poli([[1, quad(A)], [-b * b, quad(B)]])), fx(altro)], [fx(AB(-1, 1, b)), fx(AB(1, 1, b)), fx(altro)]], tecniche: ['trinomio', 'differenza'], intermedi: [q - b * b, q * b * b] };
    }
    case 'diffcubi': { // A⁶ − b⁶B⁶ = (A³ − b³B³)(A³ + b³B³) = …
      if (b > 2) return null;
      const cubo = (m) => Object.fromEntries(Object.entries(m).map(([k, e]) => [k, 3 * e]));
      const q2 = (sg) => poli([[1, quad(A)], [sg * b, mulM(A, B)], [b * b, quad(B)]]);
      return { stati: [[fx(poli([[1, cubo(A)], [-(b ** 3), cubo(B)]])), fx(poli([[1, cubo(A)], [b ** 3, cubo(B)]]))], [fx(AB(-1, 1, b)), fx(q2(1)), fx(AB(1, 1, b)), fx(q2(-1))]], tecniche: ['differenza', 'cubi'], intermedi: [b ** 3] };
    }
    default: return null;
  }
}
/** I passaggi di una catena: prima il raccoglimento, poi gli stati del nucleo (con Ruffini se serve) */
function catenaDiPassi(k, M, nu, l) {
  const pre = { k, f: M ? [fx(M)] : [] };
  const passi = [], intermedi = [...(nu.intermedi || [])];
  const unione = (f) => ({ k: pre.k, f: [...pre.f, ...f] });
  const finale = nu.stati[nu.stati.length - 1];
  const prodottoDi = (f) => prodotto(...f.map(({ p, e }) => potenza(p, e)));
  if (k !== 1 || M) passi.push({ tecnica: 'totale', F: unione([fx(prodottoDi(finale))]) });
  let ru = null;
  if (nu.ruffini) {
    ru = datiRuffini(prodottoDi(finale), l);
    const qc = coeffU(ru.quoziente, l), t = tecnicaQuadratica(qc);
    passi.push({ tecnica: 'ruffini', F: unione([fx(bin(l, ru.radice)), fx(ru.quoziente)]) });
    passi.push({ tecnica: t, F: unione(finale) });
    intermedi.push(...ru.tabella.prodotti.filter((v) => v !== null), ...ru.tabella.somme);
    if (t === 'trinomio') intermedi.push(qc[1], qc[2]);
  } else nu.stati.forEach((st, i) => passi.push({ tecnica: nu.tecniche[i], F: unione(st) }));
  return { passi, ru, intermedi };
}
function genCatena(rng, fa, { cubi = false } = {}) {
  const [l, l2, l3] = rng.shuffle(LETTERE).slice(0, 3), R = fa.radiceMax[1];
  const n = rng.int(Math.max(2, fa.passaggi[0]), Math.min(3, fa.passaggi[1]));
  const conRacc = n === 3 || cubi || rng.chance(0.8);
  // pesi: i nuclei con pochi casi possibili (Ruffini senza raccoglimento, x⁴ − b⁴) escono meno spesso
  const pesi = n - (conRacc ? 1 : 0) === 1
    ? (cubi ? { cubi: 1 } : { trin: 0.3, diff: 0.25, quad: 0.2, parz: 0.25 })
    : cubi ? { diffcubi: 1 } : n === 3 ? { ruff: 0.35, parz2: 0.25, trin2: 0.25, diff2: 0.15 } : { parz2: 0.8, trin2: 0.07, diff2: 0.05, ruff: 0.08 };
  let x = rng.next(), tipo = null;
  for (const [t, w] of Object.entries(pesi)) { if (x < w) { tipo = t; break; } x -= w; }
  const nu = nucleo(rng, tipo || Object.keys(pesi)[0], l, l2, l3, R);
  if (!nu) return null;
  const k = conRacc ? rng.int(1, 6) : 1;
  const mM = conRacc ? monoCasuale(rng, 1, 1, [[l, 0, 2], [l2, 0, 1], [l3, 0, 1]]).m : {};
  if (conRacc && k === 1 && !gradoM(mM)) return null;
  const M = gradoM(mM) ? mono(1, mM) : null;
  const finale = nu.stati[nu.stati.length - 1];
  // ogni fattore finale deve essere irriducibile; senza raccoglimento il nucleo non deve avere fattori comuni
  if (!finale.every(({ p }) => irriducibile(p) === true)) return null;
  const nucleoEsteso = prodotto(...finale.map(({ p, e }) => potenza(p, e)));
  if (contenuto(nucleoEsteso) !== 1 || lettereComuni(nucleoEsteso).length) return null;
  if (nu.stati.length > 1 && nu.tecniche[0] === 'parziale' && nucleoEsteso.size !== 4) return null;
  const { passi, ru, intermedi } = catenaDiPassi(k, M, nu, l);
  if (passi.length !== n) return null;
  const Fpieno = { k, f: [...(M ? [fx(M)] : []), ...finale] };
  const P = espandiF(Fpieno), Fsol = normalizzaF(Fpieno);
  // distrattore E2: in un fattore lineare si cambia il segno del termine noto
  const flip = (F, i) => ({ k: F.k, f: F.f.map((x, j) => (j === i ? fx(poli(termini(x.p).map((t, h) => [h === 0 ? t.c : -t.c, t.m])), x.e) : x)) });
  const iLin = Fsol.f.map((x, i) => (grado(x.p) === 1 && !eMonomio(x.p) ? i : -1)).filter((i) => i >= 0);
  const altre = [
    passi.length >= 2 && { F: passi[passi.length - 2].F, codice: 'E4', msg: msg('E4', `Dopo il ${NOMI_TECNICHE[passi[passi.length - 2].tecnica]} c'è ancora un fattore da scomporre.`) },
    iLin.length && { F: flip(Fsol, rng.pick(iLin)), codice: 'E2', msg: msg('E2') },
    Fsol.k !== 1 && { F: { k: 1, f: Fsol.f }, codice: 'E6', msg: msg('E6', `Hai perso il ${Fsol.k} raccolto all'inizio.`) },
    iLin.length > 1 && { F: flip(Fsol, iLin[iLin.length - 1]), codice: 'E2', msg: msg('E2') },
    passi.length >= 3 && { F: passi[0].F, codice: 'E4', msg: msg('E4') },
    { F: { k: Fsol.k, f: Fsol.f.map((x) => (eMonomio(x.p) ? fx(x.p, x.e + 1) : x)) }, codice: 'E0', msg: msg('E0', 'Rimoltiplica: torna il polinomio di partenza?') },
    { F: { k: Fsol.k * 2, f: Fsol.f }, codice: 'E0', msg: msg('E0', 'Rimoltiplica: torna il polinomio di partenza?') },
  ].filter(Boolean).map((o) => ({ ...o, tex: texF(o.F) }));
  return {
    consegna: 'Scomponi <b>completamente</b>: continua finché ogni fattore è irriducibile.',
    oggetti: [{ poly: P }],
    fattorizzazioni: [Fsol],
    soluzione: { F: Fsol, tex: texF(Fsol) },
    ruffini: ru,
    passaggi: passi.map((p) => ({ ...p, tex: texF(p.F), nota: NOMI_TECNICHE[p.tecnica] })),
    intermedi,
    opzioni: scegliOpzioni(rng, { F: Fsol, tex: texF(Fsol) }, altre, (o) => canonF(o.F)),
  };
}

/* ======================================================================
   Livelli 3 e 4 — MCD e mcm
   ====================================================================== */
const KS = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30, 32, 36];
/** Distrattori comuni di MCD e mcm (E5, E6, E1, E4) a partire dalle fattorizzazioni dei polinomi */
function distrattoriMcd(rng, quale, Fs, Fsol, { opposti = [], incompleta = null } = {}) {
  const N = Fs.map(normalizzaF), altro = quale === 'MCD' ? mcmF(Fs) : mcdF(Fs);
  const out = [{ F: altro, codice: 'E5', msg: msg('E5', quale === 'MCD' ? 'Questo è il mcm.' : 'Questo è il MCD.') }];
  // un fattore con l'esponente sbagliato
  for (const x of rng.shuffle(Fsol.f)) {
    const es = N.map((G) => G.f.find((z) => canonP(z.p) === canonP(x.p))?.e || 0).filter((e) => e > 0);
    const e2 = quale === 'MCD' ? Math.max(...es) : Math.min(...es);
    if (e2 !== x.e) { out.push({ F: { k: Fsol.k, f: Fsol.f.map((z) => (z === x ? fx(z.p, e2) : z)) }, codice: 'E5', msg: msg('E5') }); break; }
  }
  // coefficienti numerici
  const ks = N.map((G) => Math.abs(G.k));
  if (quale === 'MCD') out.push({ F: { k: Fsol.k === 1 ? Math.min(...ks) : 1, f: Fsol.f }, codice: 'E6', msg: msg('E6', `MCD$(${ks.join(', ')}) = ${Fsol.k}$.`) });
  else {
    const prod = ks.reduce((a, b) => a * b, 1);
    out.push({ F: { k: prod !== Fsol.k ? prod : 1, f: Fsol.f }, codice: 'E6', msg: msg('E6', `mcm$(${ks.join(', ')}) = ${Fsol.k}$.`) });
  }
  // fattori opposti trattati come diversi
  for (const p of opposti) {
    const key = canonP(normalizzaFattore(p).q), x = Fsol.f.find((z) => canonP(z.p) === key);
    if (quale === 'MCD' && x) out.push({ F: { k: Fsol.k, f: Fsol.f.filter((z) => z !== x) }, codice: 'E1', msg: msg('E1') });
    if (quale === 'mcm' && x) out.push({ F: { k: Fsol.k, f: [...Fsol.f, fx(p, 1)] }, codice: 'E1', msg: msg('E1') });
  }
  if (incompleta) {
    const G = quale === 'MCD' ? mcdF(incompleta) : mcmF(incompleta);
    out.push({ F: G, codice: 'E4', msg: msg('E4') });
  }
  out.push({ F: { k: Fsol.k, f: Fsol.f.map((z, i) => (i === Fsol.f.length - 1 ? fx(z.p, z.e + 1) : z)) }, codice: 'E5', msg: msg('E5') });
  return out.map((o) => ({ ...o, tex: texF(o.F) }));
}
const chiaveMcd = (o) => chiaveSegno(espandiF(o.F));

function poolFattori(rng, l1, l2, R, n) {
  const pool = [], viste = new Set();
  for (let i = 0; i < 40 && pool.length < n; i++) {
    const t = rng.int(1, 4);
    let p;
    if (t <= 2) p = bin(l1, rng.intNot(-R, R));
    else if (t === 3) p = lin2(l1, rng.intNot(-3, 3), l2);
    else p = poli([[1, { [l1]: 2 }], [rng.pick([1, 2, 3, 4, 5, 9]), {}]]);
    const key = canonP(p);
    if (!viste.has(key)) { viste.add(key); pool.push(p); }
  }
  return pool;
}
function genVista(rng, fa) {
  const n = rng.int(fa.polinomi[0], fa.polinomi[1]);
  const [l1, l2] = rng.shuffle(LETTERE).slice(0, 2), R = fa.radiceMax[1];
  const pool = poolFattori(rng, l1, l2, R, rng.int(2, 3));
  const lettere = rng.chance(0.5) ? [l1, l2] : [l1];
  const kMax = fa.coefMax[1];
  const Fs = [], opposti = [];
  for (let i = 0; i < n; i++) {
    const k = rng.pick(KS.filter((v) => v <= kMax && v > 1)) * (rng.chance(0.15) ? -1 : 1);
    const f = [];
    for (const l of lettere) if (rng.chance(0.75)) f.push(fx(lett(l), rng.int(1, 3)));
    for (const p of pool) if (rng.chance(0.65)) {
      const e = rng.int(1, 3);
      if (rng.chance(0.25) && p.size === 2 && termini(p).some((t) => t.c < 0)) { f.push(fx(opposto(p), e)); opposti.push(opposto(p)); } else f.push(fx(p, e));
    }
    if (f.filter((x) => !eMonomio(x.p)).length < 1 || f.length < 2) return null;
    Fs.push({ k, f });
  }
  const quale = rng.pick(['MCD', 'mcm']);
  const Fsol = quale === 'MCD' ? mcdF(Fs) : mcmF(Fs);
  if (!mcdF(Fs).f.length) return null;
  if (new Set(Fs.map(canonF)).size !== n) return null;
  const inter = [Math.abs(Fsol.k), ...Fs.map((F) => Math.abs(F.k))];
  return {
    consegna: `Calcola il <b>${quale}</b> dei polinomi già scomposti.`,
    chiaveExtra: quale,
    oggetti: Fs.map((F) => ({ F })),
    insieme: true,
    fattorizzazioni: Fs,
    soluzione: { F: Fsol, tex: texF(Fsol), quale },
    passaggi: [{ tecnica: quale, F: Fsol, tex: texF(Fsol), nota: quale === 'MCD' ? 'fattori comuni con l\'esponente minimo' : 'tutti i fattori con l\'esponente massimo' }],
    intermedi: inter,
    opzioni: scegliOpzioni(rng, { F: Fsol, tex: texF(Fsol) }, distrattoriMcd(rng, quale, Fs, Fsol, { opposti }), chiaveMcd),
  };
}
/** Un polinomio da scomporre con le tecniche note: k·l^m·nucleo, dove il nucleo usa radici scelte dal serbatoio */
function polinomioDaScomporre(rng, l, radici, modelli, R, conRuffini) {
  const m = rng.pick(modelli), r = rng.pick(radici), s = rng.pick(radici.filter((v) => v !== r && v !== -r).concat([rng.intNot(-R, R)]));
  const k = rng.pick([1, 1, 2, 3, 4, 5, 6]), e = rng.pick([0, 0, 1, 2]);
  let f, tecniche;
  if (m === 'racc') { f = [fx(bin(l, r))]; tecniche = 1; if (k === 1 && !e) return null; }
  else if (m === 'diff') { f = [fx(bin(l, Math.abs(r))), fx(bin(l, -Math.abs(r)))]; tecniche = 1; }
  else if (m === 'quad') { f = [fx(bin(l, r), 2)]; tecniche = 1; }
  else if (m === 'trin') { if (s === r || s === -r) return null; f = [fx(bin(l, r)), fx(bin(l, s))]; tecniche = 1; }
  else { if (!conRuffini) return null; const Q = quozienteIrriducibile(rng, l, true); if (!Q || coefMax(Q) > 6) return null; f = [fx(bin(l, r)), fx(Q)]; tecniche = 2; }
  if (k !== 1 || e) tecniche += m === 'racc' ? 0 : 1;
  const F = { k, f: [...(e ? [fx(lett(l), e)] : []), ...f] };
  return { F, tecniche, modello: m };
}
const MODELLI = { racc: 'totale', diff: 'differenza', quad: 'quadrato', trin: 'trinomio', ruff: 'ruffini', cubi: 'cubi' };
function genCompleto(rng, fa, { cubi = false } = {}) {
  const n = rng.int(fa.polinomi[0], fa.polinomi[1]), l = rng.pick(LETTERE), R = fa.radiceMax[1];
  const radici = rng.shuffle([...Array(2 * R + 1).keys()].map((i) => i - R).filter((v) => v)).slice(0, rng.int(2, 3));
  const conRuffini = fa.posRadice[1] > 0;
  const modelli = ['racc', 'diff', 'quad', 'trin', 'trin', ...(conRuffini ? ['ruff'] : [])];
  const pol = [];
  for (let i = 0; i < n; i++) { const q = polinomioDaScomporre(rng, l, radici, modelli, R, conRuffini); if (!q) return null; pol.push(q); }
  if (cubi) {
    const ra = rng.int(1, 3), sg = rng.sign();
    pol[0] = { F: { k: rng.pick([1, 2, 3]), f: [fx(bin(l, sg * ra)), fx(poli([[1, { [l]: 2 }], [sg * ra, { [l]: 1 }], [ra * ra, {}]]))] }, tecniche: 2, modello: 'cubi' };
  }
  const Fs = pol.map((q) => q.F);
  if (!mcdF(Fs).f.length || new Set(Fs.map(canonF)).size !== n) return null;
  const quale = rng.pick(['MCD', 'mcm']);
  const Fsol = quale === 'MCD' ? mcdF(Fs) : mcmF(Fs);
  // scomposizione incompleta di un polinomio: due fattori lineari lasciati moltiplicati
  const iInc = Fs.findIndex((F) => normalizzaF(F).f.filter((x) => grado(x.p) === 1 && !eMonomio(x.p)).length >= 2);
  let incompleta = null;
  if (iInc >= 0) {
    const N = normalizzaF(Fs[iInc]), lin = N.f.filter((x) => grado(x.p) === 1 && !eMonomio(x.p));
    const unito = fx(prodotto(potenza(lin[0].p, lin[0].e), potenza(lin[1].p, lin[1].e)));
    incompleta = Fs.map((F, i) => (i === iInc ? { k: N.k, f: [...N.f.filter((x) => x !== lin[0] && x !== lin[1]), unito] } : F));
  }
  const oggetti = Fs.map((F) => ({ poly: espandiF(F), ordine: rng.chance(0.3) ? 'cre' : 'dec' }));
  const ru = pol.find((q) => q.modello === 'ruff');
  return {
    consegna: `Scomponi i polinomi e calcola il loro <b>${quale}</b>.`,
    chiaveExtra: quale,
    oggetti,
    insieme: true,
    fattorizzazioni: Fs.map(normalizzaF),
    soluzione: { F: Fsol, tex: texF(Fsol), quale, scomposizioni: Fs.map((F) => ({ F: normalizzaF(F), tex: texFn(F) })) },
    ruffini: ru ? datiRuffini(espandiF({ k: 1, f: ru.F.f.filter((x) => !eMonomio(x.p)) }), l) : null,
    passaggi: [
      ...Fs.map((F, i) => ({ tecnica: MODELLI[pol[i].modello], F: normalizzaF(F), tex: `${texP(oggetti[i].poly)} = ${texFn(F)}`, nota: NOMI_TECNICHE[MODELLI[pol[i].modello]] })),
      { tecnica: quale, F: Fsol, tex: texF(Fsol), nota: quale === 'MCD' ? 'fattori comuni con l\'esponente minimo' : 'tutti i fattori con l\'esponente massimo' },
    ],
    passiTecnici: pol.reduce((s, q) => s + q.tecniche, 0),
    intermedi: Fs.flatMap((F) => normalizzaF(F).f.flatMap((x) => [...x.p.values()].map((t) => t.c))),
    opzioni: scegliOpzioni(rng, { F: Fsol, tex: texF(Fsol) }, distrattoriMcd(rng, quale, Fs, Fsol, { incompleta }), chiaveMcd),
  };
}

/* ======================================================================
   Livello 5 — Frazioni algebriche
   ====================================================================== */
/** Una coppia di polinomi in una lettera con fattori comuni, ciascuno scomponibile con le tecniche note */
function coppiaConFattoreComune(rng, fa, { cubi = false } = {}) {
  const l = rng.pick(LETTERE), R = fa.radiceMax[1];
  const r = rng.intNot(-R, R), s = rng.intNot(-R, R), t = rng.intNot(-R, R);
  if (new Set([r, s, t]).size < 3) return null;
  const C = bin(l, r);
  const kN = rng.pick([1, 1, 2, 3, 4, 5, 6]) * (rng.chance(0.3) ? -1 : 1), kD = rng.pick([1, 1, 2, 3, 4, 6]);
  const mN = rng.pick([0, 0, 1, 2]), mD = rng.pick([0, 0, 1]);
  const fN = [fx(C)], fD = [fx(C)];
  if (rng.chance(0.6)) fN.push(fx(bin(l, s)));
  if (cubi) {
    const ra = Math.min(Math.abs(r), 3), sg = Math.sign(r);
    fD.length = 0;
    fD.push(fx(bin(l, sg * ra)), fx(poli([[1, { [l]: 2 }], [sg * ra, { [l]: 1 }], [ra * ra, {}]])));
    fN[0] = fx(bin(l, sg * ra));
    if (rng.chance(0.5) && t !== sg * ra) fD.push(fx(bin(l, t)));
  } else if (rng.chance(0.7)) fD.push(fx(bin(l, t)));
  const N = { k: kN, f: [...(mN ? [fx(lett(l), mN)] : []), ...fN] }, D = { k: kD, f: [...(mD ? [fx(lett(l), mD)] : []), ...fD] };
  return { l, N, D };
}
function semplificata(N, D) {
  const G = mcdF([N, D]), N2 = dividiF(N, G), D2 = dividiF(D, G);
  const s = D2.k < 0 ? -1 : 1;
  return { G, N2: scalaF(N2, s), D2: scalaF(D2, s) };
}
const chiaveFraz = (o) => `${canonF(o.N)}/${canonF(o.D)}|${(o.ce || []).join(',')}`;
function genSemplifica(rng, fa, opz = {}) {
  const c = coppiaConFattoreComune(rng, fa, opz);
  if (!c) return null;
  const { l, N, D } = c, { G, N2, D2 } = semplificata(N, D);
  const ce = radiciDi(D), ce2 = radiciDi(D2);
  if (!ce.length || ce.length === ce2.length) return null;
  const PN = espandiF(N), PD = espandiF(D);
  const giusta = { N: N2, D: D2, ce, tex: `${texFraz(N2, D2)},\\quad ${texCE(ce, l)}` };
  const opzione = (o, codice, m) => ({ ...o, codice, msg: m, tex: `${texFraz(o.N, o.D)},\\quad ${o.ce.length ? texCE(o.ce, l) : '\\text{nessuna C.E.}'}` });
  const altre = [opzione({ N: N2, D: D2, ce: ce2 }, 'E8', msg('E8'))];
  // addendi semplificati: un termine uguale cancellato sopra e sotto
  const comune = termini(PN).find((tn) => termini(PD).some((td) => canonP(mono(td.c, td.m)) === canonP(mono(tn.c, tn.m))));
  if (comune) {
    const restoN = differenza(PN, mono(comune.c, comune.m)), restoD = differenza(PD, mono(comune.c, comune.m));
    if (!nullo(restoN) && !nullo(restoD)) {
      const v = [1, 2, 3, 5, 7].find((x) => !ce.includes(x)) ?? 11;
      const val = { [l]: v };
      altre.push(opzione({ N: { k: 1, f: [fx(restoN)] }, D: { k: 1, f: [fx(restoD)] }, ce: radiciDi({ k: 1, f: [fx(restoD)] }) }, 'E7',
        msg('E7', `Con $${l} = ${v}$ la frazione vale $\\dfrac{${valuta(PN, val)}}{${valuta(PD, val)}}$, questa invece $\\dfrac{${valuta(restoN, val)}}{${valuta(restoD, val)}}$.`)));
    }
  }
  if (N2.k < 0) altre.push(opzione({ N: scalaF(N2, -1), D: D2, ce }, 'E1', msg('E1')));
  altre.push(opzione({ N: N2, D: D2, ce: ce.map((r) => -r).sort((a, b) => a - b) }, 'E2', msg('E2', 'Le C.E. sono i valori che annullano il denominatore.')));
  if (G.k > 1) altre.push(opzione({ N: scalaF(N2, G.k), D: scalaF(D2, G.k), ce }, 'E6', msg('E6', `Si semplifica anche il ${G.k}.`)));
  altre.push(opzione({ N: N2, D: D2, ce: ce.filter((x) => x !== 0).length ? ce.filter((x) => x !== 0) : ce.slice(1) }, 'E8', msg('E8')));
  return {
    consegna: 'Semplifica la frazione algebrica e scrivi le condizioni di esistenza.',
    oggetti: [{ poly: PN, ruolo: 'N', ordine: rng.chance(0.3) ? 'cre' : 'dec' }, { poly: PD, ruolo: 'D', ordine: 'dec' }],
    testo: (o) => `\\dfrac{${o[0]}}{${o[1]}}`,
    fattorizzazioni: [normalizzaF(N), normalizzaF(D)],
    soluzione: { N: N2, D: D2, ce, tex: giusta.tex, lettera: l, mcd: G },
    passaggi: [
      { tecnica: 'scomposizione', tex: `\\dfrac{${texFn(N)}}{${texFn(D)}}`, nota: 'scomponi numeratore e denominatore' },
      { tecnica: 'ce', tex: texCE(ce, l), nota: 'C.E. dal denominatore di partenza' },
      { tecnica: 'MCD', tex: texFraz(N2, D2), nota: `dividi per il MCD $${texF(G)}$` },
    ],
    intermedi: [Math.abs(normalizzaF(N).k), Math.abs(normalizzaF(D).k)],
    passiTecnici: tecnicheDi(N) + tecnicheDi(D),
    opzioni: scegliOpzioni(rng, giusta, altre, chiaveFraz),
  };
}
/** Due denominatori con fattori in comune (anche opposti), per il denominatore comune */
function coppiaDenominatori(rng, fa, { cubi = false } = {}) {
  const l = rng.pick(LETTERE), R = fa.radiceMax[1];
  const radici = rng.shuffle([...Array(2 * R + 1).keys()].map((i) => i - R).filter((v) => v)).slice(0, 3);
  const modelli = ['racc', 'diff', 'quad', 'trin'];
  const a = polinomioDaScomporre(rng, l, radici, modelli, R, false), b = polinomioDaScomporre(rng, l, radici, modelli, R, false);
  if (!a || !b) return null;
  if (cubi) {
    const ra = rng.int(1, 3), sg = rng.sign();
    a.F = { k: rng.pick([1, 2, 3, 4, 6]), f: [...(rng.chance(0.4) ? [fx(lett(l), rng.int(1, 2))] : []), fx(bin(l, sg * ra)), fx(poli([[1, { [l]: 2 }], [sg * ra, { [l]: 1 }], [ra * ra, {}]]))] };
    b.F = { k: b.F.k, f: [...b.F.f.filter((x) => eMonomio(x.p)), fx(bin(l, sg * ra)), fx(bin(l, rng.pick(radici.filter((v) => v !== sg * ra).concat([-sg * ra]))))] };
  }
  // denominatore scritto "al contrario": −(…) come 9 − x²
  if (rng.chance(0.35)) b.F = scalaF(b.F, -1);
  if (!mcdF([a.F, b.F]).f.length || canonF(a.F) === canonF(b.F)) return null;
  return { l, D1: a.F, D2: b.F, tecniche: a.tecniche + b.tecniche };
}
function genDenominatore(rng, fa, opz = {}, variante = 'somma') {
  const c = coppiaDenominatori(rng, fa, opz);
  if (!c) return null;
  const { l, D1, D2 } = c, M = mcmF([D1, D2]);
  const n1 = rng.int(1, 9), n2 = rng.int(1, 9), op = rng.pick(['+', '-']);
  const P1 = espandiF(D1), P2 = espandiF(D2);
  const compl = [dividiF(M, D1), dividiF(M, D2)];
  const opp = normalizzaF(D2).k < 0;
  const altre = distrattoriMcd(rng, 'mcm', [D1, D2], M, { opposti: opp ? normalizzaF(D2).f.filter((x) => grado(x.p) === 1 && !eMonomio(x.p)).map((x) => opposto(x.p)).slice(0, 1) : [] });
  const prodottoD = { k: Math.abs(normalizzaF(D1).k * normalizzaF(D2).k), f: [...normalizzaF(D1).f, ...normalizzaF(D2).f] };
  altre.unshift({ F: prodottoD, tex: texFn(prodottoD), codice: 'E5', msg: msg('E5', 'Il prodotto dei denominatori è un denominatore comune, ma non il minimo.') });
  const ord = rng.chance(0.35) ? 'cre' : 'dec';
  const consegne = {
    somma: 'Qual è il <b>denominatore comune</b> più semplice per eseguire l\'operazione?',
    disequazione: 'Per studiare il segno serve una sola frazione: qual è il <b>denominatore comune</b>?',
  };
  return {
    consegna: consegne[variante],
    chiaveExtra: variante + op,
    oggetti: [{ poly: P1 }, { poly: P2, ordine: ord }],
    numeratori: [n1, n2], operazione: op,
    testo: (o) => `\\dfrac{${n1}}{${o[0]}} ${op} \\dfrac{${n2}}{${o[1]}}${variante === 'disequazione' ? ' \\geq 0' : ''}`,
    fattorizzazioni: [normalizzaF(D1), normalizzaF(D2)],
    soluzione: { F: M, tex: texF(M), complementari: compl.map((F) => ({ F, tex: texF(F) })), lettera: l },
    passaggi: [
      { tecnica: 'scomposizione', tex: `${texFn(D1)},\\quad ${texFn(D2)}`, nota: 'scomponi i denominatori' },
      { tecnica: 'mcm', tex: texF(M), nota: 'tutti i fattori, con l\'esponente massimo' },
      { tecnica: 'complementari', tex: compl.map((F) => texF(F)).join(',\\quad '), nota: 'fattori complementari: mcm diviso ciascun denominatore' },
    ],
    intermedi: [Math.abs(M.k)],
    passiTecnici: tecnicheDi(D1) + tecnicheDi(D2),
    opzioni: scegliOpzioni(rng, { F: M, tex: texF(M) }, altre, chiaveMcd),
  };
}
function genDominio(rng, fa, opz = {}) {
  const c = coppiaConFattoreComune(rng, fa, opz);
  if (!c) return null;
  const { l, N, D } = c, { D2 } = semplificata(N, D), ce = radiciDi(D), ce2 = radiciDi(D2);
  if (ce.length === ce2.length) return null;
  const altre = [
    { ce: ce2, codice: 'E8', msg: msg('E8') },
    { ce: ce.map((r) => -r).sort((a, b) => a - b), codice: 'E2', msg: msg('E2', 'Si escludono i valori che annullano il denominatore.') },
    ce.some((r) => r < 0) && { ce: ce.filter((r) => r >= 0), codice: 'E3', msg: msg('E3') },
    { ce: ce.filter((r) => r !== ce2[0]), codice: 'E8', msg: msg('E8') },
    { ce: [...ce, ...radiciDi(N).filter((r) => !ce.includes(r))].sort((a, b) => a - b), codice: 'E8', msg: 'Il numeratore può valere zero: conta solo il denominatore.' },
  ].filter((o) => o && o.ce.length).map((o) => ({ ...o, tex: texCE(o.ce, l) }));
  return {
    consegna: `Qual è il dominio della funzione? Scrivi i valori da escludere.`,
    oggetti: [{ poly: espandiF(N), ruolo: 'N' }, { poly: espandiF(D), ruolo: 'D' }],
    testo: (o) => `f(${l}) = \\dfrac{${o[0]}}{${o[1]}}`,
    fattorizzazioni: [normalizzaF(N), normalizzaF(D)],
    soluzione: { ce, tex: texCE(ce, l), lettera: l },
    passaggi: [
      { tecnica: 'scomposizione', tex: `\\dfrac{${texFn(N)}}{${texFn(D)}}`, nota: 'scomponi il denominatore' },
      { tecnica: 'ce', tex: texCE(ce, l), nota: 'si escludono i valori che annullano il denominatore di partenza' },
    ],
    intermedi: [], passiTecnici: tecnicheDi(D),
    opzioni: scegliOpzioni(rng, { ce, tex: texCE(ce, l) }, altre, (o) => o.ce.join(',')),
  };
}
function genCeEquazione(rng, fa, opz = {}) {
  const c = coppiaDenominatori(rng, fa, opz);
  if (!c) return null;
  const { l, D1, D2 } = c, ce = radiciDi({ k: 1, f: [...D1.f, ...D2.f] }), c1 = radiciDi(D1), c2 = radiciDi(D2);
  if (c1.length === ce.length || c2.length === ce.length) return null;
  const n1 = rng.int(1, 9), n2 = rng.int(1, 9), q = rng.int(0, 5), op = rng.pick(['+', '-']);
  const altre = [
    { ce: c1, codice: 'E8', msg: msg('E8', 'Contano tutti i denominatori, non solo il primo.') },
    { ce: c2, codice: 'E8', msg: msg('E8', 'Contano tutti i denominatori, non solo il secondo.') },
    { ce: ce.map((r) => -r).sort((a, b) => a - b), codice: 'E2', msg: msg('E2') },
    ce.some((r) => r < 0) && { ce: ce.filter((r) => r >= 0), codice: 'E3', msg: msg('E3') },
  ].filter((o) => o && o.ce.length).map((o) => ({ ...o, tex: texCE(o.ce, l) }));
  return {
    consegna: 'Prima di risolvere l\'equazione: quali sono le <b>condizioni di esistenza</b>?',
    oggetti: [{ poly: espandiF(D1) }, { poly: espandiF(D2), ordine: rng.chance(0.35) ? 'cre' : 'dec' }],
    testo: (o) => `\\dfrac{${n1}}{${o[0]}} ${op} \\dfrac{${n2}}{${o[1]}} = ${q}`,
    chiaveExtra: `${n1}|${n2}|${q}|${op}`,
    fattorizzazioni: [normalizzaF(D1), normalizzaF(D2)],
    soluzione: { ce, tex: texCE(ce, l), lettera: l },
    passaggi: [
      { tecnica: 'scomposizione', tex: `${texFn(D1)},\\quad ${texFn(D2)}`, nota: 'scomponi i denominatori' },
      { tecnica: 'ce', tex: texCE(ce, l), nota: 'si escludono gli zeri di tutti i denominatori' },
    ],
    intermedi: [], passiTecnici: tecnicheDi(D1) + tecnicheDi(D2),
    opzioni: scegliOpzioni(rng, { ce, tex: texCE(ce, l) }, altre, (o) => o.ce.join(',')),
  };
}

/* ======================================================================
   Mostro finale ed Estremo
   ====================================================================== */
const MISTO = ['ruffini', 'catena', 'semplifica', 'denominatore', 'dominio'];
const ESTREMO = ['catena', 'semplifica', 'denominatore', 'dominio', 'mcdmcm'];

const GEN = {
  riconosci: genRiconosci,
  ruffini: genRuffini,
  catena: genCatena,
  'mcdmcm-vista': genVista,
  mcdmcm: genCompleto,
  semplifica: genSemplifica,
  denominatore: (rng, fa, o) => genDenominatore(rng, fa, o, 'somma'),
  disequazione: (rng, fa, o) => genDenominatore(rng, fa, o, 'disequazione'),
  dominio: genDominio,
  'ce-equazione': genCeEquazione,
};
export const TIPI_PER_LIVELLO = {
  0: ['riconosci'], 1: ['ruffini'], 2: ['catena'], 3: ['mcdmcm-vista'], 4: ['mcdmcm'],
  5: ['semplifica', 'denominatore', 'dominio', 'ce-equazione', 'disequazione'], 6: ['misto'], 7: ['estremo'],
};

/* ======================================================================
   Completamento: testo, misura della difficoltà, hash, chiave di isomorfismo
   ====================================================================== */
function permutazioni(a) { if (a.length <= 1) return [a]; return a.flatMap((x, i) => permutazioni([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])); }
function canone(b, tipo, mappa = {}) {
  const parti = b.oggetti.map((o) => (o.F ? canonFmostrata(rinominaF(o.F, mappa)) : canonP(rinomina(o.poly, mappa))));
  return `${tipo}|${b.chiaveExtra || ''}|${(b.insieme ? [...parti].sort() : parti).join('#')}`;
}
export function cyrb(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}
/** Misura le componenti di difficoltà di un esercizio (vedi difficolta.json) */
export function difficolta(es) {
  const coefs = es.oggetti.map((o) => (o.F ? Math.max(Math.abs(o.F.k), ...o.F.f.map((x) => coefMax(x.p))) : coefMax(o.poly)));
  const Fs = es.fattorizzazioni.map(normalizzaF);
  let radiceMax = 0;
  for (const F of Fs) for (const { p } of F.f) if (grado(p) === 1 && !eMonomio(p)) for (const t of termini(p).slice(1)) radiceMax = Math.max(radiceMax, Math.abs(t.c));
  const distinti = new Set(Fs.flatMap((F) => F.f.map((x) => canonP(x.p))));
  const passi = es.passaggi.filter((p) => p.F || p.tex);
  const interm = [...(es.intermedi || []), ...passi.flatMap((p) => (p.F ? normalizzaF(p.F).f.flatMap((x) => [...x.p.values()].map((t) => t.c)) : []))];
  return {
    coefMax: Math.max(...coefs),
    radiceMax,
    posRadice: es.ruffini ? es.ruffini.pos : 0,
    intermedioMax: interm.length ? Math.max(...interm.map(Math.abs)) : 0,
    passaggi: es.passiTecnici ?? (es.tipo === 'ruffini' ? 1 : es.passaggi.filter((p) => p.F).length),
    fattori: distinti.size,
    polinomi: es.oggetti.length,
  };
}
function completa(b, tipo, livello, fase) {
  const testi = b.oggetti.map((o) => (o.F ? texF(o.F) : texP(o.poly, o.ordine)));
  const es = {
    ...b, tipo, livello, fase,
    testi,
    testo: b.testo ? b.testo(testi) : testi.length === 1 ? testi[0] : testi.join(',\\qquad '),
  };
  const polys = b.oggetti.map((o) => (o.F ? espandiF(o.F) : o.poly));
  const cubi = contieneCubi(polys, es.fattorizzazioni);
  if (livello === 7 ? !cubi : cubi) return null;
  if (!es.opzioni || ('opzioniRadice' in es && !es.opzioniRadice)) return null;
  es.difficolta = difficolta(es);
  const c = canone(b, tipo);
  es.canone = c;
  es.hash = cyrb(c).toString(36);
  const ls = [...new Set(polys.flatMap(lettereDi))].sort();
  const segnaposto = ['A', 'B', 'C', 'D'];
  es.chiave = cyrb(permutazioni(ls).map((perm) => canone(b, tipo, Object.fromEntries(perm.map((l, i) => [l, segnaposto[i]])))).sort()[0]).toString(36);
  return es;
}

/**
 * Genera un esercizio. tipo può essere null (si sceglie tra quelli del livello).
 * rng: generatore con seme di rng.js (createRng). opz: { tecnica } per forzare il livello 0 (anteprime, spiegazioni).
 */
export function genera(tipo, livello, fase, rng, opz = {}) {
  const fa = fascia(livello, fase);
  const scelto = tipo || rng.pick(TIPI_PER_LIVELLO[livello]);
  // tipo e tecnica si scelgono una volta sola: così i casi con più scarti non diventano più rari
  let t = scelto;
  const o = { ...opz };
  if (scelto === 'misto') t = rng.pick(MISTO);
  if (scelto === 'estremo') { t = rng.pick(ESTREMO); o.cubi = true; }
  if (t === 'riconosci' && !o.tecnica) o.tecnica = rng.pick(Object.keys(TECNICHE));
  for (let i = 0; i < 6000; i++) {
    const b = GEN[t](rng, fa, o);
    if (!b) continue;
    const es = completa(b, t, livello, fase);
    if (es && nellaFascia(es.difficolta, fa)) return es;
  }
  throw new Error(`polygen: nessun esercizio «${scelto}» nella fascia ${livello}.${fase}`);
}

/* ======================================================================
   Anti-ripetizione: nessun duplicato nella partita, nessun isomorfo a meno di 5 esercizi,
   e gli ultimi 500 esercizi visti sul dispositivo non tornano (localStorage, se c'è).
   ====================================================================== */
export const CHIAVE_VISTI = 'orfini_polygen_visti_v1';
export class Storia {
  constructor({ storage = (() => { try { return globalThis.localStorage; } catch { return null; } })(), max = 500, distanza = 5 } = {}) {
    this.storage = storage; this.max = max; this.distanza = distanza;
    this.partita = new Set(); this.ultime = [];
    let v = [];
    try { v = JSON.parse(this.storage?.getItem(CHIAVE_VISTI) || '[]'); } catch { v = []; }
    this.visti = Array.isArray(v) ? v.slice(-max) : [];
    this.insiemeVisti = new Set(this.visti);
  }
  accetta(es, rilassa = false) {
    if (this.partita.has(es.hash)) return false;
    if (this.ultime.includes(es.chiave)) return false;
    return rilassa || !this.insiemeVisti.has(es.hash);
  }
  registra(es) {
    this.partita.add(es.hash);
    this.ultime.push(es.chiave);
    if (this.ultime.length > this.distanza - 1) this.ultime.shift();
    this.visti.push(es.hash);
    if (this.visti.length > this.max) this.visti.splice(0, this.visti.length - this.max);
    this.insiemeVisti = new Set(this.visti);
    try { this.storage?.setItem(CHIAVE_VISTI, JSON.stringify(this.visti)); } catch { /* memoria piena o disattivata: si va avanti */ }
  }
}
export function generaNuovo(tipo, livello, fase, rng, storia, opz = {}) {
  for (let i = 0; i < 300; i++) {
    const es = genera(tipo, livello, fase, rng, opz);
    if (storia.accetta(es, i >= 150)) { storia.registra(es); return es; }
  }
  throw new Error('polygen: impossibile trovare un esercizio nuovo');
}
export const nuovoSeme = () => newSeed();
export const rngDaSeme = (seme) => createRng(seme);

/* ======================================================================
   Lettura delle risposte scritte: prodotti di fattori, solo interi
   ====================================================================== */
class ErroreLettura extends Error {}
export function leggi(src) {
  const s = String(src).replace(/[−–—]/g, '-').replace(/[·×⋅]/g, '*').replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4')
    .replace(/[[{]/g, '(').replace(/[\]}]/g, ')').replace(/\s+/g, '');
  if (!s) throw new ErroreLettura('Scrivi la risposta.');
  const tk = [];
  for (let i = 0; i < s.length;) {
    const ch = s[i];
    if (/\d/.test(ch)) { let j = i; while (j < s.length && /\d/.test(s[j])) j++; tk.push({ t: 'n', v: parseInt(s.slice(i, j), 10) }); i = j; continue; }
    if (/[a-zA-Z]/.test(ch)) tk.push({ t: 'l', v: ch.toLowerCase() });
    else if ('+-*^()'.includes(ch)) tk.push({ t: ch });
    else if ('/:'.includes(ch)) throw new ErroreLettura('Qui la risposta è un prodotto di fattori: niente divisioni.');
    else if (',.'.includes(ch)) throw new ErroreLettura('Qui servono solo numeri interi.');
    else throw new ErroreLettura(`Non riconosco il simbolo «${ch}».`);
    i++;
  }
  let i = 0;
  const peek = () => tk[i], next = () => tk[i++];
  function espr() {
    const terms = [];
    // segni consecutivi come «+ -10» o «- -3»: si combinano, come sul quaderno
    const segni = () => { let sg = 1; while (peek() && (peek().t === '+' || peek().t === '-')) if (next().t === '-') sg = -sg; return sg; };
    terms.push({ segno: segni(), ...termine() });
    while (peek() && (peek().t === '+' || peek().t === '-')) { const sg = segni(); terms.push({ segno: sg, ...termine() }); }
    let p = new Map();
    for (const t of terms) p = somma(p, scala(t.p, t.segno));
    return { p, terms };
  }
  function termine() {
    const fs = [fattore()];
    while (peek() && (peek().t === '*' || peek().t === 'l' || peek().t === '(')) { if (peek().t === '*') next(); fs.push(fattore()); }
    return { p: prodotto(...fs.map((f) => potenza(f.p, f.e))), fs };
  }
  function fattore() {
    const b = base();
    let e = 1;
    if (peek()?.t === '^') { next(); const t = next(); if (!t || t.t !== 'n') throw new ErroreLettura('Dopo ^ serve un esponente intero.'); e = t.v; }
    return { ...b, e };
  }
  function base() {
    const t = next();
    if (!t) throw new ErroreLettura('Manca un pezzo alla fine.');
    if (t.t === 'n') return { p: cost(t.v), tipo: 'num' };
    if (t.t === 'l') return { p: lett(t.v), tipo: 'lettera' };
    if (t.t === '(') {
      const r = espr();
      if (next()?.t !== ')') throw new ErroreLettura('Manca una parentesi chiusa.');
      return { p: r.p, tipo: 'par', interno: r };
    }
    throw new ErroreLettura('C\'è un segno fuori posto.');
  }
  const r = espr();
  if (i < tk.length) throw new ErroreLettura('Non riesco a leggere tutta la risposta: controlla le parentesi.');
  const piatti = (fs, esp = 1) => fs.flatMap((f) => (f.tipo === 'par' && f.interno.terms.length === 1
    ? [...(f.interno.terms[0].segno < 0 ? [{ p: cost(-1), e: f.e * esp, tipo: 'num' }] : []), ...piatti(f.interno.terms[0].fs, f.e * esp)]
    : [{ p: f.p, e: f.e * esp, tipo: f.tipo }]));
  let fattori = null;
  if (r.terms.length === 1) {
    fattori = piatti(r.terms[0].fs);
    if (r.terms[0].segno < 0) fattori.unshift({ p: cost(-1), e: 1, tipo: 'num' });
  }
  return { p: r.p, fattori };
}
const testoFattori = (fattori) => fattori.map((f) => `(${testoP(f.p)})^${f.e}`).join('*');
function nerdamerUguale(nerdamer, a, b, segno = 1) {
  try { return String(nerdamer(`expand((${a})-(${segno})*(${b}))`).toString()) === '0'; } catch { return false; }
}

/** Controlla una scomposizione scritta: equivalente al polinomio, prodotto, completa */
export function verificaScomposizione(testo, es, { nerdamer = null } = {}) {
  const Fsol = normalizzaF(es.soluzione.F), P = espandiF(Fsol);
  let r;
  try { r = leggi(testo); } catch (e) { if (e instanceof ErroreLettura) return { ok: false, codice: 'lettura', messaggio: e.message }; throw e; }
  const scritto = r.fattori ? testoFattori(r.fattori) : testoP(r.p);
  const equiv = nerdamer ? nerdamerUguale(nerdamer, scritto, testoP(P)) : uguali(r.p, P);
  if (!equiv) {
    if (nerdamer ? nerdamerUguale(nerdamer, scritto, testoP(P), -1) : uguali(r.p, opposto(P))) return { ok: false, codice: 'E1', messaggio: `Rimoltiplicando viene il polinomio con il segno cambiato. ${ERRORI.E1.feedback}` };
    return { ok: false, codice: 'diverso', messaggio: 'Rimoltiplicando i fattori non torna il polinomio di partenza.' };
  }
  const nonCost = (r.fattori || []).filter((f) => lettereDi(f.p).length);
  if (!r.fattori || nonCost.length === 0 || (nonCost.length === 1 && nonCost[0].e === 1 && !eMonomio(nonCost[0].p) && r.fattori.length === 1)) {
    return { ok: false, codice: 'forma', messaggio: 'Il valore è giusto, ma va scritto come prodotto di fattori.' };
  }
  for (const f of nonCost) {
    const c = contenuto(f.p);
    if (c > 1 && !eMonomio(f.p)) return { ok: false, codice: 'E4', messaggio: `Nel fattore $(${texP(f.p)})$ puoi raccogliere ancora $${c}$.` };
  }
  const Fr = normalizzaF({ k: 1, f: nonCost.map((f) => fx(f.p, f.e)) });
  const conta = (F) => F.f.reduce((s, x) => s + x.e, 0);
  if (conta(Fr) < conta(Fsol)) {
    const da = Fr.f.find((x) => !Fsol.f.some((y) => canonP(y.p) === canonP(x.p)));
    return { ok: false, codice: 'E4', messaggio: da ? `Il fattore $(${texP(da.p)})$ si scompone ancora.` : ERRORI.E4.feedback };
  }
  return { ok: true, codice: null, messaggio: 'Scomposizione completa.' };
}
/** Controlla un polinomio scritto (MCD, mcm, denominatore comune): giusto a meno del segno */
export function verificaPolinomio(testo, es, { nerdamer = null } = {}) {
  const atteso = espandiF(es.soluzione.F);
  let r;
  try { r = leggi(testo); } catch (e) { if (e instanceof ErroreLettura) return { ok: false, codice: 'lettura', messaggio: e.message }; throw e; }
  const scritto = r.fattori ? testoFattori(r.fattori) : testoP(r.p);
  const uguale = (q) => (nerdamer ? nerdamerUguale(nerdamer, scritto, testoP(q)) || nerdamerUguale(nerdamer, scritto, testoP(q), -1) : uguali(r.p, q) || uguali(r.p, opposto(q)));
  if (uguale(atteso)) return { ok: true, codice: null, messaggio: 'Giusto.' };
  for (const o of es.opzioni || []) if (!o.corretta && o.F && uguale(espandiF(o.F))) return { ok: false, codice: o.codice, messaggio: o.msg };
  return { ok: false, codice: 'diverso', messaggio: 'Non è il risultato giusto: rifai il confronto fattore per fattore.' };
}
export function verificaScelta(es, indice, elenco = 'opzioni') {
  const o = es[elenco]?.[indice];
  if (!o) return { ok: false, codice: 'lettura', messaggio: 'Scegli una risposta.' };
  return o.corretta ? { ok: true, codice: null, messaggio: 'Giusto.' } : { ok: false, codice: o.codice, messaggio: o.msg || (o.codice ? ERRORI[o.codice].feedback : '') };
}

/*
  ESERCIZIO restituito da genera():
  {
    tipo, livello, fase,
    consegna     testo HTML con formule fra $…$ (KaTeX locale, auto-render)
    testo        TeX del polinomio (o dei polinomi, della frazione, dell'equazione) da mostrare
    testi        TeX di ciascun polinomio mostrato
    soluzione    { F (fattorizzazione), tex, … }: radice e quoziente (Ruffini), quale (MCD/mcm), N, D, ce (frazioni),
                 complementari (denominatore comune), scomposizioni (MCD/mcm completo), tecnica (livello 0)
    passaggi     [{ tecnica, F?, tex?, nota }]: i passaggi della soluzione, nell'ordine
    ruffini      { coeffs, candidati, radice, pos, tabella, lettera, polinomio } quando serve Ruffini
    opzioni      4 risposte { tex, corretta, codice, msg } per la scelta multipla (distrattori dal catalogo ERRORI)
    opzioniRadice  (Ruffini) 4 radici candidate
    difficolta   componenti misurate (vedi difficolta.json)
    hash         impronta della forma canonica (stesso esercizio → stesso hash)
    chiave       impronta a meno del nome delle lettere (esercizi isomorfi → stessa chiave)
  }
*/
