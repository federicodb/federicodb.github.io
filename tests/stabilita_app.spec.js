// @ts-check
// Stabilità dell'impaginazione nelle app revisionate: cambiando scenario, valori, modalità o testo
// i riquadri indicati non devono spostarsi né cambiare misura (tolleranza 1 px), su desktop e su telefono.
// Ciò che può crescere (tavole, elenchi) sta in fondo e non compare nell'elenco dei riquadri fissi.
// Azione: un selettore da cliccare, «range:#id=valore» per spostare un cursore, «select:#id=indice» per un menu, «fill:#id=testo» per scrivere in un campo, «js:codice» per eseguire codice nella pagina (gancio ?test); «a|b» esegue più azioni di fila.
const { test, expect } = require('@playwright/test');

const VISTE = [[1280, 860], [390, 844]];

/** @type {{ nome: string, url: string, prima?: string[], fissi: string[], azioni: string[], clicDiretto?: boolean, viste?: number[][] }[]} */
const APP = [
  {
    nome: 'Logic Lab',
    url: '/content/apps/logica_booleana.html?test',
    fissi: ['.result-banner', '#result-pill', '#kind-badge', '.ord-circuito', '.ord-espr', '#expr-display', '.keypad', '#key-r', '.ord-prop', '.ord-scenari'],
    azioni: ['[data-scenario="bando"]', '[data-scenario="digcomp"]', '[data-scenario="officina"]', '[data-scenario="implicazione"]', '[data-scenario="demorgan"]',
      '#random-btn', '#random-btn', '#vars-3', '#vars-2', '#val-p', '#val-q', '#clear-btn', '[data-tok="p"]|[data-tok="∧"]', '[data-tok="q"]',
      '#negate-all-btn', '[data-tok="("]', '#vars-3|[data-tok="r"]|[data-tok="⇔"]|[data-tok="p"]|[data-tok="∨"]|[data-tok="q"]'],
  },
  {
    nome: 'Logic Lab, Nel lavoro',
    url: '/content/apps/logica_booleana.html?test',
    prima: ['#tab-lavoro'],
    fissi: ['#case-list', '#case-detail', '#case-detail > .chip-btn:last-child'],
    azioni: [...Array(15).keys()].flatMap((i) => [`.case-item[data-i="${i}"]`, '#case-detail .val-toggle >> nth=0', '#case-detail .val-toggle >> nth=-1']),
  },
  {
    nome: 'Metodo di esaustione',
    url: '/content/apps/esaustione_01.html?test',
    fissi: ['.scena', '#n-slider', '#toggle-anim', '#archimede', '.comandi > .ok-pannello:nth-child(2)', '#forbice', '#nota', '.comandi > .ok-pannello:nth-child(3)'],
    azioni: ['#toggle-anim', ...[3, 4, 6, 7, 12, 39, 40, 95].map((v) => `range:#n-slider=${v}`), '#archimede', '#toggle-anim', '#toggle-anim'],
  },
  {
    nome: 'φ è irrazionale',
    url: '/content/apps/phi_is_irrational_01.html?test',
    clicDiretto: true, // il disegno 3D è lento nel renderer software dei test: si clicca senza aspettare fotogrammi stabili
    fissi: ['.scena', '#rapporti', '#info-rapporto', '#quasi', '#quasi-fib', '#val-giri', '#btn-play', '#btn-reset', '#slider-time', '#slider-hue'],
    prima: ['range:#slider-density=5'],
    azioni: ['[data-p="3"]', 'range:#slider-time=40', '[data-p="5"]', 'range:#slider-time=150', '[data-p="21"]', 'range:#slider-time=300',
      '[data-p="phi"]', 'range:#slider-time=5', 'range:#slider-time=60', 'range:#slider-time=300', '#btn-play', '#btn-play', '#btn-reset', 'range:#slider-sphere=1', 'range:#slider-hue=3'],
  },
  {
    nome: 'Voto Consapevole',
    url: '/content/apps/voto_cosapevole.2.5.html?test',
    fissi: ['.impostazioni', '#avatar', '#stato', '#richiesta', '#box-voto', '#messaggio', '#cartello', '#grafico', '#legenda', '#nota-grafico', '#mescola'],
    azioni: ['#meriti button:nth-child(1)', 'range:#richiesta=10', 'range:#richiesta=8', '#meriti button:nth-child(3)', '#meriti button:nth-child(5)',
      'range:#richiesta=10', '#mescola', '#mescola', '#mescola', '#mescola', '#mescola', '#meriti button:nth-child(2)', 'range:#richiesta=7'],
  },
  {
    nome: 'Esploratore Numerico, quiz',
    url: '/content/apps/tavola_tart_canva0003.html?test',
    prima: ['[data-sez="quiz"]'],
    fissi: ['#quiz .ok-pannello', '#domanda', '#opzioni', '#spiegazione', '#prossima'],
    azioni: [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2].flatMap((i) => [`#opzioni button[data-i="${i}"]`, '#prossima']),
  },
  {
    nome: 'Esploratore Numerico, abbinamenti',
    url: '/content/apps/tavola_tart_canva0003.html?test',
    prima: ['[data-sez="abbina"]'],
    fissi: ['#abbina .ok-pannello', '#col-divisori', '#col-regole', '#abbina-esito', '#abbina-di-nuovo'],
    azioni: ['#col-divisori [data-d="2"]', '#col-regole [data-r="3"]', '#col-divisori [data-d="4"]', '#col-regole [data-r="9"]',
      '#col-divisori [data-d="2"]', '#col-regole [data-r="2"]', '#col-divisori [data-d="10"]', '#col-regole [data-r="4"]', '#abbina-di-nuovo'],
  },
  {
    nome: 'Esploratore Numerico, tavola',
    url: '/content/apps/tavola_tart_canva0003.html?test',
    fissi: ['#box-tavola'],   // il dettaglio (#isp-tavola) cresce a destra su desktop e su telefono è un foglio fisso in basso
    azioni: ['#griglia td[data-r="7"][data-c="8"]', '#griglia td[data-r="1"][data-c="1"]', '#griglia td[data-r="10"][data-c="10"]', '#griglia td[data-r="6"][data-c="6"]', '#e-primi', '#e-quadrati', '#griglia td[data-r="2"][data-c="3"]'],
  },
  {
    nome: 'Insiemi, esplora',
    url: '/content/apps/insiemi004.html?test',
    fissi: ['.barra-modi', '.ord-esempi', '.pila-modo', '#expression-display', '.keypad', '#key-C', '.stage-card', '#region-inspector', '#clear-focus-btn', '.result-card'],
    azioni: ['[data-preset="classe"]', '[data-preset="numeri"]', '[data-preset="demorgan"]', '[data-preset="simmetrica"]', '#randomize-btn', '#randomize-btn',
      '#mode-2sets', '#mode-3sets', '[data-token="A"]', '[data-token="∪"]', `[data-token="'"]`, '[data-token="("]', '#clear-expr-btn',
      '[data-token="A"]|[data-token="∩"]|[data-token="B"]|[data-token="∩"]|[data-token="C"]', '#invert-expr-btn', '#view-counts', '#view-elements', '#tab-challenge', '#tab-explore'],
  },
  {
    nome: 'Insiemi, sfida',
    url: '/content/apps/insiemi004.html?test',
    prima: ['#tab-challenge'],
    fissi: ['.pila-modo', '#challenge-prompt', '#challenge-check', '#challenge-next', '#challenge-feedback', '.stage-card'],
    azioni: ['#challenge-check', '#challenge-next', '#challenge-check', '#mode-2sets', '#challenge-check', '#challenge-next', '#mode-3sets', '#challenge-check'],
  },
  {
    nome: 'Insiemi, emoji',
    url: '/content/apps/insiemi004.html?test',
    prima: ['#data-emoji'],
    fissi: ['.ord-esempi', '#emoji-defs', '#emoji-new', '#emoji-check', '#emoji-solve', '#emoji-msg', '#emoji-cards', '.pila-modo', '.stage-card'],
    azioni: ['#emoji-new', '#emoji-check', '#emoji-solve', '#presets-emoji button:nth-child(2)', '#emoji-check', '#presets-emoji button:nth-child(3)', '#emoji-check',
      '#mode-2sets', '#emoji-new', '#emoji-check', '#mode-3sets', '#presets-emoji button:nth-child(4)', '#emoji-check'],
  },
  {
    nome: 'Operazioni tra frazioni',
    url: '/content/apps/fractions_lab_001.html?test&seme=7',
    fissi: ['.comandi', '#fb', '#esp', '#casuale', '#modelli', '#retta', '#finale', '#concetto'],
    azioni: ['#casuale', '[data-op="sub"]', '#casuale', '[data-op="mul"]', '#casuale', '#casuale', '[data-op="div"]', '#casuale',
      '[data-op="pow"]', 'range:#esp-in=-3', '#casuale', 'range:#esp-in=0', '[data-op="sum"]', '[data-k="Ad"][data-d="1"]', '[data-k="Bd"][data-d="-1"]',
      '[data-k="Bd"][data-d="-1"]', '[data-k="An"][data-d="-1"]', '[data-k="An"][data-d="-1"]', '[data-op="mul"]', '[data-op="div"]'],
  },
  {
    nome: 'Scale logaritmiche',
    url: '/content/apps/scale_logaritmiche.html?test',
    fissi: ['.schede', '#pannello-assi', '#r2-commento', '#modello', '#modello-testo', '.grafico'],
    azioni: ['[data-asse="y"][data-scala="logarithmic"]', '[data-asse="x"][data-scala="logarithmic"]', '[data-asse="y"][data-scala="linear"]',
      'select:#scenario=1', '[data-asse="y"][data-scala="logarithmic"]', 'select:#scenario=2', '[data-asse="x"][data-scala="linear"]', 'select:#scenario=3',
      'select:#scenario=4', '[data-asse="y"][data-scala="linear"]', '#tab-sfida', '#tab-esplora'],
  },
  {
    nome: 'Scale logaritmiche, sfida',
    url: '/content/apps/scale_logaritmiche.html?test&seme=5',
    prima: ['#tab-sfida'],
    fissi: ['.schede', '#pannello-assi', '.grafico', '#nuovo', '#aiuto-assi', '#risposte'],
    azioni: ['[data-asse="y"][data-scala="logarithmic"]', '[data-asse="x"][data-scala="logarithmic"]', '[data-asse="y"][data-scala="linear"]', '#indizio-btn',
      '[data-risposta="potenza"]', '#nuovo', '[data-risposta="lineare"]', '#nuovo', '#indizio-btn', '[data-asse="x"][data-scala="linear"]', '#nuovo'],
  },
  {
    nome: 'Chaos Lab',
    url: '/content/apps/attrattori_001_dec25.html?test',
    clicDiretto: true, // scena 3D lenta nel renderer software dei test
    fissi: ['#sistema', '#formula', '#parametri', '#nota', '#pausa', '#velocita', '#farfalla', '#png', '#tubo', '.scena'],
    azioni: ['select:#sistema=1', 'select:#sistema=2', 'select:#sistema=3', 'select:#sistema=4', 'select:#sistema=0', 'range:#p-rho=0.5', 'range:#p-rho=60',
      'range:#p-sigma=1', 'range:#p-beta=5', 'range:#p-sigma=20', '#pausa', '#pausa', 'select:#sistema=3', 'select:#sistema=4'],
  },
  {
    nome: 'Albero di Pitagora',
    url: '/content/apps/albero_pitagorico_3d_gemini_001.html?test',
    clicDiretto: true, // scena 3D lenta nel renderer software dei test
    fissi: ['.comandi > .ok-pannello:nth-child(1)', '#verifica', '#stl', '#nota-stl', 'details', '#nota-aree', '.viste'],
    azioni: [1, 2, 10, 3, 7].map((v) => `range:#livelli=${v}`).concat(['range:#angolo=1', 'range:#angolo=89', 'range:#lato=150', 'range:#lato=10',
      'range:#torsione=14', 'range:#torsione=0', 'range:#spessore=40', 'range:#livelli=1', 'range:#livelli=10']),
  },
  {
    nome: 'Prodotti notevoli in aree e volumi',
    url: '/content/apps/scomp_3d_grafica_002.html?test',
    clicDiretto: true, // scena 3D lenta nel renderer software dei test
    fissi: ['#categorie', '#modelli', '#cursori', '#esplosione', '#etichette', '.scena'],   // #identita è in fondo e cresce
    azioni: ['[data-cat="3d"]', '#modelli button:nth-child(2)', '#modelli button:nth-child(3)', '#modelli button:nth-child(4)', '[data-cat="2d"]',
      '#modelli button:nth-child(2)', 'range:#sposta=100', '#modelli button:nth-child(3)', '#modelli button:nth-child(4)', '#modelli button:nth-child(5)',
      'range:#esplosione=100', '#etichette', '[data-cat="3d"]'],
  },
  {
    nome: 'Operazioni con i polinomi',
    url: '/content/apps/operazioni_polinomi_graph.html?test&seme=3',
    fissi: ['#campo-p', '#operazioni', '#casuale', '#campo-q', '#errore', '.grafico', '.strati', '#centra', '#passi > .passo:first-child h3'],
    azioni: ['[data-op="add"]', '[data-op="sub"]', '[data-op="mul"]', '[data-op="div"]', '#casuale', '#casuale', '[data-op="mul"]', '#casuale',
      'fill:#p=1/2x^2 + 3/4x - 5/6', 'fill:#q=x^7', 'fill:#q=2x - 1/3', '[data-op="add"]', 'fill:#p=x^3 + (', 'fill:#p=x^3 - x', '[data-strato="r"]', '[data-strato="p"]'],
  },
  {
    nome: 'Sfida 3D dei polinomi',
    url: '/content/apps/polinomi_challenge_v2_pro.html?test&seme=11',
    clicDiretto: true, // scena 3D lenta nel renderer software dei test
    fissi: ['.barra', '#formula', '#commento', '.risposta', '#anteprima', '#tasti', '#suggerimento', '#verifica', '.scena', '#classifica'],
    azioni: ['#verifica', 'fill:#risposta=(x+', '#verifica', 'fill:#risposta=x(x+1)(x+2)', '#verifica', '#aiuto', '[data-livello="base"]', '#aiuto',
      'fill:#risposta=2(x+3)', '#verifica', '[data-livello="medio"]', 'fill:#risposta=3x^2', '#verifica', '[data-livello="avanzato"]', '#aiuto', '[data-livello="training"]'],
  },
  {
    nome: 'Aree e volumi dei polinomi',
    url: '/content/apps/visualizzatore%20polinomi%202d%203d%20001.html?test&seme=4',
    clicDiretto: true, // scena 3D lenta nel renderer software dei test
    fissi: ['#gradi', '#coeff', '#costruisci', '#casuale', '#esplosione', '#scala', '#avviso-stampa', '#stl', '.scena'],
    azioni: ['#casuale', '#casuale', '[data-grado="3"]', '#casuale', '#casuale', 'fill:#scala=60', '#costruisci', 'fill:#scala=5', '#costruisci',
      '[data-grado="2"]', '#casuale', 'range:#esplosione=200', '#prospettiva', '#prospettiva'],
  },
  {
    nome: 'Il Polinomio Ignoto',
    url: '/content/apps/polinomio_ignoto.html?test&seme=777&livello=0',
    viste: [[1280, 860]],   // sul telefono domande e verbale stanno nel foglio in basso: caso a parte
    // cambiando livello cambia il numero di carte e di domande: crescono in fondo alle loro colonne
    fissi: ['.barra', '#messaggio', '.stato', '#lente', '#accusa', '#domande .gruppo:first-child .domanda:nth-child(1)', '#domande .gruppo:first-child .domanda:nth-child(3)'],
    azioni: ['#domande .domanda >> nth=0', '#lente', '.carta >> nth=0', '.carta >> nth=5', '#domande .domanda >> nth=2', '#lente', '#accusa', '#accusa',
      '[data-liv="2"]', '#domande .domanda >> nth=1', '#lente', '.carta >> nth=3', '[data-liv="1"]', '#nuovo', '#domande .domanda >> nth=4', '[data-liv="0"]'],
  },
  {
    nome: 'Sistemi lineari',
    url: '/content/apps/sistemi_lineari_interattivi.html?test',
    fissi: ['#statusBox', '.method-tabs', '#btn-cramer'],
    azioni: ['range:#sl_p1=0.5', 'range:#sl_p2=-3.5', 'range:#sl_p1=-7.5', 'range:#sl_p2=11.5', 'range:#sl_p1=3', 'range:#sl_p2=0',
      'select:#sel_p1=3', 'range:#sl_p1=1.5', 'select:#sel_p2=4', 'range:#sl_p2=2.5'],
  },
  {
    nome: 'Corrente alternata',
    url: '/content/apps/corrente_4el_sincos.html?test',
    fissi: ['.scena', '#gioca', '#passo', '#rete', '#reset', '.formule', '.potenza'],
    azioni: ['#gioca', '#gioca', '#gioca', 'range:#fi=-90', 'range:#fi=37', 'range:#fi=90', '#passo', '#rete', '#reset', '#gioca', 'range:#fi=-12'],
  },
  // giochi a carte: girando le carte il commento cambia, il tavolo no
  {
    nome: 'Memory dei numeri, menu',
    url: '/content/apps/memory_1el_numeri_004.html?test',
    fissi: ['#livelli', '#modi', '#riga2', '#aiuto', '#suoni', '#gioca'],
    azioni: ['[data-modo="multi"]', '[data-modo="guarda"]', '[data-modo="multi"]', '#livelli .scelta:nth-child(2)', '#livelli .scelta:nth-child(3)', '#modi .scelta:nth-child(1)'],
  },
  {
    nome: 'Random Walk 3D',
    url: '/content/apps/random_walk.html?test',
    clicDiretto: true, // scena 3D lenta nel renderer software dei test
    fissi: ['#modi', '#inquadra', '.scena'],
    azioni: ['[data-dim="2"]', '[data-dim="3"]', '#nuova', '#media', '[data-modo="frattali"]', 'select:#curva=2', 'range:#livello=6', '[data-modo="armonografo"]',
      'range:#fx=9', 'range:#smorza=0.1', '[data-modo="passeggiata"]', '[data-dim="2"]'],
  },
  {
    nome: 'Proiezione di Mercatore',
    url: '/content/apps/mercatore_correzione_001_gemini_worksproperly.html?test',
    fissi: ['#ripristina', '[data-prova="304"]', '[data-prova="380"]', '#regola', '.mappa'],
    azioni: ['[data-prova="304"]', '[data-prova="180"]', '#ripristina', '[data-prova="380"]', '[data-prova="180"]', '[data-prova="304"]', '#ripristina'],
  },
  {
    nome: 'Percentuali, laboratorio',
    url: '/content/apps/percentuali_001.html?test',
    fissi: ['#schede', '#modi', '#campo-base', '#verso', '#cento'],   // sotto la griglia la colonna cresce in fondo
    azioni: ['[data-modo="sconto"]', '[data-verso="1"]', '[data-modo="quale"]', 'fill:#parte=37', '[data-modo="di"]', 'range:#perc=5', 'range:#perc=100',
      'fill:#base=12345', '[data-modo="sconto"]', '[data-verso="-1"]', '[data-modo="quale"]', 'fill:#parte=1'],
  },
  {
    nome: 'Percentuali, quiz',
    url: '/content/apps/percentuali_001.html?test&seme=5',
    prima: ['[data-scheda="quiz"]'],
    fissi: ['#schede', '.quiz .domanda', '#ris', '#controlla'],
    azioni: ['fill:#ris=1', '#controlla', '#aiuto', 'fill:#ris=2', '#controlla', 'fill:#ris=3', '#controlla'],
  },
  ...['gioco_sin_cos_01', 'card_frazioni_algebriche_005', 'cards_polinomi_memory004', 'memory_1el_numeri_004'].map((g) => ({
    nome: `Carte, ${g}`,
    url: `/content/apps/${g}.html?test&seme=9`,
    prima: ['#gioca'],
    fissi: ['#tavolo', '#tavolo .carta:first-child'],   // il commento nel Memory entra con una breve animazione: conta che il tavolo resti fermo
    // coppie di carte a distanza 2 (giuste o sbagliate secondo il mazzo), dentro il mazzo più piccolo del primo livello
    azioni: [...Array(g === 'cards_polinomi_memory004' ? 4 : 10).keys()].flatMap((i) => [`#tavolo .carta:nth-child(${i + 1})`, `#tavolo .carta:nth-child(${i + 3})`]),
    clicDiretto: true,
    // la carta presa fa un battito di scala voluto (non sposta niente): si misura con il movimento ridotto
    ridotto: true,
  })),
  {
    nome: 'Il Polinomio Ignoto, foglio del telefono',
    url: '/content/apps/polinomio_ignoto.html?test&seme=777&livello=0',
    viste: [[390, 844]],
    // il foglio chiuso resta fermo: contatori, Lente, Tessere, Accusa e maniglia; aprirlo e chiederlo lo richiude
    fissi: ['#messaggio', '.stato', '#lente', '#tessere', '#accusa', '#apri-domande', '.sospetti'],
    azioni: ['#apri-domande|#domande .domanda >> nth=0', '#lente', '.carta >> nth=0', '.carta >> nth=5', '#apri-domande|#domande .domanda >> nth=2', '#lente', '#accusa', '#accusa',
      '[data-liv="2"]', '#apri-domande|#domande .domanda >> nth=1', '#lente', '.carta >> nth=3', '[data-liv="1"]', '#nuovo', '[data-liv="0"]'],
  },
  // Arcade Challenge: chiedendo tutti gli aiuti il testo scorre nel suo riquadro, risposta e tastierino restano fermi
  ...[['MCD_mcm_1el_001', ['mcm', 'mcd', 'det', 'fac']], ['arcade_challenge_scomposizioni_parabola', ['prod', 'trin', 'para', 'fac']],
    ['arcade_challenge_unita_di_misura', ['scala', 'lab', 'match', 'nastro', 'cantiere']]]
    .flatMap(([g, modi]) => modi.flatMap((m) => [0, 2].map((l) => ({
      nome: `Arcade, ${g}, ${m} livello ${l + 1}`,
      url: `/content/apps/${g}.html?test`,
      prima: [`js:window.__arcade.startRun('${m}', ${l})`],
      fissi: ['#panel', '#prompt', '.answer-row', '#hintBtn', '#controls'],
      azioni: [...Array(4).keys()].map(() => 'js:window.__arcade.R.free = 9|#hintBtn'),
      clicDiretto: true,
    })))),
  ...['spirale', 'conigli', 'tartaglia', 'sezione', 'girasole'].map((m) => ({
    nome: `Laboratorio Aureo, ${m}`,
    url: '/content/apps/fibonacci_anim.html?test',
    prima: [`[data-modulo="${m}"]`],
    fissi: ['#moduli', '.scena', `[data-pannello="${m}"]`, ...{
      spirale: ['#n-spirale', '#rapporto', '#nota-rapporto', '#somma-quadrati'],
      conigli: ['#mese', '.conti', '#formula-conigli', '#nota-conigli'],
      tartaglia: ['#diagonale', '#formula-diagonale', '#nota-diagonale'],
      sezione: ['#passo-avanti', '#passo-indietro', '#passi'],
      girasole: ['#angolo', '#preset', '#semi', '#spirali', '#nota-girasole', '#misura-girasole'],
    }[m]],
    azioni: {
      spirale: [1, 2, 3, 5, 6, 8, 10, 13].map((v) => `range:#n-spirale=${v}`),
      conigli: [1, 2, 3, 4, 5, 7, 10].map((v) => `range:#mese=${v}`),
      tartaglia: [0, 1, 2, 3, 5, 8, 11].map((v) => `range:#diagonale=${v}`),
      sezione: ['#passo-avanti', '#passo-avanti', '#passo-avanti', '#passo-avanti', '#passo-avanti', '#passo-indietro', '#passo-avanti', '#passo-avanti'],
      girasole: ['[data-angolo="135"]', '[data-angolo="138.4615384615"]', '[data-angolo="aureo"]', 'range:#angolo=130', 'range:#angolo=137.65',
        'range:#angolo=140.2', 'range:#angolo=145', 'range:#semi=100', 'range:#semi=1000', '#spirali [data-m="13"]', '#spirali [data-m="34"]', '#spirali [data-m="0"]'],
    }[m],
  })),
];

async function fai(page, azione, diretto = false) {
  for (const a of azione.split('|')) {
    if (a.startsWith('js:')) {
      await page.evaluate(a.slice(3));
    } else if (a.startsWith('fill:')) {
      const [sel, ...v] = a.slice(5).split('=');
      await page.fill(sel, v.join('='));
    } else if (a.startsWith('select:')) {
      const [sel, i] = a.slice(7).split('=');
      await page.$eval(sel, (e, i) => { e.selectedIndex = +i; e.dispatchEvent(new Event('change', { bubbles: true })); }, i);
    } else if (a.startsWith('range:')) {
      const [sel, v] = a.slice(6).split('=');
      await page.$eval(sel, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
    } else if (diretto) await page.$eval(a, (e) => e.click());
    else await page.click(a);
  }
}

async function misura(page, fissi) {
  // a pagina in cima: un riquadro «sticky» si sposta scorrendo, non è un salto
  await page.evaluate(() => window.scrollTo(0, 0));
  return page.evaluate((sel) => sel.map((s) => {
    const e = document.querySelector(s);
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return [r.x, r.y + scrollY, r.width, r.height].map((v) => Math.round(v));
  }), fissi);
}

for (const app of APP) {
  for (const [w, h] of app.viste || VISTE) {
    test(`${app.nome}: riquadri fermi durante l'uso (${w}px)`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      if (app.ridotto) await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(app.url);
      await page.waitForLoadState('load');
      for (const c of app.prima || []) await fai(page, c, app.clicDiretto);
      await page.waitForTimeout(app.prima?.some((c) => c.startsWith('js:')) ? 900 : 300);
      const base = await misura(page, app.fissi);
      expect(base.every(Boolean), 'tutti i riquadri esistono').toBe(true);
      const salti = [];
      for (const a of app.azioni) {
        await fai(page, a, app.clicDiretto);
        await page.waitForTimeout(60);
        const ora = await misura(page, app.fissi);
        app.fissi.forEach((s, i) => {
          const d = ora[i].map((v, k) => Math.abs(v - base[i][k]));
          if (Math.max(...d) > 1) salti.push(`${a} → ${s} Δ(x,y,w,h)=${d.join(',')}`);
        });
      }
      expect(salti).toEqual([]);
    });
  }
}
