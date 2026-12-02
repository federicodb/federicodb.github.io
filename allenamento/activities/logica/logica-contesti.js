// Logica booleana trasversale: DigComp (ricerche e permessi), Cittadinanza / Comprensione del testo e Indirizzi.

// --- Livello 1: DigComp (query di ricerca e controlli digitali) ---
function digcompQueryChoice(rng) {
  const docs = [
    { title: 'Guida stampa 3D', tags: ['stampa', 'pla'] },
    { title: 'Manuale plotter CNC', tags: ['plotter', 'cnc'] },
    { title: 'Progetto stampa e plotter', tags: ['stampa', 'plotter'] },
    { title: 'Offerta stampante usata', tags: ['stampa', 'pubblicita'] },
  ];
  const queries = [
    {
      q: '`stampa AND plotter`',
      ans: 'Progetto stampa e plotter',
      whyMap: {
        'Guida stampa 3D': 'Contiene "stampa" ma non "plotter": con AND servono entrambe.',
        'Manuale plotter CNC': 'Contiene "plotter" ma non "stampa".',
        'Offerta stampante usata': 'Non contiene "plotter".',
      },
      exp: 'L\'operatore `AND` ($\\land$) seleziona solo i documenti che contengono **entrambe** le parole.',
    },
    {
      q: '`stampa AND NOT pubblicita`',
      ans: 'Guida stampa 3D',
      pickPool: ['Guida stampa 3D', 'Manuale plotter CNC', 'Offerta stampante usata'],
      whyMap: {
        'Manuale plotter CNC': 'Non contiene "stampa".',
        'Offerta stampante usata': 'Contiene "pubblicita", che viene esclusa da `NOT` ($\\neg$).',
      },
      exp: '`stampa AND NOT pubblicita` equivale a $p \\land \\neg r$: include chi ha "stampa" ed esclude chi ha "pubblicita".',
    },
    {
      q: '`cnc OR pla`',
      ans: 'Manuale plotter CNC',
      pickPool: ['Manuale plotter CNC', 'Progetto stampa e plotter', 'Offerta stampante usata'],
      whyMap: {
        'Progetto stampa e plotter': 'Non contiene né "cnc" né "pla".',
        'Offerta stampante usata': 'Non contiene né "cnc" né "pla".',
      },
      exp: 'Con `OR` ($\\lor$) basta che compaia almeno una delle due parole chiave.',
    },
  ];
  const sc = rng.pick(queries);
  const pool = sc.pickPool || docs.map((d) => d.title);
  const opts = pool.map((t) => (t === sc.ans ? { label: t, correct: true } : { label: t, why: sc.whyMap[t] }));
  return {
    type: 'choice',
    prompt: `In un motore di ricerca o archivio digitale cerchi ${sc.q}. Quale file compare nei risultati?`,
    options: opts,
    hint: 'Traduci `AND` in $\\land$ (entrambe), `OR` in $\\lor$ (almeno una), `NOT` in $\\neg$ (escludi).',
    explain: sc.exp,
    twin: () => digcompQueryChoice(rng),
  };
}

function digcompAccessTF(rng) {
  const pwdLen = rng.int(6, 12);
  const hasSymbol = rng.chance(0.5);
  const ruleText = 'La password è valida se ha almeno $8$ caratteri **E** contiene almeno un simbolo.';
  const valid = pwdLen >= 8 && hasSymbol;
  return {
    type: 'truefalse',
    prompt: `Regola di sicurezza (DigComp): «${ruleText}». Una password ha $${pwdLen}$ caratteri e ${hasSymbol ? 'contiene' : 'non contiene'} simboli:`,
    statements: [
      { text: 'La password supera il controllo.', value: valid },
      { text: 'Basta avere almeno $8$ caratteri per renderla valida.', value: false },
      { text: 'Se manca il simbolo, la condizione composta è falsa.', value: true },
    ],
    explain: `La regola usa la congiunzione $\\land$ («E»): servono entrambe le condizioni ($${pwdLen} \\ge 8$ è ${pwdLen >= 8 ? 'vera' : 'falsa'}, simbolo è ${hasSymbol ? 'vera' : 'falsa'}).`,
    twin: () => digcompAccessTF(rng),
  };
}

// --- Livello 2: Cittadinanza e comprensione del testo ---
function citizenshipRuleChoice(rng) {
  const cases = [
    {
      rule: 'Il bonus libri spetta agli studenti con ISEE sotto soglia **E** frequenza regolare.',
      who: 'Giulia ha l\'ISEE sotto soglia, ma ha superato il limite di assenze.',
      ans: 'No, non le spetta',
      wrong: 'Sì, le spetta',
      why: 'La regola chiede entrambe le condizioni ($p \\land q$): se ne manca una, il requisito non è soddisfatto.',
      exp: 'Con il connettivo «E» ($\\land$), basta una condizione falsa perché l\'intera richiesta risulti falsa.',
    },
    {
      rule: 'Puoi accedere al laboratorio pomeridiano se sei iscritto al corso **O** hai l\'autorizzazione del docente.',
      who: 'Marco non è iscritto al corso, ma ha l\'autorizzazione firmata dal docente.',
      ans: 'Sì, può accedere',
      wrong: 'No, non può accedere',
      why: 'La regola usa «O» ($\\lor$): è sufficiente che almeno una delle due condizioni sia vera.',
      exp: 'La disgiunzione inclusiva $p \\lor q$ è vera quando almeno una delle due condizioni è verificata.',
    },
    {
      rule: 'La segnalazione viene archiviata se non è né firmata né protocollata.',
      who: 'Una segnalazione è firmata, ma non ancora protocollata.',
      ans: 'No, non viene archiviata',
      wrong: 'Sì, viene archiviata',
      why: '«Né A né B» equivale a $\\neg A \\land \\neg B$: devono mancare entrambe.',
      exp: '«Né firmata né protocollata» significa $\\neg p \\land \\neg q$: poiché è firmata ($p = V$), non viene archiviata.',
    },
  ];
  const c = rng.pick(cases);
  return {
    type: 'choice',
    prompt: `Regolamento: «${c.rule}»\n\nSituazione: ${c.who} La regola è soddisfatta?`,
    options: [
      { label: c.ans, correct: true },
      { label: c.wrong, why: c.why },
    ],
    fixedOrder: true,
    hint: 'Individua il connettivo chiave nel testo («E», «O», «né… né…») e valuta ciascuna parte.',
    explain: c.exp,
    twin: () => citizenshipRuleChoice(rng),
  };
}

function textComprehensionBins(rng) {
  const items = rng.shuffle([
    { label: '«A e B»', bin: 'and' },
    { label: '«Sia A sia B»', bin: 'and' },
    { label: '«A oppure B»', bin: 'or' },
    { label: '«Almeno uno tra A e B»', bin: 'or' },
    { label: '«Né A né B»', bin: 'nor' },
    { label: '«Non A e non B»', bin: 'nor' },
  ]);
  return {
    type: 'bins',
    prompt: 'Associa ogni espressione del linguaggio comune alla sua forma logica:',
    bins: [
      { id: 'and', label: '$p \\land q$' },
      { id: 'or', label: '$p \\lor q$' },
      { id: 'nor', label: '$\\neg p \\land \\neg q$' },
    ],
    items,
    hint: '«Sia… sia…» richiede entrambe; «almeno uno» è $\\lor$; «né… né…» nega entrambe.',
    explain: 'Riconoscere i connettivi nascosti nelle parole italiane evita errori in matematica, diritto e comprensione del testo.',
    twin: () => textComprehensionBins(rng),
  };
}

// --- Livello 3: Contesti di indirizzo e laboratorio ---
function workshopLogicChoice(rng) {
  const bank = [
    {
      area: 'Officina meccanica',
      rule: 'La fresa parte **solo se** il riparo è chiuso ($p$) **E** il pulsante di emergenza è disinserito ($q$).',
      p: true, q: false,
      ask: 'Il riparo è chiuso, ma l\'emergenza è ancora inserita ($q = F$). La fresa parte?',
      ans: 'No ($p \\land q = F$)',
      wrong: 'Sì ($p \\land q = V$)',
      exp: 'In sicurezza industriale le condizioni in serie usano $\\land$: basta una sicurezza aperta per fermare la macchina.',
    },
    {
      area: 'Impianto elettrico',
      rule: 'La spia di allarme suona se la temperatura supera la soglia ($p$) **O** la corrente supera il limite ($q$).',
      p: false, q: true,
      ask: 'La temperatura è nella norma ($p = F$), ma la corrente supera il limite ($q = V$). Suona l\'allarme?',
      ans: 'Sì ($p \\lor q = V$)',
      wrong: 'No ($p \\lor q = F$)',
      exp: 'Un allarme in parallelo usa $\\lor$: scatta appena almeno una grandezza va fuori soglia.',
    },
    {
      area: 'Laboratorio grafica / stampa',
      rule: 'Se il file non è in CMYK ($\\neg p$), allora i colori in stampa risultano alterati ($q$).',
      p: false, q: true,
      ask: 'Quale affermazione equivale alla regola?',
      ans: 'Se i colori non sono alterati ($\\neg q$), il file era in CMYK ($p$).',
      wrong: 'Se i colori sono alterati ($q$), il file non era in CMYK ($\\neg p$).',
      exp: 'La contronominale di $\\neg p \\Rightarrow q$ è $\\neg q \\Rightarrow p$.',
    },
  ];
  const c = rng.pick(bank);
  return {
    type: 'choice',
    prompt: `**${c.area}.** ${c.rule}\n\n${c.ask}`,
    options: [
      { label: c.ans, correct: true },
      { label: c.wrong, why: c.exp },
    ],
    fixedOrder: true,
    hint: 'Leggi con attenzione se le condizioni devono valere insieme ($\\land$), in alternativa ($\\lor$) o per implicazione ($\\Rightarrow$).',
    explain: c.exp,
    twin: () => workshopLogicChoice(rng),
  };
}

export default {
  id: 'logica-contesti',
  area: 'logica',
  years: [1, 2, 3, 4, 5],
  mat: ['MAT_C1', 'MAT_C2'],
  ambito: 'Relazioni e funzioni',
  title: 'Logica: cittadinanza, DigComp e lavoro',
  summary: 'Ricerche booleane, regolamenti, comprensione del testo e sicurezza in laboratorio.',
  glyph: '∧',
  levels: [
    { name: 'DigComp e filtri', desc: 'Query AND, OR, NOT e regole di validazione' },
    { name: 'Cittadinanza e testo', desc: 'Leggere bandi, regolamenti e connettivi in italiano' },
    { name: 'Sicurezza e laboratorio', desc: 'Condizioni in serie/parallelo e implicazioni nei laboratori' },
  ],
  generate(rng, level) {
    if (level === 1) {
      return [
        {
          type: 'learn',
          title: 'Logica booleana nel digitale',
          body: 'Nei motori di ricerca, nei fogli di calcolo e nei controlli password (`AND`, `OR`, `NOT`) valgono le stesse regole di $\\land$, $\\lor$ e $\\neg$.',
        },
        digcompQueryChoice(rng),
        digcompAccessTF(rng),
        digcompQueryChoice(rng),
      ];
    }
    if (level === 2) {
      return [
        {
          type: 'learn',
          title: 'Leggere i connettivi nel testo',
          body: 'In un regolamento o in un bando, una sola parola cambia tutto: **e** chiede tutte le condizioni, **o** ne chiede almeno una, **né… né…** le nega entrambe.',
        },
        citizenshipRuleChoice(rng),
        textComprehensionBins(rng),
        citizenshipRuleChoice(rng),
      ];
    }
    return [
      {
        type: 'learn',
        title: 'Logica nei laboratori',
        body: 'Sistemi di sicurezza in serie usano $\\land$ (tutti attivi), allarmi in parallelo usano $\\lor$ (basta uno), controlli di qualità usano $p \\Rightarrow q$.',
      },
      workshopLogicChoice(rng),
      citizenshipRuleChoice(rng),
      workshopLogicChoice(rng),
    ];
  },
};
