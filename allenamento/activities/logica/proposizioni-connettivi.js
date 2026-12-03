import { table } from '../../js/gfx/svg.js';
import { distinte } from '../distinte.js';

// --- Livello 1: Proposizioni, negazione, AND e OR ---
function recognizeProposition(rng) {
  const propTrue = [
    'Il numero $17$ è dispari.',
    'Un triangolo ha tre lati.',
    '$2^3 = 8$.',
  ];
  const propFalse = [
    'Tutti i numeri primi sono dispari.',
    '$12$ è un multiplo di $5$.',
    'Un quadrato ha cinque diagonali.',
  ];
  const notProp = [
    'Chiudi la porta del laboratorio!',
    'Quanto costa questo componente?',
    'Questa verifica è troppo lunga.',
    'Buon lavoro a tutti!',
  ];
  const kind = rng.pick(['isPropTrue', 'isPropFalse', 'notProp']);
  const stmt = kind === 'isPropTrue' ? rng.pick(propTrue) : kind === 'isPropFalse' ? rng.pick(propFalse) : rng.pick(notProp);
  return {
    type: 'choice',
    prompt: `Considera la frase: «${stmt}». Dal punto di vista della logica:`,
    options: [
      { label: 'È una proposizione logica vera', correct: kind === 'isPropTrue', why: kind === 'notProp' ? 'Comandi, domande e opinioni non hanno un valore di verità.' : 'Controlla se la frase è vera o falsa.' },
      { label: 'È una proposizione logica falsa', correct: kind === 'isPropFalse', why: kind === 'notProp' ? 'Non si può stabilire se sia vera o falsa: non è una proposizione.' : 'Rivaluta il contenuto della frase.' },
      { label: 'Non è una proposizione logica', correct: kind === 'notProp', why: 'Qui si può stabilire con certezza se è vera o falsa, quindi è una proposizione.' },
    ],
    fixedOrder: true,
    hint: 'Una proposizione è un enunciato dichiarativo di cui si può decidere se è vero oppure falso.',
    explain: kind === 'notProp'
      ? 'Domande, ordini ed esclamazioni non hanno valore di verità (né vero né falso).'
      : 'Anche una frase falsa è una proposizione logica, purché si possa stabilire senza ambiguità che è falsa.',
    twin: () => recognizeProposition(rng),
  };
}

function evalBasicConnective(rng) {
  const p = rng.chance(0.5);
  const q = rng.chance(0.5);
  const op = rng.pick(['and', 'or', 'xor', 'notAnd']);
  const V = (b) => (b ? 'V' : 'F');
  const spec = {
    and: { sym: 'p \\land q', ans: p && q, hint: '$p \\land q$ (E) è vera solo se entrambe sono vere.', exp: `$${V(p)} \\land ${V(q)} = ${V(p && q)}$: con $\\land$ devono essere vere entrambe.` },
    or: { sym: 'p \\lor q', ans: p || q, hint: '$p \\lor q$ (O inclusivo) è vera se almeno una è vera.', exp: `$${V(p)} \\lor ${V(q)} = ${V(p || q)}$: con $\\lor$ basta che almeno una sia vera.` },
    xor: { sym: 'p \\oplus q', ans: p !== q, hint: '$p \\oplus q$ (O esclusivo) è vera quando le due proposizioni hanno valori diversi.', exp: `$${V(p)} \\oplus ${V(q)} = ${V(p !== q)}$: è vera solo se una è vera e l'altra è falsa.` },
    notAnd: { sym: '\\neg p \\land q', ans: !p && q, hint: 'Prima applica la negazione $\\neg p$, poi l\'operatore $\\land$.', exp: `$\\neg ${V(p)} = ${V(!p)}$, quindi $${V(!p)} \\land ${V(q)} = ${V(!p && q)}$.` },
  }[op];
  return {
    type: 'choice',
    prompt: `Sapendo che $p$ è <b>${p ? 'VERA' : 'FALSA'}</b> e $q$ è <b>${q ? 'VERA' : 'FALSA'}</b>, quanto vale $${spec.sym}$?`,
    options: [
      { label: 'VERO', correct: spec.ans, why: spec.exp },
      { label: 'FALSO', correct: !spec.ans, why: spec.exp },
    ],
    fixedOrder: true,
    hint: spec.hint,
    explain: spec.exp,
    twin: () => evalBasicConnective(rng),
  };
}

function negationTextTF(rng) {
  const cases = [
    {
      base: 'Tutti gli studenti hanno consegnato il file.',
      st: [
        { text: 'Negazione: «Nessuno studente ha consegnato il file.»', value: false },
        { text: 'Negazione: «Almeno uno studente non ha consegnato il file.»', value: true },
        { text: 'Per rendere falsa la frase iniziale basta un solo studente che non ha consegnato.', value: true },
      ],
      exp: 'Il contrario di «tutti» non è «nessuno», ma «almeno uno non…».',
    },
    {
      base: 'Il sensore è acceso e la porta è chiusa.',
      st: [
        { text: 'Negazione: «Il sensore è spento o la porta è aperta.»', value: true },
        { text: 'Negazione: «Il sensore è spento e la porta è aperta.»', value: false },
        { text: 'Se solo il sensore si spegne, la frase iniziale diventa falsa.', value: true },
      ],
      exp: 'Per la legge di De Morgan, negare «A e B» significa «non A oppure non B».',
    },
  ];
  const c = rng.pick(cases);
  return {
    type: 'truefalse',
    prompt: `Considera l'affermazione: «${c.base}». Valuta le tre frasi:`,
    statements: c.st,
    explain: c.exp,
    twin: () => negationTextTF(rng),
  };
}

// --- Livello 2: Implicazione, doppia implicazione e contronominale ---
function implicationEval(rng) {
  const p = rng.chance(0.5);
  const q = rng.chance(0.5);
  const isDouble = rng.chance(0.35);
  if (isDouble) {
    const ans = p === q;
    return {
      type: 'choice',
      prompt: `Con $p$ <b>${p ? 'VERA' : 'FALSA'}</b> e $q$ <b>${q ? 'VERA' : 'FALSA'}</b>, quanto vale la doppia implicazione $p \\Leftrightarrow q$?`,
      options: [
        { label: 'VERO', correct: ans, why: '$p \\Leftrightarrow q$ è vera quando $p$ e $q$ hanno lo stesso valore di verità.' },
        { label: 'FALSO', correct: !ans, why: '$p \\Leftrightarrow q$ è vera quando $p$ e $q$ hanno lo stesso valore di verità.' },
      ],
      fixedOrder: true,
      hint: '$p \\Leftrightarrow q$ significa «$p$ se e solo se $q$»: entrambe vere oppure entrambe false.',
      explain: `Poiché $p$ e $q$ hanno valori ${p === q ? 'uguali' : 'diversi'}, $p \\Leftrightarrow q$ è <b>${ans ? 'VERA' : 'FALSA'}</b>.`,
      twin: () => implicationEval(rng),
    };
  }
  const ans = !p || q;
  return {
    type: 'choice',
    prompt: `Con $p$ <b>${p ? 'VERA' : 'FALSA'}</b> e $q$ <b>${q ? 'VERA' : 'FALSA'}</b>, quanto vale l'implicazione $p \\Rightarrow q$?`,
    options: [
      { label: 'VERO', correct: ans, why: '$p \\Rightarrow q$ è falsa solo quando $p$ è vera e $q$ è falsa.' },
      { label: 'FALSO', correct: !ans, why: !p ? 'Da una premessa falsa ($p = F$), la promessa $p \\Rightarrow q$ non viene violata: è vera.' : 'Qui $p$ è vera e $q$ è vera.' },
    ],
    fixedOrder: true,
    hint: 'Ricorda l\'unico caso falso di $p \\Rightarrow q$: premessa $p$ vera e conseguenza $q$ falsa.',
    explain: ans
      ? (p ? 'Premessa vera e conseguenza vera: l\'implicazione è vera.' : 'Con premessa falsa, l\'implicazione $p \\Rightarrow q$ è sempre vera.')
      : 'Premessa $p$ vera ma conseguenza $q$ falsa: è l\'unico caso in cui $p \\Rightarrow q$ è falsa.',
    twin: () => implicationEval(rng),
  };
}

function contrapositiveChoice(rng) {
  const bank = [
    {
      given: 'Se un numero finisce per $0$, allora è divisibile per $5$.',
      right: 'Se un numero non è divisibile per $5$, allora non finisce per $0$.',
      wrong: [
        { t: 'Se un numero è divisibile per $5$, allora finisce per $0$.', why: 'Questa è la proposizione inversa ($q \\Rightarrow p$), che qui è falsa (pensa a $15$).' },
        { t: 'Se un numero non finisce per $0$, allora non è divisibile per $5$.', why: 'Negare entrambe senza scambiarle ($\\neg p \\Rightarrow \\neg q$) non equivale a $p \\Rightarrow q$.' },
      ],
    },
    {
      given: 'Se piove, allora il cortile è bagnato.',
      right: 'Se il cortile non è bagnato, allora non piove.',
      wrong: [
        { t: 'Se il cortile è bagnato, allora piove.', why: 'Qualcuno potrebbe aver lavato il cortile: $q \\Rightarrow p$ non è equivalente.' },
        { t: 'Se non piove, allora il cortile non è bagnato.', why: 'Senza scambiare premessa e conseguenza l\'equivalenza non vale.' },
      ],
    },
  ];
  const sc = rng.pick(bank);
  return {
    type: 'choice',
    prompt: `Quale frase è <b>logicamente equivalente</b> a: «${sc.given}»?`,
    options: [
      { label: sc.right, correct: true },
      ...sc.wrong.map((w) => ({ label: w.t, why: w.why })),
    ],
    hint: 'L\'equivalente di $p \\Rightarrow q$ è la contronominale $\\neg q \\Rightarrow \\neg p$ (nega e scambia).',
    explain: `La contronominale di $p \\Rightarrow q$ è $\\neg q \\Rightarrow \\neg p$: «${sc.right}».`,
    twin: () => contrapositiveChoice(rng),
  };
}

// --- Livello 3: Tavole di verità, tautologie e De Morgan ---
function truthTableRead(rng) {
  const cases = [
    {
      expr: 'p \\lor \\neg p',
      rows: [['V', 'V'], ['F', 'V']],
      headers: ['$p$', '$p \\lor \\neg p$'],
      kind: 'Tautologia',
      exp: '$p \\lor \\neg p$ è sempre vera (principio del terzo escluso): è una <b>tautologia</b>.',
    },
    {
      expr: 'p \\land \\neg p',
      rows: [['V', 'F'], ['F', 'F']],
      headers: ['$p$', '$p \\land \\neg p$'],
      kind: 'Contraddizione',
      exp: '$p \\land \\neg p$ non può mai essere vera insieme: è una <b>contraddizione</b>.',
    },
    {
      expr: '(p \\land q) \\Rightarrow p',
      rows: [['V', 'V', 'V'], ['V', 'F', 'V'], ['F', 'V', 'V'], ['F', 'F', 'V']],
      headers: ['$p$', '$q$', '$(p \\land q) \\Rightarrow p$'],
      kind: 'Tautologia',
      exp: 'Se sono vere entrambe ($p \\land q$), allora in particolare è vera $p$: l\'ultima colonna ha solo $V$, quindi è una <b>tautologia</b>.',
    },
    {
      expr: 'p \\Rightarrow (p \\land q)',
      rows: [['V', 'V', 'V'], ['V', 'F', 'F'], ['F', 'V', 'V'], ['F', 'F', 'V']],
      headers: ['$p$', '$q$', '$p \\Rightarrow (p \\land q)$'],
      kind: 'Contingente',
      exp: 'Quando $p = V$ e $q = F$, $p \\land q$ è falsa e quindi l\'implicazione è falsa: è <b>contingente</b>.',
    },
  ];
  const c = rng.pick(cases);
  return {
    type: 'choice',
    fig: table(c.headers, c.rows, { caption: `Tavola di verità di $${c.expr}$` }),
    prompt: `Osserva la tavola di verità: che tipo di proposizione è $${c.expr}$?`,
    options: [
      { label: 'Tautologia (sempre vera)', correct: c.kind === 'Tautologia', why: 'Una tautologia ha solo V nell\'ultima colonna.' },
      { label: 'Contraddizione (sempre falsa)', correct: c.kind === 'Contraddizione', why: 'Una contraddizione ha solo F nell\'ultima colonna.' },
      { label: 'Contingente (a volte vera, a volte falsa)', correct: c.kind === 'Contingente', why: 'Una proposizione contingente ha sia V sia F.' },
    ],
    fixedOrder: true,
    hint: 'Guarda l\'ultima colonna della tavola: tutti V = tautologia, tutti F = contraddizione, misti = contingente.',
    explain: c.exp,
    twin: () => truthTableRead(rng),
  };
}

function deMorganProps(rng) {
  const bank = [
    {
      given: '\\neg(p \\land q)',
      ans: '\\neg p \\lor \\neg q',
      wrong: [
        { e: '\\neg p \\land \\neg q', w: 'Con De Morgan, negando $\\land$ il connettivo diventa $\\lor$.' },
        { e: 'p \\lor q', w: 'Mancano le negazioni su $p$ e $q$.' },
        { e: 'p \\Rightarrow q', w: 'Non equivale a negare la congiunzione.' },
      ],
      exp: 'Prima legge di De Morgan: $\\neg(p \\land q) \\equiv \\neg p \\lor \\neg q$.',
    },
    {
      given: '\\neg(p \\lor q)',
      ans: '\\neg p \\land \\neg q',
      wrong: [
        { e: '\\neg p \\lor \\neg q', w: 'Con De Morgan, negando $\\lor$ il connettivo diventa $\\land$.' },
        { e: 'p \\land q', w: 'Mancano le negazioni su $p$ e $q$.' },
        { e: 'p \\oplus q', w: 'L\'OR esclusivo è vero quando una delle due è vera, non quando sono entrambe false.' },
      ],
      exp: 'Seconda legge di De Morgan: $\\neg(p \\lor q) \\equiv \\neg p \\land \\neg q$.',
    },
    {
      given: 'p \\Rightarrow q',
      ans: '\\neg p \\lor q',
      wrong: [
        { e: 'p \\land \\neg q', w: 'Quella è proprio la negazione di $p \\Rightarrow q$, non il suo equivalente.' },
        { e: 'p \\lor \\neg q', w: 'Controlla il caso $p = V, q = F$: qui darebbe $V$ invece di $F$.' },
        { e: 'q \\Rightarrow p', w: 'Scambiare premessa e conseguenza cambia la tavola di verità.' },
      ],
      exp: '$p \\Rightarrow q$ è falsa solo se $p = V$ e $q = F$, esattamente come $\\neg p \\lor q$.',
    },
  ];
  const sc = rng.pick(bank);
  return {
    type: 'choice',
    prompt: `Quale espressione ha la <b>stessa tavola di verità</b> di $${sc.given}$?`,
    options: [
      { label: `$${sc.ans}$`, correct: true },
      ...sc.wrong.map((x) => ({ label: `$${x.e}$`, why: x.w })),
    ],
    hint: 'Verifica se i valori risultanti coincidono in tutte le $4$ righe della tavola.',
    explain: sc.exp,
    twin: () => deMorganProps(rng),
  };
}

export default {
  id: 'logica-proposizioni',
  area: 'logica',
  years: [1, 2, 3, 4, 5],
  mat: ['MAT_C1', 'MAT_C2'],
  ambito: 'Relazioni e funzioni',
  title: 'Proposizioni, connettivi e tavole',
  summary: 'Valori di verità, ¬, ∧, ∨, ⇒, ⇔, contronominale e leggi di De Morgan.',
  glyph: '⇒',
  levels: [
    { name: 'Proposizioni e connettivi base', desc: 'Vero/Falso, negazione, AND, OR e XOR' },
    { name: 'Implicazione e linguaggio', desc: 'Se… allora, se e solo se e contronominale' },
    { name: 'Tavole di verità e De Morgan', desc: 'Tautologie, contraddizioni ed equivalenze' },
  ],
  generate(rng, level) {
    if (level === 1) {
      return [
        {
          type: 'learn',
          title: 'Proposizioni e connettivi',
          body: 'Una proposizione è una frase <b>VERA</b> o <b>FALSA</b>. I connettivi la combinano: $\\neg p$ (non), $p \\land q$ (e), $p \\lor q$ (o), $p \\oplus q$ (o esclusivo).',
        },
        ...distinte(rng, [recognizeProposition, evalBasicConnective, negationTextTF, evalBasicConnective, recognizeProposition]),
      ];
    }
    if (level === 2) {
      return [
        {
          type: 'learn',
          title: 'L\'implicazione p ⇒ q',
          body: '«Se $p$, allora $q$» ($p \\Rightarrow q$) è <b>falsa solo quando $p$ è vera e $q$ è falsa</b>. Equivale sempre alla sua contronominale $\\neg q \\Rightarrow \\neg p$.',
        },
        ...distinte(rng, [implicationEval, contrapositiveChoice, implicationEval, contrapositiveChoice, implicationEval]),
      ];
    }
    return [
      {
        type: 'learn',
        title: 'Tavole di verità ed equivalenze',
        body: 'Due formule sono equivalenti se hanno la stessa colonna finale nella tavola di verità. Con De Morgan: $\\neg(p \\land q) \\equiv \\neg p \\lor \\neg q$ e $\\neg(p \\lor q) \\equiv \\neg p \\land \\neg q$.',
      },
      ...distinte(rng, [truthTableRead, deMorganProps, truthTableRead, deMorganProps, truthTableRead]),
    ];
  },
};
