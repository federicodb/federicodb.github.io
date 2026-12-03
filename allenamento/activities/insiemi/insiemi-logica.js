import { venn } from '../../js/gfx/svg.js';
import { distinte } from '../distinte.js';

// --- Livello 1: Riconoscere le regioni (2 insiemi) ---
function recognizeRegion2(rng) {
  const catalog = [
    { hl: ['AB'], expr: 'A \\cap B', desc: 'solo la parte comune a entrambi i cerchi' },
    { hl: ['A', 'AB', 'B'], expr: 'A \\cup B', desc: 'tutti gli elementi in almeno uno dei due cerchi' },
    { hl: ['A'], expr: 'A \\setminus B', desc: 'solo la parte di $A$ fuori da $B$' },
    { hl: ['B'], expr: 'B \\setminus A', desc: 'solo la parte di $B$ fuori da $A$' },
    { hl: ['A', 'B'], expr: 'A \\mathbin{\\Delta} B', desc: 'uno solo dei due insiemi, esclusa l\'intersezione' },
    { hl: ['U'], expr: "(A \\cup B)'", desc: 'tutto ciò che in $U$ sta fuori da entrambi i cerchi' },
    { hl: ['B', 'U'], expr: "A'", desc: 'tutto ciò che in $U$ sta fuori dal cerchio $A$' },
  ];
  const target = rng.pick(catalog);
  const others = rng.shuffle(catalog.filter((c) => c.expr !== target.expr)).slice(0, 3);
  return {
    type: 'choice',
    fig: venn({ sets: 2, highlight: target.hl, alt: `Diagramma di Venn con regione ${target.expr}` }),
    prompt: 'Quale operazione corrisponde alla regione evidenziata nel diagramma?',
    options: [
      { label: `$${target.expr}$`, correct: true },
      ...others.map((o) => ({ label: `$${o.expr}$`, why: `$${o.expr}$ rappresenta ${o.desc}.` })),
    ],
    hint: 'Chiediti per ogni zona (solo $A$, comune, solo $B$, fuori) se è illuminata oppure spenta.',
    explain: `La regione evidenziata corrisponde a $${target.expr}$, cioè ${target.desc}.`,
    twin: () => recognizeRegion2(rng),
  };
}

function regionLogicTF(rng) {
  const cases = [
    {
      hl: ['A'],
      expr: 'A \\setminus B',
      st: [
        { text: 'Ogni elemento della zona colorata appartiene ad $A$.', value: true },
        { text: 'La zona colorata contiene l\'intersezione $A \\cap B$.', value: false },
        { text: 'Nessun elemento della zona colorata appartiene a $B$.', value: true },
      ],
      exp: 'La regione è $A \\setminus B$: contiene solo elementi di $A$ che non stanno in $B$.',
    },
    {
      hl: ['A', 'B'],
      expr: 'A \\mathbin{\\Delta} B',
      st: [
        { text: 'La zona colorata include gli elementi comuni $A \\cap B$.', value: false },
        { text: 'Contiene sia solo $A$ sia solo $B$.', value: true },
        { text: 'Equivale a $(A \\cup B) \\setminus (A \\cap B)$.', value: true },
      ],
      exp: 'È la differenza simmetrica $A \\mathbin{\\Delta} B$: uno solo dei due insiemi, senza la parte comune.',
    },
    {
      hl: ['U'],
      expr: "(A \\cup B)'",
      st: [
        { text: 'Un elemento nella zona colorata non appartiene ad $A$.', value: true },
        { text: 'Un elemento nella zona colorata appartiene a $B$.', value: false },
        { text: 'La zona rappresenta $(A \\cup B)\'$.', value: true },
      ],
      exp: 'È la regione esterna $(A \\cup B)\'$: chi sta qui non appartiene né ad $A$ né a $B$.',
    },
  ];
  const c = rng.pick(cases);
  return {
    type: 'truefalse',
    fig: venn({ sets: 2, highlight: c.hl }),
    prompt: 'Osserva la regione evidenziata e valuta ogni affermazione:',
    statements: c.st,
    explain: c.exp,
    twin: () => regionLogicTF(rng),
  };
}

// --- Livello 2: Oggetti e qualità (coerente con la modalità dell'app) ---
const SCENARIOS_3 = [
  {
    name: 'Carriera',
    labels: { A: 'Ti piace', B: 'Sei bravo', C: 'Ti pagano' },
    regions: {
      A: ['Giochi'], B: ['Ordine'], C: ['Turni'],
      AB: ['Suonare'], AC: [], BC: ['Excel'], ABC: ['Coding'], U: ['Pausa'],
    },
  },
  {
    name: 'Animali',
    labels: { A: 'Vola', B: 'Nuota', C: 'Piume' },
    regions: {
      A: ['Pipistrello'], B: ['Delfino'], C: [],
      AB: [], AC: ['Aquila'], BC: ['Pinguino'], ABC: ['Anatra'], U: ['Lumaca'],
    },
  },
  {
    name: 'Officina',
    labels: { A: 'Funziona', B: 'Bello', C: 'Economico' },
    regions: {
      A: ['Test'], B: ['Schizzo'], C: [],
      AB: ['Design'], AC: ['Prototipo'], BC: ['Sedia'], ABC: ['Progetto'], U: ['Scarto'],
    },
  },
];

function objectQualitiesChoice(rng) {
  const sc = rng.pick(SCENARIOS_3);
  const nonEmpty = Object.entries(sc.regions).filter(([, arr]) => arr.length > 0);
  const [regKey, items] = rng.pick(nonEmpty);
  const target = items[0];
  const others = rng.shuffle(nonEmpty.filter(([k]) => k !== regKey)).slice(0, 3);

  const hasA = regKey.includes('A'), hasB = regKey.includes('B'), hasC = regKey.includes('C');
  const yes = [hasA && sc.labels.A, hasB && sc.labels.B, hasC && sc.labels.C].filter(Boolean);
  const no = [!hasA && sc.labels.A, !hasB && sc.labels.B, !hasC && sc.labels.C].filter(Boolean);
  const q = (arr) => arr.map((l) => `«${l}»`).join(' e ');
  const condText = yes.length
    ? `sta dentro <b>${q(yes)}</b>${no.length ? ` ma fuori da <b>${q(no)}</b>` : ''}`
    : 'sta <b>fuori da tutti e tre</b> i cerchi';

  return {
    type: 'choice',
    fig: venn({ sets: 3, labels: sc.labels, regions: sc.regions }),
    prompt: `Nello scenario <i>${sc.name}</i>, quale elemento ${condText}?`,
    options: [
      { label: target, correct: true },
      ...others.map(([k, arr]) => ({
        label: arr[0],
        why: `${arr[0]} sta nella regione ${k === 'U' ? 'esterna $U$' : `$${k.split('').join(' \\cap ')}$`}.`,
      })),
    ],
    hint: `Controlla i cerchi colorati: rosso = ${sc.labels.A}, verde = ${sc.labels.B}, blu = ${sc.labels.C}.`,
    explain: `La posizione di <b>${target}</b> soddisfa esattamente le qualità richieste.`,
    explainFig: venn({ sets: 3, labels: sc.labels, regions: sc.regions, highlight: [regKey] }),
    twin: () => objectQualitiesChoice(rng),
  };
}

function sortObjectsByQuality(rng) {
  const banks = [
    {
      a: 'Vola', b: 'Nuota',
      items: [
        { label: 'Anatra', bin: 'AB' },
        { label: 'Aquila', bin: 'A' },
        { label: 'Farfalla', bin: 'A' },
        { label: 'Delfino', bin: 'B' },
        { label: 'Pinguino', bin: 'B' },
        { label: 'Lumaca', bin: 'U' },
      ],
    },
    {
      a: 'Ha le ruote', b: 'Ha un motore',
      items: [
        { label: 'Auto', bin: 'AB' },
        { label: 'Moto', bin: 'AB' },
        { label: 'Bicicletta', bin: 'A' },
        { label: 'Skateboard', bin: 'A' },
        { label: 'Motoscafo', bin: 'B' },
        { label: 'Barca a remi', bin: 'U' },
      ],
    },
  ];
  const bk = rng.pick(banks);
  return {
    type: 'bins',
    fig: venn({ sets: 2, labels: { A: bk.a, B: bk.b } }),
    prompt: `Classifica ogni oggetto secondo le due qualità $A$ (<i>${bk.a}</i>) e $B$ (<i>${bk.b}</i>):`,
    bins: [
      { id: 'A', label: `Solo ${bk.a}` },
      { id: 'AB', label: 'Entrambe ($A \\cap B$)' },
      { id: 'B', label: `Solo ${bk.b}` },
      { id: 'U', label: 'Nessuna ($U$)' },
    ],
    items: rng.shuffle(bk.items),
    hint: 'Valuta le due qualità una alla volta per ciascun oggetto.',
    explain: 'Gli insiemi descrivono qualità: l\'intersezione raccoglie chi le possiede entrambe.',
    twin: () => sortObjectsByQuality(rng),
  };
}

// --- Livello 3: Tre insiemi, De Morgan ed equivalenze logiche ---
function recognizeRegion3(rng) {
  const catalog = [
    { hl: ['ABC'], expr: 'A \\cap B \\cap C', desc: 'la zona comune a tutti e tre gli insiemi' },
    { hl: ['AB'], expr: '(A \\cap B) \\setminus C', desc: 'i comuni ad $A$ e $B$ che non stanno in $C$' },
    { hl: ['A'], expr: 'A \\setminus (B \\cup C)', desc: 'solo $A$, fuori sia da $B$ sia da $C$' },
    { hl: ['C'], expr: 'C \\setminus (A \\cup B)', desc: 'solo $C$, fuori sia da $A$ sia da $B$' },
    { hl: ['A', 'AB', 'B'], expr: '(A \\cup B) \\setminus C', desc: '$A$ oppure $B$, ma non $C$' },
    { hl: ['AC', 'BC', 'ABC'], expr: '(A \\cup B) \\cap C', desc: 'gli elementi di $C$ che stanno anche in $A$ o in $B$' },
    { hl: ['U'], expr: "(A \\cup B \\cup C)'", desc: 'tutto ciò che sta fuori da $A$, $B$ e $C$' },
  ];
  const target = rng.pick(catalog);
  const others = rng.shuffle(catalog.filter((c) => c.expr !== target.expr)).slice(0, 3);
  return {
    type: 'choice',
    fig: venn({ sets: 3, highlight: target.hl }),
    prompt: 'Quale espressione descrive esattamente la regione colorata?',
    options: [
      { label: `$${target.expr}$`, correct: true },
      ...others.map((o) => ({ label: `$${o.expr}$`, why: `$${o.expr}$ indica ${o.desc}.` })),
    ],
    hint: 'Verifica se il centro $A \\cap B \\cap C$ è acceso oppure spento: spesso basta a distinguere la formula giusta.',
    explain: `La regione colorata è $${target.expr}$, cioè ${target.desc}.`,
    twin: () => recognizeRegion3(rng),
  };
}

function deMorganEquivalence(rng) {
  const bank = [
    {
      given: "(A \\cup B)'",
      ans: "A' \\cap B'",
      hl: ['U'],
      wrong: [
        { expr: "A' \\cup B'", why: 'Negando l\'unione, $\\cup$ diventa $\\cap$ (prima legge di De Morgan).' },
        { expr: 'A \\cap B', why: 'Qui non hai negato né $A$ né $B$.' },
        { expr: 'A \\setminus B', why: 'Questa è solo la parte di $A$ fuori da $B$, non l\'esterno di $A \\cup B$.' },
      ],
      exp: 'Prima legge di De Morgan: non essere in $A$ oppure in $B$ significa non essere in $A$ <b>e</b> non essere in $B$: $(A \\cup B)\' = A\' \\cap B\'$.',
    },
    {
      given: "(A \\cap B)'",
      ans: "A' \\cup B'",
      hl: ['A', 'B', 'U'],
      wrong: [
        { expr: "A' \\cap B'", why: 'Quella è solo la zona esterna $(A \\cup B)\'$: mancano solo $A$ e solo $B$.' },
        { expr: 'A \\mathbin{\\Delta} B', why: 'Manca la zona esterna $U$, che invece è fuori da $A \\cap B$.' },
        { expr: 'A \\cup B', why: 'Così includi anche $A \\cap B$ ed escludi la zona esterna.' },
      ],
      exp: 'Seconda legge di De Morgan: negando l\'intersezione, $\\cap$ diventa $\\cup$: $(A \\cap B)\' = A\' \\cup B\'$.',
    },
    {
      given: 'A \\setminus B',
      ans: "A \\cap B'",
      hl: ['A'],
      wrong: [
        { expr: "A' \\cap B", why: 'Questo è $B \\setminus A$ (solo $B$).' },
        { expr: "A \\cup B'", why: 'Così includeresti anche tutta la zona esterna $U$.' },
        { expr: "(A \\cap B)'", why: 'Questo include anche solo $B$ e la zona esterna.' },
      ],
      exp: 'Stare in $A$ ma non in $B$ equivale a stare in $A$ <b>e</b> nel complemento di $B$: $A \\setminus B = A \\cap B\'$.',
    },
  ];
  const sc = rng.pick(bank);
  return {
    type: 'choice',
    fig: venn({ sets: 2, highlight: sc.hl }),
    prompt: `Quale espressione è sempre equivalente a $${sc.given}$?`,
    options: [
      { label: `$${sc.ans}$`, correct: true },
      ...sc.wrong.map((w) => ({ label: `$${w.expr}$`, why: w.why })),
    ],
    hint: 'Confronta le regioni del diagramma: due espressioni sono equivalenti se illuminano esattamente le stesse zone.',
    explain: sc.exp,
    twin: () => deMorganEquivalence(rng),
  };
}

function logicPropertiesTF(rng) {
  const pool = [
    { text: '$(A \\cup B)\' = A\' \\cap B\'$', value: true },
    { text: '$(A \\cap B)\' = A\' \\cap B\'$', value: false },
    { text: '$A \\setminus B = B \\setminus A$ per ogni $A, B$', value: false },
    { text: '$A \\mathbin{\\Delta} B = B \\mathbin{\\Delta} A$', value: true },
    { text: '$A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)$', value: true },
    { text: '$(A\')\' = A$', value: true },
  ];
  const st = rng.shuffle(pool).slice(0, 3);
  return {
    type: 'truefalse',
    prompt: 'Valuta se ciascuna uguaglianza insiemistica è sempre vera:',
    statements: st,
    explain: 'Le leggi di De Morgan scambiano $\\cup$ con $\\cap$; la differenza $A \\setminus B$ non è commutativa, mentre $A \\mathbin{\\Delta} B$ sì.',
    twin: () => logicPropertiesTF(rng),
  };
}

export default {
  id: 'insiemi-logica',
  area: 'insiemi',
  years: [1, 2],
  mat: ['MAT_C1', 'MAT_C2'],
  ambito: 'Relazioni e funzioni',
  title: 'Logica, qualità e regioni',
  summary: 'Riconoscere regioni di Venn, classificare oggetti per qualità e usare le leggi di De Morgan.',
  glyph: '∩',
  levels: [
    { name: 'Leggere le regioni', desc: 'Associare una zona colorata alla sua operazione' },
    { name: 'Oggetti e qualità', desc: 'Classificare oggetti e leggere intersezioni di proprietà' },
    { name: 'Tre insiemi e De Morgan', desc: 'Espressioni a 3 cerchi ed equivalenze logiche' },
  ],
  generate(rng, level) {
    if (level === 1) {
      return [
        {
          type: 'learn',
          title: 'Dalla logica al diagramma',
          body: 'In logica: <b>e</b> corrisponde all\'intersezione ($\\cap$), <b>oppure</b> all\'unione ($\\cup$), <b>ma non</b> alla differenza ($\\setminus$), <b>non</b> al complemento ($\'$).',
          fig: venn({ sets: 2, highlight: ['AB'] }),
        },
        ...distinte(rng, [recognizeRegion2, regionLogicTF, recognizeRegion2, regionLogicTF, recognizeRegion2]),
      ];
    }
    if (level === 2) {
      return [
        {
          type: 'learn',
          title: 'Gli insiemi come qualità',
          body: 'Ogni cerchio può rappresentare una <b>qualità</b> (es. <i>Vola</i>, <i>Nuota</i>, <i>Piume</i>): un oggetto finisce nell\'intersezione di tutte e sole le qualità che possiede.',
          fig: venn({ sets: 3, labels: SCENARIOS_3[1].labels, regions: SCENARIOS_3[1].regions, highlight: ['ABC'] }),
        },
        ...distinte(rng, [objectQualitiesChoice, sortObjectsByQuality, objectQualitiesChoice, sortObjectsByQuality, objectQualitiesChoice]),
      ];
    }
    return [
      {
        type: 'learn',
        title: 'Leggi di De Morgan',
        body: 'Quando neghi un\'operazione, $\\cup$ e $\\cap$ si scambiano: $$(A \\cup B)\' = A\' \\cap B\' \\qquad (A \\cap B)\' = A\' \\cup B\'$$',
        fig: venn({ sets: 2, highlight: ['U'] }),
      },
      ...distinte(rng, [recognizeRegion3, deMorganEquivalence, recognizeRegion3, logicPropertiesTF, deMorganEquivalence]),
    ];
  },
};
