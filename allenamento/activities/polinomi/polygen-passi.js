// Domande della Quest ricavate da polygen.js, il generatore che usa anche l'Arcade «Scomposizioni II»:
// stessa casualità, stesse fasce di difficoltà (difficolta.json), stesso controllo delle risposte.
// Niente esercizi scritti a mano: qui si sceglie soltanto come chiedere (scrivere, scegliere, elencare).
//
// La fascia dipende dalla classe del profilo (perClasse): in 2ª quella con gli strumenti, in 3ª la media,
// in 4ª e 5ª, dove serve come ripasso per lo studio di funzione e le equazioni fratte, quella «a mente».
// Le scomposizioni e i polinomi scritti si correggono con verificaScomposizione / verificaPolinomio (step.verify).

import * as G from '../../js/engine/polygen.js';
import { perClasse } from '../contesti.js';

await G.caricaFasce();

export const fase = () => perClasse({ 1: 1, 3: 2, 4: 3 });

/** Memoria anti-ripetizione di una lezione: niente doppioni, niente esercizi «gemelli» vicini, niente già visti di recente */
export const nuovaStoria = () => new G.Storia();
export const esercizio = (tipo, livello, rng, storia, opz) => G.generaNuovo(tipo, livello, fase(), rng, storia, opz);

const testoF = (F) => {
  const N = G.normalizzaF(F);
  const parti = N.f.map(({ p, e }) => `(${G.testoP(p)})${e > 1 ? `^${e}` : ''}`);
  return [N.k !== 1 || !parti.length ? String(N.k) : '', ...parti].filter(Boolean).join('*').replace(/^-1\*/, '-');
};
const lettereDi = (F) => G.lettereDi(G.espandiF(F));
const ERR = (o) => o.msg || (o.codice && G.ERRORI[o.codice]?.feedback) || '';
/** Risultato di polygen → risultato della Quest; «equivalent» se il valore è giusto e manca solo la forma */
const daVerifica = (r) => ({ ok: r.ok, message: r.ok ? undefined : r.messaggio, equivalent: ['forma', 'E4'].includes(r.codice) });
const passaggi = (es) => es.passaggi.map((p) => `<li>${p.tex ? `$${p.tex}$` : ''}${p.tex && p.nota ? ' — ' : ''}${p.nota || ''}</li>`).join('');
const spiegazione = (es) => `<ol class="passi">${passaggi(es)}</ol>`;
const PH = { x: 'ad es. (x-2)(x+3)', y: 'ad es. (y-2)(y+3)' };

/** Tabella di Ruffini disegnata con KaTeX */
export function texRuffini(ru) {
  const t = G.tabellaRuffini(ru.coeffs, ru.radice);
  const n = ru.coeffs.length - 1;
  const riga = (vs) => vs.map((v) => v ?? '').join(' & ');
  return `\\begin{array}{r|${'r'.repeat(n)}|r} & ${riga(ru.coeffs)} \\\\ ${ru.radice} & ${riga(t.prodotti)} \\\\ \\hline & ${riga(t.somme)} \\end{array}`;
}

/* ---------------- scomposizioni (Ruffini, catene) ---------------- */
export function scomponi(rng, storia, tipo, livello, { es = null, prompt = null } = {}) {
  es = es || esercizio(tipo, livello, rng, storia);
  const F = es.soluzione.F, l = lettereDi(F);
  return {
    type: 'expr',
    prompt: `${prompt || es.consegna} $$${es.testo}$$`,
    answer: testoF(F),
    vars: l,
    verify: (v) => daVerifica(G.verificaScomposizione(v, es)),
    cas: { given: G.testoP(G.espandiF(F)) },
    hint: tipo === 'ruffini' ? `Cerca la radice fra i divisori del termine noto: $${G.candidati(es.ruffini.coeffs.at(-1)).slice(0, 4).join(',\\ ')},\\ \\dots$` : 'Prima il raccoglimento totale, poi conta i termini; se il grado è 3 o più e non vedi altre strade, Ruffini.',
    explain: `${spiegazione(es)}${es.ruffini ? `$$${texRuffini(es.ruffini)}$$` : ''}$$${G.texP(G.espandiF(F))} = ${es.soluzione.tex}$$`,
    placeholder: PH[l[0]] || `ad es. (${l[0] || 'x'}-2)(${l[0] || 'x'}+3)`,
    twin: () => scomponi(rng, storia, tipo, livello),
  };
}

/** Ruffini in tre domande sullo stesso polinomio: un valore P(a), la prima radice, la scomposizione */
export function ruffiniGuidato(rng, storia) {
  const es = esercizio('ruffini', 1, rng, storia);
  const ru = es.ruffini, l = ru.lettera, P = `P(${l}) = ${ru.polinomio}`;
  const prima = ru.candidati.slice(0, ru.pos - 1);   // candidati provati prima della radice (pos conta da 1)
  const piccoli = prima.filter((c) => Math.abs(c) <= 2);
  const a = piccoli.length ? rng.pick(piccoli) : ru.radice;
  const coeffsP = G.poli(ru.coeffs.map((c, i) => [c, { [l]: ru.coeffs.length - 1 - i }]));
  const val = G.valuta(coeffsP, { [l]: a });
  const sost = ru.coeffs.map((c, i) => ({ c, e: ru.coeffs.length - 1 - i })).filter((t) => t.c)
    .map(({ c, e }, k) => `${k === 0 ? (c < 0 ? '-' : '') : c < 0 ? ' - ' : ' + '}${Math.abs(c) === 1 && e ? '' : Math.abs(c)}${e ? `${Math.abs(c) === 1 ? '' : '\\cdot '}(${a})${e > 1 ? `^{${e}}` : ''}` : ''}`).join('');
  const lista = `${prima.concat(ru.radice).join(',\\ ')}`;
  return [
    {
      type: 'number',
      prompt: `$$${P}$$ I candidati sono i divisori del termine noto, $${ru.coeffs.at(-1)}$, con i due segni. Quanto vale $P(${a})$?`,
      answer: val,
      hint: `Sostituisci $${a}$ al posto di $${l}$: attenzione ai segni delle potenze dispari.`,
      explain: `$$P(${a}) = ${sost} = ${val}$$ ${val === 0 ? `È zero: $${a}$ è una radice.` : `Non è zero: $${a}$ non è una radice, si prova il candidato successivo.`}`,
      cas: { eval: G.testoP(coeffsP).replaceAll(l, `(${a})`) },
      twin: () => ruffiniGuidato(rng, storia)[0],
    },
    {
      type: 'number',
      prompt: `$$${P}$$ Provando i candidati in ordine, $1,\\ -1,\\ 2,\\ -2,\\ \\dots$, qual è la <b>prima</b> radice intera?`,
      answer: ru.radice,
      hint: 'Calcola P per ogni candidato, nell\'ordine: ti fermi quando viene zero.',
      explain: `Candidati provati: $${lista}$. ${prima.length ? `Per $${prima.join(',\\ ')}$ il valore non è zero; ` : ''}$P(${ru.radice}) = 0$, quindi $(${G.texP(G.differenza(G.lett(l), G.cost(ru.radice)))})$ è un fattore.`,
      cas: { eval: String(ru.radice) },
      twin: () => ruffiniGuidato(rng, storia)[1],
    },
    scomponi(rng, storia, 'ruffini', 1, { es, prompt: `La radice è $${ru.radice}$: completa la tabella di Ruffini e scrivi la scomposizione.` }),
  ];
}

/* ---------------- riconoscere la tecnica ---------------- */
export function riconosci(rng, storia) {
  const es = esercizio('riconosci', 0, rng, storia);
  const giusta = es.passaggi[0].nota;
  return {
    type: 'choice',
    prompt: `${es.consegna} $$${es.testo}$$`,
    options: es.opzioni.map((o) => ({ label: o.tex, correct: !!o.corretta, why: o.corretta ? undefined : `Non è la prima mossa. ${giusta}` })),
    explain: `${giusta} $$${es.testo} = ${es.passaggi[0].tex}$$`,
    twin: () => riconosci(rng, storia),
  };
}

/* ---------------- MCD, mcm, denominatore comune: si scrive il polinomio ---------------- */
export function polinomio(rng, storia, tipo, livello) {
  const es = esercizio(tipo, livello, rng, storia);
  const F = es.soluzione.F, l = lettereDi(F);
  const testi = es.testi.length > 1 && !/dfrac|=|geq|leq/.test(es.testo) ? es.testi.map((t) => `$$${t}$$`).join('') : `$$${es.testo}$$`;
  return {
    type: 'expr',
    prompt: `${es.consegna} ${testi}`,
    answer: testoF(F),
    vars: l.length ? l : [es.soluzione.lettera || 'x'],
    verify: (v) => daVerifica(G.verificaPolinomio(v, es)),
    hint: es.soluzione.quale === 'MCD' ? 'MCD: solo i fattori comuni a tutti, ciascuno con l\'esponente più piccolo.' : 'mcm (e denominatore comune): tutti i fattori, ciascuno con l\'esponente più grande.',
    explain: spiegazione(es),
    placeholder: 'ad es. 2x(x-1)^2',
    twin: () => polinomio(rng, storia, tipo, livello),
  };
}

/* ---------------- condizioni di esistenza: si elencano i valori ---------------- */
export function condizioni(rng, storia, tipo) {
  const es = esercizio(tipo, 5, rng, storia);
  const l = es.soluzione.lettera;
  return {
    type: 'numbers',
    prompt: `${es.consegna.replace(/\s*Scrivi i valori da escludere\.?/, '')} $$${es.testo}$$ Scrivi i valori di $${l}$ da escludere, separati da punto e virgola.`,
    answers: es.soluzione.ce,
    hint: 'Scomponi il denominatore (o i denominatori) di partenza: ogni fattore uguale a zero dà un valore da escludere.',
    explain: `${spiegazione(es)}$$${es.soluzione.tex}$$`,
    twin: () => condizioni(rng, storia, tipo),
  };
}

/* ---------------- semplificare: si sceglie fra risultati con errori tipici ---------------- */
export function semplifica(rng, storia) {
  const es = esercizio('semplifica', 5, rng, storia);
  return {
    type: 'choice',
    prompt: `Semplifica la frazione algebrica: quale risultato è giusto, con le sue condizioni di esistenza? $$${es.testo}$$`,
    // la frazione sopra, le condizioni di esistenza sotto: sul telefono non vanno a capo a metà
    options: es.opzioni.map((o) => {
      const [fr, ce] = o.tex.split(',\\quad ');
      return { label: ce ? `$${fr}$<br><small>$${ce}$</small>` : `$${o.tex}$`, correct: !!o.corretta, why: o.corretta ? undefined : ERR(o) };
    }),
    explain: spiegazione(es),
    twin: () => semplifica(rng, storia),
  };
}

/** Pagine del sito collegate (scheda dell'attività nella Quest) */
export const ARCADE = { label: 'Arcade Challenge: Scomposizioni II', url: '../content/apps/arcade_challenge_scomposizioni_II.html' };
/** Spiegazioni animate (esempi dallo stesso generatore) */
const SPIEGA = '../content/apps/arcade_challenge_scomposizioni_II_';
export const SPIEGA_RUFFINI = { label: 'Spiegami: Ruffini e teorema del resto', url: `${SPIEGA}ruffini_spiegazione.html`, glyph: '▶' };
export const SPIEGA_MCD = { label: 'Spiegami: MCD e mcm di polinomi', url: `${SPIEGA}mcd_mcm_spiegazione.html`, glyph: '▶' };
export const SPIEGA_FRAZIONI = { label: 'Spiegami: frazioni algebriche', url: `${SPIEGA}frazioni_spiegazione.html`, glyph: '▶' };
