import { venn } from '../../js/gfx/svg.js';
import { distinte } from '../distinte.js';

const fmtSet = (arr) => (arr.length ? `\\{${[...arr].sort((a, b) => a - b).join(',\\ ')}\\}` : '\\emptyset');
const eqArr = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

function makeTwoNumeric(rng) {
  const pool = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  const nA = rng.int(2, 3);
  const nAB = rng.int(1, 2);
  const nB = rng.int(2, 3);
  const nU = rng.int(1, 2);
  const onlyA = pool.slice(0, nA).sort((a, b) => a - b);
  const both = pool.slice(nA, nA + nAB).sort((a, b) => a - b);
  const onlyB = pool.slice(nA + nAB, nA + nAB + nB).sort((a, b) => a - b);
  const ext = pool.slice(nA + nAB + nB, nA + nAB + nB + nU).sort((a, b) => a - b);
  const A = [...onlyA, ...both].sort((a, b) => a - b);
  const B = [...onlyB, ...both].sort((a, b) => a - b);
  const U = [...onlyA, ...both, ...onlyB, ...ext].sort((a, b) => a - b);
  return { onlyA, both, onlyB, ext, A, B, U, regions: { A: onlyA, AB: both, B: onlyB, U: ext } };
}

function makeThreeNumeric(rng) {
  const pool = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  const reg = {
    A: pool.slice(0, 2).sort((a, b) => a - b),
    B: pool.slice(2, 4).sort((a, b) => a - b),
    C: pool.slice(4, 6).sort((a, b) => a - b),
    AB: [pool[6]],
    AC: [pool[7]],
    BC: [pool[8]],
    ABC: [pool[9]],
    U: [pool[10]],
  };
  const A = [...reg.A, ...reg.AB, ...reg.AC, ...reg.ABC].sort((a, b) => a - b);
  const B = [...reg.B, ...reg.AB, ...reg.BC, ...reg.ABC].sort((a, b) => a - b);
  const C = [...reg.C, ...reg.AC, ...reg.BC, ...reg.ABC].sort((a, b) => a - b);
  const U = [...A, ...reg.B, ...reg.BC, ...reg.C, ...reg.U].sort((a, b) => a - b);
  return { reg, A, B, C, U };
}

function makeDistinctSetOptions(correct, candidates) {
  const seen = new Set([fmtSet(correct)]);
  const opts = [{ label: `$${fmtSet(correct)}$`, correct: true }];
  for (const c of candidates) {
    const k = fmtSet(c.arr);
    if (seen.has(k)) continue;
    seen.add(k);
    opts.push({ label: `$${k}$`, why: c.why });
    if (opts.length === 4) break;
  }
  return opts;
}

// --- Livello 1: Unione e intersezione ---
function readUnionOrInter(rng) {
  const d = makeTwoNumeric(rng);
  const isInter = rng.chance(0.5);
  const union = [...d.onlyA, ...d.both, ...d.onlyB].sort((a, b) => a - b);
  const target = isInter ? d.both : union;
  const sym = isInter ? '\\cap' : '\\cup';
  const opts = makeDistinctSetOptions(target, isInter
    ? [
        { arr: union, why: 'Questa è l\'unione $A \\cup B$ (almeno uno dei due), non l\'intersezione.' },
        { arr: d.onlyA, why: 'Questi stanno solo in $A$, ma non appartengono a $B$.' },
        { arr: d.onlyB, why: 'Questi stanno solo in $B$, ma non appartengono ad $A$.' },
        { arr: [...d.onlyA, ...d.onlyB].sort((a, b) => a - b), why: 'Hai preso proprio gli elementi che non sono in comune.' },
      ]
    : [
        { arr: d.both, why: 'Questa è l\'intersezione $A \\cap B$: mancano gli elementi solo in $A$ e solo in $B$.' },
        { arr: d.U, why: 'Hai incluso anche gli elementi esterni in $U$, fuori da $A$ e $B$.' },
        { arr: d.A, why: 'Così hai elencato solo $A$: mancano gli elementi di $B$.' },
        { arr: d.B, why: 'Così hai elencato solo $B$: mancano gli elementi di $A$.' },
      ]);
  return {
    type: 'choice',
    fig: venn({ sets: 2, regions: d.regions, alt: 'Diagramma di Venn con insiemi A e B' }),
    prompt: `Osserva il diagramma: qual è l'insieme $${`A ${sym} B`}$?`,
    options: opts,
    hint: isInter ? '$A \\cap B$ raccoglie gli elementi comuni a entrambi i cerchi.' : '$A \\cup B$ raccoglie tutti gli elementi che stanno in $A$, in $B$ o in entrambi.',
    explain: isInter
      ? `Nella parte comune ai cerchi $A$ e $B$ troviamo $${fmtSet(d.both)}$.`
      : `Unendo solo $A$, la parte comune e solo $B$ si ottiene $${fmtSet(union)}$ (senza contare gli elementi esterni in $U$).`,
    explainFig: venn({ sets: 2, regions: d.regions, highlight: isInter ? ['AB'] : ['A', 'AB', 'B'] }),
    twin: () => readUnionOrInter(rng),
  };
}

function countUnionBasic(rng) {
  const d = makeTwoNumeric(rng);
  const ans = d.onlyA.length + d.both.length + d.onlyB.length;
  return {
    type: 'number',
    fig: venn({ sets: 2, regions: d.regions }),
    prompt: 'Quanti elementi contiene $A \\cup B$ (cioè $|A \\cup B|$)?',
    answer: ans,
    traps: [
      { value: d.A.length + d.B.length, msg: 'Hai contato due volte la parte comune $A \\cap B$.' },
      { value: d.U.length, msg: 'Gli elementi fuori dai due cerchi appartengono a $U$, non ad $A \\cup B$.' },
      { value: d.both.length, msg: 'Questo è $|A \\cap B|$ (solo i comuni).' },
    ],
    hint: 'Conta ogni elemento dentro i cerchi $A$ e $B$ una volta sola: $|A \\cup B| = |A| + |B| - |A \\cap B|$.',
    explain: `$$|A \\cup B| = ${d.A.length} + ${d.B.length} - ${d.both.length} = ${ans}$$`,
    cas: { eval: `${d.A.length} + ${d.B.length} - ${d.both.length}` },
    twin: () => countUnionBasic(rng),
  };
}

function sortIntoVennBins(rng) {
  const pairs = [
    { aName: 'Pari', bName: 'Multipli di 3', inA: (n) => n % 2 === 0, inB: (n) => n % 3 === 0, nums: [2, 3, 4, 5, 6, 9, 12, 7] },
    { aName: '$\\le 6$', bName: 'Dispari', inA: (n) => n <= 6, inB: (n) => n % 2 === 1, nums: [2, 3, 4, 5, 7, 8, 9, 10] },
    { aName: 'Multipli di 2', bName: 'Multipli di 5', inA: (n) => n % 2 === 0, inB: (n) => n % 5 === 0, nums: [2, 4, 5, 7, 10, 15, 20, 9] },
  ];
  const sc = rng.pick(pairs);
  const chosen = rng.until(
    () => rng.shuffle(sc.nums).slice(0, 6),
    (arr) => new Set(arr.map((n) => (sc.inA(n) ? 'A' : '') + (sc.inB(n) ? 'B' : '') || 'U')).size >= 3,
  );
  const binOf = (n) => {
    const a = sc.inA(n), b = sc.inB(n);
    if (a && b) return 'AB';
    if (a) return 'A';
    if (b) return 'B';
    return 'U';
  };
  return {
    type: 'bins',
    fig: venn({ sets: 2, labels: { A: sc.aName.replace(/\$/g, '').replace('\\le ', '≤ '), B: sc.bName } }),
    prompt: `Con $A = \\{\\text{${sc.aName.replace(/\$/g, '').replace('\\le ', 'numeri fino a ')}}\\}$ e $B = \\{\\text{${sc.bName}}\\}\\text{,}$ smista ogni numero nella regione giusta del diagramma.`,
    bins: [
      { id: 'A', label: 'Solo $A$' },
      { id: 'AB', label: '$A \\cap B$' },
      { id: 'B', label: 'Solo $B$' },
      { id: 'U', label: 'Fuori ($U$)' },
    ],
    items: chosen.map((n) => ({ label: `$${n}$`, bin: binOf(n) })),
    hint: 'Controlla se il numero soddisfa la proprietà $A$, la proprietà $B$, entrambe o nessuna.',
    explain: 'Chi soddisfa entrambe le condizioni va in $A \\cap B$; chi non ne soddisfa nessuna resta fuori dai cerchi, in $U$.',
    twin: () => sortIntoVennBins(rng),
  };
}

function membershipTF(rng) {
  const d = makeTwoNumeric(rng);
  const xBoth = d.both[0];
  const xOnlyA = d.onlyA[0];
  const xExt = d.ext[0];
  return {
    type: 'truefalse',
    fig: venn({ sets: 2, regions: d.regions }),
    prompt: 'Osserva il diagramma e valuta ogni affermazione:',
    statements: [
      { text: `$${xBoth} \\in A \\cap B$`, value: true },
      { text: `$${xOnlyA} \\in B$`, value: false },
      { text: `$${xExt} \\notin A \\cup B$`, value: true },
    ],
    explain: `$${xBoth}$ sta nella zona comune $A \\cap B$; $${xOnlyA}$ sta solo in $A$; $${xExt}$ è esterno a entrambi i cerchi.`,
    twin: () => membershipTF(rng),
  };
}

// --- Livello 2: Differenza, differenza simmetrica, complemento, inclusione-esclusione ---
function diffSymCompChoice(rng) {
  const d = makeTwoNumeric(rng);
  const mode = rng.pick(['diffAB', 'diffBA', 'sym', 'compA']);
  const symArr = [...d.onlyA, ...d.onlyB].sort((a, b) => a - b);
  const compA = [...d.onlyB, ...d.ext].sort((a, b) => a - b);
  const union = [...d.onlyA, ...d.both, ...d.onlyB].sort((a, b) => a - b);

  const spec = {
    diffAB: {
      expr: 'A \\setminus B',
      ans: d.onlyA,
      hl: ['A'],
      hint: '$A \\setminus B$ significa: elementi di $A$ tolti quelli che stanno anche in $B$.',
      exp: `Togliendo da $A$ la parte comune $A \\cap B$, restano gli elementi solo in $A$: $${fmtSet(d.onlyA)}$.`,
      wrong: [
        { arr: d.onlyB, why: 'Quello è $B \\setminus A$ (solo $B$), l\'ordine nella differenza conta!' },
        { arr: d.both, why: 'Quella è l\'intersezione $A \\cap B$: nella differenza va tolta.' },
        { arr: symArr, why: 'Quella è la differenza simmetrica $A \\mathbin{\\Delta} B$, che include anche solo $B$.' },
        { arr: d.A, why: 'Hai tenuto tutto $A$, senza togliere $A \\cap B$.' },
      ],
    },
    diffBA: {
      expr: 'B \\setminus A',
      ans: d.onlyB,
      hl: ['B'],
      hint: '$B \\setminus A$ raccoglie gli elementi che stanno solo in $B$.',
      exp: `Partendo da $B$ e togliendo la parte comune con $A$ resta $${fmtSet(d.onlyB)}$.`,
      wrong: [
        { arr: d.onlyA, why: 'Quello è $A \\setminus B$ (solo $A$).' },
        { arr: d.both, why: 'Quella è l\'intersezione $A \\cap B$.' },
        { arr: symArr, why: 'Quella è la differenza simmetrica $A \\mathbin{\\Delta} B$.' },
        { arr: d.B, why: 'Hai tenuto anche la parte comune $A \\cap B$.' },
      ],
    },
    sym: {
      expr: 'A \\mathbin{\\Delta} B',
      ans: symArr,
      hl: ['A', 'B'],
      hint: 'La differenza simmetrica $A \\mathbin{\\Delta} B$ prende chi sta in uno solo dei due insiemi (esclusa l\'intersezione).',
      exp: `$$A \\mathbin{\\Delta} B = (A \\cup B) \\setminus (A \\cap B) = ${fmtSet(symArr)}$$`,
      wrong: [
        { arr: union, why: 'Così hai incluso anche $A \\cap B$ (quella è l\'unione $A \\cup B$).' },
        { arr: d.both, why: 'Quella è l\'intersezione $A \\cap B$: va esclusa.' },
        { arr: d.onlyA, why: 'Mancano gli elementi solo in $B$.' },
        { arr: d.ext, why: 'Questi sono esterni a entrambi gli insiemi.' },
      ],
    },
    compA: {
      expr: "A'",
      ans: compA,
      hl: ['B', 'U'],
      hint: 'Il complemento $A\'$ è formato da tutti gli elementi di $U$ che non stanno in $A$.',
      exp: `Fuori dal cerchio $A$ (ma dentro $U$) ci sono sia gli elementi solo in $B$ sia quelli esterni: $${fmtSet(compA)}$.`,
      wrong: [
        { arr: d.onlyB, why: 'Ti sei dimenticato gli elementi esterni in $U$, che non stanno in $A$.' },
        { arr: d.ext, why: 'Anche gli elementi solo in $B$ stanno fuori da $A$!' },
        { arr: d.A, why: 'Questo è $A$, non il suo complemento.' },
        { arr: d.B, why: 'In $B$ ci sono anche elementi di $A \\cap B$, che invece appartengono ad $A$.' },
      ],
    },
  }[mode];

  return {
    type: 'choice',
    fig: venn({ sets: 2, regions: d.regions }),
    prompt: `Dal diagramma, qual è l'insieme $${spec.expr}$?`,
    options: makeDistinctSetOptions(spec.ans, spec.wrong),
    hint: spec.hint,
    explain: spec.exp,
    explainFig: venn({ sets: 2, regions: d.regions, highlight: spec.hl }),
    twin: () => diffSymCompChoice(rng),
  };
}

function inclusionExclusionProblem(rng) {
  const themes = [
    { a: 'calcio', b: 'nuoto', verbA: 'giocano a calcio', verbB: 'nuotano' },
    { a: 'chitarra', b: 'teatro', verbA: 'suonano la chitarra', verbB: 'fanno teatro' },
    { a: 'stampa 3D', b: 'robotica', verbA: 'seguono stampa 3D', verbB: 'seguono robotica' },
  ];
  const th = rng.pick(themes);
  const onlyA = rng.int(5, 11);
  const both = rng.int(3, 7);
  const onlyB = rng.int(4, 10);
  const ext = rng.int(2, 6);
  const tot = onlyA + both + onlyB + ext;
  const nA = onlyA + both;
  const nB = onlyB + both;
  const union = onlyA + both + onlyB;
  const ask = rng.pick(['union', 'none', 'onlyA']);

  const figCounts = venn({
    sets: 2,
    mode: 'counts',
    labels: { A: th.a, B: th.b },
    regions: { A: onlyA, AB: both, B: onlyB, U: ext },
    highlight: ask === 'union' ? ['A', 'AB', 'B'] : ask === 'none' ? ['U'] : ['A'],
  });

  if (ask === 'union') {
    return {
      type: 'number',
      prompt: `In un gruppo di $${tot}$ studenti, $${nA}$ ${th.verbA}, $${nB}$ ${th.verbB} e $${both}$ fanno entrambe le attività. Quanti fanno almeno una delle due?`,
      answer: union,
      traps: [
        { value: nA + nB, msg: `Così conti due volte i ${both} studenti che fanno entrambe le attività.` },
        { value: tot - both, msg: 'Non devi sottrarre dal totale della classe, ma da $|A| + |B|$.' },
      ],
      hint: 'Applica inclusione–esclusione: $|A \\cup B| = |A| + |B| - |A \\cap B|$.',
      explain: `$$|A \\cup B| = ${nA} + ${nB} - ${both} = ${union}$$`,
      explainFig: figCounts,
      cas: { eval: `${nA} + ${nB} - ${both}` },
      twin: () => inclusionExclusionProblem(rng),
    };
  }
  if (ask === 'none') {
    return {
      type: 'number',
      prompt: `In un gruppo di $${tot}$ studenti, $${nA}$ ${th.verbA}, $${nB}$ ${th.verbB} e $${both}$ fanno entrambe le attività. Quanti non fanno nessuna delle due?`,
      answer: ext,
      traps: [
        { value: union, msg: `Questo è il numero di chi fa almeno un'attività; sottrailo da ${tot}.` },
        { value: Math.max(0, tot - nA - nB), msg: `Hai contato due volte i ${both} studenti comuni prima di sottrarre.` },
      ],
      hint: 'Prima trova $|A \\cup B| = |A| + |B| - |A \\cap B|$, poi sottrai dal totale.',
      explain: `Almeno una attività: $${nA} + ${nB} - ${both} = ${union}$. Nessuna: $${tot} - ${union} = ${ext}$.`,
      explainFig: figCounts,
      cas: { eval: `${tot} - (${nA} + ${nB} - ${both})` },
      twin: () => inclusionExclusionProblem(rng),
    };
  }
  return {
    type: 'number',
    prompt: `In un gruppo di $${tot}$ studenti, $${nA}$ ${th.verbA} e $${both}$ di loro ${th.verbB} anche. Quanti fanno solo ${th.a}?`,
    answer: onlyA,
    traps: [{ value: nA, msg: `Tra i ${nA} sono inclusi anche i ${both} che fanno entrambe le attività.` }],
    hint: 'Solo $A$ è la differenza $|A \\setminus B| = |A| - |A \\cap B|$.',
    explain: `$$|A \\setminus B| = ${nA} - ${both} = ${onlyA}$$`,
    explainFig: figCounts,
    cas: { eval: `${nA} - ${both}` },
    twin: () => inclusionExclusionProblem(rng),
  };
}

// --- Livello 3: Tre insiemi e formule composte ---
function threeSetExprChoice(rng) {
  const d = makeThreeNumeric(rng);
  const r = d.reg;
  const cases = [
    {
      expr: '(A \\cap B) \\setminus C',
      ans: r.AB,
      hl: ['AB'],
      hint: 'Prendi i comuni ad $A$ e $B$, poi togli chi sta anche nel cerchio blu $C$.',
      exp: `La parte comune ad $A$ e $B$ fuori da $C$ contiene $${fmtSet(r.AB)}$.`,
      wrong: [
        { arr: [...r.AB, ...r.ABC].sort((a, b) => a - b), why: 'Hai tenuto anche il centro $A \\cap B \\cap C$, che invece appartiene a $C$.' },
        { arr: r.ABC, why: 'Quello è $A \\cap B \\cap C$, proprio l\'elemento da escludere.' },
        { arr: r.A, why: 'Questi elementi stanno solo in $A$, non in $B$.' },
      ],
    },
    {
      expr: 'A \\cap B \\cap C',
      ans: r.ABC,
      hl: ['ABC'],
      hint: 'Cerca la regione centrale comune a tutti e tre i cerchi.',
      exp: `L'unico elemento contenuto contemporaneamente in $A$, $B$ e $C$ è $${fmtSet(r.ABC)}$.`,
      wrong: [
        { arr: [...r.AB, ...r.ABC].sort((a, b) => a - b), why: 'Così includi anche chi non sta in $C$.' },
        { arr: [...r.AC, ...r.ABC].sort((a, b) => a - b), why: 'Così includi anche chi non sta in $B$.' },
        { arr: [...r.AB, ...r.AC, ...r.BC, ...r.ABC].sort((a, b) => a - b), why: 'Hai preso tutte le intersezioni a due, non quella comune a tutti e tre.' },
      ],
    },
    {
      expr: 'A \\setminus (B \\cup C)',
      ans: r.A,
      hl: ['A'],
      hint: 'Parti dal cerchio $A$ e togli tutto ciò che tocca $B$ oppure $C$.',
      exp: `Gli elementi esclusivamente in $A$ (fuori da $B$ e da $C$) sono $${fmtSet(r.A)}$.`,
      wrong: [
        { arr: [...r.A, ...r.AB].sort((a, b) => a - b), why: 'Hai lasciato dentro elementi che appartengono a $B$.' },
        { arr: [...r.A, ...r.AC].sort((a, b) => a - b), why: 'Hai lasciato dentro elementi che appartengono a $C$.' },
        { arr: d.A, why: 'Così hai preso tutto $A$ senza togliere $B \\cup C$.' },
      ],
    },
    {
      expr: '(A \\cup B) \\cap C',
      ans: [...r.AC, ...r.BC, ...r.ABC].sort((a, b) => a - b),
      hl: ['AC', 'BC', 'ABC'],
      hint: 'Cerca gli elementi che stanno in $C$ e almeno in uno tra $A$ e $B$.',
      exp: `Dentro $C$, le zone che toccano $A$ o $B$ danno $${fmtSet([...r.AC, ...r.BC, ...r.ABC])}$.`,
      wrong: [
        { arr: r.ABC, why: 'Quella è $A \\cap B \\cap C$: con l\'unione $A \\cup B$ basta appartenere a uno dei due.' },
        { arr: d.C, why: 'Hai incluso anche gli elementi solo in $C$, che non toccano né $A$ né $B$.' },
        { arr: r.C, why: 'Quello è $C \\setminus (A \\cup B)$, esattamente la parte opposta dentro $C$.' },
      ],
    },
  ];
  const sc = rng.pick(cases);
  return {
    type: 'choice',
    fig: venn({ sets: 3, regions: r }),
    prompt: `Osserva il diagramma a tre insiemi: qual è $${sc.expr}$?`,
    options: makeDistinctSetOptions(sc.ans, sc.wrong),
    hint: sc.hint,
    explain: sc.exp,
    explainFig: venn({ sets: 3, regions: r, highlight: sc.hl }),
    twin: () => threeSetExprChoice(rng),
  };
}

function threeSetCount(rng) {
  const c = {
    A: rng.int(2, 6), B: rng.int(2, 6), C: rng.int(2, 6),
    AB: rng.int(1, 4), AC: rng.int(1, 4), BC: rng.int(1, 4),
    ABC: rng.int(1, 3), U: rng.int(1, 4),
  };
  const ask = rng.pick(['all', 'onlyTwo', 'notC']);
  if (ask === 'all') {
    const ans = c.A + c.B + c.C + c.AB + c.AC + c.BC + c.ABC;
    return {
      type: 'number',
      fig: venn({ sets: 3, mode: 'counts', regions: c }),
      prompt: 'Ogni numero indica quanti elementi ci sono in quella regione. Quanto vale $|A \\cup B \\cup C|$?',
      answer: ans,
      traps: [{ value: ans + c.U, msg: 'Il numero fuori dai cerchi sta in $U$, non in $A \\cup B \\cup C$.' }],
      hint: 'Somma i conteggi di tutte le $7$ regioni interne ai tre cerchi.',
      explain: `$$|A \\cup B \\cup C| = ${c.A}+${c.B}+${c.C}+${c.AB}+${c.AC}+${c.BC}+${c.ABC} = ${ans}$$`,
      explainFig: venn({ sets: 3, mode: 'counts', regions: c, highlight: ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'] }),
      cas: { eval: `${c.A}+${c.B}+${c.C}+${c.AB}+${c.AC}+${c.BC}+${c.ABC}` },
      twin: () => threeSetCount(rng),
    };
  }
  if (ask === 'onlyTwo') {
    const ans = c.AB + c.AC + c.BC;
    return {
      type: 'number',
      fig: venn({ sets: 3, mode: 'counts', regions: c }),
      prompt: 'Quanti elementi appartengono esattamente a due insiemi (non a tutti e tre)?',
      answer: ans,
      traps: [{ value: ans + c.ABC, msg: 'Il centro conta gli elementi che stanno in tutti e tre gli insiemi.' }],
      hint: 'Somma solo le tre regioni a due insiemi, escludendo il centro $A \\cap B \\cap C$.',
      explain: `$$${c.AB} + ${c.AC} + ${c.BC} = ${ans}$$`,
      explainFig: venn({ sets: 3, mode: 'counts', regions: c, highlight: ['AB', 'AC', 'BC'] }),
      cas: { eval: `${c.AB}+${c.AC}+${c.BC}` },
      twin: () => threeSetCount(rng),
    };
  }
  const ans = c.A + c.B + c.AB;
  return {
    type: 'number',
    fig: venn({ sets: 3, mode: 'counts', regions: c }),
    prompt: 'Quanti elementi contiene $(A \\cup B) \\setminus C$?',
    answer: ans,
    traps: [{ value: c.A + c.B + c.AB + c.AC + c.BC + c.ABC, msg: 'Devi togliere tutte le regioni che rientrano nel cerchio blu $C$.' }],
    hint: 'Somma solo le parti di $A$ e $B$ che stanno fuori dal cerchio $C$.',
    explain: `$$|(A \\cup B) \\setminus C| = ${c.A} + ${c.AB} + ${c.B} = ${ans}$$`,
    explainFig: venn({ sets: 3, mode: 'counts', regions: c, highlight: ['A', 'AB', 'B'] }),
    cas: { eval: `${c.A}+${c.AB}+${c.B}` },
    twin: () => threeSetCount(rng),
  };
}

export default {
  id: 'insiemi-operazioni',
  area: 'insiemi',
  years: [1, 2],
  mat: ['MAT_K1', 'MAT_C2'],
  ambito: 'Numeri',
  title: 'Operazioni tra insiemi',
  summary: 'Unione, intersezione, differenza, complemento e cardinalità sui diagrammi di Venn.',
  glyph: '∪',
  levels: [
    { name: 'Unione e intersezione', desc: 'Leggere e smistare elementi tra A, B e U' },
    { name: 'Differenza, complemento e conteggi', desc: 'Solo A, differenza simmetrica e inclusione–esclusione' },
    { name: 'Tre insiemi ed espressioni', desc: 'Formule composte con A, B e C' },
  ],
  generate(rng, level) {
    if (level === 1) {
      return [
        {
          type: 'learn',
          title: 'Unione e intersezione',
          body: 'Ogni cerchio raccoglie gli elementi di un insieme dentro l\'universo $U$: $A \\cup B$ prende chi sta in <b>almeno uno</b> dei due, $A \\cap B$ prende chi sta in <b>tutti e due</b>.',
          fig: venn({ sets: 2, regions: { A: [1, 2], AB: [3, 4], B: [5, 6], U: [9] } }),
        },
        ...distinte(rng, [readUnionOrInter, countUnionBasic, sortIntoVennBins, membershipTF, readUnionOrInter]),
      ];
    }
    if (level === 2) {
      return [
        {
          type: 'learn',
          title: 'Differenza, simmetrica e complemento',
          body: '$A \\setminus B$ è solo $A$; $A \\mathbin{\\Delta} B$ è uno solo dei due (senza la parte comune); $A\'$ è tutto ciò che in $U$ sta <b>fuori</b> da $A$. Per contare: $|A \\cup B| = |A| + |B| - |A \\cap B|$.',
          fig: venn({ sets: 2, regions: { A: [1, 2], AB: [3, 4], B: [5, 6], U: [9] }, highlight: ['A', 'B'] }),
        },
        ...distinte(rng, [diffSymCompChoice, inclusionExclusionProblem, diffSymCompChoice, inclusionExclusionProblem, diffSymCompChoice]),
      ];
    }
    return [
      {
        type: 'learn',
        title: 'Tre insiemi A, B e C',
        body: 'Con tre insiemi le parentesi guidano l\'ordine: prima si valuta dentro le parentesi, poi il resto. La zona centrale $A \\cap B \\cap C$ è comune a tutti e tre.',
        fig: venn({ sets: 3, regions: { A: [1, 2], B: [5], C: [7, 8], AB: [3], AC: [], BC: [6], ABC: [4], U: [9] }, highlight: ['AB'] }),
      },
      ...distinte(rng, [threeSetExprChoice, threeSetCount, threeSetExprChoice, threeSetCount, threeSetExprChoice]),
    ];
  },
};

void [eqArr];
