// Test di polygen.js (generatore condiviso di Arcade «Scomposizioni II», Quest e spiegazioni).
// Per ogni livello e fase genera POLYGEN_N esercizi (predefinito 10 000), ciascuno con un seme diverso, e controlla:
//   A. difficoltà sempre nella fascia di difficolta.json;
//   B. soluzione giusta, intera e non ambigua (fattori irriducibili, una sola radice intera, una sola opzione giusta,
//      ogni distrattore davvero sbagliato); un campione è ricontrollato con nerdamer (divisione con resto);
//   C. somma e differenza di cubi solo nel livello 7 («Estremo»), e lì sempre;
//   D. spazio degli esercizi distinti ≥ 100 000, stimato dalle collisioni: N(N−1) / (2 · coppie uguali);
//   E. anti-ripetizione: niente doppioni nella partita, niente isomorfi a meno di 5, ultimi 500 non ripetuti;
//   F. lettura e controllo delle risposte scritte (con e senza nerdamer).
// node tests/polygen.test.mjs [--report]   → con --report scrive tools/report_polygen.md
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import katex from 'katex';
import * as G from '../js/engine/polygen.js';
import { createRng } from '../js/engine/rng.js';

const require = createRequire(import.meta.url);
const nerdamer = require('nerdamer/all.js');
await G.caricaFasce();
const N = +process.env.POLYGEN_N || 10000;
const CAMPIONE = +process.env.POLYGEN_NERD || 120;
const REPORT = process.argv.includes('--report');
const SPAZIO_MIN = 1e5;

const plainF = (F) => [String(F.k), ...F.f.map(({ p, e }) => `(${G.testoP(p)})^${e}`)].join('*');
const tuttiInteri = (p) => [...p.values()].every(({ c }) => Number.isInteger(c));
const polysDi = (es) => es.oggetti.map((o) => (o.F ? G.espandiF(o.F) : o.poly));
const radiciIntere = (p, l) => { const r = []; for (let v = -40; v <= 40; v++) if (G.valuta(p, { [l]: v }) === 0) r.push(v); return r; };
/** Divisibilità esatta fra polinomi (sui razionali), con l'algoritmo di divisione multivariata: indipendente da MCD e mcm
    di polygen. Con un solo divisore il resto è zero se e solo se la divisione è esatta (ordine graduato, monomiale). */
function divisibile(f, g) {
  const lg = G.termini(g)[0];
  let r = new Map([...f].map(([k, t]) => [k, { c: t.c, m: { ...t.m } }]));
  for (let giri = 0; giri < 500; giri++) {
    const vivi = [...r.values()].filter((t) => Math.abs(t.c) > 1e-9);
    if (!vivi.length) return true;
    const lt = G.termini(new Map(vivi.map((t, i) => [String(i), t])))[0];
    const m = {};
    for (const l of new Set([...Object.keys(lt.m), ...Object.keys(lg.m)])) { const e = (lt.m[l] || 0) - (lg.m[l] || 0); if (e < 0) return false; if (e) m[l] = e; }
    const q = G.prodotto(G.poli([[1, m]]), g);
    const fattore = lt.c / lg.c;
    const nuovo = new Map();
    for (const t of vivi) { const k = JSON.stringify(Object.entries(t.m).sort()); nuovo.set(k, { c: t.c, m: t.m }); }
    for (const t of q.values()) { const k = JSON.stringify(Object.entries(t.m).sort()); const v = nuovo.get(k) || { c: 0, m: t.m }; v.c -= fattore * t.c; nuovo.set(k, v); }
    r = nuovo;
  }
  throw new Error('divisione troppo lunga');
}

/** Il fattore di secondo grado è il "compagno" di un cubo, come x² + 2x + 4 accanto a x − 2? (formulazione indipendente) */
function cuboIndipendente(es) {
  for (const p of polysDi(es)) {
    const ts = G.termini(p);
    if (ts.length === 2) {
      const c = G.contenuto(p), cubo = (v) => Math.round(Math.cbrt(Math.abs(v))) ** 3 === Math.abs(v);
      const ls = G.lettereDi(p), min = Object.fromEntries(ls.map((l) => [l, Math.min(...ts.map((t) => t.m[l] || 0))]));
      const resto = ts.map((t) => Object.fromEntries(ls.map((l) => [l, (t.m[l] || 0) - min[l]])));
      if (ts.every((t) => cubo(t.c / c)) && resto.every((m) => Object.values(m).every((e) => e % 3 === 0)) && resto.some((m) => Object.values(m).some((e) => e > 0))) return true;
    }
  }
  for (const F of es.fattorizzazioni) {
    const f = G.normalizzaF(F).f.map((x) => x.p);
    for (const a of f) for (const b of f) {
      const la = G.lettereDi(a);
      if (la.length !== 1 || G.grado(a) !== 1 || G.grado(b) !== 2 || G.lettereDi(b).join() !== la.join()) continue;
      const [ca, cb] = [G.coeffU(a, la[0]), G.coeffU(b, la[0])];
      if (ca[0] === 1 && cb[0] === 1 && cb[1] === -ca[1] && cb[2] === ca[1] * ca[1]) return true; // (l − r) con l² + rl + r²
    }
  }
  return false;
}

/** Controlli di correttezza di un esercizio: restituisce l'elenco dei problemi trovati */
function controlla(es, conNerdamer) {
  const err = [];
  const no = (m) => err.push(`${es.tipo} ${es.testo}: ${m}`);
  const fa = G.fascia(es.livello, es.fase);
  if (!G.nellaFascia(es.difficolta, fa)) no(`fuori fascia ${JSON.stringify(es.difficolta)}`);
  if (JSON.stringify(G.difficolta(es)) !== JSON.stringify(es.difficolta)) no('difficoltà non riproducibile');
  const polys = polysDi(es);
  if (!polys.every(tuttiInteri)) no('coefficienti non interi');
  const cubi = cuboIndipendente(es);
  if (es.livello === 7 && !cubi) no('livello Estremo senza cubi');
  if (es.livello !== 7 && cubi) no('somma o differenza di cubi fuori dal livello Estremo');
  // ogni formula esiste e KaTeX la disegna (criterio del sito: formule sempre disegnate)
  const formule = [es.testo, es.soluzione.tex, ...(es.opzioni || []).map((o) => o.tex), ...es.passaggi.map((p) => p.tex).filter((x) => x !== undefined)];
  for (const t of formule) {
    if (typeof t !== 'string' || /undefined|NaN|null/.test(t)) { no(`formula mancante: ${t}`); continue; }
    if (es.tipo === 'riconosci' && t === es.soluzione.tex) continue; // nome della tecnica, non una formula
    if (conNerdamer) try { katex.renderToString(t, { throwOnError: true }); } catch (e) { no(`KaTeX: ${t} (${e.message})`); }
  }
  for (const o of es.opzioni || []) if (o.codice && !o.msg) no(`distrattore ${o.tex} senza spiegazione`);
  // opzioni: quattro, una sola giusta
  if (!es.opzioni || es.opzioni.length !== 4) no('servono 4 opzioni');
  else if (es.opzioni.filter((o) => o.corretta).length !== 1) no('le opzioni giuste non sono una');
  const sol = es.soluzione;
  const P = polys[0];
  switch (es.tipo) {
    case 'riconosci': {
      if (!G.uguali(G.espandiF(sol.F), P)) no('la fattorizzazione non torna');
      const comune = G.contenuto(P) > 1 || G.lettereDi(P).some((l) => [...P.values()].every((t) => t.m[l]));
      if ((sol.tecnica === 'totale') !== comune) no('tecnica ambigua: fattore comune');
      if (sol.tecnica === 'differenza' && (P.size !== 2 || G.termini(P).filter((t) => t.c < 0).length !== 1)) no('non è una differenza');
      if (['quadrato', 'trinomio'].includes(sol.tecnica) && P.size !== 3) no('non è un trinomio');
      if (sol.tecnica === 'parziale' && P.size !== 4) no('il raccoglimento parziale vuole 4 termini');
      if (sol.tecnica === 'trinomio') { const [a, b] = G.normalizzaF(sol.F).f; if (a && b && G.uguali(a.p, b.p)) no('trinomio che è un quadrato'); }
      break;
    }
    case 'ruffini': case 'catena': {
      if (!G.uguali(G.espandiF(sol.F), P)) no('la scomposizione non torna');
      for (const { p } of G.normalizzaF(sol.F).f) if (G.irriducibile(p) !== true) no(`fattore non irriducibile ${G.texP(p)}`);
      if (es.tipo === 'ruffini') {
        const l = G.lettereDi(P)[0], r = radiciIntere(P, l);
        if (r.length !== 1 || r[0] !== sol.radice) no(`radici intere ${r}`);
        if (es.opzioniRadice.filter((o) => G.valuta(P, { [l]: o.valore }) === 0).length !== 1) no('opzioni della radice ambigue');
      }
      if (es.ruffini) {
        const { tabella: t, radice } = es.ruffini;
        if (t.resto !== 0 || !Number.isInteger(radice)) no('Ruffini: resto non nullo o radice non intera');
      }
      for (const o of es.opzioni || []) {
        const v = G.verificaScomposizione(plainF(o.F), es);
        if (v.ok !== !!o.corretta) no(`opzione ${o.tex}: ${o.corretta ? 'giusta respinta' : 'sbagliata accettata'}`);
        if (conNerdamer && G.verificaScomposizione(plainF(o.F), es, { nerdamer }).ok !== !!o.corretta) no(`nerdamer non concorda su ${o.tex}`);
      }
      if (conNerdamer) {
        const n = nerdamer(`expand((${plainF(sol.F)})-(${G.testoP(P)}))`).toString();
        if (n !== '0') no('nerdamer: la scomposizione non torna');
      }
      break;
    }
    case 'mcdmcm-vista': case 'mcdmcm': case 'denominatore': case 'disequazione': {
      const quale = sol.quale || 'mcm';
      const Fs = es.fattorizzazioni;
      const ks = Fs.map((F) => Math.abs(G.normalizzaF(F).k));
      const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => (a * b) / gcd(a, b);
      const kAtteso = quale === 'MCD' ? ks.reduce(gcd) : ks.reduce(lcm);
      if (Math.abs(G.normalizzaF(sol.F).k) !== kAtteso) no(`coefficiente del ${quale}`);
      for (const o of es.opzioni || []) if (G.verificaPolinomio(plainF(o.F), es).ok !== !!o.corretta) no(`opzione ${o.tex} mal classificata`);
      if (conNerdamer) {
        const parte = (F) => G.espandiF({ k: 1, f: G.normalizzaF(F).f });
        const M = parte(sol.F), Ps = Fs.map(parte);
        const fattori = G.normalizzaF(sol.F).f;
        if (quale === 'MCD') {
          if (!Ps.every((p) => divisibile(p, M))) no('il MCD non divide tutti');
          const tutti = [...new Map(Fs.flatMap((F) => G.normalizzaF(F).f).map((x) => [G.canonP(x.p), x.p])).values()];
          for (const q of tutti) if (Ps.every((p) => divisibile(p, G.prodotto(M, q)))) no(`il MCD non è il massimo (${G.texP(q)})`);
        } else {
          if (!Ps.every((p) => divisibile(M, p))) no('il mcm non è multiplo di tutti');
          for (const x of fattori) {
            const meno = G.espandiF({ k: 1, f: fattori.map((z) => (z === x ? G.fx(z.p, z.e - 1) : z)) });
            if (Ps.every((p) => divisibile(meno, p))) no(`il mcm non è il minimo (${G.texP(x.p)})`);
          }
        }
      }
      if (sol.complementari) for (let i = 0; i < 2; i++) {
        if (!G.uguali(G.espandiF({ k: Fs[i].k * sol.complementari[i].F.k, f: [...Fs[i].f, ...sol.complementari[i].F.f] }), G.espandiF(sol.F))) no('fattore complementare sbagliato');
      }
      break;
    }
    case 'semplifica': {
      const [N, D] = polys, l = sol.lettera;
      const equivale = (o) => G.uguali(G.prodotto(G.espandiF(o.N), D), G.prodotto(N, G.espandiF(o.D)));
      const ridotta = (o) => G.mcdF([o.N, o.D]).f.length === 0 && G.mcdF([o.N, o.D]).k === 1;
      const ceGiuste = radiciIntere(D, l);
      if (ceGiuste.join() !== sol.ce.join()) no(`C.E. ${sol.ce} invece di ${ceGiuste}`);
      if (!equivale(sol) || !ridotta(sol)) no('semplificazione sbagliata');
      for (const o of es.opzioni || []) if (!o.corretta && equivale(o) && ridotta(o) && o.ce.join() === ceGiuste.join()) no(`distrattore giusto: ${o.tex}`);
      break;
    }
    case 'dominio': case 'ce-equazione': {
      const l = sol.lettera, D = es.tipo === 'dominio' ? polys[1] : G.prodotto(polys[0], polys[1]);
      const r = radiciIntere(D, l);
      if (r.join() !== sol.ce.join()) no(`C.E. ${sol.ce} invece di ${r}`);
      for (const o of es.opzioni || []) if (!o.corretta && o.ce.join() === r.join()) no('distrattore giusto');
      break;
    }
    default: no('tipo sconosciuto');
  }
  return err;
}

/* ---------------- A–D: generazione massiva ---------------- */
const righe = [];
const problemi = [];
const configurazioni = [];
for (let lv = 0; lv <= 5; lv++) for (let f = 1; f <= 3; f++) configurazioni.push({ lv, f, tipo: null });
configurazioni.push({ lv: 6, f: 3, tipo: null }, { lv: 7, f: 3, tipo: null });
for (let f = 1; f <= 3; f++) for (const t of G.TIPI_PER_LIVELLO[5]) configurazioni.push({ lv: 5, f, tipo: t, dettaglio: true });

for (const [ci, { lv, f, tipo, dettaglio }] of configurazioni.entries()) {
  const conta = new Map(), tipi = new Map();
  let errori = 0;
  const t0 = performance.now();
  const n = dettaglio ? Math.min(N, 5000) : N;
  for (let i = 0; i < n; i++) {
    const es = G.genera(tipo, lv, f, createRng(ci * 1e7 + i + 1));
    conta.set(es.hash, (conta.get(es.hash) || 0) + 1);
    tipi.set(es.tipo, (tipi.get(es.tipo) || 0) + 1);
    const e = controlla(es, !dettaglio && i < CAMPIONE);
    if (e.length) { errori++; if (problemi.length < 30) problemi.push(...e.slice(0, 2)); }
  }
  const ms = (performance.now() - t0) / n;
  let coppie = 0;
  for (const c of conta.values()) coppie += (c * (c - 1)) / 2;
  const stima = coppie ? (n * (n - 1)) / (2 * coppie) : Infinity;
  righe.push({ lv, f, tipo: tipo || [...tipi.keys()].join(', '), n, distinti: conta.size, coppie, stima, errori, ms, dettaglio });
  process.stderr.write(`liv ${lv} fase ${f} ${tipo || ''}: ${conta.size}/${n} distinti, stima ${Number.isFinite(stima) ? Math.round(stima).toLocaleString('it') : '∞'}, errori ${errori}, ${ms.toFixed(2)} ms\n`);
}

if (problemi.length) console.error(problemi.join('\n'));

/* ---------------- E: anti-ripetizione ---------------- */
function memoria() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; }
const antiRip = [];
for (const [lv, f] of [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 3], [7, 3]]) {
  const storage = memoria();
  const rng = createRng(4242 + lv);
  let doppioni = 0, isomorfiVicini = 0, ritorni = 0, totale = 0;
  for (let partita = 0; partita < 40; partita++) {
    const storia = new G.Storia({ storage });
    const hash = [], chiavi = [];
    for (let i = 0; i < 25; i++) {
      const finestra = new Set(JSON.parse(storage.getItem(G.CHIAVE_VISTI) || '[]')); // gli ultimi 500, in quel momento
      const es = G.generaNuovo(null, lv, f, rng, storia);
      if (hash.includes(es.hash)) doppioni++;
      if (chiavi.slice(-4).includes(es.chiave)) isomorfiVicini++;
      if (finestra.has(es.hash)) ritorni++;
      hash.push(es.hash); chiavi.push(es.chiave); totale++;
    }
  }
  const visti = JSON.parse(storage.getItem(G.CHIAVE_VISTI));
  antiRip.push({ lv, f, totale, doppioni, isomorfiVicini, ritorni, memoria: visti.length });
  assert.equal(doppioni, 0, `doppioni nella partita (livello ${lv})`);
  assert.equal(isomorfiVicini, 0, `isomorfi a meno di 5 esercizi (livello ${lv})`);
  assert.equal(ritorni, 0, `esercizi già visti negli ultimi 500 (livello ${lv})`);
  assert.equal(visti.length, 500, 'la memoria tiene gli ultimi 500');
}
// localStorage assente o pieno: si gioca lo stesso
{
  const rotto = { getItem() { throw new Error('vietato'); }, setItem() { throw new Error('pieno'); } };
  for (const storage of [null, rotto]) {
    const s = new G.Storia({ storage }), rng = createRng(7);
    for (let i = 0; i < 20; i++) G.generaNuovo(null, 1, 1, rng, s);
    assert.equal(s.partita.size, 20);
  }
}
// isomorfi: stesse scelte con le lettere scambiate → stessa chiave, hash diverso
{
  const originali = [...G.LETTERE];
  let provati = 0;
  for (const [lv, f] of [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2]]) for (let s = 1; s <= 40; s++) {
    const a = G.genera(null, lv, f, createRng(s));
    G.LETTERE.splice(0, 8, 'p', 'q', 'r', 's', 'u', 'v', 'w', 'k');
    const b = G.genera(null, lv, f, createRng(s));
    G.LETTERE.splice(0, 8, ...originali);
    assert.equal(a.chiave, b.chiave, `isomorfi con chiave diversa: ${a.testo} / ${b.testo}`);
    assert.notEqual(a.hash, b.hash);
    provati++;
  }
  assert.ok(provati >= 200);
}
// stesso seme → stesso esercizio (riproducibilità per il docente)
for (let lv = 0; lv <= 5; lv++) assert.equal(G.genera(null, lv, 2, createRng(99)).hash, G.genera(null, lv, 2, createRng(99)).hash);

/* ---------------- F: risposte scritte ---------------- */
{
  const x = G.lett('x'), bin = (r) => G.somma(x, G.cost(-r));
  const es = { soluzione: { F: { k: 2, f: [G.fx(x), G.fx(bin(3)), G.fx(bin(-3))] } } };
  const casi = [
    ['2x(x-3)(x+3)', true, null], ['2x(x+3)(x-3)', true, null], ['-2x(3-x)(x+3)', true, null], ['2·x·(x − 3)·(x + 3)', true, null],
    ['(2x)(x-3)(x+3)', true, null], ['x(2x-6)(x+3)', false, 'E4'], ['2x(x^2-9)', false, 'E4'], ['2x(x²-9)', false, 'E4'],
    ['2x^3-18x', false, 'forma'], ['2x(x-3)(x-3)', false, 'diverso'], ['-2x(x-3)(x+3)', false, 'E1'], ['2x(x-3)(x+3', false, 'lettura'],
    ['2x(x-3)/(x+3)', false, 'lettura'], ['', false, 'lettura'],
  ];
  for (const nd of [null, nerdamer]) for (const [t, ok, codice] of casi) {
    const v = G.verificaScomposizione(t, es, { nerdamer: nd });
    assert.equal(v.ok, ok, `«${t}» ${nd ? 'con' : 'senza'} nerdamer: ${v.messaggio}`);
    if (codice) assert.equal(v.codice, codice, `«${t}»: ${v.codice}`);
  }
  // Ruffini con un fattore di secondo grado irriducibile, scritto in vari modi
  const es2 = { soluzione: { F: { k: 1, f: [G.fx(bin(2)), G.fx(G.poli([[1, { x: 2 }], [1, { x: 1 }], [5, {}]]))] } } };
  for (const t of ['(x-2)(x^2+x+5)', '(x^2+x+5)(x-2)', '-(2-x)(x²+x+5)', '(x−2)·(x² + x + 5)']) assert.ok(G.verificaScomposizione(t, es2, { nerdamer }).ok, t);
  // MCD scritto: giusto a meno del segno, distrattori riconosciuti
  const es3 = G.genera('mcdmcm-vista', 3, 2, createRng(5));
  assert.ok(G.verificaPolinomio(plainF(es3.soluzione.F), es3, { nerdamer }).ok);
  assert.ok(G.verificaPolinomio(`-(${plainF(es3.soluzione.F)})`, es3).ok);
  const sbagliata = es3.opzioni.find((o) => !o.corretta);
  const v3 = G.verificaPolinomio(plainF(sbagliata.F), es3);
  assert.equal(v3.ok, false);
  assert.equal(v3.codice, sbagliata.codice);
}

/* ---------------- esito e report ---------------- */
const fmt = (v) => (Number.isFinite(v) ? Math.round(v).toLocaleString('it') : 'oltre ' + Math.round((N * N) / 2).toLocaleString('it'));
const principali = righe.filter((r) => !r.dettaglio);
const insufficienti = principali.filter((r) => r.stima < SPAZIO_MIN);
const lenti = righe.filter((r) => r.ms > 5);
if (REPORT) {
  const tab = (rs) => rs.map((r) => `| ${r.lv} | ${r.f} | ${r.tipo} | ${r.n.toLocaleString('it')} | ${r.distinti.toLocaleString('it')} | ${r.coppie} | ${fmt(r.stima)} | ${r.errori} | ${r.ms.toFixed(2)} |`).join('\n');
  const testa = '| Livello | Fase | Tipi | Esercizi | Distinti | Coppie uguali | Spazio stimato | Con errori | ms/esercizio |\n|---|---|---|---|---|---|---|---|---|';
  const md = `# Report di polygen.js

Generato da \`cd allenamento && node tests/polygen.test.mjs --report\` (non modificare a mano).
Ogni esercizio ha un seme diverso; i primi ${CAMPIONE} di ogni livello e fase sono ricontrollati anche con nerdamer.

**Spazio stimato** = N(N−1) / (2 · coppie di esercizi uguali): è il numero di esercizi «equiprobabili» che darebbe
le stesse collisioni. Requisito: almeno ${SPAZIO_MIN.toLocaleString('it')} per ogni livello e fase.
Con nessuna collisione si può dire solo che lo spazio supera N²/2.

## Livelli e fasi

${testa}
${tab(principali)}

## Livello 5, tipo per tipo (${Math.min(N, 5000).toLocaleString('it')} esercizi ciascuno, solo informativo)

${testa}
${tab(righe.filter((r) => r.dettaglio))}

## Anti-ripetizione (40 partite da 25 esercizi, memoria condivisa)

| Livello | Fase | Esercizi | Doppioni nella partita | Isomorfi a meno di 5 | Tornati dagli ultimi 500 | Memoria |
|---|---|---|---|---|---|---|
${antiRip.map((r) => `| ${r.lv} | ${r.f} | ${r.totale} | ${r.doppioni} | ${r.isomorfiVicini} | ${r.ritorni} | ${r.memoria} |`).join('\n')}

## Criteri

- Spazio ≥ 100 000 in ogni livello e fase: ${insufficienti.length ? 'NO (' + insufficienti.map((r) => `${r.lv}.${r.f}`).join(', ') + ')' : 'sì'}.
- Difficoltà sempre nella fascia, soluzioni intere e non ambigue, distrattori tutti sbagliati: ${problemi.length ? 'NO' : 'sì'} (${righe.reduce((s, r) => s + r.n, 0).toLocaleString('it')} esercizi).
- Somma e differenza di cubi solo nel livello 7 (e lì sempre): ${problemi.some((p) => /cubi/.test(p)) ? 'NO' : 'sì'}.
- Anti-ripetizione: ${antiRip.every((r) => !r.doppioni && !r.isomorfiVicini && !r.ritorni) ? 'sì' : 'NO'}.
- Tempo medio per esercizio: al massimo ${Math.max(...righe.map((r) => r.ms)).toFixed(2)} ms su questo portatile.
`;
  fs.writeFileSync(new URL('../../tools/report_polygen.md', import.meta.url), md);
}
assert.equal(problemi.length, 0, 'esercizi con problemi');
assert.equal(insufficienti.length, 0, `spazio insufficiente: ${insufficienti.map((r) => `${r.lv}.${r.f} (${fmt(r.stima)})`).join(', ')}`);
assert.equal(lenti.length, 0, 'generazione troppo lenta');
console.log(`polygen: ${righe.reduce((s, r) => s + r.n, 0)} esercizi controllati, spazio minimo ${fmt(Math.min(...principali.map((r) => r.stima)))}, anti-ripetizione ok`);
